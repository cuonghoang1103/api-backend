/**
 * kubernetes-admin-cka — Chapter 5 — Cluster PKI, access and control-plane security / Chương 5 — PKI của cụm, quyền truy cập và bảo mật control plane
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T09:17. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Cluster PKI, access and control-plane security|||Chương 5 — PKI của cụm, quyền truy cập và bảo mật control plane",
  description: "Chứng chỉ hết hạn là lý do cụm \"tự nhiên chết\" phổ biến nhất.",
  lessons: [
    {
      title: "5.1 — The cluster PKI: CAs, certificates in /etc/kubernetes/pki and kubeconfig files|||5.1 — PKI của cụm: CA, chứng chỉ trong /etc/kubernetes/pki và các tệp kubeconfig",
      slug: "cka-5-1-pki",
      type: "LESSON",
      isFreePreview: true,
      description: "Học đọc bộ chứng chỉ của cụm kubeadm: ba CA (cụm, etcd, front-proxy), chứng chỉ nào của ai, kubeconfig nhúng chứng chỉ, và vì sao admin.conf/super-admin.conf là chìa khoá vạn năng — kèm openssl thật dựng PKI mẫu và lệnh cho máy ảo của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Cluster PKI</span>
<h2>A Kubernetes cluster is a building that issues badges: three stamps (CAs), dozens of badges — and one admin.conf that opens every door</h2>
<p class="lead">Every component of the cluster talks to the others over two-way TLS, so the whole cluster runs on a set of certificates in <code>/etc/kubernetes/pki</code> plus a few kubeconfig files. This lesson teaches you to see that set of badges: there are three CAs (where the stamps are made), which certificate belongs to whom and which CA signed it, how to read them with <code>openssl</code>, and why <code>admin.conf</code> is a master key that must be guarded like the key to a safe.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-1-pki/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-1-pki/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3 — Certificates, the trust chain and CAs</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">nginx 6.1 — The certificate chain</a>: a <strong>CA</strong> (Certificate Authority) signs other parties' certificates with its private key; whoever trusts the CA trusts every certificate it signed. A certificate has a subject, an issuer, an expiry and a purpose. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> showed that <code>kubeadm init</code> generates these files; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> used etcd's three files to run <code>etcdctl</code>.</p></div>
<p>The earlier lessons treated certificates as "something that is just there". This lesson opens them into <strong>a map</strong>: which file, signed by whom, who trusts whom, which expires first. Picture this course's building: each cluster component is an employee, and each internal door has a badge reader. There are <strong>three separate stamp rooms</strong> (three CAs), each issuing badges for one zone. Badges last one year; the stamps last ten. The head administrator's badge (<code>admin.conf</code>) opens every door — and that is where you must be most careful.</p>

<h3>2. Three CAs — three stamp rooms, three trust zones</h3>
<p>According to the <em>PKI certificates and requirements</em> page on kubernetes.io, a kubeadm cluster has <strong>three CAs</strong> (plus a key pair that is not a certificate, <code>sa.key</code>/<code>sa.pub</code>, see section 3):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The cluster CA — <code>ca.crt</code> / <code>ca.key</code> (CN = kubernetes)</div><div class="lz-nsub">Signs the kube-apiserver (server) certificate, the clients that talk to the apiserver (kubelet, scheduler, controller-manager, administrators) and <code>apiserver-kubelet-client</code>. The apiserver uses <code>ca.crt</code> as <code>--client-ca-file</code>: whoever presents a badge signed by this CA gets authenticated.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The etcd CA — <code>etcd/ca.crt</code> / <code>etcd/ca.key</code> (CN = etcd-ca)</div><div class="lz-nsub">Signs etcd's server and peer certificates, <code>healthcheck-client</code> and <code>apiserver-etcd-client</code>. etcd trusts only this CA (<code>--trusted-ca-file</code>). Lesson 4.1 showed it: a certificate signed by the cluster CA does <em>not</em> open etcd.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The front-proxy CA — <code>front-proxy-ca.crt</code> / <code>.key</code> (CN = kubernetes-front-proxy-ca)</div><div class="lz-nsub">Signs <code>front-proxy-client</code>, the badge the apiserver uses when it forwards a request to an extension API (aggregated API — e.g. metrics-server). According to the page, front-proxy certificates are only needed when you use the aggregation layer.</div></div></div>
</div>
<p><strong>Why three, not one CA for everything?</strong> To limit the blast radius: a badge signed by the cluster CA, whoever holds it, still cannot open etcd's door — the safe has its own guard. For the same reason <code>etcd/ca.key</code> is one of the most important stamps: whoever holds it can issue themselves a badge into etcd, that is, straight into the ledger.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Default validity</span><span class="v">According to the <em>Certificate Management with kubeadm</em> page: client certificates generated by kubeadm expire after <strong>1 year</strong>; in <code>kubeadm.k8s.io/v1beta4</code> there are <code>certificateValidityPeriod: 8760h</code> (1 year) and <code>caCertificateValidityPeriod: 87600h</code> (10 years) — lesson 2.4 already read these two fields.</span></div>
  <div class="kv"><span class="k">Renewal</span><span class="v">Not taught here: <code>kubeadm certs check-expiration</code> and <code>renew</code> belong to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a>. This lesson only teaches how to <em>read</em> expiry.</span></div>
</div>

<h3>3. Which certificate belongs to whom</h3>
<p>The table below lists the certificates in <code>/etc/kubernetes/pki</code>, read from the documentation page (CN values are the page's defaults; <strong>always read your own cluster with openssl</strong> — section 5 shows how). The "who uses it" column is the easiest to confuse: a <em>server</em> certificate proves "I really am this machine", a <em>client</em> certificate proves "I really am this person".</p>
<table>
<thead><tr><th>File (under pki/)</th><th>Signed by</th><th>Kind</th><th>Who presents it, and to whom</th></tr></thead>
<tbody>
<tr><td><code>apiserver.crt</code></td><td>cluster CA</td><td>server</td><td>kube-apiserver presents it to every client (kubectl, kubelet…). It has a list of names/IPs (SAN) it may stand for.</td></tr>
<tr><td><code>apiserver-kubelet-client.crt</code></td><td>cluster CA</td><td>client</td><td>the apiserver presents it when calling back into a kubelet (e.g. <code>kubectl logs</code>, <code>exec</code>).</td></tr>
<tr><td><code>/var/lib/kubelet/pki/kubelet.crt</code> <em>(outside <code>pki/</code>)</em></td><td>default: self-signed; with <code>serverTLSBootstrap</code> + CSR approval: cluster CA</td><td>server</td><td>the kubelet presents it to the apiserver when the apiserver calls in (<code>kubectl logs</code>, <code>exec</code>) — this is the certificate that <code>apiserver-kubelet-client</code> connects to. An <code>x509</code> error on <code>logs</code>/<code>exec</code> often sits on this pair.</td></tr>
<tr><td><code>apiserver-etcd-client.crt</code></td><td>etcd CA</td><td>client</td><td>the apiserver presents it to etcd to read/write the ledger.</td></tr>
<tr><td><code>front-proxy-client.crt</code></td><td>front-proxy CA</td><td>client</td><td>the apiserver presents it to extension APIs.</td></tr>
<tr><td><code>etcd/server.crt</code></td><td>etcd CA</td><td>server (+ client)</td><td>etcd presents it to its clients (port 2379).</td></tr>
<tr><td><code>etcd/peer.crt</code></td><td>etcd CA</td><td>server (+ client)</td><td>etcd members authenticate each other (port 2380) — used in a multi-member etcd cluster (lesson 2.5).</td></tr>
<tr><td><code>etcd/healthcheck-client.crt</code></td><td>etcd CA</td><td>client</td><td>used for etcd health checks (and the badge you used in lesson 4.1).</td></tr>
<tr><td><code>sa.key</code>, <code>sa.pub</code></td><td>— (not a certificate)</td><td>key pair</td><td>the controller-manager signs service account tokens with <code>sa.key</code>; the apiserver verifies tokens with <code>sa.pub</code> (<code>--service-account-key-file</code>).</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Where the documentation page says it two ways:</strong> for <code>apiserver-kubelet-client</code>, the table lists the group (O) as <code>system:masters</code>, but a note below says a less privileged group can be used and that kubeadm uses <code>kubeadm:cluster-admins</code>. Do not memorize — read the certificate on your own cluster (section 5). In this lesson's demo I gave this file the group <code>kubeadm:cluster-admins</code>, and <em>the CN of the etcd server/peer certificates in the demo is my own choice</em>; the real names on your cluster may differ.</p></div>
<p>An interesting detail: the kubelet has <strong>two</strong> certificates of its own under <code>/var/lib/kubelet/pki</code>, not under <code>/etc/kubernetes/pki</code>. (1) The <em>client certificate</em> (<code>kubelet-client-current.pem</code>, a link to a timestamped file): the kubelet presents it to the apiserver; <code>kubelet.conf</code> only <em>points to</em> this file. It rotates automatically according to the <em>Certificate Management with kubeadm</em> page (lesson 5.2 continues). (2) The <em>serving certificate</em> (<code>kubelet.crt</code>): the kubelet presents it when it is called. Per that page, the one kubeadm deploys is <strong>self-signed</strong> by default — no CA stands behind it, so outside services such as metrics-server cannot verify it with TLS. To have the serving certificate signed by the cluster CA, set <code>serverTLSBootstrap: true</code> in the kubelet configuration: each kubelet files a CSR (signer <code>kubernetes.io/kubelet-serving</code>) and an administrator must approve it with <code>kubectl certificate approve</code>, because the default controllers do not auto-approve this kind (per the kubeadm-certs and TLS bootstrapping pages; read through a summarizing tool). CSR workflow: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">lesson 5.3</a>; renewal and rotation: lesson 5.2.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">kubectl / kubelet / scheduler</span><span class="lz-t">→ apiserver</span><span class="lz-d">The client presents a badge signed by the cluster CA; the apiserver presents <code>apiserver.crt</code> (server). Both directions: mTLS.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ etcd</span><span class="lz-d">Presents <code>apiserver-etcd-client.crt</code> (signed by the etcd CA). etcd trusts only <code>etcd/ca.crt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ kubelet</span><span class="lz-d">Presents <code>apiserver-kubelet-client.crt</code> (signed by the cluster CA) when it needs logs, exec, port-forward.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ extension API</span><span class="lz-d">Presents <code>front-proxy-client.crt</code> (signed by the front-proxy CA) along with the caller's information.</span></div>
</div>

<h3>4. The /etc/kubernetes tree — where the certificates are, where the kubeconfigs are</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki/</span><span class="lz-v">The 3 CAs, leaf certificates, <code>sa.key/sa.pub</code>; the <code>etcd/</code> subfolder holds etcd's CA and certificates.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v"><code>admin.conf</code>, <code>super-admin.conf</code>, <code>kubelet.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> — the kubeconfig of each "identity". Four of them — <code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> — <em>embed</em> the client certificate + key (<code>client-certificate-data</code>, <code>client-key-data</code>). <code>kubelet.conf</code> does <em>not</em> embed: it points to <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests/</span><span class="lz-v">Static pod manifests; flags such as <code>--tls-cert-file</code> and <code>--etcd-cafile</code> point back into <code>pki/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet/pki/</span><span class="lz-v">The kubelet's own certificate (auto-rotated).</span></div>
</div>
<p>A <strong>kubeconfig</strong> is a YAML file with three kinds of information: <em>cluster</em> (the apiserver address + the CA to trust it), <em>user</em> (your certificate and private key) and <em>context</em> (pairs a user with a cluster). In the four files <code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code> and <code>scheduler.conf</code> that kubeadm generates, the certificate and key sit <strong>inside the file</strong> as base64 (<code>client-certificate-data</code>, <code>client-key-data</code>) — so for those, <em>the kubeconfig file is the key</em>, nothing else needed. <code>kubelet.conf</code> is the exception: instead of <code>*-data</code> it has two lines, <code>client-certificate</code> and <code>client-key</code>, both pointing to <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>; to use the kubelet identity you must be able to read that <code>.pem</code> on the node.</p>
<table>
<thead><tr><th>File</th><th>CN</th><th>O (group)</th><th>Who uses it</th></tr></thead>
<tbody>
<tr><td><code>admin.conf</code></td><td>kubernetes-admin</td><td>kubeadm:cluster-admins</td><td>administrators; present on every kubeadm-managed control plane</td></tr>
<tr><td><code>super-admin.conf</code></td><td>kubernetes-super-admin</td><td>system:masters</td><td>emergency access; generated only on the node that ran <code>kubeadm init</code> (per the documentation page)</td></tr>
<tr><td><code>kubelet.conf</code></td><td>system:node:&lt;node name&gt;</td><td>system:nodes</td><td>the kubelet of that node; points to <code>kubelet-client-current.pem</code>, not embedded</td></tr>
<tr><td><code>controller-manager.conf</code></td><td>system:kube-controller-manager</td><td>—</td><td>kube-controller-manager</td></tr>
<tr><td><code>scheduler.conf</code></td><td>system:kube-scheduler</td><td>—</td><td>kube-scheduler</td></tr>
</tbody></table>
<div class="callout ok"><p>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> already said that <code>super-admin.conf</code> and the <code>kubeadm:cluster-admins</code> group exist only from kubeadm 1.29; older clusters have only an <code>admin.conf</code> belonging to <code>system:masters</code>. If your cluster has no <code>super-admin.conf</code>, that is why.</p></div>

<h3>5. How a certificate becomes a "user": CN is the name, O is the group</h3>
<p>Kubernetes <strong>has no User object</strong> (lesson 5.3 will use this). When the apiserver receives a valid client certificate — that is, one signed by the CA in <code>--client-ca-file</code> — it reads the <strong>CN</strong> (Common Name) as the <em>user name</em> and each <strong>O</strong> (Organization) as <em>a group</em>. Permissions are then decided by RBAC, bound by name or by group. So <code>admin.conf</code> is powerful because its certificate carries the group <code>kubeadm:cluster-admins</code>, and that group is bound to the <code>cluster-admin</code> ClusterRole.</p>
<p><em>How to read the labels in this lesson:</em> every output block is labelled <strong>REAL</strong> (printed by an existing tool such as <code>openssl</code> or <code>kubectl</code>) or <strong>SIMULATED</strong> (a program this lesson wrote to recreate one rule). Always look at the label before you trust a line of output.</p>
<p>See it yourself with a program. First build a PKI shaped like kubeadm's in <code>tmp/pki-5-1/</code> with <strong>real openssl</strong> (3 CAs, leaf certificates, <code>sa.key/sa.pub</code>, four kubeconfigs). It is <em>not</em> any cluster's PKI — only the same shape. You need Node 22+ and <code>openssl</code>; the programs read YAML with the <code>js-yaml</code> package that ships in the course folder.</p>
<pre><code class="language-bash">bash chay/cka-5-1-pki/00-pki.sh</code></pre>
<p><strong>▶ REAL output — <code>bash</code> + <code>openssl</code> run on the authoring machine:</strong></p>
<div class="out">== cây tệp vừa dựng (tmp/pki-5-1)
   pki/apiserver-etcd-client.crt
   pki/apiserver-etcd-client.key
   pki/apiserver-kubelet-client.crt
   pki/apiserver-kubelet-client.key
   pki/apiserver.crt
   pki/apiserver.key
   pki/ca.crt
   pki/ca.key
   pki/etcd/ca.crt
   pki/etcd/ca.key
   pki/etcd/healthcheck-client.crt
   pki/etcd/healthcheck-client.key
   pki/etcd/peer.crt
   pki/etcd/peer.key
   pki/etcd/server.crt
   pki/etcd/server.key
   pki/front-proxy-ca.crt
   pki/front-proxy-ca.key
   pki/front-proxy-client.crt
   pki/front-proxy-client.key
   pki/sa.key
   pki/sa.pub
   admin.conf
   controller-manager.conf
   scheduler.conf
   super-admin.conf</div>
<p>Then read each certificate (<code>01-doc-chung-chi.mjs</code> calls <code>openssl x509</code>): the CN, the group, who signed it, what it is for, which SANs it has, and whether the chain verifies. Measured on the authoring machine (macOS arm64, openssl 4.1.0) — the error wording on your machine may differ slightly.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/01-doc-chung-chi.mjs</code></pre>
<p><strong>▶ REAL output — printed by <code>openssl x509</code> and <code>openssl verify</code> (Node only aligns the columns):</strong></p>
<div class="out">tệp                               CN                              O                         CA ký (issuer CN)
ca.crt                            kubernetes                      -                         kubernetes
etcd/ca.crt                       etcd-ca                         -                         etcd-ca
front-proxy-ca.crt                kubernetes-front-proxy-ca       -                         kubernetes-front-proxy-ca
apiserver.crt                     kube-apiserver                  -                         kubernetes
apiserver-kubelet-client.crt      kube-apiserver-kubelet-client   kubeadm:cluster-admins    kubernetes
apiserver-etcd-client.crt         kube-apiserver-etcd-client      system:masters            etcd-ca
front-proxy-client.crt            front-proxy-client              -                         kubernetes-front-proxy-ca
etcd/server.crt                   cp1                             -                         etcd-ca
etcd/peer.crt                     cp1                             -                         etcd-ca
etcd/healthcheck-client.crt       kube-etcd-healthcheck-client    system:masters            etcd-ca

Công dụng (Extended Key Usage) — server hay client?
  apiserver.crt: serverAuth
  apiserver-kubelet-client.crt: clientAuth
  etcd/server.crt: serverAuth + clientAuth
  etcd/healthcheck-client.crt: clientAuth

SAN của apiserver.crt (tên/IP mà chứng chỉ này được phép đại diện):
  DNS:cp1, DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local, IP Address:10.96.0.1, IP Address:192.168.56.11

Kiểm chuỗi bằng openssl verify:
  apiserver.crt            qua ca.crt             -&gt; OK
  etcd/server.crt          qua etcd/ca.crt        -&gt; OK
  front-proxy-client.crt   qua front-proxy-ca.crt -&gt; OK
  apiserver-etcd-client    qua ca.crt (SAI CA)    -&gt; LỖI: error 20 at 0 depth lookup: unable to get local issuer certificate
  front-proxy-client.crt   qua ca.crt (SAI CA)    -&gt; LỖI: error 20 at 0 depth lookup: unable to get local issuer certificate</div>
<p>Reading the result:</p>
<ul>
<li>The three CAs are self-signed (CN equals issuer) — each CA is its own root.</li>
<li>etcd's certificates and <code>apiserver-etcd-client</code> are all signed by <code>etcd-ca</code>; <code>front-proxy-client</code> by the front-proxy CA; the rest by the cluster CA.</li>
<li>The usage column: <code>apiserver.crt</code> is only a <em>server</em> certificate; the client certificates are only <em>client</em>; etcd's server certificate has both (as lesson 4.1 saw).</li>
<li>The SAN of <code>apiserver.crt</code> lists every name/IP that can be used to call the apiserver (in-cluster names such as <code>kubernetes.default.svc</code>, the Service IP, the machine IP). Calling by a name outside the list makes TLS refuse — that is why you add <code>certSANs</code> when using a load balancer address (lesson 2.5).</li>
<li>The last two lines: the wrong CA (the cluster CA for etcd's or front-proxy's certificate) ⇒ <code>unable to get local issuer certificate</code>. The same "wrong CA" error you will see in every later lesson.</li>
</ul>
<p>Then open the kubeconfigs (<code>02-kubeconfig.mjs</code>): decode the embedded certificate, ask which CA signed it, and let <code>kubectl</code> (the real client binary, no cluster needed) read the same file — note that kubectl hides sensitive data itself as <code>DATA+OMITTED</code>.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/02-kubeconfig.mjs</code></pre>
<p><strong>▶ REAL output — <code>openssl</code> decoding the embedded certificate and the real <code>kubectl</code> client:</strong></p>
<div class="out">tệp                       user (trong kubeconfig)             CN trong chứng chỉ                  O (nhóm)                chứng chỉ       mode 
admin.conf                kubernetes-admin                    kubernetes-admin                    kubeadm:cluster-admins  ký bởi CA cụm   600  
super-admin.conf          kubernetes-super-admin              kubernetes-super-admin              system:masters          ký bởi CA cụm   600  
controller-manager.conf   system:kube-controller-manager      system:kube-controller-manager      -                       ký bởi CA cụm   600  
scheduler.conf            system:kube-scheduler               system:kube-scheduler               -                       ký bởi CA cụm   600  

Trường của admin.conf (chỉ liệt kê KHOÁ, không in giá trị khoá riêng):
  cluster: certificate-authority-data, server
  user   : client-certificate-data, client-key-data
  server : https://192.168.56.11:6443 | current-context: kubernetes-admin@kubernetes

$ kubectl --kubeconfig tmp/pki-5-1/admin.conf config view --minify   (kubectl client THẬT, không cần cụm; dữ liệu nhạy cảm được che)
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: kubernetes
contexts:
- context:
    cluster: kubernetes
    user: kubernetes-admin
  name: kubernetes-admin@kubernetes
current-context: kubernetes-admin@kubernetes
kind: Config
users:
- name: kubernetes-admin
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>kubectl config view</code> is "safe to paste into chat".</strong> By default kubectl hides <code>client-certificate-data</code> and <code>client-key-data</code> as above, but <code>--raw</code> prints them verbatim. And the file <code>~/.kube/config</code> or <code>admin.conf</code> itself <em>always</em> contains everything. Do not paste the file, do not commit it to Git, do not send it in a message — and remember that whoever receives a full kubeconfig can use it immediately, with no password.</p></div>

<h3>6. admin.conf is a master key — how to keep it</h3>
<p>According to the <em>Certificate Management with kubeadm</em> page, <code>admin.conf</code> holds a certificate with <code>O = kubeadm:cluster-admins, CN = kubernetes-admin</code>; that group is bound to the <code>cluster-admin</code> ClusterRole if the cluster uses RBAC (the kubeadm default). <code>super-admin.conf</code> carries <code>O = system:masters</code> — the page calls it a "break-glass" group that <strong>bypasses the authorization layer entirely</strong>. This difference has real consequences. The program below simulates exactly those two rules (the first output line says it is a simulation, not Kubernetes) and reads the <code>admin.conf</code>… files just built, together with this lesson's <code>rbac-kubeadm.yaml</code>:</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/03-masters-vs-binding.mjs</code></pre>
<p><strong>▶ SIMULATED output (a program written for this lesson, not Kubernetes — it only reads the real files above and applies two rules):</strong></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/authentication/ và trang kubeadm-certs

A. Cụm bình thường (có ClusterRoleBinding kubeadm:cluster-admins)
  admin.conf         user=kubernetes-admin         groups=[kubeadm:cluster-admins] làm được mọi việc? CÓ — qua ClusterRoleBinding kubeadm:cluster-admins -&gt; cluster-admin
  super-admin.conf   user=kubernetes-super-admin   groups=[system:masters]     làm được mọi việc? CÓ — nhóm system:masters bỏ qua lớp phân quyền
  scheduler.conf     user=system:kube-scheduler    groups=[]                   làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)

B. Lỡ xoá ClusterRoleBinding kubeadm:cluster-admins
  admin.conf         user=kubernetes-admin         groups=[kubeadm:cluster-admins] làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)
  super-admin.conf   user=kubernetes-super-admin   groups=[system:masters]     làm được mọi việc? CÓ — nhóm system:masters bỏ qua lớp phân quyền
  scheduler.conf     user=system:kube-scheduler    groups=[]                   làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)</div>
<p>Scenario B is the one to remember: if someone accidentally deletes the <code>kubeadm:cluster-admins</code> ClusterRoleBinding, <code>admin.conf</code> loses its power while <code>super-admin.conf</code> stays intact — that is why it exists, and also why it is so much more dangerous: <strong>no RBAC rule can stop it</strong>. (The simulation ignores every other RBAC rule and has no real apiserver.)</p>
<p>The documentation page also warns directly: avoid sharing <code>super-admin.conf</code> and <code>admin.conf</code>; create least-privilege access for each person (administrators included) and use these two files only for emergencies. The rules for keeping them, from easy to hard:</p>
<ol>
<li><strong>File mode 600, owned by root.</strong> The demo shows mode <code>600</code>. On your VM, check with <code>stat</code> (section 8).</li>
<li><strong>Do not copy <code>admin.conf</code> to a laptop for daily use.</strong> Lessons 2.2/2.4 showed copying it to <code>~/.kube/config</code> for a learning cluster; at a company, no — each person gets a personal certificate through a CSR (lesson 5.3) and narrow RBAC (lesson 5.4).</li>
<li><strong>Not in Git, not in a Docker image, not in a chat channel.</strong></li>
<li><strong>Store <code>super-admin.conf</code> like a second safe</strong> (on the node that generated it, or moved to a secret store), use it when RBAC is broken, and record who used it and when.</li>
<li><strong>Keep the CA key off the node if you can</strong>: the documentation page describes "external CA mode" — leave only <code>ca.crt</code>, remove <code>ca.key</code> from the node, and sign elsewhere (it starts with deleting <code>ca.key</code> and moving <code>super-admin.conf</code> somewhere safe). In exchange, <code>kubeadm</code> cannot manage certificates signed by an external CA and, per the page, automatic rotation of the kubelet client certificate is disabled. This is a trade-off for large organizations, not for a learning cluster.</li>
</ol>
<div class="callout danger"><p><strong>The attacker's view:</strong> whoever gets <code>admin.conf</code> (from a lost laptop, from a Docker image that embedded it by mistake, from a public repo) only needs <code>kubectl --kubeconfig …</code> to have cluster-admin power until the certificate expires — and precisely because a client certificate has no "change password" button, prevention matters more than cure. Whoever gets <code>ca.key</code> is worse off still: they can mint a badge with any CN/O, <code>system:masters</code> included, without touching the cluster. The thorough cure when a CA leak is suspected is to reissue the CA and every certificate — a big job; read the documentation for your exact version before doing it.</p></div>

<h3>7. How it breaks: expired certificates, the wrong CA, a manifest pointing at the wrong file</h3>
<p>A classic story of self-managed kubeadm clusters: the certificates kubeadm generated expire after one year, and one fine day <code>kubectl</code> reports an <code>x509</code> error (expired certificate), then the control plane components cannot talk to each other. The <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue collects Kubernetes incidents the teams told themselves; I have no source-checked postmortem about an expired certificate, so I <strong>do not name a company</strong>. Instead, here is a <strong>HYPOTHETICAL</strong> scenario (not a real incident) as a timeline — common enough that you may meet it on a self-built cluster:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">January this year — build the cluster</div><div class="lz-nsub">The team runs <code>kubeadm init</code>; client and serving certificates are signed that day with a 1-year validity. The cluster runs fine and nobody thinks about certificates.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">All year — no upgrade</div><div class="lz-nsub">The cluster "works", so nobody runs <code>kubeadm upgrade</code> (which renews certificates). No alert about expiry exists.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">January next year — expiry day</div><div class="lz-nsub">Running workloads stay alive (the kubelet already has them), so nobody notices. Then someone types <code>kubectl get pods</code>: <code>x509: certificate has expired or is not yet valid</code>. A control plane static pod that restarts cannot come back.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Out-of-hours firefight</div><div class="lz-nsub">Log into the control plane node, run <code>kubeadm certs renew</code>, restart the static pods, then copy the new <code>admin.conf</code> (lesson 5.2). It takes hours, exactly when nobody is ready.</div></div></div>
</div>
<p><strong>How to prevent it:</strong> (1) a periodic job reads the expiry and <em>alerts 30 days ahead</em> (like the program below); (2) <strong>upgrade on a schedule</strong>, at least once a year — each <code>kubeadm upgrade</code> renews the certificates; (3) put the expiry date in the team calendar. What to remember is the <em>shape</em> of the incident: <strong>it is silent, it arrives on schedule, and it shows only when someone restarts a component or calls the API</strong>. The program <code>05-canh-bao-het-han.mjs</code> below scans the expiry of every certificate (plus a test certificate with 20 days left) and warns when fewer than 30 days remain. It is this lesson's program, not a kubeadm command; "days left" is computed at run time (one run):</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/05-canh-bao-het-han.mjs</code></pre>
<p><strong>▶ REAL output for expiry (<code>openssl</code> reads <code>notAfter</code>); the "days left, warn under 30 days" part is computed by this lesson's own program:</strong></p>
<div class="out">chứng chỉ                         CÒN LẠI     CA hay lá?  trạng thái
apiserver-etcd-client.crt         364 ngày    lá          ok
apiserver-kubelet-client.crt      364 ngày    lá          ok
apiserver.crt                     364 ngày    lá          ok
ca.crt                            3649 ngày   CA          ok
etcd/ca.crt                       3649 ngày   CA          ok
etcd/healthcheck-client.crt       364 ngày    lá          ok
etcd/peer.crt                     364 ngày    lá          ok
etcd/server.crt                   364 ngày    lá          ok
front-proxy-ca.crt                3649 ngày   CA          ok
front-proxy-client.crt            364 ngày    lá          ok
(thử) gan-het-han.crt             19 ngày     lá          CẢNH BÁO: hết hạn trong &lt; 30 ngày</div>
<p>The second failure: a manifest pointing at the wrong file. Every certificate flag of <code>kube-apiserver</code> must point to the right file <em>and</em> the file must be signed by the right CA. <code>04-doi-chieu-manifest.mjs</code> reads two sample manifests (one correct, one broken in three places: a typo <code>apiserver.kay</code>, the cluster CA given to <code>--etcd-cafile</code>, the apiserver certificate given to <code>--proxy-client-cert-file</code>) and checks them against the real PKI. The "which flag needs which CA" table comes from the <em>Certificate paths</em> table of the PKI page; the program ignores other flags and does not run an apiserver.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/04-doi-chieu-manifest.mjs</code></pre>
<p><strong>▶ SIMULATED output (a program written for this lesson, no apiserver is run): it really reads two YAML files and the real PKI, then does the flag ↔ file ↔ CA check itself:</strong></p>
<div class="out">== kube-apiserver.yaml
  ok   --client-ca-file                   -&gt; ca.crt
  ok   --tls-cert-file                    -&gt; apiserver.crt
  ok   --tls-private-key-file             -&gt; apiserver.key
  ok   --kubelet-client-certificate       -&gt; apiserver-kubelet-client.crt
  ok   --kubelet-client-key               -&gt; apiserver-kubelet-client.key
  ok   --etcd-cafile                      -&gt; etcd/ca.crt
  ok   --etcd-certfile                    -&gt; apiserver-etcd-client.crt
  ok   --etcd-keyfile                     -&gt; apiserver-etcd-client.key
  ok   --requestheader-client-ca-file     -&gt; front-proxy-ca.crt
  ok   --proxy-client-cert-file           -&gt; front-proxy-client.crt
  ok   --proxy-client-key-file            -&gt; front-proxy-client.key
  ok   --service-account-key-file         -&gt; sa.pub
  =&gt; manifest khớp PKI
== kube-apiserver-hong.yaml
  ok   --client-ca-file                   -&gt; ca.crt
  ok   --tls-cert-file                    -&gt; apiserver.crt
  LỖI  --tls-private-key-file             -&gt; apiserver.kay: tệp KHÔNG tồn tại
  ok   --kubelet-client-certificate       -&gt; apiserver-kubelet-client.crt
  ok   --kubelet-client-key               -&gt; apiserver-kubelet-client.key
  LỖI  --etcd-cafile                      -&gt; ca.crt  SAI CA: cần etcd-ca, tệp này là CA kubernetes
  ok   --etcd-certfile                    -&gt; apiserver-etcd-client.crt
  ok   --etcd-keyfile                     -&gt; apiserver-etcd-client.key
  ok   --requestheader-client-ca-file     -&gt; front-proxy-ca.crt
  LỖI  --proxy-client-cert-file           -&gt; apiserver.crt  SAI CA: cần kubernetes-front-proxy-ca, tệp này là do kubernetes
  ok   --proxy-client-key-file            -&gt; front-proxy-client.key
  ok   --service-account-key-file         -&gt; sa.pub
  =&gt; 3 chỗ sai — kube-apiserver sẽ lỗi lúc khởi động hoặc lúc nối thành phần liên quan

sa.key và sa.pub có phải một cặp? (so khoá công khai suy ra từ sa.key với sa.pub)
  KHỚP — cặp khoá ký/kiểm token service account</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing a static pod manifest and assuming "applied".</strong> The kubelet re-reads <code>/etc/kubernetes/manifests/</code> by itself and recreates the pod when the file changes, but if you mistype a certificate path the apiserver does not come up, and <code>kubectl</code> no longer works to show you the error. You then have to go down to the node: <code>crictl ps -a</code>, <code>crictl logs</code>, <code>journalctl -u kubelet</code> (see lesson 1.5). Always <strong>back up the manifest before editing</strong> (put the copy <em>outside</em> the manifests folder — a stray file in there is also read by the kubelet as a pod).</p></div>

<h3>8. On your virtual machines — real commands (type 2)</h3>
<p>This part runs on the control plane node of your cluster (the <code>cp1</code> machine from lesson 2.2; with kind, enter the control-plane container with <code>docker exec</code>). Read <em>your own</em> cluster; do not trust my table.</p>
<pre><code class="language-bash">sudo ls -R /etc/kubernetes/pki | head -40
sudo ls -l /etc/kubernetes/*.conf
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -subject -issuer -enddate -ext subjectAltName
sudo openssl x509 -in /etc/kubernetes/pki/etcd/server.crt -noout -subject -issuer -enddate
sudo grep -E -e '--(client-ca|tls-cert|etcd-cafile|etcd-certfile|requestheader-client-ca|proxy-client-cert)' /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the <code>pki</code> folder holds the three CAs (<code>ca.crt</code>, <code>etcd/ca.crt</code>, <code>front-proxy-ca.crt</code>) with the leaf certificates and <code>sa.key</code>/<code>sa.pub</code>; <code>apiserver.crt</code> has the cluster CA (CN <code>kubernetes</code>) as <code>issuer</code> and a SAN containing the <code>kubernetes.default…</code> Service names and the node IP; <code>etcd/server.crt</code> has issuer <code>etcd-ca</code>; the flags in the manifest point to the right <code>/etc/kubernetes/pki/…</code> paths; the certificate embedded in <code>admin.conf</code> has <code>O = kubeadm:cluster-admins</code> (or <code>system:masters</code> if kubeadm is older than 1.29). <strong>Done when:</strong> you can answer, without looking at the table, "which CA signed certificate X and when does it expire".</p></div>
<pre><code class="language-bash">sudo stat -c '%a %U:%G %n' /etc/kubernetes/admin.conf /etc/kubernetes/pki/ca.key /etc/kubernetes/pki/etcd/ca.key
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> one <code>stat</code> line per file with mode, owner and name (expect a tight mode and root as owner — if it is wider, that needs fixing); <code>kubeadm certs check-expiration</code> prints two tables: leaf certificates (columns CERTIFICATE, EXPIRES, RESIDUAL TIME, CERTIFICATE AUTHORITY, EXTERNALLY MANAGED) and CAs (much longer validity). The excerpt of the <em>Certificate Management with kubeadm</em> page (read through a summarizing tool, not checked against the original text) says this list covers the certificates in <code>pki/</code> and those embedded in <code>admin.conf</code>, <code>controller-manager.conf</code> and <code>scheduler.conf</code>; from kubeadm 1.29 the table also has a <code>super-admin.conf</code> row — but <strong>the table only has rows for the files present on the node where you run the command</strong>: <code>super-admin.conf</code> is generated only on the node that ran <code>kubeadm init</code>, so on a control plane without that file it is not listed. <code>kubelet.conf</code> is not in the list because the kubelet rotates its own client certificate. Compare with the real output on your cluster. How to renew: lesson 5.2.</p></div>

<h3>9. For cuongthai.com: how this is done today, and when you would need it</h3>
<p>cuongthai.com runs on one VPS with Docker Compose and no cluster, so there is no internal certificate set to manage. The only certificate to care about is the public HTTPS one at the reverse proxy — issued by ACME and <em>renewed automatically</em> (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a>). Between containers, Compose's internal network does not require mTLS; secrets live in the <code>.env</code> on the VPS. A Kubernetes cluster is different: dozens of internal certificates, <em>every</em> component authenticates the others with them, and the CA is held by <em>you</em> — so "auto-renewal" is no longer free: kubeadm renews only when you upgrade or run a command. When is it worth it? When you really need many nodes, many teams, separated permissions; with one VPS + scripts, keep what you have. With a managed cluster (EKS/GKE/AKS), the control plane CA and certificates are the provider's job; the team's work shifts to access (kubeconfigs, RBAC) — that part of this lesson stays fully relevant.</p>

<h3>10. How it is done at a company</h3>
<ul>
<li><strong>The kubeadm configuration lives in Git</strong> (no keys, no kubeconfigs); certificates never go into Git.</li>
<li><strong>Certificate expiry alerts</strong>: a periodic job runs <code>kubeadm certs check-expiration</code> or reads expiry with openssl like <code>05-canh-bao-het-han.mjs</code> and feeds monitoring; the threshold (e.g. 30 days) is the team's choice. Scheduled upgrades also renew certificates (lesson 5.2).</li>
<li><strong>Back up <code>/etc/kubernetes/pki</code></strong> together with the etcd backup, stored off the cluster and encrypted: losing <code>ca.key</code> or <code>sa.key</code> makes recovery much harder (lesson 2.5 already said certificates must be moved between control planes).</li>
<li><strong>cluster-admin for a few people only</strong>, each with a personal certificate; <code>super-admin.conf</code> is an emergency door with a procedure and a log. Every change touching the control plane goes through a change request.</li>
<li><strong>A DevOps intern in the first week</strong> is usually not handed <code>admin.conf</code> — you will receive a narrow-permission kubeconfig. What to do is <em>read</em> it: <code>kubectl config view --minify</code> tells you which context you are in, so you do not type into production by mistake.</li>
</ul>

<h3>11. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Suggested time: 8 minutes.</strong> On the control plane node of a kubeadm cluster: (a) write the expiry date of <code>apiserver.crt</code> into <code>/tmp/apiserver-expiry.txt</code>; (b) write the CN line of the CA that signed <code>etcd/server.crt</code> (the <code>commonName</code> line) into <code>/tmp/etcd-issuer.txt</code>; (c) write the group (O) line of the certificate embedded in <code>admin.conf</code> (the <code>organizationName</code> line) into <code>/tmp/admin-group.txt</code>.</p>
<pre><code class="language-bash">sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate &gt; /tmp/apiserver-expiry.txt
sudo openssl x509 -in /etc/kubernetes/pki/etcd/server.crt -noout -issuer -nameopt multiline | grep commonName &gt; /tmp/etcd-issuer.txt
sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -nameopt multiline | grep organizationName &gt; /tmp/admin-group.txt
cat /tmp/apiserver-expiry.txt /tmp/etcd-issuer.txt /tmp/admin-group.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> three lines: <code>notAfter=…</code> a date about a year from now if the cluster is new; <code>commonName                = etcd-ca</code>; <code>organizationName          = kubeadm:cluster-admins</code> (tried with openssl 4.1.0 on this lesson's sample PKI; the spacing may differ by openssl version, but the field names <code>commonName</code>/<code>organizationName</code> stay). <strong>Done when:</strong> the three files hold the right data and no private key was printed.</p></div>

<h3>12. What the interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "How many CAs does a kubeadm cluster have, and what are they for?"</strong> Model answer: three — the cluster CA (signs the apiserver certificate and the clients), the etcd CA (only for etcd and etcd's clients), the front-proxy CA (for extension APIs). Follow-up: <em>why separate them?</em> Limiting the blast radius — a cluster badge cannot open etcd. Common mistake: saying "one CA for everything".</li>
<li><strong>Fresher — "Where does Kubernetes store users?"</strong> Model answer: there is no User object; with client certificates, CN is the user name and O is the group; permissions come from RBAC. Follow-up: <em>how does <code>system:masters</code> differ from <code>cluster-admin</code>?</em> — the former bypasses authorization, the latter is a ClusterRole attached by a binding. Mistake: believing there is a <code>kubectl create user</code>.</li>
<li><strong>1–2 years — "kubectl says x509 certificate has expired — what do you do?"</strong> Model answer: check expiry with <code>kubeadm certs check-expiration</code> on the control plane, renew and restart the static pods (lesson 5.2), re-check the kubeconfigs. Follow-up: <em>why does the kubelet not expire?</em> — it rotates its own certificate under <code>/var/lib/kubelet/pki</code>. Mistake: fixing a worker node instead of the control plane, or forgetting to update <code>~/.kube/config</code> after renewing <code>admin.conf</code>.</li>
<li><strong>3+ years — "admin.conf leaked, what do you do?"</strong> Model answer: treat it as a security incident; a client certificate cannot be revoked as neatly as a password, so assess the scope (audit log, lesson 5.5), tighten the RBAC of the group involved, and if needed reissue certificates/the CA following the documentation for your version. Follow-up: <em>why is <code>super-admin.conf</code> harder to neutralize?</em> — because <code>system:masters</code> does not go through RBAC. Mistake: thinking deleting a ClusterRoleBinding is enough (scenario B in section 6 only disables <code>admin.conf</code>).</li>
</ul>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">Lesson 5.2</a>: check-expiration, renewal, kubelet rotation. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>: giving one person a certificate through a CertificateSigningRequest. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>: RBAC for administrators and the emergency door. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>: audit log, Secret encryption.</li>
<li>Deeper cluster security (CKS): the <a href="/courses/cloud-container-security">cloud-container-security</a> course. Automating cluster builds including PKI: <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash chay/cka-5-1-pki/00-pki.sh</code>, then <code>node chay/cka-5-1-pki/01-doc-chung-chi.mjs</code>; point out which certificate is signed by which CA.</li>
<li>Run <code>node chay/cka-5-1-pki/04-doi-chieu-manifest.mjs</code>; fix <code>kube-apiserver-hong.yaml</code> yourself until it matches, then re-run until both manifests match.</li>
<li>Run <code>node chay/cka-5-1-pki/03-masters-vs-binding.mjs</code>; explain in words why scenario B disables only <code>admin.conf</code>.</li>
<li>On the <code>cp1</code> VM, do the task in section 11 and read <code>kubeadm certs check-expiration</code>.</li>
</ol><p><strong>Done when:</strong> both manifests print <code>manifest khớp PKI</code>, and you can say, without looking at the lesson, which CA signed <code>apiserver-etcd-client.crt</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PKI (Public Key Infrastructure)</span><span class="v">The set of CAs, certificates and keys the whole cluster uses to authenticate itself.</span></div>
  <div class="kv"><span class="k">CA (Certificate Authority)</span><span class="v">The party holding the signing key; the cluster has three: cluster, etcd, front-proxy.</span></div>
  <div class="kv"><span class="k">mTLS (mutual TLS)</span><span class="v">Both server and client present certificates.</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">A YAML file with cluster, user, context — with kubeadm, the user in <code>admin.conf</code> etc. embeds the certificate and key (<code>kubelet.conf</code> points to a file).</span></div>
  <div class="kv"><span class="k">CN / O (Common Name / Organization)</span><span class="v">In a client certificate: CN becomes the user name, O becomes the group.</span></div>
  <div class="kv"><span class="k">SAN (Subject Alternative Name)</span><span class="v">The list of names/IPs a server certificate may stand for.</span></div>
  <div class="kv"><span class="k">system:masters</span><span class="v">The "break-glass" group that bypasses the authorization layer.</span></div>
  <div class="kv"><span class="k">front-proxy</span><span class="v">The path the apiserver uses to forward requests to extension APIs, with its own CA.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A kubeadm cluster has three separate CAs — cluster, etcd, front-proxy — so that one badge in the wrong hands does not open every door.</li>
<li>Every leaf certificate has its own signer, kind (server/client) and expiry; read them with <code>openssl x509</code> instead of memorizing a table.</li>
<li>CN is the user name, O is the group; Kubernetes has no User object.</li>
<li><code>admin.conf</code> is powerful through the <code>kubeadm:cluster-admins</code> group bound to <code>cluster-admin</code>; <code>super-admin.conf</code> is stronger because <code>system:masters</code> bypasses RBAC.</li>
<li>Keep file modes tight, do not copy it around, give each person a personal certificate, and watch certificate expiry in advance.</li>
<li>A wrong CA, a wrong path in a manifest or an expiry only shows when components connect — check beforehand.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The certificate list, signing CAs, O groups and each component's flags — compare with your cluster.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Default validity, check-expiration, admin.conf/super-admin.conf, external CA mode.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">How the cluster signs certificates for users — the base for lesson 5.3.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · PKI của cụm</span>
<h2>Cụm Kubernetes là một toà nhà phát thẻ: ba con dấu (CA), hàng chục tấm thẻ — và một tệp admin.conf mở được mọi cửa</h2>
<p class="lead">Mọi thành phần của cụm nói chuyện với nhau bằng TLS hai chiều, nên cả cụm chạy trên một bộ chứng chỉ nằm trong <code>/etc/kubernetes/pki</code> cùng vài tệp kubeconfig. Bài này dạy bạn nhìn thấy bộ thẻ đó: có ba CA (nơi đóng dấu), chứng chỉ nào thuộc về ai và do CA nào ký, đọc chúng bằng <code>openssl</code>, và vì sao <code>admin.conf</code> là chìa khoá vạn năng cần được giữ như chìa khoá két.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-1-pki/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-1-pki/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3 — Chứng chỉ, chuỗi tin cậy và CA</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">nginx 6.1 — Chuỗi chứng chỉ</a>: một <strong>CA</strong> (Certificate Authority — nhà cấp chứng chỉ) dùng khoá riêng của mình ký lên chứng chỉ của người khác; ai tin CA thì tin mọi chứng chỉ do nó ký. Chứng chỉ có tên (subject), người ký (issuer), hạn dùng và công dụng. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> đã cho bạn thấy <code>kubeadm init</code> sinh các tệp này; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> đã dùng ba tệp của etcd để gõ <code>etcdctl</code>.</p></div>
<p>Những bài trước coi chứng chỉ là "đồ có sẵn". Bài này mở nó ra thành <strong>một bản đồ</strong>: tệp nào, do ai ký, ai tin ai, ai hết hạn trước. Hình dung toà nhà của khoá này: mỗi thành phần của cụm là một nhân viên, mỗi cửa nội bộ có đầu đọc thẻ. Có <strong>ba phòng đóng dấu</strong> khác nhau (ba CA), mỗi phòng phát thẻ cho một khu. Thẻ có hạn một năm; con dấu có hạn mười năm. Thẻ của quản trị viên trưởng (<code>admin.conf</code>) mở được mọi cửa — và đó là chỗ bạn phải cẩn thận nhất.</p>

<h3>2. Ba CA — ba phòng đóng dấu, ba khu tin cậy</h3>
<p>Theo trang <em>PKI certificates and requirements</em> của kubernetes.io, cụm kubeadm có <strong>ba CA</strong> (kèm một cặp khoá không phải chứng chỉ là <code>sa.key</code>/<code>sa.pub</code>, mục 3):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CA của cụm — <code>ca.crt</code> / <code>ca.key</code> (CN = kubernetes)</div><div class="lz-nsub">Ký chứng chỉ của kube-apiserver (server), của các client nói với apiserver (kubelet, scheduler, controller-manager, quản trị viên) và <code>apiserver-kubelet-client</code>. Apiserver dùng <code>ca.crt</code> làm <code>--client-ca-file</code>: ai xuất trình thẻ do CA này ký thì được xác thực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CA của etcd — <code>etcd/ca.crt</code> / <code>etcd/ca.key</code> (CN = etcd-ca)</div><div class="lz-nsub">Ký chứng chỉ server và peer của etcd, <code>healthcheck-client</code> và <code>apiserver-etcd-client</code>. Etcd chỉ tin CA này (<code>--trusted-ca-file</code>). Bài 4.1 đã cho thấy: chứng chỉ do CA cụm ký <em>không</em> mở được etcd.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CA front-proxy — <code>front-proxy-ca.crt</code> / <code>.key</code> (CN = kubernetes-front-proxy-ca)</div><div class="lz-nsub">Ký <code>front-proxy-client</code>, tấm thẻ apiserver dùng khi chuyển tiếp yêu cầu tới một API mở rộng (aggregated API — vd metrics-server). Theo trang tài liệu, chứng chỉ front-proxy chỉ cần khi dùng tầng gộp API (aggregation layer).</div></div></div>
</div>
<p><strong>Vì sao tách ba, không dùng một CA cho tất cả?</strong> Để giới hạn thiệt hại (<em>blast radius</em>): một thẻ do CA cụm ký, dù rơi vào tay ai, vẫn không mở được cửa etcd — két sắt có người gác riêng. Cũng vì vậy <code>etcd/ca.key</code> là con dấu quan trọng bậc nhất: ai giữ nó thì tự phát được thẻ vào etcd, tức vào thẳng sổ cái.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Thời hạn mặc định</span><span class="v">Theo trang <em>Certificate Management with kubeadm</em>: chứng chỉ client do kubeadm sinh hết hạn sau <strong>1 năm</strong>; trong <code>kubeadm.k8s.io/v1beta4</code> có <code>certificateValidityPeriod: 8760h</code> (1 năm) và <code>caCertificateValidityPeriod: 87600h</code> (10 năm) — bài 2.4 đã đọc hai trường này.</span></div>
  <div class="kv"><span class="k">Gia hạn</span><span class="v">Chưa học ở đây: <code>kubeadm certs check-expiration</code> và <code>renew</code> là việc của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a>. Bài này chỉ dạy <em>đọc</em> hạn.</span></div>
</div>

<h3>3. Chứng chỉ nào của ai</h3>
<p>Bảng dưới là các chứng chỉ trong <code>/etc/kubernetes/pki</code>, đọc từ trang tài liệu (tên CN là mặc định theo trang; <strong>bạn luôn nên tự đọc bằng openssl trên cụm của mình</strong> — mục 5 chỉ cách). Cột "ai dùng" là điều dễ nhầm nhất: <em>server</em> là thẻ để chứng minh "tôi đúng là máy này", <em>client</em> là thẻ để chứng minh "tôi đúng là người này".</p>
<table>
<thead><tr><th>Tệp (trong pki/)</th><th>CA ký</th><th>Loại</th><th>Ai xuất trình, cho ai xem</th></tr></thead>
<tbody>
<tr><td><code>apiserver.crt</code></td><td>CA cụm</td><td>server</td><td>kube-apiserver xuất trình cho mọi client (kubectl, kubelet…). Có danh sách tên/IP (SAN) mà nó được phép đại diện.</td></tr>
<tr><td><code>apiserver-kubelet-client.crt</code></td><td>CA cụm</td><td>client</td><td>apiserver xuất trình khi gọi ngược vào kubelet (vd <code>kubectl logs</code>, <code>exec</code>).</td></tr>
<tr><td><code>/var/lib/kubelet/pki/kubelet.crt</code> <em>(nằm ngoài <code>pki/</code>)</em></td><td>mặc định: tự ký; có <code>serverTLSBootstrap</code> + duyệt CSR: CA cụm</td><td>server</td><td>kubelet xuất trình cho apiserver khi apiserver gọi vào (<code>kubectl logs</code>, <code>exec</code>) — đây là chứng chỉ mà <code>apiserver-kubelet-client</code> kết nối tới. Lỗi <code>x509</code> khi <code>logs</code>/<code>exec</code> thường nằm ở cặp này.</td></tr>
<tr><td><code>apiserver-etcd-client.crt</code></td><td>CA etcd</td><td>client</td><td>apiserver xuất trình cho etcd để đọc/ghi sổ cái.</td></tr>
<tr><td><code>front-proxy-client.crt</code></td><td>CA front-proxy</td><td>client</td><td>apiserver xuất trình cho API mở rộng.</td></tr>
<tr><td><code>etcd/server.crt</code></td><td>CA etcd</td><td>server (+ client)</td><td>etcd xuất trình cho client của nó (cổng 2379).</td></tr>
<tr><td><code>etcd/peer.crt</code></td><td>CA etcd</td><td>server (+ client)</td><td>các thành viên etcd xác nhận nhau (cổng 2380) — dùng trong cụm etcd nhiều thành viên (bài 2.5).</td></tr>
<tr><td><code>etcd/healthcheck-client.crt</code></td><td>CA etcd</td><td>client</td><td>dùng cho kiểm tra sức khoẻ etcd (và là tấm thẻ bạn đã dùng ở bài 4.1).</td></tr>
<tr><td><code>sa.key</code>, <code>sa.pub</code></td><td>— (không phải chứng chỉ)</td><td>cặp khoá</td><td>controller-manager dùng <code>sa.key</code> ký token của service account; apiserver dùng <code>sa.pub</code> kiểm token (<code>--service-account-key-file</code>).</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chỗ trang tài liệu tự ghi hai cách:</strong> với <code>apiserver-kubelet-client</code>, bảng ghi nhóm (O) là <code>system:masters</code> nhưng chú thích bên dưới nói có thể dùng nhóm ít quyền hơn và kubeadm dùng <code>kubeadm:cluster-admins</code>. Đừng học thuộc — hãy đọc chứng chỉ trên cụm của bạn (mục 5). Trong demo của bài tôi đặt nhóm <code>kubeadm:cluster-admins</code> cho tệp này và <em>tên CN của chứng chỉ etcd server/peer trong demo là do tôi đặt</em>; tên thật trên cụm bạn có thể khác.</p></div>
<p>Điều thú vị: kubelet có <strong>hai</strong> chứng chỉ riêng trong <code>/var/lib/kubelet/pki</code>, không nằm trong <code>/etc/kubernetes/pki</code>. (1) <em>Chứng chỉ client</em> (<code>kubelet-client-current.pem</code>, là liên kết tới tệp có dấu thời gian): kubelet xuất trình cho apiserver; <code>kubelet.conf</code> chỉ <em>trỏ tới</em> tệp này. Nó tự xoay theo trang <em>Certificate Management with kubeadm</em> (bài 5.2 nói tiếp). (2) <em>Chứng chỉ serving</em> (<code>kubelet.crt</code>): kubelet xuất trình khi bị gọi vào. Theo trang đó, mặc định chứng chỉ này do kubeadm dựng là <strong>tự ký</strong> — nghĩa là không có CA nào đứng sau, nên các dịch vụ ngoài như metrics-server không xác minh được nó bằng TLS. Muốn chứng chỉ serving do CA cụm ký, bật <code>serverTLSBootstrap: true</code> trong cấu hình kubelet: mỗi kubelet gửi một CSR (loại <code>kubernetes.io/kubelet-serving</code>) và quản trị viên phải duyệt bằng <code>kubectl certificate approve</code>, vì các controller mặc định không tự duyệt loại này (theo trang kubeadm-certs và trang TLS bootstrapping; đọc qua công cụ tóm tắt). Quy trình CSR: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">bài 5.3</a>; gia hạn và xoay: bài 5.2.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">kubectl / kubelet / scheduler</span><span class="lz-t">→ apiserver</span><span class="lz-d">Client xuất trình thẻ do CA cụm ký; apiserver xuất trình <code>apiserver.crt</code> (server). Hai chiều: mTLS.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ etcd</span><span class="lz-d">Xuất trình <code>apiserver-etcd-client.crt</code> (CA etcd ký). Etcd chỉ tin <code>etcd/ca.crt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ kubelet</span><span class="lz-d">Xuất trình <code>apiserver-kubelet-client.crt</code> (CA cụm ký) khi cần log, exec, port-forward.</span></div>
  <div class="lz-step"><span class="lz-k">apiserver</span><span class="lz-t">→ API mở rộng</span><span class="lz-d">Xuất trình <code>front-proxy-client.crt</code> (CA front-proxy ký) kèm thông tin người gọi.</span></div>
</div>

<h3>4. Cây thư mục /etc/kubernetes — chứng chỉ ở đâu, kubeconfig ở đâu</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki/</span><span class="lz-v">3 CA, chứng chỉ lá, <code>sa.key/sa.pub</code>; thư mục con <code>etcd/</code> cho CA và chứng chỉ của etcd.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v"><code>admin.conf</code>, <code>super-admin.conf</code>, <code>kubelet.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> — kubeconfig của từng "danh tính". Bốn tệp <code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> <em>nhúng</em> chứng chỉ + khoá client (<code>client-certificate-data</code>, <code>client-key-data</code>). <code>kubelet.conf</code> thì <em>không nhúng</em>: nó trỏ tới <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests/</span><span class="lz-v">Manifest static pod; các cờ <code>--tls-cert-file</code>, <code>--etcd-cafile</code>… trỏ về <code>pki/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet/pki/</span><span class="lz-v">Chứng chỉ riêng của kubelet (tự xoay).</span></div>
</div>
<p>Một <strong>kubeconfig</strong> là tệp YAML gồm ba nhóm thông tin: <em>cluster</em> (địa chỉ apiserver + CA để tin nó), <em>user</em> (chứng chỉ và khoá riêng của bạn) và <em>context</em> (ghép user với cluster). Với bốn tệp <code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> do kubeadm sinh, chứng chỉ và khoá nằm <strong>ngay trong tệp</strong> dạng base64 (<code>client-certificate-data</code>, <code>client-key-data</code>) — nên với chúng, <em>tệp kubeconfig chính là chìa khoá</em>, không cần thêm gì. <code>kubelet.conf</code> là ngoại lệ: thay vì <code>*-data</code>, nó có hai dòng <code>client-certificate</code> và <code>client-key</code> cùng trỏ tới <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>; muốn dùng danh tính kubelet thì phải đọc được tệp <code>.pem</code> đó trên node.</p>
<table>
<thead><tr><th>Tệp</th><th>CN</th><th>O (nhóm)</th><th>Ai dùng</th></tr></thead>
<tbody>
<tr><td><code>admin.conf</code></td><td>kubernetes-admin</td><td>kubeadm:cluster-admins</td><td>quản trị viên; có trên mọi control plane do kubeadm quản lý</td></tr>
<tr><td><code>super-admin.conf</code></td><td>kubernetes-super-admin</td><td>system:masters</td><td>lối khẩn cấp; chỉ sinh ở node chạy <code>kubeadm init</code> (theo trang tài liệu)</td></tr>
<tr><td><code>kubelet.conf</code></td><td>system:node:&lt;tên node&gt;</td><td>system:nodes</td><td>kubelet của node đó; trỏ tới <code>kubelet-client-current.pem</code>, không nhúng</td></tr>
<tr><td><code>controller-manager.conf</code></td><td>system:kube-controller-manager</td><td>—</td><td>kube-controller-manager</td></tr>
<tr><td><code>scheduler.conf</code></td><td>system:kube-scheduler</td><td>—</td><td>kube-scheduler</td></tr>
</tbody></table>
<div class="callout ok"><p>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> đã nói <code>super-admin.conf</code> và nhóm <code>kubeadm:cluster-admins</code> chỉ có từ kubeadm 1.29; cụm cũ hơn chỉ có <code>admin.conf</code> thuộc <code>system:masters</code>. Nếu cụm bạn không có <code>super-admin.conf</code>, đó là lý do.</p></div>

<h3>5. Chứng chỉ trở thành "người dùng" thế nào: CN là tên, O là nhóm</h3>
<p>Kubernetes <strong>không có đối tượng User</strong> (bài 5.3 sẽ dùng điều này). Khi apiserver nhận một chứng chỉ client hợp lệ — nghĩa là do CA trong <code>--client-ca-file</code> ký — nó đọc: <strong>CN</strong> (Common Name — tên chung) làm <em>tên người dùng</em>, và mỗi <strong>O</strong> (Organization — tổ chức) làm <em>một nhóm</em>. Quyền sau đó do RBAC quyết, gắn theo tên hoặc nhóm. Vậy <code>admin.conf</code> mạnh vì chứng chỉ của nó mang nhóm <code>kubeadm:cluster-admins</code>, và nhóm này được gắn vào ClusterRole <code>cluster-admin</code>.</p>
<p><em>Cách đọc nhãn trong bài:</em> mỗi khối output có nhãn <strong>THẬT</strong> (lệnh có sẵn như <code>openssl</code>, <code>kubectl</code> in ra) hoặc <strong>MÔ PHỎNG</strong> (chương trình do bài viết tự dựng lại một quy tắc). Hãy luôn nhìn nhãn trước khi tin một dòng output.</p>
<p>Hãy tự xem bằng chương trình. Trước hết dựng một PKI giống cấu trúc kubeadm trong <code>tmp/pki-5-1/</code> bằng <strong>openssl thật</strong> (3 CA, các chứng chỉ lá, <code>sa.key/sa.pub</code>, bốn kubeconfig). Đây <em>không</em> phải PKI của cụm nào — chỉ cùng hình dạng. Máy bạn cần Node 22+ và <code>openssl</code>; các chương trình đọc YAML bằng gói <code>js-yaml</code> có trong thư mục khoá học.</p>
<pre><code class="language-bash">bash chay/cka-5-1-pki/00-pki.sh</code></pre>
<p><strong>▶ Output THẬT — <code>bash</code> + <code>openssl</code> chạy trên máy soạn:</strong></p>
<div class="out">== cây tệp vừa dựng (tmp/pki-5-1)
   pki/apiserver-etcd-client.crt
   pki/apiserver-etcd-client.key
   pki/apiserver-kubelet-client.crt
   pki/apiserver-kubelet-client.key
   pki/apiserver.crt
   pki/apiserver.key
   pki/ca.crt
   pki/ca.key
   pki/etcd/ca.crt
   pki/etcd/ca.key
   pki/etcd/healthcheck-client.crt
   pki/etcd/healthcheck-client.key
   pki/etcd/peer.crt
   pki/etcd/peer.key
   pki/etcd/server.crt
   pki/etcd/server.key
   pki/front-proxy-ca.crt
   pki/front-proxy-ca.key
   pki/front-proxy-client.crt
   pki/front-proxy-client.key
   pki/sa.key
   pki/sa.pub
   admin.conf
   controller-manager.conf
   scheduler.conf
   super-admin.conf</div>
<p>Rồi đọc từng chứng chỉ (<code>01-doc-chung-chi.mjs</code> gọi <code>openssl x509</code>): ai là CN, nhóm nào, ai ký, công dụng gì, SAN nào, và chuỗi có kiểm qua được không. Đo trên máy soạn (macOS arm64, openssl 4.1.0) — chữ lỗi của máy bạn có thể khác chút.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/01-doc-chung-chi.mjs</code></pre>
<p><strong>▶ Output THẬT — do <code>openssl x509</code> và <code>openssl verify</code> in ra (Node chỉ căn cột):</strong></p>
<div class="out">tệp                               CN                              O                         CA ký (issuer CN)
ca.crt                            kubernetes                      -                         kubernetes
etcd/ca.crt                       etcd-ca                         -                         etcd-ca
front-proxy-ca.crt                kubernetes-front-proxy-ca       -                         kubernetes-front-proxy-ca
apiserver.crt                     kube-apiserver                  -                         kubernetes
apiserver-kubelet-client.crt      kube-apiserver-kubelet-client   kubeadm:cluster-admins    kubernetes
apiserver-etcd-client.crt         kube-apiserver-etcd-client      system:masters            etcd-ca
front-proxy-client.crt            front-proxy-client              -                         kubernetes-front-proxy-ca
etcd/server.crt                   cp1                             -                         etcd-ca
etcd/peer.crt                     cp1                             -                         etcd-ca
etcd/healthcheck-client.crt       kube-etcd-healthcheck-client    system:masters            etcd-ca

Công dụng (Extended Key Usage) — server hay client?
  apiserver.crt: serverAuth
  apiserver-kubelet-client.crt: clientAuth
  etcd/server.crt: serverAuth + clientAuth
  etcd/healthcheck-client.crt: clientAuth

SAN của apiserver.crt (tên/IP mà chứng chỉ này được phép đại diện):
  DNS:cp1, DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local, IP Address:10.96.0.1, IP Address:192.168.56.11

Kiểm chuỗi bằng openssl verify:
  apiserver.crt            qua ca.crt             -&gt; OK
  etcd/server.crt          qua etcd/ca.crt        -&gt; OK
  front-proxy-client.crt   qua front-proxy-ca.crt -&gt; OK
  apiserver-etcd-client    qua ca.crt (SAI CA)    -&gt; LỖI: error 20 at 0 depth lookup: unable to get local issuer certificate
  front-proxy-client.crt   qua ca.crt (SAI CA)    -&gt; LỖI: error 20 at 0 depth lookup: unable to get local issuer certificate</div>
<p>Đọc kết quả:</p>
<ul>
<li>Ba CA tự ký (CN trùng issuer) — mỗi CA là gốc của riêng nó.</li>
<li>Chứng chỉ của etcd và <code>apiserver-etcd-client</code> đều do <code>etcd-ca</code> ký; <code>front-proxy-client</code> do CA front-proxy ký; phần còn lại do CA cụm.</li>
<li>Cột công dụng: <code>apiserver.crt</code> chỉ là <em>server</em>; các chứng chỉ client chỉ là <em>client</em>; chứng chỉ server của etcd có cả hai (như bài 4.1 đã thấy).</li>
<li>SAN của <code>apiserver.crt</code> liệt kê mọi tên/IP có thể dùng để gọi apiserver (tên trong cụm như <code>kubernetes.default.svc</code>, IP của Service, IP của máy). Gọi bằng tên ngoài danh sách thì TLS từ chối — đó là lý do thêm <code>certSANs</code> khi dùng địa chỉ cân bằng tải (bài 2.5).</li>
<li>Hai dòng cuối: đưa nhầm CA (CA cụm cho chứng chỉ của etcd/front-proxy) ⇒ <code>unable to get local issuer certificate</code>. Cùng một lỗi "sai CA" mà bạn sẽ thấy ở mọi bài sau.</li>
</ul>
<p>Rồi mở kubeconfig (<code>02-kubeconfig.mjs</code>): giải mã chứng chỉ nhúng, hỏi xem do CA nào ký, và cho <code>kubectl</code> (bản client thật, không cần cụm) đọc cùng tệp — chú ý kubectl tự che dữ liệu nhạy cảm bằng <code>DATA+OMITTED</code>.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/02-kubeconfig.mjs</code></pre>
<p><strong>▶ Output THẬT — <code>openssl</code> giải mã chứng chỉ nhúng và bản <code>kubectl</code> client thật:</strong></p>
<div class="out">tệp                       user (trong kubeconfig)             CN trong chứng chỉ                  O (nhóm)                chứng chỉ       mode 
admin.conf                kubernetes-admin                    kubernetes-admin                    kubeadm:cluster-admins  ký bởi CA cụm   600  
super-admin.conf          kubernetes-super-admin              kubernetes-super-admin              system:masters          ký bởi CA cụm   600  
controller-manager.conf   system:kube-controller-manager      system:kube-controller-manager      -                       ký bởi CA cụm   600  
scheduler.conf            system:kube-scheduler               system:kube-scheduler               -                       ký bởi CA cụm   600  

Trường của admin.conf (chỉ liệt kê KHOÁ, không in giá trị khoá riêng):
  cluster: certificate-authority-data, server
  user   : client-certificate-data, client-key-data
  server : https://192.168.56.11:6443 | current-context: kubernetes-admin@kubernetes

$ kubectl --kubeconfig tmp/pki-5-1/admin.conf config view --minify   (kubectl client THẬT, không cần cụm; dữ liệu nhạy cảm được che)
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: kubernetes
contexts:
- context:
    cluster: kubernetes
    user: kubernetes-admin
  name: kubernetes-admin@kubernetes
current-context: kubernetes-admin@kubernetes
kind: Config
users:
- name: kubernetes-admin
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>kubectl config view</code> đã "an toàn để dán lên chat".</strong> Mặc định kubectl che <code>client-certificate-data</code> và <code>client-key-data</code> như trên, nhưng <code>--raw</code> in nguyên văn. Còn chính tệp <code>~/.kube/config</code> hay <code>admin.conf</code> thì <em>luôn</em> chứa đủ. Đừng dán tệp, đừng commit lên Git, đừng gửi qua tin nhắn — và nhớ rằng người nhận kubeconfig đầy đủ có thể dùng ngay, không cần mật khẩu.</p></div>

<h3>6. admin.conf là chìa khoá vạn năng — giữ thế nào</h3>
<p>Theo trang <em>Certificate Management with kubeadm</em>, <code>admin.conf</code> chứa chứng chỉ có <code>O = kubeadm:cluster-admins, CN = kubernetes-admin</code>; nhóm này được gắn vào ClusterRole <code>cluster-admin</code> nếu cụm dùng RBAC (mặc định của kubeadm). Còn <code>super-admin.conf</code> mang <code>O = system:masters</code> — trang gọi đó là nhóm "phá kính" (break-glass) <strong>bỏ qua cả lớp phân quyền</strong>. Khác biệt này có hệ quả thật. Chương trình dưới mô phỏng đúng hai quy tắc đó (dòng đầu output ghi rõ đây là mô phỏng, không phải Kubernetes) và đọc đúng các tệp <code>admin.conf</code>… vừa dựng, cùng tệp <code>rbac-kubeadm.yaml</code> của bài:</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/03-masters-vs-binding.mjs</code></pre>
<p><strong>▶ Output MÔ PHỎNG (chương trình tự viết, không phải Kubernetes — chỉ đọc các tệp thật ở trên và áp hai quy tắc):</strong></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/authentication/ và trang kubeadm-certs

A. Cụm bình thường (có ClusterRoleBinding kubeadm:cluster-admins)
  admin.conf         user=kubernetes-admin         groups=[kubeadm:cluster-admins] làm được mọi việc? CÓ — qua ClusterRoleBinding kubeadm:cluster-admins -&gt; cluster-admin
  super-admin.conf   user=kubernetes-super-admin   groups=[system:masters]     làm được mọi việc? CÓ — nhóm system:masters bỏ qua lớp phân quyền
  scheduler.conf     user=system:kube-scheduler    groups=[]                   làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)

B. Lỡ xoá ClusterRoleBinding kubeadm:cluster-admins
  admin.conf         user=kubernetes-admin         groups=[kubeadm:cluster-admins] làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)
  super-admin.conf   user=kubernetes-super-admin   groups=[system:masters]     làm được mọi việc? CÓ — nhóm system:masters bỏ qua lớp phân quyền
  scheduler.conf     user=system:kube-scheduler    groups=[]                   làm được mọi việc? KHÔNG — không có ràng buộc cluster-admin nào (chỉ còn quyền hẹp riêng, nếu có)</div>
<p>Kịch bản B là điều đáng nhớ: nếu ai đó lỡ tay xoá ClusterRoleBinding <code>kubeadm:cluster-admins</code>, <code>admin.conf</code> mất quyền, còn <code>super-admin.conf</code> vẫn nguyên — đó là lý do nó tồn tại, và cũng là lý do nó nguy hiểm gấp bội: <strong>không RBAC nào chặn được nó</strong>. (Mô phỏng này bỏ qua mọi quy tắc RBAC khác và không có apiserver thật.)</p>
<p>Trang tài liệu còn cảnh báo thẳng: tránh chia sẻ <code>super-admin.conf</code> và <code>admin.conf</code>; hãy tạo quyền tối thiểu cho từng người (kể cả người làm quản trị) và chỉ dùng hai tệp này cho tình huống khẩn cấp. Quy tắc giữ, từ dễ đến khó:</p>
<ol>
<li><strong>Quyền tệp 600, chủ root.</strong> Demo của bài cho thấy mode <code>600</code>. Trên máy ảo của bạn, kiểm bằng <code>stat</code> (mục 8).</li>
<li><strong>Đừng chép <code>admin.conf</code> về laptop để dùng hằng ngày.</strong> Bài 2.2/2.4 hướng dẫn chép về <code>~/.kube/config</code> cho cụm học; ở công ty thì không — mỗi người một chứng chỉ riêng qua CSR (bài 5.3) và RBAC hẹp (bài 5.4).</li>
<li><strong>Không đưa vào Git, không vào ảnh Docker, không vào kênh chat.</strong></li>
<li><strong>Cất <code>super-admin.conf</code> như két thứ hai</strong> (trên node đã sinh nó, hoặc chuyển ra nơi cất bí mật), dùng khi RBAC hỏng và có ghi lại ai dùng, lúc nào.</li>
<li><strong>Giữ khoá CA ngoài node nếu được</strong>: trang tài liệu mô tả "external CA mode" — chỉ để lại <code>ca.crt</code>, bỏ <code>ca.key</code> khỏi node, và ký bằng nơi khác (bắt đầu bằng xoá <code>ca.key</code> và dời <code>super-admin.conf</code> đi chỗ an toàn). Đổi lại, <code>kubeadm</code> không tự gia hạn chứng chỉ do CA ngoài ký, và theo trang, tự xoay chứng chỉ client của kubelet bị tắt. Đây là đánh đổi của tổ chức lớn, không phải thứ cho cụm học.</li>
</ol>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> kẻ lấy được <code>admin.conf</code> (từ laptop bị mất, từ ảnh Docker lỡ nhúng, từ repo công khai) chỉ cần <code>kubectl --kubeconfig …</code> là có quyền cluster-admin tới khi chứng chỉ hết hạn — và chính vì chứng chỉ client không có nút "đổi mật khẩu", phòng quan trọng hơn chữa. Kẻ lấy được <code>ca.key</code> còn tệ hơn: tự phát thẻ mang bất kỳ CN/O nào, kể cả <code>system:masters</code>, mà không cần chạm vào cụm. Cách chữa triệt để khi nghi ngờ lộ CA là cấp lại CA và mọi chứng chỉ — một việc lớn; hãy đọc tài liệu đúng phiên bản của bạn trước khi làm.</p></div>

<h3>7. Hỏng thế nào: chứng chỉ hết hạn, sai CA, manifest trỏ sai tệp</h3>
<p>Chuyện kinh điển của cụm kubeadm tự quản trị: chứng chỉ do kubeadm sinh hết hạn sau một năm, và một ngày đẹp trời <code>kubectl</code> báo lỗi <code>x509</code> (chứng chỉ hết hạn), rồi cả control plane không nói chuyện với nhau được. Danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> gom các sự cố Kubernetes do chính các đội kể lại; tôi không có bản postmortem về chứng chỉ hết hạn nào đã kiểm nguồn nên <strong>không trích tên công ty</strong>. Thay vào đó là <strong>tình huống GIẢ ĐỊNH</strong> (không phải sự cố có thật) theo dòng thời gian — chuyện này đủ phổ biến để bạn gặp ở một cụm tự dựng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 1 năm nay — dựng cụm</div><div class="lz-nsub">Đội chạy <code>kubeadm init</code>; chứng chỉ client và serving ký ngày hôm đó, hạn 1 năm. Cụm chạy tốt, không ai nghĩ tới chứng chỉ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cả năm — không nâng cấp</div><div class="lz-nsub">Cụm "đang chạy ổn" nên không ai chạy <code>kubeadm upgrade</code> (lệnh này gia hạn chứng chỉ). Không có cảnh báo nào về hạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 1 năm sau — ngày hết hạn</div><div class="lz-nsub">Workload đang chạy vẫn sống (kubelet đã nạp sẵn), nên chưa ai thấy gì. Rồi có người gõ <code>kubectl get pods</code>: <code>x509: certificate has expired or is not yet valid</code>. Static pod control plane khởi động lại là không lên được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chữa cháy ngoài giờ</div><div class="lz-nsub">Đăng nhập thẳng vào node control plane, chạy <code>kubeadm certs renew</code>, khởi động lại các static pod, rồi chép <code>admin.conf</code> mới (bài 5.2). Mất vài giờ, đúng lúc không ai sẵn sàng.</div></div></div>
</div>
<p><strong>Cách phòng:</strong> (1) một job định kỳ đọc hạn và <em>cảnh báo từ 30 ngày trước</em> (như chương trình dưới đây); (2) <strong>nâng cấp theo lịch</strong> ít nhất mỗi năm một lần — mỗi lần <code>kubeadm upgrade</code> gia hạn chứng chỉ; (3) ghi ngày hết hạn vào lịch của đội. Điều cần nhớ là <em>hình dạng</em> sự cố: <strong>nó âm thầm, đúng hạn, và chỉ lộ ra khi có ai đó khởi động lại hoặc gọi API</strong>. Chương trình <code>05-canh-bao-het-han.mjs</code> dưới đây quét hạn mọi chứng chỉ (kèm một chứng chỉ thử còn 20 ngày) và cảnh báo khi còn dưới 30 ngày. Đây là chương trình của bài, không phải lệnh kubeadm; con số "ngày còn lại" tính từ lúc chạy (một lần chạy):</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/05-canh-bao-het-han.mjs</code></pre>
<p><strong>▶ Output THẬT về hạn (<code>openssl</code> đọc <code>notAfter</code>); phần "còn bao nhiêu ngày, cảnh báo dưới 30 ngày" do chương trình tự viết tính:</strong></p>
<div class="out">chứng chỉ                         CÒN LẠI     CA hay lá?  trạng thái
apiserver-etcd-client.crt         364 ngày    lá          ok
apiserver-kubelet-client.crt      364 ngày    lá          ok
apiserver.crt                     364 ngày    lá          ok
ca.crt                            3649 ngày   CA          ok
etcd/ca.crt                       3649 ngày   CA          ok
etcd/healthcheck-client.crt       364 ngày    lá          ok
etcd/peer.crt                     364 ngày    lá          ok
etcd/server.crt                   364 ngày    lá          ok
front-proxy-ca.crt                3649 ngày   CA          ok
front-proxy-client.crt            364 ngày    lá          ok
(thử) gan-het-han.crt             19 ngày     lá          CẢNH BÁO: hết hạn trong &lt; 30 ngày</div>
<p>Lỗi thứ hai: manifest trỏ sai tệp. Mỗi cờ chứng chỉ của <code>kube-apiserver</code> phải trỏ đúng tệp <em>và</em> tệp phải do đúng CA ký. <code>04-doi-chieu-manifest.mjs</code> đọc hai manifest mẫu (một đúng, một hỏng ba chỗ: gõ nhầm <code>apiserver.kay</code>, đưa CA cụm vào <code>--etcd-cafile</code>, đưa chứng chỉ apiserver vào <code>--proxy-client-cert-file</code>) và đối chiếu với PKI thật. Bảng "cờ nào cần CA nào" lấy từ bảng <em>Certificate paths</em> của trang PKI; chương trình bỏ qua các cờ khác và không chạy apiserver.</p>
<pre><code class="language-bash">node chay/cka-5-1-pki/04-doi-chieu-manifest.mjs</code></pre>
<p><strong>▶ Output MÔ PHỎNG (chương trình tự viết, không chạy apiserver): đọc thật hai tệp YAML và PKI thật rồi tự đối chiếu cờ ↔ tệp ↔ CA:</strong></p>
<div class="out">== kube-apiserver.yaml
  ok   --client-ca-file                   -&gt; ca.crt
  ok   --tls-cert-file                    -&gt; apiserver.crt
  ok   --tls-private-key-file             -&gt; apiserver.key
  ok   --kubelet-client-certificate       -&gt; apiserver-kubelet-client.crt
  ok   --kubelet-client-key               -&gt; apiserver-kubelet-client.key
  ok   --etcd-cafile                      -&gt; etcd/ca.crt
  ok   --etcd-certfile                    -&gt; apiserver-etcd-client.crt
  ok   --etcd-keyfile                     -&gt; apiserver-etcd-client.key
  ok   --requestheader-client-ca-file     -&gt; front-proxy-ca.crt
  ok   --proxy-client-cert-file           -&gt; front-proxy-client.crt
  ok   --proxy-client-key-file            -&gt; front-proxy-client.key
  ok   --service-account-key-file         -&gt; sa.pub
  =&gt; manifest khớp PKI
== kube-apiserver-hong.yaml
  ok   --client-ca-file                   -&gt; ca.crt
  ok   --tls-cert-file                    -&gt; apiserver.crt
  LỖI  --tls-private-key-file             -&gt; apiserver.kay: tệp KHÔNG tồn tại
  ok   --kubelet-client-certificate       -&gt; apiserver-kubelet-client.crt
  ok   --kubelet-client-key               -&gt; apiserver-kubelet-client.key
  LỖI  --etcd-cafile                      -&gt; ca.crt  SAI CA: cần etcd-ca, tệp này là CA kubernetes
  ok   --etcd-certfile                    -&gt; apiserver-etcd-client.crt
  ok   --etcd-keyfile                     -&gt; apiserver-etcd-client.key
  ok   --requestheader-client-ca-file     -&gt; front-proxy-ca.crt
  LỖI  --proxy-client-cert-file           -&gt; apiserver.crt  SAI CA: cần kubernetes-front-proxy-ca, tệp này là do kubernetes
  ok   --proxy-client-key-file            -&gt; front-proxy-client.key
  ok   --service-account-key-file         -&gt; sa.pub
  =&gt; 3 chỗ sai — kube-apiserver sẽ lỗi lúc khởi động hoặc lúc nối thành phần liên quan

sa.key và sa.pub có phải một cặp? (so khoá công khai suy ra từ sa.key với sa.pub)
  KHỚP — cặp khoá ký/kiểm token service account</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa manifest static pod rồi tưởng "áp dụng xong".</strong> Kubelet tự đọc lại thư mục <code>/etc/kubernetes/manifests/</code> và tạo lại pod khi tệp đổi, nhưng nếu bạn gõ sai đường dẫn chứng chỉ thì apiserver không lên, và <code>kubectl</code> cũng không còn để bạn xem lỗi. Khi đó phải xuống node: <code>crictl ps -a</code>, <code>crictl logs</code>, <code>journalctl -u kubelet</code> (xem bài 1.5). Luôn <strong>sao lưu manifest trước khi sửa</strong> (đặt bản sao <em>ngoài</em> thư mục manifests — tệp thừa trong đó cũng bị kubelet đọc thành pod).</p></div>

<h3>8. Trên máy ảo của bạn — chuỗi lệnh thật (loại 2)</h3>
<p>Phần này chạy trên node control plane của cụm bạn (máy <code>cp1</code> từ bài 2.2; nếu dùng kind thì vào container control-plane bằng <code>docker exec</code>). Hãy <em>đọc đúng cụm của bạn</em>, đừng tin bảng của tôi.</p>
<pre><code class="language-bash">sudo ls -R /etc/kubernetes/pki | head -40
sudo ls -l /etc/kubernetes/*.conf
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -subject -issuer -enddate -ext subjectAltName
sudo openssl x509 -in /etc/kubernetes/pki/etcd/server.crt -noout -subject -issuer -enddate
sudo grep -E -e '--(client-ca|tls-cert|etcd-cafile|etcd-certfile|requestheader-client-ca|proxy-client-cert)' /etc/kubernetes/manifests/kube-apiserver.yaml
sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> thư mục <code>pki</code> có ba CA (<code>ca.crt</code>, <code>etcd/ca.crt</code>, <code>front-proxy-ca.crt</code>) cùng các chứng chỉ lá và <code>sa.key</code>/<code>sa.pub</code>; <code>apiserver.crt</code> có <code>issuer</code> là CA cụm (CN <code>kubernetes</code>) và SAN gồm tên Service <code>kubernetes.default…</code>, IP của node; <code>etcd/server.crt</code> có issuer <code>etcd-ca</code>; các cờ trong manifest trỏ về đúng đường dẫn <code>/etc/kubernetes/pki/…</code>; chứng chỉ nhúng trong <code>admin.conf</code> có <code>O = kubeadm:cluster-admins</code> (hoặc <code>system:masters</code> nếu kubeadm cũ hơn 1.29). <strong>Đạt khi:</strong> bạn trả lời được, không nhìn bảng, "chứng chỉ X do CA nào ký và hết hạn khi nào".</p></div>
<pre><code class="language-bash">sudo stat -c '%a %U:%G %n' /etc/kubernetes/admin.conf /etc/kubernetes/pki/ca.key /etc/kubernetes/pki/etcd/ca.key
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> dòng <code>stat</code> cho mỗi tệp gồm quyền, chủ sở hữu và tên (mong đợi quyền chặt, chủ root — nếu rộng hơn, đó là điều cần sửa); lệnh <code>kubeadm certs check-expiration</code> in hai bảng: bảng chứng chỉ lá (cột CERTIFICATE, EXPIRES, RESIDUAL TIME, CERTIFICATE AUTHORITY, EXTERNALLY MANAGED) và bảng CA (hạn dài hơn nhiều). Bản trích của trang <em>Certificate Management with kubeadm</em> (qua công cụ tóm tắt, chưa đối chiếu nguyên văn) nêu danh sách này gồm chứng chỉ trong <code>pki/</code> và chứng chỉ nhúng trong <code>admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>; từ kubeadm 1.29, bảng còn có thêm hàng <code>super-admin.conf</code> — nhưng <strong>bảng chỉ có hàng của tệp nào hiện diện trên node bạn gõ lệnh</strong>: <code>super-admin.conf</code> chỉ sinh ở node chạy <code>kubeadm init</code>, nên trên control plane nào không có tệp đó thì bảng không liệt kê nó. <code>kubelet.conf</code> không nằm trong danh sách vì kubelet tự xoay chứng chỉ client của nó. Hãy đối chiếu với output thật trên cụm của bạn. Cách gia hạn: bài 5.2. Cách gia hạn: bài 5.2.</p></div>

<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, không có cụm, nên không có bộ chứng chỉ nội bộ nào để quản. Chứng chỉ duy nhất cần chăm là chứng chỉ HTTPS công khai ở reverse proxy — do ACME cấp và <em>tự gia hạn</em> (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a>). Giữa các container với nhau, mạng nội bộ của Compose không bắt mTLS; bí mật nằm ở <code>.env</code> trên VPS. Cụm Kubernetes thì khác: hàng chục chứng chỉ nội bộ, <em>mọi</em> thành phần xác thực nhau bằng chúng, và CA do <em>bạn</em> giữ — nên <strong>"tự gia hạn" không còn miễn phí</strong>: kubeadm chỉ gia hạn khi bạn nâng cấp hoặc chạy lệnh. Khi nào mới đáng? Khi bạn thật sự cần nhiều node, nhiều đội, tách quyền; còn một VPS + script thì cứ giữ. Với cụm managed (EKS/GKE/AKS), CA và chứng chỉ control plane do nhà cung cấp lo; việc của đội chuyển sang quyền truy cập (kubeconfig, RBAC) — phần đó của bài này vẫn nguyên.</p>

<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cấu hình kubeadm nằm trong Git</strong> (không có khoá, không có kubeconfig); chứng chỉ không bao giờ vào Git.</li>
<li><strong>Cảnh báo hạn chứng chỉ</strong>: một job định kỳ chạy <code>kubeadm certs check-expiration</code> hoặc đọc hạn bằng openssl như <code>05-canh-bao-het-han.mjs</code>, đẩy vào hệ thống giám sát; ngưỡng (vd 30 ngày) do đội đặt. Nâng cấp theo lịch cũng gia hạn chứng chỉ (bài 5.2).</li>
<li><strong>Sao lưu <code>/etc/kubernetes/pki</code></strong> cùng sao lưu etcd, cất ngoài cụm và mã hoá: mất <code>ca.key</code> hay <code>sa.key</code> thì khôi phục cụm khó hơn nhiều (bài 2.5 đã nói: chứng chỉ phải chuyển giữa các control plane).</li>
<li><strong>cluster-admin chỉ vài người</strong>, mỗi người chứng chỉ riêng; <code>super-admin.conf</code> là lối khẩn cấp có quy trình và nhật ký. Mọi thay đổi chạm control plane qua change request.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường không được cấp <code>admin.conf</code> — bạn sẽ nhận một kubeconfig quyền hẹp. Điều nên làm là <em>đọc</em> nó: <code>kubectl config view --minify</code> cho biết bạn đang ở context nào, tránh gõ nhầm sang cụm production.</li>
</ul>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Gợi ý thời gian: 8 phút.</strong> Trên node control plane của cụm kubeadm: (a) ghi vào <code>/tmp/apiserver-expiry.txt</code> ngày hết hạn của <code>apiserver.crt</code>; (b) ghi vào <code>/tmp/etcd-issuer.txt</code> dòng CN của CA đã ký <code>etcd/server.crt</code> (dòng <code>commonName</code>); (c) ghi vào <code>/tmp/admin-group.txt</code> dòng nhóm (O) trong chứng chỉ nhúng ở <code>admin.conf</code> (dòng <code>organizationName</code>).</p>
<pre><code class="language-bash">sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate &gt; /tmp/apiserver-expiry.txt
sudo openssl x509 -in /etc/kubernetes/pki/etcd/server.crt -noout -issuer -nameopt multiline | grep commonName &gt; /tmp/etcd-issuer.txt
sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -nameopt multiline | grep organizationName &gt; /tmp/admin-group.txt
cat /tmp/apiserver-expiry.txt /tmp/etcd-issuer.txt /tmp/admin-group.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> ba dòng: <code>notAfter=…</code> một ngày cách bạn khoảng một năm nếu cụm vừa dựng; <code>commonName                = etcd-ca</code>; <code>organizationName          = kubeadm:cluster-admins</code> (đã thử với openssl 4.1.0 trên PKI mẫu của bài; khoảng trắng có thể khác theo phiên bản openssl, nhưng tên trường <code>commonName</code>/<code>organizationName</code> giữ nguyên). <strong>Đạt khi:</strong> ba tệp có đúng dữ liệu, không có khoá riêng nào bị in ra.</p></div>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Cụm kubeadm có mấy CA, để làm gì?"</strong> Mẫu: ba — CA cụm (ký chứng chỉ apiserver và các client), CA etcd (chỉ cho etcd và client của etcd), CA front-proxy (cho API mở rộng). Đào sâu: <em>vì sao tách?</em> Giới hạn thiệt hại — thẻ cụm không mở được etcd. Lỗi hay gặp: nói "một CA cho tất cả".</li>
<li><strong>Fresher — "Kubernetes lưu người dùng ở đâu?"</strong> Mẫu: không có đối tượng User; với chứng chỉ client, CN là tên người dùng, O là nhóm; quyền do RBAC. Đào sâu: <em>nhóm <code>system:masters</code> khác gì <code>cluster-admin</code>?</em> — cái trước bỏ qua phân quyền, cái sau là một ClusterRole gắn bằng binding. Lỗi: tưởng có <code>kubectl create user</code>.</li>
<li><strong>1–2 năm — "kubectl báo x509 certificate has expired, làm gì?"</strong> Mẫu: kiểm hạn bằng <code>kubeadm certs check-expiration</code> trên control plane, gia hạn rồi khởi động lại static pod (bài 5.2), kiểm lại kubeconfig. Đào sâu: <em>vì sao kubelet không hết hạn?</em> — nó tự xoay chứng chỉ trong <code>/var/lib/kubelet/pki</code>. Lỗi: sửa trên node worker thay vì control plane, hoặc quên cập nhật <code>~/.kube/config</code> sau khi gia hạn <code>admin.conf</code>.</li>
<li><strong>3+ năm — "admin.conf bị lộ, bạn làm gì?"</strong> Mẫu: coi như sự cố an ninh; chứng chỉ client không thu hồi gọn như mật khẩu, nên đánh giá phạm vi (audit log, bài 5.5), siết RBAC của nhóm liên quan, và nếu cần cấp lại chứng chỉ/CA theo tài liệu phiên bản của bạn. Đào sâu: <em>sao <code>super-admin.conf</code> khó vô hiệu hơn?</em> — vì <code>system:masters</code> không đi qua RBAC. Lỗi: nghĩ xoá ClusterRoleBinding là xong (kịch bản B ở mục 6 chỉ vô hiệu <code>admin.conf</code>).</li>
</ul>

<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">Bài 5.2</a>: check-expiration, gia hạn, kubelet tự xoay. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>: cấp chứng chỉ cho một người bằng CertificateSigningRequest. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>: RBAC cho quản trị và lối vào khẩn cấp. <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>: audit log, mã hoá Secret.</li>
<li>Bảo mật cụm sâu hơn (CKS): khoá <a href="/courses/cloud-container-security">cloud-container-security</a>. Tự động hoá dựng cụm có PKI: <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash chay/cka-5-1-pki/00-pki.sh</code>, rồi <code>node chay/cka-5-1-pki/01-doc-chung-chi.mjs</code>; chỉ ra chứng chỉ nào do CA nào ký.</li>
<li>Chạy <code>node chay/cka-5-1-pki/04-doi-chieu-manifest.mjs</code>; tự sửa <code>kube-apiserver-hong.yaml</code> cho khớp rồi chạy lại cho tới khi cả hai manifest khớp.</li>
<li>Chạy <code>node chay/cka-5-1-pki/03-masters-vs-binding.mjs</code>; giải thích bằng lời vì sao kịch bản B chỉ vô hiệu <code>admin.conf</code>.</li>
<li>Trên máy ảo <code>cp1</code>, làm tác vụ ở mục 11 và đọc <code>kubeadm certs check-expiration</code>.</li>
</ol><p><strong>Đạt khi:</strong> hai manifest cùng in <code>manifest khớp PKI</code>, và bạn nêu được, không nhìn bài, CA nào ký <code>apiserver-etcd-client.crt</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PKI (Public Key Infrastructure — hạ tầng khoá công khai)</span><span class="v">Bộ CA, chứng chỉ và khoá mà cả cụm dùng để xác thực nhau.</span></div>
  <div class="kv"><span class="k">CA (Certificate Authority — nhà cấp chứng chỉ)</span><span class="v">Bên giữ khoá ký; cụm có ba: cụm, etcd, front-proxy.</span></div>
  <div class="kv"><span class="k">mTLS (mutual TLS — TLS hai chiều)</span><span class="v">Cả server và client cùng xuất trình chứng chỉ.</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">Tệp YAML gồm cluster, user, context — với kubeadm, user của <code>admin.conf</code>… nhúng sẵn chứng chỉ và khoá (<code>kubelet.conf</code> thì trỏ tới tệp).</span></div>
  <div class="kv"><span class="k">CN / O (Common Name / Organization)</span><span class="v">Trong chứng chỉ client: CN thành tên người dùng, O thành nhóm.</span></div>
  <div class="kv"><span class="k">SAN (Subject Alternative Name — tên thay thế)</span><span class="v">Danh sách tên/IP mà chứng chỉ server được phép đại diện.</span></div>
  <div class="kv"><span class="k">system:masters</span><span class="v">Nhóm "phá kính" bỏ qua lớp phân quyền.</span></div>
  <div class="kv"><span class="k">front-proxy (proxy phía trước)</span><span class="v">Đường apiserver chuyển tiếp yêu cầu tới API mở rộng, có CA riêng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cụm kubeadm có ba CA tách biệt — cụm, etcd, front-proxy — để một thẻ rơi vào tay xấu không mở được mọi cửa.</li>
<li>Mỗi chứng chỉ lá có người ký, loại (server/client) và hạn riêng; đọc bằng <code>openssl x509</code>, đừng học thuộc bảng.</li>
<li>CN là tên người dùng, O là nhóm; Kubernetes không có đối tượng User.</li>
<li><code>admin.conf</code> mạnh nhờ nhóm <code>kubeadm:cluster-admins</code> gắn <code>cluster-admin</code>; <code>super-admin.conf</code> mạnh hơn vì <code>system:masters</code> bỏ qua RBAC.</li>
<li>Giữ quyền tệp chặt, không chép bừa, mỗi người một chứng chỉ riêng, và theo dõi hạn chứng chỉ từ trước.</li>
<li>Sai CA, sai đường dẫn trong manifest hay hết hạn đều chỉ lộ ra khi thành phần nối nhau — hãy kiểm trước.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ, CA ký, nhóm O và cờ của từng thành phần — đối chiếu với cụm của bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn mặc định, check-expiration, admin.conf/super-admin.conf, chế độ CA ngoài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">Cách cụm ký chứng chỉ cho người dùng — nền cho bài 5.3.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Certificate expiry and renewal: kubeadm certs check-expiration and renew, kubelet rotation|||5.2 — Chứng chỉ hết hạn và gia hạn: kubeadm certs check-expiration và renew, kubelet tự xoay",
      slug: "cka-5-2-gia-han",
      type: "LESSON",
      isFreePreview: true,
      description: "Chứng chỉ cụm kubeadm hết hạn sau 1 năm và chết cùng lúc: đọc sổ hạn, gia hạn bằng kubeadm certs renew, khởi động lại static pod, hiểu kubelet tự xoay, và đặt cảnh báo 30 ngày — kèm openssl và máy chủ HTTPS thật chạy được.",
      // tiêu đề Gemini đề xuất (chưa dùng): 5.2 — Certificate expiry and renewal: certs check-expiration, renew and kubelet rotation|||5.2 — Chứng chỉ hết hạn và gia hạn: certs check-expiration, renew và kubelet tự xoay
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Certificate renewal</span>
<h2>The cluster's access badges expire exactly one year after you build it — and they expire in the same second</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 21:53</strong>, the video says: after renewal the apiserver keeps the old certificate, because a process loads it only at start.<br><strong>Correct:</strong> the apiserver reloads its serving certificate by itself in about a minute. The scheduler and the controller-manager keep the old one (their credential sits in their kubeconfig), so you must still restart the static pods.</li><li><strong>At 23:32 · 26:16</strong>, the video says: run <code>s_client</code> to see the old date; that check is enough.<br><strong>Correct:</strong> <code>s_client</code> already shows the NEW date before any restart. Also check the container age with <code>crictl ps</code>.</li><li><strong>At 7:11</strong>, the video says: kubeadm has a <code>use-api</code> flag to renew through a CSR.<br><strong>Correct:</strong> that flag has been removed from <code>kubeadm certs renew</code>.</li></ul></div>
<p class="lead">Client and server certificates in a kubeadm cluster last <strong>1 year</strong>, and almost all of them are issued at the same moment by <code>kubeadm init</code>. On the expiry day the apiserver, etcd, the scheduler and your own <code>kubectl</code> refuse each other <em>all at once</em>. This lesson teaches you to read the "expiry ledger", renew with <code>kubeadm certs renew</code>, restart the static pods so the new certificates are really used, understand how the kubelet rotates its own certificate, and set a 30-day warning so you never do this at 2 a.m.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-2-gia-han/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-2-gia-han/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a>: the cluster has three CAs (<strong>CA</strong> — Certificate Authority, the place that stamps certificates): the cluster CA, the etcd CA and the front-proxy CA; leaf certificates live in <code>/etc/kubernetes/pki</code>; four kubeconfigs (<code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>) embed a base64 client certificate. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a> you met the <code>--certificate-renewal</code> flag of <code>kubeadm upgrade</code>, and in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">lesson 2.4</a> the fields <code>certificateValidityPeriod</code>/<code>caCertificateValidityPeriod</code>. This lesson does NOT repeat those; it teaches what is missing: <em>what breaks on expiry, how to renew by hand in the right order, why a restart is required, how the kubelet rotates, and how to alert</em>.</p></div>
<p>Picture the building's access badges: every employee (apiserver, etcd, scheduler…) carries a badge printed with a one-year expiry, all printed the same day because the whole building opened that day. If nobody remembers to swap them, on the expiry day every card reader rejects everyone — including the manager who wants to enter and swap the badges. The goal here: you know how to swap badges <em>without needing the front door to be open</em>.</p>

<h3>2. Why one year, and who renews what</h3>
<p>According to the <em>Certificate Management with kubeadm</em> page on kubernetes.io: client certificates generated by kubeadm expire after 1 year; CAs default to 10 years. Short validity is deliberate: a leaked badge is only dangerous until it expires (section 10 says more). The price is a periodic chore that <strong>no component does for you</strong>, except two automatic paths: (1) <code>kubeadm upgrade</code> renews the certificates kubeadm manages (on by default, turned off with <code>--certificate-renewal=false</code>); (2) the kubelet rotates its own client certificate. The stack below shows "who handles which":</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3 CAs (10 years)</span><span class="lz-v">NOBODY renews them automatically; <code>kubeadm certs renew</code> does not touch CAs. Kubeadm does not support CA rotation/replacement out of the box — per the docs, the manual procedure is on the "Manual Rotation of CA Certificates" page. They expire in year 10: you need a plan well before.</span></div>
  <div class="lz-layer"><span class="lz-k">Leaf certificates in pki/ (1 year)</span><span class="lz-v"><code>apiserver</code>, <code>apiserver-kubelet-client</code>, <code>apiserver-etcd-client</code>, <code>front-proxy-client</code>, <code>etcd/server</code>, <code>etcd/peer</code>, <code>etcd/healthcheck-client</code>: renewed by <code>kubeadm upgrade</code> or <code>kubeadm certs renew</code>, and then the static pods MUST be restarted.</span></div>
  <div class="lz-layer"><span class="lz-k">Certificates embedded in kubeconfigs (1 year)</span><span class="lz-v"><code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>: the same <code>renew</code> command rewrites them in place. Your <code>~/.kube/config</code> copy does NOT change by itself — you must copy it again.</span></div>
  <div class="lz-layer"><span class="lz-k">The kubelet client certificate (1 year)</span><span class="lz-v">Lives in <code>/var/lib/kubelet/pki</code>; the kubelet asks for a new one (a CSR) and rotates it itself. <code>kubeadm certs renew</code> deliberately leaves <code>kubelet.conf</code> alone: that job is delegated to the kubelet.</span></div>
  <div class="lz-layer"><span class="lz-k">The kubelet serving certificate</span><span class="lz-v">Self-signed by default. If you enable <code>serverTLSBootstrap</code>, every rotation needs someone (or another controller) to approve the CSR, otherwise rotation does not complete (per the kubeadm-certs page).</span></div>
</div>
<p>The life of a leaf certificate from the day you build the cluster:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Day 0</span><span class="lz-t">kubeadm init</span><span class="lz-d">All leaf certificates issued together, expiry +365 days. The clock starts.</span></div>
  <div class="lz-step"><span class="lz-k">Every upgrade</span><span class="lz-t">kubeadm upgrade</span><span class="lz-d">Renews leaves for another 365 days counted from the upgrade. Regular upgrades keep pushing the date back.</span></div>
  <div class="lz-step"><span class="lz-k">Expiry − 30 days</span><span class="lz-t">Warning</span><span class="lz-d">The job of your alerting (section 9): this is when you still have time to act during office hours.</span></div>
  <div class="lz-step"><span class="lz-k">Expiry day</span><span class="lz-t">Every edge breaks</span><span class="lz-d">kubectl reports an x509 error, the apiserver cannot talk to etcd/kubelets, the scheduler and controller-manager lose their connection.</span></div>
</div>

<h3>3. The expiry ledger — read it with your eyes before trusting a command</h3>
<p>To see this without waiting a year, the program below builds a sample PKI with real <code>openssl</code>, "aged" 340 days: three CAs, seven leaf certificates, four kubeconfigs with embedded certificates, and one kubelet client certificate issued 300 days ago. I set the dates with the <code>-not_before</code>/<code>-not_after</code> options of <code>openssl x509</code> (this is a sample PKI under <code>tmp/</code>, not a real cluster).</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/00-dung-pki.mjs
node chay/cka-5-2-gia-han/01-so-han.mjs</code></pre>
<div class="out">PKI mẫu đã dựng trong tmp/pki-5-2 (openssl THẬT): 3 CA, 7 chứng chỉ lá, 4 kubeconfig nhúng chứng chỉ, 1 chứng chỉ client của kubelet
mọi lá do "kubeadm init" cấp cách đây 340 ngày, hạn 365 ngày; chứng chỉ kubelet cấp cách đây 300 ngày</div>
<div class="out">chứng chỉ                         CÒN LẠI    ai gia hạn
apiserver-etcd-client.crt         24 ngày    kubeadm certs renew / kubeadm upgrade
apiserver-kubelet-client.crt      24 ngày    kubeadm certs renew / kubeadm upgrade
apiserver.crt                     24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/healthcheck-client.crt       24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/peer.crt                     24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/server.crt                   24 ngày    kubeadm certs renew / kubeadm upgrade
front-proxy-client.crt            24 ngày    kubeadm certs renew / kubeadm upgrade
admin.conf (nhúng)                24 ngày    kubeadm certs renew / kubeadm upgrade
controller-manager.conf (nhúng)   24 ngày    kubeadm certs renew / kubeadm upgrade
scheduler.conf (nhúng)            24 ngày    kubeadm certs renew / kubeadm upgrade
super-admin.conf (nhúng)          24 ngày    kubeadm certs renew / kubeadm upgrade
kubelet-client-current.pem        64 ngày    kubelet tự xoay (cần kubelet chạy + nối được apiserver)
ca.crt                            3309 ngày  không (CA 10 năm)
etcd/ca.crt                       3309 ngày  không (CA 10 năm)
front-proxy-ca.crt                3309 ngày  không (CA 10 năm)

11 chứng chỉ lá của control plane; hạn sớm nhất và muộn nhất cách nhau 0 giây</div>
<p>Two things to notice. One: <strong>the 11 leaf certificates expire about one second apart</strong> (they were issued in the same build), so the cluster does not weaken gradually — it dies in one go. Two: the "who renews" column differs: control-plane leaves are <em>your</em> job (or an upgrade's), the kubelet certificate is the kubelet's job, and the CAs are 3309 days away. (The "remaining days" come from the run on 10 Dec 2026 on the authoring machine; yours will differ but have the same shape.)</p>
<p>On a real cluster the tool that does this is <code>kubeadm certs check-expiration</code>. According to the docs it prints a table with the columns <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code>, <code>CERTIFICATE AUTHORITY</code> and <code>EXTERNALLY MANAGED</code> (certificates signed by an external CA ⇒ kubeadm cannot renew them), covering each leaf, each embedded kubeconfig certificate, and the three CAs.</p>
<pre><code class="language-bash">sudo kubeadm certs check-expiration

# independent cross-check with openssl (does not depend on kubeadm):
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate -subject</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control-plane VM you should see:</strong> a table with a RESIDUAL TIME column; leaf certificates showing about <code>364d</code> right after the cluster was built (or after the latest upgrade), the three CAs about <code>9y</code>; EXTERNALLY MANAGED is <code>no</code>. The <code>openssl</code> command prints <code>notAfter=…</code> on the same date as kubeadm's <code>apiserver</code> row. <strong>Done when:</strong> you can say which certificate expires first and on what date.</p></div>

<h3>4. What breaks on expiry</h3>
<p>Every connection between components is two-way TLS: the caller presents a client certificate, the receiver checks it against the CA and <em>also checks its validity period</em>. The program below uses <code>openssl verify -attime</code> (real) to check six "certificate → receiver's CA" pairs at two moments: one day before expiry and one day after. It checks the signature and validity of the certificate; it is not a TLS connection between real processes.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/02-canh-gay.mjs</code></pre>
<div class="out">cạnh                                  trước hạn 1 ngày    sau hạn 1 ngày
kubectl (admin.conf) -&gt; apiserver     OK                  certificate has expired
scheduler -&gt; apiserver                OK                  certificate has expired
apiserver -&gt; kubelet (logs/exec)      OK                  certificate has expired
apiserver -&gt; etcd                     OK                  certificate has expired
etcd peer &lt;-&gt; peer                    OK                  certificate has expired
client -&gt; apiserver (server cert)     OK                  certificate has expired

có 6 cạnh gãy CÙNG LÚC vì mọi thẻ cấp cùng một lần kubeadm init → cùng ngày hết hạn</div>
<p>On a real cluster the symptoms appear in this order: <code>kubectl</code> prints an error like <code>x509: certificate has expired or is not yet valid</code> (told qualitatively — it is the classic story of a kubeadm cluster nobody upgraded for a year); <code>kubectl logs/exec</code> fail even if <code>get</code> still works (the apiserver↔kubelet pair — the "get works, logs/exec broken" scenario only happens when <code>apiserver-kubelet-client</code> alone expires first, for example after you renewed some certificates one by one; if everything expires in the same second, as in demo 02 above, <code>kubectl get</code> fails too); the scheduler and controller-manager log TLS errors and stop making decisions; the apiserver cannot read etcd. Application containers already running on workers generally keep running, because the container runtime does not need the apiserver — but nobody repairs, reschedules or scales them any more. The cluster has "lost its head", not its data: the etcd ledger is still intact on disk.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "kubectl is broken, so I can't fix it, because fixing needs kubectl".</strong> Wrong. By default <code>kubeadm certs renew</code> signs with the CA <em>sitting on the control plane's disk</em> (<code>/etc/kubernetes/pki/ca.key</code>) and does not call the apiserver. You only need root SSH access to the control plane. Conversely: if the CA key is not on the machine (an external CA is used), kubeadm shows <code>EXTERNALLY MANAGED</code> and you must request new certificates from the system that holds that CA. Concretely: run <code>sudo kubeadm certs generate-csr --csr-dir=/root/csr</code> (plus <code>--kubeconfig-dir</code> for the kubeconfigs; the command exists in recent kubeadm versions — check <code>kubeadm certs generate-csr --help</code>) to produce the CSR files and their private keys; hand the CSRs to whoever holds the CA to sign; copy the signed certificates into <code>/etc/kubernetes/pki</code> under the exact names (<code>apiserver.crt</code>, …, key next to it), then restart the static pods as in section 5. (Older guides mention <code>kubeadm certs renew … --use-api</code>; that flag no longer exists in current kubeadm.)</p></div>

<h3>5. Renewing by hand — four steps in order</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Back up /etc/kubernetes</div><div class="lz-nsub">Copy it whole (<code>cp -a</code>) elsewhere. Certificates and kubeconfigs are about to be overwritten; with a copy, a mistake can be undone. This does NOT replace an etcd snapshot (chapter 4.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubeadm certs check-expiration, then kubeadm certs renew all</div><div class="lz-nsub">Run with <code>sudo</code> on <strong>every</strong> control-plane node (per the docs: with several control planes the command must run on all of them). To renew one at a time: <code>kubeadm certs renew apiserver</code>…</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Restart the four control-plane static pods</div><div class="lz-nsub">not every component reloads certificates by itself — kube-controller-manager and kube-scheduler keep the card embedded in their kubeconfig until they restart (section 6) — so the docs restart all four. One node at a time if you have HA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Copy admin.conf again, then verify</div><div class="lz-nsub"><code>cp /etc/kubernetes/admin.conf ~/.kube/config</code>; use <code>openssl s_client</code> to see whether the certificate the apiserver is SERVING has the new date; <code>kubectl get nodes</code>.</div></div></div>
</div>
<pre><code class="language-bash"># 1) back up
sudo cp -a /etc/kubernetes /root/k8s-backup-truoc-renew

# 2) look at expiry, renew everything, look again
sudo kubeadm certs check-expiration
sudo kubeadm certs renew all
sudo kubeadm certs check-expiration

# 3) restart the static pods (the way the docs show: move the manifest out, wait, move it back)
sudo mkdir -p /root/manifests-tam
for f in etcd kube-apiserver kube-controller-manager kube-scheduler; do
  sudo mv /etc/kubernetes/manifests/$f.yaml /root/manifests-tam/
  sleep 30                                   # longer than fileCheckFrequency (default 20s)
  sudo mv /root/manifests-tam/$f.yaml /etc/kubernetes/manifests/
  sleep 20
done

# 4) copy the new admin.conf for your kubectl, then verify
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control-plane VM you should see:</strong> after <code>renew all</code>, the second <code>check-expiration</code> table shows RESIDUAL TIME of the leaves back near <code>364d</code> (CAs still ~<code>9y</code>); for each file you move out, <code>sudo crictl ps</code> no longer lists the matching container, and it reappears after you move the file back; finally <code>kubectl get nodes</code> returns the node list. <strong>Done when:</strong> every leaf RESIDUAL TIME ≈ 364d <em>and</em> <code>kubectl get nodes</code> works with the kubeconfig you just copied. Note: while <code>etcd.yaml</code> is moved out, a single-control-plane cluster cannot read or write — do this in a maintenance window.</p></div>
<p>The program below is a <strong>simulation</strong> of step 2 on the sample PKI: it keeps the rules I read on the <em>Certificate Management with kubeadm</em> page and in kubeadm's source (<code>renewal/manager.go</code>): subject, SAN and extended key usage are taken from the <em>old certificate on disk</em> (ClusterConfiguration is not re-read — only the validity period comes from <code>certificateValidityPeriod</code>); it signs with the local CA; it also rewrites the certificates embedded in the four kubeconfigs; it does not touch the CAs or the kubelet's certificate. It <em>ignores</em> running processes, etcd, and the details of key generation (I generate a new key — check on your machine by comparing <code>openssl x509 -pubkey</code> before/after a renew).</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/03-renew.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — quy tắc theo trang Certificate Management with kubeadm và mã renewal/manager.go
gia hạn 11 chứng chỉ; KHÔNG đụng: ca.crt, etcd/ca.crt, front-proxy-ca.crt, kubelet.conf / kubelet-client-current.pem

chứng chỉ                         trước     sau       serial đổi?  subject+SAN giữ?  khoá đổi?
apiserver-etcd-client.crt         24 ngày   364 ngày  true         true               true
apiserver-kubelet-client.crt      24 ngày   364 ngày  true         true               true
apiserver.crt                     24 ngày   364 ngày  true         true               true
etcd/healthcheck-client.crt       24 ngày   364 ngày  true         true               true
etcd/peer.crt                     24 ngày   364 ngày  true         true               true
etcd/server.crt                   24 ngày   364 ngày  true         true               true
front-proxy-client.crt            24 ngày   364 ngày  true         true               true
admin.conf                        24 ngày   364 ngày  true         true               true
super-admin.conf                  24 ngày   364 ngày  true         true               true
controller-manager.conf           24 ngày   364 ngày  true         true               true
scheduler.conf                    24 ngày   364 ngày  true         true               true

SAN của apiserver trước: DNS:cp1,DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,IP:10.96.0.1,IP:192.168.56.11
SAN của apiserver sau  : DNS:cp1,DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,IP:10.96.0.1,IP:192.168.56.11
verify apiserver.crt mới với ca.crt CŨ: OK</div>
<div class="callout ok"><p><strong>Consequence of "SAN comes from the old certificate":</strong> renewing does not add new names to <code>apiserver.crt</code>. If you need a new IP/DNS name (e.g. a changed VIP), that is a different job — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">lesson 2.4</a> (SANs in ClusterConfiguration), not <code>renew</code>.</p></div>

<h3>6. Why a restart is required — seen with a real HTTPS server</h3>
<p>The docs say it plainly: after renewing "you should restart the control plane Pods", because dynamic certificate reload is not supported by all components. In practice it is a mix. kube-apiserver does watch its serving certificate file and picks up the new one by itself within about a minute. But <code>kube-scheduler</code> and <code>kube-controller-manager</code> read the client certificate embedded in <code>scheduler.conf</code>/<code>controller-manager.conf</code> once, at startup: the file on disk is new but <em>the running process still holds the old one in memory</em>. To show this is not just theory, the program below runs a real Node HTTPS server on <code>127.0.0.1:21020</code> (with a self-shutdown timer) that loads its certificate once at startup. It models <em>a component that does not reload</em>, not the kube-apiserver; <code>CERT_HAS_EXPIRED</code> is Node's error code, while <code>kubectl</code> (written in Go) prints an <code>x509: …</code> sentence.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/04-khoi-dong-lai.mjs</code></pre>
<div class="out">pha 1 (chứng chỉ hết hạn hôm qua)  : TỪ CHỐI — CERT_HAS_EXPIRED: certificate has expired
   -&gt; đã thay server.crt trên đĩa bằng bản gia hạn, CHƯA khởi động lại
pha 2 (tệp mới, tiến trình cũ)     : TỪ CHỐI — CERT_HAS_EXPIRED: certificate has expired
   -&gt; đã khởi động lại tiến trình
pha 3 (tệp mới, tiến trình mới)    : THÔNG — chứng chỉ máy chủ hết hạn 2027-12-10</div>
<p>Phase 2 is the trap: the file is new yet the client is still refused. Only phase 3 (after the process restarted) works. On a real cluster there are three ways to restart a static pod: <strong>(a)</strong> move the manifest out of <code>/etc/kubernetes/manifests</code>, wait longer than <code>fileCheckFrequency</code> (default <code>20s</code> per the KubeletConfiguration reference), move it back — the way the docs describe; <strong>(b)</strong> stop the container with <code>crictl</code> so the kubelet recreates it (faster, but verify that the container really is new); <strong>(c)</strong> reboot the node — the heaviest hammer. Two checks, because they answer different questions: <code>s_client</code> tells which certificate the apiserver is <em>serving</em>; the container start time tells whether a component restarted after its file changed (the only easy check for scheduler and controller-manager):</p>
<pre><code class="language-bash"># the apiserver certificate that is BEING SERVED (not the file on disk)
echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate

# way (b): stop the apiserver container, the kubelet recreates it from the same manifest
sudo crictl ps --name kube-apiserver
sudo crictl stop $(sudo crictl ps --name kube-apiserver -q)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control-plane VM you should see:</strong> within about a minute of the renewal <code>s_client</code> already prints the new <code>notAfter</code> (almost a year ahead) even without a restart — the apiserver reloads that file itself, so this does <em>not</em> prove the other components are safe. After each restart, <code>crictl ps</code> lists the container again with an age of a few tens of seconds. <strong>Done when:</strong> the <code>notAfter</code> printed by <code>s_client</code> matches the EXPIRES of the <code>apiserver</code> row in <code>check-expiration</code>, <em>and</em> all four control-plane containers are younger than the renewal.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — renewed, kubectl works, "done".</strong> If you renew with 20 days left and forget to restart, everything keeps working for 20 days — then the scheduler and controller-manager, still holding their old cards, are refused by the apiserver: new pods stay Pending and nothing is repaired, <em>while <code>check-expiration</code> still boasts "364d"</em> because it reads the files. The person reading the report will not understand why a "just renewed" cluster stopped working. <code>s_client</code> does not reveal this either, because the apiserver reloads its own certificate. Always check the container age after renewing.</p></div>
<p><strong>With an HA cluster</strong> (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">lesson 2.5</a>): run <code>renew</code> on each control plane and restart <em>one node at a time</em>, waiting for that node's etcd to rejoin before moving to the next. Doing two nodes of a three-member cluster in parallel is breaking the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">quorum</a> with your own hands.</p>

<h3>7. The kubelet rotates itself — and when it cannot keep up</h3>
<p>The kubelet has its own client certificate in <code>/var/lib/kubelet/pki</code> (<code>kubelet-client-current.pem</code>, a link to a timestamped file). When rotation is enabled the kubelet sends a CSR (certificate signing request) to the apiserver, the controller-manager signs a new one with the cluster CA for at most the duration set by <code>--cluster-signing-duration</code> (default <code>8760h0m0s</code> = 365 days), and the kubelet switches to the new certificate without a restart. The moment of rotation is not fixed: the docs say somewhere between 30% and 10% of the time <em>remaining</em>; the client-go code picks a random moment at about 70%–90% of the lifetime <em>already elapsed</em>. The program below reads a sample kubelet certificate (issued 300 days ago) and computes that window — it is only arithmetic, not a kubelet.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/05-xoay-kubelet.mjs</code></pre>
<div class="out">chủ thể        : CN=system:node:w1,O=system:nodes
vòng đời       : 365 ngày
đã trôi        : 82.2% (300 ngày)
cửa sổ xoay    : 2026-10-26 → 2027-01-07   (70%..90% vòng đời; kubelet bốc ngẫu nhiên một thời điểm trong cửa sổ)
trạng thái     : đang TRONG cửa sổ — kubelet có thể xoay bất cứ lúc nào

nếu kubelet chạy 365 ngày liền: cửa sổ rơi vào ngày thứ 255 đến 329 =&gt; còn lại 37 - 110 ngày dư địa để xoay thất bại mà chưa hết hạn</div>
<p>What you must remember is the <strong>condition for rotating</strong>: the kubelet must be running <em>and</em> able to reach the apiserver during that window. Three ways rotation fails: the node is powered off for a whole year (when it boots the certificate has expired); the apiserver is dead exactly in the window (for example the apiserver's own certificate expired — the cluster is already broken so nobody signs the CSR); or the configuration has rotation turned off. For the kubelet's <em>serving</em> certificate (if you enabled <code>serverTLSBootstrap</code> so that metrics-server can trust the kubelet) there is one more condition: someone must approve the CSR.</p>
<pre><code class="language-bash"># on a node: is kubelet rotation on, and when does the current certificate expire
sudo grep -i rotate /var/lib/kubelet/config.yaml
sudo ls -l /var/lib/kubelet/pki
sudo openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -subject -dates

# on the control plane: the kubelet CSRs (kubelet-client is auto-approved; kubelet-serving waits for you)
kubectl get csr
kubectl certificate approve &lt;serving-csr-name&gt;     # only if you enabled serverTLSBootstrap</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the kubelet's <code>config.yaml</code> contains a <code>rotateCertificates</code> line (if it is missing/false the kubelet does NOT rotate by itself; the KubeletConfiguration API default is <code>false</code>, while the <code>config.yaml</code> kubeadm generates normally already says <code>rotateCertificates: true</code> — I did not verify this on the authoring machine, so grep it yourself rather than trusting me. To fix: edit the <code>kubelet-config</code> ConfigMap in <code>kube-system</code> (as in lesson 2.4) and run <code>sudo kubeadm upgrade node phase kubelet-config</code> on each node; or edit <code>/var/lib/kubelet/config.yaml</code> by hand and run <code>sudo systemctl restart kubelet</code>); <code>kubelet-client-current.pem</code> has subject <code>CN=system:node:&lt;node-name&gt;</code> and group <code>O=system:nodes</code>. <code>kubectl get csr</code> lists kubelet CSRs as <code>Approved,Issued</code>. <strong>Done when:</strong> you can compute the date the kubelet will start rotating (issue date + 70% of the lifetime).</p></div>
<p>How to rescue a worker whose kubelet certificate has expired and cannot rotate: the surest way is to <em>take the node out and bring it back in</em> — delete the node from the cluster, <code>kubeadm reset</code> on the node, create a new token (<code>kubeadm token create --print-join-command</code>) and <code>kubeadm join</code> again, following <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">lesson 3.4</a>. The symptom of this failure (node <code>NotReady</code>, kubelet log complaining about a certificate) is one branch of the debugging tree in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">lesson 10.2</a>.</p>

<h3>8. Upgrades renew certificates — don't live off a side effect</h3>
<p>According to the docs, kubeadm renews all certificates when you upgrade the control plane. The release policy (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a>) forces you to upgrade at least about once a year, so teams that upgrade regularly almost never meet this problem. A "don't touch it, it works" cluster is the opposite. The program below reads <code>lich-nang-cap.yaml</code> (four imaginary clusters, dates chosen by me) with js-yaml and applies the rule "a leaf expires 365 days after the latest issue":</p>
<pre><code class="language-yaml">ngay_xem: 2026-12-10
han_chung_chi_la_ngay: 365   # certificateValidityPeriod: 8760h
canh_bao_truoc_ngay: 30
cum:
  - ten: B-dung-dung-vao
    init: 2025-03-03
    nang_cap:
      - { ngay: 2025-06-10 }
  - ten: C-tat-gia-han-khi-nang-cap
    init: 2025-03-03
    nang_cap:
      - { ngay: 2025-07-01, certificate_renewal: false }
      - { ngay: 2025-11-04, certificate_renewal: false }
# (A: upgrade every 4 months; D: no upgrades but a manual renew schedule — see the full file)</code></pre>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/06-lich-nang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG — quy tắc theo trang Certificate Management with kubeadm (nâng cấp tự gia hạn, tắt bằng --certificate-renewal=false)
ngày xem: 2026-12-10 | lá hết hạn sau 365 ngày | cảnh báo trước 30 ngày

== A-nang-cap-deu
   sự kiện: 2025-03-03 init | 2025-07-01 upgrade (gia hạn) | 2025-11-04 upgrade (gia hạn) | 2026-03-03 upgrade (gia hạn) | 2026-07-07 upgrade (gia hạn) | 2026-11-03 upgrade (gia hạn)
   lá hết hạn kế tiếp: 2027-11-03 (còn 328 ngày tính từ ngày xem), cảnh báo 30 ngày kêu từ 2027-10-04 → không có khoảng chết
== B-dung-dung-vao
   sự kiện: 2025-03-03 init | 2025-06-10 upgrade (gia hạn)
   lá hết hạn: 2026-06-10 | cảnh báo 30 ngày phải kêu từ: 2026-05-11
   kết quả   : CỤM CHẾT TỪ 2026-06-10 — 183 ngày tính tới ngày xem
== C-tat-gia-han-khi-nang-cap
   sự kiện: 2025-03-03 init | 2025-07-01 upgrade (TẮT gia hạn) | 2025-11-04 upgrade (TẮT gia hạn)
   lá hết hạn: 2026-03-03 | cảnh báo 30 ngày phải kêu từ: 2026-02-01
   kết quả   : CỤM CHẾT TỪ 2026-03-03 — 282 ngày tính tới ngày xem
== D-khong-nang-cap-nhung-co-lich-renew
   sự kiện: 2025-03-03 init | 2026-02-01 certs renew tay | 2026-12-01 certs renew tay
   lá hết hạn kế tiếp: 2027-12-01 (còn 356 ngày tính từ ngày xem), cảnh báo 30 ngày kêu từ 2027-11-01 → không có khoảng chết</div>
<p>Lessons from the four results: cluster A is safe thanks to upgrades; B dies because it was upgraded once and then left alone; C <em>was</em> upgraded but with renewal turned off (there can be a reason — e.g. certificates managed by an external system), so it dies as if it had never been upgraded; D is never upgraded but has a manual <code>renew</code> schedule and lives. The practical conclusion: renewal must be <em>a named task with a schedule and an owner</em>, not a side effect.</p>

<h3>9. A warning 30 days ahead — three layers</h3>
<p>30 days is enough for a change request to pass review and land in a maintenance window without a scramble. Three layers, cheap → costly:</p>
<ol>
<li><strong>A scheduled script on the control plane</strong> (cron or a systemd timer — <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">linux lesson 11.1</a>). The script below scans every certificate in <code>pki/</code> and the embedded kubeconfig certificates with <code>openssl x509 -checkend 2592000</code> (30 × 86400 seconds) and exits non-zero when there is a warning. I ran it twice on the sample PKI: before and after the simulated renewal.</li>
</ol>
<pre><code class="language-bash">bash chay/cka-5-2-gia-han/08-kiem-han.sh tmp/pki-5-2   # run 1: before renew
node chay/cka-5-2-gia-han/03-renew.mjs
bash chay/cka-5-2-gia-han/08-kiem-han.sh tmp/pki-5-2   # run 2: after renew</code></pre>
<div class="out">CẢNH BÁO  apiserver-etcd-client.crt      hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  apiserver-kubelet-client.crt   hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  apiserver.crt                  hết hạn Jan  4 07:52:00 2027 GMT
OK        ca.crt                         hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/ca.crt                    hết hạn Jan  2 07:52:00 2036 GMT
CẢNH BÁO  etcd/healthcheck-client.crt    hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  etcd/peer.crt                  hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  etcd/server.crt                hết hạn Jan  4 07:52:00 2027 GMT
OK        front-proxy-ca.crt             hết hạn Jan  2 07:52:00 2036 GMT
CẢNH BÁO  front-proxy-client.crt         hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  admin.conf (nhúng)            hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  controller-manager.conf (nhúng) hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  scheduler.conf (nhúng)        hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  super-admin.conf (nhúng)      hết hạn Jan  4 07:52:00 2027 GMT
tổng cảnh báo: 11</div>
<div class="out">OK        apiserver-etcd-client.crt      hết hạn Dec 10 07:52:03 2027 GMT
OK        apiserver-kubelet-client.crt   hết hạn Dec 10 07:52:03 2027 GMT
OK        apiserver.crt                  hết hạn Dec 10 07:52:03 2027 GMT
OK        ca.crt                         hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/ca.crt                    hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/healthcheck-client.crt    hết hạn Dec 10 07:52:04 2027 GMT
OK        etcd/peer.crt                  hết hạn Dec 10 07:52:04 2027 GMT
OK        etcd/server.crt                hết hạn Dec 10 07:52:04 2027 GMT
OK        front-proxy-ca.crt             hết hạn Jan  2 07:52:00 2036 GMT
OK        front-proxy-client.crt         hết hạn Dec 10 07:52:04 2027 GMT
OK        admin.conf (nhúng)            hết hạn Dec 10 07:52:04 2027 GMT
OK        controller-manager.conf (nhúng) hết hạn Dec 10 07:52:05 2027 GMT
OK        scheduler.conf (nhúng)        hết hạn Dec 10 07:52:05 2027 GMT
OK        super-admin.conf (nhúng)      hết hạn Dec 10 07:52:04 2027 GMT
tổng cảnh báo: 0</div>
<ol start="2">
<li><strong>An alert rule in your monitoring system.</strong> The apiserver exposes a metric about the expiry of the client certificates it sees; the example below is a Prometheus-style rule with a 30-day threshold. I only re-read it with js-yaml to check the syntax — the authoring machine has no Prometheus so the rule has <em>not been run</em>, and you must verify the metric name yourself on the apiserver's <code>/metrics</code> endpoint in your cluster before trusting it. Do not read <code>histogram_quantile(0.01, …)</code> as "1% of the certificates": the 1st percentile of the time-left distribution is practically the <em>minimum</em>, meaning "the soonest-expiring certificate among the clients calling the apiserver" — a single one under 30 days fires the rule. The rule only sees <em>client</em> certificates calling the apiserver, not the apiserver's own server certificate nor etcd's — so it complements layer 1 rather than replacing it. Monitoring fundamentals: <a href="/courses/observability-monitoring">the observability-monitoring course</a>.</li>
</ol>
<pre><code class="language-yaml">groups:
  - name: chung-chi-cum
    rules:
      - alert: ChungChiClientApiserverSapHetHan
        # 2592000 seconds = 30 * 24 * 3600 = 30 days; 0.01 = 1st percentile ≈ the soonest-expiring certificate
        expr: |
          histogram_quantile(0.01, sum by (job, le) (rate(apiserver_client_certificate_expiration_seconds_bucket{job="apiserver"}[5m]))) &lt; 2592000
        for: 10m
        labels:
          severity: warning</code></pre>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/07-doc-luat.mjs</code></pre>
<div class="out">nhóm: chung-chi-cum | luật: ChungChiClientApiserverSapHetHan | severity: warning | for: 10m
biểu thức: histogram_quantile(0.01, sum by (job, le) (rate(apiserver_client_certificate_expiration_seconds_bucket{job="apiserver"}[5m]))) &lt; 2592000
ngưỡng   : 2592000 giây = 30 ngày (= 30 * 24 * 3600)</div>
<ol start="3">
<li><strong>A human calendar:</strong> upgrades on a schedule (section 8) + one line in the runbook "check expiry every quarter". Automatic alerts fail silently (people even forget the monitoring stack); if both are forgotten, the third layer is the expiry date written in the handover notes.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — alerting in only one place.</strong> If Prometheus runs <em>inside the cluster itself</em> and the cluster dies of certificates, the alert dies with it. Keep at least one layer (script + email/chat message) <em>outside</em> the cluster, or monitor from another cluster.</p></div>

<h3>10. The attacker's corner — expiry is the only fence around a leaked badge</h3>
<p>A leaked <code>admin.conf</code> (or a <code>~/.kube/config</code> copied from it) is a master key (lesson 5.1). The documentation pages read for this lesson do not describe a way to "revoke" an already issued client certificate — so in practice treat a leaked badge as valid <strong>until its expiry date</strong>, unless you replace the CA (a very heavy job, outside what kubeadm offers out of the box). Consequences: (1) short validity is a layer of defence, so do not "for convenience" set <code>certificateValidityPeriod</code> to decades; (2) for real people, issue short-lived certificates via CSR with their own RBAC (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">lesson 5.3</a>) and keep <code>admin.conf</code> for the emergency entrance; (3) when expiry is urgent, do not "temporarily" use <code>--insecure-skip-tls-verify</code> or copy a high-privilege kubeconfig to the whole team — that turns a certificate incident into a security incident. Also don't leave old <code>admin.conf</code> copies on colleagues' machines: the renewed one replaces the old one, but an old copy that has <em>not yet expired</em> still opens the door.</p>

<h3>11. For cuongthai.com: how this is done today, and when you would need it</h3>
<p>cuongthai.com runs on one VPS + Docker Compose + nginx, with no cluster, so there are no internal certificates like these. The closest thing you already learned is the TLS certificate that serves users next to the reverse proxy, renewed automatically by ACME (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a>) — if that renewal job breaks, the site dies on the expiry day, just like a cluster. A difference worth remembering: ACME is designed to be <em>automatic and frequent</em>; a kubeadm cluster certificate lasts a year and renews automatically only as a side effect of upgrades, so it is far easier to forget. When should you care about this lesson? <strong>When you build and keep your own cluster</strong> (kubeadm, in a customer's data centre, or a lab). With a managed cluster (EKS/GKE/AKS) the control-plane certificates are the provider's job; with one VPS + scripts as today, you do not need it.</p>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters at a bank/enterprise customer</strong>: the kubeadm configuration file lives in Git (with <code>certificateValidityPeriod</code> written down), upgrades follow a quarterly/half-yearly schedule so certificates ride along; before an upgrade, take an etcd snapshot and back up <code>/etc/kubernetes</code>.</li>
<li><strong>A "certificate about to expire" runbook</strong> exists: check-expiration → change request → maintenance window → renew → restart each control plane in turn → verify container ages and s_client → update users' kubeconfigs; with a named owner and a way to reach them.</li>
<li><strong>An alert at ≥ 30 days</strong> (repeated at 14/7 days), one layer outside the cluster; each cluster's expiry date recorded in the asset register.</li>
<li><strong>cluster-admin held by a handful of people</strong>, and <code>admin.conf</code>/<code>super-admin.conf</code> as the emergency entrance, with a record of who used it and when.</li>
<li><strong>A DevOps intern's first week on a project</strong> often means reading this runbook, running <code>check-expiration</code> on a test cluster and pasting the result into the ticket — a small job worth doing very well.</li>
<li><strong>Managed clusters</strong>: the control plane is the provider's job, but <em>application</em> certificates (Ingress, service-to-service mTLS) and add-ons still expire — you still need expiry alerts.</li>
</ul>

<h3>13. Exam-style tasks (practice exercises — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task 1 (suggested 8 minutes).</strong> On control plane <code>cp1</code> of a kubeadm cluster the <code>apiserver</code> certificate has 12 days left. Renew <em>all</em> certificates kubeadm manages, make sure the apiserver is serving the new certificate, and write the new expiry date into <code>/tmp/apiserver-notafter.txt</code>.</p>
<p><strong>Solution:</strong></p>
<ol>
<li><code>sudo kubeadm certs check-expiration</code> — confirm the current state.</li>
<li><code>sudo kubeadm certs renew all</code></li>
<li>Restart the apiserver (and the other static pods): move <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> to <code>/tmp</code>, <code>sleep 30</code>, move it back. Do the same for <code>etcd</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>.</li>
<li><code>echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate | tee /tmp/apiserver-notafter.txt</code></li>
<li><code>sudo cp -i /etc/kubernetes/admin.conf ~/.kube/config</code>; <code>kubectl get nodes</code>.</li>
</ol>
<p><strong>Check:</strong> the date in the file is almost a year from today; <code>kubectl get nodes</code> works.</p></div>
<div class="callout ok"><p><strong>Task 2 (suggested 4 minutes).</strong> Without kubeadm, report which certificates under <code>/etc/kubernetes/pki</code> (including the <code>etcd</code> directory) expire within the next 60 days.</p>
<p><strong>Solution:</strong> <code>sudo find /etc/kubernetes/pki -name '*.crt' | while read f; do sudo openssl x509 -in "$f" -noout -checkend 5184000 &gt;/dev/null || echo "$f"; done</code> — <code>5184000</code> = 60 × 86400 seconds; <code>-checkend</code> exits non-zero if the certificate expires within that span, so the loop prints only the files that need attention.</p></div>

<h3>14. What the interviewer will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question & model answer</th><th>Follow-up "why" & common mistakes</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>How long do kubeadm cluster certificates last, and how do you check?</strong> Leaves 1 year, CAs 10 years; check with <code>kubeadm certs check-expiration</code> or <code>openssl x509 -enddate</code>.</td><td>Follow-up: "Does upgrading the cluster do anything to certificates?" — yes, kubeadm renews them (default). Common mistake: saying "cluster certificates last 10 years" (confusing CAs with leaves).</td></tr>
<tr><td>1–2 years</td><td><strong><code>kubectl</code> reports x509 expired — what do you do?</strong> SSH to the control plane, <code>kubeadm certs renew all</code> (works offline with the CA on disk), restart the static pods, copy admin.conf again.</td><td>Follow-up: "Why can you fix it when kubectl is broken?" — renew uses the local CA and does not call the apiserver. Mistakes: forgetting the restart, or forgetting to copy admin.conf so kubectl still uses the old badge.</td></tr>
<tr><td>2–3 years</td><td><strong>Why restart the static pods after a renew? And with a 3-control-plane cluster?</strong> Not every component reloads certificates: the apiserver re-reads its serving certificate, but scheduler and controller-manager keep the client certificate from their kubeconfig until they restart. HA: renew on all three nodes, restart one node at a time keeping etcd quorum.</td><td>Follow-up: "How do you verify?" — container start times (<code>crictl ps</code>) newer than the renewal, plus <code>openssl s_client</code> against port 6443 for the apiserver. Mistake: trusting <code>check-expiration</code> (reads files) alone.</td></tr>
<tr><td>3+ years</td><td><strong>How do you design so a cluster certificate never surprises you?</strong> Scheduled upgrades + a 30-day alert with a layer outside the cluster + a runbook + noting the 10-year CA date with a rotation plan; check that kubelet rotation is on.</td><td>Follow-up: "What if the CA expires?" — kubeadm has no built-in CA rotation command; there is a separate manual procedure, so plan a year ahead. Mistake: only caring about leaves, forgetting the CA and the kubelet serving certificate.</td></tr>
</tbody></table>

<h3>15. Related knowledge — where to go next</h3>
<ul>
<li>Next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3 — giving a person access through a CSR</a> (the same CSR mechanism the kubelet uses above).</li>
<li>The full upgrade procedure: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; adding/removing nodes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li>Drill for a fully broken control plane: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>.</li>
<li>TLS fundamentals: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>; application-side Kubernetes: <a href="/courses/kubernetes">the kubernetes course</a>; roadmap: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your control plane (or <code>docker exec kind-control-plane kubeadm certs check-expiration</code> if you only have the kind cluster from lesson 0.1), run <code>kubeadm certs check-expiration</code> and note the earliest-expiring certificate.</li>
<li>Run <code>sudo cp -a /etc/kubernetes /root/k8s-backup</code>, then <code>sudo kubeadm certs renew apiserver</code>; run <code>check-expiration</code> again and compare the two <code>apiserver</code> rows.</li>
<li>Use <code>openssl s_client</code> to see the date of the certificate the apiserver is serving: wait about a minute and it is already the new date, because the apiserver reloads that file. Now run <code>sudo kubeadm certs renew scheduler.conf</code> and compare <code>sudo ls -l /etc/kubernetes/scheduler.conf</code> with the CREATED column of <code>sudo crictl ps --name kube-scheduler</code>: the container is older than the file, so it still holds the old card. Restart it with way (b) from section 6 (use the name <code>kube-scheduler</code>) and compare again.</li>
<li>Run <code>node chay/cka-5-2-gia-han/06-lich-nang-cap.mjs</code>, edit <code>lich-nang-cap.yaml</code> to add a cluster E with your own schedule and predict the result first.</li>
</ol>
<p><strong>Done when:</strong> the <code>notAfter</code> printed by <code>s_client</code> equals the new EXPIRES of <code>apiserver</code>, the <code>kube-scheduler</code> container is younger than <code>scheduler.conf</code>, and you can explain why the scheduler needed a restart while the apiserver certificate did not.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">certificate expiry</span><span class="v">After <code>notAfter</code> the verifier rejects the certificate even if the signature is right.</span></div>
  <div class="kv"><span class="k">kubeadm certs renew</span><span class="v">Re-signs leaf certificates with the CA on disk, same names/SANs, new validity.</span></div>
  <div class="kv"><span class="k">check-expiration</span><span class="v">The kubeadm command that lists each certificate's expiry, remaining time and signing CA.</span></div>
  <div class="kv"><span class="k">static pod restart</span><span class="v">Moving the manifest out and back, or stopping the container, so the process loads the new certificate.</span></div>
  <div class="kv"><span class="k">CSR (Certificate Signing Request)</span><span class="v">An application for a certificate sent to the cluster; the kubelet uses it to rotate itself.</span></div>
  <div class="kv"><span class="k">rotateCertificates</span><span class="v">The kubelet setting that makes it request a new client certificate before the old one expires.</span></div>
  <div class="kv"><span class="k">RESIDUAL TIME</span><span class="v">The <code>check-expiration</code> column: how long until the expiry date.</span></div>
  <div class="kv"><span class="k">EXTERNALLY MANAGED</span><span class="v">The certificate's CA key is not available to kubeadm, so it cannot renew it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Leaf certificates of a kubeadm cluster expire after 1 year, CAs after 10; all leaves are issued together so they die together.</li>
<li><code>kubeadm upgrade</code> renews leaves (by default) and the kubelet rotates its own client certificate — everything else is your job.</li>
<li><code>kubeadm certs renew all</code> works offline with the CA on disk, on every control plane, and must be followed by restarting the static pods and copying admin.conf again.</li>
<li><code>check-expiration</code> reads files; <code>openssl s_client</code> shows what the apiserver is serving, and only the container start time tells you whether scheduler and controller-manager took their new cards.</li>
<li>The kubelet rotates in time only if it is running and can reach the apiserver in a window of about 70–90% of the lifetime; a long-off node must rejoin.</li>
<li>Set a 30-day alert with at least one layer outside the cluster; short validity is also a fence around a leaked badge.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">The lesson's main source: check-expiration, renew, restarting the control plane, kubelet rotation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The certificate list and signing CAs — to know whose row each check-expiration line is.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/tls/certificate-rotation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Certificate rotation (kubelet)</span><span class="lc-sub">How the kubelet requests a new certificate before expiry and when it starts.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">KubeletConfiguration (v1beta1)</span><span class="lc-sub">Look up rotateCertificates, serverTLSBootstrap, fileCheckFrequency and their defaults.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Gia hạn chứng chỉ</span>
<h2>Thẻ ra vào của cụm hết hạn đúng một năm sau ngày dựng — và nó hết cùng một giây</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 21:53</strong>, video nói: gia hạn xong apiserver vẫn dùng bản cũ, vì tiến trình chỉ nạp chứng chỉ lúc khởi động.<br><strong>Đúng là:</strong> apiserver tự nạp lại chứng chỉ phục vụ sau khoảng một phút. Thứ giữ bản cũ là scheduler và controller-manager (thẻ nằm trong kubeconfig của chúng), nên vẫn phải khởi động lại static pod.</li><li><strong>Phút 23:32 · 26:16</strong>, video nói: chạy <code>s_client</code> để thấy ngày cũ; đó là phép kiểm đủ.<br><strong>Đúng là:</strong> <code>s_client</code> đã in ngày MỚI dù chưa khởi động lại. Hãy kiểm thêm tuổi container bằng <code>crictl ps</code>.</li><li><strong>Phút 7:11</strong>, video nói: kubeadm có cờ <code>use-api</code> để gia hạn qua CSR.<br><strong>Đúng là:</strong> cờ này đã bị gỡ khỏi <code>kubeadm certs renew</code>.</li></ul></div>
<p class="lead">Chứng chỉ client/server của cụm kubeadm có hạn <strong>1 năm</strong>, mà gần như tất cả được cấp cùng một lúc lúc <code>kubeadm init</code>. Đến ngày hạn, apiserver, etcd, scheduler và <code>kubectl</code> của bạn từ chối nhau <em>cùng lúc</em>. Bài này dạy bạn đọc "sổ hạn", gia hạn bằng <code>kubeadm certs renew</code>, khởi động lại static pod để chứng chỉ mới thật sự được dùng, hiểu kubelet tự xoay chứng chỉ của nó thế nào, và đặt cảnh báo trước 30 ngày để không bao giờ phải làm việc này lúc 2 giờ sáng.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-2-gia-han/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-2-gia-han/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a>: cụm có ba CA (<strong>CA</strong> — Certificate Authority, nơi đóng dấu chứng chỉ) là CA cụm, CA etcd, CA front-proxy; chứng chỉ lá nằm trong <code>/etc/kubernetes/pki</code>; bốn kubeconfig (<code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>) nhúng sẵn chứng chỉ client dạng base64. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a> bạn đã thấy cờ <code>--certificate-renewal</code> của <code>kubeadm upgrade</code>, và ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">bài 2.4</a> hai trường <code>certificateValidityPeriod</code>/<code>caCertificateValidityPeriod</code>. Bài này KHÔNG dạy lại ba điều đó; nó dạy phần còn thiếu: <em>cái gì hỏng khi hết hạn, gia hạn tay đúng thứ tự, vì sao phải khởi động lại, kubelet xoay ra sao, và báo động thế nào</em>.</p></div>
<p>Hình dung thẻ ra vào của toà nhà: mỗi nhân viên (apiserver, etcd, scheduler…) cầm một thẻ in hạn một năm, in cùng ngày vì cả toà nhà khai trương cùng ngày. Nếu không ai nhớ đổi thẻ, đúng ngày hạn mọi đầu đọc thẻ đều từ chối — kể cả thẻ của người quản lý muốn vào để đổi thẻ cho mọi người. Mục đích của bài: bạn biết đường đổi thẻ <em>mà không cần cửa chính còn mở</em>.</p>

<h3>2. Vì sao một năm, và ai gia hạn cái nào</h3>
<p>Theo trang <em>Certificate Management with kubeadm</em> của kubernetes.io: chứng chỉ client do kubeadm sinh hết hạn sau 1 năm; CA mặc định 10 năm. Hạn ngắn là thiết kế có chủ đích: thẻ bị lộ thì chỉ nguy hiểm tới ngày hết hạn (mục 10 nói thêm). Cái giá là một việc định kỳ mà <strong>không có thành phần nào tự làm cho bạn</strong>, ngoại trừ hai đường tự động: (1) <code>kubeadm upgrade</code> gia hạn các chứng chỉ do kubeadm quản lý (mặc định bật, tắt bằng <code>--certificate-renewal=false</code>); (2) kubelet tự xoay chứng chỉ client của chính nó. Bảng dưới gom "ai lo cái nào":</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3 CA (10 năm)</span><span class="lz-v">KHÔNG ai gia hạn tự động; <code>kubeadm certs renew</code> không đụng tới CA. Kubeadm không hỗ trợ sẵn việc xoay/thay CA — theo trang tài liệu, quy trình riêng nằm ở trang "Manual Rotation of CA Certificates". Hết hạn ở năm thứ 10: bạn cần kế hoạch từ trước.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng chỉ lá trong pki/ (1 năm)</span><span class="lz-v"><code>apiserver</code>, <code>apiserver-kubelet-client</code>, <code>apiserver-etcd-client</code>, <code>front-proxy-client</code>, <code>etcd/server</code>, <code>etcd/peer</code>, <code>etcd/healthcheck-client</code>: gia hạn bằng <code>kubeadm upgrade</code> hoặc <code>kubeadm certs renew</code>, rồi PHẢI khởi động lại static pod.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng chỉ nhúng trong kubeconfig (1 năm)</span><span class="lz-v"><code>admin.conf</code>, <code>super-admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code>: cùng lệnh <code>renew</code> sửa luôn bên trong tệp. Bản sao <code>~/.kube/config</code> của bạn thì KHÔNG tự đổi — phải chép lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng chỉ client của kubelet (1 năm)</span><span class="lz-v">Nằm ở <code>/var/lib/kubelet/pki</code>, do kubelet tự xin cái mới (CSR) và tự xoay. <code>kubeadm certs renew</code> cố ý không đụng tới <code>kubelet.conf</code>: việc đó đã giao cho kubelet.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng chỉ serving của kubelet</span><span class="lz-v">Mặc định tự ký. Nếu bạn bật <code>serverTLSBootstrap</code>, mỗi lần xoay phải có người (hoặc một controller khác) duyệt CSR, nếu không việc xoay không hoàn tất (theo trang kubeadm-certs).</span></div>
</div>
<p>Sơ đồ đời của một chứng chỉ lá từ lúc dựng cụm:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngày 0</span><span class="lz-t">kubeadm init</span><span class="lz-d">Mọi chứng chỉ lá cấp cùng lúc, hạn +365 ngày. Đồng hồ bắt đầu chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Mỗi lần nâng cấp</span><span class="lz-t">kubeadm upgrade</span><span class="lz-d">Gia hạn lá thêm 365 ngày tính từ lúc nâng cấp. Nâng cấp đều ⇒ hạn luôn bị đẩy lùi.</span></div>
  <div class="lz-step"><span class="lz-k">Ngày hạn − 30</span><span class="lz-t">Cảnh báo</span><span class="lz-d">Việc của hệ thống báo động (mục 9): đây là lúc có thời gian xử lý trong giờ hành chính.</span></div>
  <div class="lz-step"><span class="lz-k">Ngày hạn</span><span class="lz-t">Mọi cạnh gãy</span><span class="lz-d">kubectl báo lỗi x509, apiserver không nói được với etcd/kubelet, scheduler và controller-manager mất kết nối.</span></div>
</div>

<h3>3. Sổ hạn — đọc bằng mắt trước khi tin lệnh</h3>
<p>Để bạn tự tay thấy được điều đó mà không cần chờ một năm, chương trình dưới dựng bằng <code>openssl</code> thật một PKI mẫu "già" 340 ngày: ba CA, bảy chứng chỉ lá, bốn kubeconfig nhúng chứng chỉ, và một chứng chỉ client của kubelet cấp cách đây 300 ngày. Hạn do tôi đặt bằng cờ <code>-not_before</code>/<code>-not_after</code> của <code>openssl x509</code> (đây là PKI mẫu trong <code>tmp/</code>, không phải cụm thật).</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/00-dung-pki.mjs
node chay/cka-5-2-gia-han/01-so-han.mjs</code></pre>
<div class="out">PKI mẫu đã dựng trong tmp/pki-5-2 (openssl THẬT): 3 CA, 7 chứng chỉ lá, 4 kubeconfig nhúng chứng chỉ, 1 chứng chỉ client của kubelet
mọi lá do "kubeadm init" cấp cách đây 340 ngày, hạn 365 ngày; chứng chỉ kubelet cấp cách đây 300 ngày</div>
<div class="out">chứng chỉ                         CÒN LẠI    ai gia hạn
apiserver-etcd-client.crt         24 ngày    kubeadm certs renew / kubeadm upgrade
apiserver-kubelet-client.crt      24 ngày    kubeadm certs renew / kubeadm upgrade
apiserver.crt                     24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/healthcheck-client.crt       24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/peer.crt                     24 ngày    kubeadm certs renew / kubeadm upgrade
etcd/server.crt                   24 ngày    kubeadm certs renew / kubeadm upgrade
front-proxy-client.crt            24 ngày    kubeadm certs renew / kubeadm upgrade
admin.conf (nhúng)                24 ngày    kubeadm certs renew / kubeadm upgrade
controller-manager.conf (nhúng)   24 ngày    kubeadm certs renew / kubeadm upgrade
scheduler.conf (nhúng)            24 ngày    kubeadm certs renew / kubeadm upgrade
super-admin.conf (nhúng)          24 ngày    kubeadm certs renew / kubeadm upgrade
kubelet-client-current.pem        64 ngày    kubelet tự xoay (cần kubelet chạy + nối được apiserver)
ca.crt                            3309 ngày  không (CA 10 năm)
etcd/ca.crt                       3309 ngày  không (CA 10 năm)
front-proxy-ca.crt                3309 ngày  không (CA 10 năm)

11 chứng chỉ lá của control plane; hạn sớm nhất và muộn nhất cách nhau 0 giây</div>
<p>Hai điều cần thấy. Một: <strong>11 chứng chỉ lá hết hạn cách nhau chỉ khoảng một giây</strong> (chúng được cấp trong cùng một lần dựng), nên cụm không "yếu dần" mà chết một lượt. Hai: cột "ai gia hạn" khác nhau: lá của control plane do <em>bạn</em> (hoặc nâng cấp) lo, chứng chỉ kubelet do kubelet lo, CA ở 3309 ngày nữa mới đến lượt. (Số ngày "còn lại" là của lần chạy hôm 10/12/2026 trên máy soạn; máy bạn ra số khác nhưng cùng hình dạng.)</p>
<p>Trên cụm thật, công cụ làm đúng việc đó là <code>kubeadm certs check-expiration</code>. Theo trang tài liệu, nó in một bảng có các cột <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code> (thời gian còn lại), <code>CERTIFICATE AUTHORITY</code> và <code>EXTERNALLY MANAGED</code> (chứng chỉ do CA ngoài ký ⇒ kubeadm không gia hạn được), cho từng chứng chỉ lá, từng kubeconfig nhúng, và ba CA.</p>
<pre><code class="language-bash">sudo kubeadm certs check-expiration

# đối chiếu độc lập bằng openssl (không phụ thuộc kubeadm):
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate -subject</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo control plane của bạn, cần thấy:</strong> một bảng có cột RESIDUAL TIME; các chứng chỉ lá ghi gần <code>364d</code> ngay sau khi dựng cụm (hoặc sau lần nâng cấp gần nhất), ba CA ghi gần <code>9y</code>; cột EXTERNALLY MANAGED là <code>no</code>. Lệnh <code>openssl</code> in <code>notAfter=…</code> trùng ngày với dòng <code>apiserver</code> của kubeadm. <strong>Đạt khi:</strong> bạn nói được chứng chỉ nào hết hạn sớm nhất và ngày nào.</p></div>

<h3>4. Khi hết hạn thì cái gì gãy</h3>
<p>Mỗi kết nối giữa các thành phần là TLS hai chiều: bên gọi xuất trình thẻ client, bên nhận kiểm thẻ với CA và <em>kiểm cả hạn dùng</em>. Chương trình dưới dùng <code>openssl verify -attime</code> (thật) để kiểm sáu cặp "thẻ → CA của bên nhận" ở hai thời điểm: trước hạn 1 ngày và sau hạn 1 ngày. Nó kiểm chữ ký và hạn của thẻ, không phải một kết nối TLS giữa các tiến trình thật.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/02-canh-gay.mjs</code></pre>
<div class="out">cạnh                                  trước hạn 1 ngày    sau hạn 1 ngày
kubectl (admin.conf) -&gt; apiserver     OK                  certificate has expired
scheduler -&gt; apiserver                OK                  certificate has expired
apiserver -&gt; kubelet (logs/exec)      OK                  certificate has expired
apiserver -&gt; etcd                     OK                  certificate has expired
etcd peer &lt;-&gt; peer                    OK                  certificate has expired
client -&gt; apiserver (server cert)     OK                  certificate has expired

có 6 cạnh gãy CÙNG LÚC vì mọi thẻ cấp cùng một lần kubeadm init → cùng ngày hết hạn</div>
<p>Trên cụm thật, triệu chứng bạn thấy theo thứ tự: <code>kubectl</code> báo lỗi dạng <code>x509: certificate has expired or is not yet valid</code> (kể định tính — đây là câu chuyện kinh điển của cụm kubeadm không ai nâng cấp trong một năm); <code>kubectl logs/exec</code> lỗi dù <code>get</code> còn được (cặp apiserver↔kubelet — kịch bản "get chạy, logs/exec hỏng" chỉ xảy ra khi riêng <code>apiserver-kubelet-client</code> hết hạn trước, ví dụ sau khi bạn đã gia hạn lẻ một vài chứng chỉ; nếu mọi chứng chỉ hết cùng giây như demo 02 ở trên thì <code>kubectl get</code> cũng hỏng ngay); scheduler và controller-manager ghi lỗi TLS rồi mất khả năng quyết định; apiserver không đọc được etcd. Các container ứng dụng đang chạy trên worker nhìn chung vẫn chạy tiếp, vì container runtime không cần apiserver — nhưng không còn ai sửa, xếp lại hay thêm bớt chúng. Cụm "mất đầu" chứ chưa mất dữ liệu: sổ cái etcd vẫn nằm nguyên trong đĩa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "kubectl hỏng thì không sửa được vì sửa cũng cần kubectl".</strong> Sai. <code>kubeadm certs renew</code> theo mặc định ký bằng CA <em>nằm ngay trên đĩa</em> của control plane (<code>/etc/kubernetes/pki/ca.key</code>), không gọi apiserver. Bạn chỉ cần SSH vào control plane có quyền root. Ngược lại: nếu CA key không có trên máy (cụm dùng CA ngoài), kubeadm báo <code>EXTERNALLY MANAGED</code> và bạn phải xin chứng chỉ mới từ hệ thống đang giữ CA đó. Làm cụ thể: chạy <code>sudo kubeadm certs generate-csr --csr-dir=/root/csr</code> (có thêm <code>--kubeconfig-dir</code> cho các kubeconfig; cờ có ở các bản kubeadm gần đây — kiểm <code>kubeadm certs generate-csr --help</code>) để sinh các tệp CSR kèm khoá riêng; đưa CSR cho bên giữ CA ký; nhận chứng chỉ về rồi chép vào <code>/etc/kubernetes/pki</code> đúng tên (<code>apiserver.crt</code>, …, khoá đặt cạnh), sau đó khởi động lại static pod như mục 5. (Tài liệu cũ có nhắc <code>kubeadm certs renew … --use-api</code>; cờ này không còn trong kubeadm hiện nay.)</p></div>

<h3>5. Gia hạn tay — thứ tự bốn bước</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu thư mục /etc/kubernetes</div><div class="lz-nsub">Chép nguyên (<code>cp -a</code>) ra nơi khác. Chứng chỉ và kubeconfig sắp bị ghi đè; có bản sao thì sai còn quay lại được. Đây KHÔNG thay snapshot etcd (khoá 4.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubeadm certs check-expiration, rồi kubeadm certs renew all</div><div class="lz-nsub">Chạy với <code>sudo</code> trên <strong>mọi</strong> node control plane (theo trang tài liệu: cụm nhiều control plane thì lệnh phải chạy trên tất cả). Muốn gia hạn từng cái: <code>kubeadm certs renew apiserver</code>…</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khởi động lại bốn static pod control plane</div><div class="lz-nsub">không phải thành phần nào cũng tự nạp lại chứng chỉ — kube-controller-manager và kube-scheduler giữ thẻ nhúng trong kubeconfig tới khi khởi động lại (mục 6) — nên tài liệu bảo khởi động lại cả bốn. Theo từng node một nếu có HA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chép lại admin.conf, rồi kiểm</div><div class="lz-nsub"><code>cp /etc/kubernetes/admin.conf ~/.kube/config</code>; dùng <code>openssl s_client</code> xem chứng chỉ apiserver ĐANG PHỤC VỤ có hạn mới chưa; <code>kubectl get nodes</code>.</div></div></div>
</div>
<pre><code class="language-bash"># 1) sao lưu
sudo cp -a /etc/kubernetes /root/k8s-backup-truoc-renew

# 2) xem hạn, gia hạn tất cả, xem lại
sudo kubeadm certs check-expiration
sudo kubeadm certs renew all
sudo kubeadm certs check-expiration

# 3) khởi động lại static pod (cách trong trang tài liệu: dời manifest ra, chờ, đưa vào)
sudo mkdir -p /root/manifests-tam
for f in etcd kube-apiserver kube-controller-manager kube-scheduler; do
  sudo mv /etc/kubernetes/manifests/$f.yaml /root/manifests-tam/
  sleep 30                                   # lớn hơn fileCheckFrequency (mặc định 20s)
  sudo mv /root/manifests-tam/$f.yaml /etc/kubernetes/manifests/
  sleep 20
done

# 4) chép admin.conf mới cho kubectl của bạn, rồi kiểm
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo control plane của bạn, cần thấy:</strong> sau <code>renew all</code>, bảng <code>check-expiration</code> lần hai ghi RESIDUAL TIME của các lá về gần <code>364d</code> (CA vẫn ~<code>9y</code>); với mỗi tệp bạn dời manifest ra, <code>sudo crictl ps</code> không còn container tương ứng, rồi xuất hiện lại sau khi dời vào; cuối cùng <code>kubectl get nodes</code> trả danh sách node. <strong>Đạt khi:</strong> mọi dòng RESIDUAL TIME của lá ≈ 364d <em>và</em> <code>kubectl get nodes</code> chạy được bằng kubeconfig vừa chép. Lưu ý: khi dời <code>etcd.yaml</code> ra, cụm một control plane tạm không đọc/ghi được — làm trong giờ bảo trì.</p></div>
<p>Chương trình dưới là <strong>mô phỏng</strong> bước 2 trên PKI mẫu: nó giữ đúng các quy tắc mà tôi đọc ở trang <em>Certificate Management with kubeadm</em> và mã nguồn kubeadm (<code>renewal/manager.go</code>): subject, SAN, extended key usage lấy từ <em>chứng chỉ cũ trên đĩa</em> (không đọc lại ClusterConfiguration — chỉ lấy hạn từ <code>certificateValidityPeriod</code>); ký bằng CA cục bộ; sửa luôn chứng chỉ nhúng trong bốn kubeconfig; không đụng CA và không đụng chứng chỉ của kubelet. Nó <em>bỏ qua</em> tiến trình đang chạy, etcd, và chi tiết sinh khoá (tôi sinh khoá mới — hãy tự kiểm trên máy bạn: so <code>openssl x509 -pubkey</code> trước/sau khi renew).</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/03-renew.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm) — quy tắc theo trang Certificate Management with kubeadm và mã renewal/manager.go
gia hạn 11 chứng chỉ; KHÔNG đụng: ca.crt, etcd/ca.crt, front-proxy-ca.crt, kubelet.conf / kubelet-client-current.pem

chứng chỉ                         trước     sau       serial đổi?  subject+SAN giữ?  khoá đổi?
apiserver-etcd-client.crt         24 ngày   364 ngày  true         true               true
apiserver-kubelet-client.crt      24 ngày   364 ngày  true         true               true
apiserver.crt                     24 ngày   364 ngày  true         true               true
etcd/healthcheck-client.crt       24 ngày   364 ngày  true         true               true
etcd/peer.crt                     24 ngày   364 ngày  true         true               true
etcd/server.crt                   24 ngày   364 ngày  true         true               true
front-proxy-client.crt            24 ngày   364 ngày  true         true               true
admin.conf                        24 ngày   364 ngày  true         true               true
super-admin.conf                  24 ngày   364 ngày  true         true               true
controller-manager.conf           24 ngày   364 ngày  true         true               true
scheduler.conf                    24 ngày   364 ngày  true         true               true

SAN của apiserver trước: DNS:cp1,DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,IP:10.96.0.1,IP:192.168.56.11
SAN của apiserver sau  : DNS:cp1,DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,IP:10.96.0.1,IP:192.168.56.11
verify apiserver.crt mới với ca.crt CŨ: OK</div>
<div class="callout ok"><p><strong>Hệ quả của "SAN lấy từ chứng chỉ cũ":</strong> gia hạn không thêm tên mới vào <code>apiserver.crt</code>. Nếu bạn cần một IP/tên DNS mới (vd đổi địa chỉ VIP), đó là chuyện khác — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">bài 2.4</a> (SAN trong ClusterConfiguration), không phải <code>renew</code>.</p></div>

<h3>6. Vì sao phải khởi động lại — thấy bằng một máy chủ HTTPS thật</h3>
<p>Trang tài liệu nói thẳng: sau khi gia hạn "you should restart the control plane Pods"; lý do là không phải mọi thành phần và mọi chứng chỉ đều được nạp lại động. Thực tế là lẫn lộn. kube-apiserver có theo dõi tệp chứng chỉ phục vụ và tự dùng bản mới sau khoảng một phút. Nhưng <code>kube-scheduler</code> và <code>kube-controller-manager</code> chỉ đọc chứng chỉ client nhúng trong <code>scheduler.conf</code>/<code>controller-manager.conf</code> một lần lúc khởi động: tệp trên đĩa đã mới nhưng <em>tiến trình đang chạy vẫn cầm bản cũ trong bộ nhớ</em>. Để thấy điều này không phải lý thuyết, chương trình dưới chạy một máy chủ HTTPS Node thật trên <code>127.0.0.1:21020</code> (có hẹn giờ tự tắt), chỉ nạp chứng chỉ một lần lúc khởi động. Nó là mô hình của <em>một thành phần không tự nạp lại</em>, không phải kube-apiserver; lỗi <code>CERT_HAS_EXPIRED</code> là mã lỗi của Node, còn <code>kubectl</code> (viết bằng Go) in câu <code>x509: …</code>.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/04-khoi-dong-lai.mjs</code></pre>
<div class="out">pha 1 (chứng chỉ hết hạn hôm qua)  : TỪ CHỐI — CERT_HAS_EXPIRED: certificate has expired
   -&gt; đã thay server.crt trên đĩa bằng bản gia hạn, CHƯA khởi động lại
pha 2 (tệp mới, tiến trình cũ)     : TỪ CHỐI — CERT_HAS_EXPIRED: certificate has expired
   -&gt; đã khởi động lại tiến trình
pha 3 (tệp mới, tiến trình mới)    : THÔNG — chứng chỉ máy chủ hết hạn 2027-12-10</div>
<p>Pha 2 là cái bẫy: tệp đã mới nhưng client vẫn bị từ chối. Chỉ pha 3 (sau khi tiến trình khởi động lại) mới thông. Trên cụm thật có ba cách khởi động lại một static pod: <strong>(a)</strong> dời manifest ra khỏi <code>/etc/kubernetes/manifests</code>, chờ lâu hơn <code>fileCheckFrequency</code> (mặc định <code>20s</code> theo tham chiếu KubeletConfiguration), đưa vào lại — cách được ghi trong trang tài liệu; <strong>(b)</strong> dừng container bằng <code>crictl</code> để kubelet tự dựng lại (nhanh hơn, nhưng bạn nên kiểm container đúng là bản mới dựng); <strong>(c)</strong> khởi động lại cả node — mạnh tay nhất. Có hai phép kiểm vì chúng trả lời hai câu khác nhau: <code>s_client</code> cho biết apiserver <em>đang phục vụ</em> chứng chỉ nào; giờ khởi động của container cho biết thành phần đã khởi động lại sau khi tệp đổi hay chưa (cách kiểm dễ nhất cho scheduler và controller-manager):</p>
<pre><code class="language-bash"># chứng chỉ apiserver ĐANG ĐƯỢC PHỤC VỤ (không phải tệp trên đĩa)
echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate

# cách (b): dừng container apiserver, kubelet dựng lại từ cùng manifest
sudo crictl ps --name kube-apiserver
sudo crictl stop $(sudo crictl ps --name kube-apiserver -q)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo control plane của bạn, cần thấy:</strong> khoảng một phút sau khi gia hạn, <code>s_client</code> đã in <code>notAfter</code> là ngày mới (gần một năm sau) dù chưa khởi động lại — apiserver tự nạp lại tệp đó, nên kết quả này <em>không</em> chứng minh các thành phần khác đã an toàn. Sau mỗi lần khởi động lại, <code>crictl ps</code> hiện lại container với tuổi vài chục giây. <strong>Đạt khi:</strong> ngày <code>notAfter</code> do <code>s_client</code> in ra khớp ngày EXPIRES của dòng <code>apiserver</code> trong <code>check-expiration</code>, <em>và</em> cả bốn container control plane đều trẻ hơn lúc gia hạn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — renew xong, kubectl chạy, tưởng xong.</strong> Nếu bạn gia hạn lúc còn 20 ngày và quên khởi động lại, mọi thứ vẫn chạy bình thường 20 ngày — rồi scheduler và controller-manager, vẫn cầm thẻ cũ, bị apiserver từ chối: pod mới Pending mãi, không gì được sửa chữa, <em>trong khi <code>check-expiration</code> vẫn khoe "364d"</em> vì nó đọc tệp. Người đọc báo cáo sẽ không hiểu vì sao cụm "vừa gia hạn" lại ngừng hoạt động. <code>s_client</code> cũng không lộ ra điều này vì apiserver tự nạp lại chứng chỉ của nó. Luôn xem tuổi container sau khi gia hạn.</p></div>
<p><strong>Với cụm HA</strong> (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">bài 2.5</a>): chạy <code>renew</code> trên từng control plane, và khởi động lại <em>từng node một</em>, đợi etcd của node đó vào lại cụm trước khi sang node kế. Làm song song hai node của cụm ba thành viên là tự tay phá <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">quorum</a>.</p>

<h3>7. Kubelet tự xoay — và khi nào nó không kịp</h3>
<p>Kubelet có chứng chỉ client riêng ở <code>/var/lib/kubelet/pki</code> (<code>kubelet-client-current.pem</code>, liên kết tới tệp có dấu thời gian). Khi bật xoay, kubelet gửi một CSR (yêu cầu ký chứng chỉ) lên apiserver, controller-manager ký lại bằng CA cụm với hạn tối đa theo cờ <code>--cluster-signing-duration</code> (mặc định <code>8760h0m0s</code> = 365 ngày), rồi kubelet đổi sang chứng chỉ mới mà không cần khởi động lại. Thời điểm xoay không cố định: trang tài liệu nói trong khoảng 30% đến 10% thời gian <em>còn lại</em>; mã client-go bốc ngẫu nhiên một thời điểm ở khoảng 70%–90% <em>vòng đời đã trôi</em>. Chương trình dưới đọc chứng chỉ kubelet mẫu (cấp cách đây 300 ngày) và tính cửa sổ đó — chỉ là phép tính, không phải kubelet.</p>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/05-xoay-kubelet.mjs</code></pre>
<div class="out">chủ thể        : CN=system:node:w1,O=system:nodes
vòng đời       : 365 ngày
đã trôi        : 82.2% (300 ngày)
cửa sổ xoay    : 2026-10-26 → 2027-01-07   (70%..90% vòng đời; kubelet bốc ngẫu nhiên một thời điểm trong cửa sổ)
trạng thái     : đang TRONG cửa sổ — kubelet có thể xoay bất cứ lúc nào

nếu kubelet chạy 365 ngày liền: cửa sổ rơi vào ngày thứ 255 đến 329 =&gt; còn lại 37 - 110 ngày dư địa để xoay thất bại mà chưa hết hạn</div>
<p>Điều bạn cần nhớ là <strong>điều kiện để xoay</strong>: kubelet phải đang chạy <em>và</em> nối được tới apiserver trong cửa sổ đó. Ba trường hợp xoay thất bại: node tắt máy cả năm (bật lại thì chứng chỉ đã hết hạn); apiserver chết đúng trong cửa sổ (ví dụ chính chứng chỉ apiserver hết hạn — cụm đã gãy nên không ai ký CSR); hoặc cấu hình tắt xoay. Với chứng chỉ <em>serving</em> của kubelet (nếu bạn đã bật <code>serverTLSBootstrap</code> để metrics-server tin được kubelet) còn thêm một điều kiện: có người duyệt CSR.</p>
<pre><code class="language-bash"># trên một node: kubelet có bật xoay không, chứng chỉ hiện tại hạn khi nào
sudo grep -i rotate /var/lib/kubelet/config.yaml
sudo ls -l /var/lib/kubelet/pki
sudo openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -subject -dates

# trên control plane: CSR của kubelet (kubelet-client được tự duyệt; kubelet-serving thì chờ bạn)
kubectl get csr
kubectl certificate approve &lt;tên-csr-serving&gt;     # chỉ khi bạn bật serverTLSBootstrap</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> trong <code>config.yaml</code> của kubelet có dòng <code>rotateCertificates</code> (nếu thiếu/false thì kubelet KHÔNG tự xoay; giá trị mặc định của API KubeletConfiguration là <code>false</code>, còn <code>config.yaml</code> do kubeadm sinh thường đã ghi <code>rotateCertificates: true</code> — tôi không kiểm trên máy soạn, nên hãy tự grep chứ đừng tin. Cách sửa: sửa ConfigMap <code>kubelet-config</code> trong <code>kube-system</code> (theo bài 2.4) rồi chạy <code>sudo kubeadm upgrade node phase kubelet-config</code> trên từng node; hoặc sửa tay <code>/var/lib/kubelet/config.yaml</code> rồi <code>sudo systemctl restart kubelet</code>); <code>kubelet-client-current.pem</code> có chủ thể <code>CN=system:node:&lt;tên-node&gt;</code> và nhóm <code>O=system:nodes</code>. <code>kubectl get csr</code> hiện CSR kubelet đã <code>Approved,Issued</code>. <strong>Đạt khi:</strong> bạn tính được ngày kubelet sẽ bắt đầu xoay (ngày cấp + 70% vòng đời).</p></div>
<p>Cách cứu khi kubelet của một worker đã hết hạn và không tự xoay được: cách chắc nhất là <em>đưa node ra rồi vào lại</em> — xoá node khỏi cụm, <code>kubeadm reset</code> trên node, tạo token mới (<code>kubeadm token create --print-join-command</code>) và <code>kubeadm join</code> lại, đúng quy trình của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">bài 3.4</a>. Triệu chứng của loại lỗi này (node <code>NotReady</code>, log kubelet ghi lỗi chứng chỉ) là một nhánh trong cây gỡ lỗi ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">bài 10.2</a>.</p>

<h3>8. Nâng cấp tự gia hạn — đừng sống nhờ tác dụng phụ</h3>
<p>Theo trang tài liệu, kubeadm gia hạn mọi chứng chỉ khi nâng cấp control plane. Chính sách phát hành (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a>) buộc bạn nâng cấp khoảng mỗi năm ít nhất một lần, nên đội nâng cấp đều gần như không bao giờ gặp chuyện này. Cụm "đừng đụng vào kẻo hỏng" thì ngược lại. Chương trình dưới đọc <code>lich-nang-cap.yaml</code> (bốn cụm giả định, ngày do tôi đặt) bằng js-yaml và áp quy tắc "lá hết hạn 365 ngày sau lần cấp gần nhất":</p>
<pre><code class="language-yaml">ngay_xem: 2026-12-10
han_chung_chi_la_ngay: 365   # certificateValidityPeriod: 8760h
canh_bao_truoc_ngay: 30
cum:
  - ten: B-dung-dung-vao
    init: 2025-03-03
    nang_cap:
      - { ngay: 2025-06-10 }
  - ten: C-tat-gia-han-khi-nang-cap
    init: 2025-03-03
    nang_cap:
      - { ngay: 2025-07-01, certificate_renewal: false }
      - { ngay: 2025-11-04, certificate_renewal: false }
# (A: nâng cấp đều 4 tháng/lần; D: không nâng cấp nhưng có lịch renew tay — xem tệp đầy đủ)</code></pre>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/06-lich-nang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG — quy tắc theo trang Certificate Management with kubeadm (nâng cấp tự gia hạn, tắt bằng --certificate-renewal=false)
ngày xem: 2026-12-10 | lá hết hạn sau 365 ngày | cảnh báo trước 30 ngày

== A-nang-cap-deu
   sự kiện: 2025-03-03 init | 2025-07-01 upgrade (gia hạn) | 2025-11-04 upgrade (gia hạn) | 2026-03-03 upgrade (gia hạn) | 2026-07-07 upgrade (gia hạn) | 2026-11-03 upgrade (gia hạn)
   lá hết hạn kế tiếp: 2027-11-03 (còn 328 ngày tính từ ngày xem), cảnh báo 30 ngày kêu từ 2027-10-04 → không có khoảng chết
== B-dung-dung-vao
   sự kiện: 2025-03-03 init | 2025-06-10 upgrade (gia hạn)
   lá hết hạn: 2026-06-10 | cảnh báo 30 ngày phải kêu từ: 2026-05-11
   kết quả   : CỤM CHẾT TỪ 2026-06-10 — 183 ngày tính tới ngày xem
== C-tat-gia-han-khi-nang-cap
   sự kiện: 2025-03-03 init | 2025-07-01 upgrade (TẮT gia hạn) | 2025-11-04 upgrade (TẮT gia hạn)
   lá hết hạn: 2026-03-03 | cảnh báo 30 ngày phải kêu từ: 2026-02-01
   kết quả   : CỤM CHẾT TỪ 2026-03-03 — 282 ngày tính tới ngày xem
== D-khong-nang-cap-nhung-co-lich-renew
   sự kiện: 2025-03-03 init | 2026-02-01 certs renew tay | 2026-12-01 certs renew tay
   lá hết hạn kế tiếp: 2027-12-01 (còn 356 ngày tính từ ngày xem), cảnh báo 30 ngày kêu từ 2027-11-01 → không có khoảng chết</div>
<p>Bài học từ bốn dòng kết quả: cụm A an toàn nhờ nâng cấp; cụm B chết vì một lần nâng cấp rồi bỏ đó; cụm C <em>có</em> nâng cấp nhưng tắt gia hạn (có lý do riêng — vd chứng chỉ do hệ thống ngoài quản) nên chết như không nâng cấp; cụm D không nâng cấp nhưng có lịch <code>renew</code> tay nên sống. Kết luận thực dụng: gia hạn phải là <em>một việc có tên, có lịch, có người chịu trách nhiệm</em>, không phải tác dụng phụ.</p>

<h3>9. Cảnh báo trước 30 ngày — ba lớp</h3>
<p>Hạn 30 ngày là đủ để một change request đi qua duyệt và rơi vào cửa sổ bảo trì mà không phải chạy cháy. Ba lớp, rẻ → đắt:</p>
<ol>
<li><strong>Script chạy theo lịch trên control plane</strong> (cron hoặc systemd timer — <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">bài linux 11.1</a>). Script dưới quét mọi chứng chỉ trong <code>pki/</code> và trong kubeconfig nhúng bằng <code>openssl x509 -checkend 2592000</code> (30 × 86400 giây) và thoát mã khác 0 khi có cảnh báo. Tôi chạy nó hai lần trên PKI mẫu: trước và sau khi mô phỏng gia hạn.</li>
</ol>
<pre><code class="language-bash">bash chay/cka-5-2-gia-han/08-kiem-han.sh tmp/pki-5-2   # lần 1: trước renew
node chay/cka-5-2-gia-han/03-renew.mjs
bash chay/cka-5-2-gia-han/08-kiem-han.sh tmp/pki-5-2   # lần 2: sau renew</code></pre>
<div class="out">CẢNH BÁO  apiserver-etcd-client.crt      hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  apiserver-kubelet-client.crt   hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  apiserver.crt                  hết hạn Jan  4 07:52:00 2027 GMT
OK        ca.crt                         hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/ca.crt                    hết hạn Jan  2 07:52:00 2036 GMT
CẢNH BÁO  etcd/healthcheck-client.crt    hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  etcd/peer.crt                  hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  etcd/server.crt                hết hạn Jan  4 07:52:00 2027 GMT
OK        front-proxy-ca.crt             hết hạn Jan  2 07:52:00 2036 GMT
CẢNH BÁO  front-proxy-client.crt         hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  admin.conf (nhúng)            hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  controller-manager.conf (nhúng) hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  scheduler.conf (nhúng)        hết hạn Jan  4 07:52:00 2027 GMT
CẢNH BÁO  super-admin.conf (nhúng)      hết hạn Jan  4 07:52:00 2027 GMT
tổng cảnh báo: 11</div>
<div class="out">OK        apiserver-etcd-client.crt      hết hạn Dec 10 07:52:03 2027 GMT
OK        apiserver-kubelet-client.crt   hết hạn Dec 10 07:52:03 2027 GMT
OK        apiserver.crt                  hết hạn Dec 10 07:52:03 2027 GMT
OK        ca.crt                         hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/ca.crt                    hết hạn Jan  2 07:52:00 2036 GMT
OK        etcd/healthcheck-client.crt    hết hạn Dec 10 07:52:04 2027 GMT
OK        etcd/peer.crt                  hết hạn Dec 10 07:52:04 2027 GMT
OK        etcd/server.crt                hết hạn Dec 10 07:52:04 2027 GMT
OK        front-proxy-ca.crt             hết hạn Jan  2 07:52:00 2036 GMT
OK        front-proxy-client.crt         hết hạn Dec 10 07:52:04 2027 GMT
OK        admin.conf (nhúng)            hết hạn Dec 10 07:52:04 2027 GMT
OK        controller-manager.conf (nhúng) hết hạn Dec 10 07:52:05 2027 GMT
OK        scheduler.conf (nhúng)        hết hạn Dec 10 07:52:05 2027 GMT
OK        super-admin.conf (nhúng)      hết hạn Dec 10 07:52:04 2027 GMT
tổng cảnh báo: 0</div>
<ol start="2">
<li><strong>Luật cảnh báo trong hệ thống giám sát.</strong> Apiserver xuất số liệu về hạn của chứng chỉ client mà nó nhìn thấy; ví dụ dưới là luật kiểu Prometheus với ngưỡng 30 ngày. Tôi chỉ đọc lại bằng js-yaml để kiểm cú pháp — máy soạn không có Prometheus nên luật <em>chưa được chạy</em>, và tên metric bạn phải tự kiểm trên cổng <code>/metrics</code> của apiserver trong cụm của bạn trước khi tin. Đừng đọc <code>histogram_quantile(0.01, …)</code> thành "1% chứng chỉ": phân vị 1% của phân phối thời gian còn lại gần như là <em>giá trị nhỏ nhất</em>, nghĩa là "chứng chỉ gần hết hạn nhất trong số các client đang gọi apiserver" — chỉ cần một cái dưới 30 ngày là luật bắn. Luật này chỉ thấy chứng chỉ <em>client</em> đang gọi vào apiserver, không thấy chứng chỉ server của apiserver hay của etcd — vì vậy nó bổ sung chứ không thay lớp 1. Chi tiết nền tảng giám sát: <a href="/courses/observability-monitoring">khoá observability-monitoring</a>.</li>
</ol>
<pre><code class="language-yaml">groups:
  - name: chung-chi-cum
    rules:
      - alert: ChungChiClientApiserverSapHetHan
        # 2592000 giây = 30 * 24 * 3600 = 30 ngày; 0.01 = phân vị 1% ≈ chứng chỉ gần hết hạn nhất
        expr: |
          histogram_quantile(0.01, sum by (job, le) (rate(apiserver_client_certificate_expiration_seconds_bucket{job="apiserver"}[5m]))) &lt; 2592000
        for: 10m
        labels:
          severity: warning</code></pre>
<pre><code class="language-bash">node chay/cka-5-2-gia-han/07-doc-luat.mjs</code></pre>
<div class="out">nhóm: chung-chi-cum | luật: ChungChiClientApiserverSapHetHan | severity: warning | for: 10m
biểu thức: histogram_quantile(0.01, sum by (job, le) (rate(apiserver_client_certificate_expiration_seconds_bucket{job="apiserver"}[5m]))) &lt; 2592000
ngưỡng   : 2592000 giây = 30 ngày (= 30 * 24 * 3600)</div>
<ol start="3">
<li><strong>Lịch con người:</strong> nâng cấp theo lịch (mục 8) + một dòng trong runbook "kiểm hạn mỗi quý". Cảnh báo tự động hỏng im lặng (người ta quên cả bộ giám sát); lịch con người quên cả hai thì vẫn còn lớp thứ ba là ngày hết hạn ghi sẵn trong ghi chú bàn giao.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cảnh báo chỉ ở một nơi.</strong> Nếu Prometheus chạy <em>trong chính cụm</em> và cụm chết vì chứng chỉ, cảnh báo cũng chết cùng. Đặt ít nhất một lớp (script + gửi thư/tin nhắn) <em>ngoài</em> cụm, hoặc giám sát từ cụm khác.</p></div>

<h3>10. Góc kẻ xấu — hết hạn là cái hàng rào duy nhất của thẻ bị lộ</h3>
<p>Một tệp <code>admin.conf</code> (hoặc <code>~/.kube/config</code> chép từ nó) bị lộ là chìa khoá vạn năng (bài 5.1). Trang tài liệu bạn đọc trong bài này không mô tả cơ chế "thu hồi" một chứng chỉ client đã cấp — nên trong thực hành hãy coi thẻ đã lộ là còn hiệu lực <strong>đến ngày hết hạn của nó</strong>, trừ khi bạn thay CA (việc rất nặng, ngoài phạm vi kubeadm có sẵn). Hệ quả: (1) hạn ngắn là một lớp phòng thủ, đừng "cho tiện" đặt <code>certificateValidityPeriod</code> hàng chục năm; (2) với người thật thì cấp qua CSR có hạn ngắn và RBAC riêng (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">bài 5.3</a>), giữ <code>admin.conf</code> cho lối vào khẩn cấp; (3) khi hết hạn gấp, đừng "tạm" dùng <code>--insecure-skip-tls-verify</code> hay chép một kubeconfig quyền cao cho cả nhóm — đó là cách biến sự cố chứng chỉ thành sự cố bảo mật. Cũng đừng để các bản sao <code>admin.conf</code> cũ nằm khắp máy đồng nghiệp: bản đã renew thay được bản cũ, nhưng bản cũ <em>chưa hết hạn</em> vẫn còn mở được cửa.</p>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy một VPS + Docker Compose + nginx, không có cụm, nên không có chứng chỉ nội bộ nào kiểu này. Việc tương đương gần nhất bạn đã học: chứng chỉ TLS phục vụ người dùng cạnh reverse proxy, được ACME tự gia hạn (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a>) — nếu job gia hạn đó hỏng thì web chết đúng ngày hạn, y như cụm. Khác biệt đáng nhớ: ACME được thiết kế để <em>tự động và lặp lại thường xuyên</em>; chứng chỉ cụm kubeadm hạn một năm và chỉ tự gia hạn như tác dụng phụ của nâng cấp, nên dễ bị quên hơn nhiều. Khi nào bạn đáng bận tâm đến bài này? <strong>Khi bạn tự dựng và tự giữ cụm</strong> (kubeadm, trong data center của khách hàng, hoặc lab). Với cụm managed (EKS/GKE/AKS) chứng chỉ control plane do nhà cung cấp quản lý; với một VPS + script như hiện nay, bạn không cần.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host ở ngân hàng/khách hàng doanh nghiệp</strong>: tệp cấu hình kubeadm nằm trong Git (có <code>certificateValidityPeriod</code> ghi rõ), nâng cấp theo lịch quý/nửa năm để kéo chứng chỉ đi theo; trước nâng cấp chụp snapshot etcd và sao lưu <code>/etc/kubernetes</code>.</li>
<li><strong>Runbook "chứng chỉ sắp hết hạn"</strong> có sẵn: check-expiration → change request → cửa sổ bảo trì → renew → khởi động lại từng control plane → kiểm tuổi container và s_client → cập nhật kubeconfig của người dùng; kèm người chịu trách nhiệm và cách liên lạc.</li>
<li><strong>Cảnh báo ≥ 30 ngày</strong> (và nhắc lại ở 14/7 ngày), một lớp nằm ngoài cụm; ngày hết hạn của từng cụm ghi trong sổ tài sản.</li>
<li><strong>Quyền cluster-admin chỉ vài người</strong>, và <code>admin.conf</code>/<code>super-admin.conf</code> là lối vào khẩn cấp được ghi lại ai dùng, khi nào.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được giao đọc runbook này, chạy <code>check-expiration</code> trên cụm test và chép kết quả vào ticket — việc rất hợp để làm thật tốt.</li>
<li><strong>Cụm managed</strong>: phần control plane do nhà cung cấp lo, nhưng chứng chỉ của <em>ứng dụng</em> (Ingress, mTLS giữa dịch vụ) và add-on vẫn hết hạn — bạn vẫn cần báo động hạn.</li>
</ul>

<h3>13. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Tác vụ 1 (gợi ý 8 phút).</strong> Trên control plane <code>cp1</code> của cụm kubeadm, chứng chỉ <code>apiserver</code> còn 12 ngày. Gia hạn <em>mọi</em> chứng chỉ do kubeadm quản lý, đảm bảo apiserver đang phục vụ chứng chỉ mới, và ghi ngày hết hạn mới vào <code>/tmp/apiserver-notafter.txt</code>.</p>
<p><strong>Lời giải:</strong></p>
<ol>
<li><code>sudo kubeadm certs check-expiration</code> — xác nhận hiện trạng.</li>
<li><code>sudo kubeadm certs renew all</code></li>
<li>Khởi động lại apiserver (và các static pod còn lại): dời <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> ra <code>/tmp</code>, <code>sleep 30</code>, dời lại. Làm tương tự cho <code>etcd</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>.</li>
<li><code>echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate | tee /tmp/apiserver-notafter.txt</code></li>
<li><code>sudo cp -i /etc/kubernetes/admin.conf ~/.kube/config</code>; <code>kubectl get nodes</code>.</li>
</ol>
<p><strong>Kiểm:</strong> ngày trong tệp là gần một năm sau hôm nay; <code>kubectl get nodes</code> chạy được.</p></div>
<div class="callout ok"><p><strong>Tác vụ 2 (gợi ý 4 phút).</strong> Không dùng kubeadm, cho biết chứng chỉ nào trong <code>/etc/kubernetes/pki</code> (kể cả thư mục <code>etcd</code>) hết hạn trong vòng 60 ngày tới.</p>
<p><strong>Lời giải:</strong> <code>sudo find /etc/kubernetes/pki -name '*.crt' | while read f; do sudo openssl x509 -in "$f" -noout -checkend 5184000 &gt;/dev/null || echo "$f"; done</code> — <code>5184000</code> = 60 × 86400 giây; <code>-checkend</code> thoát mã khác 0 nếu chứng chỉ hết hạn trong khoảng đó, nên vòng lặp chỉ in các tệp cần chú ý.</p></div>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp</th><th>Câu hỏi & trả lời mẫu</th><th>Đào sâu "vì sao" & lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>Chứng chỉ của cụm kubeadm hết hạn sau bao lâu, kiểm bằng gì?</strong> Chứng chỉ lá 1 năm, CA 10 năm; kiểm bằng <code>kubeadm certs check-expiration</code> hoặc <code>openssl x509 -enddate</code>.</td><td>Hỏi tiếp: "Nâng cấp cụm có làm gì với chứng chỉ không?" — có, kubeadm tự gia hạn (mặc định). Lỗi hay gặp: nói "chứng chỉ cụm 10 năm" (nhầm CA với lá).</td></tr>
<tr><td>1–2 năm</td><td><strong><code>kubectl</code> báo x509 expired, bạn làm gì?</strong> SSH vào control plane, <code>kubeadm certs renew all</code> (chạy offline bằng CA trên đĩa), khởi động lại static pod, chép lại admin.conf.</td><td>Hỏi tiếp: "Vì sao kubectl hỏng mà vẫn sửa được?" — renew dùng CA cục bộ, không gọi apiserver. Lỗi: quên khởi động lại, hoặc quên chép admin.conf nên kubectl vẫn dùng thẻ cũ.</td></tr>
<tr><td>2–3 năm</td><td><strong>Vì sao renew xong phải khởi động lại static pod? Với cụm 3 control plane thì làm sao?</strong> Không phải thành phần nào cũng tự nạp lại: apiserver đọc lại chứng chỉ phục vụ, nhưng scheduler và controller-manager giữ chứng chỉ client trong kubeconfig tới khi khởi động lại. HA: renew trên cả ba node, khởi động lại từng node một giữ quorum etcd.</td><td>Hỏi tiếp: "Kiểm bằng cách nào?" — giờ khởi động container (<code>crictl ps</code>) phải mới hơn lúc gia hạn, cộng <code>openssl s_client</code> vào cổng 6443 cho apiserver. Lỗi: chỉ dựa vào <code>check-expiration</code> (đọc tệp).</td></tr>
<tr><td>3+ năm</td><td><strong>Bạn thiết kế thế nào để không bao giờ bị bất ngờ vì chứng chỉ cụm?</strong> Nâng cấp theo lịch + cảnh báo 30 ngày có một lớp ngoài cụm + runbook + ghi hạn CA 10 năm và kế hoạch xoay; kubelet kiểm bật xoay.</td><td>Hỏi tiếp: "CA hết hạn thì sao?" — kubeadm không có lệnh xoay CA sẵn; có quy trình thủ công riêng, nên phải lên kế hoạch cả năm trước. Lỗi: chỉ lo chứng chỉ lá, quên CA và chứng chỉ serving của kubelet.</td></tr>
</tbody></table>

<h3>15. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài tiếp: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3 — cấp quyền cho một người qua CSR</a> (cùng cơ chế CSR mà kubelet dùng ở trên).</li>
<li>Quy trình nâng cấp trọn vẹn: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; thêm/bớt node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li>Diễn tập khi cả control plane hỏng: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>.</li>
<li>Nền TLS: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>; Kubernetes ứng dụng: <a href="/courses/kubernetes">khoá kubernetes</a>; lộ trình: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên control plane của bạn (hoặc <code>docker exec kind-control-plane kubeadm certs check-expiration</code> nếu bạn chỉ có cụm kind từ bài 0.1), chạy <code>kubeadm certs check-expiration</code> và ghi lại chứng chỉ hết hạn sớm nhất.</li>
<li>Chạy <code>sudo cp -a /etc/kubernetes /root/k8s-backup</code>, rồi <code>sudo kubeadm certs renew apiserver</code>; chạy lại <code>check-expiration</code> và so hai dòng <code>apiserver</code>.</li>
<li>Dùng <code>openssl s_client</code> xem ngày chứng chỉ apiserver đang phục vụ: chờ khoảng một phút là đã thấy ngày mới, vì apiserver tự nạp lại tệp đó. Giờ chạy <code>sudo kubeadm certs renew scheduler.conf</code> rồi so <code>sudo ls -l /etc/kubernetes/scheduler.conf</code> với cột CREATED của <code>sudo crictl ps --name kube-scheduler</code>: container già hơn tệp, tức nó vẫn cầm thẻ cũ. Khởi động lại nó theo cách (b) mục 6 (thay tên bằng <code>kube-scheduler</code>) và so lại.</li>
<li>Chạy <code>node chay/cka-5-2-gia-han/06-lich-nang-cap.mjs</code>, sửa <code>lich-nang-cap.yaml</code> để thêm một cụm E có lịch riêng của bạn và đoán trước kết quả.</li>
</ol>
<p><strong>Đạt khi:</strong> ngày <code>notAfter</code> in từ <code>s_client</code> trùng ngày EXPIRES mới của <code>apiserver</code>, container <code>kube-scheduler</code> trẻ hơn tệp <code>scheduler.conf</code>, và bạn giải thích được vì sao scheduler cần khởi động lại còn chứng chỉ của apiserver thì không.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">certificate expiry (hết hạn chứng chỉ)</span><span class="v">Sau ngày <code>notAfter</code>, bên kiểm từ chối chứng chỉ dù chữ ký đúng.</span></div>
  <div class="kv"><span class="k">kubeadm certs renew (gia hạn)</span><span class="v">Ký lại chứng chỉ lá bằng CA trên đĩa, cùng tên/SAN, hạn mới.</span></div>
  <div class="kv"><span class="k">check-expiration (kiểm hạn)</span><span class="v">Lệnh kubeadm liệt kê hạn từng chứng chỉ, thời gian còn lại và CA ký.</span></div>
  <div class="kv"><span class="k">static pod restart (khởi động lại static pod)</span><span class="v">Dời manifest ra rồi vào, hoặc dừng container, để tiến trình nạp chứng chỉ mới.</span></div>
  <div class="kv"><span class="k">CSR (Certificate Signing Request — yêu cầu ký chứng chỉ)</span><span class="v">Đơn xin cấp chứng chỉ gửi lên cụm; kubelet dùng nó để tự xoay.</span></div>
  <div class="kv"><span class="k">rotateCertificates (xoay chứng chỉ)</span><span class="v">Cấu hình kubelet bật việc tự xin chứng chỉ client mới trước khi hết hạn.</span></div>
  <div class="kv"><span class="k">RESIDUAL TIME (thời gian còn lại)</span><span class="v">Cột trong <code>check-expiration</code>: còn bao lâu tới ngày hết hạn.</span></div>
  <div class="kv"><span class="k">EXTERNALLY MANAGED (do CA ngoài quản)</span><span class="v">Chứng chỉ kubeadm không có khoá CA để ký, nên không tự gia hạn được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chứng chỉ lá của cụm kubeadm hết hạn sau 1 năm, CA sau 10 năm; mọi lá cấp cùng lúc nên cùng chết một lượt.</li>
<li><code>kubeadm upgrade</code> tự gia hạn lá (mặc định), kubelet tự xoay chứng chỉ client — còn lại là việc của bạn.</li>
<li><code>kubeadm certs renew all</code> chạy offline bằng CA trên đĩa, trên mọi control plane, rồi bắt buộc khởi động lại static pod và chép lại admin.conf.</li>
<li><code>check-expiration</code> đọc tệp; <code>openssl s_client</code> cho biết apiserver đang phục vụ chứng chỉ nào, còn scheduler và controller-manager đã nhận thẻ mới chưa thì phải xem giờ khởi động container.</li>
<li>Kubelet chỉ xoay kịp khi chạy và nối được apiserver trong cửa sổ khoảng 70–90% vòng đời; node tắt lâu phải join lại.</li>
<li>Đặt cảnh báo 30 ngày, ít nhất một lớp ngoài cụm; hạn ngắn cũng là hàng rào cho thẻ bị lộ.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Nguồn chính của bài: check-expiration, renew, khởi động lại control plane, kubelet tự xoay.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ và CA ký — để biết mỗi dòng check-expiration là của ai.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/tls/certificate-rotation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Certificate rotation (kubelet)</span><span class="lc-sub">Cách kubelet xin chứng chỉ mới trước hạn và khi nào nó bắt đầu xoay.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">KubeletConfiguration (v1beta1)</span><span class="lc-sub">Tra rotateCertificates, serverTLSBootstrap, fileCheckFrequency và giá trị mặc định.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Giving a person access: CertificateSigningRequest, kubeconfig contexts and RBAC|||5.3 — Cấp quyền cho một người: CertificateSigningRequest, context kubeconfig và RBAC",
      slug: "cka-5-3-nguoi-dung-csr",
      type: "LESSON",
      isFreePreview: true,
      description: "Kubernetes không có đối tượng User: cấp quyền cho một người nghĩa là để họ tự sinh khoá và CSR, bạn duyệt, lấy chứng chỉ, ghép kubeconfig nhiều context và gắn Role bằng RoleBinding rồi kiểm bằng auth can-i — kèm openssl, kubectl config và mô phỏng RBAC chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Giving a person access</span>
<h2>Kubernetes has no "User" object — to give a person access you issue them a certificate, then attach permissions to the name inside it</h2>
<p class="lead">At a company nobody shares <code>admin.conf</code>: everyone gets their own identity, narrow permissions, and a way to take it away when they leave. This lesson walks one real grant from start to finish: the requester generates a key and a CSR (<strong>CSR</strong> — Certificate Signing Request), you approve it, the cluster signs it, you assemble a multi-context <code>kubeconfig</code>, then attach a <code>Role</code> with a <code>RoleBinding</code> and verify with <code>kubectl auth can-i</code>. It also covers taking access away — the part many people get wrong.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-3-nguoi-dung-csr/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-3-nguoi-dung-csr/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a>: a client certificate carries <code>CN</code> (Common Name) as the user name and the <code>O</code> (Organization) fields as groups; the cluster's three CAs; <code>admin.conf</code> is the master key. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a>: every request through kube-apiserver passes <em>authentication → authorization → admission</em>. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a>: the kubelet uses this same CSR mechanism to ask for its own new certificate.</p></div>
<p>This lesson takes that CSR mechanism and uses it for <em>people</em>. Application-level RBAC (Role-Based Access Control) will be taught properly in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">the kubernetes course, lesson 8.1</a> (still being written), so this lesson explains the part it needs by itself; RBAC from the administrator's side — aggregated ClusterRoles, service account tokens, break-glass access — is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">lesson 5.4</a>. Audit logs (who did what) are in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a>.</p>
<p>Picture a building with a single front desk. The desk <strong>keeps no list of residents</strong>. Anyone holding a badge stamped by the building's stamping office (the CA) is trusted for the name and department printed on it. To get a badge, a visitor takes their own photo, keeps their own secret key, and files an application; management reviews it, approves it, and the stamping office prints the badge. A badge only says "who you are". Which rooms you may enter is written on a different sheet — the permissions table. Keep those two layers in mind; the whole lesson revolves around them.</p>

<h3>2. Kubernetes has no User object — where identity comes from</h3>
<p>You are used to <code>kubectl get pods</code> and <code>get nodes</code>. Try <code>kubectl get users</code> and the cluster answers that it has no such resource type. Kubernetes deliberately <strong>does not store</strong> a list of users. According to the <em>Authentication</em> page on kubernetes.io, the apiserver does one thing: it looks at what the request presents (a client certificate, a token, an OIDC token…) and derives a <em>user name + list of groups</em>. From there, authorization only compares that name/those groups with the RBAC rules.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Present the badge</span><span class="lz-d">kubectl sends the client certificate during the TLS handshake (your kubeconfig embeds it).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authentication</span><span class="lz-d">The apiserver checks the signature against a trusted CA and the validity dates; derives <code>CN</code> = name, each <code>O</code> = one group.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Authorization (RBAC)</span><span class="lz-d">Find bindings that mention that name or group; does the bound role have a rule matching the verb + resource?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Admission, then etcd</span><span class="lz-d">Passes the house-rules checkpoint, then is written to etcd — lesson 1.2.</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Real objects in the cluster</span><span class="v">ServiceAccount (an account for <em>processes</em> in Pods), Role/ClusterRole, RoleBinding/ClusterRoleBinding, CertificateSigningRequest.</span></div>
  <div class="kv"><span class="k">NOT objects in the cluster</span><span class="v">Human "users" and "groups". They exist only as strings in a certificate/token and in the <code>subjects</code> field of a binding.</span></div>
  <div class="kv"><span class="k">Consequence 1 — creating a person</span><span class="v">There is no "create user" command. Creating a person = giving them an identity that can authenticate (a certificate, an OIDC token…).</span></div>
  <div class="kv"><span class="k">Consequence 2 — deleting a person</span><span class="v">There is no "delete user" command either. Section 9 shows that revoking access happens on the RBAC side, and the certificate lives until it expires.</span></div>
</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind/kubeadm cluster you should see:</strong> <code>kubectl get users</code> fails with an error like "server doesn't have a resource type "users"". <code>kubectl config get-users</code> does work — but it only lists the <code>users</code> entries in the kubeconfig file <em>on your machine</em>, not the cluster's users. Done when: you can explain why the two commands give different results.</p></div>

<h3>3. The whole flow on one map — six steps, two sides</h3>
<p>The best property of this approach: <strong>the private key never leaves the requester's machine</strong>. The admin only ever sees the CSR (the application) and the certificate (the signed badge) — both are public data.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Requester: generate a private key and a CSR</div><div class="lz-nsub"><code>openssl genrsa</code> then <code>openssl req -new -subj "/CN=cuong/O=labflow-dev"</code>. The name and group are "stamped" into the application.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Requester → admin: submit a CertificateSigningRequest object</div><div class="lz-nsub">A <code>certificates.k8s.io/v1</code> YAML holding the CSR (base64), <code>signerName</code>, <code>usages</code>, <code>expirationSeconds</code>. Send it with <code>kubectl apply</code> or hand the file to the admin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Admin: inspect carefully, then approve or deny</div><div class="lz-nsub"><code>kubectl certificate approve</code> / <code>deny</code>. <strong>Approving = allowing that name and group to exist.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cluster: sign with the CA</div><div class="lz-nsub">kube-controller-manager (the built-in signer) signs with the CA on the control plane and writes the certificate into <code>status.certificate</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Assemble the kubeconfig</div><div class="lz-nsub">Certificate + private key + CA + cluster address → one context. Use <code>kubectl config set-*</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Admin: attach permissions with a RoleBinding, verify with can-i</div><div class="lz-nsub">Steps 1–5 only let the person <em>sign in</em>. With no binding they get through the door but cannot open any room.</div></div></div>
</div>

<h3>4. Step 1 — the requester generates a private key and a CSR</h3>
<p>Every command here is real <code>openssl</code>. The program below first builds a sample "cluster CA" (like <code>ca.crt</code>/<code>ca.key</code> in <code>/etc/kubernetes/pki</code> — lesson 5.1; this is a sample CA in <code>tmp/</code>, not any real cluster's CA), then plays a sample user named <code>cuong</code> (you) generating a key and a CSR. Output measured on the authoring machine (macOS arm64, Node 26.8.1, openssl 4.1.0); the timestamps are from the run on 10 Dec 2026 — your machine will differ.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/00-dung-ca.mjs
node chay/cka-5-3-nguoi-dung-csr/01-khoa-va-csr.mjs</code></pre>
<div class="out">THẬT (openssl) — dựng CA mẫu của cụm trong tmp/csr-5-3/ca (không phải CA của cụm nào)
  chủ thể : CN=kubernetes
  hạn     : 2026-12-10T08:04:41Z → 2036-12-07T08:04:41Z (3650 ngày)
  tệp     : ca.crt (công khai, ai cũng nhận được) và ca.key (bí mật, chỉ nằm trên control plane)</div>
<div class="out">THẬT (openssl) — việc của người xin quyền, trên máy của họ
  CN (tên người dùng)   : cuong
  O  (nhóm)             : labflow-dev
  chữ ký CSR hợp lệ?    : có (openssl req -verify thoát mã 0)
  CSR có chứa khoá riêng? : không — chỉ có khoá công khai + tên + chữ ký
  tiêu đề PEM của CSR   : -----BEGIN CERTIFICATE REQUEST-----

Đọc lại cuong-csr.yaml bằng js-yaml:
  kind/metadata.name : CertificateSigningRequest/cuong
  signerName         : kubernetes.io/kube-apiserver-client
  expirationSeconds  : 604800 (= 7 ngày)
  usages             : ["client auth"]
  request (base64)   : 1220 ký tự; giải mã ra đúng -----BEGIN CERTIFICATE REQUEST-----

Đọc lại csr-mau.yaml (mẫu in trong bài): CertificateSigningRequest/cuong | signerName = kubernetes.io/kube-apiserver-client</div>
<p>Three things to notice. One: <code>CN=cuong</code> is the user name and <code>O=labflow-dev</code> is the group — these two strings will be stamped into the certificate and are the only things RBAC ever sees. Two: the CSR carries the requester's own signature (proving they hold the private key) but <strong>does not contain the private key</strong>, so sending it over chat or Git leaks no secret. Three: the object's YAML reads back with js-yaml, i.e. there are no indentation errors.</p>
<p>The sample YAML the requester submits — replace <code>BASE64_CUA_CSR</code> with <code>base64 &lt; cuong.csr | tr -d '&#92;n'</code>:</p>
<pre><code class="language-yaml"># Mẫu in trong bài: thay BASE64_CUA_CSR bằng nội dung &#96;base64 &lt; cuong.csr | tr -d '&#92;n'&#96;
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: cuong
spec:
  request: BASE64_CUA_CSR
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 604800   # 7 ngày; tối thiểu 600 giây
  usages:
  - client auth</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">signerName (who signs)</span><span class="v">Required in <code>certificates.k8s.io/v1</code>. A certificate for signing in to the apiserver uses <code>kubernetes.io/kube-apiserver-client</code>. According to the docs this signer is <em>never auto-approved</em> — it always needs a person or a controller you wrote.</span></div>
  <div class="kv"><span class="k">usages (what it may be used for)</span><span class="v">For the client signer: must include <code>client auth</code>; only <code>digital signature</code> and <code>key encipherment</code> may be added. Asking for <code>server auth</code> is wrong here.</span></div>
  <div class="kv"><span class="k">expirationSeconds (requested lifetime)</span><span class="v">Desired validity in seconds; minimum <code>600</code> (10 minutes). The effective lifetime is the <em>smaller</em> of <code>expirationSeconds</code> and the <code>--cluster-signing-duration</code> flag of kube-controller-manager (default 1 year), so you can shorten the lifetime but never extend it past that flag. If omitted, <code>--cluster-signing-duration</code> applies. Either way, read back the <code>notAfter</code> of the certificate you receive.</span></div>
  <div class="kv"><span class="k">request</span><span class="v">The CSR in PEM, base64-encoded (one line). The cluster verifies the inner signature when the object is created.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — letting the requester pick their own group and approving "to save time".</strong> The subject in a CSR is written by <em>the requester</em>. Kubernetes blocks only <em>one</em> dangerous group for you: the admission plugin <code>CertificateSubjectRestriction</code> (on by default) refuses to create a CSR for this signer with <code>O=system:masters</code>. It does not know any other group: if they write <code>O=kubeadm:cluster-admins</code> (the group behind <code>admin.conf</code> since kubeadm 1.29, bound to cluster-admin) and you click approve, you have just created a cluster administrator. The professional rule: <strong>the approver is responsible for every character of CN and O</strong>. Section 5 has a review rule set.</p></div>

<h3>5. Steps 2–3 — approving: who may approve, and what to check</h3>
<p>On a real cluster the requester (if allowed) creates the object with <code>kubectl apply -f</code>; the admin looks at <code>kubectl get csr</code> (the <code>CONDITION</code> column is <code>Pending</code> at this point — waiting for approval), then runs <code>kubectl certificate approve cuong</code> or <code>kubectl certificate deny cuong</code>. Both subcommands exist in kubectl v1.34.1 (see the output in section 11). Also per the docs, <strong>approval is its own RBAC permission</strong>: it needs the verb <code>update</code> on <code>certificatesigningrequests/approval</code> and the verb <code>approve</code> on the <code>signers</code> resource matching the signer being approved. Here is a sample ClusterRole for someone who may approve only this kind of request, written from the docs page and read back with js-yaml in demo 05:</p>
<pre><code class="language-yaml"># Quyền DUYỆT CSR của người dùng (theo trang certificate-signing-requests): đọc/cập nhật CSR, cập nhật trạng thái duyệt,
# và động từ "approve" trên tài nguyên "signers" ứng với đúng signer cần duyệt.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: csr-approver-client
rules:
- apiGroups: ["certificates.k8s.io"]
  resources: ["certificatesigningrequests"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["certificates.k8s.io"]
  resources: ["certificatesigningrequests/approval"]
  verbs: ["update"]
- apiGroups: ["certificates.k8s.io"]
  resources: ["signers"]
  resourceNames: ["kubernetes.io/kube-apiserver-client"]
  verbs: ["approve"]</code></pre>
<p>What should the approver check? Kubernetes enforces only a few hard rules (group A below). The rest is <em>your team's policy</em> (group B). The next program reads six real CSR YAML files, decodes the subject inside each CSR with real <code>openssl</code>, and scores them against both rule groups. <strong>This is a simulation</strong>: group A follows the <em>Certificate Signing Requests</em> page; group B is a rule set this lesson invents for the LabFlow cluster (the 30-day cap is a number the lesson chose, not a Kubernetes rule). It skips checking the submitter and the approver's RBAC.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/03-duyet-csr.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luật nhóm A theo kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/ (signer kubernetes.io/kube-apiserver-client);
luật nhóm B là CHÍNH SÁCH DUYỆT do bài đặt cho cụm LabFlow, không phải luật của Kubernetes. Bỏ qua: danh tính người nộp (requestor), RBAC của người duyệt, mọi signer khác.

binh-thuong       CN=cuong                    O=labflow-dev    hạn=604800s
  ⇒ DUYỆT (kubectl certificate approve)

xin-admin         CN=cuong-2                  O=system:masters hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: O=system:masters ⇒ cluster-admin vượt cả RBAC (bài 5.1)

gia-ten-he-thong  CN=system:kube-scheduler    O=-              hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: CN "system:kube-scheduler" mượn tiền tố system: (tên dành cho thành phần hệ thống)

nhom-he-thong     CN=an                       O=system:nodes   hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: O="system:nodes" là nhóm hệ thống

sai-usages        CN=binh                     O=labflow-dev    hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): A: usages thiếu "client auth" ; A: usages thừa ngoài [digital signature, key encipherment, client auth]: server auth

han-mot-nam       CN=chi                      O=labflow-dev    hạn=31536000s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: hạn 365 ngày &gt; trần 30 ngày của LabFlow</div>
<p>Five of the six requests are rejected for five different reasons — even the one-year request, which looks harmless. (On a real cluster the <code>system:masters</code> request would already be refused at <code>kubectl apply</code>; the rule stays here as a second barrier.) For real people, short lifetimes (days to weeks, renewed with a new CSR) are the cheapest "revocation" you have (section 9).</p>

<h3>6. Step 4 — the cluster signs, and the requester collects the badge</h3>
<p>Once <code>Approved</code>, the kube-controller-manager signer signs with the CA and puts the certificate into <code>status.certificate</code> (base64). On a kubeadm cluster the controller-manager already has the pair of flags pointing at <code>ca.crt</code>/<code>ca.key</code> (lesson 5.1), and the apiserver uses that same <code>ca.crt</code> as its trusted client CA — which is why a freshly signed certificate can sign in immediately. That part cannot run here (it needs a cluster), but signing is something <code>openssl</code> can do identically, so demo 02 signs with the sample CA using exactly the <code>expirationSeconds</code> from the YAML file:</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/02-cap-chung-chi.mjs</code></pre>
<div class="out">THẬT (openssl) — ký bằng CA mẫu; ở cụm thật bước này là việc của kube-controller-manager, không phải openssl
  chủ thể  : CN = cuong | O = labflow-dev
  người ký : CN=kubernetes (CA của cụm)
  hạn      : 2026-12-10T08:04:41Z → 2026-12-17T08:04:41Z (7 ngày = expirationSeconds 604800 / 86400)
  mục đích : TLS Web Client Authentication
  openssl verify (CA cụm, mục đích sslclient): tmp/csr-5-3/cuong/cuong.crt: OK
  khoá công khai trong chứng chỉ khớp khoá riêng của Cường? khớp
  chứng chỉ có chứa khoá riêng? không</div>
<p>Look closely: the lifetime is exactly the 7 days requested; the only purpose is "TLS Web Client Authentication" (signing in, not acting as an HTTPS server); the certificate matches Cuong's private key but <strong>contains no private key</strong>. (This is openssl signing with the sample CA, not the real controller-manager; the controller-manager's behaviour is described from the docs.)</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm/kind cluster you should see:</strong> after <code>kubectl certificate approve cuong</code>, the <code>CONDITION</code> column of <code>kubectl get csr cuong</code> changes from <code>Pending</code> to <code>Approved,Issued</code> (it may take a few seconds). Done when: the command that fetches the certificate (section 11) produces <code>cuong.crt</code>, and <code>openssl x509 -in cuong.crt -noout -subject -enddate</code> prints <code>CN=cuong</code>, <code>O=labflow-dev</code> and a <code>notAfter</code> about 7 days away.</p></div>
<div class="callout warn"><p><strong>Do not treat the CSR object as a place to store the certificate.</strong> According to the docs the cluster cleans up old CSRs after a while. Save <code>cuong.crt</code> to a file as soon as it appears.</p></div>

<h3>7. Step 5 — assembling a multi-context kubeconfig</h3>
<p>A <strong>kubeconfig</strong> is a YAML file made of three linked lists: <code>clusters</code> (address + CA of a cluster), <code>users</code> (the key/certificate to sign in), <code>contexts</code> (a named triple of cluster + user + default namespace), plus a <code>current-context</code> line saying which triple is active. The kubernetes course (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1, the local cluster</a>) already used this file to avoid mixing up environments; here we assemble each entry by hand. The program below runs <strong>real</strong> <code>kubectl config set-*</code> commands (the kubectl client needs no cluster): it builds Cuong's file with a context <code>cuong@labflow</code> (landing straight in namespace <code>dev</code>), builds a second file for a staging cluster, then merges the two with the <code>KUBECONFIG</code> variable.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">current-context</span><span class="lz-v">The name of the context in use. kubectl reads this line before every command — get it wrong and you are on the wrong cluster.</span></div>
  <div class="lz-layer"><span class="lz-k">contexts</span><span class="lz-v">A named triple <code>cluster + user + namespace</code>, e.g. <code>cuong@labflow</code>. Empty namespace ⇒ <code>default</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">users</span><span class="lz-v">How to sign in: <code>client-certificate-data</code> + <code>client-key-data</code> (embedded via <code>--embed-certs=true</code>) or file paths. <em>This is where the secrets live.</em></span></div>
  <div class="lz-layer"><span class="lz-k">clusters</span><span class="lz-v">The apiserver address (<code>server</code>) and the CA to trust it (<code>certificate-authority-data</code>). Public.</span></div>
</div>
<pre><code class="language-bash">bash chay/cka-5-3-nguoi-dung-csr/04-kubeconfig.sh</code></pre>
<div class="out">Cluster "labflow" set.
User "cuong" set.
Context "cuong@labflow" created.
Switched to context "cuong@labflow".
--- kubectl config view (kubectl che dữ liệu nhạy cảm):
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: labflow
contexts:
- context:
    cluster: labflow
    namespace: dev
    user: cuong
  name: cuong@labflow
current-context: cuong@labflow
kind: Config
users:
- name: cuong
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED</div>
<p>Two things to notice above: <code>kubectl config view</code> hides the embedded data (<code>DATA+OMITTED</code>) — handy for screenshots you send to a friend, but the real file still holds the private key in readable form (only <code>--raw</code> prints it), so the file must be <code>chmod 600</code>. The merge of the two files:</p>
<div class="out">--- ghép hai tệp bằng KUBECONFIG=a:b
CURRENT   NAME            CLUSTER   AUTHINFO        NAMESPACE
*         cuong@labflow   labflow   cuong           dev
          cuong@staging   staging   cuong-staging   
current-context (tệp đầu tiên đặt giá trị thì thắng):
cuong@labflow
--- chuyển context rồi xem lại
Switched to context "cuong@staging".
tệp nào bị ghi? (kubectl ghi current-context vào tệp đã đặt nó):
  cuong.kubeconfig : current-context: cuong@staging
  staging.kubeconfig : current-context: cuong@staging</div>
<p>The merge rules, per the page <em>Organizing Cluster Access Using kubeconfig Files</em>: <code>KUBECONFIG</code> is a list of files separated by a colon (Linux/macOS; Windows uses a semicolon); for the same key, <strong>the earlier file wins</strong>, so <code>current-context</code> comes from the first file. The surprise is on the last line: <code>use-context</code> to <code>cuong@staging</code> makes <code>cuong.kubeconfig</code> — the "labflow file" — now say <code>current-context: cuong@staging</code>, because kubectl writes the value back into the file that set it. Forget that once and the next destructive command lands on the wrong cluster.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — merging every cluster into one file and trusting <code>current-context</code>.</strong> One cluster, one identity, one file; set <code>KUBECONFIG</code>/<code>--kubeconfig</code> explicitly in each terminal window, and show <code>kubectl config current-context</code> in your prompt or type it before any <code>delete</code>/<code>apply</code> against a real environment. Use <code>-n &lt;namespace&gt;</code> or a namespace in the context so commands do not fall into <code>default</code>.</p></div>

<h3>8. Step 6 — attaching permissions: Role, RoleBinding and verification</h3>
<p>A certificate only lets Cuong <em>sign in</em>. Permissions live in RBAC, which has four objects:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Role (a role inside one namespace)</span><span class="v">A list of rules: <em>verbs</em> (<code>get</code>, <code>list</code>, <code>create</code>…) × <em>resources</em> (<code>pods</code>, <code>pods/log</code>, <code>deployments</code>…) × API groups. RBAC only <strong>adds</strong> permissions — there is no "deny" rule.</span></div>
  <div class="kv"><span class="k">RoleBinding (a binding inside one namespace)</span><span class="v">Connects a Role to <code>subjects</code> (User, Group or ServiceAccount). Effective only in its own namespace.</span></div>
  <div class="kv"><span class="k">ClusterRole / ClusterRoleBinding</span><span class="v">The cluster-wide versions: for resources that belong to no namespace (like <code>nodes</code>) or for permissions across all namespaces.</span></div>
  <div class="kv"><span class="k">Subject of kind Group</span><span class="v">Matches the <code>O</code> field in the certificate. Binding to a <em>group</em> instead of individual names means adding a person is just issuing a certificate, not a binding edit. Removing one is harder: their certificate still carries the group until it expires (section 9).</span></div>
</div>
<p>The lesson binds permissions to the group <code>labflow-dev</code>. The Roles are hand-written (because <code>kubectl create role</code> must ask the cluster for resource names, which the authoring machine cannot), while the three bindings are produced by a <strong>real</strong> <code>kubectl create rolebinding … --dry-run=client -o yaml</code>. The program prints each object back after reading it with js-yaml:</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/05-rbac-manifest.mjs</code></pre>
<div class="out">THẬT — Role/ClusterRole viết tay (đọc lại bằng js-yaml) + *Binding do kubectl v1.34.1 sinh bằng --dry-run=client

rbac-labflow-dev.yaml:
  Role/dev-reader (namespace dev)
  Role/dev-deployer (namespace dev)
  ClusterRole/node-reader (toàn cụm)
  RoleBinding/labflow-dev-reader (namespace dev) ← Group:labflow-dev → Role/dev-reader
  RoleBinding/labflow-dev-deployer (namespace dev) ← Group:labflow-dev → Role/dev-deployer
  ClusterRoleBinding/labflow-dev-nodes (toàn cụm) ← Group:labflow-dev → ClusterRole/node-reader

csr-approver.yaml:
  ClusterRole/csr-approver-client (toàn cụm)</div>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-reader
  namespace: dev
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log", "services"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-deployer
  namespace: dev
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-reader
rules:
- apiGroups: [""]
  resources: ["nodes"]
  verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-reader
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-deployer
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-deployer
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-dev-nodes
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: node-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</code></pre>
<p>On your cluster, these two commands are equivalent to the first two Roles: <code>kubectl create role dev-reader --verb=get,list,watch --resource=pods,pods/log,services -n dev</code> and <code>kubectl create role dev-deployer --verb=get,list,watch,create,update,patch --resource=deployments.apps -n dev</code>.</p>
<p>How do you know this grants what it should and no more? On a real cluster you use <code>kubectl auth can-i</code> (section 11). To see in advance how the evaluator thinks, the next program is a <strong>simulation</strong>: it reads <code>rbac-labflow-dev.yaml</code> itself, takes the identity from Cuong's real openssl certificate (user <code>cuong</code>, group <code>labflow-dev</code>), and answers nine permission questions. It keeps these rules: RBAC only adds permissions, a RoleBinding applies only in its own namespace, a ClusterRoleBinding applies cluster-wide. It skips the Node authorizer, webhooks, the default permissions of any signed-in user, ServiceAccounts and the privilege-escalation check.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/06-rbac-danh-gia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; danh tính đọc từ chứng chỉ openssl thật của Cường

A. Cường (CN=cuong, O=labflow-dev) — cấu hình đầy đủ
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  CÓ — RoleBinding/labflow-dev-reader → Role/dev-reader
  get pods/log -n dev              CÓ — RoleBinding/labflow-dev-reader → Role/dev-reader
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   CÓ — RoleBinding/labflow-dev-deployer → Role/dev-deployer
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      CÓ — ClusterRoleBinding/labflow-dev-nodes → ClusterRole/node-reader
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này
</div>
<p>Read each <code>KHÔNG</code> ("no") line: Cuong can read Pods in <code>dev</code> but cannot delete them; cannot read <code>prod</code> (the RoleBinding is only in <code>dev</code>); cannot read Secrets (no rule mentions <code>secrets</code>); can create Deployments but not delete them; can read Nodes (through the ClusterRoleBinding) but not delete them. That is the minimum a new developer needs. A stranger with a valid certificate who belongs to no group gets <code>KHÔNG</code> on every line:</p>
<div class="out">B. Một người lạ có chứng chỉ hợp lệ nhưng không thuộc nhóm nào
  danh tính: user=an groups=[]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      KHÔNG — không binding nào cho quyền này
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>kubectl auth can-i … --as cuong</code> says "no" although the binding is right.</strong> The lesson's binding is on the <em>group</em> <code>labflow-dev</code>. When you impersonate with <code>--as cuong</code>, the apiserver only knows the <em>name</em>, not the group inside the certificate (that group is in the badge, and you are not holding the badge). You must add <code>--as-group labflow-dev</code> (<code>--as-group</code> only works together with <code>--as</code>; on its own it is rejected). The cleanest check is to use Cuong's own kubeconfig: <code>kubectl --kubeconfig cuong.kubeconfig auth can-i …</code> or <code>kubectl auth whoami</code> (this command exists in kubectl v1.34.1, whose help calls it "Experimental" — check on your version).</p></div>

<h3>9. Taking access away — the part many people get wrong</h3>
<p>When a person (here <code>cuong</code>) leaves or changes project, the question is "how do I make their certificate useless?". According to the docs page this lesson read, Kubernetes has no revocation list for client certificates (lesson 5.2, section 10 said so) — the certificate stays valid <strong>until its <code>notAfter</code></strong>. To stop earlier you have two layers: remove permissions (fast, the right action) and let a short lifetime handle the rest. Run the next two scenarios in the simulation:</p>
<div class="out">C1. Offboarding sai: chỉ xoá các RoleBinding của namespace dev, quên ClusterRoleBinding
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      CÓ — ClusterRoleBinding/labflow-dev-nodes → ClusterRole/node-reader
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này</div>
<p>Scenario C1 is a very real mistake: the admin deletes the <code>RoleBinding</code> in <code>dev</code> and thinks it is done, but forgets the <code>ClusterRoleBinding</code> for the same group — the person who left can still <code>list nodes</code>. To find everything on a real cluster, list <em>every</em> binding that mentions the group/name, both cluster-level and per namespace:</p>
<pre><code class="language-bash">kubectl get clusterrolebindings,rolebindings -A -o wide | grep -E 'labflow-dev|cuong'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> one line per binding that mentions <code>labflow-dev</code> or <code>cuong</code> (the <code>ROLE</code> column tells you which role it grants; the <code>USERS</code>/<code>GROUPS</code> columns tell you to whom). Done when: after you delete all those lines' objects, <code>grep</code> prints nothing.</p></div>
<p>Scenario C2 (simulation) — delete the ClusterRoleBinding too and every line goes to <code>KHÔNG</code>, yet the certificate is still valid:</p>
<div class="out">C2. Offboarding đủ: xoá cả ClusterRoleBinding
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      KHÔNG — không binding nào cho quyền này
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này

Sau C2, chứng chỉ của Cường còn hợp lệ không? openssl verify: OK
(Chứng chỉ vẫn qua được bước xác thực — danh tính vẫn "tồn tại"; chỉ không còn quyền nào ngoài mức mặc định của người đã đăng nhập.)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Day 0</span><span class="lz-t">Issue a short certificate</span><span class="lz-d">7 days, or follow the project cycle. Ask again with a new CSR when needed.</span></div>
  <div class="lz-step"><span class="lz-k">On leaving</span><span class="lz-t">Remove EVERY binding</span><span class="lz-d">RoleBindings in every namespace and ClusterRoleBindings; if you bound by group, deleting the group's binding cuts off <em>everyone</em> in it, and RBAC has no "deny" for one person. To cut one person off at once: create a new group name with new bindings, reissue certificates to those who stay, then delete the old group's bindings. If you can wait: stop reissuing and let the short lifetime run out.</span></div>
  <div class="lz-step"><span class="lz-k">Cleanup / reissue</span><span class="lz-t">Delete the old CSR object</span><span class="lz-d"><code>kubectl delete csr cuong</code>. CSR names are unique, so to reissue for the same CN either delete the old CSR first or use a new name such as <code>cuong-2026-12</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Afterwards</span><span class="lz-t">The certificate is still alive</span><span class="lz-d">Only the default permissions of a signed-in user remain, until <code>notAfter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Emergency</span><span class="lz-t">Replace the CA (very heavy)</span><span class="lz-d">Only if the key leaked and had broad power; kubeadm has no built-in CA rotation command (lesson 5.2).</span></div>
</div>

<h3>10. The attacker's corner — creating a person also creates a door</h3>
<ul>
<li><strong>The right to approve CSRs is the right to create identities.</strong> Whoever may <code>approve</code> the client signer and can get it signed can mint any <code>CN</code>/<code>O</code> for themselves or an accomplice. <code>O=system:masters</code> is refused at creation by a default admission plugin (section 4), but <code>O=kubeadm:cluster-admins</code>, or any group you bound to a strong role, is not. Treat approval rights as indirect cluster-admin.</li>
<li><strong>Built-in escalation prevention, with holes.</strong> Per the RBAC page, you cannot create or edit a Role containing permissions you do not hold yourself, and cannot bind to a role stronger than you — unless you have the <code>escalate</code>/<code>bind</code> verbs. Do not hand out those two verbs as gifts.</li>
<li><strong>The private key sits in the kubeconfig.</strong> A file pasted into Git, Slack or a shared machine is a leaked identity <em>until it expires</em>. That is why short lifetimes and narrow permissions go together.</li>
<li><strong>Right command, wrong cluster.</strong> A person with two contexts (dev and prod) is one <code>kubectl delete</code> from disaster whenever the context is wrong (section 7).</li>
</ul>
<p>Note: this lesson cites no named incident here because no authoritative source was readable at writing time; a catalogue of real incidents told by the teams themselves is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>

<h3>11. On your virtual machines — real command sequence (type 2)</h3>
<p>You need the cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (kubeadm or kind — kind also runs kubeadm inside, so the signer is available). The first part runs on the <em>requester's</em> laptop:</p>
<pre><code class="language-bash">mkdir -p ~/csr-lab &amp;&amp; cd ~/csr-lab
openssl genrsa -out cuong.key 2048
chmod 600 cuong.key
openssl req -new -key cuong.key -out cuong.csr -subj "/CN=cuong/O=labflow-dev"
openssl req -in cuong.csr -noout -subject</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the last command prints a subject with <code>CN=cuong</code> and <code>O=labflow-dev</code> (the exact spelling may be <code>subject=CN=cuong, O=labflow-dev</code>, depending on the openssl version). Done when: you have two files, <code>cuong.key</code> (mode 600) and <code>cuong.csr</code>.</p></div>
<p>The next part runs with your admin rights (a <code>kubectl</code> already connected to the cluster). Submit and approve:</p>
<pre><code class="language-bash">cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: cuong
spec:
  request: $(base64 &lt; cuong.csr | tr -d '&#92;n')
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 604800
  usages:
  - client auth
EOF
kubectl get csr cuong
kubectl certificate approve cuong
kubectl get csr cuong
kubectl get csr cuong -o jsonpath='{.status.certificate}' | base64 -d &gt; cuong.crt
openssl x509 -in cuong.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl apply</code> prints <code>certificatesigningrequest.certificates.k8s.io/cuong created</code>; the first <code>get csr</code> shows <code>CONDITION</code> <code>Pending</code>, the later one <code>Approved,Issued</code>; <code>openssl x509</code> prints the subject and an expiry about 7 days away. If your machine complains about <code>base64 -d</code> (older macOS), use <code>base64 --decode</code>. Done when: <code>notAfter</code> is sensible and <code>cuong.crt</code> is not empty.</p></div>
<p>Assemble the kubeconfig. Take the CA from the ConfigMap <code>kube-root-ca.crt</code> (present in every namespace) and the apiserver address from your admin kubeconfig:</p>
<pre><code class="language-bash">kubectl -n kube-system get cm kube-root-ca.crt -o jsonpath='{.data.ca&#92;.crt}' &gt; ca.crt
SERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
export KUBECONFIG=$PWD/cuong.kubeconfig
kubectl config set-cluster labflow --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true
kubectl config set-credentials cuong --client-certificate=cuong.crt --client-key=cuong.key --embed-certs=true
kubectl config set-context cuong@labflow --cluster=labflow --user=cuong --namespace=dev
kubectl config use-context cuong@labflow
chmod 600 cuong.kubeconfig
kubectl config get-contexts
unset KUBECONFIG</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> the <code>set-*</code> commands print <code>Cluster "labflow" set.</code>, <code>User "cuong" set.</code>, <code>Context "cuong@labflow" created.</code>; <code>get-contexts</code> shows one line <code>cuong@labflow</code> marked <code>*</code>, namespace <code>dev</code>. Done when: <code>kubectl --kubeconfig cuong.kubeconfig config current-context</code> prints <code>cuong@labflow</code>. (If your kind cluster's <code>server</code> is <code>127.0.0.1</code>, the file only works on the same machine.)</p></div>
<p>Finally, create the namespace, Role and binding, then verify from both sides (the requester and the impersonator):</p>
<pre><code class="language-bash">kubectl create namespace dev
kubectl create role dev-reader --verb=get,list,watch --resource=pods,pods/log,services -n dev
kubectl create rolebinding labflow-dev-reader --role=dev-reader --group=labflow-dev -n dev

# admin side: impersonate (remember --as-group)
kubectl auth can-i list pods -n dev --as cuong --as-group labflow-dev
kubectl auth can-i delete pods -n dev --as cuong --as-group labflow-dev
kubectl auth can-i list pods -n dev --as cuong

# Cuong's side: use their own kubeconfig
kubectl --kubeconfig cuong.kubeconfig get pods
kubectl --kubeconfig cuong.kubeconfig get pods -n kube-system
kubectl --kubeconfig cuong.kubeconfig auth can-i --list -n dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first two <code>can-i</code> commands print <code>yes</code> then <code>no</code>; the third (missing <code>--as-group</code>) prints <code>no</code>. <code>get pods</code> with Cuong's kubeconfig succeeds (it may say there are no Pods in namespace dev); <code>get pods -n kube-system</code> fails with <code>Forbidden</code> and a message like <code>User "cuong" cannot list resource "pods" in API group "" in the namespace "kube-system"</code>. <code>auth can-i --list</code> lists pods, pods/log, services with get/list/watch (plus a few default-permission lines). Done when: all three directions are right — allowed in <code>dev</code>, blocked in <code>kube-system</code>, and you can explain why the third <code>can-i</code> said <code>no</code>.</p></div>
<p>Check that these commands really exist in the authoring machine's kubectl (real output, no cluster needed):</p>
<pre><code class="language-bash">bash chay/cka-5-3-nguoi-dung-csr/07-kubectl-co-san.sh</code></pre>
<div class="out">--- kubectl version --client
Client Version: v1.34.1
--- kubectl certificate (lệnh con):
Available Commands:
  approve       Approve a certificate signing request
  deny          Deny a certificate signing request

--- kubectl auth (lệnh con):
Available Commands:
  can-i         Check whether an action is allowed
  reconcile     Reconciles rules for RBAC role, role binding, cluster role, and cluster role binding objects
  whoami        Experimental: Check self subject attributes

--- cờ của kubectl auth can-i:
    --list=false:
    -q, --quiet=false:
    --subresource='':
--- cờ mạo danh (kubectl options):
    --as='':
    --as-group=[]:
    --as-uid='':</div>
<p>Taking access away (section 9) on a real cluster: <code>kubectl delete rolebinding labflow-dev-reader -n dev</code>, then rerun the <code>get pods</code> with Cuong's kubeconfig — you should see <code>Forbidden</code> right away. The certificate can still sign in (<code>kubectl auth whoami</code> still says <code>cuong</code>), it just has no permissions.</p>

<h3>12. Alternatives — and when this approach is not enough</h3>
<ul>
<li><strong><code>kubeadm kubeconfig user</code></strong>: kubeadm has a command that generates a kubeconfig for an additional user (page <em>Certificate Management with kubeadm</em>, section "Generating kubeconfig files for additional users"). Faster, but <strong>the admin sees that person's private key</strong> — losing CSR's biggest advantage. Check the flags in <code>kubeadm kubeconfig user --help</code> on your version.</li>
<li><strong>OIDC (signing in through an identity provider)</strong>: the apiserver trusts tokens issued by the company's SSO (configured on the apiserver — see the <em>Authentication</em> page). When someone leaves, their SSO account is disabled and that's it; groups come from the token. With many people this is the usual choice instead of per-person certificates — said qualitatively.</li>
<li><strong>ServiceAccount tokens</strong>: for processes (CI/CD), not people. Lesson 5.4.</li>
</ul>
<p>A certificate per person suits labs, small clusters, a handful of people, and emergency access. It scales badly because there is no revocation and no central place to manage it.</p>

<h3>13. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs on one VPS + Docker Compose + nginx, with no cluster, so there are no "cluster users". The closest equivalent: secrets sit in a <code>.env</code> file on the VPS (as the operations notes say), so <strong>anyone who can SSH into the VPS is close to every secret</strong>. If you add a teammate tomorrow, the right way follows this lesson's spirit: a separate Linux account with <em>their own</em> SSH key (<a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">linux 9.3</a>), never a shared key; you only receive the public key, just as the cluster only receives the CSR. Note that a member of the <code>docker</code> group on a machine is effectively root (per Docker's documentation) — far blunter than Kubernetes RBAC, which is narrow by namespace, resource and verb. When should you care about this whole lesson? <strong>When you build and keep a cluster that several people use</strong> (a self-hosted team project, a customer's cluster). On managed clusters (EKS/GKE/AKS) people usually sign in through cloud/SSO accounts (said qualitatively) rather than CSRs; a VPS + scripts like today needs none of it.</p>

<h3>14. How it is done at a company</h3>
<ul>
<li><strong>One identity per person, permissions by group</strong>, kept in Git (Role/Binding manifests) and reviewed; cluster-admin held by only a few people.</li>
<li><strong>An access-request workflow</strong>: ticket/change request → requester sends a CSR → an approver (not the requester) checks CN/O/usages/lifetime against a checklist → sign → record in the asset register who has what until when.</li>
<li><strong>Short lifetimes</strong> for people's certificates; a renewal schedule; reminders as expiry approaches.</li>
<li><strong>Offboarding is a checklist</strong>: remove every binding (including cluster-level), disable the SSO account if any, delete kubeconfigs from shared machines, re-check with <code>can-i</code>.</li>
<li><strong>Break-glass access</strong>: <code>admin.conf</code>/<code>super-admin.conf</code> (lesson 5.1) kept safe, every use recorded — who/when/why — lesson 5.4.</li>
<li><strong>A DevOps intern in the first week on a project</strong> typically receives a narrow kubeconfig, and the first thing to do is run <code>kubectl auth can-i --list</code> to learn what they may do. Being able to read that output is a real plus.</li>
<li><strong>Managed clusters</strong>: the provider handles identity, but RBAC inside the cluster is still your team's job.</li>
</ul>

<h3>15. Exam-style tasks (practice exercises — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task 1 (suggested 10 minutes).</strong> In a cluster that already has namespace <code>dev</code>: give user <code>an</code> (group <code>labflow-dev</code>) a 1-day certificate through a CSR named <code>an</code>; write the certificate to <code>/tmp/an.crt</code>. Then give group <code>labflow-dev</code> read-only access to Pods (<code>get</code>,<code>list</code>) in <code>dev</code> with a Role <code>pod-reader</code> and a RoleBinding <code>labflow-dev-pods</code>. Confirm <code>an</code> can list Pods but cannot delete them.</p>
<p><strong>Solution:</strong></p>
<ol>
<li><code>openssl genrsa -out an.key 2048</code> then <code>openssl req -new -key an.key -out an.csr -subj "/CN=an/O=labflow-dev"</code></li>
<li>Write the CSR YAML (as in section 11) with <code>name: an</code>, <code>expirationSeconds: 86400</code>; <code>kubectl apply -f</code>.</li>
<li><code>kubectl certificate approve an</code>; <code>kubectl get csr an -o jsonpath='{.status.certificate}' | base64 -d &gt; /tmp/an.crt</code></li>
<li><code>kubectl create role pod-reader --verb=get,list --resource=pods -n dev</code></li>
<li><code>kubectl create rolebinding labflow-dev-pods --role=pod-reader --group=labflow-dev -n dev</code></li>
<li><code>kubectl auth can-i list pods -n dev --as an --as-group labflow-dev</code> (yes); <code>kubectl auth can-i delete pods -n dev --as an --as-group labflow-dev</code> (no)</li>
</ol>
<p><strong>Check:</strong> <code>/tmp/an.crt</code> has <code>CN=an</code> and a lifetime of about 1 day; the two can-i commands give <code>yes</code> and <code>no</code>.</p></div>
<div class="callout ok"><p><strong>Task 2 (suggested 5 minutes).</strong> A kubeconfig has several contexts. Write all context names to <code>/tmp/contexts.txt</code> (one per line), write the current context name to <code>/tmp/current.txt</code>, then switch to the context named <code>cuong@staging</code>.</p>
<p><strong>Solution:</strong> <code>kubectl config get-contexts -o name &gt; /tmp/contexts.txt</code>; <code>kubectl config current-context &gt; /tmp/current.txt</code>; <code>kubectl config use-context cuong@staging</code>.</p>
<p><strong>Check:</strong> <code>cat /tmp/contexts.txt</code> lists every name; <code>kubectl config current-context</code> now prints <code>cuong@staging</code>.</p></div>

<h3>16. What the interviewer will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question & model answer</th><th>Follow-up "why" & common mistakes</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>How do you create a "user" in Kubernetes?</strong> There is no User object. Identity lives in the client certificate (CN = name, O = group) or a token; to grant access you create that identity, then attach a Role with a RoleBinding.</td><td>Follow-up: "So what does RBAC use to know who is who?" — the name/groups the authentication step derived. Common mistake: saying "use <code>kubectl create user</code>" (no such command).</td></tr>
<tr><td>Intern / fresher</td><td><strong>How do you check whether someone may delete Pods in namespace dev?</strong> <code>kubectl auth can-i delete pods -n dev --as &lt;name&gt; --as-group &lt;group&gt;</code>.</td><td>Follow-up: "What if you forget <code>--as-group</code>?" — a group-based binding will not match and you can get a wrong <code>no</code>. Mistake: trusting a result with no group.</td></tr>
<tr><td>1–2 years</td><td><strong>What is your process for giving a new colleague a kubeconfig?</strong> They generate their own key + CSR; I check CN/O/usages/lifetime, <code>approve</code>, fetch the certificate, send it back with the CA and cluster address; they assemble the kubeconfig; I attach a RoleBinding and verify with <code>can-i</code>.</td><td>Follow-up: "Why let them generate the key?" — the private key never leaves their machine, the admin only sees public data. Mistake: generating the key for them and sending it over chat.</td></tr>
<tr><td>2–3 years</td><td><strong>An employee leaves — what do you do about their kubeconfig?</strong> The certificate cannot be revoked; I remove every binding that mentions them/their group (including ClusterRoleBindings), disable their SSO if any; the certificate lives to its expiry but has no permissions.</td><td>Follow-up: "How do you reduce the risk from the start?" — short lifetimes, narrow permissions, by group. Mistake: deleting a RoleBinding in one namespace and leaving a cluster-level binding behind.</td></tr>
<tr><td>3+ years</td><td><strong>Why does a large company not issue a certificate per engineer?</strong> No revocation, manual lifetime management, hard to audit; they use OIDC/SSO so the account lifecycle lives in a central identity system, keeping CSRs for emergency access or small clusters.</td><td>Follow-up: "Where is CSR approval dangerous?" — approving = creating almost any identity, including a group bound to cluster-admin such as <code>kubeadm:cluster-admins</code> (only <code>system:masters</code> is blocked by default); you must check CN/O. Mistake: forgetting the approver must be someone other than the requester.</td></tr>
</tbody></table>

<h3>17. Related knowledge — where to go next</h3>
<ul>
<li>Before: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 PKI</a> (CN/O, admin.conf) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 renewal</a> (the kubelet uses CSRs).</li>
<li>Next: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 RBAC for administrators</a> (aggregated ClusterRoles, service account tokens, break-glass) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5 audit logging</a> (see who did what with the identity you just issued).</li>
<li>Chapter wrap-up: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">5.6 Lab + Project milestone 5</a> — "kubeconfig for two users through CSR" lives there.</li>
<li>Application-level RBAC: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">kubernetes 8.1</a> (being written). TLS and CA foundations: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>. Roadmap: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash chay/cka-5-3-nguoi-dung-csr/chay-het.sh</code> and read <code>03-duyet-csr.txt</code>. Add a seventh request to <code>03-duyet-csr.mjs</code> (for example <code>/CN=minh/O=labflow-dev,O=labflow-ops</code> — two groups) and predict the result first.</li>
<li>On your kind/kubeadm cluster do all of section 11: create a kubeconfig for <code>cuong</code> and check <code>can-i</code> in all three directions.</li>
<li>Create a second person named <code>mai</code> in the same group <code>labflow-dev</code>. Edit no binding — check that <code>mai</code> has exactly the group's permissions.</li>
<li>Offboarding: remove every binding mentioning <code>labflow-dev</code>, check that <code>kubectl --kubeconfig cuong.kubeconfig get pods</code> is <code>Forbidden</code>, and that <code>kubectl --kubeconfig cuong.kubeconfig auth whoami</code> still says <code>cuong</code>.</li>
</ol>
<p><strong>Done when:</strong> you can explain in words why <code>mai</code> has access immediately without a binding edit, and why <code>cuong</code> can still "sign in" after offboarding.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSR (Certificate Signing Request)</span><span class="v">Holds the public key + name (CN) + group (O) + the requester's signature; does not hold the private key.</span></div>
  <div class="kv"><span class="k">signer</span><span class="v">The component that signs certificates for a kind of request; for sign-in it is <code>kubernetes.io/kube-apiserver-client</code>.</span></div>
  <div class="kv"><span class="k">approve / deny</span><span class="v">The human confirmation step on a CSR; needs its own RBAC permissions on <code>signers</code> and <code>certificatesigningrequests/approval</code>.</span></div>
  <div class="kv"><span class="k">kubeconfig / context</span><span class="v">A YAML file of clusters, users, contexts and current-context; a context is a named cluster-user-namespace triple.</span></div>
  <div class="kv"><span class="k">RoleBinding / ClusterRoleBinding</span><span class="v">Connects a Role/ClusterRole to a User, Group or ServiceAccount; within one namespace or cluster-wide.</span></div>
  <div class="kv"><span class="k">impersonation (<code>--as</code>)</span><span class="v">An admin acting as another user/group to test permissions; remember <code>--as-group</code>.</span></div>
  <div class="kv"><span class="k">auth can-i</span><span class="v">Asks the cluster whether an action is allowed; <code>--list</code> lists everything.</span></div>
  <div class="kv"><span class="k">offboarding</span><span class="v">Removing every binding when someone leaves; certificates cannot be revoked so they live until expiry.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Kubernetes has no User object: identity is text in a certificate/token (CN = name, O = group); permissions live in RBAC.</li>
<li>Give a person access with a CSR: the requester keeps the private key, the admin approves, the cluster signs — approving creates an identity, so check every character of CN/O.</li>
<li>Assemble a kubeconfig with <code>kubectl config set-*</code>; one cluster per file, and show <code>current-context</code> before dangerous commands.</li>
<li>Attach permissions to a group with a RoleBinding and verify with <code>auth can-i</code> — remember <code>--as-group</code> when impersonating.</li>
<li>A client certificate cannot be revoked: keep lifetimes short and remove EVERY binding (cluster-level too) when someone leaves.</li>
<li>Per-person certificates suit labs and small clusters; at scale, OIDC/SSO is the usual choice.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">The lesson's main source: built-in signers, usages, expirationSeconds, the approve permission and the signing flow.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Roles, ClusterRoles, bindings, the escalate/bind verbs and the default roles — look it up when writing permissions for people.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">Client certificates, tokens, OIDC; why Kubernetes has no User object; the system:authenticated group.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">Organizing Cluster Access Using kubeconfig Files</span><span class="lc-sub">The rules for merging several kubeconfig files via KUBECONFIG and how kubectl picks a context.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Has a section on kubeconfig files for extra users (kubeadm kubeconfig user) — the alternative to this lesson's flow.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Cấp quyền cho một người</span>
<h2>Kubernetes không có đối tượng "User" — muốn cấp quyền cho một người, bạn cấp cho họ một chứng chỉ rồi gắn quyền vào cái tên trong chứng chỉ đó</h2>
<p class="lead">Ở công ty, không ai được dùng chung <code>admin.conf</code>: mỗi người một danh tính riêng, quyền hẹp, và gỡ được khi họ nghỉ. Bài này đi từ đầu đến cuối một lần cấp quyền thật: người xin tự sinh khoá và CSR (<strong>CSR</strong> — Certificate Signing Request, đơn xin ký chứng chỉ), bạn duyệt, cụm ký, bạn ghép <code>kubeconfig</code> nhiều context, rồi gắn <code>Role</code> bằng <code>RoleBinding</code> và kiểm bằng <code>kubectl auth can-i</code>. Có cả phần gỡ quyền — phần mà nhiều người làm sai.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-3-nguoi-dung-csr/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-3-nguoi-dung-csr/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a>: chứng chỉ client mang <code>CN</code> (Common Name — tên chung) làm tên người dùng và các trường <code>O</code> (Organization — tổ chức) làm nhóm; ba CA của cụm; <code>admin.conf</code> là chìa khoá vạn năng. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a>: mọi yêu cầu qua kube-apiserver đều đi qua <em>xác thực → phân quyền → admission</em>. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a>: kubelet dùng chính cơ chế CSR để tự xin chứng chỉ mới.</p></div>
<p>Bài này lấy cơ chế CSR đó và dùng cho <em>con người</em>. RBAC (Role-Based Access Control — phân quyền theo vai trò) ở mức ứng dụng sẽ được dạy kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">khoá kubernetes, bài 8.1</a> (bài đó còn đang soạn), nên bài này tự giải thích đủ phần cần dùng; RBAC ở góc quản trị — ClusterRole gộp quyền, token service account, lối vào khẩn cấp — nằm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">bài 5.4</a>. Audit log (ai làm gì) ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a>.</p>
<p>Hình dung toà nhà có một quầy lễ tân duy nhất. Lễ tân <strong>không giữ danh sách cư dân</strong>. Ai cầm thẻ do phòng đóng dấu của toà nhà (CA) ký thì lễ tân tin tên và phòng ban ghi trên thẻ. Muốn có thẻ, khách tự chụp ảnh và tự giữ khoá bí mật của mình, nộp đơn; ban quản lý xem đơn, duyệt, phòng đóng dấu in thẻ. Thẻ chỉ nói "anh là ai". Anh được vào phòng nào lại ghi ở một bảng khác — bảng phân quyền. Ghi nhớ hai tầng đó, cả bài xoay quanh nó.</p>

<h3>2. Kubernetes không có đối tượng User — danh tính đến từ đâu</h3>
<p>Bạn đã quen <code>kubectl get pods</code>, <code>get nodes</code>. Thử <code>kubectl get users</code> thì cụm trả lời rằng nó không có loại tài nguyên đó. Kubernetes chủ ý <strong>không lưu</strong> danh sách người dùng. Theo trang <em>Authentication</em> của kubernetes.io, apiserver chỉ làm một việc: nhìn vào thứ mà yêu cầu xuất trình (chứng chỉ client, token, token OIDC…) và rút ra một bộ <em>tên người dùng + danh sách nhóm</em>. Từ đó phân quyền chỉ so tên/nhóm đó với các luật RBAC.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xuất trình thẻ</span><span class="lz-d">kubectl gửi chứng chỉ client trong bắt tay TLS (kubeconfig của bạn nhúng nó vào).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xác thực</span><span class="lz-d">Apiserver kiểm chữ ký bằng CA tin cậy và hạn dùng; rút ra <code>CN</code> = tên, mỗi <code>O</code> = một nhóm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phân quyền (RBAC)</span><span class="lz-d">Tìm binding nào nhắc tên đó hoặc nhóm đó; role được gắn có luật khớp động từ + tài nguyên không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Admission rồi etcd</span><span class="lz-d">Qua cửa kiểm nội quy rồi mới ghi vào etcd — bài 1.2.</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Có đối tượng thật trong cụm</span><span class="v">ServiceAccount (tài khoản cho <em>tiến trình</em> trong Pod), Role/ClusterRole, RoleBinding/ClusterRoleBinding, CertificateSigningRequest.</span></div>
  <div class="kv"><span class="k">KHÔNG có đối tượng trong cụm</span><span class="v">"Người dùng" (User) và "nhóm" (Group) của con người. Chúng chỉ tồn tại như chuỗi chữ trong chứng chỉ/token và trong trường <code>subjects</code> của binding.</span></div>
  <div class="kv"><span class="k">Hệ quả 1 — tạo người</span><span class="v">Không có lệnh "tạo user". Tạo người = cấp cho họ một danh tính xác thực được (chứng chỉ, token OIDC…).</span></div>
  <div class="kv"><span class="k">Hệ quả 2 — xoá người</span><span class="v">Cũng không có lệnh "xoá user". Mục 9 cho thấy việc gỡ quyền phải làm ở phía RBAC, và chứng chỉ còn sống đến hết hạn.</span></div>
</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/kubeadm của bạn, cần thấy:</strong> <code>kubectl get users</code> báo lỗi dạng "server doesn't have a resource type "users"". Lệnh <code>kubectl config get-users</code> thì chạy được — nhưng nó chỉ liệt kê các mục <code>users</code> trong tệp kubeconfig <em>trên máy bạn</em>, không phải người dùng của cụm. Đạt khi: bạn giải thích được vì sao hai lệnh cho kết quả khác nhau.</p></div>

<h3>3. Bản đồ cả quy trình — sáu bước, hai bên</h3>
<p>Điểm hay nhất của cách này: <strong>khoá riêng không bao giờ rời máy người xin</strong>. Admin chỉ thấy CSR (đơn xin) và chứng chỉ (thẻ đã ký) — cả hai đều là dữ liệu công khai.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Người xin: sinh khoá riêng và CSR</div><div class="lz-nsub"><code>openssl genrsa</code> rồi <code>openssl req -new -subj "/CN=cuong/O=labflow-dev"</code>. Tên và nhóm được "đóng dấu" vào đơn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Người xin → admin: nộp đối tượng CertificateSigningRequest</div><div class="lz-nsub">YAML <code>certificates.k8s.io/v1</code> chứa CSR (mã base64), <code>signerName</code>, <code>usages</code>, <code>expirationSeconds</code>. Gửi qua <code>kubectl apply</code> hoặc đưa tệp cho admin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Admin: xem kỹ rồi duyệt hoặc từ chối</div><div class="lz-nsub"><code>kubectl certificate approve</code> / <code>deny</code>. <strong>Duyệt = cho phép tên và nhóm đó tồn tại.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cụm: ký bằng CA</div><div class="lz-nsub">kube-controller-manager (signer có sẵn) ký bằng CA trên control plane và ghi chứng chỉ vào <code>status.certificate</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ghép kubeconfig</div><div class="lz-nsub">Chứng chỉ + khoá riêng + CA + địa chỉ cụm → một context. Dùng <code>kubectl config set-*</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Admin: gắn quyền bằng RoleBinding, kiểm bằng can-i</div><div class="lz-nsub">Bước 1–5 chỉ cho người đó <em>đăng nhập được</em>. Chưa có binding thì họ vào được cửa nhưng không mở được phòng nào.</div></div></div>
</div>

<h3>4. Bước 1 — người xin tự sinh khoá riêng và CSR</h3>
<p>Mọi lệnh ở đây là <code>openssl</code> thật. Chương trình dưới trước hết dựng một "CA của cụm" mẫu (giống <code>ca.crt</code>/<code>ca.key</code> trong <code>/etc/kubernetes/pki</code> — bài 5.1; đây là CA mẫu trong <code>tmp/</code>, không phải CA của cụm nào), rồi đóng vai một người dùng mẫu tên <code>cuong</code> (chính bạn) sinh khoá và CSR. Output đo trên máy soạn (macOS arm64, Node 26.8.1, openssl 4.1.0); thời điểm trong output là của lần chạy ngày 10/12/2026 — máy bạn sẽ khác.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/00-dung-ca.mjs
node chay/cka-5-3-nguoi-dung-csr/01-khoa-va-csr.mjs</code></pre>
<div class="out">THẬT (openssl) — dựng CA mẫu của cụm trong tmp/csr-5-3/ca (không phải CA của cụm nào)
  chủ thể : CN=kubernetes
  hạn     : 2026-12-10T08:04:41Z → 2036-12-07T08:04:41Z (3650 ngày)
  tệp     : ca.crt (công khai, ai cũng nhận được) và ca.key (bí mật, chỉ nằm trên control plane)</div>
<div class="out">THẬT (openssl) — việc của người xin quyền, trên máy của họ
  CN (tên người dùng)   : cuong
  O  (nhóm)             : labflow-dev
  chữ ký CSR hợp lệ?    : có (openssl req -verify thoát mã 0)
  CSR có chứa khoá riêng? : không — chỉ có khoá công khai + tên + chữ ký
  tiêu đề PEM của CSR   : -----BEGIN CERTIFICATE REQUEST-----

Đọc lại cuong-csr.yaml bằng js-yaml:
  kind/metadata.name : CertificateSigningRequest/cuong
  signerName         : kubernetes.io/kube-apiserver-client
  expirationSeconds  : 604800 (= 7 ngày)
  usages             : ["client auth"]
  request (base64)   : 1220 ký tự; giải mã ra đúng -----BEGIN CERTIFICATE REQUEST-----

Đọc lại csr-mau.yaml (mẫu in trong bài): CertificateSigningRequest/cuong | signerName = kubernetes.io/kube-apiserver-client</div>
<p>Ba điều cần thấy trong output. Một: <code>CN=cuong</code> là tên người dùng, <code>O=labflow-dev</code> là nhóm — hai chuỗi này sẽ được đóng dấu vào chứng chỉ và là thứ duy nhất RBAC nhìn thấy. Hai: CSR có chữ ký của chính người xin (chứng minh họ giữ khoá riêng) nhưng <strong>không chứa khoá riêng</strong>, nên gửi qua chat hay Git đều không lộ bí mật. Ba: YAML của đối tượng đọc lại được bằng js-yaml, tức không lỗi thụt lề.</p>
<p>Mẫu YAML người xin nộp — thay <code>BASE64_CUA_CSR</code> bằng <code>base64 &lt; cuong.csr | tr -d '&#92;n'</code>:</p>
<pre><code class="language-yaml"># Mẫu in trong bài: thay BASE64_CUA_CSR bằng nội dung &#96;base64 &lt; cuong.csr | tr -d '&#92;n'&#96;
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: cuong
spec:
  request: BASE64_CUA_CSR
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 604800   # 7 ngày; tối thiểu 600 giây
  usages:
  - client auth</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">signerName (bên ký)</span><span class="v">Bắt buộc ở <code>certificates.k8s.io/v1</code>. Chứng chỉ để đăng nhập vào apiserver dùng <code>kubernetes.io/kube-apiserver-client</code>. Theo tài liệu, signer này <em>không bao giờ được tự động duyệt</em> — luôn cần một người hoặc một controller do bạn viết.</span></div>
  <div class="kv"><span class="k">usages (mục đích dùng)</span><span class="v">Cho signer client: phải có <code>client auth</code>; chỉ được thêm <code>digital signature</code> và <code>key encipherment</code>. Xin thêm <code>server auth</code> là sai chỗ.</span></div>
  <div class="kv"><span class="k">expirationSeconds (xin hạn)</span><span class="v">Số giây hiệu lực mong muốn; tối thiểu <code>600</code> (10 phút). Hạn thực tế là giá trị <em>nhỏ hơn</em> giữa <code>expirationSeconds</code> và cờ <code>--cluster-signing-duration</code> của kube-controller-manager (mặc định 1 năm): bạn rút ngắn được nhưng không vượt quá cờ đó. Không ghi thì dùng <code>--cluster-signing-duration</code>. Dù sao cũng nên đọc lại <code>notAfter</code> của chứng chỉ nhận về.</span></div>
  <div class="kv"><span class="k">request</span><span class="v">CSR dạng PEM, mã hoá base64 (một dòng). Cụm kiểm chữ ký bên trong khi tạo đối tượng.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để người xin tự chọn nhóm rồi duyệt "cho nhanh".</strong> Chủ thể trong CSR do <em>người xin</em> viết. Kubernetes chỉ chặn hộ bạn <em>một</em> nhóm nguy hiểm: plugin admission <code>CertificateSubjectRestriction</code> (bật mặc định) không cho tạo CSR của signer này với <code>O=system:masters</code>. Nó không biết nhóm nào khác: nếu họ viết <code>O=kubeadm:cluster-admins</code> (nhóm đứng sau <code>admin.conf</code> từ kubeadm 1.29, được gắn cluster-admin) và bạn bấm approve, bạn vừa tạo ra một quản trị viên toàn cụm. Quy tắc nghề: <strong>người duyệt chịu trách nhiệm về từng ký tự trong CN và O</strong>. Mục 5 có bộ luật soát đơn.</p></div>

<h3>5. Bước 2–3 — duyệt: ai được duyệt, và duyệt cái gì</h3>
<p>Trên cụm thật, người xin (nếu được phép) tạo đối tượng bằng <code>kubectl apply -f</code>; admin xem <code>kubectl get csr</code> (cột <code>CONDITION</code> lúc này là <code>Pending</code> — chờ duyệt), rồi <code>kubectl certificate approve cuong</code> hoặc <code>kubectl certificate deny cuong</code>. Hai lệnh con đó có thật trong kubectl v1.34.1 (xem output mục 11). Cũng theo tài liệu, <strong>quyền duyệt là một quyền RBAC riêng</strong>: cần động từ <code>update</code> trên <code>certificatesigningrequests/approval</code> và động từ <code>approve</code> trên tài nguyên <code>signers</code> ứng với signer đang duyệt. Đây là ClusterRole mẫu cho người chỉ được duyệt đúng loại đơn này, viết theo trang tài liệu và đọc lại bằng js-yaml ở demo 05:</p>
<pre><code class="language-yaml"># Quyền DUYỆT CSR của người dùng (theo trang certificate-signing-requests): đọc/cập nhật CSR, cập nhật trạng thái duyệt,
# và động từ "approve" trên tài nguyên "signers" ứng với đúng signer cần duyệt.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: csr-approver-client
rules:
- apiGroups: ["certificates.k8s.io"]
  resources: ["certificatesigningrequests"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["certificates.k8s.io"]
  resources: ["certificatesigningrequests/approval"]
  verbs: ["update"]
- apiGroups: ["certificates.k8s.io"]
  resources: ["signers"]
  resourceNames: ["kubernetes.io/kube-apiserver-client"]
  verbs: ["approve"]</code></pre>
<p>Người duyệt cần soát gì? Kubernetes chỉ kiểm vài điều cứng (nhóm A bên dưới). Phần còn lại là <em>chính sách của đội bạn</em> (nhóm B). Chương trình sau đọc sáu tệp CSR (YAML) thật, giải mã chủ thể trong từng CSR bằng <code>openssl</code> thật, rồi chấm theo hai nhóm luật. <strong>Đây là mô phỏng</strong>: nhóm A theo trang <em>Certificate Signing Requests</em>, nhóm B là luật bài tự đặt cho cụm LabFlow (trần hạn 30 ngày là con số bài đặt, không phải của Kubernetes). Nó bỏ qua việc kiểm người nộp và RBAC của người duyệt.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/03-duyet-csr.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luật nhóm A theo kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/ (signer kubernetes.io/kube-apiserver-client);
luật nhóm B là CHÍNH SÁCH DUYỆT do bài đặt cho cụm LabFlow, không phải luật của Kubernetes. Bỏ qua: danh tính người nộp (requestor), RBAC của người duyệt, mọi signer khác.

binh-thuong       CN=cuong                    O=labflow-dev    hạn=604800s
  ⇒ DUYỆT (kubectl certificate approve)

xin-admin         CN=cuong-2                  O=system:masters hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: O=system:masters ⇒ cluster-admin vượt cả RBAC (bài 5.1)

gia-ten-he-thong  CN=system:kube-scheduler    O=-              hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: CN "system:kube-scheduler" mượn tiền tố system: (tên dành cho thành phần hệ thống)

nhom-he-thong     CN=an                       O=system:nodes   hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: O="system:nodes" là nhóm hệ thống

sai-usages        CN=binh                     O=labflow-dev    hạn=604800s
  ⇒ TỪ CHỐI (kubectl certificate deny): A: usages thiếu "client auth" ; A: usages thừa ngoài [digital signature, key encipherment, client auth]: server auth

han-mot-nam       CN=chi                      O=labflow-dev    hạn=31536000s
  ⇒ TỪ CHỐI (kubectl certificate deny): B: hạn 365 ngày &gt; trần 30 ngày của LabFlow</div>
<p>Năm trong sáu đơn bị từ chối vì năm lý do khác nhau — kể cả đơn hạn một năm trông rất vô hại. (Trên cụm thật, đơn <code>system:masters</code> bị từ chối ngay từ lúc <code>kubectl apply</code>; luật ở đây là hàng rào thứ hai.) Với người thật, hạn ngắn (vài ngày đến vài tuần, gia hạn bằng một CSR mới) chính là cách "thu hồi" rẻ nhất mà bạn có (mục 9).</p>

<h3>6. Bước 4 — cụm ký, và người xin lấy thẻ về</h3>
<p>Sau khi <code>Approved</code>, signer của kube-controller-manager ký bằng CA và đưa chứng chỉ vào <code>status.certificate</code> (mã base64). Trên cụm kubeadm, controller-manager có sẵn cặp cờ trỏ vào <code>ca.crt</code>/<code>ca.key</code> (bài 5.1), và apiserver dùng đúng <code>ca.crt</code> đó làm CA tin cậy cho client — nhờ vậy chứng chỉ vừa ký đăng nhập được ngay. Đoạn mã sau không chạy được ở đây (cần cụm), nhưng việc ký thì <code>openssl</code> làm được y hệt, nên demo 02 ký bằng CA mẫu với đúng <code>expirationSeconds</code> của tệp YAML:</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/02-cap-chung-chi.mjs</code></pre>
<div class="out">THẬT (openssl) — ký bằng CA mẫu; ở cụm thật bước này là việc của kube-controller-manager, không phải openssl
  chủ thể  : CN = cuong | O = labflow-dev
  người ký : CN=kubernetes (CA của cụm)
  hạn      : 2026-12-10T08:04:41Z → 2026-12-17T08:04:41Z (7 ngày = expirationSeconds 604800 / 86400)
  mục đích : TLS Web Client Authentication
  openssl verify (CA cụm, mục đích sslclient): tmp/csr-5-3/cuong/cuong.crt: OK
  khoá công khai trong chứng chỉ khớp khoá riêng của Cường? khớp
  chứng chỉ có chứa khoá riêng? không</div>
<p>Nhìn kỹ: hạn đúng 7 ngày như đã xin; mục đích duy nhất là "TLS Web Client Authentication" (đăng nhập, không phải làm máy chủ HTTPS); chứng chỉ khớp khoá riêng của Cường nhưng <strong>không chứa khoá riêng</strong>. (Đây là openssl ký bằng CA mẫu, không phải controller-manager thật; hành vi của controller-manager được mô tả theo tài liệu.)</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm/kind của bạn, cần thấy:</strong> sau <code>kubectl certificate approve cuong</code>, cột <code>CONDITION</code> của <code>kubectl get csr cuong</code> chuyển từ <code>Pending</code> sang <code>Approved,Issued</code> (có thể mất vài giây). Đạt khi: lệnh lấy chứng chỉ (mục 11) tạo ra tệp <code>cuong.crt</code> và <code>openssl x509 -in cuong.crt -noout -subject -enddate</code> in đúng <code>CN=cuong</code>, <code>O=labflow-dev</code> và ngày <code>notAfter</code> gần 7 ngày sau.</p></div>
<div class="callout warn"><p><strong>Đừng coi đối tượng CSR là nơi lưu chứng chỉ.</strong> Theo tài liệu, cụm tự dọn các CSR cũ sau một thời gian. Lấy <code>cuong.crt</code> ra tệp ngay khi nó xuất hiện.</p></div>

<h3>7. Bước 5 — ghép kubeconfig nhiều context</h3>
<p><strong>kubeconfig</strong> là tệp YAML gồm ba danh sách nối với nhau: <code>clusters</code> (địa chỉ + CA của cụm), <code>users</code> (khoá/chứng chỉ để đăng nhập), <code>contexts</code> (một bộ ba cụm + người dùng + namespace mặc định), cộng một dòng <code>current-context</code> cho biết đang dùng bộ nào. Khoá kubernetes (bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1, cụm cục bộ</a>) đã cho bạn dùng tệp này để tránh nhầm môi trường; ở đây ta tự tay ghép từng mục. Chương trình dưới chạy <code>kubectl config set-*</code> <strong>thật</strong> (kubectl client không cần cụm): tạo tệp của Cường với context <code>cuong@labflow</code> (vào thẳng namespace <code>dev</code>), tạo tệp thứ hai cho cụm staging rồi ghép hai tệp bằng biến <code>KUBECONFIG</code>.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">current-context</span><span class="lz-v">Tên context đang dùng. kubectl đọc dòng này trước mỗi lệnh — nhầm dòng này là nhầm cụm.</span></div>
  <div class="lz-layer"><span class="lz-k">contexts</span><span class="lz-v">Bộ ba <code>cluster + user + namespace</code> có tên, ví dụ <code>cuong@labflow</code>. Namespace bỏ trống ⇒ <code>default</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">users</span><span class="lz-v">Cách đăng nhập: <code>client-certificate-data</code> + <code>client-key-data</code> (nhúng bằng <code>--embed-certs=true</code>) hoặc đường dẫn tệp. <em>Đây là chỗ chứa bí mật.</em></span></div>
  <div class="lz-layer"><span class="lz-k">clusters</span><span class="lz-v">Địa chỉ apiserver (<code>server</code>) và CA để tin nó (<code>certificate-authority-data</code>). Công khai.</span></div>
</div>
<pre><code class="language-bash">bash chay/cka-5-3-nguoi-dung-csr/04-kubeconfig.sh</code></pre>
<div class="out">Cluster "labflow" set.
User "cuong" set.
Context "cuong@labflow" created.
Switched to context "cuong@labflow".
--- kubectl config view (kubectl che dữ liệu nhạy cảm):
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: labflow
contexts:
- context:
    cluster: labflow
    namespace: dev
    user: cuong
  name: cuong@labflow
current-context: cuong@labflow
kind: Config
users:
- name: cuong
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED</div>
<p>Hai điều đáng để ý ở đoạn trên: <code>kubectl config view</code> che dữ liệu nhúng (<code>DATA+OMITTED</code>) — tiện để chụp màn hình hỏi bạn bè, nhưng tệp thật vẫn chứa khoá riêng ở dạng đọc được (cần <code>--raw</code> mới in ra), nên tệp phải <code>chmod 600</code>. Phần ghép hai tệp:</p>
<div class="out">--- ghép hai tệp bằng KUBECONFIG=a:b
CURRENT   NAME            CLUSTER   AUTHINFO        NAMESPACE
*         cuong@labflow   labflow   cuong           dev
          cuong@staging   staging   cuong-staging   
current-context (tệp đầu tiên đặt giá trị thì thắng):
cuong@labflow
--- chuyển context rồi xem lại
Switched to context "cuong@staging".
tệp nào bị ghi? (kubectl ghi current-context vào tệp đã đặt nó):
  cuong.kubeconfig : current-context: cuong@staging
  staging.kubeconfig : current-context: cuong@staging</div>
<p>Quy tắc ghép theo trang <em>Organizing Cluster Access Using kubeconfig Files</em>: <code>KUBECONFIG</code> là danh sách tệp cách nhau bằng dấu hai chấm (Linux/macOS; Windows dùng dấu chấm phẩy); với cùng một khoá, <strong>tệp đứng trước thắng</strong>, nên <code>current-context</code> lấy từ tệp đầu. Điều bất ngờ ở dòng cuối: <code>use-context</code> sang <code>cuong@staging</code> làm tệp <code>cuong.kubeconfig</code> — tệp "của labflow" — giờ ghi <code>current-context: cuong@staging</code>, vì kubectl ghi lại giá trị vào tệp đã đặt nó. Một lần quên là lần sau bạn gõ lệnh phá huỷ vào nhầm cụm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp mọi cụm vào một tệp và tin vào <code>current-context</code>.</strong> Tệp một-cụm-một-danh-tính, đặt <code>KUBECONFIG</code>/<code>--kubeconfig</code> rõ ràng trong từng cửa sổ terminal, và in <code>kubectl config current-context</code> lên prompt hoặc gõ nó trước mọi lệnh <code>delete</code>/<code>apply</code> ở môi trường thật. Dùng <code>-n &lt;namespace&gt;</code> hoặc namespace trong context để lệnh không rơi vào <code>default</code>.</p></div>

<h3>8. Bước 6 — gắn quyền: Role, RoleBinding và kiểm</h3>
<p>Có chứng chỉ chỉ cho Cường <em>đăng nhập</em>. Quyền nằm ở RBAC, gồm bốn đối tượng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Role (vai trò trong một namespace)</span><span class="v">Danh sách luật: <em>động từ</em> (<code>get</code>, <code>list</code>, <code>create</code>…) × <em>tài nguyên</em> (<code>pods</code>, <code>pods/log</code>, <code>deployments</code>…) × nhóm API. RBAC chỉ <strong>cộng</strong> quyền — không có luật "cấm".</span></div>
  <div class="kv"><span class="k">RoleBinding (gắn trong một namespace)</span><span class="v">Nối một Role với <code>subjects</code> (User, Group hoặc ServiceAccount). Chỉ có hiệu lực trong namespace của nó.</span></div>
  <div class="kv"><span class="k">ClusterRole / ClusterRoleBinding</span><span class="v">Bản toàn cụm: dùng cho tài nguyên không thuộc namespace nào (như <code>nodes</code>) hoặc cho quyền xuyên mọi namespace.</span></div>
  <div class="kv"><span class="k">Subject kiểu Group (nhóm)</span><span class="v">Khớp với trường <code>O</code> trong chứng chỉ. Gắn quyền vào <em>nhóm</em> thay vì từng tên để thêm người chỉ là cấp chứng chỉ, không sửa binding. Bớt một người thì khó hơn: chứng chỉ của họ vẫn mang nhóm đó tới khi hết hạn (mục 9).</span></div>
</div>
<p>Bài chọn gắn quyền vào nhóm <code>labflow-dev</code>. Role viết tay (vì <code>kubectl create role</code> cần hỏi cụm để biết tên tài nguyên nên máy soạn không sinh được), còn ba binding do <code>kubectl create rolebinding … --dry-run=client -o yaml</code> <strong>thật</strong> sinh ra. Chương trình in lại từng đối tượng sau khi đọc bằng js-yaml:</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/05-rbac-manifest.mjs</code></pre>
<div class="out">THẬT — Role/ClusterRole viết tay (đọc lại bằng js-yaml) + *Binding do kubectl v1.34.1 sinh bằng --dry-run=client

rbac-labflow-dev.yaml:
  Role/dev-reader (namespace dev)
  Role/dev-deployer (namespace dev)
  ClusterRole/node-reader (toàn cụm)
  RoleBinding/labflow-dev-reader (namespace dev) ← Group:labflow-dev → Role/dev-reader
  RoleBinding/labflow-dev-deployer (namespace dev) ← Group:labflow-dev → Role/dev-deployer
  ClusterRoleBinding/labflow-dev-nodes (toàn cụm) ← Group:labflow-dev → ClusterRole/node-reader

csr-approver.yaml:
  ClusterRole/csr-approver-client (toàn cụm)</div>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-reader
  namespace: dev
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log", "services"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-deployer
  namespace: dev
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-reader
rules:
- apiGroups: [""]
  resources: ["nodes"]
  verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-reader
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-deployer
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-deployer
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-dev-nodes
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: node-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</code></pre>
<p>Trên cụm của bạn, hai lệnh sau tương đương hai Role đầu: <code>kubectl create role dev-reader --verb=get,list,watch --resource=pods,pods/log,services -n dev</code> và <code>kubectl create role dev-deployer --verb=get,list,watch,create,update,patch --resource=deployments.apps -n dev</code>.</p>
<p>Làm sao biết cấu hình này cho đúng thứ cần cho? Trên cụm thật bạn dùng <code>kubectl auth can-i</code> (mục 11). Để thấy trước cách bộ đánh giá nghĩ, chương trình dưới là <strong>mô phỏng</strong>: đọc chính <code>rbac-labflow-dev.yaml</code>, lấy danh tính từ chứng chỉ openssl thật của Cường (user <code>cuong</code>, nhóm <code>labflow-dev</code>), rồi trả lời chín câu hỏi quyền. Nó giữ các quy tắc: RBAC chỉ cộng quyền, RoleBinding chỉ có hiệu lực trong namespace của nó, ClusterRoleBinding có hiệu lực toàn cụm. Nó bỏ qua Node authorizer, webhook, quyền mặc định của người đã đăng nhập, ServiceAccount và kiểm tra leo thang quyền.</p>
<pre><code class="language-bash">node chay/cka-5-3-nguoi-dung-csr/06-rbac-danh-gia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; danh tính đọc từ chứng chỉ openssl thật của Cường

A. Cường (CN=cuong, O=labflow-dev) — cấu hình đầy đủ
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  CÓ — RoleBinding/labflow-dev-reader → Role/dev-reader
  get pods/log -n dev              CÓ — RoleBinding/labflow-dev-reader → Role/dev-reader
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   CÓ — RoleBinding/labflow-dev-deployer → Role/dev-deployer
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      CÓ — ClusterRoleBinding/labflow-dev-nodes → ClusterRole/node-reader
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này
</div>
<p>Đọc từng dòng <code>KHÔNG</code>: Cường đọc được Pod trong <code>dev</code> nhưng không xoá được; không đọc được <code>prod</code> (RoleBinding chỉ ở <code>dev</code>); không đọc được Secret (không luật nào nhắc <code>secrets</code>); tạo được Deployment nhưng không xoá được; đọc được Node (qua ClusterRoleBinding) nhưng không xoá. Đó là quyền tối thiểu cho một lập trình viên mới. Người lạ có chứng chỉ hợp lệ mà không thuộc nhóm nào thì mọi dòng đều <code>KHÔNG</code>:</p>
<div class="out">B. Một người lạ có chứng chỉ hợp lệ nhưng không thuộc nhóm nào
  danh tính: user=an groups=[]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      KHÔNG — không binding nào cho quyền này
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>kubectl auth can-i … --as cuong</code> trả "no" dù binding đúng.</strong> Binding của bài gắn vào <em>nhóm</em> <code>labflow-dev</code>. Khi bạn mạo danh bằng <code>--as cuong</code>, apiserver chỉ biết <em>tên</em>, không biết cái nhóm trong chứng chỉ (nhóm đó nằm trong thẻ, mà bạn đâu cầm thẻ). Phải thêm <code>--as-group labflow-dev</code> (<code>--as-group</code> chỉ dùng cùng <code>--as</code>; đứng một mình sẽ bị từ chối). Cách kiểm sạch nhất là dùng chính kubeconfig của Cường: <code>kubectl --kubeconfig cuong.kubeconfig auth can-i …</code> hoặc <code>kubectl auth whoami</code> (lệnh này có trong kubectl v1.34.1, help ghi "Experimental" — kiểm lại ở bản của bạn).</p></div>

<h3>9. Gỡ quyền — phần nhiều người làm sai</h3>
<p>Khi một người (ở đây là <code>cuong</code>) nghỉ hoặc đổi dự án, câu hỏi là "làm sao để chứng chỉ của họ hết tác dụng?". Theo trang tài liệu bài này đọc, Kubernetes không có danh sách thu hồi cho chứng chỉ client (bài 5.2 mục 10 đã nói) — chứng chỉ còn hợp lệ <strong>đến ngày <code>notAfter</code></strong>. Muốn dừng sớm hơn thì có hai lớp: gỡ quyền (nhanh, đúng việc) và để hạn ngắn lo phần còn lại. Chạy tiếp hai kịch bản trong mô phỏng:</p>
<div class="out">C1. Offboarding sai: chỉ xoá các RoleBinding của namespace dev, quên ClusterRoleBinding
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      CÓ — ClusterRoleBinding/labflow-dev-nodes → ClusterRole/node-reader
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này</div>
<p>Kịch bản C1 là lỗi rất thật: admin xoá <code>RoleBinding</code> trong <code>dev</code> và tưởng xong, nhưng quên <code>ClusterRoleBinding</code> cùng nhóm — người đã nghỉ vẫn <code>list nodes</code> được. Cách tìm cho đủ trên cụm thật: liệt kê <em>mọi</em> binding nhắc đến nhóm/tên đó, cả cấp cụm lẫn từng namespace:</p>
<pre><code class="language-bash">kubectl get clusterrolebindings,rolebindings -A -o wide | grep -E 'labflow-dev|cuong'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> mỗi binding nhắc <code>labflow-dev</code> hoặc <code>cuong</code> là một dòng (cột <code>ROLE</code> cho biết nó gắn role nào; cột <code>USERS</code>/<code>GROUPS</code> cho biết gắn vào ai). Đạt khi: sau khi xoá hết các dòng đó, lệnh <code>grep</code> không còn in gì.</p></div>
<p>Kịch bản C2 (mô phỏng) — xoá cả ClusterRoleBinding thì mọi dòng về <code>KHÔNG</code>, nhưng chứng chỉ vẫn hợp lệ:</p>
<div class="out">C2. Offboarding đủ: xoá cả ClusterRoleBinding
  danh tính: user=cuong groups=[labflow-dev]
  get pods -n dev                  KHÔNG — không binding nào cho quyền này
  get pods/log -n dev              KHÔNG — không binding nào cho quyền này
  delete pods -n dev               KHÔNG — không binding nào cho quyền này
  get pods -n prod                 KHÔNG — không binding nào cho quyền này
  get secrets -n dev               KHÔNG — không binding nào cho quyền này
  create deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  delete deployments.apps -n dev   KHÔNG — không binding nào cho quyền này
  list nodes (cluster-scoped)      KHÔNG — không binding nào cho quyền này
  delete nodes (cluster-scoped)    KHÔNG — không binding nào cho quyền này

Sau C2, chứng chỉ của Cường còn hợp lệ không? openssl verify: OK
(Chứng chỉ vẫn qua được bước xác thực — danh tính vẫn "tồn tại"; chỉ không còn quyền nào ngoài mức mặc định của người đã đăng nhập.)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngày 0</span><span class="lz-t">Cấp chứng chỉ ngắn</span><span class="lz-d">7 ngày, hoặc theo chu kỳ dự án. Xin lại bằng CSR mới khi cần.</span></div>
  <div class="lz-step"><span class="lz-k">Khi nghỉ</span><span class="lz-t">Gỡ MỌI binding</span><span class="lz-d">Cả RoleBinding mọi namespace lẫn ClusterRoleBinding; nếu gắn theo nhóm thì xoá binding của nhóm là <em>cả nhóm</em> mất quyền, mà RBAC không có luật "cấm" riêng một người. Muốn cắt ngay một người: lập tên nhóm mới với binding mới, cấp lại chứng chỉ cho những người ở lại, rồi xoá binding của nhóm cũ. Chờ được thì thôi không cấp lại và để hạn ngắn tự hết.</span></div>
  <div class="lz-step"><span class="lz-k">Dọn / cấp lại</span><span class="lz-t">Xoá đối tượng CSR cũ</span><span class="lz-d"><code>kubectl delete csr cuong</code>. Tên CSR là duy nhất, nên cấp lại cho cùng CN thì xoá CSR cũ trước hoặc đặt tên mới như <code>cuong-2026-12</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Chứng chỉ còn sống</span><span class="lz-d">Chỉ còn mức quyền mặc định của người đã đăng nhập, cho tới <code>notAfter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Khẩn cấp</span><span class="lz-t">Đổi CA (rất nặng)</span><span class="lz-d">Chỉ khi khoá riêng lộ và có quyền rộng; kubeadm không có lệnh xoay CA sẵn (bài 5.2).</span></div>
</div>

<h3>10. Góc kẻ xấu — tạo người cũng là tạo cửa</h3>
<ul>
<li><strong>Quyền duyệt CSR là quyền tạo danh tính.</strong> Ai có quyền <code>approve</code> signer client và quyền ký thì tự cấp cho mình hay cho đồng bọn bất kỳ <code>CN</code>/<code>O</code> nào. <code>O=system:masters</code> bị một plugin admission mặc định từ chối ngay lúc tạo (mục 4), nhưng <code>O=kubeadm:cluster-admins</code> hay bất kỳ nhóm nào bạn đã gắn role mạnh thì không. Hãy xem quyền duyệt như quyền cluster-admin gián tiếp.</li>
<li><strong>Chống leo thang có sẵn nhưng có lỗ.</strong> Theo trang RBAC, bạn không thể tạo/sửa một Role chứa quyền mà chính bạn không có, và không thể tạo binding tới role mạnh hơn mình — trừ khi bạn có động từ <code>escalate</code>/<code>bind</code>. Đừng trao hai động từ đó như quà.</li>
<li><strong>Khoá riêng nằm trong kubeconfig.</strong> Một tệp bị chép nhầm vào Git, Slack hay máy dùng chung là danh tính bị lộ <em>đến ngày hết hạn</em>. Đó là lý do hạn ngắn và quyền hẹp đi đôi.</li>
<li><strong>Gõ lệnh đúng cụm sai.</strong> Một người có hai context (dev và prod) chỉ cách thảm hoạ một lần gõ <code>kubectl delete</code> khi context sai (mục 7).</li>
</ul>
<p>Lưu ý: bài không trích sự cố có tên nào ở đây vì không có nguồn chính thống đọc được lúc soạn; danh mục các sự cố thật do chính các đội kể nằm ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>

<h3>11. Trên máy ảo của bạn — chuỗi lệnh thật (loại 2)</h3>
<p>Cần cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (kubeadm hoặc kind — kind cũng chạy kubeadm bên trong nên có sẵn signer). Phần đầu chạy trên laptop của <em>người xin</em>:</p>
<pre><code class="language-bash">mkdir -p ~/csr-lab &amp;&amp; cd ~/csr-lab
openssl genrsa -out cuong.key 2048
chmod 600 cuong.key
openssl req -new -key cuong.key -out cuong.csr -subj "/CN=cuong/O=labflow-dev"
openssl req -in cuong.csr -noout -subject</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy của bạn, cần thấy:</strong> lệnh cuối in chủ thể có <code>CN=cuong</code> và <code>O=labflow-dev</code> (cách viết có thể là <code>subject=CN=cuong, O=labflow-dev</code> tuỳ phiên bản openssl). Đạt khi: có hai tệp <code>cuong.key</code> (quyền 600) và <code>cuong.csr</code>.</p></div>
<p>Phần tiếp theo chạy với quyền admin của bạn (đã có <code>kubectl</code> nối cụm). Nộp và duyệt:</p>
<pre><code class="language-bash">cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: cuong
spec:
  request: $(base64 &lt; cuong.csr | tr -d '&#92;n')
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 604800
  usages:
  - client auth
EOF
kubectl get csr cuong
kubectl certificate approve cuong
kubectl get csr cuong
kubectl get csr cuong -o jsonpath='{.status.certificate}' | base64 -d &gt; cuong.crt
openssl x509 -in cuong.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl apply</code> báo <code>certificatesigningrequest.certificates.k8s.io/cuong created</code>; lần <code>get csr</code> đầu có <code>CONDITION</code> là <code>Pending</code>, lần sau <code>Approved,Issued</code>; <code>openssl x509</code> in chủ thể và ngày hết hạn gần 7 ngày sau. Nếu máy báo lỗi ở <code>base64 -d</code> (macOS bản cũ), đổi thành <code>base64 --decode</code>. Đạt khi: <code>notAfter</code> hợp lý và <code>cuong.crt</code> không rỗng.</p></div>
<p>Ghép kubeconfig. Lấy CA từ ConfigMap <code>kube-root-ca.crt</code> (có sẵn trong mọi namespace) và địa chỉ apiserver từ kubeconfig admin của bạn:</p>
<pre><code class="language-bash">kubectl -n kube-system get cm kube-root-ca.crt -o jsonpath='{.data.ca&#92;.crt}' &gt; ca.crt
SERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
export KUBECONFIG=$PWD/cuong.kubeconfig
kubectl config set-cluster labflow --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true
kubectl config set-credentials cuong --client-certificate=cuong.crt --client-key=cuong.key --embed-certs=true
kubectl config set-context cuong@labflow --cluster=labflow --user=cuong --namespace=dev
kubectl config use-context cuong@labflow
chmod 600 cuong.kubeconfig
kubectl config get-contexts
unset KUBECONFIG</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy của bạn, cần thấy:</strong> các lệnh <code>set-*</code> in <code>Cluster "labflow" set.</code>, <code>User "cuong" set.</code>, <code>Context "cuong@labflow" created.</code>; <code>get-contexts</code> có một dòng <code>cuong@labflow</code> đánh dấu <code>*</code>, namespace <code>dev</code>. Đạt khi: <code>kubectl --kubeconfig cuong.kubeconfig config current-context</code> in <code>cuong@labflow</code>. (Nếu cụm kind có <code>server</code> là <code>127.0.0.1</code> thì chỉ dùng được trên cùng máy.)</p></div>
<p>Cuối cùng, tạo namespace, Role và binding rồi kiểm cả hai phía (người xin và người mạo danh):</p>
<pre><code class="language-bash">kubectl create namespace dev
kubectl create role dev-reader --verb=get,list,watch --resource=pods,pods/log,services -n dev
kubectl create rolebinding labflow-dev-reader --role=dev-reader --group=labflow-dev -n dev

# phía admin: mạo danh (nhớ --as-group)
kubectl auth can-i list pods -n dev --as cuong --as-group labflow-dev
kubectl auth can-i delete pods -n dev --as cuong --as-group labflow-dev
kubectl auth can-i list pods -n dev --as cuong

# phía Cường: dùng chính kubeconfig của họ
kubectl --kubeconfig cuong.kubeconfig get pods
kubectl --kubeconfig cuong.kubeconfig get pods -n kube-system
kubectl --kubeconfig cuong.kubeconfig auth can-i --list -n dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai lệnh <code>can-i</code> đầu in <code>yes</code> rồi <code>no</code>; lệnh thứ ba (thiếu <code>--as-group</code>) in <code>no</code>. <code>get pods</code> bằng kubeconfig của Cường thành công (có thể báo không có Pod nào trong namespace dev); <code>get pods -n kube-system</code> báo lỗi <code>Forbidden</code> với nội dung dạng <code>User "cuong" cannot list resource "pods" in API group "" in the namespace "kube-system"</code>. <code>auth can-i --list</code> liệt kê pods, pods/log, services với get/list/watch (kèm vài dòng quyền mặc định). Đạt khi: ba chiều đều đúng — được trong <code>dev</code>, bị chặn ở <code>kube-system</code>, và hiểu vì sao lệnh <code>can-i</code> thứ ba cho <code>no</code>.</p></div>
<p>Kiểm các lệnh có thật trong kubectl của máy soạn (output thật, không cần cụm):</p>
<pre><code class="language-bash">bash chay/cka-5-3-nguoi-dung-csr/07-kubectl-co-san.sh</code></pre>
<div class="out">--- kubectl version --client
Client Version: v1.34.1
--- kubectl certificate (lệnh con):
Available Commands:
  approve       Approve a certificate signing request
  deny          Deny a certificate signing request

--- kubectl auth (lệnh con):
Available Commands:
  can-i         Check whether an action is allowed
  reconcile     Reconciles rules for RBAC role, role binding, cluster role, and cluster role binding objects
  whoami        Experimental: Check self subject attributes

--- cờ của kubectl auth can-i:
    --list=false:
    -q, --quiet=false:
    --subresource='':
--- cờ mạo danh (kubectl options):
    --as='':
    --as-group=[]:
    --as-uid='':</div>
<p>Gỡ quyền (mục 9) trên cụm thật: <code>kubectl delete rolebinding labflow-dev-reader -n dev</code> rồi chạy lại lệnh <code>get pods</code> bằng kubeconfig của Cường — cần thấy <code>Forbidden</code> ngay. Chứng chỉ vẫn đăng nhập được (<code>kubectl auth whoami</code> vẫn nói tên <code>cuong</code>), chỉ không còn quyền.</p>

<h3>12. Cách khác — và khi nào cách này không đủ</h3>
<ul>
<li><strong><code>kubeadm kubeconfig user</code></strong>: kubeadm có lệnh sinh kubeconfig cho người dùng thêm (trang <em>Certificate Management with kubeadm</em>, mục "Generating kubeconfig files for additional users"). Nhanh hơn, nhưng <strong>admin thấy khoá riêng</strong> của người đó — tức là mất ưu điểm lớn nhất của CSR. Kiểm cờ trong <code>kubeadm kubeconfig user --help</code> của bản bạn.</li>
<li><strong>OIDC (đăng nhập qua nhà cung cấp danh tính)</strong>: apiserver tin token do hệ thống SSO của công ty cấp (cấu hình trên apiserver — xem trang <em>Authentication</em>). Người nghỉ việc thì tài khoản SSO bị khoá là xong; nhóm lấy từ token. Khi có nhiều người, đây là cách thường được chọn thay cho chứng chỉ riêng từng người — kể định tính.</li>
<li><strong>ServiceAccount token</strong>: cho tiến trình (CI/CD), không cho người. Bài 5.4.</li>
</ul>
<p>Chứng chỉ-trên-từng-người phù hợp: lab, cụm nhỏ, vài người, lối vào khẩn cấp. Nó không mở rộng tốt vì không có thu hồi và không có chỗ quản lý tập trung.</p>

<h3>13. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy một VPS + Docker Compose + nginx, không có cụm nên không có "người dùng cụm". Việc tương đương: bí mật nằm ở tệp <code>.env</code> trên VPS (đúng như ghi chú vận hành), nên <strong>ai SSH vào được VPS là ở gần mọi bí mật</strong>. Nếu mai bạn thêm một bạn cùng nhóm, cách đúng giống tinh thần bài này: một tài khoản Linux riêng với khoá SSH <em>của chính bạn đó</em> (bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">linux 9.3</a>), không dùng chung khoá; bạn chỉ nhận khoá công khai, giống cụm chỉ nhận CSR. Lưu ý: người thuộc nhóm <code>docker</code> trên máy thực tế đã ngang quyền root (theo tài liệu Docker), thô hơn nhiều so với RBAC của Kubernetes — hẹp theo namespace, theo tài nguyên, theo động từ. Khi nào bạn đáng bận tâm đến cả bài này? <strong>Khi bạn tự dựng và giữ cụm có nhiều người cùng dùng</strong> (đồ án nhóm tự host, cụm của khách hàng). Với cụm managed (EKS/GKE/AKS), người dùng thường đăng nhập qua tài khoản cloud/SSO (kể định tính) thay vì CSR; một VPS + script như hiện nay thì chưa cần.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mỗi người một danh tính riêng, quyền theo nhóm</strong>, ghi trong Git (manifest Role/Binding) và đi qua review; admin cluster-admin chỉ vài người.</li>
<li><strong>Quy trình xin quyền</strong>: ticket/change request → người xin gửi CSR → người duyệt (không phải người xin) soát CN/O/usages/hạn theo checklist → ký → ghi vào sổ tài sản ai có quyền gì đến bao giờ.</li>
<li><strong>Hạn ngắn</strong> cho chứng chỉ người dùng; có lịch xin lại; chứng chỉ gần hết hạn thì nhắc.</li>
<li><strong>Offboarding là một checklist</strong>: gỡ mọi binding (cả cấp cụm), khoá tài khoản SSO nếu có, xoá kubeconfig khỏi máy dùng chung, kiểm lại bằng <code>can-i</code>.</li>
<li><strong>Lối vào khẩn cấp (break-glass)</strong>: <code>admin.conf</code>/<code>super-admin.conf</code> (bài 5.1) cất kỹ, mỗi lần dùng ghi lại ai/khi nào/vì sao — bài 5.4.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường nhận một kubeconfig hẹp quyền, và việc đầu tiên là tự chạy <code>kubectl auth can-i --list</code> để biết mình làm được gì. Biết đọc kết quả đó là điểm cộng thật.</li>
<li><strong>Cụm managed</strong>: phần danh tính do nhà cung cấp lo, nhưng RBAC trong cụm vẫn là việc của đội bạn.</li>
</ul>

<h3>15. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Tác vụ 1 (gợi ý 10 phút).</strong> Trong cụm đã có namespace <code>dev</code>: cấp cho người dùng <code>an</code> (nhóm <code>labflow-dev</code>) một chứng chỉ 1 ngày bằng CSR tên <code>an</code>; ghi chứng chỉ vào <code>/tmp/an.crt</code>. Rồi cho nhóm <code>labflow-dev</code> quyền chỉ đọc Pod (<code>get</code>,<code>list</code>) trong <code>dev</code> bằng Role <code>pod-reader</code> và RoleBinding <code>labflow-dev-pods</code>. Xác nhận <code>an</code> list được Pod, không xoá được.</p>
<p><strong>Lời giải:</strong></p>
<ol>
<li><code>openssl genrsa -out an.key 2048</code> rồi <code>openssl req -new -key an.key -out an.csr -subj "/CN=an/O=labflow-dev"</code></li>
<li>Viết YAML CSR (như mục 11) với <code>name: an</code>, <code>expirationSeconds: 86400</code>; <code>kubectl apply -f</code>.</li>
<li><code>kubectl certificate approve an</code>; <code>kubectl get csr an -o jsonpath='{.status.certificate}' | base64 -d &gt; /tmp/an.crt</code></li>
<li><code>kubectl create role pod-reader --verb=get,list --resource=pods -n dev</code></li>
<li><code>kubectl create rolebinding labflow-dev-pods --role=pod-reader --group=labflow-dev -n dev</code></li>
<li><code>kubectl auth can-i list pods -n dev --as an --as-group labflow-dev</code> (yes); <code>kubectl auth can-i delete pods -n dev --as an --as-group labflow-dev</code> (no)</li>
</ol>
<p><strong>Kiểm:</strong> <code>/tmp/an.crt</code> có <code>CN=an</code>, hạn khoảng 1 ngày; hai lệnh can-i cho <code>yes</code> và <code>no</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ 2 (gợi ý 5 phút).</strong> Một kubeconfig có nhiều context. Ghi tên mọi context vào <code>/tmp/contexts.txt</code> (mỗi tên một dòng), ghi tên context đang dùng vào <code>/tmp/current.txt</code>, rồi chuyển sang context tên <code>cuong@staging</code>.</p>
<p><strong>Lời giải:</strong> <code>kubectl config get-contexts -o name &gt; /tmp/contexts.txt</code>; <code>kubectl config current-context &gt; /tmp/current.txt</code>; <code>kubectl config use-context cuong@staging</code>.</p>
<p><strong>Kiểm:</strong> <code>cat /tmp/contexts.txt</code> có đủ tên; <code>kubectl config current-context</code> giờ in <code>cuong@staging</code>.</p></div>

<h3>16. Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp</th><th>Câu hỏi & trả lời mẫu</th><th>Đào sâu "vì sao" & lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>Làm sao tạo một "user" trong Kubernetes?</strong> Không có đối tượng User. Danh tính nằm trong chứng chỉ client (CN = tên, O = nhóm) hoặc token; muốn cấp quyền thì tạo danh tính đó rồi gắn Role bằng RoleBinding.</td><td>Hỏi tiếp: "Vậy RBAC dựa vào đâu để biết ai là ai?" — vào tên/nhóm mà bước xác thực rút ra. Lỗi hay gặp: nói "dùng <code>kubectl create user</code>" (không có lệnh đó).</td></tr>
<tr><td>Intern / fresher</td><td><strong>Kiểm một người có quyền xoá Pod trong namespace dev hay không?</strong> <code>kubectl auth can-i delete pods -n dev --as &lt;tên&gt; --as-group &lt;nhóm&gt;</code>.</td><td>Hỏi tiếp: "Nếu quên <code>--as-group</code> thì sao?" — binding theo nhóm không khớp nên có thể ra <code>no</code> sai. Lỗi: tin kết quả thiếu nhóm.</td></tr>
<tr><td>1–2 năm</td><td><strong>Quy trình cấp kubeconfig cho một đồng nghiệp mới?</strong> Họ tự sinh khoá + CSR; tôi soát CN/O/usages/hạn, <code>approve</code>, lấy chứng chỉ, gửi lại cùng CA và địa chỉ cụm; họ ghép kubeconfig; tôi gắn RoleBinding và kiểm <code>can-i</code>.</td><td>Hỏi tiếp: "Vì sao để họ tự sinh khoá?" — khoá riêng không rời máy họ, admin chỉ thấy dữ liệu công khai. Lỗi: sinh khoá hộ rồi gửi qua chat.</td></tr>
<tr><td>2–3 năm</td><td><strong>Một nhân viên nghỉ việc, bạn làm gì với kubeconfig của họ?</strong> Chứng chỉ không thu hồi được; tôi gỡ mọi binding nhắc đến họ/nhóm (cả ClusterRoleBinding), khoá SSO nếu có; chứng chỉ còn đến ngày hết hạn nhưng không còn quyền.</td><td>Hỏi tiếp: "Làm sao giảm rủi ro từ đầu?" — cấp hạn ngắn, quyền hẹp, theo nhóm. Lỗi: chỉ xoá RoleBinding một namespace và để sót binding cấp cụm.</td></tr>
<tr><td>3+ năm</td><td><strong>Vì sao một công ty lớn không cấp chứng chỉ riêng cho từng kỹ sư?</strong> Không có thu hồi, quản lý hạn thủ công, khó kiểm toán; họ dùng OIDC/SSO để vòng đời tài khoản nằm ở hệ thống danh tính trung tâm, CSR giữ cho lối khẩn cấp hoặc cụm nhỏ.</td><td>Hỏi tiếp: "Quyền duyệt CSR nguy hiểm ở đâu?" — duyệt = tạo gần như mọi danh tính, kể cả nhóm đã gắn cluster-admin như <code>kubeadm:cluster-admins</code> (mặc định chỉ <code>system:masters</code> bị chặn); phải kiểm CN/O. Lỗi: quên rằng người duyệt phải khác người xin.</td></tr>
</tbody></table>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Trước đó: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 PKI</a> (CN/O, admin.conf) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 gia hạn</a> (kubelet dùng CSR).</li>
<li>Tiếp theo: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 RBAC cho quản trị viên</a> (ClusterRole gộp, token service account, lối vào khẩn cấp) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5 audit log</a> (thấy ai đã làm gì bằng danh tính vừa cấp).</li>
<li>Bài tổng kết chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">5.6 Lab + Mốc dự án 5</a> — "kubeconfig cho hai người dùng qua CSR" nằm ở đó.</li>
<li>RBAC mức ứng dụng: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">kubernetes 8.1</a> (đang soạn). Nền TLS và CA: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">netdev 6.3</a>. Lộ trình: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash chay/cka-5-3-nguoi-dung-csr/chay-het.sh</code> rồi đọc <code>03-duyet-csr.txt</code>. Thêm một đơn thứ bảy vào <code>03-duyet-csr.mjs</code> (ví dụ <code>/CN=minh/O=labflow-dev,O=labflow-ops</code> — hai nhóm) và đoán trước kết quả.</li>
<li>Trên cụm kind/kubeadm của bạn làm trọn mục 11: tạo kubeconfig cho <code>cuong</code>, kiểm <code>can-i</code> ba chiều.</li>
<li>Tạo người thứ hai tên <code>mai</code> cùng nhóm <code>labflow-dev</code>. Không sửa binding nào — kiểm <code>mai</code> có đúng quyền của nhóm.</li>
<li>Offboarding: gỡ tất cả binding nhắc <code>labflow-dev</code>, kiểm <code>kubectl --kubeconfig cuong.kubeconfig get pods</code> bị <code>Forbidden</code>, và <code>kubectl --kubeconfig cuong.kubeconfig auth whoami</code> vẫn nói <code>cuong</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn giải thích bằng lời vì sao <code>mai</code> có quyền ngay mà không sửa binding, và vì sao <code>cuong</code> sau offboarding vẫn "đăng nhập được".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSR (Certificate Signing Request — đơn xin ký chứng chỉ)</span><span class="v">Chứa khoá công khai + tên (CN) + nhóm (O) + chữ ký của người xin; không chứa khoá riêng.</span></div>
  <div class="kv"><span class="k">signer (bên ký)</span><span class="v">Thành phần ký chứng chỉ theo loại đơn; loại đăng nhập là <code>kubernetes.io/kube-apiserver-client</code>.</span></div>
  <div class="kv"><span class="k">approve / deny (duyệt / từ chối)</span><span class="v">Bước con người xác nhận CSR; cần quyền RBAC riêng trên <code>signers</code> và <code>certificatesigningrequests/approval</code>.</span></div>
  <div class="kv"><span class="k">kubeconfig / context (tệp kết nối / bộ ba cụm-người-namespace)</span><span class="v">Tệp YAML gồm clusters, users, contexts và current-context.</span></div>
  <div class="kv"><span class="k">RoleBinding / ClusterRoleBinding (gắn quyền)</span><span class="v">Nối Role/ClusterRole với User, Group hoặc ServiceAccount; trong một namespace hoặc toàn cụm.</span></div>
  <div class="kv"><span class="k">impersonation (mạo danh có phép — <code>--as</code>)</span><span class="v">Admin giả làm user/nhóm khác để thử quyền; nhớ thêm <code>--as-group</code>.</span></div>
  <div class="kv"><span class="k">auth can-i (hỏi "được làm không")</span><span class="v">Lệnh hỏi cụm một hành động có được phép không; <code>--list</code> liệt kê toàn bộ.</span></div>
  <div class="kv"><span class="k">offboarding (gỡ quyền khi nghỉ)</span><span class="v">Gỡ mọi binding; chứng chỉ không thu hồi được nên còn sống đến hết hạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kubernetes không có đối tượng User: danh tính là chữ trong chứng chỉ/token (CN = tên, O = nhóm); quyền nằm ở RBAC.</li>
<li>Cấp quyền cho người bằng CSR: người xin tự giữ khoá riêng, admin duyệt rồi cụm ký — duyệt là tạo danh tính nên phải soát từng ký tự CN/O.</li>
<li>Ghép kubeconfig bằng <code>kubectl config set-*</code>; một cụm một tệp, in <code>current-context</code> trước lệnh nguy hiểm.</li>
<li>Gắn quyền vào nhóm bằng RoleBinding rồi kiểm bằng <code>auth can-i</code> — nhớ <code>--as-group</code> khi mạo danh.</li>
<li>Chứng chỉ client không thu hồi được: giữ hạn ngắn và gỡ MỌI binding (cả cấp cụm) khi người rời đi.</li>
<li>Chứng chỉ riêng từng người hợp với cụm nhỏ/lab; ở quy mô lớn thường dùng OIDC/SSO.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">Nguồn chính của bài: các signer có sẵn, usages, expirationSeconds, quyền duyệt (approve) và quy trình ký.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Role, ClusterRole, binding, cờ escalate/bind và các quyền mặc định — tra khi viết quyền cho người.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">Chứng chỉ client, token, OIDC; vì sao Kubernetes không có đối tượng User; nhóm system:authenticated.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">Organizing Cluster Access Using kubeconfig Files</span><span class="lc-sub">Quy tắc ghép nhiều tệp kubeconfig qua KUBECONFIG và cách kubectl chọn context.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Có mục tạo kubeconfig cho người dùng thêm (kubeadm kubeconfig user) — cách khác của bài này.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — RBAC for administrators: ClusterRoles, aggregation, service account tokens and break-glass access|||5.4 — RBAC cho quản trị viên: ClusterRole, gộp quyền, token service account và lối vào khẩn cấp",
      slug: "cka-5-4-rbac-quan-tri",
      type: "LESSON",
      isFreePreview: true,
      description: "RBAC dưới góc nhìn quản trị cụm: ClusterRole và hai kiểu binding, ClusterRole gộp (aggregation), token service account có hạn và ràng buộc đối tượng, tìm ai thật sự là cluster-admin (kể cả đường vòng) và thiết kế lối vào khẩn cấp có audit — kèm openssl, kubectl client, jq và mô phỏng Node chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 5.4 — RBAC for admins: ClusterRoles, aggregation, service account tokens, break-glass|||5.4 — RBAC cho quản trị viên: ClusterRole, gộp quyền, token service account, lối khẩn cấp
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · RBAC for administrators</span>
<h2>The cluster's top permission must sit with a few named people, every robot holds only a short-lived token, and the emergency key must leave a trail each time it is used</h2>
<p class="lead">Lesson 5.3 gave access to <em>one person</em>. This lesson looks at RBAC (Role-Based Access Control) through the eyes of whoever is <em>responsible for the whole cluster</em>: how to use <code>ClusterRole</code> neatly, how <strong>aggregation</strong> lets permissions grow with the cluster, why a <code>ServiceAccount</code> token (an account for processes, not people) now expires, who really is <code>cluster-admin</code> — including the side doors — and how <strong>break-glass access</strong> is designed and recorded.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-4-rbac-quan-tri/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-4-rbac-quan-tri/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">lesson 5.3</a>: Kubernetes has no User object — an identity is text in a certificate or token (<code>CN</code> = name, <code>O</code> = group); <code>Role</code> + <code>RoleBinding</code> attach permissions to that name/group; check with <code>kubectl auth can-i</code> (remember <code>--as-group</code>); RBAC only <em>adds</em> permissions, there is no "deny" rule. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a>: <code>admin.conf</code> and <code>super-admin.conf</code> are the two master keys, and the <code>sa.key</code>/<code>sa.pub</code> pair is used for ServiceAccount tokens. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a>: a request goes through <em>authentication → authorization → admission → etcd</em>.</p></div>
<p>Application-level RBAC — what permissions your own Pod needs — will be taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">the kubernetes course, lesson 8.1</a> (still being written), so this lesson explains what it uses. The <a href="/courses/cloud-container-security">cloud-container-security</a> course will cover RBAC auditing in depth in lesson 7.3 (also being written). "RBAC inside a web app" — user roles in an Express app — is a different thing; see <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">authentication, lesson 9.2</a> (optional reading).</p>
<p>Picture the building from lesson 5.3: the front desk only looks at the badge, and "which rooms this badge opens" is written on a separate permissions board. Today we add four things to that building: (1) a <strong>shared permissions sheet</strong> for the whole building (<code>ClusterRole</code>); (2) a <strong>self-growing permissions sheet</strong> — add a new room and the sheet writes itself longer (aggregation); (3) a <strong>temporary badge for robots</strong> that expires on its own after minutes or hours (ServiceAccount token); (4) an <strong>emergency key in a safe</strong> — it opens every door, but every time it comes out someone signs the logbook.</p>

<h3>2. Role, ClusterRole and the two kinds of binding — a four-cell map</h3>
<p>RBAC has four objects: <code>Role</code> and <code>RoleBinding</code> (inside one namespace), <code>ClusterRole</code> and <code>ClusterRoleBinding</code> (cluster-wide). What confuses newcomers: <strong>a ClusterRole does not mean "permission over the whole cluster"</strong>. A ClusterRole is only a <em>set of rules not tied to any namespace</em>. How far the permission reaches is decided by the <em>binding</em>.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Role + RoleBinding (same namespace)</div><div class="lz-nsub">Rules and scope are both inside one namespace. Compact, but every namespace must copy the rules.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ClusterRole + RoleBinding</div><div class="lz-nsub">Write the rules <em>once</em>; each namespace attaches them with its own RoleBinding — the permission only works inside the binding's namespace. This is how the built-in <code>view</code>/<code>edit</code>/<code>admin</code> are used.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ClusterRole + ClusterRoleBinding</div><div class="lz-nsub">Permission in <em>every</em> namespace, present and future. It is also the ONLY way to grant access to cluster-scoped resources (<code>nodes</code>, <code>persistentvolumes</code>, <code>namespaces</code>) and to non-resource URLs (<code>/healthz</code>…).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Role + ClusterRoleBinding</div><div class="lz-nsub">Does not exist: a ClusterRoleBinding can only point to a ClusterRole.</div></div></div>
</div>
<p>The four built-in "user-facing" ClusterRoles, per the <em>Using RBAC Authorization</em> page on kubernetes.io — you will attach them constantly:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>cluster-admin</code> (full power)</span><span class="v">Every verb on every resource, plus non-resource URLs. Attached with a ClusterRoleBinding = owner of the whole cluster; with a RoleBinding = owner of one namespace.</span></div>
  <div class="kv"><span class="k"><code>admin</code> (namespace administrator)</span><span class="v">Read/write most resources in a namespace, including creating Roles/RoleBindings there. Cannot write the ResourceQuota or the namespace itself.</span></div>
  <div class="kv"><span class="k"><code>edit</code></span><span class="v">Read/write most objects, but <em>cannot</em> view or modify Roles and RoleBindings. It can, however, read Secrets and run Pods as any ServiceAccount in the namespace — so in practice <code>edit</code> can obtain the permissions of every ServiceAccount there.</span></div>
  <div class="kv"><span class="k"><code>view</code></span><span class="v">Read-only on most objects; no Secrets, Roles or RoleBindings.</span></div>
</div>
<p>Two anti-escalation rules every administrator must know (same documentation page): you can only <strong>create or update a Role</strong> that contains permissions you already hold yourself (unless you were granted the <code>escalate</code> verb), and you can only <strong>create a binding</strong> to a role if you already have all the permissions in it (unless you have the <code>bind</code> verb on that role). That is why someone who merely may "create RoleBindings" cannot crown themselves admin. The <code>escalate</code>/<code>bind</code> verbs appear in the "dangerous permissions" list in section 5.</p>

<h3>3. Aggregated ClusterRoles — letting permissions grow with the cluster</h3>
<p><strong>The problem:</strong> you have a role <code>labflow-ops</code> for the operations team. Today it needs to view Pods, tomorrow Events, next week you install an operator with a CRD (CustomResourceDefinition — a custom object type) and the team needs to view that too. Editing one giant role by hand each time is error-prone and hard to review. <strong>Kubernetes' answer:</strong> split the role into small <em>pieces</em>, each carrying a label; an "aggregated" ClusterRole declares an <code>aggregationRule</code> — "collect the rules of every ClusterRole with this label".</p>
<pre><code class="language-yaml"># ClusterRole gộp (aggregated): phần "rules" KHÔNG viết tay — control plane điền từ mọi ClusterRole có nhãn khớp selector.
# (Nhãn dùng tên miền ví dụ labflow.example để không đụng nhãn thật của ai.)
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops
aggregationRule:
  clusterRoleSelectors:
  - matchLabels:
      labflow.example/aggregate-to-ops: "true"
rules: []
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-pods
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-nodes
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: [""]
  resources: ["nodes"]
  verbs: ["get", "list", "watch", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-events
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: ["", "events.k8s.io"]
  resources: ["events"]
  verbs: ["get", "list", "watch"]
---
# Một ClusterRole khác KHÔNG có nhãn nào khớp -&gt; không bị gộp vào đâu cả.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-secrets-khong-gop
rules:
- apiGroups: [""]
  resources: ["secrets"]
  verbs: ["get", "list"]</code></pre>
<p>The control plane runs a loop (a controller in kube-controller-manager — lesson 1.4) that keeps watching ClusterRoles that have an <code>aggregationRule</code>, finds every ClusterRole whose labels match any selector, and <strong>overwrites the <code>rules</code> field</strong> with the collected rules. That is why <code>rules: []</code> above is left empty.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You create/delete a piece</span><span class="lz-d">A small ClusterRole with the label <code>labflow.example/aggregate-to-ops: "true"</code> — for example one shipped with an operator.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The controller notices</span><span class="lz-d">It sees a ClusterRole with an <code>aggregationRule</code> whose set of matching pieces changed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">It overwrites <code>rules</code></span><span class="lz-d">The rules of every matching piece are joined and written into the aggregated ClusterRole.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Bindings stay untouched</span><span class="lz-d">The ClusterRoleBinding still points to the name <code>labflow-ops</code>; whoever is in that group gets the new rules automatically.</span></div>
</div>
<p>The part below is a <strong>Node simulation</strong> that reads the YAML above. It keeps the rules of the RBAC documentation (section <em>Aggregated ClusterRoles</em>: the rules of every ClusterRole matching a selector are combined; hand-written rules in an aggregated role are overwritten) and <strong>skips</strong> the real controller, de-duplication and rule ordering:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (Aggregated ClusterRoles)

A. Ban đầu: ba mảnh có nhãn labflow.example/aggregate-to-ops
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)

   (và khung "view" dựng trong chương trình chưa nhận mảnh nào)
  ClusterRole view: gộp từ [] → 0 luật

B. Cài operator mới: thêm ClusterRole labflow-bookings-view (nhãn cho ops VÀ cho view)
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events, labflow-bookings-view] → 4 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

   "view" có sẵn tự dài thêm quyền xem CRD mới
  ClusterRole view: gộp từ [labflow-bookings-view] → 1 luật
    - get,list,watch bookings (nhóm API: labflow.example)</div>
<p>Look at section B: the new operator ships a small ClusterRole with <em>two labels</em> — one for your <code>labflow-ops</code>, one for <code>rbac.authorization.k8s.io/aggregate-to-view</code>. The second label is the real mechanism the RBAC documentation uses: the built-in <code>view</code>, <code>edit</code> and <code>admin</code> are all aggregated ClusterRoles (selectors like <code>aggregate-to-view</code>, <code>aggregate-to-edit</code>, <code>aggregate-to-admin</code>). So an operator only has to publish one small labelled ClusterRole and users of the built-in <code>view</code>/<code>edit</code> automatically see the new CRD — nobody edits the cluster's roles. (<code>cluster-admin</code> is not aggregated: it is already <code>*</code>.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>rules</code> of an aggregated ClusterRole by hand.</strong> Per the RBAC documentation, the control plane overwrites anything you put in <code>rules</code> of an aggregated ClusterRole; to change or add rules you must edit the ClusterRole <em>pieces</em> that are selected. Section C of the simulation shows it: even if someone types <code>* * *</code>, after the next aggregation pass the result is only the pieces' rules. Do not conclude that overwriting makes it perfectly safe, though — read "The attacker's corner" below about who may attach labels.</p></div>
<div class="out">C. Ai đó sửa tay rules của labflow-ops thành "* * *" (get,list,... mọi thứ). Sau vòng gộp kế tiếp, rules được tính lại từ các mảnh:

   (kết quả sau khi control plane gộp lại)
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events, labflow-bookings-view] → 4 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

D. Xoá mảnh labflow-ops-nodes — quyền nodes biến mất khỏi bản gộp
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-events, labflow-bookings-view] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

E. Mảnh labflow-ops-events bị gắn nhãn sai giá trị ("tru" thay vì "true") — mảnh đó KHÔNG được gộp
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-bookings-view] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch bookings (nhóm API: labflow.example)</div>
<p>Sections D and E are two typical operations bugs: delete a piece and its permission vanishes from the aggregate (users suddenly get <code>Forbidden</code> though no binding changed); mistype a label value (<code>"tru"</code>) and that piece is silently not aggregated. When a permission "disappears by itself", first run <code>kubectl get clusterrole &lt;name&gt; -o yaml</code> to see the aggregated <code>rules</code>, then <code>kubectl get clusterrole -l labflow.example/aggregate-to-ops=true</code> to see which pieces are selected.</p>
<p>The imperative command (exam style) has an <code>--aggregation-rule</code> flag that builds the skeleton of an aggregated role. The output below is from <code>kubectl</code> v1.34.1 really run on the authoring machine, <strong>client-side only</strong> (no cluster needed), together with the commands that bind <code>view</code> to a ServiceAccount and <code>cluster-admin</code> to a group:</p>
<div class="out">$ kubectl create serviceaccount ci -n build --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: build

$ kubectl create rolebinding ci-view --clusterrole=view --serviceaccount=build:ci -n build --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-view
  namespace: build
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: ci
  namespace: build

$ kubectl create clusterrolebinding labflow-admins --clusterrole=cluster-admin --group=labflow-admins --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-admins
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-admins

$ kubectl create clusterrole labflow-ops --aggregation-rule="labflow.example/aggregate-to-ops=true" --dry-run=client -o yaml
aggregationRule:
  clusterRoleSelectors:
  - matchLabels:
      labflow.example/aggregate-to-ops: "true"
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops
rules: null</div>
<div class="callout warn"><p><strong>Worth knowing:</strong> <code>kubectl create role/clusterrole --verb=… --resource=…</code> must ask the cluster for the resource list, so it does not run on the authoring machine (no cluster); that is why this lesson's Role/ClusterRole files are hand-written. On your cluster the command works normally.</p></div>

<h3>4. ServiceAccount tokens: from a "forever ticket" to a "dated ticket"</h3>
<p>A <strong>ServiceAccount</strong> is the identity of a <em>process</em> running in a Pod (a CI pipeline, an operator, an app calling the cluster API). The user name RBAC sees always has the form <code>system:serviceaccount:&lt;namespace&gt;:&lt;name&gt;</code>, and its groups are <code>system:serviceaccounts</code>, <code>system:serviceaccounts:&lt;namespace&gt;</code> and <code>system:authenticated</code> (the <em>Service Accounts</em> page). Unlike a human, a ServiceAccount is a real object in the cluster (you <code>kubectl create serviceaccount</code>).</p>
<p>What an administrator must grasp is that <strong>its token changed nature</strong>:</p>
<table>
<thead><tr><th></th><th>Legacy token (Secret)</th><th>Bound token — today</th></tr></thead>
<tbody>
<tr><td>Where it lives</td><td>A <code>kubernetes.io/service-account-token</code> Secret generated automatically for each ServiceAccount and mounted into every Pod</td><td>Issued through the <strong>TokenRequest API</strong>; the kubelet mounts it into the Pod via a <em>projected volume</em>; or you request one with <code>kubectl create token</code></td></tr>
<tr><td>Lifetime</td><td>None — lives until the Secret/ServiceAccount is deleted</td><td>Has <code>exp</code>; the kubelet fetches a fresh token before it expires</td></tr>
<tr><td>Scope</td><td>Works against the API server, whichever object it came from</td><td>Has <code>aud</code> (audience — "who this token is for"); can be bound to a Pod/Secret/Node — when that object is deleted the token stops working</td></tr>
<tr><td>If it leaks</td><td>Whoever holds it can use it forever</td><td>Usable only until <code>exp</code> — a narrow damage window</td></tr>
</tbody></table>
<p>Version milestones (per the documentation): Pod-bound tokens via a projected volume are the default since Kubernetes 1.22; since 1.24 the cluster <strong>no longer auto-generates a token Secret</strong> for new ServiceAccounts. You can still create a Secret of type <code>kubernetes.io/service-account-token</code> yourself (the lesson's <code>sa-token-dai-han-XAU.yaml</code>) — the documentation treats it as a last resort because the token never expires.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The kubelet asks for a token</span><span class="lz-d">The Pod declares a <code>serviceAccountToken</code> volume (audience, <code>expirationSeconds</code>, file path). The kubelet calls the TokenRequest API.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The API server signs</span><span class="lz-d">It signs a JWT with the private key <code>sa.key</code> (lesson 5.1), containing <code>sub</code>, <code>aud</code>, <code>exp</code>, the Pod name…</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The app reads a file</span><span class="lz-d">The process reads the token from the file and sends it in the header <code>Authorization: Bearer …</code>. The kubelet refreshes the file as the token nears expiry.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The API server checks</span><span class="lz-d">Signature (public key <code>sa.pub</code>) → audience → expiry → bound object still exists → only then RBAC.</span></div>
</div>
<p>The manifest below is a CI Pod that reads its token through a projected volume, plus the ServiceAccount, a narrow Role and the RoleBinding. Note the two <code>automountServiceAccountToken: false</code> lines: they switch off the automatic default token, then mount exactly the one you need, with the audience and lifetime you choose. (The <code>expirationSeconds</code> field has a minimum of 600 per the projected-volume documentation.)</p>
<pre><code class="language-yaml"># ServiceAccount cho pipeline CI + Role hẹp + Pod đọc token có hạn qua projected volume.
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: build
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ci-deployer
  namespace: build
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: build
subjects:
- kind: ServiceAccount
  name: ci
  namespace: build
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ci-deployer
---
apiVersion: v1
kind: Pod
metadata:
  name: ci-runner
  namespace: build
spec:
  serviceAccountName: ci
  automountServiceAccountToken: false
  containers:
  - name: runner
    image: busybox:1.36
    command: ["sleep", "3600"]
    volumeMounts:
    - name: ci-token
      mountPath: /var/run/secrets/tokens
      readOnly: true
  volumes:
  - name: ci-token
    projected:
      sources:
      - serviceAccountToken:
          path: ci-token
          audience: https://kubernetes.default.svc.cluster.local
          expirationSeconds: 3600</code></pre>
<p>To <em>see</em> "has an expiry" without a cluster, the lesson builds an RSA key with <code>openssl</code>, <strong>signs a sample JWT</strong> in the claim layout of the documentation, and checks it as the API server would: signature → audience → expiry. It is a <em>sample token signed by the lesson</em>, not a real cluster token (the <code>uid</code> values are made-up strings); a real API server also checks that the bound object still exists, which this simulation skips. Measured on the authoring machine (macOS arm64, Node 26.8.1) — the timestamps are from that one run:</p>
<div class="out">THẬT (openssl + node:crypto) cho khoá/chữ ký; claims là MẪU theo dạng tài liệu — không phải token của cụm thật
Manifest sa-ci-token.yaml (Pod ci-runner): projected token path=ci-token audience=https://kubernetes.default.svc.cluster.local expirationSeconds=3600

Payload của token mẫu (dòng chính):
  iss: "https://kubernetes.default.svc.cluster.local"
  sub: "system:serviceaccount:build:ci"
  aud: ["https://kubernetes.default.svc.cluster.local"]
  iat→exp: 2026-12-10T08:22:27.000Z → 2026-12-10T09:22:27.000Z (3600 giây)
  kubernetes.io: {"namespace":"build","serviceaccount":{"name":"ci","uid":"uid-mau-sa-0001"},"pod":{"name":"ci-runner","uid":"uid-mau-pod-0001"}}

Kiểm token như apiserver:
  1. token còn hạn, đúng audience ........ CHẤP NHẬN — còn 3600 giây (60 phút)
  2. cùng token, audience khác (api.example)  TỪ CHỐI — audience không khớp (token dành cho ["https://kubernetes.default.svc.cluster.local"])
  3. token đã quá hạn 1 giờ .............. TỪ CHỐI — đã hết hạn 3600 giây trước
  4. sửa sub thành kube-system:admin ..... TỪ CHỐI — chữ ký sai (khoá không phải sa.pub / nội dung bị sửa)
  5. ký bằng khoá của kẻ lạ ............... TỪ CHỐI — chữ ký sai (khoá không phải sa.pub / nội dung bị sửa)
  6. kiểu "token cũ" không có exp ........ CHẤP NHẬN — nhưng token KHÔNG có "exp": không bao giờ hết hạn (kiểu token cũ)

Tên người dùng và nhóm mà RBAC thấy từ token mẫu (theo trang Service Accounts / Authentication):
  username = system:serviceaccount:build:ci
  groups   = system:serviceaccounts, system:serviceaccounts:build, system:authenticated</div>
<p>The six checks tell six stories: (1) a good token gets in; (2) a wrong audience is rejected even with a valid signature (a token given to service A cannot be used on B); (3) expired means useless; (4) editing <code>sub</code> to an admin breaks the signature; (5) a foreign key breaks the signature; (6) a token <em>without</em> <code>exp</code> still gets in — forever — which is exactly why permanent tokens are dangerous.</p>
<p>Decoding the payload of a real token on your cluster is something you should do right away. The <code>jq</code> command below really ran on the authoring machine against demo 03's sample token (remember the input is a sample token):</p>
<div class="out"># giải mã payload token mẫu của demo 03 bằng jq (cách bạn làm với token thật):
$ jq -R 'split(".")[1] | @base64d | fromjson | {sub, aud, exp}' token.txt
{
  "sub": "system:serviceaccount:build:ci",
  "aud": [
    "https://kubernetes.default.svc.cluster.local"
  ],
  "exp": 1796894547
}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the token expires, so it is safe" is an unchecked assumption.</strong> The lifetime of the token auto-mounted into a Pod is decided by the API server configuration, and on a default kubeadm cluster it is much longer than many people expect. The kubelet asks for the Pod's token with a default lifetime of <strong>3607 seconds</strong> (a little over an hour); but the API server flag <code>--service-account-extend-token-expiration</code> (default <code>true</code>) raises this kind of auto-mounted token to about <strong>1 year</strong>, so <code>exp − iat</code> is typically around 31.5 million seconds, not 3607. The kubelet still refreshes the token file after about 80% of the lifetime <em>it asked for</em> (so the file inside the Pod changes often), but an old copy that leaks stays usable for almost a year. By contrast, a token from <code>kubectl create token --duration=10m</code>, or from a projected volume that sets <code>expirationSeconds: 3600</code> explicitly (like <code>sa-ci-token.yaml</code>), lives exactly as long as requested. Do not guess: take a token on your cluster, decode it with the jq command above and compute <code>exp − iat</code> yourself. That number is the real lifetime on <em>your</em> cluster (the <code>kubectl create token</code> help also says: without <code>--duration</code>, "the lifetime will be determined by the server automatically", and the server may return a longer or shorter one).</p></div>

<h3>5. Who is cluster-admin? — four layers, not only the one in plain sight</h3>
<p>"Who is cluster-admin?" sounds like one <code>get</code> command. In reality cluster-wide power has four layers, and an attacker (or an accident) uses the layer you are <em>not</em> looking at:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — direct</span><span class="lz-v">A binding with <code>roleRef: cluster-admin</code>. Easy to find with <code>kubectl get clusterrolebindings,rolebindings -A -o json | jq</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — equivalent</span><span class="lz-v">A ClusterRole with a harmless name whose rules are <code>*</code> on <code>*</code> with every verb — it does the job of cluster-admin without carrying the name.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — self-escalation</span><span class="lz-v">The verbs <code>escalate</code>, <code>bind</code>, <code>impersonate</code>; the right to approve CSRs; the right to create ServiceAccount tokens — taking or creating higher permissions for oneself.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — side doors</span><span class="lz-v">Reading Secrets cluster-wide (to harvest tokens), creating Pods (mounting the namespace's Secrets/ServiceAccounts into a Pod you control), <code>pods/exec</code>.</span></div>
</div>
<p>The actions in layers 3–4 appear in the <em>Privilege escalation risks</em> section of the <em>Role Based Access Control Good Practices</em> page on kubernetes.io. Two demos follow. First layer 1 with <code>jq</code> — exactly the command you will use on a real cluster, but run on the <strong>sample export</strong> <code>bindings-cum-mau.yaml</code> (written by this lesson, not a real cluster; converted to the JSON "List" shape that <code>kubectl get -o json</code> returns):</p>
<div class="out"># bản xuất MẪU (không phải cụm thật): ClusterRoleBinding nào trỏ ClusterRole cluster-admin, và chủ thể là ai
$ kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name as $b | .subjects[]? | [$b, .kind, ((.namespace // "-") + "/" + .name)] | @tsv'
cluster-admin           Group           -/system:masters
kubeadm:cluster-admins  Group           -/kubeadm:cluster-admins
labflow-admins          Group           -/labflow-admins
ci-tam-thoi             ServiceAccount  build/ci
default-sa-admin        ServiceAccount  kube-system/default

$ kubectl get rolebindings -A -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.namespace, .metadata.name, (.subjects[]? | .kind + ":" + .name)] | @tsv'
staging  tiller-cu  ServiceAccount:tiller</div>
<p>Read the first five lines carefully: <code>system:masters</code> (default), <code>kubeadm:cluster-admins</code> (created by kubeadm — lesson 5.1), a team admin group, then two <strong>frightening</strong> lines: a "temporary" ServiceAccount <code>build/ci</code> with cluster-admin and the <code>default</code> ServiceAccount of <code>kube-system</code> likewise. The RoleBinding in <code>staging</code> (<code>tiller-cu</code>) is cluster-admin <em>inside one namespace</em> — narrower, but still wide.</p>
<p>Now all four layers with a <strong>home-made scanner</strong> (not a Kubernetes tool). It reads the same sample export and skips aggregation, the default <code>system:*</code> groups, the Node authorizer and webhooks; its list of dangerous permissions comes from the good-practices page above:</p>
<div class="out">BỘ QUÉT tự viết — danh sách quyền nguy hiểm theo kubernetes.io/docs/concepts/security/rbac-good-practices/ ; dữ liệu là bản xuất MẪU, không phải cụm thật

Group:system:masters  [TOÀN CỤM]
  qua cluster-admin → cluster-admin
  - cluster-admin TRỰC TIẾP

Group:kubeadm:cluster-admins  [TOÀN CỤM]
  qua kubeadm:cluster-admins → cluster-admin
  - cluster-admin TRỰC TIẾP

Group:labflow-admins  [TOÀN CỤM]
  qua labflow-admins → cluster-admin
  - cluster-admin TRỰC TIẾP

…
User:tester  [TOÀN CỤM]
  qua tester-legacy → legacy-all
  - TƯƠNG ĐƯƠNG cluster-admin (* * *)

Group:labflow-platform  [TOÀN CỤM]
  qua platform-role-manager → role-manager
  - TỰ NÂNG QUYỀN: động từ escalate
  - TỰ NÂNG QUYỀN: động từ bind

User:bot-sre  [TOÀN CỤM]
  qua bot-sre-impersonate → impersonator
  - TỰ NÂNG QUYỀN: động từ impersonate

Group:labflow-security  [TOÀN CỤM]
  qua security-csr → csr-signer-approver
  - TỰ NÂNG QUYỀN: duyệt CSR (tạo danh tính)

ServiceAccount:ops/reporter  [TOÀN CỤM]
  qua reporter-secrets → secret-reader-all
  - ĐƯỜNG VÒNG: đọc Secret

Group:labflow-dev  [TOÀN CỤM]
  qua dev-pod-maker → pod-maker
  - ĐƯỜNG VÒNG: tạo Pod (gắn Secret/SA của namespace)
  - ĐƯỜNG VÒNG: exec vào Pod

Không cờ nào: Group:labflow-viewers

Tổng: 13 chủ thể, 12 có cờ — trực tiếp 6, tương đương 1, tự nâng quyền 3, đường vòng 2 (một chủ thể có thể nằm ở nhiều loại).</div>
<p>Reading the result: only <code>labflow-viewers</code> is clean. The <code>labflow-dev</code> group thinks it only "creates Pods", but that is a side door to every Secret/ServiceAccount in the namespace where the Pod runs; <code>labflow-platform</code> holds <code>escalate</code>+<code>bind</code>, so it can crown itself with any role; <code>bot-sre</code> can impersonate anyone. This is exactly the kind of finding that lab 5.6 and the periodic access review at companies aim at.</p>
<div class="callout ok"><p><strong>Two on-the-spot lookups</strong> (for learners on a kind/kubeadm cluster): <code>kubectl auth whoami</code> (who am I — the cluster returns the identity and groups the API server extracted) and <code>kubectl auth can-i --list</code> (what can I do). For the <em>reverse</em> question — "who can do verb X on resource Y?" — kubectl has no built-in command; people use a community plugin (the "who-can" kind) or walk the JSON as above. Read a plugin's source before installing it on a machine with high privileges.</p></div>

<h3>6. Break-glass access: design and record-keeping</h3>
<p>The name comes from the "break glass in case of emergency" fire alarm: normally sealed, and when it is broken everyone knows. <strong>Break-glass</strong> is a <em>planned</em> way for one person to obtain full power during an incident without leaving full power with anyone day to day. A kubeadm cluster already has two "glasses" (lesson 5.1): <code>admin.conf</code> (group <code>kubeadm:cluster-admins</code>, revocable by deleting the ClusterRoleBinding — this split exists only since kubeadm 1.29; on a cluster created with an older version, <code>admin.conf</code> is also in <code>system:masters</code> and cannot be revoked with a binding) and <code>super-admin.conf</code> (group <code>system:masters</code>, which does <em>not</em> go through authorization, so you cannot revoke it with a binding). Both files sit on the control-plane machine; whoever gets root there gets the key. So <strong>root SSH to a control-plane node is itself a form of cluster-admin</strong> and must be controlled accordingly.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">An incident + a ticket</span><span class="lz-d">Record who asks, why normal RBAC is not enough, and what is planned.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The requester makes a CSR</span><span class="lz-d">CN by pattern <code>bg-DateMonthYear-name</code>, O = <code>labflow-breakglass</code>, <code>expirationSeconds: 3600</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A second person approves</span><span class="lz-d">Check CN/O/lifetime against a checklist (simulated below), then <code>kubectl certificate approve</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Work, with someone watching</span><span class="lz-d">Every command goes through the audit log (lesson 5.5) under the name <code>bg-…</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Expiry + report</span><span class="lz-d">The certificate expires after one hour; within the agreed deadline (the lesson's example: 48 hours) write a report matching the audit log to the ticket.</span></div>
</div>
<p>The key design point: a ClusterRoleBinding to <code>cluster-admin</code> is created <em>in advance</em> for a group that <strong>nobody</strong> belongs to in normal times (the file <code>breakglass.yaml</code>). To belong, you need a certificate with <code>O=labflow-breakglass</code> — obtainable only through an approved, short-lived CSR.</p>
<pre><code class="language-yaml"># Lối vào khẩn cấp: nhóm labflow-breakglass được gắn cluster-admin TRƯỚC, nhưng KHÔNG AI thuộc nhóm đó lúc bình thường.
# Lúc sự cố mới cấp một chứng chỉ ngắn hạn có O=labflow-breakglass (CSR, hạn 1 giờ) — xem 07-breakglass-csr.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-breakglass
  annotations:
    labflow.example/muc-dich: "lối vào khẩn cấp; mỗi lần dùng phải có ticket và báo cáo sau sự cố"
subjects:
- kind: Group
  name: labflow-breakglass
  apiGroup: rbac.authorization.k8s.io
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin</code></pre>
<p>The next demo builds the request for real with <code>openssl</code>, writes a CertificateSigningRequest into <code>csr-breakglass.yaml</code>, reads it back with js-yaml, then runs the <strong>second approver's checklist</strong>. The checklist rules are this lesson's own for the LabFlow cluster (not a Kubernetes rule). The <em>signing</em> step belongs to kube-controller-manager on a real cluster, so this lesson produces no signed certificate:</p>
<div class="out">THẬT (openssl + js-yaml): đã ghi chay/cka-5-4-rbac-quan-tri/csr-breakglass.yaml
  kind=CertificateSigningRequest name=bg-20261210-cuong signerName=kubernetes.io/kube-apiserver-client expirationSeconds=3600 usages=client auth
  chủ thể trong CSR (openssl): O=labflow-breakglass,CN=bg-20261210-cuong

Bộ soát đơn của người duyệt thứ hai (quy tắc do bài tự đặt cho cụm LabFlow):
  [ĐẠT] CN đúng mẫu bg-YYYYMMDD-tên
  [ĐẠT] chỉ MỘT nhóm, đúng labflow-breakglass (không system:masters)
  [ĐẠT] signer là kube-apiserver-client
  [ĐẠT] hạn không quá 3600 giây
  [ĐẠT] usages chỉ gồm client auth
  → có thể &#96;kubectl certificate approve&#96; (sau khi đối chiếu ticket).

Hai đơn xấu để thử bộ soát:
  CN=bg-20261210-cuong,O=system:masters      (xin nhóm system:masters) → TỪ CHỐI
  CN=cuong,O=labflow-breakglass              (CN không theo mẫu bg-…) → TỪ CHỐI</div>
<p><strong>Who may approve, at the RBAC level?</strong> The "second person" cannot be just anyone: approving a CSR needs <em>two</em> separate permissions — <code>update</code> on <code>certificatesigningrequests/approval</code>, and the <code>approve</code> verb on the <code>signers</code> resource with <code>resourceNames</code> set to <code>kubernetes.io/kube-apiserver-client</code> (the signer for client certificates). Add <code>get/list/watch</code> on <code>certificatesigningrequests</code> so the approver can see the requests. The file <code>csr-nguoi-duyet.yaml</code> grants exactly these three rules to the group <code>labflow-csr-approvers</code>; the requester only needs <code>create</code> on CSRs and holds no approval right. Two warnings: (1) <code>approve</code> on the client signer means being able to approve <em>any</em> name and group: a request with <code>O=system:masters</code> is refused already at creation by the built-in CertificateSubjectRestriction admission plugin, but <code>O=kubeadm:cluster-admins</code> or any other group you bound to cluster-admin gets through — the approver is effectively close to cluster-admin, so the step-3 checklist is a real barrier, and this group must be small and separate from the requesters; (2) this is exactly the "approve CSRs" right in layer 3 of section 5.</p>
<pre><code class="language-yaml"># Quyền của NGƯỜI DUYỆT thứ hai (nhóm labflow-csr-approvers): chỉ duyệt đơn chứng chỉ client, không làm gì khác.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-csr-approver
rules:
- apiGroups: ["certificates.k8s.io"]        # thấy được đơn cần duyệt
  resources: ["certificatesigningrequests"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["certificates.k8s.io"]        # quyền 1: ghi vào trạng thái duyệt (kubectl certificate approve)
  resources: ["certificatesigningrequests/approval"]
  verbs: ["update"]
- apiGroups: ["certificates.k8s.io"]        # quyền 2: được duyệt đơn của signer này (và chỉ signer này)
  resources: ["signers"]
  resourceNames: ["kubernetes.io/kube-apiserver-client"]
  verbs: ["approve"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-csr-approvers
subjects:
- kind: Group
  name: labflow-csr-approvers
  apiGroup: rbac.authorization.k8s.io
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-csr-approver</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>super-admin.conf</code> as the everyday emergency door.</strong> It has no issuing step, so there is no "who asked, who approved"; in the audit log you only see <code>kubernetes-super-admin</code>, not who actually typed the command. Keep it for when RBAC itself is broken (say someone deleted every admin binding, or CSRs cannot be signed) — and once used, treat it as an incident that needs a report.</p></div>
<p><strong>How to record it?</strong> Three layers of evidence, because each has blind spots: (1) the <em>ticket</em> — the human reason; (2) the API server <strong>audit log</strong> — each request: <code>user.username</code>, <code>user.groups</code>, <code>verb</code>, <code>objectRef</code>, <code>responseStatus</code> (audit configuration in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a>); (3) the <em>SSH/journal logs of the control-plane machine</em> — who logged in as root to fetch <code>super-admin.conf</code> (how to read them was covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash, lesson 10.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">lesson 9.3</a>). Also set an automatic alert for any event from the group <code>labflow-breakglass</code> or <code>system:masters</code>.</p>
<p>The last demo reads a <strong>sample</strong> audit file (<code>audit-mau.jsonl</code>, 9 lines written by hand in the <code>audit.k8s.io/v1</code> shape — not a real cluster's log) and builds a "post-incident report": every request by an emergency identity, what needs explaining, and a warning about <code>system:masters</code>:</p>
<div class="out">Đọc 9 sự kiện audit MẪU (chay/cka-5-4-rbac-quan-tri/audit-mau.jsonl)

A. Việc làm bởi danh tính khẩn cấp (nhóm labflow-breakglass hoặc system:masters):
  2026-12-09T22:41:10Z  bg-20261209-cuong        get     nodes                              → 200
  2026-12-09T22:43:27Z  bg-20261209-cuong        patch   nodes/worker-2                     → 200  ◀ cần giải trình
  2026-12-09T22:47:52Z  bg-20261209-cuong        get     secrets/prod/db-url                → 200  ◀ cần giải trình
  2026-12-09T22:51:09Z  bg-20261209-cuong        delete  pods/prod/api-7                    → 200  ◀ cần giải trình
  2026-12-10T01:02:44Z  kubernetes-super-admin   create  clusterrolebindings/tmp-admin      → 201  ◀ cần giải trình

B. Gom theo danh tính:
  bg-20261209-cuong: 4 yêu cầu, từ 2026-12-09T22:41:10Z đến 2026-12-09T22:51:09Z, nguồn 10.0.0.8
  kubernetes-super-admin: 1 yêu cầu, từ 2026-12-10T01:02:44Z đến 2026-12-10T01:02:44Z, nguồn 10.0.0.5

C. Yêu cầu bị từ chối (403): 1
  2026-12-08T09:15:41Z  an delete pods/dev/api-0

D. Cảnh báo: 1 yêu cầu bằng system:masters (super-admin.conf) — lối này không có bước cấp phát nên PHẢI đối chiếu với ticket + nhật ký SSH vào máy control plane.</div>
<p>The report answers three questions management asks: <em>who</em> (<code>bg-20261209-cuong</code>), <em>what</em> (patched a node, read a Secret, deleted a prod Pod), <em>when</em> (ten minutes). The last line is where to investigate: someone using <code>super-admin.conf</code> created a ClusterRoleBinding <code>tmp-admin</code> at 01:02 with no CSR before it — match against the ticket and the SSH log.</p>

<h3>7. The attacker's corner — RBAC broken by "convenient" things</h3>
<ul>
<li><strong>A token leaked in CI logs or a Git repo.</strong> A permanent token in a Secret pasted into a pipeline log is a key to the cluster forever; a one-hour token has a narrow damage window. (If the pipeline runs on a platform outside the cluster, see the approach of not storing long-lived secrets in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">github-actions, lesson 6.3</a>.)</li>
<li><strong>Granting <code>cluster-admin</code> "to be quick"</strong>: to the <code>default</code> ServiceAccount, to the group <code>system:serviceaccounts</code> (meaning <em>every</em> Pod), or to a "temporary" pipeline ServiceAccount (exactly the two frightening lines in the output above). Temporary in infrastructure is often permanent.</li>
<li><strong>"Create Pods" is "read Secrets" in disguise.</strong> Whoever can create Pods in a namespace can mount that namespace's Secrets or ServiceAccounts into their own Pod and read them. The <code>edit</code> role is the same (section 2).</li>
<li><strong>Role names lie.</strong> A role called <code>readonly</code> with <code>verbs: ["*"]</code>. Do not trust names — use a scanner or read <code>rules</code>.</li>
<li><strong>The right to edit labels on an existing ClusterRole is the right to edit the aggregated role.</strong> An <code>aggregate-to-…</code> label is a switch: attach it to an existing ClusterRole and its <code>rules</code> flow into every aggregated role that selects that label (and to everyone bound to it); remove the label and the permissions vanish. So anyone holding <code>update</code>/<code>patch</code> on <code>clusterroles</code> must be treated as able to edit the aggregated role, even if they never touch <code>rules</code>. Do not lean on the anti-escalation check to call this safe: it limits the rules they <em>write</em> into <code>rules</code>, not <em>which existing rules get spread to whom</em>. What to do: give <code>patch</code>/<code>update</code> on <code>clusterroles</code> to only a few people; review label changes like <code>rules</code> changes (a pull request in Git) and alert in the audit log on those verbs for <code>clusterroles</code>. Still keep the piece ClusterRoles in Git.</li>
<li><strong>Forgetting to remove access when someone leaves.</strong> Covered in lesson 5.3 (the "Removing access" section): client certificates cannot be revoked, only bindings can be removed.</li>
</ul>
<p><strong>A real incident — Tesla, 2018.</strong> In February 2018 the RedLock research team (CSI) reported that Tesla's Kubernetes administration console was exposed to the Internet without a password; inside one Pod there were access credentials to Tesla's AWS environment, including an S3 bucket holding data such as telemetry. The attackers deployed cryptocurrency-mining software (the Stratum protocol) and kept CPU use low to avoid detection. RedLock reported it through Tesla's bug bounty programme and Tesla fixed it. Source: <a href="https://fortune.com/2018/02/20/tesla-hack-amazon-cloud-cryptocurrency-mining/" target="_blank" rel="noopener">Fortune, 20 Feb 2018</a>, citing RedLock's report. The lesson ties to this section and <em>only</em> to this: do not hand broad power to things that are easy to expose — an admin interface must require authentication, and the Pods/ServiceAccounts running next to it should not hold broad keys. The sources do not describe the RBAC inside Tesla's cluster, so this lesson does not speculate.</p>
<p>For more: the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue gathers Kubernetes incidents told by the teams themselves.</p>

<h3>8. On your own machines — a real command sequence (type 2: the authoring machine has no cluster)</h3>
<p>You need the kind or kubeadm cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>. Go in order and compare each "you should see".</p>
<p><strong>(a) Look at the cluster's built-in aggregated ClusterRoles:</strong></p>
<pre><code class="language-bash">kubectl get clusterrole admin edit view cluster-admin
kubectl get clusterrole view -o yaml | head -30
kubectl get clusterrole -l rbac.authorization.k8s.io/aggregate-to-view=true
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the four ClusterRoles exist; the YAML of <code>view</code> has an <code>aggregationRule.clusterRoleSelectors</code> block whose <code>matchLabels</code> contains <code>rbac.authorization.k8s.io/aggregate-to-view: "true"</code>, and <code>rules</code> already filled with many rules; the third command lists some piece ClusterRoles (names usually starting with <code>system:aggregate-to-view</code>). <strong>Done when:</strong> you can point to one piece and say where its rules ended up in <code>view</code>.</p></div>
<p><strong>(b) Create this lesson's aggregated role and try adding pieces:</strong></p>
<pre><code class="language-bash">cd chay/cka-5-4-rbac-quan-tri
kubectl apply -f cr-gop-quyen.yaml
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl apply -f cr-crd-moi.yaml
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl delete clusterrole labflow-ops-nodes
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl get clusterrole view -o jsonpath='{.rules[*].resources}' | tr ' ' '&#92;n' | grep -c bookings
kubectl delete -f cr-crd-moi.yaml        # cleanup: remove the bookings piece from the lab cluster's built-in view
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first print has <code>pods</code>, <code>nodes</code>, <code>events</code> (possibly <code>pods/log</code> too); after applying <code>cr-crd-moi.yaml</code>, <code>bookings</code> appears (it may take a second or a few — aggregation runs asynchronously); after deleting the nodes piece, <code>nodes</code> disappears; the <code>grep -c</code> prints <code>1</code> (the cluster's built-in <code>view</code> grew <code>bookings</code> thanks to the aggregate-to-view label — hence the last cleanup step). (<code>kubectl apply</code> accepts the ClusterRole even though the CRD is not installed, because RBAC does not check that a resource exists.) <strong>Done when:</strong> the three prints differ exactly as described; if the second print lacks <code>bookings</code>, wait a few seconds and rerun.</p></div>
<p><strong>(c) A ServiceAccount, a short-lived token and impersonation to test permissions:</strong></p>
<pre><code class="language-bash">kubectl create namespace build
kubectl create serviceaccount ci -n build
kubectl create rolebinding ci-view --clusterrole=view --serviceaccount=build:ci -n build
TOKEN=$(kubectl create token ci -n build --duration=10m)
echo "$TOKEN" | jq -R 'split(".")[1] | @base64d | fromjson | {sub, aud, iat, exp}'
kubectl auth can-i list pods -n build --as=system:serviceaccount:build:ci
kubectl auth can-i delete pods -n build --as=system:serviceaccount:build:ci
kubectl auth can-i list pods -n default --as=system:serviceaccount:build:ci
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> JSON with <code>sub</code> = <code>system:serviceaccount:build:ci</code>, <code>aud</code> a list containing the API server's internal address, and <code>exp − iat</code> equal to 600 (ten minutes; the server may adjust it, as the documentation says — if it differs, note the number you see). The three <code>can-i</code> commands print <code>yes</code>, <code>no</code>, <code>no</code> in turn. <strong>Done when:</strong> you can explain why the third is <code>no</code> (a RoleBinding only works inside <code>build</code>).</p></div>
<p><strong>(d) List who is cluster-admin on your real cluster:</strong></p>
<pre><code class="language-bash">kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name as $b | .subjects[]? | [$b, .kind, ((.namespace // "-") + "/" + .name)] | @tsv'
kubectl get rolebindings -A -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.namespace, .metadata.name, (.subjects[]? | .kind + ":" + .name)] | @tsv'
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at least the line <code>cluster-admin Group -/system:masters</code>. On a kubeadm cluster also <code>kubeadm:cluster-admins</code>. The second command usually prints nothing on a fresh cluster. <strong>Done when:</strong> you can justify every line you see with "why does this person/robot need full power".</p></div>
<p><strong>(e) Try the emergency door (only in your lab cluster):</strong> apply <code>breakglass.yaml</code>; make a CSR following the lesson 5.3 process with <code>CN=bg-&lt;today's date&gt;-&lt;name&gt;</code>, <code>O=labflow-breakglass</code> and <code>expirationSeconds: 3600</code> (you may use <code>csr-breakglass.yaml</code> as a shape template — change the name and <code>request</code> to match your own key); approve with <code>kubectl certificate approve</code>; then assemble the kubeconfig and run <code>kubectl auth whoami</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>auth whoami</code> prints a <code>bg-…</code> name and the group <code>labflow-breakglass</code>; <code>kubectl get nodes</code> works although you never added this name to any binding. The cluster's signer may limit the lifetime you ask for — check <code>openssl x509 -noout -enddate</code> on the certificate you receive. <strong>Done when:</strong> your access exists <em>only</em> because of the group in the certificate, and you can state when the certificate expires.</p></div>

<h3>9. For cuongthai.com: how this is handled now, and when it would be worth it</h3>
<p>cuongthai.com is one VPS running Docker Compose with no cluster, so there is no Kubernetes RBAC. But the <em>problem</em> is identical: "who holds the all-powerful key, and which key do robots use?" There the all-powerful key is SSH access to the VPS (the equivalent of <code>super-admin.conf</code>: get in and you can do anything); secrets live in <code>/opt/…/.env</code> on the VPS (the equivalent of a Secret); the <code>deploy-nha.sh</code> script and GitHub Actions are the "robots" holding power. With one operator (you) and one VPS that is reasonable: adding RBAC would only add a layer to maintain. What you <em>should</em> take from this lesson even for a VPS: do not let robots hold permanent keys (read <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">ga-6-3-oidc</a>), and keep a "sign-in logbook" whenever someone uses root. RBAC earns its place when <strong>many people and many teams</strong> share one cluster: from then on "only a few have cluster-admin, everyone else has narrow per-namespace access" becomes a real need.</p>

<h3>10. How companies do it</h3>
<ul>
<li><strong>Permissions go to groups, not individuals.</strong> Groups come from the identity system (SSO/OIDC); ClusterRoleBindings point at groups. When people join or leave a team you change the group, not RBAC.</li>
<li><strong>RBAC lives in Git</strong> (Role/ClusterRole/Binding are manifests), through pull requests with a reviewer; aggregate-labelled piece ClusterRoles too.</li>
<li><strong>cluster-admin for a few people only</strong>, the list has an owner and a review date (often quarterly). A scanner like section 5 runs periodically and is compared with the previous run.</li>
<li><strong>Robots use a narrow ServiceAccount + a short-lived token</strong>; no permanent token Secrets unless there is a documented reason. Turn off <code>automountServiceAccountToken</code> for Pods that do not call the API.</li>
<li><strong>Break-glass has a written procedure:</strong> who may ask, who approves, how long it lasts, how soon the report is due; an alert when the emergency group or <code>system:masters</code> shows up in audit; <code>super-admin.conf</code> kept where only a few people with root can reach it and <em>rehearsed</em> periodically, like an etcd restore drill.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and usually connects cloud identities (IAM/Entra) to the cluster's RBAC; the work that stays with your team: who is cluster-admin inside the cluster, which role goes to whom, robots' tokens. Details per provider: check their documentation; EKS will be studied in the aws-devops-pro course.</li>
<li><strong>An intern DevOps in the first week on a project</strong> is usually handed a narrow kubeconfig and a task like "create a ServiceAccount + token for the pipeline". The right way is a short-lived token from <code>kubectl create token</code> or a projected volume, <em>not</em> a permanent Secret pasted into a CI variable; the first thing to do is <code>kubectl auth whoami</code> and <code>can-i --list</code>.</li>
</ul>

<h3>11. Exam-style tasks (practice exercises — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task 1 (suggested 8 minutes).</strong> Namespace <code>build</code> exists. Create a ServiceAccount <code>ci</code> there. Create a ClusterRole <code>deploy-reader</code> allowing only <code>get</code>,<code>list</code> on <code>deployments</code> (group <code>apps</code>), then attach it to <code>ci</code> <em>only in namespace</em> <code>build</code> with a RoleBinding named <code>ci-deploy-reader</code>. Request a 15-minute token and write it to <code>/tmp/ci.token</code>. Prove that <code>ci</code> can list Deployments in <code>build</code> but not in <code>default</code>.</p>
<p><strong>Solution:</strong></p>
<ol>
<li><code>kubectl create serviceaccount ci -n build</code></li>
<li><code>kubectl create clusterrole deploy-reader --verb=get,list --resource=deployments.apps</code></li>
<li><code>kubectl create rolebinding ci-deploy-reader --clusterrole=deploy-reader --serviceaccount=build:ci -n build</code></li>
<li><code>kubectl create token ci -n build --duration=15m &gt; /tmp/ci.token</code></li>
<li><code>kubectl auth can-i list deployments.apps -n build --as=system:serviceaccount:build:ci</code> (yes); <code>kubectl auth can-i list deployments.apps -n default --as=system:serviceaccount:build:ci</code> (no)</li>
</ol>
<p><strong>Check:</strong> <code>/tmp/ci.token</code> is non-empty and has three dot-separated parts; the two can-i commands print <code>yes</code> then <code>no</code>. (Exam tip: use <code>--serviceaccount=&lt;namespace&gt;:&lt;name&gt;</code> — leaving out the namespace is a common mistake.)</p></div>
<div class="callout ok"><p><strong>Task 2 (suggested 6 minutes).</strong> Write an aggregated ClusterRole <code>team-view</code> that collects every ClusterRole labelled <code>team=view</code>, and a small ClusterRole <code>team-view-cm</code> carrying that label allowing <code>get</code>,<code>list</code> on <code>configmaps</code>. Verify that <code>team-view</code> has a rule about <code>configmaps</code>.</p>
<p><strong>Solution:</strong> <code>kubectl create clusterrole team-view --aggregation-rule="team=view"</code>, then <code>kubectl create clusterrole team-view-cm --verb=get,list --resource=configmaps</code> and <code>kubectl label clusterrole team-view-cm team=view</code>. <strong>Check:</strong> <code>kubectl get clusterrole team-view -o jsonpath='{.rules[*].resources}'</code> prints <code>configmaps</code> (wait a few seconds if it is not there yet).</p></div>

<h3>12. What the interviewer will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question & model answer</th><th>Follow-up "why" & common mistakes</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>How does a Role differ from a ClusterRole? A RoleBinding from a ClusterRoleBinding?</strong> A Role belongs to one namespace; a ClusterRole belongs to none and also serves cluster-scoped resources. A RoleBinding grants inside one namespace (even when pointing to a ClusterRole); a ClusterRoleBinding grants in every namespace.</td><td>Follow-up: "What does ClusterRole + RoleBinding give?" — reusable rules that only take effect in the binding's namespace. Common mistake: saying "a ClusterRole is always cluster-wide permission".</td></tr>
<tr><td>Intern / fresher</td><td><strong>How do you find who is cluster-admin?</strong> List the ClusterRoleBindings and RoleBindings whose <code>roleRef</code> is <code>cluster-admin</code> (kubectl get … -o json | jq), and also check roles with <code>*</code> and verbs like <code>escalate</code>/<code>bind</code>.</td><td>Follow-up: "Is looking at binding names enough?" — no, names can lie and cluster-wide power has side doors. Mistake: only searching for the word <code>cluster-admin</code>.</td></tr>
<tr><td>1–2 years</td><td><strong>How do ServiceAccount tokens since 1.24 differ from before?</strong> No more auto-generated permanent token Secrets; tokens come from the TokenRequest API, expire, carry an audience and are bound to a Pod; the kubelet refreshes them. Need a token for CI? <code>kubectl create token --duration</code>.</td><td>Follow-up: "Why is that better?" — a leaked token only hurts until it expires, and the audience stops it being used elsewhere. Mistake: thinking permanent tokens can no longer be created (a hand-made Secret still can).</td></tr>
<tr><td>2–3 years</td><td><strong>What is an aggregated ClusterRole for?</strong> It gathers the rules of ClusterRoles whose labels match a selector into one role; an operator extends the built-in <code>view</code>/<code>edit</code>/<code>admin</code> with a small labelled ClusterRole; hand-edited <code>rules</code> on the aggregate get overwritten.</td><td>Follow-up: "A user reports Forbidden though no binding changed — what do you check?" — a deleted piece or a mistyped label. Mistake: editing the aggregated role directly.</td></tr>
<tr><td>3+ years</td><td><strong>Design break-glass access for a bank's cluster.</strong> A pre-made binding for a group nobody is in; short-lived certificates via a two-person CSR; audit + alerts by group; <code>super-admin.conf</code> kept separately for when RBAC is broken; a report after each use; periodic drills.</td><td>Follow-up: "Client certificates cannot be revoked — risk?" — hence the short lifetime (one hour), and group permissions can be removed by deleting the binding. Mistake: keeping one shared cluster-admin account "for speed".</td></tr>
</tbody></table>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Audit logging and encrypting Secrets in etcd (the evidence for section 6): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a>; the whole chapter assembled in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">lab 5.6</a>.</li>
<li>One namespace per team, quotas and RBAC working together: chapter 8 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">lesson 8.3</a>).</li>
<li>Deeper RBAC auditing and Pod Security: the <a href="/courses/cloud-container-security">cloud-container-security</a> course (lesson 7.3, being written).</li>
<li>Admission (blocking Pods that use a high-privilege ServiceAccount): chapter 11 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">lesson 11.3</a>).</li>
<li>When an incident happens and you must use the emergency key: the <a href="/courses/incident-response">incident-response</a> course (being written).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash chay/cka-5-4-rbac-quan-tri/chay-het.sh</code> and read <code>04-ai-la-cluster-admin.txt</code>. Add to <code>bindings-cum-mau.yaml</code> a ClusterRole <code>nodes-proxy</code> allowing <code>get</code> on <code>nodes/proxy</code> and a binding for a group; change the scanner to flag it (the documentation page that lists this permission is <em>Role Based Access Control Good Practices</em> — look in the privilege-escalation section). Predict the result first.</li>
<li>On your kind/kubeadm cluster do all of section 8(a)–(d).</li>
<li>Create your own aggregated ClusterRole collecting at least two pieces; delete one piece and predict which permission disappears.</li>
<li>Request a 10-minute ServiceAccount token, decode it with jq and compute <code>exp − iat</code>; compare it with the token auto-mounted in any Pod (<code>kubectl exec … cat /var/run/secrets/kubernetes.io/serviceaccount/token</code>) — write down both numbers. They can differ enormously (600 seconds versus roughly 31.5 million on a default kubeadm cluster): seeing that gap is the point of the exercise.</li>
</ol>
<p><strong>Done when:</strong> you can state the real lifetime of a Pod token on <em>your cluster</em> (one number), and explain in words why the "create Pods" permission must be treated as sensitive.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ClusterRole</span><span class="v">A set of rules not tied to a namespace; its reach is decided by the binding.</span></div>
  <div class="kv"><span class="k">aggregationRule</span><span class="v">Declares a label selector; the control plane fills <code>rules</code> with the rules of every matching ClusterRole.</span></div>
  <div class="kv"><span class="k">ServiceAccount</span><span class="v">The identity of a Pod/robot; RBAC sees the name <code>system:serviceaccount:&lt;ns&gt;:&lt;name&gt;</code>.</span></div>
  <div class="kv"><span class="k">bound token</span><span class="v">A token with an expiry, an audience, tied to an object (a Pod…); issued by the TokenRequest API.</span></div>
  <div class="kv"><span class="k">projected volume</span><span class="v">How the kubelet mounts a token into a Pod as a file and refreshes it.</span></div>
  <div class="kv"><span class="k">audience</span><span class="v">The <code>aud</code> field: the token is only valid for the parties named there.</span></div>
  <div class="kv"><span class="k">escalate / bind / impersonate</span><span class="v">Three special verbs that bypass the anti-escalation guard or let you act as someone else.</span></div>
  <div class="kv"><span class="k">break-glass</span><span class="v">A planned way to obtain temporary, short-lived, approved and traceable full power.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A ClusterRole is only a set of rules; the binding decides the reach: a RoleBinding means one namespace, a ClusterRoleBinding means the whole cluster.</li>
<li>An aggregated ClusterRole (<code>aggregationRule</code>) fills <code>rules</code> from labelled pieces; hand edits are overwritten, and deleting a piece or mistyping a label makes permissions vanish silently.</li>
<li>Modern ServiceAccount tokens expire, carry an audience, are bound to an object and are refreshed by the kubelet; permanent tokens (hand-made Secrets) are a last resort — and the real lifetime is something you measure by decoding <code>exp</code>.</li>
<li>Cluster-wide power has four layers: direct, equivalent (<code>*</code>), self-escalation (<code>escalate</code>/<code>bind</code>/<code>impersonate</code>, CSR approval) and side doors (reading Secrets, creating Pods, exec) — scan all four.</li>
<li>Good break-glass: a pre-made binding for an empty group, short-lived certificates via a two-person CSR, audit and alerts by group, a report after every use; <code>super-admin.conf</code> only for when RBAC is broken.</li>
<li>One VPS + scripts (like cuongthai.com) does not need RBAC yet, but "robots do not hold permanent keys, and using root is logged" still applies.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">The lesson's main source: Role/ClusterRole, bindings, aggregated ClusterRoles, the four user-facing roles and the anti-escalation rules.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Role Based Access Control Good Practices</span><span class="lc-sub">The list of dangerous permissions (escalate, bind, impersonate, reading Secrets, creating Pods…) that the lesson's scanner is based on.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/service-accounts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Service Accounts</span><span class="lc-sub">Expiring, object-bound ServiceAccount tokens, projected volumes and how to request a token through TokenRequest.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">ServiceAccount user names and groups, client certificates, tokens and OIDC — the foundation for the RBAC sections.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">admin.conf, super-admin.conf and the kubeadm:cluster-admins group — the two built-in emergency keys of a kubeadm cluster.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves; look for cases about permissions and tokens.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · RBAC cho quản trị viên</span>
<h2>Quyền cao nhất của cụm phải nằm trong tay vài người có tên, mọi robot chỉ cầm token ngắn hạn, và chiếc chìa khẩn cấp phải để lại dấu vết mỗi lần dùng</h2>
<p class="lead">Bài 5.3 cho bạn cấp quyền cho <em>một người</em>. Bài này nhìn RBAC (Role-Based Access Control — phân quyền theo vai trò) bằng con mắt của người <em>chịu trách nhiệm cho cả cụm</em>: dùng <code>ClusterRole</code> thế nào cho gọn, <strong>gộp quyền</strong> (aggregation) để quyền tự lớn theo cụm, token của <code>ServiceAccount</code> (tài khoản dành cho tiến trình, không phải người) vì sao nay có hạn, ai đang là <code>cluster-admin</code> — kể cả đường vòng — và <strong>lối vào khẩn cấp</strong> (break-glass) được thiết kế và ghi lại thế nào.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-4-rbac-quan-tri/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-4-rbac-quan-tri/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">bài 5.3</a>: Kubernetes không có đối tượng User — danh tính là chữ trong chứng chỉ/token (<code>CN</code> = tên, <code>O</code> = nhóm); <code>Role</code> + <code>RoleBinding</code> gắn quyền vào tên/nhóm đó; kiểm bằng <code>kubectl auth can-i</code> (nhớ <code>--as-group</code>); RBAC chỉ <em>cộng</em> quyền, không có luật "cấm". Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a>: <code>admin.conf</code> và <code>super-admin.conf</code> là hai chìa vạn năng, cặp khoá <code>sa.key</code>/<code>sa.pub</code> dùng cho token ServiceAccount. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a>: yêu cầu đi qua <em>xác thực → phân quyền → admission → etcd</em>.</p></div>
<p>RBAC ở mức ứng dụng — người viết app cần quyền gì cho Pod của mình — sẽ được dạy ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">khoá kubernetes, bài 8.1</a> (bài đó còn đang soạn), nên bài này tự giải thích phần cần dùng. Khoá <a href="/courses/cloud-container-security">cloud-container-security</a> sẽ học kỹ phần kiểm toán RBAC ở bài 7.3 (cũng đang soạn). Phần "RBAC trong ứng dụng web" — vai trò người dùng của app Express — thì khác hẳn, xem <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">authentication, bài 9.2</a> (đọc thêm).</p>
<p>Hình dung toà nhà ở bài 5.3: lễ tân chỉ nhìn thẻ, còn "thẻ này được vào phòng nào" ghi ở bảng phân quyền. Hôm nay thêm bốn thứ vào toà nhà đó: (1) <strong>bảng quyền dùng chung</strong> cho cả toà (<code>ClusterRole</code>); (2) <strong>bảng quyền "tự lớn"</strong> — thêm phòng mới thì bảng tự ghi thêm (gộp quyền); (3) <strong>thẻ tạm cho robot</strong> — tự hết hạn sau ít phút/giờ (token ServiceAccount); (4) <strong>chìa khẩn cấp trong két</strong> — mở được mọi cửa, nhưng mỗi lần lấy ra đều phải ký sổ.</p>

<h3>2. Role, ClusterRole và hai kiểu binding — bản đồ bốn ô</h3>
<p>Có bốn đối tượng RBAC: <code>Role</code> và <code>RoleBinding</code> (thuộc một namespace), <code>ClusterRole</code> và <code>ClusterRoleBinding</code> (thuộc cả cụm). Điểm hay làm người mới rối: <strong>ClusterRole không có nghĩa là "quyền trên cả cụm"</strong>. ClusterRole chỉ là <em>bản mô tả luật không gắn với namespace nào</em>. Quyền trải rộng đến đâu do <em>binding</em> quyết định.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Role + RoleBinding (cùng namespace)</div><div class="lz-nsub">Luật và phạm vi đều gói trong một namespace. Gọn nhưng mỗi namespace phải chép lại luật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ClusterRole + RoleBinding</div><div class="lz-nsub">Viết luật <em>một lần</em>, mỗi namespace gắn bằng một RoleBinding riêng — quyền chỉ có hiệu lực trong namespace của binding. Đây là cách dùng <code>view</code>/<code>edit</code>/<code>admin</code> có sẵn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ClusterRole + ClusterRoleBinding</div><div class="lz-nsub">Quyền trong <em>mọi</em> namespace, hiện tại và tương lai. Đây cũng là cách DUY NHẤT cấp quyền trên tài nguyên không thuộc namespace (<code>nodes</code>, <code>persistentvolumes</code>, <code>namespaces</code>) và trên URL không-tài-nguyên (<code>/healthz</code>…).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Role + ClusterRoleBinding</div><div class="lz-nsub">Không tồn tại: ClusterRoleBinding chỉ trỏ được tới ClusterRole.</div></div></div>
</div>
<p>Bốn ClusterRole "dành cho người dùng" có sẵn theo trang <em>Using RBAC Authorization</em> của kubernetes.io — bạn sẽ gắn chúng liên tục:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>cluster-admin</code> (toàn quyền)</span><span class="v">Mọi động từ trên mọi tài nguyên, cả URL không-tài-nguyên. Gắn bằng ClusterRoleBinding = chủ cả cụm; gắn bằng RoleBinding = chủ một namespace.</span></div>
  <div class="kv"><span class="k"><code>admin</code> (quản trị namespace)</span><span class="v">Đọc/ghi hầu hết tài nguyên trong namespace, kể cả tạo Role/RoleBinding trong đó. Không ghi được ResourceQuota và chính namespace.</span></div>
  <div class="kv"><span class="k"><code>edit</code> (sửa)</span><span class="v">Đọc/ghi hầu hết đối tượng, <em>không</em> xem/sửa được Role và RoleBinding. Nhưng đọc được Secret và chạy Pod bằng bất kỳ ServiceAccount nào trong namespace — nên thực tế <code>edit</code> có thể lấy quyền của mọi ServiceAccount ở đó.</span></div>
  <div class="kv"><span class="k"><code>view</code> (xem)</span><span class="v">Chỉ đọc hầu hết đối tượng; không xem Secret, Role, RoleBinding.</span></div>
</div>
<p>Hai quy tắc chặn leo thang mà người quản trị cần thuộc (cùng trang tài liệu): bạn chỉ <strong>tạo/sửa được một Role</strong> chứa toàn quyền mà chính bạn đang có (trừ khi bạn được cấp động từ <code>escalate</code>), và chỉ <strong>tạo được binding</strong> tới một role nếu bạn đã có đủ quyền trong role đó (trừ khi bạn có động từ <code>bind</code> trên role ấy). Nhờ vậy một người chỉ có quyền "tạo RoleBinding" không tự phong mình thành admin. Hai động từ <code>escalate</code>/<code>bind</code> nằm trong danh sách "quyền nguy hiểm" ở mục 6.</p>

<h3>3. ClusterRole gộp (aggregation) — để quyền tự lớn theo cụm</h3>
<p><strong>Vấn đề:</strong> bạn có role <code>labflow-ops</code> cho đội vận hành. Hôm nay nó cần xem Pod, mai cần thêm xem Event, tuần sau cài một operator mới có CRD (CustomResourceDefinition — loại đối tượng tự định nghĩa) và đội cũng cần xem CRD đó. Sửa tay một role to đùng mỗi lần thì dễ sai và khó review. <strong>Cách của Kubernetes:</strong> chia role thành nhiều <em>mảnh</em> nhỏ, mỗi mảnh gắn một nhãn (label); một ClusterRole "gộp" khai <code>aggregationRule</code> — "hãy gom luật của mọi ClusterRole mang nhãn này".</p>
<pre><code class="language-yaml"># ClusterRole gộp (aggregated): phần "rules" KHÔNG viết tay — control plane điền từ mọi ClusterRole có nhãn khớp selector.
# (Nhãn dùng tên miền ví dụ labflow.example để không đụng nhãn thật của ai.)
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops
aggregationRule:
  clusterRoleSelectors:
  - matchLabels:
      labflow.example/aggregate-to-ops: "true"
rules: []
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-pods
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-nodes
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: [""]
  resources: ["nodes"]
  verbs: ["get", "list", "watch", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-events
  labels:
    labflow.example/aggregate-to-ops: "true"
rules:
- apiGroups: ["", "events.k8s.io"]
  resources: ["events"]
  verbs: ["get", "list", "watch"]
---
# Một ClusterRole khác KHÔNG có nhãn nào khớp -&gt; không bị gộp vào đâu cả.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops-secrets-khong-gop
rules:
- apiGroups: [""]
  resources: ["secrets"]
  verbs: ["get", "list"]</code></pre>
<p>Control plane chạy một vòng (controller, trong kube-controller-manager — bài 1.4) liên tục nhìn các ClusterRole có <code>aggregationRule</code>, tìm mọi ClusterRole có nhãn khớp bất kỳ selector nào, rồi <strong>ghi đè trường <code>rules</code></strong> bằng phần luật gom được. Đó là lý do <code>rules: []</code> bên trên để trống.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn tạo/xoá một mảnh</span><span class="lz-d">Một ClusterRole nhỏ mang nhãn <code>labflow.example/aggregate-to-ops: "true"</code> — ví dụ operator cài kèm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Controller phát hiện</span><span class="lz-d">Thấy ClusterRole có <code>aggregationRule</code> mà tập mảnh khớp đã đổi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi đè <code>rules</code></span><span class="lz-d">Luật của mọi mảnh khớp được ghép lại và ghi vào ClusterRole gộp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Binding không cần đụng</span><span class="lz-d">ClusterRoleBinding vẫn trỏ tên <code>labflow-ops</code>; ai thuộc nhóm đó tự có luật mới.</span></div>
</div>
<p>Phần dưới là <strong>mô phỏng Node</strong> đọc chính tệp YAML trên. Nó giữ đúng quy tắc trong tài liệu RBAC (mục <em>Aggregated ClusterRoles</em>: luật của mọi ClusterRole khớp selector được gộp; rules viết tay trong role gộp bị ghi đè) và <strong>bỏ qua</strong> controller thật, việc khử trùng lặp và thứ tự luật:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (Aggregated ClusterRoles)

A. Ban đầu: ba mảnh có nhãn labflow.example/aggregate-to-ops
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)

   (và khung "view" dựng trong chương trình chưa nhận mảnh nào)
  ClusterRole view: gộp từ [] → 0 luật

B. Cài operator mới: thêm ClusterRole labflow-bookings-view (nhãn cho ops VÀ cho view)
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events, labflow-bookings-view] → 4 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

   "view" có sẵn tự dài thêm quyền xem CRD mới
  ClusterRole view: gộp từ [labflow-bookings-view] → 1 luật
    - get,list,watch bookings (nhóm API: labflow.example)</div>
<p>Nhìn mục B: operator mới đi kèm một ClusterRole nhỏ mang <em>hai nhãn</em> — một cho <code>labflow-ops</code> của bạn, một cho <code>rbac.authorization.k8s.io/aggregate-to-view</code>. Nhãn thứ hai là cơ chế thật mà tài liệu RBAC dùng: <code>view</code>, <code>edit</code>, <code>admin</code> có sẵn đều là ClusterRole gộp (selector kiểu <code>aggregate-to-view</code>, <code>aggregate-to-edit</code>, <code>aggregate-to-admin</code>). Nhờ đó một operator chỉ việc phát hành thêm một ClusterRole nhỏ có nhãn là người dùng <code>view</code>/<code>edit</code> có sẵn tự thấy được CRD mới — không ai phải sửa role của cụm. (<code>cluster-admin</code> không gộp: nó đã là <code>*</code>.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa tay <code>rules</code> của ClusterRole gộp.</strong> Theo tài liệu RBAC, control plane ghi đè mọi giá trị bạn tự điền vào <code>rules</code> của một ClusterRole gộp; muốn đổi hay thêm luật phải làm ở các ClusterRole <em>mảnh</em> được chọn. Mục C của mô phỏng cho thấy điều đó: dù có người gõ <code>* * *</code>, kết quả sau vòng gộp vẫn chỉ là luật của các mảnh. Ngược lại, đừng tưởng ghi đè là an toàn tuyệt đối — hãy đọc kỹ mục "Góc kẻ xấu" bên dưới về chuyện ai được phép gắn nhãn.</p></div>
<div class="out">C. Ai đó sửa tay rules của labflow-ops thành "* * *" (get,list,... mọi thứ). Sau vòng gộp kế tiếp, rules được tính lại từ các mảnh:

   (kết quả sau khi control plane gộp lại)
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-ops-events, labflow-bookings-view] → 4 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

D. Xoá mảnh labflow-ops-nodes — quyền nodes biến mất khỏi bản gộp
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-events, labflow-bookings-view] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch events (nhóm API: core,events.k8s.io)
    - get,list,watch bookings (nhóm API: labflow.example)

E. Mảnh labflow-ops-events bị gắn nhãn sai giá trị ("tru" thay vì "true") — mảnh đó KHÔNG được gộp
  ClusterRole labflow-ops: gộp từ [labflow-ops-pods, labflow-ops-nodes, labflow-bookings-view] → 3 luật
    - get,list,watch pods,pods/log (nhóm API: core)
    - get,list,watch,patch nodes (nhóm API: core)
    - get,list,watch bookings (nhóm API: labflow.example)</div>
<p>Mục D và E là hai lỗi hay gặp khi vận hành: xoá một mảnh thì quyền biến mất khỏi bản gộp (người dùng bỗng <code>Forbidden</code> mà binding không hề đổi), và chỉ cần gõ sai giá trị nhãn (<code>"tru"</code>) là mảnh đó lặng lẽ không được gộp. Khi quyền "tự nhiên mất", việc đầu tiên là <code>kubectl get clusterrole &lt;tên&gt; -o yaml</code> xem <code>rules</code> đã gộp ra sao, rồi <code>kubectl get clusterrole -l labflow.example/aggregate-to-ops=true</code> xem mảnh nào đang được chọn.</p>
<p>Lệnh imperative (kiểu thi CKA) có cờ <code>--aggregation-rule</code> để tạo khung của role gộp. Output dưới là của <code>kubectl</code> v1.34.1 chạy thật ở máy soạn, <strong>chỉ phía client</strong> (không cần cụm), cùng với lệnh gắn <code>view</code> cho một ServiceAccount và gắn <code>cluster-admin</code> cho một nhóm:</p>
<div class="out">$ kubectl create serviceaccount ci -n build --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: build

$ kubectl create rolebinding ci-view --clusterrole=view --serviceaccount=build:ci -n build --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-view
  namespace: build
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: ci
  namespace: build

$ kubectl create clusterrolebinding labflow-admins --clusterrole=cluster-admin --group=labflow-admins --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-admins
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-admins

$ kubectl create clusterrole labflow-ops --aggregation-rule="labflow.example/aggregate-to-ops=true" --dry-run=client -o yaml
aggregationRule:
  clusterRoleSelectors:
  - matchLabels:
      labflow.example/aggregate-to-ops: "true"
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-ops
rules: null</div>
<div class="callout warn"><p><strong>Cần biết:</strong> <code>kubectl create role/clusterrole --verb=… --resource=…</code> cần hỏi cụm để biết danh sách tài nguyên nên không chạy ở máy soạn (không có cụm); các tệp Role/ClusterRole của bài vì thế được viết tay. Trên cụm của bạn lệnh đó chạy bình thường.</p></div>

<h3>4. Token ServiceAccount: từ "vé vĩnh viễn" sang "vé có hạn"</h3>
<p><strong>ServiceAccount</strong> là danh tính của <em>tiến trình</em> chạy trong Pod (pipeline CI, operator, ứng dụng gọi API của cụm). Tên người dùng mà RBAC thấy luôn có dạng <code>system:serviceaccount:&lt;namespace&gt;:&lt;tên&gt;</code>, và nhóm gồm <code>system:serviceaccounts</code>, <code>system:serviceaccounts:&lt;namespace&gt;</code>, <code>system:authenticated</code> (trang <em>Service Accounts</em>). Khác con người, ServiceAccount là đối tượng thật trong cụm (bạn <code>kubectl create serviceaccount</code>).</p>
<p>Điều quản trị viên cần nắm là <strong>token của nó đã đổi bản chất</strong>:</p>
<table>
<thead><tr><th></th><th>Token kiểu cũ (Secret)</th><th>Token ràng buộc (bound token) — hiện nay</th></tr></thead>
<tbody>
<tr><td>Nằm ở đâu</td><td>Một Secret <code>kubernetes.io/service-account-token</code> được cụm tự sinh cho mỗi ServiceAccount, gắn vào mọi Pod</td><td>Cấp qua <strong>TokenRequest API</strong>; kubelet gắn vào Pod bằng <em>projected volume</em> (volume chiếu); hoặc bạn xin bằng <code>kubectl create token</code></td></tr>
<tr><td>Hạn dùng</td><td>Không có — sống đến khi xoá Secret/ServiceAccount</td><td>Có <code>exp</code>; kubelet tự xin token mới trước khi hết hạn</td></tr>
<tr><td>Phạm vi</td><td>Dùng với apiserver, đối tượng nào cũng thế</td><td>Có <code>aud</code> (audience — "token này dành cho ai"); có thể ràng buộc vào một Pod/Secret/Node — đối tượng đó bị xoá thì token mất hiệu lực</td></tr>
<tr><td>Hậu quả khi lộ</td><td>Kẻ giữ nó dùng mãi mãi</td><td>Dùng được tới <code>exp</code> — cửa sổ thiệt hại hẹp</td></tr>
</tbody></table>
<p>Mốc phiên bản (theo tài liệu): token ràng buộc vào Pod bằng projected volume là mặc định từ Kubernetes 1.22; từ 1.24 cụm <strong>không còn tự sinh Secret token</strong> cho ServiceAccount mới. Bạn vẫn có thể tự tạo một Secret loại <code>kubernetes.io/service-account-token</code> (tệp <code>sa-token-dai-han-XAU.yaml</code> trong bài) — tài liệu coi đó là lựa chọn cuối cùng vì token không hết hạn.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kubelet xin token</span><span class="lz-d">Pod khai volume <code>serviceAccountToken</code> (audience, <code>expirationSeconds</code>, đường dẫn tệp). Kubelet gọi TokenRequest API.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Apiserver ký</span><span class="lz-d">Dùng khoá riêng <code>sa.key</code> (bài 5.1) ký một JWT chứa <code>sub</code>, <code>aud</code>, <code>exp</code>, tên Pod…</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ứng dụng đọc tệp</span><span class="lz-d">Tiến trình đọc token từ tệp và gửi trong header <code>Authorization: Bearer …</code>. Kubelet tự làm mới tệp khi token sắp hết hạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Apiserver kiểm</span><span class="lz-d">Chữ ký (khoá công khai <code>sa.pub</code>) → audience → hạn → đối tượng ràng buộc còn không → rồi mới đến RBAC.</span></div>
</div>
<p>Manifest dưới là một Pod CI đọc token qua projected volume, kèm ServiceAccount, Role hẹp và RoleBinding. Để ý hai dòng <code>automountServiceAccountToken: false</code>: tắt việc tự gắn token mặc định, rồi chỉ gắn đúng cái cần, với audience và hạn do bạn chọn. (Trường <code>expirationSeconds</code> tối thiểu 600 theo tài liệu về projected volume.)</p>
<pre><code class="language-yaml"># ServiceAccount cho pipeline CI + Role hẹp + Pod đọc token có hạn qua projected volume.
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci
  namespace: build
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ci-deployer
  namespace: build
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: build
subjects:
- kind: ServiceAccount
  name: ci
  namespace: build
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ci-deployer
---
apiVersion: v1
kind: Pod
metadata:
  name: ci-runner
  namespace: build
spec:
  serviceAccountName: ci
  automountServiceAccountToken: false
  containers:
  - name: runner
    image: busybox:1.36
    command: ["sleep", "3600"]
    volumeMounts:
    - name: ci-token
      mountPath: /var/run/secrets/tokens
      readOnly: true
  volumes:
  - name: ci-token
    projected:
      sources:
      - serviceAccountToken:
          path: ci-token
          audience: https://kubernetes.default.svc.cluster.local
          expirationSeconds: 3600</code></pre>
<p>Để thấy "có hạn" bằng mắt mà không cần cụm, bài tự dựng khoá RSA bằng <code>openssl</code>, <strong>ký một token JWT mẫu</strong> đúng dạng claims của tài liệu rồi kiểm như apiserver: chữ ký → audience → hạn. Đây là token <em>mẫu do bài ký</em>, không phải token của cụm thật (các <code>uid</code> là chuỗi giả); apiserver thật còn kiểm đối tượng ràng buộc còn tồn tại, mô phỏng này bỏ qua. Đo trên máy soạn (macOS arm64, Node 26.8.1) — thời điểm trong output là của lần chạy đó:</p>
<div class="out">THẬT (openssl + node:crypto) cho khoá/chữ ký; claims là MẪU theo dạng tài liệu — không phải token của cụm thật
Manifest sa-ci-token.yaml (Pod ci-runner): projected token path=ci-token audience=https://kubernetes.default.svc.cluster.local expirationSeconds=3600

Payload của token mẫu (dòng chính):
  iss: "https://kubernetes.default.svc.cluster.local"
  sub: "system:serviceaccount:build:ci"
  aud: ["https://kubernetes.default.svc.cluster.local"]
  iat→exp: 2026-12-10T08:22:27.000Z → 2026-12-10T09:22:27.000Z (3600 giây)
  kubernetes.io: {"namespace":"build","serviceaccount":{"name":"ci","uid":"uid-mau-sa-0001"},"pod":{"name":"ci-runner","uid":"uid-mau-pod-0001"}}

Kiểm token như apiserver:
  1. token còn hạn, đúng audience ........ CHẤP NHẬN — còn 3600 giây (60 phút)
  2. cùng token, audience khác (api.example)  TỪ CHỐI — audience không khớp (token dành cho ["https://kubernetes.default.svc.cluster.local"])
  3. token đã quá hạn 1 giờ .............. TỪ CHỐI — đã hết hạn 3600 giây trước
  4. sửa sub thành kube-system:admin ..... TỪ CHỐI — chữ ký sai (khoá không phải sa.pub / nội dung bị sửa)
  5. ký bằng khoá của kẻ lạ ............... TỪ CHỐI — chữ ký sai (khoá không phải sa.pub / nội dung bị sửa)
  6. kiểu "token cũ" không có exp ........ CHẤP NHẬN — nhưng token KHÔNG có "exp": không bao giờ hết hạn (kiểu token cũ)

Tên người dùng và nhóm mà RBAC thấy từ token mẫu (theo trang Service Accounts / Authentication):
  username = system:serviceaccount:build:ci
  groups   = system:serviceaccounts, system:serviceaccounts:build, system:authenticated</div>
<p>Sáu dòng kiểm cho thấy sáu chuyện: (1) token đúng → vào; (2) audience sai → bị từ chối dù chữ ký đúng (token đưa cho dịch vụ A không dùng được cho B); (3) quá hạn → hết tác dụng; (4) sửa <code>sub</code> thành quản trị → chữ ký vỡ; (5) khoá lạ → chữ ký vỡ; (6) token <em>không có</em> <code>exp</code> vẫn vào được và vào mãi — đó là lý do token vĩnh viễn nguy hiểm.</p>
<p>Giải mã payload của một token thật trên cụm của bạn là việc nên làm ngay. Lệnh <code>jq</code> sau chạy thật ở máy soạn trên token mẫu của demo 03 (nên nhớ đầu vào là token mẫu):</p>
<div class="out"># giải mã payload token mẫu của demo 03 bằng jq (cách bạn làm với token thật):
$ jq -R 'split(".")[1] | @base64d | fromjson | {sub, aud, exp}' token.txt
{
  "sub": "system:serviceaccount:build:ci",
  "aud": [
    "https://kubernetes.default.svc.cluster.local"
  ],
  "exp": 1796894547
}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "token hết hạn rồi, an toàn" là suy diễn chưa kiểm.</strong> Hạn của token tự gắn vào Pod do cấu hình apiserver quyết, và trên cụm kubeadm mặc định nó dài hơn nhiều người tưởng. Kubelet xin token cho Pod với thời hạn mặc định <strong>3607 giây</strong> (hơn 1 giờ một chút); nhưng apiserver có cờ <code>--service-account-extend-token-expiration</code> (mặc định <code>true</code>) nâng loại token tự gắn này lên khoảng <strong>1 năm</strong>, nên <code>exp − iat</code> thường xấp xỉ 31,5 triệu giây chứ không phải 3607. Kubelet vẫn làm mới tệp token sau khoảng 80% thời hạn <em>mà nó xin</em> (nên tệp trong Pod đổi thường xuyên), nhưng một bản token cũ bị lộ vẫn dùng được gần cả năm. Ngược lại, token từ <code>kubectl create token --duration=10m</code>, hoặc từ projected volume khai tường minh <code>expirationSeconds: 3600</code> (như <code>sa-ci-token.yaml</code>), có hạn đúng như đã xin. Đừng đoán: lấy một token trên cụm của mình, giải mã bằng lệnh jq ở trên, tự tính <code>exp − iat</code>. Con số đó mới là hạn thật của <em>cụm bạn</em> (tài liệu <code>kubectl create token</code> cũng ghi: không khai <code>--duration</code> thì "lifetime sẽ do server tự quyết, và server có thể trả token dài hơn hoặc ngắn hơn").</p></div>

<h3>5. Ai đang là cluster-admin? — bốn lớp, không chỉ lớp thấy ngay</h3>
<p>Câu "ai là cluster-admin?" nghe như một lệnh <code>get</code> là xong. Thực tế quyền toàn cụm có bốn lớp, và kẻ xấu (hoặc một tai nạn) dùng lớp bạn <em>không</em> nhìn:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 — trực tiếp</span><span class="lz-v">Binding có <code>roleRef: cluster-admin</code>. Dễ tìm bằng <code>kubectl get clusterrolebindings,rolebindings -A -o json | jq</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — tương đương</span><span class="lz-v">Một ClusterRole tên "hiền" nhưng luật là <code>*</code> trên <code>*</code> với mọi động từ — làm đúng việc của cluster-admin mà không mang tên đó.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 — tự nâng quyền</span><span class="lz-v">Động từ <code>escalate</code>, <code>bind</code>, <code>impersonate</code>; quyền duyệt CSR; quyền tạo token cho ServiceAccount — tự lấy hoặc tạo ra quyền cao hơn.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 — đường vòng</span><span class="lz-v">Đọc Secret toàn cụm (lấy token), tạo Pod (gắn Secret/ServiceAccount của namespace vào Pod mình kiểm soát), <code>pods/exec</code>.</span></div>
</div>
<p>Các hành động ở lớp 3–4 nằm trong mục <em>Privilege escalation risks</em> của trang <em>Role Based Access Control Good Practices</em> trên kubernetes.io. Dưới đây hai demo. Trước hết lớp 1 bằng <code>jq</code> — đúng câu lệnh bạn sẽ dùng trên cụm thật, nhưng chạy trên <strong>bản xuất mẫu</strong> <code>bindings-cum-mau.yaml</code> (do bài tự viết, không phải cụm thật; đã đổi sang dạng JSON "List" như <code>kubectl get -o json</code> trả về):</p>
<div class="out"># bản xuất MẪU (không phải cụm thật): ClusterRoleBinding nào trỏ ClusterRole cluster-admin, và chủ thể là ai
$ kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name as $b | .subjects[]? | [$b, .kind, ((.namespace // "-") + "/" + .name)] | @tsv'
cluster-admin           Group           -/system:masters
kubeadm:cluster-admins  Group           -/kubeadm:cluster-admins
labflow-admins          Group           -/labflow-admins
ci-tam-thoi             ServiceAccount  build/ci
default-sa-admin        ServiceAccount  kube-system/default

$ kubectl get rolebindings -A -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.namespace, .metadata.name, (.subjects[]? | .kind + ":" + .name)] | @tsv'
staging  tiller-cu  ServiceAccount:tiller</div>
<p>Hãy đọc kỹ năm dòng đầu: có <code>system:masters</code> (mặc định), <code>kubeadm:cluster-admins</code> (kubeadm tạo — bài 5.1), một nhóm admin của đội, rồi hai dòng <strong>đáng sợ</strong>: một ServiceAccount <code>build/ci</code> "tạm thời" được cluster-admin và ServiceAccount <code>default</code> của <code>kube-system</code> cũng thế. Một dòng RoleBinding ở <code>staging</code> (<code>tiller-cu</code>) là cluster-admin <em>trong một namespace</em> — hẹp hơn nhưng vẫn rộng.</p>
<p>Giờ cả bốn lớp bằng một <strong>bộ quét tự viết</strong> (không phải công cụ của Kubernetes). Nó đọc cùng bản xuất mẫu, bỏ qua gộp quyền, nhóm mặc định <code>system:*</code>, Node authorizer và webhook; danh sách quyền nguy hiểm lấy từ trang good practices nói trên:</p>
<div class="out">BỘ QUÉT tự viết — danh sách quyền nguy hiểm theo kubernetes.io/docs/concepts/security/rbac-good-practices/ ; dữ liệu là bản xuất MẪU, không phải cụm thật

Group:system:masters  [TOÀN CỤM]
  qua cluster-admin → cluster-admin
  - cluster-admin TRỰC TIẾP

Group:kubeadm:cluster-admins  [TOÀN CỤM]
  qua kubeadm:cluster-admins → cluster-admin
  - cluster-admin TRỰC TIẾP

Group:labflow-admins  [TOÀN CỤM]
  qua labflow-admins → cluster-admin
  - cluster-admin TRỰC TIẾP

…
User:tester  [TOÀN CỤM]
  qua tester-legacy → legacy-all
  - TƯƠNG ĐƯƠNG cluster-admin (* * *)

Group:labflow-platform  [TOÀN CỤM]
  qua platform-role-manager → role-manager
  - TỰ NÂNG QUYỀN: động từ escalate
  - TỰ NÂNG QUYỀN: động từ bind

User:bot-sre  [TOÀN CỤM]
  qua bot-sre-impersonate → impersonator
  - TỰ NÂNG QUYỀN: động từ impersonate

Group:labflow-security  [TOÀN CỤM]
  qua security-csr → csr-signer-approver
  - TỰ NÂNG QUYỀN: duyệt CSR (tạo danh tính)

ServiceAccount:ops/reporter  [TOÀN CỤM]
  qua reporter-secrets → secret-reader-all
  - ĐƯỜNG VÒNG: đọc Secret

Group:labflow-dev  [TOÀN CỤM]
  qua dev-pod-maker → pod-maker
  - ĐƯỜNG VÒNG: tạo Pod (gắn Secret/SA của namespace)
  - ĐƯỜNG VÒNG: exec vào Pod

Không cờ nào: Group:labflow-viewers

Tổng: 13 chủ thể, 12 có cờ — trực tiếp 6, tương đương 1, tự nâng quyền 3, đường vòng 2 (một chủ thể có thể nằm ở nhiều loại).</div>
<p>Đọc kết quả: chỉ <code>labflow-viewers</code> sạch. Nhóm <code>labflow-dev</code> tưởng chỉ "tạo Pod" nhưng đó là đường vòng tới mọi Secret/ServiceAccount trong namespace Pod chạy; nhóm <code>labflow-platform</code> có <code>escalate</code>+<code>bind</code> nên tự phong mình bất cứ vai nào; <code>bot-sre</code> mạo danh được ai tuỳ ý. Đây chính là loại phát hiện mà bài lab 5.6 và việc rà quyền định kỳ ở công ty nhắm tới.</p>
<div class="callout ok"><p><strong>Hai lệnh tra tại chỗ</strong> (cho người học trên cụm kind/kubeadm): <code>kubectl auth whoami</code> (tôi đang là ai — cụm trả danh tính và nhóm mà apiserver rút ra) và <code>kubectl auth can-i --list</code> (tôi làm được gì). Để biết <em>ngược lại</em> — "ai làm được động từ X trên tài nguyên Y?" — kubectl không có lệnh gốc; người ta dùng plugin cộng đồng (kiểu "who-can") hoặc tự duyệt JSON như trên. Trước khi cài plugin vào máy có quyền cao, hãy đọc mã nguồn nó.</p></div>

<h3>6. Lối vào khẩn cấp (break-glass): thiết kế và ghi lại</h3>
<p>Tên gọi lấy từ hộp báo cháy "đập kính khi khẩn cấp": bình thường đóng kín, đập ra thì ai cũng biết. <strong>Break-glass</strong> là cách <em>có kế hoạch</em> để một người có được toàn quyền trong giờ phút sự cố mà không phải để sẵn toàn quyền cho ai hằng ngày. Cụm kubeadm tự có hai "kính" sẵn (bài 5.1): <code>admin.conf</code> (nhóm <code>kubeadm:cluster-admins</code>, có thể gỡ bằng cách xoá ClusterRoleBinding — tách riêng như vậy chỉ từ kubeadm 1.29; cụm tạo bằng bản cũ hơn thì <code>admin.conf</code> cũng thuộc <code>system:masters</code> và không gỡ được bằng binding) và <code>super-admin.conf</code> (nhóm <code>system:masters</code>, <em>không</em> đi qua phân quyền nên không gỡ quyền bằng binding được). Hai tệp này nằm trên máy control plane; ai vào được máy đó bằng root là lấy được chìa. Vì thế <strong>quyền SSH root vào control plane cũng là một dạng cluster-admin</strong> và phải được kiểm soát tương xứng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có sự cố + ticket</span><span class="lz-d">Ghi: ai yêu cầu, vì sao RBAC thường không đủ, dự định làm gì.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Người xin tạo CSR</span><span class="lz-d">CN theo mẫu <code>bg-NgàyThángNăm-tên</code>, O = <code>labflow-breakglass</code>, <code>expirationSeconds: 3600</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Người thứ hai duyệt</span><span class="lz-d">Soát CN/O/hạn theo checklist (mô phỏng bên dưới) rồi <code>kubectl certificate approve</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm việc, có người ngồi cạnh</span><span class="lz-d">Mọi lệnh đi qua audit log (bài 5.5) dưới tên <code>bg-…</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Hết hạn + báo cáo</span><span class="lz-d">Chứng chỉ tự hết hạn sau một giờ; trong thời hạn đã quy định (bài tự đặt ví dụ 48 giờ) viết báo cáo đối chiếu audit với ticket.</span></div>
</div>
<p>Điểm then chốt của thiết kế: ClusterRoleBinding tới <code>cluster-admin</code> được tạo <em>sẵn</em> cho một nhóm mà <strong>không ai</strong> thuộc nhóm đó lúc bình thường (tệp <code>breakglass.yaml</code>). Muốn thuộc nhóm phải có một chứng chỉ có <code>O=labflow-breakglass</code> — thứ chỉ có được qua CSR được duyệt, hạn ngắn.</p>
<pre><code class="language-yaml"># Lối vào khẩn cấp: nhóm labflow-breakglass được gắn cluster-admin TRƯỚC, nhưng KHÔNG AI thuộc nhóm đó lúc bình thường.
# Lúc sự cố mới cấp một chứng chỉ ngắn hạn có O=labflow-breakglass (CSR, hạn 1 giờ) — xem 07-breakglass-csr.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-breakglass
  annotations:
    labflow.example/muc-dich: "lối vào khẩn cấp; mỗi lần dùng phải có ticket và báo cáo sau sự cố"
subjects:
- kind: Group
  name: labflow-breakglass
  apiGroup: rbac.authorization.k8s.io
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin</code></pre>
<p>Demo kế dựng đơn xin thật bằng <code>openssl</code>, viết CertificateSigningRequest vào <code>csr-breakglass.yaml</code>, đọc lại bằng js-yaml, rồi chạy <strong>bộ soát đơn của người duyệt thứ hai</strong>. Các quy tắc soát là do bài tự đặt cho cụm LabFlow (không phải quy định của Kubernetes). Bước <em>ký</em> thuộc về kube-controller-manager ở cụm thật nên bài này không tạo ra chứng chỉ đã ký:</p>
<div class="out">THẬT (openssl + js-yaml): đã ghi chay/cka-5-4-rbac-quan-tri/csr-breakglass.yaml
  kind=CertificateSigningRequest name=bg-20261210-cuong signerName=kubernetes.io/kube-apiserver-client expirationSeconds=3600 usages=client auth
  chủ thể trong CSR (openssl): O=labflow-breakglass,CN=bg-20261210-cuong

Bộ soát đơn của người duyệt thứ hai (quy tắc do bài tự đặt cho cụm LabFlow):
  [ĐẠT] CN đúng mẫu bg-YYYYMMDD-tên
  [ĐẠT] chỉ MỘT nhóm, đúng labflow-breakglass (không system:masters)
  [ĐẠT] signer là kube-apiserver-client
  [ĐẠT] hạn không quá 3600 giây
  [ĐẠT] usages chỉ gồm client auth
  → có thể &#96;kubectl certificate approve&#96; (sau khi đối chiếu ticket).

Hai đơn xấu để thử bộ soát:
  CN=bg-20261210-cuong,O=system:masters      (xin nhóm system:masters) → TỪ CHỐI
  CN=cuong,O=labflow-breakglass              (CN không theo mẫu bg-…) → TỪ CHỐI</div>
<p><strong>Ai được phép duyệt ở tầng RBAC?</strong> "Người thứ hai" không thể là ai cũng được: duyệt CSR cần <em>hai</em> quyền riêng — <code>update</code> trên <code>certificatesigningrequests/approval</code>, và động từ <code>approve</code> trên tài nguyên <code>signers</code> với <code>resourceNames</code> là <code>kubernetes.io/kube-apiserver-client</code> (signer cấp chứng chỉ client). Thêm <code>get/list/watch</code> trên <code>certificatesigningrequests</code> để nhìn thấy đơn. Tệp <code>csr-nguoi-duyet.yaml</code> cấp đúng ba rule này cho nhóm <code>labflow-csr-approvers</code>; người xin chỉ cần <code>create</code> CSR, không có quyền duyệt. Hai cảnh báo: (1) <code>approve</code> trên signer client nghĩa là duyệt được <em>mọi</em> tên và nhóm: đơn <code>O=system:masters</code> bị plugin admission có sẵn CertificateSubjectRestriction từ chối ngay lúc tạo, nhưng <code>O=kubeadm:cluster-admins</code> hay bất kỳ nhóm nào bạn đã gắn cluster-admin thì lọt — người duyệt thực chất gần ngang cluster-admin, nên checklist ở bước 3 là hàng rào thật, và nhóm này phải nhỏ, tách khỏi nhóm người xin; (2) đây chính là quyền "duyệt CSR" ở lớp 3 của mục 5.</p>
<pre><code class="language-yaml"># Quyền của NGƯỜI DUYỆT thứ hai (nhóm labflow-csr-approvers): chỉ duyệt đơn chứng chỉ client, không làm gì khác.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-csr-approver
rules:
- apiGroups: ["certificates.k8s.io"]        # thấy được đơn cần duyệt
  resources: ["certificatesigningrequests"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["certificates.k8s.io"]        # quyền 1: ghi vào trạng thái duyệt (kubectl certificate approve)
  resources: ["certificatesigningrequests/approval"]
  verbs: ["update"]
- apiGroups: ["certificates.k8s.io"]        # quyền 2: được duyệt đơn của signer này (và chỉ signer này)
  resources: ["signers"]
  resourceNames: ["kubernetes.io/kube-apiserver-client"]
  verbs: ["approve"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-csr-approvers
subjects:
- kind: Group
  name: labflow-csr-approvers
  apiGroup: rbac.authorization.k8s.io
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-csr-approver</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>super-admin.conf</code> làm lối khẩn cấp hằng ngày.</strong> Nó không có bước cấp phát nên không có "ai xin, ai duyệt"; trong audit log chỉ thấy <code>kubernetes-super-admin</code>, không biết ai thật sự gõ lệnh. Hãy giữ nó cho tình huống mà chính RBAC hỏng (ví dụ lỡ xoá hết binding quản trị, hoặc CSR không ký được) — và khi đã dùng thì xem như một sự cố cần báo cáo.</p></div>
<p><strong>Ghi lại thế nào?</strong> Ba lớp bằng chứng, vì mỗi lớp có chỗ mù: (1) <em>ticket</em> — lý do con người; (2) <strong>audit log</strong> của apiserver — từng yêu cầu: <code>user.username</code>, <code>user.groups</code>, <code>verb</code>, <code>objectRef</code>, <code>responseStatus</code> (cấu hình audit ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a>); (3) <em>nhật ký SSH/journal của máy control plane</em> — ai đã đăng nhập root để lấy <code>super-admin.conf</code> (đã học cách đọc ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash, bài 10.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">bài 9.3</a>). Ngoài ra nên có một cảnh báo tự động khi xuất hiện bất kỳ sự kiện nào của nhóm <code>labflow-breakglass</code> hoặc <code>system:masters</code>.</p>
<p>Demo cuối đọc một tệp audit <strong>mẫu</strong> (<code>audit-mau.jsonl</code>, 9 dòng do bài viết tay theo dạng <code>audit.k8s.io/v1</code> — không phải log của cụm thật) và lập "báo cáo sau sự cố": mọi yêu cầu bởi danh tính khẩn cấp, việc cần giải trình, và cảnh báo với <code>system:masters</code>:</p>
<div class="out">Đọc 9 sự kiện audit MẪU (chay/cka-5-4-rbac-quan-tri/audit-mau.jsonl)

A. Việc làm bởi danh tính khẩn cấp (nhóm labflow-breakglass hoặc system:masters):
  2026-12-09T22:41:10Z  bg-20261209-cuong        get     nodes                              → 200
  2026-12-09T22:43:27Z  bg-20261209-cuong        patch   nodes/worker-2                     → 200  ◀ cần giải trình
  2026-12-09T22:47:52Z  bg-20261209-cuong        get     secrets/prod/db-url                → 200  ◀ cần giải trình
  2026-12-09T22:51:09Z  bg-20261209-cuong        delete  pods/prod/api-7                    → 200  ◀ cần giải trình
  2026-12-10T01:02:44Z  kubernetes-super-admin   create  clusterrolebindings/tmp-admin      → 201  ◀ cần giải trình

B. Gom theo danh tính:
  bg-20261209-cuong: 4 yêu cầu, từ 2026-12-09T22:41:10Z đến 2026-12-09T22:51:09Z, nguồn 10.0.0.8
  kubernetes-super-admin: 1 yêu cầu, từ 2026-12-10T01:02:44Z đến 2026-12-10T01:02:44Z, nguồn 10.0.0.5

C. Yêu cầu bị từ chối (403): 1
  2026-12-08T09:15:41Z  an delete pods/dev/api-0

D. Cảnh báo: 1 yêu cầu bằng system:masters (super-admin.conf) — lối này không có bước cấp phát nên PHẢI đối chiếu với ticket + nhật ký SSH vào máy control plane.</div>
<p>Báo cáo trả lời được ba câu mà ban quản lý hỏi: <em>ai</em> (<code>bg-20261209-cuong</code>), <em>làm gì</em> (đánh dấu nút, đọc một Secret, xoá một Pod prod), <em>khi nào</em> (mười phút). Dòng cuối là chỗ cần điều tra: một người dùng <code>super-admin.conf</code> tạo ClusterRoleBinding <code>tmp-admin</code> lúc 01:02 mà không có CSR nào đi trước — phải đối chiếu ticket và nhật ký SSH.</p>

<h3>7. Góc kẻ xấu — RBAC bị phá bằng chính những thứ "tiện"</h3>
<ul>
<li><strong>Token lộ trong log CI hoặc kho Git.</strong> Một token vĩnh viễn trong Secret mà bị dán vào log pipeline là chìa mở cụm mãi mãi; token có hạn một giờ thì cửa sổ thiệt hại hẹp. (Nếu pipeline nằm ở nền tảng ngoài cụm, xem hướng không cất bí mật dài hạn ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">github-actions, bài 6.3</a>.)</li>
<li><strong>Gắn <code>cluster-admin</code> cho "cho nhanh"</strong>: cho <code>default</code> ServiceAccount, cho nhóm <code>system:serviceaccounts</code> (nghĩa là <em>mọi</em> Pod), hoặc cho một ServiceAccount của pipeline "tạm thời" (đúng hai dòng đáng sợ trong output trên). Tạm thời trong hạ tầng thường là vĩnh viễn.</li>
<li><strong>Quyền "tạo Pod" là quyền đọc Secret trá hình.</strong> Ai tạo được Pod trong một namespace có thể gắn Secret hoặc ServiceAccount của namespace đó vào Pod của mình rồi đọc nội dung. Role <code>edit</code> cũng vậy (mục 2).</li>
<li><strong>Tên role nói dối.</strong> Role tên <code>readonly</code> nhưng luật <code>verbs: ["*"]</code>. Đừng tin tên — dùng bộ quét hoặc đọc <code>rules</code>.</li>
<li><strong>Quyền sửa nhãn trên ClusterRole đang tồn tại = quyền sửa role gộp.</strong> Nhãn <code>aggregate-to-…</code> là một công tắc: gắn nó vào một ClusterRole có sẵn thì <code>rules</code> của role đó chảy vào mọi role gộp chọn nhãn ấy (và tới mọi người được bind); gỡ nhãn thì quyền biến mất. Vì vậy ai có <code>update</code>/<code>patch</code> trên <code>clusterroles</code> phải bị coi như người sửa được role gộp, ngay cả khi họ không đụng tới <code>rules</code>. Đừng dựa vào cơ chế chặn leo thang để tin rằng việc đó an toàn: nó giới hạn luật họ <em>viết</em> vào <code>rules</code>, chứ không đảm bảo chuyện <em>luật nào đang được phát tán cho ai</em>. Cách làm: chỉ vài người được <code>patch</code>/<code>update</code> <code>clusterroles</code>; review thay đổi nhãn như review thay đổi <code>rules</code> (qua pull request trong Git), và đặt cảnh báo audit cho các động từ đó trên <code>clusterroles</code>. Vẫn giữ ClusterRole mảnh trong Git.</li>
<li><strong>Quên gỡ quyền khi người nghỉ.</strong> Đã bàn ở bài 5.3 (mục "Gỡ quyền"): chứng chỉ client không thu hồi được, chỉ gỡ được binding.</li>
</ul>
<p><strong>Một sự cố có thật — Tesla, 2018.</strong> Tháng 2/2018, nhóm nghiên cứu RedLock (CSI) công bố rằng bảng điều khiển quản trị Kubernetes của Tesla mở ra Internet mà không có mật khẩu; trong một Pod ở đó có thông tin truy cập môi trường AWS của Tesla, trong đó có một S3 bucket chứa dữ liệu như telemetry. Kẻ tấn công đã triển khai phần mềm đào tiền ảo (giao thức Stratum) và giữ mức dùng CPU thấp để khó bị phát hiện. RedLock báo qua chương trình bug bounty của Tesla và Tesla đã khắc phục. Nguồn: <a href="https://fortune.com/2018/02/20/tesla-hack-amazon-cloud-cryptocurrency-mining/" target="_blank" rel="noopener">Fortune, 20/02/2018</a>, dẫn báo cáo của RedLock. Bài học nối vào mục này và <em>chỉ</em> điều đó: đừng cấp quyền rộng cho thứ dễ lộ — giao diện quản trị phải bắt xác thực, và Pod/ServiceAccount chạy cạnh nó không nên cầm khoá rộng. Các nguồn không nói chi tiết RBAC bên trong cụm Tesla, nên bài không suy diễn thêm.</p>
<p>Muốn đọc thêm: danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> tập hợp sự cố Kubernetes do chính các đội kể lại.</p>

<h3>8. Trên máy ảo của bạn — chuỗi lệnh thật (loại 2: máy soạn không có cụm)</h3>
<p>Cần cụm kind hoặc kubeadm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>. Làm lần lượt, đối chiếu từng "cần thấy".</p>
<p><strong>(a) Xem ClusterRole gộp có sẵn của cụm:</strong></p>
<pre><code class="language-bash">kubectl get clusterrole admin edit view cluster-admin
kubectl get clusterrole view -o yaml | head -30
kubectl get clusterrole -l rbac.authorization.k8s.io/aggregate-to-view=true
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bốn ClusterRole tồn tại; bản YAML của <code>view</code> có khối <code>aggregationRule.clusterRoleSelectors</code> với <code>matchLabels</code> chứa <code>rbac.authorization.k8s.io/aggregate-to-view: "true"</code> và <code>rules</code> đã được điền sẵn nhiều luật; lệnh thứ ba liệt kê một số ClusterRole mảnh (tên thường bắt đầu <code>system:aggregate-to-view</code>). <strong>Đạt khi:</strong> bạn chỉ ra được một mảnh và nói luật của nó nằm ở đâu trong <code>view</code>.</p></div>
<p><strong>(b) Tạo role gộp của bài và thử thêm mảnh:</strong></p>
<pre><code class="language-bash">cd chay/cka-5-4-rbac-quan-tri
kubectl apply -f cr-gop-quyen.yaml
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl apply -f cr-crd-moi.yaml
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl delete clusterrole labflow-ops-nodes
kubectl get clusterrole labflow-ops -o jsonpath='{.rules[*].resources}'; echo
kubectl get clusterrole view -o jsonpath='{.rules[*].resources}' | tr ' ' '&#92;n' | grep -c bookings
kubectl delete -f cr-crd-moi.yaml        # dọn: gỡ mảnh bookings khỏi view có sẵn của cụm lab
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần in đầu có <code>pods</code>, <code>nodes</code>, <code>events</code> (có thể thêm <code>pods/log</code>); sau khi áp <code>cr-crd-moi.yaml</code> xuất hiện thêm <code>bookings</code> (có thể sau một đến vài giây — vòng gộp chạy bất đồng bộ); sau khi xoá mảnh nodes thì <code>nodes</code> biến mất; lệnh <code>grep -c</code> in <code>1</code> (<code>view</code> có sẵn của cụm đã tự dài thêm <code>bookings</code> nhờ nhãn aggregate-to-view — vì thế bước cuối dọn nó đi). (Lệnh <code>kubectl apply</code> với CRD chưa cài vẫn nhận ClusterRole vì RBAC không kiểm tài nguyên có tồn tại.) <strong>Đạt khi:</strong> ba lần in khác nhau đúng như mô tả; nếu lần hai chưa thấy <code>bookings</code>, chờ vài giây và chạy lại.</p></div>
<p><strong>(c) ServiceAccount, token có hạn và mạo danh để kiểm quyền:</strong></p>
<pre><code class="language-bash">kubectl create namespace build
kubectl create serviceaccount ci -n build
kubectl create rolebinding ci-view --clusterrole=view --serviceaccount=build:ci -n build
TOKEN=$(kubectl create token ci -n build --duration=10m)
echo "$TOKEN" | jq -R 'split(".")[1] | @base64d | fromjson | {sub, aud, iat, exp}'
kubectl auth can-i list pods -n build --as=system:serviceaccount:build:ci
kubectl auth can-i delete pods -n build --as=system:serviceaccount:build:ci
kubectl auth can-i list pods -n default --as=system:serviceaccount:build:ci
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> JSON có <code>sub</code> = <code>system:serviceaccount:build:ci</code>, <code>aud</code> là một danh sách chứa địa chỉ nội bộ của apiserver, và <code>exp − iat</code> đúng bằng 600 (mười phút; server có thể điều chỉnh, tài liệu ghi rõ điều đó — nếu khác, ghi lại con số bạn thấy). Ba lệnh <code>can-i</code> lần lượt in <code>yes</code>, <code>no</code>, <code>no</code>. <strong>Đạt khi:</strong> bạn giải thích được vì sao lệnh thứ ba là <code>no</code> (RoleBinding chỉ có hiệu lực trong <code>build</code>).</p></div>
<p><strong>(d) Liệt kê ai là cluster-admin trên cụm thật của bạn:</strong></p>
<pre><code class="language-bash">kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name as $b | .subjects[]? | [$b, .kind, ((.namespace // "-") + "/" + .name)] | @tsv'
kubectl get rolebindings -A -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.namespace, .metadata.name, (.subjects[]? | .kind + ":" + .name)] | @tsv'
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ít nhất dòng <code>cluster-admin Group -/system:masters</code>. Trên cụm kubeadm thêm <code>kubeadm:cluster-admins</code>. Lệnh thứ hai thường không in gì trên cụm mới. <strong>Đạt khi:</strong> mọi dòng bạn thấy đều giải thích được "vì sao người/robot này cần toàn quyền".</p></div>
<p><strong>(e) Thử lối khẩn cấp (chỉ trong cụm lab của bạn):</strong> áp <code>breakglass.yaml</code>; làm CSR theo đúng quy trình bài 5.3 với <code>CN=bg-&lt;ngàyHômNay&gt;-&lt;tên&gt;</code>, <code>O=labflow-breakglass</code> và <code>expirationSeconds: 3600</code> (bạn có thể dùng <code>csr-breakglass.yaml</code> làm mẫu hình dạng — đổi tên và <code>request</code> theo khoá của bạn); duyệt bằng <code>kubectl certificate approve</code>; rồi ghép kubeconfig và chạy <code>kubectl auth whoami</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>auth whoami</code> in tên <code>bg-…</code> và nhóm <code>labflow-breakglass</code>; <code>kubectl get nodes</code> chạy được dù bạn chưa bao giờ thêm tên này vào binding nào. Bộ ký của cụm có thể giới hạn thời hạn bạn xin — hãy xem <code>openssl x509 -noout -enddate</code> của chứng chỉ nhận được. <strong>Đạt khi:</strong> quyền của bạn có <em>chỉ nhờ</em> nhóm trong chứng chỉ, và bạn nêu được chứng chỉ hết hạn lúc nào.</p></div>

<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com là một VPS chạy Docker Compose, không có cụm, nên không có RBAC của Kubernetes. Nhưng <em>vấn đề</em> thì y hệt: "ai có chìa toàn quyền, và robot dùng chìa gì?". Ở đó chìa toàn quyền là quyền SSH vào VPS (tương đương <code>super-admin.conf</code>: vào được là làm gì cũng được); bí mật nằm ở <code>/opt/…/.env</code> trên VPS (tương đương Secret); script <code>deploy-nha.sh</code> và GitHub Actions là "robot" cầm quyền. Với một người vận hành (là bạn) và một VPS, cách đó hợp lý: thêm RBAC chỉ là thêm lớp phải nuôi. Thứ bạn <em>nên</em> học từ bài này ngay cả ở VPS: không để robot cầm chìa vĩnh viễn (đọc <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">ga-6-3-oidc</a>), và có "sổ ký tên" mỗi khi ai đó dùng quyền root. RBAC có mặt khi có <strong>nhiều người và nhiều đội</strong> dùng chung một cụm: từ lúc đó "chỉ vài người có cluster-admin, còn lại quyền hẹp theo namespace" mới thành nhu cầu thật.</p>

<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quyền gắn cho nhóm, không gắn cho cá nhân.</strong> Nhóm đến từ hệ thống danh tính (SSO/OIDC); ClusterRoleBinding trỏ nhóm. Người vào/ra đội thì đổi nhóm, không đụng RBAC.</li>
<li><strong>RBAC nằm trong Git</strong> (Role/ClusterRole/Binding là manifest), qua pull request có người review; ClusterRole mảnh mang nhãn aggregate cũng vậy.</li>
<li><strong>cluster-admin chỉ vài người</strong>, danh sách có chủ và có ngày rà lại (thường theo quý). Bộ quét như mục 5 chạy định kỳ và so với lần trước.</li>
<li><strong>Robot dùng ServiceAccount hẹp + token ngắn hạn</strong>; không Secret token vĩnh viễn trừ khi có lý do ghi rõ. Tắt <code>automountServiceAccountToken</code> cho Pod không gọi API.</li>
<li><strong>Break-glass có quy trình viết sẵn:</strong> ai được xin, ai duyệt, hạn bao lâu, báo cáo trong bao lâu; cảnh báo khi nhóm khẩn cấp hoặc <code>system:masters</code> xuất hiện trong audit; <code>super-admin.conf</code> cất ở nơi chỉ vài người root vào được và <em>diễn tập</em> mở ra định kỳ như diễn tập khôi phục etcd.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và thường nối danh tính của cloud (IAM/Entra) vào RBAC của cụm; việc vẫn là của đội bạn: ai là cluster-admin trong cụm, role nào gắn cho ai, token của robot. Chi tiết từng nhà cung cấp kiểm tài liệu của họ; EKS sẽ học ở khoá aws-devops-pro.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được giao một kubeconfig hẹp quyền và một việc kiểu "tạo ServiceAccount + token cho pipeline". Việc đúng là xin token ngắn hạn bằng <code>kubectl create token</code> hoặc dùng projected volume, <em>không</em> tạo Secret vĩnh viễn rồi dán vào biến CI; việc nên làm đầu tiên là <code>kubectl auth whoami</code> và <code>can-i --list</code>.</li>
</ul>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Tác vụ 1 (gợi ý 8 phút).</strong> Có namespace <code>build</code>. Tạo ServiceAccount <code>ci</code> ở đó. Tạo ClusterRole <code>deploy-reader</code> chỉ cho phép <code>get</code>,<code>list</code> trên <code>deployments</code> (nhóm <code>apps</code>), rồi gắn nó cho <code>ci</code> <em>chỉ trong namespace</em> <code>build</code> bằng RoleBinding tên <code>ci-deploy-reader</code>. Xin một token 15 phút ghi vào <code>/tmp/ci.token</code>. Chứng minh <code>ci</code> list được Deployment ở <code>build</code> nhưng không list được ở <code>default</code>.</p>
<p><strong>Lời giải:</strong></p>
<ol>
<li><code>kubectl create serviceaccount ci -n build</code></li>
<li><code>kubectl create clusterrole deploy-reader --verb=get,list --resource=deployments.apps</code></li>
<li><code>kubectl create rolebinding ci-deploy-reader --clusterrole=deploy-reader --serviceaccount=build:ci -n build</code></li>
<li><code>kubectl create token ci -n build --duration=15m &gt; /tmp/ci.token</code></li>
<li><code>kubectl auth can-i list deployments.apps -n build --as=system:serviceaccount:build:ci</code> (yes); <code>kubectl auth can-i list deployments.apps -n default --as=system:serviceaccount:build:ci</code> (no)</li>
</ol>
<p><strong>Kiểm:</strong> <code>/tmp/ci.token</code> không rỗng và có ba đoạn cách nhau bởi dấu chấm; hai lệnh can-i in <code>yes</code> rồi <code>no</code>. (Mẹo thi: dùng <code>--serviceaccount=&lt;namespace&gt;:&lt;tên&gt;</code> — viết thiếu namespace là lỗi hay gặp.)</p></div>
<div class="callout ok"><p><strong>Tác vụ 2 (gợi ý 6 phút).</strong> Viết ClusterRole gộp <code>team-view</code> gom mọi ClusterRole có nhãn <code>team=view</code>, và một ClusterRole nhỏ <code>team-view-cm</code> mang nhãn đó cho phép <code>get</code>,<code>list</code> trên <code>configmaps</code>. Kiểm rằng <code>team-view</code> có luật về <code>configmaps</code>.</p>
<p><strong>Lời giải:</strong> <code>kubectl create clusterrole team-view --aggregation-rule="team=view"</code>, rồi <code>kubectl create clusterrole team-view-cm --verb=get,list --resource=configmaps</code> và <code>kubectl label clusterrole team-view-cm team=view</code>. <strong>Kiểm:</strong> <code>kubectl get clusterrole team-view -o jsonpath='{.rules[*].resources}'</code> in <code>configmaps</code> (chờ vài giây nếu chưa thấy).</p></div>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp</th><th>Câu hỏi & trả lời mẫu</th><th>Đào sâu "vì sao" & lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>Role khác ClusterRole thế nào? RoleBinding khác ClusterRoleBinding?</strong> Role thuộc một namespace; ClusterRole không thuộc namespace và dùng được cho tài nguyên cấp cụm. RoleBinding cấp quyền trong một namespace (kể cả khi trỏ tới ClusterRole); ClusterRoleBinding cấp trong mọi namespace.</td><td>Hỏi tiếp: "ClusterRole + RoleBinding cho kết quả gì?" — luật dùng lại nhưng chỉ có hiệu lực trong namespace của binding. Lỗi hay gặp: nói "ClusterRole luôn là quyền toàn cụm".</td></tr>
<tr><td>Intern / fresher</td><td><strong>Làm sao biết ai đang là cluster-admin?</strong> Liệt kê ClusterRoleBinding và RoleBinding có <code>roleRef</code> là <code>cluster-admin</code> (kubectl get … -o json | jq), nhớ kiểm cả role có <code>*</code> và các động từ như <code>escalate</code>/<code>bind</code>.</td><td>Hỏi tiếp: "Chỉ nhìn tên binding đủ chưa?" — chưa, tên có thể nói dối và quyền toàn cụm có đường vòng. Lỗi: chỉ tìm chữ <code>cluster-admin</code>.</td></tr>
<tr><td>1–2 năm</td><td><strong>Token ServiceAccount từ 1.24 khác trước thế nào?</strong> Không còn tự sinh Secret token vĩnh viễn; token cấp qua TokenRequest API, có hạn, có audience, ràng buộc vào Pod; kubelet tự làm mới. Cần token cho CI thì <code>kubectl create token --duration</code>.</td><td>Hỏi tiếp: "Vì sao tốt hơn?" — lộ token chỉ có hại tới hết hạn, và token không dùng sai chỗ nhờ audience. Lỗi: tưởng không thể tạo token vĩnh viễn nữa (vẫn tạo được bằng Secret thủ công).</td></tr>
<tr><td>2–3 năm</td><td><strong>ClusterRole gộp dùng để làm gì?</strong> Gom luật của các ClusterRole mang nhãn khớp selector vào một role; operator thêm quyền cho <code>view</code>/<code>edit</code>/<code>admin</code> có sẵn chỉ bằng một ClusterRole nhỏ có nhãn; sửa tay <code>rules</code> của role gộp bị ghi đè.</td><td>Hỏi tiếp: "User báo Forbidden dù binding không đổi, kiểm gì?" — xem mảnh bị xoá hoặc nhãn bị gõ sai. Lỗi: sửa trực tiếp role gộp.</td></tr>
<tr><td>3+ năm</td><td><strong>Thiết kế lối vào khẩn cấp cho cụm của ngân hàng.</strong> Binding sẵn cho nhóm không ai thuộc; chứng chỉ ngắn hạn qua CSR hai người; audit + cảnh báo theo nhóm; <code>super-admin.conf</code> cất riêng cho lúc RBAC hỏng; báo cáo sau mỗi lần; diễn tập định kỳ.</td><td>Hỏi tiếp: "Chứng chỉ client không thu hồi được — rủi ro?" — vì thế hạn ngắn (một giờ) và quyền nhóm gỡ được bằng cách gỡ binding. Lỗi: để một tài khoản cluster-admin dùng chung "cho nhanh".</td></tr>
</tbody></table>

<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Audit log và mã hoá Secret trong etcd (bằng chứng cho mục 6): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a>; ráp cả chương trong <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">lab bài 5.6</a>.</li>
<li>Namespace mỗi đội, quota và RBAC làm việc cùng nhau: chương 8 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">bài 8.3</a>).</li>
<li>Kiểm toán RBAC sâu và Pod Security: khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (bài 7.3, đang soạn).</li>
<li>Admission (chặn tạo Pod dùng ServiceAccount quyền cao): chương 11 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">bài 11.3</a>).</li>
<li>Khi sự cố xảy ra và bạn phải dùng chìa khẩn cấp: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash chay/cka-5-4-rbac-quan-tri/chay-het.sh</code> rồi đọc <code>04-ai-la-cluster-admin.txt</code>. Thêm vào <code>bindings-cum-mau.yaml</code> một ClusterRole <code>nodes-proxy</code> cho phép <code>get</code> trên <code>nodes/proxy</code> và một binding cho một nhóm; sửa bộ quét để gắn cờ nó (tên trang tài liệu liệt kê quyền này là <em>Role Based Access Control Good Practices</em> — tra mục leo thang quyền). Đoán trước kết quả.</li>
<li>Trên cụm kind/kubeadm làm trọn mục 8(a)–(d).</li>
<li>Tạo ClusterRole gộp của riêng bạn gom ít nhất hai mảnh; xoá một mảnh và đoán quyền nào mất.</li>
<li>Xin một token ServiceAccount 10 phút, giải mã bằng jq, tính <code>exp − iat</code>; so với một token tự gắn trong một Pod bất kỳ (<code>kubectl exec … cat /var/run/secrets/kubernetes.io/serviceaccount/token</code>) — ghi lại hai con số. Hai số này có thể lệch nhau rất xa (600 giây so với khoảng 31,5 triệu giây trên kubeadm mặc định): chính sự lệch đó là điều bài muốn bạn tự thấy.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nêu được đúng hạn thật của token Pod trên <em>cụm của bạn</em> (một con số), và giải thích bằng lời vì sao quyền "tạo Pod" cần được coi là quyền nhạy cảm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ClusterRole (bảng luật không gắn namespace)</span><span class="v">Tập luật quyền; phạm vi hiệu lực do binding quyết định.</span></div>
  <div class="kv"><span class="k">aggregationRule (quy tắc gộp)</span><span class="v">Khai selector nhãn; control plane điền <code>rules</code> bằng luật của mọi ClusterRole khớp.</span></div>
  <div class="kv"><span class="k">ServiceAccount (tài khoản cho tiến trình)</span><span class="v">Danh tính của Pod/robot; tên RBAC thấy là <code>system:serviceaccount:&lt;ns&gt;:&lt;tên&gt;</code>.</span></div>
  <div class="kv"><span class="k">bound token (token ràng buộc)</span><span class="v">Token có hạn, có audience, gắn với một đối tượng (Pod…); cấp qua TokenRequest API.</span></div>
  <div class="kv"><span class="k">projected volume (volume chiếu)</span><span class="v">Cách kubelet gắn token vào Pod thành một tệp và tự làm mới.</span></div>
  <div class="kv"><span class="k">audience (đối tượng nhận token)</span><span class="v">Trường <code>aud</code>: token chỉ có giá trị với bên được ghi tên.</span></div>
  <div class="kv"><span class="k">escalate / bind / impersonate (nâng quyền / gắn role / mạo danh)</span><span class="v">Ba động từ đặc biệt cho phép vượt qua rào chặn leo thang hoặc đóng vai người khác.</span></div>
  <div class="kv"><span class="k">break-glass (lối vào khẩn cấp)</span><span class="v">Cách có kế hoạch để có toàn quyền tạm thời, ngắn hạn, có duyệt và có dấu vết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>ClusterRole chỉ là bản luật; phạm vi do binding quyết: với RoleBinding là một namespace, với ClusterRoleBinding là cả cụm.</li>
<li>ClusterRole gộp (<code>aggregationRule</code>) tự điền <code>rules</code> từ các mảnh có nhãn khớp; sửa tay role gộp bị ghi đè, xoá mảnh hay gõ sai nhãn làm quyền biến mất lặng lẽ.</li>
<li>Token ServiceAccount hiện đại có hạn, có audience, ràng buộc đối tượng và kubelet tự làm mới; token vĩnh viễn (Secret thủ công) chỉ là lựa chọn cuối — và hạn thật phải do bạn đo bằng cách giải mã <code>exp</code>.</li>
<li>Quyền toàn cụm có bốn lớp: trực tiếp, tương đương (<code>*</code>), tự nâng quyền (<code>escalate</code>/<code>bind</code>/<code>impersonate</code>, duyệt CSR) và đường vòng (đọc Secret, tạo Pod, exec) — phải quét cả bốn.</li>
<li>Break-glass tốt: binding sẵn cho nhóm trống, chứng chỉ ngắn hạn qua CSR hai người, audit và cảnh báo theo nhóm, báo cáo sau mỗi lần; <code>super-admin.conf</code> chỉ cho lúc RBAC hỏng.</li>
<li>Một VPS + script (như cuongthai.com) chưa cần RBAC, nhưng nguyên tắc "robot không cầm chìa vĩnh viễn, dùng quyền root phải ký sổ" thì vẫn đúng.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Nguồn chính của bài: Role/ClusterRole, binding, ClusterRole gộp (aggregation), bốn role dành cho người dùng và quy tắc chặn leo thang.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Role Based Access Control Good Practices</span><span class="lc-sub">Danh sách quyền nguy hiểm (escalate, bind, impersonate, đọc Secret, tạo Pod…) mà bộ quét của bài dựa vào.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/service-accounts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Service Accounts</span><span class="lc-sub">Token ServiceAccount có hạn, ràng buộc đối tượng, projected volume và cách xin token qua TokenRequest.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">Tên người dùng và nhóm của ServiceAccount, chứng chỉ client, token và OIDC — nền cho mục RBAC.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">admin.conf, super-admin.conf và nhóm kubeadm:cluster-admins — hai chìa khẩn cấp có sẵn của cụm kubeadm.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại; tìm các ca về quyền và token.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Audit logging and encrypting Secrets at rest|||5.5 — Audit log và mã hoá Secret khi lưu",
      slug: "cka-5-5-audit-ma-hoa",
      type: "LESSON",
      isFreePreview: true,
      description: "Chính sách audit (None/Metadata/Request/RequestResponse), đọc audit log tìm ai xoá gì, EncryptionConfiguration, xoay khoá và KMS, rồi xác minh Secret trong etcd đã mã hoá — kèm jq, kubectl client, openssl-style mô phỏng Node chạy thật và chuỗi lệnh cho cụm kubeadm của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Audit log and Secret encryption</span>
<h2>The audit log tells you "who did what", encryption at rest tells you "what a thief who copies the disk can read" — and both only work once you enable them, mount them correctly and test them yourself</h2>
<p class="lead">The last two lessons taught you to grant access to people and robots. This lesson answers the two questions that come after access: <strong>when something happens, who did what, when and from where?</strong> (the audit log of kube-apiserver) and <strong>if someone copies the control-plane disk or an etcd snapshot, can they read the passwords?</strong> (encryption of Secrets at rest). You will write an audit policy, read the log to find out who deleted a Deployment, write an <code>EncryptionConfiguration</code>, rotate the key, and <em>verify with your own eyes</em> that etcd no longer holds plain text.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-5-audit-ma-hoa/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-5-audit-ma-hoa/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short reminder — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a>: every request passes through <strong>kube-apiserver</strong> along authentication → authorization → admission → write to etcd, and the flags <code>--audit-policy-file</code> and <code>--encryption-provider-config</code> are where today's two features plug in. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">lesson 4.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: by default Secrets sit in etcd in readable form, so an unencrypted snapshot is a "password vault". In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">lesson 5.4</a>: the break-glass path must leave a trace in the audit log — today you build the place where that trace is stored.</p></div>
<p>How your application <em>uses</em> a Secret (mounting it into a Pod, environment variables, why base64 is not encryption) is covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">the kubernetes course, lesson 4.2</a> (still being written), so this lesson explains the parts it needs. Deeper auditing — collecting audit logs in one place and hunting for anomalies — will be covered in the <a href="/courses/cloud-container-security">cloud-container-security</a> course (lessons 7.4 and 7.5, being written).</p>
<p>Picture our building again. The front desk (kube-apiserver) already checks badges and permissions. Today we add two things. <strong>One: cameras and a visitor logbook</strong> (audit) — who came in, what they asked for, whether they were allowed; you choose the level of detail: only "who-did-what", or also a copy of the papers they carried. <strong>Two: a safe with its own key for the confidential-records room</strong> (Secret encryption) — even if a thief carries the whole master ledger (etcd) out of the building, the secret pages are gibberish without the key.</p>

<h3>2. Audit: what one request leaves behind, and the four levels of detail</h3>
<p>Each request reaching kube-apiserver goes through <strong>stages</strong>, and audit can record at each one:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">RequestReceived</span><span class="lz-d">As soon as the handler receives the request, before it goes further. The result is not known yet.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">ResponseStarted</span><span class="lz-d">Response headers sent, body not yet. Only for long-running requests such as <code>watch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">ResponseComplete</span><span class="lz-d">Response body fully sent. This is the event you read most often: it carries the result code (200, 403…).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Panic</span><span class="lz-d">A serious failure occurred while handling the request.</span></div>
</div>
<p>The <strong>level</strong> decides <em>how much</em> is recorded for each event. According to the <em>Auditing</em> page on kubernetes.io there are four levels:</p>
<table>
<thead><tr><th>Level</th><th>What is recorded</th><th>Use it for</th></tr></thead>
<tbody>
<tr><td><code>None</code></td><td>Events matching this rule are not recorded</td><td>Noisy, useless traffic: <code>kube-proxy</code> watching endpoints, <code>/healthz</code> checks</td></tr>
<tr><td><code>Metadata</code></td><td>Who (user), when, verb, resource, outcome — <em>no</em> request/response body</td><td>The default for most things; <strong>the highest level you should use for Secrets/ConfigMaps</strong> (no bodies recorded)</td></tr>
<tr><td><code>Request</code></td><td>Metadata + the request body (what the user sent); no response body</td><td>Changing/deleting workloads: you want to know "what it was changed to"</td></tr>
<tr><td><code>RequestResponse</code></td><td>Metadata + request body + response body</td><td>RBAC: you want to see exactly which permissions were granted and what the created object looks like</td></tr>
</tbody></table>
<p>The higher the level, the more the log grows and the more likely it is to contain sensitive data. The documentation states that <code>Request</code> and <code>RequestResponse</code> do not apply to "non-resource" requests (such as <code>/healthz</code>).</p>

<h3>3. The audit policy: the first matching rule wins</h3>
<p>You do not switch "audit" on like a light; you hand kube-apiserver a <strong>policy file</strong> (<code>audit.k8s.io/v1</code>, <code>kind: Policy</code>) containing a list of rules. Each event is compared with the rules <strong>from top to bottom</strong>, and the <em>first matching rule</em> sets the level. Two details from the documentation: the <code>rules</code> list is required (a policy with no rules is invalid), and if you do <em>not</em> pass <code>--audit-policy-file</code>, <strong>no events are recorded at all</strong> — the cluster stays silent until you turn it on. This is the LabFlow cluster's file:</p>
<pre><code class="language-yaml"># Chính sách audit của cụm LabFlow (bài 5.5). Luật được xét TỪ TRÊN XUỐNG; luật khớp đầu tiên quyết định mức ghi.
apiVersion: audit.k8s.io/v1
kind: Policy
# Không ghi giai đoạn "vừa nhận yêu cầu" — mỗi yêu cầu chỉ để lại một sự kiện ResponseComplete.
omitStages:
  - "RequestReceived"
rules:
  # 1. Ồn mà vô ích: kube-proxy theo dõi (watch) endpoints/services liên tục.
  - level: None
    users: ["system:kube-proxy"]
    verbs: ["watch"]
    resources:
      - group: ""
        resources: ["endpoints", "services"]
  # 2. Kiểm tra sức khoẻ và phiên bản mà mọi người đã đăng nhập hay gọi.
  - level: None
    userGroups: ["system:authenticated"]
    nonResourceURLs: ["/healthz*", "/livez*", "/readyz*", "/version"]
  # 3. Secret và ConfigMap: CHỈ Metadata. Ghi thân yêu cầu = chép bí mật vào file log.
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  # 4. Quyền truy cập (RBAC): ghi cả yêu cầu và phản hồi để biết ai được cấp gì.
  - level: RequestResponse
    resources:
      - group: "rbac.authorization.k8s.io"
        resources: ["roles", "rolebindings", "clusterroles", "clusterrolebindings"]
  # 5. Sửa/xoá Pod, Deployment: ghi thân yêu cầu (biết đã đổi thành gì).
  - level: Request
    verbs: ["create", "update", "patch", "delete", "deletecollection"]
    resources:
      - group: ""
        resources: ["pods", "namespaces", "services"]
      - group: "apps"
        resources: ["deployments", "statefulsets", "daemonsets"]
  # 6. Còn lại: Metadata (ai, làm gì, lên cái gì, kết quả).
  - level: Metadata</code></pre>
<p>Read it top to bottom: (1–2) drop the noise; (3) <strong>Secrets and ConfigMaps only at Metadata</strong>; (4) RBAC recorded in full, because "who was granted what" is evidence in an investigation; (5) changes and deletions of Pods and Deployments record the request body; (6) everything else Metadata. The <code>omitStages</code> line at the top drops the <code>RequestReceived</code> stage so each request produces <em>one</em> event instead of two.</p>
<div class="callout danger"><p><strong>Why Secrets must never be at Request/RequestResponse:</strong> the request body of a Secret <em>is the secret</em> (in base64). Writing it to the audit log copies every password into an ordinary text file, sitting on an unencrypted disk and possibly forwarded to a log store. Encrypting etcd while forgetting this is like locking the safe and taping a copy of the key to the door.</p></div>
<p>The Node simulation below reads <em>this very</em> <code>audit-policy.yaml</code> and applies the "first match wins" rule (the rule comes from the <em>Auditing</em> page). It <strong>ignores</strong> <code>resourceNames</code>, <code>namespaces</code>, subresources and <code>*</code> in resource names — and it is not the real kube-apiserver:</p>
<div class="out">Đọc 6 luật từ chay/cka-5-5-audit-ma-hoa/audit-policy.yaml

kube-proxy theo dõi endpoints    → luật #1 → None
an gọi /readyz                   → luật #2 → None
minh đọc Secret db-url           → luật #3 → Metadata
bao tạo clusterrolebinding       → luật #4 → RequestResponse
bao xoá Deployment               → luật #5 → Request
bao liệt kê Deployment           → luật #6 → Metadata
an xoá Pod                       → luật #5 → Request
CI sửa Node                      → luật #6 → Metadata</div>
<p>The end of the output is the reordering experiment — a catch-all rule moved to the top:</p>
<div class="out">Nếu lỡ đặt luật bắt-hết (Metadata) LÊN ĐẦU danh sách:
bao tạo clusterrolebinding       → luật #1 → Metadata
bao xoá Deployment               → luật #1 → Metadata</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the catch-all rule (<code>level: Metadata</code> with no conditions) first.</strong> Because the first matching rule wins, an unconditional rule at the top swallows every event; the <code>RequestResponse</code> rule for RBAC below it is never reached — like the last two lines above. Specific rules go on top, general rules at the bottom. Every time you edit the policy, re-run a set of test cases like this simulation before pushing it to the control plane.</p></div>

<h3>4. Enabling audit and encryption on a kubeadm cluster — and how to kill the cluster</h3>
<p>Both jobs work the same way: kube-apiserver runs inside a <strong>container</strong> of a static pod (lesson 1.5), so every file it needs to read or write must be <strong>mounted</strong> from the host into the container. Three things must go in: the policy file (read), the log directory (write), and the directory holding the <code>EncryptionConfiguration</code> (read). With kubeadm the standard way is to declare them in the <code>ClusterConfiguration</code> (lesson 2.4) — the <code>apiServer.extraArgs</code> and <code>apiServer.extraVolumes</code> sections. Note the <code>kubeadm.k8s.io/v1beta4</code> format: <code>extraArgs</code> is a <strong>list</strong> of <code>name</code>/<code>value</code> pairs (unlike the "map" style of v1beta3 mentioned in lesson 2.4).</p>
<pre><code class="language-yaml"># Phần ClusterConfiguration thêm audit + mã hoá cho cụm kubeadm (định dạng v1beta4: extraArgs là DANH SÁCH name/value).
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
apiServer:
  extraArgs:
    - name: audit-policy-file
      value: /etc/kubernetes/audit-policy.yaml
    - name: audit-log-path
      value: /var/log/kubernetes/audit/audit.log
    - name: audit-log-maxage
      value: "7"
    - name: audit-log-maxbackup
      value: "5"
    - name: audit-log-maxsize
      value: "100"
    - name: encryption-provider-config
      value: /etc/kubernetes/enc/enc-config.yaml
  extraVolumes:
    - name: audit-policy
      hostPath: /etc/kubernetes/audit-policy.yaml
      mountPath: /etc/kubernetes/audit-policy.yaml
      readOnly: true
      pathType: File
    - name: audit-log
      hostPath: /var/log/kubernetes/audit
      mountPath: /var/log/kubernetes/audit
      readOnly: false
      pathType: DirectoryOrCreate
    - name: enc
      hostPath: /etc/kubernetes/enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
      pathType: DirectoryOrCreate</code></pre>
<p>The three log flags <code>maxage</code> (days to keep old files), <code>maxbackup</code> (how many old files to keep) and <code>maxsize</code> (MB per file before rotation) matter a lot: the audit log is a file that <strong>only grows</strong> on the control-plane disk — usually the same disk as etcd (lesson 1.3). With no limits it can slowly eat etcd's room, and an etcd out of disk space means the whole cluster stops writing.</p>
<p>The <code>ClusterConfiguration</code> block above is only a <em>declaration</em>. <strong>Editing the <code>kubeadm-config</code> ConfigMap</strong> (where the cluster stores the <code>ClusterConfiguration</code>, in the <code>kube-system</code> namespace) <strong>or just saving a YAML file does not change the flags of a running kube-apiserver</strong>: the process flags change only when the static-pod manifest changes. So there are two paths:</p>
<ul>
<li><strong>(a) A new cluster:</strong> create the three paths on the control-plane machine first (policy file, log directory, enc directory), then run <code>sudo kubeadm init --config kubeadm-audit-enc.yaml</code> (if needed, put an <code>InitConfiguration</code> in the same file — see lesson 2.4). kubeadm generates a kube-apiserver manifest that already has the flags and mounts.</li>
<li><strong>(b) A running cluster:</strong> edit <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> directly on each control plane (step by step in section 10): the kubelet notices the file change and restarts the static pod. <strong>Also</strong> write the same configuration into the cluster's <code>ClusterConfiguration</code> (for example <code>kubectl -n kube-system edit cm kubeadm-config</code>, adding <code>extraArgs</code>/<code>extraVolumes</code> to the <code>ClusterConfiguration</code> part).</li>
</ul>
<p><strong>Why (b) needs both:</strong> <code>kubeadm upgrade</code> (lesson 3.2) <em>regenerates</em> the control-plane manifests from the <code>ClusterConfiguration</code> stored in the cluster. A flag that exists only in a hand-edited manifest disappears at the next upgrade: kube-apiserver still starts, but audit is gone, encryption is gone, and no error tells you. Check kubeadm's <em>Customizing control plane configuration</em> and <em>Reconfiguring a cluster</em> pages before doing this on a real cluster.</p>
<p>Below is a trimmed static-pod manifest, the <strong>broken version</strong> (the correct one is <code>apiserver-mau.yaml</code> in the same directory), followed by a <strong>Node simulation</strong> that reads the YAML with js-yaml and checks whether each flag points to a path that is mounted. It checks mounts only — it does <em>not</em> run kube-apiserver and does not read file contents:</p>
<pre><code class="language-yaml"># Bản HỎNG: quên mount thư mục enc (chỉ khai cờ), và nhật ký audit trỏ vào đường dẫn không được mount.
apiVersion: v1
kind: Pod
metadata:
  name: kube-apiserver-cp1
  namespace: kube-system
spec:
  containers:
    - name: kube-apiserver
      image: registry.k8s.io/kube-apiserver:v1.37.4
      command:
        - kube-apiserver
        - --audit-policy-file=/etc/kubernetes/audit-policy.yaml
        - --audit-log-path=/var/log/audit/audit.log
        - --encryption-provider-config=/etc/kubernetes/enc/enc-config.yaml
      volumeMounts:
        - name: audit-policy
          mountPath: /etc/kubernetes/audit-policy.yaml
          readOnly: true
  volumes:
    - name: audit-policy
      hostPath: {path: /etc/kubernetes/audit-policy.yaml, type: File}</code></pre>
<div class="out">apiserver-mau.yaml: không thấy lỗi mount
apiserver-hong.yaml: 2 lỗi
  ✗ --audit-log-path=/var/log/audit/audit.log: KHÔNG có volumeMount nào phủ đường dẫn này (log không ra được ngoài container, mất khi container tạo lại)
  ✗ --encryption-provider-config=/etc/kubernetes/enc/enc-config.yaml: KHÔNG có volumeMount nào phủ đường dẫn này (trong container không có tệp này ⇒ kube-apiserver không khởi động được)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — declaring the flag but forgetting the mount, or one wrong character in the config file.</strong> If <code>--encryption-provider-config</code> points at a file the container cannot see (or the YAML is wrong), kube-apiserver <em>cannot start</em>. Then <code>kubectl</code> answers <code>connection refused</code> — you lose exactly the tool you need to fix it. The way out: stand on the control-plane machine, use <code>crictl ps -a</code> and <code>crictl logs</code> (lesson 1.5) to read the last error line of the kube-apiserver container, then put the backup manifest back. <strong>Always back up the manifest outside the <code>manifests/</code> directory</strong> before editing — the kubelet treats every file in that directory as a static pod.</p></div>

<h3>5. Reading the audit log: who deleted what?</h3>
<p>The log is a JSON file with one event per line (<code>audit.log</code>). The fields you use every day (per the <code>audit.k8s.io/v1</code> Event API reference):</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>user.username</code>, <code>user.groups</code></span><span class="v">The authenticated identity — exactly the <code>CN</code>/<code>O</code> in the certificate (lesson 5.3) or the ServiceAccount name.</span></div>
  <div class="kv"><span class="k"><code>impersonatedUser</code></span><span class="v">Present when someone used <code>--as</code> to "play" another identity: <code>user</code> is the person who <em>really</em> typed the command.</span></div>
  <div class="kv"><span class="k"><code>verb</code>, <code>objectRef</code></span><span class="v">What was done (<code>get</code>, <code>delete</code>, <code>patch</code>…) to what (<code>resource</code>, <code>namespace</code>, <code>name</code>).</span></div>
  <div class="kv"><span class="k"><code>responseStatus.code</code></span><span class="v">The outcome: 200/201 success, 403 denied by authorization…</span></div>
  <div class="kv"><span class="k"><code>sourceIPs</code>, <code>userAgent</code></span><span class="v">From where and with which tool (<code>kubectl</code>, Argo CD, a controller…).</span></div>
  <div class="kv"><span class="k"><code>requestObject</code>, <code>responseObject</code></span><span class="v">Request/response bodies — only present at the Request/RequestResponse level.</span></div>
</div>
<p>The lesson's <code>audit-mau.jsonl</code> is <strong>sample data written by the lesson itself</strong> in that format (nine events; generated by <code>tao-audit-mau.mjs</code>) — it is <em>not</em> the log of a real cluster, because the authoring machine has no cluster. The scenario: on Thursday morning the Deployment <code>labflow-api</code> disappears. The program below reads the log and answers "who deleted what":</p>
<div class="out">Đọc 9 sự kiện MẪU từ chay/cka-5-5-audit-ma-hoa/audit-mau.jsonl; có 4 lệnh xoá.

2026-12-10T10:47:05Z  deployments/labflow/labflow-api                bởi bao
    mã 200 · từ 10.0.0.44 · mức Request · NGƯỜI/CÔNG CỤ
2026-12-10T10:47:05Z  replicasets/labflow/labflow-api-6d9f7          bởi system:serviceaccount:kube-system:generic-garbage-collector
    mã 200 · từ 10.0.0.11 · mức Metadata · ROBOT (hệ thống) — tìm người đứng sau
2026-12-10T10:47:06Z  pods/labflow/labflow-api-6d9f7-x2kqp           bởi system:serviceaccount:kube-system:generic-garbage-collector
    mã 200 · từ 10.0.0.11 · mức Request · ROBOT (hệ thống) — tìm người đứng sau
2026-12-10T10:52:20Z  pods/labflow/labflow-worker-0                  bởi kubernetes-admin (đóng vai an)
    mã 200 · từ 10.0.0.8 · mức Request · NGƯỜI/CÔNG CỤ</div>
<p>Two things stand out. <strong>One:</strong> the two middle entries are a system "robot" (the garbage collector of the controller-manager) deleting the ReplicaSet and the Pod. That is <em>not</em> the culprit: deleting a Deployment cascades to its child objects, and the controller does the work. (The name <code>system:serviceaccount:kube-system:generic-garbage-collector</code> is right only when the controller-manager runs with <code>--use-service-account-credentials</code> — kubeadm turns it on by default; without that flag all controllers share one identity and the name in the log differs. The sample data illustrates only the kubeadm case and has not been checked on a real cluster.) The real person is <code>bao</code> in the first entry. <strong>Two:</strong> the last entry shows <code>kubernetes-admin</code> impersonating <code>an</code> — if you only looked at <code>impersonatedUser</code> you would blame the wrong person. The back-tracing below is the program's own <em>heuristic</em> (same namespace, within 5 seconds), not a field that exists in the log:</p>
<div class="out">Truy ngược (heuristic: cùng namespace, robot xoá trong vòng 5 giây sau lệnh của người):
  replicasets/labflow-api-6d9f7 ← bao đã xoá deployments/labflow-api
  pods/labflow-api-6d9f7-x2kqp ← bao đã xoá deployments/labflow-api

Secret bị đọc: 2 lần; có requestObject/responseObject trong log không? KHÔNG (đúng thiết kế mức Metadata)</div>
<p>On a real cluster you would not write Node but use <code>jq</code> directly on the log file on the control-plane machine. The output below is real <code>jq</code> running on the sample file — the same commands work on <code>/var/log/kubernetes/audit/audit.log</code> (add <code>sudo</code>):</p>
<div class="out">$ jq -r 'select(.verb=="delete") | [.stageTimestamp,.user.username,.objectRef.resource,.objectRef.name,.responseStatus.code]|@tsv'
2026-12-10T10:47:05Z	bao	deployments	labflow-api	200
2026-12-10T10:47:05Z	system:serviceaccount:kube-system:generic-garbage-collector	replicasets	labflow-api-6d9f7	200
2026-12-10T10:47:06Z	system:serviceaccount:kube-system:generic-garbage-collector	pods	labflow-api-6d9f7-x2kqp	200
2026-12-10T10:52:20Z	kubernetes-admin	pods	labflow-worker-0	200

$ jq -r 'select(.objectRef.name=="labflow-api") | "&#92;(.stageTimestamp) &#92;(.verb) &#92;(.user.username)"'
2026-12-10T08:05:40Z patch system:serviceaccount:labflow:ci-deploy
2026-12-10T10:47:05Z delete bao

$ jq -r 'select(.impersonatedUser) | "&#92;(.user.username) đóng vai &#92;(.impersonatedUser.username)"'
kubernetes-admin đóng vai an

$ jq -r 'select(.responseStatus.code&gt;=400) | "&#92;(.user.username) &#92;(.verb) &#92;(.objectRef.resource)/&#92;(.objectRef.name) -&gt; &#92;(.responseStatus.code)"'
system:serviceaccount:labflow:ci-deploy get secrets/db-url -&gt; 403

$ jq -r '.level' ... | sort | uniq -c
   4 Metadata
   4 Request
   1 RequestResponse</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — naming the "deleter" from the last line only.</strong> In a cluster many actions are chain reactions; and <code>impersonatedUser</code>, shared ServiceAccount tokens or Argo CD all make "user" something other than the person you expect. Trace from the <em>root object</em> (<code>objectRef.name</code>) along time, cross-check <code>userAgent</code> + <code>sourceIPs</code>, then ask the real person. And remember: at the Metadata level the log does not tell you the old content — you know <em>who deleted</em> it but not <em>what it looked like</em>; the content must come from Git or a backup (lesson 4.2).</p></div>
<p><strong>When does audit see nothing?</strong> (1) When someone takes a side road around kube-apiserver — calling <code>etcdctl</code> directly with etcd certificates (lesson 4.1), or having root on the control-plane machine; (2) when the event matches a <code>None</code> rule; (3) when the log file is deleted or edited by someone with root. That is why companies usually <strong>ship the log out immediately</strong> (an agent reads the file and pushes it to a central log system, or kube-apiserver's webhook backend), and set alerts for exactly the things seen in lesson 5.4: use of the emergency group, creation of a cluster-admin binding. Rotate the file with <code>--audit-log-maxsize/maxage/maxbackup</code> (declared in section 4); for reading logs on a Linux machine in general see <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3</a> (further reading).</p>

<h3>6. Secrets in etcd: base64 is not encryption</h3>
<p>This one you must see with your own eyes. The command below uses <code>kubectl</code> v1.34.1 (client side only, no cluster needed) to generate a Secret manifest with a <em>sample</em> password; then <code>base64 -d</code> reverses it. The output is real:</p>
<div class="out">$ kubectl create secret generic db-url --from-literal=url=postgres://labflow:Mau-Khong-Phai-Mat-Khau-That@db:5432/labflow -n labflow --dry-run=client -o yaml
apiVersion: v1
data:
  url: cG9zdGdyZXM6Ly9sYWJmbG93Ok1hdS1LaG9uZy1QaGFpLU1hdC1LaGF1LVRoYXRAZGI6NTQzMi9sYWJmbG93
kind: Secret
metadata:
  name: db-url
  namespace: labflow

$ grep url: db-url.yaml | awk '{print $2}' | base64 -d
postgres://labflow:Mau-Khong-Phai-Mat-Khau-That@db:5432/labflow</div>
<p>A Secret's <code>data</code> field is only base64 — a way of <em>encoding characters</em> so arbitrary bytes fit in YAML/JSON; anyone can decode it with no key. By default (the <code>identity</code> provider) kube-apiserver writes the Secret to etcd in that form, under the key <code>/registry/secrets/&lt;namespace&gt;/&lt;name&gt;</code>. Whoever can read etcd (or a snapshot — lesson 4.2, or the control-plane machine's disk) can read every password in the cluster. <strong>Encryption at rest</strong> adds a step to the path: kube-apiserver encrypts before writing to etcd and decrypts when reading.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Write</span><span class="lz-t">kubectl create secret</span><span class="lz-d">The request passes authentication → authorization → admission and reaches the storage step.</span></div>
  <div class="lz-step"><span class="lz-k">Encrypt</span><span class="lz-t">kube-apiserver + provider</span><span class="lz-d">The <em>first</em> provider in the list encrypts the object and prepends a prefix with the provider and key names.</span></div>
  <div class="lz-step"><span class="lz-k">Store</span><span class="lz-t">etcd (and snapshots)</span><span class="lz-d">Only encrypted bytes remain: <code>k8s:enc:aescbc:v1:key1:…</code></span></div>
  <div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">kubectl get secret</span><span class="lz-d">kube-apiserver finds the provider matching the prefix, decrypts and returns it — someone with <code>get secrets</code> permission still sees plain text.</span></div>
</div>
<div class="callout warn"><p><strong>The real scope of the feature:</strong> it protects data <em>at rest</em> in storage — the etcd disk, snapshots, stolen backups. It does <strong>not</strong> stop someone with the RBAC permission <code>get secrets</code> (kube-apiserver decrypts for them), it does not encrypt volumes inside containers, and with a local key the key sits right on the control-plane machine: an attacker who takes <em>both</em> the machine and the key file can still read everything. To keep the key outside the cluster, use KMS (section 8).</p></div>

<h3>7. EncryptionConfiguration: a declaration file where order matters</h3>
<p>The file is <code>apiserver.config.k8s.io/v1</code>, <code>kind: EncryptionConfiguration</code>. It says: "for which resources, with which providers, in which order":</p>
<pre><code class="language-yaml"># Mã hoá Secret khi lưu trong etcd (bài 5.5). Provider ĐẦU TIÊN dùng để GHI; mọi provider được thử khi ĐỌC.
# Giá trị secret bên dưới là CHỖ GIỮ — sinh khoá thật bằng: head -c 32 /dev/urandom | base64
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - aescbc:
          keys:
            - name: key1
              secret: &lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;
      - identity: {}</code></pre>
<p>The most important rule, from the <em>Encrypting Confidential Data at Rest</em> page: <strong>the first provider is used to write</strong>; when reading, kube-apiserver tries the providers that match the data. That is why <code>identity: {}</code> placed <em>last</em> is deliberate — it lets old Secrets that are still plain text be read during the transition. Replace the placeholder <code>&lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;</code> with a real key (32 bytes, base64), generated with <code>head -c 32 /dev/urandom | base64</code>. The main providers according to the documentation page:</p>
<table>
<thead><tr><th>Provider</th><th>Meaning and notes from the documentation</th></tr></thead>
<tbody>
<tr><td><code>identity</code></td><td>No encryption — the cluster default</td></tr>
<tr><td><code>aescbc</code></td><td>AES-CBC with a local key. The documentation says <em>not recommended</em> (CBC is exposed to padding-oracle attacks; the key sits on the control-plane host). Easy for labs and exams, so this lesson uses it.</td></tr>
<tr><td><code>aesgcm</code></td><td>AES-GCM. The documentation does not recommend it unless automatic key rotation is in place (it must be rotated before 200,000 writes).</td></tr>
<tr><td><code>secretbox</code></td><td>XSalsa20-Poly1305, local key; strong, but the page warns it may not be acceptable in environments with strict review requirements.</td></tr>
<tr><td><code>kms</code> (v1, v2)</td><td>The key lives in a service outside the cluster (section 8). v1 is deprecated since 1.28; v2 is stable since 1.29, per the page.</td></tr>
</tbody></table>
<div class="kv-grid">
  <div class="kv"><span class="k">IV (initialization vector)</span><span class="v">A random number that accompanies every encryption, so the same content under the same key still produces a different ciphertext. The IV is not secret; it is stored next to the ciphertext.</span></div>
  <div class="kv"><span class="k">Padding oracle</span><span class="v">CBC must pad the last block to full length; if a system reveals "was the padding right or wrong" (through an error or response time), an attacker can recover the plaintext byte by byte without the key.</span></div>
</div>
<p><strong>Not only Secrets.</strong> The <code>resources</code> list in the example has just <code>secrets</code> because that is the most common need, but the mechanism is identical for other resources: you can also list <code>configmaps</code>, other built-in resources, or even custom resources (CRDs) in the form <code>name.group</code> (CRDs need Kubernetes 1.26+; the wildcard <code>*.&lt;group&gt;</code> needs 1.27+ — per the documentation page). Two things to remember: data that <em>already exists</em> for a kind must be rewritten for exactly that kind (for example <code>kubectl get configmaps --all-namespaces -o json | kubectl replace -f -</code>), and <em>each time the file changes</em> kube-apiserver must reload it. <strong>By default kube-apiserver reads this file only at startup</strong>; if you add the flag <code>--encryption-provider-config-automatic-reload=true</code> it watches the file (polling every minute) and reloads on change with no restart — per the documentation page, the metric <code>apiserver_encryption_config_controller_automatic_reload_last_timestamp_seconds</code> tells you when the new configuration took effect.</p>
<p>The simulation below uses real AES-256-CBC from <code>node:crypto</code> with a random key generated in memory, so you can <em>see</em> the byte form etcd would hold. <strong>It illustrates the idea; it is not byte-for-byte what kube-apiserver does</strong> (the apiserver encrypts the serialized object; here it is a JSON string) and there is no etcd. The hex changes on every run (random IV) — this is one run:</p>
<div class="out">1) identity (không mã hoá): etcd giữ nguyên chữ →
   {"kind":"Secret","metadata":{"name":"db-url"},"data":{"url":"cG9zdGdyZXM6Ly9sYWJ…

2) aescbc/key1: etcd giữ →
   tiền tố  : k8s:enc:aescbc:v1:key1:
   sau đó   : 08b5bf45b0b41704b3bcda6bf413c2f9c986283f7978d6e1… (151 byte tất cả)
   có chứa chữ "postgres" hay "db-url" không? KHÔNG

3) mã hoá HAI lần cùng nội dung, cùng khoá: byte giống nhau? KHÁC (vì IV ngẫu nhiên)

4) apiserver giải mã (có key1): true → {"kind":"Secret","metadata":{"name":"db-…
5) cấu hình chỉ còn key2 (đã xoá key1 quá sớm): {"ok":false,"ghiChu":"không có khoá tên &#92;"key1&#92;" trong cấu hình"}
6) khoá tên key1 nhưng NỘI DUNG khoá khác (thay nhầm khoá): {"ok":false,"ghiChu":"giải mã lỗi: ERR_OSSL_BAD_DECRYPT"}
7) đọc bản chữ trần khi cấu hình có identity cuối danh sách: {"ok":true,"chu":"{&#92;"kind&#92;":&#92;"Secret&#92;",&#92;"metadata&#92;":{&#92;"name&#92;…</div>
<p>Item 3 is the interesting one: encrypting the <em>same content with the same key</em> twice gives different results because the IV (the random number that accompanies each encryption) differs — so looking at two Secrets in etcd you cannot tell whether their contents are equal. Items 5–6 are two ways to lose data: the configuration no longer contains a key named <code>key1</code>, or it has that name but the key <em>material</em> is different. Both are real scenarios when a key rotation is done carelessly — the next section.</p>

<h3>8. Key rotation and KMS: keeping the key outside the cluster</h3>
<p>The encryption key must also be replaced periodically, or immediately when a leak is suspected. The sequence from the documentation page, shortened (on a multi-control-plane cluster, <em>every</em> node must finish a step before moving to the next):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Add the new key as the second key</div><div class="lz-nsub">On every control plane: <code>key2</code> goes <em>after</em> <code>key1</code>. Restart every kube-apiserver — so that all of them can read data written with <code>key2</code> before anyone writes it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Back up the new key somewhere safe</div><div class="lz-nsub">Losing the key = losing the Secrets encrypted with it. Store it outside the cluster (and outside where snapshots are kept).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Move the new key to the front</div><div class="lz-nsub">Restart kube-apiserver: from now on new Secrets are written with <code>key2</code>, while <code>key1</code> remains to read old data (file <code>enc-config-xoay-khoa.yaml</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rewrite every Secret</div><div class="lz-nsub"><code>kubectl get secrets --all-namespaces -o json | kubectl replace -f -</code> — old data is not re-encrypted automatically; it must be overwritten to move to the new key.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Only THEN remove the old key</div><div class="lz-nsub">Then restart kube-apiserver one last time.</div></div></div>
</div>
<p>Note: the "restart kube-apiserver" steps above are needed only when kube-apiserver reads the file at startup (the default); if you enable <code>--encryption-provider-config-automatic-reload=true</code> (section 7) you just change the file and wait for the reload, but every step must still finish on <em>every</em> node before the next one.</p>
<p>The Node simulation reads <code>enc-config.yaml</code>, <code>enc-config-xoay-khoa.yaml</code> and <code>enc-config-sai-thu-tu.yaml</code>, keeping the rule "the first one writes, every provider is tried on read" and ignoring the case of several apiservers with mismatched configuration. Steps A–E are the correct order; F removes the key too early; G has the wrong provider order:</p>
<div class="out">A. Cụm mới, chưa bật mã hoá — config: [identity]
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có

B. Bật enc-config.yaml (aescbc/key1, identity) — Secret cũ vẫn là identity:
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có

C. Tạo thêm jwt-key — ghi bằng provider đầu:
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có

D. Chạy "kubectl get secrets -A -o json | kubectl replace -f -" — ghi lại hết:
    db-url     lưu dạng aescbc/key1   đọc được? có
    redis-pw   lưu dạng aescbc/key1   đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có

E. Xoay khoá: cấu hình aescbc/key2, aescbc/key1, identity — dữ liệu cũ vẫn key1, đọc được nhờ key1 còn đó:
    db-url     lưu dạng aescbc/key1   đọc được? có
    redis-pw   lưu dạng aescbc/key1   đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có
    (Secret "moi-tao" tạo lúc này được ghi bằng aescbc/key2)</div>
<div class="out">F. SAI: xoá key1 khỏi cấu hình TRƯỚC khi ghi lại hết — Secret còn dạng key1 thành không đọc được:
    db-url     lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    redis-pw   lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    jwt-key    lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    moi-tao    lưu dạng aescbc/key2   đọc được? có

G. Cấu hình sai thứ tự (identity, aescbc/key1) — tạo Secret mới:
   kết quả: bạn ĐÃ khai aescbc nhưng Secret mới vẫn lưu chữ trần
    db-url     lưu dạng identity      đọc được? có</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I already enabled encryption" but nobody rewrote the old data, or <code>identity</code> is first.</strong> Step B shows it: after enabling the configuration, existing Secrets remain plain text until step 4 runs. Step G: if you declare <code>aescbc</code> but put <code>identity</code> in front, new Secrets are <em>still not encrypted</em>, with no warning. The only sure way is to <strong>verify in etcd</strong> (section 9).</p></div>
<p><strong>KMS (Key Management Service) and envelope encryption.</strong> With a local key, the key sits next to the safe. KMS separates them: kube-apiserver generates a <em>data key</em> (DEK) for each Secret encryption, then asks a KMS plugin (reached over a Unix socket) to wrap the DEK with a <em>key-encryption key</em> (KEK) held by a service outside the cluster (a cloud KMS, an HSM, Vault…). Etcd holds only the wrapped DEK; to open it you must ask the external service. So someone who takes the control-plane disk still lacks the KEK. The price is one more component that must run reliably: if the KMS does not answer, kube-apiserver cannot decrypt Secrets. (This is the general picture; KMS v2 saves calls: the KEK wraps one secret <em>seed</em> from which kube-apiserver derives a fresh DEK for each encryption, and seeds already opened stay in its memory.)</p>
<div class="kv-grid">
  <div class="kv"><span class="k">DEK (data encryption key)</span><span class="v">A child key generated separately for each Secret, used to encrypt that Secret.</span></div>
  <div class="kv"><span class="k">KEK (key encryption key)</span><span class="v">The "parent" key held by a service outside the cluster, used only to wrap (encrypt) and unwrap DEKs.</span></div>
  <div class="kv"><span class="k">HSM (hardware security module)</span><span class="v">A dedicated device that holds keys so they cannot be copied out; you can only ask it to encrypt or decrypt.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Secret</span><span class="lz-d">The data to keep private, for example a database password.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">DEK encrypts the Secret</span><span class="lz-d">kube-apiserver generates a fresh DEK and encrypts the Secret with it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">KEK wraps the DEK</span><span class="lz-d">The KMS plugin asks the service outside the cluster (the KEK) to encrypt the DEK; the KEK never leaves that service.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">etcd</span><span class="lz-d">Stores only the encrypted Secret plus the wrapped DEK — without the KEK it cannot be opened.</span></div>
</div>
<p>The declaration structure (needs a real plugin, <strong>not run in this lesson</strong>; the provider-order behaviour was already run in simulation 06):</p>
<pre><code class="language-yaml"># Dạng KMS v2: khoá mã hoá khoá (KEK) nằm ở dịch vụ ngoài cụm, apiserver nói chuyện với plugin qua socket Unix.
# (Tệp minh hoạ cấu trúc; cần plugin KMS thật — không chạy trong bài.)
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - kms:
          apiVersion: v2
          name: labflow-kms
          endpoint: unix:///var/run/kms/labflow-kms.sock
          timeout: 3s
      - identity: {}</code></pre>
<p>On managed clusters (EKS/GKE/AKS), encrypting Secrets with the provider's KMS is usually an option at cluster creation — the provider runs the control plane, you turn it on and manage the key. Envelope encryption and deeper key rotation will be covered in the <a href="/courses/applied-cryptography">applied-cryptography</a> course (being written).</p>

<h3>9. Verifying that a Secret in etcd is encrypted — with your eyes</h3>
<p>The administrator's rule: <em>trust what you have seen, not the configuration</em>. The check, following the documentation: create a Secret, then read its key straight from etcd (a side road that bypasses kube-apiserver — exactly what a thief would do). The commands below are <strong>type 2</strong>: you type them on the control-plane machine of <em>your own kubeadm cluster</em> (built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>); the authoring machine has no cluster and no etcd, so there is no output.</p>
<pre><code class="language-bash"># 1) Create a test Secret (on a machine with kubectl + admin rights)
kubectl create secret generic demo-enc -n default --from-literal=k=bi-mat-thu-nghiem

# 2) On the control-plane machine: read the key straight from etcd (lesson 4.1: three certificate flags)
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  get /registry/secrets/default/demo-enc | hexdump -C | head -n 8

# 3) Check that the API still reads it normally
kubectl get secret demo-enc -n default -o jsonpath='{.data.k}' | base64 -d; echo

# 3b) Compare the two views: the API returns the DECRYPTED value (base64), while etcdctl in step 2 returns encrypted bytes
kubectl get secret demo-enc -n default -o yaml

# 4) Rewrite every old Secret so it is encrypted too (safe to run more than once)
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> (step 2) the value in etcd <em>starts with</em> the string <code>k8s:enc:aescbc:v1:key1</code> followed by meaningless bytes — you must <em>not</em> see the text <code>bi-mat-thu-nghiem</code>; (step 3) the command prints exactly <code>bi-mat-thu-nghiem</code> back; (step 4) every Secret prints a <code>replaced</code> line, and on a conflict you simply run it again. <strong>Done when:</strong> step 2 shows no plain text of the value <em>and</em> step 3 still reads the value.</p></div>
<div class="callout warn"><p><strong>Two things not checked on a real cluster:</strong> (1) the <code>server.crt</code>/<code>server.key</code> paths come from lesson 4.1; if your cluster differs, look at the <code>--cert-file</code> and <code>--key-file</code> flags in <code>/etc/kubernetes/manifests/etcd.yaml</code>. (2) <code>hexdump</code> may not be installed on a minimal machine image — use <code>xxd</code> or install the matching package. <strong>How to see the difference:</strong> step 3b <code>kubectl get secret … -o yaml</code> prints <code>data.k</code> as readable base64 (the apiserver decrypted it for you), while step 2 through <code>etcdctl</code> must show <code>k8s:enc:aescbc:v1:key1</code> + strange bytes. Two different results for the same Secret are the proof that encryption is working.</p></div>

<h3>10. Step-by-step on your cluster: audit + encryption</h3>
<p>Work on the control-plane machine <code>cp1</code> of the kubeadm cluster (the 3 virtual machines from lesson 0.1). You need two files: <code>audit-policy.yaml</code> and <code>enc-config.yaml</code> from this lesson's <code>chay/cka-5-5-audit-ma-hoa/</code> directory (copy them to the VM).</p>
<pre><code class="language-bash"># a) Directories and files. Generate the real key on the machine, do NOT put it in Git:
sudo mkdir -p /etc/kubernetes/enc /var/log/kubernetes/audit
sudo cp audit-policy.yaml /etc/kubernetes/audit-policy.yaml
KEY=$(head -c 32 /dev/urandom | base64)
sed "s|&lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;|$KEY|" enc-config.yaml | sudo tee /etc/kubernetes/enc/enc-config.yaml &gt; /dev/null
sudo chmod 600 /etc/kubernetes/enc/enc-config.yaml

# b) Back up the manifest OUTSIDE the manifests/ directory, then add flags and mounts to kube-apiserver
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml
#   add to command:  --audit-policy-file=...  --audit-log-path=...  --encryption-provider-config=...
#   add volumeMounts + volumes (hostPath) for the three paths, like apiserver-mau.yaml

# c) Wait for kube-apiserver to restart (tens of seconds); if kubectl does not answer:
sudo crictl ps -a | grep kube-apiserver
sudo crictl logs $(sudo crictl ps -a --name kube-apiserver -q | head -n 1) 2&gt;&amp;1 | tail -n 20

# d) Check that audit is writing: create then delete a Deployment, then look in the log
kubectl create deployment thu-audit --image=nginx:1.27
kubectl delete deployment thu-audit
sudo jq -c 'select(.verb=="delete" and .objectRef.name=="thu-audit") | {u:.user.username,v:.verb,o:.objectRef.resource,c:.responseStatus.code}' /var/log/kubernetes/audit/audit.log
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> after (b) the <code>kube-apiserver</code> container is recreated by the kubelet and comes up (<code>crictl ps</code> shows it <em>Running</em>); in (d) <code>jq</code> prints at least one JSON line with <code>"v":"delete"</code>, <code>"o":"deployments"</code>, <code>"c":200</code> and <code>u</code> being the name you are using (usually <code>kubernetes-admin</code>). If (c) shows the container exiting repeatedly, the last line of <code>crictl logs</code> usually names which file could not be read or where the YAML is wrong. <strong>Done when:</strong> (d) shows the delete line <em>and</em> section 9 shows the prefix <code>k8s:enc:aescbc:v1:key1</code>.</p></div>
<div class="callout danger"><p><strong>Several control planes (HA, lesson 2.5):</strong> work on <em>one</em> node at a time, and <strong>every node must have the same encryption configuration with the same key</strong>. If one node writes a Secret with a key the other nodes do not have, they cannot read it — users will see errors that come and go, depending on which apiserver gets the request. Also do not leave the key on a single machine without a backup: losing the key means losing the Secrets.</p></div>

<h3>11. The attacker's corner — "which mechanism stops it, which does not"</h3>
<table>
<thead><tr><th>Scenario</th><th>Audit log</th><th>Encryption at rest</th></tr></thead>
<tbody>
<tr><td>Attacker obtains an etcd snapshot (stolen from the backup location)</td><td>Sees nothing (does not go through the apiserver)</td><td><strong>Stops it</strong> — if the key is not stored with the snapshot</td></tr>
<tr><td>Attacker holds RBAC <code>get secrets</code> (leaked ServiceAccount token)</td><td><strong>Sees</strong>: who, when, which Secret (Metadata)</td><td>Does not stop it — the apiserver decrypts for them</td></tr>
<tr><td>Attacker gets root on the control-plane machine</td><td>Sees requests through the apiserver; not the direct etcd path, and the log can be deleted</td><td>With a local key: reads the key file too. With KMS: harder (must ask the external service)</td></tr>
<tr><td>A team member deletes a resource by mistake</td><td><strong>Sees</strong> — the only way to know who</td><td>Not relevant</td></tr>
<tr><td>Use of the break-glass key (lesson 5.4)</td><td><strong>Sees</strong> it for <code>bg-…</code>; for <code>super-admin.conf</code> also cross-check the SSH log</td><td>Not relevant</td></tr>
</tbody></table>
<p>The lesson: <strong>the two mechanisms complement each other and do not replace each other</strong>. Audit answers "what happened" but prevents nothing; encryption prevents reading at the disk level but does not know who read. Both are meaningless if the log and the key sit in the same place as the attacker. The broader question of "who can stop what" will be covered in the <a href="/courses/cloud-container-security">cloud-container-security</a> course (being written). The catalogue of Kubernetes incidents told by the teams themselves at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> has many cases about permissions and leaked secrets — read it to see this lesson in the wild (this lesson cites no specific incident because none could be verified from the authoring machine).</p>

<h3>12. What about cuongthai.com — and when is it worth it</h3>
<p>cuongthai.com runs on one VPS with Docker Compose; secrets live in a <code>.env</code> file under <code>/opt/…/</code> and deploys go through the script <code>deploy-nha.sh</code>. By comparison: <strong>"who did what"</strong> there is answered by SSH login logs, shell history and Git history — with one operator that is enough. <strong>"secrets at rest"</strong> are protected by file permissions (<code>.env</code> readable only by its owner) and by the VPS provider's disk; there is no separate "etcd" layer to encrypt. Today's mechanisms become worth it when: several people have access to the cluster (you must know who deleted what), a customer has compliance requirements (a bank, a telecom), or backups leave the trusted place. One more shared lesson: the <em>"disk full"</em> incident (18/08/2026, <code>no space left on device</code> during a deploy) would also happen with an unlimited audit log — the <code>maxsize/maxbackup</code> flags are the control plane's "disk cleanup job". To rotate a secret without kicking users out, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">deploy-vps 4.5</a> — the principle "add the new one, rewrite, then drop the old one" in section 8 is the same idea.</p>

<h3>13. How it is done at a company</h3>
<ul>
<li><strong>The audit policy and the EncryptionConfiguration live in Git</strong> (except the real key — generated on the machine or fetched from KMS), going through review and a change request like any control-plane change; editing them restarts kube-apiserver.</li>
<li><strong>The audit log is shipped out of the cluster</strong> (a central log system/SIEM — software that gathers logs from many sources to spot anomalies and raise alerts) close to real time and kept for the period set by regulation; alerts fire on creating a cluster-admin binding, reading Secrets in sensitive namespaces, and use of the emergency group.</li>
<li><strong>Restore drills include the key:</strong> when rehearsing an etcd restore (lesson 4.5), check that the snapshot restores <em>and</em> that the key/KMS is reachable — an encrypted snapshot with a lost key is useless.</li>
<li><strong>Managed clusters:</strong> the provider runs kube-apiserver, but enabling audit and encrypting Secrets with your own KMS key is usually a setting you must choose; the control-plane audit log is usually exported through the cloud's logging service, where you set the alerts.</li>
<li><strong>Intern DevOps, first week:</strong> you will rarely be allowed to touch kube-apiserver flags. You are often given <em>reading</em> tasks: "who deleted this Deployment at 10 o'clock?" → open the log system, filter <code>verb=delete</code> by <code>objectRef.name</code>, report the <code>user</code>, <code>userAgent</code> and <code>sourceIPs</code>. Being able to do that is worth more than many people think.</li>
</ul>

<h3>14. Two exam-style tasks (practice exercises — not real exam items)</h3>
<p><strong>Task A — Audit (suggested 12 minutes).</strong> On your kubeadm cluster: write audit to <code>/var/log/kubernetes/audit/audit.log</code>, keep at most 5 old files of 100 MB each, everything at the Metadata level. Then prove with one <code>jq</code> command that deleting a test Deployment was recorded.</p>
<pre><code class="language-bash"># Solution (hint): create a minimal policy, then add flags + mounts as in section 10
cat &lt;&lt;'EOF' | sudo tee /etc/kubernetes/audit-policy.yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
EOF
# flags to add to kube-apiserver:
#   --audit-policy-file=/etc/kubernetes/audit-policy.yaml
#   --audit-log-path=/var/log/kubernetes/audit/audit.log
#   --audit-log-maxbackup=5  --audit-log-maxsize=100
# check:
kubectl create deployment thu --image=nginx:1.27 &amp;&amp; kubectl delete deployment thu
sudo jq -c 'select(.verb=="delete" and .objectRef.name=="thu")' /var/log/kubernetes/audit/audit.log
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> the <code>jq</code> command prints one JSON event line with <code>"verb":"delete"</code> and <code>"level":"Metadata"</code>. <strong>Done when:</strong> that line exists and <code>kubectl get nodes</code> still answers normally.</p></div>
<p><strong>Task B — Encryption (suggested 10 minutes).</strong> Enable encryption for <code>secrets</code> with <code>aescbc</code> and a new key, <code>identity</code> last; create the Secret <code>s1</code>; prove in etcd that it is no longer plain text; then rewrite all older Secrets. Solution: use steps (a)–(c) of section 10, then steps 2–4 of section 9, with <code>sed</code> inserting the real key into <code>enc-config.yaml</code>. <strong>Done when:</strong> <code>hexdump</code> shows the prefix <code>k8s:enc:aescbc:v1:key1</code> and <code>kubectl get secret s1</code> still reads fine.</p>

<h3>15. What the interviewer will ask</h3>
<table>
<thead><tr><th>Level</th><th>Question & model answer</th><th>Follow-up "why" & common mistakes</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>Are Kubernetes Secrets encrypted?</strong> By default only base64 (a character encoding, not security); in etcd they sit in readable form. You must enable an <code>EncryptionConfiguration</code> to encrypt at rest.</td><td>Follow-up: "Once enabled, does <code>kubectl get secret</code> still show the text?" — yes, because the apiserver decrypts for you. Common mistake: saying "Secrets are safe because of base64".</td></tr>
<tr><td>Intern / fresher</td><td><strong>What is the audit log for? Is it on by default?</strong> It records who did what to the API. A cluster without <code>--audit-policy-file</code> records nothing.</td><td>Follow-up: "What are the four levels?" None/Metadata/Request/RequestResponse. Mistake: thinking that enabling audit is the end, without checking that the log file contains lines.</td></tr>
<tr><td>1–2 years</td><td><strong>Find who deleted a Deployment.</strong> Filter the audit log by <code>verb=delete</code> + <code>objectRef.name</code>; look at <code>user</code>, <code>userAgent</code>, <code>sourceIPs</code>; watch for <code>impersonatedUser</code> and controllers cascading deletes.</td><td>Follow-up: "Why do you see <code>generic-garbage-collector</code> deleting Pods?" — a consequence of deleting the parent Deployment, not the culprit. Mistake: concluding from the last line.</td></tr>
<tr><td>2–3 years</td><td><strong>Why are Secrets kept at the Metadata level only in audit?</strong> At Request/RequestResponse the event body contains the secret itself, written into an ordinary log.</td><td>Follow-up: "How do audit rules match?" — the first match wins, so general rules must be last. Mistake: putting the general rule first.</td></tr>
<tr><td>3+ years</td><td><strong>Deploy and rotate the Secret encryption key on an HA cluster without downtime.</strong> Add the new key as the second key on every control plane → restart each apiserver → move it to the front → rewrite every Secret → drop the old key. Consider KMS v2 so the key lives outside the cluster.</td><td>Follow-up: "Why not put the new key first right away?" — a node that does not have the new key yet cannot read data just written. Mistake: removing the old key before rewriting everything, or not backing up the key.</td></tr>
</tbody></table>

<h3>16. Related knowledge — where to go next</h3>
<ul>
<li>Putting the whole chapter (CSR, RBAC, audit, encryption) into the LabFlow cluster: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">the lab in lesson 5.6</a>.</li>
<li>An etcd backup contains Secrets — encrypting at rest and backing up off-cluster: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a>.</li>
<li>Collecting and hunting through audit logs, RBAC review: the <a href="/courses/cloud-container-security">cloud-container-security</a> course (being written); when an incident happens: the <a href="/courses/incident-response">incident-response</a> course (being written).</li>
<li>Watching disk usage and alerting: the <a href="/courses/observability-monitoring">observability-monitoring</a> course (further reading).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From the root directory run <code>bash chay/cka-5-5-audit-ma-hoa/chay-het.sh</code>; open <code>01-chon-muc.txt</code> and <code>06-xoay-khoa.txt</code>.</li>
<li>In <code>chay/cka-5-5-audit-ma-hoa/01-chon-muc.mjs</code>, add a test case to the <code>ca</code> array (for example user <code>an</code>, verb <code>get</code> on <code>pods</code>), re-run <code>node chay/cka-5-5-audit-ma-hoa/01-chon-muc.mjs</code>, and see which rule number matches.</li>
<li>Read <code>02-ai-xoa-gi.txt</code> and answer yourself: who deleted the Deployment? Which controller deleted the Pod?</li>
<li>On the virtual machines (lesson 0.1) do section 10: enable audit and encryption, then run section 9.</li>
</ol><p><strong>Done when:</strong> you identify <code>bao</code> as the person who deleted the Deployment in <code>02-ai-xoa-gi.txt</code>, and on your cluster <code>hexdump</code> shows <code>k8s:enc:aescbc:v1:key1</code> while <code>kubectl get secret</code> still reads the value.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Audit log</span><span class="v">A record of every request to kube-apiserver: who, what, on which object, with what result.</span></div>
  <div class="kv"><span class="k">Audit policy</span><span class="v">The rules file that decides which level is recorded for which event; the first matching rule wins.</span></div>
  <div class="kv"><span class="k">Level</span><span class="v">None / Metadata / Request / RequestResponse — from recording nothing to recording request and response bodies.</span></div>
  <div class="kv"><span class="k">Stage</span><span class="v">RequestReceived, ResponseStarted, ResponseComplete, Panic — the moment of the event.</span></div>
  <div class="kv"><span class="k">Encryption at rest</span><span class="v">Encrypting data that sits in etcd/snapshots; it does not hide data from someone allowed to read via the API.</span></div>
  <div class="kv"><span class="k">EncryptionConfiguration</span><span class="v">The file declaring which resources are encrypted with which provider; the first provider is used to write.</span></div>
  <div class="kv"><span class="k">KMS (Key Management Service)</span><span class="v">Holds the key-encryption key outside the cluster; the apiserver keeps only the wrapped data key.</span></div>
  <div class="kv"><span class="k">Key rotation</span><span class="v">Replacing the key in the order add – move to front – rewrite – drop the old key.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Without <code>--audit-policy-file</code> the cluster records no audit; a policy is a list of rules and the first matching rule sets the level.</li>
<li>Secrets stay at the Metadata level — recording the request body would copy passwords into the log.</li>
<li>To find "who deleted what": filter <code>verb</code> + <code>objectRef</code>, read <code>user</code>, <code>impersonatedUser</code>, <code>userAgent</code>, <code>sourceIPs</code>, and tell people apart from controllers cascading deletes.</li>
<li>Secrets in etcd are only base64 by default; an <code>EncryptionConfiguration</code> writes with the first provider, keeps <code>identity</code> last, and the real key never goes into Git.</li>
<li>A wrongly mounted config file keeps kube-apiserver from starting; back up the manifest outside <code>manifests/</code> and rescue with <code>crictl logs</code>.</li>
<li>Trust only what you have seen: <code>etcdctl get … | hexdump</code> must show <code>k8s:enc:aescbc:v1:key1</code>; rotate keys in order and rewrite every Secret.</li>
</ul>

<p>📌 Further reading and reference:</p>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing (kubernetes.io)</span><span class="lc-sub">Main source: levels, stages, rule matching, the example policy and the --audit-log-* flags.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Main source: EncryptionConfiguration, providers, verification with etcdctl, key rotation and KMS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Background for the emergency keys and cluster certificates — relevant to who can read etcd.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">etcd maintenance (v3.5)</span><span class="lc-sub">Operating etcd: space and disk — where an unbounded audit log can do harm.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves; look for cases about permissions and leaked secrets.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Audit log và mã hoá Secret</span>
<h2>Audit log cho biết "ai đã làm gì", mã hoá khi lưu cho biết "kẻ chép được cái đĩa đọc được gì" — và cả hai chỉ có tác dụng khi bạn bật, mount đúng, rồi tự thử lại</h2>
<p class="lead">Hai bài trước dạy bạn cấp quyền cho người và robot. Bài này trả lời hai câu hỏi đi sau quyền: <strong>khi có chuyện, ai đã làm gì, lúc nào, từ đâu?</strong> (audit log — nhật ký kiểm toán của kube-apiserver) và <strong>nếu ai đó chép được ổ đĩa của control plane hay một bản snapshot etcd, họ đọc được mật khẩu không?</strong> (mã hoá Secret khi lưu — encryption at rest). Bạn sẽ viết chính sách audit, đọc log tìm ra ai xoá Deployment, viết <code>EncryptionConfiguration</code> (tệp khai báo mã hoá), xoay khoá, và <em>xác minh bằng mắt</em> rằng etcd không còn chữ trần.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-5-audit-ma-hoa/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-5-audit-ma-hoa/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a>: mọi yêu cầu đi qua <strong>kube-apiserver</strong> theo đường xác thực → phân quyền → admission → ghi vào etcd, và hai cờ <code>--audit-policy-file</code>, <code>--encryption-provider-config</code> là chỗ cắm của hai tính năng hôm nay. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">bài 4.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: Secret mặc định nằm trong etcd ở dạng đọc được, nên một bản snapshot là "két mật khẩu" nếu không mã hoá. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">bài 5.4</a>: lối vào khẩn cấp phải để lại dấu vết trong audit log — hôm nay bạn dựng chỗ lưu dấu vết đó.</p></div>
<p>Ứng dụng của bạn <em>dùng</em> Secret thế nào (gắn vào Pod, biến môi trường, vì sao base64 không phải mã hoá) sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">khoá kubernetes, bài 4.2</a> (đang soạn), nên bài này tự giải thích phần cần dùng. Phần kiểm toán sâu hơn nữa — gom audit log về một chỗ, săn tìm bất thường — sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (bài 7.4 và 7.5, đang soạn).</p>
<p>Hình dung toà nhà của chúng ta. Quầy lễ tân (kube-apiserver) đã biết kiểm thẻ và kiểm quyền. Hôm nay thêm hai thứ. <strong>Một: camera và sổ ghi khách ra vào</strong> (audit) — ai bước vào, xin gì, được hay bị từ chối; bạn chọn mức chi tiết: chỉ ghi "ai-làm-gì" hay quay cả nội dung giấy tờ họ mang theo. <strong>Hai: két sắt có khoá riêng cho phòng hồ sơ mật</strong> (mã hoá Secret) — dù trộm khuân được cả sổ cái gốc (etcd) ra khỏi toà nhà, các trang bí mật vẫn là chữ loạn nếu không có chìa.</p>

<h3>2. Audit: một yêu cầu để lại gì, và bốn mức chi tiết</h3>
<p>Mỗi yêu cầu tới kube-apiserver đi qua các <strong>giai đoạn</strong> (stage), và audit có thể ghi ở từng giai đoạn:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">RequestReceived</span><span class="lz-d">Ngay khi bộ xử lý nhận yêu cầu, trước khi đi tiếp. Chưa biết kết quả.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">ResponseStarted</span><span class="lz-d">Đã gửi header phản hồi, chưa gửi thân. Chỉ có với yêu cầu chạy lâu như <code>watch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">ResponseComplete</span><span class="lz-d">Đã gửi xong thân phản hồi. Đây là sự kiện bạn đọc nhiều nhất: có cả mã kết quả (200, 403…).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Panic</span><span class="lz-d">Xảy ra lỗi nghiêm trọng khi xử lý.</span></div>
</div>
<p>Còn <strong>mức</strong> (level) quyết định ghi <em>bao nhiêu</em> cho mỗi sự kiện. Theo trang <em>Auditing</em> của kubernetes.io có bốn mức:</p>
<table>
<thead><tr><th>Mức</th><th>Ghi gì</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>None</code> (không ghi)</td><td>Không ghi sự kiện khớp luật này</td><td>Việc ồn mà vô nghĩa: <code>kube-proxy</code> theo dõi endpoint, kiểm tra <code>/healthz</code></td></tr>
<tr><td><code>Metadata</code> (siêu dữ liệu)</td><td>Ai (user), lúc nào, động từ, tài nguyên, kết quả — <em>không</em> có thân yêu cầu/phản hồi</td><td>Mặc định cho phần lớn; <strong>mức tối đa nên dùng cho Secret/ConfigMap</strong> (không ghi thân)</td></tr>
<tr><td><code>Request</code> (yêu cầu)</td><td>Metadata + thân yêu cầu (người dùng đã gửi gì); không có thân phản hồi</td><td>Sửa/xoá workload: cần biết "đã đổi thành gì"</td></tr>
<tr><td><code>RequestResponse</code></td><td>Metadata + thân yêu cầu + thân phản hồi</td><td>RBAC: cần thấy chính xác quyền nào được cấp và đối tượng được tạo ra trông thế nào</td></tr>
</tbody></table>
<p>Mức càng cao, log càng phình và càng có nguy cơ chứa dữ liệu nhạy cảm. Tài liệu nói rõ: <code>Request</code> và <code>RequestResponse</code> không áp dụng cho các yêu cầu "không-tài-nguyên" (như <code>/healthz</code>).</p>

<h3>3. Chính sách audit: luật khớp đầu tiên thắng</h3>
<p>Bạn không bật "audit" như công tắc; bạn đưa cho kube-apiserver một <strong>tệp chính sách</strong> (<code>audit.k8s.io/v1</code>, <code>kind: Policy</code>) gồm danh sách luật. Mỗi sự kiện được so với các luật <strong>từ trên xuống</strong>, <em>luật khớp đầu tiên</em> quyết định mức. Hai chi tiết theo tài liệu: danh sách <code>rules</code> là bắt buộc (chính sách không có luật là không hợp lệ), và nếu <em>không</em> đưa cờ <code>--audit-policy-file</code> thì <strong>không có sự kiện nào được ghi</strong> — cụm "yên lặng" cho tới khi bạn bật. Đây là tệp của cụm LabFlow:</p>
<pre><code class="language-yaml"># Chính sách audit của cụm LabFlow (bài 5.5). Luật được xét TỪ TRÊN XUỐNG; luật khớp đầu tiên quyết định mức ghi.
apiVersion: audit.k8s.io/v1
kind: Policy
# Không ghi giai đoạn "vừa nhận yêu cầu" — mỗi yêu cầu chỉ để lại một sự kiện ResponseComplete.
omitStages:
  - "RequestReceived"
rules:
  # 1. Ồn mà vô ích: kube-proxy theo dõi (watch) endpoints/services liên tục.
  - level: None
    users: ["system:kube-proxy"]
    verbs: ["watch"]
    resources:
      - group: ""
        resources: ["endpoints", "services"]
  # 2. Kiểm tra sức khoẻ và phiên bản mà mọi người đã đăng nhập hay gọi.
  - level: None
    userGroups: ["system:authenticated"]
    nonResourceURLs: ["/healthz*", "/livez*", "/readyz*", "/version"]
  # 3. Secret và ConfigMap: CHỈ Metadata. Ghi thân yêu cầu = chép bí mật vào file log.
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  # 4. Quyền truy cập (RBAC): ghi cả yêu cầu và phản hồi để biết ai được cấp gì.
  - level: RequestResponse
    resources:
      - group: "rbac.authorization.k8s.io"
        resources: ["roles", "rolebindings", "clusterroles", "clusterrolebindings"]
  # 5. Sửa/xoá Pod, Deployment: ghi thân yêu cầu (biết đã đổi thành gì).
  - level: Request
    verbs: ["create", "update", "patch", "delete", "deletecollection"]
    resources:
      - group: ""
        resources: ["pods", "namespaces", "services"]
      - group: "apps"
        resources: ["deployments", "statefulsets", "daemonsets"]
  # 6. Còn lại: Metadata (ai, làm gì, lên cái gì, kết quả).
  - level: Metadata</code></pre>
<p>Đọc từ trên xuống: (1–2) loại bỏ tiếng ồn; (3) <strong>Secret và ConfigMap chỉ ở mức Metadata</strong>; (4) RBAC ghi đầy đủ, vì "ai được cấp gì" là bằng chứng khi điều tra; (5) việc sửa/xoá Pod, Deployment ghi thân yêu cầu; (6) còn lại Metadata. Dòng <code>omitStages</code> ở đầu bỏ giai đoạn <code>RequestReceived</code> để mỗi yêu cầu chỉ sinh <em>một</em> sự kiện thay vì hai.</p>
<div class="callout danger"><p><strong>Vì sao Secret không bao giờ ở mức Request/RequestResponse:</strong> thân yêu cầu của một Secret <em>chính là bí mật</em> (dạng base64). Ghi nó vào audit log nghĩa là chép mọi mật khẩu ra một tệp văn bản thường, nằm trên đĩa không mã hoá và có thể được gửi tiếp tới nơi lưu log. Mã hoá etcd mà quên điều này thì như khoá két rồi dán bản sao chìa lên cửa.</p></div>
<p>Mô phỏng Node dưới đây đọc <em>chính</em> tệp <code>audit-policy.yaml</code> trên và áp quy tắc "khớp đầu tiên thắng" (quy tắc theo trang <em>Auditing</em>). Nó <strong>bỏ qua</strong> <code>resourceNames</code>, <code>namespaces</code>, subresource và dấu <code>*</code> trong tên tài nguyên — và không phải kube-apiserver thật:</p>
<div class="out">Đọc 6 luật từ chay/cka-5-5-audit-ma-hoa/audit-policy.yaml

kube-proxy theo dõi endpoints    → luật #1 → None
an gọi /readyz                   → luật #2 → None
minh đọc Secret db-url           → luật #3 → Metadata
bao tạo clusterrolebinding       → luật #4 → RequestResponse
bao xoá Deployment               → luật #5 → Request
bao liệt kê Deployment           → luật #6 → Metadata
an xoá Pod                       → luật #5 → Request
CI sửa Node                      → luật #6 → Metadata</div>
<p>Cuối output là phép thử đảo thứ tự — đưa luật bắt-hết lên đầu:</p>
<div class="out">Nếu lỡ đặt luật bắt-hết (Metadata) LÊN ĐẦU danh sách:
bao tạo clusterrolebinding       → luật #1 → Metadata
bao xoá Deployment               → luật #1 → Metadata</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt luật bắt-hết (<code>level: Metadata</code> không điều kiện) lên đầu.</strong> Vì luật khớp đầu tiên thắng, luật nằm đầu mà không có điều kiện sẽ nuốt mọi sự kiện; các luật <code>RequestResponse</code> cho RBAC ở dưới không bao giờ được xét — như hai dòng cuối ở trên. Luật cụ thể nằm trên, luật chung nằm cuối. Mỗi lần sửa chính sách, hãy chạy lại một bộ ca thử như file mô phỏng này trước khi đưa lên control plane.</p></div>

<h3>4. Bật audit và mã hoá trên cụm kubeadm — và cách làm cụm chết</h3>
<p>Hai việc cùng một kiểu: kube-apiserver chạy trong <strong>container</strong> của một static pod (bài 1.5), nên mọi tệp nó cần đọc/ghi phải được <strong>mount</strong> từ máy chủ vào container. Ba thứ cần đưa vào: tệp chính sách (đọc), thư mục log (ghi), thư mục chứa <code>EncryptionConfiguration</code> (đọc). Với kubeadm, cách chính thống là khai trong <code>ClusterConfiguration</code> (bài 2.4) — phần <code>apiServer.extraArgs</code> và <code>apiServer.extraVolumes</code>. Chú ý định dạng <code>kubeadm.k8s.io/v1beta4</code>: <code>extraArgs</code> là <strong>danh sách</strong> các cặp <code>name</code>/<code>value</code> (khác kiểu "map" của v1beta3 mà bài 2.4 đã nhắc).</p>
<pre><code class="language-yaml"># Phần ClusterConfiguration thêm audit + mã hoá cho cụm kubeadm (định dạng v1beta4: extraArgs là DANH SÁCH name/value).
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
apiServer:
  extraArgs:
    - name: audit-policy-file
      value: /etc/kubernetes/audit-policy.yaml
    - name: audit-log-path
      value: /var/log/kubernetes/audit/audit.log
    - name: audit-log-maxage
      value: "7"
    - name: audit-log-maxbackup
      value: "5"
    - name: audit-log-maxsize
      value: "100"
    - name: encryption-provider-config
      value: /etc/kubernetes/enc/enc-config.yaml
  extraVolumes:
    - name: audit-policy
      hostPath: /etc/kubernetes/audit-policy.yaml
      mountPath: /etc/kubernetes/audit-policy.yaml
      readOnly: true
      pathType: File
    - name: audit-log
      hostPath: /var/log/kubernetes/audit
      mountPath: /var/log/kubernetes/audit
      readOnly: false
      pathType: DirectoryOrCreate
    - name: enc
      hostPath: /etc/kubernetes/enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
      pathType: DirectoryOrCreate</code></pre>
<p>Ba cờ log <code>maxage</code> (số ngày giữ tệp cũ), <code>maxbackup</code> (số tệp cũ giữ lại), <code>maxsize</code> (MB mỗi tệp trước khi xoay) rất quan trọng: audit log là tệp <strong>chỉ lớn lên</strong> trên đĩa của control plane — thường cùng đĩa với etcd (bài 1.3). Không đặt giới hạn thì nó có thể ăn dần chỗ của etcd, và etcd thiếu đĩa là cả cụm ngừng ghi.</p>
<p>Khối <code>ClusterConfiguration</code> trên mới chỉ là <em>khai báo</em>. <strong>Sửa ConfigMap <code>kubeadm-config</code></strong> (nơi cụm lưu <code>ClusterConfiguration</code>, trong namespace <code>kube-system</code>) <strong>hay chỉ lưu tệp YAML không làm kube-apiserver đang chạy đổi cờ</strong>: cờ của tiến trình chỉ đổi khi manifest static pod đổi. Vì vậy có hai đường:</p>
<ul>
<li><strong>(a) Cụm mới:</strong> tạo sẵn ba đường dẫn trên máy control plane (tệp chính sách, thư mục log, thư mục enc), rồi chạy <code>sudo kubeadm init --config kubeadm-audit-enc.yaml</code> (nếu cần, gộp thêm <code>InitConfiguration</code> vào cùng tệp — xem bài 2.4). kubeadm sinh manifest kube-apiserver đã có sẵn cờ và mount.</li>
<li><strong>(b) Cụm đang chạy:</strong> sửa thẳng <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên từng control plane (làm từng bước ở mục 10): kubelet thấy tệp đổi và tự khởi động lại static pod. <strong>Đồng thời</strong> ghi đúng cấu hình đó vào <code>ClusterConfiguration</code> của cụm (ví dụ <code>kubectl -n kube-system edit cm kubeadm-config</code>, thêm <code>extraArgs</code>/<code>extraVolumes</code> vào phần <code>ClusterConfiguration</code>).</li>
</ul>
<p><strong>Vì sao (b) phải làm cả hai việc:</strong> <code>kubeadm upgrade</code> (bài 3.2) <em>sinh lại</em> manifest của các thành phần control plane từ <code>ClusterConfiguration</code> lưu trong cụm. Cờ chỉ có ở manifest sửa tay sẽ biến mất sau lần nâng cấp kế tiếp: kube-apiserver vẫn lên, nhưng không còn audit, không còn mã hoá và không có lỗi nào báo. Kiểm các trang <em>Customizing control plane configuration</em> và <em>Reconfiguring a cluster</em> của kubeadm trước khi làm trên cụm thật.</p>
<p>Dưới đây là manifest static pod trích gọn <strong>bản hỏng</strong> (bản đúng là <code>apiserver-mau.yaml</code> cùng thư mục), cùng <strong>mô phỏng Node</strong> đọc YAML bằng js-yaml và kiểm mỗi cờ trỏ vào đường dẫn có được mount hay chưa. Nó chỉ kiểm mount — <em>không</em> chạy kube-apiserver, không đọc nội dung tệp:</p>
<pre><code class="language-yaml"># Bản HỎNG: quên mount thư mục enc (chỉ khai cờ), và nhật ký audit trỏ vào đường dẫn không được mount.
apiVersion: v1
kind: Pod
metadata:
  name: kube-apiserver-cp1
  namespace: kube-system
spec:
  containers:
    - name: kube-apiserver
      image: registry.k8s.io/kube-apiserver:v1.37.4
      command:
        - kube-apiserver
        - --audit-policy-file=/etc/kubernetes/audit-policy.yaml
        - --audit-log-path=/var/log/audit/audit.log
        - --encryption-provider-config=/etc/kubernetes/enc/enc-config.yaml
      volumeMounts:
        - name: audit-policy
          mountPath: /etc/kubernetes/audit-policy.yaml
          readOnly: true
  volumes:
    - name: audit-policy
      hostPath: {path: /etc/kubernetes/audit-policy.yaml, type: File}</code></pre>
<div class="out">apiserver-mau.yaml: không thấy lỗi mount
apiserver-hong.yaml: 2 lỗi
  ✗ --audit-log-path=/var/log/audit/audit.log: KHÔNG có volumeMount nào phủ đường dẫn này (log không ra được ngoài container, mất khi container tạo lại)
  ✗ --encryption-provider-config=/etc/kubernetes/enc/enc-config.yaml: KHÔNG có volumeMount nào phủ đường dẫn này (trong container không có tệp này ⇒ kube-apiserver không khởi động được)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khai cờ nhưng quên mount, hoặc sai một dấu trong tệp cấu hình.</strong> Cờ <code>--encryption-provider-config</code> trỏ vào tệp mà container không thấy (hoặc YAML sai) thì kube-apiserver <em>không khởi động được</em>. Khi đó <code>kubectl</code> trả <code>connection refused</code> — bạn mất đúng công cụ cần để sửa. Lối thoát: đứng trên máy control plane, dùng <code>crictl ps -a</code> và <code>crictl logs</code> (bài 1.5) đọc dòng lỗi cuối của container kube-apiserver, rồi trả lại bản sao lưu manifest. <strong>Luôn sao lưu manifest ra ngoài thư mục <code>manifests/</code></strong> trước khi sửa — kubelet coi mọi tệp trong thư mục đó là static pod.</p></div>

<h3>5. Đọc audit log: ai xoá cái gì?</h3>
<p>Log là tệp JSON mỗi dòng một sự kiện (<code>audit.log</code>). Các trường bạn dùng hằng ngày (theo tài liệu tham chiếu API <code>audit.k8s.io/v1</code> Event):</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>user.username</code>, <code>user.groups</code></span><span class="v">Danh tính đã xác thực — chính là <code>CN</code>/<code>O</code> trong chứng chỉ (bài 5.3) hoặc tên ServiceAccount.</span></div>
  <div class="kv"><span class="k"><code>impersonatedUser</code></span><span class="v">Có mặt khi ai đó dùng <code>--as</code> để "đóng vai" người khác: <code>user</code> là người <em>thật sự</em> gõ lệnh.</span></div>
  <div class="kv"><span class="k"><code>verb</code>, <code>objectRef</code></span><span class="v">Làm gì (<code>get</code>, <code>delete</code>, <code>patch</code>…) lên cái gì (<code>resource</code>, <code>namespace</code>, <code>name</code>).</span></div>
  <div class="kv"><span class="k"><code>responseStatus.code</code></span><span class="v">Kết quả: 200/201 thành công, 403 bị từ chối phân quyền…</span></div>
  <div class="kv"><span class="k"><code>sourceIPs</code>, <code>userAgent</code></span><span class="v">Từ đâu và bằng công cụ gì (<code>kubectl</code>, Argo CD, controller…).</span></div>
  <div class="kv"><span class="k"><code>requestObject</code>, <code>responseObject</code></span><span class="v">Thân yêu cầu/phản hồi — chỉ có khi mức là Request/RequestResponse.</span></div>
</div>
<p>Tệp <code>audit-mau.jsonl</code> của bài là <strong>dữ liệu mẫu do bài tự viết</strong> theo dạng đó (chín sự kiện; sinh bằng <code>tao-audit-mau.mjs</code>) — <em>không</em> phải log của cụm thật, vì máy soạn không có cụm. Tình huống: sáng thứ Năm, Deployment <code>labflow-api</code> biến mất. Chương trình sau đọc log và trả lời "ai xoá gì":</p>
<div class="out">Đọc 9 sự kiện MẪU từ chay/cka-5-5-audit-ma-hoa/audit-mau.jsonl; có 4 lệnh xoá.

2026-12-10T10:47:05Z  deployments/labflow/labflow-api                bởi bao
    mã 200 · từ 10.0.0.44 · mức Request · NGƯỜI/CÔNG CỤ
2026-12-10T10:47:05Z  replicasets/labflow/labflow-api-6d9f7          bởi system:serviceaccount:kube-system:generic-garbage-collector
    mã 200 · từ 10.0.0.11 · mức Metadata · ROBOT (hệ thống) — tìm người đứng sau
2026-12-10T10:47:06Z  pods/labflow/labflow-api-6d9f7-x2kqp           bởi system:serviceaccount:kube-system:generic-garbage-collector
    mã 200 · từ 10.0.0.11 · mức Request · ROBOT (hệ thống) — tìm người đứng sau
2026-12-10T10:52:20Z  pods/labflow/labflow-worker-0                  bởi kubernetes-admin (đóng vai an)
    mã 200 · từ 10.0.0.8 · mức Request · NGƯỜI/CÔNG CỤ</div>
<p>Có hai điều đáng chú ý. <strong>Một:</strong> hai dòng giữa là một "robot" của hệ thống (bộ thu gom rác — garbage collector — của controller-manager) xoá ReplicaSet và Pod. Đó <em>không</em> phải thủ phạm: xoá Deployment kéo theo xoá các đối tượng con, và kẻ thực thi là controller. (Tên <code>system:serviceaccount:kube-system:generic-garbage-collector</code> chỉ đúng khi controller-manager chạy với <code>--use-service-account-credentials</code> — kubeadm bật mặc định; không có cờ đó, mọi controller dùng chung một danh tính và tên trong log sẽ khác. Dữ liệu mẫu chỉ minh hoạ trường hợp kubeadm, chưa kiểm trên cụm thật.) Người thật là <code>bao</code> ở dòng đầu. <strong>Hai:</strong> dòng cuối cho thấy <code>kubernetes-admin</code> đóng vai <code>an</code> — nếu bạn chỉ nhìn <code>impersonatedUser</code> bạn sẽ đổ lỗi nhầm người. Phần truy ngược dưới đây là <em>heuristic</em> (quy tắc đoán) của chương trình — cùng namespace, trong vòng 5 giây — không phải trường có sẵn trong log:</p>
<div class="out">Truy ngược (heuristic: cùng namespace, robot xoá trong vòng 5 giây sau lệnh của người):
  replicasets/labflow-api-6d9f7 ← bao đã xoá deployments/labflow-api
  pods/labflow-api-6d9f7-x2kqp ← bao đã xoá deployments/labflow-api

Secret bị đọc: 2 lần; có requestObject/responseObject trong log không? KHÔNG (đúng thiết kế mức Metadata)</div>
<p>Trên cụm thật bạn không viết Node mà dùng <code>jq</code> trực tiếp trên tệp log của máy control plane. Output dưới là <code>jq</code> thật chạy trên tệp mẫu — lệnh y hệt dùng được trên <code>/var/log/kubernetes/audit/audit.log</code> (thêm <code>sudo</code>):</p>
<div class="out">$ jq -r 'select(.verb=="delete") | [.stageTimestamp,.user.username,.objectRef.resource,.objectRef.name,.responseStatus.code]|@tsv'
2026-12-10T10:47:05Z	bao	deployments	labflow-api	200
2026-12-10T10:47:05Z	system:serviceaccount:kube-system:generic-garbage-collector	replicasets	labflow-api-6d9f7	200
2026-12-10T10:47:06Z	system:serviceaccount:kube-system:generic-garbage-collector	pods	labflow-api-6d9f7-x2kqp	200
2026-12-10T10:52:20Z	kubernetes-admin	pods	labflow-worker-0	200

$ jq -r 'select(.objectRef.name=="labflow-api") | "&#92;(.stageTimestamp) &#92;(.verb) &#92;(.user.username)"'
2026-12-10T08:05:40Z patch system:serviceaccount:labflow:ci-deploy
2026-12-10T10:47:05Z delete bao

$ jq -r 'select(.impersonatedUser) | "&#92;(.user.username) đóng vai &#92;(.impersonatedUser.username)"'
kubernetes-admin đóng vai an

$ jq -r 'select(.responseStatus.code&gt;=400) | "&#92;(.user.username) &#92;(.verb) &#92;(.objectRef.resource)/&#92;(.objectRef.name) -&gt; &#92;(.responseStatus.code)"'
system:serviceaccount:labflow:ci-deploy get secrets/db-url -&gt; 403

$ jq -r '.level' ... | sort | uniq -c
   4 Metadata
   4 Request
   1 RequestResponse</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kết luận "kẻ xoá" chỉ từ dòng cuối cùng.</strong> Trong cụm, nhiều việc là hệ quả dây chuyền; và <code>impersonatedUser</code>, token ServiceAccount dùng chung, hay Argo CD đều khiến "user" không phải là người bạn nghĩ. Truy từ <em>đối tượng gốc</em> (<code>objectRef.name</code>) theo thời gian, đối chiếu <code>userAgent</code> + <code>sourceIPs</code>, rồi hỏi người thật. Và nhớ: ở mức Metadata, log không cho biết nội dung cũ — bạn biết <em>ai xoá</em> nhưng không biết <em>nó từng trông thế nào</em>; nội dung phải lấy từ Git/bản sao lưu (bài 4.2).</p></div>
<p><strong>Audit không thấy gì khi nào?</strong> (1) Khi ai đó đi đường vòng không qua kube-apiserver — gọi thẳng <code>etcdctl</code> với chứng chỉ etcd (bài 4.1), hoặc có quyền root trên máy control plane; (2) khi sự kiện khớp luật <code>None</code>; (3) khi tệp log bị xoá hoặc sửa bởi người có root. Vì vậy ở công ty log thường được <strong>gửi ra ngoài ngay</strong> (agent đọc tệp rồi đẩy sang hệ thống log tập trung, hoặc dùng backend webhook của kube-apiserver), và đặt cảnh báo cho đúng những việc đã thấy ở bài 5.4: dùng nhóm khẩn cấp, tạo binding cluster-admin. Xoay vòng tệp bằng <code>--audit-log-maxsize/maxage/maxbackup</code> (đã khai ở mục 4); cách đọc log trên máy Linux nói chung xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3</a> (đọc thêm).</p>

<h3>6. Secret trong etcd: base64 không phải mã hoá</h3>
<p>Một điều phải thấy tận mắt. Lệnh sau của <code>kubectl</code> v1.34.1 (chỉ phía client, không cần cụm) sinh manifest Secret với mật khẩu <em>mẫu</em>; rồi <code>base64 -d</code> giải ngược. Output là chạy thật:</p>
<div class="out">$ kubectl create secret generic db-url --from-literal=url=postgres://labflow:Mau-Khong-Phai-Mat-Khau-That@db:5432/labflow -n labflow --dry-run=client -o yaml
apiVersion: v1
data:
  url: cG9zdGdyZXM6Ly9sYWJmbG93Ok1hdS1LaG9uZy1QaGFpLU1hdC1LaGF1LVRoYXRAZGI6NTQzMi9sYWJmbG93
kind: Secret
metadata:
  name: db-url
  namespace: labflow

$ grep url: db-url.yaml | awk '{print $2}' | base64 -d
postgres://labflow:Mau-Khong-Phai-Mat-Khau-That@db:5432/labflow</div>
<p>Trường <code>data</code> của Secret chỉ là base64 — cách <em>mã hoá ký tự</em> để nhét byte bất kỳ vào YAML/JSON, ai cũng giải được không cần khoá. Mặc định (provider <code>identity</code>), kube-apiserver ghi Secret vào etcd ở dạng đó, dưới khoá <code>/registry/secrets/&lt;namespace&gt;/&lt;tên&gt;</code>. Ai đọc được etcd (hoặc bản snapshot — bài 4.2, hoặc ổ đĩa của máy control plane) là đọc được mọi mật khẩu của cụm. <strong>Mã hoá khi lưu</strong> chèn một bước vào đường đi: kube-apiserver mã hoá trước khi ghi etcd và giải mã khi đọc.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ghi</span><span class="lz-t">kubectl create secret</span><span class="lz-d">Yêu cầu qua xác thực → phân quyền → admission, tới bước lưu.</span></div>
  <div class="lz-step"><span class="lz-k">Mã hoá</span><span class="lz-t">kube-apiserver + provider</span><span class="lz-d">Provider <em>đầu tiên</em> trong danh sách mã hoá đối tượng, gắn tiền tố tên provider và khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Lưu</span><span class="lz-t">etcd (và snapshot)</span><span class="lz-d">Chỉ còn byte đã mã hoá: <code>k8s:enc:aescbc:v1:key1:…</code></span></div>
  <div class="lz-step"><span class="lz-k">Đọc</span><span class="lz-t">kubectl get secret</span><span class="lz-d">kube-apiserver tìm provider khớp tiền tố, giải mã, trả lại — người có quyền <code>get secrets</code> vẫn thấy chữ rõ.</span></div>
</div>
<div class="callout warn"><p><strong>Phạm vi thật của tính năng:</strong> nó bảo vệ dữ liệu <em>nằm yên</em> trong storage — ổ đĩa etcd, snapshot, bản sao lưu bị lấy cắp. Nó <strong>không</strong> chặn người có RBAC <code>get secrets</code> (kube-apiserver giải mã hộ họ), không mã hoá volume bên trong container, và với khoá cục bộ thì chìa nằm ngay trên máy control plane: kẻ chiếm được <em>cả</em> máy lẫn tệp khoá vẫn đọc được. Muốn chìa nằm ngoài cụm, dùng KMS (mục 8).</p></div>

<h3>7. EncryptionConfiguration: tệp khai báo, thứ tự quyết định</h3>
<p>Tệp <code>apiserver.config.k8s.io/v1</code>, <code>kind: EncryptionConfiguration</code> nói: "với tài nguyên nào, dùng những provider nào, theo thứ tự nào":</p>
<pre><code class="language-yaml"># Mã hoá Secret khi lưu trong etcd (bài 5.5). Provider ĐẦU TIÊN dùng để GHI; mọi provider được thử khi ĐỌC.
# Giá trị secret bên dưới là CHỖ GIỮ — sinh khoá thật bằng: head -c 32 /dev/urandom | base64
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - aescbc:
          keys:
            - name: key1
              secret: &lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;
      - identity: {}</code></pre>
<p>Quy tắc quan trọng nhất, theo trang <em>Encrypting Confidential Data at Rest</em>: <strong>provider đầu tiên dùng để ghi</strong>; khi đọc, kube-apiserver thử các provider khớp với dữ liệu. Vì thế <code>identity: {}</code> đặt <em>cuối</em> là có chủ ý — nó cho phép đọc các Secret cũ còn là chữ trần trong lúc chuyển đổi. Nhớ thay chỗ giữ <code>&lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;</code> bằng khoá thật (32 byte, base64), sinh bằng <code>head -c 32 /dev/urandom | base64</code>. Các provider chính theo trang tài liệu:</p>
<table>
<thead><tr><th>Provider</th><th>Ý nghĩa và ghi chú theo tài liệu</th></tr></thead>
<tbody>
<tr><td><code>identity</code></td><td>Không mã hoá — mặc định của cụm</td></tr>
<tr><td><code>aescbc</code></td><td>AES-CBC với khoá cục bộ. Tài liệu ghi <em>không khuyến nghị</em> (CBC dễ bị tấn công padding oracle; khoá nằm trên máy control plane). Dễ dùng cho lab/thi, nên bài này dùng.</td></tr>
<tr><td><code>aesgcm</code></td><td>AES-GCM. Tài liệu không khuyến nghị trừ khi có xoay khoá tự động (phải xoay trước 200.000 lần ghi).</td></tr>
<tr><td><code>secretbox</code></td><td>XSalsa20-Poly1305, khoá cục bộ; mạnh, nhưng trang cảnh báo có thể không được chấp nhận ở môi trường đòi duyệt khắt khe.</td></tr>
<tr><td><code>kms</code> (v1, v2)</td><td>Khoá nằm ở dịch vụ ngoài cụm (mục 8). v1 bị deprecate từ 1.28; v2 stable từ 1.29 theo trang.</td></tr>
</tbody></table>
<div class="kv-grid">
  <div class="kv"><span class="k">IV (initialization vector — véc-tơ khởi tạo)</span><span class="v">Số ngẫu nhiên đi kèm mỗi lần mã hoá, để cùng nội dung + cùng khoá vẫn ra bản mã khác nhau. IV không bí mật; nó được lưu cạnh bản mã.</span></div>
  <div class="kv"><span class="k">Padding oracle (tấn công "nhà tiên tri phần đệm")</span><span class="v">CBC phải đệm (padding) khối cuối cho đủ độ dài; nếu hệ thống để lộ "phần đệm đúng hay sai" (qua lỗi hay thời gian trả lời), kẻ tấn công dò ra từng byte bản rõ mà không cần khoá.</span></div>
</div>
<p><strong>Không chỉ Secret.</strong> Danh sách <code>resources</code> trong ví dụ chỉ có <code>secrets</code> vì đó là nhu cầu phổ biến nhất, nhưng cơ chế giống hệt cho tài nguyên khác: bạn có thể liệt kê thêm <code>configmaps</code>, tài nguyên có sẵn khác, hoặc cả tài nguyên tự định nghĩa (CRD) dạng <code>tên.nhóm</code> (CRD cần Kubernetes từ 1.26; ký tự đại diện <code>*.&lt;nhóm&gt;</code> từ 1.27 — theo trang tài liệu). Hai điều cần nhớ: dữ liệu <em>đã có</em> của loại nào thì phải ghi lại đúng loại đó (ví dụ <code>kubectl get configmaps --all-namespaces -o json | kubectl replace -f -</code>), và <em>mỗi lần đổi tệp</em> phải có cách để kube-apiserver nạp lại. <strong>Mặc định kube-apiserver chỉ đọc tệp này lúc khởi động</strong>; nếu thêm cờ <code>--encryption-provider-config-automatic-reload=true</code> thì nó theo dõi tệp (thăm dò mỗi phút) và nạp lại khi tệp đổi, không cần khởi động lại — theo trang tài liệu, có chỉ số <code>apiserver_encryption_config_controller_automatic_reload_last_timestamp_seconds</code> cho biết lúc cấu hình mới có hiệu lực.</p>
<p>Mô phỏng sau dùng AES-256-CBC thật của <code>node:crypto</code> với khoá ngẫu nhiên sinh trong bộ nhớ, để bạn <em>thấy</em> dạng byte mà etcd sẽ giữ. <strong>Đây là minh hoạ ý tưởng, không phải byte-từng-byte của kube-apiserver</strong> (apiserver mã hoá đối tượng đã serialize; ở đây là chuỗi JSON) và không có etcd. Chuỗi hex đổi mỗi lần chạy (IV ngẫu nhiên) — đây là một lần chạy:</p>
<div class="out">1) identity (không mã hoá): etcd giữ nguyên chữ →
   {"kind":"Secret","metadata":{"name":"db-url"},"data":{"url":"cG9zdGdyZXM6Ly9sYWJ…

2) aescbc/key1: etcd giữ →
   tiền tố  : k8s:enc:aescbc:v1:key1:
   sau đó   : 08b5bf45b0b41704b3bcda6bf413c2f9c986283f7978d6e1… (151 byte tất cả)
   có chứa chữ "postgres" hay "db-url" không? KHÔNG

3) mã hoá HAI lần cùng nội dung, cùng khoá: byte giống nhau? KHÁC (vì IV ngẫu nhiên)

4) apiserver giải mã (có key1): true → {"kind":"Secret","metadata":{"name":"db-…
5) cấu hình chỉ còn key2 (đã xoá key1 quá sớm): {"ok":false,"ghiChu":"không có khoá tên &#92;"key1&#92;" trong cấu hình"}
6) khoá tên key1 nhưng NỘI DUNG khoá khác (thay nhầm khoá): {"ok":false,"ghiChu":"giải mã lỗi: ERR_OSSL_BAD_DECRYPT"}
7) đọc bản chữ trần khi cấu hình có identity cuối danh sách: {"ok":true,"chu":"{&#92;"kind&#92;":&#92;"Secret&#92;",&#92;"metadata&#92;":{&#92;"name&#92;…</div>
<p>Mục 3 là điểm hay: mã hoá hai lần <em>cùng nội dung, cùng khoá</em> cho kết quả khác nhau vì IV (số ngẫu nhiên đi kèm mỗi lần mã hoá) khác nhau — nên nhìn hai Secret trong etcd, bạn không đoán được chúng trùng nội dung. Mục 5–6 là hai cách mất dữ liệu: cấu hình không còn khoá tên <code>key1</code>, hoặc có tên mà <em>nội dung</em> khoá khác. Cả hai đều là kịch bản thật khi xoay khoá cẩu thả — mục tiếp theo.</p>

<h3>8. Xoay khoá và KMS: giữ chìa ngoài cụm</h3>
<p>Khoá mã hoá cũng cần thay định kỳ, hoặc ngay khi nghi lộ. Trình tự theo trang tài liệu, rút gọn (với cụm nhiều control plane, <em>mọi</em> node phải xong từng bước trước khi sang bước sau):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thêm khoá mới làm khoá thứ hai</div><div class="lz-nsub">Trên mọi control plane: <code>key2</code> đứng <em>sau</em> <code>key1</code>. Khởi động lại mọi kube-apiserver — để ai cũng đọc được dữ liệu ghi bởi <code>key2</code> trước khi có người ghi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu khoá mới ở nơi an toàn</div><div class="lz-nsub">Mất khoá = mất Secret đã mã hoá bằng nó. Cất ngoài cụm (và ngoài chỗ cất snapshot).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đưa khoá mới lên đầu</div><div class="lz-nsub">Khởi động lại kube-apiserver: từ giờ Secret mới ghi bằng <code>key2</code>, <code>key1</code> vẫn còn để đọc dữ liệu cũ (tệp <code>enc-config-xoay-khoa.yaml</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi lại toàn bộ Secret</div><div class="lz-nsub"><code>kubectl get secrets --all-namespaces -o json | kubectl replace -f -</code> — dữ liệu cũ không tự được mã hoá lại, phải ghi đè mới chuyển sang khoá mới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ SAU ĐÓ mới xoá khoá cũ</div><div class="lz-nsub">Rồi khởi động lại kube-apiserver lần cuối.</div></div></div>
</div>
<p>Ghi chú: các bước "khởi động lại kube-apiserver" ở trên chỉ cần khi kube-apiserver đọc tệp lúc khởi động (mặc định); nếu bật <code>--encryption-provider-config-automatic-reload=true</code> (mục 7) thì chỉ cần đổi tệp rồi đợi nó nạp lại, nhưng vẫn phải làm xong từng bước trên <em>mọi</em> node trước khi sang bước sau.</p>
<p>Mô phỏng Node đọc <code>enc-config.yaml</code>, <code>enc-config-xoay-khoa.yaml</code> và <code>enc-config-sai-thu-tu.yaml</code>, giữ đúng quy tắc "đầu tiên ghi, thử mọi provider khi đọc" và bỏ qua việc nhiều apiserver lệch cấu hình. Bước A–E là đúng trình tự; F là xoá khoá quá sớm; G là sai thứ tự provider:</p>
<div class="out">A. Cụm mới, chưa bật mã hoá — config: [identity]
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có

B. Bật enc-config.yaml (aescbc/key1, identity) — Secret cũ vẫn là identity:
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có

C. Tạo thêm jwt-key — ghi bằng provider đầu:
    db-url     lưu dạng identity      đọc được? có
    redis-pw   lưu dạng identity      đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có

D. Chạy "kubectl get secrets -A -o json | kubectl replace -f -" — ghi lại hết:
    db-url     lưu dạng aescbc/key1   đọc được? có
    redis-pw   lưu dạng aescbc/key1   đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có

E. Xoay khoá: cấu hình aescbc/key2, aescbc/key1, identity — dữ liệu cũ vẫn key1, đọc được nhờ key1 còn đó:
    db-url     lưu dạng aescbc/key1   đọc được? có
    redis-pw   lưu dạng aescbc/key1   đọc được? có
    jwt-key    lưu dạng aescbc/key1   đọc được? có
    (Secret "moi-tao" tạo lúc này được ghi bằng aescbc/key2)</div>
<div class="out">F. SAI: xoá key1 khỏi cấu hình TRƯỚC khi ghi lại hết — Secret còn dạng key1 thành không đọc được:
    db-url     lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    redis-pw   lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    jwt-key    lưu dạng aescbc/key1   đọc được? KHÔNG ⇒ lỗi 500
    moi-tao    lưu dạng aescbc/key2   đọc được? có

G. Cấu hình sai thứ tự (identity, aescbc/key1) — tạo Secret mới:
   kết quả: bạn ĐÃ khai aescbc nhưng Secret mới vẫn lưu chữ trần
    db-url     lưu dạng identity      đọc được? có</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đã bật mã hoá rồi" nhưng chưa ai ghi lại dữ liệu cũ, hoặc <code>identity</code> đứng đầu.</strong> Mục B cho thấy: bật cấu hình xong, Secret đã có vẫn là chữ trần cho tới khi bước 4 chạy. Mục G: khai <code>aescbc</code> nhưng để <code>identity</code> lên trước thì Secret mới <em>vẫn không được mã hoá</em>, mà không có cảnh báo nào. Cách duy nhất chắc chắn là <strong>xác minh trong etcd</strong> (mục 9).</p></div>
<p><strong>KMS (Key Management Service) và mã hoá phong bì.</strong> Với khoá cục bộ, chìa nằm cạnh khoá két. KMS tách chúng: kube-apiserver sinh một <em>khoá dữ liệu</em> (DEK) cho mỗi lần mã hoá Secret, rồi nhờ plugin KMS (nói chuyện qua socket Unix) bọc DEK bằng một <em>khoá mã hoá khoá</em> (KEK) nằm ở dịch vụ ngoài cụm (cloud KMS, HSM, Vault…). Etcd chỉ giữ DEK đã bọc; muốn mở phải xin dịch vụ ngoài. Nhờ vậy kẻ lấy được đĩa control plane vẫn thiếu KEK. Đổi lại bạn có thêm một thành phần phải chạy ổn định: KMS không trả lời thì kube-apiserver không giải mã được Secret. (Đây là bức tranh chung; KMS v2 đỡ phải gọi nhiều: KEK bọc một <em>hạt giống</em> bí mật, kube-apiserver suy ra DEK mới cho mỗi lần mã hoá từ hạt giống đó, và hạt giống đã mở thì giữ trong bộ nhớ.)</p>
<div class="kv-grid">
  <div class="kv"><span class="k">DEK (data encryption key — khoá dữ liệu)</span><span class="v">Khoá con sinh riêng cho từng Secret, dùng để mã hoá chính Secret đó.</span></div>
  <div class="kv"><span class="k">KEK (key encryption key — khoá mã hoá khoá)</span><span class="v">Khoá "mẹ" nằm ở dịch vụ ngoài cụm, chỉ dùng để bọc (mã hoá) và mở DEK.</span></div>
  <div class="kv"><span class="k">HSM (hardware security module — thiết bị bảo mật phần cứng)</span><span class="v">Thiết bị chuyên dụng giữ khoá sao cho khoá không thể bị chép ra ngoài, chỉ có thể nhờ nó mã hoá/giải mã.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Secret</span><span class="lz-d">Dữ liệu cần giữ kín, ví dụ mật khẩu cơ sở dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">DEK mã hoá Secret</span><span class="lz-d">kube-apiserver sinh một DEK mới, mã hoá Secret bằng nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">KEK bọc DEK</span><span class="lz-d">Plugin KMS nhờ dịch vụ ngoài cụm (KEK) mã hoá DEK; KEK không rời khỏi dịch vụ đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">etcd</span><span class="lz-d">Chỉ lưu Secret đã mã hoá cùng DEK đã bọc — chưa có KEK thì không mở được.</span></div>
</div>
<p>Cấu trúc khai báo (cần plugin thật, <strong>không chạy trong bài</strong>; hành vi thứ tự provider đã chạy ở mô phỏng 06):</p>
<pre><code class="language-yaml"># Dạng KMS v2: khoá mã hoá khoá (KEK) nằm ở dịch vụ ngoài cụm, apiserver nói chuyện với plugin qua socket Unix.
# (Tệp minh hoạ cấu trúc; cần plugin KMS thật — không chạy trong bài.)
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - kms:
          apiVersion: v2
          name: labflow-kms
          endpoint: unix:///var/run/kms/labflow-kms.sock
          timeout: 3s
      - identity: {}</code></pre>
<p>Trên cụm managed (EKS/GKE/AKS), mã hoá Secret bằng KMS của nhà cung cấp thường là một tuỳ chọn khi tạo cụm — nhà cung cấp lo control plane, bạn lo bật nó và quản trị khoá. Mã hoá phong bì, xoay khoá sâu sẽ học kỹ ở khoá <a href="/courses/applied-cryptography">applied-cryptography</a> (đang soạn).</p>

<h3>9. Xác minh Secret trong etcd đã mã hoá — bằng mắt</h3>
<p>Quy tắc của người quản trị: <em>tin vào thứ đã nhìn thấy, không tin cấu hình</em>. Cách kiểm theo tài liệu: tạo một Secret, rồi đọc thẳng khoá của nó trong etcd (đường vòng không qua kube-apiserver — đúng thứ kẻ trộm sẽ làm). Chuỗi lệnh dưới là <strong>loại 2</strong>: bạn gõ trên máy control plane của <em>cụm kubeadm của bạn</em> (dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>); máy soạn không có cụm và không có etcd nên không có output.</p>
<pre><code class="language-bash"># 1) Tạo một Secret thử (trên máy có kubectl + quyền admin)
kubectl create secret generic demo-enc -n default --from-literal=k=bi-mat-thu-nghiem

# 2) Trên máy control plane: đọc thẳng khoá trong etcd (bài 4.1: ba cờ chứng chỉ)
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  get /registry/secrets/default/demo-enc | hexdump -C | head -n 8

# 3) Kiểm API vẫn đọc được bình thường
kubectl get secret demo-enc -n default -o jsonpath='{.data.k}' | base64 -d; echo

# 3b) So sánh hai cách nhìn: API trả giá trị đã GIẢI MÃ (base64), etcdctl ở bước 2 trả byte đã mã hoá
kubectl get secret demo-enc -n default -o yaml

# 4) Ghi lại mọi Secret cũ để chúng cũng được mã hoá (chạy lại nhiều lần vẫn an toàn)
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> (bước 2) phần giá trị trong etcd <em>bắt đầu bằng</em> chuỗi <code>k8s:enc:aescbc:v1:key1</code> rồi là byte vô nghĩa — <em>không</em> còn thấy chữ <code>bi-mat-thu-nghiem</code>; (bước 3) lệnh in lại đúng <code>bi-mat-thu-nghiem</code>; (bước 4) mỗi Secret in dòng <code>replaced</code>, nếu có xung đột thì chạy lại. <strong>Đạt khi:</strong> bước 2 không thấy chữ trần của giá trị <em>và</em> bước 3 vẫn đọc ra giá trị.</p></div>
<div class="callout warn"><p><strong>Hai chỗ chưa kiểm trên cụm thật:</strong> (1) đường dẫn <code>server.crt</code>/<code>server.key</code> lấy theo bài 4.1; nếu cụm của bạn khác, xem các cờ <code>--cert-file</code> và <code>--key-file</code> trong <code>/etc/kubernetes/manifests/etcd.yaml</code>. (2) <code>hexdump</code> có thể chưa cài trên ảnh máy tối giản — thay bằng <code>xxd</code> hoặc cài gói tương ứng. <strong>Cách thấy khác biệt:</strong> bước 3b <code>kubectl get secret … -o yaml</code> in <code>data.k</code> là base64 đọc ra được (apiserver đã giải mã giúp bạn); còn bước 2 qua <code>etcdctl</code> phải ra <code>k8s:enc:aescbc:v1:key1</code> + byte lạ. Hai kết quả khác nhau cho cùng một Secret chính là bằng chứng mã hoá đang hoạt động.</p></div>

<h3>10. Chạy thử từng bước trên cụm của bạn: audit + mã hoá</h3>
<p>Làm trên máy control plane <code>cp1</code> của cụm kubeadm (3 máy ảo ở bài 0.1). Hai tệp cần có: <code>audit-policy.yaml</code> và <code>enc-config.yaml</code> trong thư mục <code>chay/cka-5-5-audit-ma-hoa/</code> của bài (chép sang máy ảo).</p>
<pre><code class="language-bash"># a) Thư mục và tệp. Khoá thật sinh ở máy, KHÔNG đưa vào Git:
sudo mkdir -p /etc/kubernetes/enc /var/log/kubernetes/audit
sudo cp audit-policy.yaml /etc/kubernetes/audit-policy.yaml
KEY=$(head -c 32 /dev/urandom | base64)
sed "s|&lt;&lt;32-BYTE-KEY-BASE64&gt;&gt;|$KEY|" enc-config.yaml | sudo tee /etc/kubernetes/enc/enc-config.yaml &gt; /dev/null
sudo chmod 600 /etc/kubernetes/enc/enc-config.yaml

# b) Sao lưu manifest RA NGOÀI thư mục manifests/, rồi thêm cờ và mount vào kube-apiserver
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml
#   thêm vào command:  --audit-policy-file=...  --audit-log-path=...  --encryption-provider-config=...
#   thêm volumeMounts + volumes (hostPath) cho ba đường dẫn, như apiserver-mau.yaml

# c) Chờ kube-apiserver chạy lại (vài chục giây); nếu kubectl không trả lời:
sudo crictl ps -a | grep kube-apiserver
sudo crictl logs $(sudo crictl ps -a --name kube-apiserver -q | head -n 1) 2&gt;&amp;1 | tail -n 20

# d) Kiểm audit đang ghi: tạo rồi xoá một Deployment, rồi tìm trong log
kubectl create deployment thu-audit --image=nginx:1.27
kubectl delete deployment thu-audit
sudo jq -c 'select(.verb=="delete" and .objectRef.name=="thu-audit") | {u:.user.username,v:.verb,o:.objectRef.resource,c:.responseStatus.code}' /var/log/kubernetes/audit/audit.log
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> sau (b) container <code>kube-apiserver</code> được kubelet tạo lại và lên trạng thái chạy (<code>crictl ps</code> hiện nó <em>Running</em>); ở (d) <code>jq</code> in ít nhất một dòng JSON có <code>"v":"delete"</code>, <code>"o":"deployments"</code>, <code>"c":200</code> và <code>u</code> là tên bạn đang dùng (thường <code>kubernetes-admin</code>). Nếu (c) cho thấy container thoát liên tục, dòng cuối của <code>crictl logs</code> thường nêu rõ tệp nào không đọc được hay YAML sai chỗ nào. <strong>Đạt khi:</strong> (d) có dòng xoá <em>và</em> mục 9 thấy tiền tố <code>k8s:enc:aescbc:v1:key1</code>.</p></div>
<div class="callout danger"><p><strong>Nhiều control plane (HA, bài 2.5):</strong> làm <em>từng</em> node một, và <strong>mọi node phải có cùng tệp cấu hình mã hoá với cùng khoá</strong>. Nếu một node ghi Secret bằng khoá mà node khác không có, node kia không đọc được — người dùng sẽ thấy lỗi lúc được lúc không, tuỳ yêu cầu rơi vào apiserver nào. Cũng đừng để khoá chỉ nằm trên một máy mà không sao lưu: mất khoá là mất Secret.</p></div>

<h3>11. Góc kẻ xấu — "cơ chế nào chặn được, cơ chế nào không"</h3>
<table>
<thead><tr><th>Kịch bản</th><th>Audit log</th><th>Mã hoá khi lưu</th></tr></thead>
<tbody>
<tr><td>Kẻ lấy được bản snapshot etcd (bị đánh cắp từ nơi sao lưu)</td><td>Không thấy gì (không qua apiserver)</td><td><strong>Chặn được</strong> — nếu khoá không nằm cùng chỗ với snapshot</td></tr>
<tr><td>Kẻ có RBAC <code>get secrets</code> (token ServiceAccount bị lộ)</td><td><strong>Thấy</strong>: ai, lúc nào, Secret nào (Metadata)</td><td>Không chặn — apiserver giải mã hộ</td></tr>
<tr><td>Kẻ chiếm root trên máy control plane</td><td>Thấy yêu cầu qua apiserver; không thấy đường etcd trực tiếp, và có thể xoá log</td><td>Với khoá cục bộ: đọc luôn tệp khoá. Với KMS: khó hơn (cần hỏi dịch vụ ngoài)</td></tr>
<tr><td>Người trong nhóm xoá nhầm tài nguyên</td><td><strong>Thấy</strong> — cách duy nhất biết ai</td><td>Không liên quan</td></tr>
<tr><td>Dùng chìa khẩn cấp (bài 5.4)</td><td><strong>Thấy</strong> với <code>bg-…</code>; <code>super-admin.conf</code> thì đối chiếu thêm nhật ký SSH</td><td>Không liên quan</td></tr>
</tbody></table>
<p>Bài học: <strong>hai cơ chế bổ sung, không thay thế nhau</strong>. Audit trả lời "chuyện gì đã xảy ra" nhưng không ngăn gì; mã hoá ngăn đọc ở tầng đĩa nhưng không biết ai đã đọc. Cả hai đều vô nghĩa nếu log và khoá nằm cùng chỗ với kẻ tấn công. Phần "ai chặn được gì" rộng hơn sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (đang soạn). Danh mục sự cố Kubernetes do chính các đội kể lại ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> có nhiều ca về quyền và rò rỉ bí mật — đọc để thấy bài học này ngoài đời (bài này không dẫn một sự cố cụ thể nào vì không có nguồn kiểm được ở máy soạn).</p>

<h3>12. Với cuongthai.com thì sao — và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose; bí mật nằm ở tệp <code>.env</code> trong <code>/opt/…/</code> và deploy bằng script <code>deploy-nha.sh</code>. Đối chiếu: <strong>"ai làm gì"</strong> ở đó được trả lời bằng log đăng nhập SSH, lịch sử shell và lịch sử Git — chỉ một người vận hành nên đủ dùng. <strong>"bí mật nằm yên"</strong> được bảo vệ bằng quyền tệp (<code>.env</code> chỉ chủ đọc) và đĩa của nhà cung cấp VPS; không có tầng "etcd" nào để mã hoá riêng. Cơ chế hôm nay đáng dùng khi: nhiều người cùng có quyền vào cụm (phải biết ai xoá gì), có yêu cầu tuân thủ của khách hàng (ngân hàng, viễn thông), hoặc có bản sao lưu đi ra khỏi nơi tin cậy. Còn một bài học chung: sự cố <em>"đĩa đầy"</em> (18/08/2026, <code>no space left on device</code> khi deploy) cũng sẽ xảy ra với audit log không giới hạn — cờ <code>maxsize/maxbackup</code> chính là "job dọn đĩa" của control plane. Muốn xoay một bí mật mà không đá văng người dùng, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">deploy-vps 4.5</a> — nguyên tắc "thêm cái mới, ghi lại, rồi mới bỏ cái cũ" ở mục 8 là cùng một ý.</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chính sách audit và EncryptionConfiguration nằm trong Git</strong> (trừ khoá thật — khoá sinh trên máy hoặc lấy từ KMS), đi qua review và change request như mọi thay đổi control plane; sửa chúng làm kube-apiserver khởi động lại.</li>
<li><strong>Audit log được đẩy ra ngoài cụm</strong> (hệ thống log tập trung/SIEM — phần mềm gom log từ nhiều nguồn để tìm điều bất thường và cảnh báo) gần thời gian thực, giữ theo thời hạn của quy định; cảnh báo cho việc tạo binding cluster-admin, đọc Secret ở namespace nhạy cảm, dùng nhóm khẩn cấp.</li>
<li><strong>Diễn tập khôi phục có cả khoá:</strong> khi diễn tập khôi phục etcd (bài 4.5), kiểm rằng snapshot khôi phục được <em>và</em> khoá/KMS truy cập được — snapshot đã mã hoá mà mất khoá thì vô dụng.</li>
<li><strong>Cụm managed:</strong> nhà cung cấp lo kube-apiserver, nhưng bật audit và mã hoá Secret bằng KMS của chính bạn thường là cấu hình bạn phải chọn; log audit của control plane thường được xuất qua dịch vụ log của cloud, bạn đặt cảnh báo trên đó.</li>
<li><strong>Intern DevOps tuần đầu:</strong> bạn khó được động vào cờ kube-apiserver. Thường được giao <em>đọc</em>: "ai đã xoá Deployment này lúc 10 giờ?" → mở hệ thống log, lọc <code>verb=delete</code> theo <code>objectRef.name</code>, báo lại <code>user</code>, <code>userAgent</code>, <code>sourceIPs</code>. Làm được việc đó là đáng giá hơn nhiều người nghĩ.</li>
</ul>

<h3>14. Hai tác vụ kiểu đề thi (bài tập luyện — không phải đề thật)</h3>
<p><strong>Tác vụ A — Audit (gợi ý 12 phút).</strong> Trên cụm kubeadm của bạn: ghi audit ra <code>/var/log/kubernetes/audit/audit.log</code>, giữ tối đa 5 tệp cũ, mỗi tệp 100 MB, mọi thứ ở mức Metadata. Sau đó chứng minh bằng một lệnh <code>jq</code> rằng việc xoá một Deployment thử đã được ghi.</p>
<pre><code class="language-bash"># Lời giải (gợi ý): tạo policy tối thiểu rồi thêm cờ + mount như mục 10
cat &lt;&lt;'EOF' | sudo tee /etc/kubernetes/audit-policy.yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
EOF
# cờ thêm vào kube-apiserver:
#   --audit-policy-file=/etc/kubernetes/audit-policy.yaml
#   --audit-log-path=/var/log/kubernetes/audit/audit.log
#   --audit-log-maxbackup=5  --audit-log-maxsize=100
# kiểm:
kubectl create deployment thu --image=nginx:1.27 &amp;&amp; kubectl delete deployment thu
sudo jq -c 'select(.verb=="delete" and .objectRef.name=="thu")' /var/log/kubernetes/audit/audit.log
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> lệnh <code>jq</code> in một dòng JSON sự kiện có <code>"verb":"delete"</code> và <code>"level":"Metadata"</code>. <strong>Đạt khi:</strong> có dòng đó và <code>kubectl get nodes</code> vẫn trả lời bình thường.</p></div>
<p><strong>Tác vụ B — Mã hoá (gợi ý 10 phút).</strong> Bật mã hoá cho <code>secrets</code> bằng <code>aescbc</code> với một khoá mới, <code>identity</code> đứng cuối; tạo Secret <code>s1</code>; chứng minh trong etcd nó không còn chữ trần; rồi ghi lại mọi Secret cũ. Lời giải: dùng các bước (a)–(c) ở mục 10 rồi các bước 2–4 ở mục 9, với <code>sed</code> chèn khoá thật vào <code>enc-config.yaml</code>. <strong>Đạt khi:</strong> <code>hexdump</code> thấy tiền tố <code>k8s:enc:aescbc:v1:key1</code> và <code>kubectl get secret s1</code> vẫn đọc được.</p>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<table>
<thead><tr><th>Cấp</th><th>Câu hỏi & trả lời mẫu</th><th>Đào sâu "vì sao" & lỗi hay gặp</th></tr></thead>
<tbody>
<tr><td>Intern / fresher</td><td><strong>Secret của Kubernetes có được mã hoá không?</strong> Mặc định chỉ base64 (cách mã hoá ký tự, không phải bảo mật); trong etcd nó nằm ở dạng đọc được. Phải bật <code>EncryptionConfiguration</code> mới mã hoá khi lưu.</td><td>Đào: "Bật rồi thì <code>kubectl get secret</code> có hết thấy chữ không?" — vẫn thấy, vì apiserver giải mã hộ. Lỗi hay gặp: nói "Secret an toàn vì base64".</td></tr>
<tr><td>Intern / fresher</td><td><strong>Audit log dùng để làm gì? Có bật sẵn không?</strong> Ghi lại ai làm gì lên API. Cụm không có <code>--audit-policy-file</code> thì không ghi gì.</td><td>Đào: "Bốn mức là gì?" None/Metadata/Request/RequestResponse. Lỗi: tưởng bật audit là xong, không kiểm file log có chữ.</td></tr>
<tr><td>1–2 năm</td><td><strong>Tìm ai đã xoá một Deployment.</strong> Lọc audit log <code>verb=delete</code> + <code>objectRef.name</code>; xem <code>user</code>, <code>userAgent</code>, <code>sourceIPs</code>; để ý <code>impersonatedUser</code> và controller xoá dây chuyền.</td><td>Đào: "Sao thấy <code>generic-garbage-collector</code> xoá Pod?" — hệ quả của xoá Deployment cha, không phải thủ phạm. Lỗi: kết luận từ dòng cuối.</td></tr>
<tr><td>2–3 năm</td><td><strong>Vì sao Secret chỉ để mức Metadata trong audit?</strong> Ở Request/RequestResponse thân sự kiện chứa chính bí mật, ghi vào log thường.</td><td>Đào: "Luật audit khớp thế nào?" — đầu tiên khớp thắng, nên luật chung phải nằm cuối. Lỗi: để luật chung lên đầu.</td></tr>
<tr><td>3+ năm</td><td><strong>Triển khai và xoay khoá mã hoá Secret trên cụm HA, không gián đoạn.</strong> Thêm khoá mới làm khoá thứ hai trên mọi control plane → khởi động lại từng apiserver → đưa lên đầu → ghi lại mọi Secret → bỏ khoá cũ. Cân nhắc KMS v2 để chìa nằm ngoài cụm.</td><td>Đào: "Vì sao không đưa khoá mới lên đầu ngay?" — node chưa có khoá mới sẽ không đọc được dữ liệu vừa ghi. Lỗi: xoá khoá cũ trước khi ghi lại hết, hoặc không sao lưu khoá.</td></tr>
</tbody></table>

<h3>16. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Ráp cả chương (CSR, RBAC, audit, mã hoá) vào cụm LabFlow: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab">lab bài 5.6</a>.</li>
<li>Bản sao lưu etcd chứa Secret — mã hoá khi lưu và sao lưu ra ngoài: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a>.</li>
<li>Gom và săn log audit, kiểm toán RBAC: khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (đang soạn); khi sự cố xảy ra: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
<li>Theo dõi dung lượng đĩa và cảnh báo: khoá <a href="/courses/observability-monitoring">observability-monitoring</a> (đọc thêm).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Từ thư mục gốc, chạy <code>bash chay/cka-5-5-audit-ma-hoa/chay-het.sh</code>; mở <code>01-chon-muc.txt</code> và <code>06-xoay-khoa.txt</code>.</li>
<li>Trong <code>chay/cka-5-5-audit-ma-hoa/01-chon-muc.mjs</code>, thêm một ca thử vào mảng <code>ca</code> (ví dụ <code>an</code> động từ <code>get</code> lên <code>pods</code>) rồi chạy lại <code>node chay/cka-5-5-audit-ma-hoa/01-chon-muc.mjs</code>; xem luật số mấy khớp.</li>
<li>Đọc <code>02-ai-xoa-gi.txt</code> rồi tự trả lời: ai xoá Deployment? Controller nào xoá Pod?</li>
<li>Trên máy ảo (bài 0.1), làm mục 10: bật audit và mã hoá, rồi chạy mục 9.</li>
</ol><p><strong>Đạt khi:</strong> bạn chỉ ra đúng <code>bao</code> là người xoá Deployment trong <code>02-ai-xoa-gi.txt</code>, và trên cụm của bạn <code>hexdump</code> thấy <code>k8s:enc:aescbc:v1:key1</code> mà <code>kubectl get secret</code> vẫn đọc được giá trị.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Audit log (nhật ký kiểm toán)</span><span class="v">Bản ghi từng yêu cầu tới kube-apiserver: ai, làm gì, lên cái gì, kết quả.</span></div>
  <div class="kv"><span class="k">Audit policy (chính sách audit)</span><span class="v">Tệp luật quyết định ghi mức nào cho sự kiện nào; luật khớp đầu tiên thắng.</span></div>
  <div class="kv"><span class="k">Level (mức)</span><span class="v">None / Metadata / Request / RequestResponse — từ không ghi gì đến cả thân yêu cầu và phản hồi.</span></div>
  <div class="kv"><span class="k">Stage (giai đoạn)</span><span class="v">RequestReceived, ResponseStarted, ResponseComplete, Panic — thời điểm của sự kiện.</span></div>
  <div class="kv"><span class="k">Encryption at rest (mã hoá khi lưu)</span><span class="v">Mã hoá dữ liệu nằm yên trong etcd/snapshot; không che người có quyền đọc qua API.</span></div>
  <div class="kv"><span class="k">EncryptionConfiguration</span><span class="v">Tệp khai báo tài nguyên nào được mã hoá bằng provider nào; provider đầu tiên dùng để ghi.</span></div>
  <div class="kv"><span class="k">KMS (Key Management Service — dịch vụ quản lý khoá)</span><span class="v">Giữ khoá mã hoá khoá ngoài cụm; apiserver chỉ giữ khoá dữ liệu đã bọc.</span></div>
  <div class="kv"><span class="k">Key rotation (xoay khoá)</span><span class="v">Thay khoá theo trình tự thêm – đưa lên đầu – ghi lại – bỏ khoá cũ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không có <code>--audit-policy-file</code> thì cụm không ghi audit; chính sách là danh sách luật, luật khớp đầu tiên quyết định mức.</li>
<li>Secret luôn ở mức Metadata — ghi thân yêu cầu là chép mật khẩu vào log.</li>
<li>Muốn tìm "ai xoá gì": lọc <code>verb</code> + <code>objectRef</code>, xem <code>user</code>, <code>impersonatedUser</code>, <code>userAgent</code>, <code>sourceIPs</code>, và phân biệt người với controller xoá dây chuyền.</li>
<li>Secret mặc định chỉ là base64 trong etcd; <code>EncryptionConfiguration</code> dùng provider đầu tiên để ghi, <code>identity</code> đứng cuối, khoá thật không vào Git.</li>
<li>Mount sai tệp cấu hình làm kube-apiserver không lên; sao lưu manifest ra ngoài <code>manifests/</code> và dùng <code>crictl logs</code> để cứu.</li>
<li>Chỉ tin thứ đã thấy: <code>etcdctl get … | hexdump</code> phải ra <code>k8s:enc:aescbc:v1:key1</code>; xoay khoá theo thứ tự và ghi lại toàn bộ Secret.</li>
</ul>

<p>📌 Đọc tiếp và tra cứu:</p>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing (kubernetes.io)</span><span class="lc-sub">Nguồn chính: các mức, giai đoạn, cách khớp luật, ví dụ chính sách và các cờ --audit-log-*.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Nguồn chính: EncryptionConfiguration, các provider, xác minh bằng etcdctl, xoay khoá và KMS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Nền cho chìa khẩn cấp và chứng chỉ của cụm — liên quan tới việc ai đọc được etcd.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">etcd maintenance (v3.5)</span><span class="lc-sub">Bảo trì etcd: dung lượng và đĩa — nơi audit log không giới hạn có thể gây hại.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại; tìm các ca về quyền và rò rỉ bí mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — 🧪 Lab 5: The access and security dossier of the LabFlow cluster + 🛠 Project milestone 5|||5.6 — 🧪 Lab 5: Hồ sơ truy cập và bảo mật của cụm LabFlow + 🛠 Mốc dự án 5",
      slug: "cka-5-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 5: chạy bộ kiểm chéo 13 phép trên hồ sơ truy cập và bảo mật của cụm LabFlow (audit, mã hoá Secret, RBAC, CSR, sổ hạn chứng chỉ, lối vào khẩn cấp), tìm 13 lỗi trong bản hỏng, đọc audit log tìm ai xoá RoleBinding, đọc hạn chứng chỉ bằng openssl, rồi làm Mốc dự án 5: kubeconfig cho hai người dùng qua CSR, audit log và mã hoá Secret trên ba máy ảo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Lab + Project milestone 5</span>
<h2>The access and security dossier of the LabFlow cluster: 13 cross-checks, reading the audit log, reading certificate expiry, then issuing credentials to two people and turning on Secret encryption and audit on three virtual machines — Project milestone 5</h2>
<p class="lead">The five lessons of chapter 5 taught one piece each: the cluster PKI (5.1), certificate renewal (5.2), issuing a credential to one person with a CSR (5.3), RBAC for administrators (5.4), audit logging and Secret encryption (5.5). This lab joins them in ONE working session: you run a 13-check cross-validator on an "access and security dossier" kept in Git, find the 13 faults in a broken copy, read an audit log to answer "who deleted the RoleBinding on Monday morning", read certificate expiry with real openssl — and then do it for real on three virtual machines: issue a kubeconfig to two people, ask for their permissions with their own credentials, turn on Secret encryption and audit, and look straight into etcd. That is Project milestone 5 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-5-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-5-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 5: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a> (the three cluster CAs, CN is the name and O is the group, <code>system:masters</code> skips authorization), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a> (kubeadm certificates expire after one year, the kubelet rotates its own, warn 30 days ahead), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">lesson 5.3</a> (Kubernetes has no User object; CSR → approve → certificate → kubeconfig → Role/RoleBinding), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">lesson 5.4</a> (ClusterRoles, who is cluster-admin, time-limited break-glass access) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5</a> (the first matching audit rule wins, Secrets only at Metadata level, the first provider of an EncryptionConfiguration is the one that writes). This lesson does NOT teach them again: it uses all five at once and every check names the lesson it comes from — where you stumble, go back to that lesson. Deeper cluster security (CKS) is for the course <a href="/courses/cloud-container-security">cloud-container-security</a> (to be learned); being on call when a real incident happens is for <a href="/courses/incident-response">incident-response</a>. The cluster was built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>.</p></div>

<h3>1. The brief: a cluster hand-over ticket</h3>
<p><strong>Illustrative scenario (not a real event):</strong> a mentor on a customer project that self-hosts Kubernetes gives the DevOps intern a first-week ticket: "The lab cluster is about to be handed to two people: <code>an</code> is a developer, <code>binh</code> only needs to look. I will not accept 'I created the users'. Hand in two things: an access and security dossier in Git that has passed cross-checking; and proof you did it for real — both people log in with their own credentials, see exactly what they should see, what they do can be traced in the audit log, and the Secrets in etcd cannot be read by eye." This is the shape of real first-week work: on a draft cluster, with a reviewer, where evidence beats promises.</p>
<p>Everyday picture: our building has a management office. Chapter 5 taught the four jobs of the security desk: issue access cards with an expiry (certificates), write down who may do what in which room (RBAC), run cameras that log who did what and when (audit), and keep the master ledger in a locked safe (Secret encryption). This lab is the security desk's inspection drill: is each card still valid, does any card open the wrong door, are the cameras really recording, is the safe really locked — and was the key left on the table?</p>
<p>You work in six steps; each one revises a part of chapter 5:</p>
<table><thead><tr><th>Lesson</th><th>Idea learned</th><th>Check / program in this lab</th></tr></thead><tbody>
<tr><td>5.1</td><td>CN is the name, O is the group; <code>system:masters</code> bypasses RBAC</td><td>01 R11 (a CSR may not ask for a <code>system:*</code> group); 03 (reading a certificate subject)</td></tr>
<tr><td>5.2</td><td>one-year expiry, kubelet rotates, warn at 30 days</td><td>01 R12; 03 (real openssl, reading expiry)</td></tr>
<tr><td>5.3</td><td>CSR, kubeconfig, Role/RoleBinding, <code>auth can-i</code></td><td>01 R09–R11; 05 matrix; steps G1–G2</td></tr>
<tr><td>5.4</td><td>who is cluster-admin, wildcards, break-glass access</td><td>01 R08, R09, R13</td></tr>
<tr><td>5.5</td><td>first matching audit rule, Secrets at Metadata, first provider encrypts, keys stay out of Git</td><td>01 R01–R07; 02 (sample audit log); steps G3–G4</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check the good dossier</span><span class="lz-d">01 on tot/: 13 checks, 0 faults</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the broken dossier's faults</span><span class="lz-d">01 on hong/: 13 faults — you write symptom and fix</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read audit and expiry</span><span class="lz-d">02 traces who deleted the binding; 03 reads expiry with real openssl</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Do G1–G2 for real</span><span class="lz-d">CSRs, kubeconfigs and the permission matrix on the cluster</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Do G3–G4 for real</span><span class="lz-d">Secret encryption, audit, looking into etcd</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Hand in Milestone 5</span><span class="lz-d">dossier + evidence, grader 06</span></div></div>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-ho-so.mjs</code> on <code>tot/</code> (0 faults) and on <code>hong/</code> (13 faults); for EVERY ✗ line write one sentence "symptom if we trusted this dossier" and one sentence "where to fix".</li><li>Run 05 and explain in words why the row <code>an create deployments -n labflow-prod</code> comes out NO although <code>an</code> can do almost anything in <code>labflow-dev</code>.</li><li>Run 02 and answer the three questions of the "an got Forbidden on Monday" incident, including "what is missing from the hong/ audit policy".</li><li>Run 03 and say which certificates are NOT in the table of <code>kubeadm certs check-expiration</code>, and why.</li><li>Do G1–G4 on three virtual machines (or a kind cluster if kind is all you have — say in the README which parts you could not do).</li><li>The two CKA-style tasks in section 11.</li></ol>

<h3>2. What the access and security dossier is, and why cross-check it</h3>
<p>The "dossier" is seven files side by side in Git that describe everything that decides WHO gets into the cluster, WHAT they may do, and what TRAIL they leave. Every file can be syntactically valid while the set is still wrong — because the faults usually sit where two files disagree:</p>
<div class="kv-grid"><div class="kv"><span class="k">kubeadm.yaml (kubeadm configuration)</span><span class="v">the flags <code>--audit-policy-file</code>, <code>--audit-log-path</code>, <code>--encryption-provider-config</code> and the volumes that let the apiserver see the files</span></div><div class="kv"><span class="k">audit-policy.yaml (audit policy)</span><span class="v">what is logged at which level — the first matching rule wins</span></div><div class="kv"><span class="k">enc-config.yaml (encryption configuration)</span><span class="v">which provider writes Secrets, which keys, in which order</span></div><div class="kv"><span class="k">rbac.yaml</span><span class="v">Roles, ClusterRoles and bindings for an, binh and the ci-deploy service account</span></div><div class="kv"><span class="k">so-do-quyen.yaml (permission contract)</span><span class="v">who is who (user, groups), the "who can do what" matrix, who may be cluster-admin, the break-glass rules</span></div><div class="kv"><span class="k">csr-an.yaml</span><span class="v">the certificate request for an: signer, usages, lifetime, and the subject inside the CSR</span></div><div class="kv"><span class="k">so-han.yaml (expiry ledger)</span><span class="v">each certificate's expiry and its renewal / re-issue schedule</span></div></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubeadm.yaml ↔ three files on disk</div><div class="lz-nsub">every path in a flag must sit inside a mounted volume; the log must be writable (R01, R02)</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">audit-policy ↔ rbac</div><div class="lz-nsub">permission changes must leave their request body; Secrets must never do (R03, R04)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">enc-config ↔ Git</div><div class="lz-nsub">first provider encrypts, keys have a valid length, real keys stay out of the repository (R05–R07)</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">rbac ↔ so-do-quyen ↔ csr-an</div><div class="lz-nsub">the O group inside the certificate must match the group name in the binding; the expected matrix must match real permissions (R08–R11)</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">so-han ↔ the operating calendar</div><div class="lz-nsub">certificates kubeadm looks after differ from certificates signed through CSRs; break-glass access has a limit (R12, R13)</div></div></div></div>
<p>Two notes before you run anything. First, every check names its source: <strong>[lesson 5.x]</strong> means the rule is in the Kubernetes documentation that lesson cites; <strong>[team convention]</strong> means the lab invented the rule (for example "log RoleBindings from Request level up", "a key in Git must carry the sample marker"). Your team may choose differently — but it must HAVE a convention and something that checks it. Second, the validator 01 is a <em>static check on files</em>: it never tells you how the running cluster behaves (section 13 says what it catches and what it misses). The dossier is built by <code>00-dung-ho-so.mjs</code>: <code>tot/</code> holds six hand-written files plus a <code>csr-an.yaml</code> containing a CSR produced by real openssl; <code>hong/</code> is <code>tot/</code> after 13 deliberate edits, one per check.</p>
<div class="out">đã dựng 7 tệp trong tot/ và hong/ (13 lỗi, mỗi lỗi một phép kiểm R01–R13)</div>

<h3>3. Starter code 1 — 01-kiem-ho-so.mjs: thirteen cross-checks</h3>
<p>Here are two of the thirteen checks (the full code is in <code>chay/cka-5-6-lab/01-kiem-ho-so.mjs</code>). R03 runs the audit rule matcher — the same "first matching rule wins" rule of lesson 5.5 — with six verbs on Secrets. R10 runs the RBAC evaluator on <code>rbac.yaml</code> itself and compares it with the expected matrix in <code>so-do-quyen.yaml</code>:</p>
<pre><code class="language-javascript">// R03 — never log a Secret's body: every verb on secrets must come out at Metadata or lower (5.5, first matching rule wins)
{ const xau = []; for (const verb of ['get', 'list', 'create', 'update', 'patch', 'delete']) {
    const c = chonMuc(pol, { user: 'an', groups: ['labflow-dev', ...A], verb, group: '', resource: 'secrets' });
    if (THU[c.level] &gt; THU.Metadata) xau.push(&#96;&#36;{verb} → luật #&#36;{c.i} → &#36;{c.level}&#96;); }
  kiem('R03', '5.5', 'mọi thao tác lên Secret ghi tối đa Metadata', xau.length ? &#96;thân Secret lọt vào log: &#36;{xau.join('; ')}&#96; : null); }
…
// R10 — the expected "who can do what" matrix must match the RBAC evaluator run on rbac.yaml (5.3)
{ const xau = []; for (const k of sdq.kyVong) { const ai = sdq.nguoiDung[k.ai]; const r = chamQuyen(rbac, ai, k);
    if (r.duoc !== k.duoc) xau.push(&#96;&#36;{k.ai} &#36;{k.verb} &#36;{k.resource}&#36;{k.ns ? ' -n ' + k.ns : ''}: mong &#36;{k.duoc ? 'CÓ' : 'KHÔNG'}, bộ đánh giá ra &#36;{r.duoc ? 'CÓ' : 'KHÔNG'}&#96;); }
  kiem('R10', '5.3', &#96;ma trận &#36;{sdq.kyVong.length} dòng khớp RBAC thật trong rbac.yaml&#96;, xau.length ? &#96;&#36;{xau.length} dòng lệch — &#36;{xau.slice(0, 2).join('; ')}&#36;{xau.length &gt; 2 ? '; …' : ''}&#96; : null); }</code></pre>
<p>Run it on the good dossier. The first line says plainly that this is a SIMULATION: no real kubeadm or kube-apiserver reads these files; the audit matching follows the <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">audit</a> page and the RBAC rules follow the RBAC page of kubernetes.io; the simulator SKIPS <code>resourceNames</code>, <code>namespaces</code> and subresources in audit rules, the default permissions of the <code>system:authenticated</code> group, the Node authorizer and webhooks in RBAC:</p>
<pre><code class="language-bash">node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kube-apiserver thật) — kiểm chéo hồ sơ: tot/ (7 tệp: kubeadm, audit-policy, enc-config, rbac, so-do-quyen, csr-an, so-han)
✓ R01 [5.5] tệp policy/log/enc-config nằm trong volume đã mount
✓ R02 [5.5] log ghi được; policy và enc-config gắn chỉ-đọc
✓ R03 [5.5] mọi thao tác lên Secret ghi tối đa Metadata
✓ R04 [quy ước đội] tạo/sửa RoleBinding ghi từ mức Request
✓ R05 [5.5] provider đầu mã hoá; identity (nếu còn) đứng cuối
✓ R06 [5.5] khoá AES dài 16/24/32 byte; tên khoá không trùng
✓ R07 [quy ước đội] tệp trong Git chỉ chứa khoá mẫu của lab
✓ R08 [5.4] cluster-admin chỉ gắn cho chủ thể trong danh sách cho phép
✓ R09 [5.3/5.4] không ký tự đại diện, không escalate/bind/impersonate/approve
✓ R10 [5.3] ma trận 12 dòng khớp RBAC thật trong rbac.yaml
✓ R11 [5.3] CSR của an: signer, usages, hạn, CN/O khớp hợp đồng
✓ R12 [5.2/5.3] sổ hạn: kubeadm còn ≥ 30 ngày; CSR có lịch cấp lại
✓ R13 [5.4] lối vào khẩn cấp: hạn ≤ 60 phút, báo cáo ≤ 48 giờ, có người duyệt
→ 0 lỗi / 13 phép kiểm</div>
<p>All thirteen ✓ means: the files agree with each other under the rules the validator knows. It does <em>not</em> mean the apiserver will start — section 13 explains that gap, and step G3 is where you measure it with a real cluster.</p>

<h3>4. Fault-reading exercise: the thirteen faults of the hong/ dossier</h3>
<pre><code class="language-bash">node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kube-apiserver thật) — kiểm chéo hồ sơ: hong/ (7 tệp: kubeadm, audit-policy, enc-config, rbac, so-do-quyen, csr-an, so-han)
✗ R01 [5.5] tệp policy/log/enc-config nằm trong volume đã mount ← không có extraVolumes nào chứa --audit-policy-file=/etc/kubernetes/policies/audit-policy.yaml — apiserver không mở được tệp, static pod chết
✗ R02 [5.5] log ghi được; policy và enc-config gắn chỉ-đọc ← volume audit-log gắn readOnly: true — apiserver không ghi được audit log
✗ R03 [5.5] mọi thao tác lên Secret ghi tối đa Metadata ← thân Secret lọt vào log: create → luật #3 → Request; update → luật #3 → Request; patch → luật #3 → Request
✗ R04 [quy ước đội] tạo/sửa RoleBinding ghi từ mức Request ← luật #5 chỉ ghi Metadata — không có nội dung binding, không biết đã cấp quyền gì
✗ R05 [5.5] provider đầu mã hoá; identity (nếu còn) đứng cuối ← provider đầu là identity (thứ tự identity → aescbc) — ghi Secret mới ở dạng bản rõ
✗ R06 [5.5] khoá AES dài 16/24/32 byte; tên khoá không trùng ← key1: 20 byte (apiserver từ chối khởi động)
✗ R07 [quy ước đội] tệp trong Git chỉ chứa khoá mẫu của lab ← khoá key2 không có dấu mẫu — nếu là khoá thật thì đã lộ vào Git; xoay khoá ngay và thu hồi lịch sử
✗ R08 [5.4] cluster-admin chỉ gắn cho chủ thể trong danh sách cho phép ← ngoài danh sách: ClusterRoleBinding/tien-loi → Group/labflow-tam
✗ R09 [5.3/5.4] không ký tự đại diện, không escalate/bind/impersonate/approve ← Role/tam-thoi (verbs: ["*"], resources: ["*"], apiGroups: ["*"])
✗ R10 [5.3] ma trận 12 dòng khớp RBAC thật trong rbac.yaml ← 2 dòng lệch — an create deployments -n labflow-dev: mong CÓ, bộ đánh giá ra KHÔNG; an delete pods -n labflow-dev: mong CÓ, bộ đánh giá ra KHÔNG
✗ R11 [5.3] CSR của an: signer, usages, hạn, CN/O khớp hợp đồng ← O=system:masters thuộc nhóm hệ thống — nếu bị duyệt, an có quyền vượt mọi RBAC
✗ R12 [5.2/5.3] sổ hạn: kubeadm còn ≥ 30 ngày; CSR có lịch cấp lại ← apiserver còn 12 ngày (&lt; 30)
✗ R13 [5.4] lối vào khẩn cấp: hạn ≤ 60 phút, báo cáo ≤ 48 giờ, có người duyệt ← hạn 480 phút &gt; 60
→ 13 lỗi / 13 phép kiểm</div>
<p><strong>Your job:</strong> for each ✗ line write two sentences in the README — (1) "if we trusted this dossier, what would happen on the cluster?" and (2) "which file and line do I fix?". Do not look at the solution first; if stuck, use the three-level hints in section 10. Three pairs deserve a careful read because the symptom looks alike while the cause differs: R03 and R04 are both "wrong audit level" but one logs TOO MUCH (leaks secrets into the log) and the other logs TOO LITTLE (you cannot tell who granted what); R05, R06 and R07 all live in <code>enc-config.yaml</code> yet are three very different kinds of wrong (order, key length, key in the wrong place); R08 and R09 are both "permission too wide", one because of WHO it is bound to, the other because of what the Role itself contains.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating every ✗ line as equally heavy.</strong> Some lines stop the apiserver from starting (R01, R06: unmounted file, wrong key length), some leak secrets silently (R03, R05, R07), some open the door to others (R08, R11), and one only leaves you blind during an investigation (R04). If you fix "easiest first" you may leave the most dangerous line for last. Rank them: <em>door-opening</em> and <em>secret-leaking</em> first, <em>cluster-breaking</em> next, <em>blind-during-investigation</em> last — and justify your order in the README.</p></div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Opens the door to others</span><span class="lz-v">R08 cluster-admin for a stray group · R09 Role with wildcards · R11 CSR asking for system:masters — fix NOW, do not wait for a maintenance window</span></div><div class="lz-layer"><span class="lz-k">Leaks secrets silently</span><span class="lz-v">R03 Secret bodies in the log · R05 identity first = plaintext writes · R07 a real-looking key sitting in Git</span></div><div class="lz-layer"><span class="lz-k">Breaks the cluster when applied</span><span class="lz-v">R01 unmounted file · R02 read-only log · R06 wrong key length — needs a maintenance window, because the apiserver restarts</span></div><div class="lz-layer"><span class="lz-k">Blind in an investigation / forgotten calendar</span><span class="lz-v">R04 no idea who granted what · R10 matrix drift · R12 certificate about to expire · R13 long break-glass access</span></div></div>

<h3>5. Starter code 2 — 05-ma-tran.mjs: seeing permissions as a table</h3>
<p>R10 only reports "how many rows drift". Program 05 prints the whole matrix, each row with the binding that granted it — so you see that RBAC only <em>adds</em> permissions (there is no "deny" rule), and that a RoleBinding pointing at a Role is effective only inside the binding's own namespace:</p>
<div class="out">MÔ PHỎNG RBAC (không phải kube-apiserver thật) — ma trận của tot/ : 12 dòng

AI    HÀNH ĐỘNG                             MONG   RA       QUA
an    create deployments -n labflow-dev     CÓ     CÓ       RoleBinding/labflow-dev-nhan-vien → Role/nhan-vien-dev
an    delete pods -n labflow-dev            CÓ     CÓ       RoleBinding/labflow-dev-nhan-vien → Role/nhan-vien-dev
an    get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
an    create deployments -n labflow-prod    KHÔNG  KHÔNG    không binding nào cho quyền này
an    list nodes                            KHÔNG  KHÔNG    không binding nào cho quyền này
binh  list pods -n labflow-prod             CÓ     CÓ       ClusterRoleBinding/labflow-quan-sat → ClusterRole/labflow-quan-sat-doc
binh  get nodes                             CÓ     CÓ       ClusterRoleBinding/labflow-quan-sat → ClusterRole/labflow-quan-sat-doc
binh  delete pods -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
binh  get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
ci    patch deployments -n labflow-dev      CÓ     CÓ       RoleBinding/ci-deploy → Role/ci-deploy
ci    create deployments -n labflow-dev     KHÔNG  KHÔNG    không binding nào cho quyền này
ci    get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này</div>
<p>Read the row <code>an create deployments -n labflow-prod</code>: <code>an</code> belongs to the group <code>labflow-dev</code>, that group's binding lives in the namespace <code>labflow-dev</code>, so in <code>labflow-prod</code> no binding matches any more. Read the row <code>binh list pods -n labflow-prod</code>: binh's binding is a ClusterRoleBinding so it applies in every namespace — but only for read verbs. And in <code>hong/</code>, a single extra letter <code>s</code> in a group name is enough to strip <code>an</code> of everything:</p>
<div class="out">MÔ PHỎNG RBAC (không phải kube-apiserver thật) — ma trận của hong/ : 12 dòng

AI    HÀNH ĐỘNG                             MONG   RA       QUA
an    create deployments -n labflow-dev     CÓ     KHÔNG ✗  không binding nào cho quyền này
an    delete pods -n labflow-dev            CÓ     KHÔNG ✗  không binding nào cho quyền này</div>
<div class="callout warn"><p><strong>Checking with <code>--as</code> does not replace checking with the real credential.</strong> <code>kubectl auth can-i … --as an</code> is impersonation: whoever runs the command needs the <code>impersonate</code> permission, and <code>an</code>'s groups do not come along — you must add <code>--as-group=labflow-dev</code> (lesson 5.3 warned about this). Forget that and you may see "no" for someone who in reality has enough permission, or the reverse. Step G2 uses EACH PERSON'S OWN kubeconfig: the group comes from the certificate's O field, exactly as the real apiserver does it.</p></div>

<h3>6. Starter code 3 — 02-ai-xoa-gi.mjs: "an got Forbidden on Monday morning"</h3>
<p><strong>Illustrative scenario:</strong> on Monday morning <code>an</code> reports being unable to create a Deployment in <code>labflow-dev</code>. Your job: reconstruct what happened from the audit log. The data is a SAMPLE generated by the program <code>tao-audit.mjs</code> (10 events in the <code>audit.k8s.io/v1</code> shape) — not the log of a real cluster; on a real cluster you do exactly this with the file <code>/var/log/kubernetes/audit/audit.log</code> in step G4:</p>
<div class="out">MÔ PHỎNG — đọc 10 sự kiện MẪU từ chay/cka-5-6-lab/audit-lab.jsonl (không phải log của cụm thật)

Câu 1 — ai đã XOÁ RoleBinding labflow-dev-nhan-vien, và có thành công không?
  08:12:41Z system:serviceaccount:labflow-dev:ci-deploy delete  rolebindings/labflow-dev-nhan-vien → 403  từ 10.244.1.15  (kubectl/v1.34.1 (linux/amd64))  ← bị từ chối, không có gì thay đổi
  08:41:10Z minh           delete  rolebindings/labflow-dev-nhan-vien → 200  từ 10.0.0.7  (kubectl/v1.34.1 (darwin/arm64))  ← ĐÃ XOÁ

Câu 2 — những yêu cầu của an bị 403 SAU lúc 08:41:10Z:
  08:55:09Z an             create  deployments/web2 → 403
  08:56:30Z an             create  deployments/web2 → 403
  09:02:44Z an             get     secrets/db-url → 403
  (hai lần tạo Deployment bị từ chối; lần đọc Secret bị từ chối là chuyện KHÁC — an vốn không có quyền đó, kể cả trước sự cố)

Câu 3 — người tạo lại binding đã cấp lại ĐÚNG thứ đã mất chưa? Cần thân yêu cầu — phụ thuộc mức ghi của chính sách:
  chính sách tot/: luật #4 → RequestResponse → log CÓ thân yêu cầu: {"subjects":[{"kind":"Group","name":"labflow-dev"}],"roleRef":{"kind":"Role","name":"nhan-vien-dev"}}
  chính sách hong/: luật #5 → Metadata        → log KHÔNG có thân yêu cầu: chỉ biết "minh đã tạo một RoleBinding", không biết cấp cho ai</div>
<p>Three things to look at. One: the 08:12 delete by the CI account got <code>403</code> — <strong>a denied request still lands in the audit log</strong>, and that is a valuable sign (somebody tried to delete a binding!). Two: the real deleter is <code>minh</code>, from a specific IP and <code>userAgent</code> — enough to ask "why did you delete it?" without guessing. Three: question 3 shows the <code>hong/</code> policy leaves you half blind — you know "somebody created a binding" but not "for which group, which role". That is fault R04.</p>
<p>The "who deleted it" question can also be answered with a real <code>jq</code> run on the sample file (the same command you use on the cluster in G4, only the file name differs):</p>
<div class="out">{"ai":"system:serviceaccount:labflow-dev:ci-deploy","doiTuong":"labflow-dev-nhan-vien","ma":403,"luc":"2026-12-07T08:12:41.000000Z"}
{"ai":"minh","doiTuong":"labflow-dev-nhan-vien","ma":200,"luc":"2026-12-07T08:41:10.000000Z"}</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">There is a symptom</span><span class="lz-d">an: Forbidden at 08:55</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Find permission changes</span><span class="lz-d">filter verb delete on rolebindings</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Split succeeded / denied</span><span class="lz-d">only a 2xx code changed anything</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Identify who and from where</span><span class="lz-d">username, sourceIPs, userAgent</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Confirm the repair</span><span class="lz-d">the request body of the re-create</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — concluding from a single line.</strong> The sample holds TWO delete events for the same binding; the first (CI, 403) did NOTHING, the second (minh, 200) is the culprit. A hurried reader blames CI and goes off to fix CI's permissions — while the binding is still gone. Always split by status code before splitting by person. And do not infer "malice": <code>minh</code> may have cleaned up by mistake; audit gives you facts to ASK about, not to convict with.</p></div>

<h3>7. Starter code 4 — 03-pki-han.mjs: two kinds of certificate, two people looking after them</h3>
<p>The program builds a sample CA with real <code>openssl</code> in <code>tmp/cka-5-6-lab/pki</code>, then issues five certificates of different "age" using <code>-not_before</code> and <code>-not_after</code> (the issue date is pushed back to stage a situation). This is the issuing function:</p>
<pre><code class="language-javascript">function la(ten, subj, tuoiNgay, hanNgay, nguon) {
  fs.writeFileSync(&#96;&#36;{P}/ext.cnf&#96;, 'basicConstraints=CA:FALSE&#92;nkeyUsage=critical,digitalSignature,keyEncipherment&#92;nextendedKeyUsage=clientAuth&#92;n');
  ssl(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', &#96;&#36;{P}/&#36;{ten}.key&#96;, '-out', &#96;&#36;{P}/&#36;{ten}.csr&#96;, '-subj', subj]);
  ssl(['x509', '-req', '-in', &#96;&#36;{P}/&#36;{ten}.csr&#96;, '-CA', &#96;&#36;{P}/ca.crt&#96;, '-CAkey', &#96;&#36;{P}/ca.key&#96;, '-CAcreateserial', '-out', &#96;&#36;{P}/&#36;{ten}.crt&#96;,
    '-not_before', stamp(lui(tuoiNgay)), '-not_after', stamp(toi(hanNgay - tuoiNgay)), '-extfile', &#96;&#36;{P}/ext.cnf&#96;]);
  return { ten, nguon, tep: &#96;&#36;{P}/&#36;{ten}.crt&#96; };
}</code></pre>
<div class="out">openssl THẬT — chứng chỉ mẫu trong tmp/cka-5-6-lab/pki (một lần chạy; số ngày tính theo giờ lúc chạy)

TÊN                     NGUỒN    CÒN (ngày)  TRẠNG THÁI
apiserver-etcd-client   kubeadm  24          ⚠ dưới ngưỡng 30 ngày
admin                   kubeadm  24          ⚠ dưới ngưỡng 30 ngày
kubelet-client-w1       kubelet  264         kubelet tự xoay
an                      csr      3           ⚠ dưới ngưỡng 7 ngày
binh                    csr      24          ổn

→ 3 chứng chỉ cần hành động</div>
<p>The days left are computed from the clock at run time ("one run", authoring machine macOS arm64, openssl 4.1.0) — your machine will print different numbers because "today" differs. What does not change is the structure: three sources of certificates, each looked after by a different party:</p>
<table><thead><tr><th>Source</th><th>Example</th><th>Who renews</th><th>In <code>check-expiration</code>?</th></tr></thead><tbody>
<tr><td>kubeadm</td><td>apiserver, admin.conf, etcd/server</td><td>you, with <code>kubeadm certs renew</code>, or <code>kubeadm upgrade</code> does it as a side effect (lesson 5.2)</td><td>yes (the files live under <code>/etc/kubernetes</code>)</td></tr>
<tr><td>kubelet</td><td>each node's kubelet-client</td><td>the kubelet rotates it itself (lesson 5.2)</td><td>no — because it rotates itself</td></tr>
<tr><td>User CSR</td><td>an, binh</td><td>YOU: issue a new one with a fresh CSR before expiry</td><td>no — the credential lives in the person's kubeconfig</td></tr>
</tbody></table>
<p>The command <code>openssl x509 -checkend &lt;seconds&gt;</code> is the cheapest safety net: exit code <code>0</code> means the certificate is still valid beyond that window, <code>1</code> means it expires inside it. The output below also shows its result with each source's own threshold:</p>
<div class="out">openssl x509 -checkend &lt;giây&gt; với đúng ngưỡng của từng nguồn (kubeadm 30 ngày, csr 7 ngày) — mã thoát 0 = không hết hạn trong khoảng đó, 1 = có:
  apiserver-etcd-client    -checkend 2592000 mã thoát 1  — Certificate will expire
  admin                    -checkend 2592000 mã thoát 1  — Certificate will expire
  an                       -checkend 604800  mã thoát 1  — Certificate will expire
  binh                     -checkend 604800  mã thoát 0</div>
<p>The gap that check R12 catches: many teams' expiry ledger is only copied from <code>kubeadm certs check-expiration</code>, so the 30-day credentials of <code>an</code> and <code>binh</code> are never in the ledger. On day 31 two people get <code>Unauthorized</code> (an expired certificate fails authentication) and nobody remembers those credentials ever existed. A good ledger has a "source" COLUMN and a "re-issue schedule" for every CSR certificate.</p>

<h3>8. Starter code 5 — real kubectl generating bindings and assembling a kubeconfig</h3>
<p>This part runs the <code>kubectl</code> v1.34.1 client, with NO cluster: <code>create rolebinding/clusterrolebinding --dry-run=client -o yaml</code> generates manifests, and four <code>kubectl config</code> commands assemble <code>an</code>'s kubeconfig from the openssl certificate of section 7 (the server address is just a string — no connection is opened). The authoring machine CANNOT run <code>create role</code> because it needs to ask a cluster for its list of resources; that is why the Roles in <code>rbac.yaml</code> are written by hand.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 04-kubectl-that.sh — the real kubectl v1.34.1 CLIENT, NO cluster needed: generate bindings with --dry-run=client and assemble an's kubeconfig from the openssl certificates of 03.
# Run from the lesson repository root, after running 03-pki-han.mjs.
set -eu
export KUBECONFIG=tmp/kube-trong; : &gt; "$KUBECONFIG"        # empty file: do not read the machine's own configuration
P=tmp/cka-5-6-lab/pki; AN=tmp/cka-5-6-lab/an.conf; rm -f "$AN"
echo '$ kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml'
kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml
echo; echo '$ kubectl create clusterrolebinding labflow-quan-sat --clusterrole=labflow-quan-sat-doc --group=labflow-quan-sat --dry-run=client -o yaml'
kubectl create clusterrolebinding labflow-quan-sat --clusterrole=labflow-quan-sat-doc --group=labflow-quan-sat --dry-run=client -o yaml
echo; echo '$ ghép kubeconfig của an (4 lệnh kubectl config, địa chỉ máy chủ chỉ là chuỗi — không có kết nối nào)'
kubectl config set-cluster labflow --server=https://192.168.56.11:6443 --certificate-authority=$P/ca.crt --embed-certs=true --kubeconfig=$AN
kubectl config set-credentials an --client-certificate=$P/an.crt --client-key=$P/an.key --embed-certs=true --kubeconfig=$AN
kubectl config set-context an@labflow --cluster=labflow --user=an --kubeconfig=$AN
kubectl config use-context an@labflow --kubeconfig=$AN
echo; echo '$ kubectl config view --minify --kubeconfig=an.conf   (khoá và chứng chỉ nhúng bị che)'
kubectl config view --minify --kubeconfig=$AN
echo; echo '$ openssl x509 -in &lt;chứng chỉ nhúng trong an.conf, giải base64&gt; -noout -subject -nameopt multiline'
kubectl config view --raw --minify --kubeconfig=$AN -o jsonpath='{.users[0].user.client-certificate-data}' | base64 -d | openssl x509 -noout -subject -nameopt multiline</code></pre>
<div class="out">$ kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-nhan-vien
  namespace: labflow-dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: nhan-vien-dev
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</div>
<div class="out">$ ghép kubeconfig của an (4 lệnh kubectl config, địa chỉ máy chủ chỉ là chuỗi — không có kết nối nào)
Cluster "labflow" set.
User "an" set.
Context "an@labflow" created.
Switched to context "an@labflow".

$ kubectl config view --minify --kubeconfig=an.conf   (khoá và chứng chỉ nhúng bị che)
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: labflow
contexts:
- context:
    cluster: labflow
    user: an
  name: an@labflow
current-context: an@labflow
kind: Config
users:
- name: an
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED

$ openssl x509 -in &lt;chứng chỉ nhúng trong an.conf, giải base64&gt; -noout -subject -nameopt multiline
subject=
    organizationName          = labflow-dev
    commonName                = an</div>
<p>What to notice: <code>DATA+OMITTED</code> means <code>kubectl config view</code> hides the embedded certificate and key (only <code>--raw</code> reveals them) — but the file <code>an.conf</code> on disk holds an's private key in base64, so THAT FILE IS A PASSWORD. The last line proves the subject inside the embedded certificate is <code>CN=an</code>, <code>O=labflow-dev</code>: those two fields produce the user name and group that RBAC sees.</p>

<h3>9. On your three virtual machines: real credentials, permissions, encryption and audit (commands for the learner — not run on the authoring machine)</h3>
<p><strong>Prerequisites:</strong> the three-node LabFlow cluster (cp1, w1, w2) from chapters 2–4 is running; you have the administrator kubeconfig on your workstation; cp1 has <code>etcdctl</code>, <code>jq</code> (install it with the VM's package manager if missing) and <code>sudo</code>. Copy the <code>tot/</code> directory to <code>~/labflow-cluster/moc5/hoso/tot</code> (on both the workstation and cp1). If you only have a kind cluster: G1, G2 and the <code>jq</code> part of G4 work; G3 (editing the apiserver manifest, etcdctl on the node) needs extra work inside the node container on kind — note in the README whether you did it or skipped it. <strong>Lab VMs only:</strong> G3 restarts kube-apiserver; if you get it wrong the cluster loses its API for a few minutes (solution item (5) and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> show how to recover).</p>
<div class="callout warn"><p><strong>G1 — issue credentials to an and binh (workstation, 15 min).</strong> For each person: a private key, a CSR whose <code>CN=name</code> and <code>O=group</code> match <code>so-do-quyen.yaml</code>, approve it, fetch the certificate, then assemble <code>&lt;name&gt;.conf</code> with certificate + key embedded.</p></div>
<pre><code class="language-bash"># G1 — issue credentials to an and binh: private key + CSR + approve + fetch certificate + kubeconfig (run on your machine, with the cluster's admin kubeconfig)
mkdir -p ~/labflow-cluster/moc5 &amp;&amp; cd ~/labflow-cluster/moc5
for u in an binh; do
  case $u in an) O=labflow-dev;; binh) O=labflow-quan-sat;; esac
  openssl genrsa -out $u.key 2048
  openssl req -new -key $u.key -subj "/CN=$u/O=$O" -out $u.csr
  cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: $u
spec:
  request: $(base64 &lt; $u.csr | tr -d '&#92;n')
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 2592000
  usages:
  - client auth
EOF
  kubectl certificate approve $u
  until [ -n "$(kubectl get csr $u -o jsonpath='{.status.certificate}')" ]; do sleep 1; done
  kubectl get csr $u -o jsonpath='{.status.certificate}' | base64 -d &gt; $u.crt
done
# one kubeconfig per person (certificate and key embedded in the file)
SERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
kubectl config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d &gt; ca.crt
for u in an binh; do
  kubectl config set-cluster labflow --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true --kubeconfig=$u.conf
  kubectl config set-credentials $u --client-certificate=$u.crt --client-key=$u.key --embed-certs=true --kubeconfig=$u.conf
  kubectl config set-context $u@labflow --cluster=labflow --user=$u --kubeconfig=$u.conf
  kubectl config use-context $u@labflow --kubeconfig=$u.conf
done
kubectl get csr an binh
openssl x509 -in an.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each loop iteration of <code>kubectl apply</code> reports <code>certificatesigningrequest.certificates.k8s.io/an created</code> (then <code>/binh created</code>); <code>certificate approve</code> reports <code>approved</code>; <code>kubectl get csr an binh</code> lists two rows whose SIGNERNAME column is <code>kubernetes.io/kube-apiserver-client</code> and whose CONDITION column is <code>Approved,Issued</code>; the last <code>openssl</code> line prints a subject containing <code>an</code> and <code>labflow-dev</code> and a <code>notAfter</code> about 30 days from today. <strong>Done when:</strong> both CSRs are <code>Approved,Issued</code> and you have two files <code>an.conf</code> and <code>binh.conf</code>. If a CSR is stuck at <code>Pending</code>: you did not approve it, or the approver lacks the <code>approve</code> permission on the signer (lesson 5.3).</p></div>
<div class="callout warn"><p><strong>G2 — apply rbac.yaml, then ask with each person's own credential (workstation, 10 min).</strong> No <code>--as</code>: this checks the whole real path "certificate → group → binding".</p></div>
<pre><code class="language-bash"># G2 — apply the dossier's rbac.yaml, then ask with EACH PERSON'S OWN kubeconfig (no --as): a 9-row matrix. Run it in bash, not zsh (zsh does not split $2)
kubectl apply -f ~/labflow-cluster/moc5/hoso/tot/rbac.yaml
cd ~/labflow-cluster/moc5
hoi() { printf '%-6s %-40s ' "$1" "$2"; kubectl --kubeconfig "$1.conf" auth can-i $2 || true; }
hoi an   "create deployments -n labflow-dev"
hoi an   "delete pods -n labflow-dev"
hoi an   "get secrets -n labflow-dev"
hoi an   "create deployments -n labflow-prod"
hoi an   "list nodes"
hoi binh "list pods -n labflow-prod"
hoi binh "get nodes"
hoi binh "delete pods -n labflow-dev"
hoi binh "get secrets -n labflow-dev"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl apply</code> reports <code>created</code> for two namespaces, the Roles/RoleBindings/ClusterRole/ClusterRoleBinding and the ServiceAccount; then nine lines, each ending in <code>yes</code> or <code>no</code>, in this order: yes, yes, no, no, no (the five lines of <code>an</code>) then yes, yes, no, no (the four lines of <code>binh</code>). <strong>Done when:</strong> the nine lines match the EXPECTED column of <code>05-tot.txt</code> (the three <code>ci</code> rows are not checked here because a service account uses a token, not a certificate kubeconfig). If a line differs: do not edit the expectation to fit — find the binding that causes it.</p></div>
<div class="callout warn"><p><strong>G3 — Secret encryption + audit on cp1, then look into etcd (cp1, 25–40 min).</strong> The order is deliberate: create an OLD Secret <em>before</em> turning encryption on so you can see the difference. Edit the manifest by hand following <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">lesson 5.5, section 10</a>; the manifest backup lives OUTSIDE the <code>manifests</code> directory because the kubelet reads every file in that directory as a static pod.</p></div>
<pre><code class="language-bash"># G3 — (on cp1) an OLD Secret first, then turn on encryption + audit, then look straight into etcd
kubectl -n labflow-dev create secret generic db-url-cu --from-literal=url=postgres://labflow:thu@db:5432/labflow
sudo mkdir -p /etc/kubernetes/enc /var/log/kubernetes/audit
sudo cp ~/labflow-cluster/moc5/hoso/tot/audit-policy.yaml /etc/kubernetes/audit-policy.yaml
sudo cp ~/labflow-cluster/moc5/hoso/tot/enc-config.yaml /etc/kubernetes/enc/enc-config.yaml
KEY=$(head -c 32 /dev/urandom | base64)                      # the REAL key, kept only on cp1
sudo sed -i "s|secret: .*|secret: $KEY|" /etc/kubernetes/enc/enc-config.yaml &amp;&amp; unset KEY
sudo chmod 600 /etc/kubernetes/enc/enc-config.yaml
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml ~/kube-apiserver.yaml.bak     # backup OUTSIDE the manifests directory
# --- MANUAL STEP: add 6 flags + 3 volumes to kube-apiserver.yaml following hoso/tot/kubeadm.yaml (see lesson 5.5, section 10) ---
until pgrep -a kube-apiserver | grep -q -- --encryption-provider-config; do sleep 2; done
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 3; done; echo "apiserver answers again"
kubectl -n labflow-dev create secret generic db-url --from-literal=url=postgres://labflow:thu@db:5432/labflow
ETCD="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
# look at the first 20 hexdump lines, then COUNT: lines holding the encryption prefix and lines holding the word "postgres" (grep -a: treat binary data as text)
look() { P=/registry/secrets/labflow-dev/$1; $ETCD get $P | hexdump -C | head -n 20; echo "prefix: $($ETCD get $P | grep -ac k8s:enc:aescbc:v1:key1)  postgres: $($ETCD get $P | grep -ac postgres)"; }
echo "== NEW Secret (created after encryption was on) — expect: prefix &gt;= 1, postgres 0"; look db-url
echo "== OLD Secret (created before) — not rewritten yet, so still plaintext — expect: prefix 0, postgres &gt;= 1"; look db-url-cu
kubectl get secrets -A -o json | kubectl replace -f -          # rewrite every Secret so it gets encrypted
echo "== OLD Secret, after the rewrite — expect: prefix &gt;= 1, postgres 0"; look db-url-cu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>secret/db-url-cu created</code>; after you edit the manifest, the <code>until</code> loop waits from tens of seconds to a few minutes and then prints <code>apiserver đã trả lời</code> (the script's own message, "the apiserver answers again"); <code>secret/db-url created</code>. Each block is the first 20 lines of <code>hexdump -C</code> (320 bytes) followed by one line <code>prefix: N  postgres: M</code> — the two counts are what you grade by, because the 320 bytes may end before the Secret's <code>data</code> field: an object is stored as a protobuf, with the key path first, then the metadata (name, namespace, <code>managedFields</code>), and <code>data</code> after that. First block (NEW Secret): the character column on the right shows <code>k8s:enc:aescbc:v1:key1</code> straight after the key path, then meaningless bytes; the line reads <code>prefix: 1  postgres: 0</code> (the exact count of 1 or more depends on how the bytes fall into lines — only 0 versus not-0 matters). Second block (OLD Secret, not rewritten yet, so still plaintext): the character column shows readable text — <code>k8s</code>, <code>Secret</code>, the Secret's name and namespace — and the counter reads <code>prefix: 0</code> and <code>postgres:</code> 1 or more, because <code>postgres://labflow…</code> is stored as plain bytes (it may sit past the first 20 lines; the counter still finds it). The <code>kubectl replace</code> command prints one <code>replaced</code> line per Secret in the cluster; third block (OLD, after the rewrite): it now looks like the first one — <code>prefix:</code> 1 or more, <code>postgres: 0</code>. <strong>Done when:</strong> both <code>db-url</code> and <code>db-url-cu</code> print <code>postgres: 0</code> and a <code>prefix:</code> of at least 1; the only block that may show <code>postgres</code> is the OLD one before the rewrite. The real key lives only on cp1 — copy ONE BACKUP outside the cluster, next to the etcd snapshot (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>): losing the key means losing every Secret, and an encrypted snapshot will not save you.</p></div>
<div class="callout warn"><p><strong>G4 — an does something, you find it again (cp1 + workstation, 15 min).</strong> The first two commands run with <code>an</code>'s kubeconfig; <code>jq</code> runs on cp1 (log path from <code>kubeadm.yaml</code>); then look at the certificate expiry table.</p></div>
<pre><code class="language-bash"># G4 — an does something, the admin finds it again in the audit log; then look at the expiry of both certificate groups (search with jq on cp1)
cd ~/labflow-cluster/moc5
kubectl --kubeconfig an.conf -n labflow-dev create deployment web --image=nginx:1.27
kubectl --kubeconfig an.conf -n labflow-dev delete deployment web
sudo jq -c 'select(.verb=="delete" and .objectRef.resource=="deployments") | {ai:.user.username, doiTuong:.objectRef.name, ns:.objectRef.namespace, ma:.responseStatus.code, luc:.requestReceivedTimestamp}' /var/log/kubernetes/audit/audit.log | tail -n 3
sudo kubeadm certs check-expiration
openssl x509 -in an.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>deployment.apps/web created</code> then <code>deployment.apps "web" deleted</code>; <code>jq</code> prints a JSON line with <code>"ai":"an"</code>, <code>"doiTuong":"web"</code>, <code>"ns":"labflow-dev"</code>, a 2xx status code and a UTC timestamp — if it prints several lines those are other deletes in the cluster; <code>kubeadm certs check-expiration</code> prints the table of kubeadm's certificates (admin.conf, apiserver, etcd…) with expiry and remaining-time columns, with NO row named <code>an</code> or <code>binh</code>; the last line is an's <code>notAfter</code>. <strong>Done when:</strong> you can paste the <code>jq</code> line for deleting <code>web</code> into the README and explain why the kubeadm expiry table does not contain an's credential. The exact format of the <code>check-expiration</code> table and the detail of audit events depend on the version — write what you actually see; this lesson does not promise every character.</p></div>

<h3>10. 💡 Hints — three levels, open them one at a time</h3>
<p><strong>Level 1 (way of thinking).</strong> Every ✗ line of 01 answers the question "if I trusted this dossier, what would happen?". Answer it in your own words first. For the "an got Forbidden" incident, follow the order of one request: authentication (is the certificate valid?) → authorization (does a binding match?) → audit logging. Where does each step leave a trace?</p>
<p><strong>Level 2 (point at the place).</strong> The dossier faults live in six files: <code>kubeadm.yaml</code> (R01, R02), <code>audit-policy.yaml</code> (R03, R04), <code>enc-config.yaml</code> (R05, R06, R07), <code>rbac.yaml</code> (R08, R09, R10), <code>csr-an.yaml</code> (R11), <code>so-han.yaml</code> and <code>so-do-quyen.yaml</code> (R12, R13). R10 involves two files: the matrix in <code>so-do-quyen.yaml</code> is the EXPECTATION, <code>rbac.yaml</code> is the REALITY — ask which side is wrong.</p>
<p><strong>Level 3 (near the solution).</strong> Run <code>diff -r chay/cka-5-6-lab/tot chay/cka-5-6-lab/hong</code>: each group of differing lines is one fault (<code>csr-an.yaml</code> differs in the whole long <code>request</code> string — the field is base64, so it cannot go straight into <code>openssl</code>; decode it first, then read the subject: <code>grep '^  request:' csr-an.yaml | awk '{print &#36;2}' | base64 -d | openssl req -noout -subject</code> — the <code>CN=</code> and <code>O=</code> it prints are what the signer would put into the certificate; run on this lesson's files it prints <code>subject=CN=an, O=labflow-dev</code> for <code>tot/</code> and <code>subject=CN=an, O=system:masters</code> for <code>hong/</code> — that is the fault). For R11: a CSR asking for <code>O=system:masters</code> that gets approved mints a credential that bypasses every RBAC rule (lesson 5.1).</p>

<h3>11. CKA-style tasks (self-written practice — not real exam questions)</h3>
<p>The CKA exam is hands-on at the command line, 2 hours, several tasks on a real cluster (per the Linux Foundation's official page, read on 08/12/2026, based on Kubernetes v1.37). The current curriculum places RBAC and cluster preparation under "Cluster Architecture, Installation &amp; Configuration"; audit and Secret encryption have no entry of their own — the course still teaches them because they are real work for a cluster administrator. The two tasks below are written by this lesson for hands-on practice; suggested time 6 and 8 minutes.</p>
<p><strong>Task A (6 min):</strong> "Create the namespace <code>ke-toan</code>. Give the user <code>kt1</code> READ-ONLY access to pods (get, list, watch) in that namespace — no other namespace, no Secrets. Hand in <code>nop-a.yaml</code>." The solution with imperative commands, then verification:</p>
<pre><code class="language-bash">kubectl create namespace ke-toan
kubectl create role doc-pod -n ke-toan --verb=get,list,watch --resource=pods
kubectl create rolebinding doc-pod-kt1 -n ke-toan --role=doc-pod --user=kt1
kubectl auth can-i list pods -n ke-toan --as kt1
kubectl auth can-i list pods -n labflow-dev --as kt1
kubectl get role,rolebinding -n ke-toan -o yaml &gt; nop-a.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the three <code>create</code> commands report <code>namespace/ke-toan created</code>, <code>role.rbac.authorization.k8s.io/doc-pod created</code>, <code>rolebinding.rbac.authorization.k8s.io/doc-pod-kt1 created</code>; the first <code>can-i</code> prints <code>yes</code>, the second prints <code>no</code>. <strong>Done when:</strong> <code>nop-a.yaml</code> passes the grader below. (Using a ServiceAccount or a Group instead of a User is a common slip when hurrying — the grader has a wrong submission of exactly that kind.)</p></div>
<p><strong>Task B (8 min):</strong> "Fix the audit policy: do not log <code>/healthz*</code>, <code>/livez*</code>, <code>/readyz*</code>; log Secrets at Metadata level; log every Deployment delete at Request level; log everything else at Metadata; omit the RequestReceived stage. Hand in <code>nop-b.yaml</code>." Hint: narrow rules first, the catch-all last. For an audit policy do not assume the apiserver reloads the file when it changes — restart the apiserver (lesson 5.5), then trigger an event and read the log to be sure. The grader 07 runs both tasks over three submissions for A and three for B (one correct, two wrong in common ways):</p>
<div class="out">MÔ PHỎNG (không phải kube-apiserver thật) — chấm hai tác vụ luyện tập bằng bộ đánh giá RBAC / bộ khớp luật audit của lib.mjs

Tác vụ A (6 phút): kt1 chỉ đọc pod trong namespace ke-toan
  nop-a-dung           ✓ ĐẠT
  nop-a-sai-cluster    ✗ list pods -n labflow-dev (mong KHÔNG)
  nop-a-sai-chu-the    ✗ get pods -n ke-toan (mong CÓ); list pods -n ke-toan (mong CÓ); watch pods -n ke-toan (mong CÓ)

Tác vụ B (8 phút): chính sách audit — bỏ /readyz, Secret ở Metadata, delete Deployment ở Request, còn lại Metadata, bỏ RequestReceived
  nop-b-dung             ✓ ĐẠT
  nop-b-sai-thu-tu       ✗ GET /readyz: ra "Metadata", mong "None"; delete deployments: ra "Metadata", mong "Request"
  nop-b-thieu-bat-het    ✗ get pods: ra "(không luật nào khớp ⇒ không ghi)", mong "Metadata"</div>
<p>The grader is a SIMULATION: it reads the YAML you submit and re-runs the lesson's RBAC evaluator / audit rule matcher, not a kube-apiserver; the rules follow the RBAC and audit pages of kubernetes.io. In the real exam the grader is a real cluster.</p>

<h3>12. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is graded</th></tr></thead><tbody>
<tr><td>Reading the hong/ faults</td><td>3</td><td>13 ✗ lines (R01–R13), each with a correct "symptom" and "where to fix": 11–13 correct = 3 points, 7–10 = 2, 3–6 = 1; plus a priority order with reasons (the trap box in section 4)</td></tr>
<tr><td>Reading audit and expiry</td><td>2</td><td>the three answers of 02 correct, and an explanation of why an's credential is not in <code>check-expiration</code> (1 point each)</td></tr>
<tr><td>Doing it for real on the cluster</td><td>3</td><td>G1–G4 have evidence: two CSRs <code>Approved,Issued</code>, nine can-i lines matching, the prefix <code>k8s:enc:aescbc:v1:</code> in etcd, the <code>jq</code> line for deleting <code>web</code>; each piece of evidence with the command used</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>A and B both PASS in grader 07</td></tr>
<tr><td>README</td><td>1</td><td>lists the command for each field of the hand-in dossier; no keys, passwords, <code>*.conf</code> files or real <code>enc-config</code> in the repository; says which rules are team conventions</td></tr>
</tbody></table>

<h3>13. What static checking catches and misses — and what has really happened</h3>
<p>Validator 01 reads files; it has never talked to an apiserver. So you need to know what it protects you from:</p>
<table><thead><tr><th>Kind of fault</th><th>Caught by 01?</th><th>What catches it</th></tr></thead><tbody>
<tr><td>A flag pointing at an unmounted file (R01)</td><td>yes — it can compare two places in the same dossier</td><td>static check; if you mount correctly but the file does NOT exist on the host, only a real cluster tells you (the static pod does not start)</td></tr>
<tr><td>A key of the wrong length (R06)</td><td>yes</td><td>static check; whether "the key is the one used for the old encryption" only reading etcd can tell</td></tr>
<tr><td>Permissions that are too wide (R08, R09)</td><td>yes, for the patterns the validator knows</td><td>static check + periodic review with <code>jq</code> on a real cluster (lesson 5.4); combinations that are dangerous only together need a human reader</td></tr>
<tr><td>A certificate really about to expire on the cluster</td><td>NO — it reads only the "ledger" someone wrote</td><td>alerts that read the real certificate (lesson 5.2): <code>-checkend</code>, <code>check-expiration</code></td></tr>
<tr><td>Someone using a leaked credential</td><td>NO</td><td>only the audit log + short lifetimes + small groups; a client certificate cannot be revoked neatly (lesson 5.3)</td></tr>
<tr><td>Whether the apiserver starts</td><td>NO</td><td>G3: <code>kubectl get --raw=/readyz</code>, <code>crictl logs</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>A real event at cuongthai.com, same mould:</strong> on 18/08/2026 a backend image was built with the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine) and gave "build green, push green, swap green" — then the backend restarted endlessly and the API was down with 502 for about seven minutes. The lesson recorded there: <strong>"a green build does not mean the image runs"</strong> ⇒ add a check before pushing. The dossier is the same: <strong>"a dossier that passes 13 checks does not mean the apiserver starts"</strong> — the static check is the gate before pushing, and G3 is the first run on the real thing.</p></div>
<p>And the mechanisms of this chapter — which ones stop a bad actor and which do not:</p>
<table><thead><tr><th>Situation</th><th>Mechanism that can stop it</th><th>What does NOT stop it</th></tr></thead><tbody>
<tr><td>A person with a valid credential works outside their role</td><td>narrow namespace-scoped RBAC (R08–R10); audit logs it</td><td>RBAC has no "deny" rules — it only adds; whoever is bound too much simply uses it</td></tr>
<tr><td>A leaked credential</td><td>a short lifetime (the 30 days of a CSR), small groups</td><td>it cannot be revoked before expiry; you can only remove the bindings and wait for it to expire</td></tr>
<tr><td>Someone reads a control plane node's disk / an etcd copy</td><td>Secret encryption in etcd (R05–R07)</td><td>the key sits next to the apiserver on the same node; encryption with a local key stops someone who only obtains the etcd file, not someone with root on the control plane (lesson 5.5, KMS section)</td></tr>
<tr><td>The audit log contains secrets</td><td>Secrets at Metadata level (R03)</td><td>Request/RequestResponse on ConfigMaps or CRDs holding secrets still records the content if your rule allows it</td></tr>
<tr><td>The requester puts themselves in a privileged group</td><td>R11 + only a small group may approve CSRs (lesson 5.4)</td><td>if the approver clicks approve without reading the subject, nothing stops it</td></tr>
</tbody></table>
<p>What about expired certificates? According to the kubeadm documentation, client certificates generated by kubeadm expire after one year; past expiry with nobody renewing them, <code>kubectl</code> reports an x509 error (certificate has expired) and components cannot talk to each other — a classic of self-built clusters, told here only qualitatively because no public postmortem with a checked source is available to name. A catalogue of public Kubernetes failure stories is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing the dossier before the cluster (or the reverse).</strong> You edit <code>kube-apiserver.yaml</code> on cp1 directly to get the cluster running again but forget to put the change into <code>kubeadm.yaml</code> in Git: the next <code>kubeadm upgrade</code> may regenerate the manifest from the old configuration and silently drop the audit/encryption flags. The other way round, you edit Git but never apply it to the cluster, and a "green" dossier lies about the cluster. A decent process: change Git → review → apply in an announced window → rerun G3/G4 as evidence. (How <code>kubeadm upgrade</code> keeps custom flags: check the kubeadm page for your version.)</p></div>

<h3>14. With cuongthai.com: one VPS, one Compose, one script — and when this mechanism becomes worth it</h3>
<p>cuongthai.com runs on ONE VPS: Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), deployed with the script <code>deploy-nha.sh</code>, secrets kept in an <code>.env</code> file under <code>/opt/…</code> on the VPS. There is no cluster, no CSR, no namespace-scoped RBAC: "who gets in" is roughly "who has a way into the VPS", and the trail of "who did what" is only the operating system's logs — there is no separate audit log per action. Matching each job of the lab:</p>
<table><thead><tr><th>Job in the lab</th><th>What it is at cuongthai.com</th></tr></thead><tbody>
<tr><td>A credential with an expiry for each person (30-day CSR)</td><td>access to the VPS and tokens (image registry, object storage…) — unless you set an expiry yourself they never expire; review each one and ask whether it is still needed</td></tr>
<tr><td>A cross-checked dossier before applying</td><td>the post-deploy smoke test and the check before pushing an image — born from the incidents of 02/07/2026 and 18/08/2026</td></tr>
<tr><td>Encryption keys stay out of Git (R07)</td><td>the <code>.env</code> file on the VPS lives outside the code repository — the same principle; the incident of 10/10/2026 (running tests with the real R2 keys left test junk on the production bucket and automatically sent real report emails) is the price of real keys sitting in the wrong place</td></tr>
<tr><td>Audit: who did what and when</td><td>the operating system log via <code>journalctl</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">lnx-10-3</a>); no "who" beyond the OS user name, and no request body</td></tr>
<tr><td>Planned key rotation</td><td>rotating a secret on the VPS without throwing users out — see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">deploy-4-5</a></td></tr>
</tbody></table>
<p><strong>When does the chapter-5 machinery become worth it?</strong> When several people need DIFFERENT levels of access to the same system (one only looks, one deploys, one CI service), when you must answer "who did this" to people outside the team (a customer, an auditor), or when secrets must be protected even from someone who has only a backup file. For one person operating one VPS, Compose + <code>.env</code> + a script with logs is enough and easier to understand; adding a cluster just to get RBAC buys a new problem to solve a problem you do not have. On a customer project that self-hosts Kubernetes (for example a bank or a telecom — said qualitatively), these things are not optional.</p>

<h3>15. How it works at a company</h3>
<ul><li><strong>The dossier lives in Git and goes through review:</strong> kubeadm configuration, audit policy, EncryptionConfiguration (except the real key), RBAC manifests — changing them is a control plane change, so there is a change request, a reviewer and a maintenance window.</li><li><strong>Permissions are granted and removed by ticket:</strong> one credential per person with an expiry, no shared <code>admin.conf</code>; offboarding removes the bindings AND waits for/revokes the credential (lesson 5.3). cluster-admin belongs to a few people, with recorded break-glass access and a report within 48 hours (the design of lesson 5.4).</li><li><strong>Audit logs leave the node:</strong> shipped to a central place (the course <a href="/courses/observability-monitoring">observability-monitoring</a>), because a log on the very node an attacker controls can be erased by them.</li><li><strong>Alerts for expiring certificates</strong> read the real certificate, more than 30 days ahead; the minor upgrade calendar (each minor is patched for about a year) doubles as a renewal calendar — but you do not live off that side effect.</li><li><strong>Encryption keys exist in two copies:</strong> one on the control plane, one kept outside the cluster next to the etcd snapshot; restore drills include the step of decrypting Secrets.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider looks after the control plane CA and audit on their side; but who may enter (mapping the provider's identities to RBAC), the permissions inside the cluster and the team's own policies are still your job.</li></ul>
<p><strong>How does a DevOps intern meet this in week one?</strong> You rarely get to touch the control plane. The real first-week jobs are usually: reading a dossier like this and running the validator (reading, not writing); asking for read-only access like <code>binh</code> on a draft cluster; using <code>kubectl auth can-i</code> to check your own permissions instead of asking someone; reading audit or logs to answer "who changed this" for the mentor; and asking for a new credential before the old one expires. A newcomer who asks "when does my credential expire, and who renews it?" is already ahead of many people who can only type commands.</p>

<h3>16. The interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher):</strong> "How do you create a new user for a Kubernetes cluster?" <em>Model answer:</em> Kubernetes has no User object; the person generates a private key and a CSR whose <code>CN</code> is the name and <code>O</code> the group, submits a CertificateSigningRequest with the signer <code>kubernetes.io/kube-apiserver-client</code>, an administrator approves it, the person fetches the certificate and assembles a kubeconfig; permissions are granted separately with Role/RoleBinding. <em>Follow-up:</em> "Why is there no <code>kubectl create user</code>?" — identity is vouched for from outside (certificates, OIDC); Kubernetes only trusts the subject inside the credential. <em>Common mistake:</em> thinking that creating the certificate is the same as having access; not mentioning the permission-binding step; forgetting the certificate's expiry.</p>
<p><strong>Question 2 (fresher):</strong> "How do you know a person has exactly the right permissions, no more and no less?" <em>Model answer:</em> write an expected matrix (who can do what, including what must be BLOCKED) then run <code>kubectl auth can-i</code> with that person's own kubeconfig; use <code>--as</code> only when you do not have the credential, and remember <code>--as-group</code>. <em>Follow-up:</em> "Why check the 'no' rows too?" — RBAC only adds permissions, so excess shows up only when you ask for things that should not work. <em>Common mistake:</em> checking only what the person needs to do.</p>
<p><strong>Question 3 (1–2 years):</strong> "At what level should an audit policy log Secrets, and how much does rule order matter?" <em>Model answer:</em> Secrets only at Metadata, because Request or RequestResponse copies the secret content into the log file; rules are evaluated top to bottom and the first match decides the level, so narrow rules (Secrets, RBAC) must come before the catch-all; without a catch-all, requests that match no rule are not logged. <em>Follow-up:</em> "What if a Metadata-for-everything rule sits at the top?" — every rule below it is dead and you lose the request body of RBAC changes. <em>Common mistake:</em> turning on RequestResponse for everything "to be safe", then leaking secrets and filling the disk.</p>
<p><strong>Question 4 (3+ years):</strong> "Design the lifecycle of identity, keys and trail for a bank customer's self-hosted cluster." <em>Model answer:</em> human identity through the company's identity provider (OIDC) rather than hand-issued certificates for everyone, short-lived certificates for the remaining cases; RBAC by group and namespace, minimal cluster-admin with time-limited, reported break-glass access; audit shipped to a central, tamper-resistant place; Secrets encrypted in etcd with KMS so the key does not sit next to the data; the key included in restore drills; the dossier in Git with automatic checks like validator 01 and alerts on expiry read from real certificates. <em>Follow-up:</em> "What if the encryption key is lost? What if the CA is lost?" — losing the key means losing the ability to read every Secret even with a snapshot; losing the CA means every credential must be reissued (lessons 5.1, 4.5). <em>Common mistake:</em> naming tools but not the revocation process and the drills.</p>

<h3>17. 🚀 Stretch challenges</h3>
<ul><li>Add a check R14 to 01: "every ClusterRoleBinding aimed at a group with the prefix <code>system:</code> must be in the allow-list" — write both a good and a broken dossier to prove the check catches it.</li><li>Write a check R15 that reads <code>so-han.yaml</code> and compares it with the REAL <code>new Date()</code> instead of the fixed date; why will running an old dossier two months later come out ✗ — and is that what you want?</li><li>Replace an's certificate with an OIDC login (see lesson 5.3, the "other ways" section): which parts of the dossier disappear and which must be added (hint: the expiry ledger and R11 change completely)?</li><li>Write an audit rule that logs the request body of <code>patch</code> on Nodes but excludes <code>kubelet</code> — test it by adding a case to <code>chonMuc</code>.</li></ul>

<h3>🛠 Project milestone 5 — kubeconfig for two people, the audit log and Secret encryption</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–4). Milestone 4 proved you can rescue the cluster; milestone 5 proves you can <em>hand over</em> the cluster to other people and still know who did what, with secrets not lying bare in etcd.</p>
<h3>✅ Required for the milestone</h3>
<ol><li>The directory <code>labflow-cluster/moc5/</code> in Git contains: <code>hoso/tot/</code> (the seven dossier files of YOUR cluster: <code>kubeadm.yaml</code>, <code>audit-policy.yaml</code>, <code>enc-config.yaml</code> with a SAMPLE key, <code>rbac.yaml</code>, <code>so-do-quyen.yaml</code>, <code>csr-an.yaml</code>, <code>so-han.yaml</code>), <code>ho-so-moc5.yaml</code> (real measurements), <code>docs/kiem-ho-so.txt</code> (output of 01 on your dossier, 0 faults), <code>docs/can-i.txt</code> (the nine G2 lines), <code>docs/etcd-mahoa.txt</code> (the hexdump block AFTER encryption — never paste the plaintext block), <code>docs/audit-an.txt</code> (the G4 <code>jq</code> line), <code>docs/cham-moc5.txt</code> and <code>README.md</code>.</li>
<li><code>node 01-kiem-ho-so.mjs hoso/tot</code> prints 0 faults BEFORE you apply anything to the cluster (you may change the number of checks or add your own, as long as the README explains it).</li>
<li>The two users <code>an</code> and <code>binh</code> have CSRs <code>Approved,Issued</code> (correct signer, lifetime ≤ 30 days), their own kubeconfigs, nine <code>can-i</code> lines matching the matrix; <code>so-han.yaml</code> has a re-issue schedule for both.</li>
<li>Secrets in etcd carry the prefix <code>k8s:enc:aescbc:v1:</code>, INCLUDING a Secret created before encryption was turned on (rewritten with <code>kubectl replace</code>); the real key has one copy kept OUTSIDE the cluster and is not in Git.</li>
<li>The audit log contains an event for an action performed by <code>an</code>, findable with <code>jq</code>; your audit policy passes R03 and R04.</li>
<li><code>node 06-cham-moc5.mjs ho-so-moc5.yaml</code> prints <code>Điểm: 10/10</code> (the grader's own output word for "Score"). The score is measured — do not fill numbers to look good; if an item cannot be done, say why in the README.</li>
<li>The README lists the command that produced each field of <code>ho-so-moc5.yaml</code>, a short paragraph "what happened that was not in the plan", and the field <code>deTai</code> with your topic code (a–e) and one line from the table below.</li>
<li>The repository has the tag <code>moc-5</code>; <code>.gitignore</code> excludes <code>*.key</code>, <code>*.conf</code>, <code>*.crt</code>, <code>*.csr</code> and any <code>enc-config</code> holding a real key; <code>git ls-files</code> shows no private key or kubeconfig.</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Rotate the encryption key once following lesson 5.5 (add a second key → move it to the front → rewrite every Secret → drop the old key) and record each state of <code>enc-config.yaml</code> together with what etcd shows after each step.</li><li>Re-issue an's credential BEFORE it expires with a fresh CSR, and prove the old credential still works until its expiry (Kubernetes does not revoke client certificates).</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 coursework</td><td>Is each team member an "an" or a "binh"? A three-row table: who may delete a namespace, who only looks, who may approve CSRs — and why nobody shares <code>admin.conf</code></td></tr>
<tr><td>(b) A "toy bank" cluster</td><td>Chapter 5 is the heavy chapter of this topic: add at least three team-convention checks of your own (R14…), a quarterly key-rotation plan, and why your audit is enough for an outsider to reconstruct a "who changed the permissions" case</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>Turn the two namespaces into the two teams' namespaces; add matrix rows "team A cannot read anything of team B" (chapter 8 teaches quota and NetworkPolicy; for now read them as: the resource budget and the rule that blocks connections between pods)</td></tr>
<tr><td>(d) A cluster with a fake GPU node for AI jobs</td><td>Add a third person <code>ml</code> who may only create Jobs in one namespace; say why that person must NOT edit Node labels or taints (chapter 7 teaches taints)</td></tr>
<tr><td>(e) Free choice</td><td>2–3 sentences: who uses your cluster, where their permissions differ, and which secrets of your topic need encrypted Secrets</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> on your dossier prints 0 faults before you apply it to the cluster.</li><li>Two CSRs <code>Approved,Issued</code>; nine <code>can-i</code> lines with each person's own kubeconfig match the matrix; both old and new Secrets carry the encryption prefix in etcd; one <code>jq</code> line traces an's action.</li><li><code>06-cham-moc5.mjs</code> prints <code>Điểm: 10/10</code> and the README lists the command for each field.</li><li>The repository has the tag <code>moc-5</code>; no private key, kubeconfig or real <code>enc-config</code> is in Git.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + the tag <code>moc-5</code></li><li>the file <code>docs/kiem-ho-so.txt</code> and the last line of <code>docs/cham-moc5.txt</code></li></ul>
<p>A sample of a finished milestone: this is a SAMPLE dossier written by the lesson (not real measurements) so you see the shape of the file you must fill in:</p>
<pre><code class="language-yaml"># SAMPLE dossier written by the lesson (not real measurements): the shape of the file you fill in for Milestone 5. Every number of yours must come from a command you ran on your own cluster.
deTai: a                       # a–e from the table "What this milestone means for each topic"
hoSo:
  thuMuc: hoso/tot
  loiKiemChieo: 0              # last line "→ N lỗi / 13 phép kiểm" of 01-kiem-ho-so.mjs on YOUR dossier
nguoiDung:
  - { ten: an,   signer: kubernetes.io/kube-apiserver-client, expirationSeconds: 2592000, trangThaiCsr: Approved, kubeconfigNhung: true }
  - { ten: binh, signer: kubernetes.io/kube-apiserver-client, expirationSeconds: 2592000, trangThaiCsr: Approved, kubeconfigNhung: true }
quyen:                         # real results of "kubectl --kubeconfig &lt;that person's&gt; auth can-i …"
  - { ai: an,   lenh: "create deployments -n labflow-dev",  ketQua: "yes" }
  - { ai: an,   lenh: "get secrets -n labflow-dev",         ketQua: "no" }
  - { ai: an,   lenh: "create deployments -n labflow-prod", ketQua: "no" }
  - { ai: binh, lenh: "list pods -n labflow-prod",          ketQua: "yes" }
  - { ai: binh, lenh: "delete pods -n labflow-dev",         ketQua: "no" }
  - { ai: binh, lenh: "get nodes",                          ketQua: "yes" }
audit:
  chinhSach: hoso/tot/audit-policy.yaml
  suKienTimDuoc: { ai: an, hanhDong: delete, doiTuong: deployments/web, luc: "2026-12-12T08:41:10Z", maSo: 200 }   # from jq on your cluster's REAL audit.log
maHoa:
  tienToTrongEtcd: "k8s:enc:aescbc:v1:key1"     # prefix visible when running etcdctl get /registry/secrets/… | hexdump -C
  maHoaLai: true                                 # done: kubectl get secrets -A -o json | kubectl replace -f -
  khoaNamNgoaiGit: true
han:
  ghiLichCapLaiChoCsr: true
trongGit:
  khoaRieng: false             # any *.key file, enc-config with a real key, or *.conf with client-key-data in the repo?
  encConfigThat: false
readme:
  lenhChoTungTruong: true</code></pre>
<p>Grader 06 is a SIMULATION: it reads the submitted dossier and applies the lesson's rubric (five groups × 2 points, with a score cap when a key leaks) — not a rubric of Kubernetes or the Linux Foundation. Run it on the sample dossier and on the sample faulty dossier; afterwards you run it on your own:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: chay/cka-5-6-lab/ho-so-moc5-mau.yaml
✓ 1 Hồ sơ trong Git qua 13 phép kiểm chéo: 2/2
✓ 2 CSR + kubeconfig cho hai người: 2/2
✓ 3 Bằng chứng quyền từ kubeconfig của chính họ: 2/2
✓ 4 Tìm được một hành động trong audit log thật: 2/2
✓ 5 Secret thật sự được mã hoá trong etcd: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: chay/cka-5-6-lab/ho-so-moc5-loi.yaml
✗ 1 Hồ sơ trong Git qua 13 phép kiểm chéo: 0/2 ← 4 lỗi chưa sửa (cần 0)
✗ 2 CSR + kubeconfig cho hai người: 0/2 ← an: signer kubernetes.io/legacy-unknown, expirationSeconds 31536000 ngoài 600…2592000; binh: CSR Pending, kubeconfig chưa nhúng chứng chỉ
✗ 3 Bằng chứng quyền từ kubeconfig của chính họ: 0/2 ← mới 3 dòng (cần ≥ 6); 3 dòng yes, 0 dòng no (cần ≥ 3 mỗi loại — quyền không chỉ là "làm được", mà còn "bị chặn"); an đọc được Secret — vi phạm hợp đồng quyền
✗ 4 Tìm được một hành động trong audit log thật: 1/2 ← sự kiện thiếu: luc, maSo
✗ 5 Secret thật sự được mã hoá trong etcd: 0/2 ← etcd chưa thấy tiền tố k8s:enc:aescbc:v1: — Secret vẫn là bản rõ; chưa mã hoá lại Secret cũ; khoá chưa được cất ngoài Git
⛔ khoá riêng/enc-config thật nằm trong repo
⛔ chưa ghi lịch cấp lại chứng chỉ CSR (hạn 30 ngày sẽ tự chết)
⛔ README chưa ghi lệnh cho từng trường
→ rò rỉ khoá: điểm bị chặn trần 5 cho tới khi xoay khoá và dọn lịch sử Git
Điểm: 0/10</div>
<p>The submission bundle (run inside <code>labflow-cluster/moc5</code>; replace <code>&lt;path&gt;</code> with where you keep the lesson):</p>
<pre><code class="language-bash">node &lt;đường dẫn&gt;/chay/cka-5-6-lab/01-kiem-ho-so.mjs hoso/tot | tee docs/kiem-ho-so.txt
node &lt;đường dẫn&gt;/chay/cka-5-6-lab/06-cham-moc5.mjs ho-so-moc5.yaml | tee docs/cham-moc5.txt
git ls-files | grep -E '&#92;.(key|conf|crt|csr)$' &amp;&amp; echo "CÓ TỆP BÍ MẬT TRONG GIT" || echo "sạch"
git tag moc-5</code></pre>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p><strong>(1) The thirteen faults of hong/</strong> — each row: file and field, symptom if trusted, how to fix.</p>
<table><thead><tr><th>Check</th><th>File / field</th><th>Symptom on the cluster</th><th>Fix</th></tr></thead><tbody>
<tr><td>R01</td><td>kubeadm.yaml / <code>audit-policy-file</code></td><td>the flag points at <code>/etc/kubernetes/policies/…</code> but no volume contains that path: the apiserver cannot read the policy and the static pod crash-loops</td><td>restore <code>/etc/kubernetes/audit-policy.yaml</code> (matches the volume <code>audit-policy</code>) or add a volume for the new path</td></tr>
<tr><td>R02</td><td>kubeadm.yaml / volume <code>audit-log</code></td><td><code>readOnly: true</code>: the apiserver cannot write the audit log</td><td><code>readOnly: false</code></td></tr>
<tr><td>R03</td><td>audit-policy.yaml / rule 2b</td><td>a <code>Request</code> rule for <code>secrets</code> sits before the Metadata rule: create/update/patch of a Secret writes the content into the log</td><td>remove <code>secrets</code> from rule 2b or move the Secret Metadata rule above it</td></tr>
<tr><td>R04</td><td>audit-policy.yaml / the RBAC rule</td><td>Metadata level: you cannot tell whom a new binding was granted to (see question 3 of 02)</td><td>back to <code>RequestResponse</code> (or at least <code>Request</code>)</td></tr>
<tr><td>R05</td><td>enc-config.yaml / provider order</td><td><code>identity</code> comes first: new Secrets are written in plaintext even though <code>aescbc</code> follows</td><td>move <code>aescbc</code> first, <code>identity</code> last</td></tr>
<tr><td>R06</td><td>enc-config.yaml / <code>key1</code></td><td>a 20-byte key (AES accepts only 16/24/32): the apiserver rejects the configuration</td><td>a 32-byte key from <code>head -c 32 /dev/urandom | base64</code></td></tr>
<tr><td>R07</td><td>enc-config.yaml / <code>key2</code></td><td>a "real-looking" key sitting in Git</td><td>if it is a real key: rotate immediately and clean the history; Git keeps only sample keys</td></tr>
<tr><td>R08</td><td>rbac.yaml / ClusterRoleBinding <code>tien-loi</code></td><td>the group <code>labflow-tam</code> is cluster-admin: any credential with <code>O=labflow-tam</code> can do anything</td><td>delete the binding; if you need temporary power use the time-limited break-glass access (R13)</td></tr>
<tr><td>R09</td><td>rbac.yaml / Role <code>tam-thoi</code></td><td><code>apiGroups/resources/verbs: ["*"]</code>: Secrets included</td><td>list the resources and verbs explicitly</td></tr>
<tr><td>R10</td><td>rbac.yaml / RoleBinding <code>labflow-dev-nhan-vien</code></td><td>the group name is <code>labflow-devs</code> (extra s): <code>an</code> loses every permission in <code>labflow-dev</code> — two matrix rows drift</td><td>change it to <code>labflow-dev</code>, matching the certificate's O field</td></tr>
<tr><td>R11</td><td>csr-an.yaml / subject inside <code>request</code></td><td><code>O=system:masters</code>: if the approver does not read it, an's credential bypasses all RBAC</td><td>deny the CSR; recreate it with <code>O=labflow-dev</code></td></tr>
<tr><td>R12</td><td>so-han.yaml / apiserver</td><td>the apiserver certificate has 12 days left (&lt; 30): once it expires kubectl reports x509 for everyone</td><td><code>kubeadm certs renew apiserver</code> then restart the static pod (lesson 5.2); record the new date</td></tr>
<tr><td>R13</td><td>so-do-quyen.yaml / <code>breakGlass.hanPhut</code></td><td>break-glass access lasts 480 minutes: a privileged credential survives a whole shift</td><td><code>hanPhut: 60</code></td></tr>
</tbody></table>
<p><strong>(2) The "an got Forbidden" incident:</strong> minh deleted the RoleBinding <code>labflow-dev-nhan-vien</code> at 08:41:10Z (200) — CI's attempt at 08:12:41Z got 403 so it changed nothing; an's two Forbidden at 08:55 and 08:56 are the consequence (the binding of the group labflow-dev was gone), while the Secret read at 09:02 was blocked from the start; minh re-created it at 09:20:15Z with the right group <code>labflow-dev</code> and the Role <code>nhan-vien-dev</code> (visible thanks to the RequestResponse level of <code>tot/</code>); an could create the Deployment again at 09:21:48Z. The <code>hong/</code> policy only tells you "a RoleBinding was created".</p>
<p><strong>(3) Certificate expiry:</strong> the credentials of <code>an</code> and <code>binh</code> are not in <code>check-expiration</code> because they were signed through CSRs and live in the users' kubeconfigs, not under <code>/etc/kubernetes</code>; the prevention is a "source" column and a "re-issue schedule" in the ledger (R12).</p>
<p><strong>(4) Task B</strong> — one correct solution (also <code>de-thi/nop-b-dung.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  - level: None
    nonResourceURLs: ["/healthz*", "/livez*", "/readyz*"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets"]
  - level: Request
    verbs: ["delete"]
    resources:
      - group: "apps"
        resources: ["deployments"]
  - level: Metadata</code></pre>
<p><strong>(5) If G3 leaves the apiserver down:</strong> diagnose from cheap to expensive (details in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>); the commands below run on cp1:</p>
<pre><code class="language-bash">sudo crictl ps -a --name kube-apiserver          # is any container Exited/CrashLoop
sudo crictl logs "$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)" 2&gt;&amp;1 | tail -n 20
sudo journalctl -u kubelet --since "10 min ago" | grep -i apiserver | tail -n 10
sudo cp ~/kube-apiserver.yaml.bak /etc/kubernetes/manifests/kube-apiserver.yaml   # go back to the version before your edit</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>crictl ps -a</code> lists a kube-apiserver container in state Exited with a growing attempt count; <code>crictl logs</code> prints a few last lines giving the reason (usually a configuration file it cannot open or an invalid encryption configuration); after you copy the backup back, a few tens of seconds later <code>kubectl get --raw=/readyz</code> prints <code>ok</code>. <strong>Done when:</strong> you recover the API within a few minutes and write the real cause in the README.</p></div>

<h3>18. Related knowledge — where to go next</h3>
<ul><li>Lesson 5.7 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-7-quiz">chapter 5 quiz</a>): eight scenario questions built on exactly what you just did.</li><li>Chapter 6 — cluster networking: once you know WHO gets into the cluster, learn how pods talk to each other (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">lesson 6.1</a>).</li><li>Chapter 10 — debugging the cluster: when the apiserver will not start because of a flag or a file (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">lesson 10.3</a>).</li><li>Chapter 11 — admission: the third check after authentication and authorization (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">lesson 11.3</a>); deeper cluster security is in <a href="/courses/cloud-container-security">cloud-container-security</a> (to be learned); RBAC inside a web application (not inside a cluster) is in lesson <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">auth-9-2</a> of the authentication course.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/hong</code> and pick ONE ✗ line from the "opens the door to others" group (R08 or R09); write in two sentences the consequence if it reached a real cluster.</li><li>Copy with <code>cp -r chay/cka-5-6-lab/hong tmp/hong-sua</code>, fix exactly that spot in the copy (not in the original directory), rerun 01 on <code>tmp/hong-sua</code> and confirm the fault count dropped by exactly one.</li><li>Run <code>node chay/cka-5-6-lab/03-pki-han.mjs</code>; change binh's age constant (5 days) to 27 days and rerun: binh's row must change status.</li><li>Open <code>chay/cka-5-6-lab/audit-lab.jsonl</code>, write your own <code>jq</code> command that prints every <code>403</code> event of <code>an</code>, then compare it with question 2 of 02.</li></ol><p><strong>Done when:</strong> step 2 prints <code>→ 12 lỗi / 13 phép kiểm</code> (the program's own words for "12 faults / 13 checks"); step 3 prints <code>⚠ dưới ngưỡng 7 ngày</code> (its words for "below the 7-day threshold") on binh's row; step 4 prints exactly three 403 events of an (two Deployment creates and one Secret read).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">dossier (the set of configuration files)</span><span class="v">seven files in Git describing who gets into the cluster, what they may do and what trail they leave</span></div><div class="kv"><span class="k">cross-check</span><span class="v">comparing the files with each other instead of checking each file alone</span></div><div class="kv"><span class="k">CSR — CertificateSigningRequest</span><span class="v">the Kubernetes object carrying a request to sign a certificate; it is approved first, then signed</span></div><div class="kv"><span class="k">audit policy</span><span class="v">the list of rules deciding which request is logged at which level; the first matching rule wins</span></div><div class="kv"><span class="k">EncryptionConfiguration</span><span class="v">the file that chooses the provider and keys for encrypting Secrets in etcd</span></div><div class="kv"><span class="k">first-match</span><span class="v">the rule of reading rules top to bottom and stopping at the first one that matches</span></div><div class="kv"><span class="k">break-glass access</span><span class="v">high privilege for a short time, with an approver and a report afterwards</span></div><div class="kv"><span class="k">static analysis</span><span class="v">checking files without running the real system — cheap, but not a replacement for a trial run</span></div></div>

<h3>📌 Summary</h3>
<ul><li>The access and security dossier is seven files that must agree WITH EACH OTHER: flags ↔ volumes, the group in the certificate ↔ the group in the binding, the expected matrix ↔ real permissions.</li><li>Every check names its source: a rule of the documentation or a team convention — the team may choose differently, but it must have a convention and something that checks it.</li><li>Rank faults by consequence: door-opening and secret-leaking first, cluster-breaking next, blind-in-investigation last.</li><li>Audit also records denied requests; split by status code before splitting by person, and the policy decides whether you have the request body to answer "granted to whom".</li><li>Certificates have two kinds of caretaker: kubeadm renews kubeadm's certificates, while users' CSR-signed credentials must be re-issued actively — the expiry ledger needs a "source" column.</li><li>A static check is the gate before applying; only running it for real (G3, G4) proves the apiserver starts and Secrets in etcd are truly encrypted.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Certificate Signing Requests — kubernetes.io</span><span class="lc-sub">The official page on CSRs: signer, usages, expirationSeconds and how to approve — the basis of step G1.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Auditing — kubernetes.io</span><span class="lc-sub">The four audit levels, request stages, the first-match rule and the log flags — the basis of R01–R04 and G4.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest — kubernetes.io</span><span class="lc-sub">Providers, ordering, key rotation and how to verify in etcd — the basis of R05–R07 and G3.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener"><span class="lc-ico">🗝</span><span class="lc-body"><span class="lc-title">Certificate Management with kubeadm — kubernetes.io</span><span class="lc-sub">check-expiration, renew and the certificates kubeadm manages — the basis of R12 and section 7.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🧯</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">A catalogue of public Kubernetes incidents; read it to see what broken configuration and certificates look like in the wild.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Lab + Mốc dự án 5</span>
<h2>Hồ sơ truy cập và bảo mật của cụm LabFlow: kiểm chéo 13 phép, đọc audit log, đọc hạn chứng chỉ, rồi cấp thẻ cho hai người, bật mã hoá Secret và audit trên ba máy ảo — Mốc dự án 5</h2>
<p class="lead">Năm bài của chương 5 dạy từng mảnh: PKI của cụm (5.1), gia hạn chứng chỉ (5.2), cấp thẻ cho một người bằng CSR (5.3), RBAC cho quản trị viên (5.4), audit log và mã hoá Secret (5.5). Bài lab này ghép chúng thành MỘT buổi làm việc: bạn chạy bộ kiểm chéo 13 phép trên "hồ sơ truy cập và bảo mật" nằm trong Git, tìm 13 lỗi trong bản hỏng, đọc audit log để trả lời "ai đã xoá RoleBinding sáng thứ Hai", đọc hạn chứng chỉ bằng openssl thật — rồi làm thật trên ba máy ảo: cấp kubeconfig cho hai người, hỏi quyền bằng chính thẻ của họ, bật mã hoá Secret và audit, nhìn thẳng vào etcd. Đó là Mốc dự án 5 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-5-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-5-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 5: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a> (ba CA của cụm, CN là tên và O là nhóm, <code>system:masters</code> bỏ qua phân quyền), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a> (chứng chỉ kubeadm hết hạn sau một năm, kubelet tự xoay, cảnh báo trước 30 ngày), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">bài 5.3</a> (Kubernetes không có đối tượng User; CSR → duyệt → chứng chỉ → kubeconfig → Role/RoleBinding), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">bài 5.4</a> (ClusterRole, ai đang là cluster-admin, lối vào khẩn cấp có hạn) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5</a> (luật audit khớp đầu tiên thắng, Secret chỉ ở mức Metadata, provider đầu của EncryptionConfiguration là provider ghi). Bài này KHÔNG giảng lại: nó dùng cả năm bài cùng lúc và mỗi phép kiểm ghi rõ thuộc bài nào — chỗ nào lúng túng thì quay lại đúng bài đó. Bảo mật cụm đi sâu hơn (CKS) sẽ học ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a>; đứng ca trực khi sự cố thật xảy ra sẽ học ở <a href="/courses/incident-response">incident-response</a>. Cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>.</p></div>

<h3>1. Đề bài: ticket bàn giao cụm</h3>
<p><strong>Tình huống minh hoạ (không phải sự việc có thật):</strong> mentor ở một dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps trong tuần đầu: "Cụm lab sắp giao cho hai bạn: <code>an</code> là lập trình viên, <code>binh</code> chỉ cần xem. Anh không nhận câu 'em tạo user xong rồi'. Em nộp hai thứ: một hồ sơ truy cập và bảo mật nằm trong Git đã qua kiểm chéo; và bằng chứng làm thật — hai người đăng nhập bằng thẻ của họ, nhìn đúng thứ họ được nhìn, hành động của họ truy ra được trong audit log, và Secret trong etcd không đọc được bằng mắt." Đây là kiểu việc thật của tuần đầu: làm trên cụm nháp, có người soát, bằng chứng quý hơn lời hứa.</p>
<p>Liên tưởng: toà nhà của chúng ta có ban điều hành. Chương 5 dạy bốn việc của phòng bảo vệ: phát thẻ ra vào có hạn (chứng chỉ), ghi rõ ai vào phòng nào được làm gì (RBAC), gắn camera ghi sổ ai làm gì lúc nào (audit), và cất sổ cái trong két có khoá (mã hoá Secret). Bài lab này là buổi diễn tập kiểm tra của phòng bảo vệ: thẻ còn hạn không, thẻ có mở nhầm cửa không, camera có thật sự ghi không, két có khoá không — và khoá có bị để trên bàn không.</p>
<p>Bạn làm sáu bước; mỗi bước ôn một phần của chương 5:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm / chương trình trong lab này</th></tr></thead><tbody>
<tr><td>5.1</td><td>CN là tên, O là nhóm; <code>system:masters</code> vượt RBAC</td><td>01 R11 (CSR không được xin nhóm <code>system:*</code>); 03 (đọc chủ thể chứng chỉ)</td></tr>
<tr><td>5.2</td><td>hạn một năm, kubelet tự xoay, cảnh báo 30 ngày</td><td>01 R12; 03 (openssl thật, đọc hạn)</td></tr>
<tr><td>5.3</td><td>CSR, kubeconfig, Role/RoleBinding, <code>auth can-i</code></td><td>01 R09–R11; 05 ma trận; bước G1–G2</td></tr>
<tr><td>5.4</td><td>ai là cluster-admin, ký tự đại diện, lối vào khẩn cấp</td><td>01 R08, R09, R13</td></tr>
<tr><td>5.5</td><td>luật audit khớp đầu tiên, Secret ở Metadata, provider đầu mã hoá, khoá không vào Git</td><td>01 R01–R07; 02 (audit log mẫu); bước G3–G4</td></tr>
</tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm hồ sơ tốt</span><span class="lz-d">01 chạy trên tot/: 13 phép kiểm, 0 lỗi</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm lỗi hồ sơ hỏng</span><span class="lz-d">01 trên hong/: 13 lỗi — bạn viết triệu chứng và chỗ sửa</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc audit và hạn</span><span class="lz-d">02 truy ra ai xoá binding; 03 đọc hạn bằng openssl thật</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm thật G1–G2</span><span class="lz-d">CSR, kubeconfig và ma trận quyền trên cụm</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Làm thật G3–G4</span><span class="lz-d">mã hoá Secret, audit, nhìn vào etcd</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nộp Mốc 5</span><span class="lz-d">hồ sơ + bằng chứng, bộ chấm 06</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-ho-so.mjs</code> trên <code>tot/</code> (0 lỗi) và trên <code>hong/</code> (13 lỗi); với MỖI dòng ✗ viết một câu "triệu chứng nếu tin hồ sơ này" và một câu "chỗ sửa".</li><li>Chạy 05 và giải thích bằng lời vì sao dòng <code>an create deployments -n labflow-prod</code> ra KHÔNG dù <code>an</code> làm được gần như mọi thứ ở <code>labflow-dev</code>.</li><li>Chạy 02 và trả lời ba câu của sự cố "an bị Forbidden sáng thứ Hai", gồm câu "audit của chính sách hong/ thiếu gì".</li><li>Chạy 03 và nói chứng chỉ nào KHÔNG nằm trong bảng của <code>kubeadm certs check-expiration</code>, và vì sao.</li><li>Làm G1–G4 trên ba máy ảo (hoặc cụm kind nếu bạn chỉ có kind — ghi rõ trong README phần nào không làm được).</li><li>Hai tác vụ kiểu CKA ở mục 11.</li></ol>

<h3>2. Hồ sơ truy cập và bảo mật là gì, và vì sao phải kiểm chéo</h3>
<p>"Hồ sơ" ở đây là bảy tệp nằm cạnh nhau trong Git, mô tả mọi thứ quyết định AI vào được cụm, LÀM được gì, và để lại DẤU VẾT gì. Mỗi tệp có thể đúng cú pháp mà cả bộ vẫn sai — vì lỗi thường nằm ở chỗ hai tệp không khớp nhau:</p>
<div class="kv-grid"><div class="kv"><span class="k">kubeadm.yaml (cấu hình kubeadm)</span><span class="v">cờ <code>--audit-policy-file</code>, <code>--audit-log-path</code>, <code>--encryption-provider-config</code> và các volume để apiserver nhìn thấy tệp</span></div><div class="kv"><span class="k">audit-policy.yaml (chính sách audit)</span><span class="v">luật ghi gì ở mức nào — luật khớp đầu tiên thắng</span></div><div class="kv"><span class="k">enc-config.yaml (cấu hình mã hoá)</span><span class="v">provider nào ghi Secret, khoá nào, theo thứ tự nào</span></div><div class="kv"><span class="k">rbac.yaml</span><span class="v">Role, ClusterRole và binding cho an, binh và tài khoản dịch vụ ci-deploy</span></div><div class="kv"><span class="k">so-do-quyen.yaml (hợp đồng quyền)</span><span class="v">ai là ai (user, nhóm), ma trận "ai làm được gì", ai được cluster-admin, lối vào khẩn cấp</span></div><div class="kv"><span class="k">csr-an.yaml</span><span class="v">đơn xin chứng chỉ cho an: signer, usages, thời hạn, và chủ thể bên trong CSR</span></div><div class="kv"><span class="k">so-han.yaml (sổ hạn)</span><span class="v">hạn từng chứng chỉ và lịch gia hạn / cấp lại</span></div></div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubeadm.yaml ↔ ba tệp trên đĩa</div><div class="lz-nsub">đường dẫn trong cờ phải nằm trong một volume đã mount; log phải ghi được (R01, R02)</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">audit-policy ↔ rbac</div><div class="lz-nsub">thay đổi quyền phải để lại thân yêu cầu; Secret thì tuyệt đối không (R03, R04)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">enc-config ↔ Git</div><div class="lz-nsub">provider đầu mã hoá, khoá đúng độ dài, khoá thật không vào repo (R05–R07)</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">rbac ↔ so-do-quyen ↔ csr-an</div><div class="lz-nsub">nhóm O trong chứng chỉ phải khớp tên nhóm trong binding; ma trận kỳ vọng khớp quyền thật (R08–R11)</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">so-han ↔ lịch vận hành</div><div class="lz-nsub">chứng chỉ do kubeadm lo khác chứng chỉ ký qua CSR; lối vào khẩn cấp có hạn (R12, R13)</div></div></div></div>
<p>Hai lưu ý trước khi chạy. Thứ nhất, mỗi phép kiểm ghi nguồn: <strong>[bài 5.x]</strong> nghĩa là luật nằm trong tài liệu Kubernetes mà bài đó dẫn; <strong>[quy ước đội]</strong> nghĩa là luật do bài lab đặt ra (ví dụ "log RoleBinding từ mức Request", "khoá trong Git phải mang dấu mẫu"). Đội của bạn có thể chọn khác — nhưng phải CÓ quy ước và có thứ kiểm nó. Thứ hai, bộ kiểm 01 là <em>kiểm tĩnh trên tệp</em>: nó không nói cụm đang chạy ra sao (mục 13 nói rõ nó bắt được gì và bỏ sót gì). Hồ sơ do chương trình <code>00-dung-ho-so.mjs</code> dựng: <code>tot/</code> gồm sáu tệp viết tay và một tệp <code>csr-an.yaml</code> chứa CSR do openssl thật sinh; <code>hong/</code> là <code>tot/</code> sau 13 lần sửa có chủ đích, mỗi lần một phép kiểm.</p>
<div class="out">đã dựng 7 tệp trong tot/ và hong/ (13 lỗi, mỗi lỗi một phép kiểm R01–R13)</div>

<h3>3. Mã khởi đầu 1 — 01-kiem-ho-so.mjs: mười ba phép kiểm chéo</h3>
<p>Đây là hai trong mười ba phép kiểm (mã đầy đủ nằm trong <code>chay/cka-5-6-lab/01-kiem-ho-so.mjs</code>). R03 chạy bộ khớp luật audit — cùng quy tắc "luật khớp đầu tiên thắng" của bài 5.5 — với sáu động từ lên Secret. R10 chạy bộ đánh giá RBAC trên chính <code>rbac.yaml</code> rồi so với ma trận kỳ vọng trong <code>so-do-quyen.yaml</code>:</p>
<pre><code class="language-javascript">// R03 — Secret không bao giờ được ghi thân yêu cầu: mọi động từ ghi lên secrets ra mức ≤ Metadata (5.5, luật khớp đầu tiên)
{ const xau = []; for (const verb of ['get', 'list', 'create', 'update', 'patch', 'delete']) {
    const c = chonMuc(pol, { user: 'an', groups: ['labflow-dev', ...A], verb, group: '', resource: 'secrets' });
    if (THU[c.level] &gt; THU.Metadata) xau.push(&#96;&#36;{verb} → luật #&#36;{c.i} → &#36;{c.level}&#96;); }
  kiem('R03', '5.5', 'mọi thao tác lên Secret ghi tối đa Metadata', xau.length ? &#96;thân Secret lọt vào log: &#36;{xau.join('; ')}&#96; : null); }
…
// R10 — ma trận kỳ vọng "ai làm được gì" khớp bộ đánh giá RBAC chạy trên rbac.yaml (5.3)
{ const xau = []; for (const k of sdq.kyVong) { const ai = sdq.nguoiDung[k.ai]; const r = chamQuyen(rbac, ai, k);
    if (r.duoc !== k.duoc) xau.push(&#96;&#36;{k.ai} &#36;{k.verb} &#36;{k.resource}&#36;{k.ns ? ' -n ' + k.ns : ''}: mong &#36;{k.duoc ? 'CÓ' : 'KHÔNG'}, bộ đánh giá ra &#36;{r.duoc ? 'CÓ' : 'KHÔNG'}&#96;); }
  kiem('R10', '5.3', &#96;ma trận &#36;{sdq.kyVong.length} dòng khớp RBAC thật trong rbac.yaml&#96;, xau.length ? &#96;&#36;{xau.length} dòng lệch — &#36;{xau.slice(0, 2).join('; ')}&#36;{xau.length &gt; 2 ? '; …' : ''}&#96; : null); }</code></pre>
<p>Chạy trên hồ sơ tốt. Dòng đầu nói thẳng đây là MÔ PHỎNG: không có kubeadm hay kube-apiserver thật nào đọc các tệp này; quy tắc khớp luật audit theo trang <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">audit</a>, quy tắc RBAC theo trang RBAC của kubernetes.io; bộ mô phỏng BỎ QUA <code>resourceNames</code>, <code>namespaces</code> và subresource trong luật audit, quyền mặc định của nhóm <code>system:authenticated</code>, Node authorizer và webhook trong RBAC:</p>
<pre><code class="language-bash">node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kube-apiserver thật) — kiểm chéo hồ sơ: tot/ (7 tệp: kubeadm, audit-policy, enc-config, rbac, so-do-quyen, csr-an, so-han)
✓ R01 [5.5] tệp policy/log/enc-config nằm trong volume đã mount
✓ R02 [5.5] log ghi được; policy và enc-config gắn chỉ-đọc
✓ R03 [5.5] mọi thao tác lên Secret ghi tối đa Metadata
✓ R04 [quy ước đội] tạo/sửa RoleBinding ghi từ mức Request
✓ R05 [5.5] provider đầu mã hoá; identity (nếu còn) đứng cuối
✓ R06 [5.5] khoá AES dài 16/24/32 byte; tên khoá không trùng
✓ R07 [quy ước đội] tệp trong Git chỉ chứa khoá mẫu của lab
✓ R08 [5.4] cluster-admin chỉ gắn cho chủ thể trong danh sách cho phép
✓ R09 [5.3/5.4] không ký tự đại diện, không escalate/bind/impersonate/approve
✓ R10 [5.3] ma trận 12 dòng khớp RBAC thật trong rbac.yaml
✓ R11 [5.3] CSR của an: signer, usages, hạn, CN/O khớp hợp đồng
✓ R12 [5.2/5.3] sổ hạn: kubeadm còn ≥ 30 ngày; CSR có lịch cấp lại
✓ R13 [5.4] lối vào khẩn cấp: hạn ≤ 60 phút, báo cáo ≤ 48 giờ, có người duyệt
→ 0 lỗi / 13 phép kiểm</div>
<p>Cả mười ba phép ✓ nghĩa là: các tệp khớp nhau theo những luật mà bộ kiểm biết. Nó <em>không</em> nghĩa là apiserver sẽ khởi động được — mục 13 giải thích khoảng cách đó, và bước G3 là nơi bạn đo nó bằng cụm thật.</p>

<h3>4. Bài tập đọc lỗi: mười ba lỗi của hồ sơ hong/</h3>
<pre><code class="language-bash">node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kube-apiserver thật) — kiểm chéo hồ sơ: hong/ (7 tệp: kubeadm, audit-policy, enc-config, rbac, so-do-quyen, csr-an, so-han)
✗ R01 [5.5] tệp policy/log/enc-config nằm trong volume đã mount ← không có extraVolumes nào chứa --audit-policy-file=/etc/kubernetes/policies/audit-policy.yaml — apiserver không mở được tệp, static pod chết
✗ R02 [5.5] log ghi được; policy và enc-config gắn chỉ-đọc ← volume audit-log gắn readOnly: true — apiserver không ghi được audit log
✗ R03 [5.5] mọi thao tác lên Secret ghi tối đa Metadata ← thân Secret lọt vào log: create → luật #3 → Request; update → luật #3 → Request; patch → luật #3 → Request
✗ R04 [quy ước đội] tạo/sửa RoleBinding ghi từ mức Request ← luật #5 chỉ ghi Metadata — không có nội dung binding, không biết đã cấp quyền gì
✗ R05 [5.5] provider đầu mã hoá; identity (nếu còn) đứng cuối ← provider đầu là identity (thứ tự identity → aescbc) — ghi Secret mới ở dạng bản rõ
✗ R06 [5.5] khoá AES dài 16/24/32 byte; tên khoá không trùng ← key1: 20 byte (apiserver từ chối khởi động)
✗ R07 [quy ước đội] tệp trong Git chỉ chứa khoá mẫu của lab ← khoá key2 không có dấu mẫu — nếu là khoá thật thì đã lộ vào Git; xoay khoá ngay và thu hồi lịch sử
✗ R08 [5.4] cluster-admin chỉ gắn cho chủ thể trong danh sách cho phép ← ngoài danh sách: ClusterRoleBinding/tien-loi → Group/labflow-tam
✗ R09 [5.3/5.4] không ký tự đại diện, không escalate/bind/impersonate/approve ← Role/tam-thoi (verbs: ["*"], resources: ["*"], apiGroups: ["*"])
✗ R10 [5.3] ma trận 12 dòng khớp RBAC thật trong rbac.yaml ← 2 dòng lệch — an create deployments -n labflow-dev: mong CÓ, bộ đánh giá ra KHÔNG; an delete pods -n labflow-dev: mong CÓ, bộ đánh giá ra KHÔNG
✗ R11 [5.3] CSR của an: signer, usages, hạn, CN/O khớp hợp đồng ← O=system:masters thuộc nhóm hệ thống — nếu bị duyệt, an có quyền vượt mọi RBAC
✗ R12 [5.2/5.3] sổ hạn: kubeadm còn ≥ 30 ngày; CSR có lịch cấp lại ← apiserver còn 12 ngày (&lt; 30)
✗ R13 [5.4] lối vào khẩn cấp: hạn ≤ 60 phút, báo cáo ≤ 48 giờ, có người duyệt ← hạn 480 phút &gt; 60
→ 13 lỗi / 13 phép kiểm</div>
<p><strong>Việc của bạn:</strong> với từng dòng ✗, viết hai câu vào README — (1) "nếu tin hồ sơ này thì trên cụm sẽ xảy ra gì?" và (2) "sửa ở tệp nào, dòng nào?". Đừng nhìn lời giải trước; nếu bí, dùng gợi ý ba bậc ở mục 10. Có ba cặp đáng đọc kỹ vì triệu chứng giống nhau mà nguyên nhân khác nhau: R03 và R04 đều là "mức audit sai" nhưng một cái ghi QUÁ nhiều (lộ bí mật vào log) còn cái kia ghi QUÁ ít (không biết ai cấp quyền gì); R05, R06 và R07 đều nằm trong <code>enc-config.yaml</code> nhưng là ba loại sai khác hẳn nhau (thứ tự, độ dài khoá, khoá nằm sai chỗ); R08 và R09 đều là "quyền quá rộng", một cái do gắn cho ai, một cái do chính nội dung Role.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi mọi dòng ✗ nặng như nhau.</strong> Có dòng sẽ làm apiserver không khởi động (R01, R06: tệp không mount, khoá sai độ dài), có dòng làm lộ bí mật im lặng (R03, R05, R07), có dòng mở cửa cho kẻ khác (R08, R11), có dòng chỉ làm bạn mù khi điều tra (R04). Khi sửa theo thứ tự "dễ nhất trước" bạn dễ để lại dòng nguy hiểm nhất. Hãy xếp hạng: <em>mở cửa</em> và <em>lộ bí mật</em> trước, <em>sập cụm</em> kế tiếp, <em>mù khi điều tra</em> sau cùng — rồi giải thích thứ tự của bạn trong README.</p></div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mở cửa cho kẻ khác</span><span class="lz-v">R08 cluster-admin cho nhóm lạ · R09 Role dùng ký tự đại diện · R11 CSR xin nhóm system:masters — sửa NGAY, không chờ cửa sổ bảo trì</span></div><div class="lz-layer"><span class="lz-k">Lộ bí mật im lặng</span><span class="lz-v">R03 thân Secret trong log · R05 identity đứng đầu = ghi bản rõ · R07 khoá trông như thật nằm trong Git</span></div><div class="lz-layer"><span class="lz-k">Sập cụm khi áp dụng</span><span class="lz-v">R01 tệp không mount · R02 log chỉ-đọc · R06 khoá sai độ dài — cần cửa sổ bảo trì, vì apiserver khởi động lại</span></div><div class="lz-layer"><span class="lz-k">Mù khi điều tra / quên lịch</span><span class="lz-v">R04 không biết ai cấp quyền gì · R10 ma trận lệch · R12 chứng chỉ sắp hết hạn · R13 lối khẩn cấp kéo dài</span></div></div>

<h3>5. Mã khởi đầu 2 — 05-ma-tran.mjs: nhìn quyền thành một bảng</h3>
<p>Phép R10 chỉ báo "lệch bao nhiêu dòng". Chương trình 05 in cả ma trận, mỗi dòng kèm binding đã cho quyền — nhờ đó bạn thấy RBAC chỉ có <em>cộng</em> quyền (không có luật "cấm"), và RoleBinding trỏ tới Role chỉ có hiệu lực trong namespace của chính binding:</p>
<div class="out">MÔ PHỎNG RBAC (không phải kube-apiserver thật) — ma trận của tot/ : 12 dòng

AI    HÀNH ĐỘNG                             MONG   RA       QUA
an    create deployments -n labflow-dev     CÓ     CÓ       RoleBinding/labflow-dev-nhan-vien → Role/nhan-vien-dev
an    delete pods -n labflow-dev            CÓ     CÓ       RoleBinding/labflow-dev-nhan-vien → Role/nhan-vien-dev
an    get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
an    create deployments -n labflow-prod    KHÔNG  KHÔNG    không binding nào cho quyền này
an    list nodes                            KHÔNG  KHÔNG    không binding nào cho quyền này
binh  list pods -n labflow-prod             CÓ     CÓ       ClusterRoleBinding/labflow-quan-sat → ClusterRole/labflow-quan-sat-doc
binh  get nodes                             CÓ     CÓ       ClusterRoleBinding/labflow-quan-sat → ClusterRole/labflow-quan-sat-doc
binh  delete pods -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
binh  get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này
ci    patch deployments -n labflow-dev      CÓ     CÓ       RoleBinding/ci-deploy → Role/ci-deploy
ci    create deployments -n labflow-dev     KHÔNG  KHÔNG    không binding nào cho quyền này
ci    get secrets -n labflow-dev            KHÔNG  KHÔNG    không binding nào cho quyền này</div>
<p>Đọc dòng <code>an create deployments -n labflow-prod</code>: <code>an</code> thuộc nhóm <code>labflow-dev</code>, binding của nhóm đó nằm trong namespace <code>labflow-dev</code>, nên sang <code>labflow-prod</code> không còn binding nào khớp. Đọc dòng <code>binh list pods -n labflow-prod</code>: binding của <code>binh</code> là ClusterRoleBinding nên có hiệu lực mọi namespace — nhưng chỉ với các động từ đọc. Còn trên <code>hong/</code>, chỉ một chữ <code>s</code> thừa trong tên nhóm đủ làm <code>an</code> mất sạch quyền:</p>
<div class="out">MÔ PHỎNG RBAC (không phải kube-apiserver thật) — ma trận của hong/ : 12 dòng

AI    HÀNH ĐỘNG                             MONG   RA       QUA
an    create deployments -n labflow-dev     CÓ     KHÔNG ✗  không binding nào cho quyền này
an    delete pods -n labflow-dev            CÓ     KHÔNG ✗  không binding nào cho quyền này</div>
<div class="callout warn"><p><strong>Kiểm bằng <code>--as</code> không thay được kiểm bằng thẻ thật.</strong> <code>kubectl auth can-i … --as an</code> là mạo danh: người chạy lệnh phải có quyền <code>impersonate</code>, và nhóm của <code>an</code> không tự có — bạn phải thêm <code>--as-group=labflow-dev</code> (bài 5.3 đã dặn). Nếu quên, bạn có thể thấy "no" cho một người mà trên thực tế đã đủ quyền, hoặc ngược lại. Bước G2 dùng kubeconfig CỦA CHÍNH HỌ: nhóm lấy từ trường O của chứng chỉ, đúng như apiserver làm thật.</p></div>

<h3>6. Mã khởi đầu 3 — 02-ai-xoa-gi.mjs: "an bị Forbidden sáng thứ Hai"</h3>
<p><strong>Tình huống minh hoạ:</strong> sáng thứ Hai <code>an</code> báo không tạo được Deployment trong <code>labflow-dev</code>. Việc của bạn: dựng lại chuyện đã xảy ra từ audit log. Dữ liệu là MẪU do chương trình <code>tao-audit.mjs</code> sinh (10 sự kiện theo dạng <code>audit.k8s.io/v1</code>) — không phải log của cụm thật; trên cụm thật bạn làm đúng như vậy với tệp <code>/var/log/kubernetes/audit/audit.log</code> ở bước G4:</p>
<div class="out">MÔ PHỎNG — đọc 10 sự kiện MẪU từ chay/cka-5-6-lab/audit-lab.jsonl (không phải log của cụm thật)

Câu 1 — ai đã XOÁ RoleBinding labflow-dev-nhan-vien, và có thành công không?
  08:12:41Z system:serviceaccount:labflow-dev:ci-deploy delete  rolebindings/labflow-dev-nhan-vien → 403  từ 10.244.1.15  (kubectl/v1.34.1 (linux/amd64))  ← bị từ chối, không có gì thay đổi
  08:41:10Z minh           delete  rolebindings/labflow-dev-nhan-vien → 200  từ 10.0.0.7  (kubectl/v1.34.1 (darwin/arm64))  ← ĐÃ XOÁ

Câu 2 — những yêu cầu của an bị 403 SAU lúc 08:41:10Z:
  08:55:09Z an             create  deployments/web2 → 403
  08:56:30Z an             create  deployments/web2 → 403
  09:02:44Z an             get     secrets/db-url → 403
  (hai lần tạo Deployment bị từ chối; lần đọc Secret bị từ chối là chuyện KHÁC — an vốn không có quyền đó, kể cả trước sự cố)

Câu 3 — người tạo lại binding đã cấp lại ĐÚNG thứ đã mất chưa? Cần thân yêu cầu — phụ thuộc mức ghi của chính sách:
  chính sách tot/: luật #4 → RequestResponse → log CÓ thân yêu cầu: {"subjects":[{"kind":"Group","name":"labflow-dev"}],"roleRef":{"kind":"Role","name":"nhan-vien-dev"}}
  chính sách hong/: luật #5 → Metadata        → log KHÔNG có thân yêu cầu: chỉ biết "minh đã tạo một RoleBinding", không biết cấp cho ai</div>
<p>Ba điều đáng nhìn. Một: lần xoá lúc 08:12 của tài khoản CI bị <code>403</code> — <strong>yêu cầu bị từ chối vẫn nằm trong audit</strong>, và đó là dấu hiệu quý (ai đó đã thử xoá binding!). Hai: kẻ xoá thật là <code>minh</code>, từ một IP và một <code>userAgent</code> cụ thể — đủ để hỏi "anh xoá vì sao?" mà không cần đoán. Ba: câu 3 cho thấy chính sách <code>hong/</code> làm bạn mù một nửa — biết "có người tạo binding" mà không biết "cho nhóm nào, role nào". Đó chính là lỗi R04.</p>
<p>Câu "ai xoá" cũng trả lời được bằng <code>jq</code> thật chạy trên tệp mẫu (cùng câu lệnh bạn dùng trên cụm ở G4, chỉ khác tên tệp):</p>
<div class="out">{"ai":"system:serviceaccount:labflow-dev:ci-deploy","doiTuong":"labflow-dev-nhan-vien","ma":403,"luc":"2026-12-07T08:12:41.000000Z"}
{"ai":"minh","doiTuong":"labflow-dev-nhan-vien","ma":200,"luc":"2026-12-07T08:41:10.000000Z"}</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Có triệu chứng</span><span class="lz-d">an: Forbidden lúc 08:55</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tìm thay đổi quyền</span><span class="lz-d">lọc verb delete trên rolebindings</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tách thành công / bị từ chối</span><span class="lz-d">chỉ mã 2xx mới làm thay đổi</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xác định ai, từ đâu</span><span class="lz-d">username, sourceIPs, userAgent</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Xác nhận bản sửa</span><span class="lz-d">thân yêu cầu của lần tạo lại</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kết luận khi chỉ thấy một dòng.</strong> Trong mẫu có HAI sự kiện xoá cùng một binding; dòng đầu (CI, 403) KHÔNG làm gì cả, dòng sau (minh, 200) mới là thủ phạm. Người vội đọc dòng đầu sẽ đổ lỗi cho CI rồi đi sửa quyền của CI — trong khi binding vẫn mất. Luôn tách theo mã trạng thái trước khi tách theo người. Cũng đừng suy ra "ác ý": <code>minh</code> có thể dọn dẹp nhầm; audit cho bạn dữ kiện để HỎI, không phải để kết tội.</p></div>

<h3>7. Mã khởi đầu 4 — 03-pki-han.mjs: hai loại chứng chỉ, hai người lo</h3>
<p>Chương trình dựng một CA mẫu bằng <code>openssl</code> thật trong <code>tmp/cka-5-6-lab/pki</code>, rồi cấp năm chứng chỉ có "tuổi" khác nhau bằng <code>-not_before</code> và <code>-not_after</code> (đặt lùi ngày cấp để dựng tình huống). Đây là hàm cấp:</p>
<pre><code class="language-javascript">function la(ten, subj, tuoiNgay, hanNgay, nguon) {
  fs.writeFileSync(&#96;&#36;{P}/ext.cnf&#96;, 'basicConstraints=CA:FALSE&#92;nkeyUsage=critical,digitalSignature,keyEncipherment&#92;nextendedKeyUsage=clientAuth&#92;n');
  ssl(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', &#96;&#36;{P}/&#36;{ten}.key&#96;, '-out', &#96;&#36;{P}/&#36;{ten}.csr&#96;, '-subj', subj]);
  ssl(['x509', '-req', '-in', &#96;&#36;{P}/&#36;{ten}.csr&#96;, '-CA', &#96;&#36;{P}/ca.crt&#96;, '-CAkey', &#96;&#36;{P}/ca.key&#96;, '-CAcreateserial', '-out', &#96;&#36;{P}/&#36;{ten}.crt&#96;,
    '-not_before', stamp(lui(tuoiNgay)), '-not_after', stamp(toi(hanNgay - tuoiNgay)), '-extfile', &#96;&#36;{P}/ext.cnf&#96;]);
  return { ten, nguon, tep: &#96;&#36;{P}/&#36;{ten}.crt&#96; };
}</code></pre>
<div class="out">openssl THẬT — chứng chỉ mẫu trong tmp/cka-5-6-lab/pki (một lần chạy; số ngày tính theo giờ lúc chạy)

TÊN                     NGUỒN    CÒN (ngày)  TRẠNG THÁI
apiserver-etcd-client   kubeadm  24          ⚠ dưới ngưỡng 30 ngày
admin                   kubeadm  24          ⚠ dưới ngưỡng 30 ngày
kubelet-client-w1       kubelet  264         kubelet tự xoay
an                      csr      3           ⚠ dưới ngưỡng 7 ngày
binh                    csr      24          ổn

→ 3 chứng chỉ cần hành động</div>
<p>Số ngày còn lại tính theo giờ lúc chạy ("một lần chạy", máy soạn macOS arm64, openssl 4.1.0) — máy bạn sẽ ra số khác vì "ngày hôm nay" khác. Điều không đổi là cấu trúc: có ba nguồn chứng chỉ, mỗi nguồn một người lo:</p>
<table><thead><tr><th>Nguồn</th><th>Ví dụ</th><th>Ai gia hạn</th><th>Có trong <code>check-expiration</code>?</th></tr></thead><tbody>
<tr><td>kubeadm</td><td>apiserver, admin.conf, etcd/server</td><td>bạn, bằng <code>kubeadm certs renew</code>, hoặc <code>kubeadm upgrade</code> làm hộ (bài 5.2)</td><td>có (tệp nằm trong <code>/etc/kubernetes</code>)</td></tr>
<tr><td>kubelet</td><td>kubelet-client của từng node</td><td>kubelet tự xoay (bài 5.2)</td><td>không — vì tự xoay</td></tr>
<tr><td>CSR của người dùng</td><td>an, binh</td><td>CHÍNH bạn: cấp lại bằng một CSR mới trước hạn</td><td>không — thẻ nằm trong kubeconfig của họ</td></tr>
</tbody></table>
<p>Lệnh <code>openssl x509 -checkend &lt;giây&gt;</code> là lưới an toàn rẻ nhất: mã thoát <code>0</code> nghĩa là còn hạn quá khoảng đó, <code>1</code> nghĩa là sắp hết. Bảng trên in thêm kết quả của nó với đúng ngưỡng của từng nguồn:</p>
<div class="out">openssl x509 -checkend &lt;giây&gt; với đúng ngưỡng của từng nguồn (kubeadm 30 ngày, csr 7 ngày) — mã thoát 0 = không hết hạn trong khoảng đó, 1 = có:
  apiserver-etcd-client    -checkend 2592000 mã thoát 1  — Certificate will expire
  admin                    -checkend 2592000 mã thoát 1  — Certificate will expire
  an                       -checkend 604800  mã thoát 1  — Certificate will expire
  binh                     -checkend 604800  mã thoát 0</div>
<p>Lỗ hổng mà phép R12 bắt: sổ hạn của nhiều đội chỉ chép ra từ <code>kubeadm certs check-expiration</code>, nên thẻ 30 ngày của <code>an</code> và <code>binh</code> không bao giờ có trong sổ. Đến ngày thứ 31, hai người bị <code>Unauthorized</code> (chứng chỉ hết hạn thì bước xác thực thất bại), không ai nhớ nó từng tồn tại. Sổ hạn tốt có CỘT "nguồn" và mỗi chứng chỉ CSR có "lịch cấp lại".</p>

<h3>8. Mã khởi đầu 5 — kubectl thật sinh binding và ghép kubeconfig</h3>
<p>Phần này chạy <code>kubectl</code> v1.34.1 bản client, KHÔNG cần cụm: <code>create rolebinding/clusterrolebinding --dry-run=client -o yaml</code> sinh manifest, và bốn lệnh <code>kubectl config</code> ghép kubeconfig của <code>an</code> từ chứng chỉ openssl của mục 7 (địa chỉ máy chủ chỉ là một chuỗi — không có kết nối nào được mở). Lệnh <code>create role</code> thì máy soạn KHÔNG chạy được vì nó cần hỏi cụm danh sách tài nguyên; vì vậy Role trong <code>rbac.yaml</code> viết tay.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 04-kubectl-that.sh — kubectl v1.34.1 CLIENT thật, KHÔNG cần cụm: sinh binding bằng --dry-run=client và ghép kubeconfig của an từ chứng chỉ openssl của 03.
# Chạy từ thư mục gốc kho bài, sau khi chạy 03-pki-han.mjs.
set -eu
export KUBECONFIG=tmp/kube-trong; : &gt; "$KUBECONFIG"        # tệp rỗng: không đọc cấu hình của máy
P=tmp/cka-5-6-lab/pki; AN=tmp/cka-5-6-lab/an.conf; rm -f "$AN"
echo '$ kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml'
kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml
echo; echo '$ kubectl create clusterrolebinding labflow-quan-sat --clusterrole=labflow-quan-sat-doc --group=labflow-quan-sat --dry-run=client -o yaml'
kubectl create clusterrolebinding labflow-quan-sat --clusterrole=labflow-quan-sat-doc --group=labflow-quan-sat --dry-run=client -o yaml
echo; echo '$ ghép kubeconfig của an (4 lệnh kubectl config, địa chỉ máy chủ chỉ là chuỗi — không có kết nối nào)'
kubectl config set-cluster labflow --server=https://192.168.56.11:6443 --certificate-authority=$P/ca.crt --embed-certs=true --kubeconfig=$AN
kubectl config set-credentials an --client-certificate=$P/an.crt --client-key=$P/an.key --embed-certs=true --kubeconfig=$AN
kubectl config set-context an@labflow --cluster=labflow --user=an --kubeconfig=$AN
kubectl config use-context an@labflow --kubeconfig=$AN
echo; echo '$ kubectl config view --minify --kubeconfig=an.conf   (khoá và chứng chỉ nhúng bị che)'
kubectl config view --minify --kubeconfig=$AN
echo; echo '$ openssl x509 -in &lt;chứng chỉ nhúng trong an.conf, giải base64&gt; -noout -subject -nameopt multiline'
kubectl config view --raw --minify --kubeconfig=$AN -o jsonpath='{.users[0].user.client-certificate-data}' | base64 -d | openssl x509 -noout -subject -nameopt multiline</code></pre>
<div class="out">$ kubectl create rolebinding labflow-dev-nhan-vien --role=nhan-vien-dev --group=labflow-dev -n labflow-dev --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-nhan-vien
  namespace: labflow-dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: nhan-vien-dev
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</div>
<div class="out">$ ghép kubeconfig của an (4 lệnh kubectl config, địa chỉ máy chủ chỉ là chuỗi — không có kết nối nào)
Cluster "labflow" set.
User "an" set.
Context "an@labflow" created.
Switched to context "an@labflow".

$ kubectl config view --minify --kubeconfig=an.conf   (khoá và chứng chỉ nhúng bị che)
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://192.168.56.11:6443
  name: labflow
contexts:
- context:
    cluster: labflow
    user: an
  name: an@labflow
current-context: an@labflow
kind: Config
users:
- name: an
  user:
    client-certificate-data: DATA+OMITTED
    client-key-data: DATA+OMITTED

$ openssl x509 -in &lt;chứng chỉ nhúng trong an.conf, giải base64&gt; -noout -subject -nameopt multiline
subject=
    organizationName          = labflow-dev
    commonName                = an</div>
<p>Chỗ cần nhìn: <code>DATA+OMITTED</code> nghĩa là <code>kubectl config view</code> che chứng chỉ và khoá nhúng (chỉ thêm <code>--raw</code> mới thấy) — nhưng tệp <code>an.conf</code> trên đĩa chứa khoá riêng của <code>an</code> ở dạng base64, nên TỆP ĐÓ là mật khẩu. Dòng cuối chứng minh chủ thể trong chứng chỉ nhúng là <code>CN=an</code>, <code>O=labflow-dev</code>: hai trường này sinh ra tên người dùng và nhóm mà RBAC nhìn thấy.</p>

<h3>9. Trên ba máy ảo của bạn: thẻ, quyền, mã hoá và audit thật (lệnh cho người học — không chạy ở máy soạn)</h3>
<p><strong>Điều kiện:</strong> cụm LabFlow ba node (cp1, w1, w2) từ chương 2–4 đang chạy; bạn có kubeconfig quản trị ở máy làm việc; trên cp1 có <code>etcdctl</code>, <code>jq</code> (cài bằng trình quản lý gói của máy ảo nếu chưa có) và quyền <code>sudo</code>. Chép thư mục <code>tot/</code> vào <code>~/labflow-cluster/moc5/hoso/tot</code> (cả trên máy làm việc lẫn cp1). Nếu chỉ có cụm kind: G1, G2 và G4 phần <code>jq</code> làm được; G3 (sửa manifest apiserver, etcdctl trên node) thì kind cần thêm thao tác vào container node — ghi vào README bạn đã làm hay bỏ qua. <strong>Chỉ làm trên máy ảo lab:</strong> G3 khởi động lại kube-apiserver; làm sai thì cụm mất API vài phút (lời giải mục (5) và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> nói cách cứu).</p>
<div class="callout warn"><p><strong>G1 — cấp thẻ cho an và binh (máy làm việc, 15 phút).</strong> Mỗi người: một khoá riêng, một CSR có <code>CN=tên</code> và <code>O=nhóm</code> khớp <code>so-do-quyen.yaml</code>, duyệt, lấy chứng chỉ, rồi ghép <code>&lt;tên&gt;.conf</code> nhúng chứng chỉ + khoá.</p></div>
<pre><code class="language-bash"># G1 — cấp thẻ cho an và binh: khoá riêng + CSR + duyệt + lấy chứng chỉ + kubeconfig (chạy trên máy bạn, có admin kubeconfig của cụm)
mkdir -p ~/labflow-cluster/moc5 &amp;&amp; cd ~/labflow-cluster/moc5
for u in an binh; do
  case $u in an) O=labflow-dev;; binh) O=labflow-quan-sat;; esac
  openssl genrsa -out $u.key 2048
  openssl req -new -key $u.key -subj "/CN=$u/O=$O" -out $u.csr
  cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: $u
spec:
  request: $(base64 &lt; $u.csr | tr -d '&#92;n')
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 2592000
  usages:
  - client auth
EOF
  kubectl certificate approve $u
  until [ -n "$(kubectl get csr $u -o jsonpath='{.status.certificate}')" ]; do sleep 1; done
  kubectl get csr $u -o jsonpath='{.status.certificate}' | base64 -d &gt; $u.crt
done
# kubeconfig riêng cho từng người (chứng chỉ và khoá nhúng vào tệp)
SERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
kubectl config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d &gt; ca.crt
for u in an binh; do
  kubectl config set-cluster labflow --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true --kubeconfig=$u.conf
  kubectl config set-credentials $u --client-certificate=$u.crt --client-key=$u.key --embed-certs=true --kubeconfig=$u.conf
  kubectl config set-context $u@labflow --cluster=labflow --user=$u --kubeconfig=$u.conf
  kubectl config use-context $u@labflow --kubeconfig=$u.conf
done
kubectl get csr an binh
openssl x509 -in an.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn (ba máy ảo hoặc kind), cần thấy:</strong> mỗi vòng lặp <code>kubectl apply</code> báo <code>certificatesigningrequest.certificates.k8s.io/an created</code> (rồi <code>/binh created</code>); <code>certificate approve</code> báo <code>approved</code>; <code>kubectl get csr an binh</code> liệt kê hai dòng có cột SIGNERNAME là <code>kubernetes.io/kube-apiserver-client</code> và cột CONDITION là <code>Approved,Issued</code>; dòng cuối của <code>openssl</code> in chủ thể có <code>an</code> và <code>labflow-dev</code> và <code>notAfter</code> cách hôm nay khoảng 30 ngày. <strong>Đạt khi:</strong> hai CSR đều <code>Approved,Issued</code> và có hai tệp <code>an.conf</code>, <code>binh.conf</code>. Nếu CSR kẹt ở <code>Pending</code>: bạn chưa duyệt, hoặc người duyệt thiếu quyền <code>approve</code> trên signer (bài 5.3).</p></div>
<div class="callout warn"><p><strong>G2 — áp rbac.yaml rồi hỏi bằng thẻ của chính họ (máy làm việc, 10 phút).</strong> Không dùng <code>--as</code>: đây là phép kiểm "chứng chỉ → nhóm → binding" đi hết đường thật.</p></div>
<pre><code class="language-bash"># G2 — áp rbac.yaml của hồ sơ, rồi hỏi bằng kubeconfig CỦA CHÍNH HỌ (không dùng --as): ma trận 9 dòng. Chạy trong bash, không phải zsh (zsh không tách $2)
kubectl apply -f ~/labflow-cluster/moc5/hoso/tot/rbac.yaml
cd ~/labflow-cluster/moc5
hoi() { printf '%-6s %-40s ' "$1" "$2"; kubectl --kubeconfig "$1.conf" auth can-i $2 || true; }
hoi an   "create deployments -n labflow-dev"
hoi an   "delete pods -n labflow-dev"
hoi an   "get secrets -n labflow-dev"
hoi an   "create deployments -n labflow-prod"
hoi an   "list nodes"
hoi binh "list pods -n labflow-prod"
hoi binh "get nodes"
hoi binh "delete pods -n labflow-dev"
hoi binh "get secrets -n labflow-dev"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl apply</code> báo <code>created</code> cho hai namespace, các Role/RoleBinding/ClusterRole/ClusterRoleBinding, ServiceAccount; rồi chín dòng, mỗi dòng cuối là <code>yes</code> hoặc <code>no</code>, theo đúng thứ tự: yes, yes, no, no, no (năm dòng của <code>an</code>) rồi yes, yes, no, no (bốn dòng của <code>binh</code>). <strong>Đạt khi:</strong> chín dòng khớp cột MONG của <code>05-tot.txt</code> (ba dòng của <code>ci</code> không kiểm ở đây vì tài khoản dịch vụ cần token chứ không có kubeconfig chứng chỉ). Dòng nào lệch: đừng sửa kỳ vọng cho khớp — tìm binding gây ra.</p></div>
<div class="callout warn"><p><strong>G3 — mã hoá Secret + audit trên cp1, rồi nhìn vào etcd (cp1, 25–40 phút).</strong> Thứ tự có chủ đích: tạo một Secret CŨ <em>trước</em> khi bật mã hoá để thấy sự khác biệt. Bước sửa manifest bằng tay theo <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">bài 5.5, mục 10</a>; bản lưu của manifest nằm NGOÀI thư mục <code>manifests</code> vì kubelet đọc mọi tệp trong thư mục đó như một static pod.</p></div>
<pre><code class="language-bash"># G3 — (trên cp1) Secret CŨ trước, bật mã hoá + audit, rồi nhìn thẳng vào etcd
kubectl -n labflow-dev create secret generic db-url-cu --from-literal=url=postgres://labflow:thu@db:5432/labflow
sudo mkdir -p /etc/kubernetes/enc /var/log/kubernetes/audit
sudo cp ~/labflow-cluster/moc5/hoso/tot/audit-policy.yaml /etc/kubernetes/audit-policy.yaml
sudo cp ~/labflow-cluster/moc5/hoso/tot/enc-config.yaml /etc/kubernetes/enc/enc-config.yaml
KEY=$(head -c 32 /dev/urandom | base64)                      # khoá THẬT, chỉ nằm trên cp1
sudo sed -i "s|secret: .*|secret: $KEY|" /etc/kubernetes/enc/enc-config.yaml &amp;&amp; unset KEY
sudo chmod 600 /etc/kubernetes/enc/enc-config.yaml
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml ~/kube-apiserver.yaml.bak     # bản lưu NGOÀI thư mục manifests
# --- BƯỚC SỬA TAY: thêm 6 cờ + 3 volume vào kube-apiserver.yaml theo hoso/tot/kubeadm.yaml (xem bài 5.5, mục 10) ---
until pgrep -a kube-apiserver | grep -q -- --encryption-provider-config; do sleep 2; done
until kubectl get --raw=/readyz &gt;/dev/null 2&gt;&amp;1; do sleep 3; done; echo "apiserver đã trả lời"
kubectl -n labflow-dev create secret generic db-url --from-literal=url=postgres://labflow:thu@db:5432/labflow
ETCD="sudo etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key"
# nhìn 20 dòng hexdump đầu, rồi ĐẾM: dòng chứa tiền tố mã hoá và dòng chứa chữ "postgres" (grep -a: coi dữ liệu nhị phân là chữ)
look() { P=/registry/secrets/labflow-dev/$1; $ETCD get $P | hexdump -C | head -n 20; echo "prefix: $($ETCD get $P | grep -ac k8s:enc:aescbc:v1:key1)  postgres: $($ETCD get $P | grep -ac postgres)"; }
echo "== Secret MỚI (tạo sau khi bật mã hoá) — kỳ vọng: prefix ≥ 1, postgres 0"; look db-url
echo "== Secret CŨ (tạo trước) — chưa ghi lại nên vẫn là bản rõ — kỳ vọng: prefix 0, postgres ≥ 1"; look db-url-cu
kubectl get secrets -A -o json | kubectl replace -f -          # ghi lại mọi Secret để chúng được mã hoá
echo "== Secret CŨ, sau khi ghi lại — kỳ vọng: prefix ≥ 1, postgres 0"; look db-url-cu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>secret/db-url-cu created</code>; sau khi bạn sửa manifest, vòng <code>until</code> chờ vài chục giây đến vài phút rồi in <code>apiserver đã trả lời</code>; <code>secret/db-url created</code>. Mỗi khối là 20 dòng đầu của <code>hexdump -C</code> (320 byte) rồi một dòng <code>prefix: N  postgres: M</code> — hai con số đó mới là thứ để chấm, vì 320 byte có thể hết trước khi tới trường <code>data</code> của Secret: một đối tượng được lưu dạng protobuf, đầu tiên là đường dẫn khoá, rồi metadata (tên, namespace, <code>managedFields</code>), còn <code>data</code> nằm sau đó. Khối đầu (Secret MỚI): cột ký tự bên phải có <code>k8s:enc:aescbc:v1:key1</code> ngay sau đường dẫn khoá, rồi là byte vô nghĩa; dòng đếm in <code>prefix: 1  postgres: 0</code> (con số chính xác từ 1 trở lên tuỳ cách byte rơi vào các dòng — chỉ cần phân biệt 0 với khác 0). Khối thứ hai (Secret CŨ, chưa ghi lại nên vẫn là bản rõ): cột ký tự đọc được chữ — <code>k8s</code>, <code>Secret</code>, tên và namespace của Secret — và bộ đếm in <code>prefix: 0</code>, <code>postgres:</code> từ 1 trở lên, vì <code>postgres://labflow…</code> nằm dưới dạng byte thường (có thể nằm sau 20 dòng đầu; bộ đếm vẫn tìm thấy). Lệnh <code>kubectl replace</code> in một dòng <code>replaced</code> cho mỗi Secret của cụm; khối thứ ba (CŨ, sau khi ghi lại) giờ giống khối đầu — <code>prefix:</code> từ 1 trở lên, <code>postgres: 0</code>. <strong>Đạt khi:</strong> cả <code>db-url</code> lẫn <code>db-url-cu</code> in <code>postgres: 0</code> và <code>prefix:</code> ít nhất 1; khối duy nhất được phép còn <code>postgres</code> là khối CŨ trước khi ghi lại. Khoá thật chỉ nằm trên cp1 — hãy chép một BẢN SAO ra ngoài cụm cùng chỗ với snapshot etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>): mất khoá là mất toàn bộ Secret, snapshot mã hoá cũng không cứu được.</p></div>
<div class="callout warn"><p><strong>G4 — an làm một việc, bạn tìm lại nó (cp1 + máy làm việc, 15 phút).</strong> Hai lệnh đầu chạy bằng kubeconfig của <code>an</code>; <code>jq</code> chạy trên cp1 (đường dẫn log theo <code>kubeadm.yaml</code>); sau đó nhìn bảng hạn chứng chỉ.</p></div>
<pre><code class="language-bash"># G4 — an làm một việc, quản trị viên tìm lại việc đó trong audit log; rồi nhìn hạn chứng chỉ của cả hai nhóm (tìm bằng jq trên cp1)
cd ~/labflow-cluster/moc5
kubectl --kubeconfig an.conf -n labflow-dev create deployment web --image=nginx:1.27
kubectl --kubeconfig an.conf -n labflow-dev delete deployment web
sudo jq -c 'select(.verb=="delete" and .objectRef.resource=="deployments") | {ai:.user.username, doiTuong:.objectRef.name, ns:.objectRef.namespace, ma:.responseStatus.code, luc:.requestReceivedTimestamp}' /var/log/kubernetes/audit/audit.log | tail -n 3
sudo kubeadm certs check-expiration
openssl x509 -in an.crt -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>deployment.apps/web created</code> rồi <code>deployment.apps "web" deleted</code>; <code>jq</code> in một dòng JSON có <code>"ai":"an"</code>, <code>"doiTuong":"web"</code>, <code>"ns":"labflow-dev"</code>, một mã trạng thái 2xx và thời điểm UTC — nếu in nhiều dòng thì cũng có các lần xoá khác của cụm; <code>kubeadm certs check-expiration</code> in bảng chứng chỉ của kubeadm (admin.conf, apiserver, etcd…) với cột hạn và cột thời gian còn lại, KHÔNG có hàng nào tên <code>an</code> hay <code>binh</code>; dòng cuối <code>notAfter</code> của <code>an</code>. <strong>Đạt khi:</strong> bạn dán được dòng <code>jq</code> của việc xoá <code>web</code> vào README và giải thích vì sao bảng hạn kubeadm không chứa thẻ của <code>an</code>. Định dạng chính xác của bảng <code>check-expiration</code> và độ chi tiết của sự kiện audit phụ thuộc phiên bản — bạn ghi những gì thấy thật, bài không khẳng định từng chữ.</p></div>

<h3>10. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Mỗi dòng ✗ của 01 trả lời câu "nếu tôi cứ tin hồ sơ này thì điều gì xảy ra?". Hãy trả lời bằng lời của bạn trước. Với sự cố "an bị Forbidden", lần theo thứ tự của một yêu cầu: xác thực (chứng chỉ có hợp lệ không?) → phân quyền (có binding khớp không?) → ghi audit. Mỗi bước để lại dấu vết ở đâu?</p>
<p><strong>Bậc 2 (chỉ chỗ).</strong> Lỗi hồ sơ nằm ở sáu tệp: <code>kubeadm.yaml</code> (R01, R02), <code>audit-policy.yaml</code> (R03, R04), <code>enc-config.yaml</code> (R05, R06, R07), <code>rbac.yaml</code> (R08, R09, R10), <code>csr-an.yaml</code> (R11), <code>so-han.yaml</code> và <code>so-do-quyen.yaml</code> (R12, R13). Riêng R10 có hai tệp cùng tham gia: ma trận trong <code>so-do-quyen.yaml</code> là KỲ VỌNG, <code>rbac.yaml</code> là THỰC TẾ — hỏi xem bên nào sai.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Chạy <code>diff -r chay/cka-5-6-lab/tot chay/cka-5-6-lab/hong</code>: mỗi nhóm dòng khác nhau là một lỗi (riêng <code>csr-an.yaml</code> khác nhau ở cả chuỗi <code>request</code> dài — trường này là base64 nên không đưa thẳng vào <code>openssl</code> được; giải mã trước rồi mới đọc chủ thể: <code>grep '^  request:' csr-an.yaml | awk '{print &#36;2}' | base64 -d | openssl req -noout -subject</code> — <code>CN=</code> và <code>O=</code> in ra chính là thứ bộ ký sẽ ghi vào chứng chỉ; chạy trên tệp của bài này, <code>tot/</code> in <code>subject=CN=an, O=labflow-dev</code> còn <code>hong/</code> in <code>subject=CN=an, O=system:masters</code> — đó chính là lỗi). Với phép R11: một CSR xin <code>O=system:masters</code> mà bị duyệt sẽ đúc ra một thẻ vượt mọi RBAC (bài 5.1).</p>

<h3>11. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Kỳ thi CKA là thực hành trên dòng lệnh, 2 giờ, nhiều tác vụ trên cụm thật (theo trang chính thức của Linux Foundation, đọc ngày 08/12/2026, dựa trên Kubernetes v1.37). Đề cương hiện hành tách RBAC và chuẩn bị cụm thành mảng "Cluster Architecture, Installation &amp; Configuration"; còn audit hay mã hoá Secret không được ghi riêng — khoá vẫn dạy kỹ vì đó là việc thật của quản trị viên. Hai tác vụ dưới đây do bài tự soạn để luyện tay; thời gian gợi ý 6 và 8 phút.</p>
<p><strong>Tác vụ A (6 phút):</strong> "Tạo namespace <code>ke-toan</code>. Cho user <code>kt1</code> quyền chỉ ĐỌC pod (get, list, watch) trong namespace đó — không namespace khác, không Secret. Nộp <code>nop-a.yaml</code>." Lời giải bằng lệnh imperative, rồi kiểm:</p>
<pre><code class="language-bash">kubectl create namespace ke-toan
kubectl create role doc-pod -n ke-toan --verb=get,list,watch --resource=pods
kubectl create rolebinding doc-pod-kt1 -n ke-toan --role=doc-pod --user=kt1
kubectl auth can-i list pods -n ke-toan --as kt1
kubectl auth can-i list pods -n labflow-dev --as kt1
kubectl get role,rolebinding -n ke-toan -o yaml &gt; nop-a.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> ba lệnh <code>create</code> báo <code>namespace/ke-toan created</code>, <code>role.rbac.authorization.k8s.io/doc-pod created</code>, <code>rolebinding.rbac.authorization.k8s.io/doc-pod-kt1 created</code>; lệnh <code>can-i</code> đầu in <code>yes</code>, lệnh thứ hai in <code>no</code>. <strong>Đạt khi:</strong> <code>nop-a.yaml</code> qua bộ chấm bên dưới. (Tên ServiceAccount hay Group thay cho User là lỗi hay gặp lúc vội — bộ chấm có một bản sai đúng kiểu đó.)</p></div>
<p><strong>Tác vụ B (8 phút):</strong> "Sửa chính sách audit: không ghi <code>/healthz*</code>, <code>/livez*</code>, <code>/readyz*</code>; Secret ghi ở mức Metadata; mọi lệnh xoá Deployment ghi ở mức Request; mọi thứ khác ghi Metadata; bỏ giai đoạn RequestReceived. Nộp <code>nop-b.yaml</code>." Gợi ý: đặt luật hẹp trước, luật bắt-hết cuối cùng. Với chính sách audit đừng giả định apiserver tự nạp lại tệp khi nó đổi — hãy khởi động lại apiserver (bài 5.5) rồi gây một sự kiện và đọc log để chắc. Bộ chấm 07 chạy cả hai tác vụ trên ba bài nộp A và ba bài nộp B (một đúng, hai sai kiểu hay gặp):</p>
<div class="out">MÔ PHỎNG (không phải kube-apiserver thật) — chấm hai tác vụ luyện tập bằng bộ đánh giá RBAC / bộ khớp luật audit của lib.mjs

Tác vụ A (6 phút): kt1 chỉ đọc pod trong namespace ke-toan
  nop-a-dung           ✓ ĐẠT
  nop-a-sai-cluster    ✗ list pods -n labflow-dev (mong KHÔNG)
  nop-a-sai-chu-the    ✗ get pods -n ke-toan (mong CÓ); list pods -n ke-toan (mong CÓ); watch pods -n ke-toan (mong CÓ)

Tác vụ B (8 phút): chính sách audit — bỏ /readyz, Secret ở Metadata, delete Deployment ở Request, còn lại Metadata, bỏ RequestReceived
  nop-b-dung             ✓ ĐẠT
  nop-b-sai-thu-tu       ✗ GET /readyz: ra "Metadata", mong "None"; delete deployments: ra "Metadata", mong "Request"
  nop-b-thieu-bat-het    ✗ get pods: ra "(không luật nào khớp ⇒ không ghi)", mong "Metadata"</div>
<p>Bộ chấm là MÔ PHỎNG: nó đọc YAML bạn nộp và chạy lại bộ đánh giá RBAC / bộ khớp luật audit của bài, không phải kube-apiserver; quy tắc theo trang RBAC và trang audit của kubernetes.io. Trên kỳ thi thật người chấm là cụm thật.</p>

<h3>12. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead><tbody>
<tr><td>Đọc lỗi hồ sơ hong/</td><td>3</td><td>13 dòng ✗ (R01–R13), mỗi dòng có "triệu chứng" và "chỗ sửa" đúng: 11–13 dòng đúng = 3 điểm, 7–10 = 2, 3–6 = 1; kèm thứ tự ưu tiên có lý do (hộp bẫy ở mục 4)</td></tr>
<tr><td>Đọc audit và hạn</td><td>2</td><td>trả lời đúng ba câu của 02 và giải thích vì sao thẻ của an không có trong <code>check-expiration</code> (1 điểm mỗi ý)</td></tr>
<tr><td>Làm thật trên cụm</td><td>3</td><td>G1–G4 có bằng chứng: hai CSR <code>Approved,Issued</code>, chín dòng can-i khớp, tiền tố <code>k8s:enc:aescbc:v1:</code> trong etcd, dòng <code>jq</code> của việc xoá <code>web</code>; mỗi bằng chứng kèm lệnh đã dùng</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>A và B đều ĐẠT ở bộ chấm 07</td></tr>
<tr><td>README</td><td>1</td><td>ghi lệnh cho từng trường của hồ sơ nộp; không có khoá, mật khẩu, tệp <code>*.conf</code> hay <code>enc-config</code> thật trong repo; ghi rõ luật nào là quy ước đội</td></tr>
</tbody></table>

<h3>13. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<p>Bộ kiểm 01 đọc tệp; nó chưa bao giờ nói chuyện với một apiserver. Vì vậy cần biết nó bảo vệ bạn khỏi gì:</p>
<table><thead><tr><th>Loại sai</th><th>01 bắt được?</th><th>Cái gì bắt được</th></tr></thead><tbody>
<tr><td>Cờ trỏ tới tệp không được mount (R01)</td><td>có — vì so được hai chỗ trong cùng hồ sơ</td><td>kiểm tĩnh; nếu bạn mount đúng nhưng tệp trên host KHÔNG tồn tại thì chỉ cụm thật mới báo (static pod không lên)</td></tr>
<tr><td>Khoá sai độ dài (R06)</td><td>có</td><td>kiểm tĩnh; còn "khoá có đúng là khoá bản cũ đã dùng để mã hoá không" thì chỉ đọc etcd mới biết</td></tr>
<tr><td>Quyền mở quá rộng (R08, R09)</td><td>có, với những mẫu bộ kiểm biết</td><td>kiểm tĩnh + rà định kỳ bằng <code>jq</code> trên cụm thật (bài 5.4); tổ hợp quyền "nguy hiểm khi ghép" thì cần người đọc</td></tr>
<tr><td>Chứng chỉ thật sự sắp hết hạn trên cụm</td><td>KHÔNG — chỉ đọc "sổ" mà người ghi</td><td>cảnh báo đọc chứng chỉ thật (bài 5.2): <code>-checkend</code>, <code>check-expiration</code></td></tr>
<tr><td>Ai đó dùng thẻ bị lộ</td><td>KHÔNG</td><td>chỉ audit log + hạn ngắn + nhóm rút gọn; chứng chỉ client không có cách thu hồi gọn (bài 5.3)</td></tr>
<tr><td>apiserver khởi động được không</td><td>KHÔNG</td><td>G3: <code>kubectl get --raw=/readyz</code>, <code>crictl logs</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chuyện có thật ở cuongthai.com, cùng khuôn:</strong> ngày 18/08/2026 một lần dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl, nhưng engine Prisma là bản glibc) cho kết quả "build xanh, đẩy xanh, tráo xanh" — rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Bài học ghi lại ở đó: <strong>"build xanh không có nghĩa là ảnh chạy được"</strong> ⇒ thêm chốt kiểm trước khi đẩy. Hồ sơ ở đây y hệt: <strong>"hồ sơ qua 13 phép kiểm không có nghĩa là apiserver lên được"</strong> — kiểm tĩnh là chốt trước khi đẩy, còn G3 mới là lần chạy thử trên thứ thật.</p></div>
<p>Còn các cơ chế của chương này — cái nào chặn được kẻ xấu, cái nào không:</p>
<table><thead><tr><th>Tình huống</th><th>Cơ chế chặn được</th><th>Cơ chế KHÔNG chặn được</th></tr></thead><tbody>
<tr><td>Người có thẻ hợp lệ làm việc ngoài vai</td><td>RBAC hẹp theo namespace (R08–R10); audit ghi lại</td><td>RBAC không có luật "cấm" — chỉ cộng; ai bị gắn thừa binding thì cứ thế dùng</td></tr>
<tr><td>Thẻ bị lộ</td><td>hạn ngắn (30 ngày của CSR), nhóm rút gọn</td><td>không thu hồi được trước hạn; chỉ gỡ binding và chờ hết hạn</td></tr>
<tr><td>Ai đó đọc đĩa của node control plane / bản etcd</td><td>mã hoá Secret trong etcd (R05–R07)</td><td>khoá nằm cạnh apiserver trên cùng node; mã hoá bằng khoá cục bộ chỉ chặn người chỉ lấy được tệp etcd, không chặn người có root trên control plane (bài 5.5 mục KMS)</td></tr>
<tr><td>Log audit chứa bí mật</td><td>Secret ở mức Metadata (R03)</td><td>Request/RequestResponse trên ConfigMap hay CRD chứa bí mật vẫn ghi nội dung nếu luật của bạn cho phép</td></tr>
<tr><td>Người xin thẻ tự gắn nhóm đặc quyền</td><td>R11 + chỉ cho nhóm nhỏ quyền duyệt CSR (bài 5.4)</td><td>nếu người duyệt bấm duyệt mà không đọc chủ thể thì không gì cản</td></tr>
</tbody></table>
<p>Chứng chỉ hết hạn thì sao? Theo tài liệu kubeadm, chứng chỉ client do kubeadm sinh hết hạn sau một năm; quá hạn mà không ai gia hạn thì <code>kubectl</code> báo lỗi x509 (certificate has expired) và các thành phần không nói chuyện được với nhau — chuyện kinh điển của cụm tự dựng, kể ở mức định tính vì chưa có postmortem công khai nào đã kiểm nguồn để dẫn tên. Danh mục các sự cố Kubernetes công khai nằm ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa hồ sơ rồi mới sửa cụm (hoặc ngược lại).</strong> Sửa thẳng <code>kube-apiserver.yaml</code> trên cp1 cho cụm chạy lại, nhưng quên đưa thay đổi vào <code>kubeadm.yaml</code> trong Git: lần <code>kubeadm upgrade</code> sau có thể sinh lại manifest theo cấu hình cũ và âm thầm bỏ cờ audit/mã hoá. Ngược lại, sửa Git mà chưa áp lên cụm thì hồ sơ "xanh" nói dối về cụm. Quy trình tử tế: sửa trong Git → review → áp trong cửa sổ đã báo → chạy lại G3/G4 làm bằng chứng. (Cách <code>kubeadm upgrade</code> giữ cờ tuỳ chỉnh: kiểm trang kubeadm của phiên bản bạn dùng.)</p></div>

<h3>14. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com chạy trên MỘT VPS: Cloudflare → nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis), deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong tệp <code>.env</code> ở <code>/opt/…</code> trên VPS. Không có cụm, không có CSR, không có RBAC theo namespace: "ai vào được" gần như là "ai có đường vào VPS", và dấu vết "ai làm gì" chỉ là nhật ký của hệ điều hành — không có audit log riêng cho từng hành động. Đối chiếu từng việc của lab:</p>
<table><thead><tr><th>Việc của lab</th><th>Ở cuongthai.com tương đương gì</th></tr></thead><tbody>
<tr><td>Thẻ có hạn cho từng người (CSR 30 ngày)</td><td>quyền vào VPS và các token (registry ảnh, kho lưu trữ…) — nếu bạn không tự đặt hạn thì chúng không tự hết hạn; nên rà từng cái xem còn cần không</td></tr>
<tr><td>Hồ sơ kiểm chéo trước khi áp</td><td>cửa kiểm sau deploy (smoke-test) và chốt kiểm trước khi đẩy ảnh — sinh ra sau các sự cố 02/07/2026 và 18/08/2026</td></tr>
<tr><td>Khoá mã hoá không vào Git (R07)</td><td>tệp <code>.env</code> trên VPS nằm ngoài kho mã — cùng nguyên tắc; sự cố 10/10/2026 (chạy test với khoá R2 thật làm rác test nằm trên bucket production, tự gửi email báo cáo thật) là cái giá của việc khoá thật nằm sai chỗ</td></tr>
<tr><td>Audit: ai làm gì lúc nào</td><td>nhật ký hệ điều hành bằng <code>journalctl</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">lnx-10-3</a>); không có "ai" ngoài tên người dùng hệ điều hành, và không có thân yêu cầu</td></tr>
<tr><td>Xoay khoá có kế hoạch</td><td>xoay bí mật trên VPS mà không đá văng người dùng — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">deploy-4-5</a></td></tr>
</tbody></table>
<p><strong>Khi nào mới đáng dùng cơ chế của chương 5?</strong> Khi có nhiều người cần mức quyền KHÁC NHAU lên cùng một hệ thống (một người chỉ xem, một người triển khai, một dịch vụ CI), khi cần trả lời "ai đã làm việc này" với người ngoài đội (khách hàng, kiểm toán), hoặc khi bí mật phải được bảo vệ ngay cả với người chỉ có tệp sao lưu. Với một người vận hành một VPS thì Compose + <code>.env</code> + khoá SSH + script có nhật ký là đủ và dễ hiểu hơn; thêm cụm chỉ để có RBAC là mua bài toán mới để giải bài toán chưa có. Còn ở dự án khách hàng tự host Kubernetes (ví dụ ngân hàng, viễn thông — nói định tính), các thứ này không phải tuỳ chọn.</p>

<h3>15. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ nằm trong Git, đi qua review:</strong> cấu hình kubeadm, chính sách audit, EncryptionConfiguration (trừ khoá thật), manifest RBAC — sửa chúng là thay đổi control plane nên có change request, có người soát, có cửa sổ bảo trì.</li><li><strong>Cấp và thu hồi quyền theo ticket:</strong> mỗi người một thẻ riêng có hạn, không dùng chung <code>admin.conf</code>; offboarding gỡ binding VÀ chờ/thu hồi thẻ (bài 5.3). Quyền cluster-admin chỉ vài người, có lối vào khẩn cấp ghi lại, báo cáo sau 48 giờ (thiết kế của bài 5.4).</li><li><strong>Audit log ra khỏi node:</strong> đẩy sang nơi tập trung (bài khoá <a href="/courses/observability-monitoring">observability-monitoring</a>), vì log nằm trên chính node bị chiếm thì kẻ chiếm xoá được.</li><li><strong>Cảnh báo chứng chỉ sắp hết hạn</strong> đọc từ chứng chỉ thật, trước 30 ngày; lịch nâng cấp minor (mỗi bản được vá khoảng một năm) đồng thời là lịch gia hạn — nhưng không sống nhờ tác dụng phụ đó.</li><li><strong>Khoá mã hoá có hai bản:</strong> một trên control plane, một cất ngoài cụm cùng nơi với snapshot etcd; diễn tập khôi phục có cả bước giải mã Secret.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo CA của control plane và việc ghi audit ở phía họ; nhưng ai được vào (ánh xạ danh tính của nhà cung cấp sang RBAC), quyền trong cụm và chính sách riêng của đội vẫn là việc của bạn.</li></ul>
<p><strong>Intern DevOps tuần đầu sẽ gặp cái này thế nào?</strong> Hiếm khi bạn được động vào control plane. Việc thật của tuần đầu thường là: đọc hồ sơ như thế này và chạy bộ kiểm (đọc quyền, không ghi); xin quyền chỉ-đọc kiểu <code>binh</code> trên cụm nháp; dùng <code>kubectl auth can-i</code> để tự kiểm quyền của mình thay vì hỏi người khác; đọc audit hoặc log để trả lời "ai đổi cái này" cho mentor; và xin thẻ mới trước khi thẻ cũ hết hạn. Một người mới biết hỏi "thẻ của em hết hạn khi nào, ai cấp lại?" đã hơn khối người biết gõ lệnh.</p>

<h3>16. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher):</strong> "Tạo một người dùng mới cho cụm Kubernetes thế nào?" <em>Trả lời mẫu:</em> Kubernetes không có đối tượng User; người dùng sinh khoá riêng và CSR có <code>CN</code> là tên và <code>O</code> là nhóm, gửi CertificateSigningRequest với signer <code>kubernetes.io/kube-apiserver-client</code>, quản trị viên duyệt, người dùng lấy chứng chỉ ghép vào kubeconfig; quyền cấp riêng bằng Role/RoleBinding. <em>Đào sâu:</em> "Vì sao không có lệnh <code>kubectl create user</code>?" — danh tính do bên ngoài (chứng chỉ, OIDC) xác nhận; Kubernetes chỉ tin chủ thể trong thẻ. <em>Lỗi hay gặp:</em> nghĩ rằng tạo xong chứng chỉ là có quyền; không nói đến bước gắn quyền; quên hạn của chứng chỉ.</p>
<p><strong>Câu 2 (fresher):</strong> "Làm sao biết một người đang có đúng quyền, không thừa không thiếu?" <em>Trả lời mẫu:</em> viết ma trận kỳ vọng (ai làm được gì, kể cả những việc phải BỊ chặn) rồi chạy <code>kubectl auth can-i</code> bằng kubeconfig của chính người đó; dùng <code>--as</code> chỉ khi không có thẻ, và nhớ <code>--as-group</code>. <em>Đào sâu:</em> "Vì sao phải kiểm cả những dòng 'không'?" — RBAC chỉ cộng quyền, quyền thừa chỉ lộ khi bạn hỏi thử việc không nên làm được. <em>Lỗi hay gặp:</em> chỉ kiểm các việc người đó cần làm.</p>
<p><strong>Câu 3 (1–2 năm):</strong> "Chính sách audit nên ghi Secret ở mức nào, và thứ tự luật quan trọng thế nào?" <em>Trả lời mẫu:</em> Secret chỉ ở mức Metadata vì Request hoặc RequestResponse chép nội dung bí mật vào tệp log; luật được xét từ trên xuống, luật khớp đầu tiên quyết định mức, nên luật hẹp (Secret, RBAC) phải đứng trước luật bắt-hết; thiếu luật bắt-hết thì yêu cầu không khớp luật nào sẽ không được ghi. <em>Đào sâu:</em> "Nếu luật Metadata cho mọi thứ đứng đầu danh sách?" — mọi luật dưới nó vô hiệu, bạn mất thân yêu cầu của thay đổi RBAC. <em>Lỗi hay gặp:</em> bật RequestResponse cho mọi thứ "cho chắc" rồi lộ bí mật và đầy đĩa.</p>
<p><strong>Câu 4 (3+ năm):</strong> "Thiết kế vòng đời danh tính, khoá và dấu vết cho cụm tự host của một khách hàng ngân hàng." <em>Trả lời mẫu:</em> danh tính người qua nhà cung cấp danh tính của công ty (OIDC) thay vì phát chứng chỉ thủ công cho mọi người, chứng chỉ ngắn hạn cho trường hợp còn lại; RBAC theo nhóm và theo namespace, cluster-admin tối thiểu với lối vào khẩn cấp có hạn và báo cáo; audit đẩy ra nơi tập trung có bất biến; Secret mã hoá trong etcd bằng KMS để khoá không nằm cạnh dữ liệu; khoá nằm trong diễn tập khôi phục; hồ sơ nằm trong Git với kiểm tự động như bộ 01 và cảnh báo hạn từ chứng chỉ thật. <em>Đào sâu:</em> "Mất khoá mã hoá thì sao? Mất CA thì sao?" — mất khoá là mất đọc mọi Secret dù còn snapshot; mất CA thì phải cấp lại toàn bộ thẻ (bài 5.1, 4.5). <em>Lỗi hay gặp:</em> chỉ nói công cụ, không nói quy trình thu hồi và diễn tập.</p>

<h3>17. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép R14 vào 01: "mọi ClusterRoleBinding nhắm vào nhóm có tiền tố <code>system:</code> phải nằm trong danh sách cho phép" — viết cả hồ sơ tốt và hỏng để chứng minh phép kiểm bắt được.</li><li>Viết phép kiểm R15 đọc <code>so-han.yaml</code> và so với <code>ngayHienTai</code> THẬT (<code>new Date()</code>) thay vì ngày cố định; vì sao chạy hồ sơ cũ hai tháng sau sẽ ra ✗ — và đó là điều bạn muốn?</li><li>Thay chứng chỉ của an bằng đăng nhập OIDC (xem bài 5.3 mục "cách khác"): mục nào của hồ sơ biến mất, mục nào phải thêm (gợi ý: sổ hạn và R11 đổi hẳn)?</li><li>Viết luật audit ghi thân yêu cầu của <code>patch</code> trên Node nhưng loại <code>kubelet</code> ra — kiểm bằng cách thêm ca thử vào <code>chonMuc</code>.</li></ul>

<h3>🛠 Mốc dự án 5 — kubeconfig cho hai người, audit log và mã hoá Secret</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–4). Mốc 4 chứng minh bạn cứu được cụm; mốc 5 chứng minh bạn <em>giao</em> được cụm cho người khác mà vẫn biết ai làm gì và bí mật không nằm trần trong etcd.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc5/</code> trong Git gồm: <code>hoso/tot/</code> (bảy tệp hồ sơ của CỤM CỦA BẠN: <code>kubeadm.yaml</code>, <code>audit-policy.yaml</code>, <code>enc-config.yaml</code> với khoá MẪU, <code>rbac.yaml</code>, <code>so-do-quyen.yaml</code>, <code>csr-an.yaml</code>, <code>so-han.yaml</code>), <code>ho-so-moc5.yaml</code> (số đo thật), <code>docs/kiem-ho-so.txt</code> (output 01 trên hồ sơ của bạn, 0 lỗi), <code>docs/can-i.txt</code> (chín dòng G2), <code>docs/etcd-mahoa.txt</code> (khối hexdump SAU khi mã hoá — tuyệt đối không dán khối bản rõ), <code>docs/audit-an.txt</code> (dòng <code>jq</code> của G4), <code>docs/cham-moc5.txt</code> và <code>README.md</code>.</li>
<li><code>node 01-kiem-ho-so.mjs hoso/tot</code> in 0 lỗi TRƯỚC khi bạn áp lên cụm (bạn có thể sửa số phép kiểm hay thêm phép của riêng bạn, miễn README giải thích).</li>
<li>Hai người dùng <code>an</code> và <code>binh</code> có CSR <code>Approved,Issued</code> (signer đúng, hạn ≤ 30 ngày), kubeconfig riêng, chín dòng <code>can-i</code> khớp ma trận; <code>so-han.yaml</code> có lịch cấp lại cho cả hai.</li>
<li>Secret trong etcd có tiền tố <code>k8s:enc:aescbc:v1:</code>, KỂ CẢ Secret tạo trước khi bật mã hoá (đã ghi lại bằng <code>kubectl replace</code>); khoá thật được cất một bản NGOÀI cụm và không nằm trong Git.</li>
<li>Audit log có sự kiện của một hành động do <code>an</code> thực hiện, tìm lại được bằng <code>jq</code>; chính sách audit của bạn qua R03 và R04.</li>
<li><code>node 06-cham-moc5.mjs ho-so-moc5.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — đừng điền số cho đẹp; nếu một mục không làm được, ghi lý do trong README.</li>
<li>README liệt kê lệnh đã cho ra từng trường của <code>ho-so-moc5.yaml</code>, một đoạn "điều gì ngoài kế hoạch đã xảy ra", và trường <code>deTai</code> với mã đề tài (a–e) cùng một dòng theo bảng dưới.</li>
<li>Repo có tag <code>moc-5</code>; <code>.gitignore</code> loại <code>*.key</code>, <code>*.conf</code>, <code>*.crt</code>, <code>*.csr</code> và mọi tệp <code>enc-config</code> chứa khoá thật; <code>git ls-files</code> không có khoá riêng hay kubeconfig.</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Xoay khoá mã hoá một vòng theo bài 5.5 (thêm khoá thứ hai → đưa lên đầu → ghi lại mọi Secret → bỏ khoá cũ) và ghi lại từng trạng thái của <code>enc-config.yaml</code> cùng kết quả đọc etcd sau mỗi bước.</li><li>Cấp lại thẻ của <code>an</code> TRƯỚC khi nó hết hạn bằng một CSR mới, và chứng minh thẻ cũ vẫn dùng được cho tới hạn (Kubernetes không thu hồi chứng chỉ client).</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Mỗi thành viên nhóm là một "an" hay "binh"? Bảng ba dòng: ai được xoá namespace, ai chỉ xem, ai được duyệt CSR — và vì sao không ai dùng chung <code>admin.conf</code></td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Chương 5 là chương nặng của đề tài này: thêm ít nhất ba phép kiểm quy ước riêng (R14…), kế hoạch xoay khoá theo quý, và vì sao audit của bạn đủ để một người ngoài đội dựng lại một vụ "ai đổi quyền"</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Đổi hai namespace thành namespace của hai đội; thêm vào ma trận các dòng "đội A không đọc được gì của đội B" (chương 8 dạy quota và NetworkPolicy; tạm hiểu: hạn mức tài nguyên và luật chặn kết nối giữa pod)</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Thêm một người thứ ba <code>ml</code> chỉ được tạo Job trong một namespace; ghi rõ vì sao người đó KHÔNG được sửa nhãn hay taint của Node (chương 7 dạy taint)</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: ai là người dùng của cụm của bạn, họ cần quyền khác nhau ở đâu, và bí mật nào trong đề tài cần nằm trong Secret mã hoá</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-ho-so.mjs</code> trên hồ sơ của bạn in 0 lỗi trước khi áp lên cụm.</li><li>Hai CSR <code>Approved,Issued</code>; chín dòng <code>can-i</code> bằng kubeconfig riêng khớp ma trận; Secret cũ lẫn mới có tiền tố mã hoá trong etcd; một dòng <code>jq</code> truy ra hành động của <code>an</code>.</li><li><code>06-cham-moc5.mjs</code> in <code>Điểm: 10/10</code> và README ghi lệnh cho từng trường.</li><li>Repo có tag <code>moc-5</code>; không khoá riêng, kubeconfig hay <code>enc-config</code> thật nào nằm trong Git.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-5</code></li><li>tệp <code>docs/kiem-ho-so.txt</code> và dòng cuối của <code>docs/cham-moc5.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp bạn phải điền:</p>
<pre><code class="language-yaml"># HỒ SƠ MẪU do bài tự đặt (không phải số đo thật): dạng tệp bạn phải điền cho Mốc 5. Mọi con số của bạn phải đến từ lệnh bạn đã chạy trên cụm của mình.
deTai: a                       # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: hoso/tot
  loiKiemChieo: 0              # dòng cuối "→ N lỗi / 13 phép kiểm" của 01-kiem-ho-so.mjs trên hồ sơ CỦA BẠN
nguoiDung:
  - { ten: an,   signer: kubernetes.io/kube-apiserver-client, expirationSeconds: 2592000, trangThaiCsr: Approved, kubeconfigNhung: true }
  - { ten: binh, signer: kubernetes.io/kube-apiserver-client, expirationSeconds: 2592000, trangThaiCsr: Approved, kubeconfigNhung: true }
quyen:                         # kết quả "kubectl --kubeconfig &lt;của người đó&gt; auth can-i …" thật
  - { ai: an,   lenh: "create deployments -n labflow-dev",  ketQua: "yes" }
  - { ai: an,   lenh: "get secrets -n labflow-dev",         ketQua: "no" }
  - { ai: an,   lenh: "create deployments -n labflow-prod", ketQua: "no" }
  - { ai: binh, lenh: "list pods -n labflow-prod",          ketQua: "yes" }
  - { ai: binh, lenh: "delete pods -n labflow-dev",         ketQua: "no" }
  - { ai: binh, lenh: "get nodes",                          ketQua: "yes" }
audit:
  chinhSach: hoso/tot/audit-policy.yaml
  suKienTimDuoc: { ai: an, hanhDong: delete, doiTuong: deployments/web, luc: "2026-12-12T08:41:10Z", maSo: 200 }   # từ jq trên audit.log THẬT của cụm bạn
maHoa:
  tienToTrongEtcd: "k8s:enc:aescbc:v1:key1"     # tiền tố thấy được khi etcdctl get /registry/secrets/… | hexdump -C
  maHoaLai: true                                 # đã chạy: kubectl get secrets -A -o json | kubectl replace -f -
  khoaNamNgoaiGit: true
han:
  ghiLichCapLaiChoCsr: true
trongGit:
  khoaRieng: false             # có tệp *.key, enc-config chứa khoá thật, *.conf chứa client-key-data trong repo không?
  encConfigThat: false
readme:
  lenhChoTungTruong: true</code></pre>
<p>Bộ chấm 06 là MÔ PHỎNG: nó đọc hồ sơ nộp và áp rubric của bài (năm nhóm × 2 điểm, kèm trần điểm khi lộ khoá) — không phải rubric của Kubernetes hay của Linux Foundation. Chạy trên hồ sơ mẫu và trên hồ sơ lỗi mẫu; sau đó bạn chạy trên hồ sơ của mình:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: chay/cka-5-6-lab/ho-so-moc5-mau.yaml
✓ 1 Hồ sơ trong Git qua 13 phép kiểm chéo: 2/2
✓ 2 CSR + kubeconfig cho hai người: 2/2
✓ 3 Bằng chứng quyền từ kubeconfig của chính họ: 2/2
✓ 4 Tìm được một hành động trong audit log thật: 2/2
✓ 5 Secret thật sự được mã hoá trong etcd: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: chay/cka-5-6-lab/ho-so-moc5-loi.yaml
✗ 1 Hồ sơ trong Git qua 13 phép kiểm chéo: 0/2 ← 4 lỗi chưa sửa (cần 0)
✗ 2 CSR + kubeconfig cho hai người: 0/2 ← an: signer kubernetes.io/legacy-unknown, expirationSeconds 31536000 ngoài 600…2592000; binh: CSR Pending, kubeconfig chưa nhúng chứng chỉ
✗ 3 Bằng chứng quyền từ kubeconfig của chính họ: 0/2 ← mới 3 dòng (cần ≥ 6); 3 dòng yes, 0 dòng no (cần ≥ 3 mỗi loại — quyền không chỉ là "làm được", mà còn "bị chặn"); an đọc được Secret — vi phạm hợp đồng quyền
✗ 4 Tìm được một hành động trong audit log thật: 1/2 ← sự kiện thiếu: luc, maSo
✗ 5 Secret thật sự được mã hoá trong etcd: 0/2 ← etcd chưa thấy tiền tố k8s:enc:aescbc:v1: — Secret vẫn là bản rõ; chưa mã hoá lại Secret cũ; khoá chưa được cất ngoài Git
⛔ khoá riêng/enc-config thật nằm trong repo
⛔ chưa ghi lịch cấp lại chứng chỉ CSR (hạn 30 ngày sẽ tự chết)
⛔ README chưa ghi lệnh cho từng trường
→ rò rỉ khoá: điểm bị chặn trần 5 cho tới khi xoay khoá và dọn lịch sử Git
Điểm: 0/10</div>
<p>Gói nộp (chạy trong <code>labflow-cluster/moc5</code>; thay <code>&lt;đường dẫn&gt;</code> bằng nơi bạn lưu bài):</p>
<pre><code class="language-bash">node &lt;đường dẫn&gt;/chay/cka-5-6-lab/01-kiem-ho-so.mjs hoso/tot | tee docs/kiem-ho-so.txt
node &lt;đường dẫn&gt;/chay/cka-5-6-lab/06-cham-moc5.mjs ho-so-moc5.yaml | tee docs/cham-moc5.txt
git ls-files | grep -E '&#92;.(key|conf|crt|csr)$' &amp;&amp; echo "CÓ TỆP BÍ MẬT TRONG GIT" || echo "sạch"
git tag moc-5</code></pre>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>(1) Mười ba lỗi của hong/</strong> — mỗi dòng: tệp và trường, triệu chứng nếu tin hồ sơ, cách sửa.</p>
<table><thead><tr><th>Phép</th><th>Tệp / trường</th><th>Triệu chứng trên cụm</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>R01</td><td>kubeadm.yaml / <code>audit-policy-file</code></td><td>cờ trỏ <code>/etc/kubernetes/policies/…</code> nhưng không volume nào chứa đường dẫn đó: apiserver không đọc được chính sách, static pod chết lặp</td><td>đưa lại <code>/etc/kubernetes/audit-policy.yaml</code> (khớp volume <code>audit-policy</code>) hoặc thêm volume cho đường dẫn mới</td></tr>
<tr><td>R02</td><td>kubeadm.yaml / volume <code>audit-log</code></td><td><code>readOnly: true</code>: apiserver không ghi được log audit</td><td><code>readOnly: false</code></td></tr>
<tr><td>R03</td><td>audit-policy.yaml / luật 2b</td><td>luật <code>Request</code> cho <code>secrets</code> đứng trước luật Metadata: create/update/patch Secret ghi cả nội dung vào log</td><td>bỏ <code>secrets</code> khỏi luật 2b hoặc đưa luật Metadata của Secret lên trước</td></tr>
<tr><td>R04</td><td>audit-policy.yaml / luật RBAC</td><td>mức Metadata: không biết binding mới cấp cho ai (xem câu 3 của 02)</td><td>về <code>RequestResponse</code> (hoặc tối thiểu <code>Request</code>)</td></tr>
<tr><td>R05</td><td>enc-config.yaml / thứ tự provider</td><td><code>identity</code> đứng đầu: Secret mới ghi bản rõ dù có <code>aescbc</code> phía sau</td><td>đưa <code>aescbc</code> lên đầu, <code>identity</code> cuối</td></tr>
<tr><td>R06</td><td>enc-config.yaml / <code>key1</code></td><td>khoá 20 byte (AES chỉ nhận 16/24/32): apiserver từ chối cấu hình</td><td>khoá 32 byte từ <code>head -c 32 /dev/urandom | base64</code></td></tr>
<tr><td>R07</td><td>enc-config.yaml / <code>key2</code></td><td>khoá "trông như thật" nằm trong Git</td><td>nếu là khoá thật: xoay ngay, dọn lịch sử; Git chỉ giữ khoá mẫu</td></tr>
<tr><td>R08</td><td>rbac.yaml / ClusterRoleBinding <code>tien-loi</code></td><td>nhóm <code>labflow-tam</code> là cluster-admin: một thẻ có <code>O=labflow-tam</code> làm được mọi thứ</td><td>xoá binding; nếu cần quyền tạm thì dùng lối vào khẩn cấp có hạn (R13)</td></tr>
<tr><td>R09</td><td>rbac.yaml / Role <code>tam-thoi</code></td><td><code>apiGroups/resources/verbs: ["*"]</code>: kể cả Secret</td><td>liệt kê tường minh tài nguyên và động từ cần</td></tr>
<tr><td>R10</td><td>rbac.yaml / RoleBinding <code>labflow-dev-nhan-vien</code></td><td>tên nhóm <code>labflow-devs</code> (thừa s): <code>an</code> mất mọi quyền ở <code>labflow-dev</code> — hai dòng ma trận lệch</td><td>sửa thành <code>labflow-dev</code> đúng với trường O của chứng chỉ</td></tr>
<tr><td>R11</td><td>csr-an.yaml / chủ thể trong <code>request</code></td><td><code>O=system:masters</code>: nếu người duyệt không đọc, thẻ của an vượt mọi RBAC</td><td>từ chối CSR; tạo lại với <code>O=labflow-dev</code></td></tr>
<tr><td>R12</td><td>so-han.yaml / apiserver</td><td>chứng chỉ apiserver còn 12 ngày (&lt; 30): hết hạn thì kubectl báo x509 cho mọi người</td><td><code>kubeadm certs renew apiserver</code> rồi khởi động lại static pod (bài 5.2); ghi lại ngày mới</td></tr>
<tr><td>R13</td><td>so-do-quyen.yaml / <code>breakGlass.hanPhut</code></td><td>lối vào khẩn cấp 480 phút: thẻ đặc quyền sống cả ca làm việc</td><td><code>hanPhut: 60</code></td></tr>
</tbody></table>
<p><strong>(2) Sự cố "an bị Forbidden":</strong> minh xoá RoleBinding <code>labflow-dev-nhan-vien</code> lúc 08:41:10Z (200) — lần thử của CI lúc 08:12:41Z bị 403 nên không đổi gì; hai lần Forbidden của an lúc 08:55 và 08:56 là hệ quả (mất binding của nhóm labflow-dev), còn lần đọc Secret lúc 09:02 vốn đã bị chặn từ đầu; minh tạo lại lúc 09:20:15Z với đúng nhóm <code>labflow-dev</code> và Role <code>nhan-vien-dev</code> (thấy được nhờ mức RequestResponse của <code>tot/</code>); an tạo Deployment lại được lúc 09:21:48Z. Chính sách <code>hong/</code> chỉ cho biết "có một RoleBinding được tạo".</p>
<p><strong>(3) Hạn chứng chỉ:</strong> thẻ của <code>an</code> và <code>binh</code> không nằm trong <code>check-expiration</code> vì chúng ký qua CSR và sống trong kubeconfig của người dùng, không nằm trong <code>/etc/kubernetes</code>; cách phòng là cột "nguồn" và "lịch cấp lại" trong sổ hạn (R12).</p>
<p><strong>(4) Tác vụ B</strong> — một lời giải đúng (cũng là <code>de-thi/nop-b-dung.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  - level: None
    nonResourceURLs: ["/healthz*", "/livez*", "/readyz*"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets"]
  - level: Request
    verbs: ["delete"]
    resources:
      - group: "apps"
        resources: ["deployments"]
  - level: Metadata</code></pre>
<p><strong>(5) Nếu G3 làm apiserver không lên:</strong> chẩn đoán theo thứ tự rẻ → đắt (chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>); các lệnh dưới đây chạy trên cp1:</p>
<pre><code class="language-bash">sudo crictl ps -a --name kube-apiserver          # có container nào Exited/CrashLoop không
sudo crictl logs "$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)" 2&gt;&amp;1 | tail -n 20
sudo journalctl -u kubelet --since "10 min ago" | grep -i apiserver | tail -n 10
sudo cp ~/kube-apiserver.yaml.bak /etc/kubernetes/manifests/kube-apiserver.yaml   # quay về bản trước khi sửa</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>crictl ps -a</code> liệt kê container kube-apiserver với trạng thái Exited và số lần chạy tăng dần; <code>crictl logs</code> in vài dòng cuối nói lý do (thường là không mở được tệp cấu hình hoặc cấu hình mã hoá không hợp lệ); sau khi chép lại bản lưu, vài chục giây sau <code>kubectl get --raw=/readyz</code> in <code>ok</code>. <strong>Đạt khi:</strong> bạn khôi phục được API trong vài phút và ghi nguyên nhân thật vào README.</p></div>

<h3>18. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Bài 5.7 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-7-quiz">kiểm tra chương 5</a>): tám câu tình huống dựa đúng những thứ bạn vừa làm.</li><li>Chương 6 — mạng của cụm: sau khi biết AI vào được cụm, đến lúc biết pod nói chuyện với nhau thế nào (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">bài 6.1</a>).</li><li>Chương 10 — gỡ lỗi cụm: khi apiserver không lên vì một cờ hay một tệp (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">bài 10.3</a>).</li><li>Chương 11 — admission: lớp kiểm tra thứ ba sau xác thực và phân quyền (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">bài 11.3</a>); bảo mật cụm đi sâu hơn ở <a href="/courses/cloud-container-security">cloud-container-security</a> (sẽ học); RBAC trong ứng dụng web (không phải trong cụm) ở bài <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">auth-9-2</a> của khoá authentication.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>node chay/cka-5-6-lab/01-kiem-ho-so.mjs chay/cka-5-6-lab/hong</code> và chọn MỘT dòng ✗ thuộc nhóm "mở cửa cho kẻ khác" (R08 hoặc R09); viết trong hai câu hậu quả nếu nó lên cụm thật.</li><li>Chép <code>cp -r chay/cka-5-6-lab/hong tmp/hong-sua</code>, sửa đúng chỗ đó trong bản sao (không sửa thư mục gốc), chạy lại 01 trên <code>tmp/hong-sua</code> và xác nhận số lỗi giảm đúng một.</li><li>Chạy <code>node chay/cka-5-6-lab/03-pki-han.mjs</code>; thay hằng số tuổi của <code>binh</code> (5 ngày) bằng 27 ngày và chạy lại: dòng của binh phải đổi trạng thái.</li><li>Mở <code>chay/cka-5-6-lab/audit-lab.jsonl</code>, tự viết một câu <code>jq</code> in ra mọi sự kiện bị <code>403</code> của <code>an</code>, rồi so với câu 2 của 02.</li></ol><p><strong>Đạt khi:</strong> bước 2 in <code>→ 12 lỗi / 13 phép kiểm</code>; bước 3 in <code>⚠ dưới ngưỡng 7 ngày</code> cho dòng của binh; bước 4 in đúng ba sự kiện 403 của an (hai lần tạo Deployment và một lần đọc Secret).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">dossier / hồ sơ (bộ tệp cấu hình)</span><span class="v">bảy tệp trong Git mô tả ai vào cụm, làm được gì và để lại dấu vết gì</span></div><div class="kv"><span class="k">cross-check (kiểm chéo)</span><span class="v">so các tệp với nhau thay vì kiểm từng tệp riêng</span></div><div class="kv"><span class="k">CSR — CertificateSigningRequest (đơn xin chứng chỉ)</span><span class="v">đối tượng Kubernetes mang yêu cầu ký chứng chỉ; duyệt rồi mới được ký</span></div><div class="kv"><span class="k">audit policy (chính sách audit)</span><span class="v">danh sách luật quyết định ghi yêu cầu nào ở mức nào; luật khớp đầu tiên thắng</span></div><div class="kv"><span class="k">EncryptionConfiguration (cấu hình mã hoá dữ liệu lưu)</span><span class="v">tệp chọn provider và khoá để mã hoá Secret trong etcd</span></div><div class="kv"><span class="k">first-match (khớp đầu tiên)</span><span class="v">quy tắc duyệt luật từ trên xuống và dừng ở luật đầu tiên khớp</span></div><div class="kv"><span class="k">break-glass (lối vào khẩn cấp)</span><span class="v">quyền cao có hạn ngắn, có người duyệt và báo cáo sau</span></div><div class="kv"><span class="k">static analysis (kiểm tĩnh)</span><span class="v">kiểm trên tệp mà không chạy hệ thống thật — rẻ, nhưng không thay được chạy thử</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hồ sơ truy cập và bảo mật là bảy tệp phải khớp NHAU: cờ ↔ volume, nhóm trong chứng chỉ ↔ nhóm trong binding, ma trận kỳ vọng ↔ quyền thật.</li><li>Phép kiểm nào cũng ghi nguồn: luật của tài liệu hay quy ước của đội — đội được chọn khác, nhưng phải có quy ước và có thứ kiểm nó.</li><li>Xếp lỗi theo hậu quả: mở cửa và lộ bí mật trước, sập cụm kế tiếp, mù khi điều tra sau.</li><li>Audit ghi cả yêu cầu bị từ chối; tách theo mã trạng thái trước khi tách theo người, và chính sách quyết định bạn có thân yêu cầu để trả lời "đã cấp cho ai" hay không.</li><li>Chứng chỉ có hai kiểu người lo: kubeadm gia hạn chứng chỉ của kubeadm, còn thẻ ký qua CSR của người dùng phải được cấp lại chủ động — sổ hạn cần cột "nguồn".</li><li>Kiểm tĩnh là chốt trước khi áp; chỉ chạy thật (G3, G4) mới chứng minh apiserver lên và Secret trong etcd thật sự được mã hoá.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Certificate Signing Requests — kubernetes.io</span><span class="lc-sub">Trang chính thức về CSR: signer, usages, expirationSeconds và cách duyệt — nền của bước G1.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">Auditing — kubernetes.io</span><span class="lc-sub">Bốn mức audit, giai đoạn yêu cầu, luật khớp đầu tiên và các cờ ghi log — nền của R01–R04 và G4.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest — kubernetes.io</span><span class="lc-sub">Provider, thứ tự, xoay khoá và cách kiểm trong etcd — nền của R05–R07 và G3.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener"><span class="lc-ico">🗝</span><span class="lc-body"><span class="lc-title">Certificate Management with kubeadm — kubernetes.io</span><span class="lc-sub">check-expiration, renew và chứng chỉ do kubeadm quản lý — nền của R12 và mục 7.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🧯</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">Danh mục sự cố Kubernetes công khai; đọc để thấy lỗi cấu hình và chứng chỉ hỏng ngoài đời trông thế nào.</span></span></a>
</div>
`,
    },
    {
      title: "5.7 — Chapter 5 quiz (8 questions)|||5.7 — Kiểm tra Chương 5 (8 câu)",
      slug: "cka-5-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 5: system:masters và binding bị xoá, gia hạn chứng chỉ rồi khởi động lại, kubelet lỡ cửa sổ xoay, duyệt CSR, --as và --as-group, ClusterRole gộp, luật audit khớp đầu tiên và thứ tự provider mã hoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.7 · Quiz</span>
<h2>Check what stuck: eight questions on certificates, permissions, audit and encrypting Secrets</h2>
<p class="lead">Eight scenario questions that follow chapter 5 in order: what still works when the cluster-admin binding is deleted (5.1), what to do after renewing certificates and how to rescue a node that slept too long (5.2), approving a CSR and testing rights with <code>--as</code> (5.3), aggregated ClusterRoles (5.4), the first-match audit rule and the order of encryption providers (5.5). You have just done the lab and Milestone 5 (5.6); this quiz re-checks the whole chapter before you move on to chapter 6. Answer from memory first, then read the explanation of all eight, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 2 (renewing without restarting, so the cluster still dies on the expiry day) and question 7 (a broad audit rule above the Secret rule, so passwords are copied straight into the log). The questions need no cluster; only the practice at the bottom does (the three machines of lab <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why <code>super-admin.conf</code> (group <code>system:masters</code>) still works when the ClusterRoleBinding of <code>admin.conf</code> is deleted, and why that file must be kept away (5.1).</li>
<li>I can tell why <code>check-expiration</code> can show 364d while the cluster still dies, and the four manual renewal steps: back up, renew, restart the static pods, copy <code>admin.conf</code> and check with <code>openssl s_client</code> (5.2).</li>
<li>I know the kubelet rotates only while it runs and can reach the apiserver, and how to rescue an expired worker: delete the node, <code>kubeadm reset</code>, a new token, <code>kubeadm join</code> (5.2).</li>
<li>I can read the subject of a CSR (CN is the name, O is the group), I know the approver answers for every character, and I know why <code>--as</code> needs <code>--as-group</code> (5.3).</li>
<li>I can explain why hand-written rules of an aggregated ClusterRole vanish, and why a one-letter label mistake means the piece is not selected (5.4).</li>
<li>I remember that the first matching audit rule wins, Secrets stay at Metadata level, and the first provider of an EncryptionConfiguration is the one that writes (5.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I saw a green result, so I am done".</strong> Many questions share one root: what you see is not what is really happening. <code>check-expiration</code> reads the file on disk, not the process (question 2); <code>auth can-i --as an</code> impersonates a name, not the whole card of an (question 5); a "specific" audit rule below a broad one is never reached (question 7); naming <code>aescbc</code> in the file while <code>identity</code> comes first leaves new Secrets in clear text (question 8). Before every conclusion ask: "am I reading a file or the running thing? am I testing the real identity or an impersonated one? what is the final proof?". Re-read section 6 of lesson 5.2 and section 3 of lesson 5.5 if any answer surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Cluster PKI</span><span class="lz-d">Three CAs; CN is the name, O is the group; <code>system:masters</code> skips authorization; <code>admin.conf</code> and <code>super-admin.conf</code> are the two master keys.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Renewal</span><span class="lz-d">Leaf cards last one year; renew, then restart the static pods; the kubelet rotates its own if in time; warn 30 days ahead.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Giving a person access</span><span class="lz-d">Key, CSR, approve, kubeconfig, RoleBinding to a group, <code>can-i</code> with <code>--as-group</code>; remove rights from every binding.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">RBAC for administrators</span><span class="lz-d">Aggregated ClusterRoles by label; service account tokens with an expiry; who is cluster-admin; a logged break-glass door.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Audit and encryption</span><span class="lz-d">First-match rules; Secrets at Metadata level; the first provider writes; key rotation; check inside etcd.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab + Milestone 5</span><span class="lz-d">Grade the cluster profile with 13 checks, trace "who deleted what" in the audit log and build kubeconfigs for two people.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4</span><span class="lz-v">Secrets at rest — Secrets in etcd and in snapshots must be ciphertext (the first provider writes), keys kept out of Git (5.5)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3</span><span class="lz-v">Evidence — the audit log records who did what, Secrets only at Metadata level, specific rules above general ones (5.5)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2</span><span class="lz-v">Permissions — RoleBinding to a group, ClusterRoles aggregated by label, a break-glass door that is logged (5.3, 5.4)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1</span><span class="lz-v">Identity — certificates with CN/O, still valid, and reloaded by the process (5.1, 5.2, 5.3)</span></div>
</div>
<p>The stack above is how the eight questions are sorted: if layer 1 is wrong nobody gets in, if layer 2 is wrong everybody gets in or nobody can do anything, if layer 3 is wrong something happens and nobody knows who did it, if layer 4 is wrong anyone who copies the disk reads the passwords.</p>
<table>
<thead><tr><th>Question</th><th>Source lesson</th><th>What it checks</th><th>Demo behind it</th></tr></thead>
<tbody>
<tr><td>1</td><td>5.1</td><td><code>system:masters</code> skips authorization, binding deleted</td><td><code>01-cau1.mjs</code></td></tr>
<tr><td>2</td><td>5.2</td><td>after renew the processes must be restarted</td><td><code>02-cau2.mjs</code></td></tr>
<tr><td>3</td><td>5.2</td><td>the kubelet misses its rotation window; rescue by reset and join</td><td><code>03-cau3.mjs</code></td></tr>
<tr><td>4</td><td>5.3</td><td>approving a CSR: the approver answers for CN and O</td><td><code>04-cau4.mjs</code></td></tr>
<tr><td>5</td><td>5.3</td><td><code>--as</code> carries no group; RoleBinding is per namespace</td><td><code>05-cau5.mjs</code></td></tr>
<tr><td>6</td><td>5.4</td><td>aggregated ClusterRole, hand-written rules overwritten, label with a wrong value</td><td><code>06-cau6.mjs</code></td></tr>
<tr><td>7</td><td>5.5</td><td>first-match audit rule, Secrets</td><td><code>07-cau7.mjs</code></td></tr>
<tr><td>8</td><td>5.5</td><td>order of encryption providers, old data must be rewritten</td><td><code>08-cau8.mjs</code></td></tr>
</tbody>
</table>
<h3>The calculations behind the answers (really run)</h3>
<p>Every question has a small program in <code>chay/cka-5-7-quiz/</code>. Three kinds of content are kept apart: the <strong>REAL</strong> part is <code>openssl</code> (building a sample CA in <code>tmp/</code>, issuing certificates, reading subjects, <code>verify</code>) and the <code>kubectl</code> v1.34.1 client (<code>--dry-run=client</code>, no cluster needed); the <strong>SIMULATED</strong> part is a Node program written for this lesson that keeps one rule of the documentation (its first output line says which rule and what it ignores); the <strong>CALCULATION</strong> part is plain arithmetic with stated assumptions. No output here pretends to be real kubectl, kubeadm or kube-apiserver output. Measured on the authoring machine (macOS arm64, Node 26.8.1, openssl 4.1.0) — yours will differ a little.</p>
<pre><code class="language-bash">node chay/cka-5-7-quiz/01-cau1.mjs   # ... in turn up to 08-cau8.mjs
node chay/cka-5-7-quiz/tao-quiz.mjs  # writes out/cka-5-7-quiz.quiz.json and checks 8 questions, answers 2-2-2-2</code></pre>
<p><strong>Question 1.</strong> openssl issues three client certificates shaped like the three kubeadm identities (the subjects are read from the certificates themselves), then the program reads <code>bindings-cau1.yaml</code> with js-yaml and applies the rule from the pages <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a> and <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a>: the group <code>system:masters</code> skips authorization, other groups need a binding. It ignores the default rights of authenticated users, the Node authorizer and webhooks.</p>
<div class="out">THẬT (openssl) — chủ thể đọc từ chứng chỉ vừa cấp bằng CA mẫu:
admin.conf        CN=kubernetes-admin O=kubeadm:cluster-admins
super-admin.conf  CN=kubernetes-super-admin O=system:masters
kubelet.conf      CN=system:node:worker1 O=system:nodes

MÔ PHỎNG (không phải Kubernetes thật) — system:masters bỏ qua phân quyền; nhóm khác cần ClusterRoleBinding tới cluster-admin
A: còn binding kubeadm:cluster-admins
  admin.conf        xoá Deployment ở mọi namespace: ĐƯỢC (binding -&gt; cluster-admin)
  super-admin.conf  xoá Deployment ở mọi namespace: ĐƯỢC (system:masters, không qua RBAC)
  kubelet.conf      xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)
B: đã xoá binding kubeadm:cluster-admins
  admin.conf        xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)
  super-admin.conf  xoá Deployment ở mọi namespace: ĐƯỢC (system:masters, không qua RBAC)
  kubelet.conf      xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)</div>
<p>Look at scenario B: <code>admin.conf</code> loses its rights, <code>super-admin.conf</code> stays intact. Look also at the <code>kubelet.conf</code> line: a node identity is never cluster-admin.</p>
<p><strong>Question 2.</strong> The program issues an "old" certificate with 10 days left and a "new" one with 365 days, then asks <code>openssl verify -attime</code> for a moment 11 days from now. "The process keeps the old copy in memory" is a model of what the kubeadm-certs page says (after renewal, restart the control plane Pods); it is not the real kube-apiserver. The day counts follow the clock at run time (one run).</p>
<div class="out">MÔ PHỎNG (tiến trình giữ chứng chỉ nạp lúc khởi động) + THẬT (openssl) — một lần chạy, số ngày tính theo giờ lúc chạy
tệp trên đĩa (thứ mà check-expiration đọc): còn 365 ngày
chứng chỉ tiến trình đang giữ trong bộ nhớ (chưa khởi động lại): còn 10 ngày
openssl verify sau 11 ngày — chứng chỉ tiến trình đang giữ: error 10 at 0 depth lookup: certificate has expired
openssl verify sau 11 ngày — chứng chỉ mới trên đĩa: OK</div>
<p><strong>Question 3.</strong> A calculation of the kubelet rotation window: lesson 5.2 gave the 70%–90% of lifetime rule and the condition "the kubelet must be running and reach the apiserver". The day numbers (node off from day 100 to day 480) are assumptions of the lesson; change them and run again: powered back on before day 255.5 means the window has not started; powered back on between day 255.5 and day 365 means the certificate is still valid and the kubelet rotates at once; only after day 365 must you delete the node, reset and join again. This is not the kubelet.</p>
<div class="out">PHÉP TÍNH (không phải kubelet) — các số ngày là giả định của bài, hãy tự tính lại
chứng chỉ client của kubelet: cấp ngày 0, sống 365 ngày, hết hạn ngày 365
cửa sổ xoay (70%–90% vòng đời): ngày 255.5 đến ngày 328.5
node tắt máy từ ngày 100 đến ngày 480
cửa sổ xoay nằm trong lúc node tắt: true
ngày 480 bật lại: chứng chỉ đã hết hạn 115 ngày -&gt; kubelet không xin được chứng chỉ mới bằng chính chứng chỉ hết hạn
=&gt; cách chắc nhất (bài 5.2): xoá node khỏi cụm, kubeadm reset trên node, tạo token mới, kubeadm join lại</div>
<p><strong>Question 4.</strong> openssl creates two CSRs whose subjects the "requester" wrote; the program reads the subject back from the CSR files themselves (REAL). The checker below is a simulation of a team convention (<code>system:*</code> groups are refused), like check R11 of lab 5.6; Kubernetes itself only checks <code>signerName</code>, <code>usages</code> and the signature, so do not expect the cluster to block it for you.</p>
<div class="out">THẬT (openssl req) — chủ thể đọc từ hai CSR mà người xin tự viết
don-hop-le: CN=an O=labflow-dev
don-doi-quyen: CN=an O=system:masters

MÔ PHỎNG — bộ soát đơn của đội (quy ước: người duyệt chịu trách nhiệm từng ký tự trong CN và O)
don-hop-le: DUYỆT ĐƯỢC (nhóm labflow-dev không phải nhóm hệ thống)
don-doi-quyen: TỪ CHỐI (xin nhóm system:masters — nhóm này bỏ qua phân quyền hoặc là nhóm hệ thống)</div>
<p><strong>Question 5.</strong> A simulation of the RBAC evaluator reading <code>rbac-cau5.yaml</code>: RBAC only adds permissions, a RoleBinding works only inside its namespace, and with <code>--as</code> the apiserver knows only what you hand it. The output ends with a RoleBinding that the real <code>kubectl create rolebinding … --dry-run=client -o yaml</code> generated (<code>KUBECONFIG</code> points at an empty file so the machine config is never touched).</p>
<div class="out">đọc bằng js-yaml: Role/dev-reader, RoleBinding/dev-reader-labflow-dev

MÔ PHỎNG (không phải Kubernetes thật) — danh tính apiserver nhìn thấy khi mạo danh
can-i list pods -n dev   [--as an]: no
can-i list pods -n dev   [--as an --as-group labflow-dev]: yes
can-i list pods -n dev   [kubeconfig riêng của an (chứng chỉ mang O=labflow-dev)]: yes
can-i list pods -n prod  [--as an --as-group labflow-dev]: no  (RoleBinding chỉ có hiệu lực trong namespace dev)
can-i delete pods -n dev [--as an --as-group labflow-dev]: no  (RBAC chỉ cộng quyền, Role không có delete)

THẬT (kubectl v1.34.1 client, --dry-run=client) — lệnh imperative tương đương RoleBinding ở trên:
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-reader-labflow-dev
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</div>
<p><strong>Question 6.</strong> A simulation of the aggregation loop reading <code>cr-cau6.yaml</code>, following the Aggregated ClusterRoles section of <a href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">Using RBAC Authorization</a>: the control plane overwrites <code>rules</code> with the rules of every ClusterRole whose labels match. It ignores the real controller, de-duplication and rule order.</p>
<div class="out">đọc bằng js-yaml: ClusterRole/labflow-ops, ClusterRole/labflow-ops-xem-pod, ClusterRole/labflow-ops-exec

MÔ PHỎNG (không phải Kubernetes thật) — vòng gộp quyền
1. sau vòng gộp đầu: mảnh được chọn = labflow-ops-xem-pod | rules = pods,pods/log[get,list,watch]
2. ai đó kubectl edit, ghi tay vào rules của labflow-ops: pods/exec[create]
3. vòng gộp kế tiếp ghi đè rules: pods,pods/log[get,list,watch]  -&gt; luật gõ tay biến mất
4. sửa nhãn của mảnh labflow-ops-exec từ "tru" thành "true": mảnh = labflow-ops-xem-pod, labflow-ops-exec | rules = pods,pods/log[get,list,watch] ; pods/exec[create]</div>
<p><strong>Question 7.</strong> A simulation of the audit rule matcher reading <code>audit-cau7.yaml</code>, following the page <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">Auditing</a>: rules are checked from the top and the first match decides the level. It ignores namespaces, resourceNames, subresources, userGroups and nonResourceURLs.</p>
<div class="out">đọc bằng js-yaml: Policy audit.k8s.io/v1, 4 luật

MÔ PHỎNG (không phải kube-apiserver) — luật khớp đầu tiên quyết định mức ghi
chính sách GỐC (luật RequestResponse cho nhóm core đứng trước luật Metadata của Secret):
  an create core/secrets: RequestResponse (luật số 2)
  an create core/pods: RequestResponse (luật số 2)
  an get core/secrets: Metadata (luật số 3)
  an delete apps/deployments: Metadata (luật số 4)
  system:kube-proxy watch core/endpoints: None (luật số 1)
chính sách ĐÃ SỬA (luật Metadata của Secret/ConfigMap đưa lên trước luật RequestResponse):
  an create core/secrets: Metadata (luật số 2)
  an create core/pods: RequestResponse (luật số 3)
  an get core/secrets: Metadata (luật số 2)
  an delete apps/deployments: Metadata (luật số 4)
  system:kube-proxy watch core/endpoints: None (luật số 1)</div>
<p><strong>Question 8.</strong> A simulation of provider order reading the three <code>enc-cau8-*.yaml</code> files, following the page <a href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">Encrypting Confidential Data at Rest</a>: the first provider writes, every provider is tried when reading, old data changes only when it is written again. It ignores etcd, real bytes, the IV and several apiservers; the key placeholders in the files are fake, not real keys. The detail "without identity the old clear text data cannot be read" follows the rule of that page; check it yourself on the lab cluster.</p>
<div class="out">MÔ PHỎNG (không phải kube-apiserver) — thứ tự provider quyết định cách GHI; mọi provider được thử khi ĐỌC
SAI  (identity, aescbc): ghi Secret MỚI bằng "identity" -&gt; chữ trần trong etcd
    đọc Secret CŨ (đang là chữ trần): đọc được
    đọc Secret MỚI (đã mã hoá aescbc): đọc được
ĐÚNG (aescbc, identity): ghi Secret MỚI bằng "aescbc" -&gt; đã mã hoá trong etcd
    đọc Secret CŨ (đang là chữ trần): đọc được
    đọc Secret MỚI (đã mã hoá aescbc): đọc được
BỎ identity (aescbc): ghi Secret MỚI bằng "aescbc" -&gt; đã mã hoá trong etcd
    đọc Secret CŨ (đang là chữ trần): KHÔNG đọc được (không provider nào nhận dữ liệu chữ trần)
    đọc Secret MỚI (đã mã hoá aescbc): đọc được

Sau khi đưa aescbc lên đầu và nạp lại cấu hình, Secret "cu" vẫn là chữ trần cho tới khi bị GHI LẠI (replace): đúng quy tắc "chỉ dữ liệu được ghi mới đi qua provider đầu".</div>
<p>Finally, <code>tao-quiz.mjs</code> writes the question file and checks the number of questions, four options each, the separator between the two languages and the spread of the answers:</p>
<div class="out">số câu: 8 | phân bố đáp án (vị trí 0,1,2,3): 2,2,2,2
đáp án theo câu: C A D B D A B C</div>
<h3>An exam-style task (practice, not a leaked real exam)</h3>
<p><strong>Task (about 8 minutes, on your control plane).</strong> Someone deleted the ClusterRoleBinding <code>kubeadm:cluster-admins</code>. (1) Recreate it for the group <code>kubeadm:cluster-admins</code> using <code>super-admin.conf</code>; (2) check with <code>admin.conf</code> that the rights are back; (3) see on which date the certificate that kube-apiserver is serving expires.</p>
<p>Command 3 does not read a file: it connects to port 6443 (the port kube-apiserver listens on) and reads the certificate that process is serving. Compare it with <code>kubeadm certs check-expiration</code>, which reads the files on disk; if the two disagree, the process was not restarted after renewal (question 2). If <code>sudo kubectl</code> says <code>command not found</code> (sudo's <code>secure_path</code> lacks the directory of <code>kubectl</code>), use <code>sudo $(which kubectl) --kubeconfig …</code>.</p>
<pre><code class="language-bash">sudo kubectl --kubeconfig /etc/kubernetes/super-admin.conf create clusterrolebinding kubeadm:cluster-admins --clusterrole=cluster-admin --group=kubeadm:cluster-admins
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf auth can-i '*' '*'
echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm control-plane VM (lab 0.1) you should see:</strong> the first command prints one line saying the clusterrolebinding was created; the second prints <code>yes</code>; the third prints one <code>notAfter=…</code> line about a year after the cluster was built or last upgraded. A cluster older than kubeadm 1.29, or a node that did not run <code>kubeadm init</code>, may have no <code>super-admin.conf</code> (lesson 5.1). <strong>Done when:</strong> the second command prints <code>yes</code> and you can say why the first one worked while the binding was just deleted.</p></div>
<h3>With cuongthai.com: what one VPS needs from this, and when</h3>
<p>cuongthai.com runs Docker Compose on one VPS: no cluster, no cluster CA, no cluster RBAC. Yet the four layers above have hand-made versions. Identity: the TLS certificate of the reverse proxy renews itself as lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a> teaches, so the "card that expires" problem already has someone doing it for you (same family as question 2, but on a kubeadm cluster nobody does it for you unless you upgrade or set your own schedule). Permissions: with one person on one VPS the question "who did it" has an obvious answer; as soon as two people log in you need a separate identity for each, which is questions 4 and 5. Secrets: secrets live in a <code>.env</code> file on the VPS, outside the code repository; the same rule "real keys stay out of Git" as question 8, and the incident of 10/10/2026 (tests run on a personal machine with the real R2 key left test junk on the production bucket) is the price of a real key in the wrong place. Building your own audit, CSR flow or etcd encryption is worth it only when a company hosts its own cluster (a bank, an enterprise customer) instead of using a managed one. Write three lines in your own words: in cuongthai.com, which secret lives where, who can read it, and in what order you would rotate one of them if it leaked.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"The cluster certificates expired, how do you fix it?" (intern/fresher, question 2) This is the classic incident of self-built clusters: it runs exactly one year, then <code>kubectl</code> reports expired x509. On a control plane with root: back up <code>/etc/kubernetes</code>, <code>kubeadm certs check-expiration</code>, <code>kubeadm certs renew all</code> (on every control plane), restart the four static pods, copy the new <code>admin.conf</code>, then check with <code>openssl s_client</code>. Follow-up: "why can you fix it while <code>kubectl</code> is broken?" Because renew signs with the CA on the control plane disk and does not call the apiserver. Common wrong answer: renewing without restarting, or forgetting to copy <code>admin.conf</code>.</li>
<li>"How do you give a new developer access and remove it when they leave?" (fresher to 1–2 years, questions 4 and 5) The requester makes a key and a CSR, you check CN and O and approve, build the kubeconfig, bind a RoleBinding to a group, test with <code>can-i</code> plus <code>--as-group</code>; when they leave you remove every binding (cluster level and every namespace) and use short-lived certificates. Follow-up: "why not revoke the certificate?" According to the documentation lesson 5.3 read, there is no revocation list for client certificates. Common wrong answer: deleting the RoleBinding but forgetting the ClusterRoleBinding for the same group.</li>
<li>"How do you know Secrets in etcd are encrypted?" (1–2 years, question 8) Read the key <code>/registry/secrets/…</code> directly with <code>etcdctl</code> using the three certificate flags and look for the prefix <code>k8s:enc:aescbc:v1:key1</code>; clear text still shows the content. Follow-up: "you enabled it but old Secrets are still clear, why?" The first provider only writes data that is written; you must run <code>kubectl get secrets -A -o json | kubectl replace -f -</code>. Common wrong answer: leaving <code>identity</code> first, or deleting the old key before rewriting.</li>
<li>"Someone deleted a production Deployment: how do you find who, and what does your audit policy look like?" (3+ years, question 7) Read the audit log with <code>jq</code> by <code>objectRef</code> and time, compare <code>userAgent</code> and <code>sourceIPs</code>, tell a person from a controller and from an <code>impersonatedUser</code>; the policy has specific rules (Secrets at Metadata, RBAC at RequestResponse) above the general one. Follow-up: "where is audit blind?" Paths that skip the apiserver (talking to etcd directly, root on the node) and edited logs; so ship logs out. Common wrong answer: a catch-all rule at the top, or Secret bodies written into the log.</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>A familiar incident pattern: a self-built cluster runs quietly for a year, then on the exact anniversary of its creation <code>kubectl</code> reports <code>x509: certificate has expired</code> and the components can no longer talk to each other; nobody remembered to upgrade or renew. This is a general pattern (not one named case), and it is why the certificate ledger below has a named owner.</li>
<li>Self-hosted clusters (banks, telecoms, enterprise customers): the certificate ledger has an owner and a 30-day warning, with at least one layer outside the cluster; upgrades run on a schedule (each kubeadm upgrade renews the leaf certificates) but renewal is still a named job, not a side effect.</li>
<li>One identity per person, rights by group, short-lived certificates; <code>cluster-admin</code> for a few people only; <code>super-admin.conf</code> and <code>admin.conf</code> are kept away, and an emergency use is logged with a report afterwards.</li>
<li>The audit policy lives in Git, changes go through a change request, and a set of test cases checks rule matching before it reaches the control plane; logs go to a central system, with rotation limits so they do not eat the room etcd needs.</li>
<li>Secrets are encrypted at rest, keys are stored outside Git and outside the place snapshots go, a second person knows them; key rotation is rehearsed on a test cluster; every change is checked with <code>etcdctl</code>.</li>
<li>An intern DevOps in the first week on such a project mostly reads: the certificate ledger, the list of bindings, the audit log; rarely touches the control plane without a change ticket.</li>
<li>Managed clusters (EKS/GKE/AKS): the provider runs the CA and control plane, but who may enter the cluster, how actions are recorded and how Secrets are encrypted is still configuration the team owns; read their documentation to see what they already do for you.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons and write down the questions you missed.</li>
<li>For each miss, open the lesson named in the table above and run the matching program in <code>chay/cka-5-7-quiz/</code> again (for example <code>02-cau2.mjs</code> for question 2).</li>
<li>Open <code>chay/cka-5-7-quiz/audit-cau7.yaml</code>, move the Metadata rule for Secrets above the RequestResponse rule and run <code>07-cau7.mjs</code> again to see the level of <code>create secrets</code> change from RequestResponse to Metadata.</li>
<li>Open <code>chay/cka-5-7-quiz/03-cau3.mjs</code>, change <code>batLai</code> to 300 and run it again: the script must print "65 days left, the kubelet asks for a new certificate right away" (no reset/join line). Then set it back to 480: the certificate must be 115 days expired and the script prints the delete node, reset, join line. Predict first: at which value of <code>batLai</code> does the result flip from "still valid" to "expired"?</li>
<li>On your three machines, do the exam-style task above, then write the three lines about cuongthai.com as described.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8, can say why each wrong option of questions 2, 5 and 7 is wrong, and <code>07-cau7.mjs</code> after your change prints <code>Metadata</code> for <code>create core/secrets</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">system:masters</span><span class="v">A group in a client certificate that kube-apiserver lets through without asking RBAC; for the emergency door only.</span></div>
<div class="kv"><span class="k">CSR (certificate signing request)</span><span class="v">An object holding a request signed with the requester's private key; the approver can only approve or deny, not edit.</span></div>
<div class="kv"><span class="k">Impersonation (--as)</span><span class="v">Running a command with another person's name and groups to test rights; groups must be given with <code>--as-group</code>.</span></div>
<div class="kv"><span class="k">Aggregated ClusterRole</span><span class="v">A ClusterRole with an <code>aggregationRule</code>; the control plane overwrites <code>rules</code> with those of the pieces whose labels match.</span></div>
<div class="kv"><span class="k">Audit policy</span><span class="v">A list of rules choosing the recording level (None, Metadata, Request, RequestResponse); the first matching rule wins.</span></div>
<div class="kv"><span class="k">EncryptionConfiguration</span><span class="v">The file naming encryption providers; the first provider writes, every provider is tried when reading.</span></div>
<div class="kv"><span class="k">Static pod restart</span><span class="v">Moving the manifest out of and back into the manifests directory so the process loads the new certificate.</span></div>
<div class="kv"><span class="k">Break-glass</span><span class="v">The strongest identity, kept away, and every use must leave a trace.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The power of <code>admin.conf</code> sits in a binding, the power of <code>super-admin.conf</code> sits in the group <code>system:masters</code>; no RBAC can stop the latter, so keep it away and log every use.</li>
<li>Renewal is finished only when the processes have restarted and <code>openssl s_client</code> shows the new date; the kubelet rotates itself only if in time, otherwise take the node out and join it again.</li>
<li>The CSR approver answers for every character of CN and O; <code>--as</code> carries no group, so add <code>--as-group</code> or use the person's own kubeconfig.</li>
<li>The rules of an aggregated ClusterRole are rewritten by the control plane; to add a permission, add a piece with the exact label.</li>
<li>The first matching audit rule wins: a specific rule (Secrets at Metadata) must sit above the general one.</li>
<li>The first provider of the EncryptionConfiguration writes; <code>identity</code> stays last to read old data, then rewrite every Secret and check inside etcd.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">The official page behind questions 1, 2 and 3: one-year expiry, renew, restarting the control plane Pods, the kubelet rotating itself.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">The official CSR page for question 4: signerName, usages, expirationSeconds, who may approve.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing</span><span class="lc-sub">The four levels, the stages and the first-match rule behind question 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Providers, order, key rotation and how to check inside etcd, behind question 8.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cluster administration · 5.6 Chapter 5 lab + Milestone 5</span><span class="lc-sub">The combined lab and Milestone 5 you just finished; this quiz re-checks the chapter before chapter 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về chứng chỉ, quyền, audit và mã hoá Secret</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 5: cái gì còn dùng được khi binding cluster-admin bị xoá (5.1), gia hạn chứng chỉ xong còn phải làm gì và node ngủ quá lâu thì cứu thế nào (5.2), duyệt CSR và kiểm quyền bằng <code>--as</code> (5.3), ClusterRole gộp quyền (5.4), luật audit khớp đầu tiên và thứ tự provider mã hoá (5.5). Bạn vừa làm xong lab và Mốc 5 (5.6); quiz này kiểm lại cả chương trước khi sang chương 6. Hãy trả lời từ trí nhớ trước, rồi đọc lời giải của cả tám câu, kể cả câu bạn đã đúng.</p>
<div class="callout ok"><p>Mục tiêu 7/8. Hai câu tốn kém nhất ngoài đời: câu 2 (gia hạn xong mà không khởi động lại, cụm vẫn chết đúng ngày hạn) và câu 7 (luật audit rộng đứng trước luật Secret, mật khẩu chép thẳng vào log). Các câu không cần cụm; chỉ phần thực hành cuối bài cần ba máy ảo của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao <code>super-admin.conf</code> (nhóm <code>system:masters</code>) còn dùng được khi ClusterRoleBinding của <code>admin.conf</code> bị xoá, và vì sao tệp đó phải cất kỹ (5.1).</li>
<li>Tôi kể được vì sao <code>check-expiration</code> ghi 364d mà cụm vẫn có thể chết, và bốn bước gia hạn tay: sao lưu, renew, khởi động lại static pod, chép <code>admin.conf</code> rồi kiểm bằng <code>openssl s_client</code> (5.2).</li>
<li>Tôi biết kubelet chỉ xoay chứng chỉ khi đang chạy và nối được tới apiserver, và cách cứu một worker đã hết hạn: xoá node, <code>kubeadm reset</code>, token mới, <code>kubeadm join</code> (5.2).</li>
<li>Tôi đọc được chủ thể của một CSR (CN là tên, O là nhóm) và biết người duyệt chịu trách nhiệm từng ký tự; tôi biết vì sao <code>--as</code> cần thêm <code>--as-group</code> (5.3).</li>
<li>Tôi giải thích được vì sao rules gõ tay của ClusterRole gộp biến mất, và nhãn sai một chữ thì mảnh không được chọn (5.4).</li>
<li>Tôi nhớ luật audit khớp đầu tiên thắng, Secret chỉ ở mức Metadata, và provider đầu tiên của EncryptionConfiguration là cái ghi (5.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đã nhìn thấy kết quả xanh, nên xong rồi".</strong> Nhiều câu chung một gốc: thứ bạn nhìn thấy không phải thứ đang thật sự xảy ra. <code>check-expiration</code> đọc tệp trên đĩa chứ không đọc tiến trình (câu 2); <code>auth can-i --as an</code> mạo danh một cái tên chứ không phải cả tấm thẻ của an (câu 5); luật audit "cụ thể" đứng sau luật rộng thì không bao giờ được xét (câu 7); khai <code>aescbc</code> trong tệp mà <code>identity</code> đứng đầu thì Secret mới vẫn là chữ trần (câu 8). Trước mỗi lần kết luận, hỏi: "tôi đang đọc tệp hay đọc thứ đang chạy? đang kiểm danh tính thật hay danh tính mạo danh? bằng chứng cuối cùng là gì?". Đọc lại mục 6 của bài 5.2 và mục 3 của bài 5.5 nếu bạn thấy bất ngờ.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">PKI của cụm</span><span class="lz-d">Ba CA; CN là tên, O là nhóm; <code>system:masters</code> bỏ qua phân quyền; <code>admin.conf</code> và <code>super-admin.conf</code> là hai chìa khoá.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Gia hạn</span><span class="lz-d">Thẻ lá hạn một năm; renew rồi khởi động lại static pod; kubelet tự xoay nếu kịp; cảnh báo trước 30 ngày.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Cấp quyền cho người</span><span class="lz-d">Khoá, CSR, duyệt, kubeconfig, RoleBinding vào nhóm, <code>can-i</code> kèm <code>--as-group</code>; gỡ quyền ở mọi binding.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">RBAC cho quản trị viên</span><span class="lz-d">ClusterRole gộp qua nhãn; token ServiceAccount có hạn; ai là cluster-admin; lối vào khẩn cấp có ghi sổ.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Audit và mã hoá</span><span class="lz-d">Luật khớp đầu tiên; Secret ở mức Metadata; provider đầu ghi; xoay khoá; kiểm trong etcd.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab + Mốc 5</span><span class="lz-d">Chấm hồ sơ cụm bằng 13 phép kiểm, truy "ai xoá gì" trong audit và làm kubeconfig cho hai người.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4</span><span class="lz-v">Bí mật khi lưu — Secret trong etcd và snapshot phải là bản mã (provider đầu ghi), khoá cất ngoài Git (5.5)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3</span><span class="lz-v">Dấu vết — audit log ghi ai làm gì, Secret chỉ ở mức Metadata, luật cụ thể đứng trên luật chung (5.5)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2</span><span class="lz-v">Quyền — RoleBinding vào nhóm, ClusterRole gộp qua nhãn, lối vào khẩn cấp có ghi sổ (5.3, 5.4)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1</span><span class="lz-v">Danh tính — chứng chỉ có CN/O, còn hạn, đã được nạp lại bởi tiến trình (5.1, 5.2, 5.3)</span></div>
</div>
<p>Sơ đồ tầng ở trên là cách xếp tám câu: tầng 1 sai thì không ai vào được, tầng 2 sai thì ai cũng vào được hoặc không ai làm được gì, tầng 3 sai thì có chuyện mà không biết ai làm, tầng 4 sai thì ai chép được đĩa là đọc được mật khẩu.</p>
<table>
<thead><tr><th>Câu</th><th>Bài gốc</th><th>Ý kiểm</th><th>Demo đứng sau</th></tr></thead>
<tbody>
<tr><td>1</td><td>5.1</td><td><code>system:masters</code> bỏ qua phân quyền, binding bị xoá</td><td><code>01-cau1.mjs</code></td></tr>
<tr><td>2</td><td>5.2</td><td>renew xong phải khởi động lại tiến trình</td><td><code>02-cau2.mjs</code></td></tr>
<tr><td>3</td><td>5.2</td><td>kubelet lỡ cửa sổ xoay; cứu bằng reset và join lại</td><td><code>03-cau3.mjs</code></td></tr>
<tr><td>4</td><td>5.3</td><td>duyệt CSR: người duyệt chịu trách nhiệm CN và O</td><td><code>04-cau4.mjs</code></td></tr>
<tr><td>5</td><td>5.3</td><td><code>--as</code> không mang nhóm; RoleBinding theo namespace</td><td><code>05-cau5.mjs</code></td></tr>
<tr><td>6</td><td>5.4</td><td>ClusterRole gộp, rules gõ tay bị ghi đè, nhãn sai giá trị</td><td><code>06-cau6.mjs</code></td></tr>
<tr><td>7</td><td>5.5</td><td>luật audit khớp đầu tiên, Secret</td><td><code>07-cau7.mjs</code></td></tr>
<tr><td>8</td><td>5.5</td><td>thứ tự provider mã hoá, dữ liệu cũ phải ghi lại</td><td><code>08-cau8.mjs</code></td></tr>
</tbody>
</table>
<h3>Các phép tính và mô phỏng đứng sau đáp án (chạy thật)</h3>
<p>Mỗi câu có một chương trình nhỏ trong <code>chay/cka-5-7-quiz/</code>. Ba loại nội dung được tách bạch: phần <strong>THẬT</strong> là <code>openssl</code> (dựng CA mẫu trong <code>tmp/</code>, cấp chứng chỉ, đọc chủ thể, <code>verify</code>) và <code>kubectl</code> client v1.34.1 (<code>--dry-run=client</code>, không cần cụm); phần <strong>MÔ PHỎNG</strong> là chương trình Node tự viết giữ một quy tắc của tài liệu (dòng đầu output nói rõ quy tắc nào và bỏ qua gì); phần <strong>PHÉP TÍNH</strong> chỉ là số học với giả định ghi rõ. Không output nào ở đây giả làm output của kubectl, kubeadm hay kube-apiserver thật. Chạy trên máy soạn (macOS arm64, Node 26.8.1, openssl 4.1.0) — máy bạn sẽ khác chút.</p>
<pre><code class="language-bash">node chay/cka-5-7-quiz/01-cau1.mjs   # ... lần lượt tới 08-cau8.mjs
node chay/cka-5-7-quiz/tao-quiz.mjs  # sinh out/cka-5-7-quiz.quiz.json và kiểm 8 câu, đáp án 2-2-2-2</code></pre>
<p><strong>Câu 1.</strong> openssl cấp ba chứng chỉ client giống ba danh tính của kubeadm (chủ thể đọc từ chính chứng chỉ), rồi chương trình đọc <code>bindings-cau1.yaml</code> bằng js-yaml và áp quy tắc theo các trang <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a> và <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a>: nhóm <code>system:masters</code> bỏ qua phân quyền, các nhóm khác cần binding. Nó bỏ qua quyền mặc định của người đã đăng nhập, Node authorizer và webhook.</p>
<div class="out">THẬT (openssl) — chủ thể đọc từ chứng chỉ vừa cấp bằng CA mẫu:
admin.conf        CN=kubernetes-admin O=kubeadm:cluster-admins
super-admin.conf  CN=kubernetes-super-admin O=system:masters
kubelet.conf      CN=system:node:worker1 O=system:nodes

MÔ PHỎNG (không phải Kubernetes thật) — system:masters bỏ qua phân quyền; nhóm khác cần ClusterRoleBinding tới cluster-admin
A: còn binding kubeadm:cluster-admins
  admin.conf        xoá Deployment ở mọi namespace: ĐƯỢC (binding -&gt; cluster-admin)
  super-admin.conf  xoá Deployment ở mọi namespace: ĐƯỢC (system:masters, không qua RBAC)
  kubelet.conf      xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)
B: đã xoá binding kubeadm:cluster-admins
  admin.conf        xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)
  super-admin.conf  xoá Deployment ở mọi namespace: ĐƯỢC (system:masters, không qua RBAC)
  kubelet.conf      xoá Deployment ở mọi namespace: KHÔNG (không binding nào cho quyền này)</div>
<p>Nhìn kịch bản B: <code>admin.conf</code> mất quyền, <code>super-admin.conf</code> vẫn nguyên. Cũng nhìn dòng của <code>kubelet.conf</code>: danh tính node không bao giờ là cluster-admin.</p>
<p><strong>Câu 2.</strong> Chương trình cấp một chứng chỉ "cũ" còn 10 ngày và một chứng chỉ "mới" 365 ngày, rồi hỏi <code>openssl verify -attime</code> ở thời điểm 11 ngày sau. "Tiến trình đang giữ bản cũ trong bộ nhớ" là mô hình theo trang kubeadm-certs (sau khi gia hạn cần khởi động lại các Pod của control plane); nó không phải kube-apiserver thật. Số ngày tính theo giờ lúc chạy (một lần chạy).</p>
<div class="out">MÔ PHỎNG (tiến trình giữ chứng chỉ nạp lúc khởi động) + THẬT (openssl) — một lần chạy, số ngày tính theo giờ lúc chạy
tệp trên đĩa (thứ mà check-expiration đọc): còn 365 ngày
chứng chỉ tiến trình đang giữ trong bộ nhớ (chưa khởi động lại): còn 10 ngày
openssl verify sau 11 ngày — chứng chỉ tiến trình đang giữ: error 10 at 0 depth lookup: certificate has expired
openssl verify sau 11 ngày — chứng chỉ mới trên đĩa: OK</div>
<p><strong>Câu 3.</strong> Phép tính cửa sổ xoay của kubelet: bài 5.2 đã nêu quy tắc 70%–90% vòng đời và điều kiện "kubelet phải đang chạy và nối được apiserver". Các con số ngày (node tắt từ ngày 100 đến ngày 480) là giả định của bài, hãy tự đổi và chạy lại: bật lại trước ngày 255,5 thì chưa tới cửa sổ; bật lại từ ngày 255,5 đến ngày 365 thì chứng chỉ còn hạn và kubelet xoay ngay; chỉ bật lại sau ngày 365 mới phải xoá node, reset và join lại. Đây không phải kubelet.</p>
<div class="out">PHÉP TÍNH (không phải kubelet) — các số ngày là giả định của bài, hãy tự tính lại
chứng chỉ client của kubelet: cấp ngày 0, sống 365 ngày, hết hạn ngày 365
cửa sổ xoay (70%–90% vòng đời): ngày 255.5 đến ngày 328.5
node tắt máy từ ngày 100 đến ngày 480
cửa sổ xoay nằm trong lúc node tắt: true
ngày 480 bật lại: chứng chỉ đã hết hạn 115 ngày -&gt; kubelet không xin được chứng chỉ mới bằng chính chứng chỉ hết hạn
=&gt; cách chắc nhất (bài 5.2): xoá node khỏi cụm, kubeadm reset trên node, tạo token mới, kubeadm join lại</div>
<p><strong>Câu 4.</strong> openssl tạo hai CSR do "người xin" tự viết chủ thể; chương trình đọc lại chủ thể từ chính tệp CSR (THẬT). Bộ soát phía dưới là mô phỏng của quy ước đội (nhóm <code>system:*</code> bị từ chối), giống phép R11 của lab 5.6; Kubernetes tự nó chỉ kiểm <code>signerName</code>, <code>usages</code> và chữ ký, nên đừng nghĩ cụm sẽ tự chặn hộ bạn.</p>
<div class="out">THẬT (openssl req) — chủ thể đọc từ hai CSR mà người xin tự viết
don-hop-le: CN=an O=labflow-dev
don-doi-quyen: CN=an O=system:masters

MÔ PHỎNG — bộ soát đơn của đội (quy ước: người duyệt chịu trách nhiệm từng ký tự trong CN và O)
don-hop-le: DUYỆT ĐƯỢC (nhóm labflow-dev không phải nhóm hệ thống)
don-doi-quyen: TỪ CHỐI (xin nhóm system:masters — nhóm này bỏ qua phân quyền hoặc là nhóm hệ thống)</div>
<p><strong>Câu 5.</strong> Mô phỏng bộ đánh giá RBAC đọc <code>rbac-cau5.yaml</code>: RBAC chỉ cộng quyền, RoleBinding chỉ hiệu lực trong namespace của nó, và với <code>--as</code> apiserver chỉ biết thứ bạn đưa. Cuối output là RoleBinding do <code>kubectl create rolebinding … --dry-run=client -o yaml</code> thật sinh ra (<code>KUBECONFIG</code> trỏ vào tệp rỗng để không đụng cấu hình máy).</p>
<div class="out">đọc bằng js-yaml: Role/dev-reader, RoleBinding/dev-reader-labflow-dev

MÔ PHỎNG (không phải Kubernetes thật) — danh tính apiserver nhìn thấy khi mạo danh
can-i list pods -n dev   [--as an]: no
can-i list pods -n dev   [--as an --as-group labflow-dev]: yes
can-i list pods -n dev   [kubeconfig riêng của an (chứng chỉ mang O=labflow-dev)]: yes
can-i list pods -n prod  [--as an --as-group labflow-dev]: no  (RoleBinding chỉ có hiệu lực trong namespace dev)
can-i delete pods -n dev [--as an --as-group labflow-dev]: no  (RBAC chỉ cộng quyền, Role không có delete)

THẬT (kubectl v1.34.1 client, --dry-run=client) — lệnh imperative tương đương RoleBinding ở trên:
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-reader-labflow-dev
  namespace: dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-reader
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</div>
<p><strong>Câu 6.</strong> Mô phỏng vòng gộp quyền đọc <code>cr-cau6.yaml</code>, theo mục Aggregated ClusterRoles của trang <a href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">Using RBAC Authorization</a>: control plane ghi đè <code>rules</code> bằng luật của mọi ClusterRole có nhãn khớp. Nó bỏ qua controller thật, việc khử trùng lặp và thứ tự luật.</p>
<div class="out">đọc bằng js-yaml: ClusterRole/labflow-ops, ClusterRole/labflow-ops-xem-pod, ClusterRole/labflow-ops-exec

MÔ PHỎNG (không phải Kubernetes thật) — vòng gộp quyền
1. sau vòng gộp đầu: mảnh được chọn = labflow-ops-xem-pod | rules = pods,pods/log[get,list,watch]
2. ai đó kubectl edit, ghi tay vào rules của labflow-ops: pods/exec[create]
3. vòng gộp kế tiếp ghi đè rules: pods,pods/log[get,list,watch]  -&gt; luật gõ tay biến mất
4. sửa nhãn của mảnh labflow-ops-exec từ "tru" thành "true": mảnh = labflow-ops-xem-pod, labflow-ops-exec | rules = pods,pods/log[get,list,watch] ; pods/exec[create]</div>
<p><strong>Câu 7.</strong> Mô phỏng bộ khớp luật audit đọc <code>audit-cau7.yaml</code>, theo trang <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">Auditing</a>: luật xét từ trên xuống, luật khớp đầu tiên quyết định mức. Nó bỏ qua namespace, resourceNames, subresource, userGroups và nonResourceURLs.</p>
<div class="out">đọc bằng js-yaml: Policy audit.k8s.io/v1, 4 luật

MÔ PHỎNG (không phải kube-apiserver) — luật khớp đầu tiên quyết định mức ghi
chính sách GỐC (luật RequestResponse cho nhóm core đứng trước luật Metadata của Secret):
  an create core/secrets: RequestResponse (luật số 2)
  an create core/pods: RequestResponse (luật số 2)
  an get core/secrets: Metadata (luật số 3)
  an delete apps/deployments: Metadata (luật số 4)
  system:kube-proxy watch core/endpoints: None (luật số 1)
chính sách ĐÃ SỬA (luật Metadata của Secret/ConfigMap đưa lên trước luật RequestResponse):
  an create core/secrets: Metadata (luật số 2)
  an create core/pods: RequestResponse (luật số 3)
  an get core/secrets: Metadata (luật số 2)
  an delete apps/deployments: Metadata (luật số 4)
  system:kube-proxy watch core/endpoints: None (luật số 1)</div>
<p><strong>Câu 8.</strong> Mô phỏng thứ tự provider đọc ba tệp <code>enc-cau8-*.yaml</code>, theo trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">Encrypting Confidential Data at Rest</a>: provider đầu ghi, mọi provider được thử khi đọc, dữ liệu cũ chỉ đổi khi bị ghi lại. Nó bỏ qua etcd, byte thật, IV và nhiều apiserver; chỗ giữ khoá trong các tệp là giả, không phải khoá thật. Chi tiết "bỏ identity thì không đọc được dữ liệu chữ trần cũ" theo quy tắc của trang, bạn nên tự kiểm trên cụm lab của mình.</p>
<div class="out">MÔ PHỎNG (không phải kube-apiserver) — thứ tự provider quyết định cách GHI; mọi provider được thử khi ĐỌC
SAI  (identity, aescbc): ghi Secret MỚI bằng "identity" -&gt; chữ trần trong etcd
    đọc Secret CŨ (đang là chữ trần): đọc được
    đọc Secret MỚI (đã mã hoá aescbc): đọc được
ĐÚNG (aescbc, identity): ghi Secret MỚI bằng "aescbc" -&gt; đã mã hoá trong etcd
    đọc Secret CŨ (đang là chữ trần): đọc được
    đọc Secret MỚI (đã mã hoá aescbc): đọc được
BỎ identity (aescbc): ghi Secret MỚI bằng "aescbc" -&gt; đã mã hoá trong etcd
    đọc Secret CŨ (đang là chữ trần): KHÔNG đọc được (không provider nào nhận dữ liệu chữ trần)
    đọc Secret MỚI (đã mã hoá aescbc): đọc được

Sau khi đưa aescbc lên đầu và nạp lại cấu hình, Secret "cu" vẫn là chữ trần cho tới khi bị GHI LẠI (replace): đúng quy tắc "chỉ dữ liệu được ghi mới đi qua provider đầu".</div>
<p>Cuối cùng, <code>tao-quiz.mjs</code> sinh tệp câu hỏi và kiểm số câu, bốn phương án, dấu phân cách hai ngôn ngữ và phân bố đáp án:</p>
<div class="out">số câu: 8 | phân bố đáp án (vị trí 0,1,2,3): 2,2,2,2
đáp án theo câu: C A D B D A B C</div>
<h3>Một tác vụ kiểu đề thi (bài luyện, không phải đề thật)</h3>
<p><strong>Đề (khoảng 8 phút, trên control plane của bạn).</strong> Ai đó đã xoá ClusterRoleBinding <code>kubeadm:cluster-admins</code>. (1) Tạo lại nó cho nhóm <code>kubeadm:cluster-admins</code> bằng <code>super-admin.conf</code>; (2) kiểm bằng <code>admin.conf</code> rằng quyền đã về; (3) xem chứng chỉ mà kube-apiserver đang phục vụ hết hạn ngày nào.</p>
<p>Lệnh 3 không đọc tệp: nó nối vào cổng 6443 (cổng kube-apiserver đang lắng nghe) và đọc chứng chỉ mà tiến trình đó đang phục vụ. Đối chiếu với <code>kubeadm certs check-expiration</code>, vốn đọc tệp trên đĩa; hai nơi lệch nhau nghĩa là tiến trình chưa khởi động lại sau khi gia hạn (câu 2). Nếu <code>sudo kubectl</code> báo <code>command not found</code> (do <code>secure_path</code> của sudo không có thư mục của <code>kubectl</code>), dùng <code>sudo $(which kubectl) --kubeconfig …</code>.</p>
<pre><code class="language-bash">sudo kubectl --kubeconfig /etc/kubernetes/super-admin.conf create clusterrolebinding kubeadm:cluster-admins --clusterrole=cluster-admin --group=kubeadm:cluster-admins
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf auth can-i '*' '*'
echo | openssl s_client -connect 127.0.0.1:6443 2&gt;/dev/null | openssl x509 -noout -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo control plane kubeadm của bạn (bài 0.1), cần thấy:</strong> lệnh đầu in một dòng báo đã tạo clusterrolebinding; lệnh thứ hai in <code>yes</code>; lệnh thứ ba in một dòng <code>notAfter=…</code> gần một năm sau ngày dựng hoặc sau lần nâng cấp gần nhất. Cụm cũ hơn kubeadm 1.29, hoặc node không phải node chạy <code>kubeadm init</code>, có thể không có <code>super-admin.conf</code> (bài 5.1). <strong>Đạt khi:</strong> lệnh thứ hai in <code>yes</code> và bạn nói được vì sao lệnh đầu chạy được khi binding vừa bị xoá.</p></div>
<h3>Với cuongthai.com: một VPS cần gì ở đây, và khi nào mới cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, không có cụm, không có CA của cụm và không có RBAC của cụm. Nhưng bốn tầng của sơ đồ trên vẫn có bản "tay làm" của chúng. Danh tính: chứng chỉ TLS của reverse proxy tự gia hạn theo bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">deploy 12.2</a>, nên việc "thẻ hết hạn một năm" ở đó đã có người làm hộ (cùng họ với câu 2, nhưng ở cụm kubeadm không ai làm hộ nếu bạn không nâng cấp hoặc tự đặt lịch). Quyền: một người dùng một VPS thì câu "ai làm" có đáp án hiển nhiên; ngay khi có hai người cùng vào, bạn cần danh tính riêng cho từng người, đó là câu 4 và 5. Bí mật: bí mật nằm ở tệp <code>.env</code> trên VPS, ngoài kho mã; cùng nguyên tắc "khoá thật không vào Git" của câu 8, và sự cố 10/10/2026 (chạy test ở máy cá nhân với khoá R2 thật, để lại rác test trên bucket production) là cái giá của khoá thật nằm sai chỗ. Việc tự dựng audit, CSR hay mã hoá etcd chỉ đáng khi một công ty tự host cụm (ngân hàng, khách hàng doanh nghiệp) thay vì dùng cụm managed. Hãy viết ba dòng bằng lời của bạn: ở cuongthai.com, bí mật nào đang nằm ở đâu, ai đọc được chúng, và nếu một trong số đó lộ thì bạn xoay nó theo trình tự nào.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Chứng chỉ cụm hết hạn thì sửa thế nào?" (intern/fresher, câu 2) Đây là sự cố kinh điển của cụm tự dựng: chạy đúng một năm rồi <code>kubectl</code> báo x509 hết hạn. Trên control plane có quyền root: sao lưu <code>/etc/kubernetes</code>, <code>kubeadm certs check-expiration</code>, <code>kubeadm certs renew all</code> (trên mọi control plane), khởi động lại bốn static pod, chép <code>admin.conf</code> mới, rồi kiểm bằng <code>openssl s_client</code>. Đào sâu: "vì sao <code>kubectl</code> hỏng mà vẫn sửa được?" Vì renew ký bằng CA nằm trên đĩa của control plane và không gọi apiserver. Lỗi hay gặp: renew xong không khởi động lại, hoặc quên chép <code>admin.conf</code>.</li>
<li>"Cấp quyền cho một lập trình viên mới rồi gỡ khi họ nghỉ thế nào?" (fresher đến 1–2 năm, câu 4 và 5) Người xin tự sinh khoá và CSR, bạn soát CN và O rồi duyệt, ghép kubeconfig, gắn RoleBinding vào nhóm, kiểm bằng <code>can-i</code> kèm <code>--as-group</code>; khi nghỉ thì gỡ mọi binding (cả cấp cụm lẫn mọi namespace) và dùng chứng chỉ ngắn hạn. Đào sâu: "sao không thu hồi chứng chỉ?" Theo tài liệu bài 5.3 đã đọc, không có danh sách thu hồi cho chứng chỉ client. Lỗi hay gặp: xoá RoleBinding mà quên ClusterRoleBinding cùng nhóm.</li>
<li>"Làm sao biết Secret trong etcd đã được mã hoá?" (1–2 năm, câu 8) Đọc thẳng khoá <code>/registry/secrets/…</code> bằng <code>etcdctl</code> với ba cờ chứng chỉ và tìm tiền tố <code>k8s:enc:aescbc:v1:key1</code>; chữ trần thì còn thấy nội dung. Đào sâu: "bật xong mà Secret cũ vẫn trần, vì sao?" Provider đầu chỉ ghi dữ liệu được ghi mới; phải <code>kubectl get secrets -A -o json | kubectl replace -f -</code>. Lỗi hay gặp: để <code>identity</code> đứng đầu, hoặc xoá khoá cũ trước khi ghi lại.</li>
<li>"Có người xoá Deployment production, bạn tìm ra ai thế nào, và chính sách audit của bạn trông ra sao?" (3+ năm, câu 7) Đọc audit log bằng <code>jq</code> theo <code>objectRef</code> và thời gian, đối chiếu <code>userAgent</code> và <code>sourceIPs</code>, phân biệt người thật với controller và với <code>impersonatedUser</code>; chính sách có luật cụ thể (Secret ở Metadata, RBAC ở RequestResponse) đứng trên luật chung. Đào sâu: "audit mù ở đâu?" Đường vòng không qua apiserver (gọi thẳng etcd, root trên node) và log bị sửa; vì vậy gửi log ra ngoài. Lỗi hay gặp: đặt luật bắt-hết lên đầu, hoặc ghi thân Secret vào log.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Kiểu sự cố quen thuộc: cụm tự dựng chạy yên một năm, rồi đúng ngày kỷ niệm dựng cụm <code>kubectl</code> báo <code>x509: certificate has expired</code> và cả cụm không nói chuyện được với nhau; không ai nhớ nâng cấp hay gia hạn. Đây là mẫu hình chung (không phải một vụ có tên), và là lý do sổ hạn chứng chỉ ở dưới có người đứng tên.</li>
<li>Cụm tự host (ngân hàng, viễn thông, khách hàng doanh nghiệp): sổ hạn chứng chỉ có người chịu trách nhiệm và cảnh báo trước 30 ngày, có ít nhất một lớp nằm ngoài cụm; nâng cấp theo lịch (mỗi lần nâng cấp kubeadm gia hạn lại chứng chỉ lá) nhưng gia hạn vẫn là việc có tên, không phải tác dụng phụ.</li>
<li>Mỗi người một danh tính, quyền theo nhóm, chứng chỉ ngắn hạn; <code>cluster-admin</code> chỉ vài người; <code>super-admin.conf</code> và <code>admin.conf</code> cất kỹ, dùng khẩn cấp thì phải ghi sổ và có báo cáo sau.</li>
<li>Chính sách audit lưu trong Git, đổi qua change request, có bộ ca thử khớp luật trước khi đưa lên control plane; log đẩy ra hệ thống tập trung, có giới hạn xoay vòng để không ăn chỗ của etcd.</li>
<li>Mã hoá Secret khi lưu, khoá cất ngoài Git và ngoài chỗ cất snapshot, có người thứ hai biết; diễn tập xoay khoá trên cụm thử; kiểm bằng <code>etcdctl</code> sau mỗi lần đổi.</li>
<li>Tuần đầu của intern DevOps ở dự án như vậy thường là việc đọc: đọc sổ hạn, đọc danh sách binding, đọc audit log; ít khi được động vào control plane khi chưa có phiếu thay đổi.</li>
<li>Cụm managed (EKS/GKE/AKS): nhà cung cấp lo CA và control plane, nhưng ai được vào cụm, cách ghi lại hành động và việc mã hoá Secret vẫn là việc cấu hình của đội; đọc tài liệu của họ để biết phần nào họ đã làm giúp.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm bài trắc nghiệm không mở bài học, ghi lại các câu sai.</li>
<li>Với mỗi câu sai, mở bài được nêu trong bảng ở trên và chạy lại chương trình tương ứng trong <code>chay/cka-5-7-quiz/</code> (ví dụ <code>02-cau2.mjs</code> cho câu 2).</li>
<li>Mở <code>chay/cka-5-7-quiz/audit-cau7.yaml</code>, đưa luật Metadata của Secret lên trên luật RequestResponse rồi chạy lại <code>07-cau7.mjs</code> để tự thấy mức của <code>create secrets</code> đổi từ RequestResponse sang Metadata.</li>
<li>Mở <code>chay/cka-5-7-quiz/03-cau3.mjs</code>, đổi <code>batLai</code> thành 300 rồi chạy lại: script phải in "còn hạn 65 ngày, kubelet xin chứng chỉ mới ngay" (không có dòng reset/join). Rồi đổi lại 480: chứng chỉ phải hết hạn 115 ngày và script in dòng xoá node, reset, join. Đoán trước: ngưỡng nào của <code>batLai</code> làm kết quả đổi từ "còn hạn" sang "hết hạn"?</li>
<li>Trên ba máy ảo của bạn, làm tác vụ kiểu đề thi ở trên, rồi viết ba dòng về cuongthai.com như mô tả.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8, nói được vì sao từng phương án sai của câu 2, 5 và 7 sai, và <code>07-cau7.mjs</code> sau khi sửa in <code>Metadata</code> cho <code>create core/secrets</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">system:masters (nhóm toàn quyền)</span><span class="v">Nhóm trong chứng chỉ client mà kube-apiserver cho đi qua không hỏi RBAC; chỉ dùng cho lối vào khẩn cấp.</span></div>
<div class="kv"><span class="k">CSR (đơn xin ký chứng chỉ)</span><span class="v">Đối tượng chứa yêu cầu đã ký bằng khoá riêng của người xin; người duyệt chỉ duyệt hoặc từ chối, không sửa.</span></div>
<div class="kv"><span class="k">Impersonation (mạo danh bằng --as)</span><span class="v">Chạy lệnh với tên và nhóm của người khác để kiểm quyền; nhóm phải khai bằng <code>--as-group</code>.</span></div>
<div class="kv"><span class="k">Aggregated ClusterRole (role gộp)</span><span class="v">ClusterRole có <code>aggregationRule</code>; control plane ghi đè <code>rules</code> bằng luật của các mảnh có nhãn khớp.</span></div>
<div class="kv"><span class="k">Audit policy (chính sách audit)</span><span class="v">Danh sách luật chọn mức ghi (None, Metadata, Request, RequestResponse); luật khớp đầu tiên thắng.</span></div>
<div class="kv"><span class="k">EncryptionConfiguration (cấu hình mã hoá)</span><span class="v">Tệp khai provider mã hoá; provider đầu ghi, mọi provider được thử khi đọc.</span></div>
<div class="kv"><span class="k">Static pod restart (khởi động lại pod tĩnh)</span><span class="v">Dời manifest ra rồi vào lại thư mục manifests để tiến trình nạp chứng chỉ mới.</span></div>
<div class="kv"><span class="k">Break-glass (lối vào khẩn cấp)</span><span class="v">Danh tính mạnh nhất, cất kỹ, mỗi lần dùng phải để lại dấu vết.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Quyền của <code>admin.conf</code> nằm ở binding, quyền của <code>super-admin.conf</code> nằm ở nhóm <code>system:masters</code>; cái sau không RBAC nào chặn được nên phải cất kỹ và ghi sổ mỗi lần dùng.</li>
<li>Gia hạn chứng chỉ chỉ xong khi tiến trình đã được khởi động lại và <code>openssl s_client</code> cho thấy ngày mới; kubelet chỉ tự xoay nếu kịp, còn không thì đưa node ra rồi vào lại.</li>
<li>Người duyệt CSR chịu trách nhiệm từng ký tự của CN và O; <code>--as</code> không mang nhóm, hãy thêm <code>--as-group</code> hoặc dùng kubeconfig của chính người đó.</li>
<li>Rules của ClusterRole gộp do control plane viết lại; muốn thêm quyền thì thêm một mảnh có đúng nhãn.</li>
<li>Luật audit khớp đầu tiên thắng: luật cụ thể (Secret ở Metadata) phải đứng trên luật chung.</li>
<li>Provider đầu của EncryptionConfiguration ghi; <code>identity</code> ở cuối để đọc dữ liệu cũ, rồi ghi lại mọi Secret và kiểm trong etcd.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Trang chính thức đứng sau câu 1, 2 và 3: hạn một năm, renew, khởi động lại Pod control plane, kubelet tự xoay.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Certificate Signing Requests</span><span class="lc-sub">Trang chính thức về CSR cho câu 4: signerName, usages, expirationSeconds, quyền duyệt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing</span><span class="lc-sub">Bốn mức, giai đoạn và luật khớp đầu tiên, đứng sau câu 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Encrypting Confidential Data at Rest</span><span class="lc-sub">Provider, thứ tự, xoay khoá và cách kiểm trong etcd, đứng sau câu 8.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 5.6 Lab chương 5 + Mốc 5</span><span class="lc-sub">Bài lab tổng hợp và Mốc 5 bạn vừa làm xong; quiz này kiểm lại chương trước khi sang chương 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On a kubeadm cluster a teammate runs kubectl delete clusterrolebinding kubeadm:cluster-admins using admin.conf. Right after that, kubectl get nodes with admin.conf answers Forbidden. You are on the control plane with root access. What is the right way to get cluster-admin rights back?|||Trên một cụm kubeadm, một đồng đội dùng admin.conf chạy kubectl delete clusterrolebinding kubeadm:cluster-admins. Ngay sau đó kubectl get nodes bằng admin.conf trả Forbidden. Bạn đang đứng trên control plane với quyền root. Cách đúng để lấy lại quyền cluster-admin là gì?",
            "options": [
              "Edit admin.conf and renew its certificate, because the delete revoked it|||Sửa admin.conf và gia hạn chứng chỉ của nó, vì lệnh xoá đã thu hồi chứng chỉ đó",
              "Restore the latest etcd snapshot, because only a snapshot can recreate a deleted binding|||Khôi phục snapshot etcd gần nhất, vì chỉ snapshot mới tạo lại được một binding đã xoá",
              "Use super-admin.conf just for this emergency, recreate the binding, then lock the file away again|||Dùng super-admin.conf riêng cho lần khẩn cấp này, tạo lại binding, rồi cất kỹ tệp đó đi",
              "Copy kubelet.conf to ~/.kube/config, because the kubelet of the control plane node is trusted by the cluster|||Chép kubelet.conf vào ~/.kube/config, vì kubelet của node control plane được cụm tin cậy"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. admin.conf carries the group kubeadm:cluster-admins, and its power comes only from the ClusterRoleBinding to cluster-admin, so deleting the binding removes the power while the certificate stays valid (A is wrong: nothing was revoked). super-admin.conf carries O=system:masters, which the API server lets through without asking RBAC; that is exactly why it exists and why it must stay in a safe and every use must be logged. The tempting B is a sledgehammer: a restore rewinds the whole cluster to the snapshot time, while one binding can be recreated with one command. D is wrong because the node identity (group system:nodes) has no cluster-admin rights. Demo 01 shows the same result on a sample PKI built with openssl.|||VI: C đúng. admin.conf mang nhóm kubeadm:cluster-admins, và sức mạnh của nó chỉ đến từ ClusterRoleBinding tới cluster-admin; xoá binding là mất quyền trong khi chứng chỉ vẫn còn hạn (A sai: không có gì bị thu hồi). super-admin.conf mang O=system:masters, nhóm mà kube-apiserver cho đi qua mà không hỏi RBAC; đó chính là lý do nó tồn tại và vì sao phải cất kỹ, có ghi sổ. Phương án B hấp dẫn nhưng quá tay: khôi phục kéo cả cụm về thời điểm snapshot, trong khi một binding tạo lại được bằng một lệnh. D sai vì danh tính node (nhóm system:nodes) không có quyền cluster-admin. Demo 01 cho thấy đúng kết quả đó trên một PKI mẫu dựng bằng openssl."
          },
          {
            "question": "Ten days before expiry you run sudo kubeadm certs renew all on the only control plane. kubeadm certs check-expiration now shows about 364d for the leaf certificates and kubectl get nodes works. What must you still do?|||Còn mười ngày nữa chứng chỉ hết hạn, bạn chạy sudo kubeadm certs renew all trên control plane duy nhất. kubeadm certs check-expiration giờ ghi khoảng 364d cho các chứng chỉ lá và kubectl get nodes chạy được. Bạn còn phải làm gì?",
            "options": [
              "Restart the four control plane static pods and copy the new admin.conf to ~/.kube/config|||Khởi động lại bốn static pod của control plane và chép admin.conf mới vào ~/.kube/config",
              "Nothing: check-expiration reading 364d proves the running processes already use the new certificates|||Không cần gì: check-expiration ghi 364d chứng tỏ các tiến trình đang chạy đã dùng chứng chỉ mới",
              "Run kubeadm certs renew ca as well, so the new leaf certificates are signed by a fresh CA|||Chạy thêm kubeadm certs renew ca để các chứng chỉ lá mới được ký bởi một CA mới",
              "Reboot the workers, because their kubelet certificates are the ones about to expire|||Khởi động lại các worker, vì chứng chỉ kubelet của chúng mới là cái sắp hết hạn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. check-expiration reads the files on disk, but not every control plane component reloads its certificates while running (the kubeadm page says so, and that is why it asks for a restart), so some keep the old one in memory; ten days later those connections would fail while the table still showed 364d. Demo 02 shows both numbers (365 on disk, 10 in the process) and an openssl verify 11 days later that fails only for the old one. openssl s_client on port 6443 shows which certificate the apiserver really serves, but only that one; it does not replace the restart. The tempting B confuses the file with the process. C is wrong because renew does not touch the CAs. D is wrong because the kubelet rotates its own client certificate and renew leaves kubelet.conf alone.|||VI: A đúng. check-expiration đọc tệp trên đĩa, nhưng không phải thành phần control plane nào cũng nạp lại chứng chỉ khi đang chạy (trang kubeadm nói vậy, và đó là lý do nó yêu cầu khởi động lại), nên có chỗ còn giữ bản cũ trong bộ nhớ; mười ngày sau các kết nối đó hỏng trong khi bảng vẫn ghi 364d. Demo 02 in cả hai số (365 trên đĩa, 10 trong tiến trình) và một lệnh openssl verify sau 11 ngày chỉ thất bại với bản cũ. openssl s_client vào cổng 6443 cho biết apiserver đang thật sự phục vụ chứng chỉ nào, nhưng chỉ đúng một chứng chỉ đó; nó không thay được bước khởi động lại. Phương án B hấp dẫn nhưng nhầm tệp với tiến trình. C sai vì renew không đụng tới CA. D sai vì kubelet tự xoay chứng chỉ client của nó và renew cố ý bỏ qua kubelet.conf."
          },
          {
            "question": "worker2 was switched off for more than a year. It boots as NotReady, the kubelet log shows an expired client certificate, and the control plane is healthy. Which fix does lesson 5.2 recommend as the surest?|||worker2 bị tắt máy hơn một năm. Bật lên thì NotReady, log kubelet báo chứng chỉ client đã hết hạn, còn control plane khoẻ. Cách sửa chắc nhất mà bài 5.2 nêu là gì?",
            "options": [
              "Run kubeadm certs renew all on worker2, then restart its kubelet|||Chạy kubeadm certs renew all trên worker2, rồi khởi động lại kubelet",
              "Wait: the kubelet rotates its own certificate as soon as it can reach the API server again|||Chờ: kubelet tự xoay chứng chỉ của nó ngay khi nối lại được tới kube-apiserver",
              "Copy admin.conf over /etc/kubernetes/kubelet.conf on worker2|||Chép admin.conf đè lên /etc/kubernetes/kubelet.conf trên worker2",
              "Delete the node, run kubeadm reset on worker2, then join it again with a new token|||Xoá node khỏi cụm, kubeadm reset trên worker2, rồi join lại bằng token mới"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The kubelet asks for a new certificate in a window of its lifetime and only while it is running and can reach the API server; a node that slept through the window comes back with an expired certificate and cannot ask for another one (demo 03 computes the window and the miss from assumed numbers). Taking the node out and joining it again is the safest path. A is wrong: a worker holds no CA key and renew skips kubelet.conf by design. B is the tempting one but the certificate is already expired. C would give a node the cluster-admin identity, a serious security mistake.|||VI: D đúng. Kubelet xin chứng chỉ mới trong một cửa sổ của vòng đời và chỉ khi nó đang chạy và nối được tới kube-apiserver; node ngủ qua cửa sổ đó bật lại với chứng chỉ đã hết hạn và không còn xin được cái khác (demo 03 tính cửa sổ và việc lỡ nó từ số giả định). Đưa node ra rồi vào lại là đường an toàn nhất. A sai: worker không có khoá CA và renew cố ý bỏ qua kubelet.conf. B là phương án hấp dẫn nhưng chứng chỉ đã hết hạn rồi. C trao danh tính cluster-admin cho một node, một lỗi bảo mật nặng."
          },
          {
            "question": "A new intern submits a CertificateSigningRequest for an with signerName kubernetes.io/kube-apiserver-client and usages client auth. You decode the request and see CN=an, O=system:masters. It is Pending. What do you do?|||Một bạn thực tập mới nộp CertificateSigningRequest cho an với signerName kubernetes.io/kube-apiserver-client và usages client auth. Bạn giải mã request thì thấy CN=an, O=system:masters. Đơn đang Pending. Bạn làm gì?",
            "options": [
              "Approve it, then delete the cluster-admin binding for them, because RBAC will block the rest|||Duyệt, rồi xoá binding cluster-admin của họ, vì RBAC sẽ chặn phần còn lại",
              "Deny it and ask them to submit again with the group they really need (for example O=labflow-dev)|||Từ chối và bảo họ nộp lại với đúng nhóm họ cần (ví dụ O=labflow-dev)",
              "Approve it after editing O to labflow-dev inside the CSR object|||Duyệt sau khi sửa O thành labflow-dev ngay trong đối tượng CSR",
              "Approve it, because the client signer only allows client auth so there is no risk|||Duyệt, vì signer client chỉ cho phép client auth nên không có rủi ro"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The subject is written by the requester and the approver answers for every character of CN and O. A person with O=system:masters skips authorization, so no binding can take their rights away (A is wrong, and demo 01 shows the group is not looked up in RBAC). C is impossible in practice: the subject sits inside a request signed with the requester's private key, so you can only approve or deny, not edit it for them. D mixes up what the signer limits (the usages) with what it does not limit (the subject). Demo 04 reads both subjects from real CSRs made with openssl; the rule that rejects system:* groups is a team convention from lab 5.6, not a hard Kubernetes rule.|||VI: B đúng. Chủ thể do người xin viết và người duyệt chịu trách nhiệm từng ký tự của CN và O. Người có O=system:masters bỏ qua phân quyền nên không binding nào lấy quyền lại được (A sai, và demo 01 cho thấy nhóm này không được tra trong RBAC). C không làm được: chủ thể nằm trong một request đã ký bằng khoá riêng của người xin, nên bạn chỉ duyệt hoặc từ chối, không sửa hộ. D nhầm điều signer giới hạn (usages) với điều nó không giới hạn (chủ thể). Demo 04 đọc hai chủ thể từ CSR thật tạo bằng openssl; luật từ chối nhóm system:* là quy ước của đội trong lab 5.6, không phải luật cứng của Kubernetes."
          },
          {
            "question": "The Role dev-reader and a RoleBinding to the group labflow-dev exist in namespace dev, and an's certificate has O=labflow-dev. You test with kubectl auth can-i list pods -n dev --as an and get no. What is the cause and the fix?|||Trong namespace dev đã có Role dev-reader và một RoleBinding gắn nhóm labflow-dev, chứng chỉ của an có O=labflow-dev. Bạn thử kubectl auth can-i list pods -n dev --as an và nhận no. Nguyên nhân và cách sửa là gì?",
            "options": [
              "The RoleBinding must become a ClusterRoleBinding, because groups are cluster-wide and a namespace cannot see them|||RoleBinding phải đổi thành ClusterRoleBinding, vì nhóm có phạm vi toàn cụm nên namespace không thấy được",
              "The CSR was never approved, so an has no rights yet|||CSR chưa được duyệt nên an chưa có quyền nào",
              "A deny rule is missing, because without one the answer defaults to no|||Thiếu một luật deny, vì không có thì mặc định trả no",
              "--as sends only the name, not the group; add --as-group labflow-dev or use an's own kubeconfig|||--as chỉ gửi tên, không gửi nhóm; thêm --as-group labflow-dev hoặc dùng kubeconfig của an"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The binding names the group, but impersonation with --as gives the API server only the user name; the group is in the certificate, which you are not holding. Demo 05 shows no without the group, yes with --as-group (or with the user's own kubeconfig), no for prod (a RoleBinding only works inside its namespace) and no for delete (RBAC only adds rights). A is the tempting wrong answer: a ClusterRoleBinding would give far more than needed. B is wrong because --as an does not use an's certificate at all, so approval of the CSR cannot change this answer. C is wrong because RBAC has no deny rules; it only adds permissions.|||VI: D đúng. Binding gắn tên nhóm, nhưng mạo danh bằng --as chỉ đưa cho kube-apiserver tên người dùng; nhóm nằm trong chứng chỉ mà bạn không cầm. Demo 05 cho thấy no khi thiếu nhóm, yes khi có --as-group (hoặc dùng kubeconfig của chính người đó), no với prod (RoleBinding chỉ hiệu lực trong namespace của nó) và no với delete (RBAC chỉ cộng quyền). A là câu sai hấp dẫn nhất: ClusterRoleBinding sẽ cho quá nhiều. B sai vì --as an không hề dùng chứng chỉ của an, nên việc duyệt CSR không thể làm đổi câu trả lời này. C sai vì RBAC không có luật deny; nó chỉ cộng quyền."
          },
          {
            "question": "ClusterRole labflow-ops has an aggregationRule selecting the label labflow.example/aggregate-to-ops: \"true\". Someone adds pods/exec directly in its rules with kubectl edit; an hour later the rule is gone. A separate piece labflow-ops-exec carries the label with the value \"tru\". What is the right way to grant exec?|||ClusterRole labflow-ops có aggregationRule chọn nhãn labflow.example/aggregate-to-ops: \"true\". Có người thêm pods/exec thẳng vào rules bằng kubectl edit; một giờ sau luật biến mất. Một mảnh riêng labflow-ops-exec mang nhãn nhưng giá trị là \"tru\". Cách đúng để cấp exec là gì?",
            "options": [
              "Put the rule in a separate piece ClusterRole whose label value is exactly \"true\"|||Đặt luật vào một ClusterRole mảnh riêng có giá trị nhãn đúng là \"true\"",
              "Restart kube-apiserver after the edit so that the hand-written rule is loaded and kept|||Khởi động lại kube-apiserver sau khi sửa để luật gõ tay được nạp và giữ lại",
              "Add the verb escalate to the rule so it cannot be overwritten|||Thêm động từ escalate vào luật để nó không bị ghi đè",
              "Replace the ClusterRoleBinding with a RoleBinding so the aggregation applies|||Thay ClusterRoleBinding bằng RoleBinding để việc gộp có hiệu lực"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. For an aggregated ClusterRole the control plane keeps rewriting rules from the pieces whose labels match; anything typed by hand is overwritten, and a label with a wrong value (tru) silently selects nothing. Demo 06 reproduces the four steps: first merge, hand edit, overwrite, then the piece joins after the label is fixed. B is the tempting wrong answer: it is not a bug, it is the documented design. C is wrong because escalate is about creating roles with more rights than you hold, not about overwriting. D is wrong because the binding type decides scope, not whether aggregation runs.|||VI: A đúng. Với ClusterRole gộp, control plane liên tục viết lại rules từ các mảnh có nhãn khớp; thứ gõ tay bị ghi đè, và nhãn sai giá trị (tru) lặng lẽ không chọn được gì. Demo 06 tái hiện bốn bước: gộp lần đầu, sửa tay, bị ghi đè, rồi mảnh được nhận sau khi sửa nhãn. B là phương án hấp dẫn nhưng sai: đó không phải lỗi mà là thiết kế được ghi trong tài liệu. C sai vì escalate liên quan việc tạo role có nhiều quyền hơn bạn đang có, không liên quan chuyện bị ghi đè. D sai vì loại binding quyết định phạm vi, không quyết định việc gộp có chạy hay không."
          },
          {
            "question": "An audit policy has these rules in order: (1) None for kube-proxy watches, (2) RequestResponse for create/update/patch/delete on every resource of the core group, (3) Metadata for secrets and configmaps, (4) Metadata for everything else. A user runs kubectl create secret generic db --from-literal=password=... What does audit.log hold for this request?|||Một chính sách audit có các luật theo thứ tự: (1) None cho watch của kube-proxy, (2) RequestResponse cho create/update/patch/delete trên mọi tài nguyên của nhóm core, (3) Metadata cho secrets và configmaps, (4) Metadata cho phần còn lại. Một người chạy kubectl create secret generic db --from-literal=password=... audit.log ghi gì cho yêu cầu này?",
            "options": [
              "Only Metadata, because rule 3 names secrets explicitly and the more specific rule wins|||Chỉ Metadata, vì luật 3 nêu đích danh secrets và luật cụ thể hơn thì thắng",
              "Request and response bodies, password included, because rule 2 matches first|||Cả thân yêu cầu lẫn phản hồi, gồm cả mật khẩu, vì luật 2 khớp trước",
              "Nothing, because Secrets are never audited|||Không gì cả, vì Secret không bao giờ bị audit",
              "Two events, one Metadata and one RequestResponse|||Hai sự kiện, một Metadata và một RequestResponse"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Rules are checked from the top and the first match decides the level; rule 2 matches a create on any core resource, secrets included, so the body goes into the log. Demo 07 prints the level and the rule number before and after moving the Secret rule above the RequestResponse rule: the create on secrets goes from RequestResponse to Metadata. A is the tempting mistake: specific does not beat early. C is wrong: this policy exists, so the cluster does audit, and no rule here silences secrets. D is wrong because each request is judged by one rule (the first match) and the policy omits the RequestReceived stage, so it leaves one event.|||VI: B đúng. Luật được xét từ trên xuống và luật khớp đầu tiên quyết định mức; luật 2 khớp mọi create trên tài nguyên nhóm core, kể cả secrets, nên thân yêu cầu vào log. Demo 07 in mức và số luật trước và sau khi đưa luật Secret lên trên luật RequestResponse: create secrets đổi từ RequestResponse sang Metadata. A là lỗi hay gặp: cụ thể không thắng sớm. C sai: chính sách này đã có nên cụm có audit, và không luật nào ở đây tắt secrets. D sai vì mỗi yêu cầu được xét bằng một luật (luật khớp đầu tiên) và chính sách bỏ giai đoạn RequestReceived nên chỉ để lại một sự kiện."
          },
          {
            "question": "EncryptionConfiguration for secrets lists identity: {} first and aescbc second. etcdctl get on a new Secret still shows the password in clear text. What is the right fix?|||EncryptionConfiguration cho secrets liệt kê identity: {} trước và aescbc sau. etcdctl get một Secret mới vẫn thấy mật khẩu ở dạng chữ trần. Cách sửa đúng là gì?",
            "options": [
              "Restart etcd so it loads the encryption settings|||Khởi động lại etcd để nó nạp cấu hình mã hoá",
              "Delete the identity line, restart kube-apiserver, and let it encrypt the old Secrets as they are read|||Xoá dòng identity, khởi động lại kube-apiserver, để nó mã hoá Secret cũ mỗi khi chúng được đọc",
              "Put aescbc first, keep identity last, reload the apiserver, then rewrite every Secret|||Đưa aescbc lên đầu, để identity cuối, nạp lại apiserver, rồi ghi lại mọi Secret",
              "Run etcdctl defrag so old data is rewritten in encrypted form|||Chạy etcdctl defrag để dữ liệu cũ được ghi lại ở dạng đã mã hoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The first provider is the one used to write, so identity first means new Secrets are stored in clear text; identity stays last so the old clear text Secrets can still be read during the change, and they are only encrypted when written again with replace. Demo 08 compares the three files. A is wrong because etcd stores whatever kube-apiserver sends; encryption is done by the API server. B is the tempting one, but without identity nothing can read the old clear text data. D is wrong: defrag reshapes the file and does not re-encrypt anything. The final etcdctl check is the only proof.|||VI: C đúng. Provider đầu tiên là cái dùng để ghi, nên identity đứng đầu nghĩa là Secret mới lưu chữ trần; identity ở cuối để vẫn đọc được Secret cũ còn là chữ trần trong lúc chuyển đổi, và chúng chỉ được mã hoá khi bị ghi lại bằng replace. Demo 08 so sánh ba tệp. A sai vì etcd lưu đúng thứ kube-apiserver gửi; việc mã hoá do kube-apiserver làm. B là phương án hấp dẫn nhưng bỏ identity thì không còn gì đọc được dữ liệu chữ trần cũ. D sai: defrag chỉ sắp xếp lại tệp, không mã hoá lại gì. Lần kiểm etcdctl cuối cùng là bằng chứng duy nhất."
          }
        ]
      },
    },
  ],
};
