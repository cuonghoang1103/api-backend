/**
 * kubernetes — Chapter 3 — Services and networking / Chương 3 — Service và mạng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T13:09. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 3 — Services and networking|||Chương 3 — Service và mạng",
  description: "Pod gọi nhau bằng tên, và đưa ra ngoài.",
  lessons: [
    {
      title: "3.1 — Service types: ClusterIP, NodePort, LoadBalancer|||3.1 — Các loại Service",
      slug: "k8s-3-1-service",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao không gọi IP Pod, đọc EndpointSlice, chọn đúng ClusterIP/NodePort/LoadBalancer và lần ra chỗ hỏng khi gọi Service không được.",
      content: `${SL('k8s-03-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Service types</span>
<h2>Pods are replaced all the time; the switchboard number stays put</h2>
<p class="lead">Your API has 3 Pods, each with its own IP address, and any of them can be replaced at any moment. Which address should the web app call? After this lesson you can explain why Pod IPs are not usable, read the EndpointSlice directory, choose between ClusterIP, NodePort and LoadBalancer, and trace the fault when a Service cannot be reached.</p>
<p>The lesson uses the kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Without a cluster you can still learn: the simulations run on Node 22 or newer.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>: a Service is a fixed address and name in front of ever-changing Pods, like a service name on a Compose network.</p></div>
<p>Within this course, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a> used selectors (label filters) to pick Pods. This lesson goes one level down: how the directory is built, where packets go, and how far each Service type opens the door. In <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a> you will apply it to the “LabFlow on Kubernetes” project milestone.</p>

<h3>1. Why Pod IPs are not usable</h3>
<p>Every Pod has its own IP, and other Pods in the cluster can call it directly. The problem is not <em>whether you can call it</em> but that the IP <strong>does not live long</strong>. A deleted Pod does not come back: the Deployment creates a <em>new</em> Pod, usually with a different IP.</p>
<p><strong>Analogy:</strong> you save the private mobile number of one employee on duty at a restaurant. Their shift ends, someone else comes in, and your saved number is useless. The restaurant needs a <strong>switchboard number</strong> that never changes and forwards the call to whoever is on duty. That switchboard is the <strong>Service</strong>.</p>
<table>
<thead><tr><th>What changes Pod IPs</th><th>When you meet it</th></tr></thead>
<tbody>
<tr><td>Releasing a new version (rolling update)</td><td>Every deploy</td></tr>
<tr><td>A Pod is deleted, or a node fails and the Pod is replaced</td><td>Incidents, machine maintenance</td></tr>
<tr><td>Scaling replicas up or down</td><td>Busy and quiet hours</td></tr>
</tbody>
</table>
<p>A common mix-up: a <em>container</em> restarting <em>inside the same Pod</em> keeps the Pod IP. The IP changes when the <em>Pod</em> is replaced.</p>
<p>The next program creates “Pods” as real HTTP servers on your machine, and a “Service” as a fixed port in front of them. It is a simulation, not Kubernetes (its messages are in Vietnamese):</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/02-ip-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/
Bỏ qua: IP ảo, iptables, nhiều node. "Địa chỉ Pod" ở đây là một cổng; kube-proxy chọn ngẫu nhiên, mô phỏng chia lần lượt.

Lúc đầu
  gọi thẳng pod-a (:19901):  pod-a
  gọi qua Service (:19900), 4 kết nối mới:  pod-a pod-b pod-c pod-a

pod-a chết, pod-d được dựng bù ở ĐỊA CHỈ KHÁC
  gọi thẳng địa chỉ cũ (:19901):  LỖI ECONNREFUSED
  gọi qua Service (:19900), 4 kết nối mới:  pod-c pod-d pod-b pod-c

Cùng Service, nhưng client GIỮ kết nối (keep-alive), 6 request:
  pod-d pod-d pod-d pod-d pod-d pod-d
Mỗi request một kết nối mới, 6 request:
  pod-b pod-c pod-d pod-b pod-c pod-d</div>
<p>Read three things. One: the hard-coded address dies with the Pod (<code>ECONNREFUSED</code> — nobody listens on that port; see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-4b-loi-mang-trong-log">reading network errors in logs</a>). Two: calling through the “Service” you never need to know which Pod was replaced. Three, important and surprising to many: when the client <strong>keeps the connection open</strong> (keep-alive — one connection reused for many requests), all 6 requests land on one Pod. Section 4 explains.</p>

<h3>2. Endpoints: the directory behind a Service</h3>
<p>A Service does not know by itself which Pods are alive. A controller in the control plane (the brain of the cluster) watches Pods and writes the list into an <strong>EndpointSlice</strong> object. Each entry is an <strong>endpoint</strong>: Pod IP, port and state.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You create a Service</span><span class="lz-d">A selector and ports. No Pod IPs.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The controller finds Pods</span><span class="lz-d">Only in the same namespace; a Pod must carry every label in the selector.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">It writes EndpointSlices</span><span class="lz-d">IP, target port and state of each Pod.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pods change, so does the list</span><span class="lz-d">This loop never stops and needs nothing from you.</span></div>
</div>
<p>Each endpoint has three flags under <code>conditions</code>:</p>
<table>
<thead><tr><th>Flag</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>serving</code></td><td>For Pods it maps to the Pod Ready condition</td></tr>
<tr><td><code>terminating</code></td><td>The Pod was asked to be deleted but is not gone yet</td></tr>
<tr><td><code>ready</code></td><td>Essentially serving <em>and</em> not terminating: may take new traffic</td></tr>
</tbody>
</table>
<p>Where does Ready come from? From the <strong>readiness probe</strong>: the kubelet (the shift manager on each node) periodically asks the container whether it can take customers. Without a probe, a running container counts as ready, even while the app inside is still connecting to its database. Probes are covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</p>
<p>This is the Deployment of the lesson. The <code>busybox:1.36</code> image plays the LabFlow API: each Pod runs a tiny web server whose home page returns the <em>Pod name</em>, and the probe reads <code>/ready.html</code>. Delete that file and the Pod becomes not ready without dying.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-1
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-1
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - mkdir -p /www &amp;&amp; hostname &gt; /www/index.html &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www
          ports:
            - name: http
              containerPort: 3000
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http
            periodSeconds: 2
            failureThreshold: 1</code></pre>
<p>A simulation of the directory builder reads that exact file plus the <code>labflow-api</code> Service (section 3) at four moments. At moment 3, api-2 has recovered:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/03-endpoint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/endpoint-slices/
Bỏ qua: tên EndpointSlice, chia nhiều lát, độ trễ lan truyền. IP Pod là số bịa cho dễ đọc.

1. Đủ 3 Pod, đều Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-3  10.244.1.13:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-2, api-3

2. api-2 trượt readiness probe
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=false serving=false terminating=false
  api-3  10.244.1.13:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-3

3. api-3 đang bị xoá, api-4 vừa tạo nhưng chưa Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-3  10.244.1.13:3000  ready=false serving=true terminating=true
  api-4  10.244.2.27:3000  ready=false serving=false terminating=false
  → kết nối mới được chia cho: api-1, api-2

4. api-3 đã đi hẳn, api-4 Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-4  10.244.2.27:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-2, api-4</div>
<p>Moment 2: the Pod failing its probe <strong>is still listed</strong>, only with <code>ready=false</code>. Moment 3: a terminating Pod may still be <code>serving=true</code> but is <code>ready=false</code>. The documentation adds an exception this simulation skips: if <em>all</em> endpoints are terminating, kube-proxy may still send traffic to those that are serving.</p>
<div class="callout warn"><p><strong>Do not rely on <code>kubectl get endpoints</code> in new scripts.</strong> The old <code>Endpoints</code> API has been deprecated since Kubernetes 1.33; read <code>endpointslices</code>. One Service may have several EndpointSlices (by default at most 100 endpoints each), so filter by the <code>kubernetes.io/service-name</code> label instead of guessing names.</p></div>

<h3>3. ClusterIP, NodePort, LoadBalancer: three nested doors</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ClusterIP</span><span class="v">The default. A virtual IP reachable only from inside the cluster. Like an internal extension number.</span></div>
<div class="kv"><span class="k">NodePort</span><span class="v">Also opens a port on every node, by default in 30000–32767. Like a numbered side door.</span></div>
<div class="kv"><span class="k">LoadBalancer</span><span class="v">Also asks for an external load balancer, usually created by a cloud provider. Like a main gate with a guard sharing out visitors.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">LoadBalancer</span><span class="lz-v">External address → (by default) into the nodePort. Includes both layers below.</span></div>
<div class="lz-layer"><span class="lz-k">NodePort</span><span class="lz-v">Node-IP:30080 → forwarded to the Service. Includes the layer below.</span></div>
<div class="lz-layer"><span class="lz-k">ClusterIP</span><span class="lz-v">Virtual IP:port, Service name → one Ready Pod on targetPort.</span></div>
<div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">The app in the container listens on port 3000 by itself. <code>containerPort: 3000</code> only records that.</span></div>
</div>
<p>The four Services of the lesson. Note three port numbers: <code>port</code> belongs to the Service, <code>targetPort</code> is where the container receives (here by <strong>name</strong>, <code>http</code>, so changing the number in the Deployment needs no Service edit), <code>nodePort</code> is opened on nodes. Omit <code>targetPort</code> and it equals <code>port</code>. With several ports, every port must be named.</p>
<p><strong><code>containerPort</code> does not open a port.</strong> The number is mainly a declaration, documentation for readers: declaring it opens nothing, and leaving it out blocks nothing. A port is open because <em>the app listens on it</em> (for example <code>app.listen(3000, '0.0.0.0')</code> in Express, or <code>httpd -p 3000</code> above). It is like a room number plate: hanging the plate does not put anyone in the room, and removing it does not make the occupant leave. This is also a common interview question.</p>
<table>
<thead><tr><th>The app listens on 3000, and…</th><th>Result</th></tr></thead>
<tbody>
<tr><td><code>targetPort: 3000</code>, the Pod declares no <code>containerPort</code></td><td>Works: the Service sends straight to number 3000</td></tr>
<tr><td><code>targetPort: http</code>, the Pod has a port with <code>name: http</code>, <code>containerPort: 3000</code></td><td>Works: the name is turned into number 3000</td></tr>
<tr><td><code>targetPort: http</code>, the Pod has no port named <code>http</code></td><td>Fails: there is no number for that name</td></tr>
<tr><td><code>containerPort: 8080</code> and <code>targetPort: 8080</code>, but the app listens on 3000</td><td>Fails: nobody listens on 8080</td></tr>
</tbody>
</table>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-1
spec:
  type: ClusterIP
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-nodeport
  namespace: bai-3-1
spec:
  type: NodePort
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
      nodePort: 30080
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-lb
  namespace: bai-3-1
spec:
  type: LoadBalancer
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-headless
  namespace: bai-3-1
spec:
  clusterIP: None
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 3000
      targetPort: http</code></pre>
<p>You need not start from a blank file. <code>kubectl</code> can generate a skeleton without a cluster (really run on the authoring machine, kubectl 1.34.1):</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/01-sinh.mjs</code></pre>
<div class="out">labflow-api.yaml: Namespace/bai-3-1, Deployment/labflow-api
labflow-services.yaml: Service/labflow-api, Service/labflow-api-nodeport, Service/labflow-api-lb, Service/labflow-api-headless
labflow-ngoai.yaml: Service/bao-cao, Service/postgres-ngoai, EndpointSlice/postgres-ngoai-1

$ kubectl create service nodeport labflow-api --tcp=80:3000 --node-port=30080 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    nodePort: 30080
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: NodePort
status:
  loadBalancer: {}

$ kubectl create service clusterip labflow-api-headless --clusterip=None --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api-headless
  name: labflow-api-headless
spec:
  clusterIP: None
  selector:
    app: labflow-api-headless
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the generated skeleton derives the selector from the Service NAME.</strong> Look at the second one: the name is <code>labflow-api-headless</code>, so the selector became <code>app: labflow-api-headless</code>, while our Pods carry <code>app: labflow-api</code>. Applying it raises no error and the directory stays empty. Always re-read selector and ports after generating.</p></div>
<p>What does each type receive? A simulation reads the two Service files, assuming a cluster with no load balancer provider:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/04-loai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Giả định: cụm KHÔNG có bộ cấp load balancer. Bỏ qua: IP thật, tường lửa.

labflow-api            ClusterIP     có clusterIP (gọi được từ trong cụm)
labflow-api-nodeport   NodePort      có clusterIP (gọi được từ trong cụm); nodePort 30080 trên MỌI node
labflow-api-lb         LoadBalancer  có clusterIP (gọi được từ trong cụm); nodePort (tự cấp trong 30000-32767) trên MỌI node; địa chỉ ngoài: CHỜ (pending)
labflow-api-headless   Headless      không có IP ảo; DNS trả thẳng IP các Pod
bao-cao                ExternalName  chỉ là bí danh DNS → reports.example.com
postgres-ngoai         ClusterIP     có clusterIP (gọi được từ trong cụm); không selector → bạn tự viết EndpointSlice</div>
<p><strong>LoadBalancer on kind:</strong> Kubernetes ships no load balancer of its own; a cloud or an add-on must provide it. With nobody doing that, the external address column (<code>EXTERNAL-IP</code>) stays <code>&lt;pending&gt;</code>. That is not a YAML error. To try it on kind, the kind project has <code>cloud-provider-kind</code>, a program you run separately on your machine (it needs rights to open ports and to reach Docker).</p>
<p>On a cloud, each LoadBalancer Service usually brings its own load balancer, billed separately (see your provider’s pricing page). With 10 APIs to publish, teams normally open <em>one</em> door and route by hostname with <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Ingress</a> or the <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a>.</p>

<h3>4. Where packets go, and why keep-alive piles up load</h3>
<p><strong>A ClusterIP is a virtual address:</strong> no machine “holds” it. On every node, <strong>kube-proxy</strong> watches Services and EndpointSlices and installs forwarding rules in the Linux kernel. The Linux default (1.37 docs) is <code>iptables</code> mode; <code>ipvs</code> has been deprecated since 1.35 and <code>nftables</code> is the replacement path. Your app’s packets <strong>do not pass through</strong> the kube-proxy process in these modes; the kernel rewrites the destination itself (a form of <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">NAT — network address translation</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · web</span><span class="lz-t">calls http://labflow-api</span><span class="lz-d">Asks DNS and gets the Service ClusterIP.</span></div>
<div class="lz-step"><span class="lz-k">2 · node kernel</span><span class="lz-t">matches the ClusterIP:80 rule</span><span class="lz-d">Picks one ready endpoint (iptables: at random).</span></div>
<div class="lz-step"><span class="lz-k">3 · rewrite</span><span class="lz-t">to Pod-IP:3000</span><span class="lz-d">The Pod may be on another node.</span></div>
<div class="lz-step"><span class="lz-k">4 · whole connection</span><span class="lz-t">sticks to that Pod</span><span class="lz-d">Later requests on the same connection are not re-picked.</span></div>
</div>
<p>A Service works at <strong>layer 4</strong> (TCP/UDP connections) and does not read individual HTTP requests — unlike a layer 7 reverse proxy, see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-1-l4-l7">L4 and L7 load balancing</a>. So a <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">connection pool</a> in Node, or HTTP/2 and gRPC connections, can push most of the load onto a few Pods, and newly added Pods receive nothing until new connections open. Do not expect a Service to “balance requests”: it balances connections. Remedies: give connections a maximum lifetime so they reopen, or put a layer 7 balancer in front.</p>
<p>If you instead <em>want</em> one client to stay on one Pod, set <code>sessionAffinity: ClientIP</code> (kept 10800 seconds by default). It relies on the source IP, so many people behind one IP pile onto one Pod. Login state still belongs in Redis or a database, not in Pod memory.</p>
<p>Because these are rules per protocol and port, do not test a Service with <code>ping</code>. Call the real port with <code>curl</code> or <code>wget</code>.</p>

<h3>5. NodePort and <code>externalTrafficPolicy</code></h3>
<p><code>externalTrafficPolicy</code> has two values. <code>Cluster</code> (default): whichever node receives the packet may forward it to a Pod on any node, but the source IP is rewritten (SNAT — source address translation). <code>Local</code>: forward only to Pods <em>on that node</em>, keeping the client IP; a node without Pods drops the packet.</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/04-loai.mjs</code></pre>
<div class="out">Hai Pod đều nằm trên node "worker". Khách ở ngoài gọi &lt;IP node&gt;:30080:
externalTrafficPolicy: Cluster
  vào control-plane → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
  vào worker        → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
  vào worker2       → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
externalTrafficPolicy: Local
  vào control-plane → BỊ BỎ gói (node này không có Pod nào)
  vào worker        → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP của khách
  vào worker2       → BỊ BỎ gói (node này không có Pod nào)</div>
<p>In the simulation <code>control-plane</code> has no API Pod because a multi-node kind cluster puts a <strong>taint</strong> (a “keep Pods away” mark on a node) on it. A Pod without a <strong>toleration</strong> (a permit to put up with that mark) is normally not scheduled there.</p>
<p><strong>So on a cloud, does <code>Local</code> drop requests at random?</strong> With <code>type: LoadBalancer</code> plus <code>Local</code>, Kubernetes also allocates a health check port, <code>spec.healthCheckNodePort</code>. The load balancer, <em>if the provider supports it</em>, checks that port on each node and sends clients only to nodes with a local endpoint (a Pod able to take traffic on that very node):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The load balancer asks each node</span><span class="lz-d">It calls <code>/healthz</code> on the <code>healthCheckNodePort</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The node answers</span><span class="lz-d">With a local endpoint it reports healthy; without one, unhealthy.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Only healthy nodes get traffic</span><span class="lz-d">A node without Pods is taken off the list.</span></div>
</div>
<p>The checks run periodically, so right after a Pod leaves a node there can still be a short window in which the load balancer does not know yet. And if you call <code>&lt;node IP&gt;:nodePort</code> of a NodePort Service directly, <strong>this mechanism does not exist</strong>: hit a node without Pods and you get no response.</p>
<p>This touches real work: per-IP rate limiting and client IP logging are wrong if the app only sees a node’s IP.</p>

<h3>6. Three special kinds: headless, no selector, ExternalName</h3>
<p><strong>Headless Service</strong>: <code>clusterIP: None</code>. No virtual IP; DNS returns the Pod IPs <em>directly</em>, and the client picks one and calls the container port. Use it when the client must know individual Pods, for example a replicated database (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet, lesson 5.2</a>).</p>
<p>The other two point <em>outside</em> the cluster:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: bao-cao
  namespace: bai-3-1
spec:
  type: ExternalName
  externalName: reports.example.com
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-ngoai
  namespace: bai-3-1
spec:
  ports:
    - name: postgres
      port: 5432
      targetPort: 5432
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: postgres-ngoai-1
  namespace: bai-3-1
  labels:
    kubernetes.io/service-name: postgres-ngoai
addressType: IPv4
ports:
  - name: postgres
    protocol: TCP
    port: 5432
endpoints:
  - addresses:
      - "192.0.2.10"</code></pre>
<ul>
<li><code>ExternalName</code> is only a DNS alias (a CNAME record) and forwards nothing. Since the app calls the name <code>bao-cao</code>, the HTTP Host header or the target’s TLS certificate may not match.</li>
<li>A Service <strong>without a selector</strong>: Kubernetes builds no directory; you write the EndpointSlice and label it <code>kubernetes.io/service-name</code>. Example: a PostgreSQL still outside the cluster. <code>192.0.2.10</code> is a documentation address; replace it with your real IP. Addresses such as <code>127.0.0.1</code> are not allowed.</li>
</ul>

<h3>7. Finding a Service by name — and the environment variable trap</h3>
<p>The usual way is cluster DNS (CoreDNS): within the same namespace, <code>http://labflow-api</code> is enough. Full naming rules and resolution debugging are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a>.</p>
<p>The kubelet also injects <strong>environment variables</strong> describing the Services that existed <em>when the Pod started</em>. For a Service named <code>redis</code> in the same namespace:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/05-bien-moi-truong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Chỉ in biến của Service redis (một cổng, không đặt tên).
Bỏ qua: Service nhiều cổng hoặc cổng có tên, biến của Service khác (vd KUBERNETES_*). IP 10.96.0.50 là số bịa.

REDIS_SERVICE_HOST=10.96.0.50
REDIS_SERVICE_PORT=6379
REDIS_PORT=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP_PROTO=tcp
REDIS_PORT_6379_TCP_PORT=6379
REDIS_PORT_6379_TCP_ADDR=10.96.0.50

Mã Node hay viết:  Number(process.env.REDIS_PORT ?? 6379)
  khi không có biến : 6379
  trong Pod ở trên  : NaN</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a Service named <code>redis</code> turns <code>REDIS_PORT</code> into something that is not a number.</strong> An Express app reading <code>process.env.REDIS_PORT</code> gets a <code>tcp://…</code> string and computes <code>NaN</code>, although it ran fine on Docker Compose. Avoid it: always set the variable yourself in the manifest, use an app-specific variable name, or set <code>enableServiceLinks: false</code> in the Pod spec.</p></div>

<h3>8. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Accept the Service, allocate ClusterIP and nodePort, store them.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Runs readiness probes and reports whether the Pod is Ready.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">EndpointSlice controller</div><div class="lz-nsub">Matches Services with Pods and writes the directory.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy on each node</div><div class="lz-nsub">Turns the directory into rules in the Linux kernel.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Answers “which address is labflow-api”.</div></div></div>
</div>
<p>The API server is not on the path of user requests. It only keeps the map.</p>

<h3>9. Step by step on your kind cluster</h3>
<p>Create the YAML files shown above in <code>chay/k8s-3-1-service/</code>. <strong>Step 1 — build and look:</strong></p>
<pre><code class="language-bash">kubectl config current-context     # must be kind-labflow
kubectl apply -f chay/k8s-3-1-service/labflow-api.yaml
kubectl apply -f chay/k8s-3-1-service/labflow-services.yaml
kubectl -n bai-3-1 rollout status deploy/labflow-api
kubectl -n bai-3-1 get pods -o wide
kubectl -n bai-3-1 get services
kubectl -n bai-3-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> 3 Pods READY 1/1; <code>labflow-api</code> has a CLUSTER-IP; <code>labflow-api-headless</code> shows <code>None</code>; <code>labflow-api-lb</code> has EXTERNAL-IP <code>&lt;pending&gt;</code>; in the EndpointSlice each address equals one Pod IP with <code>conditions.ready</code> true. If you are told port 30080 is already allocated, another Service holds it: find it with <code>kubectl get svc -A</code>. <strong>Done when:</strong> the number of ready endpoints equals the number of Ready Pods (3).</p></div>
<p><strong>Step 2 — call from inside the cluster, then from your laptop:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-1 run khach --image=busybox:1.36 --restart=Never -- sleep 3600
kubectl -n bai-3-1 wait --for=condition=Ready pod/khach
kubectl -n bai-3-1 exec khach -- sh -c 'for i in 1 2 3 4 5 6; do wget -qO- http://labflow-api; done'
kubectl -n bai-3-1 exec khach -- nslookup labflow-api-headless.bai-3-1.svc.cluster.local
curl http://127.0.0.1:18080</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> six lines of <code>labflow-api</code> Pod names in random order (repeats are possible, and one Pod may be missing from six tries); <code>nslookup</code> returns three addresses equal to the three Pod IPs; <code>curl</code> returns a Pod name thanks to the <code>18080 → 30080</code> mapping from lesson 0.1. <strong>Done when:</strong> all three ways of calling get a response.</p></div>
<p><strong>Step 3 — make one Pod not ready.</strong> Replace <code>TEN_POD</code> with a real name from step 1:</p>
<pre><code class="language-bash">kubectl -n bai-3-1 exec TEN_POD -- rm /www/ready.html
kubectl -n bai-3-1 get pods
kubectl -n bai-3-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml
kubectl -n bai-3-1 exec TEN_POD -- sh -c 'echo ok &gt; /www/ready.html'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a few seconds after deleting the file that Pod is READY 0/1 while STATUS stays Running; its address remains in the EndpointSlice with <code>ready: false</code>; repeated <code>wget</code> calls no longer show its name. <strong>Done when:</strong> after restoring the file the Pod returns to 1/1 and RESTARTS has not increased.</p></div>
<p><strong>Step 4 — try <code>Local</code>, then clean up:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-1 patch svc labflow-api-nodeport -p '{"spec":{"externalTrafficPolicy":"Local"}}'
curl --max-time 5 http://127.0.0.1:18080
kubectl -n bai-3-1 patch svc labflow-api-nodeport -p '{"spec":{"externalTrafficPolicy":"Cluster"}}'
curl --max-time 5 http://127.0.0.1:18080
kubectl delete namespace bai-3-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> port 18080 leads to the control-plane node, which normally runs no API Pod (check the NODE column from step 1). The reason: a multi-node kind cluster such as <code>labflow</code> puts a <em>taint</em> (a “keep Pods away” mark) on the control-plane, and a Pod without a <em>toleration</em> (a permit to put up with that mark) is normally not scheduled there; see the <code>Taints</code> line with <code>kubectl describe node labflow-control-plane</code>. (If your cluster has only 1 node, the Pods run on that very node, so <code>Local</code> still answers normally.) On the three-node cluster, with <code>Local</code> the first <code>curl</code> gets no response; with <code>Cluster</code> it gets a Pod name again. <strong>Done when:</strong> you can explain the difference using the NODE column.</p></div>

<h3>10. “What if…?” and the diagnosis tree</h3>
<p><strong>During your SWP391 demo the web app cannot reach the API.</strong> Go in order and do not restart things blindly:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does the name resolve?</div><div class="lz-nsub">No: wrong name or another namespace (lesson 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the EndpointSlice have addresses?</div><div class="lz-nsub">Empty: selector does not match Pod labels, or no Pods.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Are the endpoints ready?</div><div class="lz-nsub">ready false: check the readiness probe with describe pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is targetPort the port the app listens on?</div><div class="lz-nsub">The app must listen on 0.0.0.0, not only 127.0.0.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Can you call the Pod IP directly?</div><div class="lz-nsub">Yes but not through the Service: check Service ports, NetworkPolicy, kube-proxy.</div></div></div>
</div>
<p><strong>What if you delete and recreate a Service?</strong> The ClusterIP may change. Apps calling by name are fine (once DNS caches expire); Pods reading environment variables keep the old IP.</p>
<p><strong>What if requests still arrive while a Pod is being deleted?</strong> Updating rules on all nodes takes a short while, so the app must shut down gracefully on SIGTERM (the signal asking it to stop) — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</p>

<h3>11. The attacker’s angle</h3>
<p><strong>CVE-2020-8554</strong> (a vulnerability identifier, announced in 2020 in <em>issue 97076 of the official Kubernetes GitHub repository</em>): someone already allowed to create Services can set <code>spec.externalIPs</code> to intercept traffic going to that IP (man in the middle). Rated Medium, affects all versions, and the issue states there is <em>no patch</em> because it is a design flaw. Defence: limit who may create or edit Services (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC — role-based access control, lesson 8.1</a>) and block <code>externalIPs</code> with an admission policy. The field has been deprecated since 1.36. <strong>Lesson: the right to create a Service is the right to touch the path of data.</strong></p>
<p><strong>Accidentally exposing a database:</strong> switching the Postgres or Redis Service to NodePort “to connect from my laptop” opens a port on <em>every</em> node. If nodes have public IPs and no firewall blocks it, the whole Internet can knock. For debugging use <code>kubectl port-forward</code> (a temporary tunnel from laptop into the cluster) and keep data on ClusterIP.</p>
<p>For example, with a Service named <code>postgres</code> (an assumed name, this lesson does not create it; replace <code>&lt;namespace&gt;</code> with a real one too):</p>
<pre><code class="language-bash">kubectl -n &lt;namespace&gt; port-forward svc/postgres 5432:5432</code></pre>
<p>The left number is the port on your laptop, the right one is the Service port. Leave the command running, open another terminal and point your database tool at <code>localhost:5432</code>. By default the tunnel listens only on localhost (your own machine), so other machines on the network cannot use it. Press Ctrl+C to close it when done. If a PostgreSQL on your laptop already holds port 5432, use <code>15432:5432</code> and connect to 15432. This needs a Service whose selector points at Pods in the cluster; it does not work for a Service without a selector such as <code>postgres-ngoai</code> in section 6.</p>
<p>A similar trap exists in Docker: <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">publishing ports and firewalls</a>. Restricting which Pod may talk to which is the job of <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>; a ClusterIP alone is not a lock.</p>

<h3>12. For cuongthai.com: when one VPS is still enough</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS. Compose already handles calling by name, and container swaps are guarded by the deploy script plus a smoke test (trial calls to key routes). A Service pays off when there are <em>many copies</em> of an app, replaced often, spread over several machines.</p></div>
<p>Compare the incident of 18/08/2026: the backend restarted endlessly and the API returned 502 for about seven minutes. On Kubernetes, with a readiness probe and a rolling update that keeps old Pods until new ones are Ready, the broken Pod would not join the list taking traffic. But <strong>nothing is right automatically</strong>: a configuration allowing all old Pods to be removed, or a probe only checking “is the port open”, would still let it through. For the 02/07 kind of fault (one route returning 404), a Service knows nothing; you still need the smoke test.</p>

<h3>13. 🏢 How companies do it</h3>
<ul>
<li>Services live in Git next to Deployments and are reviewed like code; changing a selector or port is a sensitive change.</li>
<li>ClusterIP by default. The way out goes through an Ingress or Gateway run by the platform team; asking for LoadBalancer or NodePort usually needs a reason, since it costs money and widens the attack surface.</li>
<li>Deploys go through CI or GitOps; developers often have read-only access to production.</li>
<li>The runbook (incident handbook) for “Service unreachable” is the tree in section 10. An alert fires when an important Service has no ready endpoint.</li>
</ul>

<h3>14. 🎯 Interview questions</h3>
<p><strong>Intern/Fresher — How do ClusterIP, NodePort and LoadBalancer differ?</strong><br>Sample answer: ClusterIP is reachable only inside the cluster; NodePort also opens a port on every node; LoadBalancer also requests an external balancer, going through the nodePort by default.<br>Follow-up: Why does LoadBalancer stay pending on kind? Nothing provides a load balancer.<br>Common mistake: saying NodePort opens only on nodes running the Pods.</p>
<p><strong>Intern/Fresher — Why not call Pod IPs directly?</strong><br>Sample answer: Pods are replaced on deploys, failures and scaling, so IPs change. A Service gives a stable address and sends only to ready Pods.<br>Follow-up: Who updates the list? A controller writes EndpointSlices and kube-proxy reads them.<br>Common mistake: saying a Service points at a Deployment.</p>
<p><strong>1–2 years — Pods are Running but calling the Service fails. What do you do?</strong><br>Sample answer: Look at the EndpointSlice; if empty compare selector and namespace; if listed but not ready check the probe; if ready check targetPort and the address the app listens on.<br>Follow-up: Why is Running not the same as Ready?<br>Common mistake: deleting Pods before looking at the directory.</p>
<p><strong>3+ years — You added Pods but load still hits one. Why?</strong><br>Sample answer: A Service balances per connection; long-lived connections (keep-alive, HTTP/2, gRPC, pools) are not re-balanced. Fix with connection lifetimes, client-side balancing over a headless Service, or a layer 7 proxy.<br>Follow-up: Why can <code>externalTrafficPolicy: Local</code> also skew load? It only uses Pods on the receiving node, and Pods per node may be uneven.<br>Common mistake: saying a Service does round-robin per request.</p>

<h3>15. 📁 Demo files — create them on your machine</h3>
<p>There is no download link. The three YAML files are printed above. Save the five programs below into <code>chay/k8s-3-1-service/</code>, install the YAML library once in the root folder (<code>npm install js-yaml@4</code>), then run them with <code>node</code> from the root folder. <code>01-sinh.mjs</code> also needs <code>kubectl</code>.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Re-read every manifest of the lesson, then let the REAL kubectl (client only, no cluster) generate Services.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
for (const f of ['labflow-api.yaml', 'labflow-services.yaml', 'labflow-ngoai.yaml']) {
  const ds = yaml.loadAll(readFileSync(D + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const kubectl = (...a) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', a, {
    encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  }));
};
kubectl('create', 'service', 'nodeport', 'labflow-api', '--tcp=80:3000', '--node-port=30080', '--dry-run=client', '-o', 'yaml');
kubectl('create', 'service', 'clusterip', 'labflow-api-headless', '--clusterip=None', '--dry-run=client', '-o', 'yaml');</code></pre>
<p><strong>02-ip-doi.mjs</strong> (uses ports 19900–19904)</p>
<pre><code class="language-javascript">// 02 — SIMULATION with REAL servers on 127.0.0.1: each "Pod" is its own HTTP server,
// the "Service" is a fixed port forwarding EACH NEW TCP CONNECTION to a live Pod.
import http from 'node:http';
import net from 'node:net';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/');
console.log('Bỏ qua: IP ảo, iptables, nhiều node. "Địa chỉ Pod" ở đây là một cổng; kube-proxy chọn ngẫu nhiên, mô phỏng chia lần lượt.&#92;n');

const CONG_SERVICE = 19900;
const pods = new Map(); // name -&gt; { port, server }
let luot = 0;

const batPod = (ten, cong) =&gt; new Promise((xong) =&gt; {
  const server = http.createServer((req, res) =&gt; res.end(ten));
  server.listen(cong, '127.0.0.1', () =&gt; { pods.set(ten, { cong, server }); xong(); });
});
const tatPod = (ten) =&gt; new Promise((xong) =&gt; {
  const { server } = pods.get(ten);
  pods.delete(ten);
  server.close(() =&gt; xong());
  server.closeAllConnections();
});

const service = net.createServer((khach) =&gt; {
  const ds = [...pods.values()];
  const dich = ds[luot++ % ds.length];
  const toiPod = net.connect(dich.cong, '127.0.0.1');
  khach.pipe(toiPod).pipe(khach);
  khach.on('error', () =&gt; toiPod.destroy());
  toiPod.on('error', () =&gt; khach.destroy());
});

const goi = (cong, agent) =&gt; new Promise((xong) =&gt; {
  const req = http.get({ host: '127.0.0.1', port: cong, agent, timeout: 2000 }, (res) =&gt; {
    let than = '';
    res.on('data', (m) =&gt; (than += m));
    res.on('end', () =&gt; xong(than));
  });
  req.on('error', (e) =&gt; xong(&#96;LỖI &#36;{e.code}&#96;));
});
const goiNhieu = async (n, cong, agent) =&gt; {
  const kq = [];
  for (let i = 0; i &lt; n; i++) kq.push(await goi(cong, agent));
  return kq.join(' ');
};

const henTat = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await batPod('pod-a', 19901);
  await batPod('pod-b', 19902);
  await batPod('pod-c', 19903);
  await new Promise((r) =&gt; service.listen(CONG_SERVICE, '127.0.0.1', r));

  const diaChiGhiCung = pods.get('pod-a').cong;
  console.log('Lúc đầu');
  console.log(&#96;  gọi thẳng pod-a (:&#36;{diaChiGhiCung}):  &#36;{await goi(diaChiGhiCung, false)}&#96;);
  console.log(&#96;  gọi qua Service (:&#36;{CONG_SERVICE}), 4 kết nối mới:  &#36;{await goiNhieu(4, CONG_SERVICE, false)}&#96;);

  await tatPod('pod-a');
  await batPod('pod-d', 19904);
  console.log('&#92;npod-a chết, pod-d được dựng bù ở ĐỊA CHỈ KHÁC');
  console.log(&#96;  gọi thẳng địa chỉ cũ (:&#36;{diaChiGhiCung}):  &#36;{await goi(diaChiGhiCung, false)}&#96;);
  console.log(&#96;  gọi qua Service (:&#36;{CONG_SERVICE}), 4 kết nối mới:  &#36;{await goiNhieu(4, CONG_SERVICE, false)}&#96;);

  console.log('&#92;nCùng Service, nhưng client GIỮ kết nối (keep-alive), 6 request:');
  const giu = new http.Agent({ keepAlive: true, maxSockets: 1 });
  console.log(&#96;  &#36;{await goiNhieu(6, CONG_SERVICE, giu)}&#96;);
  giu.destroy();
  console.log('Mỗi request một kết nối mới, 6 request:');
  console.log(&#96;  &#36;{await goiNhieu(6, CONG_SERVICE, false)}&#96;);
} finally {
  clearTimeout(henTat);
  service.close();
  for (const ten of [...pods.keys()]) await tatPod(ten);
}</code></pre>
<p><strong>03-endpoint.mjs</strong></p>
<pre><code class="language-javascript">// 03 — SIMULATION of the EndpointSlice controller: reads labflow-api.yaml + labflow-services.yaml themselves.
// Try it: edit selector or targetPort in the YAML and run again.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
const doc = (f) =&gt; yaml.loadAll(readFileSync(D + f, 'utf8'));
const dep = doc('labflow-api.yaml').find((d) =&gt; d.kind === 'Deployment');
const svc = doc('labflow-services.yaml').find((d) =&gt; d.metadata.name === 'labflow-api');
const khuon = dep.spec.template;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/endpoint-slices/');
console.log('Bỏ qua: tên EndpointSlice, chia nhiều lát, độ trễ lan truyền. IP Pod là số bịa cho dễ đọc.&#92;n');

const pod = (ten, ip, them = {}) =&gt; ({ ten, ip, nhan: khuon.metadata.labels, ready: true, dangXoa: false, ...them });
let pods = Array.from({ length: dep.spec.replicas }, (_, i) =&gt; pod(&#96;api-&#36;{i + 1}&#96;, &#96;10.244.1.&#36;{i + 11}&#96;));

function inDanhBa(tieuDe) {
  console.log(tieuDe);
  const sel = Object.entries(svc.spec.selector);
  const chon = pods.filter((p) =&gt; sel.every(([k, v]) =&gt; p.nhan[k] === v));
  const p0 = svc.spec.ports[0];
  const congPod = typeof p0.targetPort === 'number'
    ? p0.targetPort
    : khuon.spec.containers.flatMap((c) =&gt; c.ports ?? []).find((c) =&gt; c.name === p0.targetPort)?.containerPort;
  if (!chon.length) return console.log('  (không Pod nào khớp selector → danh bạ TRỐNG)&#92;n');
  if (!congPod) return console.log(&#96;  (không container nào có cổng tên "&#36;{p0.targetPort}" → không có cổng đích)&#92;n&#96;);
  for (const p of chon) {
    const serving = p.ready;
    const terminating = p.dangXoa;
    const ready = svc.spec.publishNotReadyAddresses ? true : serving &amp;&amp; !terminating;
    console.log(&#96;  &#36;{p.ten}  &#36;{p.ip}:&#36;{congPod}  ready=&#36;{ready} serving=&#36;{serving} terminating=&#36;{terminating}&#96;);
  }
  const nhan = chon.filter((p) =&gt; svc.spec.publishNotReadyAddresses || (p.ready &amp;&amp; !p.dangXoa));
  console.log(&#96;  → kết nối mới được chia cho: &#36;{nhan.map((p) =&gt; p.ten).join(', ') || 'KHÔNG AI'}&#92;n&#96;);
}

inDanhBa(&#96;1. Đủ &#36;{pods.length} Pod, đều Ready&#96;);
pods[1].ready = false;
inDanhBa('2. api-2 trượt readiness probe');
pods[1].ready = true;
pods[2].dangXoa = true;
pods.push(pod('api-4', '10.244.2.27', { ready: false }));
inDanhBa('3. api-3 đang bị xoá, api-4 vừa tạo nhưng chưa Ready');
pods = pods.filter((p) =&gt; !p.dangXoa);
pods.at(-1).ready = true;
inDanhBa('4. api-3 đã đi hẳn, api-4 Ready');</code></pre>
<p><strong>04-loai.mjs</strong></p>
<pre><code class="language-javascript">// 04 — SIMULATION: what each Service in the YAML receives, where it is reachable from, and the NodePort path.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
const tatCa = ['labflow-services.yaml', 'labflow-ngoai.yaml']
  .flatMap((f) =&gt; yaml.loadAll(readFileSync(D + f, 'utf8')))
  .filter((d) =&gt; d.kind === 'Service');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Giả định: cụm KHÔNG có bộ cấp load balancer. Bỏ qua: IP thật, tường lửa.&#92;n');
for (const s of tatCa) {
  const type = s.spec.type ?? 'ClusterIP';
  const headless = s.spec.clusterIP === 'None';
  const coNodePort = type === 'NodePort' || (type === 'LoadBalancer' &amp;&amp; s.spec.allocateLoadBalancerNodePorts !== false);
  const ra = [];
  if (type === 'ExternalName') ra.push(&#96;chỉ là bí danh DNS → &#36;{s.spec.externalName}&#96;);
  else if (headless) ra.push('không có IP ảo; DNS trả thẳng IP các Pod');
  else ra.push('có clusterIP (gọi được từ trong cụm)');
  if (coNodePort) ra.push(&#96;nodePort &#36;{s.spec.ports[0].nodePort ?? '(tự cấp trong 30000-32767)'} trên MỌI node&#96;);
  if (type === 'LoadBalancer') ra.push('địa chỉ ngoài: CHỜ (pending)');
  if (type !== 'ExternalName' &amp;&amp; !s.spec.selector) ra.push('không selector → bạn tự viết EndpointSlice');
  console.log(&#96;&#36;{s.metadata.name.padEnd(22)} &#36;{(headless ? 'Headless' : type).padEnd(13)} &#36;{ra.join('; ')}&#96;);
}

const pods = [{ ten: 'api-1', node: 'worker' }, { ten: 'api-2', node: 'worker' }];
console.log('&#92;nHai Pod đều nằm trên node "worker". Khách ở ngoài gọi &lt;IP node&gt;:30080:');
for (const policy of ['Cluster', 'Local']) {
  console.log(&#96;externalTrafficPolicy: &#36;{policy}&#96;);
  for (const node of ['control-plane', 'worker', 'worker2']) {
    const dich = policy === 'Cluster' ? pods : pods.filter((p) =&gt; p.node === node);
    const kq = dich.length
      ? &#96;tới &#36;{dich.map((p) =&gt; p.ten).join(' hoặc ')}; Pod thấy IP nguồn là &#36;{policy === 'Local' ? 'IP của khách' : 'IP đã bị đổi (SNAT)'}&#96;
      : 'BỊ BỎ gói (node này không có Pod nào)';
    console.log(&#96;  vào &#36;{node.padEnd(13)} → &#36;{kq}&#96;);
  }
}</code></pre>
<p><strong>05-bien-moi-truong.mjs</strong></p>
<pre><code class="language-javascript">// 05 — SIMULATION: environment variables the kubelet injects into a Pod for an existing Service named "redis".
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Chỉ in biến của Service redis (một cổng, không đặt tên).');
console.log('Bỏ qua: Service nhiều cổng hoặc cổng có tên, biến của Service khác (vd KUBERNETES_*). IP 10.96.0.50 là số bịa.&#92;n');

const svc = { ten: 'redis', ip: '10.96.0.50', port: 6379 };
const T = svc.ten.toUpperCase().replaceAll('-', '_');
const url = &#96;tcp://&#36;{svc.ip}:&#36;{svc.port}&#96;;
const env = {
  [&#96;&#36;{T}_SERVICE_HOST&#96;]: svc.ip,
  [&#96;&#36;{T}_SERVICE_PORT&#96;]: String(svc.port),
  [&#96;&#36;{T}_PORT&#96;]: url,
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP&#96;]: url,
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_PROTO&#96;]: 'tcp',
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_PORT&#96;]: String(svc.port),
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_ADDR&#96;]: svc.ip,
};
for (const [k, v] of Object.entries(env)) console.log(&#96;&#36;{k}=&#36;{v}&#96;);

console.log('&#92;nMã Node hay viết:  Number(process.env.REDIS_PORT ?? 6379)');
console.log(&#96;  khi không có biến : &#36;{Number(undefined ?? 6379)}&#96;);
console.log(&#96;  trong Pod ở trên  : &#36;{Number(env.REDIS_PORT ?? 6379)}&#96;);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>03-endpoint.mjs</code>. Change the selector of Service <code>labflow-api</code> in <code>labflow-services.yaml</code> to <code>app: labflow-apl</code>, run again, then restore it.</li>
<li>Change that Service’s <code>targetPort: http</code> to <code>targetPort: web</code>, run again, then restore.</li>
<li>Add <code>publishNotReadyAddresses: true</code> to that Service’s <code>spec</code>, run again, compare moment 2, then remove it.</li>
<li>Add <code>allocateLoadBalancerNodePorts: false</code> to the <code>spec</code> of <code>labflow-api-lb</code> and run <code>04-loai.mjs</code>.</li>
<li>If you have a cluster: do steps 1 to 4 of section 9.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints “danh bạ TRỐNG” (empty directory); step 2 prints <code>không container nào có cổng tên "web"</code> (no container has a port named web); at step 3 moment 2 shares connections across <code>api-1, api-2, api-3</code>; at step 4 the <code>labflow-api-lb</code> line no longer contains <code>nodePort</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service</span><span class="v">A stable name and address in front of a group of Pods.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">The list of Pod addresses behind a Service, with their state.</span></div>
<div class="kv"><span class="k">ClusterIP</span><span class="v">A virtual IP usable only from inside the cluster.</span></div>
<div class="kv"><span class="k">NodePort</span><span class="v">A port opened on every node leading into the Service.</span></div>
<div class="kv"><span class="k">LoadBalancer</span><span class="v">Requests an external address from the infrastructure.</span></div>
<div class="kv"><span class="k">kube-proxy</span><span class="v">Turns Services and directories into forwarding rules on each node.</span></div>
<div class="kv"><span class="k">Headless</span><span class="v">No virtual IP; DNS returns the Pod IPs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Pod IPs change with the Pods, so call the Service name.</li>
<li>The selector decides who enters the EndpointSlice; Ready decides who takes traffic.</li>
<li>LoadBalancer builds on NodePort (by default), and NodePort builds on ClusterIP.</li>
<li>A Service balances connections, not individual requests.</li>
<li>When unreachable, check in order: name, directory, ready, port.</li>
<li>Default to ClusterIP; expose only with a reason.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Service</span><span class="lc-sub">All Service types, ports, headless, environment variables.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — EndpointSlices</span><span class="lc-sub">What ready, serving and terminating mean.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">What kube-proxy does with packets, and its modes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/services/source-ip/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Using Source IP</span><span class="lc-sub">Source IP experiments with Cluster and Local.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/97076" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2020-8554</span><span class="lc-sub">The original advisory and risk mitigations.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/loadbalancer/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — LoadBalancer</span><span class="lc-sub">Trying LoadBalancer Services on a kind cluster.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Các loại Service</span>
<h2>Pod thay liên tục, còn số tổng đài thì đứng yên</h2>
<p class="lead">API của bạn có 3 Pod, mỗi Pod một địa chỉ IP, và chúng bị thay bất cứ lúc nào. Vậy web gọi API bằng địa chỉ nào? Học xong, bạn giải thích được vì sao không dùng IP Pod, đọc được danh bạ EndpointSlice, chọn đúng giữa ClusterIP, NodePort, LoadBalancer, và lần ra chỗ hỏng khi “gọi Service không được”.</p>
<p>Bài cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chưa có cụm vẫn học được: các mô phỏng chạy bằng Node 22 trở lên.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>: Service là một địa chỉ và tên cố định đứng trước những Pod thay đổi liên tục, giống tên service trong mạng Compose.</p></div>
<p>Trong khoá này, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a> đã dùng selector (bộ lọc nhãn) để chọn Pod. Bài này đi xuống tầng dưới: danh bạ được lập thế nào, gói tin đi đâu, và từng loại Service mở cửa tới đâu. Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a> bạn sẽ dùng nó cho mốc dự án “LabFlow lên Kubernetes”.</p>

<h3>1. Vì sao IP Pod không dùng được</h3>
<p>Mỗi Pod có IP riêng, và Pod khác trong cụm gọi thẳng IP đó được. Vấn đề không phải là <em>gọi được hay không</em>, mà là IP đó <strong>không sống lâu</strong>. Pod bị xoá thì không “sống lại”: Deployment tạo một Pod <em>mới</em>, thường mang IP khác.</p>
<p><strong>Liên tưởng:</strong> bạn lưu số di động riêng của một nhân viên trực quán. Họ nghỉ ca, người mới vào, số bạn lưu thành vô dụng. Quán cần một <strong>số tổng đài</strong> không đổi, tổng đài tự chuyển máy cho người đang trực. Số tổng đài đó là <strong>Service</strong>.</p>
<table>
<thead><tr><th>Chuyện làm IP Pod đổi</th><th>Bạn gặp khi nào</th></tr></thead>
<tbody>
<tr><td>Cập nhật bản mới (rolling update)</td><td>Mỗi lần deploy</td></tr>
<tr><td>Pod bị xoá, hoặc node hỏng và Pod bị thay</td><td>Sự cố, bảo trì máy</td></tr>
<tr><td>Tăng, giảm số bản sao</td><td>Đông khách, vắng khách</td></tr>
</tbody>
</table>
<p>Lưu ý một chỗ hay nhầm: <em>container</em> khởi động lại <em>trong cùng Pod</em> thì Pod vẫn giữ IP. IP đổi khi <em>Pod</em> bị thay.</p>
<p>Chương trình sau dựng “Pod” là các server HTTP thật trên máy bạn, và một “Service” là một cổng cố định đứng trước chúng. Đây là mô phỏng, không phải Kubernetes:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/02-ip-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/
Bỏ qua: IP ảo, iptables, nhiều node. "Địa chỉ Pod" ở đây là một cổng; kube-proxy chọn ngẫu nhiên, mô phỏng chia lần lượt.

Lúc đầu
  gọi thẳng pod-a (:19901):  pod-a
  gọi qua Service (:19900), 4 kết nối mới:  pod-a pod-b pod-c pod-a

pod-a chết, pod-d được dựng bù ở ĐỊA CHỈ KHÁC
  gọi thẳng địa chỉ cũ (:19901):  LỖI ECONNREFUSED
  gọi qua Service (:19900), 4 kết nối mới:  pod-c pod-d pod-b pod-c

Cùng Service, nhưng client GIỮ kết nối (keep-alive), 6 request:
  pod-d pod-d pod-d pod-d pod-d pod-d
Mỗi request một kết nối mới, 6 request:
  pod-b pod-c pod-d pod-b pod-c pod-d</div>
<p>Đọc ba điều. Một: địa chỉ ghi cứng chết cùng Pod (<code>ECONNREFUSED</code> — không ai nghe ở cổng đó, xem thêm <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-11-4b-loi-mang-trong-log">cách đọc lỗi mạng trong log</a>). Hai: gọi qua “Service” thì không cần biết Pod nào vừa thay. Ba, quan trọng và nhiều người không ngờ: khi client <strong>giữ kết nối</strong> (keep-alive — dùng lại một kết nối cho nhiều request), cả 6 request dồn vào một Pod. Mục 4 giải thích.</p>

<h3>2. Endpoint: cuốn danh bạ phía sau Service</h3>
<p>Service không tự biết Pod nào đang sống. Một bộ điều khiển (controller) trong control plane (bộ não của cụm) theo dõi Pod, rồi ghi danh sách vào đối tượng <strong>EndpointSlice</strong> (lát danh bạ). Mỗi dòng là một <strong>endpoint</strong> (điểm đích): IP Pod, cổng, và tình trạng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn tạo Service</span><span class="lz-d">Ghi selector và cổng. Không ghi IP Pod nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Controller tìm Pod</span><span class="lz-d">Chỉ trong cùng namespace (không gian tên), Pod phải đủ mọi nhãn trong selector.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi EndpointSlice</span><span class="lz-d">IP, cổng đích và tình trạng của từng Pod.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pod đổi thì danh bạ đổi</span><span class="lz-d">Vòng này chạy mãi, không cần bạn làm gì.</span></div>
</div>
<p>Mỗi endpoint có ba cờ trong <code>conditions</code>:</p>
<table>
<thead><tr><th>Cờ</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>serving</code> (đang phục vụ được)</td><td>Với Pod: ứng với điều kiện Ready (sẵn sàng) của Pod</td></tr>
<tr><td><code>terminating</code> (đang tắt)</td><td>Pod đã bị yêu cầu xoá nhưng chưa đi hẳn</td></tr>
<tr><td><code>ready</code> (nhận khách mới được)</td><td>Về cơ bản là đang phục vụ được <em>và</em> không đang tắt</td></tr>
</tbody>
</table>
<p>Ready do đâu mà có? Do <strong>readiness probe</strong> (phép thăm dò sẵn sàng): kubelet (người quản ca trên mỗi node) định kỳ hỏi container “đã nhận khách được chưa”. Không khai probe thì container chạy là được coi là sẵn sàng, dù app bên trong còn đang nối cơ sở dữ liệu. Probe học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</p>
<p>Đây là Deployment của bài. Ảnh <code>busybox:1.36</code> đóng vai LabFlow API: mỗi Pod chạy một web server tí hon, trang chủ trả về <em>tên Pod</em>, và probe đọc tệp <code>/ready.html</code>. Xoá tệp đó là Pod “chưa sẵn sàng” mà không chết.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-1
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-1
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - mkdir -p /www &amp;&amp; hostname &gt; /www/index.html &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www
          ports:
            - name: http
              containerPort: 3000
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http
            periodSeconds: 2
            failureThreshold: 1</code></pre>
<p>Mô phỏng bộ lập danh bạ đọc đúng tệp trên cùng Service <code>labflow-api</code> (ở mục 3), qua bốn thời điểm. Ở thời điểm 3, api-2 đã hồi lại:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/03-endpoint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/endpoint-slices/
Bỏ qua: tên EndpointSlice, chia nhiều lát, độ trễ lan truyền. IP Pod là số bịa cho dễ đọc.

1. Đủ 3 Pod, đều Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-3  10.244.1.13:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-2, api-3

2. api-2 trượt readiness probe
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=false serving=false terminating=false
  api-3  10.244.1.13:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-3

3. api-3 đang bị xoá, api-4 vừa tạo nhưng chưa Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-3  10.244.1.13:3000  ready=false serving=true terminating=true
  api-4  10.244.2.27:3000  ready=false serving=false terminating=false
  → kết nối mới được chia cho: api-1, api-2

4. api-3 đã đi hẳn, api-4 Ready
  api-1  10.244.1.11:3000  ready=true serving=true terminating=false
  api-2  10.244.1.12:3000  ready=true serving=true terminating=false
  api-4  10.244.2.27:3000  ready=true serving=true terminating=false
  → kết nối mới được chia cho: api-1, api-2, api-4</div>
<p>Thời điểm 2: Pod trượt probe <strong>vẫn nằm trong danh bạ</strong>, chỉ mang <code>ready=false</code>. Thời điểm 3: Pod đang tắt có thể vẫn <code>serving=true</code> nhưng <code>ready=false</code>. Tài liệu ghi thêm một ngoại lệ mà mô phỏng này không làm: nếu <em>mọi</em> endpoint đều đang tắt, kube-proxy có thể vẫn gửi khách tới những cái còn phục vụ được.</p>
<div class="callout warn"><p><strong>Đừng dựa vào <code>kubectl get endpoints</code> trong script mới.</strong> API <code>Endpoints</code> cũ đã bị đánh dấu lỗi thời (deprecated) từ Kubernetes 1.33; hãy đọc <code>endpointslices</code>. Một Service có thể có nhiều EndpointSlice (mặc định mỗi lát tối đa 100 endpoint), nên lọc theo nhãn <code>kubernetes.io/service-name</code> thay vì đoán tên.</p></div>

<h3>3. ClusterIP, NodePort, LoadBalancer: ba vòng cửa lồng nhau</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ClusterIP (IP trong cụm)</span><span class="v">Loại mặc định. Một IP ảo chỉ gọi được từ bên trong cụm. Như số máy lẻ nội bộ.</span></div>
<div class="kv"><span class="k">NodePort (cổng trên node)</span><span class="v">Thêm một cổng mở trên mọi node, mặc định trong dải 30000–32767. Như cửa hông đánh số.</span></div>
<div class="kv"><span class="k">LoadBalancer (bộ cân bằng tải ngoài)</span><span class="v">Xin thêm một bộ cân bằng tải bên ngoài, thường do nhà cung cấp cloud tạo. Như cổng chính có bảo vệ chia khách.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">LoadBalancer</span><span class="lz-v">Địa chỉ ngoài → (mặc định) đi vào nodePort. Gồm cả hai tầng dưới.</span></div>
<div class="lz-layer"><span class="lz-k">NodePort</span><span class="lz-v">IP-của-node:30080 → chuyển vào Service. Gồm cả tầng dưới.</span></div>
<div class="lz-layer"><span class="lz-k">ClusterIP</span><span class="lz-v">IP ảo:port, tên Service → một Pod Ready ở targetPort.</span></div>
<div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">App trong container tự nghe cổng 3000. <code>containerPort: 3000</code> chỉ ghi lại điều đó.</span></div>
</div>
<p>Bốn Service của bài. Chú ý ba con số cổng: <code>port</code> là cổng của Service, <code>targetPort</code> là cổng container nhận (ở đây gọi bằng <strong>tên</strong> <code>http</code>, đổi số trong Deployment không phải sửa Service), <code>nodePort</code> là cổng mở trên node. Bỏ <code>targetPort</code> thì nó bằng <code>port</code>. Service có nhiều cổng thì cổng nào cũng phải đặt tên.</p>
<p><strong><code>containerPort</code> không mở cổng.</strong> Con số này chủ yếu để khai báo, ghi tài liệu cho người đọc: khai nó không mở cổng, bỏ nó cũng không chặn cổng. Cổng mở là do <em>app tự nghe</em> (ví dụ <code>app.listen(3000, '0.0.0.0')</code> trong Express, hay <code>httpd -p 3000</code> ở trên). Giống tấm biển số phòng: treo biển không làm trong phòng có người, gỡ biển thì người trong phòng vẫn ở đó. Đây cũng là câu phỏng vấn hay gặp.</p>
<table>
<thead><tr><th>App nghe cổng 3000, và…</th><th>Kết quả</th></tr></thead>
<tbody>
<tr><td><code>targetPort: 3000</code>, Pod không khai <code>containerPort</code></td><td>Vẫn chạy: Service gửi thẳng tới số 3000</td></tr>
<tr><td><code>targetPort: http</code>, Pod có cổng <code>name: http</code>, <code>containerPort: 3000</code></td><td>Chạy: tên được đổi thành số 3000</td></tr>
<tr><td><code>targetPort: http</code>, Pod không có cổng nào tên <code>http</code></td><td>Không chạy: không biết tên đó là số mấy</td></tr>
<tr><td><code>containerPort: 8080</code> và <code>targetPort: 8080</code>, nhưng app nghe 3000</td><td>Không chạy: không ai nghe ở 8080</td></tr>
</tbody>
</table>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-1
spec:
  type: ClusterIP
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-nodeport
  namespace: bai-3-1
spec:
  type: NodePort
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
      nodePort: 30080
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-lb
  namespace: bai-3-1
spec:
  type: LoadBalancer
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-headless
  namespace: bai-3-1
spec:
  clusterIP: None
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 3000
      targetPort: http</code></pre>
<p>Bạn không cần viết tay từ đầu. <code>kubectl</code> sinh được khung mà không cần cụm (chạy thật ở máy soạn, kubectl 1.34.1):</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/01-sinh.mjs</code></pre>
<div class="out">labflow-api.yaml: Namespace/bai-3-1, Deployment/labflow-api
labflow-services.yaml: Service/labflow-api, Service/labflow-api-nodeport, Service/labflow-api-lb, Service/labflow-api-headless
labflow-ngoai.yaml: Service/bao-cao, Service/postgres-ngoai, EndpointSlice/postgres-ngoai-1

$ kubectl create service nodeport labflow-api --tcp=80:3000 --node-port=30080 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    nodePort: 30080
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: NodePort
status:
  loadBalancer: {}

$ kubectl create service clusterip labflow-api-headless --clusterip=None --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api-headless
  name: labflow-api-headless
spec:
  clusterIP: None
  selector:
    app: labflow-api-headless
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khung sinh sẵn đặt selector theo TÊN Service.</strong> Nhìn khung thứ hai: tên là <code>labflow-api-headless</code> nên selector thành <code>app: labflow-api-headless</code>, trong khi Pod của ta mang <code>app: labflow-api</code>. Apply không báo lỗi, danh bạ trống. Sinh xong luôn đọc lại selector và cổng.</p></div>
<p>Mỗi loại được cấp gì? Mô phỏng đọc hai tệp Service của bài, với giả định cụm không có bộ cấp load balancer:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/04-loai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Giả định: cụm KHÔNG có bộ cấp load balancer. Bỏ qua: IP thật, tường lửa.

labflow-api            ClusterIP     có clusterIP (gọi được từ trong cụm)
labflow-api-nodeport   NodePort      có clusterIP (gọi được từ trong cụm); nodePort 30080 trên MỌI node
labflow-api-lb         LoadBalancer  có clusterIP (gọi được từ trong cụm); nodePort (tự cấp trong 30000-32767) trên MỌI node; địa chỉ ngoài: CHỜ (pending)
labflow-api-headless   Headless      không có IP ảo; DNS trả thẳng IP các Pod
bao-cao                ExternalName  chỉ là bí danh DNS → reports.example.com
postgres-ngoai         ClusterIP     có clusterIP (gọi được từ trong cụm); không selector → bạn tự viết EndpointSlice</div>
<p><strong>LoadBalancer trên kind:</strong> Kubernetes không tự có bộ cân bằng tải; phải có cloud hoặc một thành phần cài thêm cung cấp. Không có ai làm việc đó thì cột địa chỉ ngoài (<code>EXTERNAL-IP</code>) treo ở <code>&lt;pending&gt;</code> (đang chờ). Đó không phải lỗi YAML. Muốn thử trên kind, dự án kind có công cụ <code>cloud-provider-kind</code> chạy riêng trên máy bạn (cần quyền mở cổng và nối vào Docker).</p>
<p>Trên cloud, mỗi Service kiểu LoadBalancer thường kéo theo một bộ cân bằng tải riêng và được tính tiền riêng (xem trang giá của nhà cung cấp). Có 10 API muốn ra Internet thì người ta thường mở <em>một</em> cửa rồi chia đường theo tên miền, bằng <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Ingress</a> hoặc <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a>.</p>

<h3>4. Gói tin đi đường nào, và vì sao keep-alive dồn tải</h3>
<p><strong>ClusterIP là địa chỉ ảo:</strong> không máy nào “mang” IP đó. Trên mỗi node, <strong>kube-proxy</strong> theo dõi Service và EndpointSlice rồi cài luật chuyển tiếp vào nhân Linux. Mặc định trên Linux (tài liệu 1.37) là chế độ <code>iptables</code>; chế độ <code>ipvs</code> đã lỗi thời từ 1.35, và <code>nftables</code> là hướng thay thế. Gói tin của app <strong>không chui qua</strong> tiến trình kube-proxy trong các chế độ này; nhân hệ điều hành tự đổi địa chỉ đích (một dạng <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">NAT — dịch địa chỉ mạng</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · web</span><span class="lz-t">gọi http://labflow-api</span><span class="lz-d">Hỏi DNS, nhận ClusterIP của Service.</span></div>
<div class="lz-step"><span class="lz-k">2 · nhân Linux của node</span><span class="lz-t">gặp luật cho ClusterIP:80</span><span class="lz-d">Chọn một endpoint ready (iptables: ngẫu nhiên).</span></div>
<div class="lz-step"><span class="lz-k">3 · đổi đích</span><span class="lz-t">thành IP-Pod:3000</span><span class="lz-d">Pod có thể ở node khác.</span></div>
<div class="lz-step"><span class="lz-k">4 · cả kết nối</span><span class="lz-t">dính với Pod đó</span><span class="lz-d">Request sau trên cùng kết nối không được chọn lại.</span></div>
</div>
<p>Service làm việc ở <strong>tầng 4</strong> (kết nối TCP/UDP), không đọc từng request HTTP — khác với reverse proxy tầng 7, xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-1-l4-l7">cân bằng tải L4 và L7</a>. Vì thế <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">pool kết nối</a> trong Node, kết nối HTTP/2 hay gRPC có thể dồn gần hết tải vào vài Pod, và Pod mới thêm vào chẳng được ai gọi cho tới khi có kết nối mới. Đừng chờ Service “chia đều request”: nó chia kết nối. Cách xử lý: cho kết nối có tuổi thọ tối đa để được mở lại, hoặc đặt một lớp cân bằng tầng 7 phía trước.</p>
<p>Chiều ngược lại, nếu bạn <em>muốn</em> một khách cứ về một Pod, đặt <code>sessionAffinity: ClientIP</code> (mặc định giữ 10800 giây). Nó dựa trên IP nguồn, nên nhiều người chung một IP sẽ dồn vào một Pod. Trạng thái đăng nhập vẫn nên để ở Redis hay cơ sở dữ liệu chứ đừng nằm trong bộ nhớ Pod.</p>
<p>Cũng vì là luật theo giao thức và cổng, đừng dùng <code>ping</code> để kiểm Service. Hãy gọi đúng cổng bằng <code>curl</code> hoặc <code>wget</code>.</p>

<h3>5. NodePort và <code>externalTrafficPolicy</code></h3>
<p><code>externalTrafficPolicy</code> (chính sách cho lưu lượng từ ngoài vào) có hai giá trị. <code>Cluster</code> (mặc định): node nào nhận cũng chuyển được tới Pod ở bất kỳ node nào, nhưng IP nguồn bị đổi (SNAT — đổi địa chỉ người gửi). <code>Local</code>: chỉ chuyển cho Pod <em>ngay trên node đó</em>, giữ được IP khách; node không có Pod thì gói bị bỏ.</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/04-loai.mjs</code></pre>
<div class="out">Hai Pod đều nằm trên node "worker". Khách ở ngoài gọi &lt;IP node&gt;:30080:
externalTrafficPolicy: Cluster
  vào control-plane → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
  vào worker        → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
  vào worker2       → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP đã bị đổi (SNAT)
externalTrafficPolicy: Local
  vào control-plane → BỊ BỎ gói (node này không có Pod nào)
  vào worker        → tới api-1 hoặc api-2; Pod thấy IP nguồn là IP của khách
  vào worker2       → BỊ BỎ gói (node này không có Pod nào)</div>
<p>Trong mô phỏng, <code>control-plane</code> không có Pod API nào vì cụm kind nhiều node đặt <strong>taint</strong> (dấu “xua Pod” gắn trên node) lên nó. Pod không có <strong>toleration</strong> (giấy phép chịu được dấu đó) thì thường không được xếp vào đây.</p>
<p><strong>Vậy trên cloud, <code>Local</code> có làm rớt request ngẫu nhiên không?</strong> Với <code>type: LoadBalancer</code> cùng <code>Local</code>, Kubernetes cấp thêm một cổng kiểm sức khoẻ, <code>spec.healthCheckNodePort</code>. Bộ cân bằng tải, <em>nếu nhà cung cấp hỗ trợ</em>, hỏi cổng này trên từng node và chỉ gửi khách tới node có endpoint cục bộ (Pod nhận được khách ngay trên node đó):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bộ cân bằng tải hỏi từng node</span><span class="lz-d">Gọi <code>/healthz</code> ở cổng <code>healthCheckNodePort</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Node trả lời</span><span class="lz-d">Có endpoint cục bộ thì báo khoẻ; không có thì báo hỏng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chỉ gửi tới node khoẻ</span><span class="lz-d">Node không có Pod bị loại khỏi danh sách nhận khách.</span></div>
</div>
<p>Việc kiểm diễn ra theo chu kỳ, nên ngay lúc Pod vừa rời một node vẫn có thể có một khoảng ngắn bộ cân bằng tải chưa biết. Còn nếu bạn gọi thẳng <code>&lt;IP node&gt;:nodePort</code> của Service NodePort thì <strong>không có cơ chế này</strong>: trúng node không có Pod là không nhận được phản hồi.</p>
<p>Chuyện này chạm vào việc thật: giới hạn tần suất (rate limit) theo IP hay log IP khách sẽ sai nếu app chỉ thấy IP của node.</p>

<h3>6. Ba kiểu đặc biệt: headless, không selector, ExternalName</h3>
<p><strong>Headless Service</strong> (dịch vụ “không đầu”): <code>clusterIP: None</code>. Không có IP ảo; DNS trả <em>thẳng</em> danh sách IP Pod, client tự chọn và gọi vào cổng container. Dùng khi client cần biết từng Pod, ví dụ cơ sở dữ liệu có nhiều bản (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet, bài 5.2</a>).</p>
<p>Hai kiểu còn lại để trỏ ra <em>ngoài</em> cụm:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: bao-cao
  namespace: bai-3-1
spec:
  type: ExternalName
  externalName: reports.example.com
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-ngoai
  namespace: bai-3-1
spec:
  ports:
    - name: postgres
      port: 5432
      targetPort: 5432
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: postgres-ngoai-1
  namespace: bai-3-1
  labels:
    kubernetes.io/service-name: postgres-ngoai
addressType: IPv4
ports:
  - name: postgres
    protocol: TCP
    port: 5432
endpoints:
  - addresses:
      - "192.0.2.10"</code></pre>
<ul>
<li><code>ExternalName</code> chỉ là bí danh DNS (bản ghi CNAME), không chuyển tiếp gì cả. Vì app gọi bằng tên <code>bao-cao</code> nên header Host của HTTP hay chứng chỉ TLS của máy đích có thể không khớp.</li>
<li>Service <strong>không selector</strong>: Kubernetes không tự lập danh bạ, bạn viết EndpointSlice, gắn nhãn <code>kubernetes.io/service-name</code>. Ví dụ PostgreSQL còn nằm ngoài cụm. <code>192.0.2.10</code> là địa chỉ dành cho tài liệu, thay bằng IP thật của bạn. Địa chỉ kiểu <code>127.0.0.1</code> không được phép.</li>
</ul>

<h3>7. Tìm Service bằng tên — và biến môi trường gài bẫy</h3>
<p>Cách thường dùng là DNS của cụm (CoreDNS): trong cùng namespace gọi <code>http://labflow-api</code> là đủ. Quy tắc tên đầy đủ và cách gỡ lỗi phân giải ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a>.</p>
<p>Ngoài ra, kubelet còn bơm <strong>biến môi trường</strong> mô tả các Service đã có <em>lúc Pod khởi động</em>. Với một Service tên <code>redis</code> ở cùng namespace:</p>
<pre><code class="language-bash">node chay/k8s-3-1-service/05-bien-moi-truong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Chỉ in biến của Service redis (một cổng, không đặt tên).
Bỏ qua: Service nhiều cổng hoặc cổng có tên, biến của Service khác (vd KUBERNETES_*). IP 10.96.0.50 là số bịa.

REDIS_SERVICE_HOST=10.96.0.50
REDIS_SERVICE_PORT=6379
REDIS_PORT=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP_PROTO=tcp
REDIS_PORT_6379_TCP_PORT=6379
REDIS_PORT_6379_TCP_ADDR=10.96.0.50

Mã Node hay viết:  Number(process.env.REDIS_PORT ?? 6379)
  khi không có biến : 6379
  trong Pod ở trên  : NaN</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Service tên <code>redis</code> làm <code>REDIS_PORT</code> không còn là số.</strong> App Express đọc <code>process.env.REDIS_PORT</code> sẽ nhận chuỗi <code>tcp://…</code> và ra <code>NaN</code>, dù trên Docker Compose chạy ngon. Tránh: luôn tự khai biến này trong manifest, đặt tên biến riêng cho app, hoặc đặt <code>enableServiceLinks: false</code> trong spec của Pod.</p></div>

<h3>8. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nhận Service, cấp ClusterIP và nodePort, lưu lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Chạy readiness probe, báo Pod có Ready không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controller EndpointSlice</div><div class="lz-nsub">Ghép Service với Pod, ghi danh bạ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy trên mỗi node</div><div class="lz-nsub">Đổi danh bạ thành luật trong nhân Linux.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Trả lời “tên labflow-api là địa chỉ nào”.</div></div></div>
</div>
<p>API server không nằm trên đường đi của request người dùng. Nó chỉ giữ “bản đồ”.</p>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Tạo các tệp YAML như trên trong <code>chay/k8s-3-1-service/</code>. <strong>Bước 1 — dựng và nhìn:</strong></p>
<pre><code class="language-bash">kubectl config current-context     # phải là kind-labflow
kubectl apply -f chay/k8s-3-1-service/labflow-api.yaml
kubectl apply -f chay/k8s-3-1-service/labflow-services.yaml
kubectl -n bai-3-1 rollout status deploy/labflow-api
kubectl -n bai-3-1 get pods -o wide
kubectl -n bai-3-1 get services
kubectl -n bai-3-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> 3 Pod READY 1/1; <code>labflow-api</code> có CLUSTER-IP; <code>labflow-api-headless</code> ghi <code>None</code>; <code>labflow-api-lb</code> có EXTERNAL-IP <code>&lt;pending&gt;</code>; trong EndpointSlice mỗi địa chỉ trùng IP một Pod, <code>conditions.ready</code> là true. Nếu báo cổng 30080 đã được cấp, một Service khác đang giữ nó: tìm bằng <code>kubectl get svc -A</code>. <strong>Đạt khi:</strong> số endpoint ready bằng số Pod Ready (3).</p></div>
<p><strong>Bước 2 — gọi từ trong cụm, rồi từ laptop:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-1 run khach --image=busybox:1.36 --restart=Never -- sleep 3600
kubectl -n bai-3-1 wait --for=condition=Ready pod/khach
kubectl -n bai-3-1 exec khach -- sh -c 'for i in 1 2 3 4 5 6; do wget -qO- http://labflow-api; done'
kubectl -n bai-3-1 exec khach -- nslookup labflow-api-headless.bai-3-1.svc.cluster.local
curl http://127.0.0.1:18080</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sáu dòng là tên các Pod <code>labflow-api</code>, thứ tự ngẫu nhiên (có thể lặp, có thể thiếu một Pod trong sáu lượt); <code>nslookup</code> trả ba địa chỉ trùng IP ba Pod; <code>curl</code> trả một tên Pod nhờ cặp cổng <code>18080 → 30080</code> khai ở bài 0.1. <strong>Đạt khi:</strong> cả ba cách gọi đều nhận được phản hồi.</p></div>
<p><strong>Bước 3 — làm một Pod “chưa sẵn sàng”.</strong> Thay <code>TEN_POD</code> bằng tên thật lấy ở bước 1:</p>
<pre><code class="language-bash">kubectl -n bai-3-1 exec TEN_POD -- rm /www/ready.html
kubectl -n bai-3-1 get pods
kubectl -n bai-3-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml
kubectl -n bai-3-1 exec TEN_POD -- sh -c 'echo ok &gt; /www/ready.html'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> vài giây sau khi xoá tệp, Pod đó READY 0/1 nhưng STATUS vẫn Running; địa chỉ của nó còn trong EndpointSlice với <code>ready: false</code>; gọi lại <code>wget</code> không thấy tên nó. <strong>Đạt khi:</strong> khôi phục tệp xong, Pod trở lại 1/1 mà cột RESTARTS không tăng.</p></div>
<p><strong>Bước 4 — thử <code>Local</code>, rồi dọn:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-1 patch svc labflow-api-nodeport -p '{"spec":{"externalTrafficPolicy":"Local"}}'
curl --max-time 5 http://127.0.0.1:18080
kubectl -n bai-3-1 patch svc labflow-api-nodeport -p '{"spec":{"externalTrafficPolicy":"Cluster"}}'
curl --max-time 5 http://127.0.0.1:18080
kubectl delete namespace bai-3-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cổng 18080 nối vào node control-plane, nơi thường không có Pod API nào (xem cột NODE ở bước 1). Lý do: cụm kind nhiều node như <code>labflow</code> đặt <em>taint</em> (dấu “xua Pod”) lên control-plane, và Pod không có <em>toleration</em> (giấy phép chịu được dấu đó) thì thường không được xếp vào; xem dòng <code>Taints</code> bằng <code>kubectl describe node labflow-control-plane</code>. (Nếu cụm của bạn chỉ có 1 node thì Pod nằm ngay trên node đó, nên <code>Local</code> vẫn trả lời bình thường.) Trên cụm ba node, với <code>Local</code>, <code>curl</code> đầu không nhận được phản hồi; với <code>Cluster</code> lại nhận được tên Pod. <strong>Đạt khi:</strong> bạn giải thích được khác biệt đó bằng cột NODE.</p></div>

<h3>10. “Nếu… thì sao?” và cây chẩn đoán</h3>
<p><strong>Buổi demo SWP391, web báo không gọi được API.</strong> Đi theo thứ tự, đừng khởi động lại bừa:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên có phân giải được không?</div><div class="lz-nsub">Không: sai tên hoặc khác namespace (bài 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">EndpointSlice có địa chỉ không?</div><div class="lz-nsub">Trống: selector lệch nhãn Pod, hoặc chưa có Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Endpoint có ready không?</div><div class="lz-nsub">ready false: xem readiness probe bằng describe pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">targetPort có đúng cổng app nghe không?</div><div class="lz-nsub">App phải nghe 0.0.0.0, không chỉ 127.0.0.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gọi thẳng IP Pod được không?</div><div class="lz-nsub">Được mà qua Service không được: xem cổng của Service, NetworkPolicy, kube-proxy.</div></div></div>
</div>
<p><strong>Nếu xoá Service rồi tạo lại?</strong> ClusterIP có thể đổi. App gọi bằng tên thì không sao (sau khi cache DNS hết hạn); Pod đọc biến môi trường thì vẫn giữ IP cũ.</p>
<p><strong>Nếu Pod đang bị xoá mà vẫn có request tới?</strong> Cập nhật luật trên các node cần một khoảng ngắn, nên app phải tắt êm khi nhận SIGTERM (tín hiệu yêu cầu dừng) — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</p>

<h3>11. Góc kẻ xấu</h3>
<p><strong>CVE-2020-8554</strong> (mã định danh lỗ hổng, công bố năm 2020 trên <em>kho GitHub chính thức của Kubernetes, issue 97076</em>): người đã có quyền tạo Service có thể đặt <code>spec.externalIPs</code> để chặn bắt lưu lượng đi tới IP đó (tấn công đứng giữa). Mức Medium (trung bình), ảnh hưởng mọi phiên bản, và issue ghi <em>không có bản vá</em> vì đây là lỗi thiết kế. Phòng: hạn chế ai được tạo, sửa Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC — phân quyền theo vai, bài 8.1</a>), và chặn <code>externalIPs</code> bằng chính sách kiểm soát lúc nhận (admission). Trường này đã bị đánh dấu lỗi thời từ 1.36. <strong>Bài học: quyền tạo Service là quyền chạm vào đường đi của dữ liệu.</strong></p>
<p><strong>Lỡ tay mở cơ sở dữ liệu ra ngoài:</strong> đổi Service của Postgres hay Redis thành NodePort “cho tiện nối từ laptop” là mở cổng trên <em>mọi</em> node. Nếu node có IP công khai và tường lửa không chặn, cả Internet gõ cửa được. Để gỡ lỗi, dùng <code>kubectl port-forward</code> (đường hầm tạm từ laptop vào cụm); dữ liệu thì để ClusterIP.</p>
<p>Ví dụ, với một Service tên <code>postgres</code> (tên giả định, bài này không tạo nó; thay cả <code>&lt;namespace&gt;</code> bằng tên thật):</p>
<pre><code class="language-bash">kubectl -n &lt;namespace&gt; port-forward svc/postgres 5432:5432</code></pre>
<p>Số bên trái là cổng trên laptop, số bên phải là cổng của Service. Để lệnh chạy, mở cửa sổ terminal khác rồi nối công cụ cơ sở dữ liệu vào <code>localhost:5432</code>. Mặc định đường hầm chỉ nghe trên localhost (máy của bạn), máy khác trong mạng không vào được. Xong thì nhấn Ctrl+C để đóng. Nếu laptop đã có PostgreSQL chiếm cổng 5432, dùng <code>15432:5432</code> và nối vào cổng 15432. Cách này cần Service có selector trỏ tới Pod trong cụm; Service không selector như <code>postgres-ngoai</code> ở mục 6 thì không dùng được.</p>
<p>Bẫy tương tự ở Docker: <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">công bố cổng và tường lửa</a>. Chặn Pod nào được nói chuyện với Pod nào là việc của <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>; ClusterIP một mình không phải ổ khoá.</p>

<h3>12. Với cuongthai.com: khi nào một VPS vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS. Việc “gọi nhau bằng tên” Compose đã lo, và khi tráo container thì có script deploy cùng smoke-test (gọi thử các route) canh. Service đáng giá khi có <em>nhiều bản</em> của một app, bị thay thường xuyên, nằm trên nhiều máy.</p></div>
<p>Đối chiếu sự cố 18/08/2026: backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Trên Kubernetes, nếu có readiness probe và rolling update giữ Pod cũ cho tới khi Pod mới Ready, Pod hỏng sẽ không vào danh sách nhận khách. Nhưng <strong>không có gì tự đúng</strong>: cấu hình cho phép gỡ hết Pod cũ, hoặc probe chỉ kiểm “cổng có mở”, thì vẫn lọt. Với kiểu lỗi ngày 02/07 (một route trả 404), Service không biết gì; vẫn cần smoke-test.</p>

<h3>13. 🏢 Ở công ty làm thế nào</h3>
<ul>
<li>Service nằm chung Git với Deployment, review như mã; đổi selector hay cổng là thay đổi nhạy cảm.</li>
<li>Mặc định ClusterIP. Cửa ra ngoài đi qua Ingress hoặc Gateway do nhóm nền tảng (platform) quản; xin LoadBalancer hay NodePort thường phải có lý do vì tốn tiền và mở rộng bề mặt tấn công.</li>
<li>Deploy qua CI hoặc GitOps; dev thường chỉ có quyền đọc ở production.</li>
<li>Runbook (sổ tay xử lý sự cố) “gọi Service không được” là đúng cây ở mục 10. Có cảnh báo khi một Service quan trọng không còn endpoint ready.</li>
</ul>

<h3>14. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher — ClusterIP, NodePort, LoadBalancer khác gì?</strong><br>Trả lời mẫu: ClusterIP chỉ gọi trong cụm; NodePort mở thêm cổng trên mọi node; LoadBalancer xin thêm bộ cân bằng tải ngoài, mặc định đi qua nodePort.<br>Đào sâu: Vì sao trên kind LoadBalancer cứ pending? Không có thành phần nào cấp bộ cân bằng tải.<br>Lỗi hay gặp: Nói NodePort chỉ mở trên node đang chạy Pod.</p>
<p><strong>Intern/Fresher — Sao không gọi thẳng IP Pod?</strong><br>Trả lời mẫu: Pod bị thay khi deploy, hỏng, co giãn; IP đổi. Service cho địa chỉ ổn định và chỉ gửi tới Pod ready.<br>Đào sâu: Ai cập nhật danh sách? Controller ghi EndpointSlice, kube-proxy đọc.<br>Lỗi hay gặp: Nói Service trỏ tới Deployment.</p>
<p><strong>1–2 năm — Pod Running mà gọi Service bị lỗi, bạn làm gì?</strong><br>Trả lời mẫu: Xem EndpointSlice; trống thì so selector và namespace; có mà chưa ready thì xem probe; ready rồi thì kiểm targetPort và địa chỉ app đang nghe.<br>Đào sâu: Vì sao Running chưa phải Ready?<br>Lỗi hay gặp: Xoá Pod trước khi xem danh bạ.</p>
<p><strong>3+ năm — Đã thêm Pod mà tải vẫn dồn một Pod. Vì sao?</strong><br>Trả lời mẫu: Service chia theo kết nối; kết nối sống lâu (keep-alive, HTTP/2, gRPC, pool) không được chia lại. Xử lý bằng tuổi thọ kết nối, cân bằng phía client với headless, hoặc proxy tầng 7.<br>Đào sâu: Vì sao <code>externalTrafficPolicy: Local</code> cũng có thể gây lệch tải? Nó chỉ dùng Pod trên node nhận, mà số Pod mỗi node có thể không đều.<br>Lỗi hay gặp: Nói Service dùng round-robin theo request.</p>

<h3>15. 📁 Tệp demo — tạo trên máy của bạn</h3>
<p>Bài không có link tải. Ba tệp YAML đã in ở trên. Lưu năm chương trình dưới đây vào <code>chay/k8s-3-1-service/</code>, cài thư viện đọc YAML một lần trong thư mục gốc (<code>npm install js-yaml@4</code>), rồi chạy bằng <code>node</code> từ thư mục gốc. <code>01-sinh.mjs</code> cần thêm <code>kubectl</code>.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Đọc lại mọi manifest của bài, rồi cho kubectl THẬT (chỉ client, không cần cụm) sinh Service.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
for (const f of ['labflow-api.yaml', 'labflow-services.yaml', 'labflow-ngoai.yaml']) {
  const ds = yaml.loadAll(readFileSync(D + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const kubectl = (...a) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', a, {
    encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  }));
};
kubectl('create', 'service', 'nodeport', 'labflow-api', '--tcp=80:3000', '--node-port=30080', '--dry-run=client', '-o', 'yaml');
kubectl('create', 'service', 'clusterip', 'labflow-api-headless', '--clusterip=None', '--dry-run=client', '-o', 'yaml');</code></pre>
<p><strong>02-ip-doi.mjs</strong> (dùng cổng 19900–19904)</p>
<pre><code class="language-javascript">// 02 — MÔ PHỎNG chạy server THẬT trên 127.0.0.1: mỗi "Pod" là một server HTTP riêng,
// "Service" là một cổng cố định chuyển TỪNG KẾT NỐI TCP MỚI tới một Pod đang sống.
import http from 'node:http';
import net from 'node:net';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/');
console.log('Bỏ qua: IP ảo, iptables, nhiều node. "Địa chỉ Pod" ở đây là một cổng; kube-proxy chọn ngẫu nhiên, mô phỏng chia lần lượt.&#92;n');

const CONG_SERVICE = 19900;
const pods = new Map(); // tên -&gt; { cong, server }
let luot = 0;

const batPod = (ten, cong) =&gt; new Promise((xong) =&gt; {
  const server = http.createServer((req, res) =&gt; res.end(ten));
  server.listen(cong, '127.0.0.1', () =&gt; { pods.set(ten, { cong, server }); xong(); });
});
const tatPod = (ten) =&gt; new Promise((xong) =&gt; {
  const { server } = pods.get(ten);
  pods.delete(ten);
  server.close(() =&gt; xong());
  server.closeAllConnections();
});

const service = net.createServer((khach) =&gt; {
  const ds = [...pods.values()];
  const dich = ds[luot++ % ds.length];
  const toiPod = net.connect(dich.cong, '127.0.0.1');
  khach.pipe(toiPod).pipe(khach);
  khach.on('error', () =&gt; toiPod.destroy());
  toiPod.on('error', () =&gt; khach.destroy());
});

const goi = (cong, agent) =&gt; new Promise((xong) =&gt; {
  const req = http.get({ host: '127.0.0.1', port: cong, agent, timeout: 2000 }, (res) =&gt; {
    let than = '';
    res.on('data', (m) =&gt; (than += m));
    res.on('end', () =&gt; xong(than));
  });
  req.on('error', (e) =&gt; xong(&#96;LỖI &#36;{e.code}&#96;));
});
const goiNhieu = async (n, cong, agent) =&gt; {
  const kq = [];
  for (let i = 0; i &lt; n; i++) kq.push(await goi(cong, agent));
  return kq.join(' ');
};

const henTat = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await batPod('pod-a', 19901);
  await batPod('pod-b', 19902);
  await batPod('pod-c', 19903);
  await new Promise((r) =&gt; service.listen(CONG_SERVICE, '127.0.0.1', r));

  const diaChiGhiCung = pods.get('pod-a').cong;
  console.log('Lúc đầu');
  console.log(&#96;  gọi thẳng pod-a (:&#36;{diaChiGhiCung}):  &#36;{await goi(diaChiGhiCung, false)}&#96;);
  console.log(&#96;  gọi qua Service (:&#36;{CONG_SERVICE}), 4 kết nối mới:  &#36;{await goiNhieu(4, CONG_SERVICE, false)}&#96;);

  await tatPod('pod-a');
  await batPod('pod-d', 19904);
  console.log('&#92;npod-a chết, pod-d được dựng bù ở ĐỊA CHỈ KHÁC');
  console.log(&#96;  gọi thẳng địa chỉ cũ (:&#36;{diaChiGhiCung}):  &#36;{await goi(diaChiGhiCung, false)}&#96;);
  console.log(&#96;  gọi qua Service (:&#36;{CONG_SERVICE}), 4 kết nối mới:  &#36;{await goiNhieu(4, CONG_SERVICE, false)}&#96;);

  console.log('&#92;nCùng Service, nhưng client GIỮ kết nối (keep-alive), 6 request:');
  const giu = new http.Agent({ keepAlive: true, maxSockets: 1 });
  console.log(&#96;  &#36;{await goiNhieu(6, CONG_SERVICE, giu)}&#96;);
  giu.destroy();
  console.log('Mỗi request một kết nối mới, 6 request:');
  console.log(&#96;  &#36;{await goiNhieu(6, CONG_SERVICE, false)}&#96;);
} finally {
  clearTimeout(henTat);
  service.close();
  for (const ten of [...pods.keys()]) await tatPod(ten);
}</code></pre>
<p><strong>03-endpoint.mjs</strong></p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG bộ lo EndpointSlice: đọc CHÍNH labflow-api.yaml + labflow-services.yaml.
// Tự thử: sửa selector hoặc targetPort trong YAML rồi chạy lại.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
const doc = (f) =&gt; yaml.loadAll(readFileSync(D + f, 'utf8'));
const dep = doc('labflow-api.yaml').find((d) =&gt; d.kind === 'Deployment');
const svc = doc('labflow-services.yaml').find((d) =&gt; d.metadata.name === 'labflow-api');
const khuon = dep.spec.template;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/endpoint-slices/');
console.log('Bỏ qua: tên EndpointSlice, chia nhiều lát, độ trễ lan truyền. IP Pod là số bịa cho dễ đọc.&#92;n');

const pod = (ten, ip, them = {}) =&gt; ({ ten, ip, nhan: khuon.metadata.labels, ready: true, dangXoa: false, ...them });
let pods = Array.from({ length: dep.spec.replicas }, (_, i) =&gt; pod(&#96;api-&#36;{i + 1}&#96;, &#96;10.244.1.&#36;{i + 11}&#96;));

function inDanhBa(tieuDe) {
  console.log(tieuDe);
  const sel = Object.entries(svc.spec.selector);
  const chon = pods.filter((p) =&gt; sel.every(([k, v]) =&gt; p.nhan[k] === v));
  const p0 = svc.spec.ports[0];
  const congPod = typeof p0.targetPort === 'number'
    ? p0.targetPort
    : khuon.spec.containers.flatMap((c) =&gt; c.ports ?? []).find((c) =&gt; c.name === p0.targetPort)?.containerPort;
  if (!chon.length) return console.log('  (không Pod nào khớp selector → danh bạ TRỐNG)&#92;n');
  if (!congPod) return console.log(&#96;  (không container nào có cổng tên "&#36;{p0.targetPort}" → không có cổng đích)&#92;n&#96;);
  for (const p of chon) {
    const serving = p.ready;
    const terminating = p.dangXoa;
    const ready = svc.spec.publishNotReadyAddresses ? true : serving &amp;&amp; !terminating;
    console.log(&#96;  &#36;{p.ten}  &#36;{p.ip}:&#36;{congPod}  ready=&#36;{ready} serving=&#36;{serving} terminating=&#36;{terminating}&#96;);
  }
  const nhan = chon.filter((p) =&gt; svc.spec.publishNotReadyAddresses || (p.ready &amp;&amp; !p.dangXoa));
  console.log(&#96;  → kết nối mới được chia cho: &#36;{nhan.map((p) =&gt; p.ten).join(', ') || 'KHÔNG AI'}&#92;n&#96;);
}

inDanhBa(&#96;1. Đủ &#36;{pods.length} Pod, đều Ready&#96;);
pods[1].ready = false;
inDanhBa('2. api-2 trượt readiness probe');
pods[1].ready = true;
pods[2].dangXoa = true;
pods.push(pod('api-4', '10.244.2.27', { ready: false }));
inDanhBa('3. api-3 đang bị xoá, api-4 vừa tạo nhưng chưa Ready');
pods = pods.filter((p) =&gt; !p.dangXoa);
pods.at(-1).ready = true;
inDanhBa('4. api-3 đã đi hẳn, api-4 Ready');</code></pre>
<p><strong>04-loai.mjs</strong></p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG: mỗi Service trong YAML của bài được cấp gì, vào được từ đâu, và NodePort đi đường nào.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
const tatCa = ['labflow-services.yaml', 'labflow-ngoai.yaml']
  .flatMap((f) =&gt; yaml.loadAll(readFileSync(D + f, 'utf8')))
  .filter((d) =&gt; d.kind === 'Service');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Giả định: cụm KHÔNG có bộ cấp load balancer. Bỏ qua: IP thật, tường lửa.&#92;n');
for (const s of tatCa) {
  const type = s.spec.type ?? 'ClusterIP';
  const headless = s.spec.clusterIP === 'None';
  const coNodePort = type === 'NodePort' || (type === 'LoadBalancer' &amp;&amp; s.spec.allocateLoadBalancerNodePorts !== false);
  const ra = [];
  if (type === 'ExternalName') ra.push(&#96;chỉ là bí danh DNS → &#36;{s.spec.externalName}&#96;);
  else if (headless) ra.push('không có IP ảo; DNS trả thẳng IP các Pod');
  else ra.push('có clusterIP (gọi được từ trong cụm)');
  if (coNodePort) ra.push(&#96;nodePort &#36;{s.spec.ports[0].nodePort ?? '(tự cấp trong 30000-32767)'} trên MỌI node&#96;);
  if (type === 'LoadBalancer') ra.push('địa chỉ ngoài: CHỜ (pending)');
  if (type !== 'ExternalName' &amp;&amp; !s.spec.selector) ra.push('không selector → bạn tự viết EndpointSlice');
  console.log(&#96;&#36;{s.metadata.name.padEnd(22)} &#36;{(headless ? 'Headless' : type).padEnd(13)} &#36;{ra.join('; ')}&#96;);
}

const pods = [{ ten: 'api-1', node: 'worker' }, { ten: 'api-2', node: 'worker' }];
console.log('&#92;nHai Pod đều nằm trên node "worker". Khách ở ngoài gọi &lt;IP node&gt;:30080:');
for (const policy of ['Cluster', 'Local']) {
  console.log(&#96;externalTrafficPolicy: &#36;{policy}&#96;);
  for (const node of ['control-plane', 'worker', 'worker2']) {
    const dich = policy === 'Cluster' ? pods : pods.filter((p) =&gt; p.node === node);
    const kq = dich.length
      ? &#96;tới &#36;{dich.map((p) =&gt; p.ten).join(' hoặc ')}; Pod thấy IP nguồn là &#36;{policy === 'Local' ? 'IP của khách' : 'IP đã bị đổi (SNAT)'}&#96;
      : 'BỊ BỎ gói (node này không có Pod nào)';
    console.log(&#96;  vào &#36;{node.padEnd(13)} → &#36;{kq}&#96;);
  }
}</code></pre>
<p><strong>05-bien-moi-truong.mjs</strong></p>
<pre><code class="language-javascript">// 05 — MÔ PHỎNG: biến môi trường mà kubelet bơm vào Pod cho một Service tên "redis" đã có sẵn.
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Chỉ in biến của Service redis (một cổng, không đặt tên).');
console.log('Bỏ qua: Service nhiều cổng hoặc cổng có tên, biến của Service khác (vd KUBERNETES_*). IP 10.96.0.50 là số bịa.&#92;n');

const svc = { ten: 'redis', ip: '10.96.0.50', port: 6379 };
const T = svc.ten.toUpperCase().replaceAll('-', '_');
const url = &#96;tcp://&#36;{svc.ip}:&#36;{svc.port}&#96;;
const env = {
  [&#96;&#36;{T}_SERVICE_HOST&#96;]: svc.ip,
  [&#96;&#36;{T}_SERVICE_PORT&#96;]: String(svc.port),
  [&#96;&#36;{T}_PORT&#96;]: url,
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP&#96;]: url,
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_PROTO&#96;]: 'tcp',
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_PORT&#96;]: String(svc.port),
  [&#96;&#36;{T}_PORT_&#36;{svc.port}_TCP_ADDR&#96;]: svc.ip,
};
for (const [k, v] of Object.entries(env)) console.log(&#96;&#36;{k}=&#36;{v}&#96;);

console.log('&#92;nMã Node hay viết:  Number(process.env.REDIS_PORT ?? 6379)');
console.log(&#96;  khi không có biến : &#36;{Number(undefined ?? 6379)}&#96;);
console.log(&#96;  trong Pod ở trên  : &#36;{Number(env.REDIS_PORT ?? 6379)}&#96;);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>03-endpoint.mjs</code>. Đổi selector của Service <code>labflow-api</code> trong <code>labflow-services.yaml</code> thành <code>app: labflow-apl</code>, chạy lại, rồi trả về như cũ.</li>
<li>Đổi <code>targetPort: http</code> của Service đó thành <code>targetPort: web</code>, chạy lại, rồi trả về.</li>
<li>Thêm <code>publishNotReadyAddresses: true</code> vào <code>spec</code> của Service đó (công khai cả địa chỉ chưa sẵn sàng), chạy lại, so thời điểm 2, rồi bỏ đi.</li>
<li>Thêm <code>allocateLoadBalancerNodePorts: false</code> vào <code>spec</code> của <code>labflow-api-lb</code>, chạy <code>04-loai.mjs</code>.</li>
<li>Nếu có cụm: làm bước 1 đến 4 ở mục 9.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in “danh bạ TRỐNG”; bước 2 in <code>không container nào có cổng tên "web"</code>; bước 3 thời điểm 2 chia kết nối cho cả <code>api-1, api-2, api-3</code>; bước 4 dòng <code>labflow-api-lb</code> không còn chữ <code>nodePort</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service (dịch vụ)</span><span class="v">Tên và địa chỉ ổn định đứng trước một nhóm Pod.</span></div>
<div class="kv"><span class="k">EndpointSlice (lát danh bạ)</span><span class="v">Danh sách địa chỉ Pod sau Service, kèm tình trạng.</span></div>
<div class="kv"><span class="k">ClusterIP (IP trong cụm)</span><span class="v">IP ảo chỉ dùng được từ trong cụm.</span></div>
<div class="kv"><span class="k">NodePort (cổng trên node)</span><span class="v">Cổng mở trên mọi node để vào Service.</span></div>
<div class="kv"><span class="k">LoadBalancer (cân bằng tải ngoài)</span><span class="v">Xin một địa chỉ ngoài từ hạ tầng.</span></div>
<div class="kv"><span class="k">kube-proxy (bộ cài luật mạng của node)</span><span class="v">Biến Service và danh bạ thành luật chuyển tiếp.</span></div>
<div class="kv"><span class="k">Headless (không IP ảo)</span><span class="v">DNS trả thẳng IP các Pod.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>IP Pod đổi theo Pod, nên hãy gọi tên Service.</li>
<li>Selector quyết định ai vào EndpointSlice; Ready quyết định ai được nhận khách.</li>
<li>LoadBalancer xây trên NodePort (mặc định), NodePort xây trên ClusterIP.</li>
<li>Service chia theo kết nối, không theo từng request.</li>
<li>Gọi không được thì lần theo thứ tự: tên, danh bạ, ready, cổng.</li>
<li>Mặc định ClusterIP; chỉ mở ra ngoài khi có lý do.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Service</span><span class="lc-sub">Đủ các loại Service, cổng, headless, biến môi trường.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — EndpointSlices</span><span class="lc-sub">Ý nghĩa ba cờ ready, serving, terminating.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">kube-proxy làm gì với từng gói, các chế độ chạy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/services/source-ip/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Using Source IP</span><span class="lc-sub">Thí nghiệm IP nguồn với Cluster và Local.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/97076" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2020-8554</span><span class="lc-sub">Thông báo gốc và cách giảm rủi ro.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/loadbalancer/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — LoadBalancer</span><span class="lc-sub">Thử Service LoadBalancer trên cụm kind.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Cluster DNS|||3.2 — DNS trong cụm",
      slug: "k8s-3-2-dns",
      type: "LESSON",
      isFreePreview: true,
      description: "Tên Service đầy đủ tên.namespace.svc.cluster.local, search + ndots trong Pod, CoreDNS, và cách gỡ lỗi phân giải tên từng bước.",
      content: `${SL('k8s-03-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Cluster DNS</span>
<h2>A short name is completed with suffixes, and debugging starts exactly there</h2>
<p class="lead">Why does <code>http://labflow-api</code> work while <code>http://thong-bao</code> in another namespace says “not found”? After this lesson you can write the right name for any Service, predict which questions a Pod sends to DNS, and trace the fault when name resolution fails.</p>
<p>The lesson uses the kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Without a cluster you can still learn: the programs run on Node 22 or newer. Words used throughout: <strong>DNS</strong> (Domain Name System, which turns names into IP addresses, like a phone book); <strong>to resolve</strong> means to look a name up and get an address; a <strong>namespace</strong> is a “department” holding resources in the cluster.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking 3.3 — TTL and caching</a>: DNS answers are kept for their TTL, including “does not exist” (negative caching); Node has no cache of its own, every <code>dns.lookup</code> asks the operating system. This lesson does not repeat that; it covers what is specific to the cluster.</p></div>
<p>Quick reminder from <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>: a Service is a stable name and address in front of Pods; ClusterIP is a virtual IP, a headless Service has none.</p>

<h3>1. The internal phone book: who answers “where is labflow-api?”</h3>
<p><strong>Analogy:</strong> a company has an internal directory. Within your own department you just ask for “Lan”. For another department you must say “Lan in Accounting”, otherwise the operator searches your department and reports nobody. In a cluster the “department” is the namespace, and the operator on duty is <strong>CoreDNS</strong>.</p>
<p>CoreDNS is a DNS server running <em>as an ordinary application inside the cluster</em>: a Deployment in the <code>kube-system</code> namespace. It sits behind a Service called <code>kube-dns</code> (the old name is kept for compatibility). It watches the API server, so creating a Service adds the name automatically. You edit no records by hand.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · kubelet</span><span class="lz-t">writes /etc/resolv.conf</span><span class="lz-d">When creating a Pod it records the cluster DNS server and the search suffixes.</span></div>
<div class="lz-step"><span class="lz-k">2 · app in the Pod</span><span class="lz-t">calls http://labflow-api</span><span class="lz-d">The system library reads resolv.conf and sends a DNS question (usually UDP port 53).</span></div>
<div class="lz-step"><span class="lz-k">3 · Service kube-dns</span><span class="lz-t">forwards to a CoreDNS Pod</span><span class="lz-d">The same path as any ClusterIP from lesson 3.1.</span></div>
<div class="lz-step"><span class="lz-k">4 · CoreDNS</span><span class="lz-t">returns an address</span><span class="lz-d">It answers cluster names itself and asks an upstream DNS server for Internet names.</span></div>
<div class="lz-step"><span class="lz-k">5 · app</span><span class="lz-t">opens a TCP connection</span><span class="lz-d">Only now do the Service and target Pod come in. DNS is finished.</span></div>
</div>
<p>Step 5 is the key to debugging: <strong>DNS only turns a name into an address</strong>. If you have the address and still cannot call, the fault is no longer DNS.</p>

<h3>2. The full name: name.namespace.svc.cluster.local</h3>
<p>Every Service has a full name, the <strong>FQDN</strong> (fully qualified domain name, with no part left out):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">Service name (<code>metadata.name</code>)</span></div>
<div class="lz-layer"><span class="lz-k">.bai-3-2</span><span class="lz-v">namespace of the Service</span></div>
<div class="lz-layer"><span class="lz-k">.svc</span><span class="lz-v">fixed label: this is a Service</span></div>
<div class="lz-layer"><span class="lz-k">.cluster.local</span><span class="lz-v">cluster domain; this is the default, whoever builds the cluster can change it</span></div>
</div>
<table>
<thead><tr><th>You type (from a Pod in <code>bai-3-2</code>)</th><th>What is found</th></tr></thead>
<tbody>
<tr><td><code>labflow-api</code></td><td>The Service in the same namespace</td></tr>
<tr><td><code>thong-bao</code></td><td>Nothing, because that Service is in <code>bai-3-2-phu</code></td></tr>
<tr><td><code>thong-bao.bai-3-2-phu</code></td><td>The right Service in the other namespace</td></tr>
<tr><td><code>thong-bao.bai-3-2-phu.svc.cluster.local</code></td><td>Right, and the most explicit</td></tr>
</tbody>
</table>
<p>These are the manifests of the lesson: the API in namespace <code>bai-3-2</code>, a notification service (<code>thong-bao</code>) in <code>bai-3-2-phu</code>. Save as <code>chay/k8s-3-2-dns/labflow-dns.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-2
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-2-phu
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-2
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; hostname &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-2
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-headless
  namespace: bai-3-2
spec:
  clusterIP: None
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 3000
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: thong-bao
  namespace: bai-3-2-phu
spec:
  replicas: 1
  selector:
    matchLabels:
      app: thong-bao
  template:
    metadata:
      labels:
        app: thong-bao
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo thong-bao &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: thong-bao
  namespace: bai-3-2-phu
spec:
  selector:
    app: thong-bao
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>The program <code>01-sinh.mjs</code> re-reads the lesson YAML files, then lets the real <code>kubectl</code> (client side only, no cluster) generate an ExternalName Service (a DNS alias):</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/01-sinh.mjs</code></pre>
<div class="out">labflow-dns.yaml: Namespace/bai-3-2, Namespace/bai-3-2-phu, Deployment/labflow-api, Service/labflow-api, Service/labflow-api-headless, Deployment/thong-bao, Service/thong-bao
khach.yaml: Pod/khach, Pod/khach-node, Pod/khach-ndots2
coredns-mac-dinh.yaml: ConfigMap/coredns

$ kubectl create service externalname kho-anh --external-name=anh.example.com -n bai-3-2 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: kho-anh
  name: kho-anh
  namespace: bai-3-2
spec:
  externalName: anh.example.com
  selector:
    app: kho-anh
  type: ExternalName
status:
  loadBalancer: {}</div>
<p>Look at the skeleton: it adds a <code>selector</code>, which ExternalName does not use. Generated skeletons always need re-reading.</p>
<p>Which records does CoreDNS create from the manifest? An <strong>A record</strong> is “name → IPv4 address” (AAAA is the IPv6 version). An <strong>SRV record</strong> says “which port this service listens on”, and is created only for <em>named</em> ports (the program output is in Vietnamese):</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/02-ban-ghi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/dns-pod-service/
Bỏ qua: AAAA (IPv6), PTR, trọng số SRV. IP là số bịa.

Khi mọi Pod đều Ready
  ClusterIP labflow-api.bai-3-2.svc.cluster.local
            A   → 10.96.0.20
            SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local → cổng 80
  headless  labflow-api-headless.bai-3-2.svc.cluster.local
            A   → 10.244.1.11, 10.244.1.12, 10.244.1.13
            SRV _http._tcp.labflow-api-headless.bai-3-2.svc.cluster.local → cổng 3000
  ClusterIP thong-bao.bai-3-2-phu.svc.cluster.local
            A   → 10.96.0.30
            SRV _http._tcp.thong-bao.bai-3-2-phu.svc.cluster.local → cổng 80

Bản ghi Pod (theo IP): 10-244-1-11.bai-3-2.pod.cluster.local → 10.244.1.11

Khi CHƯA Pod nào Ready
  ClusterIP labflow-api.bai-3-2.svc.cluster.local
            A   → 10.96.0.20
            SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local → cổng 80
  headless  labflow-api-headless.bai-3-2.svc.cluster.local
            A   → (không có địa chỉ nào)
            SRV → (không có)
  ClusterIP thong-bao.bai-3-2-phu.svc.cluster.local
            A   → 10.96.0.30
            SRV _http._tcp.thong-bao.bai-3-2-phu.svc.cluster.local → cổng 80</div>
<ul>
<li>Ordinary Service (ClusterIP): the name points to <strong>one virtual IP</strong>, not to Pod IPs. Pods change, this record does not.</li>
<li>Headless: the name points <strong>straight at the Pod IPs</strong>. By default Pods that are not Ready are absent (unless the Service sets <code>publishNotReadyAddresses: true</code>).</li>
<li>SRV records of a headless Service differ from those of ClusterIP: they <strong>point at the individual Pods</strong> (one record per Ready Pod), and <strong>the port is the Pod port</strong> (<code>targetPort</code>), not the Service <code>port</code>. The simulation prints only one line per SRV name. With no Ready Pod a headless Service has neither A nor SRV records, and the answer is NXDOMAIN (“the name does not exist”).</li>
<li><strong>ExternalName</strong>: CoreDNS returns a <strong>CNAME</strong> record (this name is an alias of that name), here <code>kho-anh.bai-3-2.svc.cluster.local</code> → <code>anh.example.com</code>; there is no virtual IP and kube-proxy is not involved. Cluster DNS usually resolves the target as well and returns the CNAME together with its IP addresses in one answer; the app still just uses the Service name. Service <code>kho-anh</code> was only generated with <code>--dry-run</code> and is not in <code>labflow-dns.yaml</code>, so the simulation above does not list it.</li>
<li>Pods can also have IP-based records such as <code>10-244-1-11.bai-3-2.pod.cluster.local</code>. Rarely useful: you must already know the IP.</li>
<li>For a stable name per Pod (a database, say), use a StatefulSet with a headless Service, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">lesson 5.2</a>.</li>
</ul>
<div class="callout warn"><p>A ClusterIP Service <strong>with no Ready Pod still resolves to its IP</strong>, as the end of the output shows. So “the name resolves” does not prove the service is alive.</p></div>

<h3>3. resolv.conf, search and ndots: one short name becomes several questions</h3>
<p>DNS only understands full names. So who turns <code>labflow-api</code> into <code>labflow-api.bai-3-2.svc.cluster.local</code>? The resolver library inside the Pod, using <code>/etc/resolv.conf</code>. The Kubernetes documentation gives this shape (the server IP depends on the cluster):</p>
<pre><code class="language-text">nameserver 10.32.0.10
search &lt;namespace&gt;.svc.cluster.local svc.cluster.local cluster.local
options ndots:5</code></pre>
<ul>
<li><code>nameserver</code>: the DNS server to ask (here the <code>kube-dns</code> Service).</li>
<li><code>search</code> (search list): suffixes to try appending to the name you typed.</li>
<li><code>ndots:5</code>: a name with <strong>fewer than 5 dots</strong> is tried with suffixes first and as written last. With 5 dots or more it is tried as written first.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">name ends with a dot?</span><span class="lz-t">Yes: ask exactly that name</span><span class="lz-d">Nothing appended. One question.</span></div>
<div class="lz-step"><span class="lz-k">dots &lt; ndots</span><span class="lz-t">Append each suffix, then try as written</span><span class="lz-d">Stop at the first name that exists.</span></div>
<div class="lz-step"><span class="lz-k">dots ≥ ndots</span><span class="lz-t">As written first, then suffixes</span><span class="lz-d">Long names go straight out.</span></div>
</div>
<p>Three “client” Pods for experiments. The third lowers <code>ndots</code> to 2 with <code>dnsConfig</code>. Save as <code>chay/k8s-3-2-dns/khach.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: khach
  namespace: bai-3-2
spec:
  containers:
    - name: dnsutils
      image: registry.k8s.io/e2e-test-images/agnhost:2.39
      imagePullPolicy: IfNotPresent
---
apiVersion: v1
kind: Pod
metadata:
  name: khach-node
  namespace: bai-3-2
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: khach-ndots2
  namespace: bai-3-2
spec:
  dnsPolicy: ClusterFirst
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: dnsutils
      image: registry.k8s.io/e2e-test-images/agnhost:2.39
      imagePullPolicy: IfNotPresent</code></pre>
<p>The simulation reads that file and lists every name tried:</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/03-search.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo man7.org/linux/man-pages/man5/resolv.conf.5.html
Theo cách của glibc; ảnh Alpine (musl) có thể khác. Bỏ qua: cache, search domain của node.

=== Pod khach (namespace bai-3-2), ndots:5
search bai-3-2.svc.cluster.local svc.cluster.local cluster.local

"labflow-api"
  1. labflow-api.bai-3-2.svc.cluster.local                CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS

"thong-bao"
  1. thong-bao.bai-3-2.svc.cluster.local                  NXDOMAIN
  2. thong-bao.svc.cluster.local                          NXDOMAIN
  3. thong-bao.cluster.local                              NXDOMAIN
  4. thong-bao                                            NXDOMAIN
  → 4 tên được thử; hỏi cả A và AAAA thì khoảng 8 câu hỏi DNS

"thong-bao.bai-3-2-phu"
  1. thong-bao.bai-3-2-phu.bai-3-2.svc.cluster.local      NXDOMAIN
  2. thong-bao.bai-3-2-phu.svc.cluster.local              CÓ
  → 2 tên được thử; hỏi cả A và AAAA thì khoảng 4 câu hỏi DNS

"api.example.com"
  1. api.example.com.bai-3-2.svc.cluster.local            NXDOMAIN
  2. api.example.com.svc.cluster.local                    NXDOMAIN
  3. api.example.com.cluster.local                        NXDOMAIN
  4. api.example.com                                      CÓ
  → 4 tên được thử; hỏi cả A và AAAA thì khoảng 8 câu hỏi DNS

"api.example.com."
  1. api.example.com                                      CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS

=== Pod khach-ndots2 (namespace bai-3-2), ndots:2
search bai-3-2.svc.cluster.local svc.cluster.local cluster.local

"thong-bao.bai-3-2-phu"
  1. thong-bao.bai-3-2-phu.bai-3-2.svc.cluster.local      NXDOMAIN
  2. thong-bao.bai-3-2-phu.svc.cluster.local              CÓ
  → 2 tên được thử; hỏi cả A và AAAA thì khoảng 4 câu hỏi DNS

"api.example.com"
  1. api.example.com                                      CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS</div>
<p>Three readings:</p>
<ul>
<li><code>thong-bao</code> asks four names and all miss. No suffix points at <code>bai-3-2-phu</code>.</li>
<li><code>thong-bao.bai-3-2-phu</code> misses once, then hits thanks to the <code>svc.cluster.local</code> suffix.</li>
<li><code>api.example.com</code> (2 dots, fewer than 5) wastes three in-cluster names before the right one. A trailing dot, or a lower <code>ndots</code>, leaves just one.</li>
</ul>
<p>The “about double” figure assumes the library asks for both A and AAAA. If the node has its own search suffixes, the list gets longer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing the cost of ndots and lowering it to 1 for the whole cluster.</strong> Then <code>thong-bao.bai-3-2-phu</code> (1 dot) is asked as written first: the question travels to the external DNS server, an internal name leaks there, and only then are suffixes tried. Tune only the Pods that call outside a lot, and measure before and after. For one fixed external name, a trailing dot has the fewest side effects at the DNS level, but test it: some libraries and servers dislike that dot in the Host header or the TLS certificate check.</p></div>

<h3>4. Real DNS packets: count them from the server side</h3>
<p>The next program opens a <strong>tiny DNS server</strong> on <code>127.0.0.1:19900</code>. The packets are real, the server is <em>not CoreDNS</em>: it only returns A records from the lesson manifest. The program appends the suffixes itself, as the system library does inside a Pod.</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/04-dns-that.mjs</code></pre>
<div class="out">Tra "labflow-api" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    labflow-api.bai-3-2.svc.cluster.local → NOERROR
  kết quả: 10.96.0.20

Tra "labflow-api-headless" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    labflow-api-headless.bai-3-2.svc.cluster.local → NOERROR
  kết quả: 10.244.1.11, 10.244.1.12, 10.244.1.13

Tra "api.example.com" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    api.example.com.bai-3-2.svc.cluster.local → NXDOMAIN
    máy chủ nhận: 2. A    api.example.com.svc.cluster.local → NXDOMAIN
    máy chủ nhận: 3. A    api.example.com.cluster.local → NXDOMAIN
    máy chủ nhận: 4. A    api.example.com → NOERROR
  kết quả: 203.0.113.10

Tra "api.example.com." kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    api.example.com → NOERROR
  kết quả: 203.0.113.10

resolver.resolve4("labflow-api") gọi thẳng, KHÔNG tự ghép đuôi:
    máy chủ nhận: 1. A    labflow-api → NXDOMAIN
  kết quả: ENOTFOUND</div>
<p>Four questions for one external name, a single one with a trailing dot. <strong>NXDOMAIN</strong> is the answer “this name does not exist”. The last part is a lesson specifically for Node developers:</p>
<table>
<thead><tr><th>Node function</th><th>How it asks</th><th>With a short name in a Pod</th></tr></thead>
<tbody>
<tr><td><code>dns.lookup()</code> (used by default by HTTP clients and <code>net.connect</code>)</td><td>Calls the operating system <code>getaddrinfo</code>, following <code>/etc/hosts</code> and <code>resolv.conf</code></td><td>Suffixes are appended</td></tr>
<tr><td><code>dns.resolve*()</code></td><td>Sends its own DNS question over the network, no <code>getaddrinfo</code>, no <code>/etc/hosts</code></td><td>In the run above: asked exactly the given name, even though a suffix was declared through <code>LOCALDOMAIN</code></td></tr>
</tbody>
</table>
<p>So to check “can my app see this name”, use <code>dns.lookup</code>. Checking with <code>dns.resolve4('labflow-api')</code> easily leads you to conclude wrongly that DNS is broken.</p>
<p>One more thing: in Node, <code>dns.lookup</code> runs on the libuv helper threads, so slow DNS makes lookups queue behind each other. That was measured in Networking 3.3. A way to hurt less in a cluster: keep connections alive so you resolve less often, but remember the downside from lesson 3.1, load piling onto few Pods.</p>

<h3>5. dnsPolicy: where a Pod gets its DNS settings</h3>
<table>
<thead><tr><th><code>dnsPolicy</code></th><th>Meaning</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><code>ClusterFirst</code> (the default)</td><td>Cluster names are answered by cluster DNS; others are forwarded upstream</td><td>Nearly every app</td></tr>
<tr><td><code>Default</code></td><td>Uses the DNS settings of the <em>node</em></td><td>The Pod does not call Services by name</td></tr>
<tr><td><code>ClusterFirstWithHostNet</code></td><td>Like ClusterFirst, for Pods with <code>hostNetwork: true</code>. A hostNetwork Pod must set <code>dnsPolicy: ClusterFirstWithHostNet</code> explicitly</td><td>A Pod using the node network that still needs cluster names</td></tr>
<tr><td><code>None</code></td><td>Ignore cluster settings, you write them in <code>dnsConfig</code></td><td>Special cases</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on hostNetwork and losing Service names.</strong> A <code>hostNetwork: true</code> Pod left on <code>ClusterFirst</code> (or with nothing written) is treated as <code>Default</code>: it uses the node DNS, which usually does not know cluster names. To avoid it, a hostNetwork Pod must set <code>dnsPolicy: ClusterFirstWithHostNet</code> explicitly.</p></div>
<pre><code class="language-yaml">spec:
  hostNetwork: true
  dnsPolicy: ClusterFirstWithHostNet   # without this line it is treated as Default</code></pre>
<p>The confusing name: <code>Default</code> is <strong>not</strong> the default. <code>dnsConfig</code> adds at most 3 name servers and at most 32 search domains, plus <code>options</code> such as <code>ndots</code>.</p>

<h3>6. Inside CoreDNS: the Corefile</h3>
<p>The <strong>Corefile</strong> is the CoreDNS configuration file, kept in a ConfigMap (an object holding configuration, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>) named <code>coredns</code>. The default according to the Kubernetes documentation:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: coredns
  namespace: kube-system
data:
  Corefile: |
    .:53 {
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
<div class="kv-grid">
<div class="kv"><span class="k">kubernetes cluster.local …</span><span class="v">The part answering cluster names.</span></div>
<div class="kv"><span class="k">ttl 30</span><span class="v">In-cluster answers may be kept for 30 seconds.</span></div>
<div class="kv"><span class="k">forward . /etc/resolv.conf</span><span class="v">Names outside the cluster go to the servers in the resolv.conf that CoreDNS sees.</span></div>
<div class="kv"><span class="k">cache 30</span><span class="v">Keep answers for at most 30 seconds (a cap only; it never extends a shorter TTL).</span></div>
<div class="kv"><span class="k">errors · health · ready</span><span class="v">Print errors; two endpoints for “alive?” and “ready?”.</span></div>
<div class="kv"><span class="k">loop · reload · loadbalance</span><span class="v">Detect forwarding loops; reload after edits (allow about two minutes); shuffle record order.</span></div>
</div>
<p>Consequence of <code>ttl</code> and <code>cache</code>: after changing a headless Service or creating a new name, some places still see the old answer for a moment. In particular, if an app looks a name up <em>before</em> the Service exists, “does not exist” can also be remembered for a while.</p>

<h3>7. Debugging resolution: read the error code before typing commands</h3>
<table>
<thead><tr><th>Error reported by the app</th><th>Meaning</th><th>Look first at</th></tr></thead>
<tbody>
<tr><td><code>ENOTFOUND</code></td><td>The question was answered: no such name</td><td>Spelling, namespace, whether the Service exists, headless with no Ready Pod</td></tr>
<tr><td><code>EAI_AGAIN</code> (from <code>dns.lookup</code>), <code>ETIMEOUT</code> (from <code>dns.resolve</code>)</td><td>No usable answer received yet</td><td>CoreDNS Pods, the <code>kube-dns</code> Service, a NetworkPolicy (firewall rules between Pods, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>) blocking port 53</td></tr>
<tr><td><code>ECONNREFUSED</code></td><td>You have the IP, the port refuses</td><td>Not DNS: endpoints, <code>port</code>, <code>targetPort</code></td></tr>
<tr><td>Hangs then times out while connecting</td><td>IP known but packets do not arrive or return</td><td>NetworkPolicy, target Pod, network path</td></tr>
</tbody>
</table>
<p>The small tool <code>chan-doan.mjs</code> (“diagnose”) separates the two steps “does the name give an address” and “is the port open”. <code>05-chan-doan.mjs</code> runs it <em>for real</em> against four situations built on your machine (fake DNS, real ports on 127.0.0.1):</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/05-chan-doan.mjs</code></pre>
<div class="out">--- mọi thứ đúng
1. DNS : labflow-api.bai-3-2.svc.cluster.local → 127.0.0.1
2. TCP : cổng 19903 → MỞ, DNS và đường mạng đều ổn: nếu vẫn lỗi, soát ứng dụng

--- gõ sai tên
1. DNS : labflow-apl.bai-3-2.svc.cluster.local → LỖI ENOTFOUND
   ⇒ tên không tồn tại: soát chính tả, namespace, Service đã tạo chưa

--- máy chủ DNS không trả lời
1. DNS : labflow-api.bai-3-2.svc.cluster.local → LỖI ETIMEOUT
   ⇒ không nhận được câu trả lời: soát CoreDNS, Service kube-dns, NetworkPolicy chặn cổng 53

--- tên đúng, sai cổng
1. DNS : labflow-api.bai-3-2.svc.cluster.local → 127.0.0.1
2. TCP : cổng 19904 → LỖI ECONNREFUSED, DNS đúng rồi: soát Service, endpoint, targetPort</div>
<p>A diagnosis tree you can use while on call:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Resolve the full name from that same namespace</div><div class="lz-nsub">Full name works but short one does not: wrong namespace or search suffix.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Try kubernetes.default</div><div class="lz-nsub">Every cluster has this Service. If it fails too, DNS is broken in general, not only your app.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Read /etc/resolv.conf in the Pod</div><div class="lz-nsub">Right nameserver and search? Does the Pod set another dnsPolicy?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is CoreDNS running, what do its logs say</div><div class="lz-nsub">Pods labelled k8s-app=kube-dns in kube-system.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Does the kube-dns Service have endpoints</div><div class="lz-nsub">Without endpoints the question reaches nobody.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Turn on query logging</div><div class="lz-nsub">Add a log line to the Corefile to see which questions arrive and what is answered. Turn it off afterwards. Commands just below.</div></div></div>
</div>
<p><strong>Command for step 2.</strong> Run it from a Pod that has <code>nslookup</code>, here Pod <code>khach</code> created in step 1 of section 9:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup kubernetes.default</code></pre>
<p>An address comes back: cluster DNS is still answering, so re-check the failing name itself. It fails too: continue with steps 3, 4 and 5.</p>
<p><strong>Commands for step 6</strong> (practise on your kind cluster). Open the Corefile for editing:</p>
<pre><code class="language-bash">kubectl -n kube-system edit configmap coredns</code></pre>
<p>In the editor that opens, add a <code>log</code> line <em>inside</em> the <code>.:53 { … }</code> block, indented like its neighbours, then save and quit. Picture it like this (the <code>...</code> stands for the existing lines: keep them, do not type the dots):</p>
<pre><code class="language-text">.:53 {
    log
    errors
    ...
}</code></pre>
<p>Wait for CoreDNS to reload on its own (about two minutes), look the failing name up again, then read the logs:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup kubernetes.default   # replace with the failing name
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50</code></pre>
<p>Each question is one log line, with the name asked and a response code such as <code>NOERROR</code> or <code>NXDOMAIN</code>. If no line mentions your name, the question may not be reaching CoreDNS, or CoreDNS has not reloaded yet. When done, run the <code>edit</code> command again and <strong>delete the <code>log</code> line</strong>: left on, the logs grow very fast.</p>
<p>Two node-side faults named by the official debugging page: <code>systemd-resolved</code> can make CoreDNS forward in a loop (the <code>loop</code> plugin detects it and halts CoreDNS); and glibc by default uses at most 3 <code>nameserver</code> lines.</p>

<h3>8. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Store Services and EndpointSlices.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (namespace kube-system)</div><div class="lz-nsub">Watches the API server, answers DNS questions.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet on the node</div><div class="lz-nsub">Writes resolv.conf per Pod from dnsPolicy and dnsConfig.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Moves packets sent to the kube-dns Service to a CoreDNS Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Resolver library in your container</div><div class="lz-nsub">Appends suffixes using search and ndots. This part runs inside the app process.</div></div></div>
</div>

<h3>9. Step by step on your kind cluster</h3>
<p><strong>Step 1 — build and read resolv.conf:</strong></p>
<pre><code class="language-bash">kubectl config current-context     # must be kind-labflow
kubectl apply -f chay/k8s-3-2-dns/labflow-dns.yaml
kubectl apply -f chay/k8s-3-2-dns/khach.yaml
kubectl -n bai-3-2 rollout status deploy/labflow-api
kubectl -n bai-3-2-phu rollout status deploy/thong-bao
kubectl -n bai-3-2 wait --for=condition=Ready pod/khach pod/khach-node pod/khach-ndots2 --timeout=180s
kubectl -n bai-3-2 exec khach -- cat /etc/resolv.conf
kubectl -n bai-3-2 exec khach-ndots2 -- cat /etc/resolv.conf</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a <code>search</code> line starting with <code>bai-3-2.svc.cluster.local</code> (possibly followed by suffixes taken from your machine); one <code>nameserver</code> line; Pod <code>khach</code> with <code>ndots:5</code>, Pod <code>khach-ndots2</code> with <code>ndots:2</code>. <strong>Done when:</strong> the nameserver IP equals the CLUSTER-IP column of <code>kubectl -n kube-system get svc kube-dns</code>.</p></div>
<p><strong>Step 2 — resolve names in several forms:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup labflow-api
kubectl -n bai-3-2 exec khach -- nslookup thong-bao
kubectl -n bai-3-2 exec khach -- nslookup thong-bao.bai-3-2-phu
kubectl -n bai-3-2 exec khach -- nslookup labflow-api-headless
kubectl -n bai-3-2 exec khach -- dig +short SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command returns one address equal to the CLUSTER-IP of <code>labflow-api</code>; <code>thong-bao</code> reports not found; with the namespace it returns an address; headless returns three addresses equal to the three Pod IPs; the SRV query returns one line containing port 80 and the full Service name. <strong>Done when:</strong> you can explain why the second command misses.</p></div>
<p><strong>Step 3 — check along the same path your Node app takes.</strong> Feed <code>chan-doan.mjs</code> to Node inside the Pod through standard input:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - thong-bao 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 81 &lt; chay/k8s-3-2-dns/chan-doan.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> command 1 passes both steps; command 2 stops at step 1 with a lookup error; command 3 passes DNS but fails the TCP step (refused or timed out, since the Service does not open port 81). PowerShell does not support this <code>&lt;</code> redirection: use Git Bash or WSL. <strong>Done when:</strong> for each command you can say which layer failed.</p></div>
<p><strong>Step 4 — incident drill (only on your own kind cluster):</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns
kubectl -n kube-system scale deploy coredns --replicas=0
kubectl -n kube-system wait --for=delete pod -l k8s-app=kube-dns --timeout=60s
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n kube-system scale deploy coredns --replicas=2
kubectl -n kube-system rollout status deploy/coredns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl delete namespace bai-3-2 bai-3-2-phu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> first, CoreDNS Pods READY 1/1 and an EndpointSlice with addresses; with 0 replicas the tool fails at the DNS step although Service <code>labflow-api</code> is untouched (write down the error code you see; the <code>wait</code> command before it lets the CoreDNS Pods exit completely, because a terminating Pod keeps answering for a while, such as the <code>lameduck 5s</code> in the Corefile); back at 2 replicas resolution works again. If your cluster started with a replica count other than 2, restore that number. <strong>Done when:</strong> you have seen “one broken component breaks every call by name” and recovered from it.</p></div>

<h3>10. “What if…?” and two things that really happened</h3>
<p><strong>SWP391 demo, the web app reports ENOTFOUND postgres.</strong> You moved the database into namespace <code>data</code> but the connection string still says <code>@postgres:5432</code>. Change it to <code>postgres.data</code>.</p>
<p><strong>Dev and prod share a cluster, each in its own namespace, with the same Service names?</strong> Calling by short name, each environment finds its own Service. That is why configuration should use short names within a namespace. Hard-coding the full prod name in dev configuration is how dev ends up calling prod.</p>
<p><strong>Zalando, 7 January 2019 (their own public postmortem).</strong> Product pages returned errors for over an hour. DNS traffic spiked as an application retried after timeouts; the CoreDNS Pods had a memory limit of only <code>100Mi</code>, were killed for running out of memory (OOMKilled), restarted and were killed again. The postmortem adds that the Node.js application did not cache DNS, and that with <code>ndots:5</code> each lookup of an external name in their cluster became 10 queries. Monitoring running inside the same cluster went down too. They recovered by raising CoreDNS memory to <code>2000Mi</code>. Lesson: DNS is a dependency shared by every service; give it enough resources (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>), limit retries, and keep one alerting path outside the cluster.</p>
<p><strong>Now and then a lookup takes almost exactly 5 seconds?</strong> The symptom is recorded in issue <em>“DNS intermittent delays of 5s”</em> (kubernetes/kubernetes #56903). 5 seconds matches the default resolver timeout, so usually a packet was lost somewhere; the issue does not settle on a single cause. <strong>NodeLocal DNSCache</strong> (a DNS cache on every node) is the documented option to reduce latency and connection-tracking races. Covered further in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">lesson 9.4</a>.</p>

<h3>11. The attacker’s angle</h3>
<ul>
<li><strong>DNS is not a lock.</strong> Any Pod can resolve Service names in other namespaces. Someone who takes over one Pod can guess names such as <code>redis</code> or <code>postgres</code> to find targets. Defence: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a> and a password on the service itself. Separate namespaces alone block nothing.</li>
<li><strong>Whoever can edit the <code>coredns</code> ConfigMap can redirect the whole cluster</strong>, for instance by forwarding questions to their own server. Defence: very few people may write to <code>kube-system</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, role-based access control, lesson 8.1</a>), and change it through Git so there is a trail.</li>
<li><strong>External names leave the cluster.</strong> DNS questions can be abused to smuggle data out. DNS logs help spot odd names.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a NetworkPolicy that restricts outgoing traffic, then “DNS is broken”.</strong> Once egress (outgoing traffic) is restricted, questions to CoreDNS are blocked too unless you explicitly allow port 53, both UDP and TCP. The symptom is a lookup error, not a connection error. Details in lesson 8.2.</p></div>

<h3>12. For cuongthai.com: what about one VPS</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one VPS. Compose already lets containers call each other by service name through Docker’s internal DNS; there are no namespaces, no ndots 5, no CoreDNS to look after. At that scale this is enough. The public name <code>cuongthai.com</code> is managed by Cloudflare, an entirely different DNS layer.</p></div>
<p>Kubernetes DNS pays off when several teams, environments and services live across several machines. The price is one more component to monitor. When moving from Compose, check every host name in environment variables first: services in another namespace need the suffix, and every service needs a Service object (<a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> showed what happens without one).</p>

<h3>13. 🏢 How companies do it</h3>
<ul>
<li>Service addresses live in per-environment configuration, stored in Git and reviewed like code. No hard-coded IPs.</li>
<li>One namespace or one cluster per environment; deploys go through CI or GitOps, nobody edits production by hand. Developers usually have read-only access.</li>
<li>CoreDNS is monitored (it exposes metrics on port 9153): error rate, response time, memory, restarts.</li>
<li>If the company has its own internal DNS, the platform team adds a forwarding block for that domain to the Corefile (the documentation calls it a stub domain).</li>
<li>The “cannot resolve” runbook (incident handbook) is the tree in section 7, plus an approved debugging Pod.</li>
</ul>

<h3>14. 🎯 Interview questions</h3>
<p><strong>Intern/Fresher — How does a Pod in namespace A call a Service in namespace B?</strong><br>Sample answer: use <code>service-name.B</code> or the full <code>service-name.B.svc.cluster.local</code>; a short name is only searched in A.<br>Follow-up: why does the short name work within a namespace? Because resolv.conf carries that namespace’s search suffix.<br>Common mistake: saying “you cannot call across namespaces”.</p>
<p><strong>Intern/Fresher — How do headless and ClusterIP Services differ in DNS?</strong><br>Sample answer: ClusterIP returns one virtual IP; headless returns the IPs of Ready Pods.<br>Follow-up: who benefits? Clients that need individual Pods, such as a database with a primary and replicas.<br>Common mistake: claiming DNS balances load evenly per request.</p>
<p><strong>1–2 years — The app cannot resolve a name. What do you do?</strong><br>Sample answer: read the error code; try the full name and <code>kubernetes.default</code> from a Pod; read resolv.conf; check CoreDNS Pods, logs and the <code>kube-dns</code> endpoints; consider NetworkPolicy.<br>Follow-up: why try <code>kubernetes.default</code>? To separate a general fault from a fault with one name.<br>Common mistake: restarting everything before looking.</p>
<p><strong>3+ years — What does ndots:5 cause and how do you reduce it?</strong><br>Sample answer: external names with few dots are tried with suffixes first, multiplying questions and latency. Reduce with a trailing dot, <code>dnsConfig</code> for that Pod only, connection reuse, NodeLocal DNSCache; and measure first.<br>Follow-up: what is risky about lowering ndots? Names like <code>svc.namespace</code> are asked externally first.<br>Common mistake: proposing more CoreDNS replicas without knowing where the questions come from.</p>

<h3>15. 📁 Demo files — create them on your machine</h3>
<p>There is no download link. The three YAML files are printed above; save the files below into <code>chay/k8s-3-2-dns/</code>, install the YAML library once in the root folder (<code>npm install js-yaml@4</code>), then run them from the root folder. <code>01-sinh.mjs</code> also needs <code>kubectl</code>. The programs open ports 19900–19903 on your own machine and close them.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Re-read every manifest of the lesson, then let the REAL kubectl (client only, no cluster) generate a DNS alias.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
for (const f of ['labflow-dns.yaml', 'khach.yaml', 'coredns-mac-dinh.yaml']) {
  const ds = yaml.loadAll(readFileSync(D + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const a = ['create', 'service', 'externalname', 'kho-anh', '--external-name=anh.example.com', '-n', 'bai-3-2', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', a, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
}));</code></pre>
<p><strong>cum-mo-phong.mjs</strong></p>
<pre><code class="language-javascript">// Shared: read labflow-dns.yaml and build the name → address table using the Kubernetes DNS rules.
// Every IP address here is made up to be easy to read.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const MIEN = 'cluster.local';
export const docYaml = (f) =&gt; yaml.loadAll(readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8'));

export function dungBang({ podReady = true } = {}) {
  const tatCa = docYaml('labflow-dns.yaml');
  const deps = tatCa.filter((d) =&gt; d.kind === 'Deployment');
  const bang = new Map(); // full name → { A: [...], SRV: [...] }
  let soIp = 10, soPod = 10;
  const pods = deps.flatMap((d) =&gt; Array.from({ length: d.spec.replicas }, () =&gt; ({
    ns: d.metadata.namespace, nhan: d.spec.template.metadata.labels, ip: &#96;10.244.1.&#36;{++soPod}&#96;, ready: podReady,
    cong: d.spec.template.spec.containers.flatMap((c) =&gt; c.ports ?? []),
  })));
  for (const s of tatCa.filter((d) =&gt; d.kind === 'Service')) {
    const ten = &#96;&#36;{s.metadata.name}.&#36;{s.metadata.namespace}.svc.&#36;{MIEN}&#96;;
    const headless = s.spec.clusterIP === 'None';
    const chon = pods.filter((p) =&gt; p.ns === s.metadata.namespace
      &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.nhan[k] === v));
    const A = headless
      ? chon.filter((p) =&gt; p.ready || s.spec.publishNotReadyAddresses).map((p) =&gt; p.ip)
      : [&#96;10.96.0.&#36;{soIp += 10}&#96;];
    // headless SRV records are made per Pod: no address means no SRV, and the port is the Pod port
    const congPod = (t) =&gt; (typeof t === 'number' ? t : chon[0].cong.find((c) =&gt; c.name === t).containerPort);
    const SRV = headless &amp;&amp; A.length === 0 ? [] : s.spec.ports.filter((p) =&gt; p.name).map((p) =&gt; ({
      ten: &#96;_&#36;{p.name}._&#36;{(p.protocol ?? 'TCP').toLowerCase()}.&#36;{ten}&#96;,
      cong: headless ? congPod(p.targetPort ?? p.port) : p.port,
    }));
    bang.set(ten, { loai: headless ? 'headless' : 'ClusterIP', A, SRV });
  }
  return { bang, pods };
}</code></pre>
<p><strong>02-ban-ghi.mjs</strong></p>
<pre><code class="language-javascript">// 02 — SIMULATION: which records CoreDNS would know from labflow-dns.yaml. Edit the YAML and run again.
import { dungBang, MIEN } from './cum-mo-phong.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/dns-pod-service/');
console.log('Bỏ qua: AAAA (IPv6), PTR, trọng số SRV. IP là số bịa.&#92;n');

const in1 = (tieuDe, tuyChon) =&gt; {
  const { bang, pods } = dungBang(tuyChon);
  console.log(tieuDe);
  for (const [ten, r] of bang) {
    console.log(&#96;  &#36;{r.loai.padEnd(9)} &#36;{ten}&#96;);
    console.log(&#96;            A   → &#36;{r.A.join(', ') || '(không có địa chỉ nào)'}&#96;);
    if (!r.SRV.length) console.log('            SRV → (không có)');
    for (const s of r.SRV) console.log(&#96;            SRV &#36;{s.ten} → cổng &#36;{s.cong}&#96;);
  }
  return pods;
};
const pods = in1('Khi mọi Pod đều Ready');
const p = pods[0];
console.log(&#96;&#92;nBản ghi Pod (theo IP): &#36;{p.ip.replaceAll('.', '-')}.&#36;{p.ns}.pod.&#36;{MIEN} → &#36;{p.ip}&#96;);
console.log('');
in1('Khi CHƯA Pod nào Ready', { podReady: false });</code></pre>
<p><strong>phan-giai.mjs</strong></p>
<pre><code class="language-javascript">// Shared: the order of names the glibc resolver tries, from "search" and "ndots" (man 5 resolv.conf).
import { MIEN } from './cum-mo-phong.mjs';

export function resolvConf(pod) {
  const ndots = pod.spec.dnsConfig?.options?.find((o) =&gt; o.name === 'ndots')?.value ?? 5;
  const ns = pod.metadata.namespace;
  return { search: [&#96;&#36;{ns}.svc.&#36;{MIEN}&#96;, &#96;svc.&#36;{MIEN}&#96;, MIEN], ndots: Number(ndots) };
}

export function thuTu(ten, { search, ndots }) {
  if (ten.endsWith('.')) return [ten.slice(0, -1)]; // trailing dot: the name is already complete
  const soCham = ten.split('.').length - 1;
  const ghep = search.map((s) =&gt; &#96;&#36;{ten}.&#36;{s}&#96;);
  return soCham &gt;= ndots ? [ten, ...ghep] : [...ghep, ten];
}</code></pre>
<p><strong>03-search.mjs</strong></p>
<pre><code class="language-javascript">// 03 — SIMULATION of search + ndots: reads khach.yaml and labflow-dns.yaml themselves.
import { dungBang, docYaml } from './cum-mo-phong.mjs';
import { resolvConf, thuTu } from './phan-giai.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo man7.org/linux/man-pages/man5/resolv.conf.5.html');
console.log('Theo cách của glibc; ảnh Alpine (musl) có thể khác. Bỏ qua: cache, search domain của node.&#92;n');

const { bang } = dungBang();
const ngoai = new Set(['api.example.com']); // an Internet name, assumed to exist
const pods = docYaml('khach.yaml');
const pod = (ten) =&gt; pods.find((p) =&gt; p.metadata.name === ten);

function tra(ten, rc) {
  const ds = thuTu(ten, rc);
  console.log(&#96;"&#36;{ten}"&#96;);
  let so = 0;
  for (const q of ds) {
    so++;
    const co = bang.has(q) || ngoai.has(q);
    console.log(&#96;  &#36;{so}. &#36;{q.padEnd(52)} &#36;{co ? 'CÓ' : 'NXDOMAIN'}&#96;);
    if (co) break;
  }
  console.log(&#96;  → &#36;{so} tên được thử; hỏi cả A và AAAA thì khoảng &#36;{so * 2} câu hỏi DNS&#92;n&#96;);
}

for (const [tenPod, ds] of [
  ['khach', ['labflow-api', 'thong-bao', 'thong-bao.bai-3-2-phu', 'api.example.com', 'api.example.com.']],
  ['khach-ndots2', ['thong-bao.bai-3-2-phu', 'api.example.com']],
]) {
  const rc = resolvConf(pod(tenPod));
  console.log(&#96;=== Pod &#36;{tenPod} (namespace bai-3-2), ndots:&#36;{rc.ndots}&#96;);
  console.log(&#96;search &#36;{rc.search.join(' ')}&#92;n&#96;);
  for (const t of ds) tra(t, rc);
}</code></pre>
<p><strong>dns-gia.mjs</strong></p>
<pre><code class="language-javascript">// Shared: a tiny DNS server (UDP) listening on 127.0.0.1 only. Real DNS packets, data from the lesson.
// This is NOT CoreDNS: it only returns A records, with no cache and no forwarding.
import dgram from 'node:dgram';

export function batDnsGia(cong, tim, { im = false, nhatKy = () =&gt; {} } = {}) {
  const s = dgram.createSocket('udp4');
  s.on('message', (goi, khach) =&gt; {
    let i = 12;
    const nhan = [];
    while (goi[i]) { nhan.push(goi.toString('ascii', i + 1, i + 1 + goi[i])); i += goi[i] + 1; }
    const loai = goi.readUInt16BE(i + 1);
    const ten = nhan.join('.').toLowerCase();
    const ips = tim(ten); // undefined = the name does not exist
    nhatKy(&#96;&#36;{loai === 1 ? 'A   ' : 'loại ' + loai} &#36;{ten} → &#36;{im ? '(im lặng)' : ips ? 'NOERROR' : 'NXDOMAIN'}&#96;);
    if (im) return;
    const traLoi = (loai === 1 &amp;&amp; ips ? ips : []).map((ip) =&gt; Buffer.from(
      [0xc0, 0x0c, 0, 1, 0, 1, 0, 0, 0, 30, 0, 4, ...ip.split('.').map(Number)]));
    const dau = Buffer.alloc(12);
    goi.copy(dau, 0, 0, 2);                       // same query id
    dau.writeUInt16BE(ips ? 0x8580 : 0x8583, 2);  // a response; code 3 = NXDOMAIN
    dau.writeUInt16BE(1, 4);
    dau.writeUInt16BE(traLoi.length, 6);
    s.send(Buffer.concat([dau, goi.subarray(12, i + 5), ...traLoi]), khach.port, khach.address);
  });
  return new Promise((xong, hong) =&gt; {
    s.once('error', hong);
    s.bind(cong, '127.0.0.1', () =&gt; xong(s));
  });
}</code></pre>
<p><strong>04-dns-that.mjs</strong></p>
<pre><code class="language-javascript">// 04 — REAL DNS packets on 127.0.0.1:19900: count every question from the server side.
import { Resolver } from 'node:dns/promises';
import { dungBang, docYaml } from './cum-mo-phong.mjs';
import { resolvConf, thuTu } from './phan-giai.mjs';
import { batDnsGia } from './dns-gia.mjs';

const { bang } = dungBang();
const tim = (ten) =&gt; (ten === 'api.example.com' ? ['203.0.113.10'] : bang.get(ten)?.A);
let soCau = 0;
const server = await batDnsGia(19900, tim, { nhatKy: (d) =&gt; console.log(&#96;    máy chủ nhận: &#36;{++soCau}. &#36;{d}&#96;) });
const henTat = setTimeout(() =&gt; process.exit(1), 10000);

try {
  const rc = resolvConf(docYaml('khach.yaml')[0]);
  process.env.LOCALDOMAIN = rc.search[0]; // declare one search suffix for the DNS library of Node
  const r = new Resolver({ timeout: 1000, tries: 1 });
  r.setServers(['127.0.0.1:19900']);

  // WE do the "search" part ourselves, as getaddrinfo does inside a Pod
  async function traNhuPod(ten) {
    for (const q of thuTu(ten, rc)) {
      try { return await r.resolve4(q); } catch (e) { if (e.code !== 'ENOTFOUND') throw e; }
    }
    return 'ENOTFOUND';
  }

  for (const ten of ['labflow-api', 'labflow-api-headless', 'api.example.com', 'api.example.com.']) {
    soCau = 0;
    console.log(&#96;&#92;nTra "&#36;{ten}" kiểu getaddrinfo (có search):&#96;);
    console.log(&#96;  kết quả: &#36;{[await traNhuPod(ten)].flat().sort().join(', ')}&#96;);
  }

  soCau = 0;
  console.log('&#92;nresolver.resolve4("labflow-api") gọi thẳng, KHÔNG tự ghép đuôi:');
  const kq = await r.resolve4('labflow-api').catch((e) =&gt; e.code);
  console.log(&#96;  kết quả: &#36;{kq}&#96;);
} finally {
  clearTimeout(henTat);
  server.close();
}</code></pre>
<p><strong>chan-doan.mjs</strong></p>
<pre><code class="language-javascript">// chan-doan.mjs &lt;name&gt; &lt;port&gt; — two separate questions: "does the name give an address?" then "is anyone listening?".
// In a Pod it uses dns.lookup (the path your app takes). If DNS_GIA is set it asks that fake server.
import dns from 'node:dns/promises';
import net from 'node:net';

const [ten, cong] = process.argv.slice(-2);

async function traTen() {
  if (!process.env.DNS_GIA) return (await dns.lookup(ten, { family: 4 })).address;
  const r = new dns.Resolver({ timeout: 500, tries: 1 });
  r.setServers([process.env.DNS_GIA]);
  return (await r.resolve4(ten))[0];
}

let ip;
try {
  ip = await traTen();
  console.log(&#96;1. DNS : &#36;{ten} → &#36;{ip}&#96;);
} catch (e) {
  console.log(&#96;1. DNS : &#36;{ten} → LỖI &#36;{e.code}&#96;);
  console.log(e.code === 'ENOTFOUND'
    ? '   ⇒ tên không tồn tại: soát chính tả, namespace, Service đã tạo chưa'
    : '   ⇒ không nhận được câu trả lời: soát CoreDNS, Service kube-dns, NetworkPolicy chặn cổng 53');
  process.exit(0);
}

const o = net.connect({ host: ip, port: Number(cong), timeout: 1000 });
const xong = (chu) =&gt; { console.log(&#96;2. TCP : cổng &#36;{cong} → &#36;{chu}&#96;); o.destroy(); };
o.on('connect', () =&gt; xong('MỞ, DNS và đường mạng đều ổn: nếu vẫn lỗi, soát ứng dụng'));
o.on('error', (e) =&gt; xong(&#96;LỖI &#36;{e.code}, DNS đúng rồi: soát Service, endpoint, targetPort&#96;));
o.on('timeout', () =&gt; xong('quá giờ, DNS đúng rồi: soát endpoint, NetworkPolicy'));</code></pre>
<p><strong>05-chan-doan.mjs</strong></p>
<pre><code class="language-javascript">// 05 — Run chan-doan.mjs FOR REAL against four prepared situations on 127.0.0.1.
import net from 'node:net';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { batDnsGia } from './dns-gia.mjs';

const chay = promisify(execFile);
const tool = fileURLToPath(new URL('chan-doan.mjs', import.meta.url));
const ten = 'labflow-api.bai-3-2.svc.cluster.local';
const dnsTot = await batDnsGia(19901, (t) =&gt; (t === ten ? ['127.0.0.1'] : undefined));
const dnsIm = await batDnsGia(19902, () =&gt; undefined, { im: true });
const app = net.createServer((c) =&gt; c.end());
await new Promise((r) =&gt; app.listen(19903, '127.0.0.1', r));

try {
  for (const [moTa, dnsGia, t, cong] of [
    ['mọi thứ đúng', 19901, ten, 19903],
    ['gõ sai tên', 19901, 'labflow-apl.bai-3-2.svc.cluster.local', 19903],
    ['máy chủ DNS không trả lời', 19902, ten, 19903],
    ['tên đúng, sai cổng', 19901, ten, 19904],
  ]) {
    console.log(&#96;&#92;n--- &#36;{moTa}&#96;);
    const { stdout } = await chay('node', [tool, t, String(cong)], {
      env: { ...process.env, DNS_GIA: &#96;127.0.0.1:&#36;{dnsGia}&#96; }, timeout: 8000,
    });
    process.stdout.write(stdout);
  }
} finally {
  app.close();
  dnsTot.close();
  dnsIm.close();
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>khach.yaml</code>, change <code>value: "2"</code> to <code>value: "1"</code>, run <code>03-search.mjs</code>, look at <code>thong-bao.bai-3-2-phu</code> for Pod <code>khach-ndots2</code>, then restore it.</li>
<li>In <code>labflow-dns.yaml</code>, add <code>publishNotReadyAddresses: true</code> to the <code>spec</code> of <code>labflow-api-headless</code>, run <code>02-ban-ghi.mjs</code>, compare the part where no Pod is Ready, then remove it.</li>
<li>Rename Service <code>thong-bao</code> (only the Service’s <code>metadata.name</code>) to <code>thong-bao-v2</code>, run <code>03-search.mjs</code>, then restore it.</li>
<li>Run <code>node chay/k8s-3-2-dns/chan-doan.mjs localhost 19949</code> while nothing listens on that port.</li>
<li>If you have a cluster: do steps 1 to 4 of section 9.</li>
</ol>
<p><strong>Done when:</strong> at step 1 that name needs 3 tries and the first one is <code>thong-bao.bai-3-2-phu</code>; at step 2 the headless name has three addresses although no Pod is Ready; at step 3 <code>thong-bao.bai-3-2-phu</code> misses all 4 times; at step 4 line 1 shows an address and line 2 reports <code>ECONNREFUSED</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CoreDNS</span><span class="v">The cluster DNS server: answers Service names, forwards external ones.</span></div>
<div class="kv"><span class="k">FQDN</span><span class="v">The complete name, e.g. labflow-api.bai-3-2.svc.cluster.local.</span></div>
<div class="kv"><span class="k">search domain</span><span class="v">A suffix tried after a short name.</span></div>
<div class="kv"><span class="k">ndots</span><span class="v">Names with fewer dots than this try suffixes first.</span></div>
<div class="kv"><span class="k">NXDOMAIN</span><span class="v">The server’s answer that the name does not exist.</span></div>
<div class="kv"><span class="k">A / SRV record</span><span class="v">Name to IPv4 address / service to port and target name.</span></div>
<div class="kv"><span class="k">CNAME record</span><span class="v">Says this name is an alias of another name; an ExternalName Service creates it.</span></div>
<div class="kv"><span class="k">dnsPolicy</span><span class="v">Decides where a Pod gets its DNS settings.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Same namespace: use the short name; another namespace: add <code>.namespace</code>.</li>
<li>A ClusterIP name points at a virtual IP, a headless name at the Ready Pod IPs.</li>
<li><code>search</code> plus <code>ndots:5</code> turns one external name into several questions.</li>
<li>Test with <code>dns.lookup</code>, the path your app takes.</li>
<li>Read the error code to separate lookup failures from connection failures, then inspect CoreDNS.</li>
<li>DNS is shared by the whole cluster: monitor it, and never treat a name as protection.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — DNS for Services and Pods</span><span class="lc-sub">All record shapes, dnsPolicy, dnsConfig.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">The official order of checks and known issues.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Customizing DNS: the Corefile</span><span class="lc-sub">Each CoreDNS plugin and stub domains.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man5/resolv.conf.5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">man 5 resolv.conf</span><span class="lc-sub">The original definition of search, ndots, timeout, attempts.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/dns.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — dns module</span><span class="lc-sub">How dns.lookup and dns.resolve differ.</span></span>
</a>
<a class="link-card" href="https://github.com/zalando-incubator/kubernetes-on-aws/blob/dev/docs/postmortems/jan-2019-dns-outage.md" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Zalando — DNS outage postmortem, 01/2019</span><span class="lc-sub">A real causal chain and the follow-up work.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/56903" target="_blank" rel="noopener">
  <span class="lc-ico">🐢</span>
  <span class="lc-body"><span class="lc-title">Issue #56903 — 5 second DNS delays</span><span class="lc-sub">The symptom and the community’s lines of investigation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">NodeLocal DNSCache</span><span class="lc-sub">What a per-node DNS cache solves.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · DNS trong cụm</span>
<h2>Một cái tên ngắn được ghép đuôi thành tên đầy đủ, và gỡ lỗi bắt đầu từ đúng chỗ đó</h2>
<p class="lead">Vì sao gọi <code>http://labflow-api</code> thì được, mà gọi <code>http://thong-bao</code> ở namespace khác lại báo “không tìm thấy”? Học xong, bạn viết đúng tên để gọi mọi Service, đoán được Pod sẽ hỏi DNS những câu nào, và lần ra chỗ hỏng khi phân giải tên thất bại.</p>
<p>Bài cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chưa có cụm vẫn học được: các chương trình chạy bằng Node 22 trở lên. Vài chữ dùng suốt bài: <strong>DNS</strong> (Domain Name System, hệ thống đổi tên thành địa chỉ IP, như danh bạ điện thoại); <strong>phân giải</strong> (resolve) là việc tra một tên ra địa chỉ; <strong>namespace</strong> (không gian tên) là “phòng ban” chứa tài nguyên trong cụm.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng 3.3 — TTL và cache</a>: câu trả lời DNS được giữ lại trong thời gian TTL, kể cả câu “không tồn tại” (cache âm); Node không tự cache, mỗi lần <code>dns.lookup</code> đều đi hỏi hệ điều hành. Bài này không giảng lại, chỉ nói phần riêng của cụm.</p></div>
<p>Nhắc nhanh <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>: Service là tên và địa chỉ cố định đứng trước các Pod; ClusterIP là IP ảo, headless Service thì không có IP ảo.</p>

<h3>1. Danh bạ nội bộ của cụm: ai trả lời câu hỏi “labflow-api ở đâu?”</h3>
<p><strong>Liên tưởng:</strong> công ty có danh bạ nội bộ. Trong cùng phòng, bạn chỉ cần gọi “chị Lan”. Gọi người phòng khác thì phải nói “chị Lan, phòng Kế toán”, nếu không tổng đài sẽ tìm trong phòng bạn và báo không có. Trong cụm, “phòng” là namespace, còn người trực danh bạ là <strong>CoreDNS</strong>.</p>
<p>CoreDNS là một máy chủ DNS chạy <em>như một ứng dụng bình thường trong cụm</em>: một Deployment trong namespace <code>kube-system</code>. Nó đứng sau một Service tên <code>kube-dns</code> (tên cũ được giữ lại để tương thích). Nó theo dõi API server, nên bạn tạo Service là danh bạ tự có tên mới. Bạn không phải sửa bản ghi nào bằng tay.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · kubelet</span><span class="lz-t">viết /etc/resolv.conf</span><span class="lz-d">Khi tạo Pod, ghi sẵn địa chỉ máy chủ DNS của cụm và các đuôi tìm kiếm.</span></div>
<div class="lz-step"><span class="lz-k">2 · app trong Pod</span><span class="lz-t">gọi http://labflow-api</span><span class="lz-d">Thư viện hệ thống đọc resolv.conf rồi gửi câu hỏi DNS (thường là UDP cổng 53).</span></div>
<div class="lz-step"><span class="lz-k">3 · Service kube-dns</span><span class="lz-t">chuyển tới một Pod CoreDNS</span><span class="lz-d">Đường đi giống mọi ClusterIP ở bài 3.1.</span></div>
<div class="lz-step"><span class="lz-k">4 · CoreDNS</span><span class="lz-t">trả địa chỉ</span><span class="lz-d">Tên trong cụm thì tự trả lời; tên ngoài Internet thì hỏi tiếp máy chủ DNS phía trên.</span></div>
<div class="lz-step"><span class="lz-k">5 · app</span><span class="lz-t">mở kết nối TCP</span><span class="lz-d">Có IP rồi mới tới lượt Service và Pod đích. DNS xong việc ở đây.</span></div>
</div>
<p>Bước 5 là điều quan trọng nhất khi gỡ lỗi: <strong>DNS chỉ đổi tên thành địa chỉ</strong>. Có địa chỉ mà vẫn không gọi được thì lỗi không còn ở DNS.</p>

<h3>2. Tên đầy đủ: tên.namespace.svc.cluster.local</h3>
<p>Mỗi Service có một tên đầy đủ, gọi là <strong>FQDN</strong> (fully qualified domain name, tên miền ghi trọn không thiếu khúc nào):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">tên Service (<code>metadata.name</code>)</span></div>
<div class="lz-layer"><span class="lz-k">.bai-3-2</span><span class="lz-v">namespace chứa Service</span></div>
<div class="lz-layer"><span class="lz-k">.svc</span><span class="lz-v">nhãn cố định: đây là một Service</span></div>
<div class="lz-layer"><span class="lz-k">.cluster.local</span><span class="lz-v">miền của cụm; mặc định là vậy, người dựng cụm đổi được</span></div>
</div>
<table>
<thead><tr><th>Bạn gõ (từ Pod trong <code>bai-3-2</code>)</th><th>Tìm được gì</th></tr></thead>
<tbody>
<tr><td><code>labflow-api</code></td><td>Service cùng namespace</td></tr>
<tr><td><code>thong-bao</code></td><td>Không thấy, vì Service đó ở <code>bai-3-2-phu</code></td></tr>
<tr><td><code>thong-bao.bai-3-2-phu</code></td><td>Đúng Service ở namespace kia</td></tr>
<tr><td><code>thong-bao.bai-3-2-phu.svc.cluster.local</code></td><td>Đúng, và rõ ràng nhất</td></tr>
</tbody>
</table>
<p>Đây là manifest của bài: API ở namespace <code>bai-3-2</code>, dịch vụ thông báo ở <code>bai-3-2-phu</code>. Lưu thành <code>chay/k8s-3-2-dns/labflow-dns.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-2
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-2-phu
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-2
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; hostname &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-2
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-headless
  namespace: bai-3-2
spec:
  clusterIP: None
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 3000
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: thong-bao
  namespace: bai-3-2-phu
spec:
  replicas: 1
  selector:
    matchLabels:
      app: thong-bao
  template:
    metadata:
      labels:
        app: thong-bao
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo thong-bao &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: thong-bao
  namespace: bai-3-2-phu
spec:
  selector:
    app: thong-bao
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>Chương trình <code>01-sinh.mjs</code> đọc lại các tệp YAML của bài, rồi cho <code>kubectl</code> thật (chỉ phía máy bạn, không cần cụm) sinh một Service kiểu ExternalName (bí danh DNS):</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/01-sinh.mjs</code></pre>
<div class="out">labflow-dns.yaml: Namespace/bai-3-2, Namespace/bai-3-2-phu, Deployment/labflow-api, Service/labflow-api, Service/labflow-api-headless, Deployment/thong-bao, Service/thong-bao
khach.yaml: Pod/khach, Pod/khach-node, Pod/khach-ndots2
coredns-mac-dinh.yaml: ConfigMap/coredns

$ kubectl create service externalname kho-anh --external-name=anh.example.com -n bai-3-2 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: kho-anh
  name: kho-anh
  namespace: bai-3-2
spec:
  externalName: anh.example.com
  selector:
    app: kho-anh
  type: ExternalName
status:
  loadBalancer: {}</div>
<p>Để ý khung sinh ra: nó tự thêm <code>selector</code>, thứ mà ExternalName không dùng tới. Khung sinh tự động luôn phải đọc lại.</p>
<p>CoreDNS tạo bản ghi gì từ manifest trên? <strong>Bản ghi A</strong> là “tên → địa chỉ IPv4” (AAAA là bản cho IPv6). <strong>Bản ghi SRV</strong> là “dịch vụ này nghe ở cổng nào”, chỉ được tạo cho cổng <em>có đặt tên</em>:</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/02-ban-ghi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/dns-pod-service/
Bỏ qua: AAAA (IPv6), PTR, trọng số SRV. IP là số bịa.

Khi mọi Pod đều Ready
  ClusterIP labflow-api.bai-3-2.svc.cluster.local
            A   → 10.96.0.20
            SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local → cổng 80
  headless  labflow-api-headless.bai-3-2.svc.cluster.local
            A   → 10.244.1.11, 10.244.1.12, 10.244.1.13
            SRV _http._tcp.labflow-api-headless.bai-3-2.svc.cluster.local → cổng 3000
  ClusterIP thong-bao.bai-3-2-phu.svc.cluster.local
            A   → 10.96.0.30
            SRV _http._tcp.thong-bao.bai-3-2-phu.svc.cluster.local → cổng 80

Bản ghi Pod (theo IP): 10-244-1-11.bai-3-2.pod.cluster.local → 10.244.1.11

Khi CHƯA Pod nào Ready
  ClusterIP labflow-api.bai-3-2.svc.cluster.local
            A   → 10.96.0.20
            SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local → cổng 80
  headless  labflow-api-headless.bai-3-2.svc.cluster.local
            A   → (không có địa chỉ nào)
            SRV → (không có)
  ClusterIP thong-bao.bai-3-2-phu.svc.cluster.local
            A   → 10.96.0.30
            SRV _http._tcp.thong-bao.bai-3-2-phu.svc.cluster.local → cổng 80</div>
<ul>
<li>Service thường (ClusterIP): tên trỏ tới <strong>một IP ảo</strong>, không phải IP Pod. Pod thay đổi thì bản ghi này vẫn nguyên.</li>
<li>Headless: tên trỏ <strong>thẳng tới IP các Pod</strong>. Mặc định Pod chưa Ready không có mặt (trừ khi Service đặt <code>publishNotReadyAddresses: true</code>).</li>
<li>SRV của headless khác SRV của ClusterIP: nó <strong>trỏ tới từng Pod</strong> (mỗi Pod Ready một bản ghi), và <strong>cổng là cổng của Pod</strong> (<code>targetPort</code>), không phải <code>port</code> của Service. Mô phỏng chỉ in một dòng cho mỗi tên SRV. Chưa Pod nào Ready thì headless không có cả A lẫn SRV, câu trả lời là NXDOMAIN (“tên không tồn tại”).</li>
<li><strong>ExternalName</strong>: CoreDNS trả bản ghi <strong>CNAME</strong> (tên này là bí danh của tên kia), ở đây <code>kho-anh.bai-3-2.svc.cluster.local</code> → <code>anh.example.com</code>; không có IP ảo, không qua kube-proxy. DNS của cụm thường phân giải tiếp tên đích rồi trả CNAME kèm địa chỉ IP trong cùng câu trả lời; app vẫn chỉ gọi tên Service. Service <code>kho-anh</code> mới chỉ được sinh thử bằng <code>--dry-run</code>, không nằm trong <code>labflow-dns.yaml</code>, nên mô phỏng trên không liệt kê nó.</li>
<li>Pod cũng có thể có bản ghi theo IP, dạng <code>10-244-1-11.bai-3-2.pod.cluster.local</code>. Hiếm khi cần: muốn dùng nó thì phải biết IP trước rồi.</li>
<li>Muốn mỗi Pod một tên ổn định (ví dụ cơ sở dữ liệu) thì dùng StatefulSet cùng headless Service, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">bài 5.2</a>.</li>
</ul>
<div class="callout warn"><p>Service ClusterIP <strong>chưa có Pod Ready nào vẫn phân giải ra IP</strong>, như phần cuối output cho thấy. Vì vậy “tra tên được” không chứng minh dịch vụ đang sống.</p></div>

<h3>3. resolv.conf, search và ndots: một tên ngắn thành nhiều câu hỏi</h3>
<p>DNS chỉ hiểu tên đầy đủ. Vậy ai biến <code>labflow-api</code> thành <code>labflow-api.bai-3-2.svc.cluster.local</code>? Chính thư viện phân giải trong Pod, nhờ tệp <code>/etc/resolv.conf</code>. Tài liệu Kubernetes cho ví dụ dạng này (IP máy chủ tuỳ cụm):</p>
<pre><code class="language-text">nameserver 10.32.0.10
search &lt;namespace&gt;.svc.cluster.local svc.cluster.local cluster.local
options ndots:5</code></pre>
<ul>
<li><code>nameserver</code>: máy chủ DNS để hỏi (ở đây là Service <code>kube-dns</code>).</li>
<li><code>search</code> (danh sách đuôi tìm kiếm): các đuôi sẽ thử ghép vào sau tên bạn gõ.</li>
<li><code>ndots:5</code>: nếu tên có <strong>ít hơn 5 dấu chấm</strong> thì thử ghép đuôi trước, thử nguyên tên sau. Từ 5 dấu chấm trở lên thì thử nguyên tên trước.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">tên kết thúc bằng dấu chấm?</span><span class="lz-t">Có: hỏi đúng tên đó</span><span class="lz-d">Không ghép gì. Một câu hỏi.</span></div>
<div class="lz-step"><span class="lz-k">số chấm &lt; ndots</span><span class="lz-t">Ghép từng đuôi, rồi mới nguyên tên</span><span class="lz-d">Dừng ngay khi gặp tên tồn tại.</span></div>
<div class="lz-step"><span class="lz-k">số chấm ≥ ndots</span><span class="lz-t">Nguyên tên trước, rồi mới ghép đuôi</span><span class="lz-d">Tên dài đi thẳng.</span></div>
</div>
<p>Ba Pod “khách” dùng để thử nghiệm. Pod thứ ba hạ <code>ndots</code> xuống 2 bằng <code>dnsConfig</code>. Lưu thành <code>chay/k8s-3-2-dns/khach.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: khach
  namespace: bai-3-2
spec:
  containers:
    - name: dnsutils
      image: registry.k8s.io/e2e-test-images/agnhost:2.39
      imagePullPolicy: IfNotPresent
---
apiVersion: v1
kind: Pod
metadata:
  name: khach-node
  namespace: bai-3-2
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: khach-ndots2
  namespace: bai-3-2
spec:
  dnsPolicy: ClusterFirst
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: dnsutils
      image: registry.k8s.io/e2e-test-images/agnhost:2.39
      imagePullPolicy: IfNotPresent</code></pre>
<p>Mô phỏng đọc đúng tệp đó và liệt kê từng tên được thử:</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/03-search.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo man7.org/linux/man-pages/man5/resolv.conf.5.html
Theo cách của glibc; ảnh Alpine (musl) có thể khác. Bỏ qua: cache, search domain của node.

=== Pod khach (namespace bai-3-2), ndots:5
search bai-3-2.svc.cluster.local svc.cluster.local cluster.local

"labflow-api"
  1. labflow-api.bai-3-2.svc.cluster.local                CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS

"thong-bao"
  1. thong-bao.bai-3-2.svc.cluster.local                  NXDOMAIN
  2. thong-bao.svc.cluster.local                          NXDOMAIN
  3. thong-bao.cluster.local                              NXDOMAIN
  4. thong-bao                                            NXDOMAIN
  → 4 tên được thử; hỏi cả A và AAAA thì khoảng 8 câu hỏi DNS

"thong-bao.bai-3-2-phu"
  1. thong-bao.bai-3-2-phu.bai-3-2.svc.cluster.local      NXDOMAIN
  2. thong-bao.bai-3-2-phu.svc.cluster.local              CÓ
  → 2 tên được thử; hỏi cả A và AAAA thì khoảng 4 câu hỏi DNS

"api.example.com"
  1. api.example.com.bai-3-2.svc.cluster.local            NXDOMAIN
  2. api.example.com.svc.cluster.local                    NXDOMAIN
  3. api.example.com.cluster.local                        NXDOMAIN
  4. api.example.com                                      CÓ
  → 4 tên được thử; hỏi cả A và AAAA thì khoảng 8 câu hỏi DNS

"api.example.com."
  1. api.example.com                                      CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS

=== Pod khach-ndots2 (namespace bai-3-2), ndots:2
search bai-3-2.svc.cluster.local svc.cluster.local cluster.local

"thong-bao.bai-3-2-phu"
  1. thong-bao.bai-3-2-phu.bai-3-2.svc.cluster.local      NXDOMAIN
  2. thong-bao.bai-3-2-phu.svc.cluster.local              CÓ
  → 2 tên được thử; hỏi cả A và AAAA thì khoảng 4 câu hỏi DNS

"api.example.com"
  1. api.example.com                                      CÓ
  → 1 tên được thử; hỏi cả A và AAAA thì khoảng 2 câu hỏi DNS</div>
<p>Ba điều đọc ra:</p>
<ul>
<li><code>thong-bao</code> hỏi bốn tên đều trượt. Không đuôi nào trỏ sang <code>bai-3-2-phu</code>.</li>
<li><code>thong-bao.bai-3-2-phu</code> trượt một lần rồi trúng nhờ đuôi <code>svc.cluster.local</code>.</li>
<li><code>api.example.com</code> (2 dấu chấm, nhỏ hơn 5) hỏi vô ích ba tên trong cụm trước khi hỏi đúng. Thêm dấu chấm cuối, hoặc hạ <code>ndots</code>, thì chỉ còn một tên.</li>
</ul>
<p>Con số “khoảng gấp đôi” là giả định thư viện hỏi cả A lẫn AAAA. Máy node có đuôi tìm kiếm riêng thì danh sách còn dài hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy ndots tốn câu hỏi liền hạ xuống 1 cho cả cụm.</strong> Khi đó <code>thong-bao.bai-3-2-phu</code> (1 dấu chấm) bị hỏi nguyên tên trước: câu hỏi đi ra tận máy chủ DNS bên ngoài, tên nội bộ bị lộ ra đó, rồi mới quay về thử đuôi. Chỉ chỉnh cho đúng Pod gọi ra ngoài nhiều, đo trước và sau. Với một tên ngoài cố định, dấu chấm cuối là cách ít tác dụng phụ ở tầng DNS, nhưng hãy thử: header Host và chứng chỉ TLS ở một số thư viện hay máy chủ không chịu dấu chấm đó.</p></div>

<h3>4. Gói DNS thật: đứng phía máy chủ mà đếm</h3>
<p>Chương trình sau mở một <strong>máy chủ DNS tí hon</strong> trên <code>127.0.0.1:19900</code>. Gói tin là thật, còn máy chủ <em>không phải CoreDNS</em>: nó chỉ trả bản ghi A từ manifest của bài. Phần ghép đuôi do chương trình tự làm, giống việc thư viện hệ thống làm trong Pod.</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/04-dns-that.mjs</code></pre>
<div class="out">Tra "labflow-api" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    labflow-api.bai-3-2.svc.cluster.local → NOERROR
  kết quả: 10.96.0.20

Tra "labflow-api-headless" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    labflow-api-headless.bai-3-2.svc.cluster.local → NOERROR
  kết quả: 10.244.1.11, 10.244.1.12, 10.244.1.13

Tra "api.example.com" kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    api.example.com.bai-3-2.svc.cluster.local → NXDOMAIN
    máy chủ nhận: 2. A    api.example.com.svc.cluster.local → NXDOMAIN
    máy chủ nhận: 3. A    api.example.com.cluster.local → NXDOMAIN
    máy chủ nhận: 4. A    api.example.com → NOERROR
  kết quả: 203.0.113.10

Tra "api.example.com." kiểu getaddrinfo (có search):
    máy chủ nhận: 1. A    api.example.com → NOERROR
  kết quả: 203.0.113.10

resolver.resolve4("labflow-api") gọi thẳng, KHÔNG tự ghép đuôi:
    máy chủ nhận: 1. A    labflow-api → NXDOMAIN
  kết quả: ENOTFOUND</div>
<p>Bốn câu hỏi cho một tên ngoài, một câu khi có dấu chấm cuối. <strong>NXDOMAIN</strong> là câu trả lời “tên này không tồn tại”. Đoạn cuối là bài học riêng cho người viết Node:</p>
<table>
<thead><tr><th>Hàm Node</th><th>Cách hỏi</th><th>Với tên ngắn trong Pod</th></tr></thead>
<tbody>
<tr><td><code>dns.lookup()</code> (HTTP client, <code>net.connect</code> dùng mặc định)</td><td>Gọi <code>getaddrinfo</code> của hệ điều hành, theo <code>/etc/hosts</code> và <code>resolv.conf</code></td><td>Được ghép đuôi</td></tr>
<tr><td><code>dns.resolve*()</code></td><td>Tự gửi câu hỏi DNS ra mạng, không dùng <code>getaddrinfo</code>, không đọc <code>/etc/hosts</code></td><td>Trong lần thử ở trên: hỏi đúng nguyên tên, dù đã khai đuôi qua <code>LOCALDOMAIN</code></td></tr>
</tbody>
</table>
<p>Nên khi kiểm “app của tôi có thấy tên này không”, hãy dùng <code>dns.lookup</code>. Dùng <code>dns.resolve4('labflow-api')</code> để kiểm rất dễ kết luận nhầm là DNS hỏng.</p>
<p>Một điều nữa: trong Node, <code>dns.lookup</code> chạy trên nhóm luồng phụ của libuv, nên DNS chậm làm các lần tra xếp hàng chờ nhau. Phần đó đã đo ở bài Mạng 3.3. Cách bớt đau trong cụm: giữ kết nối (keep-alive) để ít phải tra tên, nhưng nhớ mặt trái ở bài 3.1 là tải dồn vào ít Pod.</p>

<h3>5. dnsPolicy: Pod lấy cấu hình DNS ở đâu</h3>
<table>
<thead><tr><th><code>dnsPolicy</code></th><th>Ý nghĩa</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>ClusterFirst</code> (mặc định)</td><td>Tên trong cụm do DNS cụm trả; tên khác được chuyển lên trên</td><td>Gần như mọi app</td></tr>
<tr><td><code>Default</code></td><td>Dùng cấu hình DNS của <em>node</em></td><td>Pod không cần gọi Service theo tên</td></tr>
<tr><td><code>ClusterFirstWithHostNet</code></td><td>Như ClusterFirst, cho Pod chạy <code>hostNetwork: true</code>. Pod hostNetwork phải đặt tường minh <code>dnsPolicy: ClusterFirstWithHostNet</code></td><td>Pod dùng thẳng mạng của node mà vẫn cần tên trong cụm</td></tr>
<tr><td><code>None</code></td><td>Bỏ cấu hình của cụm, bạn tự ghi trong <code>dnsConfig</code></td><td>Trường hợp đặc biệt</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật hostNetwork rồi không tra được tên Service.</strong> Pod <code>hostNetwork: true</code> để <code>ClusterFirst</code> (hoặc không ghi gì) sẽ bị xử lý như <code>Default</code>: nó dùng DNS của node, mà DNS của node thường không biết các tên trong cụm. Cách tránh: Pod hostNetwork phải đặt tường minh <code>dnsPolicy: ClusterFirstWithHostNet</code>.</p></div>
<pre><code class="language-yaml">spec:
  hostNetwork: true
  dnsPolicy: ClusterFirstWithHostNet   # thiếu dòng này thì bị xử lý như Default</code></pre>
<p>Cái tên gây nhầm: <code>Default</code> <strong>không phải</strong> mặc định. <code>dnsConfig</code> cho thêm tối đa 3 máy chủ và tối đa 32 đuôi tìm kiếm, cùng các <code>options</code> như <code>ndots</code>.</p>

<h3>6. Bên trong CoreDNS: tệp Corefile</h3>
<p><strong>Corefile</strong> là tệp cấu hình của CoreDNS, cất trong ConfigMap (đối tượng chứa cấu hình, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>) tên <code>coredns</code>. Bản mặc định theo tài liệu Kubernetes:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: coredns
  namespace: kube-system
data:
  Corefile: |
    .:53 {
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
<div class="kv-grid">
<div class="kv"><span class="k">kubernetes cluster.local …</span><span class="v">Phần trả lời tên trong cụm.</span></div>
<div class="kv"><span class="k">ttl 30</span><span class="v">Câu trả lời trong cụm được phép giữ 30 giây.</span></div>
<div class="kv"><span class="k">forward . /etc/resolv.conf</span><span class="v">Tên ngoài cụm hỏi tiếp máy chủ ghi trong resolv.conf mà CoreDNS thấy.</span></div>
<div class="kv"><span class="k">cache 30</span><span class="v">Giữ câu trả lời tối đa 30 giây (chỉ làm trần, không kéo dài TTL ngắn hơn).</span></div>
<div class="kv"><span class="k">errors · health · ready</span><span class="v">In lỗi; hai địa chỉ để hỏi “còn sống không”, “sẵn sàng chưa”.</span></div>
<div class="kv"><span class="k">loop · reload · loadbalance</span><span class="v">Phát hiện chuyển tiếp lòng vòng; tự nạp lại khi sửa (chờ chừng hai phút); xáo thứ tự bản ghi.</span></div>
</div>
<p>Hệ quả của <code>ttl</code> và <code>cache</code>: sửa Service headless hay tạo tên mới, một số nơi còn thấy câu trả lời cũ trong chốc lát. Đặc biệt, nếu app tra tên <em>trước khi</em> Service được tạo, câu “không tồn tại” cũng có thể được nhớ lại một lúc.</p>

<h3>7. Gỡ lỗi phân giải: đọc mã lỗi trước, gõ lệnh sau</h3>
<table>
<thead><tr><th>Lỗi app báo</th><th>Nghĩa</th><th>Nhìn đâu trước</th></tr></thead>
<tbody>
<tr><td><code>ENOTFOUND</code></td><td>Hỏi được, câu trả lời là không có</td><td>Chính tả, namespace, Service đã tạo chưa, headless không có Pod Ready</td></tr>
<tr><td><code>EAI_AGAIN</code> (từ <code>dns.lookup</code>), <code>ETIMEOUT</code> (từ <code>dns.resolve</code>)</td><td>Chưa nhận được câu trả lời dùng được</td><td>Pod CoreDNS, Service <code>kube-dns</code>, NetworkPolicy (luật tường lửa giữa các Pod, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>) chặn cổng 53</td></tr>
<tr><td><code>ECONNREFUSED</code></td><td>Đã có IP, cổng bị từ chối</td><td>Không phải DNS: endpoint, <code>port</code>, <code>targetPort</code></td></tr>
<tr><td>Treo rồi quá giờ khi kết nối</td><td>Có IP nhưng gói không tới hoặc không về</td><td>NetworkPolicy, Pod đích, đường mạng</td></tr>
</tbody>
</table>
<p>Công cụ nhỏ <code>chan-doan.mjs</code> tách đúng hai bước “tên ra địa chỉ chưa” và “cổng mở chưa”. Chương trình <code>05-chan-doan.mjs</code> chạy nó <em>thật</em> trước bốn tình huống dựng trên máy (DNS giả, cổng thật ở 127.0.0.1):</p>
<pre><code class="language-bash">node chay/k8s-3-2-dns/05-chan-doan.mjs</code></pre>
<div class="out">--- mọi thứ đúng
1. DNS : labflow-api.bai-3-2.svc.cluster.local → 127.0.0.1
2. TCP : cổng 19903 → MỞ, DNS và đường mạng đều ổn: nếu vẫn lỗi, soát ứng dụng

--- gõ sai tên
1. DNS : labflow-apl.bai-3-2.svc.cluster.local → LỖI ENOTFOUND
   ⇒ tên không tồn tại: soát chính tả, namespace, Service đã tạo chưa

--- máy chủ DNS không trả lời
1. DNS : labflow-api.bai-3-2.svc.cluster.local → LỖI ETIMEOUT
   ⇒ không nhận được câu trả lời: soát CoreDNS, Service kube-dns, NetworkPolicy chặn cổng 53

--- tên đúng, sai cổng
1. DNS : labflow-api.bai-3-2.svc.cluster.local → 127.0.0.1
2. TCP : cổng 19904 → LỖI ECONNREFUSED, DNS đúng rồi: soát Service, endpoint, targetPort</div>
<p>Cây chẩn đoán dùng được ngay khi trực sự cố:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tra tên đầy đủ từ chính namespace đó</div><div class="lz-nsub">Tên đầy đủ được mà tên ngắn không: sai namespace hoặc đuôi tìm kiếm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tra thử kubernetes.default</div><div class="lz-nsub">Service này cụm nào cũng có. Nó cũng hỏng: lỗi chung của DNS, không riêng app bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đọc /etc/resolv.conf trong Pod</div><div class="lz-nsub">Đúng nameserver và search chưa? Pod có đặt dnsPolicy khác không?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS có chạy không, log nói gì</div><div class="lz-nsub">Pod nhãn k8s-app=kube-dns trong kube-system.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Service kube-dns có endpoint không</div><div class="lz-nsub">Không có endpoint thì câu hỏi không tới được ai.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Bật log câu hỏi</div><div class="lz-nsub">Thêm dòng log vào Corefile để thấy câu hỏi nào tới và được trả gì. Tắt lại sau khi xong. Lệnh ở ngay dưới.</div></div></div>
</div>
<p><strong>Lệnh cho bước 2.</strong> Chạy từ một Pod có sẵn <code>nslookup</code>, ở đây là Pod <code>khach</code> dựng ở bước 1 mục 9:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup kubernetes.default</code></pre>
<p>Ra địa chỉ: DNS của cụm vẫn trả lời, hãy soát lại riêng cái tên đang lỗi. Cũng lỗi: đi tiếp bước 3, 4, 5.</p>
<p><strong>Lệnh cho bước 6</strong> (tập trên cụm kind của bạn). Mở Corefile để sửa:</p>
<pre><code class="language-bash">kubectl -n kube-system edit configmap coredns</code></pre>
<p>Trong trình soạn thảo vừa mở, thêm một dòng <code>log</code> <em>bên trong</em> khối <code>.:53 { … }</code>, thụt lề bằng các dòng bên cạnh, rồi lưu và thoát. Hình dung như sau (dấu <code>...</code> là các dòng cũ, giữ nguyên, đừng gõ vào):</p>
<pre><code class="language-text">.:53 {
    log
    errors
    ...
}</code></pre>
<p>Chờ CoreDNS tự nạp lại (chừng hai phút), tra lại cái tên đang lỗi rồi xem log:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup kubernetes.default   # thay bằng tên đang lỗi
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50</code></pre>
<p>Mỗi câu hỏi là một dòng log, có tên được hỏi và mã trả lời như <code>NOERROR</code> hay <code>NXDOMAIN</code>. Không thấy dòng nào cho tên của bạn thì có thể câu hỏi chưa tới CoreDNS, hoặc CoreDNS chưa nạp lại. Xong việc, chạy lại lệnh <code>edit</code> và <strong>xoá dòng <code>log</code></strong>: để lâu thì log phình rất nhanh.</p>
<p>Hai lỗi nằm ở phía node, tài liệu gỡ lỗi chính thức có nêu: <code>systemd-resolved</code> có thể khiến CoreDNS chuyển tiếp lòng vòng (plugin <code>loop</code> phát hiện và dừng CoreDNS); và glibc mặc định chỉ dùng tối đa 3 dòng <code>nameserver</code>.</p>

<h3>8. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Lưu Service và EndpointSlice.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (namespace kube-system)</div><div class="lz-nsub">Theo dõi API server, trả lời câu hỏi DNS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet trên node</div><div class="lz-nsub">Viết resolv.conf cho từng Pod theo dnsPolicy và dnsConfig.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Chuyển gói gửi tới Service kube-dns về một Pod CoreDNS.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thư viện phân giải trong container của bạn</div><div class="lz-nsub">Ghép đuôi theo search và ndots. Phần này chạy trong tiến trình app.</div></div></div>
</div>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p><strong>Bước 1 — dựng và đọc resolv.conf:</strong></p>
<pre><code class="language-bash">kubectl config current-context     # phải là kind-labflow
kubectl apply -f chay/k8s-3-2-dns/labflow-dns.yaml
kubectl apply -f chay/k8s-3-2-dns/khach.yaml
kubectl -n bai-3-2 rollout status deploy/labflow-api
kubectl -n bai-3-2-phu rollout status deploy/thong-bao
kubectl -n bai-3-2 wait --for=condition=Ready pod/khach pod/khach-node pod/khach-ndots2 --timeout=180s
kubectl -n bai-3-2 exec khach -- cat /etc/resolv.conf
kubectl -n bai-3-2 exec khach-ndots2 -- cat /etc/resolv.conf</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> dòng <code>search</code> bắt đầu bằng <code>bai-3-2.svc.cluster.local</code> (có thể kèm đuôi lấy từ máy bạn ở cuối); một dòng <code>nameserver</code>; Pod <code>khach</code> có <code>ndots:5</code>, Pod <code>khach-ndots2</code> có <code>ndots:2</code>. <strong>Đạt khi:</strong> IP ở dòng nameserver trùng cột CLUSTER-IP của <code>kubectl -n kube-system get svc kube-dns</code>.</p></div>
<p><strong>Bước 2 — tra tên theo nhiều kiểu:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec khach -- nslookup labflow-api
kubectl -n bai-3-2 exec khach -- nslookup thong-bao
kubectl -n bai-3-2 exec khach -- nslookup thong-bao.bai-3-2-phu
kubectl -n bai-3-2 exec khach -- nslookup labflow-api-headless
kubectl -n bai-3-2 exec khach -- dig +short SRV _http._tcp.labflow-api.bai-3-2.svc.cluster.local</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu ra một địa chỉ bằng CLUSTER-IP của <code>labflow-api</code>; lệnh <code>thong-bao</code> báo không tìm thấy; lệnh có namespace thì ra địa chỉ; headless ra ba địa chỉ trùng IP ba Pod; câu SRV trả một dòng chứa số cổng 80 và tên đầy đủ của Service. <strong>Đạt khi:</strong> bạn giải thích được vì sao lệnh thứ hai trượt.</p></div>
<p><strong>Bước 3 — kiểm bằng đúng đường mà app Node đi.</strong> Đẩy <code>chan-doan.mjs</code> vào Node trong Pod qua đầu vào chuẩn:</p>
<pre><code class="language-bash">kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - thong-bao 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 81 &lt; chay/k8s-3-2-dns/chan-doan.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh 1 qua cả hai bước; lệnh 2 dừng ở bước 1 với lỗi tra tên; lệnh 3 qua bước DNS nhưng hỏng ở bước TCP (từ chối hoặc quá giờ, vì Service không mở cổng 81). Trên PowerShell không dùng được dấu <code>&lt;</code> kiểu này: chạy trong Git Bash hoặc WSL. <strong>Đạt khi:</strong> với mỗi lệnh bạn chỉ ra lỗi thuộc tầng nào.</p></div>
<p><strong>Bước 4 — diễn tập sự cố (chỉ trên cụm kind của bạn):</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns
kubectl -n kube-system scale deploy coredns --replicas=0
kubectl -n kube-system wait --for=delete pod -l k8s-app=kube-dns --timeout=60s
kubectl -n bai-3-2 exec -i khach-node -- node --input-type=module - labflow-api 80 &lt; chay/k8s-3-2-dns/chan-doan.mjs
kubectl -n kube-system scale deploy coredns --replicas=2
kubectl -n kube-system rollout status deploy/coredns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl delete namespace bai-3-2 bai-3-2-phu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ban đầu có các Pod CoreDNS READY 1/1 và EndpointSlice có địa chỉ; khi còn 0 bản sao, công cụ hỏng ngay ở bước DNS dù Service <code>labflow-api</code> vẫn nguyên (hãy ghi lại mã lỗi bạn thấy; lệnh <code>wait</code> đứng trước là để Pod CoreDNS tắt hẳn, vì Pod đang tắt còn trả lời thêm một lúc, như khoảng <code>lameduck 5s</code> trong Corefile); đưa lại 2 bản sao thì tra được trở lại. Nếu lúc đầu cụm của bạn có số bản sao khác 2, hãy trả về đúng số đó. <strong>Đạt khi:</strong> bạn đã tự thấy “một thành phần hỏng làm mọi lời gọi theo tên hỏng”, rồi khôi phục được.</p></div>

<h3>10. “Nếu… thì sao?” và hai chuyện đã xảy ra thật</h3>
<p><strong>Demo SWP391, web báo ENOTFOUND postgres.</strong> Bạn tách database sang namespace <code>data</code> nhưng chuỗi kết nối vẫn ghi <code>@postgres:5432</code>. Sửa thành <code>postgres.data</code>.</p>
<p><strong>Dev và prod cùng một cụm, mỗi bên một namespace, tên Service giống nhau?</strong> Gọi bằng tên ngắn thì mỗi môi trường tự gặp đúng Service của mình. Đó là lý do cấu hình nên dùng tên ngắn khi cùng namespace. Ghi cứng tên đầy đủ của prod vào cấu hình dev là cách dev gọi nhầm sang prod.</p>
<p><strong>Zalando, 07/01/2019 (biên bản sự cố công khai của chính họ).</strong> Các trang sản phẩm trả lỗi hơn một giờ. Lượng câu hỏi DNS tăng vọt khi ứng dụng thử lại sau các lần quá giờ; Pod CoreDNS bị giới hạn bộ nhớ chỉ <code>100Mi</code> nên bị giết vì hết bộ nhớ (OOMKilled), khởi động lại rồi lại bị giết. Biên bản nêu thêm: ứng dụng Node.js không cache DNS, và với <code>ndots:5</code> mỗi lần tra một tên bên ngoài trong cụm của họ thành 10 câu hỏi. Hệ giám sát chạy trong chính cụm đó cũng hỏng theo. Họ chữa bằng cách tăng bộ nhớ CoreDNS lên <code>2000Mi</code>. Bài học: DNS là phụ thuộc chung của mọi dịch vụ; cấp đủ tài nguyên cho nó (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>), giới hạn việc thử lại, và đặt một đường cảnh báo nằm ngoài cụm.</p>
<p><strong>Thỉnh thoảng một lần tra mất đúng khoảng 5 giây?</strong> Triệu chứng này được ghi ở issue <em>“DNS intermittent delays of 5s”</em> (kubernetes/kubernetes #56903). 5 giây trùng với thời gian chờ mặc định của resolver, tức là thường có gói bị mất đâu đó; issue không chốt một nguyên nhân duy nhất. <strong>NodeLocal DNSCache</strong> (một bộ cache DNS chạy trên từng node) là phương án tài liệu đưa ra để giảm độ trễ và tranh chấp bảng theo dõi kết nối. Ca này học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">bài 9.4</a>.</p>

<h3>11. Góc kẻ xấu</h3>
<ul>
<li><strong>DNS không phải khoá cửa.</strong> Pod nào cũng tra được tên Service ở namespace khác. Kẻ chiếm được một Pod có thể đoán các tên như <code>redis</code>, <code>postgres</code> để tìm mục tiêu. Phòng: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a> và mật khẩu ở chính dịch vụ. Tách namespace một mình không chặn gì.</li>
<li><strong>Ai sửa được ConfigMap <code>coredns</code> là đổi được đường đi của cả cụm</strong>, ví dụ chuyển tiếp câu hỏi sang máy chủ của họ. Phòng: chỉ rất ít người được ghi vào <code>kube-system</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, phân quyền theo vai, bài 8.1</a>), và sửa qua Git để có dấu vết.</li>
<li><strong>Tên ngoài đi ra khỏi cụm.</strong> Câu hỏi DNS có thể bị dùng để lén gửi dữ liệu ra. Log DNS giúp phát hiện tên lạ.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết NetworkPolicy chặn chiều đi ra rồi “DNS hỏng”.</strong> Khi đã giới hạn egress (lưu lượng đi ra), câu hỏi tới CoreDNS cũng bị chặn trừ khi bạn cho phép rõ cổng 53, cả UDP lẫn TCP. Triệu chứng là lỗi tra tên chứ không phải lỗi kết nối. Chi tiết ở bài 8.2.</p></div>

<h3>12. Với cuongthai.com: một VPS thì sao</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS. Compose đã cho các container gọi nhau bằng tên service, qua DNS nội bộ của Docker; không có namespace, không có ndots 5, không có CoreDNS để chăm. Với quy mô đó, như vậy là đủ. Tên công khai <code>cuongthai.com</code> do Cloudflare quản, là một lớp DNS khác hẳn.</p></div>
<p>DNS của Kubernetes đáng giá khi nhiều đội, nhiều môi trường và nhiều dịch vụ cùng sống trên nhiều máy. Cái giá là thêm một thành phần phải giám sát. Khi chuyển từ Compose sang, chỗ cần soát đầu tiên là mọi tên trong biến môi trường: dịch vụ nào khác namespace thì phải thêm đuôi, và dịch vụ nào cũng cần có Service (<a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> đã cho thấy điều gì xảy ra khi thiếu).</p>

<h3>13. 🏢 Ở công ty làm thế nào</h3>
<ul>
<li>Địa chỉ dịch vụ nằm trong cấu hình theo môi trường, lưu trong Git và được review như mã. Không ghi cứng IP.</li>
<li>Mỗi môi trường một namespace hoặc một cụm riêng; deploy qua CI hoặc GitOps, không sửa tay trên production. Dev thường chỉ được đọc.</li>
<li>CoreDNS được giám sát (nó có sẵn số đo ở cổng 9153): tỉ lệ lỗi, thời gian trả lời, bộ nhớ, số lần khởi động lại.</li>
<li>Công ty có DNS nội bộ riêng thì đội nền tảng thêm một khối chuyển tiếp trong Corefile cho miền đó (tài liệu gọi là stub domain).</li>
<li>Runbook (sổ tay xử lý sự cố) “không phân giải được” chính là cây ở mục 7, kèm một Pod gỡ lỗi được phép dùng.</li>
</ul>

<h3>14. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher — Pod ở namespace A gọi Service ở namespace B thế nào?</strong><br>Trả lời mẫu: dùng <code>ten-service.B</code> hoặc tên đầy đủ <code>ten-service.B.svc.cluster.local</code>; tên ngắn chỉ tìm trong A.<br>Hỏi sâu: vì sao tên ngắn lại chạy trong cùng namespace? Vì resolv.conf có đuôi tìm kiếm của namespace đó.<br>Lỗi hay gặp: nói “khác namespace thì không gọi được”.</p>
<p><strong>Intern/Fresher — Headless Service khác ClusterIP ở DNS ra sao?</strong><br>Trả lời mẫu: ClusterIP trả một IP ảo; headless trả IP các Pod Ready.<br>Hỏi sâu: ai hưởng lợi? Client cần biết từng Pod, như cơ sở dữ liệu có bản chính và bản sao.<br>Lỗi hay gặp: bảo DNS cân bằng tải đều từng request.</p>
<p><strong>1–2 năm — App báo không phân giải được tên. Bạn làm gì?</strong><br>Trả lời mẫu: đọc mã lỗi; thử tên đầy đủ và <code>kubernetes.default</code> từ một Pod; xem resolv.conf; xem Pod CoreDNS, log, endpoint của <code>kube-dns</code>; xét NetworkPolicy.<br>Hỏi sâu: vì sao thử <code>kubernetes.default</code>? Để tách lỗi chung khỏi lỗi riêng một tên.<br>Lỗi hay gặp: khởi động lại mọi thứ trước khi nhìn.</p>
<p><strong>3+ năm — ndots:5 gây gì, giảm bằng cách nào?</strong><br>Trả lời mẫu: tên ngoài ít chấm bị thử lần lượt các đuôi trước, nhân số câu hỏi và độ trễ. Cách giảm: tên có dấu chấm cuối, <code>dnsConfig</code> cho riêng Pod đó, giữ kết nối, NodeLocal DNSCache; và đo trước khi sửa.<br>Hỏi sâu: hạ ndots có rủi ro gì? Tên dạng <code>svc.namespace</code> bị hỏi ra ngoài trước.<br>Lỗi hay gặp: đề xuất tăng bản sao CoreDNS mà không biết câu hỏi từ đâu ra.</p>

<h3>15. 📁 Các tệp demo — tự tạo trên máy bạn</h3>
<p>Không có link tải. Ba tệp YAML đã in ở trên; lưu các tệp dưới đây vào <code>chay/k8s-3-2-dns/</code>, cài thư viện đọc YAML một lần ở thư mục gốc (<code>npm install js-yaml@4</code>), rồi chạy từ thư mục gốc. <code>01-sinh.mjs</code> cần thêm <code>kubectl</code>. Các chương trình mở cổng 19900–19903 trên chính máy bạn và tự đóng.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Đọc lại mọi manifest của bài, rồi cho kubectl THẬT (chỉ client, không cần cụm) sinh một bí danh DNS.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = fileURLToPath(new URL('.', import.meta.url));
for (const f of ['labflow-dns.yaml', 'khach.yaml', 'coredns-mac-dinh.yaml']) {
  const ds = yaml.loadAll(readFileSync(D + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const a = ['create', 'service', 'externalname', 'kho-anh', '--external-name=anh.example.com', '-n', 'bai-3-2', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', a, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
}));</code></pre>
<p><strong>cum-mo-phong.mjs</strong></p>
<pre><code class="language-javascript">// Dùng chung: đọc labflow-dns.yaml và dựng bảng tên → địa chỉ theo quy tắc DNS của Kubernetes.
// Mọi địa chỉ IP ở đây là số bịa cho dễ đọc.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const MIEN = 'cluster.local';
export const docYaml = (f) =&gt; yaml.loadAll(readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8'));

export function dungBang({ podReady = true } = {}) {
  const tatCa = docYaml('labflow-dns.yaml');
  const deps = tatCa.filter((d) =&gt; d.kind === 'Deployment');
  const bang = new Map(); // tên đầy đủ → { A: [...], SRV: [...] }
  let soIp = 10, soPod = 10;
  const pods = deps.flatMap((d) =&gt; Array.from({ length: d.spec.replicas }, () =&gt; ({
    ns: d.metadata.namespace, nhan: d.spec.template.metadata.labels, ip: &#96;10.244.1.&#36;{++soPod}&#96;, ready: podReady,
    cong: d.spec.template.spec.containers.flatMap((c) =&gt; c.ports ?? []),
  })));
  for (const s of tatCa.filter((d) =&gt; d.kind === 'Service')) {
    const ten = &#96;&#36;{s.metadata.name}.&#36;{s.metadata.namespace}.svc.&#36;{MIEN}&#96;;
    const headless = s.spec.clusterIP === 'None';
    const chon = pods.filter((p) =&gt; p.ns === s.metadata.namespace
      &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.nhan[k] === v));
    const A = headless
      ? chon.filter((p) =&gt; p.ready || s.spec.publishNotReadyAddresses).map((p) =&gt; p.ip)
      : [&#96;10.96.0.&#36;{soIp += 10}&#96;];
    // SRV của headless sinh theo từng Pod: không có địa chỉ thì không có SRV, cổng là cổng của Pod
    const congPod = (t) =&gt; (typeof t === 'number' ? t : chon[0].cong.find((c) =&gt; c.name === t).containerPort);
    const SRV = headless &amp;&amp; A.length === 0 ? [] : s.spec.ports.filter((p) =&gt; p.name).map((p) =&gt; ({
      ten: &#96;_&#36;{p.name}._&#36;{(p.protocol ?? 'TCP').toLowerCase()}.&#36;{ten}&#96;,
      cong: headless ? congPod(p.targetPort ?? p.port) : p.port,
    }));
    bang.set(ten, { loai: headless ? 'headless' : 'ClusterIP', A, SRV });
  }
  return { bang, pods };
}</code></pre>
<p><strong>02-ban-ghi.mjs</strong></p>
<pre><code class="language-javascript">// 02 — MÔ PHỎNG: CoreDNS sẽ biết những bản ghi nào từ labflow-dns.yaml. Sửa YAML rồi chạy lại.
import { dungBang, MIEN } from './cum-mo-phong.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/dns-pod-service/');
console.log('Bỏ qua: AAAA (IPv6), PTR, trọng số SRV. IP là số bịa.&#92;n');

const in1 = (tieuDe, tuyChon) =&gt; {
  const { bang, pods } = dungBang(tuyChon);
  console.log(tieuDe);
  for (const [ten, r] of bang) {
    console.log(&#96;  &#36;{r.loai.padEnd(9)} &#36;{ten}&#96;);
    console.log(&#96;            A   → &#36;{r.A.join(', ') || '(không có địa chỉ nào)'}&#96;);
    if (!r.SRV.length) console.log('            SRV → (không có)');
    for (const s of r.SRV) console.log(&#96;            SRV &#36;{s.ten} → cổng &#36;{s.cong}&#96;);
  }
  return pods;
};
const pods = in1('Khi mọi Pod đều Ready');
const p = pods[0];
console.log(&#96;&#92;nBản ghi Pod (theo IP): &#36;{p.ip.replaceAll('.', '-')}.&#36;{p.ns}.pod.&#36;{MIEN} → &#36;{p.ip}&#96;);
console.log('');
in1('Khi CHƯA Pod nào Ready', { podReady: false });</code></pre>
<p><strong>phan-giai.mjs</strong></p>
<pre><code class="language-javascript">// Dùng chung: thứ tự tên mà bộ phân giải glibc thử, theo "search" và "ndots" (man 5 resolv.conf).
import { MIEN } from './cum-mo-phong.mjs';

export function resolvConf(pod) {
  const ndots = pod.spec.dnsConfig?.options?.find((o) =&gt; o.name === 'ndots')?.value ?? 5;
  const ns = pod.metadata.namespace;
  return { search: [&#96;&#36;{ns}.svc.&#36;{MIEN}&#96;, &#96;svc.&#36;{MIEN}&#96;, MIEN], ndots: Number(ndots) };
}

export function thuTu(ten, { search, ndots }) {
  if (ten.endsWith('.')) return [ten.slice(0, -1)]; // có dấu chấm cuối: tên đã đầy đủ
  const soCham = ten.split('.').length - 1;
  const ghep = search.map((s) =&gt; &#96;&#36;{ten}.&#36;{s}&#96;);
  return soCham &gt;= ndots ? [ten, ...ghep] : [...ghep, ten];
}</code></pre>
<p><strong>03-search.mjs</strong></p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG search + ndots: đọc CHÍNH khach.yaml và labflow-dns.yaml.
import { dungBang, docYaml } from './cum-mo-phong.mjs';
import { resolvConf, thuTu } from './phan-giai.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo man7.org/linux/man-pages/man5/resolv.conf.5.html');
console.log('Theo cách của glibc; ảnh Alpine (musl) có thể khác. Bỏ qua: cache, search domain của node.&#92;n');

const { bang } = dungBang();
const ngoai = new Set(['api.example.com']); // tên ngoài Internet, giả định là tồn tại
const pods = docYaml('khach.yaml');
const pod = (ten) =&gt; pods.find((p) =&gt; p.metadata.name === ten);

function tra(ten, rc) {
  const ds = thuTu(ten, rc);
  console.log(&#96;"&#36;{ten}"&#96;);
  let so = 0;
  for (const q of ds) {
    so++;
    const co = bang.has(q) || ngoai.has(q);
    console.log(&#96;  &#36;{so}. &#36;{q.padEnd(52)} &#36;{co ? 'CÓ' : 'NXDOMAIN'}&#96;);
    if (co) break;
  }
  console.log(&#96;  → &#36;{so} tên được thử; hỏi cả A và AAAA thì khoảng &#36;{so * 2} câu hỏi DNS&#92;n&#96;);
}

for (const [tenPod, ds] of [
  ['khach', ['labflow-api', 'thong-bao', 'thong-bao.bai-3-2-phu', 'api.example.com', 'api.example.com.']],
  ['khach-ndots2', ['thong-bao.bai-3-2-phu', 'api.example.com']],
]) {
  const rc = resolvConf(pod(tenPod));
  console.log(&#96;=== Pod &#36;{tenPod} (namespace bai-3-2), ndots:&#36;{rc.ndots}&#96;);
  console.log(&#96;search &#36;{rc.search.join(' ')}&#92;n&#96;);
  for (const t of ds) tra(t, rc);
}</code></pre>
<p><strong>dns-gia.mjs</strong></p>
<pre><code class="language-javascript">// Dùng chung: máy chủ DNS tí hon (UDP) chỉ nghe 127.0.0.1. Gói tin DNS thật, dữ liệu là của bài.
// Đây KHÔNG phải CoreDNS: chỉ trả bản ghi A, không cache, không chuyển tiếp.
import dgram from 'node:dgram';

export function batDnsGia(cong, tim, { im = false, nhatKy = () =&gt; {} } = {}) {
  const s = dgram.createSocket('udp4');
  s.on('message', (goi, khach) =&gt; {
    let i = 12;
    const nhan = [];
    while (goi[i]) { nhan.push(goi.toString('ascii', i + 1, i + 1 + goi[i])); i += goi[i] + 1; }
    const loai = goi.readUInt16BE(i + 1);
    const ten = nhan.join('.').toLowerCase();
    const ips = tim(ten); // undefined = tên không tồn tại
    nhatKy(&#96;&#36;{loai === 1 ? 'A   ' : 'loại ' + loai} &#36;{ten} → &#36;{im ? '(im lặng)' : ips ? 'NOERROR' : 'NXDOMAIN'}&#96;);
    if (im) return;
    const traLoi = (loai === 1 &amp;&amp; ips ? ips : []).map((ip) =&gt; Buffer.from(
      [0xc0, 0x0c, 0, 1, 0, 1, 0, 0, 0, 30, 0, 4, ...ip.split('.').map(Number)]));
    const dau = Buffer.alloc(12);
    goi.copy(dau, 0, 0, 2);                       // cùng mã số câu hỏi
    dau.writeUInt16BE(ips ? 0x8580 : 0x8583, 2);  // trả lời; mã 3 = NXDOMAIN
    dau.writeUInt16BE(1, 4);
    dau.writeUInt16BE(traLoi.length, 6);
    s.send(Buffer.concat([dau, goi.subarray(12, i + 5), ...traLoi]), khach.port, khach.address);
  });
  return new Promise((xong, hong) =&gt; {
    s.once('error', hong);
    s.bind(cong, '127.0.0.1', () =&gt; xong(s));
  });
}</code></pre>
<p><strong>04-dns-that.mjs</strong></p>
<pre><code class="language-javascript">// 04 — Gói DNS THẬT trên 127.0.0.1:19900: đứng ở phía máy chủ để đếm từng câu hỏi.
import { Resolver } from 'node:dns/promises';
import { dungBang, docYaml } from './cum-mo-phong.mjs';
import { resolvConf, thuTu } from './phan-giai.mjs';
import { batDnsGia } from './dns-gia.mjs';

const { bang } = dungBang();
const tim = (ten) =&gt; (ten === 'api.example.com' ? ['203.0.113.10'] : bang.get(ten)?.A);
let soCau = 0;
const server = await batDnsGia(19900, tim, { nhatKy: (d) =&gt; console.log(&#96;    máy chủ nhận: &#36;{++soCau}. &#36;{d}&#96;) });
const henTat = setTimeout(() =&gt; process.exit(1), 10000);

try {
  const rc = resolvConf(docYaml('khach.yaml')[0]);
  process.env.LOCALDOMAIN = rc.search[0]; // khai một đuôi tìm kiếm cho thư viện DNS của Node
  const r = new Resolver({ timeout: 1000, tries: 1 });
  r.setServers(['127.0.0.1:19900']);

  // phần "search" do TA tự làm, giống việc getaddrinfo làm trong Pod
  async function traNhuPod(ten) {
    for (const q of thuTu(ten, rc)) {
      try { return await r.resolve4(q); } catch (e) { if (e.code !== 'ENOTFOUND') throw e; }
    }
    return 'ENOTFOUND';
  }

  for (const ten of ['labflow-api', 'labflow-api-headless', 'api.example.com', 'api.example.com.']) {
    soCau = 0;
    console.log(&#96;&#92;nTra "&#36;{ten}" kiểu getaddrinfo (có search):&#96;);
    console.log(&#96;  kết quả: &#36;{[await traNhuPod(ten)].flat().sort().join(', ')}&#96;);
  }

  soCau = 0;
  console.log('&#92;nresolver.resolve4("labflow-api") gọi thẳng, KHÔNG tự ghép đuôi:');
  const kq = await r.resolve4('labflow-api').catch((e) =&gt; e.code);
  console.log(&#96;  kết quả: &#36;{kq}&#96;);
} finally {
  clearTimeout(henTat);
  server.close();
}</code></pre>
<p><strong>chan-doan.mjs</strong></p>
<pre><code class="language-javascript">// chan-doan.mjs &lt;tên&gt; &lt;cổng&gt; — tách hai câu hỏi: "tên ra địa chỉ chưa?" rồi "cổng có ai nghe không?".
// Trong Pod dùng dns.lookup (đúng đường app của bạn đi). Có biến DNS_GIA thì hỏi máy chủ giả đó.
import dns from 'node:dns/promises';
import net from 'node:net';

const [ten, cong] = process.argv.slice(-2);

async function traTen() {
  if (!process.env.DNS_GIA) return (await dns.lookup(ten, { family: 4 })).address;
  const r = new dns.Resolver({ timeout: 500, tries: 1 });
  r.setServers([process.env.DNS_GIA]);
  return (await r.resolve4(ten))[0];
}

let ip;
try {
  ip = await traTen();
  console.log(&#96;1. DNS : &#36;{ten} → &#36;{ip}&#96;);
} catch (e) {
  console.log(&#96;1. DNS : &#36;{ten} → LỖI &#36;{e.code}&#96;);
  console.log(e.code === 'ENOTFOUND'
    ? '   ⇒ tên không tồn tại: soát chính tả, namespace, Service đã tạo chưa'
    : '   ⇒ không nhận được câu trả lời: soát CoreDNS, Service kube-dns, NetworkPolicy chặn cổng 53');
  process.exit(0);
}

const o = net.connect({ host: ip, port: Number(cong), timeout: 1000 });
const xong = (chu) =&gt; { console.log(&#96;2. TCP : cổng &#36;{cong} → &#36;{chu}&#96;); o.destroy(); };
o.on('connect', () =&gt; xong('MỞ, DNS và đường mạng đều ổn: nếu vẫn lỗi, soát ứng dụng'));
o.on('error', (e) =&gt; xong(&#96;LỖI &#36;{e.code}, DNS đúng rồi: soát Service, endpoint, targetPort&#96;));
o.on('timeout', () =&gt; xong('quá giờ, DNS đúng rồi: soát endpoint, NetworkPolicy'));</code></pre>
<p><strong>05-chan-doan.mjs</strong></p>
<pre><code class="language-javascript">// 05 — Chạy THẬT chan-doan.mjs trước bốn tình huống dựng sẵn trên 127.0.0.1.
import net from 'node:net';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { batDnsGia } from './dns-gia.mjs';

const chay = promisify(execFile);
const tool = fileURLToPath(new URL('chan-doan.mjs', import.meta.url));
const ten = 'labflow-api.bai-3-2.svc.cluster.local';
const dnsTot = await batDnsGia(19901, (t) =&gt; (t === ten ? ['127.0.0.1'] : undefined));
const dnsIm = await batDnsGia(19902, () =&gt; undefined, { im: true });
const app = net.createServer((c) =&gt; c.end());
await new Promise((r) =&gt; app.listen(19903, '127.0.0.1', r));

try {
  for (const [moTa, dnsGia, t, cong] of [
    ['mọi thứ đúng', 19901, ten, 19903],
    ['gõ sai tên', 19901, 'labflow-apl.bai-3-2.svc.cluster.local', 19903],
    ['máy chủ DNS không trả lời', 19902, ten, 19903],
    ['tên đúng, sai cổng', 19901, ten, 19904],
  ]) {
    console.log(&#96;&#92;n--- &#36;{moTa}&#96;);
    const { stdout } = await chay('node', [tool, t, String(cong)], {
      env: { ...process.env, DNS_GIA: &#96;127.0.0.1:&#36;{dnsGia}&#96; }, timeout: 8000,
    });
    process.stdout.write(stdout);
  }
} finally {
  app.close();
  dnsTot.close();
  dnsIm.close();
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>khach.yaml</code>, đổi <code>value: "2"</code> thành <code>value: "1"</code>, chạy <code>03-search.mjs</code>, xem tên <code>thong-bao.bai-3-2-phu</code> của Pod <code>khach-ndots2</code>, rồi trả lại.</li>
<li>Trong <code>labflow-dns.yaml</code>, thêm <code>publishNotReadyAddresses: true</code> vào <code>spec</code> của <code>labflow-api-headless</code>, chạy <code>02-ban-ghi.mjs</code>, so phần “CHƯA Pod nào Ready”, rồi bỏ đi.</li>
<li>Đổi tên Service <code>thong-bao</code> (chỉ <code>metadata.name</code> của Service) thành <code>thong-bao-v2</code>, chạy <code>03-search.mjs</code>, rồi trả lại.</li>
<li>Chạy <code>node chay/k8s-3-2-dns/chan-doan.mjs localhost 19949</code> khi không có gì nghe ở cổng đó.</li>
<li>Nếu có cụm: làm bước 1 đến 4 ở mục 9.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 tên đó được thử 3 tên và tên đầu tiên là <code>thong-bao.bai-3-2-phu</code>; bước 2 headless có ba địa chỉ dù chưa Pod nào Ready; bước 3 tên <code>thong-bao.bai-3-2-phu</code> trượt cả 4 lần; bước 4 dòng 1 ra địa chỉ, dòng 2 báo <code>ECONNREFUSED</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CoreDNS (máy chủ DNS của cụm)</span><span class="v">Trả lời tên Service, chuyển tiếp tên bên ngoài.</span></div>
<div class="kv"><span class="k">FQDN (tên miền đầy đủ)</span><span class="v">Tên ghi trọn, ví dụ labflow-api.bai-3-2.svc.cluster.local.</span></div>
<div class="kv"><span class="k">search domain (đuôi tìm kiếm)</span><span class="v">Đuôi được ghép thử vào sau tên ngắn.</span></div>
<div class="kv"><span class="k">ndots (ngưỡng số dấu chấm)</span><span class="v">Ít chấm hơn ngưỡng thì thử đuôi trước.</span></div>
<div class="kv"><span class="k">NXDOMAIN (tên không tồn tại)</span><span class="v">Máy chủ trả lời rằng không có tên này.</span></div>
<div class="kv"><span class="k">A / SRV record (bản ghi)</span><span class="v">Tên ra địa chỉ IPv4 / dịch vụ ra cổng và tên đích.</span></div>
<div class="kv"><span class="k">CNAME record (bản ghi bí danh)</span><span class="v">Nói rằng tên này là bí danh của tên kia; Service ExternalName tạo ra nó.</span></div>
<div class="kv"><span class="k">dnsPolicy (chính sách DNS)</span><span class="v">Quyết định Pod lấy cấu hình DNS ở đâu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cùng namespace gọi bằng tên ngắn; khác namespace thêm <code>.namespace</code>.</li>
<li>Tên ClusterIP trỏ IP ảo, tên headless trỏ thẳng IP các Pod Ready.</li>
<li><code>search</code> và <code>ndots:5</code> làm một tên bên ngoài thành nhiều câu hỏi.</li>
<li>Kiểm bằng <code>dns.lookup</code>, vì đó là đường app của bạn đi.</li>
<li>Đọc mã lỗi để tách lỗi tra tên khỏi lỗi kết nối, rồi mới xem CoreDNS.</li>
<li>DNS là phụ thuộc chung của cả cụm: giám sát nó, và đừng coi tên là lớp bảo vệ.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — DNS cho Service và Pod</span><span class="lc-sub">Mọi dạng bản ghi, dnsPolicy, dnsConfig.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Gỡ lỗi phân giải DNS</span><span class="lc-sub">Thứ tự lệnh kiểm chính thức và các lỗi đã biết.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tuỳ chỉnh DNS: Corefile</span><span class="lc-sub">Từng plugin của CoreDNS và stub domain.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man5/resolv.conf.5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">man 5 resolv.conf</span><span class="lc-sub">Định nghĩa gốc của search, ndots, timeout, attempts.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/dns.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — module dns</span><span class="lc-sub">Khác nhau giữa dns.lookup và dns.resolve.</span></span>
</a>
<a class="link-card" href="https://github.com/zalando-incubator/kubernetes-on-aws/blob/dev/docs/postmortems/jan-2019-dns-outage.md" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Zalando — biên bản sự cố DNS 01/2019</span><span class="lc-sub">Chuỗi nguyên nhân thật và việc họ làm sau đó.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/56903" target="_blank" rel="noopener">
  <span class="lc-ico">🐢</span>
  <span class="lc-body"><span class="lc-title">Issue #56903 — trễ DNS 5 giây</span><span class="lc-sub">Triệu chứng và các hướng điều tra của cộng đồng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">NodeLocal DNSCache</span><span class="lc-sub">Cache DNS trên từng node giải quyết gì.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Ingress and TLS|||3.3 — Ingress và TLS",
      slug: "k8s-3-3-ingress",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết Ingress định tuyến theo host/path, gắn Secret TLS, dùng cert-manager, và hiểu vì sao Ingress NGINX đã ngừng bảo trì.",
      content: `${SL('k8s-03-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Ingress and TLS</span>
<h2>One front door: read the host name, read the path, unlock HTTPS, then send the visitor on</h2>
<p class="lead">LabFlow has a web app and an API, both behind Services reachable only inside the cluster. How does a visitor on <code>https://labflow.test/</code> reach the web, on <code>/api</code> reach the API, with no certificate warning? After this lesson you can write an Ingress, predict where a request goes, attach a TLS certificate and explain how cert-manager renews it for you.</p>
<p>The lesson uses the kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (ports 8080 → 80 and 8443 → 443 are already mapped). Without a cluster you can still learn: none of the five demos needs one. They need Node 22 or newer and the <code>js-yaml</code> library; some also need <code>kubectl</code> or <code>openssl</code> (table just below). It follows <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 Services</a>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">Nginx 6.1 — certificate chains</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2 — reverse proxy and HTTPS</a>: the server must send both the leaf certificate and the intermediate CA; free certificates are requested through the ACME protocol (automated certificate requests) and must be renewed automatically. This lesson does not repeat that; it shows how Kubernetes declares those jobs.</p></div>

<p><strong>Set up the demos.</strong> Pick one folder as the <em>project root</em> (here <code>~/labflow-k8s</code>; use your existing project if you have one). Run every <code>node …</code> and <code>kubectl apply -f chay/…</code> command of this lesson from that root.</p>
<pre><code class="language-bash">mkdir -p ~/labflow-k8s &amp;&amp; cd ~/labflow-k8s     # project root
mkdir -p chay/k8s-3-3-ingress
npm install js-yaml@4
node -v
kubectl version --client                       # needed by demos 01 and 03; no cluster
openssl version                                # needed by demos 03 and 04; must be OpenSSL 3 or newer</code></pre>
<table>
<thead><tr><th>Demo</th><th>Section</th><th>Needs besides Node and js-yaml</th></tr></thead>
<tbody>
<tr><td><code>01-sinh.mjs</code></td><td>4</td><td><code>kubectl</code></td></tr>
<tr><td><code>02-dinh-tuyen.mjs</code></td><td>4</td><td>Nothing</td></tr>
<tr><td><code>03-tls-secret.mjs</code></td><td>5</td><td><code>kubectl</code> and <code>openssl</code></td></tr>
<tr><td><code>04-cong-vao.mjs</code></td><td>5</td><td><code>openssl</code>; ports 19900–19902 free</td></tr>
<tr><td><code>05-gia-han.mjs</code></td><td>6</td><td>Nothing</td></tr>
</tbody>
</table>
<p>Then copy the files printed in the lesson into <code>chay/k8s-3-3-ingress/</code> under the same names: five YAML files (sections 3, 6, 7) and six <code>.mjs</code> files (sections 4, 5, 6). <strong>Copy all five YAML files before running demo 01</strong>, because it reads all of them.</p>
<div class="callout warn"><p><strong>macOS:</strong> <code>/usr/bin/openssl</code> is really LibreSSL, which does not know the <code>-copy_extensions</code> option, so demos 03 and 04 fail with <code>Command failed</code>. If <code>openssl version</code> prints LibreSSL, install OpenSSL (for example <code>brew install openssl</code>) and put it first in your <code>PATH</code>.</p></div>

<h3>1. Ingress is the signboard, the controller is the receptionist</h3>
<p>An <strong>Ingress</strong> is an object holding <em>rules</em>: which host name and path go to which Service. An <strong>Ingress controller</strong> is a program running in the cluster that reads those rules and <em>actually</em> receives requests.</p>
<p><strong>Analogy:</strong> an office building with many companies. The board in the lobby saying “visitors of company A go to floor 3” is the Ingress. The receptionist who reads it and points the way is the controller. Hang the board without hiring a receptionist and visitors wait outside forever.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Browser</span><span class="lz-t">https://labflow.test/api/info</span><span class="lz-d">Opens a TCP connection to port 443 and names the server it wants.</span></div>
<div class="lz-step"><span class="lz-k">2 · Cluster entrance</span><span class="lz-t">LoadBalancer, NodePort or hostPort</span><span class="lz-d">Carries packets from outside to the controller Pod. On your kind cluster: 8443 → node port 443.</span></div>
<div class="lz-step"><span class="lz-k">3 · Ingress controller</span><span class="lz-t">Decrypts TLS, reads Host and path</span><span class="lz-d">Matches the Ingress rules and picks a Service.</span></div>
<div class="lz-step"><span class="lz-k">4 · Backend</span><span class="lz-t">Service labflow-api → one Pod</span><span class="lz-d">Many controllers send straight to Pod IPs taken from the EndpointSlice (the directory from lesson 3.1).</span></div>
</div>
<p>A Service works at <strong>layer 4</strong> (it only sees TCP connections). Ingress works at <strong>layer 7</strong> (it reads HTTP: host names, paths). So one entrance can be shared by dozens of Services instead of one LoadBalancer each.</p>
<table>
<thead><tr><th>Object</th><th>Question it answers</th><th>With nginx on a VPS it is</th></tr></thead>
<tbody>
<tr><td><code>Ingress</code></td><td>Where does this request go?</td><td>The <code>server</code> and <code>location</code> blocks</td></tr>
<tr><td><code>IngressClass</code></td><td>Which controller handles this Ingress?</td><td>Not needed: there is one nginx</td></tr>
<tr><td>Ingress controller</td><td>Who really receives requests?</td><td>The nginx process</td></tr>
<tr><td>TLS <code>Secret</code></td><td>Where are certificate and key?</td><td>The files <code>fullchain.pem</code>, <code>privkey.pem</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — a successful Ingress apply does not mean anything serves it.</strong> Kubernetes ships no controller. The API server accepts and stores the Ingress without error, but no port opens. The same happens with a wrong <code>ingressClassName</code>: no controller takes the job. Check <code>kubectl get ingressclass</code> and that the controller has a Running Pod.</p></div>

<h3>2. Important news: Ingress NGINX is retired</h3>
<p>Many online tutorials use <strong>ingress-nginx</strong> (a controller the Kubernetes community built around nginx). On 11 November 2025 the official kubernetes.io blog announced best-effort maintenance until <strong>March 2026</strong>, after which there are <strong>no further releases, bug fixes or security patches</strong>. Existing deployments keep working, and that is the danger: nothing turns red to warn you.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Ingress API</span><span class="v">Still a stable API with no plan to remove it. But it is <strong>frozen</strong>: no new features.</span></div>
<div class="kv"><span class="k">ingress-nginx</span><span class="v">One particular <em>controller</em>. That is what was retired, not Ingress.</span></div>
<div class="kv"><span class="k">Gateway API</span><span class="v">The successor the Kubernetes project recommends, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">lesson 3.4</a>.</span></div>
<div class="kv"><span class="k">Other controllers</span><span class="v">Still read Ingress. This lesson uses <strong>Traefik</strong> so you have something to type, not because it is “the best”.</span></div>
</div>
<p>When you meet an old cluster at work, the blog suggests this command to see whether it runs ingress-nginx (cluster admin rights needed):</p>
<pre><code class="language-bash">kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a fresh cluster from lesson 0.1 has no matching Pod. <strong>Done when:</strong> you can say “if this returns Pods, we need a migration plan”.</p></div>
<div class="callout danger"><p><strong>Real incident — CVE-2025-1974 (March 2025).</strong> kubernetes.io blog, 24 March 2025: a vulnerability scored 9.8 out of 10 in ingress-nginx, found by researchers at the company Wiz. Anything on the Pod network could exploit it without credentials, injecting configuration through the ingress-nginx admission controller, with a good chance of taking over the cluster. Fixed in v1.12.1 and v1.11.5. <strong>Lesson:</strong> the front door is both exposed and powerful (it reads Secrets holding TLS keys), so patch it fast; retired software will never get another patch.</p></div>

<h3>3. The app of this lesson and the first Ingress file</h3>
<p>Two small Deployments with the <code>busybox:1.36</code> image play the web and the API. The API serves content at exactly <code>/api/info</code>, and each side has a ClusterIP Service.</p>
<p>File <code>chay/k8s-3-3-ingress/labflow-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-3
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  namespace: bai-3-3
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-3
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-labflow &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-3-3
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>And this is the signboard:</p>
<p>File <code>chay/k8s-3-3-ingress/labflow-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">ingressClassName: traefik</div><div class="lz-nsub">Hands this Ingress to the controller of the IngressClass named traefik.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">tls[].hosts + secretName</div><div class="lz-nsub">Declares that these two names use the certificate in Secret labflow-tls (same namespace). Whether hosts drives certificate selection depends on the controller; Traefik matches the name the client sends (SNI) against the names inside the certificate (SAN/CN).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">rules[].host</div><div class="lz-nsub">Compared with the request Host header. An empty host accepts any name.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">paths[].path + pathType</div><div class="lz-nsub">Compared with the path. pathType is required.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">backend.service</div><div class="lz-nsub">Service name and Service port (80), not the container port (3000). The Service must be in the same namespace as the Ingress: there is no namespace field here.</div></div></div>
</div>
<p><strong>What if web and API live in two namespaces?</strong> One Ingress cannot point into another namespace; writing <code>labflow-api.team-api</code> as the <code>name</code> does not work either. The way to do it: <strong>one Ingress per namespace, same host, different paths</strong>. For example:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">namespace team-web</span><span class="lz-v">Ingress: host labflow.test, path / → Service labflow-web</span></div>
<div class="lz-layer"><span class="lz-k">namespace team-api</span><span class="lz-v">Ingress: host labflow.test, path /api → Service labflow-api</span></div>
</div>
<p>This only works if the controller <em>merges</em> rules for the same host from several Ingresses, so read the documentation and test on your own controller. A <code>tls</code> block can likewise only name a Secret in its own namespace, so decide in advance where the certificate for that host lives.</p>
<p>The <code>.test</code> suffix is reserved for testing, so it collides with no real site. We will tell <code>curl</code> that the name lives at <code>127.0.0.1</code>.</p>

<h3>4. Routing by host and path</h3>
<p><code>pathType</code> has three values:</p>
<table>
<thead><tr><th>pathType</th><th>Rule</th><th>Example with path <code>/api</code></th></tr></thead>
<tbody>
<tr><td><code>Exact</code></td><td>Identical, case sensitive</td><td>Only <code>/api</code>; not <code>/api/</code></td></tr>
<tr><td><code>Prefix</code></td><td>Prefix compared <strong>element by element</strong>, split by <code>/</code></td><td>Matches <code>/api</code>, <code>/api/info</code>; not <code>/apixyz</code></td></tr>
<tr><td><code>ImplementationSpecific</code></td><td>Up to the controller</td><td>Read the controller docs</td></tr>
</tbody>
</table>
<p>When several rules match, the <strong>longest path wins</strong>; on a tie <code>Exact</code> beats <code>Prefix</code>. The order in your file does not decide. A host is either a precise name or a wildcard: <code>*.foo.com</code> matches <code>bar.foo.com</code>, not <code>foo.com</code> or <code>a.b.foo.com</code>.</p>
<p>This simulation reads the real <code>labflow-ingress.yaml</code> and walks each request (its messages are in Vietnamese; the last column is the destination):</p>
<p>The matching logic sits in its own file so demos 02 and 04 can share it.</p>
<p>File <code>chay/k8s-3-3-ingress/dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">// Matching rules from kubernetes.io/docs/concepts/services-networking/ingress/
// strict = false: prefix compared CHARACTER by character (Traefik with strictPrefixMatching: false)
const manh = (p) =&gt; p.split('/').filter(Boolean);

export function khopPath(pathType, rule, url, strict = true) {
  if (pathType === 'Exact') return rule === url;
  if (!strict) return url.startsWith(rule);
  const r = manh(rule), u = manh(url);
  return r.every((m, i) =&gt; u[i] === m);
}

export function khopHost(rule, host) {
  if (!rule) return true;
  if (!rule.startsWith('*.')) return rule === host;
  const duoi = rule.slice(1); // ".foo.com"
  const dau = host.slice(0, -duoi.length);
  return host.endsWith(duoi) &amp;&amp; dau.length &gt; 0 &amp;&amp; !dau.includes('.');
}

export function chon(ing, host, url, strict = true) {
  const ds = [];
  for (const r of ing.spec.rules ?? []) {
    if (!khopHost(r.host, host)) continue;
    for (const p of r.http.paths)
      if (khopPath(p.pathType, p.path, url, strict)) ds.push(p);
  }
  // several rules match: longest path wins; on a tie Exact beats Prefix
  ds.sort((a, b) =&gt; b.path.length - a.path.length || (a.pathType === 'Exact' ? -1 : 1));
  return ds[0] ?? null;
}</code></pre>
<p>File <code>chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { chon, khopPath, khopHost } from './dinh-tuyen.mjs';

const ing = yaml.load(fs.readFileSync(new URL('./labflow-ingress.yaml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/');
console.log('Bỏ qua: TLS, annotation riêng của controller. Không luật nào khớp thì giả định controller trả 404.&#92;n');

// 1. self-check the matcher against the example rows in the documentation
const bang = [
  ['Prefix', '/', '/bat-ky', true], ['Exact', '/foo', '/foo', true], ['Exact', '/foo', '/foo/', false],
  ['Exact', '/foo/', '/foo', false], ['Prefix', '/foo', '/foo/', true], ['Prefix', '/foo/', '/foo', true],
  ['Prefix', '/aaa/bb', '/aaa/bbb', false], ['Prefix', '/aaa/bbb', '/aaa/bbb/ccc', true],
  ['Prefix', '/aaa/bbb', '/aaa/bbbxyz', false], ['Prefix', '/aaa', '/ccc', false],
];
const dung = bang.filter(([t, r, u, k]) =&gt; khopPath(t, r, u) === k).length;
const host = [['*.foo.com', 'bar.foo.com', true], ['*.foo.com', 'baz.bar.foo.com', false], ['*.foo.com', 'foo.com', false]];
const dungHost = host.filter(([r, h, k]) =&gt; khopHost(r, h) === k).length;
console.log(&#96;Tự kiểm theo bảng ví dụ của tài liệu: path &#36;{dung}/&#36;{bang.length} đúng, host wildcard &#36;{dungHost}/&#36;{host.length} đúng&#92;n&#96;);

// 2. walk each request through labflow-ingress.yaml itself
const yc = [
  ['labflow.test', '/'], ['labflow.test', '/phong-lab/7'], ['labflow.test', '/api'],
  ['labflow.test', '/api/info'], ['labflow.test', '/apixyz'], ['labflow.test', '/API/info'],
  ['api.labflow.test', '/api/info'], ['www.labflow.test', '/'],
];
const noi = (p) =&gt; (p ? &#96;&#36;{p.backend.service.name} (&#36;{p.pathType} &#36;{p.path})&#96; : '404 của controller');
console.log('host               đường dẫn       → đích');
for (const [h, u] of yc) console.log(&#96;&#36;{h.padEnd(18)} &#36;{u.padEnd(15)} → &#36;{noi(chon(ing, h, u))}&#96;);

console.log('&#92;nCùng /apixyz, hai cách so tiền tố:');
console.log(&#96;  theo từng ĐOẠN (đúng đặc tả)      → &#36;{noi(chon(ing, 'labflow.test', '/apixyz', true))}&#96;);
console.log(&#96;  theo từng KÝ TỰ (không đúng đặc tả) → &#36;{noi(chon(ing, 'labflow.test', '/apixyz', false))}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/
Bỏ qua: TLS, annotation riêng của controller. Không luật nào khớp thì giả định controller trả 404.

Tự kiểm theo bảng ví dụ của tài liệu: path 10/10 đúng, host wildcard 3/3 đúng

host               đường dẫn       → đích
labflow.test       /               → labflow-web (Prefix /)
labflow.test       /phong-lab/7    → labflow-web (Prefix /)
labflow.test       /api            → labflow-api (Prefix /api)
labflow.test       /api/info       → labflow-api (Prefix /api)
labflow.test       /apixyz         → labflow-web (Prefix /)
labflow.test       /API/info       → labflow-web (Prefix /)
api.labflow.test   /api/info       → labflow-api (Prefix /)
www.labflow.test   /               → 404 của controller

Cùng /apixyz, hai cách so tiền tố:
  theo từng ĐOẠN (đúng đặc tả)      → labflow-web (Prefix /)
  theo từng KÝ TỰ (không đúng đặc tả) → labflow-api (Prefix /api)</div>
<p>Four lines worth remembering. <code>/apixyz</code> falls to the web, because <code>apixyz</code> is not the element <code>api</code>. <code>/API/info</code> also goes to the web, because matching is case sensitive. <code>api.labflow.test</code> has its own <code>/</code> rule. <code>www.labflow.test</code> appears in no rule, so it gets the <em>controller’s</em> 404 page (when you set no <code>defaultBackend</code>, the handling is up to the controller).</p>
<div class="callout warn"><p><strong>The path is not stripped.</strong> The API receives the whole <code>/api/info</code>, not <code>/info</code>. The Ingress standard has no rewrite field; stripping needs a controller-specific feature. With Express, the simple and portable way is to mount the router on the same prefix: <code>app.use('/api', router)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Traefik compares prefixes character by character by default.</strong> Traefik docs: <code>providers.kubernetesIngress.strictPrefixMatching</code> defaults to <code>false</code>; only when enabled does <code>Prefix</code> compare element by element as the Ingress specification says. The last two lines of the simulation show the effect: <code>/apixyz</code> goes to the API by mistake. The values file of this lesson sets it to <code>true</code>. Whenever you change controllers, test routing again; the same YAML does not guarantee the same behaviour.</p></div>
<p>You need not start from a blank page. <code>kubectl</code> generates a skeleton without a cluster — but look closely at <code>pathType</code> (really run, kubectl 1.34.1):</p>
<p>File <code>chay/k8s-3-3-ingress/01-sinh.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import yaml from 'js-yaml';

const D = path.dirname(fileURLToPath(import.meta.url));
for (const f of ['labflow-app.yaml', 'labflow-ingress.yaml', 'traefik-values.yaml', 'cert-noi-bo.yaml', 'acme-staging.yaml']) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(D, f), 'utf8'));
  const ten = docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;values: &#36;{Object.keys(d).join(', ')}&#96;));
  console.log(&#96;&#36;{f}: &#36;{ten.join(', ')}&#96;);
}

const env = { ...process.env, KUBECONFIG: path.join(D, 'tmp/kubeconfig-trong') };
const args = ['create', 'ingress', 'labflow', '-n', 'bai-3-3', '--class=traefik',
  '--rule=labflow.test/=labflow-web:80', '--rule=labflow.test/api=labflow-api:80',
  '--dry-run=client', '-o', 'yaml'];
console.log('&#92;n$ kubectl ' + args.join(' '));
process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));

const args2 = args.map((a) =&gt; a.replace('/=', '/*=').replace('/api=', '/api*='));
console.log('&#92;n$ kubectl ' + args2.join(' '));
const ra = yaml.load(execFileSync('kubectl', args2, { env, encoding: 'utf8' }));
for (const p of ra.spec.rules[0].http.paths) console.log(&#96;  path: &#36;{p.path.padEnd(5)} pathType: &#36;{p.pathType}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/01-sinh.mjs</code></pre>
<div class="out">labflow-app.yaml: Namespace/bai-3-3, Deployment/labflow-web, Deployment/labflow-api, Service/labflow-web, Service/labflow-api
labflow-ingress.yaml: Ingress/labflow
traefik-values.yaml: values: nodeSelector, tolerations, ports, service, updateStrategy, ingressClass, providers
cert-noi-bo.yaml: ClusterIssuer/tu-ky, Certificate/labflow-ca, ClusterIssuer/labflow-ca-issuer, Certificate/labflow-tls
acme-staging.yaml: ClusterIssuer/letsencrypt-staging, Ingress/labflow-public

$ kubectl create ingress labflow -n bai-3-3 --class=traefik --rule=labflow.test/=labflow-web:80 --rule=labflow.test/api=labflow-api:80 --dry-run=client -o yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
spec:
  ingressClassName: traefik
  rules:
  - host: labflow.test
    http:
      paths:
      - backend:
          service:
            name: labflow-web
            port:
              number: 80
        path: /
        pathType: Exact
      - backend:
          service:
            name: labflow-api
            port:
              number: 80
        path: /api
        pathType: Exact
status:
  loadBalancer: {}

$ kubectl create ingress labflow -n bai-3-3 --class=traefik --rule=labflow.test/*=labflow-web:80 --rule=labflow.test/api*=labflow-api:80 --dry-run=client -o yaml
  path: /     pathType: Prefix
  path: /api  pathType: Prefix</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — without the <code>*</code> you get <code>Exact</code>.</strong> <code>--rule=labflow.test/api=...</code> produces <code>pathType: Exact</code>: <code>/api/info</code> will not match, and both web and API serve exactly one path each. For <code>Prefix</code> write <code>/api*</code>. In a terminal, quote the rule so the shell leaves <code>*</code> alone.</p></div>

<h3>5. TLS: the certificate lives in a Secret</h3>
<p><strong>TLS</strong> (the encryption layer of HTTPS) needs two things: a <em>certificate</em> (a public statement “I am labflow.test”) and a <em>private key</em> (secret). In Kubernetes both sit in one <strong>Secret</strong> (an object for sensitive data) of type <code>kubernetes.io/tls</code>, with exactly the keys <code>tls.crt</code> and <code>tls.key</code>.</p>
<p>The controller is where <strong>TLS terminates</strong>: it decrypts, then sends the request to the Pod as plain HTTP. One port 443 can serve many host names thanks to <strong>SNI</strong> (the server name sent during the TLS handshake, like the recipient written outside an envelope), if the controller supports it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Internet → controller</span><span class="lz-v">HTTPS. The controller reads SNI and presents the matching certificate.</span></div>
<div class="lz-layer"><span class="lz-k">Inside the controller</span><span class="lz-v">Decrypted: it sees Host, path, headers. It adds headers such as X-Forwarded-Proto (the protocol the client used).</span></div>
<div class="lz-layer"><span class="lz-k">Controller → Pod</span><span class="lz-v">By default plain HTTP on the cluster network. Encrypting this hop needs extra configuration.</span></div>
</div>
<p>Create a certificate and a Secret on your own machine (a homemade CA, for learning only; the program deletes the keys afterwards and shortens the base64 strings):</p>
<p>File <code>chay/k8s-3-3-ingress/03-tls-secret.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = path.dirname(fileURLToPath(import.meta.url));
const T = path.join(D, 'tmp');
fs.mkdirSync(T, { recursive: true });
const env = { ...process.env, KUBECONFIG: path.join(T, 'kubeconfig-trong') };
const chay = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: T, env, encoding: 'utf8' });
  return { ma: r.status, ra: (r.stdout + r.stderr).trim() };
};
const ssl = (a) =&gt; execFileSync('openssl', a, { cwd: T, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const ec = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes'];

// internal CA (for learning only) → 90-day server certificate for 2 names
ssl(['req', '-x509', ...ec, '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '365', '-subj', '/CN=labflow-ca-hoc']);
ssl(['req', '-new', ...ec, '-keyout', 'tls.key', '-out', 'tls.csr', '-subj', '/CN=labflow.test',
  '-addext', 'subjectAltName=DNS:labflow.test,DNS:api.labflow.test']);
ssl(['x509', '-req', '-in', 'tls.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial',
  '-days', '90', '-copy_extensions', 'copy', '-out', 'tls.crt']);

console.log('$ openssl x509 -in tls.crt -noout -subject -issuer -ext subjectAltName');
console.log(chay('openssl', ['x509', '-in', 'tls.crt', '-noout', '-subject', '-issuer', '-ext', 'subjectAltName']).ra);
for (const ten of ['api.labflow.test', 'www.labflow.test']) {
  const r = chay('openssl', ['verify', '-CAfile', 'ca.crt', '-verify_hostname', ten, 'tls.crt']);
  console.log(&#96;&#92;n$ openssl verify -CAfile ca.crt -verify_hostname &#36;{ten} tls.crt   (mã thoát &#36;{r.ma})&#96;);
  console.log(r.ra);
}

const a = ['create', 'secret', 'tls', 'labflow-tls', '-n', 'bai-3-3', '--cert=tls.crt', '--key=tls.key', '--dry-run=client', '-o', 'yaml'];
console.log('&#92;n$ kubectl ' + a.join(' '));
const s = yaml.load(chay('kubectl', a).ra);
console.log(&#96;apiVersion: &#36;{s.apiVersion}&#92;nkind: &#36;{s.kind}&#92;ntype: &#36;{s.type}&#92;nmetadata: &#36;{s.metadata.namespace}/&#36;{s.metadata.name}&#96;);
for (const [k, v] of Object.entries(s.data)) console.log(&#96;data.&#36;{k}: &#36;{v.slice(0, 24)}… (base64, &#36;{v.length} ký tự)&#96;);
console.log('&#92;nGiải base64 data["tls.key"], chỉ in dòng đầu:');
console.log('  ' + Buffer.from(s.data['tls.key'], 'base64').toString().split('&#92;n')[0]);

// a key that does NOT match the certificate
ssl(['req', '-x509', ...ec, '-keyout', 'khac.key', '-out', 'khac.crt', '-days', '1', '-subj', '/CN=khac']);
const sai = chay('kubectl', a.map((x) =&gt; (x === '--key=tls.key' ? '--key=khac.key' : x)));
console.log(&#96;&#92;nĐưa nhầm khoá khác (--key=khac.key), mã thoát &#36;{sai.ma}:&#96;);
console.log(sai.ra);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/03-tls-secret.mjs</code></pre>
<div class="out">$ openssl x509 -in tls.crt -noout -subject -issuer -ext subjectAltName
subject=CN=labflow.test
issuer=CN=labflow-ca-hoc
X509v3 Subject Alternative Name: 
    DNS:labflow.test, DNS:api.labflow.test

$ openssl verify -CAfile ca.crt -verify_hostname api.labflow.test tls.crt   (mã thoát 0)
tls.crt: OK

$ openssl verify -CAfile ca.crt -verify_hostname www.labflow.test tls.crt   (mã thoát 2)
CN=labflow.test
error 62 at 0 depth lookup: hostname mismatch
error tls.crt: verification failed

$ kubectl create secret tls labflow-tls -n bai-3-3 --cert=tls.crt --key=tls.key --dry-run=client -o yaml
apiVersion: v1
kind: Secret
type: kubernetes.io/tls
metadata: bai-3-3/labflow-tls
data.tls.crt: LS0tLS1CRUdJTiBDRVJUSUZJ… (base64, 832 ký tự)
data.tls.key: LS0tLS1CRUdJTiBQUklWQVRF… (base64, 324 ký tự)

Giải base64 data["tls.key"], chỉ in dòng đầu:
  -----BEGIN PRIVATE KEY-----

Đưa nhầm khoá khác (--key=khac.key), mã thoát 1:
error: tls: private key does not match public key</div>
<p>Three things to see. A certificate is only valid for the names in its <strong>SAN</strong> (Subject Alternative Name, the list of names it vouches for): <code>www</code> is not there, hence <code>hostname mismatch</code>. The private key in the Secret is merely base64, so whoever reads the Secret has the key (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>). And <code>kubectl</code> rejects a certificate and key that do not belong together.</p>
<p>Now watch the whole path with a miniature “front door” written in Node: it listens with real HTTPS, routes using the YAML of this lesson, then calls two plain HTTP backends.</p>
<p>File <code>chay/k8s-3-3-ingress/04-cong-vao.mjs</code>:</p>
<pre><code class="language-javascript">// Miniature entrance: real TLS termination on 19900, routing by labflow-ingress.yaml,
// then 2 plain HTTP backends (19901 web, 19902 api). Everything runs on 127.0.0.1.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { chon } from './dinh-tuyen.mjs';

const D = path.dirname(fileURLToPath(import.meta.url));
const T = path.join(D, 'tmp');
fs.mkdirSync(T, { recursive: true });
const ing = yaml.load(fs.readFileSync(path.join(D, 'labflow-ingress.yaml'), 'utf8'));
const ssl = (a) =&gt; execFileSync('openssl', a, { cwd: T, stdio: 'ignore' });
const doc = (f) =&gt; fs.readFileSync(path.join(T, f));
const ec = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes'];
const ten = ing.spec.tls[0].hosts;

ssl(['req', '-x509', ...ec, '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '30', '-subj', '/CN=labflow-ca-hoc']);
ssl(['req', '-new', ...ec, '-keyout', 'tls.key', '-out', 'tls.csr', '-subj', &#96;/CN=&#36;{ten[0]}&#96;,
  '-addext', 'subjectAltName=' + ten.map((t) =&gt; &#96;DNS:&#36;{t}&#96;).join(',')]);
ssl(['x509', '-req', '-in', 'tls.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial',
  '-days', '30', '-copy_extensions', 'copy', '-out', 'tls.crt']);
ssl(['req', '-x509', ...ec, '-keyout', 'md.key', '-out', 'md.crt', '-days', '30', '-subj', '/CN=chung-chi-mac-dinh']);

const backend = (service) =&gt; http.createServer((req, res) =&gt; {
  res.end(JSON.stringify({ service, path: req.url, proto: req.headers['x-forwarded-proto'], ma_hoa: !!req.socket.encrypted }));
});
const CONG = { 'labflow-web': 19901, 'labflow-api': 19902 };

const that = tls.createSecureContext({ key: doc('tls.key'), cert: doc('tls.crt') });
const macDinh = tls.createSecureContext({ key: doc('md.key'), cert: doc('md.crt') });
const cua = https.createServer({
  key: doc('md.key'), cert: doc('md.crt'),
  SNICallback: (sni, cb) =&gt; cb(null, ten.includes(sni) ? that : macDinh),
}, (req, res) =&gt; {
  const host = req.headers.host.split(':')[0];
  const p = chon(ing, host, req.url.split('?')[0]);
  if (!p) { res.statusCode = 404; return res.end('404: khong co luat nao khop'); }
  const ra = http.request({ host: '127.0.0.1', port: CONG[p.backend.service.name], path: req.url, agent: false,
    headers: { ...req.headers, 'x-forwarded-proto': 'https' } }, (r) =&gt; { res.statusCode = r.statusCode; r.pipe(res); });
  ra.on('error', () =&gt; { res.statusCode = 502; res.end('502: backend khong tra loi'); });
  req.pipe(ra);
});

const goi = (host, duong, tuyChon = {}) =&gt; new Promise((xong) =&gt; {
  const r = https.request({ host: '127.0.0.1', port: 19900, path: duong, servername: host, agent: false,
    headers: { host }, ca: doc('ca.crt'), ...tuyChon }, (res) =&gt; {
    let s = ''; res.on('data', (d) =&gt; (s += d)); res.on('end', () =&gt; xong(&#96;&#36;{res.statusCode} &#36;{s}&#96;));
  });
  r.on('error', (e) =&gt; xong(&#96;LỖI TLS &#36;{e.code}&#96;));
  r.end();
});

const nghe = (s, c) =&gt; new Promise((ok, hong) =&gt; { s.once('error', hong); s.listen(c, '127.0.0.1', ok); });
const may = [cua, backend('labflow-web'), backend('labflow-api')];
const hen = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await Promise.all(may.map((s, i) =&gt; nghe(s, 19900 + i)));
  console.log('Máy chủ Node thật trên 127.0.0.1 — đóng vai Ingress controller, KHÔNG phải Traefik&#92;n');
  for (const [nhan, h, u, o] of [
    ['1', 'labflow.test', '/'], ['2', 'labflow.test', '/api/info'], ['3', 'api.labflow.test', '/api/info'],
    ['4 (client không biết CA)', 'labflow.test', '/', { ca: undefined }],
    ['5 (tên lạ)', 'www.labflow.test', '/'],
    ['6 (tên lạ, tắt kiểm chứng chỉ)', 'www.labflow.test', '/', { rejectUnauthorized: false }],
  ]) console.log(&#96;&#36;{nhan}. https://&#36;{h}&#36;{u}&#92;n   &#36;{await goi(h, u, o)}&#96;);
  await new Promise((ok) =&gt; may[2].close(ok));
  console.log(&#96;7 (tắt backend api). https://labflow.test/api/info&#92;n   &#36;{await goi('labflow.test', '/api/info')}&#96;);
} finally {
  clearTimeout(hen);
  for (const s of may) { s.closeAllConnections(); s.close(); }
  fs.rmSync(T, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/04-cong-vao.mjs</code></pre>
<div class="out">Máy chủ Node thật trên 127.0.0.1 — đóng vai Ingress controller, KHÔNG phải Traefik

1. https://labflow.test/
   200 {"service":"labflow-web","path":"/","proto":"https","ma_hoa":false}
2. https://labflow.test/api/info
   200 {"service":"labflow-api","path":"/api/info","proto":"https","ma_hoa":false}
3. https://api.labflow.test/api/info
   200 {"service":"labflow-api","path":"/api/info","proto":"https","ma_hoa":false}
4 (client không biết CA). https://labflow.test/
   LỖI TLS UNABLE_TO_VERIFY_LEAF_SIGNATURE
5 (tên lạ). https://www.labflow.test/
   LỖI TLS DEPTH_ZERO_SELF_SIGNED_CERT
6 (tên lạ, tắt kiểm chứng chỉ). https://www.labflow.test/
   404 404: khong co luat nao khop
7 (tắt backend api). https://labflow.test/api/info
   502 502: backend khong tra loi</div>
<div class="callout warn"><p><strong>Where the demo differs from Traefik.</strong> This miniature entrance builds both the SAN list and the certificate picker (<code>SNICallback</code>) from <code>tls.hosts</code>. That is how the <em>demo</em> is written. Traefik takes the certificate already in the Secret and selects it by that certificate’s SAN/CN.</p></div>
<ul>
<li>Requests 1–3: the backend reports <code>"ma_hoa":false</code> (not encrypted behind the door) and learns the client used https from a header.</li>
<li>Request 4: the name is right but the client does not know the CA, so it still refuses.</li>
<li>Request 5: an unknown name receives the self-signed default certificate. Real controllers often present their own default certificate when none fits, and the browser warns you.</li>
<li>Request 6: with verification off, a second problem appears, a 404. Turn it off only to diagnose, never in production code.</li>
<li>Request 7: the rule is right but the backend is down ⇒ 502. A real controller may answer differently (for example 503 when the Service has no endpoint left).</li>
</ul>
<p>A frequent Express bug behind Ingress: <code>req.secure</code> is <code>false</code> and <code>Secure</code> cookies are not set. The cause is the plain HTTP hop above. Configure <code>app.set('trust proxy', …)</code> for the right number of proxy layers or the IP ranges of trusted proxies, see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">headers through proxies</a>.</p>

<h3>6. cert-manager: it requests and renews certificates for you</h3>
<p>Create a Secret by hand and three months later you forget. <strong>cert-manager</strong> is a controller you add to the cluster: you declare “I want a certificate for these names”, it requests it, writes it into a Secret and renews it before expiry. It is the familiar reconciliation loop: desired state against actual state.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Issuer / ClusterIssuer</span><span class="v">“Where to get certificates, and how”. An Issuer works in one namespace, a ClusterIssuer cluster-wide.</span></div>
<div class="kv"><span class="k">Certificate</span><span class="v">Which names, which Secret, how long and when to renew.</span></div>
<div class="kv"><span class="k">Secret (the result)</span><span class="v">The Ingress controller reads this very Secret.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Certificate</span><span class="lz-t">You declare it</span><span class="lz-d">Or cert-manager creates it from an annotation on the Ingress.</span></div>
<div class="lz-step"><span class="lz-k">CertificateRequest</span><span class="lz-t">One attempt</span><span class="lz-d">Sent to the Issuer.</span></div>
<div class="lz-step"><span class="lz-k">Order → Challenge</span><span class="lz-t">ACME only</span><span class="lz-d">The CA sets a challenge so you prove you control the domain.</span></div>
<div class="lz-step"><span class="lz-k">Secret</span><span class="lz-t">tls.crt + tls.key</span><span class="lz-d">The controller notices the change and uses the new certificate.</span></div>
</div>
<p><strong>On a laptop</strong> Let’s Encrypt cannot reach <code>labflow.test</code>, so we build an internal CA: a self-signed issuer creates a CA certificate, and that CA signs the LabFlow certificate.</p>
<p>File <code>chay/k8s-3-3-ingress/cert-noi-bo.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: tu-ky
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-ca
  namespace: cert-manager
spec:
  isCA: true
  commonName: labflow-ca
  secretName: labflow-ca-secret
  privateKey:
    algorithm: ECDSA
    size: 256
  issuerRef:
    name: tu-ky
    kind: ClusterIssuer
    group: cert-manager.io
---
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: labflow-ca-issuer
spec:
  ca:
    secretName: labflow-ca-secret
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-tls
  namespace: bai-3-3
spec:
  secretName: labflow-tls
  duration: 2160h
  renewBefore: 720h
  dnsNames:
    - labflow.test
    - api.labflow.test
  issuerRef:
    name: labflow-ca-issuer
    kind: ClusterIssuer
    group: cert-manager.io</code></pre>
<p>The CA Secret sits in the <code>cert-manager</code> namespace because that is where a ClusterIssuer looks. <strong>On a server with a real domain</strong> use ACME; one annotation (machine-readable note) on the Ingress is enough:</p>
<p>File <code>chay/k8s-3-3-ingress/acme-staging.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-staging
spec:
  acme:
    email: ban@example.com
    server: https://acme-staging-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-staging-account-key
    solvers:
      - http01:
          ingress:
            ingressClassName: traefik
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-public
  namespace: bai-3-3
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-staging
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.example.com
      secretName: labflow-public-tls
  rules:
    - host: labflow.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80</code></pre>
<p>(Not run in this lesson: it needs a real domain pointing at the cluster. Replace the email and <code>labflow.example.com</code> with yours.)</p>
<table>
<thead><tr><th>Proof method</th><th>What it does</th><th>Needs and limits</th></tr></thead>
<tbody>
<tr><td><code>HTTP-01</code></td><td>Serves a token at a special path on the website; cert-manager creates a temporary Ingress for it</td><td>Port <strong>80</strong> must be reachable from the internet; no wildcards</td></tr>
<tr><td><code>DNS-01</code></td><td>Creates a TXT record <code>_acme-challenge</code> in DNS</td><td>Needs a DNS provider API key (a powerful secret); can issue wildcards</td></tr>
</tbody>
</table>
<p><strong>Always try staging first</strong> (Let’s Encrypt’s rehearsal environment). Their rate limit page (updated 5 August 2026) allows production at most 50 certificates per registered domain every 7 days, 5 certificates for the exact same set of names every 7 days, and 5 failed validations per name per account per hour. Browsers do not trust staging certificates, by design.</p>
<p><strong>When does renewal happen?</strong> By default cert-manager renews two thirds of the way through the lifetime; set <code>renewBefore</code> and it follows that. Lifetimes are shrinking: Let’s Encrypt announced (2 December 2025) that its default profile will issue <strong>64-day certificates from 10 February 2027</strong> and <strong>45-day ones from 16 February 2028</strong>, instead of 90 days.</p>
<p>File <code>chay/k8s-3-3-ingress/05-gia-han.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const docs = yaml.loadAll(fs.readFileSync(new URL('./cert-noi-bo.yaml', import.meta.url), 'utf8'));
const c = docs.find((d) =&gt; d.kind === 'Certificate' &amp;&amp; d.metadata.name === 'labflow-tls');
const ngay = (chuoi) =&gt; Number(chuoi.replace('h', '')) / 24;
const so = (x) =&gt; Number(x.toFixed(1)).toString().replace('.', ',');

console.log('MÔ PHỎNG (không phải cert-manager thật) — quy tắc theo cert-manager.io/docs/usage/certificate/');
console.log('Bỏ qua: thử lại khi lỗi, cửa sổ gia hạn, đồng hồ lệch. Ngày 0 = ngày được cấp.&#92;n');
console.log('thời hạn   renewBefore    gia hạn vào ngày   còn dự phòng');
const dong = (han, truoc, nhan) =&gt; {
  const luc = truoc == null ? (han * 2) / 3 : han - truoc;
  console.log(&#96;&#36;{(so(han) + ' ngày').padEnd(10)} &#36;{nhan.padEnd(14)} &#36;{so(luc).padEnd(18)} &#36;{so(han - luc)} ngày&#96;);
};
for (const han of [90, 64, 45]) dong(han, null, '(mặc định 2/3)');
const d = ngay(c.spec.duration), r = ngay(c.spec.renewBefore);
dong(d, r, &#96;&#36;{so(r)} ngày&#96;);
console.log('(dòng cuối đọc từ cert-noi-bo.yaml)');

console.log('&#92;nCron cũ viết cứng "cứ 60 ngày gia hạn một lần":');
for (const han of [90, 64, 45]) console.log(&#96;  chứng chỉ &#36;{han} ngày → &#36;{han &gt; 60 ? &#96;kịp, dư &#36;{han - 60} ngày&#96; : &#96;HẾT HẠN &#36;{60 - han} ngày trước khi cron chạy&#96;}&#96;);

// Let's Encrypt limit for the "exact same set of names": 5 per 7 days, 1 refills every 34 hours
console.log('&#92;nMÔ PHỎNG giới hạn cấp trùng — quy tắc theo letsencrypt.org/docs/rate-limits/');
console.log('Kịch bản: CI cứ 2 giờ lại xoá Secret rồi xin lại đúng một bộ tên');
let luot = 5, truoc = 0, duoc = 0, tuChoi = 0, lanDau = null;
for (let gio = 0; gio &lt;= 48; gio += 2) {
  luot = Math.min(5, luot + (gio - truoc) / 34); truoc = gio;
  if (luot &gt;= 1) { luot -= 1; duoc++; } else { tuChoi++; lanDau ??= gio; }
}
console.log(&#96;  sau 48 giờ: được cấp &#36;{duoc} lần, bị từ chối &#36;{tuChoi} lần; lần từ chối đầu ở giờ thứ &#36;{lanDau}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/05-gia-han.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải cert-manager thật) — quy tắc theo cert-manager.io/docs/usage/certificate/
Bỏ qua: thử lại khi lỗi, cửa sổ gia hạn, đồng hồ lệch. Ngày 0 = ngày được cấp.

thời hạn   renewBefore    gia hạn vào ngày   còn dự phòng
90 ngày    (mặc định 2/3) 60                 30 ngày
64 ngày    (mặc định 2/3) 42,7               21,3 ngày
45 ngày    (mặc định 2/3) 30                 15 ngày
90 ngày    30 ngày        60                 30 ngày
(dòng cuối đọc từ cert-noi-bo.yaml)

Cron cũ viết cứng "cứ 60 ngày gia hạn một lần":
  chứng chỉ 90 ngày → kịp, dư 30 ngày
  chứng chỉ 64 ngày → kịp, dư 4 ngày
  chứng chỉ 45 ngày → HẾT HẠN 15 ngày trước khi cron chạy

MÔ PHỎNG giới hạn cấp trùng — quy tắc theo letsencrypt.org/docs/rate-limits/
Kịch bản: CI cứ 2 giờ lại xoá Secret rồi xin lại đúng một bộ tên
  sau 48 giờ: được cấp 6 lần, bị từ chối 19 lần; lần từ chối đầu ở giờ thứ 10</div>
<p>Lesson: never hard-code “renew every 60 days” anywhere, and let no script delete the Secret and request again in a loop. (The 90 days in <code>duration</code> is what you <em>ask for</em>; a public CA may issue according to its own lifetime.)</p>

<h3>7. Step by step on your kind cluster</h3>
<p>Create the YAML files shown above in <code>chay/k8s-3-3-ingress/</code>. You also need <code>helm</code> (a package installer for Kubernetes, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>; here it only installs). The values file pins the controller to the control-plane node, the only one kind wired to your machine:</p>
<p>File <code>chay/k8s-3-3-ingress/traefik-values.yaml</code>:</p>
<pre><code class="language-yaml">nodeSelector:
  kubernetes.io/hostname: labflow-control-plane
tolerations:
  - key: node-role.kubernetes.io/control-plane
    operator: Exists
    effect: NoSchedule
ports:
  web:
    hostPort: 80
  websecure:
    hostPort: 443
service:
  spec:
    type: ClusterIP
updateStrategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 1
    maxSurge: 0
ingressClass:
  enabled: true
  isDefaultClass: false
  name: traefik
providers:
  kubernetesIngress:
    strictPrefixMatching: true</code></pre>
<p><code>hostPort</code> opens a port on the node itself. Two Pods cannot hold the same port on one node, so updates must stop the old Pod first (<code>maxSurge: 0</code>). This is a laptop setup, not a production one.</p>
<p><strong>Step 1 — install the controller and the app:</strong></p>
<pre><code class="language-bash">kubectl config current-context        # must be kind-labflow
helm repo add traefik https://traefik.github.io/charts
helm repo update
helm install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml
kubectl -n traefik rollout status deploy/traefik
kubectl get ingressclass
kubectl apply -f chay/k8s-3-3-ingress/labflow-app.yaml
kubectl apply -f chay/k8s-3-3-ingress/labflow-ingress.yaml
kubectl -n bai-3-3 describe ingress labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a successful rollout; <code>get ingressclass</code> lists <code>traefik</code> with controller <code>traefik.io/ingress-controller</code>; <code>describe</code> shows both hosts with their paths and the Pod addresses behind each Service. The ADDRESS column may be empty since there is no LoadBalancer. <strong>Done when:</strong> the Traefik Pod is READY 1/1 on node <code>labflow-control-plane</code> (see <code>kubectl -n traefik get pods -o wide</code>).</p></div>
<p><strong>Step 2 — a self-signed TLS Secret, then call it.</strong> Stay in the project root (steps 3 and 4 use the relative path <code>chay/…</code>). Only the key and certificate files go into <code>~/hoc-tls</code>, outside the project, so they are not committed by mistake:</p>
<pre><code class="language-bash">mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/tls.key -out ~/hoc-tls/tls.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test,DNS:api.labflow.test
kubectl -n bai-3-3 create secret tls labflow-tls --cert="$HOME/hoc-tls/tls.crt" --key="$HOME/hoc-tls/tls.key"
curl --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/
curl --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/api/info
curl -i --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/apixyz</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first curl returns <code>web-labflow</code>, the second <code>api-labflow</code>, the third a 404 answered by the web (not the API). <strong>Done when:</strong> all three are right without the <code>-k</code> flag. If curl reports a certificate error, wait a few seconds for the controller to read the Secret and retry, then read the logs: <code>kubectl -n traefik logs deploy/traefik</code>.</p></div>
<p><strong>Step 3 — hand the job to cert-manager</strong> (install command from the Installation page, v1.21.3):</p>
<pre><code class="language-bash">kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.21.3/cert-manager.yaml
kubectl -n cert-manager rollout status deploy/cert-manager-webhook
kubectl -n bai-3-3 delete secret labflow-tls
kubectl apply -f chay/k8s-3-3-ingress/cert-noi-bo.yaml
kubectl -n bai-3-3 wait --for=condition=Ready certificate/labflow-tls --timeout=120s
kubectl -n bai-3-3 get certificate,certificaterequest,secret
kubectl -n bai-3-3 get secret labflow-tls -o jsonpath='{.data.ca&#92;.crt}' | base64 -d &gt; ~/hoc-tls/ca.crt
curl --cacert ~/hoc-tls/ca.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Certificate shows READY True; there is a CertificateRequest and a Secret <code>labflow-tls</code> of type <code>kubernetes.io/tls</code>; curl with the new <code>ca.crt</code> returns <code>web-labflow</code>. If apply fails on the webhook, wait for cert-manager to be ready and apply again. <strong>Done when:</strong> HTTPS works although you created no Secret by hand.</p></div>
<p><strong>Step 4 — delete the Secret and watch it grow back, then clean up:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-3 delete secret labflow-tls
kubectl -n bai-3-3 get secret labflow-tls
kubectl delete -f chay/k8s-3-3-ingress/cert-noi-bo.yaml
kubectl delete namespace bai-3-3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a few seconds after deletion the Secret is back with a very small AGE. <strong>Done when:</strong> you can explain this as cert-manager’s reconciliation loop. Keep Traefik and cert-manager if you plan to do <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a>.</p></div>

<h3>8. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Accept and store Ingress, Secret, Certificate. They are only data and do nothing yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cert-manager (added Pods)</div><div class="lz-nsub">Watches Certificates, writes Secrets.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ingress controller (added Pod)</div><div class="lz-nsub">Watches Ingress, Service, EndpointSlice, Secret; reconfigures itself; receives real requests.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime + network plugin (CNI)</div><div class="lz-nsub">Run those Pods. If a Pod declares hostPort (like Traefik on this lesson’s kind cluster), the runtime and a CNI plugin, for example portmap, wire the node port to the Pod. Not kube-proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Handles Services: NodePort, and usually the leg from a LoadBalancer into the controller Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Does not resolve public names for visitors. labflow.example.com is the job of DNS outside the cluster.</div></div></div>
</div>

<h3>9. “What if…?” and the diagnosis tree</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Can you connect to port 443?</span><span class="lz-d">No ⇒ check the controller Pod, how the port is exposed, the firewall.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Whose certificate did you get?</span><span class="lz-d">The default one ⇒ the client sent the wrong SNI, the certificate’s SAN lacks that name, the Secret is missing or it is in another namespace. <code>curl -vk</code> shows subject and issuer.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Whose 404 is it?</span><span class="lz-d">The controller’s ⇒ host, path or ingressClassName does not match. The app’s ⇒ routing is right, the app lacks that route.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">502 or 503?</span><span class="lz-d">Check backend name and port, then the EndpointSlice: any ready endpoint, is the app listening on that port.</span></div>
</div>
<p><strong>On Traefik, check the certificate’s SAN first</strong>, and only then look at <code>tls.hosts</code>:</p>
<pre><code class="language-bash">kubectl -n bai-3-3 get secret labflow-tls -o jsonpath='{.data.tls&#92;.crt}' | base64 -d | openssl x509 -noout -ext subjectAltName</code></pre>
<div class="callout warn"><p><strong>Not run against a cluster in this lesson — what to look for:</strong> the <code>DNS:…</code> list contains the name you are calling. “Remove a name from <code>tls.hosts</code> and it gets the default certificate” is the behaviour of demo 04: on Traefik, if the Secret still has SAN <code>api.labflow.test</code>, HTTPS for that name keeps working. Other controllers may use <code>tls.hosts</code> differently. Still list every name in <code>tls.hosts</code>: with the annotation, cert-manager takes this list as the names in the certificate.</p></div><p>No certificate? Follow the chain from top to bottom, as in the cert-manager troubleshooting page:</p>
<pre><code class="language-bash">kubectl -n bai-3-3 describe certificate labflow-tls
kubectl -n bai-3-3 get certificaterequest
kubectl describe clusterissuer labflow-ca-issuer
kubectl -n bai-3-3 get order,challenge          # only exists with ACME</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Conditions and Events explain why it is not Ready (for example the Issuer is not found). With the internal CA there is no Order or Challenge. <strong>Done when:</strong> you set <code>issuerRef.name</code> to a wrong name and find the reason in <code>describe</code>.</p></div>
<ul>
<li><strong>What if HTTP-01 stays pending?</strong> Check that DNS points to the right place, port 80 is reachable from the internet, and no redirect or firewall rule blocks the challenge path.</li>
<li><strong>What if two Ingresses claim the same host?</strong> Different paths: many controllers merge them (the per-namespace layout in section 3), but test it. Same host and same path: the result depends on the controller, do not rely on it.</li>
<li><strong>What if you want HTTP to redirect to HTTPS?</strong> The Ingress standard has no field for it; configure it per controller and test with <code>curl -I</code>. A <code>tls</code> block does not mean port 80 is closed.</li>
<li><strong>What if the app takes very long?</strong> The controller and every proxy in front have their own timeouts. cuongthai.com has met this: Cloudflare cuts requests longer than about 100–125 seconds (error 524), so long AI jobs must stream or run in the background. Moving to Ingress does not remove that limit.</li>
</ul>

<h3>10. The attacker’s view</h3>
<table>
<thead><tr><th>Abuse</th><th>Defence</th></tr></thead>
<tbody>
<tr><td>Attacking an outdated controller, since it faces the internet (like CVE-2025-1974)</td><td>Use only maintained controllers; follow security notices; patch quickly</td></tr>
<tr><td>Whoever reads the Secret takes the TLS key and impersonates the site</td><td>Restrict <code>get secrets</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a>); never commit keys to Git</td></tr>
<tr><td>Someone allowed to create Ingress in another namespace claims your host to capture requests</td><td>Grant Ingress creation only where needed; use an admission policy against duplicate hosts</td></tr>
<tr><td>Calling the entrance address with arbitrary Host headers to discover internal services</td><td>Do not publish admin pages on a public Ingress; do not trust Host blindly (<a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Host is client input</a>)</td></tr>
<tr><td>Leaking the DNS API key used for DNS-01</td><td>Least-privilege key, limited to the needed DNS zone</td></tr>
</tbody>
</table>

<h3>11. cuongthai.com: when one VPS with nginx is still enough</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS. “Which name and path go to which container” is handled by nginx, exactly the Ingress role. <strong>With one VPS, few services and rare routing changes, an nginx config is enough</strong>, with fewer parts to patch.</p></div>
<p>Ingress pays off once you already have a cluster for other reasons (several nodes, teams and services) and want each team to declare its own entrance in Git instead of editing one shared nginx file.</p>
<p>Be clear about what Ingress does <em>not</em> fix. In the 2 July 2026 incident (an old build lacked the <code>/api/v1/gifs</code> route and returned 404), Ingress would still deliver the request correctly to an app without the route, so the post-deploy smoke test is still needed. In the 18 August 2026 incident (a wrongly built image, API down with 502 for about seven minutes), on Kubernetes what keeps the old version serving is a <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rolling update</a> together with a readiness probe (the “are you ready?” check) so that broken new Pods never become Ready, not Ingress.</p>

<h3>How companies do it</h3>
<ul>
<li>A platform team installs and patches the controller and cert-manager; application teams only write Ingress in their repo, with review.</li>
<li>Each environment has its own domain and namespace (or cluster); staging uses the staging issuer, production the real one.</li>
<li>Deploy through CI or GitOps, no manual <code>kubectl apply</code> on production.</li>
<li>Monitor certificate expiry and the 5xx rate at the entrance; alert when a certificate was not renewed on schedule. Automation without alerts still fails silently.</li>
<li>Have a plan to leave ingress-nginx: inventory the annotations in use (they do not carry over to another controller), test routing on staging, then switch.</li>
<li>Outsourcing projects: the controller is often already chosen by the client (including a cloud vendor’s). First run <code>kubectl get ingressclass</code> and read the docs of that controller.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) Service versus Ingress?</strong> Sample: “A Service is a fixed address in front of a group of Pods and works per connection. Ingress is HTTP rules by host and path bringing outside requests to Services, and needs a controller to enforce them.” <em>Follow-up:</em> why not one LoadBalancer per Service? (cost, many addresses, certificates scattered). <em>Common mistake:</em> calling Ingress a Service type.</p>
<p><strong>(Fresher) You created an Ingress and cannot reach it. What now?</strong> Sample: “Check there is a controller and the right ingressClassName, then host and path, then Service and EndpointSlice, then DNS and external ports.” <em>Follow-up:</em> how do you tell the controller’s 404 from the app’s? (body, headers, logs on both sides). <em>Mistake:</em> deleting and re-applying without reading events and logs.</p>
<p><strong>(1–2 years) Where does TLS end, and what must an Express app watch?</strong> Sample: “At the controller; to the Pod it is usually HTTP, so set trust proxy to get the right protocol and client IP.” <em>Follow-up:</em> why not blindly set <code>trust proxy</code> to true? (Express then takes the left-most X-Forwarded-For value as the client IP; clients can forge it if the proxy does not strip or overwrite the header they send, or if there is a direct path to the app that skips the proxy; set the exact hop count or the trusted IP ranges). <em>Mistake:</em> assuming HTTPS outside means encryption inside.</p>
<p><strong>(3+ years) How do you move hundreds of Ingresses off ingress-nginx without an outage?</strong> Sample: “Inventory annotations and implicit behaviour; run the new controller alongside with its own IngressClass; test by pointing straight at its address; move host by host through DNS; keep a way back.” <em>Follow-up:</em> why not switch in place? (same YAML, different path matching, timeouts, redirects). <em>Mistake:</em> only saying “change ingressClassName”.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario: a teammate changes the <code>/api</code> rule to <code>Exact</code> in <code>labflow-ingress.yaml</code>. Predict where <code>/api</code> and <code>/api/info</code> go, then run <code>node chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code>. Restore <code>Prefix</code> afterwards.</li>
<li>Remove the line <code>- api.labflow.test</code> from <code>tls.hosts</code>, run <code>node chay/k8s-3-3-ingress/04-cong-vao.mjs</code>, look at request 3 and explain. This is the behaviour of the <em>demo</em> (it builds the SAN and picks the certificate from <code>tls.hosts</code>); on Traefik, if the Secret still has SAN <code>api.labflow.test</code>, HTTPS keeps working, so check the certificate’s SAN first (section 9). Restore the file.</li>
<li>Change <code>renewBefore</code> in <code>cert-noi-bo.yaml</code> to <code>1440h</code>, run <code>node chay/k8s-3-3-ingress/05-gia-han.mjs</code>. Restore the file.</li>
<li>If you have a kind cluster: do section 7, steps 1–3.</li>
</ol>
<p><strong>Done when:</strong> step 1: <code>/api</code> still reaches <code>labflow-api</code> but <code>/api/info</code> falls to <code>labflow-web</code>; step 2: request 3 shows <code>DEPTH_ZERO_SELF_SIGNED_CERT</code>; step 3: the line read from YAML changes to renewal on day 30 with 60 days of margin.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ingress</span><span class="v">Object listing hosts, paths, target Services and TLS.</span></div>
<div class="kv"><span class="k">Ingress controller</span><span class="v">Program that reads Ingress and receives real requests.</span></div>
<div class="kv"><span class="k">IngressClass</span><span class="v">Says which controller owns an Ingress.</span></div>
<div class="kv"><span class="k">pathType</span><span class="v">Exact, Prefix or ImplementationSpecific.</span></div>
<div class="kv"><span class="k">TLS termination</span><span class="v">Where HTTPS gets decrypted.</span></div>
<div class="kv"><span class="k">SNI</span><span class="v">Lets one port 443 choose the right certificate.</span></div>
<div class="kv"><span class="k">ClusterIssuer</span><span class="v">How cert-manager obtains certificates, cluster-wide.</span></div>
<div class="kv"><span class="k">ACME challenge</span><span class="v">HTTP-01 or DNS-01 proof that you control the domain.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An Ingress is only rules; without a controller nothing happens.</li>
<li>Ingress NGINX has been retired since March 2026, while the Ingress API stays stable but frozen.</li>
<li><code>Prefix</code> matches element by element and the longest path wins, but verify your controller’s real behaviour.</li>
<li>TLS ends at the controller; certificate and key live in a <code>kubernetes.io/tls</code> Secret in the same namespace.</li>
<li>cert-manager turns requesting and renewing into desired state; rehearse with staging and keep monitoring.</li>
<li>One VPS with nginx remains the right choice while the system is small.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Ingress</span><span class="lc-sub">pathType, host and TLS rules with the matching examples table.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX Retirement</span><span class="lc-sub">The retirement notice and the migration options.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/03/24/ingress-nginx-cve-2025-1974/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">CVE-2025-1974</span><span class="lc-sub">The critical ingress-nginx vulnerability and what to do.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">cert-manager — documentation</span><span class="lc-sub">Installation, Issuers, Certificates, Ingress and troubleshooting.</span></span>
</a>
<a class="link-card" href="https://letsencrypt.org/docs/rate-limits/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Let's Encrypt — rate limits</span><span class="lc-sub">Read before touching the production environment.</span></span>
</a>
<a class="link-card" href="https://doc.traefik.io/traefik/reference/install-configuration/providers/kubernetes/kubernetes-ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Traefik — Kubernetes Ingress provider</span><span class="lc-sub">Options, including strictPrefixMatching.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Ingress và TLS</span>
<h2>Một cửa vào duy nhất: đọc tên miền, đọc đường dẫn, mở khoá HTTPS rồi mới chuyển khách đi</h2>
<p class="lead">LabFlow có web và API, cả hai đều là Service chỉ gọi được từ trong cụm. Làm sao khách ngoài internet vào <code>https://labflow.test/</code> thì gặp web, vào <code>/api</code> thì gặp API, và trình duyệt không kêu chứng chỉ? Học xong bạn viết được Ingress, đoán đúng request đi đâu, gắn chứng chỉ TLS và hiểu cert-manager gia hạn hộ bạn thế nào.</p>
<p>Bài dùng cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (đã mở sẵn cổng 8080 → 80 và 8443 → 443). Chưa có cụm vẫn học được: cả năm demo không cần cụm. Chúng cần Node 22 trở lên và thư viện <code>js-yaml</code>; một số demo cần thêm <code>kubectl</code> hoặc <code>openssl</code> (bảng ngay dưới). Bài nối tiếp <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 Service</a>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">Nginx 6.1 — chuỗi chứng chỉ</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2 — reverse proxy và HTTPS</a>: máy chủ phải gửi cả chứng chỉ lá lẫn CA trung gian; chứng chỉ miễn phí xin qua giao thức ACME (tự động xin chứng chỉ) và phải được gia hạn tự động. Bài này không giảng lại, mà dạy cách Kubernetes khai báo những việc đó.</p></div>

<p><strong>Chuẩn bị chạy demo.</strong> Chọn một thư mục làm <em>thư mục gốc dự án</em> (ở đây là <code>~/labflow-k8s</code>; có sẵn dự án thì dùng luôn). Mọi lệnh <code>node …</code>, <code>kubectl apply -f chay/…</code> trong bài đều chạy từ thư mục gốc này.</p>
<pre><code class="language-bash">mkdir -p ~/labflow-k8s &amp;&amp; cd ~/labflow-k8s     # thư mục gốc dự án
mkdir -p chay/k8s-3-3-ingress
npm install js-yaml@4
node -v
kubectl version --client                       # cần cho demo 01 và 03; không cần cụm
openssl version                                # cần cho demo 03 và 04; phải là OpenSSL 3 trở lên</code></pre>
<table>
<thead><tr><th>Demo</th><th>Mục</th><th>Cần ngoài Node và js-yaml</th></tr></thead>
<tbody>
<tr><td><code>01-sinh.mjs</code></td><td>4</td><td><code>kubectl</code></td></tr>
<tr><td><code>02-dinh-tuyen.mjs</code></td><td>4</td><td>Không</td></tr>
<tr><td><code>03-tls-secret.mjs</code></td><td>5</td><td><code>kubectl</code> và <code>openssl</code></td></tr>
<tr><td><code>04-cong-vao.mjs</code></td><td>5</td><td><code>openssl</code>; cổng 19900–19902 còn trống</td></tr>
<tr><td><code>05-gia-han.mjs</code></td><td>6</td><td>Không</td></tr>
</tbody>
</table>
<p>Rồi chép các tệp in trong bài vào <code>chay/k8s-3-3-ingress/</code>, đúng tên: năm tệp YAML (mục 3, 6, 7) và sáu tệp <code>.mjs</code> (mục 4, 5, 6). <strong>Chép đủ năm tệp YAML trước khi chạy demo 01</strong>, vì nó đọc cả năm.</p>
<div class="callout warn"><p><strong>macOS:</strong> <code>/usr/bin/openssl</code> thực ra là LibreSSL, không hiểu tuỳ chọn <code>-copy_extensions</code>, nên demo 03 và 04 báo <code>Command failed</code>. Nếu <code>openssl version</code> in ra LibreSSL, hãy cài OpenSSL (ví dụ <code>brew install openssl</code>) và để nó đứng trước trong <code>PATH</code>.</p></div>

<h3>1. Ingress là bảng chỉ đường, controller là người lễ tân</h3>
<p><strong>Ingress</strong> (lối vào) là một đối tượng ghi <em>luật</em>: tên miền nào, đường dẫn nào thì chuyển tới Service nào. <strong>Ingress controller</strong> (bộ điều khiển Ingress) là một chương trình chạy trong cụm, đọc các luật đó và <em>thật sự</em> nhận request.</p>
<p><strong>Liên tưởng:</strong> toà nhà nhiều công ty. Bảng "khách của công ty A lên tầng 3" dán ở sảnh là Ingress. Người lễ tân đứng ở cửa, đọc bảng và chỉ khách đi là controller. Dán bảng mà không thuê lễ tân thì khách đứng ngoài cửa mãi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Trình duyệt</span><span class="lz-t">https://labflow.test/api/info</span><span class="lz-d">Mở kết nối TCP tới cổng 443, gửi kèm tên máy chủ muốn gặp.</span></div>
<div class="lz-step"><span class="lz-k">2 · Cửa vào cụm</span><span class="lz-t">LoadBalancer, NodePort hoặc hostPort</span><span class="lz-d">Đưa gói tin từ ngoài tới Pod của controller. Trên kind của bạn: 8443 → cổng 443 của node.</span></div>
<div class="lz-step"><span class="lz-k">3 · Ingress controller</span><span class="lz-t">Giải mã TLS, đọc Host và đường dẫn</span><span class="lz-d">So với các luật Ingress rồi chọn Service.</span></div>
<div class="lz-step"><span class="lz-k">4 · Backend</span><span class="lz-t">Service labflow-api → một Pod</span><span class="lz-d">Nhiều controller gửi thẳng tới IP Pod lấy từ EndpointSlice (danh bạ ở bài 3.1).</span></div>
</div>
<p>Service làm việc ở <strong>tầng 4</strong> (chỉ thấy kết nối TCP). Ingress làm việc ở <strong>tầng 7</strong> (đọc được nội dung HTTP: tên miền, đường dẫn). Vì vậy một cửa vào có thể chia cho hàng chục Service, thay vì mỗi Service một LoadBalancer.</p>
<table>
<thead><tr><th>Đối tượng</th><th>Trả lời câu hỏi</th><th>Với nginx trên VPS thì là</th></tr></thead>
<tbody>
<tr><td><code>Ingress</code></td><td>Request này đi đâu?</td><td>Các khối <code>server</code> và <code>location</code></td></tr>
<tr><td><code>IngressClass</code> (loại Ingress)</td><td>Controller nào lo Ingress này?</td><td>Không cần: chỉ có một nginx</td></tr>
<tr><td>Ingress controller</td><td>Ai nhận request thật?</td><td>Tiến trình nginx</td></tr>
<tr><td><code>Secret</code> loại TLS</td><td>Chứng chỉ và khoá nằm đâu?</td><td>Hai tệp <code>fullchain.pem</code>, <code>privkey.pem</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — apply Ingress thành công không có nghĩa là có ai phục vụ nó.</strong> Kubernetes không kèm sẵn controller. API server vẫn nhận và lưu Ingress, không báo lỗi, nhưng không cổng nào mở. Tương tự nếu <code>ingressClassName</code> ghi sai tên: không controller nào nhận việc. Kiểm bằng <code>kubectl get ingressclass</code> và xem controller có Pod Running không.</p></div>

<h3>2. Tin quan trọng: Ingress NGINX đã ngừng bảo trì</h3>
<p>Rất nhiều bài hướng dẫn trên mạng dùng <strong>ingress-nginx</strong> (controller do cộng đồng Kubernetes viết quanh nginx). Ngày 11/11/2025, blog chính thức kubernetes.io thông báo: dự án chỉ được bảo trì cố gắng tới <strong>tháng 3/2026</strong>, sau đó <strong>không còn bản phát hành, sửa lỗi hay vá bảo mật</strong>. Bản đang chạy vẫn hoạt động, và đó chính là chỗ nguy hiểm: không có gì đỏ lên để nhắc bạn.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Ingress API</span><span class="v">Vẫn là API ổn định, dự án không có kế hoạch gỡ. Nhưng đã <strong>đóng băng</strong>: không thêm tính năng mới.</span></div>
<div class="kv"><span class="k">ingress-nginx</span><span class="v">Một <em>controller</em> cụ thể. Chính nó ngừng bảo trì, không phải Ingress.</span></div>
<div class="kv"><span class="k">Gateway API</span><span class="v">Thế hệ sau mà dự án Kubernetes khuyên dùng, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">bài 3.4</a>.</span></div>
<div class="kv"><span class="k">Controller khác</span><span class="v">Vẫn đọc Ingress được. Bài này lấy <strong>Traefik</strong> làm ví dụ để có thứ mà gõ, không phải vì nó "tốt nhất".</span></div>
</div>
<p>Đi làm gặp cụm cũ, bài blog đề nghị lệnh này để biết cụm có đang chạy ingress-nginx không (cần quyền quản trị cụm):</p>
<pre><code class="language-bash">kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cụm mới theo bài 0.1 không có Pod nào khớp. <strong>Đạt khi:</strong> bạn nói được "nếu lệnh trả về Pod thì phải lên kế hoạch chuyển đi".</p></div>
<div class="callout danger"><p><strong>Sự cố có thật — CVE-2025-1974 (03/2025).</strong> Blog kubernetes.io ngày 24/03/2025: một lỗ hổng điểm 9,8/10 trong ingress-nginx, do các nhà nghiên cứu của công ty Wiz phát hiện. Bất cứ thứ gì nằm trong mạng Pod đều có thể lợi dụng, không cần đăng nhập, để chèn cấu hình qua bộ kiểm nhận (admission controller) của ingress-nginx và có nhiều khả năng chiếm cả cụm. Bản vá là v1.12.1 và v1.11.5. <strong>Bài học:</strong> cửa vào là thành phần vừa phơi ra ngoài vừa có quyền lớn (đọc được Secret chứa khoá TLS), nên phải vá nhanh; phần mềm đã ngừng bảo trì thì sẽ không bao giờ có bản vá nữa.</p></div>

<h3>3. Ứng dụng của bài và tệp Ingress đầu tiên</h3>
<p>Hai Deployment nhỏ dùng ảnh <code>busybox:1.36</code> đóng vai web và API. API trả nội dung ở đúng đường dẫn <code>/api/info</code>, mỗi bên có một Service ClusterIP.</p>
<p>Tệp <code>chay/k8s-3-3-ingress/labflow-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-3
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  namespace: bai-3-3
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-3-3
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-labflow &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-3-3
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-3-3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>Và đây là bảng chỉ đường:</p>
<p>Tệp <code>chay/k8s-3-3-ingress/labflow-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">ingressClassName: traefik</div><div class="lz-nsub">Giao Ingress này cho controller của IngressClass tên traefik.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">tls[].hosts + secretName</div><div class="lz-nsub">Khai rằng hai tên này dùng chứng chỉ trong Secret labflow-tls (cùng namespace). Chọn chứng chỉ có dựa vào hosts hay không là tuỳ controller; Traefik chọn theo tên khách gửi (SNI) so với tên ghi trong chứng chỉ (SAN/CN).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">rules[].host</div><div class="lz-nsub">So với header Host của request. Bỏ trống host nghĩa là nhận mọi tên.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">paths[].path + pathType</div><div class="lz-nsub">So với đường dẫn. pathType là bắt buộc.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">backend.service</div><div class="lz-nsub">Tên Service và cổng của Service (80), không phải cổng container (3000). Service phải cùng namespace với Ingress: ở đây không có trường namespace.</div></div></div>
</div>
<p><strong>Web và API ở hai namespace thì sao?</strong> Một Ingress không trỏ sang namespace khác được; viết <code>labflow-api.team-api</code> vào <code>name</code> cũng không được. Cách làm: <strong>mỗi namespace một Ingress, cùng host, khác path</strong>. Ví dụ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">namespace team-web</span><span class="lz-v">Ingress: host labflow.test, path / → Service labflow-web</span></div>
<div class="lz-layer"><span class="lz-k">namespace team-api</span><span class="lz-v">Ingress: host labflow.test, path /api → Service labflow-api</span></div>
</div>
<p>Cách này chỉ chạy nếu controller <em>gộp</em> luật cùng host từ nhiều Ingress, nên phải đọc tài liệu và thử trên đúng controller của bạn. Khối <code>tls</code> cũng chỉ trỏ được Secret trong namespace của nó, nên phải tính trước chứng chỉ cho host đó nằm ở đâu.</p>
<p>Đuôi <code>.test</code> được dành riêng cho thử nghiệm, nên không đụng trang thật nào. Ta sẽ chỉ cho <code>curl</code> biết tên đó nằm ở <code>127.0.0.1</code>.</p>

<h3>4. Định tuyến theo host và đường dẫn</h3>
<p><code>pathType</code> (kiểu so đường dẫn) có ba giá trị:</p>
<table>
<thead><tr><th>pathType</th><th>Quy tắc</th><th>Ví dụ với path <code>/api</code></th></tr></thead>
<tbody>
<tr><td><code>Exact</code></td><td>Giống hệt, phân biệt hoa thường</td><td>Chỉ <code>/api</code>; không khớp <code>/api/</code></td></tr>
<tr><td><code>Prefix</code></td><td>So tiền tố theo <strong>từng đoạn</strong> ngăn bởi <code>/</code></td><td>Khớp <code>/api</code>, <code>/api/info</code>; không khớp <code>/apixyz</code></td></tr>
<tr><td><code>ImplementationSpecific</code></td><td>Tuỳ controller hiểu</td><td>Đọc tài liệu của controller</td></tr>
</tbody>
</table>
<p>Nhiều luật cùng khớp thì <strong>path dài nhất thắng</strong>; vẫn hoà thì <code>Exact</code> thắng <code>Prefix</code>. Thứ tự bạn viết trong tệp không quyết định. Host có thể là tên chính xác hoặc ký tự đại diện (wildcard): <code>*.foo.com</code> khớp <code>bar.foo.com</code>, không khớp <code>foo.com</code> hay <code>a.b.foo.com</code>.</p>
<p>Mô phỏng sau đọc đúng tệp <code>labflow-ingress.yaml</code> và đi từng request:</p>
<p>Phần so khớp nằm riêng một tệp để demo 02 và 04 dùng chung.</p>
<p>Tệp <code>chay/k8s-3-3-ingress/dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">// Quy tắc so khớp theo kubernetes.io/docs/concepts/services-networking/ingress/
// strict = false: so tiền tố theo TỪNG KÝ TỰ (Traefik khi strictPrefixMatching: false)
const manh = (p) =&gt; p.split('/').filter(Boolean);

export function khopPath(pathType, rule, url, strict = true) {
  if (pathType === 'Exact') return rule === url;
  if (!strict) return url.startsWith(rule);
  const r = manh(rule), u = manh(url);
  return r.every((m, i) =&gt; u[i] === m);
}

export function khopHost(rule, host) {
  if (!rule) return true;
  if (!rule.startsWith('*.')) return rule === host;
  const duoi = rule.slice(1); // ".foo.com"
  const dau = host.slice(0, -duoi.length);
  return host.endsWith(duoi) &amp;&amp; dau.length &gt; 0 &amp;&amp; !dau.includes('.');
}

export function chon(ing, host, url, strict = true) {
  const ds = [];
  for (const r of ing.spec.rules ?? []) {
    if (!khopHost(r.host, host)) continue;
    for (const p of r.http.paths)
      if (khopPath(p.pathType, p.path, url, strict)) ds.push(p);
  }
  // nhiều luật cùng khớp: path dài nhất thắng; bằng nhau thì Exact thắng Prefix
  ds.sort((a, b) =&gt; b.path.length - a.path.length || (a.pathType === 'Exact' ? -1 : 1));
  return ds[0] ?? null;
}</code></pre>
<p>Tệp <code>chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { chon, khopPath, khopHost } from './dinh-tuyen.mjs';

const ing = yaml.load(fs.readFileSync(new URL('./labflow-ingress.yaml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/');
console.log('Bỏ qua: TLS, annotation riêng của controller. Không luật nào khớp thì giả định controller trả 404.&#92;n');

// 1. tự kiểm bộ so khớp bằng các dòng ví dụ trong tài liệu
const bang = [
  ['Prefix', '/', '/bat-ky', true], ['Exact', '/foo', '/foo', true], ['Exact', '/foo', '/foo/', false],
  ['Exact', '/foo/', '/foo', false], ['Prefix', '/foo', '/foo/', true], ['Prefix', '/foo/', '/foo', true],
  ['Prefix', '/aaa/bb', '/aaa/bbb', false], ['Prefix', '/aaa/bbb', '/aaa/bbb/ccc', true],
  ['Prefix', '/aaa/bbb', '/aaa/bbbxyz', false], ['Prefix', '/aaa', '/ccc', false],
];
const dung = bang.filter(([t, r, u, k]) =&gt; khopPath(t, r, u) === k).length;
const host = [['*.foo.com', 'bar.foo.com', true], ['*.foo.com', 'baz.bar.foo.com', false], ['*.foo.com', 'foo.com', false]];
const dungHost = host.filter(([r, h, k]) =&gt; khopHost(r, h) === k).length;
console.log(&#96;Tự kiểm theo bảng ví dụ của tài liệu: path &#36;{dung}/&#36;{bang.length} đúng, host wildcard &#36;{dungHost}/&#36;{host.length} đúng&#92;n&#96;);

// 2. đi từng request qua đúng tệp labflow-ingress.yaml
const yc = [
  ['labflow.test', '/'], ['labflow.test', '/phong-lab/7'], ['labflow.test', '/api'],
  ['labflow.test', '/api/info'], ['labflow.test', '/apixyz'], ['labflow.test', '/API/info'],
  ['api.labflow.test', '/api/info'], ['www.labflow.test', '/'],
];
const noi = (p) =&gt; (p ? &#96;&#36;{p.backend.service.name} (&#36;{p.pathType} &#36;{p.path})&#96; : '404 của controller');
console.log('host               đường dẫn       → đích');
for (const [h, u] of yc) console.log(&#96;&#36;{h.padEnd(18)} &#36;{u.padEnd(15)} → &#36;{noi(chon(ing, h, u))}&#96;);

console.log('&#92;nCùng /apixyz, hai cách so tiền tố:');
console.log(&#96;  theo từng ĐOẠN (đúng đặc tả)      → &#36;{noi(chon(ing, 'labflow.test', '/apixyz', true))}&#96;);
console.log(&#96;  theo từng KÝ TỰ (không đúng đặc tả) → &#36;{noi(chon(ing, 'labflow.test', '/apixyz', false))}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/ingress/
Bỏ qua: TLS, annotation riêng của controller. Không luật nào khớp thì giả định controller trả 404.

Tự kiểm theo bảng ví dụ của tài liệu: path 10/10 đúng, host wildcard 3/3 đúng

host               đường dẫn       → đích
labflow.test       /               → labflow-web (Prefix /)
labflow.test       /phong-lab/7    → labflow-web (Prefix /)
labflow.test       /api            → labflow-api (Prefix /api)
labflow.test       /api/info       → labflow-api (Prefix /api)
labflow.test       /apixyz         → labflow-web (Prefix /)
labflow.test       /API/info       → labflow-web (Prefix /)
api.labflow.test   /api/info       → labflow-api (Prefix /)
www.labflow.test   /               → 404 của controller

Cùng /apixyz, hai cách so tiền tố:
  theo từng ĐOẠN (đúng đặc tả)      → labflow-web (Prefix /)
  theo từng KÝ TỰ (không đúng đặc tả) → labflow-api (Prefix /api)</div>
<p>Đọc bốn dòng đáng nhớ. <code>/apixyz</code> rơi về web, vì <code>apixyz</code> không phải đoạn <code>api</code>. <code>/API/info</code> cũng về web, vì phân biệt hoa thường. <code>api.labflow.test</code> có luật <code>/</code> riêng của nó. <code>www.labflow.test</code> không có trong luật nào nên gặp trang 404 <em>của controller</em> (khi bạn không đặt <code>defaultBackend</code> — backend mặc định, thì xử lý thế nào là tuỳ controller).</p>
<div class="callout warn"><p><strong>Đường dẫn không bị cắt.</strong> API nhận nguyên <code>/api/info</code>, không phải <code>/info</code>. Chuẩn Ingress không có trường "viết lại đường dẫn" (rewrite); muốn cắt phải dùng tính năng riêng của từng controller. Với Express, cách đơn giản và đem đi đâu cũng chạy là gắn router đúng tiền tố: <code>app.use('/api', router)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Traefik mặc định so tiền tố theo từng ký tự.</strong> Tài liệu Traefik: tuỳ chọn <code>providers.kubernetesIngress.strictPrefixMatching</code> mặc định là <code>false</code>; chỉ khi bật nó thì <code>Prefix</code> mới so theo từng đoạn như đặc tả Ingress. Hai dòng cuối của mô phỏng cho thấy hậu quả: <code>/apixyz</code> đi nhầm sang API. Tệp values của bài đã bật <code>true</code>. Đổi controller luôn phải thử lại định tuyến, đừng tin rằng cùng một YAML thì cùng hành vi.</p></div>
<p>Bạn không phải gõ Ingress từ tờ giấy trắng. <code>kubectl</code> sinh khung được mà không cần cụm — nhưng hãy nhìn kỹ <code>pathType</code> (chạy thật, kubectl 1.34.1):</p>
<p>Tệp <code>chay/k8s-3-3-ingress/01-sinh.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import yaml from 'js-yaml';

const D = path.dirname(fileURLToPath(import.meta.url));
for (const f of ['labflow-app.yaml', 'labflow-ingress.yaml', 'traefik-values.yaml', 'cert-noi-bo.yaml', 'acme-staging.yaml']) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(D, f), 'utf8'));
  const ten = docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;values: &#36;{Object.keys(d).join(', ')}&#96;));
  console.log(&#96;&#36;{f}: &#36;{ten.join(', ')}&#96;);
}

const env = { ...process.env, KUBECONFIG: path.join(D, 'tmp/kubeconfig-trong') };
const args = ['create', 'ingress', 'labflow', '-n', 'bai-3-3', '--class=traefik',
  '--rule=labflow.test/=labflow-web:80', '--rule=labflow.test/api=labflow-api:80',
  '--dry-run=client', '-o', 'yaml'];
console.log('&#92;n$ kubectl ' + args.join(' '));
process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));

const args2 = args.map((a) =&gt; a.replace('/=', '/*=').replace('/api=', '/api*='));
console.log('&#92;n$ kubectl ' + args2.join(' '));
const ra = yaml.load(execFileSync('kubectl', args2, { env, encoding: 'utf8' }));
for (const p of ra.spec.rules[0].http.paths) console.log(&#96;  path: &#36;{p.path.padEnd(5)} pathType: &#36;{p.pathType}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/01-sinh.mjs</code></pre>
<div class="out">labflow-app.yaml: Namespace/bai-3-3, Deployment/labflow-web, Deployment/labflow-api, Service/labflow-web, Service/labflow-api
labflow-ingress.yaml: Ingress/labflow
traefik-values.yaml: values: nodeSelector, tolerations, ports, service, updateStrategy, ingressClass, providers
cert-noi-bo.yaml: ClusterIssuer/tu-ky, Certificate/labflow-ca, ClusterIssuer/labflow-ca-issuer, Certificate/labflow-tls
acme-staging.yaml: ClusterIssuer/letsencrypt-staging, Ingress/labflow-public

$ kubectl create ingress labflow -n bai-3-3 --class=traefik --rule=labflow.test/=labflow-web:80 --rule=labflow.test/api=labflow-api:80 --dry-run=client -o yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
spec:
  ingressClassName: traefik
  rules:
  - host: labflow.test
    http:
      paths:
      - backend:
          service:
            name: labflow-web
            port:
              number: 80
        path: /
        pathType: Exact
      - backend:
          service:
            name: labflow-api
            port:
              number: 80
        path: /api
        pathType: Exact
status:
  loadBalancer: {}

$ kubectl create ingress labflow -n bai-3-3 --class=traefik --rule=labflow.test/*=labflow-web:80 --rule=labflow.test/api*=labflow-api:80 --dry-run=client -o yaml
  path: /     pathType: Prefix
  path: /api  pathType: Prefix</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiếu dấu <code>*</code> là ra <code>Exact</code>.</strong> <code>--rule=labflow.test/api=...</code> sinh <code>pathType: Exact</code>: <code>/api/info</code> sẽ không khớp, và cả web lẫn API chỉ phục vụ đúng một đường dẫn. Muốn <code>Prefix</code> phải viết <code>/api*</code>. Trong terminal nhớ bọc luật trong dấu nháy để shell không hiểu <code>*</code>.</p></div>

<h3>5. TLS: chứng chỉ nằm trong một Secret</h3>
<p><strong>TLS</strong> (lớp mã hoá của HTTPS) cần hai thứ: <em>chứng chỉ</em> (giấy xác nhận "tôi là labflow.test", công khai) và <em>khoá riêng</em> (bí mật). Trong Kubernetes cả hai nằm trong một <strong>Secret</strong> (đối tượng chứa dữ liệu nhạy cảm) loại <code>kubernetes.io/tls</code>, với đúng hai khoá <code>tls.crt</code> và <code>tls.key</code>.</p>
<p>Controller là nơi <strong>kết thúc TLS</strong> (TLS termination): nó giải mã, rồi gửi request tới Pod bằng HTTP thường. Một cổng 443 phục vụ được nhiều tên miền nhờ <strong>SNI</strong> (tên máy chủ gửi kèm ngay lúc bắt tay TLS, như tên người nhận ghi ngoài phong bì), nếu controller hỗ trợ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Internet → controller</span><span class="lz-v">HTTPS. Controller đọc SNI, đưa ra đúng chứng chỉ.</span></div>
<div class="lz-layer"><span class="lz-k">Bên trong controller</span><span class="lz-v">Đã giải mã: đọc được Host, đường dẫn, header. Thêm header như X-Forwarded-Proto (giao thức khách đã dùng).</span></div>
<div class="lz-layer"><span class="lz-k">Controller → Pod</span><span class="lz-v">Mặc định HTTP thường trong mạng cụm. Cần mã hoá cả đoạn này thì phải cấu hình thêm.</span></div>
</div>
<p>Thử tạo chứng chỉ và Secret ngay trên máy (CA tự tạo chỉ để học; chương trình tự xoá khoá khi xong và cắt ngắn chuỗi base64 cho dễ đọc):</p>
<p>Tệp <code>chay/k8s-3-3-ingress/03-tls-secret.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const D = path.dirname(fileURLToPath(import.meta.url));
const T = path.join(D, 'tmp');
fs.mkdirSync(T, { recursive: true });
const env = { ...process.env, KUBECONFIG: path.join(T, 'kubeconfig-trong') };
const chay = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: T, env, encoding: 'utf8' });
  return { ma: r.status, ra: (r.stdout + r.stderr).trim() };
};
const ssl = (a) =&gt; execFileSync('openssl', a, { cwd: T, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const ec = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes'];

// CA nội bộ (chỉ để học) → chứng chỉ máy chủ 90 ngày cho 2 tên
ssl(['req', '-x509', ...ec, '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '365', '-subj', '/CN=labflow-ca-hoc']);
ssl(['req', '-new', ...ec, '-keyout', 'tls.key', '-out', 'tls.csr', '-subj', '/CN=labflow.test',
  '-addext', 'subjectAltName=DNS:labflow.test,DNS:api.labflow.test']);
ssl(['x509', '-req', '-in', 'tls.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial',
  '-days', '90', '-copy_extensions', 'copy', '-out', 'tls.crt']);

console.log('$ openssl x509 -in tls.crt -noout -subject -issuer -ext subjectAltName');
console.log(chay('openssl', ['x509', '-in', 'tls.crt', '-noout', '-subject', '-issuer', '-ext', 'subjectAltName']).ra);
for (const ten of ['api.labflow.test', 'www.labflow.test']) {
  const r = chay('openssl', ['verify', '-CAfile', 'ca.crt', '-verify_hostname', ten, 'tls.crt']);
  console.log(&#96;&#92;n$ openssl verify -CAfile ca.crt -verify_hostname &#36;{ten} tls.crt   (mã thoát &#36;{r.ma})&#96;);
  console.log(r.ra);
}

const a = ['create', 'secret', 'tls', 'labflow-tls', '-n', 'bai-3-3', '--cert=tls.crt', '--key=tls.key', '--dry-run=client', '-o', 'yaml'];
console.log('&#92;n$ kubectl ' + a.join(' '));
const s = yaml.load(chay('kubectl', a).ra);
console.log(&#96;apiVersion: &#36;{s.apiVersion}&#92;nkind: &#36;{s.kind}&#92;ntype: &#36;{s.type}&#92;nmetadata: &#36;{s.metadata.namespace}/&#36;{s.metadata.name}&#96;);
for (const [k, v] of Object.entries(s.data)) console.log(&#96;data.&#36;{k}: &#36;{v.slice(0, 24)}… (base64, &#36;{v.length} ký tự)&#96;);
console.log('&#92;nGiải base64 data["tls.key"], chỉ in dòng đầu:');
console.log('  ' + Buffer.from(s.data['tls.key'], 'base64').toString().split('&#92;n')[0]);

// khoá KHÔNG khớp chứng chỉ
ssl(['req', '-x509', ...ec, '-keyout', 'khac.key', '-out', 'khac.crt', '-days', '1', '-subj', '/CN=khac']);
const sai = chay('kubectl', a.map((x) =&gt; (x === '--key=tls.key' ? '--key=khac.key' : x)));
console.log(&#96;&#92;nĐưa nhầm khoá khác (--key=khac.key), mã thoát &#36;{sai.ma}:&#96;);
console.log(sai.ra);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/03-tls-secret.mjs</code></pre>
<div class="out">$ openssl x509 -in tls.crt -noout -subject -issuer -ext subjectAltName
subject=CN=labflow.test
issuer=CN=labflow-ca-hoc
X509v3 Subject Alternative Name: 
    DNS:labflow.test, DNS:api.labflow.test

$ openssl verify -CAfile ca.crt -verify_hostname api.labflow.test tls.crt   (mã thoát 0)
tls.crt: OK

$ openssl verify -CAfile ca.crt -verify_hostname www.labflow.test tls.crt   (mã thoát 2)
CN=labflow.test
error 62 at 0 depth lookup: hostname mismatch
error tls.crt: verification failed

$ kubectl create secret tls labflow-tls -n bai-3-3 --cert=tls.crt --key=tls.key --dry-run=client -o yaml
apiVersion: v1
kind: Secret
type: kubernetes.io/tls
metadata: bai-3-3/labflow-tls
data.tls.crt: LS0tLS1CRUdJTiBDRVJUSUZJ… (base64, 832 ký tự)
data.tls.key: LS0tLS1CRUdJTiBQUklWQVRF… (base64, 324 ký tự)

Giải base64 data["tls.key"], chỉ in dòng đầu:
  -----BEGIN PRIVATE KEY-----

Đưa nhầm khoá khác (--key=khac.key), mã thoát 1:
error: tls: private key does not match public key</div>
<p>Ba điều thấy được. Chứng chỉ chỉ đúng cho các tên trong <strong>SAN</strong> (Subject Alternative Name, danh sách tên mà chứng chỉ bảo đảm): <code>www</code> không có trong đó nên bị <code>hostname mismatch</code>. Khoá riêng trong Secret chỉ là base64, ai đọc được Secret là có khoá (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>). Và <code>kubectl</code> từ chối ngay cặp chứng chỉ – khoá không khớp.</p>
<p>Giờ xem cả đường đi bằng một "cổng vào" thu nhỏ viết bằng Node: nó nghe HTTPS thật, định tuyến theo đúng tệp YAML của bài, rồi gọi hai backend HTTP thường.</p>
<p>Tệp <code>chay/k8s-3-3-ingress/04-cong-vao.mjs</code>:</p>
<pre><code class="language-javascript">// "Cổng vào" thu nhỏ: kết thúc TLS thật ở 19900, định tuyến theo labflow-ingress.yaml,
// gọi tiếp 2 backend HTTP thường (19901 web, 19902 api). Mọi thứ chạy trên 127.0.0.1.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { chon } from './dinh-tuyen.mjs';

const D = path.dirname(fileURLToPath(import.meta.url));
const T = path.join(D, 'tmp');
fs.mkdirSync(T, { recursive: true });
const ing = yaml.load(fs.readFileSync(path.join(D, 'labflow-ingress.yaml'), 'utf8'));
const ssl = (a) =&gt; execFileSync('openssl', a, { cwd: T, stdio: 'ignore' });
const doc = (f) =&gt; fs.readFileSync(path.join(T, f));
const ec = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes'];
const ten = ing.spec.tls[0].hosts;

ssl(['req', '-x509', ...ec, '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '30', '-subj', '/CN=labflow-ca-hoc']);
ssl(['req', '-new', ...ec, '-keyout', 'tls.key', '-out', 'tls.csr', '-subj', &#96;/CN=&#36;{ten[0]}&#96;,
  '-addext', 'subjectAltName=' + ten.map((t) =&gt; &#96;DNS:&#36;{t}&#96;).join(',')]);
ssl(['x509', '-req', '-in', 'tls.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial',
  '-days', '30', '-copy_extensions', 'copy', '-out', 'tls.crt']);
ssl(['req', '-x509', ...ec, '-keyout', 'md.key', '-out', 'md.crt', '-days', '30', '-subj', '/CN=chung-chi-mac-dinh']);

const backend = (service) =&gt; http.createServer((req, res) =&gt; {
  res.end(JSON.stringify({ service, path: req.url, proto: req.headers['x-forwarded-proto'], ma_hoa: !!req.socket.encrypted }));
});
const CONG = { 'labflow-web': 19901, 'labflow-api': 19902 };

const that = tls.createSecureContext({ key: doc('tls.key'), cert: doc('tls.crt') });
const macDinh = tls.createSecureContext({ key: doc('md.key'), cert: doc('md.crt') });
const cua = https.createServer({
  key: doc('md.key'), cert: doc('md.crt'),
  SNICallback: (sni, cb) =&gt; cb(null, ten.includes(sni) ? that : macDinh),
}, (req, res) =&gt; {
  const host = req.headers.host.split(':')[0];
  const p = chon(ing, host, req.url.split('?')[0]);
  if (!p) { res.statusCode = 404; return res.end('404: khong co luat nao khop'); }
  const ra = http.request({ host: '127.0.0.1', port: CONG[p.backend.service.name], path: req.url, agent: false,
    headers: { ...req.headers, 'x-forwarded-proto': 'https' } }, (r) =&gt; { res.statusCode = r.statusCode; r.pipe(res); });
  ra.on('error', () =&gt; { res.statusCode = 502; res.end('502: backend khong tra loi'); });
  req.pipe(ra);
});

const goi = (host, duong, tuyChon = {}) =&gt; new Promise((xong) =&gt; {
  const r = https.request({ host: '127.0.0.1', port: 19900, path: duong, servername: host, agent: false,
    headers: { host }, ca: doc('ca.crt'), ...tuyChon }, (res) =&gt; {
    let s = ''; res.on('data', (d) =&gt; (s += d)); res.on('end', () =&gt; xong(&#96;&#36;{res.statusCode} &#36;{s}&#96;));
  });
  r.on('error', (e) =&gt; xong(&#96;LỖI TLS &#36;{e.code}&#96;));
  r.end();
});

const nghe = (s, c) =&gt; new Promise((ok, hong) =&gt; { s.once('error', hong); s.listen(c, '127.0.0.1', ok); });
const may = [cua, backend('labflow-web'), backend('labflow-api')];
const hen = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await Promise.all(may.map((s, i) =&gt; nghe(s, 19900 + i)));
  console.log('Máy chủ Node thật trên 127.0.0.1 — đóng vai Ingress controller, KHÔNG phải Traefik&#92;n');
  for (const [nhan, h, u, o] of [
    ['1', 'labflow.test', '/'], ['2', 'labflow.test', '/api/info'], ['3', 'api.labflow.test', '/api/info'],
    ['4 (client không biết CA)', 'labflow.test', '/', { ca: undefined }],
    ['5 (tên lạ)', 'www.labflow.test', '/'],
    ['6 (tên lạ, tắt kiểm chứng chỉ)', 'www.labflow.test', '/', { rejectUnauthorized: false }],
  ]) console.log(&#96;&#36;{nhan}. https://&#36;{h}&#36;{u}&#92;n   &#36;{await goi(h, u, o)}&#96;);
  await new Promise((ok) =&gt; may[2].close(ok));
  console.log(&#96;7 (tắt backend api). https://labflow.test/api/info&#92;n   &#36;{await goi('labflow.test', '/api/info')}&#96;);
} finally {
  clearTimeout(hen);
  for (const s of may) { s.closeAllConnections(); s.close(); }
  fs.rmSync(T, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/04-cong-vao.mjs</code></pre>
<div class="out">Máy chủ Node thật trên 127.0.0.1 — đóng vai Ingress controller, KHÔNG phải Traefik

1. https://labflow.test/
   200 {"service":"labflow-web","path":"/","proto":"https","ma_hoa":false}
2. https://labflow.test/api/info
   200 {"service":"labflow-api","path":"/api/info","proto":"https","ma_hoa":false}
3. https://api.labflow.test/api/info
   200 {"service":"labflow-api","path":"/api/info","proto":"https","ma_hoa":false}
4 (client không biết CA). https://labflow.test/
   LỖI TLS UNABLE_TO_VERIFY_LEAF_SIGNATURE
5 (tên lạ). https://www.labflow.test/
   LỖI TLS DEPTH_ZERO_SELF_SIGNED_CERT
6 (tên lạ, tắt kiểm chứng chỉ). https://www.labflow.test/
   404 404: khong co luat nao khop
7 (tắt backend api). https://labflow.test/api/info
   502 502: backend khong tra loi</div>
<div class="callout warn"><p><strong>Chỗ demo khác Traefik.</strong> Cổng thu nhỏ này dựng cả danh sách SAN lẫn hàm chọn chứng chỉ (<code>SNICallback</code>) từ <code>tls.hosts</code>. Đó là cách <em>demo</em> được viết. Traefik lấy chứng chỉ có sẵn trong Secret và chọn theo SAN/CN của nó.</p></div>
<ul>
<li>Request 1–3: backend nhận <code>"ma_hoa":false</code> — đoạn phía sau cổng không mã hoá — và biết khách dùng https nhờ header.</li>
<li>Request 4: chứng chỉ đúng tên nhưng client không biết CA nên vẫn từ chối.</li>
<li>Request 5: tên lạ nhận chứng chỉ mặc định tự ký. Ngoài đời nhiều controller cũng đưa chứng chỉ mặc định của nó khi không có cái nào hợp, và bạn thấy cảnh báo trên trình duyệt.</li>
<li>Request 6: tắt kiểm chứng chỉ thì lộ ra lỗi thứ hai là 404. Chỉ tắt để chẩn đoán, không bao giờ trong mã chạy thật.</li>
<li>Request 7: luật đúng nhưng backend chết ⇒ 502. Controller thật có thể trả mã khác (ví dụ 503 khi Service không còn endpoint nào).</li>
</ul>
<p>Lỗi trên Express hay gặp sau Ingress: <code>req.secure</code> là <code>false</code>, cookie <code>Secure</code> không được đặt. Lý do chính là đoạn HTTP thường ở trên. Cấu hình <code>app.set('trust proxy', …)</code> cho đúng số lớp proxy hoặc dải IP của proxy tin cậy, xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-5-proxy-header">header qua proxy</a>.</p>

<h3>6. cert-manager: người đi xin và gia hạn chứng chỉ hộ bạn</h3>
<p>Tạo Secret bằng tay thì ba tháng sau bạn quên. <strong>cert-manager</strong> là một controller cài thêm vào cụm: bạn khai báo "tôi muốn chứng chỉ cho các tên này", nó xin, ghi vào Secret và gia hạn trước khi hết hạn. Đó vẫn là vòng điều hoà quen thuộc: mong muốn so với thực tế.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Issuer / ClusterIssuer (nơi cấp)</span><span class="v">"Xin chứng chỉ ở đâu, bằng cách nào". Issuer dùng trong một namespace, ClusterIssuer dùng cả cụm.</span></div>
<div class="kv"><span class="k">Certificate (đơn xin)</span><span class="v">Tên miền nào, ghi vào Secret nào, thời hạn và lúc gia hạn.</span></div>
<div class="kv"><span class="k">Secret (kết quả)</span><span class="v">Controller của Ingress đọc chính Secret này.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Certificate</span><span class="lz-t">Bạn khai báo</span><span class="lz-d">Hoặc cert-manager tự tạo từ annotation trên Ingress.</span></div>
<div class="lz-step"><span class="lz-k">CertificateRequest</span><span class="lz-t">Một lượt xin</span><span class="lz-d">Gửi tới Issuer.</span></div>
<div class="lz-step"><span class="lz-k">Order → Challenge</span><span class="lz-t">Chỉ với ACME</span><span class="lz-d">CA ra "thử thách" để bạn chứng minh làm chủ tên miền.</span></div>
<div class="lz-step"><span class="lz-k">Secret</span><span class="lz-t">tls.crt + tls.key</span><span class="lz-d">Controller thấy Secret đổi thì dùng chứng chỉ mới.</span></div>
</div>
<p><strong>Trên laptop</strong>, Let's Encrypt không thể gọi tới <code>labflow.test</code>, nên ta dựng CA nội bộ: một nơi cấp tự ký sinh ra chứng chỉ CA, rồi CA đó ký chứng chỉ cho LabFlow.</p>
<p>Tệp <code>chay/k8s-3-3-ingress/cert-noi-bo.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: tu-ky
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-ca
  namespace: cert-manager
spec:
  isCA: true
  commonName: labflow-ca
  secretName: labflow-ca-secret
  privateKey:
    algorithm: ECDSA
    size: 256
  issuerRef:
    name: tu-ky
    kind: ClusterIssuer
    group: cert-manager.io
---
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: labflow-ca-issuer
spec:
  ca:
    secretName: labflow-ca-secret
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-tls
  namespace: bai-3-3
spec:
  secretName: labflow-tls
  duration: 2160h
  renewBefore: 720h
  dnsNames:
    - labflow.test
    - api.labflow.test
  issuerRef:
    name: labflow-ca-issuer
    kind: ClusterIssuer
    group: cert-manager.io</code></pre>
<p>Secret của CA nằm ở namespace <code>cert-manager</code>, vì đó là nơi ClusterIssuer tìm. <strong>Trên máy chủ có tên miền thật</strong> thì dùng ACME; chỉ cần thêm một annotation (ghi chú máy đọc được) vào Ingress:</p>
<p>Tệp <code>chay/k8s-3-3-ingress/acme-staging.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-staging
spec:
  acme:
    email: ban@example.com
    server: https://acme-staging-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-staging-account-key
    solvers:
      - http01:
          ingress:
            ingressClassName: traefik
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow-public
  namespace: bai-3-3
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-staging
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.example.com
      secretName: labflow-public-tls
  rules:
    - host: labflow.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80</code></pre>
<p>(Phần này không chạy trong bài: cần tên miền thật trỏ về cụm. Đổi email và <code>labflow.example.com</code> thành của bạn.)</p>
<table>
<thead><tr><th>Cách chứng minh</th><th>Làm gì</th><th>Cần gì, giới hạn</th></tr></thead>
<tbody>
<tr><td><code>HTTP-01</code></td><td>Đặt một chuỗi tại đường dẫn đặc biệt trên website; cert-manager tự tạo Ingress tạm cho việc này</td><td>Cổng <strong>80</strong> phải vào được từ internet; không cấp được wildcard</td></tr>
<tr><td><code>DNS-01</code></td><td>Tạo bản ghi TXT <code>_acme-challenge</code> trong DNS</td><td>Cần khoá API của nhà DNS (một bí mật mạnh); cấp được wildcard</td></tr>
</tbody>
</table>
<p><strong>Luôn thử với staging</strong> (môi trường nháp của Let's Encrypt) trước. Theo trang giới hạn của họ (cập nhật 05/08/2026), môi trường thật cho tối đa 50 chứng chỉ mỗi tên miền đăng ký trong 7 ngày, 5 chứng chỉ cho đúng cùng một bộ tên trong 7 ngày, và 5 lần xác minh hỏng mỗi tên mỗi tài khoản trong một giờ. Chứng chỉ staging không được trình duyệt tin — đúng ý đồ.</p>
<p><strong>Gia hạn khi nào?</strong> Mặc định cert-manager gia hạn khi chứng chỉ đi được 2/3 thời hạn; đặt <code>renewBefore</code> thì theo số đó. Thời hạn đang ngắn dần: Let's Encrypt công bố (02/12/2025) hồ sơ mặc định sẽ cấp chứng chỉ <strong>64 ngày từ 10/02/2027</strong> và <strong>45 ngày từ 16/02/2028</strong>, thay cho 90 ngày.</p>
<p>Tệp <code>chay/k8s-3-3-ingress/05-gia-han.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const docs = yaml.loadAll(fs.readFileSync(new URL('./cert-noi-bo.yaml', import.meta.url), 'utf8'));
const c = docs.find((d) =&gt; d.kind === 'Certificate' &amp;&amp; d.metadata.name === 'labflow-tls');
const ngay = (chuoi) =&gt; Number(chuoi.replace('h', '')) / 24;
const so = (x) =&gt; Number(x.toFixed(1)).toString().replace('.', ',');

console.log('MÔ PHỎNG (không phải cert-manager thật) — quy tắc theo cert-manager.io/docs/usage/certificate/');
console.log('Bỏ qua: thử lại khi lỗi, cửa sổ gia hạn, đồng hồ lệch. Ngày 0 = ngày được cấp.&#92;n');
console.log('thời hạn   renewBefore    gia hạn vào ngày   còn dự phòng');
const dong = (han, truoc, nhan) =&gt; {
  const luc = truoc == null ? (han * 2) / 3 : han - truoc;
  console.log(&#96;&#36;{(so(han) + ' ngày').padEnd(10)} &#36;{nhan.padEnd(14)} &#36;{so(luc).padEnd(18)} &#36;{so(han - luc)} ngày&#96;);
};
for (const han of [90, 64, 45]) dong(han, null, '(mặc định 2/3)');
const d = ngay(c.spec.duration), r = ngay(c.spec.renewBefore);
dong(d, r, &#96;&#36;{so(r)} ngày&#96;);
console.log('(dòng cuối đọc từ cert-noi-bo.yaml)');

console.log('&#92;nCron cũ viết cứng "cứ 60 ngày gia hạn một lần":');
for (const han of [90, 64, 45]) console.log(&#96;  chứng chỉ &#36;{han} ngày → &#36;{han &gt; 60 ? &#96;kịp, dư &#36;{han - 60} ngày&#96; : &#96;HẾT HẠN &#36;{60 - han} ngày trước khi cron chạy&#96;}&#96;);

// Giới hạn "đúng cùng một bộ tên" của Let's Encrypt: 5 lần / 7 ngày, hồi 1 lượt mỗi 34 giờ
console.log('&#92;nMÔ PHỎNG giới hạn cấp trùng — quy tắc theo letsencrypt.org/docs/rate-limits/');
console.log('Kịch bản: CI cứ 2 giờ lại xoá Secret rồi xin lại đúng một bộ tên');
let luot = 5, truoc = 0, duoc = 0, tuChoi = 0, lanDau = null;
for (let gio = 0; gio &lt;= 48; gio += 2) {
  luot = Math.min(5, luot + (gio - truoc) / 34); truoc = gio;
  if (luot &gt;= 1) { luot -= 1; duoc++; } else { tuChoi++; lanDau ??= gio; }
}
console.log(&#96;  sau 48 giờ: được cấp &#36;{duoc} lần, bị từ chối &#36;{tuChoi} lần; lần từ chối đầu ở giờ thứ &#36;{lanDau}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-3-ingress/05-gia-han.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải cert-manager thật) — quy tắc theo cert-manager.io/docs/usage/certificate/
Bỏ qua: thử lại khi lỗi, cửa sổ gia hạn, đồng hồ lệch. Ngày 0 = ngày được cấp.

thời hạn   renewBefore    gia hạn vào ngày   còn dự phòng
90 ngày    (mặc định 2/3) 60                 30 ngày
64 ngày    (mặc định 2/3) 42,7               21,3 ngày
45 ngày    (mặc định 2/3) 30                 15 ngày
90 ngày    30 ngày        60                 30 ngày
(dòng cuối đọc từ cert-noi-bo.yaml)

Cron cũ viết cứng "cứ 60 ngày gia hạn một lần":
  chứng chỉ 90 ngày → kịp, dư 30 ngày
  chứng chỉ 64 ngày → kịp, dư 4 ngày
  chứng chỉ 45 ngày → HẾT HẠN 15 ngày trước khi cron chạy

MÔ PHỎNG giới hạn cấp trùng — quy tắc theo letsencrypt.org/docs/rate-limits/
Kịch bản: CI cứ 2 giờ lại xoá Secret rồi xin lại đúng một bộ tên
  sau 48 giờ: được cấp 6 lần, bị từ chối 19 lần; lần từ chối đầu ở giờ thứ 10</div>
<p>Bài học: đừng viết cứng "60 ngày gia hạn một lần" ở đâu cả, và đừng để script nào xoá Secret rồi xin lại liên tục. (Số 90 ngày ở <code>duration</code> là bạn <em>xin</em>; CA công khai có quyền cấp theo thời hạn của họ.)</p>

<h3>7. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Tạo các tệp YAML như trên trong <code>chay/k8s-3-3-ingress/</code>. Cần thêm <code>helm</code> (trình cài gói cho Kubernetes, học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>; ở đây chỉ dùng để cài). Tệp values ép controller chạy trên node control-plane — nơi duy nhất kind đã nối cổng ra máy bạn:</p>
<p>Tệp <code>chay/k8s-3-3-ingress/traefik-values.yaml</code>:</p>
<pre><code class="language-yaml">nodeSelector:
  kubernetes.io/hostname: labflow-control-plane
tolerations:
  - key: node-role.kubernetes.io/control-plane
    operator: Exists
    effect: NoSchedule
ports:
  web:
    hostPort: 80
  websecure:
    hostPort: 443
service:
  spec:
    type: ClusterIP
updateStrategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 1
    maxSurge: 0
ingressClass:
  enabled: true
  isDefaultClass: false
  name: traefik
providers:
  kubernetesIngress:
    strictPrefixMatching: true</code></pre>
<p><code>hostPort</code> mở cổng ngay trên node. Hai Pod không thể cùng giữ một cổng trên một node, nên chiến lược cập nhật phải tắt Pod cũ trước (<code>maxSurge: 0</code>). Đây là cấu hình cho laptop, không phải cho production.</p>
<p><strong>Bước 1 — cài controller và ứng dụng:</strong></p>
<pre><code class="language-bash">kubectl config current-context        # phải là kind-labflow
helm repo add traefik https://traefik.github.io/charts
helm repo update
helm install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml
kubectl -n traefik rollout status deploy/traefik
kubectl get ingressclass
kubectl apply -f chay/k8s-3-3-ingress/labflow-app.yaml
kubectl apply -f chay/k8s-3-3-ingress/labflow-ingress.yaml
kubectl -n bai-3-3 describe ingress labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout thành công; <code>get ingressclass</code> có dòng <code>traefik</code> với controller <code>traefik.io/ingress-controller</code>; <code>describe</code> liệt kê hai host cùng đường dẫn và địa chỉ Pod phía sau mỗi Service. Cột ADDRESS có thể trống vì ta không có LoadBalancer. <strong>Đạt khi:</strong> Pod Traefik READY 1/1 trên node <code>labflow-control-plane</code> (xem bằng <code>kubectl -n traefik get pods -o wide</code>).</p></div>
<p><strong>Bước 2 — Secret TLS tự ký rồi gọi thử.</strong> Vẫn đứng ở thư mục gốc dự án (bước 3 và 4 dùng đường dẫn tương đối <code>chay/…</code>). Chỉ các tệp khoá và chứng chỉ được đặt vào <code>~/hoc-tls</code>, ngoài dự án, để không commit nhầm:</p>
<pre><code class="language-bash">mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/tls.key -out ~/hoc-tls/tls.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test,DNS:api.labflow.test
kubectl -n bai-3-3 create secret tls labflow-tls --cert="$HOME/hoc-tls/tls.crt" --key="$HOME/hoc-tls/tls.key"
curl --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/
curl --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/api/info
curl -i --cacert ~/hoc-tls/tls.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/apixyz</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh curl đầu trả <code>web-labflow</code>, lệnh hai trả <code>api-labflow</code>, lệnh ba trả mã 404 do web (không phải API) trả. <strong>Đạt khi:</strong> cả ba đúng mà không cần cờ <code>-k</code>. Nếu curl báo lỗi chứng chỉ, chờ vài giây cho controller đọc Secret rồi thử lại, sau đó xem log: <code>kubectl -n traefik logs deploy/traefik</code>.</p></div>
<p><strong>Bước 3 — giao việc cho cert-manager</strong> (lệnh cài lấy từ trang Installation, bản v1.21.3):</p>
<pre><code class="language-bash">kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.21.3/cert-manager.yaml
kubectl -n cert-manager rollout status deploy/cert-manager-webhook
kubectl -n bai-3-3 delete secret labflow-tls
kubectl apply -f chay/k8s-3-3-ingress/cert-noi-bo.yaml
kubectl -n bai-3-3 wait --for=condition=Ready certificate/labflow-tls --timeout=120s
kubectl -n bai-3-3 get certificate,certificaterequest,secret
kubectl -n bai-3-3 get secret labflow-tls -o jsonpath='{.data.ca&#92;.crt}' | base64 -d &gt; ~/hoc-tls/ca.crt
curl --cacert ~/hoc-tls/ca.crt --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Certificate có READY là True; xuất hiện một CertificateRequest và Secret <code>labflow-tls</code> loại <code>kubernetes.io/tls</code>; curl với <code>ca.crt</code> mới trả <code>web-labflow</code>. Nếu apply báo lỗi webhook, đợi cert-manager sẵn sàng rồi apply lại. <strong>Đạt khi:</strong> bạn không tạo Secret bằng tay mà HTTPS vẫn chạy.</p></div>
<p><strong>Bước 4 — xoá Secret xem nó tự mọc lại, rồi dọn:</strong></p>
<pre><code class="language-bash">kubectl -n bai-3-3 delete secret labflow-tls
kubectl -n bai-3-3 get secret labflow-tls
kubectl delete -f chay/k8s-3-3-ingress/cert-noi-bo.yaml
kubectl delete namespace bai-3-3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> vài giây sau khi xoá, Secret xuất hiện lại với tuổi (AGE) rất nhỏ. <strong>Đạt khi:</strong> bạn giải thích được đây là vòng điều hoà của cert-manager. Giữ Traefik và cert-manager nếu muốn làm <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a>.</p></div>

<h3>8. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nhận và lưu Ingress, Secret, Certificate. Chúng chỉ là dữ liệu, chưa làm gì.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cert-manager (Pod cài thêm)</div><div class="lz-nsub">Theo dõi Certificate, ghi Secret.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ingress controller (Pod cài thêm)</div><div class="lz-nsub">Theo dõi Ingress, Service, EndpointSlice, Secret; tự cấu hình lại; nhận request thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime + plugin mạng (CNI)</div><div class="lz-nsub">Chạy các Pod trên. Nếu Pod khai hostPort (như Traefik trên kind của bài), việc nối cổng của node vào Pod do runtime và plugin CNI làm, ví dụ plugin portmap. Không phải kube-proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Lo Service: NodePort, và thường là đoạn từ LoadBalancer đi vào Pod controller.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Không phân giải tên công khai cho khách. Tên labflow.example.com là việc của DNS bên ngoài cụm.</div></div></div>
</div>

<h3>9. "Nếu… thì sao" và cây chẩn đoán</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Có kết nối được tới cổng 443 không?</span><span class="lz-d">Không ⇒ xem Pod controller, cách mở cổng ra ngoài, tường lửa.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Chứng chỉ nhận được là của ai?</span><span class="lz-d">Chứng chỉ mặc định ⇒ client không gửi đúng SNI, SAN của chứng chỉ thiếu tên đó, thiếu Secret hoặc Secret khác namespace. <code>curl -vk</code> cho thấy subject và issuer.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">404 của ai?</span><span class="lz-d">Của controller ⇒ host/path/ingressClassName không khớp. Của app ⇒ định tuyến đúng, app không có route đó.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">502 hoặc 503?</span><span class="lz-d">Xem tên và cổng backend, rồi EndpointSlice: có endpoint ready không, app có nghe đúng cổng không.</span></div>
</div>
<p><strong>Trên Traefik, kiểm SAN của chứng chỉ trước</strong>, rồi mới nhìn <code>tls.hosts</code>:</p>
<pre><code class="language-bash">kubectl -n bai-3-3 get secret labflow-tls -o jsonpath='{.data.tls&#92;.crt}' | base64 -d | openssl x509 -noout -ext subjectAltName</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài trên cụm — cần thấy:</strong> danh sách <code>DNS:…</code> có đúng tên bạn đang gọi. Chuyện "bỏ một tên khỏi <code>tls.hosts</code> thì tên đó nhận chứng chỉ mặc định" là hành vi của demo 04: trên Traefik, Secret vẫn có SAN <code>api.labflow.test</code> thì HTTPS cho tên đó vẫn chạy. Controller khác có thể dùng <code>tls.hosts</code> theo cách khác. Vẫn nên khai <code>tls.hosts</code> đủ: khi dùng annotation, cert-manager lấy danh sách này làm tên trong chứng chỉ.</p></div><p>Chứng chỉ không về? Đi theo đúng chuỗi, từ trên xuống, theo trang troubleshooting của cert-manager:</p>
<pre><code class="language-bash">kubectl -n bai-3-3 describe certificate labflow-tls
kubectl -n bai-3-3 get certificaterequest
kubectl describe clusterissuer labflow-ca-issuer
kubectl -n bai-3-3 get order,challenge          # chỉ có khi dùng ACME</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> phần Conditions và Events nói vì sao chưa Ready (ví dụ không tìm thấy Issuer). Với CA nội bộ thì không có Order hay Challenge. <strong>Đạt khi:</strong> sửa thử <code>issuerRef.name</code> thành tên sai và tìm được lý do trong <code>describe</code>.</p></div>
<ul>
<li><strong>Nếu HTTP-01 mãi pending?</strong> Kiểm DNS đã trỏ đúng chưa, cổng 80 có vào được từ internet không, có luật chuyển hướng hay tường lửa nào chặn đường dẫn thử thách không.</li>
<li><strong>Nếu hai Ingress cùng khai một host?</strong> Khác path: nhiều controller gộp lại (cách chia theo namespace ở mục 3), nhưng phải thử. Trùng cả host lẫn path: kết quả tuỳ controller, đừng dựa vào nó.</li>
<li><strong>Nếu muốn HTTP tự chuyển sang HTTPS?</strong> Chuẩn Ingress không có trường cho việc này; cấu hình theo controller, rồi thử bằng <code>curl -I</code>. Có khối <code>tls</code> không có nghĩa cổng 80 đã đóng.</li>
<li><strong>Nếu app xử lý rất lâu?</strong> Controller và mọi proxy phía trước đều có hạn chờ riêng. cuongthai.com đã gặp: Cloudflare cắt request quá khoảng 100–125 giây (lỗi 524), nên việc AI chạy lâu phải stream hoặc chạy nền. Đổi sang Ingress không xoá được giới hạn đó.</li>
</ul>

<h3>10. Góc kẻ xấu</h3>
<table>
<thead><tr><th>Cách lợi dụng</th><th>Phòng</th></tr></thead>
<tbody>
<tr><td>Tấn công controller đã cũ, vì nó phơi ra internet (như CVE-2025-1974)</td><td>Chỉ dùng controller còn được bảo trì; theo dõi thông báo bảo mật; vá nhanh</td></tr>
<tr><td>Ai đọc được Secret thì lấy khoá TLS và giả làm website</td><td>Giới hạn quyền <code>get secrets</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a>); không commit khoá vào Git</td></tr>
<tr><td>Người có quyền tạo Ingress ở namespace khác khai trùng host của bạn để hút request</td><td>Quyền tạo Ingress chỉ cho người cần; dùng chính sách admission chặn trùng host</td></tr>
<tr><td>Gọi thẳng vào địa chỉ cửa vào với header Host tuỳ ý để dò dịch vụ nội bộ</td><td>Không đưa trang quản trị ra Ingress công khai; app không tin Host mù quáng (<a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Host là đầu vào của client</a>)</td></tr>
<tr><td>Lộ khoá API DNS dùng cho DNS-01</td><td>Cấp khoá quyền tối thiểu, chỉ đúng vùng DNS cần</td></tr>
</tbody>
</table>

<h3>11. cuongthai.com: khi nào một VPS với nginx vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com đang chạy Cloudflare → nginx → Docker Compose trên một VPS. Việc "tên này, đường dẫn này đi container nào" do nginx lo, đúng vai của Ingress. <strong>Một VPS, ít dịch vụ, ít khi đổi định tuyến thì cấu hình nginx là đủ</strong>, và ít bộ phận phải vá hơn.</p></div>
<p>Ingress đáng dùng khi bạn đã có cụm vì lý do khác (nhiều node, nhiều đội, nhiều dịch vụ) và muốn mỗi đội tự khai đường vào của mình trong Git, không sửa chung một tệp nginx.</p>
<p>Cũng nên rõ Ingress <em>không</em> cứu được gì. Sự cố 02/07/2026 (bản build cũ thiếu route <code>/api/v1/gifs</code> nên trả 404): Ingress vẫn chuyển đúng request tới một app thiếu route, vì vậy smoke-test sau deploy vẫn cần. Sự cố 18/08/2026 (ảnh dựng nhầm, API chết 502 khoảng bảy phút): trên Kubernetes thứ giữ bản cũ phục vụ là <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">cập nhật dần</a> cùng với readiness probe (phép hỏi "đã sẵn sàng chưa") khiến Pod mới hỏng không bao giờ Ready, không phải Ingress.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội nền tảng cài và vá controller, cert-manager; đội ứng dụng chỉ viết Ingress trong repo của mình và qua review.</li>
<li>Mỗi môi trường một tên miền và một namespace (hoặc một cụm) riêng; staging dùng issuer staging, production dùng issuer thật.</li>
<li>Deploy qua CI hoặc GitOps, không <code>kubectl apply</code> tay lên production.</li>
<li>Giám sát ngày hết hạn chứng chỉ và tỉ lệ 5xx tại cửa vào; cảnh báo nếu chứng chỉ không được gia hạn đúng lịch. Tự động hoá không có cảnh báo vẫn hỏng trong im lặng.</li>
<li>Có kế hoạch chuyển khỏi ingress-nginx: kiểm kê annotation đang dùng (chúng không tự chuyển sang controller khác), thử định tuyến trên staging, rồi mới đổi.</li>
<li>Dự án outsourcing: controller thường do khách chọn sẵn (kể cả loại của nhà cloud). Việc đầu tiên là chạy <code>kubectl get ingressclass</code> và đọc tài liệu đúng controller đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) Service và Ingress khác gì?</strong> Mẫu: "Service là địa chỉ cố định trước một nhóm Pod, làm việc theo kết nối. Ingress là luật HTTP theo host và path đưa request từ ngoài vào các Service, cần controller thực thi." <em>Đào sâu:</em> vì sao không cho mỗi Service một LoadBalancer? (tốn tiền, nhiều địa chỉ, quản chứng chỉ rải rác). <em>Lỗi hay gặp:</em> nói Ingress là một loại Service.</p>
<p><strong>(Fresher) Tạo Ingress rồi mà không vào được, bạn làm gì?</strong> Mẫu: "Kiểm có controller và đúng ingressClassName chưa, rồi host/path, rồi Service và EndpointSlice, rồi DNS và cổng ngoài." <em>Đào sâu:</em> phân biệt 404 của controller và của app thế nào? (đọc nội dung, header, log hai bên). <em>Lỗi:</em> xoá đi apply lại mà không đọc events và log.</p>
<p><strong>(1–2 năm) TLS kết thúc ở đâu, app Express cần chú ý gì?</strong> Mẫu: "Ở controller; tới Pod thường là HTTP, nên đặt trust proxy để đúng giao thức và IP khách." <em>Đào sâu:</em> vì sao không nên <code>trust proxy</code> = true bừa? (khi đó Express lấy giá trị ngoài cùng bên trái của X-Forwarded-For làm IP khách; client giả được nếu proxy không xoá/ghi đè header client gửi, hoặc có đường đi thẳng tới app không qua proxy; hãy đặt đúng số lớp hoặc dải IP tin cậy). <em>Lỗi:</em> tưởng HTTPS ở ngoài thì bên trong cũng mã hoá.</p>
<p><strong>(3+ năm) Chuyển hàng trăm Ingress khỏi ingress-nginx thế nào để không đứt?</strong> Mẫu: "Kiểm kê annotation và hành vi ngầm; chạy controller mới song song với IngressClass riêng; thử bằng cách trỏ thẳng vào địa chỉ mới; chuyển từng host qua DNS; giữ đường lùi." <em>Đào sâu:</em> vì sao không đổi tại chỗ? (cùng YAML, khác hành vi so path, timeout, chuyển hướng). <em>Lỗi:</em> chỉ nói "đổi ingressClassName".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống: bạn cùng nhóm sửa luật <code>/api</code> thành <code>Exact</code> trong <code>labflow-ingress.yaml</code>. Đoán trước <code>/api</code> và <code>/api/info</code> đi đâu, rồi chạy <code>node chay/k8s-3-3-ingress/02-dinh-tuyen.mjs</code>. Xong thì trả lại <code>Prefix</code>.</li>
<li>Xoá dòng <code>- api.labflow.test</code> trong <code>tls.hosts</code>, chạy <code>node chay/k8s-3-3-ingress/04-cong-vao.mjs</code>, xem request số 3 và giải thích. Đây là hành vi của <em>demo</em> (nó dựng SAN và chọn chứng chỉ từ <code>tls.hosts</code>); trên Traefik, Secret còn SAN <code>api.labflow.test</code> thì HTTPS vẫn chạy, nên phải kiểm SAN của chứng chỉ trước (mục 9). Trả lại tệp.</li>
<li>Đổi <code>renewBefore</code> trong <code>cert-noi-bo.yaml</code> thành <code>1440h</code>, chạy <code>node chay/k8s-3-3-ingress/05-gia-han.mjs</code>. Trả lại tệp.</li>
<li>Nếu có cụm kind: làm mục 7, bước 1–3.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1: <code>/api</code> vẫn tới <code>labflow-api</code> nhưng <code>/api/info</code> rơi sang <code>labflow-web</code>; bước 2: request 3 thành <code>LỖI TLS DEPTH_ZERO_SELF_SIGNED_CERT</code>; bước 3: dòng đọc từ YAML đổi thành gia hạn ngày 30, còn dự phòng 60 ngày.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ingress (luật lối vào)</span><span class="v">Đối tượng ghi host, path, Service đích và TLS.</span></div>
<div class="kv"><span class="k">Ingress controller (bộ điều khiển lối vào)</span><span class="v">Chương trình đọc Ingress và nhận request thật.</span></div>
<div class="kv"><span class="k">IngressClass (loại lối vào)</span><span class="v">Nói controller nào phụ trách một Ingress.</span></div>
<div class="kv"><span class="k">pathType (kiểu so đường dẫn)</span><span class="v">Exact, Prefix hoặc ImplementationSpecific.</span></div>
<div class="kv"><span class="k">TLS termination (kết thúc TLS)</span><span class="v">Nơi HTTPS được giải mã.</span></div>
<div class="kv"><span class="k">SNI (tên máy chủ lúc bắt tay)</span><span class="v">Giúp một cổng 443 chọn đúng chứng chỉ.</span></div>
<div class="kv"><span class="k">ClusterIssuer (nơi cấp cho cả cụm)</span><span class="v">Cách cert-manager xin chứng chỉ.</span></div>
<div class="kv"><span class="k">ACME challenge (thử thách chứng minh quyền)</span><span class="v">HTTP-01 hoặc DNS-01 để chứng minh bạn làm chủ tên miền.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ingress chỉ là luật; không có controller thì không gì xảy ra.</li>
<li>Ingress NGINX đã ngừng bảo trì từ 03/2026, còn Ingress API vẫn ổn định nhưng đóng băng.</li>
<li><code>Prefix</code> so theo từng đoạn, path dài nhất thắng, nhưng phải kiểm hành vi thật của controller bạn dùng.</li>
<li>TLS kết thúc ở controller; chứng chỉ và khoá nằm trong Secret <code>kubernetes.io/tls</code> cùng namespace.</li>
<li>cert-manager biến việc xin và gia hạn thành trạng thái mong muốn; thử bằng staging và vẫn phải giám sát.</li>
<li>Một VPS với nginx vẫn là lựa chọn đúng khi hệ thống còn nhỏ.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Ingress</span><span class="lc-sub">Quy tắc pathType, host, TLS và bảng ví dụ so khớp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX Retirement</span><span class="lc-sub">Thông báo ngừng bảo trì và các hướng chuyển.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/03/24/ingress-nginx-cve-2025-1974/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">CVE-2025-1974</span><span class="lc-sub">Lỗ hổng nghiêm trọng của ingress-nginx và cách xử lý.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">cert-manager — tài liệu</span><span class="lc-sub">Cài đặt, Issuer, Certificate, Ingress và gỡ lỗi.</span></span>
</a>
<a class="link-card" href="https://letsencrypt.org/docs/rate-limits/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Let's Encrypt — giới hạn</span><span class="lc-sub">Đọc trước khi chạm vào môi trường thật.</span></span>
</a>
<a class="link-card" href="https://doc.traefik.io/traefik/reference/install-configuration/providers/kubernetes/kubernetes-ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Traefik — Kubernetes Ingress provider</span><span class="lc-sub">Các tuỳ chọn, trong đó có strictPrefixMatching.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Gateway API|||3.4 — Gateway API",
      slug: "k8s-3-4-gateway",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết Gateway và HTTPRoute, chia lưu lượng, đọc trạng thái route, dùng ReferenceGrant và quyết định có nên chuyển khỏi Ingress ngay không.",
      content: `${SL('k8s-03-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Gateway API</span>
<h2>Gateway API splits the front door into three documents, each with one owner</h2>
<p class="lead">Lesson 3.3 gave you one Ingress file. But sending 10% of visitors to a new version, redirecting HTTP to HTTPS, or letting two teams share one entrance has no place in an Ingress. After this lesson you can write a Gateway and an HTTPRoute, read the status when a route is refused, and answer “should this project move now?”.</p>
<p>The cluster part needs the kind cluster <code>labflow</code> from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> and the Traefik install from <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>. Without a cluster you can still learn: the five demos only need Node 22 or newer and the <code>js-yaml</code> library.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 — the four kinds of location</a>: when several rules match, a web server follows a fixed precedence order; the rule written first does not simply win. The idea still holds here with a different rule set. Hosts, paths and TLS Secrets you practised in lesson 3.3.</p></div>

<p><strong>Preparing the demos.</strong> Stand in your project root (<code>~/labflow-k8s</code> in lesson 3.3), create the folder and copy the files printed in this lesson under exactly these names:</p>
<pre><code class="language-bash">cd ~/labflow-k8s
npm install js-yaml@4
mkdir -p chay/k8s-3-4-gateway</code></pre>
<p>That is six YAML files for the cluster and demos (<code>app.yaml</code>, <code>gateway.yaml</code>, <code>routes.yaml</code>, <code>baocao.yaml</code>, <code>referencegrant.yaml</code>, <code>ingress-cu.yaml</code>), one values file (<code>traefik-gateway-values.yaml</code>) and six <code>.mjs</code> files. Demo 01 reads all seven YAML files, so copy them all first. Program messages are in Vietnamese; the text after each output explains it. In names, “cong” means gateway/entrance, “baocao” means reports and “cho-phep-vao” means “allowed in”.</p>

<h3>1. What an Ingress has no room for</h3>
<p>An Ingress can say only three things: host, path and destination Service (plus a TLS block). Everything else goes into <strong>annotations</strong> (free-text notes attached to an object). Each controller names them its own way. Change controller and those lines stop working, and the API server reports nothing.</p>
<p>The Kubernetes Ingress documentation states that the Ingress API is <strong>frozen</strong> (no new features) and that the project recommends <strong>Gateway API</strong>. Frozen is not removed: Ingress is still a stable API and still works.</p>
<table>
<thead><tr><th>You want</th><th>With Ingress</th><th>With Gateway API</th></tr></thead>
<tbody>
<tr><td>90% old version, 10% new</td><td>Annotation or vendor feature</td><td>The <code>weight</code> field</td></tr>
<tr><td>Pick a backend by header</td><td>Annotation or vendor feature</td><td><code>matches[].headers</code></td></tr>
<tr><td>Redirect HTTP to HTTPS</td><td>Annotation or controller config</td><td>The <code>RequestRedirect</code> filter</td></tr>
<tr><td>Point at a Service in another namespace</td><td>Not possible</td><td>Possible, if the other side permits it</td></tr>
<tr><td>Separate platform and app permissions</td><td>One object holds TLS and routes</td><td>Separate objects</td></tr>
</tbody>
</table>

<h3>2. Three objects, three owners</h3>
<p><strong>Analogy:</strong> an office building. <strong>GatewayClass</strong> is the <em>security company</em> the building hired. A <strong>Gateway</strong> is <em>one concrete door</em>: which port, which certificate, which companies may hang a sign there. An <strong>HTTPRoute</strong> is the <em>direction sign</em> each company writes for itself.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GatewayClass · infrastructure provider</span><span class="lz-v">Which controller implements it. Cluster-wide.</span></div>
<div class="lz-layer"><span class="lz-k">Gateway · cluster operator</span><span class="lz-v">Listeners: protocol, port, TLS, and which namespaces may attach routes.</span></div>
<div class="lz-layer"><span class="lz-k">HTTPRoute · application developer</span><span class="lz-v">Hostnames, match conditions, filters, destination Services and weights.</span></div>
<div class="lz-layer"><span class="lz-k">Service → Pod</span><span class="lz-v">Unchanged from lesson 3.1.</span></div>
</div>
<p>The project calls this a <em>role-oriented</em> design. In a student team one person may hold all three roles. In a company they are usually three different permission groups.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Visitor</span><span class="lz-t">https://labflow.test/api/info</span><span class="lz-d">Connects to port 443.</span></div>
<div class="lz-step"><span class="lz-k">2 · Listener</span><span class="lz-t">Gateway cua-vao, listener https</span><span class="lz-d">Terminates TLS using the Secret named in certificateRefs.</span></div>
<div class="lz-step"><span class="lz-k">3 · HTTPRoute</span><span class="lz-t">Pick the best matching rule</span><span class="lz-d">Among the routes this listener accepted.</span></div>
<div class="lz-step"><span class="lz-k">4 · Filters and weights</span><span class="lz-t">Edit headers, choose a backend</span><span class="lz-d">Then send to a Pod of that Service.</span></div>
</div>

<h3>3. It is not built in: CRDs, release channels, controller</h3>
<p>Gateway API is shipped as <strong>CRDs</strong> (Custom Resource Definitions: new object kinds loaded into the API server, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">lesson 12.1</a>). You need <em>two</em> things: the CRDs so the API server understands the objects, and a controller to do the real work.</p>
<ul>
<li>The latest release at writing time (8 December 2026) is <strong>v1.7.0</strong>.</li>
<li>The <strong>Standard channel</strong> is the recommended default. The <strong>Experimental channel</strong> adds new fields and alpha resources and may break at any time.</li>
<li>GatewayClass, Gateway, HTTPRoute, GRPCRoute and ReferenceGrant are stable (GA) and use <code>gateway.networking.k8s.io/v1</code>.</li>
<li>Each feature has a conformance level: <strong>Core</strong> (a controller must support it), <strong>Extended</strong> (may or may not), <strong>Implementation-specific</strong> (vendor’s own).</li>
<li>The Implementations page lists many conformant controllers, for example Cilium, Envoy Gateway, Istio, Kgateway, NGINX Gateway Fabric, Traefik Proxy and Google Kubernetes Engine. This lesson ranks none of them; it uses Traefik because you installed it in lesson 3.3.</li>
</ul>
<p><strong>What a GatewayClass looks like.</strong> This lesson has no file for it, because the Traefik chart creates it when Gateway API is enabled. Trimmed down, it is this:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: traefik
spec:
  controllerName: traefik.io/gateway-controller</code></pre>
<p><code>metadata.name</code> is the name a Gateway points to with <code>gatewayClassName</code>. <code>spec.controllerName</code> says which controller must serve this class. A GatewayClass belongs to no namespace. <strong>The chart already creates it, so you do not need to apply this block</strong>; after step 1 of section 10, see the real one with <code>kubectl get gatewayclass traefik -o yaml</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — installing the CRDs and thinking you are done.</strong> With only the CRDs, applying a Gateway succeeds and is stored, but nobody opens a port. Without the CRDs, apply says the kind is unknown. Check both: <code>kubectl get gatewayclass</code> must show a class accepted by a controller.</p></div>

<h3>4. Building LabFlow: application, door, routes</h3>
<p>Three namespaces play three teams: <code>bai-3-4-cong</code> (platform team, owns the door), <code>bai-3-4</code> (application team), <code>bai-3-4-baocao</code> (reporting team). The app is a web plus <strong>two API versions</strong>, v1 and v2, all on <code>busybox:1.36</code>. Note the label <code>cho-phep-vao: "co"</code> on the application namespace.</p>
<p>File <code>chay/k8s-3-4-gateway/app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4
  labels:
    cho-phep-vao: "co"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-v1
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api-v1
  template:
    metadata:
      labels:
        app: labflow-api-v1
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-v1
  namespace: bai-3-4
spec:
  selector:
    app: labflow-api-v1
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-v2
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api-v2
  template:
    metadata:
      labels:
        app: labflow-api-v2
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v2 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-v2
  namespace: bai-3-4
spec:
  selector:
    app: labflow-api-v2
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>The door, written by the platform team. File <code>chay/k8s-3-4-gateway/gateway.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4-cong
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: cua-vao
  namespace: bai-3-4-cong
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes:
        namespaces:
          from: Same
    - name: https
      protocol: HTTPS
      port: 8443
      tls:
        mode: Terminate
        certificateRefs:
          - name: labflow-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              cho-phep-vao: "co"</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">gatewayClassName: traefik</div><div class="lz-nsub">Hands this door to the GatewayClass named traefik.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">listener web, port 8000</div><div class="lz-nsub">HTTP. Accepts routes from its own namespace only (from: Same, also the default). Used for the redirect to HTTPS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">listener https, port 8443</div><div class="lz-nsub">TLS ends here (Terminate). Accepts routes from namespaces labelled cho-phep-vao.</div></div></div>
</div>
<div class="callout warn"><p><strong>Why not 80 and 443?</strong> With Traefik, the listener port must match a port Traefik itself listens on inside the Pod. In the values of chart 43.1.0 those are 8000 (web) and 8443 (websecure); 80 and 443 are the exposed ports. Other controllers may differ, so read their documentation.</p></div>
<h4>Certificates: cert-manager instead of a hand-made Secret</h4>
<p>In section 10 you create a self-signed Secret with <code>openssl</code> so the lesson runs without further dependencies. For anything long-lived, reuse cert-manager from <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>: the <code>cert-manager.io/cluster-issuer</code> annotation moves from the Ingress to the <strong>Gateway</strong>. Four things are required:</p>
<ul>
<li><strong>Enable Gateway API support in cert-manager</strong>; it is off by default. With Helm, set <code>config.gatewayAPI.enabled: true</code>. Lesson 3.3 installed from a manifest file, so add the <code>--enable-gateway-api</code> flag to the controller (command below). The Gateway API CRDs must exist before cert-manager starts; if you install them later, restart it.</li>
<li><strong>The HTTPS listener must have a <code>hostname</code></strong>. cert-manager uses it as the name in the certificate; a listener without one is skipped. The <code>https</code> listener in the <code>gateway.yaml</code> above <em>does not have it yet</em>.</li>
<li>The listener uses <code>tls.mode: Terminate</code>.</li>
<li><code>certificateRefs</code> names a Secret <em>in the Gateway’s own namespace</em>. cert-manager creates the Certificate and a Secret with exactly that name (<code>labflow-tls</code>); you no longer create it by hand.</li>
</ul>
<pre><code class="language-bash">kubectl -n cert-manager patch deployment cert-manager --type=json -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--enable-gateway-api"}]'
kubectl -n cert-manager rollout status deploy/cert-manager</code></pre>
<p>The <code>gateway.yaml</code> that hands the certificate to cert-manager (annotation and <code>hostname</code> added):</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: cua-vao
  namespace: bai-3-4-cong
  annotations:
    cert-manager.io/cluster-issuer: labflow-ca-issuer
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes:
        namespaces:
          from: Same
    - name: https
      protocol: HTTPS
      port: 8443
      hostname: labflow.test
      tls:
        mode: Terminate
        certificateRefs:
          - name: labflow-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              cho-phep-vao: "co"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster).</strong> You need the ClusterIssuer <code>labflow-ca-issuer</code> from lesson 3.3 and the CRDs from section 10, step 1. In step 2, apply this version and skip the <code>openssl</code> and <code>create secret</code> commands (if you already created the Secret by hand, delete it first). <strong>Done when:</strong> <code>kubectl -n bai-3-4-cong get certificate labflow-tls</code> shows READY True. <code>curl</code> must then trust the CA from lesson 3.3 instead of <code>gw.crt</code>: use the Secret’s <code>ca.crt</code> field as the file for <code>--cacert</code>. With a <code>hostname</code> set, this listener accepts only <code>labflow.test</code>; another name needs another listener.</p></div>
<p>The direction signs. File <code>chay/k8s-3-4-gateway/routes.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: chuyen-sang-https
  namespace: bai-3-4-cong
spec:
  parentRefs:
    - name: cua-vao
      sectionName: web
  rules:
    - filters:
        - type: RequestRedirect
          requestRedirect:
            scheme: https
            port: 8443
            statusCode: 301
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: labflow-web
          port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      filters:
        - type: RequestHeaderModifier
          requestHeaderModifier:
            set:
              - name: x-qua-cong
                value: gateway
      backendRefs:
        - name: labflow-api-v1
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 80
          weight: 10
    - matches:
        - path:
            type: PathPrefix
            value: /api
          headers:
            - name: x-ban-thu
              value: "v2"
      backendRefs:
        - name: labflow-api-v2
          port: 80</code></pre>
<ul>
<li><code>parentRefs</code> says which Gateway the route wants to attach to; <code>sectionName</code> picks the listener.</li>
<li><code>chuyen-sang-https</code> (redirect to https) has no backend: the filter answers 301 directly. <code>port: 8443</code> is there because your kind cluster exposes HTTPS on 8443.</li>
<li>With no <code>matches</code>, the default is the prefix <code>/</code>, which matches every request.</li>
<li>Route <code>labflow-api</code> has two rules with the same path <code>/api</code>; the second also requires header <code>x-ban-thu: v2</code> (“ban thu” means trial version).</li>
</ul>
<p>Last, the reporting team: their Service lives in their own namespace and your route points into it. File <code>chay/k8s-3-4-gateway/baocao.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4-baocao
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bao-cao
  namespace: bai-3-4-baocao
spec:
  replicas: 1
  selector:
    matchLabels:
      app: bao-cao
  template:
    metadata:
      labels:
        app: bao-cao
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo trang-bao-cao &gt; /www/bao-cao &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: bao-cao
  namespace: bai-3-4-baocao
spec:
  selector:
    app: bao-cao
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: bao-cao
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /bao-cao
      backendRefs:
        - name: bao-cao
          namespace: bai-3-4-baocao
          port: 80</code></pre>
<p>The reporting team’s permission slip, placed in <em>their namespace</em>. File <code>chay/k8s-3-4-gateway/referencegrant.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: ReferenceGrant
metadata:
  name: cho-route-labflow
  namespace: bai-3-4-baocao
spec:
  from:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      namespace: bai-3-4
  to:
    - group: ""
      kind: Service
      name: bao-cao</code></pre>
<p>Two more files. <code>chay/k8s-3-4-gateway/traefik-gateway-values.yaml</code> turns on Gateway API in Traefik and turns off the chart’s sample Gateway, since we write our own:</p>
<pre><code class="language-yaml">providers:
  kubernetesGateway:
    enabled: true
gateway:
  enabled: false</code></pre>
<p>And <code>chay/k8s-3-4-gateway/ingress-cu.yaml</code> is the lesson 3.3 Ingress with two annotations added, for the migration in section 8:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
  annotations:
    cert-manager.io/cluster-issuer: labflow-ca-issuer
    traefik.ingress.kubernetes.io/router.middlewares: bai-3-3-gioi-han@kubernetescrd
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p>The rules shared by the demos. File <code>chay/k8s-3-4-gateway/mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (...tep) =&gt; tep.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
export const loai = (ds, kind) =&gt; ds.filter((d) =&gt; d.kind === kind);

export function hostKhop(a, b) {
  if (!a || !b || a === b) return true;
  const duoi = (h) =&gt; h.slice(1);
  if (a.startsWith('*.') &amp;&amp; b.startsWith('*.')) return duoi(a).endsWith(duoi(b)) || duoi(b).endsWith(duoi(a));
  if (a.startsWith('*.')) return b.endsWith(duoi(a)) &amp;&amp; b.length &gt; duoi(a).length;
  if (b.startsWith('*.')) return hostKhop(b, a);
  return false;
}

// Accepted status of one HTTPRoute for parentRefs[0]
export function gan(ds, route) {
  const cha = route.spec.parentRefs[0];
  const nsRoute = route.metadata.namespace;
  const nsCong = cha.namespace ?? nsRoute;
  const cong = loai(ds, 'Gateway').find((g) =&gt; g.metadata.name === cha.name &amp;&amp; g.metadata.namespace === nsCong);
  let nghe = (cong?.spec.listeners ?? []).filter((l) =&gt; !cha.sectionName || l.name === cha.sectionName);
  if (!nghe.length) return { ok: false, lyDo: 'NoMatchingParent', nghe: [] };
  const nhan = loai(ds, 'Namespace').find((n) =&gt; n.metadata.name === nsRoute)?.metadata.labels ?? {};
  nghe = nghe.filter((l) =&gt; {
    const n = l.allowedRoutes?.namespaces ?? {};
    const from = n.from ?? 'Same';
    if (from === 'All') return true;
    if (from === 'Same') return nsRoute === nsCong;
    return Object.entries(n.selector.matchLabels).every(([k, v]) =&gt; nhan[k] === v);
  });
  if (!nghe.length) return { ok: false, lyDo: 'NotAllowedByListeners', nghe: [] };
  const ten = route.spec.hostnames ?? [undefined];
  nghe = nghe.filter((l) =&gt; ten.some((h) =&gt; hostKhop(l.hostname, h)));
  if (!nghe.length) return { ok: false, lyDo: 'NoMatchingListenerHostname', nghe: [] };
  return { ok: true, lyDo: 'Accepted', nghe: nghe.map((l) =&gt; l.name) };
}

export function kiemRef(ds, route, ref) {
  const nsRoute = route.metadata.namespace;
  const ns = ref.namespace ?? nsRoute;
  if (ns !== nsRoute) {
    const duocPhep = loai(ds, 'ReferenceGrant').some((g) =&gt; g.metadata.namespace === ns
      &amp;&amp; g.spec.from.some((f) =&gt; f.kind === 'HTTPRoute' &amp;&amp; f.namespace === nsRoute)
      &amp;&amp; g.spec.to.some((t) =&gt; t.kind === 'Service' &amp;&amp; (!t.name || t.name === ref.name)));
    if (!duocPhep) return 'RefNotPermitted';
  }
  const co = loai(ds, 'Service').some((s) =&gt; s.metadata.namespace === ns &amp;&amp; s.metadata.name === ref.name);
  return co ? 'ResolvedRefs' : 'BackendNotFound';
}

function khopLuat(m, url, headers) {
  const p = { type: 'PathPrefix', value: '/', ...m.path };
  const manh = (s) =&gt; s.split('/').filter(Boolean);
  const khopPath = p.type === 'Exact' ? p.value === url : manh(p.value).every((x, i) =&gt; manh(url)[i] === x);
  return khopPath &amp;&amp; (m.headers ?? []).every((h) =&gt; headers[h.name.toLowerCase()] === h.value);
}

// hostname specificity: precise name &gt; wildcard (longer wins) &gt; none
const diemHost = (route, host) =&gt; Math.max(0, ...(route.spec.hostnames ?? [])
  .filter((h) =&gt; hostKhop(h, host)).map((h) =&gt; (h.startsWith('*.') ? h.length : 1000 + h.length)));

export function chon(ds, { cong, host, url, headers = {} }) {
  const ung = [];
  for (const route of loai(ds, 'HTTPRoute')) {
    const g = gan(ds, route);
    if (!g.ok || !g.nghe.includes(cong)) continue;
    if (route.spec.hostnames &amp;&amp; !route.spec.hostnames.some((h) =&gt; hostKhop(h, host))) continue;
    (route.spec.rules ?? []).forEach((luat, thuTu) =&gt; {
      for (const m of luat.matches ?? [{}]) {
        if (!khopLuat(m, url, headers)) continue;
        ung.push({ route, luat, thuTu, ten: &#96;&#36;{route.metadata.namespace}/&#36;{route.metadata.name}&#96;,
          diem: [diemHost(route, host), m.path?.type === 'Exact' ? 1 : 0, (m.path?.value ?? '/').length, (m.headers ?? []).length] });
      }
    });
  }
  ung.sort((a, b) =&gt; {
    for (let i = 0; i &lt; a.diem.length; i++) if (a.diem[i] !== b.diem[i]) return b.diem[i] - a.diem[i];
    return a.ten.localeCompare(b.ten) || a.thuTu - b.thuTu;
  });
  return ung[0] ?? null;
}

export function traLoi(ds, yc) {
  const k = chon(ds, yc);
  if (!k) return '404';
  const chuyen = k.luat.filters?.find((f) =&gt; f.type === 'RequestRedirect')?.requestRedirect;
  if (chuyen) return &#96;&#36;{chuyen.statusCode} → &#36;{chuyen.scheme}://&#36;{yc.host}:&#36;{chuyen.port}&#36;{yc.url}&#96;;
  const refs = (k.luat.backendRefs ?? []).map((r) =&gt; ({ ...r, weight: r.weight ?? 1 }));
  const tong = refs.reduce((s, r) =&gt; s + r.weight, 0);
  if (!tong) return '500';
  return refs.map((r) =&gt; {
    const dich = kiemRef(ds, k.route, r) === 'ResolvedRefs' ? r.name : '500';
    return refs.length &gt; 1 ? &#96;&#36;{dich} &#36;{Math.round((100 * r.weight) / tong)}%&#96; : dich;
  }).join(' + ');
}</code></pre>
<p>Check the indentation first. File <code>chay/k8s-3-4-gateway/01-doc-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { doc } from './mo-phong.mjs';

for (const f of ['app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml', 'referencegrant.yaml', 'ingress-cu.yaml', 'traefik-gateway-values.yaml']) {
  const ds = doc(f);
  const ten = ds.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;values: &#36;{Object.keys(d).join(', ')}&#96;));
  console.log(&#96;&#36;{f}:&#92;n  &#36;{ten.join('&#92;n  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/01-doc-manifest.mjs</code></pre>
<div class="out">app.yaml:
  Namespace/bai-3-4
  Deployment/labflow-web
  Service/labflow-web
  Deployment/labflow-api-v1
  Service/labflow-api-v1
  Deployment/labflow-api-v2
  Service/labflow-api-v2
gateway.yaml:
  Namespace/bai-3-4-cong
  Gateway/cua-vao
routes.yaml:
  HTTPRoute/chuyen-sang-https
  HTTPRoute/labflow-web
  HTTPRoute/labflow-api
baocao.yaml:
  Namespace/bai-3-4-baocao
  Deployment/bao-cao
  Service/bao-cao
  HTTPRoute/bao-cao
referencegrant.yaml:
  ReferenceGrant/cho-route-labflow
ingress-cu.yaml:
  Ingress/labflow
traefik-gateway-values.yaml:
  values: providers, gateway</div>

<h3>5. Attaching a route: a two-way handshake</h3>
<p>A route <em>asks</em> to attach; the door must <em>agree</em>. The controller writes the result into the route’s <code>status</code>. Two conditions matter: <strong>Accepted</strong> (the door took the route) and <strong>ResolvedRefs</strong> (everything the route points at exists and is allowed).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Right Gateway and listener?</span><span class="lz-d">Wrong <code>sectionName</code> or <code>port</code> ⇒ NoMatchingParent. Wrong Gateway name or namespace ⇒ usually no status at all.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Namespace allowed?</span><span class="lz-d">Per allowedRoutes. No ⇒ NotAllowedByListeners.</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Do hostnames intersect?</span><span class="lz-d">No ⇒ NoMatchingListenerHostname.</span></div>
<div class="lz-step"><span class="lz-k">Backend</span><span class="lz-t">Does the Service exist and is it allowed?</span><span class="lz-d">No ⇒ BackendNotFound or RefNotPermitted (on ResolvedRefs).</span></div>
</div>
<p>Why do the two mistakes at gate 1 differ? Status is written by the controller of the parent Gateway. Point at the right Gateway but the wrong listener, and that controller sees the route and answers “no match”. Point at a Gateway that does not exist, and usually no controller considers the route its business, so nobody writes anything. <strong>Note: the lesson’s simulation merges these two cases</strong> into <code>NoMatchingParent</code>; it also ignores <code>parentRefs[].port</code>.</p>
<p><strong>What status looks like.</strong> The block below is <em>an illustration of the structure, not output</em> (some fields omitted), for <code>bao-cao</code> before the ReferenceGrant exists:</p>
<pre><code class="language-yaml"># illustration of the structure, not output
status:
  parents:
    - parentRef:
        name: cua-vao
        namespace: bai-3-4-cong
        sectionName: https
      controllerName: traefik.io/gateway-controller
      conditions:
        - type: Accepted
          status: "True"
          reason: Accepted
        - type: ResolvedRefs
          status: "False"
          reason: RefNotPermitted</code></pre>
<p>Read it top down: <code>parents[]</code> has one entry per parent; <code>parentRef</code> says which door is answering; each item of <code>conditions[]</code> has a <code>type</code> (the question), a <code>status</code> (True, False or Unknown) and a <code>reason</code> (why). Here the route was accepted but a reference was refused.</p>
<p>A Gateway has its own conditions too, in <code>status.conditions</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Accepted</span><span class="lz-t">The configuration is taken</span><span class="lz-d">The controller finds the Gateway valid enough to build configuration from. It says nothing about whether it was applied.</span></div>
<div class="lz-step"><span class="lz-k">Programmed</span><span class="lz-t">Pushed down to the forwarding layer</span><span class="lz-d">The controller has generated configuration for the part that actually forwards requests (the data plane), expected to be ready shortly.</span></div>
</div>
<p>Example: Accepted True with Programmed False means “the application form is fine but the door is not built yet”, so read the <code>reason</code>. Both True still does not prove a request works: routes and backends remain.</p>
<p><strong>ReferenceGrant</strong> is the rule that when an object is referred to from another namespace, <em>its owner</em> must agree. Like the next department’s storeroom: writing it in your own notebook does not let you in; they have to sign. A TLS Secret in another namespace follows the same rule.</p>
<p>File <code>chay/k8s-3-4-gateway/02-gan-route.mjs</code>:</p>
<pre><code class="language-javascript">import { doc, loai, gan, kiemRef } from './mo-phong.mjs';

const goc = doc('app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml');
const grant = doc('referencegrant.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute, ReferenceGrant)');
console.log('Bỏ qua: Secret TLS, GatewayClass, controller thật và việc ghi status vào API server.');

function bang(tieuDe, ds, chi) {
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  for (const r of loai(ds, 'HTTPRoute')) {
    if (chi &amp;&amp; !chi.includes(r.metadata.name)) continue;
    const g = gan(ds, r);
    const loi = (r.spec.rules ?? []).flatMap((l) =&gt; l.backendRefs ?? []).map((x) =&gt; kiemRef(ds, r, x)).find((x) =&gt; x !== 'ResolvedRefs');
    console.log(&#96;&#36;{r.metadata.name.padEnd(18)} Accepted=&#36;{g.ok ? 'True ' : &#96;False (&#36;{g.lyDo})&#96;}  ResolvedRefs=&#36;{loi ? &#96;False (&#36;{loi})&#96; : 'True'}&#96;);
  }
}
const sua = (fn) =&gt; { const b = structuredClone(goc); fn(b, (kind, ten) =&gt; b.find((d) =&gt; d.kind === kind &amp;&amp; d.metadata.name === ten)); return b; };

bang('Chưa apply referencegrant.yaml', goc);
bang('Đã apply referencegrant.yaml', [...goc, ...grant], ['bao-cao']);
bang('Gỡ nhãn cho-phep-vao khỏi namespace bai-3-4', sua((b, tim) =&gt; delete tim('Namespace', 'bai-3-4').metadata.labels), ['labflow-web', 'labflow-api']);
bang('Thêm hostname "*.labflow.test" cho listener https', sua((b, tim) =&gt; { tim('Gateway', 'cua-vao').spec.listeners[1].hostname = '*.labflow.test'; }), ['labflow-web']);
bang('Route trỏ sectionName: htps (gõ sai)', sua((b, tim) =&gt; { tim('HTTPRoute', 'labflow-web').spec.parentRefs[0].sectionName = 'htps'; }), ['labflow-web']);
bang('Gõ sai tên Service backend', sua((b, tim) =&gt; { tim('HTTPRoute', 'labflow-web').spec.rules[0].backendRefs[0].name = 'labflow-wed'; }), ['labflow-web']);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/02-gan-route.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute, ReferenceGrant)
Bỏ qua: Secret TLS, GatewayClass, controller thật và việc ghi status vào API server.

== Chưa apply referencegrant.yaml
chuyen-sang-https  Accepted=True   ResolvedRefs=True
labflow-web        Accepted=True   ResolvedRefs=True
labflow-api        Accepted=True   ResolvedRefs=True
bao-cao            Accepted=True   ResolvedRefs=False (RefNotPermitted)

== Đã apply referencegrant.yaml
bao-cao            Accepted=True   ResolvedRefs=True

== Gỡ nhãn cho-phep-vao khỏi namespace bai-3-4
labflow-web        Accepted=False (NotAllowedByListeners)  ResolvedRefs=True
labflow-api        Accepted=False (NotAllowedByListeners)  ResolvedRefs=True

== Thêm hostname "*.labflow.test" cho listener https
labflow-web        Accepted=False (NoMatchingListenerHostname)  ResolvedRefs=True

== Route trỏ sectionName: htps (gõ sai)
labflow-web        Accepted=False (NoMatchingParent)  ResolvedRefs=True

== Gõ sai tên Service backend
labflow-web        Accepted=True   ResolvedRefs=False (BackendNotFound)</div>
<p>The headings, in order: ReferenceGrant not yet applied; applied; namespace label removed; hostname added to the https listener; mistyped sectionName; mistyped backend Service. In the first table <code>bao-cao</code> is accepted but its backend is refused until the ReferenceGrant exists. <code>Accepted=True</code> does not mean it works; read both columns.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>*.labflow.test</code> does not include <code>labflow.test</code>.</strong> Adding a wildcard hostname to the listener feels like “accept all my names”, but the bare name is excluded and the <code>labflow.test</code> route drops out with <code>NoMatchingListenerHostname</code>. For both, declare two listeners or set no hostname.</p></div>

<h3>6. Where each request goes</h3>
<p>When several rules match, the specification fixes the order. The more specific hostname is preferred. Then each level is consulted only on a tie in the one before:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exact path</div><div class="lz-nsub">An exact match beats a prefix match.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Longest prefix</div><div class="lz-nsub">/api beats /.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Has a method condition</div><div class="lz-nsub">The demo does not simulate this level.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">More header conditions, then more query conditions</div><div class="lz-nsub">That is why the x-ban-thu rule wins although written second.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Still tied</div><div class="lz-nsub">Across routes: the oldest route wins, then namespace/name alphabetically. Inside one route: the earlier rule.</div></div></div>
</div>
<p><code>PathPrefix</code> compares <strong>element by element</strong> and is case sensitive, so <code>/apixyz</code> is not under <code>/api</code>. No matching rule means 404. A broken backend reference makes that share of traffic get <strong>500</strong>. A correct Service with no ready Pod: the specification says implementations SHOULD return <strong>503</strong>.</p>
<p>File <code>chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">import { doc, traLoi, hostKhop } from './mo-phong.mjs';

const ds = doc('app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute: matches, precedence)');
console.log('Bỏ qua: match theo method và query, thời điểm tạo route (coi như cùng lúc). Chưa apply ReferenceGrant.&#92;n');

const yc = [
  ['web', 'labflow.test', '/phong-lab/7'],
  ['https', 'labflow.test', '/'],
  ['https', 'labflow.test', '/api/info'],
  ['https', 'labflow.test', '/api/info', { 'x-ban-thu': 'v2' }],
  ['https', 'labflow.test', '/apixyz'],
  ['https', 'labflow.test', '/bao-cao'],
  ['https', 'api.labflow.test', '/api/info'],
];
for (const [cong, host, url, headers] of yc) {
  const them = headers ? ' +x-ban-thu: v2' : '';
  console.log(&#96;[&#36;{cong}] &#36;{host}&#36;{url}&#36;{them}&#92;n    → &#36;{traLoi(ds, { cong, host, url, headers })}&#96;);
}

console.log('&#92;nHostname đại diện *.labflow.test — hai bộ quy tắc khác nhau:');
console.log('tên                  Gateway API   Ingress');
for (const h of ['api.labflow.test', 'a.b.labflow.test', 'labflow.test']) {
  const motNhan = h.endsWith('.labflow.test') &amp;&amp; !h.slice(0, -'.labflow.test'.length).includes('.');
  console.log(&#96;&#36;{h.padEnd(20)} &#36;{(hostKhop('*.labflow.test', h) ? 'khớp' : 'không').padEnd(13)} &#36;{motNhan ? 'khớp' : 'không'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute: matches, precedence)
Bỏ qua: match theo method và query, thời điểm tạo route (coi như cùng lúc). Chưa apply ReferenceGrant.

[web] labflow.test/phong-lab/7
    → 301 → https://labflow.test:8443/phong-lab/7
[https] labflow.test/
    → labflow-web
[https] labflow.test/api/info
    → labflow-api-v1 90% + labflow-api-v2 10%
[https] labflow.test/api/info +x-ban-thu: v2
    → labflow-api-v2
[https] labflow.test/apixyz
    → labflow-web
[https] labflow.test/bao-cao
    → 500
[https] api.labflow.test/api/info
    → 404

Hostname đại diện *.labflow.test — hai bộ quy tắc khác nhau:
tên                  Gateway API   Ingress
api.labflow.test     khớp          khớp
a.b.labflow.test     khớp          không
labflow.test         không         không</div>
<p>Three things to remember (in the last table, “khớp” means match and “không” means no). <code>/bao-cao</code> returns 500 because there is no ReferenceGrant yet. <code>api.labflow.test</code> returns 404 because no route declares that name, unlike the Ingress of lesson 3.3. And a Gateway API wildcard matches <em>several</em> sub-labels.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a wildcard from Ingress and assuming it means the same.</strong> In Ingress, <code>*.labflow.test</code> matches one label only. In Gateway API it also matches <code>a.b.labflow.test</code>, so the door is wider than you think. A wildcard TLS certificate still covers a single label, so two-label names may still fail the certificate check.</p></div>

<h3>7. Splitting traffic and trying a new version by header</h3>
<p>A <strong>canary</strong> (releasing the new version to a small share first, like the canary sent down a mine) in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a> set the ratio through Pod counts. Here the ratio lives in <code>weight</code>: a backend’s share is its weight divided by the sum of weights. Omitted means 1; 0 means nothing. A version with a single Pod can still receive 50% or 1%.</p>
<p>The demo starts three real Node servers. The specification does not require a particular splitting algorithm; the demo uses an even rotation, hence round numbers. File <code>chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code>:</p>
<pre><code class="language-javascript">// A real Node "gateway" on 127.0.0.1:19910, two backends on 19911 and 19912.
// Reads routes.yaml itself; NOT Traefik.
import http from 'node:http';
import { doc, chon, kiemRef } from './mo-phong.mjs';

const ds = doc('app.yaml', 'gateway.yaml', 'routes.yaml');
const CONG = { 'labflow-api-v1': 19911, 'labflow-api-v2': 19912 };
const dem = new Map();

// smooth weighted round robin: add each weight, pick the largest, subtract the total
function chiaPhan(luat, refs) {
  const tong = refs.reduce((s, r) =&gt; s + (r.weight ?? 1), 0);
  const so = dem.get(luat) ?? refs.map(() =&gt; 0);
  refs.forEach((r, i) =&gt; (so[i] += r.weight ?? 1));
  const i = so.indexOf(Math.max(...so));
  so[i] -= tong;
  dem.set(luat, so);
  return refs[i];
}

const backend = (ten) =&gt; http.createServer((req, res) =&gt; res.end(&#96;&#36;{ten} x-qua-cong=&#36;{req.headers['x-qua-cong'] ?? '-'}&#96;));

const cong = http.createServer((req, res) =&gt; {
  const k = chon(ds, { cong: 'https', host: req.headers.host, url: req.url, headers: req.headers });
  if (!k) { res.statusCode = 404; return res.end('khong co luat'); }
  const ref = chiaPhan(k.luat, k.luat.backendRefs);
  if (kiemRef(ds, k.route, ref) !== 'ResolvedRefs') { res.statusCode = 500; return res.end('backendRef hong'); }
  const headers = { ...req.headers };
  for (const f of k.luat.filters ?? [])
    if (f.type === 'RequestHeaderModifier') for (const h of f.requestHeaderModifier.set) headers[h.name] = h.value;
  http.request({ host: '127.0.0.1', port: CONG[ref.name], path: req.url, headers, agent: false }, (r) =&gt; r.pipe(res))
    .on('error', () =&gt; { res.statusCode = 502; res.end('backend khong tra loi'); }).end();
});

const goi = (headers = {}) =&gt; new Promise((ok, hong) =&gt; {
  http.get({ host: '127.0.0.1', port: 19910, path: '/api/info', headers: { host: 'labflow.test', ...headers }, agent: false }, (res) =&gt; {
    let s = ''; res.on('data', (d) =&gt; (s += d)); res.on('end', () =&gt; ok(&#96;&#36;{res.statusCode} &#36;{s}&#96;));
  }).on('error', hong);
});

async function luot(nhan, n, headers) {
  dem.clear();
  const tk = {};
  for (let i = 0; i &lt; n; i++) { const r = await goi(headers); tk[r] = (tk[r] ?? 0) + 1; }
  console.log(&#96;&#92;n&#36;{nhan} — &#36;{n} request&#96;);
  for (const [r, c] of Object.entries(tk).sort()) console.log(&#96;  &#36;{String(c).padStart(3)} × &#36;{r}&#96;);
}

const may = [cong, backend('api-v1'), backend('api-v2')];
const hen = setTimeout(() =&gt; process.exit(1), 15000);
const refs = ds.find((d) =&gt; d.kind === 'HTTPRoute' &amp;&amp; d.metadata.name === 'labflow-api').spec.rules[0].backendRefs;
try {
  await Promise.all(may.map((s, i) =&gt; new Promise((ok, hong) =&gt; { s.once('error', hong); s.listen(19910 + i, '127.0.0.1', ok); })));
  console.log('Máy chủ Node thật trên 127.0.0.1 — đóng vai Gateway, KHÔNG phải controller thật');
  await luot(&#96;Trọng số trong routes.yaml: v1=&#36;{refs[0].weight}, v2=&#36;{refs[1].weight}&#96;, 100);
  await luot('Người thử gửi header x-ban-thu: v2', 20, { 'x-ban-thu': 'v2' });
  refs[0].weight = 50; refs[1].weight = 50;
  await luot('Đổi thành 50/50', 100);
  refs[1].name = 'labflow-api-v3';
  await luot('50/50 nhưng gõ sai tên backend thứ hai', 100);
  refs[0].weight = 100; refs[1].weight = 0;
  await luot('Quay lui: v1=100, backend hỏng weight=0', 100);
} finally {
  clearTimeout(hen);
  may.forEach((s) =&gt; s.close());
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code></pre>
<div class="out">Máy chủ Node thật trên 127.0.0.1 — đóng vai Gateway, KHÔNG phải controller thật

Trọng số trong routes.yaml: v1=90, v2=10 — 100 request
   90 × 200 api-v1 x-qua-cong=gateway
   10 × 200 api-v2 x-qua-cong=gateway

Người thử gửi header x-ban-thu: v2 — 20 request
   20 × 200 api-v2 x-qua-cong=-

Đổi thành 50/50 — 100 request
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 200 api-v2 x-qua-cong=gateway

50/50 nhưng gõ sai tên backend thứ hai — 100 request
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 500 backendRef hong

Quay lui: v1=100, backend hỏng weight=0 — 100 request
  100 × 200 api-v1 x-qua-cong=gateway</div>
<p>(One run on the authoring machine: macOS arm64, Node 26.8.1.) The five rounds are: weights from the file; tester sends the header; 50/50; 50/50 with a mistyped second backend; rollback. Notice <code>x-qua-cong=-</code> in the header round: a filter belongs to <em>one rule</em>, and the trial rule declares none. The fourth round shows that one mistyped backend name makes exactly its share return 500.</p>
<div class="callout ok"><p><strong>A safe canary order:</strong> (1) deploy v2 with weight 0; (2) call it yourself with header <code>x-ban-thu: v2</code> as a smoke test; (3) raise to 10 and watch v2’s own error rate and latency; (4) raise step by step; (5) if it fails, set v2 back to 0. Gateway API does not measure or promote by itself; that needs extra tooling (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a>).</p></div>
<p>The header <code>x-ban-thu</code> is not a security key: anyone who knows the name can send it. Do not let v2 expose sensitive features just because “nobody knows the header”.</p>

<h3>8. Migrating from Ingress</h3>
<p>Hosts, paths and Services translate almost mechanically. Annotations do not. The next program exists only to let you <em>see</em> that boundary. File <code>chay/k8s-3-4-gateway/05-chuyen-tu-ingress.mjs</code>:</p>
<pre><code class="language-javascript">// A minimal Ingress → HTTPRoute converter that lists what is left for a human.
import yaml from 'js-yaml';
import { doc } from './mo-phong.mjs';

const [ing] = doc('ingress-cu.yaml');
const route = ing.spec.rules.map((r) =&gt; ({
  apiVersion: 'gateway.networking.k8s.io/v1',
  kind: 'HTTPRoute',
  metadata: { name: r.host.replaceAll('.', '-'), namespace: ing.metadata.namespace },
  spec: {
    parentRefs: [{ name: 'cua-vao', namespace: 'bai-3-4-cong', sectionName: 'https' }],
    hostnames: [r.host],
    rules: r.http.paths.map((p) =&gt; ({
      matches: [{ path: { type: p.pathType === 'Exact' ? 'Exact' : 'PathPrefix', value: p.path } }],
      backendRefs: [{ name: p.backend.service.name, port: p.backend.service.port.number }],
    })),
  },
}));

console.log('Bản nháp do chương trình trong bài sinh (KHÔNG phải ingress2gateway), route đầu tiên:&#92;n');
console.log(yaml.dump(route[0], { noRefs: true }).trimEnd());
console.log(&#96;&#92;nSinh ra &#36;{route.length} HTTPRoute: &#36;{route.map((r) =&gt; r.metadata.name).join(', ')}&#96;);

console.log('&#92;nPhần KHÔNG tự chuyển được, người phải làm:');
console.log(&#96;  ingressClassName: &#36;{ing.spec.ingressClassName} → Gateway.spec.gatewayClassName&#96;);
for (const t of ing.spec.tls) console.log(&#96;  tls.secretName: &#36;{t.secretName} → listener HTTPS của Gateway (Secret khác namespace cần ReferenceGrant)&#96;);
for (const k of Object.keys(ing.metadata.annotations ?? {})) console.log(&#96;  annotation &#36;{k}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/05-chuyen-tu-ingress.mjs</code></pre>
<div class="out">Bản nháp do chương trình trong bài sinh (KHÔNG phải ingress2gateway), route đầu tiên:

apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-test
  namespace: bai-3-3
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: labflow-web
          port: 80
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80

Sinh ra 2 HTTPRoute: labflow-test, api-labflow-test

Phần KHÔNG tự chuyển được, người phải làm:
  ingressClassName: traefik → Gateway.spec.gatewayClassName
  tls.secretName: labflow-tls → listener HTTPS của Gateway (Secret khác namespace cần ReferenceGrant)
  annotation cert-manager.io/cluster-issuer
  annotation traefik.ingress.kubernetes.io/router.middlewares</div>
<p>The output is a draft route, followed by the list of things a person still has to do. The Kubernetes project has a tool, <strong>ingress2gateway</strong>, that produces a real draft. Its README says it is not intended to copy annotations from Ingress to Gateway API. Install it (command below is for macOS; see the README for other systems) and try it; this part was not run for the lesson:</p>
<pre><code class="language-bash">brew install ingress2gateway
ingress2gateway print --providers=traefik --input-file=chay/k8s-3-4-gateway/ingress-cu.yaml -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not have this tool) — on your machine you should see:</strong> YAML containing a Gateway and HTTPRoutes, possibly with warnings about what could not be translated. If your version has no <code>traefik</code> source, check the list in the README. <strong>Done when:</strong> you can point out at least one difference between its draft and <code>routes.yaml</code>.</p></div>
<h4>Rewriting paths: the URLRewrite filter</h4>
<p>With ingress-nginx this usually lives in the <code>nginx.ingress.kubernetes.io/rewrite-target</code> annotation: visitors call <code>/api/info</code> but the application only understands <code>/info</code>. Gateway API has the <code>URLRewrite</code> filter. This example replaces the prefix <code>/api</code> with <code>/</code>:</p>
<pre><code class="language-yaml">rules:
  - matches:
      - path:
          type: PathPrefix
          value: /api
    filters:
      - type: URLRewrite
        urlRewrite:
          path:
            type: ReplacePrefixMatch
            replacePrefixMatch: /
    backendRefs:
      - name: labflow-api-v1
        port: 80</code></pre>
<table>
<thead><tr><th>Visitor calls</th><th>Backend receives</th></tr></thead>
<tbody>
<tr><td><code>/api/info</code></td><td><code>/info</code></td></tr>
<tr><td><code>/api</code></td><td><code>/</code></td></tr>
<tr><td><code>/apixyz</code></td><td>Does not match this rule</td></tr>
</tbody>
</table>
<p>The support level is <strong>Extended</strong>: a controller may not implement it, so check first. <code>ReplacePrefixMatch</code> works only with a <code>PathPrefix</code> match, and one rule cannot use both <code>URLRewrite</code> and <code>RequestRedirect</code>. It swaps a prefix only, with no regular expressions; a <code>rewrite-target</code> that uses capture groups has to be redesigned. This is just a <code>rules</code> fragment for illustration, not run in the lesson and not supported by the simulation. <strong>Do not add it to <code>labflow-api</code></strong>: the sample API serves exactly <code>/api/info</code>, so stripping the prefix gives 404.</p>
<h4>Rate limiting: do not drop router.middlewares</h4>
<p>The annotation <code>router.middlewares: bai-3-3-gioi-han@kubernetescrd</code> means: use the Middleware named <code>gioi-han</code> (“rate limit”) in namespace <code>bai-3-3</code>. An HTTPRoute does not read the Ingress’s annotations. Miss it and <strong>the route still works, everything looks normal, but the protection is gone</strong>.</p>
<p>To attach it again: the Middleware must be <em>in the same namespace as the route</em>, so a route in <code>bai-3-4</code> needs a copy there. The numbers below are examples; copy the <code>spec</code> of the Middleware you really run. (<code>ingress-cu.yaml</code> only names it; lesson 3.3 does not create this Middleware.)</p>
<pre><code class="language-yaml">apiVersion: traefik.io/v1alpha1
kind: Middleware
metadata:
  name: gioi-han
  namespace: bai-3-4
spec:
  rateLimit:
    average: 5
    burst: 10</code></pre>
<p>Then add an <code>ExtensionRef</code> filter (a pointer to a vendor-specific object) to the rule:</p>
<pre><code class="language-yaml">filters:
  - type: ExtensionRef
    extensionRef:
      group: traefik.io
      kind: Middleware
      name: gioi-han</code></pre>
<ul>
<li>A filter belongs to <em>one rule</em>. The old annotation covered the whole Ingress, so attach it to every corresponding rule. <code>labflow-api</code> has two rules: forget the header rule and anyone sending <code>x-ban-thu: v2</code> gets around the limit.</li>
<li>If a rule already has <code>filters</code>, add an item to that list; do not write a second <code>filters</code> key.</li>
<li><code>ExtensionRef</code> is vendor territory (Implementation-specific): changing controller means translating it again. Traefik needs its <code>kubernetesCRD</code> provider enabled.</li>
<li>If it points at a Middleware that does not exist, the specification forbids skipping the filter: the requests must get an error.</li>
</ul>
<p><strong>Test the limit again before deleting the Ingress.</strong> Using the function <code>g</code> from section 10, step 3, send a burst:</p>
<pre><code class="language-bash">for i in $(seq 1 50); do g -o /dev/null -w '%{http_code}&#92;n' https://labflow.test:8443/api/info; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> some requests get 200 and those over the limit get 429 (Too Many Requests). <strong>Done when:</strong> there are 429s, and there still are when you repeat with <code>-H 'x-ban-thu: v2'</code>. All 200 means the limit is not working (or you called more slowly than the limit): do not delete the Ingress yet.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Inventory</span><span class="lz-d">Every Ingress, annotation and implicit behaviour (timeouts, size limits, redirects).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Run side by side</span><span class="lz-d">The new Gateway gets its own test address or name; the old Ingress stays.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Compare</span><span class="lz-d">Same requests, compare status codes, headers and destinations.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Move host by host</span><span class="lz-d">Shift DNS gradually, keep a way back, only then delete the Ingress.</span></div>
</div>

<h3>9. Should you use it now?</h3>
<table>
<thead><tr><th>Situation</th><th>Suggestion</th></tr></thead>
<tbody>
<tr><td>New project on a cluster whose controller supports Gateway API</td><td>Start with Gateway API.</td></tr>
<tr><td>Running ingress-nginx</td><td>You must move: that project has had no maintenance since after March 2026. The target can be Gateway API, or for now another maintained Ingress controller.</td></tr>
<tr><td>Simple Ingress, controller still patched</td><td>No rush. Learn Gateway API and schedule the move.</td></tr>
<tr><td>You need an Experimental-only feature</td><td>Think hard: upgrades may break your configuration.</td></tr>
<tr><td>The client company already chose the entrance</td><td>Follow what exists; raise risks in writing.</td></tr>
<tr><td>One VPS with Docker Compose</td><td>Do not use it. See section 14.</td></tr>
</tbody>
</table>
<p>Before deciding, answer three questions: which version does your controller conform to; are the features you need Core or Extended; who will upgrade the CRDs (they are shared by the whole cluster).</p>

<h3>10. Step by step on your kind cluster</h3>
<p><strong>Step 1 — remove the old Ingress, install the CRDs, enable Gateway API in Traefik.</strong> The lesson 3.3 Ingress also claims <code>labflow.test</code>, so delete that namespace to avoid confusion. This is a lab shortcut; on a real system follow section 8: run side by side and delete only after testing, rate limits included. The <code>--server-side</code> flag lets the API server merge the changes itself; client-side apply copies the whole manifest into an annotation, and a large CRD can exceed the annotation size limit and be rejected. The project’s Getting started page uses this flag too.</p>
<pre><code class="language-bash">kubectl delete namespace bai-3-3 --ignore-not-found
kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml
helm repo add traefik https://traefik.github.io/charts
helm repo update
helm upgrade --install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml -f chay/k8s-3-4-gateway/traefik-gateway-values.yaml
kubectl -n traefik rollout status deploy/traefik
kubectl get gatewayclass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the CRDs created; a successful rollout; GatewayClass <code>traefik</code> with controller <code>traefik.io/gateway-controller</code> and ACCEPTED True. <strong>Done when:</strong> that class is there. <code>traefik-values.yaml</code> comes from lesson 3.3.</p></div>
<p><strong>Step 2 — application, TLS Secret, door, routes.</strong> The Secret must be in the Gateway’s namespace:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-3-4-gateway/app.yaml -f chay/k8s-3-4-gateway/gateway.yaml
mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/gw.key -out ~/hoc-tls/gw.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test
kubectl -n bai-3-4-cong create secret tls labflow-tls --cert="$HOME/hoc-tls/gw.crt" --key="$HOME/hoc-tls/gw.key"
kubectl apply -f chay/k8s-3-4-gateway/routes.yaml -f chay/k8s-3-4-gateway/baocao.yaml
kubectl -n bai-3-4-cong get gateway cua-vao
kubectl -n bai-3-4 get httproute
kubectl -n bai-3-4 get httproute bao-cao -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Gateway with PROGRAMMED True (that column is the <code>Programmed</code> condition from section 5: configuration pushed down to the forwarding layer; ADDRESS may be empty, there is no LoadBalancer); three routes in <code>bai-3-4</code>; in <code>status.parents[].conditions</code> of <code>bao-cao</code>, Accepted True and ResolvedRefs False with reason <code>RefNotPermitted</code>. <strong>Done when:</strong> you find that reason line yourself.</p></div>
<p><strong>Step 3 — send requests.</strong></p>
<pre><code class="language-bash">curl -i --resolve labflow.test:8080:127.0.0.1 http://labflow.test:8080/api/info
g() { curl -s --cacert "$HOME/hoc-tls/gw.crt" --resolve labflow.test:8443:127.0.0.1 "$@"; }
g https://labflow.test:8443/
for i in $(seq 1 100); do g https://labflow.test:8443/api/info; done | sort | uniq -c
g -H 'x-ban-thu: v2' https://labflow.test:8443/api/info
g -o /dev/null -w '%{http_code}' https://labflow.test:8443/bao-cao
kubectl apply -f chay/k8s-3-4-gateway/referencegrant.yaml
g https://labflow.test:8443/bao-cao</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command returns 301 with a <code>Location</code> pointing to https on port 8443; the web returns <code>web-labflow</code>; the 100 calls lean heavily to <code>api-v1</code>, around 90/10 (not necessarily exact); with the header it is always <code>api-v2</code>; <code>/bao-cao</code> returns 500, and a few seconds after the ReferenceGrant it returns <code>trang-bao-cao</code>. <strong>Done when:</strong> you see the 500 turn into content without editing the route.</p></div>
<p><strong>Step 4 — clean up.</strong></p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-3-4-gateway/referencegrant.yaml -f chay/k8s-3-4-gateway/baocao.yaml -f chay/k8s-3-4-gateway/routes.yaml
kubectl delete -f chay/k8s-3-4-gateway/gateway.yaml -f chay/k8s-3-4-gateway/app.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the objects and three namespaces disappear. <strong>Done when:</strong> <code>kubectl get httproute -A</code> shows no route from this lesson. Keep them if you go straight on to <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a>.</p></div>

<h3>11. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Load the CRDs, validate the shape of and store GatewayClass, Gateway, HTTPRoute, ReferenceGrant.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gateway controller (the Traefik Pod)</div><div class="lz-nsub">Watches those objects, writes status, reconfigures itself. In this lesson it also receives the requests.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Service and EndpointSlice</div><div class="lz-nsub">The list of ready Pods the controller sends to.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + CNI</div><div class="lz-nsub">Run the Pods and wire networking. Traefik’s hostPort goes through this layer.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS, kube-proxy, scheduler</div><div class="lz-nsub">Do not read HTTPRoutes. They do their usual jobs.</div></div></div>
</div>

<h3>12. What if…</h3>
<ul>
<li><strong>The route looks right but you get 404?</strong> Read status first. Then hostname, listener (port 80 or 443?), path.</li>
<li><strong>The route has no status at all?</strong> No controller picked it up: check the name in <code>parentRefs</code>, the GatewayClass and the controller Pod.</li>
<li><strong>You get 500?</strong> Look at ResolvedRefs: wrong Service name, or a missing ReferenceGrant.</li>
<li><strong>You get 503?</strong> Look at EndpointSlices: does the backend have ready Pods?</li>
<li><strong>10% canary and the v2 Pods never come up?</strong> v2’s share does not move to v1 by itself; set weight 0 first, fix, then raise.</li>
<li><strong>Very long processing?</strong> A new entrance does not remove the time limits in front of it. cuongthai.com has seen Cloudflare cut requests longer than about 100–125 seconds (error 524).</li>
</ul>

<h3>13. The attacker’s view</h3>
<table>
<thead><tr><th>Abuse</th><th>Defence</th></tr></thead>
<tbody>
<tr><td>From an allowed namespace, create a route with the same hostname and a longer path to capture login requests</td><td>Only trusted namespaces may attach; separate listeners per hostname; review routes like code</td></tr>
<tr><td>Add the <code>cho-phep-vao</code> label to one’s own namespace</td><td>Only the platform team may edit namespaces (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a>)</td></tr>
<tr><td>Use an over-broad ReferenceGrant to point at another internal Service</td><td>Set <code>name</code> inside <code>to</code>; review periodically</td></tr>
<tr><td>Send the trial header to reach an unfinished version</td><td>v2 must still check login and permissions like v1</td></tr>
<tr><td>Attack an outdated controller</td><td>Follow security fixes; the entrance faces the internet, so patch fast (the CVE-2025-1974 lesson from 3.3)</td></tr>
</tbody>
</table>

<h3>14. cuongthai.com: when one VPS is still enough</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS, deploys by pulling images and swapping containers, then smoke-tests. <strong>At that size nginx is enough</strong>; Gateway API only makes sense once a cluster exists for other reasons.</p></div>
<p>The idea worth borrowing is the order “test first, then let visitors in”. Today the smoke test runs <em>after</em> the swap. On 2 July 2026 a build missing the route <code>/api/v1/gifs</code> reached production. With weight 0 plus a trial header, a 404 route could be found <em>before</em> any visitor touched it. It is caught only if the smoke test calls that route.</p>
<p>On 18 August 2026 (wrongly built image, API returning 502 for about seven minutes): what keeps a broken Pod away from visitors is the readiness probe with <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rolling updates</a>, not the Gateway. For swapping on a single VPS see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">swapping containers without dropping requests</a>.</p>

<h3>How companies do it</h3>
<ul>
<li>The platform team owns GatewayClass, Gateway, certificates and the CRD upgrade schedule; application teams own HTTPRoutes in their repositories.</li>
<li>Manifests live in Git, are reviewed like code and delivered by CI or GitOps, never by hand with <code>kubectl apply</code> on production.</li>
<li>Environments are split by namespace or cluster; developers have read-only access to production.</li>
<li>Alert when a route loses Accepted or ResolvedRefs, and when the new backend’s 5xx rate rises.</li>
<li>The runbook states the exact command to put the new version’s weight back to 0.</li>
<li>Outsourcing projects: ask early whether the client uses Ingress or Gateway, which controller and which version.</li>
</ul>

<h3>Interview questions you may get</h3>
<p><strong>(Intern/fresher) How does Gateway API differ from Ingress?</strong> Sample: “Ingress packs everything into one object and is frozen. Gateway API splits GatewayClass, Gateway and HTTPRoute by role, and has weights and header matching built in.” <em>Follow-up:</em> why does the role split matter? (the app team changes routes without touching certificates). <em>Common mistake:</em> saying Ingress was removed.</p>
<p><strong>(Fresher) An HTTPRoute applied fine but is unreachable. What do you do?</strong> Sample: “Read status: Accepted, ResolvedRefs and the reason; then Service, EndpointSlice, DNS.” <em>Follow-up:</em> why can apply succeed while it is wrong? (the API server checks shape; the controller checks relationships). <em>Mistake:</em> delete and re-apply.</p>
<p><strong>(1–2 years) What is ReferenceGrant for and where does it live?</strong> Sample: “In the namespace of the object being referred to, so its owner consents to the cross-namespace reference.” <em>Follow-up:</em> why not let the referring side declare it? (then everyone grants themselves access). <em>Mistake:</em> putting it in the route’s namespace.</p>
<p><strong>(3+ years) How would you move from ingress-nginx to Gateway API?</strong> Sample: “Inventory annotations, check Core/Extended support in the target controller, run side by side, compare results, move host by host, keep a way back.” <em>Follow-up:</em> what changes behaviour most easily? (path matching, wildcards, timeouts, path rewriting). <em>Mistake:</em> trusting a converter to translate everything.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>A teammate says “the header rule must be written first or it won’t work”. Swap the order of the two <code>labflow-api</code> rules in <code>routes.yaml</code>, run <code>node chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code>, then restore.</li>
<li>Change the weights to 70 and 30, run <code>node chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code>, then restore.</li>
<li>Delete the two lines <code>labels:</code> and <code>cho-phep-vao: "co"</code> at the top of <code>app.yaml</code>, run <code>node chay/k8s-3-4-gateway/02-gan-route.mjs</code>, read the first table, then restore.</li>
<li>With a kind cluster: do section 10, steps 1–3.</li>
</ol>
<p><strong>Done when:</strong> step 1: the output does not change; step 2: the first round shows 70 × api-v1 and 30 × api-v2; step 3: <code>labflow-web</code>, <code>labflow-api</code> and <code>bao-cao</code> all report <code>NotAllowedByListeners</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GatewayClass</span><span class="v">Says which controller implements.</span></div>
<div class="kv"><span class="k">Gateway</span><span class="v">Listeners, TLS and who may attach routes.</span></div>
<div class="kv"><span class="k">HTTPRoute</span><span class="v">Match rules, filters, backends, weights.</span></div>
<div class="kv"><span class="k">Listener</span><span class="v">One protocol and port pair on a Gateway.</span></div>
<div class="kv"><span class="k">ReferenceGrant</span><span class="v">Consent for another namespace to point in.</span></div>
<div class="kv"><span class="k">CRD</span><span class="v">How Gateway API is loaded into a cluster.</span></div>
<div class="kv"><span class="k">Standard channel</span><span class="v">The CRD set recommended by default.</span></div>
<div class="kv"><span class="k">Canary</span><span class="v">The new version receives only part of the traffic.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Ingress is frozen but not removed; Gateway API is the direction the Kubernetes project recommends.</li>
<li>GatewayClass, Gateway and HTTPRoute split responsibility by role; you need both CRDs and a controller.</li>
<li>A route must be accepted (Accepted) and its references valid (ResolvedRefs).</li>
<li>Precedence follows how specific a rule is, not writing order, except on a complete tie.</li>
<li><code>weight</code> and header matching let you smoke-test a new version before opening it gradually.</li>
<li>Whether to move depends on your controller, your annotations and who will operate it; one VPS with nginx is still enough at small scale.</li>
</ul>

<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Gateway API — project documentation</span><span class="lc-sub">Concepts, specification, release channels and guides.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Gateway API</span><span class="lc-sub">The short introduction in the main Kubernetes documentation.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/docs/implementations/list/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Implementations list</span><span class="lc-sub">Which version your controller conforms to.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/ingress2gateway" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">ingress2gateway</span><span class="lc-sub">Generates a migration draft from Ingress.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Gateway API</span>
<h2>Gateway API tách cửa vào thành ba tờ giấy, mỗi tờ một người chịu trách nhiệm</h2>
<p class="lead">Bài 3.3 cho bạn một tệp Ingress. Nhưng muốn chia 10% khách sang bản mới, chuyển HTTP sang HTTPS, hay cho hai đội cùng dùng một cửa vào thì Ingress không có chỗ để ghi. Học xong bạn viết được Gateway và HTTPRoute, đọc được trạng thái khi route không nhận, và trả lời được câu "dự án này có nên chuyển ngay không".</p>
<p>Phần thực hành trên cụm cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> và Traefik cài ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>. Chưa có cụm vẫn học được: năm demo chỉ cần Node 22 trở lên và thư viện <code>js-yaml</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 — bốn loại location</a>: khi nhiều luật cùng khớp, máy chủ web có thứ tự ưu tiên cố định, không phải cứ luật viết trước là thắng. Ý đó vẫn đúng ở đây, chỉ khác bộ quy tắc. Còn host, path, Secret TLS bạn đã làm ở bài 3.3.</p></div>

<p><strong>Chuẩn bị chạy demo.</strong> Đứng ở thư mục gốc dự án (ở bài 3.3 là <code>~/labflow-k8s</code>), tạo thư mục rồi chép các tệp in trong bài vào đúng tên:</p>
<pre><code class="language-bash">cd ~/labflow-k8s
npm install js-yaml@4
mkdir -p chay/k8s-3-4-gateway</code></pre>
<p>Gồm sáu tệp YAML cho cụm và demo (<code>app.yaml</code>, <code>gateway.yaml</code>, <code>routes.yaml</code>, <code>baocao.yaml</code>, <code>referencegrant.yaml</code>, <code>ingress-cu.yaml</code>), một tệp values (<code>traefik-gateway-values.yaml</code>) và sáu tệp <code>.mjs</code>. Demo 01 đọc cả bảy tệp YAML, nên chép đủ rồi hãy chạy.</p>

<h3>1. Ingress thiếu chỗ ghi ở đâu</h3>
<p>Ingress chỉ nói được ba điều: host, path, và Service đích (cộng khối TLS). Mọi thứ khác phải nhét vào <strong>annotation</strong> (ghi chú dạng chữ gắn lên đối tượng). Mỗi controller đặt tên annotation một kiểu. Đổi controller là các dòng đó mất tác dụng, và API server không hề báo lỗi.</p>
<p>Trang tài liệu Ingress của Kubernetes ghi rõ: API Ingress đã <strong>đóng băng</strong> (không thêm tính năng nữa) và dự án khuyên dùng <strong>Gateway API</strong>. Đóng băng không phải là gỡ bỏ: Ingress vẫn là API ổn định và vẫn chạy.</p>
<table>
<thead><tr><th>Bạn muốn</th><th>Với Ingress</th><th>Với Gateway API</th></tr></thead>
<tbody>
<tr><td>Chia 90% bản cũ, 10% bản mới</td><td>Annotation hoặc tính năng riêng</td><td>Trường <code>weight</code></td></tr>
<tr><td>Chọn backend theo header</td><td>Annotation hoặc tính năng riêng</td><td><code>matches[].headers</code></td></tr>
<tr><td>Chuyển HTTP sang HTTPS</td><td>Annotation hoặc cấu hình controller</td><td>Bộ lọc <code>RequestRedirect</code></td></tr>
<tr><td>Trỏ tới Service ở namespace khác</td><td>Không được</td><td>Được, nếu bên kia cấp phép</td></tr>
<tr><td>Tách quyền đội hạ tầng và đội ứng dụng</td><td>Một đối tượng chứa cả TLS lẫn route</td><td>Các đối tượng riêng</td></tr>
</tbody>
</table>

<h3>2. Ba đối tượng, ba người chịu trách nhiệm</h3>
<p><strong>Liên tưởng:</strong> một toà nhà văn phòng. <strong>GatewayClass</strong> (loại cổng) là <em>hãng bảo vệ</em> mà toà nhà thuê. <strong>Gateway</strong> (cổng) là <em>một cái cửa cụ thể</em>: mở cổng số mấy, dùng chứng chỉ nào, công ty nào được treo biển ở cửa này. <strong>HTTPRoute</strong> (tuyến HTTP) là <em>tấm biển chỉ đường</em> mà từng công ty tự viết.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GatewayClass · nhà cung cấp hạ tầng</span><span class="lz-v">Controller nào thực thi. Phạm vi cả cụm.</span></div>
<div class="lz-layer"><span class="lz-k">Gateway · người vận hành cụm</span><span class="lz-v">Listener (chỗ nghe): giao thức, cổng, TLS, namespace nào được gắn route.</span></div>
<div class="lz-layer"><span class="lz-k">HTTPRoute · lập trình viên ứng dụng</span><span class="lz-v">Hostname, điều kiện khớp, bộ lọc, Service đích và trọng số.</span></div>
<div class="lz-layer"><span class="lz-k">Service → Pod</span><span class="lz-v">Không đổi gì so với bài 3.1.</span></div>
</div>
<p>Tài liệu dự án gọi cách này là <em>thiết kế theo vai</em> (role-oriented). Ở đồ án nhóm, một người có thể giữ cả ba vai. Ở công ty, ba vai thường là ba nhóm quyền khác nhau.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Khách</span><span class="lz-t">https://labflow.test/api/info</span><span class="lz-d">Kết nối tới cổng 443.</span></div>
<div class="lz-step"><span class="lz-k">2 · Listener</span><span class="lz-t">Gateway cua-vao, listener https</span><span class="lz-d">Giải mã TLS bằng Secret ghi trong certificateRefs.</span></div>
<div class="lz-step"><span class="lz-k">3 · HTTPRoute</span><span class="lz-t">Chọn một luật khớp nhất</span><span class="lz-d">Trong số các route đã được listener này nhận.</span></div>
<div class="lz-step"><span class="lz-k">4 · Bộ lọc và trọng số</span><span class="lz-t">Sửa header, chọn backend</span><span class="lz-d">Rồi gửi tới Pod của Service đó.</span></div>
</div>

<h3>3. Nó không có sẵn trong cụm: CRD, kênh phát hành, controller</h3>
<p>Gateway API được phân phối dưới dạng <strong>CRD</strong> (Custom Resource Definition: định nghĩa loại đối tượng mới nạp thêm vào API server, học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">bài 12.1</a>). Muốn dùng cần <em>hai</em> thứ: CRD để API server hiểu đối tượng, và một controller để làm việc thật.</p>
<ul>
<li>Bản mới nhất lúc soạn (08/12/2026) là <strong>v1.7.0</strong>.</li>
<li><strong>Standard channel</strong> (kênh ổn định) là kênh được khuyên dùng mặc định. <strong>Experimental channel</strong> (kênh thử nghiệm) có thêm trường mới và tài nguyên alpha, có thể đổi phá vỡ bất cứ lúc nào.</li>
<li>GatewayClass, Gateway, HTTPRoute, GRPCRoute (tuyến gRPC) và ReferenceGrant đã ổn định (GA), dùng <code>gateway.networking.k8s.io/v1</code>.</li>
<li>Mỗi tính năng có mức tuân thủ: <strong>Core</strong> (controller phải hỗ trợ), <strong>Extended</strong> (có thể có hoặc không), <strong>Implementation-specific</strong> (tuỳ hãng).</li>
<li>Trang Implementations liệt kê nhiều controller tuân thủ, ví dụ Cilium, Envoy Gateway, Istio, Kgateway, NGINX Gateway Fabric, Traefik Proxy và Google Kubernetes Engine. Bài không xếp hạng; nó dùng Traefik vì bạn đã cài ở bài 3.3.</li>
</ul>
<p><strong>GatewayClass trông thế nào.</strong> Bạn sẽ không thấy tệp của nó trong bài, vì chart Traefik tạo giúp khi bật Gateway API. Rút gọn còn bốn ý:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: traefik
spec:
  controllerName: traefik.io/gateway-controller</code></pre>
<p><code>metadata.name</code> là tên mà Gateway gọi tới bằng <code>gatewayClassName</code>. <code>spec.controllerName</code> nói controller nào phải phục vụ lớp này. GatewayClass không thuộc namespace nào. <strong>Chart đã tạo sẵn, bạn không cần apply khối này</strong>; sau bước 1 ở mục 10, xem bản thật bằng <code>kubectl get gatewayclass traefik -o yaml</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài CRD xong tưởng là xong.</strong> Chỉ có CRD thì <code>kubectl apply</code> Gateway thành công, đối tượng được lưu, nhưng không ai mở cổng. Ngược lại, thiếu CRD thì apply báo không nhận ra loại đối tượng. Kiểm cả hai: <code>kubectl get gatewayclass</code> phải có một lớp được controller chấp nhận.</p></div>

<h3>4. Dựng LabFlow: ứng dụng, cổng, tuyến</h3>
<p>Ba namespace đóng vai ba đội: <code>bai-3-4-cong</code> (đội nền tảng giữ cổng), <code>bai-3-4</code> (đội ứng dụng), <code>bai-3-4-baocao</code> (đội báo cáo). Ứng dụng gồm web và <strong>hai bản API</strong> v1, v2, đều dùng <code>busybox:1.36</code>. Chú ý nhãn <code>cho-phep-vao: "co"</code> trên namespace ứng dụng.</p>
<p>Tệp <code>chay/k8s-3-4-gateway/app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4
  labels:
    cho-phep-vao: "co"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-v1
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api-v1
  template:
    metadata:
      labels:
        app: labflow-api-v1
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-v1
  namespace: bai-3-4
spec:
  selector:
    app: labflow-api-v1
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-v2
  namespace: bai-3-4
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api-v2
  template:
    metadata:
      labels:
        app: labflow-api-v2
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v2 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api-v2
  namespace: bai-3-4
spec:
  selector:
    app: labflow-api-v2
  ports:
    - name: http
      port: 80
      targetPort: http</code></pre>
<p>Cái cửa, do đội nền tảng viết. Tệp <code>chay/k8s-3-4-gateway/gateway.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4-cong
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: cua-vao
  namespace: bai-3-4-cong
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes:
        namespaces:
          from: Same
    - name: https
      protocol: HTTPS
      port: 8443
      tls:
        mode: Terminate
        certificateRefs:
          - name: labflow-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              cho-phep-vao: "co"</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">gatewayClassName: traefik</div><div class="lz-nsub">Giao cổng này cho GatewayClass tên traefik.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">listener web, cổng 8000</div><div class="lz-nsub">HTTP. Chỉ nhận route cùng namespace (from: Same, cũng là mặc định). Dùng cho luật chuyển sang HTTPS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">listener https, cổng 8443</div><div class="lz-nsub">TLS kết thúc tại đây (Terminate). Nhận route từ namespace có nhãn cho-phep-vao.</div></div></div>
</div>
<div class="callout warn"><p><strong>Sao không phải 80 và 443?</strong> Với Traefik, cổng của listener phải trùng cổng mà chính Traefik đang nghe bên trong Pod. Theo values của chart 43.1.0, đó là 8000 (web) và 8443 (websecure); cổng 80 và 443 là cổng đưa ra ngoài. Controller khác có thể khác, hãy đọc tài liệu của nó.</p></div>
<h4>Chứng chỉ: dùng cert-manager thay cho Secret làm tay</h4>
<p>Ở mục 10 bạn tạo Secret tự ký bằng <code>openssl</code> để bài chạy được mà không phụ thuộc thêm thứ gì. Làm lâu dài thì dùng lại cert-manager của <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>: annotation <code>cert-manager.io/cluster-issuer</code> chuyển từ Ingress sang <strong>Gateway</strong>. Cần đủ bốn điều:</p>
<ul>
<li><strong>Bật hỗ trợ Gateway API trong cert-manager</strong>, vì mặc định nó không bật. Cài bằng Helm thì đặt <code>config.gatewayAPI.enabled: true</code>. Bài 3.3 cài bằng tệp manifest, nên thêm cờ <code>--enable-gateway-api</code> cho controller (lệnh dưới). CRD của Gateway API phải có trước khi cert-manager khởi động; cài sau thì khởi động lại nó.</li>
<li><strong>Listener HTTPS phải có <code>hostname</code></strong>. cert-manager lấy tên này làm tên trong chứng chỉ; listener không có <code>hostname</code> bị bỏ qua. Listener <code>https</code> trong <code>gateway.yaml</code> ở trên <em>chưa có</em>.</li>
<li>Listener dùng <code>tls.mode: Terminate</code>.</li>
<li><code>certificateRefs</code> ghi tên Secret <em>cùng namespace với Gateway</em>. cert-manager tạo Certificate và Secret đúng tên đó (<code>labflow-tls</code>); bạn không tạo tay nữa.</li>
</ul>
<pre><code class="language-bash">kubectl -n cert-manager patch deployment cert-manager --type=json -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--enable-gateway-api"}]'
kubectl -n cert-manager rollout status deploy/cert-manager</code></pre>
<p>Bản <code>gateway.yaml</code> khi giao chứng chỉ cho cert-manager (thêm annotation và <code>hostname</code>):</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: cua-vao
  namespace: bai-3-4-cong
  annotations:
    cert-manager.io/cluster-issuer: labflow-ca-issuer
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes:
        namespaces:
          from: Same
    - name: https
      protocol: HTTPS
      port: 8443
      hostname: labflow.test
      tls:
        mode: Terminate
        certificateRefs:
          - name: labflow-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              cho-phep-vao: "co"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm).</strong> Cần ClusterIssuer <code>labflow-ca-issuer</code> của bài 3.3 và CRD ở mục 10, bước 1. Ở bước 2, apply bản này và bỏ hai lệnh <code>openssl</code>, <code>create secret</code> (đã tạo tay thì xoá Secret cũ trước). <strong>Đạt khi:</strong> <code>kubectl -n bai-3-4-cong get certificate labflow-tls</code> báo READY True. Lúc đó <code>curl</code> phải tin CA của bài 3.3 chứ không phải <code>gw.crt</code>: lấy trường <code>ca.crt</code> trong Secret làm tệp cho <code>--cacert</code>. Có <code>hostname</code> rồi thì listener này chỉ nhận <code>labflow.test</code>; thêm tên khác cần thêm listener.</p></div>
<p>Các tấm biển chỉ đường. Tệp <code>chay/k8s-3-4-gateway/routes.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: chuyen-sang-https
  namespace: bai-3-4-cong
spec:
  parentRefs:
    - name: cua-vao
      sectionName: web
  rules:
    - filters:
        - type: RequestRedirect
          requestRedirect:
            scheme: https
            port: 8443
            statusCode: 301
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: labflow-web
          port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      filters:
        - type: RequestHeaderModifier
          requestHeaderModifier:
            set:
              - name: x-qua-cong
                value: gateway
      backendRefs:
        - name: labflow-api-v1
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 80
          weight: 10
    - matches:
        - path:
            type: PathPrefix
            value: /api
          headers:
            - name: x-ban-thu
              value: "v2"
      backendRefs:
        - name: labflow-api-v2
          port: 80</code></pre>
<ul>
<li><code>parentRefs</code> (cổng cha) nói route muốn gắn vào Gateway nào; <code>sectionName</code> chọn đúng listener.</li>
<li><code>chuyen-sang-https</code> không có backend: bộ lọc trả luôn 301. Ghi <code>port: 8443</code> vì kind của bạn đưa HTTPS ra cổng 8443.</li>
<li>Không viết <code>matches</code> thì mặc định là tiền tố <code>/</code>, tức khớp mọi request.</li>
<li>Route <code>labflow-api</code> có hai luật cùng path <code>/api</code>; luật sau đòi thêm header <code>x-ban-thu: v2</code>.</li>
</ul>
<p>Cuối cùng là đội báo cáo: Service của họ ở namespace riêng, route của bạn trỏ sang. Tệp <code>chay/k8s-3-4-gateway/baocao.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-3-4-baocao
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bao-cao
  namespace: bai-3-4-baocao
spec:
  replicas: 1
  selector:
    matchLabels:
      app: bao-cao
  template:
    metadata:
      labels:
        app: bao-cao
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo trang-bao-cao &gt; /www/bao-cao &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: bao-cao
  namespace: bai-3-4-baocao
spec:
  selector:
    app: bao-cao
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: bao-cao
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /bao-cao
      backendRefs:
        - name: bao-cao
          namespace: bai-3-4-baocao
          port: 80</code></pre>
<p>Tờ giấy đồng ý của đội báo cáo, đặt trong <em>namespace của họ</em>. Tệp <code>chay/k8s-3-4-gateway/referencegrant.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: ReferenceGrant
metadata:
  name: cho-route-labflow
  namespace: bai-3-4-baocao
spec:
  from:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      namespace: bai-3-4
  to:
    - group: ""
      kind: Service
      name: bao-cao</code></pre>
<p>Hai tệp còn lại. <code>chay/k8s-3-4-gateway/traefik-gateway-values.yaml</code> bật Gateway API cho Traefik và tắt Gateway mẫu của chart, vì ta tự viết:</p>
<pre><code class="language-yaml">providers:
  kubernetesGateway:
    enabled: true
gateway:
  enabled: false</code></pre>
<p>Và <code>chay/k8s-3-4-gateway/ingress-cu.yaml</code> là Ingress của bài 3.3 thêm hai annotation, để thử chuyển đổi ở mục 8:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
  annotations:
    cert-manager.io/cluster-issuer: labflow-ca-issuer
    traefik.ingress.kubernetes.io/router.middlewares: bai-3-3-gioi-han@kubernetescrd
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p>Phần quy tắc dùng chung cho các demo. Tệp <code>chay/k8s-3-4-gateway/mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (...tep) =&gt; tep.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
export const loai = (ds, kind) =&gt; ds.filter((d) =&gt; d.kind === kind);

export function hostKhop(a, b) {
  if (!a || !b || a === b) return true;
  const duoi = (h) =&gt; h.slice(1);
  if (a.startsWith('*.') &amp;&amp; b.startsWith('*.')) return duoi(a).endsWith(duoi(b)) || duoi(b).endsWith(duoi(a));
  if (a.startsWith('*.')) return b.endsWith(duoi(a)) &amp;&amp; b.length &gt; duoi(a).length;
  if (b.startsWith('*.')) return hostKhop(b, a);
  return false;
}

// trạng thái Accepted của một HTTPRoute đối với parentRefs[0]
export function gan(ds, route) {
  const cha = route.spec.parentRefs[0];
  const nsRoute = route.metadata.namespace;
  const nsCong = cha.namespace ?? nsRoute;
  const cong = loai(ds, 'Gateway').find((g) =&gt; g.metadata.name === cha.name &amp;&amp; g.metadata.namespace === nsCong);
  let nghe = (cong?.spec.listeners ?? []).filter((l) =&gt; !cha.sectionName || l.name === cha.sectionName);
  if (!nghe.length) return { ok: false, lyDo: 'NoMatchingParent', nghe: [] };
  const nhan = loai(ds, 'Namespace').find((n) =&gt; n.metadata.name === nsRoute)?.metadata.labels ?? {};
  nghe = nghe.filter((l) =&gt; {
    const n = l.allowedRoutes?.namespaces ?? {};
    const from = n.from ?? 'Same';
    if (from === 'All') return true;
    if (from === 'Same') return nsRoute === nsCong;
    return Object.entries(n.selector.matchLabels).every(([k, v]) =&gt; nhan[k] === v);
  });
  if (!nghe.length) return { ok: false, lyDo: 'NotAllowedByListeners', nghe: [] };
  const ten = route.spec.hostnames ?? [undefined];
  nghe = nghe.filter((l) =&gt; ten.some((h) =&gt; hostKhop(l.hostname, h)));
  if (!nghe.length) return { ok: false, lyDo: 'NoMatchingListenerHostname', nghe: [] };
  return { ok: true, lyDo: 'Accepted', nghe: nghe.map((l) =&gt; l.name) };
}

export function kiemRef(ds, route, ref) {
  const nsRoute = route.metadata.namespace;
  const ns = ref.namespace ?? nsRoute;
  if (ns !== nsRoute) {
    const duocPhep = loai(ds, 'ReferenceGrant').some((g) =&gt; g.metadata.namespace === ns
      &amp;&amp; g.spec.from.some((f) =&gt; f.kind === 'HTTPRoute' &amp;&amp; f.namespace === nsRoute)
      &amp;&amp; g.spec.to.some((t) =&gt; t.kind === 'Service' &amp;&amp; (!t.name || t.name === ref.name)));
    if (!duocPhep) return 'RefNotPermitted';
  }
  const co = loai(ds, 'Service').some((s) =&gt; s.metadata.namespace === ns &amp;&amp; s.metadata.name === ref.name);
  return co ? 'ResolvedRefs' : 'BackendNotFound';
}

function khopLuat(m, url, headers) {
  const p = { type: 'PathPrefix', value: '/', ...m.path };
  const manh = (s) =&gt; s.split('/').filter(Boolean);
  const khopPath = p.type === 'Exact' ? p.value === url : manh(p.value).every((x, i) =&gt; manh(url)[i] === x);
  return khopPath &amp;&amp; (m.headers ?? []).every((h) =&gt; headers[h.name.toLowerCase()] === h.value);
}

// độ cụ thể của hostname: tên chính xác &gt; đại diện (dài hơn thắng) &gt; không khai
const diemHost = (route, host) =&gt; Math.max(0, ...(route.spec.hostnames ?? [])
  .filter((h) =&gt; hostKhop(h, host)).map((h) =&gt; (h.startsWith('*.') ? h.length : 1000 + h.length)));

export function chon(ds, { cong, host, url, headers = {} }) {
  const ung = [];
  for (const route of loai(ds, 'HTTPRoute')) {
    const g = gan(ds, route);
    if (!g.ok || !g.nghe.includes(cong)) continue;
    if (route.spec.hostnames &amp;&amp; !route.spec.hostnames.some((h) =&gt; hostKhop(h, host))) continue;
    (route.spec.rules ?? []).forEach((luat, thuTu) =&gt; {
      for (const m of luat.matches ?? [{}]) {
        if (!khopLuat(m, url, headers)) continue;
        ung.push({ route, luat, thuTu, ten: &#96;&#36;{route.metadata.namespace}/&#36;{route.metadata.name}&#96;,
          diem: [diemHost(route, host), m.path?.type === 'Exact' ? 1 : 0, (m.path?.value ?? '/').length, (m.headers ?? []).length] });
      }
    });
  }
  ung.sort((a, b) =&gt; {
    for (let i = 0; i &lt; a.diem.length; i++) if (a.diem[i] !== b.diem[i]) return b.diem[i] - a.diem[i];
    return a.ten.localeCompare(b.ten) || a.thuTu - b.thuTu;
  });
  return ung[0] ?? null;
}

export function traLoi(ds, yc) {
  const k = chon(ds, yc);
  if (!k) return '404';
  const chuyen = k.luat.filters?.find((f) =&gt; f.type === 'RequestRedirect')?.requestRedirect;
  if (chuyen) return &#96;&#36;{chuyen.statusCode} → &#36;{chuyen.scheme}://&#36;{yc.host}:&#36;{chuyen.port}&#36;{yc.url}&#96;;
  const refs = (k.luat.backendRefs ?? []).map((r) =&gt; ({ ...r, weight: r.weight ?? 1 }));
  const tong = refs.reduce((s, r) =&gt; s + r.weight, 0);
  if (!tong) return '500';
  return refs.map((r) =&gt; {
    const dich = kiemRef(ds, k.route, r) === 'ResolvedRefs' ? r.name : '500';
    return refs.length &gt; 1 ? &#96;&#36;{dich} &#36;{Math.round((100 * r.weight) / tong)}%&#96; : dich;
  }).join(' + ');
}</code></pre>
<p>Kiểm thụt lề trước. Tệp <code>chay/k8s-3-4-gateway/01-doc-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { doc } from './mo-phong.mjs';

for (const f of ['app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml', 'referencegrant.yaml', 'ingress-cu.yaml', 'traefik-gateway-values.yaml']) {
  const ds = doc(f);
  const ten = ds.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;values: &#36;{Object.keys(d).join(', ')}&#96;));
  console.log(&#96;&#36;{f}:&#92;n  &#36;{ten.join('&#92;n  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/01-doc-manifest.mjs</code></pre>
<div class="out">app.yaml:
  Namespace/bai-3-4
  Deployment/labflow-web
  Service/labflow-web
  Deployment/labflow-api-v1
  Service/labflow-api-v1
  Deployment/labflow-api-v2
  Service/labflow-api-v2
gateway.yaml:
  Namespace/bai-3-4-cong
  Gateway/cua-vao
routes.yaml:
  HTTPRoute/chuyen-sang-https
  HTTPRoute/labflow-web
  HTTPRoute/labflow-api
baocao.yaml:
  Namespace/bai-3-4-baocao
  Deployment/bao-cao
  Service/bao-cao
  HTTPRoute/bao-cao
referencegrant.yaml:
  ReferenceGrant/cho-route-labflow
ingress-cu.yaml:
  Ingress/labflow
traefik-gateway-values.yaml:
  values: providers, gateway</div>

<h3>5. Gắn route: cái bắt tay hai chiều</h3>
<p>Route <em>xin</em> gắn vào cổng; cổng phải <em>đồng ý</em>. Controller ghi kết quả vào <code>status</code> của route. Hai điều kiện cần đọc: <strong>Accepted</strong> (route được cổng nhận) và <strong>ResolvedRefs</strong> (mọi thứ route trỏ tới đều tìm được và được phép).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Đúng cổng, đúng listener?</span><span class="lz-d">Sai <code>sectionName</code> hoặc <code>port</code> ⇒ NoMatchingParent. Sai tên hoặc namespace Gateway ⇒ thường không có status nào.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Namespace được phép?</span><span class="lz-d">Theo allowedRoutes. Không ⇒ NotAllowedByListeners.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Hostname có giao nhau?</span><span class="lz-d">Không ⇒ NoMatchingListenerHostname.</span></div>
<div class="lz-step"><span class="lz-k">Backend</span><span class="lz-t">Service có thật và được phép?</span><span class="lz-d">Không ⇒ BackendNotFound hoặc RefNotPermitted (ở ResolvedRefs).</span></div>
</div>
<p>Vì sao hai kiểu sai ở cửa 1 khác nhau? Status do controller của Gateway cha ghi. Trỏ đúng Gateway mà sai listener thì controller đó thấy route và trả lời "không khớp". Trỏ vào một Gateway không tồn tại thì thường chẳng controller nào nhận route là việc của mình, nên không ai viết gì. <strong>Lưu ý: mô phỏng trong bài gộp hai trường hợp này</strong> thành <code>NoMatchingParent</code>; nó cũng không xét <code>parentRefs[].port</code>.</p>
<p><strong>Status trông thế nào.</strong> Khối dưới là <em>minh hoạ cấu trúc, không phải output</em> (đã lược bớt trường), lấy tình huống <code>bao-cao</code> khi chưa có ReferenceGrant:</p>
<pre><code class="language-yaml"># minh hoạ cấu trúc, không phải output
status:
  parents:
    - parentRef:
        name: cua-vao
        namespace: bai-3-4-cong
        sectionName: https
      controllerName: traefik.io/gateway-controller
      conditions:
        - type: Accepted
          status: "True"
          reason: Accepted
        - type: ResolvedRefs
          status: "False"
          reason: RefNotPermitted</code></pre>
<p>Đọc từ trên xuống: <code>parents[]</code> có một mục cho mỗi cổng cha; <code>parentRef</code> nói đang trả lời về cổng nào; mỗi phần tử của <code>conditions[]</code> có <code>type</code> (câu hỏi), <code>status</code> (True, False hoặc Unknown) và <code>reason</code> (vì sao). Ở đây: route được nhận, nhưng tham chiếu bị từ chối.</p>
<p>Gateway cũng có <code>conditions</code> riêng, ở <code>status.conditions</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Accepted</span><span class="lz-t">Cấu hình được nhận</span><span class="lz-d">Controller thấy Gateway đủ hợp lệ để dựng cấu hình. Chưa nói gì về việc đã áp dụng.</span></div>
<div class="lz-step"><span class="lz-k">Programmed</span><span class="lz-t">Đã đưa xuống tầng chuyển tiếp</span><span class="lz-d">Controller đã sinh cấu hình cho phần thật sự chuyển request (data plane), dự kiến sẵn sàng ngay.</span></div>
</div>
<p>Ví dụ: Accepted True mà Programmed False nghĩa là "đơn hợp lệ nhưng cửa chưa dựng xong", hãy đọc <code>reason</code>. Cả hai True vẫn chưa chứng minh request chạy được: còn route và backend.</p>
<p><strong>ReferenceGrant</strong> (giấy cho phép tham chiếu) là quy tắc: một đối tượng bị trỏ tới từ namespace khác thì <em>chủ của nó</em> phải đồng ý. Giống kho của phòng bên: bạn không tự ghi vào sổ của mình là được vào, phòng bên phải ký. Secret TLS ở namespace khác cũng theo quy tắc này.</p>
<p>Tệp <code>chay/k8s-3-4-gateway/02-gan-route.mjs</code>:</p>
<pre><code class="language-javascript">import { doc, loai, gan, kiemRef } from './mo-phong.mjs';

const goc = doc('app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml');
const grant = doc('referencegrant.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute, ReferenceGrant)');
console.log('Bỏ qua: Secret TLS, GatewayClass, controller thật và việc ghi status vào API server.');

function bang(tieuDe, ds, chi) {
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  for (const r of loai(ds, 'HTTPRoute')) {
    if (chi &amp;&amp; !chi.includes(r.metadata.name)) continue;
    const g = gan(ds, r);
    const loi = (r.spec.rules ?? []).flatMap((l) =&gt; l.backendRefs ?? []).map((x) =&gt; kiemRef(ds, r, x)).find((x) =&gt; x !== 'ResolvedRefs');
    console.log(&#96;&#36;{r.metadata.name.padEnd(18)} Accepted=&#36;{g.ok ? 'True ' : &#96;False (&#36;{g.lyDo})&#96;}  ResolvedRefs=&#36;{loi ? &#96;False (&#36;{loi})&#96; : 'True'}&#96;);
  }
}
const sua = (fn) =&gt; { const b = structuredClone(goc); fn(b, (kind, ten) =&gt; b.find((d) =&gt; d.kind === kind &amp;&amp; d.metadata.name === ten)); return b; };

bang('Chưa apply referencegrant.yaml', goc);
bang('Đã apply referencegrant.yaml', [...goc, ...grant], ['bao-cao']);
bang('Gỡ nhãn cho-phep-vao khỏi namespace bai-3-4', sua((b, tim) =&gt; delete tim('Namespace', 'bai-3-4').metadata.labels), ['labflow-web', 'labflow-api']);
bang('Thêm hostname "*.labflow.test" cho listener https', sua((b, tim) =&gt; { tim('Gateway', 'cua-vao').spec.listeners[1].hostname = '*.labflow.test'; }), ['labflow-web']);
bang('Route trỏ sectionName: htps (gõ sai)', sua((b, tim) =&gt; { tim('HTTPRoute', 'labflow-web').spec.parentRefs[0].sectionName = 'htps'; }), ['labflow-web']);
bang('Gõ sai tên Service backend', sua((b, tim) =&gt; { tim('HTTPRoute', 'labflow-web').spec.rules[0].backendRefs[0].name = 'labflow-wed'; }), ['labflow-web']);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/02-gan-route.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute, ReferenceGrant)
Bỏ qua: Secret TLS, GatewayClass, controller thật và việc ghi status vào API server.

== Chưa apply referencegrant.yaml
chuyen-sang-https  Accepted=True   ResolvedRefs=True
labflow-web        Accepted=True   ResolvedRefs=True
labflow-api        Accepted=True   ResolvedRefs=True
bao-cao            Accepted=True   ResolvedRefs=False (RefNotPermitted)

== Đã apply referencegrant.yaml
bao-cao            Accepted=True   ResolvedRefs=True

== Gỡ nhãn cho-phep-vao khỏi namespace bai-3-4
labflow-web        Accepted=False (NotAllowedByListeners)  ResolvedRefs=True
labflow-api        Accepted=False (NotAllowedByListeners)  ResolvedRefs=True

== Thêm hostname "*.labflow.test" cho listener https
labflow-web        Accepted=False (NoMatchingListenerHostname)  ResolvedRefs=True

== Route trỏ sectionName: htps (gõ sai)
labflow-web        Accepted=False (NoMatchingParent)  ResolvedRefs=True

== Gõ sai tên Service backend
labflow-web        Accepted=True   ResolvedRefs=False (BackendNotFound)</div>
<p>Nhìn bảng đầu: <code>bao-cao</code> được nhận nhưng backend bị từ chối cho tới khi có ReferenceGrant. <code>Accepted=True</code> chưa có nghĩa là chạy được; phải đọc cả hai dòng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>*.labflow.test</code> không bao gồm <code>labflow.test</code>.</strong> Thêm hostname đại diện cho listener tưởng là "nhận hết tên miền của mình", nhưng tên gốc bị loại và route <code>labflow.test</code> rơi ra với <code>NoMatchingListenerHostname</code>. Muốn cả hai thì khai hai listener, hoặc không đặt hostname.</p></div>

<h3>6. Request nào đi đâu</h3>
<p>Khi nhiều luật cùng khớp, đặc tả quy định thứ tự. Tên miền cụ thể hơn được ưu tiên. Sau đó, hoà ở bậc nào mới xét bậc kế:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Path Exact</div><div class="lz-nsub">Khớp chính xác thắng khớp tiền tố.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tiền tố dài nhất</div><div class="lz-nsub">/api thắng /.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có điều kiện method</div><div class="lz-nsub">Demo không mô phỏng bậc này.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều điều kiện header hơn, rồi nhiều query hơn</div><div class="lz-nsub">Nhờ vậy luật x-ban-thu thắng dù viết sau.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Vẫn hoà</div><div class="lz-nsub">Giữa các route: route tạo trước thắng, rồi tên namespace/name theo bảng chữ cái. Trong một route: luật đứng trước.</div></div></div>
</div>
<p><code>PathPrefix</code> so theo <strong>từng đoạn</strong> và phân biệt hoa thường, nên <code>/apixyz</code> không thuộc <code>/api</code>. Không luật nào khớp thì 404. Backend trỏ sai thì phần lưu lượng đó nhận <strong>500</strong>. Service đúng nhưng không còn Pod ready thì đặc tả khuyên (SHOULD) trả <strong>503</strong>.</p>
<p>Tệp <code>chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code>:</p>
<pre><code class="language-javascript">import { doc, traLoi, hostKhop } from './mo-phong.mjs';

const ds = doc('app.yaml', 'gateway.yaml', 'routes.yaml', 'baocao.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute: matches, precedence)');
console.log('Bỏ qua: match theo method và query, thời điểm tạo route (coi như cùng lúc). Chưa apply ReferenceGrant.&#92;n');

const yc = [
  ['web', 'labflow.test', '/phong-lab/7'],
  ['https', 'labflow.test', '/'],
  ['https', 'labflow.test', '/api/info'],
  ['https', 'labflow.test', '/api/info', { 'x-ban-thu': 'v2' }],
  ['https', 'labflow.test', '/apixyz'],
  ['https', 'labflow.test', '/bao-cao'],
  ['https', 'api.labflow.test', '/api/info'],
];
for (const [cong, host, url, headers] of yc) {
  const them = headers ? ' +x-ban-thu: v2' : '';
  console.log(&#96;[&#36;{cong}] &#36;{host}&#36;{url}&#36;{them}&#92;n    → &#36;{traLoi(ds, { cong, host, url, headers })}&#96;);
}

console.log('&#92;nHostname đại diện *.labflow.test — hai bộ quy tắc khác nhau:');
console.log('tên                  Gateway API   Ingress');
for (const h of ['api.labflow.test', 'a.b.labflow.test', 'labflow.test']) {
  const motNhan = h.endsWith('.labflow.test') &amp;&amp; !h.slice(0, -'.labflow.test'.length).includes('.');
  console.log(&#96;&#36;{h.padEnd(20)} &#36;{(hostKhop('*.labflow.test', h) ? 'khớp' : 'không').padEnd(13)} &#36;{motNhan ? 'khớp' : 'không'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo gateway-api.sigs.k8s.io (HTTPRoute: matches, precedence)
Bỏ qua: match theo method và query, thời điểm tạo route (coi như cùng lúc). Chưa apply ReferenceGrant.

[web] labflow.test/phong-lab/7
    → 301 → https://labflow.test:8443/phong-lab/7
[https] labflow.test/
    → labflow-web
[https] labflow.test/api/info
    → labflow-api-v1 90% + labflow-api-v2 10%
[https] labflow.test/api/info +x-ban-thu: v2
    → labflow-api-v2
[https] labflow.test/apixyz
    → labflow-web
[https] labflow.test/bao-cao
    → 500
[https] api.labflow.test/api/info
    → 404

Hostname đại diện *.labflow.test — hai bộ quy tắc khác nhau:
tên                  Gateway API   Ingress
api.labflow.test     khớp          khớp
a.b.labflow.test     khớp          không
labflow.test         không         không</div>
<p>Ba điều đáng nhớ. <code>/bao-cao</code> trả 500 vì chưa có ReferenceGrant. <code>api.labflow.test</code> trả 404 vì không route nào khai tên đó, khác với Ingress của bài 3.3. Và hostname đại diện của Gateway API khớp <em>nhiều</em> nhãn con.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép wildcard từ Ingress sang mà tưởng nghĩa không đổi.</strong> Ở Ingress, <code>*.labflow.test</code> chỉ khớp một nhãn. Ở Gateway API nó khớp cả <code>a.b.labflow.test</code>, nên cửa mở rộng hơn bạn nghĩ. Chứng chỉ TLS đại diện thì vẫn chỉ phủ một nhãn, nên tên hai nhãn còn có thể lỗi chứng chỉ.</p></div>

<h3>7. Chia lưu lượng và thử bản mới bằng header</h3>
<p><strong>Canary</strong> (thả bản mới cho một phần nhỏ khách trước, như chim hoàng yến đi dò hầm mỏ) ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a> phải chỉnh tỉ lệ bằng số Pod. Ở đây tỉ lệ nằm trong <code>weight</code>: phần của một backend bằng weight của nó chia tổng weight. Không ghi thì là 1; ghi 0 là không nhận gì. Một bản chạy 1 Pod vẫn có thể nhận 50% hay 1%.</p>
<p>Demo dựng ba máy chủ Node thật. Đặc tả không buộc thuật toán chia cụ thể; demo xoay vòng đều nên ra số tròn. Tệp <code>chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code>:</p>
<pre><code class="language-javascript">// "Cổng" Node thật trên 127.0.0.1:19910, hai backend ở 19911 và 19912.
// Đọc đúng routes.yaml; KHÔNG phải Traefik.
import http from 'node:http';
import { doc, chon, kiemRef } from './mo-phong.mjs';

const ds = doc('app.yaml', 'gateway.yaml', 'routes.yaml');
const CONG = { 'labflow-api-v1': 19911, 'labflow-api-v2': 19912 };
const dem = new Map();

// chia theo trọng số, xoay vòng "mượt": mỗi lượt cộng weight, chọn số lớn nhất rồi trừ tổng
function chiaPhan(luat, refs) {
  const tong = refs.reduce((s, r) =&gt; s + (r.weight ?? 1), 0);
  const so = dem.get(luat) ?? refs.map(() =&gt; 0);
  refs.forEach((r, i) =&gt; (so[i] += r.weight ?? 1));
  const i = so.indexOf(Math.max(...so));
  so[i] -= tong;
  dem.set(luat, so);
  return refs[i];
}

const backend = (ten) =&gt; http.createServer((req, res) =&gt; res.end(&#96;&#36;{ten} x-qua-cong=&#36;{req.headers['x-qua-cong'] ?? '-'}&#96;));

const cong = http.createServer((req, res) =&gt; {
  const k = chon(ds, { cong: 'https', host: req.headers.host, url: req.url, headers: req.headers });
  if (!k) { res.statusCode = 404; return res.end('khong co luat'); }
  const ref = chiaPhan(k.luat, k.luat.backendRefs);
  if (kiemRef(ds, k.route, ref) !== 'ResolvedRefs') { res.statusCode = 500; return res.end('backendRef hong'); }
  const headers = { ...req.headers };
  for (const f of k.luat.filters ?? [])
    if (f.type === 'RequestHeaderModifier') for (const h of f.requestHeaderModifier.set) headers[h.name] = h.value;
  http.request({ host: '127.0.0.1', port: CONG[ref.name], path: req.url, headers, agent: false }, (r) =&gt; r.pipe(res))
    .on('error', () =&gt; { res.statusCode = 502; res.end('backend khong tra loi'); }).end();
});

const goi = (headers = {}) =&gt; new Promise((ok, hong) =&gt; {
  http.get({ host: '127.0.0.1', port: 19910, path: '/api/info', headers: { host: 'labflow.test', ...headers }, agent: false }, (res) =&gt; {
    let s = ''; res.on('data', (d) =&gt; (s += d)); res.on('end', () =&gt; ok(&#96;&#36;{res.statusCode} &#36;{s}&#96;));
  }).on('error', hong);
});

async function luot(nhan, n, headers) {
  dem.clear();
  const tk = {};
  for (let i = 0; i &lt; n; i++) { const r = await goi(headers); tk[r] = (tk[r] ?? 0) + 1; }
  console.log(&#96;&#92;n&#36;{nhan} — &#36;{n} request&#96;);
  for (const [r, c] of Object.entries(tk).sort()) console.log(&#96;  &#36;{String(c).padStart(3)} × &#36;{r}&#96;);
}

const may = [cong, backend('api-v1'), backend('api-v2')];
const hen = setTimeout(() =&gt; process.exit(1), 15000);
const refs = ds.find((d) =&gt; d.kind === 'HTTPRoute' &amp;&amp; d.metadata.name === 'labflow-api').spec.rules[0].backendRefs;
try {
  await Promise.all(may.map((s, i) =&gt; new Promise((ok, hong) =&gt; { s.once('error', hong); s.listen(19910 + i, '127.0.0.1', ok); })));
  console.log('Máy chủ Node thật trên 127.0.0.1 — đóng vai Gateway, KHÔNG phải controller thật');
  await luot(&#96;Trọng số trong routes.yaml: v1=&#36;{refs[0].weight}, v2=&#36;{refs[1].weight}&#96;, 100);
  await luot('Người thử gửi header x-ban-thu: v2', 20, { 'x-ban-thu': 'v2' });
  refs[0].weight = 50; refs[1].weight = 50;
  await luot('Đổi thành 50/50', 100);
  refs[1].name = 'labflow-api-v3';
  await luot('50/50 nhưng gõ sai tên backend thứ hai', 100);
  refs[0].weight = 100; refs[1].weight = 0;
  await luot('Quay lui: v1=100, backend hỏng weight=0', 100);
} finally {
  clearTimeout(hen);
  may.forEach((s) =&gt; s.close());
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code></pre>
<div class="out">Máy chủ Node thật trên 127.0.0.1 — đóng vai Gateway, KHÔNG phải controller thật

Trọng số trong routes.yaml: v1=90, v2=10 — 100 request
   90 × 200 api-v1 x-qua-cong=gateway
   10 × 200 api-v2 x-qua-cong=gateway

Người thử gửi header x-ban-thu: v2 — 20 request
   20 × 200 api-v2 x-qua-cong=-

Đổi thành 50/50 — 100 request
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 200 api-v2 x-qua-cong=gateway

50/50 nhưng gõ sai tên backend thứ hai — 100 request
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 500 backendRef hong

Quay lui: v1=100, backend hỏng weight=0 — 100 request
  100 × 200 api-v1 x-qua-cong=gateway</div>
<p>(Một lần chạy trên máy soạn: macOS arm64, Node 26.8.1.) Để ý <code>x-qua-cong=-</code> ở lượt header: bộ lọc thuộc về <em>từng luật</em>, luật thử nghiệm không khai bộ lọc nên không được thêm header. Lượt thứ tư cho thấy gõ sai một tên backend làm đúng phần của nó trả 500.</p>
<div class="callout ok"><p><strong>Thứ tự làm canary an toàn:</strong> (1) triển khai v2 với weight 0; (2) tự gọi bằng header <code>x-ban-thu: v2</code> để smoke-test; (3) nâng 10, xem tỉ lệ lỗi và độ trễ của riêng v2; (4) nâng dần; (5) hỏng thì đặt v2 về 0. Gateway API không tự đo và tự nâng; việc đó cần công cụ thêm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a>).</p></div>
<p>Header <code>x-ban-thu</code> không phải khoá bảo mật: ai biết tên đều gửi được. Đừng để bản v2 mở tính năng nhạy cảm chỉ vì "chưa ai biết header".</p>

<h3>8. Chuyển từ Ingress sang</h3>
<p>Phần host, path, Service dịch gần như máy móc. Phần annotation thì không. Chương trình sau chỉ để bạn <em>thấy</em> ranh giới đó. Tệp <code>chay/k8s-3-4-gateway/05-chuyen-tu-ingress.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chuyển đổi tối giản Ingress → HTTPRoute, rồi liệt kê phần phải làm tay.
import yaml from 'js-yaml';
import { doc } from './mo-phong.mjs';

const [ing] = doc('ingress-cu.yaml');
const route = ing.spec.rules.map((r) =&gt; ({
  apiVersion: 'gateway.networking.k8s.io/v1',
  kind: 'HTTPRoute',
  metadata: { name: r.host.replaceAll('.', '-'), namespace: ing.metadata.namespace },
  spec: {
    parentRefs: [{ name: 'cua-vao', namespace: 'bai-3-4-cong', sectionName: 'https' }],
    hostnames: [r.host],
    rules: r.http.paths.map((p) =&gt; ({
      matches: [{ path: { type: p.pathType === 'Exact' ? 'Exact' : 'PathPrefix', value: p.path } }],
      backendRefs: [{ name: p.backend.service.name, port: p.backend.service.port.number }],
    })),
  },
}));

console.log('Bản nháp do chương trình trong bài sinh (KHÔNG phải ingress2gateway), route đầu tiên:&#92;n');
console.log(yaml.dump(route[0], { noRefs: true }).trimEnd());
console.log(&#96;&#92;nSinh ra &#36;{route.length} HTTPRoute: &#36;{route.map((r) =&gt; r.metadata.name).join(', ')}&#96;);

console.log('&#92;nPhần KHÔNG tự chuyển được, người phải làm:');
console.log(&#96;  ingressClassName: &#36;{ing.spec.ingressClassName} → Gateway.spec.gatewayClassName&#96;);
for (const t of ing.spec.tls) console.log(&#96;  tls.secretName: &#36;{t.secretName} → listener HTTPS của Gateway (Secret khác namespace cần ReferenceGrant)&#96;);
for (const k of Object.keys(ing.metadata.annotations ?? {})) console.log(&#96;  annotation &#36;{k}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-4-gateway/05-chuyen-tu-ingress.mjs</code></pre>
<div class="out">Bản nháp do chương trình trong bài sinh (KHÔNG phải ingress2gateway), route đầu tiên:

apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-test
  namespace: bai-3-3
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: labflow-web
          port: 80
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80

Sinh ra 2 HTTPRoute: labflow-test, api-labflow-test

Phần KHÔNG tự chuyển được, người phải làm:
  ingressClassName: traefik → Gateway.spec.gatewayClassName
  tls.secretName: labflow-tls → listener HTTPS của Gateway (Secret khác namespace cần ReferenceGrant)
  annotation cert-manager.io/cluster-issuer
  annotation traefik.ingress.kubernetes.io/router.middlewares</div>
<p>Dự án Kubernetes có công cụ <strong>ingress2gateway</strong> sinh bản nháp thật. README của nó nói công cụ không nhằm chép annotation từ Ingress sang Gateway API. Cài (lệnh dưới cho macOS; hệ khác xem README) và chạy thử, đoạn này không chạy trong bài:</p>
<pre><code class="language-bash">brew install ingress2gateway
ingress2gateway print --providers=traefik --input-file=chay/k8s-3-4-gateway/ingress-cu.yaml -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có công cụ này) — trên máy bạn, cần thấy:</strong> YAML gồm Gateway và HTTPRoute, có thể kèm cảnh báo về phần không dịch được. Nếu bản bạn cài không hỗ trợ nguồn <code>traefik</code>, xem danh sách trong README. <strong>Đạt khi:</strong> bạn chỉ ra được ít nhất một khác biệt giữa bản nó sinh và <code>routes.yaml</code>.</p></div>
<h4>Viết lại đường dẫn: bộ lọc URLRewrite</h4>
<p>Với ingress-nginx, việc này thường nằm ở annotation <code>nginx.ingress.kubernetes.io/rewrite-target</code>: khách gọi <code>/api/info</code> nhưng ứng dụng chỉ hiểu <code>/info</code>. Gateway API có bộ lọc <code>URLRewrite</code>. Ví dụ thay tiền tố <code>/api</code> bằng <code>/</code>:</p>
<pre><code class="language-yaml">rules:
  - matches:
      - path:
          type: PathPrefix
          value: /api
    filters:
      - type: URLRewrite
        urlRewrite:
          path:
            type: ReplacePrefixMatch
            replacePrefixMatch: /
    backendRefs:
      - name: labflow-api-v1
        port: 80</code></pre>
<table>
<thead><tr><th>Khách gọi</th><th>Backend nhận</th></tr></thead>
<tbody>
<tr><td><code>/api/info</code></td><td><code>/info</code></td></tr>
<tr><td><code>/api</code></td><td><code>/</code></td></tr>
<tr><td><code>/apixyz</code></td><td>Không khớp luật này</td></tr>
</tbody>
</table>
<p>Mức hỗ trợ là <strong>Extended</strong>: controller có thể không làm, hãy tra trước. <code>ReplacePrefixMatch</code> chỉ đi với khớp <code>PathPrefix</code>, và một luật không dùng cùng lúc <code>URLRewrite</code> với <code>RequestRedirect</code>. Nó chỉ thay tiền tố, không có biểu thức chính quy; <code>rewrite-target</code> dùng nhóm bắt thì phải thiết kế lại. Đây chỉ là đoạn <code>rules</code> để minh hoạ, chưa chạy trong bài và mô phỏng không hỗ trợ. <strong>Đừng thêm vào <code>labflow-api</code></strong>: API mẫu phục vụ đúng <code>/api/info</code>, cắt tiền tố sẽ thành 404.</p>
<h4>Giới hạn tốc độ: đừng đánh rơi router.middlewares</h4>
<p>Annotation <code>router.middlewares: bai-3-3-gioi-han@kubernetescrd</code> nghĩa là: dùng Middleware tên <code>gioi-han</code> ở namespace <code>bai-3-3</code>. HTTPRoute không đọc annotation của Ingress. Bỏ sót thì <strong>route vẫn chạy, mọi thứ trông bình thường, nhưng lớp bảo vệ đã mất</strong>.</p>
<p>Cách gắn lại: Middleware phải <em>cùng namespace với route</em>, nên route ở <code>bai-3-4</code> cần một bản ở đó. Số dưới đây là ví dụ; hãy chép <code>spec</code> của Middleware đang chạy thật. (<code>ingress-cu.yaml</code> chỉ nêu tên, bài 3.3 không tạo Middleware này.)</p>
<pre><code class="language-yaml">apiVersion: traefik.io/v1alpha1
kind: Middleware
metadata:
  name: gioi-han
  namespace: bai-3-4
spec:
  rateLimit:
    average: 5
    burst: 10</code></pre>
<p>Rồi thêm bộ lọc <code>ExtensionRef</code> (trỏ tới đối tượng riêng của hãng) vào luật:</p>
<pre><code class="language-yaml">filters:
  - type: ExtensionRef
    extensionRef:
      group: traefik.io
      kind: Middleware
      name: gioi-han</code></pre>
<ul>
<li>Bộ lọc thuộc về <em>từng luật</em>. Annotation cũ áp cho cả Ingress, nên phải gắn vào mọi luật tương ứng. <code>labflow-api</code> có hai luật: quên luật header thì ai gửi <code>x-ban-thu: v2</code> sẽ né được giới hạn.</li>
<li>Luật đã có <code>filters</code> thì thêm phần tử vào danh sách đó, đừng viết khoá <code>filters</code> thứ hai.</li>
<li><code>ExtensionRef</code> là phần riêng theo hãng (Implementation-specific): đổi controller phải dịch lại. Traefik cần provider <code>kubernetesCRD</code> đang bật.</li>
<li>Trỏ tới Middleware không tồn tại thì đặc tả cấm bỏ qua bộ lọc: request phải nhận lỗi.</li>
</ul>
<p><strong>Thử lại giới hạn trước khi xoá Ingress.</strong> Dùng hàm <code>g</code> ở mục 10, bước 3, gọi dồn:</p>
<pre><code class="language-bash">for i in $(seq 1 50); do g -o /dev/null -w '%{http_code}&#92;n' https://labflow.test:8443/api/info; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> một phần request nhận 200, phần vượt ngưỡng nhận 429 (Too Many Requests). <strong>Đạt khi:</strong> có 429; lặp lại với <code>-H 'x-ban-thu: v2'</code> cũng có. Toàn 200 nghĩa là giới hạn chưa có tác dụng (hoặc bạn gọi chậm hơn ngưỡng): chưa được xoá Ingress.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm kê</span><span class="lz-d">Mọi Ingress, annotation, hành vi ngầm (timeout, giới hạn kích thước, chuyển hướng).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chạy song song</span><span class="lz-d">Gateway mới có địa chỉ hoặc tên thử riêng; Ingress cũ giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">So kết quả</span><span class="lz-d">Cùng bộ request, so mã trạng thái, header, đích đến.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chuyển từng host</span><span class="lz-d">Đổi DNS dần, giữ đường lùi, rồi mới xoá Ingress.</span></div>
</div>

<h3>9. Có nên dùng ngay không</h3>
<table>
<thead><tr><th>Hoàn cảnh</th><th>Gợi ý</th></tr></thead>
<tbody>
<tr><td>Dự án mới trên cụm có controller hỗ trợ Gateway API</td><td>Dùng Gateway API luôn.</td></tr>
<tr><td>Đang chạy ingress-nginx</td><td>Phải chuyển, vì dự án đó đã ngừng bảo trì từ sau 03/2026. Đích có thể là Gateway API, hoặc tạm thời một controller Ingress còn được bảo trì.</td></tr>
<tr><td>Ingress đơn giản, controller còn được vá</td><td>Không gấp. Học Gateway API, lên lịch chuyển.</td></tr>
<tr><td>Cần tính năng chỉ có ở Experimental</td><td>Cân nhắc kỹ: nâng cấp có thể phá vỡ cấu hình.</td></tr>
<tr><td>Công ty khách đã chọn sẵn cửa vào</td><td>Theo cái đang có; đề xuất bằng văn bản nếu thấy rủi ro.</td></tr>
<tr><td>Một VPS, Docker Compose</td><td>Không dùng. Xem mục 14.</td></tr>
</tbody>
</table>
<p>Trước khi quyết, trả lời ba câu: controller của bạn tuân thủ phiên bản nào; tính năng bạn cần là Core hay Extended; ai sẽ nâng cấp CRD (CRD dùng chung cho cả cụm).</p>

<h3>10. Chạy thử từng bước trên cụm kind của bạn</h3>
<p><strong>Bước 1 — dọn Ingress cũ, cài CRD, bật Gateway API cho Traefik.</strong> Ingress của bài 3.3 cũng khai <code>labflow.test</code>, nên xoá namespace đó để khỏi lẫn. Đây là lối tắt của bài thực hành; hệ thống thật thì theo mục 8: chạy song song, thử xong (kể cả giới hạn tốc độ) mới xoá. Cờ <code>--server-side</code> để API server tự gộp thay đổi; apply kiểu client chép cả manifest vào một annotation, mà CRD lớn có thể vượt giới hạn độ dài annotation và bị từ chối. Trang Getting started của dự án cũng dùng cờ này.</p>
<pre><code class="language-bash">kubectl delete namespace bai-3-3 --ignore-not-found
kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml
helm repo add traefik https://traefik.github.io/charts
helm repo update
helm upgrade --install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml -f chay/k8s-3-4-gateway/traefik-gateway-values.yaml
kubectl -n traefik rollout status deploy/traefik
kubectl get gatewayclass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> các CRD được tạo; rollout thành công; GatewayClass <code>traefik</code>, controller <code>traefik.io/gateway-controller</code>, cột ACCEPTED là True. <strong>Đạt khi:</strong> có đúng lớp đó. Tệp <code>traefik-values.yaml</code> lấy từ bài 3.3.</p></div>
<p><strong>Bước 2 — ứng dụng, Secret TLS, cổng, tuyến.</strong> Secret phải nằm cùng namespace với Gateway:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-3-4-gateway/app.yaml -f chay/k8s-3-4-gateway/gateway.yaml
mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/gw.key -out ~/hoc-tls/gw.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test
kubectl -n bai-3-4-cong create secret tls labflow-tls --cert="$HOME/hoc-tls/gw.crt" --key="$HOME/hoc-tls/gw.key"
kubectl apply -f chay/k8s-3-4-gateway/routes.yaml -f chay/k8s-3-4-gateway/baocao.yaml
kubectl -n bai-3-4-cong get gateway cua-vao
kubectl -n bai-3-4 get httproute
kubectl -n bai-3-4 get httproute bao-cao -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Gateway có PROGRAMMED là True (cột này là condition <code>Programmed</code> ở mục 5: cấu hình đã được đưa xuống tầng chuyển tiếp; ADDRESS có thể trống vì không có LoadBalancer); có ba route trong <code>bai-3-4</code>; trong <code>status.parents[].conditions</code> của <code>bao-cao</code>, Accepted là True còn ResolvedRefs là False với reason <code>RefNotPermitted</code>. <strong>Đạt khi:</strong> bạn tự tìm được dòng reason đó.</p></div>
<p><strong>Bước 3 — gọi thử.</strong></p>
<pre><code class="language-bash">curl -i --resolve labflow.test:8080:127.0.0.1 http://labflow.test:8080/api/info
g() { curl -s --cacert "$HOME/hoc-tls/gw.crt" --resolve labflow.test:8443:127.0.0.1 "$@"; }
g https://labflow.test:8443/
for i in $(seq 1 100); do g https://labflow.test:8443/api/info; done | sort | uniq -c
g -H 'x-ban-thu: v2' https://labflow.test:8443/api/info
g -o /dev/null -w '%{http_code}' https://labflow.test:8443/bao-cao
kubectl apply -f chay/k8s-3-4-gateway/referencegrant.yaml
g https://labflow.test:8443/bao-cao</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu trả 301 với <code>Location</code> trỏ sang https cổng 8443; web trả <code>web-labflow</code>; 100 lượt chia nghiêng mạnh về <code>api-v1</code>, quanh tỉ lệ 90/10 (không nhất thiết đúng từng con số); có header thì luôn <code>api-v2</code>; <code>/bao-cao</code> trả 500, và sau ReferenceGrant vài giây thì trả <code>trang-bao-cao</code>. <strong>Đạt khi:</strong> bạn thấy 500 đổi thành nội dung mà không sửa route.</p></div>
<p><strong>Bước 4 — dọn.</strong></p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-3-4-gateway/referencegrant.yaml -f chay/k8s-3-4-gateway/baocao.yaml -f chay/k8s-3-4-gateway/routes.yaml
kubectl delete -f chay/k8s-3-4-gateway/gateway.yaml -f chay/k8s-3-4-gateway/app.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> các đối tượng và ba namespace biến mất. <strong>Đạt khi:</strong> <code>kubectl get httproute -A</code> không còn route của bài. Giữ lại nếu muốn làm ngay <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">lab 3.5</a>.</p></div>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nạp CRD, kiểm hình dạng và lưu GatewayClass, Gateway, HTTPRoute, ReferenceGrant.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gateway controller (Pod Traefik)</div><div class="lz-nsub">Theo dõi các đối tượng đó, ghi status, tự cấu hình lại. Ở bài này cũng chính nó nhận request.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Service và EndpointSlice</div><div class="lz-nsub">Danh sách Pod ready mà controller gửi tới.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + CNI</div><div class="lz-nsub">Chạy Pod và nối mạng. hostPort của Traefik đi qua tầng này.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS, kube-proxy, scheduler</div><div class="lz-nsub">Không đọc HTTPRoute. Chúng làm việc cũ của mình.</div></div></div>
</div>

<h3>12. "Nếu… thì sao"</h3>
<ul>
<li><strong>Route đúng mà vẫn 404?</strong> Đọc status trước. Rồi kiểm hostname, listener (gọi cổng 80 hay 443), path.</li>
<li><strong>Route không có status nào?</strong> Chưa controller nào nhận: kiểm tên trong <code>parentRefs</code>, GatewayClass, và Pod controller.</li>
<li><strong>Nhận 500?</strong> Xem ResolvedRefs: sai tên Service, hoặc thiếu ReferenceGrant.</li>
<li><strong>Nhận 503?</strong> Xem EndpointSlice: backend có Pod ready không.</li>
<li><strong>Canary 10% mà Pod v2 không lên?</strong> Phần của v2 không tự dồn về v1; hãy đặt weight 0 trước, sửa xong mới nâng.</li>
<li><strong>Việc xử lý rất lâu?</strong> Cửa vào mới không bỏ được hạn chờ phía trước. cuongthai.com đã gặp Cloudflare cắt request quá khoảng 100–125 giây (lỗi 524).</li>
</ul>

<h3>13. Góc kẻ xấu</h3>
<table>
<thead><tr><th>Cách lợi dụng</th><th>Phòng</th></tr></thead>
<tbody>
<tr><td>Ở namespace được phép, tạo route trùng hostname nhưng path dài hơn để hút request đăng nhập</td><td>Chỉ cho namespace đáng tin gắn vào; tách listener theo hostname; review route như mã</td></tr>
<tr><td>Tự gắn nhãn <code>cho-phep-vao</code> lên namespace của mình</td><td>Quyền sửa namespace chỉ cho đội nền tảng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a>)</td></tr>
<tr><td>Lợi dụng ReferenceGrant quá rộng để trỏ vào Service nội bộ khác</td><td>Ghi rõ <code>name</code> trong <code>to</code>; rà định kỳ</td></tr>
<tr><td>Gửi header thử nghiệm để vào bản chưa hoàn thiện</td><td>Bản v2 vẫn phải kiểm đăng nhập và quyền như v1</td></tr>
<tr><td>Tấn công controller cũ</td><td>Theo dõi bản vá; cửa vào phơi ra internet nên vá nhanh (bài học CVE-2025-1974 ở bài 3.3)</td></tr>
</tbody>
</table>

<h3>14. cuongthai.com: khi nào một VPS vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS, deploy bằng cách kéo ảnh về và tráo container, rồi smoke-test. <strong>Với quy mô đó, nginx là đủ</strong>; thêm Gateway API chỉ có nghĩa khi đã có cụm vì lý do khác.</p></div>
<p>Điều đáng mượn ý là thứ tự "thử rồi mới cho khách vào". Hiện smoke-test chạy <em>sau</em> khi tráo. Ngày 02/07/2026, bản build thiếu route <code>/api/v1/gifs</code> đã lên production. Với weight 0 cộng header thử, route 404 có thể bị phát hiện <em>trước</em> khi khách nào chạm vào. Nhưng nó chỉ bắt được nếu smoke-test có gọi route đó.</p>
<p>Ngày 18/08/2026 (ảnh dựng nhầm, API 502 khoảng bảy phút): thứ chặn Pod hỏng nhận khách là readiness probe cùng <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">cập nhật dần</a>, không phải Gateway. Bản đang tráo trên một VPS xem lại ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">tráo container mà không rơi request</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội nền tảng giữ GatewayClass, Gateway, chứng chỉ và lịch nâng CRD; đội ứng dụng giữ HTTPRoute trong repo của mình.</li>
<li>Manifest nằm trong Git, review như mã, đưa lên bằng CI hoặc GitOps, không <code>kubectl apply</code> tay lên production.</li>
<li>Mỗi môi trường tách namespace hoặc tách cụm; dev chỉ đọc production.</li>
<li>Cảnh báo khi route mất Accepted hoặc ResolvedRefs, và khi tỉ lệ 5xx của backend mới tăng.</li>
<li>Runbook ghi rõ lệnh đưa weight bản mới về 0.</li>
<li>Dự án outsourcing: hỏi trước khách đang dùng Ingress hay Gateway, controller nào, bản nào.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) Gateway API khác Ingress thế nào?</strong> Mẫu: "Ingress gộp mọi thứ vào một đối tượng và đã đóng băng. Gateway API tách GatewayClass, Gateway, HTTPRoute theo vai, có sẵn chia trọng số và khớp header." <em>Đào sâu:</em> vì sao tách vai lại quan trọng? (đội ứng dụng đổi route mà không chạm được chứng chỉ). <em>Lỗi hay gặp:</em> nói Ingress đã bị gỡ.</p>
<p><strong>(Fresher) HTTPRoute apply thành công mà không vào được, bạn làm gì?</strong> Mẫu: "Đọc status: Accepted, ResolvedRefs và reason; rồi mới tới Service, EndpointSlice, DNS." <em>Đào sâu:</em> vì sao apply thành công mà vẫn sai? (API server chỉ kiểm hình dạng; controller mới kiểm quan hệ). <em>Lỗi:</em> xoá rồi apply lại.</p>
<p><strong>(1–2 năm) ReferenceGrant để làm gì, đặt ở đâu?</strong> Mẫu: "Đặt ở namespace của đối tượng bị trỏ tới, để chủ của nó đồng ý cho tham chiếu chéo." <em>Đào sâu:</em> vì sao không để bên trỏ tự khai? (khi đó ai cũng tự cấp quyền cho mình). <em>Lỗi:</em> đặt nó ở namespace của route.</p>
<p><strong>(3+ năm) Chuyển từ ingress-nginx sang Gateway API thế nào?</strong> Mẫu: "Kiểm kê annotation, đối chiếu tính năng Core/Extended của controller đích, chạy song song, so kết quả, chuyển từng host, giữ đường lùi." <em>Đào sâu:</em> cái gì dễ đổi hành vi nhất? (so path, wildcard, timeout, viết lại đường dẫn). <em>Lỗi:</em> tin công cụ chuyển đổi dịch đủ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Đồng đội bảo "luật có header phải viết lên trước mới chạy". Đảo thứ tự hai luật của <code>labflow-api</code> trong <code>routes.yaml</code>, chạy <code>node chay/k8s-3-4-gateway/03-dinh-tuyen.mjs</code>, rồi trả lại.</li>
<li>Đổi weight thành 70 và 30, chạy <code>node chay/k8s-3-4-gateway/04-chia-luu-luong.mjs</code>, rồi trả lại.</li>
<li>Xoá hai dòng <code>labels:</code> và <code>cho-phep-vao: "co"</code> đầu tệp <code>app.yaml</code>, chạy <code>node chay/k8s-3-4-gateway/02-gan-route.mjs</code>, đọc bảng đầu, rồi trả lại.</li>
<li>Nếu có cụm kind: làm mục 10, bước 1–3.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1: output không đổi; bước 2: lượt đầu ra 70 × api-v1 và 30 × api-v2; bước 3: <code>labflow-web</code>, <code>labflow-api</code>, <code>bao-cao</code> đều báo <code>NotAllowedByListeners</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GatewayClass (loại cổng)</span><span class="v">Nói controller nào thực thi.</span></div>
<div class="kv"><span class="k">Gateway (cổng)</span><span class="v">Listener, TLS và quyền gắn route.</span></div>
<div class="kv"><span class="k">HTTPRoute (tuyến HTTP)</span><span class="v">Luật khớp, bộ lọc, backend, trọng số.</span></div>
<div class="kv"><span class="k">Listener (chỗ nghe)</span><span class="v">Một cặp giao thức và cổng trên Gateway.</span></div>
<div class="kv"><span class="k">ReferenceGrant (giấy cho phép tham chiếu)</span><span class="v">Đồng ý cho namespace khác trỏ vào.</span></div>
<div class="kv"><span class="k">CRD (định nghĩa tài nguyên tự thêm)</span><span class="v">Cách Gateway API được nạp vào cụm.</span></div>
<div class="kv"><span class="k">Standard channel (kênh ổn định)</span><span class="v">Bộ CRD khuyên dùng mặc định.</span></div>
<div class="kv"><span class="k">Canary (thả thử một phần)</span><span class="v">Bản mới chỉ nhận một phần lưu lượng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ingress đã đóng băng nhưng không bị gỡ; Gateway API là hướng dự án Kubernetes khuyên dùng.</li>
<li>GatewayClass, Gateway, HTTPRoute tách trách nhiệm theo vai; cần cả CRD lẫn controller.</li>
<li>Route phải được cổng nhận (Accepted) và tham chiếu hợp lệ (ResolvedRefs).</li>
<li>Ưu tiên theo độ cụ thể của luật, không theo thứ tự viết, trừ khi hoà hẳn.</li>
<li><code>weight</code> và khớp header cho phép smoke-test bản mới trước khi mở dần.</li>
<li>Chuyển hay không tuỳ controller, annotation đang dùng và người sẽ vận hành; một VPS với nginx vẫn đủ cho quy mô nhỏ.</li>
</ul>

<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Gateway API — tài liệu dự án</span><span class="lc-sub">Khái niệm, đặc tả, kênh phát hành và hướng dẫn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/gateway/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Gateway API</span><span class="lc-sub">Bản giới thiệu ngắn trong tài liệu chính của Kubernetes.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/docs/implementations/list/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Danh sách controller</span><span class="lc-sub">Xem controller của bạn tuân thủ phiên bản nào.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/ingress2gateway" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">ingress2gateway</span><span class="lc-sub">Công cụ sinh bản nháp chuyển từ Ingress.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: Follow a request through every network layer & Project Milestone 3|||3.5 — 🧪 Lab chương 3: Lần theo request qua từng lớp mạng & Mốc dự án 3",
      slug: "k8s-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa mạng LabFlow bị hỏng (Service, DNS, Ingress + TLS, HTTPRoute), viết hàm chẩn đoán, smoke-test qua HTTPS và đưa đề tài của bạn qua Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · 🧪 Lab 3 + 🛠 Project milestone 3</span>
<h2>A request arrives only when every network layer is right, and you fix them one layer at a time</h2>
<p class="lead">You inherit LabFlow's network in a broken state: visitors cannot get in, the API cannot call the notification service, and Redis is wide open. You fix it until the checker scores 10/10, write a diagnosis function, turn the HTTPS smoke test (a quick trial call) green, then do project milestone 3.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 — the four kinds of location</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2 — reverse proxy and HTTPS</a>: a reverse proxy (a server in front that receives requests and passes them inward) picks a target by a fixed priority order and holds the HTTPS certificate. This lab does not teach that again; it makes you do the same job with Kubernetes objects.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 Service</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">3.2 Cluster DNS</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">3.3 Ingress and TLS</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">3.4 Gateway API</a>. If you forget something, open that lesson and come back. The programs print Vietnamese messages: <code>PASS</code>/<code>FAIL</code> are in English, "kiểm tra đạt" means checks passed, "đích dùng được" means usable endpoints, "KẾT QUẢ: ĐẠT" means result: passed.</p>
<h3>1. Context — the SWP391 demo is tomorrow and the web does not open</h3>
<p>Made-up scenario: your project group moves LabFlow (a lab-room booking app) onto a kind cluster. A teammate wrote the network part at midnight, never tried it, and went to bed. In the morning you get four YAML files and one sentence: "please make it run".</p>
<p>Everyday picture: a building receiving visitors. The <strong>door guard</strong> shows the building's identity papers (TLS — the encryption layer of HTTPS). The <strong>receptionist</strong> reads which company and room the visitor asks for (Ingress or Gateway). The <strong>internal directory</strong> turns a room name into an extension number (DNS). The room's <strong>switchboard number</strong> forwards to whoever is on duty (Service). If any stage is wrong the visitor "reaches nobody", but each stage fails in its own way.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Grade the starter</span><span class="lz-d">See 0/10 and read each error.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Walk inside the cluster</span><span class="lz-d">Pod calls Pod: name, directory, port.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Walk in from outside</span><span class="lz-d">Real HTTPS on your machine, peeling one error layer at a time.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Write chanDoan</span><span class="lz-d">From symptoms, point to the layer to inspect.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Check on your kind cluster</span><span class="lz-d">Call it for real, break it, fix it.</span></div><div class="lz-step"><span class="lz-k">Station 6</span><span class="lz-t">Milestone 3</span><span class="lz-d">Service, Ingress and TLS for your topic.</span></div></div>
<h3>2. Where you are in the cluster</h3>
<p>This is the path of a request from the browser to your app. When it breaks, the first question is: <strong>how far did the request get?</strong></p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cluster entry (port 8443 on your machine)</div><div class="lz-nsub">With the kind cluster of lesson 0.1, port 8443 maps to port 443 of the control-plane node, where the Traefik Pod runs.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controller: TLS handshake</div><div class="lz-nsub">Presents the certificate from a Secret. Wrong Secret and the visitor sees a default certificate.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controller: picks an Ingress or HTTPRoute rule</div><div class="lz-nsub">By host name and path. No matching rule means 404.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service and EndpointSlice</div><div class="lz-nsub">The directory records Pod addresses, ports, and a ready flag per address. No address, no port, or no ready address means there is nobody to forward to.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pod: the port the app listens on</div><div class="lz-nsub">targetPort must be that port.</div></div></div></div>
<table><thead><tr><th>Component</th><th>Its job in this lab</th></tr></thead><tbody><tr><td>API server + etcd</td><td>Accepts and stores Service, Ingress, Gateway, HTTPRoute, Secret</td></tr><tr><td>EndpointSlice controller</td><td>Matches Services with Pods and writes the directory</td></tr><tr><td>kube-proxy</td><td>Turns Services into packet forwarding rules on each node</td></tr><tr><td>CoreDNS</td><td>Answers Pods asking for <code>redis</code> or <code>thong-bao.labflow-lab3-tb</code>. It does not resolve public names for visitors</td></tr><tr><td>kubelet</td><td>Runs readinessProbe (the readiness check), writes <code>resolv.conf</code>, injects environment variables</td></tr><tr><td>Traefik (an extra Pod you install)</td><td>Reads Ingress and HTTPRoute, receives the real outside requests</td></tr></tbody></table>
<h3>3. The task — numbered requirements</h3>
<p>Three namespaces (the cluster's "departments"): <code>labflow-lab3</code> (web, API, Redis), <code>labflow-lab3-tb</code> (another team's notification service), <code>labflow-lab3-cong</code> (the platform team's Gateway). The last two are already correct. Keep file names and object names.</p>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody><tr><td>N1</td><td>The web and API Services select Pods</td><td>3.1</td></tr><tr><td>N2</td><td><code>targetPort</code> leads to the port the app really listens on</td><td>3.1</td></tr><tr><td>N3</td><td>Redis is reachable only inside the cluster (ClusterIP)</td><td>3.1</td></tr><tr><td>N4</td><td>The API declares <code>REDIS_PORT</code> as a number <strong>and</strong> sets <code>enableServiceLinks: false</code> (the lab asks for both, to be safe)</td><td>3.1</td></tr><tr><td>N5</td><td><code>THONG_BAO_URL</code> resolves from the API's namespace</td><td>3.2</td></tr><tr><td>N6</td><td>Ingress has <code>ingressClassName: traefik</code>; backends use the <em>Service</em> port</td><td>3.3</td></tr><tr><td>N7</td><td>Paths use <code>pathType: Prefix</code></td><td>3.3</td></tr><tr><td>N8</td><td>TLS uses the Secret <code>labflow-tls</code> and lists every host</td><td>3.3</td></tr><tr><td>N9</td><td>The HTTPRoute is accepted by the Gateway <code>cua-vao</code></td><td>3.4</td></tr><tr><td>N10</td><td>Canary (a small share of visitors tries the new version) 90/10, and every backend exists</td><td>3.4</td></tr></tbody></table>
<p><strong>Coding part.</strong> In <code>chan-doan.mjs</code>, the function <code>chanDoan(q)</code> ("diagnose") receives four facts you observed: <code>dnsError</code> (name lookup error code or <code>null</code>), <code>endpoints</code> (list of targets, each with a <code>ready</code> flag), <code>tcp</code> (<code>ok</code>, <code>ECONNREFUSED</code> = refused, <code>TIMEOUT</code>) and <code>status</code> (HTTP code). It returns exactly one string:</p>
<table><thead><tr><th>Return value</th><th>Meaning: go and look at</th></tr></thead><tbody><tr><td><code>fix-name</code></td><td>Wrong name or missing namespace (<code>ENOTFOUND</code>)</td></tr><tr><td><code>check-dns-server</code></td><td>No DNS answer received: CoreDNS and the path to it</td></tr><tr><td><code>check-selector</code></td><td>No usable target (an address with a port): selector, namespace, <code>targetPort</code> name</td></tr><tr><td><code>check-readiness</code></td><td>Targets exist but none is ready</td></tr><tr><td><code>check-port</code></td><td>Ready target but refused: the port the app really listens on</td></tr><tr><td><code>check-network</code></td><td>Timed out: NetworkPolicy (traffic rules between Pods), network path</td></tr><tr><td><code>check-app</code></td><td>Connected, HTTP status 400 or higher: the app's logs</td></tr><tr><td><code>ok</code></td><td>The path works</td></tr></tbody></table>
<p><strong>Read <code>check-selector</code> correctly on a real cluster.</strong> A wrong selector or namespace gives no addresses; a wrong port name may still give addresses but no port, so you must read the PORTS column too. For the Service <code>labflow-api</code>, <code>kubectl get endpointslices</code> usually shows (a summary of the rules, not output from a real run):</p>
<table><thead><tr><th>Situation</th><th>ENDPOINTS column</th><th>PORTS column</th><th>Conclusion</th></tr></thead><tbody><tr><td>Correct configuration</td><td>the Pod IPs</td><td><code>3000</code></td><td>Targets exist; check the ready flag next</td></tr><tr><td>Wrong selector or namespace</td><td><code>&lt;unset&gt;</code></td><td><code>&lt;unset&gt;</code></td><td>No address: <code>check-selector</code></td></tr><tr><td><code>targetPort</code> is a name no Pod declares</td><td>may still be the Pod IPs</td><td><code>&lt;unset&gt;</code></td><td>Addresses without a port: also <code>check-selector</code></td></tr></tbody></table>
<p>So when you feed facts to <code>chanDoan</code>, an address without a port does not count as a target: pass an empty <code>endpoints</code>. The lab's walk-through program merges both broken cases into "0 usable endpoints".</p>
<h3>4. Starter code — copy it and run it</h3>
<p>No cluster needed here. You need Node 22.18 or newer, the <code>js-yaml</code> package and the <code>openssl</code> command. On Windows, type inside WSL (Linux running inside Windows). Every result block in this lesson is a real run on the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1 client only).</p>
<pre><code class="language-bash">mkdir -p lab-3-5/chay/k8s-3-5-lab/{nen,starter,solution,moc-3} lab-3-5/tmp
cd lab-3-5
npm init -y
npm install js-yaml@4</code></pre>
<p>The base file is already correct: web, API v2, Redis, the notification service and the Gateway. Save as <code>nen/00-nen.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3-tb
---
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3-cong
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-web, namespace: labflow-lab3 }
spec:
  replicas: 2
  selector: { matchLabels: { app: labflow-web } }
  template:
    metadata: { labels: { app: labflow-web } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-api-v2, namespace: labflow-lab3 }
spec:
  replicas: 1
  selector: { matchLabels: { app: labflow-api-v2 } }
  template:
    metadata: { labels: { app: labflow-api-v2 } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v2 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: v1
kind: Service
metadata: { name: labflow-api-v2, namespace: labflow-lab3 }
spec:
  selector: { app: labflow-api-v2 }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab3 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7
          ports: [{ name: redis, containerPort: 6379 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thong-bao, namespace: labflow-lab3-tb }
spec:
  replicas: 1
  selector: { matchLabels: { app: thong-bao } }
  template:
    metadata: { labels: { app: thong-bao } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo thong-bao &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: v1
kind: Service
metadata: { name: thong-bao, namespace: labflow-lab3-tb }
spec:
  selector: { app: thong-bao }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: cua-vao, namespace: labflow-lab3-cong }
spec:
  gatewayClassName: traefik
  listeners:
    - name: https
      protocol: HTTPS
      port: 8443
      tls:
        mode: Terminate
        certificateRefs: [{ name: labflow-tls }]
      allowedRoutes:
        namespaces:
          from: Selector
          selector: { matchLabels: { cho-phep-vao: "co" } }</code></pre>
<p>Save the next five files into <code>starter/</code>. They contain mistakes: do not fix them yet.</p>
<p><code>starter/10-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
          env:
            - name: REDIS_HOST
              value: redis
            - name: THONG_BAO_URL
              value: http://thong-bao
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http</code></pre>
<p><code>starter/20-services.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab3
spec:
  selector:
    app: web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: web
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab3
spec:
  type: NodePort
  selector:
    app: redis
  ports:
    - name: redis
      port: 6379
      targetPort: redis</code></pre>
<p><code>starter/30-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow-lab3
spec:
  tls:
    - hosts:
        - labflow.test
      secretName: labflow-cert
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Exact
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Exact
            backend:
              service:
                name: labflow-api
                port:
                  number: 3000
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><code>starter/40-route.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  parentRefs:
    - name: cua-vao
      namespace: labflow-lab3-cong
      sectionName: websecure
  hostnames:
    - moi.labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 3000</code></pre>
<p><code>starter/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// q = { dnsError, endpoints: [{ ready }], tcp, status }
export function chanDoan(q) {
  if (q.dnsError) return 'fix-name';
  if (q.tcp !== 'ok') return 'check-network';
  return 'ok';
}</code></pre>
<p>The shared rule library, saved as <code>mang.mjs</code> directly in <code>chay/k8s-3-5-lab/</code>. It models a small part of chapter 3: selectors, <code>targetPort</code>, DNS search suffixes, Ingress path matching, HTTPRoute attachment.</p>
<pre><code class="language-javascript">// A SMALL model of chapter 3 rules. It reads your YAML; it is not Kubernetes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const root = path.dirname(fileURLToPath(import.meta.url));
export const NS = 'labflow-lab3';

export function load(dir) {
  const files = [&#96;&#36;{root}/nen/00-nen.yaml&#96;,
    ...fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort().map((f) =&gt; &#96;&#36;{dir}/&#36;{f}&#96;)];
  return files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(f, 'utf8'))).filter(Boolean);
}
export const all = (objs, kind) =&gt; objs.filter((o) =&gt; o.kind === kind);
export const get = (objs, kind, name, ns = NS) =&gt;
  all(objs, kind).find((o) =&gt; o.metadata.name === name &amp;&amp; (kind === 'Namespace' || o.metadata.namespace === ns));
const matches = (selector, labels = {}) =&gt; !!selector &amp;&amp; Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);

// the port the app inside the container really listens on
export function listenPort(c) {
  if (c.image.startsWith('redis:')) return 6379;
  return Number((c.args ?? []).join(' ').match(/httpd .*?-p (&#92;d+)/)?.[1]);
}

// endpoints of one Service port (all Pods are assumed to be created)
export function endpoints(objs, svc, port = svc.spec.ports[0]) {
  const out = [];
  for (const d of all(objs, 'Deployment')) {
    const t = d.spec.template;
    if (d.metadata.namespace !== svc.metadata.namespace || !matches(svc.spec.selector, t.metadata.labels)) continue;
    const c = t.spec.containers[0];
    const target = port.targetPort ?? port.port;
    const number = typeof target === 'number' ? target : c.ports?.find((p) =&gt; p.name === target)?.containerPort;
    // simplified: a real cluster usually still lists the Pod IP here, with PORTS &lt;unset&gt;
    if (!number) continue;
    for (let i = 0; i &lt; (d.spec.replicas ?? 1); i++) out.push({ app: d.metadata.name, port: number, listen: listenPort(c), ready: true });
  }
  return out;
}

// resolv.conf search list + ndots:5, for cluster Service names only
export function resolve(objs, name, fromNs = NS) {
  const names = new Set(all(objs, 'Service').map((s) =&gt; &#96;&#36;{s.metadata.name}.&#36;{s.metadata.namespace}.svc.cluster.local&#96;));
  const searched = [&#96;&#36;{fromNs}.svc.cluster.local&#96;, 'svc.cluster.local', 'cluster.local'].map((s) =&gt; &#96;&#36;{name}.&#36;{s}&#96;);
  const dots = name.split('.').length - 1;
  const tries = dots &lt; 5 ? [...searched, name] : [name, ...searched];
  const hit = tries.find((n) =&gt; names.has(n));
  if (!hit) return { error: 'ENOTFOUND', tries };
  const [svcName, ns] = hit.split('.');
  return { fqdn: hit, svc: get(objs, 'Service', svcName, ns) };
}

// Ingress rules: exact host; Prefix compares path segments; longest path wins
const parts = (p) =&gt; p.split('/').filter(Boolean);
export function pickPath(ing, host, url) {
  const found = (ing.spec.rules ?? []).filter((r) =&gt; !r.host || r.host === host).flatMap((r) =&gt; r.http.paths)
    .filter((p) =&gt; (p.pathType === 'Exact' ? p.path === url : parts(p.path).every((s, i) =&gt; parts(url)[i] === s)));
  return found.sort((a, b) =&gt; b.path.length - a.path.length)[0];
}

// HTTPRoute: listener exists, namespace allowed, then each backendRef
export function attach(objs, route) {
  const ref = route.spec.parentRefs[0];
  const gw = get(objs, 'Gateway', ref.name, ref.namespace ?? route.metadata.namespace);
  const listener = gw?.spec.listeners.find((l) =&gt; !ref.sectionName || l.name === ref.sectionName);
  if (!listener) return 'NoMatchingParent';
  const rule = listener.allowedRoutes?.namespaces ?? {};
  const labels = get(objs, 'Namespace', route.metadata.namespace)?.metadata.labels;
  const allowed = rule.from === 'All' || (rule.from === 'Selector' ? matches(rule.selector.matchLabels, labels)
    : route.metadata.namespace === gw.metadata.namespace);
  return allowed ? 'Accepted' : 'NotAllowedByListeners';
}
export function backends(objs, route) {
  return route.spec.rules[0].backendRefs.map((b) =&gt; {
    const svc = get(objs, 'Service', b.name, b.namespace ?? route.metadata.namespace);
    const ok = svc?.spec.ports.some((p) =&gt; p.port === b.port);
    return { name: b.name, port: b.port, weight: b.weight ?? 1, ok: !!ok };
  });
}</code></pre>
<p>The checker <code>01-cham.mjs</code>:</p>
<pre><code class="language-javascript">import { load, all, get, endpoints, resolve, attach, backends } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const objs = load(dir);
const web = get(objs, 'Service', 'labflow-web');
const api = get(objs, 'Service', 'labflow-api');
const redis = get(objs, 'Service', 'redis');
const pod = get(objs, 'Deployment', 'labflow-api').spec.template.spec;
const env = Object.fromEntries(pod.containers[0].env.map((e) =&gt; [e.name, e.value]));
const ing = get(objs, 'Ingress', 'labflow');
const route = get(objs, 'HTTPRoute', 'labflow-api');
const paths = ing.spec.rules.flatMap((r) =&gt; r.http.paths);

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);

check('N1 Service web và api chọn được Pod', [web, api].map((s) =&gt; {
  const hit = all(objs, 'Deployment').some((d) =&gt; d.metadata.namespace === s.metadata.namespace
    &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; d.spec.template.metadata.labels[k] === v));
  return !hit &amp;&amp; &#96;&#36;{s.metadata.name}: không Pod nào có nhãn &#36;{JSON.stringify(s.spec.selector)}&#96;;
}));
check('N2 targetPort dẫn tới đúng cổng app đang nghe', [api, redis].map((s) =&gt; {
  const e = endpoints(objs, s);
  if (!e.length) return &#96;&#36;{s.metadata.name}: targetPort "&#36;{s.spec.ports[0].targetPort}" không ra số cổng nào&#96;;
  return e.some((x) =&gt; x.port !== x.listen) &amp;&amp; &#96;&#36;{s.metadata.name}: gửi tới &#36;{e[0].port}, app nghe &#36;{e[0].listen}&#96;;
}));
check('N3 Redis chỉ gọi được từ trong cụm', [
  (redis.spec.type ?? 'ClusterIP') !== 'ClusterIP' &amp;&amp; &#96;type &#36;{redis.spec.type}: mở cổng trên mọi node&#96;,
]);
check('N4 REDIS_PORT của app là một con số', [
  pod.enableServiceLinks !== false &amp;&amp; 'chưa tắt enableServiceLinks',
  !/^&#92;d+$/.test(env.REDIS_PORT ?? '') &amp;&amp; 'chưa tự khai REDIS_PORT: Service tên redis sẽ bơm tcp://…',
]);
const target = resolve(objs, new URL(env.THONG_BAO_URL).hostname);
check('N5 THONG_BAO_URL phân giải ra đúng Service', [
  target.error &amp;&amp; &#96;&#36;{target.error}: đã thử &#36;{target.tries.join(', ')}&#96;,
]);
check('N6 Ingress có lớp, backend đúng cổng của Service', [
  ing.spec.ingressClassName !== 'traefik' &amp;&amp; 'thiếu ingressClassName: traefik',
  ...paths.map((p) =&gt; {
    const { name, port } = p.backend.service;
    return !get(objs, 'Service', name)?.spec.ports.some((x) =&gt; x.port === port.number)
      &amp;&amp; &#96;&#36;{p.path} → &#36;{name}:&#36;{port.number} không phải cổng của Service&#96;;
  }),
]);
check('N7 đường dẫn dùng pathType Prefix', paths
  .filter((p) =&gt; p.pathType !== 'Prefix').map((p) =&gt; &#96;&#36;{p.path} đang là &#36;{p.pathType}&#96;));
const tls = ing.spec.tls?.[0] ?? {};
check('N8 TLS: đúng Secret, đủ mọi host', [
  tls.secretName !== 'labflow-tls' &amp;&amp; &#96;secretName "&#36;{tls.secretName}", Secret thật tên labflow-tls&#96;,
  ...ing.spec.rules.filter((r) =&gt; !tls.hosts?.includes(r.host)).map((r) =&gt; &#96;tls.hosts thiếu &#36;{r.host}&#96;),
]);
const state = attach(objs, route);
check('N9 HTTPRoute được Gateway nhận', [state !== 'Accepted' &amp;&amp; state]);
const b = backends(objs, route);
check('N10 canary 90/10, backend nào cũng có thật', [
  ...b.filter((x) =&gt; !x.ok).map((x) =&gt; &#96;&#36;{x.name}:&#36;{x.port} không phải cổng của Service&#96;),
  !(b[0]?.weight === 90 &amp;&amp; b[1]?.weight === 10) &amp;&amp; &#96;trọng số đang là &#36;{b.map((x) =&gt; x.weight).join('/')}&#96;,
]);

console.log(&#96;BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{results.filter(([, e]) =&gt; !e.length).length}/&#36;{results.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): chay/k8s-3-5-lab/starter
FAIL N1 Service web và api chọn được Pod
     - labflow-web: không Pod nào có nhãn {"app":"web"}
FAIL N2 targetPort dẫn tới đúng cổng app đang nghe
     - labflow-api: targetPort "web" không ra số cổng nào
FAIL N3 Redis chỉ gọi được từ trong cụm
     - type NodePort: mở cổng trên mọi node
FAIL N4 REDIS_PORT của app là một con số
     - chưa tắt enableServiceLinks
     - chưa tự khai REDIS_PORT: Service tên redis sẽ bơm tcp://…
FAIL N5 THONG_BAO_URL phân giải ra đúng Service
     - ENOTFOUND: đã thử thong-bao.labflow-lab3.svc.cluster.local, thong-bao.svc.cluster.local, thong-bao.cluster.local, thong-bao
FAIL N6 Ingress có lớp, backend đúng cổng của Service
     - thiếu ingressClassName: traefik
     - /api → labflow-api:3000 không phải cổng của Service
FAIL N7 đường dẫn dùng pathType Prefix
     - / đang là Exact
     - /api đang là Exact
FAIL N8 TLS: đúng Secret, đủ mọi host
     - secretName "labflow-cert", Secret thật tên labflow-tls
     - tls.hosts thiếu api.labflow.test
FAIL N9 HTTPRoute được Gateway nhận
     - NoMatchingParent
FAIL N10 canary 90/10, backend nào cũng có thật
     - labflow-api-v2:3000 không phải cổng của Service
     - trọng số đang là 90/1
=&gt; 0/10 kiểm tra đạt</div>
<p>Make your own working copy and do every edit there:</p>
<pre><code class="language-bash">cp -r chay/k8s-3-5-lab/starter chay/k8s-3-5-lab/myfix
node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — apply reported no error, so it must be right.</strong> Most mistakes here are valid syntax with valid types, so the API server usually accepts them: a selector that matches nobody, a Secret name that does not exist, a <code>targetPort</code> naming a missing port. Kubernetes does not know what you <em>meant</em> to point at. Avoid it: after every apply, read the EndpointSlices and the route status, then make a real call.</p></div>
<h3>5. Walk the path: see at which stage the request dies</h3>
<p><strong>Inside the cluster.</strong> <code>02-di-thu.mjs</code> reads your YAML, plays an API Pod calling four targets, and asks <strong>your <code>chanDoan</code></strong>. Rules it keeps: search suffixes and <code>ndots</code>, selectors within one namespace, port names turned into numbers, environment variables injected from Service names. It ignores kube-proxy, inter-node networking, NetworkPolicy and timing. Model assumptions: a Service with no usable endpoint refuses connections, and every Pod is already ready. The model also merges "no address" and "addresses but no port" into one result: "0 usable endpoints".</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { load, get, endpoints, resolve, attach, backends } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const { chanDoan } = await import(pathToFileURL(path.resolve(process.argv[3] ?? dir, 'chan-doan.mjs')));
const objs = load(dir);
const pod = get(objs, 'Deployment', 'labflow-api').spec.template.spec;
const env = Object.fromEntries(pod.containers[0].env.map((e) =&gt; [e.name, e.value]));
if (!env.REDIS_PORT &amp;&amp; pod.enableServiceLinks !== false) env.REDIS_PORT = 'tcp://&lt;ClusterIP&gt;:6379';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/');
console.log(&#96;thư mục: &#36;{dir}&#96;);
console.log('&#92;nGọi từ một Pod của labflow-api:');
const calls = [new URL('http://labflow-web'), new URL('http://labflow-api'),
  new URL(env.THONG_BAO_URL), new URL(&#96;http://&#36;{env.REDIS_HOST}:6379&#96;)];
for (const url of calls) {
  const port = Number(url.port || 80);
  const found = resolve(objs, url.hostname);
  const sp = found.svc?.spec.ports.find((p) =&gt; p.port === port);
  const eps = sp ? endpoints(objs, found.svc, sp) : [];
  // model: a Service with no usable endpoint, or a port nobody listens on, refuses
  const tcp = found.error ? null : eps.some((e) =&gt; e.port === e.listen) ? 'ok' : 'ECONNREFUSED';
  const q = { dnsError: found.error ?? null, endpoints: eps.map((e) =&gt; ({ ready: e.ready })), tcp, status: tcp === 'ok' ? 200 : null };
  const seen = found.error ? found.error : &#96;DNS ok, &#36;{eps.length} đích dùng được, TCP &#36;{tcp}&#96;;
  console.log(&#96;  &#36;{url.hostname}:&#36;{port}  &#36;{seen}  | chanDoan: &#36;{chanDoan(q)}&#96;);
}
console.log(&#96;  app đọc REDIS_PORT = &#36;{env.REDIS_PORT} → Number() = &#36;{Number(env.REDIS_PORT)}&#96;);
console.log(&#96;  Service redis: type &#36;{get(objs, 'Service', 'redis').spec.type ?? 'ClusterIP'}&#96;);

const route = get(objs, 'HTTPRoute', 'labflow-api');
const state = attach(objs, route);
console.log(&#96;&#92;nHTTPRoute labflow-api (moi.labflow.test/api): &#36;{state}&#96;);
if (state === 'Accepted') {
  const list = backends(objs, route);
  const total = list.reduce((s, b) =&gt; s + b.weight, 0);
  for (const b of list) {
    const share = ((100 * b.weight) / total).toFixed(1);
    console.log(&#96;  &#36;{share}% → &#36;{b.name}:&#36;{b.port}&#36;{b.ok ? '' : '  (backend sai: phần này nhận 500)'}&#96;);
  }
} else {
  console.log('  cổng không nhận route này, nên trọng số và backend chưa có tác dụng');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/02-di-thu.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/
thư mục: chay/k8s-3-5-lab/starter

Gọi từ một Pod của labflow-api:
  labflow-web:80  DNS ok, 0 đích dùng được, TCP ECONNREFUSED  | chanDoan: check-network
  labflow-api:80  DNS ok, 0 đích dùng được, TCP ECONNREFUSED  | chanDoan: check-network
  thong-bao:80  ENOTFOUND  | chanDoan: fix-name
  redis:6379  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  app đọc REDIS_PORT = tcp://&lt;ClusterIP&gt;:6379 → Number() = NaN
  Service redis: type NodePort

HTTPRoute labflow-api (moi.labflow.test/api): NoMatchingParent
  cổng không nhận route này, nên trọng số và backend chưa có tác dụng</div>
<p>Read three things. One: the first two targets resolve but have <strong>0 usable endpoints</strong>, while the starter function says to inspect the network. You would spend an evening on firewalls while the faults are one label line (web) and one port name (API). On a real cluster these two faults usually look different: the web Service has no address at all, while the API Service may still list Pod IPs with PORTS <code>&lt;unset&gt;</code>. Two: the Redis line says <code>ok</code>, yet the app still reads <code>NaN</code> (not a number). "The path works" is not "the configuration is right". Three: while the route is not accepted, fixing weights is useless.</p>
<p><strong>From outside.</strong> <code>03-cong-that.mjs</code> opens <em>real</em> Node servers on 127.0.0.1 (ports 19900, 19901, 19940): an HTTPS gate routing by your Ingress, with two HTTP "Pods" behind it. <code>openssl</code> creates self-signed certificates in <code>tmp/</code>. It is <strong>not Traefik</strong>: the 404, 503 and 502 codes are how this demo answers, a real controller may differ. It also reads only <code>secretName</code>, not <code>tls.hosts</code>.</p>
<pre><code class="language-javascript">// REAL servers on 127.0.0.1: an HTTPS front that routes by your Ingress, plain HTTP "Pods" behind it.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { load, get, endpoints, pickPath } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const objs = load(dir);
const ing = get(objs, 'Ingress', 'labflow');

fs.mkdirSync('tmp/lab35', { recursive: true });
function cert(name, san) {
  const [key, crt] = [&#96;tmp/lab35/&#36;{name}.key&#96;, &#96;tmp/lab35/&#36;{name}.crt&#96;];
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-keyout', key, '-out', crt,
    '-subj', &#96;/CN=&#36;{name}&#96;, '-addext', &#96;subjectAltName=&#36;{san}&#96;], { stdio: 'ignore' });
  return { key: fs.readFileSync(key), cert: fs.readFileSync(crt) };
}
const real = cert('labflow.test', 'DNS:labflow.test,DNS:api.labflow.test'); // the Secret labflow-tls
const fallback = cert('default-cert', 'DNS:default.invalid');
const served = ing.spec.tls?.[0]?.secretName === 'labflow-tls' ? real : fallback;

const content = { 'labflow-web': ['/', 'web-labflow'], 'labflow-api': ['/api/info', 'api-v1'] };
const servers = [];
const localPort = {};
const listen = (server, port) =&gt; new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));

function front(req, res) {
  const reply = (code, text) =&gt; res.writeHead(code).end(text);
  if (ing.spec.ingressClassName !== 'traefik') return reply(404, 'no-controller');
  const rule = pickPath(ing, req.headers.host, req.url);
  if (!rule) return reply(404, 'no-rule');
  const { name, port } = rule.backend.service;
  const svc = get(objs, 'Service', name);
  const sp = svc?.spec.ports.find((p) =&gt; p.port === port.number);
  const ep = sp &amp;&amp; endpoints(objs, svc, sp)[0];
  if (!ep) return reply(503, 'no-endpoint');
  const target = ep.port === ep.listen ? localPort[ep.app] : 19949; // 19949: nobody listens
  http.get({ host: '127.0.0.1', port: target, path: req.url, agent: false }, (r) =&gt; {
    res.writeHead(r.statusCode);
    r.pipe(res);
  }).on('error', () =&gt; reply(502, 'bad-gateway'));
}

function call(host, url) {
  return new Promise((done) =&gt; {
    https.get({ host: '127.0.0.1', port: 19940, path: url, servername: host, headers: { host }, ca: real.cert, agent: false }, (r) =&gt; {
      let body = '';
      r.on('data', (d) =&gt; { body += d; });
      r.on('end', () =&gt; done(&#96;&#36;{r.statusCode} &#36;{body}&#96;));
    }).on('error', (e) =&gt; done(&#96;TLS/lỗi: &#36;{e.code}&#96;));
  });
}

const guard = setTimeout(() =&gt; process.exit(2), 10000);
try {
  let port = 19900;
  for (const [app, [route, text]] of Object.entries(content)) {
    const s = http.createServer((req, res) =&gt; (req.url === route ? res.end(text) : res.writeHead(404).end(&#96;404-cua-&#36;{app}&#96;)));
    await listen(s, port);
    servers.push(s);
    localPort[app] = port++;
  }
  const gate = https.createServer(served, front);
  await listen(gate, 19940);
  servers.push(gate);

  console.log(&#96;CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): &#36;{dir}&#96;);
  const cases = [['labflow.test', '/', '200 web-labflow'], ['labflow.test', '/api/info', '200 api-v1'],
    ['api.labflow.test', '/api/info', '200 api-v1'], ['labflow.test', '/apixyz', '404 404-cua-labflow-web']];
  let pass = 0;
  for (const [host, url, want] of cases) {
    const got = await call(host, url);
    if (got === want) pass++;
    console.log(&#96;&#36;{got === want ? 'PASS' : 'FAIL'} https://&#36;{host}&#36;{url} → &#36;{got}&#96;);
  }
  console.log(&#96;=&gt; smoke-test &#36;{pass}/&#36;{cases.length}&#96;);
  process.exitCode = pass === cases.length ? 0 : 1;
} finally {
  for (const s of servers) s.close();
  clearTimeout(guard);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/03-cong-that.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/starter
FAIL https://labflow.test/ → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://labflow.test/api/info → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://api.labflow.test/api/info → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://labflow.test/apixyz → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
=&gt; smoke-test 0/4</div>
<p><code>DEPTH_ZERO_SELF_SIGNED_CERT</code> means the client received a self-signed certificate it does not trust. The request dies at stage 2, so <strong>later faults are still hidden</strong>. That is why you fix layer by layer. Fix only <code>secretName</code> in <code>myfix</code> and run again:</p>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/myfix
FAIL https://labflow.test/ → 404 no-controller
FAIL https://labflow.test/api/info → 404 no-controller
FAIL https://api.labflow.test/api/info → 404 no-controller
FAIL https://labflow.test/apixyz → 404 no-controller
=&gt; smoke-test 0/4</div>
<p>TLS passes, and now stage 3 speaks: no controller owns the Ingress because <code>ingressClassName</code> is missing. Add that line:</p>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/myfix
FAIL https://labflow.test/ → 503 no-endpoint
FAIL https://labflow.test/api/info → 404 no-rule
FAIL https://api.labflow.test/api/info → 503 no-endpoint
FAIL https://labflow.test/apixyz → 404 no-rule
=&gt; smoke-test 0/4</div>
<p>Two more faults appear: <code>503</code> because the Service has no endpoint, <code>404</code> because <code>/api</code> is <code>Exact</code> (it matches only the literal <code>/api</code>). Keep going until all four lines PASS.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Certificate error</span><span class="lz-t">TLS stage</span><span class="lz-d">Secret, SAN (the names inside the certificate), the name the client sends.</span></div><div class="lz-step"><span class="lz-k">404</span><span class="lz-t">Routing stage, or the app</span><span class="lz-d">Read the body to learn who answered.</span></div><div class="lz-step"><span class="lz-k">503</span><span class="lz-t">Directory stage</span><span class="lz-d">Usually no ready endpoint left.</span></div><div class="lz-step"><span class="lz-k">502</span><span class="lz-t">Pod stage</span><span class="lz-d">A target exists but cannot be reached: port, dead app.</span></div></div>
<h3>6. Hints — open one level at a time</h3>
<p><strong>Level 1 — how to think.</strong></p>
<ul><li>For each fault, go in order: name → directory → ready → port. From outside, add TLS and routing rules in front.</li><li>One file holds two port numbers that are easy to confuse: the Service port and the container port. Who points at whom?</li><li>In <code>chanDoan</code>: which fact makes the later facts meaningless? Ask it first.</li></ul>
<p><strong>Level 2 — where to look.</strong></p>
<ul><li>Compare each Service <code>selector</code> with the Pod template <code>labels</code>, character by character.</li><li><code>thong-bao</code> lives in another namespace: the search suffixes do not go there by themselves.</li><li>What is the Gateway listener called? Which namespaces may attach routes (<code>allowedRoutes</code>)? Does yours carry that label?</li><li>Without <code>weight</code> the weight is 1, not "the rest".</li></ul>
<p><strong>Level 3 — close to the answer.</strong></p>
<ul><li>Order inside <code>chanDoan</code>: <code>ENOTFOUND</code>? another DNS error? <code>endpoints.length === 0</code>? no <code>ready</code> one? <code>ECONNREFUSED</code>? TCP not <code>ok</code>? <code>status &gt;= 400</code>? otherwise <code>ok</code>.</li><li>YAML: add the label <code>cho-phep-vao: "co"</code> to the namespace; <code>sectionName: https</code>; URL <code>http://thong-bao.labflow-lab3-tb</code>; quote <code>REDIS_PORT</code> because environment values are strings.</li></ul>
<p>Test the function with eight situations:</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const { chanDoan } = await import(pathToFileURL(path.resolve(dir, 'chan-doan.mjs')));
const up = [{ ready: true }];
const down = [{ ready: false }, { ready: false }];
const q = (dnsError, endpoints, tcp, status = null) =&gt; ({ dnsError, endpoints, tcp, status });

const cases = [
  ['tên sai hoặc thiếu namespace', q('ENOTFOUND', [], null), 'fix-name'],
  ['hỏi DNS mà không được trả lời', q('EAI_AGAIN', [], null), 'check-dns-server'],
  ['danh bạ trống', q(null, [], 'ECONNREFUSED'), 'check-selector'],
  ['có Pod nhưng chưa Pod nào ready', q(null, down, 'ECONNREFUSED'), 'check-readiness'],
  ['endpoint ready mà cổng bị từ chối', q(null, up, 'ECONNREFUSED'), 'check-port'],
  ['endpoint ready mà quá giờ', q(null, up, 'TIMEOUT'), 'check-network'],
  ['nối được, app trả 500', q(null, up, 'ok', 500), 'check-app'],
  ['mọi thứ ổn (một Pod ready là đủ)', q(null, [...down, ...up], 'ok', 200), 'ok'],
];
console.log(&#96;THỬ HÀM chanDoan: &#36;{dir}&#96;);
let pass = 0;
for (const [title, input, want] of cases) {
  const got = chanDoan(input);
  if (got === want) pass++;
  console.log(&#96;&#36;{got === want ? 'PASS' : 'FAIL'} &#36;{title}: trả "&#36;{got}"&#36;{got === want ? '' : &#96;, đúng ra "&#36;{want}"&#96;}&#96;);
}
console.log(&#96;=&gt; &#36;{pass}/&#36;{cases.length} tình huống đúng&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/04-thu-cong.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">THỬ HÀM chanDoan: chay/k8s-3-5-lab/starter
PASS tên sai hoặc thiếu namespace: trả "fix-name"
FAIL hỏi DNS mà không được trả lời: trả "fix-name", đúng ra "check-dns-server"
FAIL danh bạ trống: trả "check-network", đúng ra "check-selector"
FAIL có Pod nhưng chưa Pod nào ready: trả "check-network", đúng ra "check-readiness"
FAIL endpoint ready mà cổng bị từ chối: trả "check-network", đúng ra "check-port"
PASS endpoint ready mà quá giờ: trả "check-network"
FAIL nối được, app trả 500: trả "ok", đúng ra "check-app"
PASS mọi thứ ổn (một Pod ready là đủ): trả "ok"
=&gt; 3/8 tình huống đúng</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Did the name become an address?</div><div class="lz-nsub">No: fix-name or check-dns-server. Stop here.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Any address with a port? Any ready endpoint?</div><div class="lz-nsub">No: check-selector or check-readiness. Ask BEFORE looking at TCP errors.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does TCP connect?</div><div class="lz-nsub">Refused: check-port. Timeout: check-network.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What does the app answer?</div><div class="lz-nsub">400 or higher: check-app. Otherwise: ok.</div></div></div></div>
<h3>7. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody><tr><td>Manifests meet N1–N10</td><td><code>01-cham.mjs</code> prints PASS, 0.5 point each</td><td>5</td></tr><tr><td>Diagnosis function</td><td><code>04-thu-cong.mjs</code> prints 8/8</td><td>1.5</td></tr><tr><td>Local HTTPS smoke test</td><td><code>03-cong-that.mjs</code> prints 4/4 and exits 0</td><td>1</td></tr><tr><td>Evidence from your kind cluster</td><td>Saved output: EndpointSlices, four curl calls, one break and repair</td><td>1.5</td></tr><tr><td>Explanation</td><td><code>ghi-chu.md</code>: for any three faults, the symptom, the stage, how you found it</td><td>1</td></tr></tbody></table>
<p>Self-grading: 8 points or more passes. Below that, redo the parts that lost points.</p>
<h3>8. Check on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (context <code>kind-labflow</code>), Traefik installed as in lesson 3.3, and the Gateway API CRDs plus Gateway support enabled in Traefik as in step 1 of section 10 of lesson 3.4. If the namespaces <code>bai-3-3</code> or <code>bai-3-4*</code> are still there, delete them first, because they also use <code>labflow.test</code>.</p>
<p><strong>Part A — set up.</strong> Stand in <code>lab-3-5</code>. Order matters: file 10 creates the namespace <code>labflow-lab3</code>, and the base file needs it.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
F=chay/k8s-3-5-lab/myfix
k apply -f $F/10-app.yaml
k apply -f chay/k8s-3-5-lab/nen/00-nen.yaml
mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/lab3.key -out ~/hoc-tls/lab3.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test,DNS:api.labflow.test,DNS:moi.labflow.test
k -n labflow-lab3 create secret tls labflow-tls --cert="$HOME/hoc-tls/lab3.crt" --key="$HOME/hoc-tls/lab3.key"
k -n labflow-lab3-cong create secret tls labflow-tls --cert="$HOME/hoc-tls/lab3.crt" --key="$HOME/hoc-tls/lab3.key"
k apply -f $F/20-services.yaml -f $F/30-ingress.yaml -f $F/40-route.yaml
k -n labflow-lab3 rollout restart deployment/labflow-api
k -n labflow-lab3 rollout status deployment/labflow-api
k -n labflow-lab3 get pods,svc,endpointslices
k -n labflow-lab3 get httproute labflow-api -o yaml</code></pre>
<p>Why <code>rollout restart</code> (replace the Pods one by one)? Environment variables are set only when a Pod starts, so to check <code>REDIS_PORT</code> you need Pods born <em>after</em> the <code>redis</code> Service exists.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> every Pod in <code>labflow-lab3</code> READY 1/1; the <code>redis</code> Service of type ClusterIP; three addresses in the EndpointSlice of <code>labflow-api</code> and two for <code>labflow-web</code>, with <code>3000</code> in the PORTS column of both; in the HTTPRoute status, both <code>Accepted</code> and <code>ResolvedRefs</code> True. <strong>Done when:</strong> all four hold.</p></div>
<p><strong>Part B — call from inside, then from outside.</strong></p>
<pre><code class="language-bash">k -n labflow-lab3 exec deploy/labflow-api -- sh -c 'wget -qO- -T 3 "$THONG_BAO_URL"; echo "REDIS_PORT=$REDIS_PORT"'
c() { curl -s --cacert "$HOME/hoc-tls/lab3.crt" --resolve "$1:8443:127.0.0.1" "https://$1:8443$2"; }
c labflow.test /
c labflow.test /api/info
c api.labflow.test /api/info
for i in $(seq 1 100); do c moi.labflow.test /api/info; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints <code>thong-bao</code> and <code>REDIS_PORT=6379</code>; the three curl calls return <code>web-labflow</code>, <code>api-v1</code>, <code>api-v1</code>; the 100 calls to <code>moi.labflow.test</code> lean heavily to <code>api-v1</code>, around 90/10 (not necessarily those exact numbers). <strong>Done when:</strong> no command needs the <code>-k</code> flag (skip certificate checks).</p></div>
<p><strong>Part C — break it on purpose.</strong> Change the API Service selector to a label nobody has, observe, then restore:</p>
<pre><code class="language-bash">k -n labflow-lab3 patch service labflow-api -p '{"spec":{"selector":{"app":"khong-ai"}}}'
k -n labflow-lab3 get endpointslices -l kubernetes.io/service-name=labflow-api
k -n labflow-lab3 get pods -l app=labflow-api
curl -s -o /dev/null -w '%{http_code}&#92;n' --cacert "$HOME/hoc-tls/lab3.crt" --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/api/info
k apply -f $F/20-services.yaml
c labflow.test /api/info</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> no address left in the directory while the three Pods are still Running and 1/1; curl returns a 5xx error code (write down the exact one you see, because controllers differ); after applying again, <code>api-v1</code> is back within seconds. <strong>Done when:</strong> you can explain why healthy Pods still gave visitors an error.</p></div>
<p>Clean up afterwards: <code>kubectl --context kind-labflow delete namespace labflow-lab3 labflow-lab3-tb labflow-lab3-cong</code>.</p>
<h3>9. “What if…?”, the attacker, and cuongthai.com</h3>
<ul><li><strong>What if the lecturer's computer cannot open your demo?</strong> <code>labflow.test</code> exists only on your machine thanks to <code>--resolve</code> or the hosts file, and the kind ports listen only on 127.0.0.1. Lesson 0.1 did that on purpose; it is not a bug.</li><li><strong>What if an AI job runs for more than two minutes behind the Ingress?</strong> With Cloudflare still in front, a request waiting beyond about 100–125 seconds is cut (error 524), as cuongthai.com has experienced. Changing the Ingress does not help; stream the answer or run it in the background.</li></ul>
<p><strong>The attacker's view.</strong> The starter leaves Redis as NodePort: a port open on every node; with a public node IP and no firewall, outsiders can knock. Second, whoever can read the Secret <code>labflow-tls</code> holds the site's private key and can impersonate you. Defend: ClusterIP for data, limit who reads Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), stop Pods calling freely (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>), and patch the entry controller on time.</p>
<p><strong>For cuongthai.com</strong> (Cloudflare → nginx → Docker Compose on one VPS): Compose already handles "call each other by name", and one nginx does both TLS and routing. Compare with real incidents:</p>
<table><thead><tr><th>Real incident</th><th>What chapter 3 helps with</th><th>What it does NOT help with</th></tr></thead><tbody><tr><td>18/08/2026: backend restarting forever, API returned 502 for about seven minutes</td><td>A Pod that is not ready is still listed in the EndpointSlice but marked as not ready, so it receives no requests (this needs a readinessProbe); with a correct rolling update the old Pods keep serving</td><td>A Service alone, when no healthy Pod is left</td></tr><tr><td>02/07/2026: an old build lacked a route and returned 404</td><td>HTTPRoute can try the new version alone via a header before visitors reach it</td><td>Service and Ingress do not know which app route is missing: you still need a smoke test</td></tr></tbody></table>
<p>For one VPS with a few containers, nginx and Compose are enough. Service + Ingress pay off when an app has several copies on several machines, is replaced constantly, or several teams share one entry.</p>
<h3>🛠 Project milestone 3 — your topic gets addresses, an entry and HTTPS</h3>
<p>Take the topic you fixed in milestone 0 with the files of milestones 1 and 2. Submit to your repository:</p>
<ul><li><code>network.yaml</code>: a ClusterIP Service for everything that gets called, database and cache included. A worker that only calls others needs no Service.</li><li><code>ingress.yaml</code>: one entry that routes to web and API, with TLS. If you prefer Gateway API, add <code>gateway.yaml</code> (optional).</li><li><code>docs/mile-3.md</code>: a table of "who calls whom, by which name and port" and your topic's own diagnosis tree.</li></ul>
<table><thead><tr><th>Topic</th><th>Exposed outside</th><th>Inside the cluster only</th></tr></thead><tbody><tr><td>LabFlow</td><td>web, <code>/api</code></td><td>PostgreSQL, Redis</td></tr><tr><td>Clinic / court booking</td><td>web, <code>/api</code></td><td>PostgreSQL, Redis</td></tr><tr><td>ShopFlow</td><td>web, <code>/api</code>, the payment webhook path</td><td>PostgreSQL, Redis, worker</td></tr><tr><td>Mini LMS</td><td>web, <code>/api</code></td><td>PostgreSQL, grading service</td></tr><tr><td>IoT</td><td>dashboard, the measurement intake path</td><td>PostgreSQL, data aggregator</td></tr><tr><td>Your own</td><td>Write it in the milestone document, with reasons</td><td>Every data store</td></tr></tbody></table>
<p>The minimal example uses the sample topic ShuttleBook (badminton court booking). The folder <code>moc-3/</code> ("moc" means milestone) holds five files. Two come from <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">lab 2.5</a>: <code>blueprint.yaml</code> and <code>app.yaml</code>, both printed in full in the project milestone 2 section of that lesson. Three are printed below: <code>network.yaml</code>, <code>ingress.yaml</code> (new) and <code>db.yaml</code> (the PostgreSQL Pod of lab 1.5).</p>
<p>Copy the two files from <code>chay/k8s-2-5-lab/moc-2/</code> to <code>chay/k8s-3-5-lab/moc-3/</code>. The command below runs in <code>lab-3-5</code> and assumes the <code>lab-2-5</code> folder sits next to it; change the path if it is elsewhere. If you no longer have the old folder, open lesson 2.5, copy the contents of both files and save them under the same names.</p>
<pre><code class="language-bash">cp ../lab-2-5/chay/k8s-2-5-lab/moc-2/{blueprint,app}.yaml chay/k8s-3-5-lab/moc-3/</code></pre>
<p>Skeletons generated by the kubectl client, really run on the authoring machine, no cluster:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const kubectl = (...args) =&gt; execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });

console.log(kubectl('create', 'service', 'clusterip', 'shuttle-api', '--tcp=80:main', '-n', 'shuttlebook-dev'));
console.log(kubectl('create', 'ingress', 'shuttlebook', '-n', 'shuttlebook-dev', '--class=traefik',
  '--rule=shuttle.test/api*=shuttle-api:80,tls=shuttle-tls', '--rule=shuttle.test/*=shuttle-web:80,tls=shuttle-tls'));</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/05-sinh-khung.mjs</code></pre>
<div class="out">apiVersion: v1
kind: Service
metadata:
  labels:
    app: shuttle-api
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  ports:
  - name: 80-main
    port: 80
    protocol: TCP
    targetPort: main
  selector:
    app: shuttle-api
  type: ClusterIP
status:
  loadBalancer: {}

apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
  namespace: shuttlebook-dev
spec:
  ingressClassName: traefik
  rules:
  - host: shuttle.test
    http:
      paths:
      - backend:
          service:
            name: shuttle-api
            port:
              number: 80
        path: /api
        pathType: Prefix
      - backend:
          service:
            name: shuttle-web
            port:
              number: 80
        path: /
        pathType: Prefix
  tls:
  - hosts:
    - shuttle.test
    secretName: shuttle-tls
status:
  loadBalancer: {}</div>
<p>The Service skeleton must be fixed: its selector is <code>app: shuttle-api</code>, while ShuttleBook's Pods carry <code>app.kubernetes.io/name</code>. Apply it unchanged and the directory stays empty. The fixed <code>moc-3/network.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-web
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-api
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-redis
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 6379
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 5432
      targetPort: 5432</code></pre>
<p><code>moc-3/ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
  namespace: shuttlebook-dev
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - shuttle.test
      secretName: shuttle-tls
  rules:
    - host: shuttle.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shuttle-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shuttle-web
                port:
                  number: 80</code></pre>
<p><code>moc-3/db.yaml</code> (a password written in plain text only for learning on kind; chapter 4 moves it into a Secret):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"</code></pre>
<p>The checker <code>06-moc3.mjs</code> is the runnable version for those without a cluster:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/moc-3';
const read = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean);
const [plan] = read('blueprint.yaml');
const objs = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml') &amp;&amp; f !== 'blueprint.yaml').flatMap(read);
const kind = (k) =&gt; objs.filter((o) =&gt; o.kind === k);
const pods = [...kind('Pod').map((p) =&gt; ({ labels: p.metadata.labels, ns: p.metadata.namespace, spec: p.spec })),
  ...kind('Deployment').map((d) =&gt; ({ labels: d.spec.template.metadata.labels, ns: d.metadata.namespace, spec: d.spec.template.spec }))];
const services = kind('Service');
const selected = (s) =&gt; pods.filter((p) =&gt; p.ns === s.metadata.namespace &amp;&amp; s.spec.selector
  &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.labels?.[k] === v));
const role = (name) =&gt; plan.services.find((x) =&gt; x.name === name)?.role;
const longRunning = plan.services.filter((x) =&gt; !['CronJob', 'Job'].includes(x.plannedK8sKind) &amp;&amp; x.role !== 'worker');
const internalOnly = ['database', 'cache'];

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
check('M1 dịch vụ cần được gọi đều có Service chọn trúng Pod', longRunning.map((x) =&gt; {
  const s = services.find((o) =&gt; o.metadata.name === x.name);
  if (!s) return &#96;&#36;{x.name}: chưa có Service&#96;;
  return !selected(s).length &amp;&amp; &#96;&#36;{x.name}: selector không chọn Pod nào&#96;;
}));
check('M2 targetPort khớp một cổng Pod đã khai', services.flatMap((s) =&gt; s.spec.ports.map((p) =&gt; {
  const declared = selected(s).flatMap((x) =&gt; x.spec.containers.flatMap((c) =&gt; c.ports ?? []));
  const target = p.targetPort ?? p.port;
  return !declared.some((d) =&gt; d.name === target || d.containerPort === target) &amp;&amp; &#96;&#36;{s.metadata.name}: targetPort &#36;{target}&#96;;
})));
check('M3 cơ sở dữ liệu và cache chỉ là ClusterIP', services
  .filter((s) =&gt; internalOnly.includes(role(s.metadata.name)) &amp;&amp; (s.spec.type ?? 'ClusterIP') !== 'ClusterIP')
  .map((s) =&gt; &#96;&#36;{s.metadata.name}: &#36;{s.spec.type}&#96;));
check('M4 worker (không ai gọi vào) không có Service', services
  .filter((s) =&gt; role(s.metadata.name) === 'worker').map((s) =&gt; s.metadata.name));
const ingresses = kind('Ingress');
check('M5 có Ingress, có lớp, host nào cũng có TLS', [
  !ingresses.length &amp;&amp; 'chưa có Ingress',
  ...ingresses.flatMap((i) =&gt; [
    !i.spec.ingressClassName &amp;&amp; &#96;&#36;{i.metadata.name}: thiếu ingressClassName&#96;,
    ...i.spec.rules.map((r) =&gt; !i.spec.tls?.some((t) =&gt; t.secretName &amp;&amp; t.hosts?.includes(r.host)) &amp;&amp; &#96;&#36;{r.host}: chưa khai TLS&#96;),
  ]),
]);
check('M6 backend là Service có thật, không phải database/cache', ingresses.flatMap((i) =&gt; i.spec.rules
  .flatMap((r) =&gt; r.http.paths).map((p) =&gt; {
    const { name, port } = p.backend.service;
    if (internalOnly.includes(role(name))) return &#96;&#36;{p.path} → &#36;{name}: phơi &#36;{role(name)} ra ngoài&#96;;
    return !services.some((s) =&gt; s.metadata.name === name &amp;&amp; s.spec.ports.some((x) =&gt; x.port === port.number))
      &amp;&amp; &#96;&#36;{p.path} → &#36;{name}:&#36;{port.number} không tồn tại&#96;;
  })));

console.log(&#96;KIỂM MỐC 3 (chỉ đọc tệp, không phải Kubernetes): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/06-moc3.mjs chay/k8s-3-5-lab/moc-3
node chay/k8s-3-5-lab/06-moc3.mjs my-milestone-3</code></pre>
<div class="out">KIỂM MỐC 3 (chỉ đọc tệp, không phải Kubernetes): chay/k8s-3-5-lab/moc-3
PASS M1 dịch vụ cần được gọi đều có Service chọn trúng Pod
PASS M2 targetPort khớp một cổng Pod đã khai
PASS M3 cơ sở dữ liệu và cache chỉ là ClusterIP
PASS M4 worker (không ai gọi vào) không có Service
PASS M5 có Ingress, có lớp, host nào cũng có TLS
PASS M6 backend là Service có thật, không phải database/cache
KẾT QUẢ: ĐẠT</div>
<p>The second command is for your folder. On the cluster, with ShuttleBook. The block applies <code>app.yaml</code> and <code>db.yaml</code> too, so it works even if you cleaned the cluster after an earlier milestone. If the namespace already exists, the create command says so (safe to ignore).</p>
<pre><code class="language-bash">cd chay/k8s-3-5-lab/moc-3
mkdir -p ~/hoc-tls
kubectl --context kind-labflow create namespace shuttlebook-dev
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/shuttle.key -out ~/hoc-tls/shuttle.crt -subj /CN=shuttle.test -addext subjectAltName=DNS:shuttle.test
kubectl --context kind-labflow -n shuttlebook-dev create secret tls shuttle-tls --cert="$HOME/hoc-tls/shuttle.crt" --key="$HOME/hoc-tls/shuttle.key"
kubectl --context kind-labflow -n shuttlebook-dev apply -f app.yaml -f db.yaml -f network.yaml -f ingress.yaml
kubectl --context kind-labflow -n shuttlebook-dev wait --for=condition=Ready pod/shuttle-postgres --timeout=180s
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-web
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-api
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-redis
kubectl --context kind-labflow -n shuttlebook-dev get svc,endpointslices,ingress
curl -i --cacert "$HOME/hoc-tls/shuttle.crt" --resolve shuttle.test:8443:127.0.0.1 https://shuttle.test:8443/
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Pod <code>shuttle-postgres</code> and the three Deployments ready; four ClusterIP Services, each with addresses and a port (PORTS column) in its EndpointSlice; curl to <code>/</code> returns 200 with the default nginx page. The nginx image is only a placeholder, so <code>/api</code> returns its own 404. <strong>Done when:</strong> the checker passes on your folder and curl over HTTPS needs no <code>-k</code>.</p></div>
<h3>🚀 Extra challenges</h3>
<ul><li>Add a check to the grader: no Ingress backend may be Redis or PostgreSQL.</li><li><code>chanDoan</code> treats 404 as <code>check-app</code>. But a controller can also answer 404. Add a fact to <code>q</code> to tell them apart.</li><li>Write another HTTPRoute rule that selects <code>labflow-api-v2</code> by the header <code>x-ban-thu: v2</code>, then extend <code>mang.mjs</code> to model it.</li><li>Replace the self-signed Secret with cert-manager as in lesson 3.3.</li></ul>
<h3>How teams do it at work</h3>
<p>Service, Ingress and HTTPRoute live in Git and are reviewed like code; changing a selector or a host name is a sensitive change. The Gateway or controller usually belongs to the platform team, and application teams write routes only in their own namespace. Dev and prod are split by namespace or by cluster, deployment goes through CI or GitOps (the cluster syncs itself from Git), nobody applies by hand to production, and developers usually have read-only access there. There is a runbook for "cannot reach it" shaped like the diagnosis tree above, and alerts for an important Service with no ready endpoint and for certificates close to expiry.</p>
<h3>Interview questions</h3>
<p><strong>Intern/fresher — "How does a request travel from the browser to a Pod?"</strong> Sample: "Public DNS gives the entry address; the controller terminates TLS and picks a rule by host and path; the Service and EndpointSlice say which Pods are ready; the request reaches the container port." Follow-up: why not one LoadBalancer per app? Cost, and certificates become hard to manage. Common mistake: saying an Ingress works without a controller.</p>
<p><strong>Intern/fresher — "port, targetPort, nodePort?"</strong> Sample: "port is the Service port, targetPort is where the container receives, nodePort is opened on the nodes." Follow-up: what if targetPort is omitted? It equals port. Common mistake: believing <code>containerPort</code> opens a port.</p>
<p><strong>1–2 years — "All Pods are Running but the site returns 503. What do you do?"</strong> Sample: "EndpointSlice first, both the ENDPOINTS and PORTS columns; with no address, compare selector and namespace; with addresses but PORTS <code>&lt;unset&gt;</code>, compare the targetPort name with the Pod's port names; with both present but not ready, check the probe; then read controller logs." Follow-up: why is Running not enough? Only ready Pods receive traffic. Common mistake: deleting Pods before looking at the directory.</p>
<p><strong>3+ years — "How do you move from Ingress to Gateway API without interruption?"</strong> Sample: "Inventory annotations and implicit behaviour, run the Gateway in parallel on a test address or host, compare the same set of requests, switch host by host, keep a way back." Follow-up: what gets lost most easily? Whatever lives in annotations, such as rate limits, because HTTPRoute does not read them. Common mistake: trusting a converter to translate everything.</p>
<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>solution/10-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3
  labels:
    cho-phep-vao: "co"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      enableServiceLinks: false
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
          env:
            - name: REDIS_HOST
              value: redis
            - name: REDIS_PORT
              value: "6379"
            - name: THONG_BAO_URL
              value: http://thong-bao.labflow-lab3-tb
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http</code></pre>
<p><code>solution/20-services.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab3
spec:
  selector:
    app: redis
  ports:
    - name: redis
      port: 6379
      targetPort: redis</code></pre>
<p><code>solution/30-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow-lab3
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><code>solution/40-route.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  parentRefs:
    - name: cua-vao
      namespace: labflow-lab3-cong
      sectionName: https
  hostnames:
    - moi.labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 80
          weight: 10</code></pre>
<p><code>solution/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// q = { dnsError, endpoints: [{ ready }], tcp, status }
export function chanDoan(q) {
  if (q.dnsError === 'ENOTFOUND') return 'fix-name';
  if (q.dnsError) return 'check-dns-server';
  if (q.endpoints.length === 0) return 'check-selector';
  if (!q.endpoints.some((e) =&gt; e.ready)) return 'check-readiness';
  if (q.tcp === 'ECONNREFUSED') return 'check-port';
  if (q.tcp !== 'ok') return 'check-network';
  if (q.status &gt;= 400) return 'check-app';
  return 'ok';
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): chay/k8s-3-5-lab/solution
PASS N1 Service web và api chọn được Pod
PASS N2 targetPort dẫn tới đúng cổng app đang nghe
PASS N3 Redis chỉ gọi được từ trong cụm
PASS N4 REDIS_PORT của app là một con số
PASS N5 THONG_BAO_URL phân giải ra đúng Service
PASS N6 Ingress có lớp, backend đúng cổng của Service
PASS N7 đường dẫn dùng pathType Prefix
PASS N8 TLS: đúng Secret, đủ mọi host
PASS N9 HTTPRoute được Gateway nhận
PASS N10 canary 90/10, backend nào cũng có thật
=&gt; 10/10 kiểm tra đạt</div>
<pre><code class="language-bash">node chay/k8s-3-5-lab/02-di-thu.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/
thư mục: chay/k8s-3-5-lab/solution

Gọi từ một Pod của labflow-api:
  labflow-web:80  DNS ok, 2 đích dùng được, TCP ok  | chanDoan: ok
  labflow-api:80  DNS ok, 3 đích dùng được, TCP ok  | chanDoan: ok
  thong-bao.labflow-lab3-tb:80  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  redis:6379  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  app đọc REDIS_PORT = 6379 → Number() = 6379
  Service redis: type ClusterIP

HTTPRoute labflow-api (moi.labflow.test/api): Accepted
  90.0% → labflow-api:80
  10.0% → labflow-api-v2:80</div>
<pre><code class="language-bash">node chay/k8s-3-5-lab/03-cong-that.mjs chay/k8s-3-5-lab/solution
node chay/k8s-3-5-lab/04-thu-cong.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/solution
PASS https://labflow.test/ → 200 web-labflow
PASS https://labflow.test/api/info → 200 api-v1
PASS https://api.labflow.test/api/info → 200 api-v1
PASS https://labflow.test/apixyz → 404 404-cua-labflow-web
=&gt; smoke-test 4/4</div>
<div class="out">THỬ HÀM chanDoan: chay/k8s-3-5-lab/solution
PASS tên sai hoặc thiếu namespace: trả "fix-name"
PASS hỏi DNS mà không được trả lời: trả "check-dns-server"
PASS danh bạ trống: trả "check-selector"
PASS có Pod nhưng chưa Pod nào ready: trả "check-readiness"
PASS endpoint ready mà cổng bị từ chối: trả "check-port"
PASS endpoint ready mà quá giờ: trả "check-network"
PASS nối được, app trả 500: trả "check-app"
PASS mọi thứ ổn (một Pod ready là đủ): trả "ok"
=&gt; 8/8 tình huống đúng</div>
<p>The <code>/apixyz</code> line passing with 404 is intended: <code>Prefix</code> compares whole segments, so <code>/apixyz</code> is not under <code>/api</code>; it falls to the web app, which has no such page.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — green on your laptop means it works on the cluster.</strong> The grader and the two walk-through programs know only the rules written in <code>mang.mjs</code>. They do not know whether Traefik runs, whether the CRDs are installed, whether the Secret exists, or whether a NetworkPolicy blocks you. Avoid it: do all of section 8 on kind; at work, call it on staging (the rehearsal environment) first.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>In <code>myfix</code>, fix N1 to N5, then run <code>01-cham.mjs</code> and <code>02-di-thu.mjs</code>.</li><li>Fix N6 to N10, running <code>03-cong-that.mjs</code> after each fix and noting how the symptom changes.</li><li>Rewrite <code>chanDoan</code> until it scores 8/8.</li><li>Predict, then try: change the <code>targetPort</code> of Service <code>labflow-api</code> to <code>8080</code>; what does the smoke test return? Restore it.</li><li>Predict, then try: remove the namespace label <code>cho-phep-vao</code>; what does <code>02-di-thu.mjs</code> report? Restore it.</li></ol><p><strong>Done when:</strong> <code>01-cham.mjs</code> prints 10/10, <code>04-thu-cong.mjs</code> 8/8, <code>03-cong-that.mjs</code> 4/4; step 4 gives 502 on both API paths; step 5 reports <code>NotAllowedByListeners</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Smoke test</span><span class="v">A few core calls to learn the system is not obviously broken.</span></div><div class="kv"><span class="k">EndpointSlice</span><span class="v">The list of Pod addresses behind a Service, with ports and ready flags.</span></div><div class="kv"><span class="k">TLS termination</span><span class="v">The place where HTTPS is decrypted, here the controller.</span></div><div class="kv"><span class="k">Ingress controller</span><span class="v">The program that reads Ingress rules and receives real requests.</span></div><div class="kv"><span class="k">HTTPRoute</span><span class="v">A Gateway API routing rule written by the application team.</span></div><div class="kv"><span class="k">Canary</span><span class="v">A small share of visitors uses the new version first.</span></div><div class="kv"><span class="k">502 / 503</span><span class="v">What a gate returns when it cannot connect or has no target; details vary by controller.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A request passes TLS, routing rules, the directory and the Pod port; a fault at an early stage hides all later ones.</li><li>Look at the directory before TCP errors: with no target, do not inspect the network.</li><li>A working path is not a correct configuration: an overwritten <code>REDIS_PORT</code> still breaks the app.</li><li>YAML accepted by the API server does not prove a request works.</li><li>Keep data on ClusterIP; only the entry is exposed, and it needs TLS.</li><li>Milestone 3: your topic now has Services, an entry and HTTPS. Chapter 4 takes configuration and secrets out of the manifests.</li></ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-6-quiz">3.6 — Chapter 3 quiz</a>, then <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1 — ConfigMaps</a>. Full roadmap: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Debug Services</span><span class="lc-sub">The order of checks when a Service does not answer.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Service</span><span class="lc-sub">port, targetPort, Service types, environment variables.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">DNS for Services and Pods</span><span class="lc-sub">Full names, search suffixes, ndots.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Ingress</span><span class="lc-sub">pathType, hosts, TLS.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Gateway API</span><span class="lc-sub">Gateway, HTTPRoute, route attachment, weights.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · 🧪 Lab chương 3 + 🛠 Mốc dự án 3</span>
<h2>Một request chỉ tới đích khi mọi lớp mạng đều đúng, và bạn sửa từng lớp một</h2>
<p class="lead">Bạn nhận mạng của LabFlow trong tình trạng hỏng: khách không vào được, API không gọi được dịch vụ thông báo, Redis thì lại mở toang. Bạn sửa cho bộ chấm đạt 10/10, viết hàm chẩn đoán, cho smoke-test (gọi thử nhanh) qua HTTPS xanh, rồi làm Mốc dự án 3.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-2-1-bon-loai-location">Nginx 2.1 — bốn loại location</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2 — reverse proxy và HTTPS</a>: reverse proxy (máy đứng trước, nhận request rồi chuyển vào trong) chọn đích theo thứ tự ưu tiên cố định và giữ chứng chỉ HTTPS. Lab này không giảng lại, mà bắt bạn làm đúng việc đó bằng đối tượng Kubernetes.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 Service</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">3.2 DNS trong cụm</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">3.3 Ingress và TLS</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">3.4 Gateway API</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>
<h3>1. Bối cảnh — sáng mai demo SWP391, web không vào được</h3>
<p>Tình huống giả định: nhóm đồ án chuyển LabFlow (app đặt phòng lab) lên cụm kind. Một bạn viết xong phần mạng lúc nửa đêm, chưa thử, rồi đi ngủ. Sáng ra bạn nhận bốn tệp YAML và một câu: "chạy giúp mình".</p>
<p>Liên tưởng đời thường: một toà nhà đón khách. <strong>Bảo vệ cửa</strong> kiểm giấy tờ của toà nhà (TLS — lớp mã hoá của HTTPS). <strong>Lễ tân</strong> đọc tên công ty và số phòng khách hỏi (Ingress hoặc Gateway). <strong>Danh bạ nội bộ</strong> đổi tên phòng thành số máy (DNS). <strong>Số tổng đài</strong> của phòng chuyển cho người đang trực (Service). Sai bất kỳ chặng nào, khách đều "không gặp được ai", nhưng mỗi chặng sai theo một kiểu khác nhau.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Chấm bộ khởi đầu</span><span class="lz-d">Thấy 0/10 và đọc từng lỗi.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Đi thử bên trong cụm</span><span class="lz-d">Pod gọi Pod: tên, danh bạ, cổng.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Đi thử từ ngoài vào</span><span class="lz-d">HTTPS thật trên máy bạn, bóc từng lớp lỗi.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Viết hàm chanDoan</span><span class="lz-d">Từ triệu chứng, chỉ ra lớp phải xem.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Kiểm trên cụm kind</span><span class="lz-d">Gọi thật, phá thật, sửa lại.</span></div><div class="lz-step"><span class="lz-k">Trạm 6</span><span class="lz-t">Mốc dự án 3</span><span class="lz-d">Service, Ingress, TLS cho đề tài của bạn.</span></div></div>
<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Đây là đường đi của một request từ trình duyệt tới app. Khi hỏng, câu hỏi đầu tiên là: <strong>request đã đi được tới chặng nào?</strong></p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cửa vào cụm (cổng 8443 trên máy bạn)</div><div class="lz-nsub">Với kind của bài 0.1: cổng 8443 nối vào cổng 443 của node control-plane, nơi Pod Traefik đứng.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controller: bắt tay TLS</div><div class="lz-nsub">Đưa chứng chỉ lấy từ Secret. Sai Secret thì khách thấy chứng chỉ mặc định.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controller: chọn luật Ingress hoặc HTTPRoute</div><div class="lz-nsub">Theo tên miền và đường dẫn. Không luật nào khớp thì 404.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service và EndpointSlice</div><div class="lz-nsub">Danh bạ ghi địa chỉ Pod, cổng, và cờ ready của từng địa chỉ. Không có địa chỉ, không có cổng, hoặc không địa chỉ nào ready thì không có ai để chuyển tới.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pod: cổng app đang nghe</div><div class="lz-nsub">targetPort phải đúng cổng đó.</div></div></div></div>
<table><thead><tr><th>Thành phần</th><th>Việc của nó trong lab này</th></tr></thead><tbody><tr><td>API server + etcd</td><td>Nhận và lưu Service, Ingress, Gateway, HTTPRoute, Secret</td></tr><tr><td>Controller EndpointSlice</td><td>Ghép Service với Pod, lập danh bạ</td></tr><tr><td>kube-proxy</td><td>Biến Service thành luật chuyển gói trên từng node</td></tr><tr><td>CoreDNS</td><td>Trả lời Pod hỏi tên <code>redis</code>, <code>thong-bao.labflow-lab3-tb</code>. Không phân giải tên công khai cho khách</td></tr><tr><td>kubelet</td><td>Chạy readinessProbe (phép thăm dò sẵn sàng), viết <code>resolv.conf</code>, bơm biến môi trường</td></tr><tr><td>Traefik (Pod cài thêm)</td><td>Đọc Ingress và HTTPRoute, nhận request thật từ ngoài</td></tr></tbody></table>
<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Ba namespace (không gian tên, "phòng ban" của cụm): <code>labflow-lab3</code> (web, API, Redis), <code>labflow-lab3-tb</code> (dịch vụ thông báo của đội khác), <code>labflow-lab3-cong</code> (Gateway của đội nền tảng). Hai namespace sau đã đúng sẵn. Giữ nguyên tên tệp và tên đối tượng.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody><tr><td>N1</td><td>Service web và API chọn trúng Pod</td><td>3.1</td></tr><tr><td>N2</td><td><code>targetPort</code> dẫn tới đúng cổng app đang nghe</td><td>3.1</td></tr><tr><td>N3</td><td>Redis chỉ gọi được từ trong cụm (ClusterIP)</td><td>3.1</td></tr><tr><td>N4</td><td>API tự khai <code>REDIS_PORT</code> là số <strong>và</strong> đặt <code>enableServiceLinks: false</code> (lab đòi cả hai cho chắc)</td><td>3.1</td></tr><tr><td>N5</td><td><code>THONG_BAO_URL</code> phân giải được từ namespace của API</td><td>3.2</td></tr><tr><td>N6</td><td>Ingress có <code>ingressClassName: traefik</code>, backend ghi cổng của <em>Service</em></td><td>3.3</td></tr><tr><td>N7</td><td>Các đường dẫn dùng <code>pathType: Prefix</code></td><td>3.3</td></tr><tr><td>N8</td><td>TLS dùng Secret <code>labflow-tls</code> và khai đủ mọi host</td><td>3.3</td></tr><tr><td>N9</td><td>HTTPRoute được Gateway <code>cua-vao</code> nhận</td><td>3.4</td></tr><tr><td>N10</td><td>Canary (cho một phần nhỏ khách thử bản mới) 90/10, backend nào cũng có thật</td><td>3.4</td></tr></tbody></table>
<p><strong>Phần viết mã.</strong> Trong <code>chan-doan.mjs</code>, hàm <code>chanDoan(q)</code> nhận bốn dữ kiện bạn quan sát được: <code>dnsError</code> (mã lỗi tra tên hoặc <code>null</code>), <code>endpoints</code> (danh sách đích, mỗi đích có cờ <code>ready</code>), <code>tcp</code> (<code>ok</code>, <code>ECONNREFUSED</code> = bị từ chối, <code>TIMEOUT</code> = quá giờ) và <code>status</code> (mã HTTP). Hàm trả đúng một chuỗi:</p>
<table><thead><tr><th>Trả về</th><th>Nghĩa: hãy đi xem</th></tr></thead><tbody><tr><td><code>fix-name</code></td><td>Tên sai hoặc thiếu namespace (<code>ENOTFOUND</code>)</td></tr><tr><td><code>check-dns-server</code></td><td>Không nhận được câu trả lời DNS: CoreDNS, đường tới nó</td></tr><tr><td><code>check-selector</code></td><td>Không có đích dùng được (địa chỉ kèm cổng): selector, namespace, tên <code>targetPort</code></td></tr><tr><td><code>check-readiness</code></td><td>Có đích nhưng không đích nào ready</td></tr><tr><td><code>check-port</code></td><td>Đích ready mà bị từ chối: cổng app thật sự nghe</td></tr><tr><td><code>check-network</code></td><td>Quá giờ: NetworkPolicy (luật chặn giữa các Pod), đường mạng</td></tr><tr><td><code>check-app</code></td><td>Nối được, mã HTTP từ 400 trở lên: log của app</td></tr><tr><td><code>ok</code></td><td>Đường đi thông</td></tr></tbody></table>
<p><strong>Đọc <code>check-selector</code> cho đúng trên cụm thật.</strong> Selector hoặc namespace sai thì không có địa chỉ; tên cổng sai thì có thể vẫn có địa chỉ nhưng không có cổng, nên phải xem cả cột PORTS. Ví dụ với Service <code>labflow-api</code>, lệnh <code>kubectl get endpointslices</code> thường cho thấy (bảng tóm tắt theo quy tắc, không phải output chạy thật):</p>
<table><thead><tr><th>Tình trạng</th><th>Cột ENDPOINTS</th><th>Cột PORTS</th><th>Kết luận</th></tr></thead><tbody><tr><td>Cấu hình đúng</td><td>IP của các Pod</td><td><code>3000</code></td><td>Có đích, xét tiếp cờ ready</td></tr><tr><td>Selector hoặc namespace sai</td><td><code>&lt;unset&gt;</code></td><td><code>&lt;unset&gt;</code></td><td>Không có địa chỉ: <code>check-selector</code></td></tr><tr><td><code>targetPort</code> là tên không Pod nào khai</td><td>vẫn có thể là IP của các Pod</td><td><code>&lt;unset&gt;</code></td><td>Có địa chỉ mà không có cổng: cũng là <code>check-selector</code></td></tr></tbody></table>
<p>Vì vậy khi đưa dữ kiện vào <code>chanDoan</code>, địa chỉ không kèm cổng không được tính là đích: truyền <code>endpoints</code> rỗng. Chương trình đi thử của lab gộp cả hai trường hợp hỏng thành "0 đích dùng được".</p>
<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên, gói <code>js-yaml</code> và lệnh <code>openssl</code>. Windows: gõ trong WSL (Linux chạy trong Windows). Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1 chỉ phía client).</p>
<pre><code class="language-bash">mkdir -p lab-3-5/chay/k8s-3-5-lab/{nen,starter,solution,moc-3} lab-3-5/tmp
cd lab-3-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Tệp "nền" đã đúng sẵn: web, API v2, Redis, dịch vụ thông báo và Gateway. Lưu vào <code>nen/00-nen.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3-tb
---
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3-cong
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-web, namespace: labflow-lab3 }
spec:
  replicas: 2
  selector: { matchLabels: { app: labflow-web } }
  template:
    metadata: { labels: { app: labflow-web } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: web
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo web-labflow &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: labflow-api-v2, namespace: labflow-lab3 }
spec:
  replicas: 1
  selector: { matchLabels: { app: labflow-api-v2 } }
  template:
    metadata: { labels: { app: labflow-api-v2 } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v2 &gt; /www/api/info &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: v1
kind: Service
metadata: { name: labflow-api-v2, namespace: labflow-lab3 }
spec:
  selector: { app: labflow-api-v2 }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab3 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7
          ports: [{ name: redis, containerPort: 6379 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thong-bao, namespace: labflow-lab3-tb }
spec:
  replicas: 1
  selector: { matchLabels: { app: thong-bao } }
  template:
    metadata: { labels: { app: thong-bao } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www &amp;&amp; echo thong-bao &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports: [{ name: http, containerPort: 3000 }]
---
apiVersion: v1
kind: Service
metadata: { name: thong-bao, namespace: labflow-lab3-tb }
spec:
  selector: { app: thong-bao }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: cua-vao, namespace: labflow-lab3-cong }
spec:
  gatewayClassName: traefik
  listeners:
    - name: https
      protocol: HTTPS
      port: 8443
      tls:
        mode: Terminate
        certificateRefs: [{ name: labflow-tls }]
      allowedRoutes:
        namespaces:
          from: Selector
          selector: { matchLabels: { cho-phep-vao: "co" } }</code></pre>
<p>Năm tệp sau lưu vào <code>starter/</code>. Chúng có lỗi: đừng sửa vội.</p>
<p><code>starter/10-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
          env:
            - name: REDIS_HOST
              value: redis
            - name: THONG_BAO_URL
              value: http://thong-bao
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http</code></pre>
<p><code>starter/20-services.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab3
spec:
  selector:
    app: web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: web
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab3
spec:
  type: NodePort
  selector:
    app: redis
  ports:
    - name: redis
      port: 6379
      targetPort: redis</code></pre>
<p><code>starter/30-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow-lab3
spec:
  tls:
    - hosts:
        - labflow.test
      secretName: labflow-cert
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Exact
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Exact
            backend:
              service:
                name: labflow-api
                port:
                  number: 3000
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><code>starter/40-route.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  parentRefs:
    - name: cua-vao
      namespace: labflow-lab3-cong
      sectionName: websecure
  hostnames:
    - moi.labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 3000</code></pre>
<p><code>starter/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// q = { dnsError, endpoints: [{ ready }], tcp, status } — dữ kiện quan sát được
export function chanDoan(q) {
  if (q.dnsError) return 'fix-name';
  if (q.tcp !== 'ok') return 'check-network';
  return 'ok';
}</code></pre>
<p>Thư viện quy tắc dùng chung, lưu thành <code>mang.mjs</code> ngay trong <code>chay/k8s-3-5-lab/</code>. Nó mô phỏng một phần nhỏ của chương 3: selector, <code>targetPort</code>, đuôi tìm kiếm DNS, so đường dẫn Ingress, gắn HTTPRoute.</p>
<pre><code class="language-javascript">// Mô hình NHỎ của các quy tắc chương 3. Nó đọc YAML của bạn; không phải Kubernetes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const root = path.dirname(fileURLToPath(import.meta.url));
export const NS = 'labflow-lab3';

export function load(dir) {
  const files = [&#96;&#36;{root}/nen/00-nen.yaml&#96;,
    ...fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort().map((f) =&gt; &#96;&#36;{dir}/&#36;{f}&#96;)];
  return files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(f, 'utf8'))).filter(Boolean);
}
export const all = (objs, kind) =&gt; objs.filter((o) =&gt; o.kind === kind);
export const get = (objs, kind, name, ns = NS) =&gt;
  all(objs, kind).find((o) =&gt; o.metadata.name === name &amp;&amp; (kind === 'Namespace' || o.metadata.namespace === ns));
const matches = (selector, labels = {}) =&gt; !!selector &amp;&amp; Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);

// cổng mà app trong container thật sự nghe
export function listenPort(c) {
  if (c.image.startsWith('redis:')) return 6379;
  return Number((c.args ?? []).join(' ').match(/httpd .*?-p (&#92;d+)/)?.[1]);
}

// đích của một cổng Service (giả định mọi Pod đã được tạo)
export function endpoints(objs, svc, port = svc.spec.ports[0]) {
  const out = [];
  for (const d of all(objs, 'Deployment')) {
    const t = d.spec.template;
    if (d.metadata.namespace !== svc.metadata.namespace || !matches(svc.spec.selector, t.metadata.labels)) continue;
    const c = t.spec.containers[0];
    const target = port.targetPort ?? port.port;
    const number = typeof target === 'number' ? target : c.ports?.find((p) =&gt; p.name === target)?.containerPort;
    // đơn giản hoá: cụm thật thường vẫn liệt kê IP Pod ở trường hợp này, với PORTS là &lt;unset&gt;
    if (!number) continue;
    for (let i = 0; i &lt; (d.spec.replicas ?? 1); i++) out.push({ app: d.metadata.name, port: number, listen: listenPort(c), ready: true });
  }
  return out;
}

// đuôi tìm kiếm + ndots:5, chỉ cho tên Service trong cụm
export function resolve(objs, name, fromNs = NS) {
  const names = new Set(all(objs, 'Service').map((s) =&gt; &#96;&#36;{s.metadata.name}.&#36;{s.metadata.namespace}.svc.cluster.local&#96;));
  const searched = [&#96;&#36;{fromNs}.svc.cluster.local&#96;, 'svc.cluster.local', 'cluster.local'].map((s) =&gt; &#96;&#36;{name}.&#36;{s}&#96;);
  const dots = name.split('.').length - 1;
  const tries = dots &lt; 5 ? [...searched, name] : [name, ...searched];
  const hit = tries.find((n) =&gt; names.has(n));
  if (!hit) return { error: 'ENOTFOUND', tries };
  const [svcName, ns] = hit.split('.');
  return { fqdn: hit, svc: get(objs, 'Service', svcName, ns) };
}

// luật Ingress: host đúng chữ; Prefix so theo đoạn; path dài nhất thắng
const parts = (p) =&gt; p.split('/').filter(Boolean);
export function pickPath(ing, host, url) {
  const found = (ing.spec.rules ?? []).filter((r) =&gt; !r.host || r.host === host).flatMap((r) =&gt; r.http.paths)
    .filter((p) =&gt; (p.pathType === 'Exact' ? p.path === url : parts(p.path).every((s, i) =&gt; parts(url)[i] === s)));
  return found.sort((a, b) =&gt; b.path.length - a.path.length)[0];
}

// HTTPRoute: có listener, namespace được phép, rồi từng backendRef
export function attach(objs, route) {
  const ref = route.spec.parentRefs[0];
  const gw = get(objs, 'Gateway', ref.name, ref.namespace ?? route.metadata.namespace);
  const listener = gw?.spec.listeners.find((l) =&gt; !ref.sectionName || l.name === ref.sectionName);
  if (!listener) return 'NoMatchingParent';
  const rule = listener.allowedRoutes?.namespaces ?? {};
  const labels = get(objs, 'Namespace', route.metadata.namespace)?.metadata.labels;
  const allowed = rule.from === 'All' || (rule.from === 'Selector' ? matches(rule.selector.matchLabels, labels)
    : route.metadata.namespace === gw.metadata.namespace);
  return allowed ? 'Accepted' : 'NotAllowedByListeners';
}
export function backends(objs, route) {
  return route.spec.rules[0].backendRefs.map((b) =&gt; {
    const svc = get(objs, 'Service', b.name, b.namespace ?? route.metadata.namespace);
    const ok = svc?.spec.ports.some((p) =&gt; p.port === b.port);
    return { name: b.name, port: b.port, weight: b.weight ?? 1, ok: !!ok };
  });
}</code></pre>
<p>Bộ chấm <code>01-cham.mjs</code>:</p>
<pre><code class="language-javascript">import { load, all, get, endpoints, resolve, attach, backends } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const objs = load(dir);
const web = get(objs, 'Service', 'labflow-web');
const api = get(objs, 'Service', 'labflow-api');
const redis = get(objs, 'Service', 'redis');
const pod = get(objs, 'Deployment', 'labflow-api').spec.template.spec;
const env = Object.fromEntries(pod.containers[0].env.map((e) =&gt; [e.name, e.value]));
const ing = get(objs, 'Ingress', 'labflow');
const route = get(objs, 'HTTPRoute', 'labflow-api');
const paths = ing.spec.rules.flatMap((r) =&gt; r.http.paths);

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);

check('N1 Service web và api chọn được Pod', [web, api].map((s) =&gt; {
  const hit = all(objs, 'Deployment').some((d) =&gt; d.metadata.namespace === s.metadata.namespace
    &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; d.spec.template.metadata.labels[k] === v));
  return !hit &amp;&amp; &#96;&#36;{s.metadata.name}: không Pod nào có nhãn &#36;{JSON.stringify(s.spec.selector)}&#96;;
}));
check('N2 targetPort dẫn tới đúng cổng app đang nghe', [api, redis].map((s) =&gt; {
  const e = endpoints(objs, s);
  if (!e.length) return &#96;&#36;{s.metadata.name}: targetPort "&#36;{s.spec.ports[0].targetPort}" không ra số cổng nào&#96;;
  return e.some((x) =&gt; x.port !== x.listen) &amp;&amp; &#96;&#36;{s.metadata.name}: gửi tới &#36;{e[0].port}, app nghe &#36;{e[0].listen}&#96;;
}));
check('N3 Redis chỉ gọi được từ trong cụm', [
  (redis.spec.type ?? 'ClusterIP') !== 'ClusterIP' &amp;&amp; &#96;type &#36;{redis.spec.type}: mở cổng trên mọi node&#96;,
]);
check('N4 REDIS_PORT của app là một con số', [
  pod.enableServiceLinks !== false &amp;&amp; 'chưa tắt enableServiceLinks',
  !/^&#92;d+$/.test(env.REDIS_PORT ?? '') &amp;&amp; 'chưa tự khai REDIS_PORT: Service tên redis sẽ bơm tcp://…',
]);
const target = resolve(objs, new URL(env.THONG_BAO_URL).hostname);
check('N5 THONG_BAO_URL phân giải ra đúng Service', [
  target.error &amp;&amp; &#96;&#36;{target.error}: đã thử &#36;{target.tries.join(', ')}&#96;,
]);
check('N6 Ingress có lớp, backend đúng cổng của Service', [
  ing.spec.ingressClassName !== 'traefik' &amp;&amp; 'thiếu ingressClassName: traefik',
  ...paths.map((p) =&gt; {
    const { name, port } = p.backend.service;
    return !get(objs, 'Service', name)?.spec.ports.some((x) =&gt; x.port === port.number)
      &amp;&amp; &#96;&#36;{p.path} → &#36;{name}:&#36;{port.number} không phải cổng của Service&#96;;
  }),
]);
check('N7 đường dẫn dùng pathType Prefix', paths
  .filter((p) =&gt; p.pathType !== 'Prefix').map((p) =&gt; &#96;&#36;{p.path} đang là &#36;{p.pathType}&#96;));
const tls = ing.spec.tls?.[0] ?? {};
check('N8 TLS: đúng Secret, đủ mọi host', [
  tls.secretName !== 'labflow-tls' &amp;&amp; &#96;secretName "&#36;{tls.secretName}", Secret thật tên labflow-tls&#96;,
  ...ing.spec.rules.filter((r) =&gt; !tls.hosts?.includes(r.host)).map((r) =&gt; &#96;tls.hosts thiếu &#36;{r.host}&#96;),
]);
const state = attach(objs, route);
check('N9 HTTPRoute được Gateway nhận', [state !== 'Accepted' &amp;&amp; state]);
const b = backends(objs, route);
check('N10 canary 90/10, backend nào cũng có thật', [
  ...b.filter((x) =&gt; !x.ok).map((x) =&gt; &#96;&#36;{x.name}:&#36;{x.port} không phải cổng của Service&#96;),
  !(b[0]?.weight === 90 &amp;&amp; b[1]?.weight === 10) &amp;&amp; &#96;trọng số đang là &#36;{b.map((x) =&gt; x.weight).join('/')}&#96;,
]);

console.log(&#96;BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{results.filter(([, e]) =&gt; !e.length).length}/&#36;{results.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): chay/k8s-3-5-lab/starter
FAIL N1 Service web và api chọn được Pod
     - labflow-web: không Pod nào có nhãn {"app":"web"}
FAIL N2 targetPort dẫn tới đúng cổng app đang nghe
     - labflow-api: targetPort "web" không ra số cổng nào
FAIL N3 Redis chỉ gọi được từ trong cụm
     - type NodePort: mở cổng trên mọi node
FAIL N4 REDIS_PORT của app là một con số
     - chưa tắt enableServiceLinks
     - chưa tự khai REDIS_PORT: Service tên redis sẽ bơm tcp://…
FAIL N5 THONG_BAO_URL phân giải ra đúng Service
     - ENOTFOUND: đã thử thong-bao.labflow-lab3.svc.cluster.local, thong-bao.svc.cluster.local, thong-bao.cluster.local, thong-bao
FAIL N6 Ingress có lớp, backend đúng cổng của Service
     - thiếu ingressClassName: traefik
     - /api → labflow-api:3000 không phải cổng của Service
FAIL N7 đường dẫn dùng pathType Prefix
     - / đang là Exact
     - /api đang là Exact
FAIL N8 TLS: đúng Secret, đủ mọi host
     - secretName "labflow-cert", Secret thật tên labflow-tls
     - tls.hosts thiếu api.labflow.test
FAIL N9 HTTPRoute được Gateway nhận
     - NoMatchingParent
FAIL N10 canary 90/10, backend nào cũng có thật
     - labflow-api-v2:3000 không phải cổng của Service
     - trọng số đang là 90/1
=&gt; 0/10 kiểm tra đạt</div>
<p>Tạo bản làm việc riêng, mọi sửa đổi làm trong đó:</p>
<pre><code class="language-bash">cp -r chay/k8s-3-5-lab/starter chay/k8s-3-5-lab/myfix
node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — apply không báo lỗi nên tưởng là đúng.</strong> Phần lớn lỗi trong bộ này viết đúng cú pháp và đúng kiểu dữ liệu, nên API server thường vẫn nhận: selector không khớp ai, tên Secret không tồn tại, <code>targetPort</code> trỏ tên không có. Kubernetes không biết bạn <em>định</em> trỏ vào đâu. Cách tránh: sau mỗi lần apply, đọc EndpointSlice và status của route, rồi gọi thử thật.</p></div>
<h3>5. Đi thử: thấy request chết ở chặng nào</h3>
<p><strong>Bên trong cụm.</strong> <code>02-di-thu.mjs</code> đọc YAML của bạn, giả làm một Pod API đi gọi bốn đích, và hỏi <strong>hàm <code>chanDoan</code> của bạn</strong>. Quy tắc giữ đúng: đuôi tìm kiếm và <code>ndots</code>, selector cùng namespace, đổi tên cổng thành số, việc bơm biến môi trường theo tên Service. Bỏ qua: kube-proxy, mạng giữa node, NetworkPolicy, thời gian. Giả định của mô hình: Service không có đích dùng được thì kết nối bị từ chối, và mọi Pod đều đã ready. Mô hình cũng gộp "không có địa chỉ" và "có địa chỉ nhưng không có cổng" thành một: "0 đích dùng được".</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { load, get, endpoints, resolve, attach, backends } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const { chanDoan } = await import(pathToFileURL(path.resolve(process.argv[3] ?? dir, 'chan-doan.mjs')));
const objs = load(dir);
const pod = get(objs, 'Deployment', 'labflow-api').spec.template.spec;
const env = Object.fromEntries(pod.containers[0].env.map((e) =&gt; [e.name, e.value]));
if (!env.REDIS_PORT &amp;&amp; pod.enableServiceLinks !== false) env.REDIS_PORT = 'tcp://&lt;ClusterIP&gt;:6379';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/');
console.log(&#96;thư mục: &#36;{dir}&#96;);
console.log('&#92;nGọi từ một Pod của labflow-api:');
const calls = [new URL('http://labflow-web'), new URL('http://labflow-api'),
  new URL(env.THONG_BAO_URL), new URL(&#96;http://&#36;{env.REDIS_HOST}:6379&#96;)];
for (const url of calls) {
  const port = Number(url.port || 80);
  const found = resolve(objs, url.hostname);
  const sp = found.svc?.spec.ports.find((p) =&gt; p.port === port);
  const eps = sp ? endpoints(objs, found.svc, sp) : [];
  // mô hình: không có đích dùng được, hoặc không ai nghe ở cổng đó, thì bị từ chối
  const tcp = found.error ? null : eps.some((e) =&gt; e.port === e.listen) ? 'ok' : 'ECONNREFUSED';
  const q = { dnsError: found.error ?? null, endpoints: eps.map((e) =&gt; ({ ready: e.ready })), tcp, status: tcp === 'ok' ? 200 : null };
  const seen = found.error ? found.error : &#96;DNS ok, &#36;{eps.length} đích dùng được, TCP &#36;{tcp}&#96;;
  console.log(&#96;  &#36;{url.hostname}:&#36;{port}  &#36;{seen}  | chanDoan: &#36;{chanDoan(q)}&#96;);
}
console.log(&#96;  app đọc REDIS_PORT = &#36;{env.REDIS_PORT} → Number() = &#36;{Number(env.REDIS_PORT)}&#96;);
console.log(&#96;  Service redis: type &#36;{get(objs, 'Service', 'redis').spec.type ?? 'ClusterIP'}&#96;);

const route = get(objs, 'HTTPRoute', 'labflow-api');
const state = attach(objs, route);
console.log(&#96;&#92;nHTTPRoute labflow-api (moi.labflow.test/api): &#36;{state}&#96;);
if (state === 'Accepted') {
  const list = backends(objs, route);
  const total = list.reduce((s, b) =&gt; s + b.weight, 0);
  for (const b of list) {
    const share = ((100 * b.weight) / total).toFixed(1);
    console.log(&#96;  &#36;{share}% → &#36;{b.name}:&#36;{b.port}&#36;{b.ok ? '' : '  (backend sai: phần này nhận 500)'}&#96;);
  }
} else {
  console.log('  cổng không nhận route này, nên trọng số và backend chưa có tác dụng');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/02-di-thu.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/
thư mục: chay/k8s-3-5-lab/starter

Gọi từ một Pod của labflow-api:
  labflow-web:80  DNS ok, 0 đích dùng được, TCP ECONNREFUSED  | chanDoan: check-network
  labflow-api:80  DNS ok, 0 đích dùng được, TCP ECONNREFUSED  | chanDoan: check-network
  thong-bao:80  ENOTFOUND  | chanDoan: fix-name
  redis:6379  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  app đọc REDIS_PORT = tcp://&lt;ClusterIP&gt;:6379 → Number() = NaN
  Service redis: type NodePort

HTTPRoute labflow-api (moi.labflow.test/api): NoMatchingParent
  cổng không nhận route này, nên trọng số và backend chưa có tác dụng</div>
<p>Đọc ba chỗ. Một: hai đích đầu có tên phân giải được nhưng <strong>0 đích dùng được</strong>, mà hàm khởi đầu lại bảo đi xem mạng. Bạn sẽ mất cả buổi soi tường lửa trong khi lỗi nằm ở một dòng nhãn (web) và một tên cổng (API). Trên cụm thật, hai lỗi này thường trông khác nhau: Service web không có địa chỉ nào, còn Service API vẫn có thể liệt kê IP Pod nhưng PORTS là <code>&lt;unset&gt;</code>. Hai: dòng Redis báo <code>ok</code>, nhưng app vẫn đọc ra <code>NaN</code> (không phải số). "Đường thông" chưa phải "cấu hình đúng". Ba: route chưa được nhận thì sửa trọng số cũng vô ích.</p>
<p><strong>Từ ngoài vào.</strong> <code>03-cong-that.mjs</code> mở máy chủ Node <em>thật</em> trên 127.0.0.1 (cổng 19900, 19901, 19940): một cổng HTTPS định tuyến theo Ingress của bạn, hai "Pod" HTTP phía sau. Chứng chỉ tự ký do <code>openssl</code> tạo trong <code>tmp/</code>. Nó <strong>không phải Traefik</strong>: các mã 404, 503, 502 là cách demo này trả lời, controller thật có thể khác. Nó cũng không đọc <code>tls.hosts</code>, chỉ đọc <code>secretName</code>.</p>
<pre><code class="language-javascript">// Máy chủ THẬT trên 127.0.0.1: cổng HTTPS định tuyến theo Ingress của bạn, phía sau là "Pod" HTTP thường.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { load, get, endpoints, pickPath } from './mang.mjs';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const objs = load(dir);
const ing = get(objs, 'Ingress', 'labflow');

fs.mkdirSync('tmp/lab35', { recursive: true });
function cert(name, san) {
  const [key, crt] = [&#96;tmp/lab35/&#36;{name}.key&#96;, &#96;tmp/lab35/&#36;{name}.crt&#96;];
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-keyout', key, '-out', crt,
    '-subj', &#96;/CN=&#36;{name}&#96;, '-addext', &#96;subjectAltName=&#36;{san}&#96;], { stdio: 'ignore' });
  return { key: fs.readFileSync(key), cert: fs.readFileSync(crt) };
}
const real = cert('labflow.test', 'DNS:labflow.test,DNS:api.labflow.test'); // đóng vai Secret labflow-tls
const fallback = cert('default-cert', 'DNS:default.invalid');
const served = ing.spec.tls?.[0]?.secretName === 'labflow-tls' ? real : fallback;

const content = { 'labflow-web': ['/', 'web-labflow'], 'labflow-api': ['/api/info', 'api-v1'] };
const servers = [];
const localPort = {};
const listen = (server, port) =&gt; new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));

function front(req, res) {
  const reply = (code, text) =&gt; res.writeHead(code).end(text);
  if (ing.spec.ingressClassName !== 'traefik') return reply(404, 'no-controller');
  const rule = pickPath(ing, req.headers.host, req.url);
  if (!rule) return reply(404, 'no-rule');
  const { name, port } = rule.backend.service;
  const svc = get(objs, 'Service', name);
  const sp = svc?.spec.ports.find((p) =&gt; p.port === port.number);
  const ep = sp &amp;&amp; endpoints(objs, svc, sp)[0];
  if (!ep) return reply(503, 'no-endpoint');
  const target = ep.port === ep.listen ? localPort[ep.app] : 19949; // 19949: không ai nghe
  http.get({ host: '127.0.0.1', port: target, path: req.url, agent: false }, (r) =&gt; {
    res.writeHead(r.statusCode);
    r.pipe(res);
  }).on('error', () =&gt; reply(502, 'bad-gateway'));
}

function call(host, url) {
  return new Promise((done) =&gt; {
    https.get({ host: '127.0.0.1', port: 19940, path: url, servername: host, headers: { host }, ca: real.cert, agent: false }, (r) =&gt; {
      let body = '';
      r.on('data', (d) =&gt; { body += d; });
      r.on('end', () =&gt; done(&#96;&#36;{r.statusCode} &#36;{body}&#96;));
    }).on('error', (e) =&gt; done(&#96;TLS/lỗi: &#36;{e.code}&#96;));
  });
}

const guard = setTimeout(() =&gt; process.exit(2), 10000);
try {
  let port = 19900;
  for (const [app, [route, text]] of Object.entries(content)) {
    const s = http.createServer((req, res) =&gt; (req.url === route ? res.end(text) : res.writeHead(404).end(&#96;404-cua-&#36;{app}&#96;)));
    await listen(s, port);
    servers.push(s);
    localPort[app] = port++;
  }
  const gate = https.createServer(served, front);
  await listen(gate, 19940);
  servers.push(gate);

  console.log(&#96;CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): &#36;{dir}&#96;);
  const cases = [['labflow.test', '/', '200 web-labflow'], ['labflow.test', '/api/info', '200 api-v1'],
    ['api.labflow.test', '/api/info', '200 api-v1'], ['labflow.test', '/apixyz', '404 404-cua-labflow-web']];
  let pass = 0;
  for (const [host, url, want] of cases) {
    const got = await call(host, url);
    if (got === want) pass++;
    console.log(&#96;&#36;{got === want ? 'PASS' : 'FAIL'} https://&#36;{host}&#36;{url} → &#36;{got}&#96;);
  }
  console.log(&#96;=&gt; smoke-test &#36;{pass}/&#36;{cases.length}&#96;);
  process.exitCode = pass === cases.length ? 0 : 1;
} finally {
  for (const s of servers) s.close();
  clearTimeout(guard);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/03-cong-that.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/starter
FAIL https://labflow.test/ → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://labflow.test/api/info → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://api.labflow.test/api/info → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
FAIL https://labflow.test/apixyz → TLS/lỗi: DEPTH_ZERO_SELF_SIGNED_CERT
=&gt; smoke-test 0/4</div>
<p><code>DEPTH_ZERO_SELF_SIGNED_CERT</code> nghĩa là: client nhận một chứng chỉ tự ký mà nó không tin. Request chết ở chặng 2, nên <strong>các lỗi phía sau chưa lộ ra</strong>. Đây là lý do phải sửa từng lớp. Sửa riêng <code>secretName</code> trong <code>myfix</code> rồi chạy lại:</p>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/myfix
FAIL https://labflow.test/ → 404 no-controller
FAIL https://labflow.test/api/info → 404 no-controller
FAIL https://api.labflow.test/api/info → 404 no-controller
FAIL https://labflow.test/apixyz → 404 no-controller
=&gt; smoke-test 0/4</div>
<p>Qua được TLS, giờ chặng 3 lên tiếng: không controller nào nhận Ingress vì thiếu <code>ingressClassName</code>. Thêm dòng đó:</p>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/myfix
FAIL https://labflow.test/ → 503 no-endpoint
FAIL https://labflow.test/api/info → 404 no-rule
FAIL https://api.labflow.test/api/info → 503 no-endpoint
FAIL https://labflow.test/apixyz → 404 no-rule
=&gt; smoke-test 0/4</div>
<p>Lại lộ thêm hai lỗi: <code>503</code> vì Service không có đích, <code>404</code> vì <code>/api</code> đang là <code>Exact</code> (chỉ khớp đúng chữ <code>/api</code>). Sửa tiếp cho tới khi bốn dòng đều PASS.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lỗi chứng chỉ</span><span class="lz-t">Chặng TLS</span><span class="lz-d">Secret, SAN (danh sách tên trong chứng chỉ), tên khách gửi.</span></div><div class="lz-step"><span class="lz-k">404</span><span class="lz-t">Chặng định tuyến, hoặc app</span><span class="lz-d">Xem nội dung trả về để biết ai trả.</span></div><div class="lz-step"><span class="lz-k">503</span><span class="lz-t">Chặng danh bạ</span><span class="lz-d">Thường là không còn đích ready.</span></div><div class="lz-step"><span class="lz-k">502</span><span class="lz-t">Chặng Pod</span><span class="lz-d">Có đích nhưng nối không được: cổng, app chết.</span></div></div>
<h3>6. Gợi ý — mở từng bậc, đừng đọc hết một lượt</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong></p>
<ul><li>Với mỗi lỗi, đi theo thứ tự: tên → danh bạ → ready → cổng. Từ ngoài vào thì thêm TLS và luật định tuyến ở phía trước.</li><li>Trong một tệp có hai con số cổng dễ lẫn: cổng của Service và cổng của container. Ai đang trỏ vào ai?</li><li>Trong <code>chanDoan</code>: dữ kiện nào làm các dữ kiện phía sau trở nên vô nghĩa? Hỏi nó trước.</li></ul>
<p><strong>Bậc 2 — chỉ chỗ.</strong></p>
<ul><li>So <code>selector</code> của từng Service với <code>labels</code> trong khuôn Pod, chữ với chữ.</li><li><code>thong-bao</code> nằm ở namespace khác: đuôi tìm kiếm không tự sang đó.</li><li>Listener của Gateway tên gì? Nó cho namespace nào gắn route (<code>allowedRoutes</code>)? Namespace của bạn đã mang nhãn đó chưa?</li><li>Không ghi <code>weight</code> thì trọng số là 1, không phải "phần còn lại".</li></ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<ul><li>Thứ tự trong <code>chanDoan</code>: <code>ENOTFOUND</code>? lỗi DNS khác? <code>endpoints.length === 0</code>? không có đích nào <code>ready</code>? <code>ECONNREFUSED</code>? TCP khác <code>ok</code>? <code>status &gt;= 400</code>? còn lại là <code>ok</code>.</li><li>Sửa YAML: thêm nhãn <code>cho-phep-vao: "co"</code> cho namespace; <code>sectionName: https</code>; URL <code>http://thong-bao.labflow-lab3-tb</code>; <code>REDIS_PORT</code> đặt trong dấu nháy vì giá trị biến môi trường là chuỗi.</li></ul>
<p>Thử hàm bằng tám tình huống:</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/starter';
const { chanDoan } = await import(pathToFileURL(path.resolve(dir, 'chan-doan.mjs')));
const up = [{ ready: true }];
const down = [{ ready: false }, { ready: false }];
const q = (dnsError, endpoints, tcp, status = null) =&gt; ({ dnsError, endpoints, tcp, status });

const cases = [
  ['tên sai hoặc thiếu namespace', q('ENOTFOUND', [], null), 'fix-name'],
  ['hỏi DNS mà không được trả lời', q('EAI_AGAIN', [], null), 'check-dns-server'],
  ['danh bạ trống', q(null, [], 'ECONNREFUSED'), 'check-selector'],
  ['có Pod nhưng chưa Pod nào ready', q(null, down, 'ECONNREFUSED'), 'check-readiness'],
  ['endpoint ready mà cổng bị từ chối', q(null, up, 'ECONNREFUSED'), 'check-port'],
  ['endpoint ready mà quá giờ', q(null, up, 'TIMEOUT'), 'check-network'],
  ['nối được, app trả 500', q(null, up, 'ok', 500), 'check-app'],
  ['mọi thứ ổn (một Pod ready là đủ)', q(null, [...down, ...up], 'ok', 200), 'ok'],
];
console.log(&#96;THỬ HÀM chanDoan: &#36;{dir}&#96;);
let pass = 0;
for (const [title, input, want] of cases) {
  const got = chanDoan(input);
  if (got === want) pass++;
  console.log(&#96;&#36;{got === want ? 'PASS' : 'FAIL'} &#36;{title}: trả "&#36;{got}"&#36;{got === want ? '' : &#96;, đúng ra "&#36;{want}"&#96;}&#96;);
}
console.log(&#96;=&gt; &#36;{pass}/&#36;{cases.length} tình huống đúng&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/04-thu-cong.mjs chay/k8s-3-5-lab/starter</code></pre>
<div class="out">THỬ HÀM chanDoan: chay/k8s-3-5-lab/starter
PASS tên sai hoặc thiếu namespace: trả "fix-name"
FAIL hỏi DNS mà không được trả lời: trả "fix-name", đúng ra "check-dns-server"
FAIL danh bạ trống: trả "check-network", đúng ra "check-selector"
FAIL có Pod nhưng chưa Pod nào ready: trả "check-network", đúng ra "check-readiness"
FAIL endpoint ready mà cổng bị từ chối: trả "check-network", đúng ra "check-port"
PASS endpoint ready mà quá giờ: trả "check-network"
FAIL nối được, app trả 500: trả "ok", đúng ra "check-app"
PASS mọi thứ ổn (một Pod ready là đủ): trả "ok"
=&gt; 3/8 tình huống đúng</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên ra địa chỉ chưa?</div><div class="lz-nsub">Chưa: fix-name hoặc check-dns-server. Dừng ở đây.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Danh bạ có địa chỉ kèm cổng không? Có đích ready không?</div><div class="lz-nsub">Không: check-selector hoặc check-readiness. Hỏi TRƯỚC khi nhìn lỗi TCP.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nối TCP được không?</div><div class="lz-nsub">Bị từ chối: check-port. Quá giờ: check-network.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">App trả mã gì?</div><div class="lz-nsub">Từ 400: check-app. Còn lại: ok.</div></div></div></div>
<h3>7. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody><tr><td>Manifest đúng N1–N10</td><td><code>01-cham.mjs</code> in PASS, mỗi mục 0,5 điểm</td><td>5</td></tr><tr><td>Hàm chẩn đoán</td><td><code>04-thu-cong.mjs</code> in 8/8</td><td>1,5</td></tr><tr><td>Smoke-test qua HTTPS trên máy</td><td><code>03-cong-that.mjs</code> in 4/4 và mã thoát 0</td><td>1</td></tr><tr><td>Bằng chứng trên cụm kind</td><td>Bạn lưu output: EndpointSlice, bốn lệnh curl, một lần phá và sửa</td><td>1,5</td></tr><tr><td>Giải thích</td><td><code>ghi-chu.md</code>: với ba lỗi bất kỳ, ghi triệu chứng, chặng, cách bạn tìm ra</td><td>1</td></tr></tbody></table>
<p>Tự chấm: từ 8 điểm là đạt. Dưới đó, làm lại đúng phần mất điểm.</p>
<h3>8. Kiểm trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (context <code>kind-labflow</code>), Traefik cài như bài 3.3, và CRD Gateway API cùng cấu hình bật Gateway cho Traefik như bước 1 mục 10 của bài 3.4. Nếu còn namespace <code>bai-3-3</code> hay <code>bai-3-4*</code> thì xoá trước, vì chúng cũng dùng tên <code>labflow.test</code>.</p>
<p><strong>Phần A — dựng.</strong> Đứng ở <code>lab-3-5</code>. Thứ tự quan trọng: tệp 10 tạo namespace <code>labflow-lab3</code>, tệp nền cần namespace đó.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
F=chay/k8s-3-5-lab/myfix
k apply -f $F/10-app.yaml
k apply -f chay/k8s-3-5-lab/nen/00-nen.yaml
mkdir -p ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/lab3.key -out ~/hoc-tls/lab3.crt -subj /CN=labflow.test -addext subjectAltName=DNS:labflow.test,DNS:api.labflow.test,DNS:moi.labflow.test
k -n labflow-lab3 create secret tls labflow-tls --cert="$HOME/hoc-tls/lab3.crt" --key="$HOME/hoc-tls/lab3.key"
k -n labflow-lab3-cong create secret tls labflow-tls --cert="$HOME/hoc-tls/lab3.crt" --key="$HOME/hoc-tls/lab3.key"
k apply -f $F/20-services.yaml -f $F/30-ingress.yaml -f $F/40-route.yaml
k -n labflow-lab3 rollout restart deployment/labflow-api
k -n labflow-lab3 rollout status deployment/labflow-api
k -n labflow-lab3 get pods,svc,endpointslices
k -n labflow-lab3 get httproute labflow-api -o yaml</code></pre>
<p>Vì sao có <code>rollout restart</code> (thay Pod lần lượt)? Biến môi trường chỉ được đặt lúc Pod khởi động, nên muốn kiểm <code>REDIS_PORT</code> phải có Pod sinh ra <em>sau</em> khi Service <code>redis</code> đã tồn tại.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mọi Pod trong <code>labflow-lab3</code> READY 1/1; Service <code>redis</code> kiểu ClusterIP; EndpointSlice của <code>labflow-api</code> có ba địa chỉ, của <code>labflow-web</code> có hai, cột PORTS của cả hai là <code>3000</code>; trong status của HTTPRoute, <code>Accepted</code> và <code>ResolvedRefs</code> đều True. <strong>Đạt khi:</strong> đủ cả bốn điều.</p></div>
<p><strong>Phần B — gọi từ trong, rồi từ ngoài.</strong></p>
<pre><code class="language-bash">k -n labflow-lab3 exec deploy/labflow-api -- sh -c 'wget -qO- -T 3 "$THONG_BAO_URL"; echo "REDIS_PORT=$REDIS_PORT"'
c() { curl -s --cacert "$HOME/hoc-tls/lab3.crt" --resolve "$1:8443:127.0.0.1" "https://$1:8443$2"; }
c labflow.test /
c labflow.test /api/info
c api.labflow.test /api/info
for i in $(seq 1 100); do c moi.labflow.test /api/info; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in <code>thong-bao</code> và <code>REDIS_PORT=6379</code>; ba lệnh curl trả lần lượt <code>web-labflow</code>, <code>api-v1</code>, <code>api-v1</code>; 100 lượt vào <code>moi.labflow.test</code> nghiêng mạnh về <code>api-v1</code>, quanh tỉ lệ 90/10 (không nhất thiết đúng từng con số). <strong>Đạt khi:</strong> không lệnh nào cần cờ <code>-k</code> (bỏ kiểm chứng chỉ).</p></div>
<p><strong>Phần C — phá có chủ đích.</strong> Đổi selector của Service API thành một nhãn không ai có, quan sát, rồi trả lại:</p>
<pre><code class="language-bash">k -n labflow-lab3 patch service labflow-api -p '{"spec":{"selector":{"app":"khong-ai"}}}'
k -n labflow-lab3 get endpointslices -l kubernetes.io/service-name=labflow-api
k -n labflow-lab3 get pods -l app=labflow-api
curl -s -o /dev/null -w '%{http_code}&#92;n' --cacert "$HOME/hoc-tls/lab3.crt" --resolve labflow.test:8443:127.0.0.1 https://labflow.test:8443/api/info
k apply -f $F/20-services.yaml
c labflow.test /api/info</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> danh bạ không còn địa chỉ nào trong khi ba Pod vẫn Running và 1/1; curl trả một mã lỗi 5xx (ghi lại đúng mã bạn thấy, vì mỗi controller trả một kiểu); sau khi apply lại, vài giây sau <code>api-v1</code> trở về. <strong>Đạt khi:</strong> bạn giải thích được vì sao Pod khoẻ mà khách vẫn lỗi.</p></div>
<p>Xong thì dọn: <code>kubectl --context kind-labflow delete namespace labflow-lab3 labflow-lab3-tb labflow-lab3-cong</code>.</p>
<h3>9. “Nếu… thì sao?”, kẻ xấu, và cuongthai.com</h3>
<ul><li><strong>Nếu demo ở trường mà máy giảng viên mở không được?</strong> <code>labflow.test</code> chỉ tồn tại trên máy bạn nhờ <code>--resolve</code> hoặc tệp hosts, và cổng của kind chỉ nghe ở 127.0.0.1. Đó là chủ đích của bài 0.1, không phải lỗi.</li><li><strong>Nếu việc AI chạy hơn hai phút sau Ingress?</strong> Nếu phía trước còn Cloudflare, request chờ quá khoảng 100–125 giây bị cắt (lỗi 524), như cuongthai.com đã gặp. Đổi Ingress không sửa được; phải stream (trả dần) hoặc chạy nền.</li></ul>
<p><strong>Góc kẻ xấu.</strong> Bộ khởi đầu để Redis là NodePort: cổng mở trên mọi node; node có IP công khai và tường lửa không chặn thì người ngoài gõ cửa được. Thứ hai, ai đọc được Secret <code>labflow-tls</code> là có khoá riêng của trang và giả làm bạn được. Phòng: ClusterIP cho dữ liệu, hạn chế quyền đọc Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), chặn Pod gọi lung tung (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>), và vá controller cửa vào đúng hạn.</p>
<p><strong>Với cuongthai.com</strong> (Cloudflare → nginx → Docker Compose trên một VPS): "gọi nhau bằng tên" Compose đã lo, một nginx làm cả TLS lẫn chia đường. Đối chiếu sự cố thật:</p>
<table><thead><tr><th>Sự cố thật</th><th>Cơ chế chương 3 giúp được</th><th>Cơ chế KHÔNG giúp được</th></tr></thead><tbody><tr><td>18/08/2026: backend khởi động lại vô tận, API trả 502 khoảng bảy phút</td><td>Pod chưa ready vẫn có tên trong EndpointSlice nhưng bị đánh dấu chưa sẵn sàng, nên không được nhận request (cần có readinessProbe); kèm rolling update đúng, Pod cũ vẫn phục vụ</td><td>Service một mình, khi không còn Pod nào khoẻ</td></tr><tr><td>02/07/2026: bản build cũ thiếu route, trả 404</td><td>HTTPRoute thử riêng bản mới bằng header trước khi cho khách vào</td><td>Service và Ingress không biết route nào của app bị thiếu: vẫn cần smoke-test</td></tr></tbody></table>
<p>Một VPS với vài container thì nginx và Compose là đủ. Bộ Service + Ingress đáng dùng khi một app có nhiều bản trên nhiều máy, bị thay liên tục, hoặc nhiều đội dùng chung một cửa vào.</p>
<h3>🛠 Mốc dự án 3 — đề tài của bạn có địa chỉ, cửa vào và HTTPS</h3>
<p>Lấy đề tài đã chốt ở Mốc 0 cùng các tệp của Mốc 1 và 2. Nộp vào kho mã:</p>
<ul><li><code>network.yaml</code>: Service ClusterIP cho mọi dịch vụ được gọi tới, kể cả cơ sở dữ liệu và cache. Worker chỉ đi gọi người khác thì không cần Service.</li><li><code>ingress.yaml</code>: một cửa vào, chia đường tới web và API, có TLS. Thích Gateway API thì nộp thêm <code>gateway.yaml</code> (tuỳ chọn).</li><li><code>docs/mile-3.md</code>: bảng "ai gọi ai bằng tên gì, cổng nào" và cây chẩn đoán của riêng đề tài.</li></ul>
<table><thead><tr><th>Đề tài</th><th>Đưa ra ngoài</th><th>Chỉ trong cụm</th></tr></thead><tbody><tr><td>LabFlow</td><td>web, <code>/api</code></td><td>PostgreSQL, Redis</td></tr><tr><td>Đặt lịch phòng khám / sân</td><td>web, <code>/api</code></td><td>PostgreSQL, Redis</td></tr><tr><td>ShopFlow</td><td>web, <code>/api</code>, đường nhận webhook thanh toán</td><td>PostgreSQL, Redis, worker</td></tr><tr><td>LMS mini</td><td>web, <code>/api</code></td><td>PostgreSQL, dịch vụ chấm bài</td></tr><tr><td>IoT</td><td>dashboard, đường nhận số đo</td><td>PostgreSQL, bộ gom dữ liệu</td></tr><tr><td>Tự chọn</td><td>Ghi trong tài liệu mốc, kèm lý do</td><td>Mọi kho dữ liệu</td></tr></tbody></table>
<p>Ví dụ tối thiểu dùng đề tài mẫu ShuttleBook (đặt sân cầu lông). Thư mục <code>moc-3/</code> gồm năm tệp. Hai tệp lấy từ <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">lab 2.5</a>: <code>blueprint.yaml</code> và <code>app.yaml</code>, cả hai được in đầy đủ ở phần Mốc dự án 2 của bài đó. Ba tệp in bên dưới: <code>network.yaml</code>, <code>ingress.yaml</code> (mới) và <code>db.yaml</code> (Pod PostgreSQL của lab 1.5).</p>
<p>Chép hai tệp từ <code>chay/k8s-2-5-lab/moc-2/</code> sang <code>chay/k8s-3-5-lab/moc-3/</code>. Lệnh dưới đứng ở <code>lab-3-5</code> và giả định thư mục <code>lab-2-5</code> nằm cạnh nó; để chỗ khác thì sửa đường dẫn. Không còn thư mục cũ thì mở bài 2.5, chép nội dung hai tệp và lưu đúng tên.</p>
<pre><code class="language-bash">cp ../lab-2-5/chay/k8s-2-5-lab/moc-2/{blueprint,app}.yaml chay/k8s-3-5-lab/moc-3/</code></pre>
<p>Khung sinh bằng kubectl client, chạy thật ở máy soạn, không cần cụm:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const kubectl = (...args) =&gt; execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });

console.log(kubectl('create', 'service', 'clusterip', 'shuttle-api', '--tcp=80:main', '-n', 'shuttlebook-dev'));
console.log(kubectl('create', 'ingress', 'shuttlebook', '-n', 'shuttlebook-dev', '--class=traefik',
  '--rule=shuttle.test/api*=shuttle-api:80,tls=shuttle-tls', '--rule=shuttle.test/*=shuttle-web:80,tls=shuttle-tls'));</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/05-sinh-khung.mjs</code></pre>
<div class="out">apiVersion: v1
kind: Service
metadata:
  labels:
    app: shuttle-api
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  ports:
  - name: 80-main
    port: 80
    protocol: TCP
    targetPort: main
  selector:
    app: shuttle-api
  type: ClusterIP
status:
  loadBalancer: {}

apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
  namespace: shuttlebook-dev
spec:
  ingressClassName: traefik
  rules:
  - host: shuttle.test
    http:
      paths:
      - backend:
          service:
            name: shuttle-api
            port:
              number: 80
        path: /api
        pathType: Prefix
      - backend:
          service:
            name: shuttle-web
            port:
              number: 80
        path: /
        pathType: Prefix
  tls:
  - hosts:
    - shuttle.test
    secretName: shuttle-tls
status:
  loadBalancer: {}</div>
<p>Phải sửa khung Service: nó đặt selector <code>app: shuttle-api</code>, còn Pod của ShuttleBook mang nhãn <code>app.kubernetes.io/name</code>. Apply nguyên khung thì danh bạ trống. <code>moc-3/network.yaml</code> đã sửa:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-web
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-api
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-redis
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 6379
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
spec:
  selector:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
  ports:
    - port: 5432
      targetPort: 5432</code></pre>
<p><code>moc-3/ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
  namespace: shuttlebook-dev
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - shuttle.test
      secretName: shuttle-tls
  rules:
    - host: shuttle.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shuttle-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shuttle-web
                port:
                  number: 80</code></pre>
<p><code>moc-3/db.yaml</code> (mật khẩu viết thẳng chỉ để học trên kind; chương 4 chuyển nó sang Secret):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"</code></pre>
<p>Bộ kiểm <code>06-moc3.mjs</code> là bản chạy được cho người chưa dựng cụm:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-3-5-lab/moc-3';
const read = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean);
const [plan] = read('blueprint.yaml');
const objs = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml') &amp;&amp; f !== 'blueprint.yaml').flatMap(read);
const kind = (k) =&gt; objs.filter((o) =&gt; o.kind === k);
const pods = [...kind('Pod').map((p) =&gt; ({ labels: p.metadata.labels, ns: p.metadata.namespace, spec: p.spec })),
  ...kind('Deployment').map((d) =&gt; ({ labels: d.spec.template.metadata.labels, ns: d.metadata.namespace, spec: d.spec.template.spec }))];
const services = kind('Service');
const selected = (s) =&gt; pods.filter((p) =&gt; p.ns === s.metadata.namespace &amp;&amp; s.spec.selector
  &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.labels?.[k] === v));
const role = (name) =&gt; plan.services.find((x) =&gt; x.name === name)?.role;
const longRunning = plan.services.filter((x) =&gt; !['CronJob', 'Job'].includes(x.plannedK8sKind) &amp;&amp; x.role !== 'worker');
const internalOnly = ['database', 'cache'];

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
check('M1 dịch vụ cần được gọi đều có Service chọn trúng Pod', longRunning.map((x) =&gt; {
  const s = services.find((o) =&gt; o.metadata.name === x.name);
  if (!s) return &#96;&#36;{x.name}: chưa có Service&#96;;
  return !selected(s).length &amp;&amp; &#96;&#36;{x.name}: selector không chọn Pod nào&#96;;
}));
check('M2 targetPort khớp một cổng Pod đã khai', services.flatMap((s) =&gt; s.spec.ports.map((p) =&gt; {
  const declared = selected(s).flatMap((x) =&gt; x.spec.containers.flatMap((c) =&gt; c.ports ?? []));
  const target = p.targetPort ?? p.port;
  return !declared.some((d) =&gt; d.name === target || d.containerPort === target) &amp;&amp; &#96;&#36;{s.metadata.name}: targetPort &#36;{target}&#96;;
})));
check('M3 cơ sở dữ liệu và cache chỉ là ClusterIP', services
  .filter((s) =&gt; internalOnly.includes(role(s.metadata.name)) &amp;&amp; (s.spec.type ?? 'ClusterIP') !== 'ClusterIP')
  .map((s) =&gt; &#96;&#36;{s.metadata.name}: &#36;{s.spec.type}&#96;));
check('M4 worker (không ai gọi vào) không có Service', services
  .filter((s) =&gt; role(s.metadata.name) === 'worker').map((s) =&gt; s.metadata.name));
const ingresses = kind('Ingress');
check('M5 có Ingress, có lớp, host nào cũng có TLS', [
  !ingresses.length &amp;&amp; 'chưa có Ingress',
  ...ingresses.flatMap((i) =&gt; [
    !i.spec.ingressClassName &amp;&amp; &#96;&#36;{i.metadata.name}: thiếu ingressClassName&#96;,
    ...i.spec.rules.map((r) =&gt; !i.spec.tls?.some((t) =&gt; t.secretName &amp;&amp; t.hosts?.includes(r.host)) &amp;&amp; &#96;&#36;{r.host}: chưa khai TLS&#96;),
  ]),
]);
check('M6 backend là Service có thật, không phải database/cache', ingresses.flatMap((i) =&gt; i.spec.rules
  .flatMap((r) =&gt; r.http.paths).map((p) =&gt; {
    const { name, port } = p.backend.service;
    if (internalOnly.includes(role(name))) return &#96;&#36;{p.path} → &#36;{name}: phơi &#36;{role(name)} ra ngoài&#96;;
    return !services.some((s) =&gt; s.metadata.name === name &amp;&amp; s.spec.ports.some((x) =&gt; x.port === port.number))
      &amp;&amp; &#96;&#36;{p.path} → &#36;{name}:&#36;{port.number} không tồn tại&#96;;
  })));

console.log(&#96;KIỂM MỐC 3 (chỉ đọc tệp, không phải Kubernetes): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/06-moc3.mjs chay/k8s-3-5-lab/moc-3
node chay/k8s-3-5-lab/06-moc3.mjs my-milestone-3</code></pre>
<div class="out">KIỂM MỐC 3 (chỉ đọc tệp, không phải Kubernetes): chay/k8s-3-5-lab/moc-3
PASS M1 dịch vụ cần được gọi đều có Service chọn trúng Pod
PASS M2 targetPort khớp một cổng Pod đã khai
PASS M3 cơ sở dữ liệu và cache chỉ là ClusterIP
PASS M4 worker (không ai gọi vào) không có Service
PASS M5 có Ingress, có lớp, host nào cũng có TLS
PASS M6 backend là Service có thật, không phải database/cache
KẾT QUẢ: ĐẠT</div>
<p>Lệnh thứ hai dành cho thư mục của bạn. Trên cụm, với ShuttleBook. Khối lệnh apply cả <code>app.yaml</code> và <code>db.yaml</code>, nên chạy được cả khi bạn đã dọn cụm sau mốc trước. Nếu namespace đã có, lệnh tạo báo đã tồn tại (bỏ qua được).</p>
<pre><code class="language-bash">cd chay/k8s-3-5-lab/moc-3
mkdir -p ~/hoc-tls
kubectl --context kind-labflow create namespace shuttlebook-dev
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/shuttle.key -out ~/hoc-tls/shuttle.crt -subj /CN=shuttle.test -addext subjectAltName=DNS:shuttle.test
kubectl --context kind-labflow -n shuttlebook-dev create secret tls shuttle-tls --cert="$HOME/hoc-tls/shuttle.crt" --key="$HOME/hoc-tls/shuttle.key"
kubectl --context kind-labflow -n shuttlebook-dev apply -f app.yaml -f db.yaml -f network.yaml -f ingress.yaml
kubectl --context kind-labflow -n shuttlebook-dev wait --for=condition=Ready pod/shuttle-postgres --timeout=180s
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-web
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-api
kubectl --context kind-labflow -n shuttlebook-dev rollout status deployment/shuttle-redis
kubectl --context kind-labflow -n shuttlebook-dev get svc,endpointslices,ingress
curl -i --cacert "$HOME/hoc-tls/shuttle.crt" --resolve shuttle.test:8443:127.0.0.1 https://shuttle.test:8443/
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>shuttle-postgres</code> và ba Deployment đã sẵn sàng; bốn Service ClusterIP, mỗi cái có địa chỉ và cổng (cột PORTS) trong EndpointSlice; curl vào <code>/</code> trả 200 với trang mặc định của nginx. Ảnh nginx chỉ là chỗ giữ nên <code>/api</code> sẽ trả 404 do chính nó. <strong>Đạt khi:</strong> bộ kiểm in ĐẠT với thư mục của bạn và curl qua HTTPS không cần <code>-k</code>.</p></div>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm vào bộ chấm một kiểm tra: không backend nào của Ingress được là Redis hay PostgreSQL.</li><li><code>chanDoan</code> coi mã 404 là <code>check-app</code>. Nhưng 404 có thể do controller trả. Thêm một dữ kiện vào <code>q</code> để phân biệt.</li><li>Viết thêm HTTPRoute chọn <code>labflow-api-v2</code> theo header <code>x-ban-thu: v2</code>, rồi mở rộng <code>mang.mjs</code> để mô phỏng.</li><li>Thay Secret tự ký bằng cert-manager như bài 3.3.</li></ul>
<h3>Ở công ty làm thế nào</h3>
<p>Service, Ingress, HTTPRoute nằm trong Git và được review như mã; đổi selector hay tên host là thay đổi nhạy cảm. Gateway hoặc controller thường do đội nền tảng giữ, đội ứng dụng chỉ viết route trong namespace của mình. Dev và prod tách namespace hoặc tách cụm, deploy qua CI hoặc GitOps (cụm tự đồng bộ theo Git), không ai <code>apply</code> tay lên production; lập trình viên thường chỉ được đọc ở đó. Có runbook (sổ tay xử lý) "không gọi được" đúng như cây chẩn đoán trên, có cảnh báo khi một Service quan trọng hết đích ready và khi chứng chỉ sắp hết hạn.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Request từ trình duyệt đi tới Pod thế nào?"</strong> Mẫu: "DNS công khai ra địa chỉ cửa vào; controller kết thúc TLS, chọn luật theo host và path; Service và EndpointSlice cho biết Pod ready; request tới cổng của container." Đào sâu: vì sao không mỗi app một LoadBalancer? Tốn tiền và khó quản chứng chỉ. Lỗi hay gặp: nói Ingress tự chạy mà không cần controller.</p>
<p><strong>Intern/fresher — "port, targetPort, nodePort khác gì?"</strong> Mẫu: "port là cổng của Service, targetPort là cổng container nhận, nodePort là cổng mở trên node." Đào sâu: bỏ targetPort thì sao? Nó bằng port. Lỗi hay gặp: nghĩ <code>containerPort</code> mở cổng.</p>
<p><strong>1–2 năm — "Pod đều Running mà trang trả 503, bạn làm gì?"</strong> Mẫu: "Xem EndpointSlice trước, cả cột ENDPOINTS lẫn PORTS; không có địa chỉ thì so selector và namespace; có địa chỉ mà PORTS là <code>&lt;unset&gt;</code> thì so tên targetPort với tên cổng của Pod; đủ cả hai mà chưa ready thì xem probe; sau đó đọc log controller." Đào sâu: vì sao Running chưa đủ? Chỉ Pod ready mới nhận khách. Lỗi hay gặp: xoá Pod trước khi xem danh bạ.</p>
<p><strong>3+ năm — "Chuyển từ Ingress sang Gateway API mà không gián đoạn thế nào?"</strong> Mẫu: "Kiểm kê annotation và hành vi ngầm, dựng Gateway song song bằng địa chỉ hay host thử, so cùng bộ request, chuyển từng host, giữ đường lùi." Đào sâu: thứ gì dễ rơi mất nhất? Phần nằm trong annotation, ví dụ giới hạn tốc độ, vì HTTPRoute không đọc chúng. Lỗi hay gặp: tin công cụ chuyển đổi dịch được mọi thứ.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>solution/10-app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab3
  labels:
    cho-phep-vao: "co"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      enableServiceLinks: false
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["mkdir -p /www/api &amp;&amp; echo api-v1 &gt; /www/api/info &amp;&amp; echo ok &gt; /www/ready.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - name: http
              containerPort: 3000
          env:
            - name: REDIS_HOST
              value: redis
            - name: REDIS_PORT
              value: "6379"
            - name: THONG_BAO_URL
              value: http://thong-bao.labflow-lab3-tb
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http</code></pre>
<p><code>solution/20-services.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-web
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab3
spec:
  selector:
    app: redis
  ports:
    - name: redis
      port: 6379
      targetPort: redis</code></pre>
<p><code>solution/30-ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: labflow-lab3
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80
    - host: api.labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><code>solution/40-route.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: labflow-lab3
spec:
  parentRefs:
    - name: cua-vao
      namespace: labflow-lab3-cong
      sectionName: https
  hostnames:
    - moi.labflow.test
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: labflow-api
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 80
          weight: 10</code></pre>
<p><code>solution/chan-doan.mjs</code>:</p>
<pre><code class="language-javascript">// q = { dnsError, endpoints: [{ ready }], tcp, status } — dữ kiện quan sát được
export function chanDoan(q) {
  if (q.dnsError === 'ENOTFOUND') return 'fix-name';
  if (q.dnsError) return 'check-dns-server';
  if (q.endpoints.length === 0) return 'check-selector';
  if (!q.endpoints.some((e) =&gt; e.ready)) return 'check-readiness';
  if (q.tcp === 'ECONNREFUSED') return 'check-port';
  if (q.tcp !== 'ok') return 'check-network';
  if (q.status &gt;= 400) return 'check-app';
  return 'ok';
}</code></pre>
<pre><code class="language-bash">node chay/k8s-3-5-lab/01-cham.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">BỘ CHẤM (chỉ đọc tệp YAML, không phải Kubernetes): chay/k8s-3-5-lab/solution
PASS N1 Service web và api chọn được Pod
PASS N2 targetPort dẫn tới đúng cổng app đang nghe
PASS N3 Redis chỉ gọi được từ trong cụm
PASS N4 REDIS_PORT của app là một con số
PASS N5 THONG_BAO_URL phân giải ra đúng Service
PASS N6 Ingress có lớp, backend đúng cổng của Service
PASS N7 đường dẫn dùng pathType Prefix
PASS N8 TLS: đúng Secret, đủ mọi host
PASS N9 HTTPRoute được Gateway nhận
PASS N10 canary 90/10, backend nào cũng có thật
=&gt; 10/10 kiểm tra đạt</div>
<pre><code class="language-bash">node chay/k8s-3-5-lab/02-di-thu.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/
thư mục: chay/k8s-3-5-lab/solution

Gọi từ một Pod của labflow-api:
  labflow-web:80  DNS ok, 2 đích dùng được, TCP ok  | chanDoan: ok
  labflow-api:80  DNS ok, 3 đích dùng được, TCP ok  | chanDoan: ok
  thong-bao.labflow-lab3-tb:80  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  redis:6379  DNS ok, 1 đích dùng được, TCP ok  | chanDoan: ok
  app đọc REDIS_PORT = 6379 → Number() = 6379
  Service redis: type ClusterIP

HTTPRoute labflow-api (moi.labflow.test/api): Accepted
  90.0% → labflow-api:80
  10.0% → labflow-api-v2:80</div>
<pre><code class="language-bash">node chay/k8s-3-5-lab/03-cong-that.mjs chay/k8s-3-5-lab/solution
node chay/k8s-3-5-lab/04-thu-cong.mjs chay/k8s-3-5-lab/solution</code></pre>
<div class="out">CỔNG THẬT trên 127.0.0.1 (máy chủ Node, không phải Traefik): chay/k8s-3-5-lab/solution
PASS https://labflow.test/ → 200 web-labflow
PASS https://labflow.test/api/info → 200 api-v1
PASS https://api.labflow.test/api/info → 200 api-v1
PASS https://labflow.test/apixyz → 404 404-cua-labflow-web
=&gt; smoke-test 4/4</div>
<div class="out">THỬ HÀM chanDoan: chay/k8s-3-5-lab/solution
PASS tên sai hoặc thiếu namespace: trả "fix-name"
PASS hỏi DNS mà không được trả lời: trả "check-dns-server"
PASS danh bạ trống: trả "check-selector"
PASS có Pod nhưng chưa Pod nào ready: trả "check-readiness"
PASS endpoint ready mà cổng bị từ chối: trả "check-port"
PASS endpoint ready mà quá giờ: trả "check-network"
PASS nối được, app trả 500: trả "check-app"
PASS mọi thứ ổn (một Pod ready là đủ): trả "ok"
=&gt; 8/8 tình huống đúng</div>
<p>Dòng <code>/apixyz</code> PASS với mã 404 là đúng ý: <code>Prefix</code> so theo từng đoạn, nên <code>/apixyz</code> không thuộc <code>/api</code> mà rơi về web, và web không có trang đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xanh trên máy nghĩa là chạy trên cụm.</strong> Bộ chấm và hai chương trình đi thử chỉ biết các quy tắc đã viết trong <code>mang.mjs</code>. Chúng không biết Traefik có chạy không, CRD đã cài chưa, Secret đã tạo chưa, NetworkPolicy có chặn không. Cách tránh: làm đủ mục 8 trên cụm kind; ở công ty thì gọi thử trên staging (môi trường tập dượt) trước.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Trong <code>myfix</code>, sửa N1 đến N5 rồi chạy <code>01-cham.mjs</code> và <code>02-di-thu.mjs</code>.</li><li>Sửa N6 đến N10, chạy <code>03-cong-that.mjs</code> sau mỗi lần sửa và ghi lại triệu chứng đổi thế nào.</li><li>Viết lại <code>chanDoan</code> cho tới khi 8/8.</li><li>Đoán trước rồi thử: đổi <code>targetPort</code> của Service <code>labflow-api</code> thành <code>8080</code>, smoke-test ra mã gì? Trả lại.</li><li>Đoán trước rồi thử: xoá nhãn <code>cho-phep-vao</code> của namespace, <code>02-di-thu.mjs</code> báo gì? Trả lại.</li></ol><p><strong>Đạt khi:</strong> <code>01-cham.mjs</code> in 10/10, <code>04-thu-cong.mjs</code> in 8/8, <code>03-cong-that.mjs</code> in 4/4; bước 4 cho 502 ở hai đường dẫn API; bước 5 báo <code>NotAllowedByListeners</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Smoke-test (gọi thử nhanh)</span><span class="v">Gọi vài đường dẫn cốt lõi để biết hệ thống không hỏng rõ ràng.</span></div><div class="kv"><span class="k">EndpointSlice (lát danh bạ)</span><span class="v">Danh sách địa chỉ Pod sau một Service, kèm cổng và cờ ready.</span></div><div class="kv"><span class="k">TLS termination (kết thúc TLS)</span><span class="v">Nơi giải mã HTTPS, ở đây là controller.</span></div><div class="kv"><span class="k">Ingress controller (bộ điều khiển cửa vào)</span><span class="v">Chương trình đọc luật Ingress và nhận request thật.</span></div><div class="kv"><span class="k">HTTPRoute (tuyến HTTP)</span><span class="v">Luật định tuyến của Gateway API do đội ứng dụng viết.</span></div><div class="kv"><span class="k">Canary (thả thử một phần)</span><span class="v">Cho một phần nhỏ khách dùng bản mới trước.</span></div><div class="kv"><span class="k">502 / 503 (lỗi cổng / dịch vụ chưa sẵn)</span><span class="v">Mã cổng vào trả khi không nối được hoặc không có đích; chi tiết tuỳ controller.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Một request đi qua TLS, luật định tuyến, danh bạ, cổng của Pod; hỏng chặng đầu thì che hết lỗi chặng sau.</li><li>Danh bạ phải được xem trước lỗi TCP: không có đích thì đừng soi mạng.</li><li>Đường thông chưa phải cấu hình đúng: <code>REDIS_PORT</code> bị bơm đè vẫn làm app hỏng.</li><li>YAML được API server nhận không chứng minh request chạy được.</li><li>Dữ liệu để ClusterIP; chỉ cửa vào mới phơi ra ngoài, và phải có TLS.</li><li>Mốc 3: đề tài của bạn đã có Service, cửa vào và HTTPS. Chương 4 đưa cấu hình và bí mật ra khỏi manifest.</li></ul>
<p>Tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-6-quiz">3.6 — Kiểm tra chương 3</a>, rồi <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1 — ConfigMap</a>. Lộ trình đầy đủ: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Debug Services</span><span class="lc-sub">Thứ tự kiểm khi gọi Service không được.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Service</span><span class="lc-sub">port, targetPort, các loại Service, biến môi trường.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">DNS for Services and Pods</span><span class="lc-sub">Tên đầy đủ, đuôi tìm kiếm, ndots.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Ingress</span><span class="lc-sub">pathType, host, TLS.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Gateway API</span><span class="lc-sub">Gateway, HTTPRoute, gắn route, trọng số.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "k8s-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về Service, DNS trong cụm, Ingress và TLS, Gateway API.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Chapter 3 Quiz</span>
<h2>A request that fails has stopped at one particular layer, and your job is to name it</h2>
<p class="lead">Eight situations on Services, in-cluster DNS (the system that turns names into addresses), Ingress and TLS (the encryption behind HTTPS), and the Gateway API, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">Lesson 4.1 — ConfigMap</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>how far did the request get</em>, <em>which object holds the rule for that step</em>, and <em>which namespace is that object in</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can follow a Service from its selector (label filter) to its EndpointSlice (list of Pod addresses) and tell apart port, targetPort and containerPort.</li>
<li>I can explain what a Service balances, and why that matters for long-lived connections.</li>
<li>I can choose between ClusterIP, NodePort and LoadBalancer, and say what each one needs in order to be reachable.</li>
<li>I can write the name that reaches a Service in another namespace, and predict which names a Pod asks DNS for.</li>
<li>I can decide which Ingress rule wins for a given path, and say where the TLS certificate and key are read from.</li>
<li>I can read the status of an HTTPRoute (HTTP routing rules), know who has to grant a reference across namespaces, and work out a traffic split from weights.</li>
</ul>

<h3>Chapter 3 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 3.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service types</a></span><span class="lz-d">A stable address in front of changing Pods: selector, directory, ports, ClusterIP / NodePort / LoadBalancer.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 3.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">DNS in the cluster</a></span><span class="lz-d">Names, namespaces, search suffixes, and what each error code points to.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 3.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Ingress and TLS</a></span><span class="lz-d">One entrance by host and path; it needs a controller (the program that does the work).</span></div>
<div class="lz-step"><span class="lz-k">Lesson 3.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a></span><span class="lz-d">Separate objects for separate roles, route status, traffic weights.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 3.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">Lab 3 and project milestone 3</a></span><span class="lz-d">A broken network, repaired one layer at a time.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Store Services, Ingresses and routes. User requests do not pass through them.</span></div>
<div class="lz-layer"><span class="lz-k">Ingress or Gateway controller</span><span class="lz-v">Receives outside requests, ends TLS, picks a backend by the rules.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS</span><span class="lz-v">Answers the question “what address is this name” for Pods.</span></div>
<div class="lz-layer"><span class="lz-k">EndpointSlice controller</span><span class="lz-v">Keeps the list of Pod addresses behind each Service.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet and kube-proxy</span><span class="lz-v">kubelet (node agent) reports readiness; kube-proxy turns Services into forwarding rules on each node.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “the name resolves, so the service is alive”.</strong> A ClusterIP Service gets a DNS answer even when it has no ready Pod at all. Resolving a name proves only that the name exists. Check the EndpointSlice (addresses, ports and the ready flag), then call the real port.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Cloudflare → nginx → Docker Compose on one VPS (virtual private server). Compose already lets containers call each other by name, and nginx does the TLS and the routing, so that remains enough at this size. This chapter's objects pay off when an app has many copies on many machines, or several teams share one entrance. They would not have noticed the 02/07/2026 incident, where an old build lacked a route and returned 404: that still takes a smoke test (a quick call to the key routes).</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Service</span><span class="lc-sub">Review ports, selectors and Service types (questions 1–3).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📇</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — DNS for Services and Pods</span><span class="lc-sub">Review names, namespaces and the resolver settings of a Pod (question 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Ingress</span><span class="lc-sub">Review path types, precedence and TLS Secrets (questions 5–6).</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Gateway API — official documentation</span><span class="lc-sub">Review HTTPRoute, ReferenceGrant and weights (questions 7–8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra Chương 3</span>
<h2>Request hỏng là đã dừng ở đúng một lớp, và việc của bạn là gọi tên lớp đó</h2>
<p class="lead">Tám tình huống về Service (địa chỉ cố định trước một nhóm Pod), DNS trong cụm (hệ đổi tên thành địa chỉ), Ingress và TLS (lớp mã hoá của HTTPS), Gateway API (bộ đối tượng cửa vào thế hệ mới), theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">Bài 4.1 — ConfigMap</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>request đã đi được tới đâu</em>, <em>đối tượng nào giữ luật cho chặng đó</em>, và <em>đối tượng đó nằm ở namespace (không gian tên) nào</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi lần được từ selector (bộ lọc nhãn) của Service tới EndpointSlice (danh bạ địa chỉ Pod), và phân biệt được port, targetPort, containerPort.</li>
<li>Tôi giải thích được Service chia tải theo đơn vị nào, và vì sao điều đó quan trọng với kết nối sống lâu.</li>
<li>Tôi chọn được giữa ClusterIP, NodePort, LoadBalancer, và nói được mỗi loại cần gì thì mới gọi tới được.</li>
<li>Tôi viết được tên để gọi một Service ở namespace khác, và đoán được Pod sẽ hỏi DNS những tên nào.</li>
<li>Tôi quyết được luật Ingress nào thắng cho một đường dẫn, và nói được chứng chỉ cùng khoá TLS được đọc ở đâu.</li>
<li>Tôi đọc được status của HTTPRoute (tuyến HTTP), biết ai phải cấp phép khi tham chiếu qua namespace khác, và tính được cách chia lưu lượng giữa các backend (dịch vụ đích) theo trọng số.</li>
</ul>

<h3>Mạch kiến thức Chương 3</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 3.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Các loại Service</a></span><span class="lz-d">Địa chỉ cố định trước những Pod thay đổi: selector, danh bạ, cổng, ClusterIP / NodePort / LoadBalancer.</span></div>
<div class="lz-step"><span class="lz-k">Bài 3.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">DNS trong cụm</a></span><span class="lz-d">Tên, namespace, đuôi tìm kiếm, và mỗi mã lỗi chỉ về đâu.</span></div>
<div class="lz-step"><span class="lz-k">Bài 3.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Ingress và TLS</a></span><span class="lz-d">Một cửa vào chia theo host và đường dẫn; cần controller (chương trình làm việc thật).</span></div>
<div class="lz-step"><span class="lz-k">Bài 3.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a></span><span class="lz-d">Mỗi vai một đối tượng, status của route, trọng số lưu lượng.</span></div>
<div class="lz-step"><span class="lz-k">Bài 3.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">Lab 3 và Mốc dự án 3</a></span><span class="lz-d">Một mạng đang hỏng, sửa từng lớp một.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Lưu Service, Ingress và route. Request của người dùng không đi qua chúng.</span></div>
<div class="lz-layer"><span class="lz-k">Controller Ingress hoặc Gateway</span><span class="lz-v">Nhận request từ ngoài, kết thúc TLS, chọn backend theo luật.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS</span><span class="lz-v">Trả lời Pod câu hỏi “tên này là địa chỉ nào”.</span></div>
<div class="lz-layer"><span class="lz-k">Controller EndpointSlice</span><span class="lz-v">Giữ danh sách địa chỉ Pod đứng sau mỗi Service.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet và kube-proxy</span><span class="lz-v">kubelet (tác nhân trên node) báo Pod đã sẵn sàng chưa; kube-proxy biến Service thành luật chuyển tiếp trên từng node.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “tra ra tên rồi, vậy dịch vụ đang sống”.</strong> Service ClusterIP vẫn được DNS trả lời ngay cả khi không có Pod sẵn sàng nào. Phân giải được tên chỉ chứng minh cái tên tồn tại. Hãy xem EndpointSlice (địa chỉ, cổng, cờ ready), rồi gọi đúng cổng thật.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Cloudflare → nginx → Docker Compose trên một VPS (máy chủ ảo). Compose đã cho các container gọi nhau bằng tên, nginx lo cả TLS lẫn chia đường, nên ở quy mô này vậy là đủ. Các đối tượng của chương đáng dùng khi một app có nhiều bản trên nhiều máy, hoặc nhiều đội dùng chung một cửa vào. Chúng cũng không tự phát hiện sự cố 02/07/2026, khi một bản build cũ thiếu route và trả 404: việc đó vẫn cần smoke-test (gọi thử nhanh các đường quan trọng).</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Service</span><span class="lc-sub">Ôn cổng, selector và các loại Service (câu 1–3).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener">
  <span class="lc-ico">📇</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — DNS for Services and Pods</span><span class="lc-sub">Ôn cách đặt tên, namespace và cấu hình phân giải của Pod (câu 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/ingress/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Ingress</span><span class="lc-sub">Ôn pathType, thứ tự ưu tiên và Secret TLS (câu 5–6).</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Gateway API — tài liệu chính thức</span><span class="lc-sub">Ôn HTTPRoute, ReferenceGrant và trọng số (câu 7–8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "labflow-api has 2 Pods, Running 1/1, with no readinessProbe. The app listens on 3000 and the Pod declares containerPort: 3000. The Service selector matches, with port: 80 and targetPort: 8080. A Pod calls http://labflow-api. What do you expect?|||labflow-api có 2 Pod Running 1/1, không khai readinessProbe (phép thăm dò sẵn sàng). App nghe cổng 3000, Pod khai containerPort: 3000. Service chọn đúng nhãn, port: 80, targetPort: 8080. Một Pod gọi http://labflow-api. Bạn chờ đợi gì?",
            "options": [
              "The EndpointSlice stays empty, because no container declares port 8080 in the Pod template|||EndpointSlice (danh bạ) trống, vì không container nào khai cổng 8080 trong khuôn Pod",
              "Both Pods are listed as ready on port 8080, but the connection is refused|||Cả hai Pod có trong danh bạ, ready, cổng 8080, nhưng kết nối bị từ chối",
              "The call succeeds, because the Service falls back to the declared containerPort 3000|||Gọi được, vì Service tự chuyển sang cổng containerPort 3000 đã khai",
              "The API server rejects the Service, because targetPort differs from containerPort|||API server từ chối Service, vì targetPort khác với containerPort"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A numeric targetPort is used as written: it does not have to be declared, and containerPort opens nothing. Without a readiness probe a running container counts as ready, so the directory looks healthy while nobody listens on 8080. The tempting answer is the empty EndpointSlice; a missing port is what happens with a port NAME that no Pod declares, not with a number.|||targetPort dạng số được dùng đúng như viết: không cần khai trước, và containerPort không mở cổng nào. Không có readiness probe thì container chạy được coi là sẵn sàng, nên danh bạ trông khoẻ trong khi chẳng ai nghe ở 8080. Phương án hấp dẫn nhất là \"danh bạ trống\" nhưng sai: thiếu cổng là chuyện của targetPort ghi bằng TÊN mà không Pod nào khai, không phải bằng số."
          },
          {
            "question": "A Node service calls labflow-api through a keep-alive agent (it reuses connections). You scale labflow-api from 2 to 6 Pods. All are ready, but the 4 new Pods get almost no requests. Why?|||Một service Node gọi labflow-api bằng agent keep-alive (dùng lại kết nối). Bạn tăng labflow-api từ 2 lên 6 Pod. Cả 6 đều ready, nhưng 4 Pod mới gần như không nhận request nào. Vì sao?",
            "options": [
              "The ClusterIP changes on scaling, and the caller still holds the previous address in its DNS cache|||ClusterIP đổi khi tăng bản sao, và bên gọi còn giữ địa chỉ cũ trong cache DNS",
              "New Pods join the EndpointSlice only after the Service object is applied to the cluster again|||Pod mới chỉ vào EndpointSlice sau khi đối tượng Service được apply lại lên cụm",
              "The Service sends requests round-robin, but starts each round from the oldest Pods first|||Service chia request xoay vòng, nhưng mỗi vòng luôn bắt đầu từ các Pod cũ nhất",
              "The Service picks a Pod per connection, and the old connections are still being reused|||Service chọn Pod theo từng kết nối, mà các kết nối cũ vẫn đang được dùng lại"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A Service works at the connection level (layer 4): once a connection is open, every request on it goes to the same Pod. New Pods only receive traffic from new connections, so cap the connection lifetime or put a layer-7 balancer in front. The tempting answer is round-robin, but a Service does not read or distribute individual HTTP requests.|||Service làm việc theo kết nối (tầng 4): kết nối đã mở thì mọi request trên đó đi cùng một Pod. Pod mới chỉ có khách khi có kết nối mới, nên hãy đặt tuổi thọ cho kết nối hoặc đặt bộ cân bằng tầng 7 phía trước. Phương án \"xoay vòng\" hấp dẫn nhưng sai: Service không đọc và không chia từng request HTTP."
          },
          {
            "question": "On a fresh kind cluster, with no component installed that provides load balancers, you create a Service of type: LoadBalancer. Its EXTERNAL-IP stays at <pending>. Which conclusion is correct?|||Trên cụm kind mới, chưa cài thành phần cấp LoadBalancer (bộ cân bằng tải), bạn tạo Service type: LoadBalancer. Cột EXTERNAL-IP (địa chỉ ngoài) đứng mãi ở <pending> (đang chờ). Kết luận nào đúng?",
            "options": [
              "Nothing provides the external address; the ClusterIP and the default nodePort still work|||Chưa có gì cấp địa chỉ ngoài; ClusterIP và nodePort được cấp mặc định vẫn dùng được",
              "The YAML is wrong; until it is corrected the Service gets neither ClusterIP nor nodePort|||YAML sai; chừng nào chưa sửa thì Service không được cấp ClusterIP lẫn nodePort",
              "The selector matches no Pod, so the cluster holds the external address back until one does|||Selector không khớp Pod nào, nên cụm giữ địa chỉ ngoài lại cho tới khi có Pod khớp",
              "The Pods are not Ready yet; the external IP appears as soon as they all pass readiness|||Pod chưa Ready; địa chỉ IP ngoài sẽ hiện ra ngay khi tất cả qua được kiểm sẵn sàng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Kubernetes ships no load balancer of its own: a cloud provider or an add-on has to supply it and fill in the external address. The type builds on the other two, so the Service still has a ClusterIP for calls inside the cluster and, by default, a nodePort on every node (allocateLoadBalancerNodePorts: false turns that off). Both still need ready Pods behind them, and on kind a node address may not be reachable straight from your laptop. The tempting answer is to wait for the Pods to be Ready: readiness decides which Pods receive traffic, not whether an external address is assigned.|||Kubernetes không tự có bộ cân bằng tải: phải có cloud hoặc thành phần cài thêm cung cấp nó và điền địa chỉ ngoài. Kiểu này xây trên hai kiểu kia, nên Service vẫn có ClusterIP để gọi trong cụm và, theo mặc định, một nodePort trên mọi node (allocateLoadBalancerNodePorts: false thì tắt). Cả hai đường vẫn cần Pod sẵn sàng đứng sau, và với kind, từ laptop chưa chắc gọi thẳng được địa chỉ node. Phương án hấp dẫn nhất là đợi Pod Ready: readiness quyết định Pod nào được nhận khách, không quyết định có được cấp địa chỉ ngoài hay không."
          },
          {
            "question": "A Pod in namespace web uses the default DNS settings and calls api.example.com. The CoreDNS query log first shows NXDOMAIN for api.example.com.web.svc.cluster.local and two similar names, then an answer. What explains this?|||Một Pod ở namespace web dùng cấu hình DNS mặc định và gọi api.example.com. Log câu hỏi của CoreDNS (máy chủ DNS của cụm) lần lượt báo NXDOMAIN (tên không tồn tại) cho api.example.com.web.svc.cluster.local và hai tên tương tự, rồi mới có câu trả lời. Giải thích nào đúng?",
            "options": [
              "CoreDNS cannot reach its upstream server, so it retries the name under cluster domains|||CoreDNS không tới được máy chủ phía trên, nên nó thử lại tên dưới các miền của cụm",
              "A Service for api.example.com was deleted, and its old negative answers are still cached|||Từng có Service cho api.example.com bị xoá, và câu trả lời âm cũ vẫn còn trong cache",
              "The name has fewer than 5 dots, so the resolver tries the search suffixes first|||Tên có ít hơn 5 dấu chấm, nên bộ phân giải thử ghép các đuôi tìm kiếm trước",
              "Node adds the namespace to every host name before it hands the name to the system|||Node tự gắn namespace vào mọi tên máy chủ trước khi giao tên cho hệ điều hành"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "With ndots:5, a name with only 2 dots is tried with each search suffix before it is tried as written. This is normal behaviour, done by the resolver inside the Pod. A trailing dot or a per-Pod dnsConfig reduces it; test before changing. The tempting answer blames CoreDNS, but CoreDNS is only answering the questions it receives.|||Với ndots:5, tên chỉ có 2 dấu chấm được ghép thử từng đuôi tìm kiếm trước khi hỏi nguyên tên. Đây là hành vi bình thường, do bộ phân giải trong Pod làm. Dấu chấm cuối tên hoặc dnsConfig riêng cho Pod sẽ giảm được; nhớ thử trước khi đổi. Phương án hấp dẫn nhất là đổ cho CoreDNS, nhưng CoreDNS chỉ trả lời đúng những câu nó nhận."
          },
          {
            "question": "An Ingress for one host has three rules: / (Prefix) to web, /api (Prefix) to api, /api/files (Exact) to files. By the Ingress specification, where do /api/files/7 and /apis go?|||Một Ingress (luật lối vào) cho một host có ba luật: / (Prefix) tới web, /api (Prefix) tới api, /api/files (Exact) tới files. Theo đặc tả Ingress, /api/files/7 và /apis đi đâu?",
            "options": [
              "/api/files/7 to files, and /apis to api|||/api/files/7 tới files, còn /apis tới api",
              "/api/files/7 to files, and /apis to web|||/api/files/7 tới files, còn /apis tới web",
              "/api/files/7 to api, and /apis to api|||/api/files/7 tới api, còn /apis tới api",
              "/api/files/7 to api, and /apis to web|||/api/files/7 tới api, còn /apis tới web"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Exact matches only the identical path, so /api/files/7 falls back to the longest matching Prefix, /api. Prefix compares whole segments, so apis is not api and only / matches. The tempting answer sends /apis to api because the letters start the same. A real controller can differ (Traefik needs strictPrefixMatching for segment matching), so test yours.|||Exact chỉ khớp đường dẫn giống hệt, nên /api/files/7 rơi về tiền tố dài nhất còn khớp là /api. Prefix so theo từng đoạn, nên apis không phải api và chỉ còn / khớp. Phương án hấp dẫn là đưa /apis sang api vì mấy chữ đầu giống nhau. Controller thật có thể khác (Traefik phải bật strictPrefixMatching mới so theo đoạn), nên hãy thử trên controller của bạn."
          },
          {
            "question": "The Ingress in namespace labflow says secretName: labflow-tls. You ran \"kubectl create secret tls labflow-tls ...\" without -n while your current namespace was default. HTTPS answers with the controller's own default certificate. What is the right fix?|||Ingress ở namespace labflow ghi secretName: labflow-tls. Bạn đã chạy \"kubectl create secret tls labflow-tls ...\" không có -n, khi namespace hiện tại là default. HTTPS trả về chứng chỉ mặc định của chính controller. Cách sửa đúng là gì?",
            "options": [
              "Create that TLS Secret in namespace labflow, next to the Ingress that names it|||Tạo Secret TLS đó trong namespace labflow, cạnh Ingress đang gọi tên nó",
              "Write secretName: default/labflow-tls so the Ingress can find it across namespaces|||Ghi secretName: default/labflow-tls để Ingress tìm được qua namespace khác",
              "Base64-encode the certificate and the key once more before creating the Secret|||Mã hoá base64 chứng chỉ và khoá thêm một lần nữa trước khi tạo Secret",
              "Install cert-manager, since an Ingress cannot use a Secret that was created by hand|||Cài cert-manager, vì Ingress không dùng được Secret do người tạo bằng tay"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "An Ingress looks for its TLS Secret in its own namespace, and secretName is only a name. The apply still succeeds, so the symptom appears only in the certificate served. The tempting answer is cert-manager: it automates issuing and renewal, but a hand-made Secret works fine in the right namespace.|||Ingress tìm Secret TLS trong chính namespace của nó, và secretName chỉ là một cái tên. Apply vẫn thành công, nên triệu chứng chỉ lộ ở chứng chỉ được đưa ra. Phương án hấp dẫn nhất là cài cert-manager: nó tự động xin và gia hạn, nhưng Secret làm tay đặt đúng namespace vẫn chạy tốt."
          },
          {
            "question": "An HTTPRoute (HTTP routing rules) in namespace labflow points to Service thong-ke in namespace du-lieu. Its status shows Accepted=True, ResolvedRefs=False (RefNotPermitted), and requests get 500. What do you do?|||Một HTTPRoute (tuyến HTTP) ở namespace labflow trỏ tới Service thong-ke ở namespace du-lieu. Status báo Accepted=True, ResolvedRefs=False (RefNotPermitted), và request nhận 500. Bạn làm gì?",
            "options": [
              "Add a ReferenceGrant in namespace labflow that allows the route to leave its namespace|||Thêm ReferenceGrant ở namespace labflow, cho phép route đi ra khỏi namespace của nó",
              "Add namespace du-lieu to allowedRoutes on the Gateway listener that the route uses|||Thêm namespace du-lieu vào allowedRoutes của listener mà route đang gắn vào",
              "Have the du-lieu owner add a ReferenceGrant there that permits this reference|||Nhờ chủ namespace du-lieu thêm ReferenceGrant tại đó, cho phép tham chiếu này",
              "Change the backend name to thong-ke.du-lieu.svc.cluster.local and drop the namespace field|||Đổi tên backend thành thong-ke.du-lieu.svc.cluster.local và bỏ trường namespace"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The owner of the referenced object must consent, so the ReferenceGrant lives in du-lieu. The tempting answer puts it next to the route, but then anyone could grant themselves access. allowedRoutes controls which namespaces may attach routes to the Gateway, and Accepted=True shows that part already passed.|||Chủ của đối tượng bị trỏ tới phải đồng ý, nên ReferenceGrant (giấy cho phép tham chiếu) nằm ở du-lieu. Phương án hấp dẫn là đặt nó cạnh route, nhưng như thế ai cũng tự cấp quyền cho mình được. allowedRoutes quyết định namespace nào được gắn route vào Gateway, mà Accepted=True cho thấy phần đó đã qua."
          },
          {
            "question": "A teammate wants a canary (a small share of traffic for the new version) and writes two backendRefs in one rule: api-v1 with weight: 80, and api-v2 with no weight. What share should api-v2 get?|||Bạn cùng nhóm muốn làm canary (cho một phần nhỏ lưu lượng thử bản mới) và viết hai backendRefs trong một luật: api-v1 có weight: 80, api-v2 không ghi weight. api-v2 sẽ nhận bao nhiêu phần?",
            "options": [
              "About 20 in 100, because it takes whatever is left up to a total of 100|||Khoảng 20 trên 100, vì nó lấy phần còn lại cho đủ tổng 100",
              "About 1 in 81, because a missing weight counts as 1|||Khoảng 1 trên 81, vì không ghi weight thì được tính là 1",
              "None at all, because a missing weight counts as 0|||Không nhận gì, vì không ghi weight thì được tính là 0",
              "Half, because one missing weight makes the rule split evenly|||Một nửa, vì thiếu một weight thì luật chia đều hai bên"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Weights are relative: each share is the weight divided by the sum, and the default weight is 1, so api-v2 gets 1 of 81. The tempting answer is 20, as if weights were percentages that must add up to 100. Always write both weights, and set 0 when the new version must receive nothing.|||Weight là số tương đối: phần của mỗi bên bằng weight của nó chia tổng, và không ghi thì là 1, nên api-v2 được 1 trên 81. Phương án hấp dẫn nhất là 20, như thể weight là phần trăm phải cộng đủ 100. Hãy luôn ghi cả hai weight, và đặt 0 khi bản mới chưa được nhận gì."
          }
        ]
      },
    },
  ],
};
