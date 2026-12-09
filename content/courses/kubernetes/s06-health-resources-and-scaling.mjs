/**
 * kubernetes — Chapter 6 — Health, resources and scaling / Chương 6 — Sức khoẻ, tài nguyên và co giãn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T18:23. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 6 — Health, resources and scaling|||Chương 6 — Sức khoẻ, tài nguyên và co giãn",
  description: "Probe, request/limit và HPA.",
  lessons: [
    {
      title: "6.1 — Liveness, readiness and startup probes|||6.1 — Probe liveness, readiness và startup",
      slug: "k8s-6-1-probe",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba loại probe của Kubernetes: viết đúng, tính được khi nào kubelet ra tay, và gỡ cảnh Pod bị giết vòng lặp.",
      content: `${SL('k8s-06-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Probes</span>
<h2>One wrong probe and Kubernetes will kill a healthy application with its own hands</h2>
<p class="lead">How does Kubernetes know your app is alive, and whether it can take traffic? After this lesson you can write the three probes (periodic questions the cluster asks a container) correctly, work out after how many seconds each one acts, and recognise why a Pod is being killed over and over.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">8.3</a>: liveness should only fail when a restart really helps; dependencies such as the database belong in readiness; on shutdown, readiness fails first. Docker healthchecks appeared in <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>. This lesson does not repeat them. It covers the Kubernetes rules: three probes, their defaults, <code>startupProbe</code>, and what the kubelet does second by second.</p></div>
<p>You need Node 22 or later, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster (Kubernetes running inside Docker on your machine) from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pods (1.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rollouts (2.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Services (3.1)</a>.</p>

<h3>1. The shift manager and three questions</h3>
<p><strong>Analogy:</strong> a restaurant has a shift manager who walks around. A cook who has just arrived is asked “changed, stove lit?”. Once on shift there are two different questions. “Can you still work?” — someone frozen who never answers is sent home and replaced. “Can you take another order?” — if the stove has run out of gas, <em>stop handing over order slips for now</em>; do not fire the cook.</p>
<p>In a cluster the manager is the <strong>kubelet</strong> (the agent running on every node, that is, every machine of the cluster). The three questions are three fields of the container spec.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">startupProbe</span><span class="lz-v">Asked at the beginning. Until it succeeds the other two do not run. Enough failures and the kubelet <strong>kills the container</strong>. After one success it stops.</span></div>
<div class="lz-layer"><span class="lz-k">livenessProbe</span><span class="lz-v">Asked for the whole life of the container. Enough failures and the kubelet <strong>kills the container</strong>, then restarts it according to <code>restartPolicy</code>.</span></div>
<div class="lz-layer"><span class="lz-k">readinessProbe</span><span class="lz-v">Asked for the whole life of the container. On failure the Pod becomes <code>Ready=False</code> and the Service <strong>stops sending it traffic</strong>. <em>Nothing is killed.</em> When it succeeds again, traffic returns.</span></div>
</div>
<p>Learn this by heart: <strong>liveness kills, readiness only unplugs</strong>.</p>
<p>What if you declare no probe? Kubernetes treats that probe as <strong>successful</strong>. A container with a running process counts as alive and ready, even if the app is not listening yet. When a <code>readinessProbe</code> <em>is</em> declared, its result counts as failure before the initial delay (<code>initialDelaySeconds</code>).</p>
<p>Also: <strong>liveness does not wait for readiness</strong>. The two run independently. To make liveness wait for startup, use <code>startupProbe</code> or <code>initialDelaySeconds</code>.</p>

<h3>2. How the kubelet asks</h3>
<table><thead><tr><th>Mechanism</th><th>Succeeds when</th><th>Used for</th></tr></thead><tbody>
<tr><td><code>httpGet</code></td><td>HTTP status from 200 up to, not including, 400</td><td>APIs, web apps</td></tr>
<tr><td><code>tcpSocket</code></td><td>A TCP connection to the port opens</td><td>Non-HTTP services, for example Redis</td></tr>
<tr><td><code>exec</code></td><td>A command inside the container exits with code 0</td><td>Tools with a check command, for example <code>pg_isready</code></td></tr>
<tr><td><code>grpc</code></td><td>The gRPC (remote procedure call protocol) service reports healthy</td><td>gRPC services; named ports are not supported, give the number</td></tr>
</tbody></table>
<p>Each probe picks exactly one. Three things that often cost a beginner an afternoon:</p>
<ul>
<li>The kubelet calls the <strong>Pod IP</strong>, not <code>localhost</code> inside the container. An app listening only on <code>127.0.0.1</code> refuses the probe, even though calling it from <code>exec</code> works. Listen on <code>0.0.0.0</code> (all addresses).</li>
<li>A redirect to the <em>same host</em> is followed. A redirect to another host is not followed, still counts as success and records a <code>ProbeWarning</code> event. Do not let a login page redirect your probe path.</li>
<li><code>exec</code> starts a new process every time. Many Pods probed often cost node CPU.</li>
</ul>

<h3>3. Five numbers that decide when it acts</h3>
<table><thead><tr><th>Field</th><th>Default</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>initialDelaySeconds</code></td><td>0</td><td>Wait before the first check</td></tr>
<tr><td><code>periodSeconds</code></td><td>10</td><td>Time between checks</td></tr>
<tr><td><code>timeoutSeconds</code></td><td>1</td><td>No answer within this long counts as failure</td></tr>
<tr><td><code>failureThreshold</code></td><td>3</td><td>Number of <em>consecutive</em> failures before acting</td></tr>
<tr><td><code>successThreshold</code></td><td>1</td><td>Consecutive successes needed to recover. Must be 1 for liveness and startup</td></tr>
</tbody></table>
<p>Mental formula: <strong>time before action ≈ <code>periodSeconds</code> × <code>failureThreshold</code></strong>. It is approximate: where the fault falls between two checks, and the timeout itself, shift it.</p>
<p>One more field: <code>terminationGracePeriodSeconds</code> (the grace period between the stop signal and a forced kill). The Pod level default is 30 seconds. It can be set inside a liveness or startup probe; the API server <strong>rejects</strong> it in a readiness probe.</p>
<p><code>01-manifest.mjs</code> (code in the 📦 section) reads the two manifests, fills in the defaults and multiplies for you. Real output (the programs print Vietnamese; “không khai” means “not declared”):</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/01-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: Namespace/bai-6-1
app-configmap.yaml: ConfigMap/probe-app
api-hong.yaml: Deployment/labflow-api-hong
  startupProbe   không khai
  livenessProbe  /readyz period=10 timeout=1 failure=3  period x failure = 30s
  readinessProbe không khai
api-tot.yaml: Deployment/labflow-api
  startupProbe   /livez  period=5 timeout=1 failure=24  period x failure = 120s
  livenessProbe  /livez  period=10 timeout=2 failure=3  period x failure = 30s
  readinessProbe /readyz period=5 timeout=2 failure=2  period x failure = 10s
api-tot.yaml: Service/labflow-api</div>
<p>An undeclared probe is treated by the cluster as always successful. <code>api-hong.yaml</code> is the deliberately broken version (“hong” means broken), <code>api-tot.yaml</code> the fixed one.</p>

<h3>4. A container's life as the kubelet sees it</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Container starts</span><span class="lz-d">The Pod is Running but not yet Ready.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">startupProbe asks</span><span class="lz-d">It runs alone. Out of attempts without success means kill.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Startup succeeds</span><span class="lz-d">Liveness and readiness start, in parallel.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Readiness succeeds</span><span class="lz-d">Ready=True. The Pod IP is marked ready in the EndpointSlice (the address list behind a Service).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Continuous watch</span><span class="lz-d">Readiness fails: unplug traffic. Liveness fails: kill and go back to step 1.</span></div>
</div>

<h3>5. A real app answering probes</h3>
<p>This is <code>app.mjs</code>, a tiny LabFlow with only what the lesson needs. <code>BOOT_MS</code> fakes startup time (loading config, running migrations): during it the app is <strong>not listening</strong>. The <code>/_lab/…</code> paths are buttons for breaking it on purpose.</p>
<pre><code class="language-javascript">import http from 'node:http';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;
let stopping = false;

const server = http.createServer((req, res) =&gt; {
  const send = (code, text) =&gt; { res.writeHead(code, { connection: 'close' }); res.end(text + '&#92;n'); };
  if (req.url === '/livez') return send(200, 'alive');
  if (req.url === '/readyz') return dbUp &amp;&amp; !stopping ? send(200, 'ready') : send(503, 'not ready');
  if (req.url === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (req.url === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (req.url === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  send(404, 'not found');
});

process.on('SIGTERM', () =&gt; {
  stopping = true;
  console.log('SIGTERM: đóng server');
  if (!server.listening) process.exit(0);
  server.close(() =&gt; process.exit(0));
});

console.log('đang khởi động, cần ' + BOOT_MS + ' ms');
setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p>SIGTERM is the “please stop” signal. <code>03-server-that.mjs</code> runs that exact file as a real process on port 19920 and asks it like a kubelet: 1 second timeout, 200–399 succeeds.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/03-server-that.mjs</code></pre>
<div class="out">  [app] đang khởi động, cần 1500 ms
1. đang khởi động       livez: ECONNREFUSED HỎNG   readyz: ECONNREFUSED HỎNG
  [app] nghe cổng 19920
2. đã nghe cổng         livez: 200 ĐẠT             readyz: 200 ĐẠT
3. giả vờ mất CSDL      livez: 200 ĐẠT             readyz: 503 HỎNG
4. CSDL trở lại         livez: 200 ĐẠT             readyz: 200 ĐẠT
5. event loop bị kẹt    livez: quá 1s HỎNG         readyz: quá 1s HỎNG
6. 2s sau SIGTERM: tiến trình còn sống = true
7. sau SIGKILL: signal=SIGKILL, mã thoát quy ước = 128 + 9 = 137</div>
<p>Line by line (“ĐẠT” = success, “HỎNG” = failure). Line 1: not listening, so both are refused. Line 3: the database is gone (pretended), only <code>/readyz</code> returns 503. Line 5: the event loop (the single thread that runs your JavaScript) is stuck, so both time out. Line 6: a stuck process <strong>cannot even run its own SIGTERM handler</strong>, so only SIGKILL (forced kill) stops it. That is exactly the kind of illness a restart cures.</p>
<p>In your Express + Prisma project the two paths look like this. (This snippet is not run in the lesson — it needs Express and Prisma; the equivalent behaviour was run in the <code>app.mjs</code> demo above.)</p>
<pre><code class="language-typescript">const timeout = (ms: number) =&gt;
  new Promise&lt;never&gt;((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('timeout')), ms));

app.get('/livez', (_req, res) =&gt; res.send('alive'));

app.get('/readyz', async (_req, res) =&gt; {
  try {
    await Promise.race([prisma.$queryRaw&#96;SELECT 1&#96;, timeout(1000)]);
    res.send('ready');
  } catch {
    res.status(503).send('not ready');
  }
});</code></pre>
<p>If you study Spring Boot: Actuator (the built-in management endpoints) has the matching paths <code>/actuator/health/liveness</code> and <code>/actuator/health/readiness</code>.</p>

<h3>6. Classic mistake 1: a Pod killed in a loop</h3>
<p>The broken version has only a liveness probe, all defaults, and an app that needs 45 seconds to start.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-hong
  namespace: bai-6-1
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api-hong }
  template:
    metadata:
      labels: { app: labflow-api-hong }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/app.mjs"]
          env:
            - { name: BOOT_MS, value: "45000" }
          ports:
            - { name: http, containerPort: 3000 }
          volumeMounts:
            - { name: code, mountPath: /app }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
      volumes:
        - name: code
          configMap: { name: probe-app }</code></pre>
<p><code>02-kubelet-sim.mjs</code> reads this very YAML file and counts second by second using the documented rules. It is a <strong>simulation</strong>, not cluster output. (“từ chối kết nối” = connection refused, “khởi động lại” = restart, “chờ” = wait.)</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=cham khởi-động=45s quan-sát=200s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=10s   liveness /readyz: từ chối kết nối (hỏng 2/3)
t=20s   liveness /readyz: từ chối kết nối (hỏng 3/3)
t=20s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=20s   khởi động lại lần 1: ngay, không chờ
t=21s   container khởi động lại
t=21s   liveness /readyz: từ chối kết nối (hỏng 1/3)
t=31s   liveness /readyz: từ chối kết nối (hỏng 2/3)
t=41s   liveness /readyz: từ chối kết nối (hỏng 3/3)
t=41s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=41s   khởi động lại lần 2: chờ 10s (CrashLoopBackOff)
…
t=154s  container khởi động lại
t=154s  liveness /readyz: từ chối kết nối (hỏng 1/3)
t=164s  liveness /readyz: từ chối kết nối (hỏng 2/3)
t=174s  liveness /readyz: từ chối kết nối (hỏng 3/3)
t=174s  liveness hỏng đủ 3 lần -&gt; GIẾT container
t=174s  khởi động lại lần 5: chờ 80s (CrashLoopBackOff)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 5 lần, 3 bản sao = 15 lần; mỗi Pod được coi là Ready 100/201 giây</div>
<p>The app needs 45 seconds but liveness allows only about 20 to 30. The container is killed before it ever listens. Next time it starts <strong>from zero</strong>, so it never finishes. Note the line near the end: with no readiness probe the Pod counts as Ready even while not listening, so traffic is still sent to it.</p>
<p>The gap between restarts grows. According to the documentation: the first restart is immediate, then the kubelet waits 10, 20, 40 seconds… capped at 300; a container that runs well for 10 minutes resets the counter. The status you see while waiting is <strong>CrashLoopBackOff</strong> (crashing in a loop, backing off). Simulate 20 minutes (<code>HORIZON=1200</code>) and keep the restart lines:</p>
<pre><code class="language-bash">HORIZON=1200 node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham</code></pre>
<div class="out">t=20s   khởi động lại lần 1: ngay, không chờ
…
t=41s   khởi động lại lần 2: chờ 10s (CrashLoopBackOff)
…
t=72s   khởi động lại lần 3: chờ 20s (CrashLoopBackOff)
…
t=113s  khởi động lại lần 4: chờ 40s (CrashLoopBackOff)
…
t=174s  khởi động lại lần 5: chờ 80s (CrashLoopBackOff)
…
t=275s  khởi động lại lần 6: chờ 160s (CrashLoopBackOff)
…
t=456s  khởi động lại lần 7: chờ 300s (CrashLoopBackOff)
…
t=777s  khởi động lại lần 8: chờ 300s (CrashLoopBackOff)
…
t=1098s khởi động lại lần 9: chờ 300s (CrashLoopBackOff)
…
KẾT QUẢ: mỗi Pod khởi động lại 9 lần, 3 bản sao = 27 lần; mỗi Pod được coi là Ready 180/1201 giây</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Start</span><span class="lz-d">The app is loading and not listening.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Liveness fails 3 times</span><span class="lz-d">Connection refused.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kubelet kills</span><span class="lz-d">All the startup work is lost.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Wait longer</span><span class="lz-d">CrashLoopBackOff, then back to step 1.</span></div>
</div>
<p>The most dangerous case is <em>almost enough</em>. With a 15 second startup the broken version lives normally:</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 15</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=cham khởi-động=15s quan-sát=200s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=10s   liveness /readyz: từ chối kết nối (hỏng 2/3)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 201/201 giây</div>
<p>It is exactly one check away from death. On a day when the node is busy and startup takes a few seconds longer, the loop begins although you changed no code.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing Exit Code 0 and concluding “the app is fine”.</strong> When liveness kills a container, the kubelet sends SIGTERM first. This app handles it and exits cleanly, so the exit code can be 0 although the probe is the culprit. Do not look only at the exit code: read the Pod's <strong>events</strong> and search for <code>Unhealthy</code> and <code>Killing</code>.</p></div>

<h3>7. The fix: let startupProbe own the startup phase</h3>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-1
spec:
  replicas: 3
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/app.mjs"]
          env:
            - { name: BOOT_MS, value: "45000" }
          ports:
            - { name: http, containerPort: 3000 }
          volumeMounts:
            - { name: code, mountPath: /app }
          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 24
          livenessProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 10
            timeoutSeconds: 2
            failureThreshold: 3
            terminationGracePeriodSeconds: 5
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
            timeoutSeconds: 2
            failureThreshold: 2
      volumes:
        - name: code
          configMap: { name: probe-app }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-1
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml cham</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=cham khởi-động=45s quan-sát=200s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup /livez: từ chối kết nối (hỏng 2/24)
t=10s   startup /livez: từ chối kết nối (hỏng 3/24)
t=15s   startup /livez: từ chối kết nối (hỏng 4/24)
t=20s   startup /livez: từ chối kết nối (hỏng 5/24)
t=25s   startup /livez: từ chối kết nối (hỏng 6/24)
t=30s   startup /livez: từ chối kết nối (hỏng 7/24)
t=35s   startup /livez: từ chối kết nối (hỏng 8/24)
t=40s   startup /livez: từ chối kết nối (hỏng 9/24)
t=45s   startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=45s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 156/201 giây</div>
<p><code>startupProbe</code> allows up to 5 × 24 = 120 seconds. It succeeds at second 45, stops, and only then does liveness begin. You do not have to guess exactly: succeed early, move on early.</p>
<p><strong>Why not <code>initialDelaySeconds: 60</code> on liveness?</strong> It works, but it is a fixed timer. Too short and you are still killed; too long and a fast start waits before being watched. <code>startupProbe</code> gives a generous ceiling at startup and keeps liveness responsive afterwards.</p>
<p><strong>Choosing numbers:</strong> measure the slowest startup you have seen, then make <code>periodSeconds × failureThreshold</code> clearly larger. The lesson picks 120 seconds for a 45 second app; that is a choice, not a Kubernetes rule.</p>

<h3>8. Classic mistake 2: liveness asks the database too</h3>
<p>The broken version points liveness at <code>/readyz</code>, the path that checks the database. Scenario <code>chop</code> (a blip): the app starts in 3 seconds and the database is gone from second 40 to second 80.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml chop
node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml chop</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=chop khởi-động=3s quan-sát=150s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=40s   liveness /readyz: HTTP 503 (hỏng 1/3)
t=50s   liveness /readyz: HTTP 503 (hỏng 2/3)
t=60s   liveness /readyz: HTTP 503 (hỏng 3/3)
t=60s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=60s   khởi động lại lần 1: ngay, không chờ
t=61s   container khởi động lại
t=61s   liveness /readyz: từ chối kết nối (hỏng 1/3)
t=71s   liveness /readyz: HTTP 503 (hỏng 2/3)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 1 lần, 3 bản sao = 3 lần; mỗi Pod được coi là Ready 150/151 giây</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=chop khởi-động=3s quan-sát=150s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=5s    Ready=True  -&gt; Service gửi khách vào
t=40s   readiness /readyz: HTTP 503 (hỏng 1/2)
t=45s   readiness /readyz: HTTP 503 (hỏng 2/2)
t=45s   Ready=False -&gt; Service ngừng gửi khách
t=80s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 111/151 giây</div>
<p>The broken version kills all three replicas, and the new container still gets 503 because the fault is not inside it. The good version kills nobody: traffic is unplugged at second 45 and reconnected at second 80.</p>
<div class="callout warn"><p><strong>Do not misread the result line</strong> (the last line of each output): the broken version is Ready 150/151 seconds and the good one only 111/151, yet the broken one is <em>not</em> better. Its number is “fake” Ready: with no <code>readinessProbe</code>, the Pod still counts as Ready and receives visitors the whole time the database is gone, even while the new container is not yet listening on the port. The good version has fewer Ready seconds because it unplugs visitors <em>on purpose</em>. Do not use this number to compare the two.</p></div>
<table><thead><tr><th>Time span (simulated)</th><th>Broken version</th><th>Good version</th></tr></thead><tbody>
<tr><td>Seconds 45–60: database gone</td><td>Still “Ready”, visitors come in and get errors</td><td>Not Ready, no visitors are sent in</td></tr>
<tr><td>Seconds 61–64: the broken version's container has just restarted and is not listening</td><td>Still “Ready”, visitors get connection refused</td><td>Not Ready; its container was never restarted</td></tr>
<tr><td>Second 80 onward: database back</td><td>Ready</td><td>Ready again</td></tr>
</tbody></table>
<p><strong>Readiness has a downside too.</strong> Three Pods sharing one database fail at the same moment, the Service has no ready address left, and visitors get errors from the entry point, even on pages that need no database. So readiness should ask: “can <em>this Pod</em> serve?”. If the app can still answer from cache or with a decent error, you may leave the shared dependency out. This is a design decision with no answer that fits every app.</p>
<table><thead><tr><th>Situation</th><th>Does a restart help</th><th>Where it goes</th></tr></thead><tbody>
<tr><td>Stuck event loop, deadlock</td><td>Yes</td><td>liveness</td></tr>
<tr><td>Loading data at startup</td><td>No, it starts over</td><td>startup</td></tr>
<tr><td>This Pod lost its own connection, or is briefly overloaded</td><td>Usually not</td><td>readiness</td></tr>
<tr><td>The shared database is down</td><td>No</td><td>Never in liveness; weigh it for readiness; always alert</td></tr>
</tbody></table>

<h3>9. Liveness doing its job: a truly frozen app</h3>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml treo</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=treo khởi-động=3s quan-sát=150s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=5s    Ready=True  -&gt; Service gửi khách vào
t=40s   APP BỊ TREO (event loop kẹt)
t=40s   readiness /readyz: hết giờ (timeout) (hỏng 1/2)
t=45s   liveness /livez: hết giờ (timeout) (hỏng 1/3)
t=45s   readiness /readyz: hết giờ (timeout) (hỏng 2/2)
t=45s   Ready=False -&gt; Service ngừng gửi khách
t=55s   liveness /livez: hết giờ (timeout) (hỏng 2/3)
t=65s   liveness /livez: hết giờ (timeout) (hỏng 3/3)
t=65s   liveness hỏng đủ 3 lần -&gt; GIẾT container (không nghe SIGTERM, chờ 5s rồi SIGKILL)
t=65s   khởi động lại lần 1: ngay, không chờ
t=70s   container khởi động lại
t=70s   startup /livez: từ chối kết nối (hỏng 1/24)
t=75s   startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=75s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 1 lần, 3 bản sao = 3 lần; mỗi Pod được coi là Ready 116/151 giây</div>
<p>Readiness reacts first (traffic unplugged at second 45), liveness acts later (second 65). The order is deliberate: <strong>unplug fast, kill slowly</strong>. A stuck app does not hear SIGTERM, so the lesson sets <code>terminationGracePeriodSeconds: 5</code> on liveness to avoid waiting the Pod's full 30. A SIGKILLed container usually exits with 137 (128 + 9). Code 137 also comes from running out of memory, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>.</p>

<h3>10. What if…?</h3>
<ul>
<li><strong>What if readiness flaps: success, failure, success?</strong> The Pod keeps entering and leaving the list. Raise <code>failureThreshold</code>, or raise readiness <code>successThreshold</code> so several successes are needed first.</li>
<li><strong>What if an overloaded app answers slower than <code>timeoutSeconds</code>?</strong> A strict liveness kills the busiest Pod, pushes its traffic to the others, then it is their turn. That is a cascading failure. Be generous with liveness.</li>
<li><strong>What if the new version is never Ready?</strong> With <code>maxUnavailable: 0</code> the rollout stalls and old Pods keep serving. It does not roll back by itself (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>).</li>
<li><strong>What if the Pod is being deleted?</strong> The endpoint of a terminating Pod is set to <code>ready=false</code> whatever the probe says. Graceful shutdown is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</li>
<li><strong>What if the node dies?</strong> Its kubelet asks nothing any more. Probes cannot help; placing Pods elsewhere is the job of the control plane (the cluster's brain) and the Deployment, and it is not immediate.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting the same probe block into both liveness and readiness.</strong> Same path and same threshold means a Pod that only needed a rest from traffic gets killed. Separate the paths (<code>/livez</code>, <code>/readyz</code>) and make liveness more patient than readiness: 30 versus 10 seconds here.</p></div>

<h3>11. The attacker's angle</h3>
<ul>
<li>A health path open to the Internet can leak versions, host names and database errors. Return one short word, and do not route it outside through Ingress (the cluster's HTTP entry point).</li>
<li>A <code>/readyz</code> that runs a heavy query and anyone can call is a gift to someone who wants to choke your database. Keep the check cheap and time-limited.</li>
<li><code>/_lab/treo</code> and <code>/_lab/db-down</code> are sabotage tools. Use them on a learning cluster only; shipping them to production hands strangers an off switch.</li>
</ul>

<h3>12. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Accept and store the manifest with its probes. etcd is the cluster's state store. They do not probe containers themselves.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kubelet on the node</div><div class="lz-nsub">It runs the probes, kills and restarts containers, and reports Ready status to the API server.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">EndpointSlice controller</div><div class="lz-nsub">Sees the Pod's Ready change and updates the Service's address list.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Updates network rules on each node so new traffic only reaches ready Pods.</div></div></div>
</div>
<p>The scheduler (which places Pods on nodes) takes no part: a probe restart restarts the <em>container</em> in the same Pod on the same node.</p>

<h3>13. Try it on your kind cluster</h3>
<p>Commands are for bash (macOS, Linux; on Windows use Git Bash or WSL), run from the folder that contains <code>chay/</code>. The <code>node:22-alpine</code> image runs <code>app.mjs</code> straight from a ConfigMap (an object holding config files), so there is no image to build. <code>01-manifest.mjs</code> generates the ConfigMap file with <code>kubectl create configmap … --dry-run=client -o yaml</code>.</p>
<p><strong>Step 1 — make the loop.</strong></p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/01-manifest.mjs
kubectl apply -f chay/k8s-6-1-probe/k8s/00-namespace.yaml
kubectl apply -f chay/k8s-6-1-probe/k8s/app-configmap.yaml
kubectl apply -f chay/k8s-6-1-probe/k8s/api-hong.yaml
kubectl -n bai-6-1 get pods -w          # Ctrl+C
kubectl -n bai-6-1 describe pod -l app=labflow-api-hong
kubectl -n bai-6-1 logs deploy/labflow-api-hong --previous</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the RESTARTS column climbing, later STATUS sometimes <code>CrashLoopBackOff</code>; in the Events part of describe, <code>Unhealthy</code> (liveness probe failed) and <code>Killing</code>; the previous run's log has the starting-up line but no listening line. <strong>Done when:</strong> you can point at the event line that proves the probe is the culprit.</p></div>
<p><strong>Step 2 — the fix.</strong></p>
<pre><code class="language-bash">kubectl -n bai-6-1 delete deployment labflow-api-hong
kubectl apply -f chay/k8s-6-1-probe/k8s/api-tot.yaml
kubectl -n bai-6-1 rollout status deployment/labflow-api
kubectl -n bai-6-1 get pods</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pods Running but READY 0/1 during startup, then 1/1. The first image pull may take longer. You may see <code>Unhealthy</code> events from the startup probe: that is normal. <strong>Done when:</strong> three Pods are READY 1/1 with RESTARTS 0.</p></div>
<p><strong>Step 3 — break one Pod.</strong> Keep the exact Pod name in <code>POD</code> so you switch things off and on in the same Pod.</p>
<pre><code class="language-bash">POD=$(kubectl -n bai-6-1 get pods -l app=labflow-api -o jsonpath='{.items[0].metadata.name}')
kubectl -n bai-6-1 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-down
sleep 15; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml
kubectl -n bai-6-1 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-up
sleep 10; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 exec "$POD" -- wget -qO- -T 2 http://127.0.0.1:3000/_lab/treo
sleep 45; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 describe pod "$POD"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after db-down, that Pod is READY 0/1, RESTARTS unchanged, and its address in the EndpointSlice has <code>ready: false</code>. After db-up it returns to 1/1. After treo, its RESTARTS rises by 1; describe shows Last State Terminated, with expected exit code 137. <strong>Done when:</strong> you have seen both reactions on the same Pod: one without a restart, one with.</p></div>
<p><strong>READY still 0/1 after the <code>sleep 45</code> line is normal.</strong> At that point RESTARTS is already 1, but the Pod is still READY 0/1 because the container is starting again, which takes 45 seconds (<code>BOOT_MS</code>). Estimated timeline, counted from the moment you call <code>treo</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">≈ 0–30 s</span><span class="lz-t">Liveness fails 3 times</span><span class="lz-d">The app is frozen, the kubelet has not killed it yet.</span></div>
<div class="lz-step"><span class="lz-k">5 s more</span><span class="lz-t">Grace, then SIGKILL</span><span class="lz-d">A new container starts, RESTARTS becomes 1.</span></div>
<div class="lz-step"><span class="lz-k">45 s more</span><span class="lz-t">Starting up</span><span class="lz-d">READY 0/1. The get pods at second 45 lands here.</span></div>
<div class="lz-step"><span class="lz-k">after that</span><span class="lz-t">Ready</span><span class="lz-d">READY 1/1.</span></div>
</div>
<p>Wait about one more minute and <code>get pods</code> will show 1/1. Do this <strong>before</strong> deleting the namespace:</p>
<pre><code class="language-bash">sleep 60; kubectl -n bai-6-1 get pods</code></pre>
<p>Clean up only after you have seen 1/1:</p>
<pre><code class="language-bash">kubectl delete namespace bai-6-1</code></pre>

<h3>14. cuongthai.com: how it works on one VPS</h3>
<p>cuongthai.com runs Docker Compose on one VPS. Remember: with plain Docker Engine (not Swarm), a failing healthcheck only marks the container <code>unhealthy</code>; the <code>restart:</code> policy acts when the process <em>exits</em>, not when it is marked. To handle a frozen app automatically, something else must read that status, or the app must exit by itself.</p>
<div class="callout warn"><p><strong>This differs from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>:</strong> that lesson says that when the healthcheck fails, the restart policy kills the container. With plain Docker Engine that is not so: for a failing healthcheck to lead to a restart you need Swarm, another orchestrator or an external tool. The advice in 8.2 that liveness should not ask the database still holds wherever such a restart mechanism exists.</p></div>
<p>Compare two real incidents. On 18/08/2026 a backend image built with the wrong Dockerfile restarted endlessly and the API returned 502 for about seven minutes. On Kubernetes with a <code>maxUnavailable: 0</code> rolling update and readiness, the new Pod would never be Ready, so the old Pod would keep serving. On 02/07/2026 a half-built image lacked the route <code>/api/v1/gifs</code> and returned 404: a <code>/readyz</code> returning 200 <strong>would not catch</strong> that. The smoke test (calling core routes after deploy) is still needed.</p>
<div class="note-ct">When one VPS is still enough: one backend instance, a short interruption at deploy is acceptable, and you already have a healthcheck, a smoke test and outside monitoring. Kubernetes probes pay off when you have several replicas to unplug a bad one from. With a single replica, unplugging it is an outage.</div>

<h3>How companies do it</h3>
<ul>
<li>Manifests with probes live in Git and are reviewed like code. Reviewers ask: does liveness touch any dependency, how long does startup take, where was that measured.</li>
<li>Platform teams usually standardise paths (<code>/livez</code>, <code>/readyz</code> or similar) and a chart template for all services.</li>
<li>dev, staging and prod are separate namespaces or clusters. Probe changes go to staging first, through CI or GitOps (the cluster syncs from Git), never a manual <code>kubectl apply</code> on production. Developers often have read-only access there.</li>
<li>Alerts on rising restart counts and on Pods that are not Ready. A runbook (incident handbook) for CrashLoopBackOff: read events, read the previous log (<code>logs --previous</code>), check the exit code, then change things. The full diagnosis tree is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>.</li>
<li>Team project or internship: if you may add only one probe, readiness is usually the place to start. A wrong liveness does more harm than none.</li>
</ul>

<h3>Interview questions</h3>
<h4>Intern/fresher — How do liveness and readiness differ?</h4>
<p><strong>Model answer:</strong> “A failed liveness makes the kubelet restart the container. A failed readiness stops the Service sending the Pod traffic, with no restart.” <strong>Follow-up:</strong> why not merge them? Sometimes the app only needs a rest; killing it loses state and costs startup time. <strong>Common mistake:</strong> “readiness only runs once at startup” — wrong, it runs all the time.</p>
<h4>1–2 years — A Pod is in CrashLoopBackOff and you suspect a probe. How do you check?</h4>
<p><strong>Model answer:</strong> “Describe it and look for Unhealthy and Killing events. Read the previous log and exit code. Compare real startup time with period × failureThreshold.” <strong>Follow-up:</strong> why do the gaps between restarts grow? Back-off of 10, 20, 40… capped at 300 seconds avoids burning resources in a loop. <strong>Common mistake:</strong> deleting the Pod repeatedly without reading events.</p>
<h4>1–2 years — A Java app takes 90 seconds to start. How do you set probes?</h4>
<p><strong>Model answer:</strong> “A startupProbe with a ceiling well above 90 seconds, for example 5 seconds × 36; a reasonably responsive liveness; a separate readiness.” <strong>Follow-up:</strong> why not initialDelaySeconds? It is a fixed wait that does not adapt to each start. <strong>Common mistake:</strong> making liveness <code>failureThreshold</code> huge, so a frozen app is never rescued.</p>
<h4>3+ years — Should readiness check the database?</h4>
<p><strong>Model answer:</strong> “It depends. If a shared dependency dies, every Pod loses Ready and the Service is empty. I ask what the app can still serve without it, then choose; always with a timeout and an alert.” <strong>Follow-up:</strong> what instead? A circuit breaker (temporarily cutting failing calls), a clear error or cached data. <strong>Common mistake:</strong> answering with an absolute “always” or “never”.</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>Put them in <code>chay/k8s-6-1-probe/</code>; the three YAML files go in the <code>k8s/</code> subfolder. <code>app.mjs</code>, <code>api-hong.yaml</code> and <code>api-tot.yaml</code> are printed above. Namespace:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-1</code></pre>
<p><code>01-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-6-1-probe/';
const cm = execFileSync('kubectl', ['create', 'configmap', 'probe-app', '--namespace=bai-6-1',
  '--from-file=app.mjs=' + dir + 'app.mjs', '--dry-run=client', '-o', 'yaml'], { encoding: 'utf8' });
fs.writeFileSync(dir + 'k8s/app-configmap.yaml', cm);

for (const file of ['00-namespace.yaml', 'app-configmap.yaml', 'api-hong.yaml', 'api-tot.yaml']) {
  for (const doc of yaml.loadAll(fs.readFileSync(dir + 'k8s/' + file, 'utf8'))) {
    console.log(file + ': ' + doc.kind + '/' + doc.metadata.name);
    for (const c of doc.spec?.template?.spec.containers ?? []) {
      for (const kind of ['startupProbe', 'livenessProbe', 'readinessProbe']) {
        const p = c[kind];
        if (!p) { console.log('  ' + kind.padEnd(15) + 'không khai'); continue; }
        const period = p.periodSeconds ?? 10, timeout = p.timeoutSeconds ?? 1, fail = p.failureThreshold ?? 3;
        console.log('  ' + kind.padEnd(15) + p.httpGet.path.padEnd(8) + 'period=' + period + ' timeout=' + timeout
          + ' failure=' + fail + '  period x failure = ' + period * fail + 's');
      }
    }
  }
}</code></pre>
<p><code>02-kubelet-sim.mjs</code>. It keeps: startup before liveness/readiness, counting consecutive failures, killing at the threshold, back-off from 10 to 300 seconds (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">Pod lifecycle documentation</a>). It <strong>ignores</strong>: the kubelet's random offset of check times, the time spent waiting for a timeout, image pulls, preStop, per-node back-off configuration; it assumes an app that still hears signals exits within 1 second. Real cluster timings will differ.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const [file, scene = 'cham', arg] = process.argv.slice(2);
const pod = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'Deployment').spec.template.spec;
const replicas = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'Deployment').spec.replicas;
const c = pod.containers[0];
const BOOT = scene === 'cham' ? Number(arg ?? 45) : 3;
const HORIZON = scene === 'cham' ? Number(process.env.HORIZON ?? 200) : 150;
const fill = (p) =&gt; p &amp;&amp; { delay: p.initialDelaySeconds ?? 0, period: p.periodSeconds ?? 10,
  fail: p.failureThreshold ?? 3, ok: p.successThreshold ?? 1, path: p.httpGet.path,
  grace: p.terminationGracePeriodSeconds ?? pod.terminationGracePeriodSeconds ?? 30 };
const probes = { startup: fill(c.startupProbe), liveness: fill(c.livenessProbe), readiness: fill(c.readinessProbe) };

let run, restarts = 0, backoff = 0, readySeconds = 0;
const log = (t, msg) =&gt; console.log(('t=' + t + 's').padEnd(8) + msg);
const start = (t) =&gt; ({ born: t, state: 'running', started: !probes.startup, ready: !probes.readiness,
  stuck: false, count: {}, next: {} });

function answer(path, t) {
  if (run.stuck) return 'hết giờ (timeout)';
  if (t - run.born &lt; BOOT) return 'từ chối kết nối';
  const dbDown = scene === 'chop' &amp;&amp; t &gt;= 40 &amp;&amp; t &lt; 80;
  return path === '/readyz' &amp;&amp; dbDown ? 'HTTP 503' : 'HTTP 200';
}

function kill(t, why, p) {
  const grace = run.stuck ? p.grace : 1;
  const lived = t + grace - run.born;
  const wait = restarts === 0 ? 0 : (backoff = lived &gt;= 600 || !backoff ? 10 : Math.min(backoff * 2, 300));
  log(t, why + ' hỏng đủ ' + p.fail + ' lần -&gt; GIẾT container' + (run.stuck ? ' (không nghe SIGTERM, chờ ' + grace + 's rồi SIGKILL)' : ''));
  restarts++;
  run = { state: 'waiting', until: t + grace + wait, ready: false };
  log(t, 'khởi động lại lần ' + restarts + (wait ? ': chờ ' + wait + 's (CrashLoopBackOff)' : ': ngay, không chờ'));
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes');
console.log('tệp=' + file.split('/').pop() + ' kịch-bản=' + scene + ' khởi-động=' + BOOT + 's quan-sát=' + HORIZON + 's');
run = start(0);
for (let t = 0; t &lt;= HORIZON; t++) {
  if (run.state === 'waiting') {
    if (t &lt; run.until) continue;
    run = start(t);
    log(t, 'container khởi động lại');
  }
  if (scene === 'treo' &amp;&amp; t === 40) { run.stuck = true; log(t, 'APP BỊ TREO (event loop kẹt)'); }
  const wasReady = run.ready;
  for (const kind of ['startup', 'liveness', 'readiness']) {
    const p = probes[kind];
    if (!p || run.state !== 'running') continue;
    if (kind === 'startup' ? run.started : !run.started) continue;
    run.next[kind] ??= Math.max(t, run.born + p.delay);
    if (t &lt; run.next[kind]) continue;
    run.next[kind] = t + p.period;
    const res = answer(p.path, t);
    const good = res === 'HTTP 200';
    const n = run.count[kind]?.good === good ? run.count[kind].n + 1 : 1;
    run.count[kind] = { good, n };
    if (!good &amp;&amp; n &lt;= p.fail) log(t, kind + ' ' + p.path + ': ' + res + ' (hỏng ' + n + '/' + p.fail + ')');
    if (kind === 'startup' &amp;&amp; good) { run.started = true; log(t, 'startup ĐẠT -&gt; bắt đầu chạy liveness và readiness'); }
    if (kind === 'readiness' &amp;&amp; good &amp;&amp; n &gt;= p.ok) run.ready = true;
    if (kind === 'readiness' &amp;&amp; !good &amp;&amp; n &gt;= p.fail) run.ready = false;
    if (kind !== 'readiness' &amp;&amp; !good &amp;&amp; n &gt;= p.fail) kill(t, kind, p);
  }
  if (run.state === 'running' &amp;&amp; !probes.readiness) run.ready = true;
  if (run.ready !== wasReady &amp;&amp; run.state === 'running') {
    log(t, run.ready ? 'Ready=True  -&gt; Service gửi khách vào' : 'Ready=False -&gt; Service ngừng gửi khách');
  }
  if (run.ready) readySeconds++;
}
if (!probes.readiness) console.log('(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)');
console.log('KẾT QUẢ: mỗi Pod khởi động lại ' + restarts + ' lần, ' + replicas + ' bản sao = ' + restarts * replicas
  + ' lần; mỗi Pod được coi là Ready ' + readySeconds + '/' + (HORIZON + 1) + ' giây');</code></pre>
<p><code>03-server-that.mjs</code>:</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';

const PORT = 19920;
const base = 'http://127.0.0.1:' + PORT;
const app = new URL('app.mjs', import.meta.url).pathname;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const child = spawn(process.execPath, [app], { env: { PORT: String(PORT), HOST: '127.0.0.1', BOOT_MS: '1500' } });
child.stdout.on('data', (d) =&gt; process.stdout.write('  [app] ' + d));
const exited = new Promise((r) =&gt; child.on('exit', (code, signal) =&gt; r({ code, signal })));
const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 15000);

async function probe(path) {
  try {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(1000) });
    await res.text();
    return res.status + (res.status &gt;= 200 &amp;&amp; res.status &lt; 400 ? ' ĐẠT' : ' HỎNG');
  } catch (e) {
    return e.name === 'TimeoutError' ? 'quá 1s HỎNG' : (e.cause?.code ?? e.name) + ' HỎNG';
  }
}
const both = async (label) =&gt; console.log(label.padEnd(24) + 'livez: ' + (await probe('/livez')).padEnd(20) + 'readyz: ' + await probe('/readyz'));

try {
  await sleep(500);
  await both('1. đang khởi động');
  await sleep(1800);
  await both('2. đã nghe cổng');
  await probe('/_lab/db-down');
  await both('3. giả vờ mất CSDL');
  await probe('/_lab/db-up');
  await both('4. CSDL trở lại');
  await probe('/_lab/treo');
  await sleep(300);
  await both('5. event loop bị kẹt');
  child.kill('SIGTERM');
  await sleep(2000);
  console.log('6. 2s sau SIGTERM: tiến trình còn sống = ' + (child.exitCode === null &amp;&amp; child.signalCode === null));
  child.kill('SIGKILL');
  const end = await exited;
  console.log('7. sau SIGKILL: signal=' + end.signal + ', mã thoát quy ước = 128 + 9 = 137');
} finally {
  clearTimeout(guard);
  if (child.exitCode === null &amp;&amp; child.signalCode === null) child.kill('SIGKILL');
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-kubelet-sim.mjs</code> with <code>k8s/api-hong.yaml</code>, scenario <code>cham</code> (slow start), changing the startup seconds in the last argument. Find the largest value at which the broken version is still not killed.</li>
<li>Copy <code>api-tot.yaml</code> to <code>k8s/thu.yaml</code> and set the startupProbe <code>failureThreshold</code> to 6. Predict first, then run scenario <code>cham</code>.</li>
<li>Now change it to the smallest value that still lets the 45 second app live, and explain why you should not use exactly that minimum.</li>
<li>On kind, do all three steps of section 13.</li>
</ol><p><strong>Done when:</strong> in step 1 you found the boundary by reading the final result line; in step 2 you saw the container killed by startup; in step 3 the result line reports 0 restarts; in step 4 you saw a Pod lose Ready without restarting, then restart when frozen.</p></div>
<p><strong>Answers to exercises 1–3 — try them yourself before reading on.</strong></p>
<div class="callout warn">
<p><strong>Exercise 1: 20 seconds.</strong> Liveness uses the defaults, so it asks at seconds 0, 10 and 20. With a 20 second startup the third question arrives just as the app starts listening: the result line reports 0 restarts. With 21 seconds all three fail and the container is killed over and over.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 20
node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 21</code></pre>
<p>This is the boundary of the <em>simulation</em>. On a real cluster the probe times are not this neat, so the boundary may shift.</p>
<p><strong>Exercise 2: killed by startup, over and over.</strong> <code>failureThreshold: 6</code> allows only 5 × 6 = 30 seconds, less than the 45 the app needs. The output has the line <code>startup hỏng đủ 6 lần -&gt; GIẾT container</code> (startup failed 6 times, kill the container), repeated many times.</p>
<p><strong>Exercise 3: the minimum is 10.</strong> With 10 the app passes at the question at second 45 (the 10th one). With 9 the ninth failure lands at second 40 and the container is still killed. Do not use exactly 10 because there is almost no headroom left: a slightly slower startup begins the loop.</p>
<table><thead><tr><th><code>failureThreshold</code></th><th>Last question allowed</th><th>45 second app</th></tr></thead><tbody>
<tr><td>6</td><td>second 25</td><td>Killed in a loop</td></tr>
<tr><td>9</td><td>second 40</td><td>Killed in a loop</td></tr>
<tr><td>10</td><td>second 45</td><td>Lives, right on the edge</td></tr>
<tr><td>24 (the lesson's choice)</td><td>second 115</td><td>Lives, plenty of room</td></tr>
</tbody></table>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Probe</span><span class="v">A question the kubelet asks a container periodically.</span></div>
<div class="kv"><span class="k">Liveness</span><span class="v">On failure the container is killed and restarted.</span></div>
<div class="kv"><span class="k">Readiness</span><span class="v">On failure the Pod stops receiving traffic.</span></div>
<div class="kv"><span class="k">Startup</span><span class="v">Holds back the other two until the app has started.</span></div>
<div class="kv"><span class="k">failureThreshold</span><span class="v">Consecutive failures before acting.</span></div>
<div class="kv"><span class="k">CrashLoopBackOff</span><span class="v">Waiting state between ever sparser restarts.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">Records Pod IPs behind a Service and which are ready.</span></div>
<div class="kv"><span class="k">Grace period</span><span class="v">Wait after SIGTERM before SIGKILL.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Liveness kills, readiness unplugs traffic, startup shields the startup phase.</li>
<li>Defaults: check every 10 seconds, 1 second timeout, act after 3 consecutive failures.</li>
<li>An app that starts slower than the liveness window is killed forever; use startupProbe.</li>
<li>Liveness must not ask about anything a restart cannot fix.</li>
<li>Readiness on a shared dependency can remove every Pod from the Service at once, so weigh it.</li>
<li>If you suspect a probe is killing Pods, read events first, not only the exit code.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle — official documentation</span><span class="lc-sub">Probes, restartPolicy, restart back-off and the Ready condition.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Configure Liveness, Readiness and Startup Probes</span><span class="lc-sub">Examples for each mechanism: exec, httpGet, tcpSocket, grpc.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of incident write-ups by operators.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Probe</span>
<h2>Đặt sai một probe, Kubernetes sẽ tự tay giết ứng dụng đang khoẻ</h2>
<p class="lead">Kubernetes làm sao biết app của bạn còn sống, và đã nhận khách được chưa? Học xong, bạn viết đúng ba loại probe (phép thăm dò: câu hỏi mà cụm hỏi container theo chu kỳ), tính được bao nhiêu giây thì nó ra tay, và nhận ra vì sao một Pod bị giết lặp đi lặp lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Quan sát 8.2</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">8.3</a>: liveness (còn sống không) chỉ nên hỏng khi khởi động lại thật sự chữa được; phụ thuộc như cơ sở dữ liệu thuộc về readiness (sẵn sàng chưa); lúc tắt máy thì readiness trượt trước. Healthcheck của Docker đã gặp ở <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>. Bài này không dạy lại, mà đi vào luật riêng của Kubernetes: ba probe, giá trị mặc định, <code>startupProbe</code>, và kubelet làm gì từng giây.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind (cụm Kubernetes chạy trong Docker trên máy bạn) dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pod (1.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rollout (2.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service (3.1)</a>.</p>

<h3>1. Quản lý ca và ba câu hỏi</h3>
<p><strong>Liên tưởng:</strong> quán ăn có một quản lý ca đi vòng. Với đầu bếp mới vào, người ấy hỏi “thay đồ, bật bếp xong chưa?”. Khi đã vào ca, người ấy hỏi hai câu khác nhau. “Bạn còn làm được không?” — nếu một người đứng đơ, gọi mãi không đáp, thì cho về và gọi người thay. “Bạn nhận thêm món được không?” — nếu bếp đang hết ga, thì <em>tạm không đưa phiếu món</em>, chứ không đuổi đầu bếp.</p>
<p>Trong cụm, quản lý ca là <strong>kubelet</strong> (tác nhân chạy trên mỗi node, tức mỗi máy của cụm). Ba câu hỏi là ba trường trong khai báo container.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">startupProbe (đã khởi động xong chưa)</span><span class="lz-v">Hỏi lúc mới chạy. Chưa đạt thì hai probe kia chưa chạy. Hỏng đủ số lần thì kubelet <strong>giết container</strong>. Đạt một lần là thôi hỏi.</span></div>
<div class="lz-layer"><span class="lz-k">livenessProbe (còn sống không)</span><span class="lz-v">Hỏi suốt đời container. Hỏng đủ số lần thì kubelet <strong>giết container</strong>, rồi khởi động lại theo <code>restartPolicy</code> (chính sách khởi động lại).</span></div>
<div class="lz-layer"><span class="lz-k">readinessProbe (sẵn sàng nhận khách chưa)</span><span class="lz-v">Hỏi suốt đời container. Hỏng thì Pod thành <code>Ready=False</code>, và Service <strong>ngừng gửi khách</strong> tới nó. <em>Không giết gì cả.</em> Đạt lại thì khách quay về.</span></div>
</div>
<p>Một câu phải thuộc: <strong>liveness giết, readiness chỉ tạm ngắt</strong>.</p>
<p>Không khai probe nào thì sao? Kubernetes coi kết quả probe đó là <strong>đạt</strong>. Container có tiến trình đang chạy là được coi còn sống và sẵn sàng, dù app chưa nghe cổng. Còn khi <em>có</em> khai <code>readinessProbe</code>, trước lần thăm dò đầu tiên (hết <code>initialDelaySeconds</code>) kết quả được coi là hỏng.</p>
<p>Chú ý thêm: <strong>liveness không chờ readiness</strong>. Hai probe chạy độc lập. Muốn liveness chờ app khởi động, bạn phải dùng <code>startupProbe</code> hoặc <code>initialDelaySeconds</code>.</p>

<h3>2. kubelet hỏi bằng cách nào</h3>
<table><thead><tr><th>Cách hỏi</th><th>Đạt khi</th><th>Dùng cho</th></tr></thead><tbody>
<tr><td><code>httpGet</code></td><td>Mã HTTP từ 200 đến dưới 400</td><td>API, web</td></tr>
<tr><td><code>tcpSocket</code></td><td>Mở được kết nối TCP tới cổng</td><td>Dịch vụ không nói HTTP, ví dụ Redis</td></tr>
<tr><td><code>exec</code></td><td>Lệnh chạy trong container thoát mã 0</td><td>Công cụ có sẵn lệnh kiểm, ví dụ <code>pg_isready</code></td></tr>
<tr><td><code>grpc</code></td><td>Dịch vụ gRPC (giao thức gọi hàm từ xa) trả trạng thái khoẻ</td><td>Dịch vụ gRPC; không dùng được tên cổng, phải ghi số</td></tr>
</tbody></table>
<p>Mỗi probe chọn đúng một cách. Ba điều hay làm người mới mất cả buổi:</p>
<ul>
<li>kubelet gọi vào <strong>IP của Pod</strong>, không phải <code>localhost</code> trong container. App chỉ nghe <code>127.0.0.1</code> thì probe bị từ chối kết nối, dù bạn <code>exec</code> vào gọi thử vẫn thấy chạy. Hãy nghe <code>0.0.0.0</code> (mọi địa chỉ).</li>
<li>Chuyển hướng (redirect) tới <em>cùng host</em> thì kubelet đi theo. Chuyển sang host khác thì nó không đi theo, vẫn tính là đạt và ghi sự kiện cảnh báo <code>ProbeWarning</code>. Đừng để đường probe bị trang đăng nhập chuyển hướng.</li>
<li><code>exec</code> tạo một tiến trình mới mỗi lần hỏi. Nhiều Pod, hỏi dày thì tốn CPU của node.</li>
</ul>

<h3>3. Năm con số quyết định khi nào ra tay</h3>
<table><thead><tr><th>Trường</th><th>Mặc định</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>initialDelaySeconds</code></td><td>0</td><td>Chờ bao lâu rồi mới hỏi lần đầu</td></tr>
<tr><td><code>periodSeconds</code></td><td>10</td><td>Cách nhau bao lâu giữa hai lần hỏi</td></tr>
<tr><td><code>timeoutSeconds</code></td><td>1</td><td>Quá bao lâu không trả lời thì tính là hỏng</td></tr>
<tr><td><code>failureThreshold</code></td><td>3</td><td>Hỏng <em>liên tiếp</em> mấy lần thì mới hành động</td></tr>
<tr><td><code>successThreshold</code></td><td>1</td><td>Đạt liên tiếp mấy lần thì coi là đạt lại. Với liveness và startup bắt buộc là 1</td></tr>
</tbody></table>
<p>Công thức nhẩm: <strong>thời gian trước khi ra tay ≈ <code>periodSeconds</code> × <code>failureThreshold</code></strong>. Đây là số xấp xỉ: thời điểm hỏng rơi vào đâu giữa hai lần hỏi, và thời gian chờ timeout, làm nó xê dịch.</p>
<p>Còn một trường nữa: <code>terminationGracePeriodSeconds</code> (thời gian ân hạn: chờ bao lâu sau tín hiệu dừng rồi mới giết cưỡng bức). Cấp Pod mặc định 30 giây. Có thể đặt riêng ngay trong liveness hoặc startup probe; API server <strong>từ chối</strong> nếu đặt trong readiness.</p>
<p>Chương trình <code>01-manifest.mjs</code> (mã ở mục 📦) đọc hai manifest của bài, điền mặc định và nhân hộ bạn. Output thật:</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/01-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: Namespace/bai-6-1
app-configmap.yaml: ConfigMap/probe-app
api-hong.yaml: Deployment/labflow-api-hong
  startupProbe   không khai
  livenessProbe  /readyz period=10 timeout=1 failure=3  period x failure = 30s
  readinessProbe không khai
api-tot.yaml: Deployment/labflow-api
  startupProbe   /livez  period=5 timeout=1 failure=24  period x failure = 120s
  livenessProbe  /livez  period=10 timeout=2 failure=3  period x failure = 30s
  readinessProbe /readyz period=5 timeout=2 failure=2  period x failure = 10s
api-tot.yaml: Service/labflow-api</div>
<p>“Không khai” nghĩa là cụm coi phép hỏi đó luôn đạt. <code>api-hong.yaml</code> là bản cố ý sai, <code>api-tot.yaml</code> là bản sửa.</p>

<h3>4. Đời của một container nhìn từ kubelet</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Container chạy</span><span class="lz-d">Pod ở trạng thái Running nhưng chưa Ready.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">startupProbe hỏi</span><span class="lz-d">Chỉ mình nó chạy. Hết số lần mà chưa đạt thì giết.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">startup đạt</span><span class="lz-d">Liveness và readiness bắt đầu, song song.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">readiness đạt</span><span class="lz-d">Ready=True. IP của Pod được đánh dấu sẵn sàng trong EndpointSlice (danh sách địa chỉ đứng sau Service).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Canh liên tục</span><span class="lz-d">readiness hỏng: ngắt khách. liveness hỏng: giết, quay về bước 1.</span></div>
</div>

<h3>5. Một app thật trả lời probe</h3>
<p>Đây là <code>app.mjs</code>, LabFlow mini chỉ có phần cần cho bài. <code>BOOT_MS</code> giả lập thời gian khởi động (nạp cấu hình, chạy migration): trong lúc đó app <strong>chưa nghe cổng</strong>. Các đường <code>/_lab/…</code> là nút bấm để bạn phá thử.</p>
<pre><code class="language-javascript">import http from 'node:http';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;
let stopping = false;

const server = http.createServer((req, res) =&gt; {
  const send = (code, text) =&gt; { res.writeHead(code, { connection: 'close' }); res.end(text + '&#92;n'); };
  if (req.url === '/livez') return send(200, 'alive');
  if (req.url === '/readyz') return dbUp &amp;&amp; !stopping ? send(200, 'ready') : send(503, 'not ready');
  if (req.url === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (req.url === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (req.url === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  send(404, 'not found');
});

process.on('SIGTERM', () =&gt; {
  stopping = true;
  console.log('SIGTERM: đóng server');
  if (!server.listening) process.exit(0);
  server.close(() =&gt; process.exit(0));
});

console.log('đang khởi động, cần ' + BOOT_MS + ' ms');
setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p>SIGTERM là tín hiệu “hãy dừng lại”. <code>03-server-that.mjs</code> chạy đúng tệp trên thành một tiến trình thật ở cổng 19920, rồi hỏi nó giống kubelet: timeout 1 giây, 200–399 là đạt.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/03-server-that.mjs</code></pre>
<div class="out">  [app] đang khởi động, cần 1500 ms
1. đang khởi động       livez: ECONNREFUSED HỎNG   readyz: ECONNREFUSED HỎNG
  [app] nghe cổng 19920
2. đã nghe cổng         livez: 200 ĐẠT             readyz: 200 ĐẠT
3. giả vờ mất CSDL      livez: 200 ĐẠT             readyz: 503 HỎNG
4. CSDL trở lại         livez: 200 ĐẠT             readyz: 200 ĐẠT
5. event loop bị kẹt    livez: quá 1s HỎNG         readyz: quá 1s HỎNG
6. 2s sau SIGTERM: tiến trình còn sống = true
7. sau SIGKILL: signal=SIGKILL, mã thoát quy ước = 128 + 9 = 137</div>
<p>Đọc từng dòng. Dòng 1: chưa nghe cổng thì cả hai đều bị từ chối. Dòng 3: mất cơ sở dữ liệu (giả vờ), chỉ <code>/readyz</code> trả 503. Dòng 5: event loop (vòng lặp sự kiện, luồng duy nhất chạy mã JavaScript của bạn) bị kẹt, nên cả hai đều quá giờ. Dòng 6: tiến trình kẹt <strong>không chạy được cả hàm xử lý SIGTERM</strong> của chính nó, nên chỉ SIGKILL (giết cưỡng bức) mới dừng được. Đó đúng là loại bệnh mà khởi động lại chữa được.</p>
<p>Trong dự án Express + Prisma của bạn, hai đường đó trông như sau. (Đoạn này không chạy trong bài — cần Express và Prisma; hành vi tương đương đã chạy ở demo <code>app.mjs</code> phía trên.)</p>
<pre><code class="language-typescript">const timeout = (ms: number) =&gt;
  new Promise&lt;never&gt;((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('timeout')), ms));

app.get('/livez', (_req, res) =&gt; res.send('alive'));

app.get('/readyz', async (_req, res) =&gt; {
  try {
    await Promise.race([prisma.$queryRaw&#96;SELECT 1&#96;, timeout(1000)]);
    res.send('ready');
  } catch {
    res.status(503).send('not ready');
  }
});</code></pre>
<p>Học Spring Boot: Actuator (bộ đường quản trị có sẵn) có hai đường tương ứng <code>/actuator/health/liveness</code> và <code>/actuator/health/readiness</code>.</p>

<h3>6. Sai lầm kinh điển 1: Pod bị giết vòng lặp</h3>
<p>Đây là bản hỏng. Chỉ có liveness, dùng toàn mặc định, và app cần 45 giây để khởi động.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-hong
  namespace: bai-6-1
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api-hong }
  template:
    metadata:
      labels: { app: labflow-api-hong }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/app.mjs"]
          env:
            - { name: BOOT_MS, value: "45000" }
          ports:
            - { name: http, containerPort: 3000 }
          volumeMounts:
            - { name: code, mountPath: /app }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
      volumes:
        - name: code
          configMap: { name: probe-app }</code></pre>
<p><code>02-kubelet-sim.mjs</code> đọc chính tệp YAML này và đếm từng giây theo quy tắc trong tài liệu. Đây là <strong>mô phỏng</strong>, không phải output của cụm.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=cham khởi-động=45s quan-sát=200s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=10s   liveness /readyz: từ chối kết nối (hỏng 2/3)
t=20s   liveness /readyz: từ chối kết nối (hỏng 3/3)
t=20s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=20s   khởi động lại lần 1: ngay, không chờ
t=21s   container khởi động lại
t=21s   liveness /readyz: từ chối kết nối (hỏng 1/3)
t=31s   liveness /readyz: từ chối kết nối (hỏng 2/3)
t=41s   liveness /readyz: từ chối kết nối (hỏng 3/3)
t=41s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=41s   khởi động lại lần 2: chờ 10s (CrashLoopBackOff)
…
t=154s  container khởi động lại
t=154s  liveness /readyz: từ chối kết nối (hỏng 1/3)
t=164s  liveness /readyz: từ chối kết nối (hỏng 2/3)
t=174s  liveness /readyz: từ chối kết nối (hỏng 3/3)
t=174s  liveness hỏng đủ 3 lần -&gt; GIẾT container
t=174s  khởi động lại lần 5: chờ 80s (CrashLoopBackOff)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 5 lần, 3 bản sao = 15 lần; mỗi Pod được coi là Ready 100/201 giây</div>
<p>App cần 45 giây, nhưng liveness chỉ cho khoảng 20 đến 30 giây. Container bị giết trước khi kịp nghe cổng. Lần sau nó lại bắt đầu <strong>từ số 0</strong>, nên không bao giờ xong. Để ý thêm dòng gần cuối: không có readiness nên Pod được coi là Ready cả những lúc chưa nghe cổng, tức là khách vẫn bị gửi vào.</p>
<p>Giãn cách giữa các lần khởi động lại tăng dần. Theo tài liệu: lần đầu khởi động lại ngay, sau đó chờ 10, 20, 40 giây… trần 300 giây; container chạy ổn 10 phút thì bộ đếm đặt lại. Trạng thái bạn nhìn thấy trong lúc chờ là <strong>CrashLoopBackOff</strong> (vòng lặp sập, đang lùi lại chờ). Chạy mô phỏng 20 phút (<code>HORIZON=1200</code>) và lọc các dòng khởi động lại:</p>
<pre><code class="language-bash">HORIZON=1200 node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham</code></pre>
<div class="out">t=20s   khởi động lại lần 1: ngay, không chờ
…
t=41s   khởi động lại lần 2: chờ 10s (CrashLoopBackOff)
…
t=72s   khởi động lại lần 3: chờ 20s (CrashLoopBackOff)
…
t=113s  khởi động lại lần 4: chờ 40s (CrashLoopBackOff)
…
t=174s  khởi động lại lần 5: chờ 80s (CrashLoopBackOff)
…
t=275s  khởi động lại lần 6: chờ 160s (CrashLoopBackOff)
…
t=456s  khởi động lại lần 7: chờ 300s (CrashLoopBackOff)
…
t=777s  khởi động lại lần 8: chờ 300s (CrashLoopBackOff)
…
t=1098s khởi động lại lần 9: chờ 300s (CrashLoopBackOff)
…
KẾT QUẢ: mỗi Pod khởi động lại 9 lần, 3 bản sao = 27 lần; mỗi Pod được coi là Ready 180/1201 giây</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Khởi động</span><span class="lz-d">App nạp dần, chưa nghe cổng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Liveness hỏng 3 lần</span><span class="lz-d">Kết nối bị từ chối.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">kubelet giết</span><span class="lz-d">Công sức khởi động mất sạch.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chờ lâu dần</span><span class="lz-d">CrashLoopBackOff, rồi quay lại bước 1.</span></div>
</div>
<p>Nguy hiểm nhất là trường hợp <em>suýt đủ</em>. Cho khởi động 15 giây thì bản hỏng sống bình thường:</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 15</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=cham khởi-động=15s quan-sát=200s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=10s   liveness /readyz: từ chối kết nối (hỏng 2/3)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 201/201 giây</div>
<p>Nó chỉ còn cách cái chết đúng một lần hỏi. Hôm node bận, khởi động chậm thêm vài giây, vòng lặp bắt đầu dù bạn không sửa dòng mã nào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy Exit Code 0 rồi kết luận “app không lỗi”.</strong> Khi liveness giết container, kubelet gửi SIGTERM trước. App của bài xử lý tín hiệu đó và thoát sạch, nên mã thoát có thể là 0 dù thủ phạm là probe. Đừng chỉ nhìn mã thoát: đọc <strong>events</strong> (sổ sự kiện) của Pod và tìm <code>Unhealthy</code>, <code>Killing</code>.</p></div>

<h3>7. Sửa: để startupProbe lo giai đoạn khởi động</h3>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-1
spec:
  replicas: 3
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/app.mjs"]
          env:
            - { name: BOOT_MS, value: "45000" }
          ports:
            - { name: http, containerPort: 3000 }
          volumeMounts:
            - { name: code, mountPath: /app }
          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 24
          livenessProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 10
            timeoutSeconds: 2
            failureThreshold: 3
            terminationGracePeriodSeconds: 5
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
            timeoutSeconds: 2
            failureThreshold: 2
      volumes:
        - name: code
          configMap: { name: probe-app }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-1
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml cham</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=cham khởi-động=45s quan-sát=200s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup /livez: từ chối kết nối (hỏng 2/24)
t=10s   startup /livez: từ chối kết nối (hỏng 3/24)
t=15s   startup /livez: từ chối kết nối (hỏng 4/24)
t=20s   startup /livez: từ chối kết nối (hỏng 5/24)
t=25s   startup /livez: từ chối kết nối (hỏng 6/24)
t=30s   startup /livez: từ chối kết nối (hỏng 7/24)
t=35s   startup /livez: từ chối kết nối (hỏng 8/24)
t=40s   startup /livez: từ chối kết nối (hỏng 9/24)
t=45s   startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=45s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 156/201 giây</div>
<p><code>startupProbe</code> cho tối đa 5 × 24 = 120 giây. Đạt ở giây 45 thì nó dừng, và liveness mới bắt đầu. Không phải đoán chính xác: đạt sớm thì đi tiếp sớm.</p>
<p><strong>Sao không đặt <code>initialDelaySeconds: 60</code> cho liveness?</strong> Được, nhưng đó là đồng hồ hẹn giờ cố định. Đặt ngắn quá thì vẫn bị giết, đặt dài quá thì app khởi động nhanh vẫn chờ mới được canh. <code>startupProbe</code> cho trần rộng lúc khởi động mà vẫn giữ liveness nhạy về sau.</p>
<p><strong>Cách chọn số:</strong> đo thời gian khởi động chậm nhất bạn từng thấy, rồi cho <code>periodSeconds × failureThreshold</code> rộng hơn hẳn. Bài chọn 120 giây cho app 45 giây; đó là lựa chọn, không phải quy tắc của Kubernetes.</p>

<h3>8. Sai lầm kinh điển 2: liveness hỏi cả cơ sở dữ liệu</h3>
<p>Bản hỏng trỏ liveness vào <code>/readyz</code>, đường có kiểm cơ sở dữ liệu. Kịch bản <code>chop</code>: app khởi động 3 giây, cơ sở dữ liệu mất từ giây 40 đến giây 80.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml chop
node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml chop</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-hong.yaml kịch-bản=chop khởi-động=3s quan-sát=150s
t=0s    liveness /readyz: từ chối kết nối (hỏng 1/3)
t=40s   liveness /readyz: HTTP 503 (hỏng 1/3)
t=50s   liveness /readyz: HTTP 503 (hỏng 2/3)
t=60s   liveness /readyz: HTTP 503 (hỏng 3/3)
t=60s   liveness hỏng đủ 3 lần -&gt; GIẾT container
t=60s   khởi động lại lần 1: ngay, không chờ
t=61s   container khởi động lại
t=61s   liveness /readyz: từ chối kết nối (hỏng 1/3)
t=71s   liveness /readyz: HTTP 503 (hỏng 2/3)
(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)
KẾT QUẢ: mỗi Pod khởi động lại 1 lần, 3 bản sao = 3 lần; mỗi Pod được coi là Ready 150/151 giây</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=chop khởi-động=3s quan-sát=150s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=5s    Ready=True  -&gt; Service gửi khách vào
t=40s   readiness /readyz: HTTP 503 (hỏng 1/2)
t=45s   readiness /readyz: HTTP 503 (hỏng 2/2)
t=45s   Ready=False -&gt; Service ngừng gửi khách
t=80s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 0 lần, 3 bản sao = 0 lần; mỗi Pod được coi là Ready 111/151 giây</div>
<p>Bản hỏng giết cả ba bản sao, và container mới vẫn nhận 503 vì lỗi không nằm ở nó. Bản tốt không giết ai: ngắt khách ở giây 45, nối lại ở giây 80.</p>
<div class="callout warn"><p><strong>Đừng đọc nhầm dòng KẾT QUẢ:</strong> bản hỏng Ready 150/151 giây, bản tốt chỉ 111/151, nhưng bản hỏng <em>không</em> tốt hơn. Số của bản hỏng là Ready “ảo”: không khai <code>readinessProbe</code> nên Pod vẫn bị coi là Ready và nhận khách suốt lúc cơ sở dữ liệu mất, kể cả lúc container mới chưa nghe cổng. Bản tốt ít giây Ready hơn vì nó <em>chủ động</em> ngắt khách. Đừng dùng con số này để so hai bản.</p></div>
<table><thead><tr><th>Khoảng thời gian (mô phỏng)</th><th>Bản hỏng</th><th>Bản tốt</th></tr></thead><tbody>
<tr><td>Giây 45–60: cơ sở dữ liệu mất</td><td>Vẫn “Ready”, khách vào và gặp lỗi</td><td>Không Ready, khách không bị gửi vào</td></tr>
<tr><td>Giây 61–64: container của bản hỏng vừa khởi động lại, chưa nghe cổng</td><td>Vẫn “Ready”, khách bị từ chối kết nối</td><td>Không Ready; container không hề bị khởi động lại</td></tr>
<tr><td>Giây 80 trở đi: cơ sở dữ liệu về</td><td>Ready</td><td>Ready lại</td></tr>
</tbody></table>
<p><strong>Nhưng readiness cũng có mặt trái.</strong> Ba Pod dùng chung một cơ sở dữ liệu thì cùng hỏng một lúc, Service không còn địa chỉ sẵn sàng nào, và khách nhận lỗi từ cửa vào, kể cả với những trang không cần cơ sở dữ liệu. Vì thế readiness nên hỏi: “<em>Pod này</em> có phục vụ được không?”. Nếu app vẫn trả được cache hoặc thông báo lỗi tử tế, có thể không đưa phụ thuộc chung vào readiness. Đây là quyết định thiết kế, không có đáp án đúng cho mọi app.</p>
<table><thead><tr><th>Tình trạng</th><th>Khởi động lại có chữa không</th><th>Đặt vào đâu</th></tr></thead><tbody>
<tr><td>Event loop kẹt, deadlock (khoá chết)</td><td>Có</td><td>liveness</td></tr>
<tr><td>Đang nạp dữ liệu lúc khởi động</td><td>Không, còn làm lại từ đầu</td><td>startup</td></tr>
<tr><td>Pod này mất kết nối riêng, hoặc đang quá tải tạm thời</td><td>Thường không</td><td>readiness</td></tr>
<tr><td>Cơ sở dữ liệu chung chết</td><td>Không</td><td>Không đặt vào liveness; readiness thì cân nhắc; luôn cần cảnh báo</td></tr>
</tbody></table>

<h3>9. Liveness làm đúng việc: app treo thật</h3>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-tot.yaml treo</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes
tệp=api-tot.yaml kịch-bản=treo khởi-động=3s quan-sát=150s
t=0s    startup /livez: từ chối kết nối (hỏng 1/24)
t=5s    startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=5s    Ready=True  -&gt; Service gửi khách vào
t=40s   APP BỊ TREO (event loop kẹt)
t=40s   readiness /readyz: hết giờ (timeout) (hỏng 1/2)
t=45s   liveness /livez: hết giờ (timeout) (hỏng 1/3)
t=45s   readiness /readyz: hết giờ (timeout) (hỏng 2/2)
t=45s   Ready=False -&gt; Service ngừng gửi khách
t=55s   liveness /livez: hết giờ (timeout) (hỏng 2/3)
t=65s   liveness /livez: hết giờ (timeout) (hỏng 3/3)
t=65s   liveness hỏng đủ 3 lần -&gt; GIẾT container (không nghe SIGTERM, chờ 5s rồi SIGKILL)
t=65s   khởi động lại lần 1: ngay, không chờ
t=70s   container khởi động lại
t=70s   startup /livez: từ chối kết nối (hỏng 1/24)
t=75s   startup ĐẠT -&gt; bắt đầu chạy liveness và readiness
t=75s   Ready=True  -&gt; Service gửi khách vào
KẾT QUẢ: mỗi Pod khởi động lại 1 lần, 3 bản sao = 3 lần; mỗi Pod được coi là Ready 116/151 giây</div>
<p>Readiness phản ứng trước (ngắt khách ở giây 45), liveness ra tay sau (giây 65). Thứ tự này có chủ ý: <strong>ngắt khách nhanh, giết chậm</strong>. Vì app kẹt không nghe SIGTERM, bài đặt <code>terminationGracePeriodSeconds: 5</code> riêng cho liveness, để không phải chờ đủ 30 giây của Pod. Container bị SIGKILL thường có mã thoát 137 (128 + 9). Mã 137 còn do hết bộ nhớ, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>.</p>

<h3>10. Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu readiness chập chờn đạt, hỏng, đạt?</strong> Pod ra vào danh sách liên tục. Tăng <code>failureThreshold</code>, hoặc tăng <code>successThreshold</code> của readiness để phải đạt vài lần mới cho khách vào.</li>
<li><strong>Nếu app đang quá tải và trả probe chậm hơn <code>timeoutSeconds</code>?</strong> Liveness chặt sẽ giết Pod bận nhất, dồn khách sang Pod còn lại, rồi tới lượt chúng. Đó là hỏng dây chuyền. Cho liveness rộng tay.</li>
<li><strong>Nếu bản mới không bao giờ Ready?</strong> Với <code>maxUnavailable: 0</code>, rollout đứng lại và Pod cũ vẫn phục vụ. Nó không tự quay lui (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>).</li>
<li><strong>Nếu Pod đang bị xoá?</strong> Endpoint của Pod đang tắt được đặt <code>ready=false</code> dù probe nói gì. Tắt êm học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</li>
<li><strong>Nếu node chết?</strong> kubelet trên node đó không còn hỏi gì nữa. Probe không cứu được; việc dựng Pod ở node khác là của control plane (bộ não của cụm) và Deployment, và không xảy ra ngay.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép cùng một khối probe cho cả liveness và readiness.</strong> Cùng đường, cùng ngưỡng thì lúc Pod chỉ cần được nghỉ khách, nó bị giết luôn. Tách đường (<code>/livez</code>, <code>/readyz</code>), và cho liveness kiên nhẫn hơn readiness: trong bài là 30 giây so với 10 giây.</p></div>

<h3>11. Góc kẻ xấu</h3>
<ul>
<li>Đường sức khoẻ mở ra Internet có thể lộ phiên bản, tên máy, lỗi cơ sở dữ liệu. Chỉ trả một chữ ngắn, và đừng định tuyến nó ra ngoài qua Ingress (cửa vào HTTP của cụm).</li>
<li><code>/readyz</code> chạy truy vấn nặng mà ai cũng gọi được là món quà cho kẻ muốn làm nghẽn cơ sở dữ liệu của bạn. Giữ phép kiểm rẻ và có timeout.</li>
<li><code>/_lab/treo</code> và <code>/_lab/db-down</code> là công cụ phá hoại. Chỉ dùng trên cụm học; mang chúng lên production là tự đưa nút tắt cho người lạ.</li>
</ul>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nhận và lưu manifest có khai probe. etcd là kho trạng thái của cụm. Chúng không tự đi hỏi container.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubelet trên node</div><div class="lz-nsub">Chính nó chạy probe, giết và khởi động lại container, rồi báo trạng thái Ready về API server.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">EndpointSlice controller</div><div class="lz-nsub">Thấy Pod đổi Ready thì cập nhật danh sách địa chỉ của Service.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Cập nhật luật mạng trên từng node, để khách mới chỉ tới Pod sẵn sàng.</div></div></div>
</div>
<p>Scheduler (bộ xếp Pod vào node) không tham gia: khởi động lại do probe là khởi động lại <em>container</em> trong cùng Pod, trên cùng node.</p>

<h3>13. Chạy thử trên cụm kind của bạn</h3>
<p>Lệnh viết cho bash (macOS, Linux; Windows dùng Git Bash hoặc WSL), chạy từ thư mục chứa <code>chay/</code>. Ảnh <code>node:22-alpine</code> chạy luôn <code>app.mjs</code> lấy từ một ConfigMap (đối tượng chứa tệp cấu hình), nên không phải build ảnh. <code>01-manifest.mjs</code> sinh tệp ConfigMap bằng <code>kubectl create configmap … --dry-run=client -o yaml</code>.</p>
<p><strong>Bước 1 — tạo vòng lặp.</strong></p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/01-manifest.mjs
kubectl apply -f chay/k8s-6-1-probe/k8s/00-namespace.yaml
kubectl apply -f chay/k8s-6-1-probe/k8s/app-configmap.yaml
kubectl apply -f chay/k8s-6-1-probe/k8s/api-hong.yaml
kubectl -n bai-6-1 get pods -w          # Ctrl+C
kubectl -n bai-6-1 describe pod -l app=labflow-api-hong
kubectl -n bai-6-1 logs deploy/labflow-api-hong --previous</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cột RESTARTS tăng dần, về sau STATUS có lúc là <code>CrashLoopBackOff</code>; trong phần Events của describe có <code>Unhealthy</code> (liveness probe failed) và <code>Killing</code>; log của lần chạy trước có dòng đang khởi động nhưng không có dòng nghe cổng. <strong>Đạt khi:</strong> bạn chỉ ra được dòng sự kiện chứng minh thủ phạm là probe.</p></div>
<p><strong>Bước 2 — bản sửa.</strong></p>
<pre><code class="language-bash">kubectl -n bai-6-1 delete deployment labflow-api-hong
kubectl apply -f chay/k8s-6-1-probe/k8s/api-tot.yaml
kubectl -n bai-6-1 rollout status deployment/labflow-api
kubectl -n bai-6-1 get pods</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod Running nhưng READY 0/1 trong khoảng thời gian khởi động, sau đó 1/1. Lần đầu kéo ảnh có thể lâu hơn. Có thể thấy sự kiện <code>Unhealthy</code> của startup probe: bình thường. <strong>Đạt khi:</strong> ba Pod READY 1/1 và RESTARTS bằng 0.</p></div>
<p><strong>Bước 3 — phá thử một Pod.</strong> Giữ đúng tên Pod trong biến <code>POD</code> để bật và tắt trên cùng một Pod.</p>
<pre><code class="language-bash">POD=$(kubectl -n bai-6-1 get pods -l app=labflow-api -o jsonpath='{.items[0].metadata.name}')
kubectl -n bai-6-1 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-down
sleep 15; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 get endpointslices -l kubernetes.io/service-name=labflow-api -o yaml
kubectl -n bai-6-1 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-up
sleep 10; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 exec "$POD" -- wget -qO- -T 2 http://127.0.0.1:3000/_lab/treo
sleep 45; kubectl -n bai-6-1 get pods
kubectl -n bai-6-1 describe pod "$POD"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau db-down, đúng Pod đó thành READY 0/1, RESTARTS không đổi, và trong EndpointSlice địa chỉ của nó có <code>ready: false</code>. Sau db-up nó về 1/1. Sau treo, RESTARTS của nó tăng 1; describe cho thấy Last State là Terminated, mã thoát dự kiến 137. <strong>Đạt khi:</strong> bạn thấy cả hai kiểu phản ứng trên cùng một Pod: một kiểu không khởi động lại, một kiểu có.</p></div>
<p><strong>READY vẫn 0/1 sau lệnh <code>sleep 45</code> là bình thường.</strong> Lúc này RESTARTS đã là 1 nhưng Pod còn READY 0/1 vì container đang khởi động lại, mất 45 giây (<code>BOOT_MS</code>). Mốc thời gian ước tính, tính từ lúc bạn gọi <code>treo</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">≈ 0–30 giây</span><span class="lz-t">Liveness hỏng 3 lần</span><span class="lz-d">App đã treo, kubelet chưa giết.</span></div>
<div class="lz-step"><span class="lz-k">thêm 5 giây</span><span class="lz-t">Ân hạn rồi SIGKILL</span><span class="lz-d">Container mới khởi động, RESTARTS thành 1.</span></div>
<div class="lz-step"><span class="lz-k">thêm 45 giây</span><span class="lz-t">Đang khởi động</span><span class="lz-d">READY 0/1. Lệnh get pods ở giây 45 rơi vào đoạn này.</span></div>
<div class="lz-step"><span class="lz-k">sau đó</span><span class="lz-t">Sẵn sàng</span><span class="lz-d">READY 1/1.</span></div>
</div>
<p>Đợi thêm khoảng một phút rồi <code>get pods</code> sẽ thấy 1/1. Làm việc này <strong>trước</strong> khi xoá namespace:</p>
<pre><code class="language-bash">sleep 60; kubectl -n bai-6-1 get pods</code></pre>
<p>Thấy 1/1 rồi mới dọn dẹp:</p>
<pre><code class="language-bash">kubectl delete namespace bai-6-1</code></pre>

<h3>14. Với cuongthai.com: một VPS thì làm thế nào</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Một điều phải nhớ: với Docker Engine thường (không phải Swarm), healthcheck hỏng chỉ đánh dấu container là <code>unhealthy</code>; chính sách <code>restart:</code> hành động khi tiến trình <em>thoát</em>, không phải khi bị đánh dấu. Muốn tự xử một app treo, phải có thêm thứ gì đó đọc trạng thái ấy, hoặc app tự thoát.</p>
<div class="callout warn"><p><strong>Chỗ này khác với <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Quan sát 8.2</a>:</strong> bài đó viết rằng healthcheck hỏng thì “chính sách restart giết container”. Với Docker Engine thường, điều đó không đúng: muốn healthcheck hỏng dẫn tới restart thì cần Swarm, một orchestrator (bộ điều phối) khác hoặc một công cụ bên ngoài. Lời khuyên của bài 8.2 về việc liveness không nên hỏi cơ sở dữ liệu vẫn giữ nguyên giá trị ở những nơi có cơ chế restart đó.</p></div>
<p>Đối chiếu hai sự cố thật. Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile khởi động lại vô tận, API trả 502 khoảng bảy phút. Trên Kubernetes với rolling update <code>maxUnavailable: 0</code> và readiness, Pod mới không bao giờ Ready nên Pod cũ vẫn phục vụ. Ngày 02/07/2026, bản build dở thiếu route <code>/api/v1/gifs</code> nên trả 404: một <code>/readyz</code> trả 200 <strong>không bắt được</strong> lỗi này. Smoke-test (gọi thử các route cốt lõi sau deploy) vẫn cần.</p>
<div class="note-ct">Khi nào một VPS vẫn đủ: một bản backend, chịu được gián đoạn ngắn khi deploy, đã có healthcheck, smoke-test và giám sát từ ngoài. Probe của Kubernetes đáng giá khi bạn có nhiều bản sao để ngắt khách khỏi bản hỏng. Chỉ một bản thì ngắt nó cũng là sập.</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest có probe nằm trong Git, được review như mã. Người review hỏi: liveness có chạm phụ thuộc nào không, app khởi động mất bao lâu, số đó đo ở đâu.</li>
<li>Đội nền tảng thường thống nhất đường dẫn (<code>/livez</code>, <code>/readyz</code> hoặc tương đương) và mẫu chart cho mọi dịch vụ.</li>
<li>dev, staging, prod tách namespace hoặc cụm. Đổi probe ở staging trước, đi qua CI hoặc GitOps (cụm tự đồng bộ từ Git), không <code>kubectl apply</code> tay lên production. Dev thường chỉ đọc production.</li>
<li>Cảnh báo theo số lần khởi động lại tăng và số Pod chưa Ready. Runbook (sổ tay xử lý) cho CrashLoopBackOff: xem events, xem log lần trước (<code>logs --previous</code>), xem mã thoát, rồi mới sửa. Cây chẩn đoán đầy đủ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>.</li>
<li>Đồ án nhóm hay OJT: nếu chỉ được thêm một probe, thường bắt đầu bằng readiness. Liveness đặt sai gây hại nhiều hơn không đặt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/fresher — Liveness khác readiness thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> “Liveness hỏng thì kubelet khởi động lại container. Readiness hỏng thì Pod bị ngưng nhận khách từ Service, không khởi động lại.” <strong>Đào sâu:</strong> vì sao không gộp? Vì có lúc app chỉ cần nghỉ, giết nó làm mất trạng thái và tốn thời gian khởi động. <strong>Lỗi hay gặp:</strong> “readiness chỉ chạy một lần lúc khởi động” — sai, nó chạy suốt.</p>
<h4>1–2 năm — Pod CrashLoopBackOff, bạn nghi probe, kiểm thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> “Describe để xem events: có Unhealthy và Killing không. Xem log lần trước và mã thoát. So thời gian khởi động thật với period × failureThreshold.” <strong>Đào sâu:</strong> vì sao khoảng cách giữa các lần khởi động dài dần? Vì back-off 10, 20, 40… trần 300 giây, tránh quay vòng tốn tài nguyên. <strong>Lỗi hay gặp:</strong> xoá Pod liên tục mà không đọc events.</p>
<h4>1–2 năm — App Java khởi động 90 giây, đặt probe ra sao?</h4>
<p><strong>Trả lời mẫu:</strong> “startupProbe với trần rộng hơn 90 giây, ví dụ 5 giây × 36; liveness giữ nhạy vừa phải; readiness riêng.” <strong>Đào sâu:</strong> sao không initialDelaySeconds? Đó là chờ cố định, không thích nghi theo lần khởi động. <strong>Lỗi hay gặp:</strong> kéo <code>failureThreshold</code> của liveness thật lớn, làm app treo mãi không được cứu.</p>
<h4>3+ năm — Có nên kiểm cơ sở dữ liệu trong readiness không?</h4>
<p><strong>Trả lời mẫu:</strong> “Tuỳ. Phụ thuộc chung chết thì mọi Pod cùng mất Ready, Service rỗng. Tôi hỏi app còn phục vụ được gì khi thiếu nó, rồi chọn; luôn kèm timeout và cảnh báo.” <strong>Đào sâu:</strong> thay bằng gì? Circuit breaker (cầu dao tạm ngắt lời gọi hỏng), trả lỗi rõ hoặc dữ liệu cache. <strong>Lỗi hay gặp:</strong> trả lời tuyệt đối “luôn phải” hoặc “không bao giờ”.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt trong <code>chay/k8s-6-1-probe/</code>; ba tệp YAML ở thư mục con <code>k8s/</code>. <code>app.mjs</code>, <code>api-hong.yaml</code>, <code>api-tot.yaml</code> đã in ở trên. Namespace:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-1</code></pre>
<p><code>01-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-6-1-probe/';
const cm = execFileSync('kubectl', ['create', 'configmap', 'probe-app', '--namespace=bai-6-1',
  '--from-file=app.mjs=' + dir + 'app.mjs', '--dry-run=client', '-o', 'yaml'], { encoding: 'utf8' });
fs.writeFileSync(dir + 'k8s/app-configmap.yaml', cm);

for (const file of ['00-namespace.yaml', 'app-configmap.yaml', 'api-hong.yaml', 'api-tot.yaml']) {
  for (const doc of yaml.loadAll(fs.readFileSync(dir + 'k8s/' + file, 'utf8'))) {
    console.log(file + ': ' + doc.kind + '/' + doc.metadata.name);
    for (const c of doc.spec?.template?.spec.containers ?? []) {
      for (const kind of ['startupProbe', 'livenessProbe', 'readinessProbe']) {
        const p = c[kind];
        if (!p) { console.log('  ' + kind.padEnd(15) + 'không khai'); continue; }
        const period = p.periodSeconds ?? 10, timeout = p.timeoutSeconds ?? 1, fail = p.failureThreshold ?? 3;
        console.log('  ' + kind.padEnd(15) + p.httpGet.path.padEnd(8) + 'period=' + period + ' timeout=' + timeout
          + ' failure=' + fail + '  period x failure = ' + period * fail + 's');
      }
    }
  }
}</code></pre>
<p><code>02-kubelet-sim.mjs</code>. Nó giữ đúng: thứ tự startup rồi mới liveness/readiness, đếm hỏng liên tiếp, giết khi đủ ngưỡng, back-off 10 đến 300 giây (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">tài liệu vòng đời Pod</a>). Nó <strong>bỏ qua</strong>: độ lệch ngẫu nhiên thời điểm hỏi của kubelet, thời gian chờ của chính timeout, thời gian kéo ảnh, preStop, cấu hình back-off riêng của node; nó giả định app còn nghe tín hiệu thì thoát trong 1 giây. Số giây trên cụm thật sẽ lệch.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const [file, scene = 'cham', arg] = process.argv.slice(2);
const pod = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'Deployment').spec.template.spec;
const replicas = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'Deployment').spec.replicas;
const c = pod.containers[0];
const BOOT = scene === 'cham' ? Number(arg ?? 45) : 3;
const HORIZON = scene === 'cham' ? Number(process.env.HORIZON ?? 200) : 150;
const fill = (p) =&gt; p &amp;&amp; { delay: p.initialDelaySeconds ?? 0, period: p.periodSeconds ?? 10,
  fail: p.failureThreshold ?? 3, ok: p.successThreshold ?? 1, path: p.httpGet.path,
  grace: p.terminationGracePeriodSeconds ?? pod.terminationGracePeriodSeconds ?? 30 };
const probes = { startup: fill(c.startupProbe), liveness: fill(c.livenessProbe), readiness: fill(c.readinessProbe) };

let run, restarts = 0, backoff = 0, readySeconds = 0;
const log = (t, msg) =&gt; console.log(('t=' + t + 's').padEnd(8) + msg);
const start = (t) =&gt; ({ born: t, state: 'running', started: !probes.startup, ready: !probes.readiness,
  stuck: false, count: {}, next: {} });

function answer(path, t) {
  if (run.stuck) return 'hết giờ (timeout)';
  if (t - run.born &lt; BOOT) return 'từ chối kết nối';
  const dbDown = scene === 'chop' &amp;&amp; t &gt;= 40 &amp;&amp; t &lt; 80;
  return path === '/readyz' &amp;&amp; dbDown ? 'HTTP 503' : 'HTTP 200';
}

function kill(t, why, p) {
  const grace = run.stuck ? p.grace : 1;
  const lived = t + grace - run.born;
  const wait = restarts === 0 ? 0 : (backoff = lived &gt;= 600 || !backoff ? 10 : Math.min(backoff * 2, 300));
  log(t, why + ' hỏng đủ ' + p.fail + ' lần -&gt; GIẾT container' + (run.stuck ? ' (không nghe SIGTERM, chờ ' + grace + 's rồi SIGKILL)' : ''));
  restarts++;
  run = { state: 'waiting', until: t + grace + wait, ready: false };
  log(t, 'khởi động lại lần ' + restarts + (wait ? ': chờ ' + wait + 's (CrashLoopBackOff)' : ': ngay, không chờ'));
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod Lifecycle và Probes');
console.log('tệp=' + file.split('/').pop() + ' kịch-bản=' + scene + ' khởi-động=' + BOOT + 's quan-sát=' + HORIZON + 's');
run = start(0);
for (let t = 0; t &lt;= HORIZON; t++) {
  if (run.state === 'waiting') {
    if (t &lt; run.until) continue;
    run = start(t);
    log(t, 'container khởi động lại');
  }
  if (scene === 'treo' &amp;&amp; t === 40) { run.stuck = true; log(t, 'APP BỊ TREO (event loop kẹt)'); }
  const wasReady = run.ready;
  for (const kind of ['startup', 'liveness', 'readiness']) {
    const p = probes[kind];
    if (!p || run.state !== 'running') continue;
    if (kind === 'startup' ? run.started : !run.started) continue;
    run.next[kind] ??= Math.max(t, run.born + p.delay);
    if (t &lt; run.next[kind]) continue;
    run.next[kind] = t + p.period;
    const res = answer(p.path, t);
    const good = res === 'HTTP 200';
    const n = run.count[kind]?.good === good ? run.count[kind].n + 1 : 1;
    run.count[kind] = { good, n };
    if (!good &amp;&amp; n &lt;= p.fail) log(t, kind + ' ' + p.path + ': ' + res + ' (hỏng ' + n + '/' + p.fail + ')');
    if (kind === 'startup' &amp;&amp; good) { run.started = true; log(t, 'startup ĐẠT -&gt; bắt đầu chạy liveness và readiness'); }
    if (kind === 'readiness' &amp;&amp; good &amp;&amp; n &gt;= p.ok) run.ready = true;
    if (kind === 'readiness' &amp;&amp; !good &amp;&amp; n &gt;= p.fail) run.ready = false;
    if (kind !== 'readiness' &amp;&amp; !good &amp;&amp; n &gt;= p.fail) kill(t, kind, p);
  }
  if (run.state === 'running' &amp;&amp; !probes.readiness) run.ready = true;
  if (run.ready !== wasReady &amp;&amp; run.state === 'running') {
    log(t, run.ready ? 'Ready=True  -&gt; Service gửi khách vào' : 'Ready=False -&gt; Service ngừng gửi khách');
  }
  if (run.ready) readySeconds++;
}
if (!probes.readiness) console.log('(không khai readinessProbe: container đang chạy là bị coi Ready, kể cả khi chưa nghe cổng)');
console.log('KẾT QUẢ: mỗi Pod khởi động lại ' + restarts + ' lần, ' + replicas + ' bản sao = ' + restarts * replicas
  + ' lần; mỗi Pod được coi là Ready ' + readySeconds + '/' + (HORIZON + 1) + ' giây');</code></pre>
<p><code>03-server-that.mjs</code>:</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';

const PORT = 19920;
const base = 'http://127.0.0.1:' + PORT;
const app = new URL('app.mjs', import.meta.url).pathname;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const child = spawn(process.execPath, [app], { env: { PORT: String(PORT), HOST: '127.0.0.1', BOOT_MS: '1500' } });
child.stdout.on('data', (d) =&gt; process.stdout.write('  [app] ' + d));
const exited = new Promise((r) =&gt; child.on('exit', (code, signal) =&gt; r({ code, signal })));
const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 15000);

async function probe(path) {
  try {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(1000) });
    await res.text();
    return res.status + (res.status &gt;= 200 &amp;&amp; res.status &lt; 400 ? ' ĐẠT' : ' HỎNG');
  } catch (e) {
    return e.name === 'TimeoutError' ? 'quá 1s HỎNG' : (e.cause?.code ?? e.name) + ' HỎNG';
  }
}
const both = async (label) =&gt; console.log(label.padEnd(24) + 'livez: ' + (await probe('/livez')).padEnd(20) + 'readyz: ' + await probe('/readyz'));

try {
  await sleep(500);
  await both('1. đang khởi động');
  await sleep(1800);
  await both('2. đã nghe cổng');
  await probe('/_lab/db-down');
  await both('3. giả vờ mất CSDL');
  await probe('/_lab/db-up');
  await both('4. CSDL trở lại');
  await probe('/_lab/treo');
  await sleep(300);
  await both('5. event loop bị kẹt');
  child.kill('SIGTERM');
  await sleep(2000);
  console.log('6. 2s sau SIGTERM: tiến trình còn sống = ' + (child.exitCode === null &amp;&amp; child.signalCode === null));
  child.kill('SIGKILL');
  const end = await exited;
  console.log('7. sau SIGKILL: signal=' + end.signal + ', mã thoát quy ước = 128 + 9 = 137');
} finally {
  clearTimeout(guard);
  if (child.exitCode === null &amp;&amp; child.signalCode === null) child.kill('SIGKILL');
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-kubelet-sim.mjs</code> với <code>k8s/api-hong.yaml</code>, kịch bản <code>cham</code>, rồi đổi số giây khởi động ở tham số cuối. Tìm số lớn nhất mà bản hỏng vẫn không bị giết.</li>
<li>Chép <code>api-tot.yaml</code> thành <code>k8s/thu.yaml</code>, đổi <code>failureThreshold</code> của startupProbe thành 6. Đoán trước, rồi chạy kịch bản <code>cham</code>.</li>
<li>Đổi tiếp thành số nhỏ nhất vẫn cho app 45 giây sống, và giải thích vì sao không nên dùng đúng số nhỏ nhất đó.</li>
<li>Trên kind, làm đủ ba bước ở mục 13.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bạn tìm được ranh giới bằng cách đọc dòng KẾT QUẢ; bước 2 thấy container bị giết vì startup; bước 3 thấy “khởi động lại 0 lần”; bước 4 thấy một Pod mất Ready mà không khởi động lại, rồi khởi động lại khi bị treo.</p></div>
<p><strong>Lời giải bài 1–3 — tự làm xong rồi hãy đọc xuống.</strong></p>
<div class="callout warn">
<p><strong>Bài 1: 20 giây.</strong> Liveness dùng mặc định nên hỏi ở giây 0, 10, 20. Khởi động 20 giây thì lần hỏi thứ ba trúng lúc app vừa nghe cổng: KẾT QUẢ ghi khởi động lại 0 lần. Khởi động 21 giây thì cả ba lần đều hỏng và container bị giết lặp.</p>
<pre><code class="language-bash">node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 20
node chay/k8s-6-1-probe/02-kubelet-sim.mjs chay/k8s-6-1-probe/k8s/api-hong.yaml cham 21</code></pre>
<p>Đây là ranh giới của <em>mô phỏng</em>. Trên cụm thật, thời điểm hỏi không tròn trịa như vậy nên ranh giới có thể lệch.</p>
<p><strong>Bài 2: bị startup giết lặp.</strong> <code>failureThreshold: 6</code> chỉ cho 5 × 6 = 30 giây, ít hơn 45 giây app cần. Trong output có dòng <code>startup hỏng đủ 6 lần -&gt; GIẾT container</code>, lặp lại nhiều lần.</p>
<p><strong>Bài 3: số nhỏ nhất là 10.</strong> Với 10, app đạt ở lần hỏi giây 45 (lần thứ 10). Với 9, lần hỏng thứ chín rơi vào giây 40 và container vẫn bị giết. Không nên dùng đúng 10 vì gần như không còn dư địa: chỉ cần khởi động chậm hơn một chút là vòng lặp bắt đầu.</p>
<table><thead><tr><th><code>failureThreshold</code></th><th>Lần hỏi cuối được phép</th><th>App 45 giây</th></tr></thead><tbody>
<tr><td>6</td><td>giây 25</td><td>Bị giết lặp</td></tr>
<tr><td>9</td><td>giây 40</td><td>Bị giết lặp</td></tr>
<tr><td>10</td><td>giây 45</td><td>Sống, sát ranh giới</td></tr>
<tr><td>24 (bài chọn)</td><td>giây 115</td><td>Sống, còn dư nhiều</td></tr>
</tbody></table>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Probe (phép thăm dò)</span><span class="v">Câu hỏi kubelet hỏi container theo chu kỳ.</span></div>
<div class="kv"><span class="k">Liveness (còn sống)</span><span class="v">Hỏng thì container bị giết và khởi động lại.</span></div>
<div class="kv"><span class="k">Readiness (sẵn sàng)</span><span class="v">Hỏng thì Pod ngừng nhận khách.</span></div>
<div class="kv"><span class="k">Startup (khởi động)</span><span class="v">Chặn hai probe kia cho tới khi app khởi động xong.</span></div>
<div class="kv"><span class="k">failureThreshold (ngưỡng hỏng)</span><span class="v">Số lần hỏng liên tiếp trước khi hành động.</span></div>
<div class="kv"><span class="k">CrashLoopBackOff (sập lặp, đang lùi chờ)</span><span class="v">Trạng thái chờ giữa các lần khởi động lại ngày càng thưa.</span></div>
<div class="kv"><span class="k">EndpointSlice (lát danh sách địa chỉ)</span><span class="v">Ghi IP các Pod sau Service và Pod nào sẵn sàng.</span></div>
<div class="kv"><span class="k">Grace period (thời gian ân hạn)</span><span class="v">Khoảng chờ sau SIGTERM trước khi SIGKILL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Liveness giết, readiness tạm ngắt khách, startup che chở giai đoạn khởi động.</li>
<li>Mặc định: hỏi mỗi 10 giây, timeout 1 giây, hỏng 3 lần liên tiếp thì hành động.</li>
<li>App khởi động lâu hơn cửa sổ của liveness sẽ bị giết lặp mãi; dùng startupProbe.</li>
<li>Liveness không được hỏi thứ mà khởi động lại không chữa được.</li>
<li>Readiness hỏi phụ thuộc chung có thể làm mọi Pod cùng rời Service, nên cân nhắc.</li>
<li>Nghi probe giết Pod thì đọc events trước, đừng chỉ nhìn mã thoát.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle — tài liệu chính thức</span><span class="lc-sub">Probe, restartPolicy, back-off khởi động lại và trạng thái Ready.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Configure Liveness, Readiness and Startup Probes</span><span class="lc-sub">Ví dụ cho từng cách hỏi: exec, httpGet, tcpSocket, grpc.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục bài kể sự cố do người vận hành viết lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Requests, limits and OOMKilled|||6.2 — Request, limit và OOMKilled",
      slug: "k8s-6-2-tai-nguyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Request, limit, ba hạng QoS, bóp CPU, OOMKilled và đuổi Pod: đọc đúng mã 137 trên Kubernetes và chọn số từ phép đo thật.",
      content: `${SL('k8s-06-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Resources</span>
<h2>The request decides where a Pod is placed, the limit decides how it is held back</h2>
<p class="lead">How does the cluster know how much machine your Pod needs, and why does it die with code 137 while the log shows no error? After this lesson you can write <code>requests</code>/<code>limits</code> correctly, read the QoS class, and tell OOMKilled apart from eviction and from CPU throttling.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Operating Systems 12.2</a>: container limits are cgroups (Linux kernel control groups); exceeding the memory ceiling gets you killed with 137; exceeding the CPU ceiling gets you throttled. Heap ceilings for Node and the JVM are in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-5-gioi-han">Operating Systems 8.5</a>. This lesson does not repeat that; it covers what is specific to Kubernetes: the scheduler, QoS, eviction and reading 137 on a cluster.</p></div>
<p>You need: Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster (a Kubernetes cluster running inside Docker on your machine) from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployment (2.1)</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probes (6.1)</a>. All lesson files are in the 📦 section.</p>

<h3>1. The reserved portion and the most you may take</h3>
<p><strong>Analogy:</strong> the kitchen of a restaurant chain. Each kitchen crew <em>reserves portions</em>: "keep 2 meals for us". The manager only places a crew in a branch that still has enough unreserved portions. That is the <strong>request</strong>. Each crew also has a <em>maximum it may take</em>: "no more than 3". That is the <strong>limit</strong>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">requests (reserved amount)</span><span class="v">The number the <strong>scheduler</strong> (the component that picks a node for a Pod) uses for placement.</span></div>
<div class="kv"><span class="k">limits (ceiling)</span><span class="v">The number the Linux kernel on the node enforces while the container runs.</span></div>
<div class="kv"><span class="k">CPU</span><span class="v">A "compressible" resource: with too little you run slower, nothing dies.</span></div>
<div class="kv"><span class="k">memory</span><span class="v">An "incompressible" resource: it cannot be taken back gradually; crossing the ceiling gets you killed.</span></div>
</div>
<p>Both fields are declared <strong>per container</strong>. The Pod's number is the sum of its containers (init containers, which run first and exit, have their own summing rule; not covered here). Kubernetes can also declare resources for the whole Pod; that feature is beta since 1.34, so this lesson uses the common per-container form.</p>

<h3>2. Units: one wrong letter is off by a factor of a billion</h3>
<p>CPU is counted in cores. <code>500m</code> reads "500 millicpu", half a core; the smallest step is <code>1m</code>. Memory is counted in bytes. <code>Mi</code> is 1024×1024 bytes, <code>M</code> is one million bytes. A lowercase <code>m</code> means <em>one thousandth</em>.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/01-don-vi.mjs</code></pre>
<div class="out">CPU: đơn vị là nhân (core); m = một phần nghìn nhân
  1     = 1 nhân
  0.5   = 0.5 nhân
  500m  = 0.5 nhân
  100m  = 0.1 nhân
Bộ nhớ: đơn vị là byte
  128Mi = 134217728 byte
  128M  = 128000000 byte
  1Gi   = 1073741824 byte
  1G    = 1000000000 byte
  400m  = 0.4 byte   &lt;- viết nhầm: chưa tới 1 byte!
1Gi lớn hơn 1G: 70.3 MiB</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>memory: 400m</code> and meaning 400 megabytes.</strong> <code>400m</code> is 0.4 byte. Always write memory with <code>Mi</code> or <code>Gi</code>, and keep <code>m</code> for CPU.</p></div>

<h3>3. The LabFlow API manifest</h3>
<p>This is <code>k8s/labflow-api.yaml</code>. The <code>node:22-alpine</code> image only stands in for the real one: it idles, which is enough to learn placement.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-2
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]
          env:
            - name: NODE_OPTIONS
              value: --max-old-space-size=288
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 384Mi</code></pre>
<p>Line by line: each Pod requests 250m CPU and 256Mi. Memory may not exceed 384Mi. There is no CPU ceiling (see section 7). <code>NODE_OPTIONS</code> caps the heap at 288 MB, 75% of 384, following the method from Operating Systems 8.5.</p>
<p>Three replicas mean the cluster reserves 768Mi, while the ceilings add up to 1152Mi. The sum of <em>limits</em> may exceed the machine (overcommit, promising more than you have). The sum of <em>requests</em> may not.</p>
<p>You can try editing a manifest without a cluster: <code>kubectl set resources --local</code> reads the file, changes the copy in memory and prints it. This is the actual command <code>00-manifest.mjs</code> calls (it keeps only the <code>resources</code> part to print):</p>
<pre><code class="language-bash">kubectl set resources -f chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml --local &#92;
  --limits=cpu=500m,memory=512Mi -o yaml</code></pre>
<p>Note: this command <strong>deliberately uses numbers that differ from the file</strong> so you can see what it can change. It <em>adds</em> a CPU ceiling and <em>changes</em> the memory ceiling, but only in the printed copy:</p>
<table><thead><tr><th>Field</th><th>Original file (unchanged)</th><th>Printed copy</th></tr></thead><tbody>
<tr><td>CPU limit</td><td>none</td><td>500m</td></tr>
<tr><td>memory limit</td><td>384Mi</td><td>512Mi</td></tr>
<tr><td>requests</td><td>250m, 256Mi</td><td>unchanged</td></tr>
<tr><td>288 MB heap compared with the memory limit</td><td>75%</td><td>about 56%</td></tr>
</tbody></table>
<p>So if you change the ceiling for real, revisit <code>--max-old-space-size</code> too. The lesson keeps using the original file: no CPU limit, a 384Mi memory ceiling. Run the program; real output:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/00-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: Namespace/bai-6-2
qos.yaml: Pod/qos-guaranteed
qos.yaml: Pod/qos-chi-co-limit
qos.yaml: Pod/qos-burstable
qos.yaml: Pod/qos-sidecar-quen
qos.yaml: Pod/qos-besteffort
labflow-api.yaml: Deployment/labflow-api
an-ram.yaml: Pod/an-ram
limitrange.yaml: LimitRange/mac-dinh
--- kubectl set resources --local (không cần cụm) ---
limits:
  cpu: 500m
  memory: 512Mi
requests:
  cpu: 250m
  memory: 256Mi</div>
<p>What if you set a limit and no request? Kubernetes copies the limit into the request. A LimitRange (an object that sets namespace defaults) cannot replace a value copied from a limit you declared yourself. You may be reserving more than you think.</p>
<p><strong>This is what a LimitRange looks like</strong> (<code>k8s/limitrange.yaml</code>). It is like a branch rule: "a crew that writes down no portions gets the default portions".</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: bai-6-2
spec:
  limits:
    - type: Container
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      default:
        memory: 256Mi</code></pre>
<ul>
<li><code>defaultRequest</code>: the request filled in for a container that declares neither a request nor a limit for that resource. If a limit is declared and the request is missing, request = the declared limit and <code>defaultRequest</code> is not used. Example with the file above: writing only a 512Mi memory limit gives a memory request of 512Mi, not 128Mi.</li>
<li><code>default</code>: the default <strong>limit</strong> (the field name does not say "limit", easy to misread). Here it is set for memory only, matching the choice of no CPU ceiling.</li>
<li>A container that declares its own values keeps them. But a request larger than the default limit (say request 512Mi and no limit) gets the Pod rejected.</li>
<li>It <strong>only applies to Pods created afterwards</strong>. Running Pods do not change; to apply it, recreate them (for example <code>kubectl rollout restart</code> for a Deployment).</li>
</ul>
<p>A command to try yourself after finishing section 13. Step 4 there deletes the namespace, so create it again first: <code>kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/00-namespace.yaml</code>, then <code>kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/limitrange.yaml</code> (not run in this lesson). Do not apply it before step 1: the <code>qos-besteffort</code> Pod would get values filled in and would no longer be BestEffort.</p>

<h3>4. From manifest to cgroup: where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · API server</span><span class="lz-t">Accept and check</span><span class="lz-d">Admission step: LimitRange fills defaults, ResourceQuota rejects what exceeds the quota. Stored in etcd (the state store).</span></div>
<div class="lz-step"><span class="lz-k">2 · scheduler</span><span class="lz-t">Pick a node by requests</span><span class="lz-d">Drop nodes without room, score the rest. Actual usage is not considered.</span></div>
<div class="lz-step"><span class="lz-k">3 · kubelet</span><span class="lz-t">Derive QoS, call the runtime</span><span class="lz-d">The kubelet (agent on the node) asks the container runtime (software that runs containers) to create them.</span></div>
<div class="lz-step"><span class="lz-k">4 · Linux kernel</span><span class="lz-t">cgroups enforce</span><span class="lz-d">CPU request becomes a weight for sharing under contention; CPU limit becomes a quota; memory limit becomes a hard ceiling.</span></div>
</div>
<p>The scheduler works with <strong>allocatable</strong> (what the node can give to Pods after system reservations). ResourceQuota was covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>.</p>

<h3>5. The scheduler only adds up requests</h3>
<p><code>03-xep-lich.mjs</code> reads <code>k8s/cum.yaml</code> (two nodes with 2 cores and 4Gi each) and the manifest above. It keeps one rule exactly: requests on a node may not exceed allocatable. Scoring is <strong>simplified</strong>; taints, affinity and the maximum Pod count are ignored.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/03-xep-lich.mjs 8</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Management (bộ lập lịch cộng requests)
Mỗi Pod xin cpu 250m, bộ nhớ 256 MiB; cần 8 bản sao
  worker-1: đã xin cpu 700m/2000m, bộ nhớ 2560/4096 MiB
  worker-2: đã xin cpu 1500m/2000m, bộ nhớ 1024/4096 MiB
Pod 1: xếp lên worker-1
Pod 2: xếp lên worker-2
Pod 3: xếp lên worker-1
Pod 4: xếp lên worker-2
Pod 5: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 6: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 7: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 8: Pending (worker-1 thiếu cpu; worker-2 thiếu cpu)
  worker-1: đã xin cpu 1950m/2000m, bộ nhớ 3840/4096 MiB
  worker-2: đã xin cpu 2000m/2000m, bộ nhớ 1536/4096 MiB</div>
<p>Pod 8 stays <strong>Pending</strong> (waiting, not placed). Look at the last line: worker-2 still has plenty of unreserved memory but no CPU left. One missing resource is enough to rule a node out.</p>
<p>The counter-intuitive part: a node can really be idle (CPU near 0%) while a Pod stays Pending, because the room has been <em>reserved</em>. Requests that are too high mean paying for machines that sit empty.</p>
<p><strong>What if</strong> the cluster is exactly full and you ship a new version? A rolling update creates a new Pod first (maxSurge, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>). With no room, the new Pod stays Pending and the rollout stalls. Keep headroom for at least one extra Pod.</p>

<h3>6. Over the CPU ceiling: throttled, not killed</h3>
<p>A CPU limit is a budget per 100 ms period. A 100m limit means 10 ms of running per period, then waiting for the next one. This is <strong>throttling</strong>.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/04-bop-cpu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: cpu limit thành quota mỗi chu kỳ (cgroup v2 cpu.max)
Một request cần 120 ms CPU, 1 luồng, không ai tranh CPU
limit 100m       quota  10ms/100ms -&gt; xong sau  1110 ms, bị bóp 11 chu kỳ
limit 250m       quota  25ms/100ms -&gt; xong sau   420 ms, bị bóp 4 chu kỳ
limit 500m       quota  50ms/100ms -&gt; xong sau   220 ms, bị bóp 2 chu kỳ
limit 1          quota 100ms/100ms -&gt; xong sau   120 ms, bị bóp 0 chu kỳ
limit không đặt  quota 100ms/100ms -&gt; xong sau   120 ms, bị bóp 0 chu kỳ</div>
<p>The same 120 ms of work becomes 1110 ms with a 100m limit. This is an idealised simulation: one thread, and the request starts exactly at a period boundary. Real numbers differ, but the shape holds: <strong>the app is oddly slow while the CPU chart looks low</strong>.</p>
<p>It chains into <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probes</a>: a throttled app answers <code>/livez</code> later than <code>timeoutSeconds</code> and the kubelet kills it. You see restarts, but the cause is CPU.</p>
<p><strong>Where do you see whether a container is throttled?</strong> On a cgroup v2 node, the Linux kernel keeps counters in the <code>cpu.stat</code> file. Replace <code>&lt;pod&gt;</code> and <code>&lt;ns&gt;</code> with your Pod and namespace names:</p>
<pre><code class="language-bash">kubectl exec &lt;pod&gt; -n &lt;ns&gt; -- cat /sys/fs/cgroup/cpu.stat</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> several "name number" lines, including the three in the table below (when the Pod has a CPU limit). Done when: you read it twice, some time apart under load, and can say whether <code>nr_throttled</code> grew. An image without the <code>cat</code> command cannot be inspected this way.</p></div>
<table><thead><tr><th>Line</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>nr_periods</code></td><td>Number of quota periods that have passed while the container had work to run</td></tr>
<tr><td><code>nr_throttled</code></td><td>How many of those periods were throttled (quota used up)</td></tr>
<tr><td><code>throttled_usec</code></td><td>Total time spent forced to wait, in microseconds (1 second = 1,000,000)</td></tr>
</tbody></table>
<p>All three are <strong>cumulative</strong> since the container started, so subtract one reading from the next. Made-up numbers to practise the arithmetic: <code>nr_periods</code> grows by 600 and <code>nr_throttled</code> by 150, so 1 period in every 4 was throttled. A container without a CPU limit has no quota to hit, so <code>nr_throttled</code> does not grow.</p>

<h3>7. Should you set a CPU limit?</h3>
<table><thead><tr><th>Choice</th><th>You gain</th><th>You lose</th></tr></thead><tbody>
<tr><td>With a CPU limit</td><td>Predictable usage; one Pod cannot take all idle CPU; can qualify for Guaranteed</td><td>Throttled even when the node is idle</td></tr>
<tr><td>CPU request only</td><td>Can borrow idle CPU; under contention still gets a share by request</td><td>Speed depends on neighbours; the Pod cannot be Guaranteed</td></tr>
</tbody></table>
<p>No answer is right everywhere. Many teams set the CPU request and drop the CPU limit for latency-sensitive APIs. A company may require limits to split costs. <strong>Always set requests.</strong> For memory, set both.</p>

<h3>8. The three QoS classes</h3>
<p><strong>QoS</strong> (Quality of Service) is not something you declare. Kubernetes derives it from requests/limits, writes it to <code>status.qosClass</code> when the Pod is created, and it stays for the Pod's lifetime.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Guaranteed</span><span class="lz-v"><strong>Every</strong> container has a request and a limit for <strong>both CPU and memory</strong>, above zero, with request equal to limit.</span></div>
<div class="lz-layer"><span class="lz-k">Burstable</span><span class="lz-v">Not Guaranteed, but at least one CPU/memory request or limit exists.</span></div>
<div class="lz-layer"><span class="lz-k">BestEffort</span><span class="lz-v">No container declares CPU or memory.</span></div>
</div>
<p>Five Pods in <code>k8s/qos.yaml</code>, one situation each:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/02-qos.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod QoS Classes, Node-pressure Eviction
Giả định node có 4Gi bộ nhớ
Pod/qos-guaranteed -&gt; Guaranteed
    app       requests cpu=250m mem=128Mi  | limits cpu=250m mem=128Mi  | oom_score_adj=-997
Pod/qos-chi-co-limit -&gt; Guaranteed
    app       requests cpu=100m mem=64Mi   | limits cpu=100m mem=64Mi   | oom_score_adj=-997
Pod/qos-burstable -&gt; Burstable
    app       requests cpu=100m mem=128Mi  | limits cpu=- mem=256Mi     | oom_score_adj=969
Pod/qos-sidecar-quen -&gt; Burstable
    app       requests cpu=100m mem=128Mi  | limits cpu=100m mem=128Mi  | oom_score_adj=969
    log-agent requests cpu=- mem=-         | limits cpu=- mem=-         | oom_score_adj=999
Pod/qos-besteffort -&gt; BestEffort
    app       requests cpu=- mem=-         | limits cpu=- mem=-         | oom_score_adj=1000</div>
<p>Two lines to remember. <code>qos-chi-co-limit</code> (limit only) is still Guaranteed because the request is copied from the limit. <code>qos-sidecar-quen</code> (forgotten sidecar) has a well-declared main container, but the helper container declares nothing: the whole Pod drops to Burstable.</p>
<p><code>oom_score_adj</code> is a number Kubernetes attaches to a process so the kernel knows whom to pick when <em>the whole node</em> runs out of memory. Higher means more likely to be picked.</p>

<h3>9. OOMKilled: crossing your own ceiling</h3>
<p><strong>OOM</strong> means Out Of Memory. A container that uses more than its memory limit is killed by the kernel with SIGKILL (a kill signal that cannot be caught). Enforcement is <em>reactive</em>: the kernel acts when the cgroup hits the ceiling and nothing more can be reclaimed.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Hit the ceiling</span><span class="lz-d">Container memory reaches the memory limit.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Kernel sends SIGKILL</span><span class="lz-d">No chance to write a log or close connections.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kubelet records it</span><span class="lz-d">lastState: reason OOMKilled, exitCode 137.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Restart</span><span class="lz-d">Per restartPolicy, inside the same Pod on the same node. RESTARTS goes up.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Repeat</span><span class="lz-d">Repeated deaths become CrashLoopBackOff: waits of 10s, 20s, 40s… up to 300s.</span></div>
</div>
<p>A restart <strong>does not fix</strong> a limit that is too low or a memory leak. It only buys time. On cgroup v2, by default the kubelet makes an OOM kill the container's whole process group, not just one child process.</p>
<p>What about memory outside the heap? The cgroup ceiling counts everything, including Node Buffers. A RAM-backed <code>emptyDir</code> volume (<code>medium: Memory</code>) also counts as container memory.</p>
<h4>A common Node case: the heap fills before the container ceiling</h4>
<p>Node has <em>two</em> ceilings. The outer one is the container memory limit (384Mi). The inner one is the <strong>V8 heap</strong> (where JavaScript objects live), set with <code>--max-old-space-size</code> (this manifest sets 288). If JavaScript objects fill the heap first, <strong>Node aborts itself</strong>: it prints "JavaScript heap out of memory" and stops with SIGABRT. The Linux kernel kills nothing, so there is no OOMKilled.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Inner ceiling: 288 MB heap</span><span class="lz-v">Hit first (JS objects) → Node aborts itself → reason Error, usually code 134, <strong>with</strong> an error line in the log.</span></div>
<div class="lz-layer"><span class="lz-k">Outer ceiling: 384Mi limit</span><span class="lz-v">Hit first (for example Buffers, which live outside the heap) → kernel sends SIGKILL → reason OOMKilled, code 137, no error line.</span></div>
</div>
<p><code>09-heap.mjs</code> runs real processes with a heap of only 32 MB (measured on the authoring machine, macOS arm64, Node 26.8.1):</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/09-heap.mjs</code></pre>
<div class="out">heap tối đa 32 MB: code=null signal=SIGABRT
stderr: FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
Shell báo mã thoát: 134</div>
<p>134 = 128 + 6 (SIGABRT). On a cluster the code may differ from 134 depending on how Node is started (for example, when Node is process number 1 in the container the kernel treats signals differently); this was not checked on a cluster. The most reliable clue is the "heap out of memory" line in <code>kubectl logs &lt;pod&gt; -n &lt;ns&gt; --previous</code>.</p>
<p><strong>How to fix it:</strong> first look for a leak (an array, Map or cache that only grows) or code that reads a whole large file into memory. If the app really needs more heap, raise <code>--max-old-space-size</code> <em>together with</em> the memory limit, for example 384/512 instead of 288/384 (still 75%). Raising only the limit leaves the heap stopping at 288.</p>

<h3>10. 137 does not mean OOM</h3>
<p>137 = 128 + 9, meaning "ended by signal 9 (SIGKILL)". It does not say <em>who</em> sent it. <code>06-137.mjs</code> runs real processes:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/06-137.mjs</code></pre>
<div class="out">1. tự thoát bình thường              code=0 signal=null
2. lỗi chưa bắt                      code=1 signal=null
3. bị gửi SIGTERM                    code=null signal=SIGTERM
4. bị gửi SIGKILL (không phải OOM)   code=null signal=SIGKILL
Shell báo tiến trình bị kill -9 có mã thoát: 137</div>
<p>Line 4 never ran out of memory, yet from outside it looks exactly like an OOM kill. On a cluster, read the <strong>reason</strong> and the events, not only the code.</p>
<table><thead><tr><th>You see</th><th>Who did it</th><th>How to recognise it</th><th>First fix</th></tr></thead><tbody>
<tr><td>OOMKilled, 137</td><td>Kernel: container over its limit (or the whole node is out)</td><td><code>lastState.terminated.reason</code> is OOMKilled</td><td>Measure memory, hunt leaks, only then raise the limit</td></tr>
<tr><td>Error, 134 (typical)</td><td>Node itself: the V8 heap hit <code>--max-old-space-size</code></td><td><code>logs --previous</code> shows "JavaScript heap out of memory"</td><td>Hunt leaks, or adjust heap and limit together</td></tr>
<tr><td>Error, 137</td><td>kubelet SIGKILL after the grace period, e.g. failed liveness on a hung app</td><td>Events show the failed probe and Killing</td><td>Review probes, CPU, SIGTERM handling</td></tr>
<tr><td>Pod Failed, reason Evicted</td><td>kubelet evicted it because the node is short of a resource</td><td>The message names the scarce resource</td><td>Set correct requests, inspect the node</td></tr>
<tr><td>Pending, FailedScheduling</td><td>Scheduler: no node fits the request</td><td>Events say Insufficient cpu / memory</td><td>Lower the request or add a node</td></tr>
</tbody></table>
<p><strong>A real cuongthai.com story:</strong> on 06 July 2026 two deploy processes raced while recreating the backend container; it died with <code>Exited (137)</code> and left an orphan container. Another time, a build on the VPS itself was killed by the operating system for running out of RAM, also 137. Same number, completely different causes.</p>
<p>And on Kubernetes? A Deployment holds <em>one</em> desired state, so two scripts no longer fight over creating containers. But two pipelines can still overwrite each other's version, and a database migration can still lag behind the image. A limit keeps a memory hog inside its box but creates no extra RAM.</p>
<p>Reading OOM from logs and events is covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs 13.2</a>; the kernel side in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy to a VPS 8.1</a>.</p>

<h3>11. The whole node runs short: eviction</h3>
<p>Sometimes no Pod exceeds its limit, yet together they fill the node. When free memory drops below a threshold (default hard threshold <code>memory.available&lt;100Mi</code>), the kubelet <strong>evicts</strong> Pods to save the node.</p>
<p>Ranking: (1) is the Pod using <em>more than its request</em>; (2) the Pod's Priority; (3) by how much it exceeds. The kubelet does <strong>not</strong> use the QoS class to order evictions, although the outcome often looks that way.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/05-duoi-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction
A. kubelet ĐUỔI Pod khi node cạn bộ nhớ, theo thứ tự:
  1. import-csv       Burstable  request  128 | đang dùng 1500 | vượt  1372 MiB
  2. bao-cao-tam      BestEffort request    0 | đang dùng  200 | vượt   200 MiB
  3. labflow-api      Burstable  request  256 | đang dùng  350 | vượt    94 MiB
  4. postgres         Guaranteed request 1024 | đang dùng  900 | vượt  -124 MiB
  5. worker-thong-bao Burstable  request  512 | đang dùng  300 | vượt  -212 MiB
B. oom_score_adj nếu NHÂN LINUX phải ra tay trước (adj càng cao càng dễ bị chọn; nhân còn tính cả lượng đang dùng):
  bao-cao-tam      1000
  import-csv       969
  labflow-api      938
  worker-thong-bao 875
  postgres         -997</div>
<p><code>import-csv</code> (Burstable) goes before <code>bao-cao-tam</code> (BestEffort) because both exceed their requests and it exceeds by more. Part B is a different path: if memory grows too fast for the kubelet to evict, the kernel kills by itself, and then <code>oom_score_adj</code> has a say.</p>
<p><strong>Do not misread the list above: not all 5 Pods get evicted.</strong> It is only the <em>order of consideration</em>. The kubelet evicts <strong>one Pod at a time</strong> and stops once the node is no longer under memory pressure.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Evict the first Pod</span><span class="lz-d">import-csv, using 1500 MiB, is terminated and that memory is returned.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check the node again</span><span class="lz-d">Is free memory back above the threshold?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">If so, stop</span><span class="lz-d">The other four Pods stay. Only if not is Pod number 2 considered.</span></div>
</div>
<p>A hard-threshold eviction gives <strong>no grace period</strong> and ignores PodDisruptionBudget (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>). Pods managed by a Deployment get a replacement, usually on another node.</p>

<h3>12. Choosing numbers: measure first, guess later</h3>
<p><code>07-do-de-chon-so.mjs</code> starts a real Node server on port 19930, lets another process call it 400 times, and measures RSS (resident memory the process really occupies) and CPU. Measured on the authoring machine (macOS arm64, Node 26.8.1); yours will differ.</p>
<p>20 concurrent callers:</p>
<div class="out">400 request, 20 đồng thời, xong sau 0.55 giây (một lần chạy)
RSS lúc nghỉ 52 MiB | RSS đỉnh 126 MiB | CPU trung bình 0.86 nhân
Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = 128Mi; limit = đỉnh x 1.5 làm tròn = 192Mi</div>
<p>1 caller:</p>
<div class="out">400 request, 1 đồng thời, xong sau 1.22 giây (một lần chạy)
RSS lúc nghỉ 52 MiB | RSS đỉnh 65 MiB | CPU trung bình 0.37 nhân
Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = 96Mi; limit = đỉnh x 1.5 làm tròn = 128Mi</div>
<p>Same app, different concurrency, different numbers. So measuring at a quiet hour and setting a tight limit is a recipe for OOMKilled at peak. "Peak × 1.5" is only <strong>this lesson's starting assumption</strong>, not a Kubernetes standard. A safe routine:</p>
<ol>
<li>Measure under realistic load, long enough to see whether memory keeps climbing.</li>
<li>memory request = <strong>the peak measured under everyday load</strong>, rounded up; memory limit = the peak under the heaviest load you expect, plus headroom.</li>
<li>Watch it on the cluster (<code>kubectl top</code> needs metrics-server, the metrics collector; see <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>) and adjust.</li>
</ol>
<p><strong>Read the suggestion line (Gợi ý) with that same rule:</strong> the program measures only one burst of load, so it uses that peak for both numbers: request = peak rounded up (128Mi in the 20-caller run), limit = peak × 1.5 (192Mi). In real life the two numbers should come from two measurements: a normal day and the busiest moment. Why not use the average for the request? Memory cannot be compressed, and a Pod using more than its request is considered for eviction first (section 11). Using the everyday peak is the cautious choice.</p>
<p><strong>And the CPU request?</strong> Four steps:</p>
<ol>
<li>Measure average CPU per replica under <em>everyday load</em>, over a long enough time.</li>
<li>Convert to millicpu: cores × 1000. For example 0.37 core = 370m; 0.86 core = 860m.</li>
<li>Round up to a starting number, for example 370m → <code>cpu: 400m</code>.</li>
<li>Watch it with <code>kubectl top pod</code> on the cluster and adjust.</li>
</ol>
<p>The 0.86 and 0.37 above are <strong>not</strong> numbers to copy: the callers fire nonstop for about a second, which is not everyday load, and the readings depend on the machine (a core on the authoring machine is not a vCPU on a VPS) and on the load. 400m is only a worked example, assuming the 1-caller run were your normal load. The 250m in the manifest is illustrative too.</p>
<p>Changing resources in a Deployment changes the Pod template, so it triggers a new rollout. Since 1.35, resizing a running Pod <em>in place</em> is stable: the command uses <code>--subresource resize</code>, and it may not change the QoS class.</p>

<h3>13. Step by step on your kind cluster</h3>
<p><strong>Step 1: see the QoS classes.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/00-namespace.yaml
kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/qos.yaml
kubectl get pods -n bai-6-2 -o custom-columns=TEN:.metadata.name,QOS:.status.qosClass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the QOS column of the five Pods matching the output of <code>02-qos.mjs</code>. Done when: two Guaranteed, two Burstable, one BestEffort.</p></div>
<p><strong>Step 2: cause an OOMKilled on purpose.</strong> <code>an-ram</code> keeps 8 MiB more every 200 ms under a 96Mi ceiling.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/an-ram.yaml
kubectl get pod an-ram -n bai-6-2 -w
<span class="tok-comment"># Ctrl+C to leave, then:</span>
kubectl describe pod an-ram -n bai-6-2
kubectl logs an-ram -n bai-6-2 --previous
kubectl get pod an-ram -n bai-6-2 -o jsonpath='{.status.containerStatuses[0].lastState}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> STATUS passing through OOMKilled and then CrashLoopBackOff while RESTARTS grows; describe showing Last State with Reason OOMKilled and Exit Code 137; the previous log stopping midway with no error line. Done when: you can point to both places that record OOMKilled and 137. Then run <code>kubectl delete pod an-ram -n bai-6-2</code>.</p></div>
<p><strong>Step 3: ask for too much.</strong> Request 100 cores for the API.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml
kubectl rollout status deployment/labflow-api -n bai-6-2
kubectl set resources deployment/labflow-api -n bai-6-2 --requests=cpu=100
kubectl get pods -n bai-6-2 -l app=labflow-api
kubectl get events -n bai-6-2 --field-selector reason=FailedScheduling
kubectl rollout undo deployment/labflow-api -n bai-6-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the three old Pods still Running, one new Pod Pending, and a FailedScheduling event mentioning CPU (if your machine has fewer than 100 cores). Done when: after <code>rollout undo</code> no Pod is Pending.</p></div>
<p>A kind caveat: each node is a container and usually reports your whole Docker machine as allocatable. Do not add three nodes up and think you have three times the resources.</p>
<p><strong>Step 4 (extra): resize in place.</strong> Needs a 1.33+ cluster and kubectl 1.32+.</p>
<pre><code class="language-bash">kubectl patch pod qos-burstable -n bai-6-2 --subresource resize &#92;
  --patch '{"spec":{"containers":[{"name":"app","resources":{"limits":{"memory":"300Mi"}}}]}}'
kubectl get pod qos-burstable -n bai-6-2 -o yaml
kubectl delete namespace bai-6-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the memory limit in the YAML becoming 300Mi with QoS still Burstable. Done when: the patch does not increase the Pod's RESTARTS. The last command deletes the whole practice namespace.</p></div>

<h3>14. The attacker's view</h3>
<p>An attacker does not need to own a machine to take a service down. A huge upload that the API reads fully into RAM can push a Pod into OOMKilled; repeat it and every replica dies. A compromised container without limits can be used to mine cryptocurrency on your CPU.</p>
<ul>
<li>Limit body size and concurrent work inside the app, and process files as streams.</li>
<li>Set memory limits; use ResourceQuota and LimitRange per namespace.</li>
<li>Alert on growing RESTARTS or unusual CPU. Limits only <em>contain</em> damage; they do not stop the attacker.</li>
</ul>

<h3>15. What about one VPS, and when do you need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS with 6 GB of RAM. There, memory limits in Compose already provide the "ceiling" part. Requests, placement across machines, QoS and moving work to another node have nothing to do when there is only one machine.</p>
<p>Worth doing now without Kubernetes: cap each service, add the caps up and compare with real RAM, and keep building images elsewhere. Requests/limits pay off when several machines and several teams share resources.</p>

<h3>How companies do it</h3>
<ul>
<li>requests/limits live in manifests in Git and are reviewed like code. Dev and prod differ through overlays (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize, 4.4</a>).</li>
<li>Each namespace has a LimitRange and a ResourceQuota; cost is tracked per namespace.</li>
<li>Deploys go through CI or GitOps; a manual <code>kubectl set resources</code> on production is overwritten by the next sync or creates drift.</li>
<li>OOMKilled runbook: <code>describe</code> and <code>--previous</code> logs → memory graph (steady climb suggests a leak, spikes with load suggest too little headroom) → what changed → raise the limit temporarily <em>and</em> open the root-cause work.</li>
<li>Periodically compare requests with real usage to lower over-reservation.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) "requests vs limits?"</strong> Sample: the scheduler reserves by request; the limit is enforced at run time. <em>Follow-up:</em> why can a Pod be Pending on an idle node? The scheduler adds requests and ignores usage. <strong>Common mistake:</strong> calling the request "the minimum the app will use".</p>
<p><strong>(Intern/fresher) "A Pod is OOMKilled, what do you do?"</strong> Sample: read Last State and the previous log, check the limit, check the memory graph (if the reason is Error and the log says heap out of memory, it is the heap ceiling, section 9). <em>Follow-up:</em> why is there no error in the log? SIGKILL cannot be caught. <strong>Common mistake:</strong> "raise the limit" and stop there.</p>
<p><strong>(1–2 years) "What are the QoS classes, how do you get Guaranteed?"</strong> Sample: every container, both CPU and memory, request equal to limit. <em>Follow-up:</em> why can a sidecar demote the Pod? The condition applies to every container. <strong>Common mistake:</strong> believing Guaranteed is never killed; crossing your own limit still means OOMKilled.</p>
<p><strong>(3+ years) "p99 latency (99% of requests are faster than this) rose but average CPU is low?"</strong> Sample: check throttled periods in cgroup metrics (<code>nr_throttled</code> in <code>cpu.stat</code>, see section 6) and revisit the CPU limit. <em>Follow-up:</em> why does the average hide it? Throttling happens inside each 100 ms period while charts average over much longer. <strong>Common mistake:</strong> only adding replicas.</p>

<h3>📦 Lesson files: copy them</h3>
<p>Put them in <code>chay/k8s-6-2-tai-nguyen/</code>; YAML files go in the <code>k8s/</code> subfolder. <code>labflow-api.yaml</code> is printed in section 3. Run all commands from the folder that contains <code>chay/</code>. The programs print Vietnamese text.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-2</code></pre>
<p><code>k8s/qos.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: qos-guaranteed
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 250m, memory: 128Mi }
        limits: { cpu: 250m, memory: 128Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-chi-co-limit
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        limits: { cpu: 100m, memory: 64Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-burstable
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 100m, memory: 128Mi }
        limits: { memory: 256Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-sidecar-quen
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 100m, memory: 128Mi }
        limits: { cpu: 100m, memory: 128Mi }
    - name: log-agent
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-besteffort
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p><code>k8s/an-ram.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: an-ram
  namespace: bai-6-2
spec:
  restartPolicy: Always
  containers:
    - name: an
      image: node:22-alpine
      command:
        - node
        - -e
        - |
          const giu = [];
          setInterval(() =&gt; {
            giu.push(Buffer.alloc(8 * 1024 * 1024, 1));
            console.log('đang giữ ' + giu.length * 8 + ' MiB');
          }, 200);
      resources:
        requests: { cpu: 50m, memory: 64Mi }
        limits: { memory: 96Mi }</code></pre>
<p><code>k8s/limitrange.yaml</code> is printed in section 3.</p>
<p><code>k8s/cum.yaml</code>:</p>
<pre><code class="language-yaml"># Not a Kubernetes manifest: input data for the simulation (change numbers and rerun)
nodes:
  - name: worker-1
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: postgres, requests: { cpu: 500m, memory: 2Gi } }
      - { name: redis, requests: { cpu: 200m, memory: 512Mi } }
  - name: worker-2
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: web, requests: { cpu: 1500m, memory: 1Gi } }</code></pre>
<p><code>k8s/ap-luc.yaml</code>:</p>
<pre><code class="language-yaml"># Not a Kubernetes manifest: snapshot of a node running out of memory, for the simulation
node: { memory: 4Gi }
pods:
  - { name: postgres, qos: Guaranteed, priority: 0, request: 1Gi, dung: 900Mi }
  - { name: labflow-api, qos: Burstable, priority: 0, request: 256Mi, dung: 350Mi }
  - { name: worker-thong-bao, qos: Burstable, priority: 0, request: 512Mi, dung: 300Mi }
  - { name: bao-cao-tam, qos: BestEffort, priority: 0, request: "0", dung: 200Mi }
  - { name: import-csv, qos: Burstable, priority: 0, request: 128Mi, dung: 1500Mi }</code></pre>
<p><code>don-vi.mjs</code> (shared rules):</p>
<pre><code class="language-javascript">// Turn Kubernetes quantity strings ("250m", "128Mi", "1G") into numbers
const HE_SO = { '': 1, m: 0.001, k: 1e3, M: 1e6, G: 1e9, Ki: 1024, Mi: 1024 ** 2, Gi: 1024 ** 3 };
export function so(chuoi) {
  const m = String(chuoi).match(/^(&#92;d+(?:&#92;.&#92;d+)?)(Ki|Mi|Gi|m|k|M|G|)$/);
  if (!m) throw new Error('không đọc được số lượng: ' + chuoi);
  return Number(m[1]) * HE_SO[m[2]];
}
export const milli = (cpu) =&gt; Math.round(so(cpu) * 1000);
export const mib = (byte) =&gt; Math.round((byte / 1024 ** 2) * 10) / 10;

// a limit without a request: request = limit
export function taiNguyen(container) {
  const r = container.resources ?? {};
  return { requests: { ...r.limits, ...r.requests }, limits: { ...r.limits } };
}

export function qos(pod) {
  const ds = [...(pod.spec.initContainers ?? []), ...pod.spec.containers].map(taiNguyen);
  const coGi = ds.some((c) =&gt; ['cpu', 'memory'].some((k) =&gt; c.requests[k] || c.limits[k]));
  if (!coGi) return 'BestEffort';
  const dungHet = ds.every((c) =&gt; ['cpu', 'memory'].every(
    (k) =&gt; c.limits[k] &amp;&amp; so(c.requests[k]) === so(c.limits[k])));
  return dungHet ? 'Guaranteed' : 'Burstable';
}

// oom_score_adj formula from the Node-pressure Eviction page
export function oomScoreAdj(hang, requestByte, nodeByte) {
  if (hang === 'Guaranteed') return -997;
  if (hang === 'BestEffort') return 1000;
  return Math.min(Math.max(2, 1000 - Math.floor((1000 * requestByte) / nodeByte)), 999);
}</code></pre>
<p><code>00-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-6-2-tai-nguyen/k8s/';
for (const t of ['00-namespace.yaml', 'qos.yaml', 'labflow-api.yaml', 'an-ram.yaml', 'limitrange.yaml']) {
  for (const d of yaml.loadAll(fs.readFileSync(dir + t, 'utf8'))) console.log(t + ': ' + d.kind + '/' + d.metadata.name);
}
console.log('--- kubectl set resources --local (không cần cụm) ---');
const ra = execFileSync('kubectl', ['set', 'resources', '-f', dir + 'labflow-api.yaml', '--local',
  '--limits=cpu=500m,memory=512Mi', '-o', 'yaml'], { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });
console.log(yaml.dump(yaml.load(ra).spec.template.spec.containers[0].resources).trim());</code></pre>
<p><code>01-don-vi.mjs</code>:</p>
<pre><code class="language-javascript">import { so, mib } from './don-vi.mjs';

console.log('CPU: đơn vị là nhân (core); m = một phần nghìn nhân');
for (const s of ['1', '0.5', '500m', '100m']) console.log('  ' + s.padEnd(6) + '= ' + so(s) + ' nhân');
console.log('Bộ nhớ: đơn vị là byte');
for (const s of ['128Mi', '128M', '1Gi', '1G', '400m']) {
  console.log('  ' + s.padEnd(6) + '= ' + so(s) + ' byte' + (s === '400m' ? '   &lt;- viết nhầm: chưa tới 1 byte!' : ''));
}
console.log('1Gi lớn hơn 1G: ' + mib(so('1Gi') - so('1G')) + ' MiB');</code></pre>
<p><code>02-qos.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { qos, taiNguyen, so, oomScoreAdj } from './don-vi.mjs';

const tep = process.argv[2] ?? new URL('k8s/qos.yaml', import.meta.url);
const NODE = so('4Gi'); // assume the node has 4Gi of memory
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod QoS Classes, Node-pressure Eviction');
console.log('Giả định node có 4Gi bộ nhớ');
for (const pod of yaml.loadAll(fs.readFileSync(tep, 'utf8'))) {
  const hang = qos(pod);
  console.log(pod.kind + '/' + pod.metadata.name + ' -&gt; ' + hang);
  for (const c of pod.spec.containers) {
    const { requests: r, limits: l } = taiNguyen(c);
    const chu = (o) =&gt; 'cpu=' + (o.cpu ?? '-') + ' mem=' + (o.memory ?? '-');
    console.log('    ' + c.name.padEnd(10) + 'requests ' + chu(r).padEnd(20) + '| limits ' + chu(l).padEnd(20)
      + '| oom_score_adj=' + oomScoreAdj(hang, r.memory ? so(r.memory) : 0, NODE));
  }
}</code></pre>
<p><code>03-xep-lich.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { so, milli, mib, taiNguyen } from './don-vi.mjs';

const doc = (t) =&gt; fs.readFileSync(new URL('k8s/' + t, import.meta.url), 'utf8');
const cum = yaml.load(doc('cum.yaml'));
const dep = yaml.load(doc('labflow-api.yaml'));
const banSao = Number(process.argv[2] ?? dep.spec.replicas);
const xin = { cpu: 0, mem: 0 };
for (const c of dep.spec.template.spec.containers) {
  const { requests } = taiNguyen(c);
  xin.cpu += milli(requests.cpu ?? '0');
  xin.mem += so(requests.memory ?? '0');
}
const nodes = cum.nodes.map((n) =&gt; ({
  name: n.name, maxCpu: milli(n.allocatable.cpu), maxMem: so(n.allocatable.memory),
  cpu: n.dangChay.reduce((t, p) =&gt; t + milli(p.requests.cpu), 0),
  mem: n.dangChay.reduce((t, p) =&gt; t + so(p.requests.memory), 0),
}));
const bang = () =&gt; nodes.forEach((n) =&gt; console.log('  ' + n.name + ': đã xin cpu ' + n.cpu + 'm/' + n.maxCpu
  + 'm, bộ nhớ ' + mib(n.mem) + '/' + mib(n.maxMem) + ' MiB'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Management (bộ lập lịch cộng requests)');
console.log('Mỗi Pod xin cpu ' + xin.cpu + 'm, bộ nhớ ' + mib(xin.mem) + ' MiB; cần ' + banSao + ' bản sao');
bang();
for (let i = 1; i &lt;= banSao; i++) {
  const lyDo = [];
  const du = nodes.filter((n) =&gt; {
    const thieu = [n.cpu + xin.cpu &gt; n.maxCpu &amp;&amp; 'cpu', n.mem + xin.mem &gt; n.maxMem &amp;&amp; 'memory'].filter(Boolean);
    if (thieu.length) lyDo.push(n.name + ' thiếu ' + thieu.join(' và '));
    return !thieu.length;
  });
  if (!du.length) { console.log('Pod ' + i + ': Pending (' + lyDo.join('; ') + ')'); continue; }
  // simplified scoring: pick the node with the largest free ratio
  const trong = (n) =&gt; (1 - n.cpu / n.maxCpu) + (1 - n.mem / n.maxMem);
  const n = du.sort((a, b) =&gt; trong(b) - trong(a))[0];
  n.cpu += xin.cpu; n.mem += xin.mem;
  console.log('Pod ' + i + ': xếp lên ' + n.name + (lyDo.length ? ' (' + lyDo.join('; ') + ')' : ''));
}
bang();</code></pre>
<p><code>04-bop-cpu.mjs</code>:</p>
<pre><code class="language-javascript">// CPU quota simulation: in each 100 ms period, run at most (limit x 100) ms
import { milli } from './don-vi.mjs';

const CHU_KY = 100;
const CAN_MS = Number(process.argv[2] ?? 120); // one request needs 120 ms of CPU on 1 thread
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: cpu limit thành quota mỗi chu kỳ (cgroup v2 cpu.max)');
console.log('Một request cần ' + CAN_MS + ' ms CPU, 1 luồng, không ai tranh CPU');
for (const limit of ['100m', '250m', '500m', '1', null]) {
  const quota = limit ? (milli(limit) * CHU_KY) / 1000 : CHU_KY;
  let con = CAN_MS, t = 0, bop = 0;
  while (con &gt; 0) {
    const chay = Math.min(con, quota, CHU_KY);
    con -= chay;
    if (con &lt;= 0) { t += chay; break; }
    if (quota &lt; CHU_KY) bop++;
    t += CHU_KY;
  }
  console.log('limit ' + (limit ?? 'không đặt').padEnd(10) + ' quota ' + String(quota).padStart(3) + 'ms/100ms -&gt; xong sau '
    + String(t).padStart(5) + ' ms, bị bóp ' + bop + ' chu kỳ');
}</code></pre>
<p><code>05-duoi-pod.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { so, mib, oomScoreAdj } from './don-vi.mjs';

const d = yaml.load(fs.readFileSync(new URL('k8s/ap-luc.yaml', import.meta.url), 'utf8'));
const ds = d.pods.map((p) =&gt; ({ ...p, vuot: so(p.dung) - so(p.request) }));
// eviction order: (1) usage above request?  (2) lower priority first  (3) larger excess first
ds.sort((a, b) =&gt; (b.vuot &gt; 0) - (a.vuot &gt; 0) || a.priority - b.priority || b.vuot - a.vuot);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction');
console.log('A. kubelet ĐUỔI Pod khi node cạn bộ nhớ, theo thứ tự:');
ds.forEach((p, i) =&gt; console.log('  ' + (i + 1) + '. ' + p.name.padEnd(17) + p.qos.padEnd(11) + 'request ' + String(mib(so(p.request))).padStart(4)
  + ' | đang dùng ' + String(mib(so(p.dung))).padStart(4) + ' | vượt ' + String(mib(p.vuot)).padStart(5) + ' MiB'));
console.log('B. oom_score_adj nếu NHÂN LINUX phải ra tay trước (adj càng cao càng dễ bị chọn; nhân còn tính cả lượng đang dùng):');
[...d.pods].map((p) =&gt; [p.name, oomScoreAdj(p.qos, so(p.request), so(d.node.memory))])
  .sort((a, b) =&gt; b[1] - a[1]).forEach(([n, s]) =&gt; console.log('  ' + n.padEnd(17) + s));</code></pre>
<p><code>06-137.mjs</code>:</p>
<pre><code class="language-javascript">// REAL processes: whoever sends SIGKILL, the parent only sees "SIGKILL"
import { spawn, execFileSync } from 'node:child_process';

const chay = (ten, ma, sau) =&gt; new Promise((xong) =&gt; {
  const con = spawn(process.execPath, ['-e', ma], { stdio: 'ignore' });
  const chot = setTimeout(() =&gt; con.kill('SIGKILL'), 10000);
  if (sau) setTimeout(() =&gt; con.kill(sau), 500);
  con.on('exit', (code, signal) =&gt; { clearTimeout(chot); console.log(ten.padEnd(37) + 'code=' + code + ' signal=' + signal); xong(); });
});

await chay('1. tự thoát bình thường', 'process.exit(0)');
await chay('2. lỗi chưa bắt', 'throw new Error("x")');
await chay('3. bị gửi SIGTERM', 'setInterval(() =&gt; {}, 1000)', 'SIGTERM');
await chay('4. bị gửi SIGKILL (không phải OOM)', 'setInterval(() =&gt; {}, 1000)', 'SIGKILL');
const ma = execFileSync('bash', ['-c', 'sleep 5 &amp; kill -9 $!; wait $! 2&gt;/dev/null; echo $?'], { encoding: 'utf8' }).trim();
console.log('Shell báo tiến trình bị kill -9 có mã thoát: ' + ma);</code></pre>
<p><code>07-do-de-chon-so.mjs</code>:</p>
<pre><code class="language-javascript">// REAL measurement of a small Node server under load, then a starting request/limit
import http from 'node:http';
import { spawn } from 'node:child_process';

const PORT = 19930;
const DONG_THOI = Number(process.argv[2] ?? 20);
const TONG = 400;
const MiB = (b) =&gt; Math.ceil(b / 1024 / 1024);
const server = http.createServer((req, res) =&gt; {
  // fake /api/bookings: build 2000 rows and turn them into JSON
  const ds = Array.from({ length: 2000 }, (_, i) =&gt; ({ id: i, phong: 'Lab ' + (i % 12), ghiChu: 'x'.repeat(80) }));
  res.end(JSON.stringify(ds));
});
const chot = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
  const nghi = process.memoryUsage.rss();
  let dinh = nghi;
  const lay = setInterval(() =&gt; { dinh = Math.max(dinh, process.memoryUsage.rss()); }, 10);
  // the caller runs in ANOTHER PROCESS so the numbers belong to the server only
  const khach = 'let g = 0; Promise.all(Array.from({ length: ' + DONG_THOI + ' }, async () =&gt; { while (g &lt; ' + TONG
    + ') { g++; await (await fetch("http://127.0.0.1:' + PORT + '")).arrayBuffer(); } }))';
  const cpu0 = process.cpuUsage(), t0 = performance.now();
  const ma = await new Promise((r) =&gt; spawn(process.execPath, ['-e', khach], { stdio: 'inherit' }).on('exit', r));
  if (ma !== 0) throw new Error('người gọi lỗi, mã ' + ma);
  const giay = (performance.now() - t0) / 1000, c = process.cpuUsage(cpu0);
  clearInterval(lay);
  const nhan = (c.user + c.system) / 1e6 / giay;
  console.log(TONG + ' request, ' + DONG_THOI + ' đồng thời, xong sau ' + giay.toFixed(2) + ' giây (một lần chạy)');
  console.log('RSS lúc nghỉ ' + MiB(nghi) + ' MiB | RSS đỉnh ' + MiB(dinh) + ' MiB | CPU trung bình ' + nhan.toFixed(2) + ' nhân');
  const tron = (m) =&gt; Math.ceil(m / 32) * 32;
  console.log('Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = ' + tron(MiB(dinh))
    + 'Mi; limit = đỉnh x 1.5 làm tròn = ' + tron(MiB(dinh) * 1.5) + 'Mi');
} finally {
  clearTimeout(chot);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><code>09-heap.mjs</code>:</p>
<pre><code class="language-javascript">// REAL process: when the V8 heap fills up Node aborts itself, nobody kills it from outside
import { spawnSync } from 'node:child_process';

const an = 'const giu = []; for (;;) giu.push(new Array(10000).fill({}));';
const r = spawnSync(process.execPath, ['--max-old-space-size=32', '-e', an], { encoding: 'utf8', timeout: 15000 });
console.log('heap tối đa 32 MB: code=' + r.status + ' signal=' + r.signal);
const dong = r.stderr.split('&#92;n').find((d) =&gt; d.includes('heap out of memory'));
console.log('stderr: ' + dong);
// the shell turns "died from signal N" into code 128 + N
const sh = spawnSync('bash', ['-c', '"$0" --max-old-space-size=32 -e "$1" 2&gt;/dev/null; echo $?', process.execPath, an], { encoding: 'utf8', timeout: 15000 });
console.log('Shell báo mã thoát: ' + sh.stdout.trim());</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>k8s/qos.yaml</code>, make <code>qos-sidecar-quen</code> Guaranteed. Predict first, run <code>02-qos.mjs</code>, then restore the file.</li>
<li>Run <code>03-xep-lich.mjs 8</code>. Change just one number in <code>k8s/labflow-api.yaml</code> so all 8 Pods are placed, then restore it.</li>
<li>Run <code>04-bop-cpu.mjs 40</code>. Explain why the 500m limit no longer throttles.</li>
<li>On kind, do step 2 of section 13.</li>
</ol><p><strong>Done when:</strong> in step 1 that Pod's first line says <code>-&gt; Guaranteed</code>; in step 2 no Pending line remains; in step 3 you can say the per-period quota is larger than the work; in step 4 you can read Reason and Exit Code.</p></div>
<p><strong>Solutions — try first, then read.</strong></p>
<div class="callout warn">
<p><strong>Task 1:</strong> give <code>log-agent</code>: <code>resources: { limits: { cpu: 50m, memory: 32Mi } }</code>. The request is copied from the limit, so both containers qualify.</p>
<p><strong>Task 2:</strong> change the CPU request from 250m to 100m. All 8 Pods are placed; worker-2 reaches 1900m/2000m reserved.</p>
<p><strong>Task 3:</strong> a 500m limit gives 50 ms per period and the work needs only 40 ms, so it finishes in the first period.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Request</span><span class="v">Amount the scheduler reserves.</span></div>
<div class="kv"><span class="k">Limit</span><span class="v">Maximum a container may use.</span></div>
<div class="kv"><span class="k">Allocatable</span><span class="v">Node resources available to Pods.</span></div>
<div class="kv"><span class="k">Throttling</span><span class="v">Waiting for the next period after the quota is spent.</span></div>
<div class="kv"><span class="k">QoS class</span><span class="v">Guaranteed, Burstable or BestEffort, derived from requests/limits.</span></div>
<div class="kv"><span class="k">OOMKilled</span><span class="v">Termination reason when the kernel kills a container over memory.</span></div>
<div class="kv"><span class="k">Eviction</span><span class="v">The kubelet ends a Pod to save a node short of resources.</span></div>
<div class="kv"><span class="k">Overcommit</span><span class="v">Limits adding up to more than the real resources.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The scheduler places by request; the Linux kernel enforces limits at run time.</li>
<li>Over the CPU ceiling you are throttled; over the memory ceiling you are killed.</li>
<li>Guaranteed requires every container to have request equal to limit for CPU and memory.</li>
<li>137 only says "SIGKILL"; the reason and events tell you why.</li>
<li>When a node runs short, the kubelet evicts Pods over their requests first, by priority and excess.</li>
<li>Measure under load before choosing numbers, and keep room for one extra Pod during rollouts.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Units, requests, limits and how they are applied.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">Exact criteria for the three QoS classes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Eviction thresholds, ranking and oom_score_adj.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Resize CPU and Memory Resources</span><span class="lc-sub">In-place resize and its restrictions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Tài nguyên</span>
<h2>request quyết định Pod được xếp vào đâu, limit quyết định Pod bị chặn thế nào</h2>
<p class="lead">Cụm làm sao biết Pod của bạn cần bao nhiêu máy, và vì sao nó chết với mã 137 mà log không báo lỗi gì? Học xong, bạn viết đúng <code>requests</code>/<code>limits</code>, đọc được hạng QoS, phân biệt OOMKilled với bị đuổi (Evicted) và bị bóp CPU.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Hệ điều hành 12.2</a>: giới hạn của container là cgroup (nhóm điều khiển của nhân Linux); vượt trần bộ nhớ thì bị giết, mã 137; vượt trần CPU thì bị hãm. Chọn trần heap cho Node và JVM đã có ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-5-gioi-han">Hệ điều hành 8.5</a>. Bài này không dạy lại, mà đi vào phần riêng của Kubernetes: bộ lập lịch, QoS, đuổi Pod và cách đọc 137 trên cụm.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind (cụm Kubernetes chạy trong Docker trên máy bạn) dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployment (2.1)</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probe (6.1)</a>. Mọi tệp của bài nằm ở mục 📦.</p>

<h3>1. Suất đăng ký và mức tối đa được ăn</h3>
<p><strong>Liên tưởng:</strong> bếp ăn của chuỗi quán. Mỗi tổ bếp <em>đăng ký suất</em>: "chừa cho tôi 2 phần cơm". Quản lý chỉ xếp tổ vào chi nhánh còn đủ suất chưa ai đăng ký. Đó là <strong>request</strong> (lượng xin giữ chỗ). Mỗi tổ còn có <em>mức tối đa được lấy</em>: "không quá 3 phần". Đó là <strong>limit</strong> (trần).</p>
<div class="kv-grid">
<div class="kv"><span class="k">requests (suất đăng ký)</span><span class="v">Số mà <strong>scheduler</strong> (bộ lập lịch, thành phần chọn node cho Pod) dùng để xếp chỗ.</span></div>
<div class="kv"><span class="k">limits (mức trần)</span><span class="v">Số mà nhân Linux trên node cưỡng chế khi container đang chạy.</span></div>
<div class="kv"><span class="k">CPU (bộ xử lý)</span><span class="v">Tài nguyên "nén được": thiếu thì chạy chậm lại, không ai chết.</span></div>
<div class="kv"><span class="k">memory (bộ nhớ)</span><span class="v">Tài nguyên "không nén được": đã cấp thì không rút từ từ được, vượt trần là bị giết.</span></div>
</div>
<p>Hai trường này khai <strong>theo từng container</strong>. Con số của Pod là tổng các container trong nó (init container, container chạy trước rồi thoát, có luật cộng riêng; bài này không đi vào). Kubernetes còn cho khai ở cấp cả Pod; tính năng đó đang ở mức beta từ bản 1.34, nên bài dùng cách phổ biến là cấp container.</p>

<h3>2. Đơn vị: viết sai một chữ là sai cả tỉ lần</h3>
<p>CPU tính bằng nhân (core). <code>500m</code> đọc là "500 millicpu", tức nửa nhân; nhỏ nhất là <code>1m</code>. Bộ nhớ tính bằng byte. <code>Mi</code> là 1024×1024 byte, <code>M</code> là một triệu byte. Chữ <code>m</code> thường nghĩa là <em>phần nghìn</em>.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/01-don-vi.mjs</code></pre>
<div class="out">CPU: đơn vị là nhân (core); m = một phần nghìn nhân
  1     = 1 nhân
  0.5   = 0.5 nhân
  500m  = 0.5 nhân
  100m  = 0.1 nhân
Bộ nhớ: đơn vị là byte
  128Mi = 134217728 byte
  128M  = 128000000 byte
  1Gi   = 1073741824 byte
  1G    = 1000000000 byte
  400m  = 0.4 byte   &lt;- viết nhầm: chưa tới 1 byte!
1Gi lớn hơn 1G: 70.3 MiB</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>memory: 400m</code> vì tưởng là 400 megabyte.</strong> <code>400m</code> là 0,4 byte. Luôn viết bộ nhớ bằng <code>Mi</code> hoặc <code>Gi</code>, và chữ <code>m</code> chỉ dùng cho CPU.</p></div>

<h3>3. Manifest của LabFlow API</h3>
<p>Đây là <code>k8s/labflow-api.yaml</code>. Ảnh <code>node:22-alpine</code> chỉ đứng thay cho ảnh thật: nó ngủ chờ, đủ để học cách xếp chỗ.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-2
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]
          env:
            - name: NODE_OPTIONS
              value: --max-old-space-size=288
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 384Mi</code></pre>
<p>Đọc từng dòng: mỗi Pod xin 250m CPU và 256Mi. Bộ nhớ không được vượt 384Mi. Không có trần CPU (lý do ở mục 7). <code>NODE_OPTIONS</code> đặt trần heap 288 MB, bằng 75% của 384, theo cách tính đã học ở Hệ điều hành 8.5.</p>
<p>Ba bản sao nghĩa là cụm phải giữ chỗ 768Mi, nhưng tổng trần là 1152Mi. Tổng <em>limit</em> được phép lớn hơn máy (overcommit, hứa nhiều hơn mình có). Tổng <em>request</em> thì không.</p>
<p>Không có cụm vẫn thử sửa được manifest: <code>kubectl set resources --local</code> đọc tệp, đổi bản trong bộ nhớ rồi in ra. Đây là lệnh thật mà <code>00-manifest.mjs</code> gọi (nó chỉ giữ lại phần <code>resources</code> để in):</p>
<pre><code class="language-bash">kubectl set resources -f chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml --local &#92;
  --limits=cpu=500m,memory=512Mi -o yaml</code></pre>
<p>Chú ý: lệnh này <strong>cố ý đặt số khác tệp gốc</strong> để bạn thấy nó đổi được gì. Nó <em>thêm</em> trần CPU và <em>đổi</em> trần bộ nhớ, nhưng chỉ trong bản in ra:</p>
<table><thead><tr><th>Trường</th><th>Tệp gốc (giữ nguyên)</th><th>Bản in ra</th></tr></thead><tbody>
<tr><td>CPU limit</td><td>không có</td><td>500m</td></tr>
<tr><td>memory limit</td><td>384Mi</td><td>512Mi</td></tr>
<tr><td>requests</td><td>250m, 256Mi</td><td>không đổi</td></tr>
<tr><td>Heap 288 MB so với memory limit</td><td>75%</td><td>khoảng 56%</td></tr>
</tbody></table>
<p>Nghĩa là nếu đổi trần thật, bạn phải xem lại cả <code>--max-old-space-size</code>. Bài vẫn dùng tệp gốc: không có CPU limit, trần bộ nhớ 384Mi. Chạy chương trình, output thật:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/00-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: Namespace/bai-6-2
qos.yaml: Pod/qos-guaranteed
qos.yaml: Pod/qos-chi-co-limit
qos.yaml: Pod/qos-burstable
qos.yaml: Pod/qos-sidecar-quen
qos.yaml: Pod/qos-besteffort
labflow-api.yaml: Deployment/labflow-api
an-ram.yaml: Pod/an-ram
limitrange.yaml: LimitRange/mac-dinh
--- kubectl set resources --local (không cần cụm) ---
limits:
  cpu: 500m
  memory: 512Mi
requests:
  cpu: 250m
  memory: 256Mi</div>
<p>Chỉ khai limit mà không khai request thì sao? Kubernetes chép limit sang làm request. LimitRange (đối tượng đặt giá trị mặc định cho namespace) không thay được số chép từ limit do bạn tự khai. Bạn có thể đang giữ chỗ nhiều hơn mình tưởng.</p>
<p><strong>LimitRange trông thế này</strong> (<code>k8s/limitrange.yaml</code>). Nó giống quy định của chi nhánh: "tổ nào không ghi suất thì tính suất mặc định".</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: bai-6-2
spec:
  limits:
    - type: Container
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      default:
        memory: 256Mi</code></pre>
<ul>
<li><code>defaultRequest</code>: request điền cho container không khai cả request lẫn limit của tài nguyên đó. Nếu đã khai limit mà thiếu request thì request = limit đã khai, <code>defaultRequest</code> không được dùng. Ví dụ với tệp trên: chỉ ghi limit memory 512Mi thì request memory là 512Mi, không phải 128Mi.</li>
<li><code>default</code>: <strong>limit</strong> mặc định (tên trường không có chữ "limit", dễ nhầm). Ở đây chỉ đặt cho bộ nhớ, đúng với cách chọn không đặt trần CPU.</li>
<li>Container đã tự khai thì giữ số của nó. Nhưng khai request lớn hơn limit mặc định (ví dụ request 512Mi, không ghi limit) thì Pod bị từ chối.</li>
<li>Nó <strong>chỉ áp cho Pod tạo sau đó</strong>. Pod đang chạy không đổi; muốn áp thì phải tạo lại Pod (ví dụ <code>kubectl rollout restart</code> cho Deployment).</li>
</ul>
<p>Lệnh cho bạn tự thử sau khi làm xong mục 13. Bước 4 ở đó đã xoá namespace, nên tạo lại trước: <code>kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/00-namespace.yaml</code>, rồi <code>kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/limitrange.yaml</code> (chưa chạy trong bài). Đừng áp trước bước 1: Pod <code>qos-besteffort</code> sẽ được điền số và không còn là BestEffort.</p>

<h3>4. Từ manifest tới cgroup: bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · API server</span><span class="lz-t">Nhận và kiểm</span><span class="lz-d">Bước admission (kiểm soát nhận): LimitRange điền mặc định, ResourceQuota chặn nếu vượt hạn mức. Lưu vào etcd (kho trạng thái).</span></div>
<div class="lz-step"><span class="lz-k">2 · scheduler</span><span class="lz-t">Chọn node bằng requests</span><span class="lz-d">Loại node không đủ chỗ, chấm điểm node còn lại. Không nhìn mức dùng thật.</span></div>
<div class="lz-step"><span class="lz-k">3 · kubelet</span><span class="lz-t">Tính QoS, gọi runtime</span><span class="lz-d">kubelet (tác nhân trên node) nhờ container runtime (phần mềm chạy container) tạo container.</span></div>
<div class="lz-step"><span class="lz-k">4 · nhân Linux</span><span class="lz-t">cgroup cưỡng chế</span><span class="lz-d">CPU request thành trọng số chia CPU khi tranh nhau; CPU limit thành quota; memory limit thành trần cứng.</span></div>
</div>
<p>Scheduler tính trên <strong>allocatable</strong> (phần node dành được cho Pod, sau khi trừ phần giữ cho hệ thống). ResourceQuota đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>.</p>

<h3>5. Scheduler chỉ cộng request</h3>
<p><code>03-xep-lich.mjs</code> đọc <code>k8s/cum.yaml</code> (hai node, mỗi node 2 nhân và 4Gi) cùng manifest ở trên. Nó giữ đúng một luật: tổng request trên node không được vượt allocatable. Cách chấm điểm được <strong>giản lược</strong>; taint, affinity và số Pod tối đa bị bỏ qua.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/03-xep-lich.mjs 8</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Management (bộ lập lịch cộng requests)
Mỗi Pod xin cpu 250m, bộ nhớ 256 MiB; cần 8 bản sao
  worker-1: đã xin cpu 700m/2000m, bộ nhớ 2560/4096 MiB
  worker-2: đã xin cpu 1500m/2000m, bộ nhớ 1024/4096 MiB
Pod 1: xếp lên worker-1
Pod 2: xếp lên worker-2
Pod 3: xếp lên worker-1
Pod 4: xếp lên worker-2
Pod 5: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 6: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 7: xếp lên worker-1 (worker-2 thiếu cpu)
Pod 8: Pending (worker-1 thiếu cpu; worker-2 thiếu cpu)
  worker-1: đã xin cpu 1950m/2000m, bộ nhớ 3840/4096 MiB
  worker-2: đã xin cpu 2000m/2000m, bộ nhớ 1536/4096 MiB</div>
<p>Pod 8 nằm <strong>Pending</strong> (chờ, chưa được xếp). Nhìn kỹ dòng cuối: worker-2 còn rất nhiều bộ nhớ chưa ai xin, nhưng hết CPU. Chỉ cần một loại thiếu là node bị loại.</p>
<p>Điều ngược trực giác: node có thể đang rảnh thật (CPU gần 0%) mà Pod vẫn Pending, vì chỗ đã bị <em>xin</em> hết. Request quá cao là tiền mua máy rồi để không.</p>
<p><strong>Nếu… thì sao</strong> cả cụm vừa khít rồi bạn cập nhật bản mới? Rolling update tạo thêm Pod mới trước (maxSurge, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>). Không còn chỗ thì Pod mới nằm Pending và rollout đứng. Hãy chừa dư địa cho ít nhất một Pod thêm.</p>

<h3>6. CPU vượt trần: bị bóp, không chết</h3>
<p>CPU limit là ngân sách theo chu kỳ 100 ms. Limit 100m nghĩa là mỗi chu kỳ chỉ được chạy 10 ms, rồi đứng chờ chu kỳ sau. Gọi là <strong>throttling</strong> (bóp, hãm tốc).</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/04-bop-cpu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: cpu limit thành quota mỗi chu kỳ (cgroup v2 cpu.max)
Một request cần 120 ms CPU, 1 luồng, không ai tranh CPU
limit 100m       quota  10ms/100ms -&gt; xong sau  1110 ms, bị bóp 11 chu kỳ
limit 250m       quota  25ms/100ms -&gt; xong sau   420 ms, bị bóp 4 chu kỳ
limit 500m       quota  50ms/100ms -&gt; xong sau   220 ms, bị bóp 2 chu kỳ
limit 1          quota 100ms/100ms -&gt; xong sau   120 ms, bị bóp 0 chu kỳ
limit không đặt  quota 100ms/100ms -&gt; xong sau   120 ms, bị bóp 0 chu kỳ</div>
<p>Cùng 120 ms công việc, limit 100m biến thành 1110 ms. Đây là mô phỏng lý tưởng: một luồng, request bắt đầu đúng đầu chu kỳ. Số thật sẽ khác, nhưng hình dạng giữ nguyên: <strong>app chậm bất thường trong khi biểu đồ CPU trông thấp</strong>.</p>
<p>Hậu quả dây chuyền với <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probe</a>: app bị bóp trả lời <code>/livez</code> quá <code>timeoutSeconds</code>, kubelet giết nó. Bạn thấy khởi động lại, nhưng gốc là CPU.</p>
<p><strong>Xem container có bị bóp không, ở đâu?</strong> Trên node dùng cgroup v2, nhân Linux ghi bộ đếm vào tệp <code>cpu.stat</code>. Thay <code>&lt;pod&gt;</code> và <code>&lt;ns&gt;</code> bằng tên Pod và namespace của bạn:</p>
<pre><code class="language-bash">kubectl exec &lt;pod&gt; -n &lt;ns&gt; -- cat /sys/fs/cgroup/cpu.stat</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nhiều dòng dạng "tên số", trong đó có ba dòng ở bảng dưới (khi Pod có CPU limit). Đạt khi: bạn đọc hai lần, cách nhau một lúc có tải, và nói được <code>nr_throttled</code> có tăng không. Ảnh không có lệnh <code>cat</code> thì cách này không dùng được.</p></div>
<table><thead><tr><th>Dòng</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>nr_periods</code></td><td>Số chu kỳ quota đã trôi qua mà container có việc chạy</td></tr>
<tr><td><code>nr_throttled</code></td><td>Trong số đó, bao nhiêu chu kỳ bị bóp (tiêu hết quota)</td></tr>
<tr><td><code>throttled_usec</code></td><td>Tổng thời gian bị bắt chờ, tính bằng micro giây (1 giây = 1.000.000)</td></tr>
</tbody></table>
<p>Ba số này <strong>cộng dồn</strong> từ lúc container khởi động, nên hãy lấy hiệu của hai lần đọc. Ví dụ bịa số để tập tính: <code>nr_periods</code> tăng 600, <code>nr_throttled</code> tăng 150, nghĩa là cứ 4 chu kỳ có 1 chu kỳ bị bóp. Container không có CPU limit thì không có quota để bóp, nên <code>nr_throttled</code> không tăng.</p>

<h3>7. Có nên đặt CPU limit không?</h3>
<table><thead><tr><th>Chọn</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Có CPU limit</td><td>Mức dùng dễ đoán; một Pod không chiếm hết CPU rảnh; đủ điều kiện Guaranteed</td><td>Bị bóp cả khi node đang rảnh</td></tr>
<tr><td>Chỉ CPU request</td><td>Mượn được CPU rảnh; khi tranh nhau vẫn được chia theo request</td><td>Tốc độ phụ thuộc hàng xóm; Pod không thể là Guaranteed</td></tr>
</tbody></table>
<p>Không có đáp án đúng cho mọi nơi. Nhiều đội đặt request CPU, bỏ limit CPU cho API cần độ trễ thấp. Công ty có thể bắt buộc limit để chia chi phí. <strong>Request thì luôn nên có.</strong> Với bộ nhớ, nên có cả hai.</p>

<h3>8. Ba hạng QoS</h3>
<p><strong>QoS</strong> (Quality of Service, hạng chất lượng phục vụ) không phải thứ bạn khai. Kubernetes tự suy ra từ requests/limits, ghi vào <code>status.qosClass</code> lúc tạo Pod và giữ nguyên suốt đời Pod.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Guaranteed (được bảo đảm)</span><span class="lz-v"><strong>Mọi</strong> container có request và limit cho <strong>cả CPU lẫn bộ nhớ</strong>, lớn hơn 0, và request bằng limit.</span></div>
<div class="lz-layer"><span class="lz-k">Burstable (được vọt lên)</span><span class="lz-v">Không đạt Guaranteed, nhưng có ít nhất một request hoặc limit CPU/bộ nhớ.</span></div>
<div class="lz-layer"><span class="lz-k">BestEffort (được gì hay nấy)</span><span class="lz-v">Không container nào khai CPU hay bộ nhớ.</span></div>
</div>
<p>Năm Pod trong <code>k8s/qos.yaml</code>, mỗi Pod một tình huống:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/02-qos.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod QoS Classes, Node-pressure Eviction
Giả định node có 4Gi bộ nhớ
Pod/qos-guaranteed -&gt; Guaranteed
    app       requests cpu=250m mem=128Mi  | limits cpu=250m mem=128Mi  | oom_score_adj=-997
Pod/qos-chi-co-limit -&gt; Guaranteed
    app       requests cpu=100m mem=64Mi   | limits cpu=100m mem=64Mi   | oom_score_adj=-997
Pod/qos-burstable -&gt; Burstable
    app       requests cpu=100m mem=128Mi  | limits cpu=- mem=256Mi     | oom_score_adj=969
Pod/qos-sidecar-quen -&gt; Burstable
    app       requests cpu=100m mem=128Mi  | limits cpu=100m mem=128Mi  | oom_score_adj=969
    log-agent requests cpu=- mem=-         | limits cpu=- mem=-         | oom_score_adj=999
Pod/qos-besteffort -&gt; BestEffort
    app       requests cpu=- mem=-         | limits cpu=- mem=-         | oom_score_adj=1000</div>
<p>Hai dòng đáng nhớ. <code>qos-chi-co-limit</code> vẫn là Guaranteed vì request được chép từ limit. <code>qos-sidecar-quen</code> có container chính khai chuẩn, nhưng container phụ (sidecar) quên khai: cả Pod tụt xuống Burstable.</p>
<p><code>oom_score_adj</code> là số Kubernetes gắn cho tiến trình để nhân Linux biết nên chọn ai khi <em>cả node</em> cạn bộ nhớ. Càng cao càng dễ bị chọn.</p>

<h3>9. OOMKilled: vượt trần của chính mình</h3>
<p><strong>OOM</strong> là Out Of Memory (hết bộ nhớ). Container dùng quá memory limit thì nhân Linux giết nó bằng SIGKILL (tín hiệu giết, không bắt được). Việc cưỡng chế là <em>phản ứng</em>: nhân ra tay khi cgroup chạm trần và không thu hồi thêm được.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạm trần</span><span class="lz-d">Bộ nhớ của container tới memory limit.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhân gửi SIGKILL</span><span class="lz-d">Không có cơ hội ghi log hay đóng kết nối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kubelet ghi nhận</span><span class="lz-d">lastState: reason OOMKilled, exitCode 137.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khởi động lại</span><span class="lz-d">Theo restartPolicy, ngay trong Pod đó, trên node đó. RESTARTS tăng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lặp lại</span><span class="lz-d">Chết liên tục thì thành CrashLoopBackOff: chờ 10s, 20s, 40s… tối đa 300s.</span></div>
</div>
<p>Khởi động lại <strong>không chữa</strong> được limit quá thấp hay rò rỉ bộ nhớ. Nó chỉ mua thời gian. Trên cgroup v2, mặc định kubelet khiến cú OOM giết cả nhóm tiến trình của container, không chỉ một tiến trình con.</p>
<p>Còn bộ nhớ ngoài heap thì sao? Trần cgroup tính toàn bộ, gồm Buffer của Node. Volume <code>emptyDir</code> đặt trong RAM (<code>medium: Memory</code>) cũng bị tính vào bộ nhớ container.</p>
<h4>Ca hay gặp với Node: heap đầy trước khi chạm trần container</h4>
<p>Node có <em>hai</em> trần. Trần ngoài là memory limit của container (384Mi). Trần trong là <strong>heap V8</strong> (vùng chứa đối tượng JavaScript), đặt bằng <code>--max-old-space-size</code> (manifest của bài đặt 288). Nếu đối tượng JavaScript làm đầy heap trước, <strong>Node tự huỷ chính nó</strong>: in "JavaScript heap out of memory" rồi dừng bằng SIGABRT. Nhân Linux không giết ai cả, nên không có chữ OOMKilled.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trần trong: heap 288 MB</span><span class="lz-v">Chạm trước (đối tượng JS) → Node tự huỷ → reason Error, thường mã 134, <strong>có</strong> dòng lỗi trong log.</span></div>
<div class="lz-layer"><span class="lz-k">Trần ngoài: limit 384Mi</span><span class="lz-v">Chạm trước (ví dụ Buffer, nằm ngoài heap) → nhân gửi SIGKILL → reason OOMKilled, mã 137, không có dòng lỗi.</span></div>
</div>
<p><code>09-heap.mjs</code> chạy tiến trình thật với heap chỉ 32 MB (đo trên máy soạn, macOS arm64, Node 26.8.1):</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/09-heap.mjs</code></pre>
<div class="out">heap tối đa 32 MB: code=null signal=SIGABRT
stderr: FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
Shell báo mã thoát: 134</div>
<p>134 = 128 + 6 (SIGABRT). Trên cụm, mã có thể khác 134 tuỳ cách Node được khởi động (ví dụ Node là tiến trình số 1 trong container thì nhân xử lý tín hiệu khác đi); bài chưa kiểm trên cụm. Dấu hiệu chắc nhất là dòng "heap out of memory" trong <code>kubectl logs &lt;pod&gt; -n &lt;ns&gt; --previous</code>.</p>
<p><strong>Sửa thế nào:</strong> trước hết tìm rò rỉ (mảng, Map, cache cứ phình mãi) hoặc chỗ đọc cả tệp lớn vào bộ nhớ. Nếu app thật sự cần thêm heap thì tăng <code>--max-old-space-size</code> <em>cùng với</em> memory limit, ví dụ 384/512 thay cho 288/384 (vẫn là 75%). Chỉ tăng limit thì heap vẫn dừng ở 288.</p>

<h3>10. 137 không đồng nghĩa với OOM</h3>
<p>137 = 128 + 9, nghĩa là "bị tín hiệu số 9 (SIGKILL)". Nó không nói <em>ai</em> gửi. <code>06-137.mjs</code> chạy tiến trình thật:</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/06-137.mjs</code></pre>
<div class="out">1. tự thoát bình thường              code=0 signal=null
2. lỗi chưa bắt                      code=1 signal=null
3. bị gửi SIGTERM                    code=null signal=SIGTERM
4. bị gửi SIGKILL (không phải OOM)   code=null signal=SIGKILL
Shell báo tiến trình bị kill -9 có mã thoát: 137</div>
<p>Dòng 4 không hề hết bộ nhớ, nhưng kết quả nhìn từ ngoài giống hệt một cú OOM. Trên cụm, hãy đọc <strong>reason</strong> và events, không chỉ mã.</p>
<table><thead><tr><th>Bạn thấy</th><th>Thủ phạm</th><th>Dấu hiệu nhận ra</th><th>Cách sửa đầu tiên</th></tr></thead><tbody>
<tr><td>OOMKilled, 137</td><td>Nhân: container vượt limit (hoặc cả node cạn)</td><td><code>lastState.terminated.reason</code> là OOMKilled</td><td>Đo bộ nhớ, tìm rò rỉ, rồi mới nâng limit</td></tr>
<tr><td>Error, 134 (thường gặp)</td><td>Chính Node: heap V8 chạm <code>--max-old-space-size</code></td><td><code>logs --previous</code> có "JavaScript heap out of memory"</td><td>Tìm rò rỉ, hoặc chỉnh heap cùng limit</td></tr>
<tr><td>Error, 137</td><td>kubelet SIGKILL sau thời gian ân hạn, ví dụ liveness hỏng với app treo</td><td>Events có dòng probe hỏng và Killing</td><td>Xem lại probe, CPU, xử lý SIGTERM</td></tr>
<tr><td>Pod Failed, reason Evicted</td><td>kubelet đuổi vì node thiếu tài nguyên</td><td>Thông điệp nêu tài nguyên đang thiếu</td><td>Đặt request đúng, xem node</td></tr>
<tr><td>Pending, FailedScheduling</td><td>Scheduler: không node nào đủ request</td><td>Events ghi Insufficient cpu / memory</td><td>Giảm request hoặc thêm node</td></tr>
</tbody></table>
<p><strong>Chuyện thật của cuongthai.com:</strong> ngày 06/07/2026, hai quy trình deploy đua nhau khi tạo lại container backend, container chết <code>Exited (137)</code> kèm container mồ côi. Lần khác, build ngay trên VPS bị hệ điều hành giết vì hết RAM, cũng 137. Cùng con số, hai nguyên nhân khác hẳn.</p>
<p>Trên Kubernetes thì sao? Deployment giữ <em>một</em> trạng thái mong muốn, nên không còn hai script giành nhau tạo container. Nhưng hai pipeline vẫn có thể ghi đè phiên bản của nhau, và migration cơ sở dữ liệu vẫn có thể đi sau ảnh. Limit giữ cú ngốn RAM trong hộp, nhưng không tạo thêm RAM cho máy.</p>
<p>Đọc sự cố OOM từ log và events đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log 13.2</a>; phía nhân hệ điều hành ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>.</p>

<h3>11. Cả node cạn bộ nhớ: đuổi Pod</h3>
<p>Có khi không Pod nào vượt limit, nhưng cộng lại thì node hết chỗ. Khi bộ nhớ trống xuống dưới ngưỡng (mặc định cứng <code>memory.available&lt;100Mi</code>), kubelet <strong>đuổi</strong> (evict) Pod để cứu node.</p>
<p>Thứ tự xét: (1) Pod có đang dùng <em>vượt request</em> không; (2) Priority (độ ưu tiên) của Pod; (3) vượt nhiều hay ít. kubelet <strong>không</strong> dùng hạng QoS để xếp thứ tự, dù kết quả thường trông giống vậy.</p>
<pre><code class="language-bash">node chay/k8s-6-2-tai-nguyen/05-duoi-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction
A. kubelet ĐUỔI Pod khi node cạn bộ nhớ, theo thứ tự:
  1. import-csv       Burstable  request  128 | đang dùng 1500 | vượt  1372 MiB
  2. bao-cao-tam      BestEffort request    0 | đang dùng  200 | vượt   200 MiB
  3. labflow-api      Burstable  request  256 | đang dùng  350 | vượt    94 MiB
  4. postgres         Guaranteed request 1024 | đang dùng  900 | vượt  -124 MiB
  5. worker-thong-bao Burstable  request  512 | đang dùng  300 | vượt  -212 MiB
B. oom_score_adj nếu NHÂN LINUX phải ra tay trước (adj càng cao càng dễ bị chọn; nhân còn tính cả lượng đang dùng):
  bao-cao-tam      1000
  import-csv       969
  labflow-api      938
  worker-thong-bao 875
  postgres         -997</div>
<p><code>import-csv</code> (Burstable) bị đuổi trước cả <code>bao-cao-tam</code> (BestEffort), vì cùng vượt request mà nó vượt nhiều hơn. Phần B là một đường khác: nếu bộ nhớ tăng quá nhanh, kubelet chưa kịp đuổi thì nhân tự giết, và lúc đó <code>oom_score_adj</code> có tiếng nói.</p>
<p><strong>Đừng đọc nhầm danh sách trên: không phải cả 5 Pod đều bị đuổi.</strong> Đó chỉ là <em>thứ tự xét</em>. kubelet đuổi <strong>từng Pod một</strong> và dừng khi node hết áp lực bộ nhớ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đuổi Pod đứng đầu</span><span class="lz-d">import-csv đang dùng 1500 MiB bị kết thúc, bộ nhớ đó được trả lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xem lại node</span><span class="lz-d">Bộ nhớ trống đã trên ngưỡng chưa?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đủ thì dừng</span><span class="lz-d">Bốn Pod còn lại ở yên. Chưa đủ mới xét tới Pod số 2.</span></div>
</div>
<p>Đuổi vì ngưỡng cứng thì <strong>không chờ ân hạn</strong> và không tôn trọng PodDisruptionBudget (ngân sách gián đoạn, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>). Pod do Deployment quản lý sẽ được tạo bản thay, thường ở node khác.</p>

<h3>12. Chọn số: đo trước, đoán sau</h3>
<p><code>07-do-de-chon-so.mjs</code> bật một server Node thật ở cổng 19930, cho tiến trình khác gọi 400 lần, và đo RSS (bộ nhớ thật tiến trình đang chiếm) cùng CPU. Đo trên máy soạn (macOS arm64, Node 26.8.1), máy bạn sẽ khác.</p>
<p>20 người gọi đồng thời:</p>
<div class="out">400 request, 20 đồng thời, xong sau 0.55 giây (một lần chạy)
RSS lúc nghỉ 52 MiB | RSS đỉnh 126 MiB | CPU trung bình 0.86 nhân
Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = 128Mi; limit = đỉnh x 1.5 làm tròn = 192Mi</div>
<p>1 người gọi:</p>
<div class="out">400 request, 1 đồng thời, xong sau 1.22 giây (một lần chạy)
RSS lúc nghỉ 52 MiB | RSS đỉnh 65 MiB | CPU trung bình 0.37 nhân
Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = 96Mi; limit = đỉnh x 1.5 làm tròn = 128Mi</div>
<p>Cùng một app, đổi mức đồng thời là số đo đổi. Vì vậy đo lúc vắng khách rồi đặt limit sát là công thức của OOMKilled lúc đông. Công thức "đỉnh × 1,5" chỉ là <strong>giả định khởi điểm của bài</strong>, không phải chuẩn của Kubernetes. Quy trình an toàn:</p>
<ol>
<li>Đo dưới tải giống thật, đủ lâu để thấy bộ nhớ có tăng mãi không.</li>
<li>request bộ nhớ = <strong>đỉnh đo được dưới tải thường ngày</strong>, làm tròn lên; limit bộ nhớ = đỉnh dưới tải nặng nhất bạn dự kiến, cộng phần dư.</li>
<li>Theo dõi trên cụm (<code>kubectl top</code> cần metrics-server, thành phần thu số đo; xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>) rồi chỉnh.</li>
</ol>
<p><strong>Đọc dòng "Gợi ý" theo đúng quy tắc đó:</strong> chương trình chỉ đo một đợt tải, nên lấy đỉnh của đợt đó cho cả hai số: request = đỉnh làm tròn lên (128Mi ở lần 20 đồng thời), limit = đỉnh × 1,5 (192Mi). Ngoài đời, hai số nên đến từ hai phép đo: ngày thường và lúc đông nhất. Vì sao request không lấy mức trung bình? Bộ nhớ không nén được, và Pod dùng vượt request bị xét đuổi trước (mục 11). Đặt theo đỉnh ngày thường là chọn thận trọng.</p>
<p><strong>Còn request CPU?</strong> Làm theo bốn bước:</p>
<ol>
<li>Đo CPU trung bình mỗi bản sao dưới <em>tải thường ngày</em>, trong thời gian đủ dài.</li>
<li>Đổi ra millicpu: số nhân × 1000. Ví dụ 0,37 nhân = 370m; 0,86 nhân = 860m.</li>
<li>Làm tròn lên thành số khởi điểm, ví dụ 370m → <code>cpu: 400m</code>.</li>
<li>Theo dõi bằng <code>kubectl top pod</code> trên cụm rồi chỉnh.</li>
</ol>
<p>Hai số 0,86 và 0,37 ở trên <strong>không phải</strong> số để chép: người gọi bắn liên tục trong khoảng một giây, không phải tải ngày thường, và số đo phụ thuộc máy (một nhân trên máy soạn khác một vCPU trên VPS) cùng mức tải. 400m chỉ là ví dụ tính, giả sử lần 1 người gọi là tải thường của bạn. Số 250m trong manifest cũng là số minh hoạ.</p>
<p>Đổi resources trong Deployment là đổi mẫu Pod, nên sinh một rollout mới. Từ bản 1.35, đổi tài nguyên <em>tại chỗ</em> trên Pod đang chạy đã ổn định (stable): lệnh dùng <code>--subresource resize</code>, và không được làm đổi hạng QoS.</p>

<h3>13. Chạy thử từng bước trên cụm kind</h3>
<p><strong>Bước 1: xem hạng QoS.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/00-namespace.yaml
kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/qos.yaml
kubectl get pods -n bai-6-2 -o custom-columns=TEN:.metadata.name,QOS:.status.qosClass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cột QOS của năm Pod giống kết quả của <code>02-qos.mjs</code>. Đạt khi: hai Pod Guaranteed, hai Burstable, một BestEffort.</p></div>
<p><strong>Bước 2: cố ý gây OOMKilled.</strong> <code>an-ram</code> giữ thêm 8 MiB mỗi 200 ms, trần 96Mi.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/an-ram.yaml
kubectl get pod an-ram -n bai-6-2 -w
<span class="tok-comment"># Ctrl+C để thoát, rồi:</span>
kubectl describe pod an-ram -n bai-6-2
kubectl logs an-ram -n bai-6-2 --previous
kubectl get pod an-ram -n bai-6-2 -o jsonpath='{.status.containerStatuses[0].lastState}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> STATUS đổi qua OOMKilled rồi CrashLoopBackOff, RESTARTS tăng; describe có Last State với Reason OOMKilled và Exit Code 137; log lần trước dừng giữa chừng, không có dòng lỗi. Đạt khi: bạn chỉ ra đúng hai chỗ ghi OOMKilled và 137. Xong thì <code>kubectl delete pod an-ram -n bai-6-2</code>.</p></div>
<p><strong>Bước 3: xin quá nhiều.</strong> Đặt request 100 nhân cho API.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml
kubectl rollout status deployment/labflow-api -n bai-6-2
kubectl set resources deployment/labflow-api -n bai-6-2 --requests=cpu=100
kubectl get pods -n bai-6-2 -l app=labflow-api
kubectl get events -n bai-6-2 --field-selector reason=FailedScheduling
kubectl rollout undo deployment/labflow-api -n bai-6-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba Pod cũ vẫn Running, một Pod mới Pending, sự kiện FailedScheduling nhắc thiếu CPU (nếu máy bạn dưới 100 nhân). Đạt khi: sau <code>rollout undo</code> không còn Pod Pending.</p></div>
<p>Lưu ý với kind: mỗi node là một container, và thường báo allocatable bằng cả máy Docker của bạn. Đừng cộng ba node lại rồi tưởng có gấp ba tài nguyên.</p>
<p><strong>Bước 4 (thêm): đổi tại chỗ.</strong> Cần cụm 1.33 trở lên và kubectl 1.32 trở lên.</p>
<pre><code class="language-bash">kubectl patch pod qos-burstable -n bai-6-2 --subresource resize &#92;
  --patch '{"spec":{"containers":[{"name":"app","resources":{"limits":{"memory":"300Mi"}}}]}}'
kubectl get pod qos-burstable -n bai-6-2 -o yaml
kubectl delete namespace bai-6-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong YAML, limit bộ nhớ thành 300Mi và QoS vẫn Burstable. Đạt khi: RESTARTS của Pod không tăng vì lệnh patch. Lệnh cuối xoá cả namespace thử.</p></div>

<h3>14. Góc kẻ xấu</h3>
<p>Kẻ tấn công không cần chiếm máy mới làm sập được dịch vụ. Một request tải lên cực lớn mà API đọc hết vào RAM có thể đẩy Pod tới OOMKilled, lặp lại thì mọi bản sao cùng chết. Một container bị chiếm, không có limit, có thể bị dùng để đào tiền mã hoá bằng CPU của bạn.</p>
<ul>
<li>Giới hạn kích thước body và số việc đồng thời ngay trong app, xử lý tệp theo dòng (stream).</li>
<li>Đặt memory limit; dùng ResourceQuota và LimitRange cho mỗi namespace.</li>
<li>Báo động khi RESTARTS tăng hoặc mức CPU bất thường. Limit chỉ <em>khoanh</em> thiệt hại, không chặn được kẻ tấn công.</li>
</ul>

<h3>15. Một VPS thì sao, và khi nào mới cần cơ chế này</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS 6 GB RAM. Ở đó, giới hạn bộ nhớ trong Compose đã làm được phần "chặn trần". Phần request, xếp chỗ qua nhiều máy, QoS và tự đuổi sang node khác không có việc gì để làm khi chỉ có một máy.</p>
<p>Việc đáng làm ngay, không cần Kubernetes: đặt trần cho từng dịch vụ, cộng các trần lại so với RAM thật, và tiếp tục build ảnh ở máy khác. Request/limit đáng dùng khi có nhiều máy và nhiều đội cùng chia tài nguyên.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>requests/limits nằm trong manifest ở Git, được review như mã. Dev và prod khác số bằng overlay (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize, 4.4</a>).</li>
<li>Mỗi namespace có LimitRange và ResourceQuota; chi phí theo dõi theo namespace.</li>
<li>Deploy qua CI hoặc GitOps; <code>kubectl set resources</code> tay trên production sẽ bị lần đồng bộ sau ghi đè hoặc tạo lệch.</li>
<li>Runbook OOMKilled: xem <code>describe</code> và log <code>--previous</code> → đồ thị bộ nhớ (tăng dần là nghi rò rỉ, vọt theo tải là thiếu dư địa) → vừa đổi gì → nâng limit tạm thời <em>kèm</em> việc tìm nguyên nhân.</li>
<li>Định kỳ so request với mức dùng thật để hạ chỗ xin thừa.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "requests khác limits thế nào?"</strong> Mẫu: request để scheduler giữ chỗ, limit để cưỡng chế lúc chạy. <em>Đào sâu:</em> vì sao node rảnh mà Pod vẫn Pending? Vì scheduler cộng request, không nhìn mức dùng. <strong>Lỗi hay gặp:</strong> nói request là "mức tối thiểu app sẽ dùng".</p>
<p><strong>(Intern/fresher) "Pod bị OOMKilled, bạn làm gì?"</strong> Mẫu: đọc Last State và log lần trước, xem limit, xem đồ thị bộ nhớ (nếu reason là Error và log báo heap out of memory thì đó là trần heap, mục 9). <em>Đào sâu:</em> vì sao log không có lỗi? Vì SIGKILL không bắt được. <strong>Lỗi hay gặp:</strong> "tăng limit" rồi dừng.</p>
<p><strong>(1–2 năm) "Ba hạng QoS là gì, đặt thế nào để được Guaranteed?"</strong> Mẫu: mọi container, cả CPU và bộ nhớ, request bằng limit. <em>Đào sâu:</em> vì sao một sidecar làm Pod tụt hạng? Vì điều kiện áp cho mọi container. <strong>Lỗi hay gặp:</strong> nghĩ Guaranteed thì không bao giờ bị giết; vượt limit của mình vẫn OOMKilled.</p>
<p><strong>(3+ năm) "Độ trễ p99 (mức mà 99% request nhanh hơn) tăng nhưng CPU trung bình thấp?"</strong> Mẫu: kiểm số chu kỳ bị bóp trong chỉ số của cgroup (<code>nr_throttled</code> trong <code>cpu.stat</code>, xem mục 6), xem lại CPU limit. <em>Đào sâu:</em> vì sao trung bình che mất? Vì bóp diễn ra trong từng chu kỳ 100 ms, còn đồ thị lấy trung bình dài hơn nhiều. <strong>Lỗi hay gặp:</strong> chỉ thêm bản sao.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt trong <code>chay/k8s-6-2-tai-nguyen/</code>; các tệp YAML ở thư mục con <code>k8s/</code>. <code>labflow-api.yaml</code> đã in ở mục 3. Chạy mọi lệnh từ thư mục chứa <code>chay/</code>.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-2</code></pre>
<p><code>k8s/qos.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: qos-guaranteed
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 250m, memory: 128Mi }
        limits: { cpu: 250m, memory: 128Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-chi-co-limit
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        limits: { cpu: 100m, memory: 64Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-burstable
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 100m, memory: 128Mi }
        limits: { memory: 256Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-sidecar-quen
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests: { cpu: 100m, memory: 128Mi }
        limits: { cpu: 100m, memory: 128Mi }
    - name: log-agent
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: qos-besteffort
  namespace: bai-6-2
spec:
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p><code>k8s/an-ram.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: an-ram
  namespace: bai-6-2
spec:
  restartPolicy: Always
  containers:
    - name: an
      image: node:22-alpine
      command:
        - node
        - -e
        - |
          const giu = [];
          setInterval(() =&gt; {
            giu.push(Buffer.alloc(8 * 1024 * 1024, 1));
            console.log('đang giữ ' + giu.length * 8 + ' MiB');
          }, 200);
      resources:
        requests: { cpu: 50m, memory: 64Mi }
        limits: { memory: 96Mi }</code></pre>
<p><code>k8s/limitrange.yaml</code> đã in ở mục 3.</p>
<p><code>k8s/cum.yaml</code>:</p>
<pre><code class="language-yaml"># Không phải manifest Kubernetes: dữ liệu đầu vào cho mô phỏng (sửa số rồi chạy lại)
nodes:
  - name: worker-1
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: postgres, requests: { cpu: 500m, memory: 2Gi } }
      - { name: redis, requests: { cpu: 200m, memory: 512Mi } }
  - name: worker-2
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: web, requests: { cpu: 1500m, memory: 1Gi } }</code></pre>
<p><code>k8s/ap-luc.yaml</code>:</p>
<pre><code class="language-yaml"># Không phải manifest Kubernetes: ảnh chụp một node đang cạn bộ nhớ, cho mô phỏng
node: { memory: 4Gi }
pods:
  - { name: postgres, qos: Guaranteed, priority: 0, request: 1Gi, dung: 900Mi }
  - { name: labflow-api, qos: Burstable, priority: 0, request: 256Mi, dung: 350Mi }
  - { name: worker-thong-bao, qos: Burstable, priority: 0, request: 512Mi, dung: 300Mi }
  - { name: bao-cao-tam, qos: BestEffort, priority: 0, request: "0", dung: 200Mi }
  - { name: import-csv, qos: Burstable, priority: 0, request: 128Mi, dung: 1500Mi }</code></pre>
<p><code>don-vi.mjs</code> (các luật dùng chung):</p>
<pre><code class="language-javascript">// Đổi chuỗi số lượng của Kubernetes ("250m", "128Mi", "1G") ra số
const HE_SO = { '': 1, m: 0.001, k: 1e3, M: 1e6, G: 1e9, Ki: 1024, Mi: 1024 ** 2, Gi: 1024 ** 3 };
export function so(chuoi) {
  const m = String(chuoi).match(/^(&#92;d+(?:&#92;.&#92;d+)?)(Ki|Mi|Gi|m|k|M|G|)$/);
  if (!m) throw new Error('không đọc được số lượng: ' + chuoi);
  return Number(m[1]) * HE_SO[m[2]];
}
export const milli = (cpu) =&gt; Math.round(so(cpu) * 1000);
export const mib = (byte) =&gt; Math.round((byte / 1024 ** 2) * 10) / 10;

// request không khai mà có limit thì request = limit
export function taiNguyen(container) {
  const r = container.resources ?? {};
  return { requests: { ...r.limits, ...r.requests }, limits: { ...r.limits } };
}

export function qos(pod) {
  const ds = [...(pod.spec.initContainers ?? []), ...pod.spec.containers].map(taiNguyen);
  const coGi = ds.some((c) =&gt; ['cpu', 'memory'].some((k) =&gt; c.requests[k] || c.limits[k]));
  if (!coGi) return 'BestEffort';
  const dungHet = ds.every((c) =&gt; ['cpu', 'memory'].every(
    (k) =&gt; c.limits[k] &amp;&amp; so(c.requests[k]) === so(c.limits[k])));
  return dungHet ? 'Guaranteed' : 'Burstable';
}

// công thức oom_score_adj trong trang Node-pressure Eviction
export function oomScoreAdj(hang, requestByte, nodeByte) {
  if (hang === 'Guaranteed') return -997;
  if (hang === 'BestEffort') return 1000;
  return Math.min(Math.max(2, 1000 - Math.floor((1000 * requestByte) / nodeByte)), 999);
}</code></pre>
<p><code>00-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-6-2-tai-nguyen/k8s/';
for (const t of ['00-namespace.yaml', 'qos.yaml', 'labflow-api.yaml', 'an-ram.yaml', 'limitrange.yaml']) {
  for (const d of yaml.loadAll(fs.readFileSync(dir + t, 'utf8'))) console.log(t + ': ' + d.kind + '/' + d.metadata.name);
}
console.log('--- kubectl set resources --local (không cần cụm) ---');
const ra = execFileSync('kubectl', ['set', 'resources', '-f', dir + 'labflow-api.yaml', '--local',
  '--limits=cpu=500m,memory=512Mi', '-o', 'yaml'], { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });
console.log(yaml.dump(yaml.load(ra).spec.template.spec.containers[0].resources).trim());</code></pre>
<p><code>01-don-vi.mjs</code>:</p>
<pre><code class="language-javascript">import { so, mib } from './don-vi.mjs';

console.log('CPU: đơn vị là nhân (core); m = một phần nghìn nhân');
for (const s of ['1', '0.5', '500m', '100m']) console.log('  ' + s.padEnd(6) + '= ' + so(s) + ' nhân');
console.log('Bộ nhớ: đơn vị là byte');
for (const s of ['128Mi', '128M', '1Gi', '1G', '400m']) {
  console.log('  ' + s.padEnd(6) + '= ' + so(s) + ' byte' + (s === '400m' ? '   &lt;- viết nhầm: chưa tới 1 byte!' : ''));
}
console.log('1Gi lớn hơn 1G: ' + mib(so('1Gi') - so('1G')) + ' MiB');</code></pre>
<p><code>02-qos.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { qos, taiNguyen, so, oomScoreAdj } from './don-vi.mjs';

const tep = process.argv[2] ?? new URL('k8s/qos.yaml', import.meta.url);
const NODE = so('4Gi'); // giả định node có 4Gi bộ nhớ
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod QoS Classes, Node-pressure Eviction');
console.log('Giả định node có 4Gi bộ nhớ');
for (const pod of yaml.loadAll(fs.readFileSync(tep, 'utf8'))) {
  const hang = qos(pod);
  console.log(pod.kind + '/' + pod.metadata.name + ' -&gt; ' + hang);
  for (const c of pod.spec.containers) {
    const { requests: r, limits: l } = taiNguyen(c);
    const chu = (o) =&gt; 'cpu=' + (o.cpu ?? '-') + ' mem=' + (o.memory ?? '-');
    console.log('    ' + c.name.padEnd(10) + 'requests ' + chu(r).padEnd(20) + '| limits ' + chu(l).padEnd(20)
      + '| oom_score_adj=' + oomScoreAdj(hang, r.memory ? so(r.memory) : 0, NODE));
  }
}</code></pre>
<p><code>03-xep-lich.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { so, milli, mib, taiNguyen } from './don-vi.mjs';

const doc = (t) =&gt; fs.readFileSync(new URL('k8s/' + t, import.meta.url), 'utf8');
const cum = yaml.load(doc('cum.yaml'));
const dep = yaml.load(doc('labflow-api.yaml'));
const banSao = Number(process.argv[2] ?? dep.spec.replicas);
const xin = { cpu: 0, mem: 0 };
for (const c of dep.spec.template.spec.containers) {
  const { requests } = taiNguyen(c);
  xin.cpu += milli(requests.cpu ?? '0');
  xin.mem += so(requests.memory ?? '0');
}
const nodes = cum.nodes.map((n) =&gt; ({
  name: n.name, maxCpu: milli(n.allocatable.cpu), maxMem: so(n.allocatable.memory),
  cpu: n.dangChay.reduce((t, p) =&gt; t + milli(p.requests.cpu), 0),
  mem: n.dangChay.reduce((t, p) =&gt; t + so(p.requests.memory), 0),
}));
const bang = () =&gt; nodes.forEach((n) =&gt; console.log('  ' + n.name + ': đã xin cpu ' + n.cpu + 'm/' + n.maxCpu
  + 'm, bộ nhớ ' + mib(n.mem) + '/' + mib(n.maxMem) + ' MiB'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Management (bộ lập lịch cộng requests)');
console.log('Mỗi Pod xin cpu ' + xin.cpu + 'm, bộ nhớ ' + mib(xin.mem) + ' MiB; cần ' + banSao + ' bản sao');
bang();
for (let i = 1; i &lt;= banSao; i++) {
  const lyDo = [];
  const du = nodes.filter((n) =&gt; {
    const thieu = [n.cpu + xin.cpu &gt; n.maxCpu &amp;&amp; 'cpu', n.mem + xin.mem &gt; n.maxMem &amp;&amp; 'memory'].filter(Boolean);
    if (thieu.length) lyDo.push(n.name + ' thiếu ' + thieu.join(' và '));
    return !thieu.length;
  });
  if (!du.length) { console.log('Pod ' + i + ': Pending (' + lyDo.join('; ') + ')'); continue; }
  // chấm điểm đơn giản: chọn node còn trống tỉ lệ cao nhất
  const trong = (n) =&gt; (1 - n.cpu / n.maxCpu) + (1 - n.mem / n.maxMem);
  const n = du.sort((a, b) =&gt; trong(b) - trong(a))[0];
  n.cpu += xin.cpu; n.mem += xin.mem;
  console.log('Pod ' + i + ': xếp lên ' + n.name + (lyDo.length ? ' (' + lyDo.join('; ') + ')' : ''));
}
bang();</code></pre>
<p><code>04-bop-cpu.mjs</code>:</p>
<pre><code class="language-javascript">// Mô phỏng quota CPU: mỗi chu kỳ 100 ms chỉ được chạy tối đa (limit x 100) ms
import { milli } from './don-vi.mjs';

const CHU_KY = 100;
const CAN_MS = Number(process.argv[2] ?? 120); // một request cần 120 ms CPU, chạy 1 luồng
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc: cpu limit thành quota mỗi chu kỳ (cgroup v2 cpu.max)');
console.log('Một request cần ' + CAN_MS + ' ms CPU, 1 luồng, không ai tranh CPU');
for (const limit of ['100m', '250m', '500m', '1', null]) {
  const quota = limit ? (milli(limit) * CHU_KY) / 1000 : CHU_KY;
  let con = CAN_MS, t = 0, bop = 0;
  while (con &gt; 0) {
    const chay = Math.min(con, quota, CHU_KY);
    con -= chay;
    if (con &lt;= 0) { t += chay; break; }
    if (quota &lt; CHU_KY) bop++;
    t += CHU_KY;
  }
  console.log('limit ' + (limit ?? 'không đặt').padEnd(10) + ' quota ' + String(quota).padStart(3) + 'ms/100ms -&gt; xong sau '
    + String(t).padStart(5) + ' ms, bị bóp ' + bop + ' chu kỳ');
}</code></pre>
<p><code>05-duoi-pod.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { so, mib, oomScoreAdj } from './don-vi.mjs';

const d = yaml.load(fs.readFileSync(new URL('k8s/ap-luc.yaml', import.meta.url), 'utf8'));
const ds = d.pods.map((p) =&gt; ({ ...p, vuot: so(p.dung) - so(p.request) }));
// thứ tự đuổi: (1) dùng vượt request?  (2) priority thấp trước  (3) vượt nhiều trước
ds.sort((a, b) =&gt; (b.vuot &gt; 0) - (a.vuot &gt; 0) || a.priority - b.priority || b.vuot - a.vuot);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction');
console.log('A. kubelet ĐUỔI Pod khi node cạn bộ nhớ, theo thứ tự:');
ds.forEach((p, i) =&gt; console.log('  ' + (i + 1) + '. ' + p.name.padEnd(17) + p.qos.padEnd(11) + 'request ' + String(mib(so(p.request))).padStart(4)
  + ' | đang dùng ' + String(mib(so(p.dung))).padStart(4) + ' | vượt ' + String(mib(p.vuot)).padStart(5) + ' MiB'));
console.log('B. oom_score_adj nếu NHÂN LINUX phải ra tay trước (adj càng cao càng dễ bị chọn; nhân còn tính cả lượng đang dùng):');
[...d.pods].map((p) =&gt; [p.name, oomScoreAdj(p.qos, so(p.request), so(d.node.memory))])
  .sort((a, b) =&gt; b[1] - a[1]).forEach(([n, s]) =&gt; console.log('  ' + n.padEnd(17) + s));</code></pre>
<p><code>06-137.mjs</code>:</p>
<pre><code class="language-javascript">// Tiến trình THẬT: ai gửi SIGKILL thì cha cũng chỉ thấy "SIGKILL"
import { spawn, execFileSync } from 'node:child_process';

const chay = (ten, ma, sau) =&gt; new Promise((xong) =&gt; {
  const con = spawn(process.execPath, ['-e', ma], { stdio: 'ignore' });
  const chot = setTimeout(() =&gt; con.kill('SIGKILL'), 10000);
  if (sau) setTimeout(() =&gt; con.kill(sau), 500);
  con.on('exit', (code, signal) =&gt; { clearTimeout(chot); console.log(ten.padEnd(37) + 'code=' + code + ' signal=' + signal); xong(); });
});

await chay('1. tự thoát bình thường', 'process.exit(0)');
await chay('2. lỗi chưa bắt', 'throw new Error("x")');
await chay('3. bị gửi SIGTERM', 'setInterval(() =&gt; {}, 1000)', 'SIGTERM');
await chay('4. bị gửi SIGKILL (không phải OOM)', 'setInterval(() =&gt; {}, 1000)', 'SIGKILL');
const ma = execFileSync('bash', ['-c', 'sleep 5 &amp; kill -9 $!; wait $! 2&gt;/dev/null; echo $?'], { encoding: 'utf8' }).trim();
console.log('Shell báo tiến trình bị kill -9 có mã thoát: ' + ma);</code></pre>
<p><code>07-do-de-chon-so.mjs</code>:</p>
<pre><code class="language-javascript">// Đo THẬT một server Node nhỏ dưới tải, rồi từ số đo suy ra request/limit khởi điểm
import http from 'node:http';
import { spawn } from 'node:child_process';

const PORT = 19930;
const DONG_THOI = Number(process.argv[2] ?? 20);
const TONG = 400;
const MiB = (b) =&gt; Math.ceil(b / 1024 / 1024);
const server = http.createServer((req, res) =&gt; {
  // giả lập /api/bookings: dựng 2000 dòng rồi đổi thành JSON
  const ds = Array.from({ length: 2000 }, (_, i) =&gt; ({ id: i, phong: 'Lab ' + (i % 12), ghiChu: 'x'.repeat(80) }));
  res.end(JSON.stringify(ds));
});
const chot = setTimeout(() =&gt; process.exit(1), 15000);
try {
  await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
  const nghi = process.memoryUsage.rss();
  let dinh = nghi;
  const lay = setInterval(() =&gt; { dinh = Math.max(dinh, process.memoryUsage.rss()); }, 10);
  // người gọi chạy ở TIẾN TRÌNH KHÁC, để số đo chỉ là của server
  const khach = 'let g = 0; Promise.all(Array.from({ length: ' + DONG_THOI + ' }, async () =&gt; { while (g &lt; ' + TONG
    + ') { g++; await (await fetch("http://127.0.0.1:' + PORT + '")).arrayBuffer(); } }))';
  const cpu0 = process.cpuUsage(), t0 = performance.now();
  const ma = await new Promise((r) =&gt; spawn(process.execPath, ['-e', khach], { stdio: 'inherit' }).on('exit', r));
  if (ma !== 0) throw new Error('người gọi lỗi, mã ' + ma);
  const giay = (performance.now() - t0) / 1000, c = process.cpuUsage(cpu0);
  clearInterval(lay);
  const nhan = (c.user + c.system) / 1e6 / giay;
  console.log(TONG + ' request, ' + DONG_THOI + ' đồng thời, xong sau ' + giay.toFixed(2) + ' giây (một lần chạy)');
  console.log('RSS lúc nghỉ ' + MiB(nghi) + ' MiB | RSS đỉnh ' + MiB(dinh) + ' MiB | CPU trung bình ' + nhan.toFixed(2) + ' nhân');
  const tron = (m) =&gt; Math.ceil(m / 32) * 32;
  console.log('Gợi ý khởi điểm (giả định của bài): request = đỉnh làm tròn lên bội 32Mi = ' + tron(MiB(dinh))
    + 'Mi; limit = đỉnh x 1.5 làm tròn = ' + tron(MiB(dinh) * 1.5) + 'Mi');
} finally {
  clearTimeout(chot);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><code>09-heap.mjs</code>:</p>
<pre><code class="language-javascript">// Tiến trình THẬT: heap V8 đầy thì Node tự huỷ, không có ai giết từ ngoài
import { spawnSync } from 'node:child_process';

const an = 'const giu = []; for (;;) giu.push(new Array(10000).fill({}));';
const r = spawnSync(process.execPath, ['--max-old-space-size=32', '-e', an], { encoding: 'utf8', timeout: 15000 });
console.log('heap tối đa 32 MB: code=' + r.status + ' signal=' + r.signal);
const dong = r.stderr.split('&#92;n').find((d) =&gt; d.includes('heap out of memory'));
console.log('stderr: ' + dong);
// shell đổi "chết vì tín hiệu N" thành mã 128 + N
const sh = spawnSync('bash', ['-c', '"$0" --max-old-space-size=32 -e "$1" 2&gt;/dev/null; echo $?', process.execPath, an], { encoding: 'utf8', timeout: 15000 });
console.log('Shell báo mã thoát: ' + sh.stdout.trim());</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>k8s/qos.yaml</code>, sửa cho <code>qos-sidecar-quen</code> thành Guaranteed. Đoán trước, chạy <code>02-qos.mjs</code>, rồi trả tệp về như cũ.</li>
<li>Chạy <code>03-xep-lich.mjs 8</code>. Chỉ sửa một số trong <code>k8s/labflow-api.yaml</code> để cả 8 Pod được xếp, rồi trả lại số cũ.</li>
<li>Chạy <code>04-bop-cpu.mjs 40</code>. Giải thích vì sao limit 500m không còn bị bóp.</li>
<li>Trên kind, làm bước 2 ở mục 13.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 dòng đầu của Pod đó ghi <code>-&gt; Guaranteed</code>; bước 2 không còn dòng Pending; bước 3 bạn nói được quota mỗi chu kỳ lớn hơn việc cần làm; bước 4 bạn đọc được Reason và Exit Code.</p></div>
<p><strong>Lời giải — tự làm xong rồi hãy đọc.</strong></p>
<div class="callout warn">
<p><strong>Bài 1:</strong> thêm cho <code>log-agent</code>: <code>resources: { limits: { cpu: 50m, memory: 32Mi } }</code>. Request tự chép từ limit, hai container đều đủ điều kiện.</p>
<p><strong>Bài 2:</strong> đổi request CPU từ 250m thành 100m. Cả 8 Pod được xếp; worker-2 còn xin tới 1900m/2000m.</p>
<p><strong>Bài 3:</strong> limit 500m cho 50 ms mỗi chu kỳ, việc chỉ cần 40 ms, nên xong trong chu kỳ đầu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Request (suất đăng ký)</span><span class="v">Lượng tài nguyên scheduler dùng để giữ chỗ.</span></div>
<div class="kv"><span class="k">Limit (mức trần)</span><span class="v">Lượng tối đa container được dùng.</span></div>
<div class="kv"><span class="k">Allocatable (phần cấp được)</span><span class="v">Tài nguyên của node dành cho Pod.</span></div>
<div class="kv"><span class="k">Throttling (bóp CPU)</span><span class="v">Bắt chờ chu kỳ sau khi tiêu hết quota.</span></div>
<div class="kv"><span class="k">QoS class (hạng phục vụ)</span><span class="v">Guaranteed, Burstable hoặc BestEffort, suy từ request/limit.</span></div>
<div class="kv"><span class="k">OOMKilled (bị giết vì hết bộ nhớ)</span><span class="v">Lý do kết thúc khi nhân giết container vì bộ nhớ.</span></div>
<div class="kv"><span class="k">Eviction (đuổi Pod)</span><span class="v">kubelet kết thúc Pod để cứu node đang thiếu tài nguyên.</span></div>
<div class="kv"><span class="k">Overcommit (hứa vượt)</span><span class="v">Tổng limit lớn hơn tài nguyên thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Scheduler xếp chỗ theo request; limit được nhân Linux cưỡng chế lúc chạy.</li>
<li>Vượt trần CPU thì bị bóp; vượt trần bộ nhớ thì bị giết.</li>
<li>Guaranteed cần mọi container có request bằng limit cho cả CPU và bộ nhớ.</li>
<li>137 chỉ nói "bị SIGKILL"; muốn biết vì sao phải đọc reason và events.</li>
<li>Node cạn bộ nhớ thì kubelet đuổi Pod vượt request trước, theo priority và mức vượt.</li>
<li>Đo dưới tải rồi mới chọn số, và chừa chỗ cho một Pod thêm khi rollout.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Đơn vị, request, limit và cách chúng được áp dụng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">Điều kiện chính xác của ba hạng QoS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Ngưỡng đuổi, thứ tự đuổi và oom_score_adj.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Resize CPU and Memory Resources</span><span class="lc-sub">Đổi tài nguyên tại chỗ và các giới hạn của nó.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Horizontal Pod Autoscaler|||6.3 — Horizontal Pod Autoscaler",
      slug: "k8s-6-3-hpa",
      type: "LESSON",
      isFreePreview: true,
      description: "Co giãn số Pod theo CPU: cài metrics-server, công thức HPA, behavior tăng/giảm, thử tải và khi nào thêm Pod không cứu được.",
      content: `${SL('k8s-06-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Autoscaling</span>
<h2>The HPA cannot foresee a rush: it measures, takes a ratio and then adds Pods</h2>
<p class="lead">Lab-room booking opens and the whole cohort clicks at once: who raises the replica count, by how much, and who lowers it when things go quiet? After this lesson you can install metrics-server (the component that collects measurements), write a CPU-based HPA, work out by hand how many Pods it will choose, and load-test it to watch it happen.</p>
<div class="callout ok"><p><strong>Recap of</strong> <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>: <code>requests</code> is the reservation the scheduler uses for placement, <code>limits</code> is the ceiling enforced at runtime, and a Pod with no room stays Pending. This lesson builds on it: the HPA computes CPU percentage <em>against that very request</em>.</p></div>
<p>You need: Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code> and the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployments (2.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Services (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probes (6.1)</a>. All files are in the 📦 section; run commands from the folder that contains <code>chay/</code>.</p>

<h3>1. Calling in temporary staff when the restaurant is busy</h3>
<p><strong>Analogy:</strong> the manager of a restaurant chain looks at the kitchens every so often. The written rule says: "each kitchen team should be busy at about 60% of what it signed up for; at least 2 teams, at most 10". Too busy: call another team. Quiet for a while: send some home, but not in a hurry, because customers may come right back.</p>
<p>That is the <strong>HPA</strong> (HorizontalPodAutoscaler). "Horizontal" means it changes the <em>number of Pods</em>, not the strength of each one.</p>
<table><thead><tr><th>Way to add capacity</th><th>What it does</th><th>Everyday picture</th></tr></thead><tbody>
<tr><td>Horizontal — HPA</td><td>Adds or removes identical Pods</td><td>More kitchen teams</td></tr>
<tr><td>Vertical — VPA (VerticalPodAutoscaler: a component that adjusts requests/limits automatically; an add-on, not built into the cluster) or by hand</td><td>Changes a Pod's requests/limits</td><td>A bigger stove for the same team</td></tr>
<tr><td>More machines (node autoscaling)</td><td>Adds nodes to the cluster</td><td>Renting more floor space</td></tr>
</tbody></table>
<p>These are three different layers. The HPA only does the first row: it <strong>does not create machines</strong>. It works on scalable things such as a Deployment or StatefulSet; not on a DaemonSet (one Pod per node).</p>

<h3>2. Where you are in the cluster: a measure – compute – change loop</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · kubelet</span><span class="lz-t">Measures on the node</span><span class="lz-d">The kubelet (the agent on each node) knows how much CPU and memory each container uses.</span></div>
<div class="lz-step"><span class="lz-k">2 · metrics-server</span><span class="lz-t">Collects</span><span class="lz-d">Asks the kubelets, then serves the numbers through the API server under <code>metrics.k8s.io</code>.</span></div>
<div class="lz-step"><span class="lz-k">3 · kube-controller-manager</span><span class="lz-t">The HPA controller computes</span><span class="lz-d">Every 15 seconds by default: read metrics, compare with the target, get a desired Pod count.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">Changes the replica count</span><span class="lz-d">The controller writes the new number to the Deployment (stored in etcd, the state store).</span></div>
<div class="lz-step"><span class="lz-k">5 · ReplicaSet → scheduler → kubelet</span><span class="lz-t">New Pods appear</span><span class="lz-d">Create, place on a node, pull the image, start, pass readiness, and only then does the Service send traffic.</span></div>
</div>
<p>Remember this: between "customers rush in" and "a new Pod serves them" there is the <strong>delay</strong> of all five steps. The HPA reacts; it does not predict. If you know the busy hour in advance, raise <code>minReplicas</code> beforehand.</p>

<h3>3. metrics-server: without it the HPA is blind</h3>
<p>A fresh kind cluster usually has no metrics-server. Without it <code>kubectl top</code> fails and a CPU-based HPA has nothing to compute. It only keeps the <em>latest</em> measurements for autoscaling; the project README says not to use it as a monitoring system. For history you need Prometheus (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">lesson 9.2</a>).</p>
<pre><code class="language-bash">kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json &#92;
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl rollout status deployment/metrics-server -n kube-system
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the rollout reports success; after a moment <code>kubectl top nodes</code> prints one line per node with CPU and memory. In the first seconds it may say there are no metrics yet. Done when: the last command shows numbers for every node. The metrics-server README has a version compatibility table; on an old cluster pick the matching release instead of <code>latest</code>.</p></div>
<div class="callout danger"><p><code>--kubelet-insecure-tls</code> turns off verification of the kubelet's certificate. The README says it is for testing only. kind needs it because the kubelet serving certificates are not signed by the cluster CA (certificate authority). <strong>Do not copy this flag to production.</strong></p></div>

<h3>4. The manifests: the Deployment omits replicas, the HPA owns the number</h3>
<p>The app <code>app/server.mjs</code> has a <code>/report</code> route that deliberately burns CPU (many rounds of SHA-256), standing in for "export the booking report". The code reaches the Pod through a ConfigMap (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>), so no image build is needed. Part of the Deployment:</p>
<pre><code class="language-yaml">spec:
  selector:
    matchLabels: { app: labflow-api }
  template:
    spec:
      containers:
        - name: api
          image: node:22-alpine
          resources:
            requests: { cpu: 200m, memory: 128Mi }
            limits: { memory: 256Mi }</code></pre>
<p>The whole of <code>k8s/hpa.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      selectPolicy: Max
      policies:
        - { type: Percent, value: 100, periodSeconds: 15 }
        - { type: Pods, value: 4, periodSeconds: 15 }
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - { type: Pods, value: 1, periodSeconds: 60 }</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">scaleTargetRef</span><span class="v">Points at the <code>labflow-api</code> Deployment.</span></div>
<div class="kv"><span class="k">minReplicas / maxReplicas</span><span class="v">Never fewer than 2, never more than 10.</span></div>
<div class="kv"><span class="k">averageUtilization</span><span class="v">Target: average CPU equal to 60% of the request.</span></div>
<div class="kv"><span class="k">behavior</span><span class="v">How fast it may grow and shrink (section 8).</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/00-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: v1 Namespace/bai-6-3
labflow-api.yaml: apps/v1 Deployment/labflow-api
labflow-api.yaml: v1 Service/labflow-api
hpa.yaml: autoscaling/v2 HorizontalPodAutoscaler/labflow-api
tao-tai.yaml: apps/v1 Deployment/tao-tai
--- kubectl create configmap --dry-run=client (không cần cụm) ---
ConfigMap/labflow-api-code namespace=bai-6-3 khoá=server.mjs
spec.replicas trong Deployment: không khai (nhường cho HPA)</div>
<p>There is a shortcut: <code>kubectl autoscale deployment labflow-api -n bai-6-3 --min=2 --max=10 --cpu=60%</code> (kubectl 1.34 syntax; older versions use <code>--cpu-percent=60</code>). It needs a real cluster even with <code>--dry-run=client</code>, so this lesson writes the manifest by hand. Keep the manifest in Git rather than typing the command.</p>

<h3>5. "60%" means 60% of the request</h3>
<p>From here on, files <code>01</code>–<code>04</code> are Node simulations of the rules on the <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">Horizontal Pod Autoscaling page</a>. They read the lesson's own YAML files but have no API server, etcd, nodes or real network.</p>
<p>The HPA divides CPU in use by the <strong>CPU request</strong>. Not by the limit, and not by the node's capacity. With identical real usage, changing the request changes the decision:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/02-request.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
3 Pod, mỗi Pod đang dùng 150m CPU THẬT; mục tiêu 60%. Chỉ đổi request:
request 100m       -&gt; utilization 150% -&gt; muốn 8 Pod
request 200m       -&gt; utilization  75% -&gt; muốn 4 Pod
request 500m       -&gt; utilization  30% -&gt; muốn 2 Pod
request KHÔNG KHAI -&gt; utilization không xác định, HPA không làm gì (TARGETS hiện &lt;unknown&gt;)</div>
<p>First line: the request is too low, so just 150m already reads as 150% and the HPA calls for 8 Pods. Third line: the request is too high, so Pods look "idle". So measure and set requests (lesson 6.2) <em>before</em> enabling the HPA. Utilization above 100% is normal when a Pod borrows spare CPU.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling the HPA on a Deployment where one container has no CPU request.</strong> The Pod's utilization is then undefined and the HPA takes no action for that metric. The culprit is often a sidecar (helper container) you forgot about. Set a request on <em>every</em> container, or use the <code>ContainerResource</code> metric type to watch a single container.</p></div>

<h3>6. A formula you can work out by hand</h3>
<pre><code class="language-text">số Pod muốn = ceil( số Pod hiện tại × giá trị hiện tại / giá trị mục tiêu )
ceil = làm tròn LÊN</code></pre>
<p>In English: desired Pods = ceil(current Pods × current value / target value), where ceil rounds <em>up</em>. Example: 3 Pods, CPU 90%, target 60% → ceil(3 × 1.5) = ceil(4.5) = 5 Pods. One anti-jitter rule: if the ratio is within <strong>0.1</strong> of 1 (the default tolerance), nothing happens.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/01-formula.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
mục tiêu 60% | dung sai 0.1 | min 2 max 10
đang có | CPU hiện tại | tỉ lệ | kết quả
      3 |          90% |  1.50 | 5 Pod
      3 |          63% |  1.05 | 3 Pod  (trong dung sai, giữ nguyên)
      3 |          67% |  1.12 | 4 Pod
      3 |          55% |  0.92 | 3 Pod  (trong dung sai, giữ nguyên)
      4 |          30% |  0.50 | 2 Pod
      3 |          10% |  0.17 | 2 Pod  (công thức ra 1, bị kẹp vào 2..10)
      6 |         200% |  3.33 | 10 Pod  (công thức ra 20, bị kẹp vào 2..10)</div>
<p>The simulator prints in Vietnamese; the columns are current Pods, current CPU, ratio and result. Compare 63% with 67%: 63% is inside the tolerance so nothing moves, 67% is outside so a Pod is added. Try your own numbers: <code>node chay/k8s-6-3-hpa/01-formula.mjs 5 80</code> (5 Pods, CPU 80%). This program assumes every Pod is ready and measured.</p>
<p>The tolerance can also be set per HPA with <code>behavior.scaleUp.tolerance</code> and <code>behavior.scaleDown.tolerance</code>. The feature arrived in Kubernetes 1.33 as alpha (disabled by default, behind the feature gate, a switch that turns a feature on, named <code>HPAConfigurableTolerance</code>) and is stable since 1.37. On a cluster older than 1.37, check the gate before using it, otherwise the field you set may have no effect.</p>

<h3>7. With missing data the HPA guesses cautiously</h3>
<p>A newborn Pod is not ready yet, or has no measurement. The HPA does not naively ignore it:</p>
<table><thead><tr><th>Situation</th><th>The HPA assumes</th><th>Why</th></tr></thead><tbody>
<tr><td>Wants to scale up; some Pods unready or unmeasured</td><td>Those Pods use 0%</td><td>Avoid overshooting upward</td></tr>
<tr><td>Wants to scale down; some Pods unmeasured</td><td>That Pod uses 100% of the target</td><td>Avoid overshooting downward</td></tr>
<tr><td>Recomputing reverses direction or lands within tolerance</td><td>Do nothing</td><td>Wait for clearer data</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/03-conservative.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
request 200m, mục tiêu 60%
A. 4 Pod: 2 sẵn sàng dùng 180m, 2 Pod mới CHƯA sẵn sàng
   đo được 90% | nếu tính ẩu: 6 Pod | HPA (thận trọng): 4 Pod
B. 4 Pod: 3 dùng 60m, 1 Pod THIẾU số đo (đang muốn giảm)
   đo được 30% | nếu tính ẩu: 2 Pod | HPA (thận trọng): 3 Pod
C. 4 Pod: 2 dùng 140m, 2 chưa sẵn sàng
   đo được 70% | nếu tính ẩu: 5 Pod | HPA (thận trọng): 4 Pod</div>
<p>Each case shows the measured value, the careless answer and the HPA answer. Case A: two old Pods are at 90%, but two new ones are about to start working. The HPA waits for them instead of adding more. Pods being deleted or already Failed are not counted.</p>
<p><strong>Where does the 4 in case A come from?</strong> Each Pod requests 200m and the target is 60%. The HPA calculates twice:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pass 1</span><span class="lz-t">Ready Pods only</span><span class="lz-d">(180 + 180) / (2 × 200) = 90% &gt; 60%: it wants to scale UP.</span></div>
<div class="lz-step"><span class="lz-k">Pass 2</span><span class="lz-t">Count the 2 new Pods as 0</span><span class="lz-d">(180 + 180 + 0 + 0) / (4 × 200) = 45% &lt; 60%.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Stay at 4 Pods</span><span class="lz-d">The direction flipped from up to down, so the HPA does nothing: the count remains the current 4.</span></div>
</div>
<p>The careless calculation applies 90% to all 4 Pods: ceil(4 × 90 / 60) = 6, adding 2 more while the 2 just added have not started working yet.</p>
<p>Two cluster-wide settings deal with CPU at startup: <code>--horizontal-pod-autoscaler-initial-readiness-delay</code> (default 30 seconds) and <code>--horizontal-pod-autoscaler-cpu-initialization-period</code> (default 5 minutes). They keep the HPA from being fooled by the CPU spike while an app boots (a Spring Boot JVM, for instance). The simulator in this lesson does not reproduce them.</p>
<p><strong>Several metrics at once</strong> (say CPU and memory): the HPA computes each one and takes the <strong>largest Pod count</strong>. If one metric cannot be read while the others ask for a scale-down, it does not scale down.</p>
<p>Scaling on memory often disappoints: adding Pods does not make old Pods give memory back, and Node or the JVM may hold on to what they allocated. The Pod count goes up easily and comes down reluctantly.</p>

<h3>8. behavior: grow fast, shrink slowly</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Formula</span><span class="lz-v">A desired Pod count from the current measurements.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Stabilization window</span><span class="lz-v">When shrinking, take the <strong>highest</strong> number computed over the last 300 seconds (default).</span></div>
<div class="lz-layer"><span class="lz-k">3 · Rate policies</span><span class="lz-v">How many Pods may be added or removed per period at most.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Floor and ceiling</span><span class="lz-v">Clamp to minReplicas..maxReplicas.</span></div>
</div>
<p>Without <code>behavior</code> the defaults are: <strong>up</strong> with no waiting, at most 100% or 4 Pods more every 15 seconds (whichever is larger); <strong>down</strong> with a 300-second window, after which up to 100% may be removed every 15 seconds (never below the floor). Our file keeps the default for scaling up and sets a slower scale-down: 1 Pod per 60 seconds.</p>
<p>Now the whole timeline. The scenario in <code>k8s/load.yaml</code> gives load as the total CPU the service needs: 100m when quiet, 1500m from second 60, quiet again at second 300.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    25% |              1 | 2
    60 | 1500m |   2 (2)        |   375% |             13 | 6
    75 | 1500m |   6 (2)        |   375% |             13 | 10
    90 | 1500m |  10 (6)        |   125% |             13 | 10
   105 | 1500m |  10 (10)       |    75% |             13 | 10
   300 |  100m |  10 (10)       |     5% |              1 | 10
   585 |  100m |  10 (10)       |     5% |              1 | 9
…
Tổng kết: 9 lần đổi số Pod | tạo thêm 8 | xoá 7 | cuối cùng 3 Pod</div>
<p>Columns: time, load, Pods (ready), average CPU, what the formula wants, what gets set. Piece by piece:</p>
<ul>
<li><strong>Second 60:</strong> the formula wants 13, the policy only allows 6 (4 more).</li>
<li><strong>Second 75:</strong> the 4 new Pods are not ready; even the cautious calculation says it is not enough, so it grows again and hits the ceiling of 10.</li>
<li><strong>Second 105:</strong> all 10 Pods are up and still at 75% (above target). The formula wants 13, the ceiling holds 10. Time to revisit the ceiling or optimise the app.</li>
<li><strong>Seconds 300 → 585:</strong> load is gone yet no Pod is removed: the 300-second window still remembers 13.</li>
<li><strong>After that:</strong> one Pod fewer every 60 seconds. The full table ends at 3 Pods at second 960.</li>
</ul>
<p>The simulator spreads load evenly and assumes new Pods are ready after 30 seconds and each Node Pod (one main thread) uses at most 1 core. It ignores metric collection delay, the two startup settings of section 7, full nodes and real connection spreading. Timings on a cluster will differ.</p>
<p><strong>What if</strong> there were no stabilization window? <code>k8s/load-wave.yaml</code> swings the load every 60 seconds between 700m and 200m. Window of 0 seconds:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs load-wave.yaml 0</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load-wave.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 0s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
  (bảng từng nhịp được ẩn, chỉ in tổng kết)
Tổng kết: 11 lần đổi số Pod | tạo thêm 9 | xoá 5 | cuối cùng 6 Pod</div>
<p>Window of 300 seconds:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs load-wave.yaml 300</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load-wave.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
  (bảng từng nhịp được ẩn, chỉ in tổng kết)
Tổng kết: 1 lần đổi số Pod | tạo thêm 4 | xoá 0 | cuối cùng 6 Pod</div>
<p>The summary lines read: number of changes, Pods created, Pods removed, final count. Same load, but a zero window makes the count bounce (called <strong>flapping</strong>), and every new Pod costs a startup. The price of a long window: you pay for idle Pods a bit longer. When shrinking, the ReplicaSet chooses which Pods to delete by its own order (unscheduled Pods first, then other criteria), and a deleted Pod must shut down gracefully (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>).</p>

<h3>9. Load testing: measure one Pod first, then the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure one replica</span><span class="lz-d">How much CPU does one request cost?</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Estimate</span><span class="lz-d">How many Pods for the expected load? Set min and max.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Load a test cluster</span><span class="lz-d">See whether the HPA behaves as calculated.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stop and wait</span><span class="lz-d">See whether it shrinks smoothly.</span></div>
</div>
<h4>9a. A real measurement on your machine, no cluster needed</h4>
<p><code>05-load-test.mjs</code> starts the real server on port 19940, sends 200 requests with 1, 4 and then 16 concurrent callers, and stops it. Measured on the authoring machine (macOS arm64, Node 26.8.1), yours will differ; this is a single run.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/05-load-test.mjs</code></pre>
<div class="out">đồng thời  1: 126 request/giây | p95 10 ms | CPU mỗi request 6.0 ms
đồng thời  4: 168 request/giây | p95 33 ms | CPU mỗi request 5.8 ms
đồng thời 16: 168 request/giây | p95 182 ms | CPU mỗi request 5.9 ms
Ước lượng (giả định 100 request/giây): cần 586m CPU; mỗi Pod nhắm 120m -&gt; khoảng 5 Pod
server đã tắt (một lần chạy)</div>
<p>Lines show concurrency, requests per second, p95 and CPU per request. From 4 to 16 callers throughput stays at 168 while p95 (95% of requests are faster than this) grows from 33 to 182 ms. The server is <strong>saturated</strong>: more callers only lengthen the queue.</p>
<p>The estimate: 100 requests/second × about 5.9 ms of CPU ≈ 586m. Each Pod aims at 60% of 200m, which is 120m, so about 5 Pods. Assumptions: CPU per request stays constant, a node vCPU is as strong as a core of the authoring machine (usually untrue), and CPU unrelated to requests is ignored. Recompute: <code>node chay/k8s-6-3-hpa/05-load-test.mjs 300</code>.</p>
<h4>9b. Load testing on your kind cluster</h4>
<p>Open two terminal windows. Window 1 deploys the app and the HPA:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-3-hpa/k8s/00-namespace.yaml
kubectl create configmap labflow-api-code -n bai-6-3 --from-file=chay/k8s-6-3-hpa/app/server.mjs
kubectl apply -f chay/k8s-6-3-hpa/k8s/labflow-api.yaml
kubectl apply -f chay/k8s-6-3-hpa/k8s/hpa.yaml
kubectl get hpa labflow-api -n bai-6-3 --watch</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at first the TARGETS column may be <code>&lt;unknown&gt;</code>, then a percentage against 60%. The Deployment declares no replicas so it starts with 1 Pod, after which the HPA lifts it to the floor of 2. Done when: TARGETS has a number and REPLICAS is 2.</p></div>
<p>Window 2 has three steps; <strong>copy one block at a time</strong>. Pasting all three at once deletes the load generator after a few seconds and you will not see the HPA scale up.</p>
<p><strong>Step A — start the load:</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml</code></pre>
<p><strong>Step B — wait a few minutes</strong>, watching window 1 until REPLICAS rises, then observe (safe to repeat):</p>
<pre><code class="language-bash">kubectl top pods -n bai-6-3
kubectl get pods -n bai-6-3 -o wide
kubectl describe hpa labflow-api -n bai-6-3</code></pre>
<p><strong>Step C — only after you have finished observing</strong>, delete the load generator, then keep watching window 1 to see the Pod count fall:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml</code></pre>
<p>Keep the <code>bai-6-3</code> namespace because section 10 still uses it; the cleanup command is at the end of the 🧪 Practice section.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after one to a few minutes of load, TARGETS goes above 60% and REPLICAS rises; <code>describe</code> has rescale events. After deleting the load generator the count does not drop at once: it waits out the 300-second window, then removes one Pod at a time. Done when: you have written down the peak Pod count and when the first Pod was removed. The peak depends on your machine; do not compare it with the simulation.</p></div>
<p><code>tao-tai</code> (the load generator) runs <code>wget</code> in a loop: enough to watch the HPA, <em>not</em> enough to measure latency seriously. You will study proper load scenarios in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Load testing 2.1</a>. Only generate load against systems you own.</p>
<div class="callout warn"><p><strong>Long-lived connections leave new Pods idle.</strong> A Service balances <em>connections</em>, not requests. A client holding an HTTP keep-alive or gRPC connection keeps hitting the old Pod even after new ones exist. Symptom: the HPA adds Pods and the old ones stay hot. Check per-Pod CPU with <code>kubectl top pods</code>.</p></div>

<h3>10. The HPA is not moving: where to look</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">TARGETS is unknown?</div><div class="lz-nsub">metrics-server not running, missing CPU request, or Pods not ready.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Numbers but no growth?</div><div class="lz-nsub">Within the 10% tolerance, or already at maxReplicas.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">REPLICAS up but Pods Pending?</div><div class="lz-nsub">No room by requests (lesson 6.2). The HPA adds no nodes.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Enough Pods, still slow?</div><div class="lz-nsub">The bottleneck is elsewhere: database, external API, connections piled on one Pod.</div></div></div>
</div>
<pre><code class="language-bash">kubectl describe hpa labflow-api -n bai-6-3
kubectl get apiservice v1beta1.metrics.k8s.io
kubectl get --raw /apis/metrics.k8s.io/v1beta1/namespaces/bai-6-3/pods
kubectl logs -n kube-system deployment/metrics-server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>describe</code> has Conditions and Events sections; the APIService shows Available as True when metrics-server is healthy; the <code>--raw</code> command returns JSON listing CPU and memory per Pod. Done when: you can explain the three conditions below for your own HPA.</p></div>
<table><thead><tr><th>Condition</th><th>The question it answers</th></tr></thead><tbody>
<tr><td><code>AbleToScale</code></td><td>Can the HPA read and update the scale, and is anything holding it back?</td></tr>
<tr><td><code>ScalingActive</code></td><td>Can it compute? False usually means metrics cannot be fetched.</td></tr>
<tr><td><code>ScalingLimited</code></td><td>Was the desired count cut by the floor or ceiling? If True for long, revisit min/max.</td></tr>
</tbody></table>
<p>One deliberate case: set the Deployment to <code>replicas: 0</code> while <code>minReplicas</code> is above 0 and the HPA stops adjusting it (maintenance mode) until you reactivate it. Letting the HPA itself go to zero (<code>minReplicas: 0</code>) needs an object or external metric (measured outside the Pods, such as queue length); CPU will not do, because zero Pods have no CPU to measure. The version matters too: scaling to zero sits behind the <code>HPAScaleToZero</code> feature gate (a switch that turns a feature on), which only became beta and enabled by default in Kubernetes 1.37; before that it is alpha and disabled by default. The gate must be on in both kube-apiserver and kube-controller-manager.</p>

<h3>11. The HPA and Git fighting over one number</h3>
<p>If the manifest says <code>replicas: 2</code>, every <code>kubectl apply</code> drags the count back to 2, right in the middle of the rush. Then the HPA pushes it up again. A tug of war.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — shipping a hotfix at peak time and watching Pods fall from 10 to 2.</strong> Avoid it: remove <code>spec.replicas</code> from the manifest once an HPA exists. Be careful the first time on a running Deployment: a removed field may fall back to the default of 1. The HPA docs have a migration section: first run <code>kubectl apply edit-last-applied deployment/labflow-api -n bai-6-3</code>, delete <code>spec.replicas</code> from the remembered configuration in the editor, save and exit; only then delete the <code>replicas</code> line in Git. With server-side apply, follow the field ownership transfer steps in the same section.</p></div>
<p>The Kustomize overlay case was discussed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>. GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>) is the same: what Git does not declare, the sync tool does not fight over.</p>

<h3>12. When more Pods do not help</h3>
<table><thead><tr><th>Bottleneck</th><th>Why a CPU-based HPA does not help</th><th>Direction</th></tr></thead><tbody>
<tr><td>Waiting on an external API (an LLM call, say)</td><td>I/O waiting means low CPU, so the HPA thinks it is idle</td><td>Queue, concurrency limits, custom metrics</td></tr>
<tr><td>Slow PostgreSQL</td><td>More Pods means more queries piling in</td><td>Indexes, cache, a pooler (a middle layer that gathers and shares database connections, for example PgBouncer)</td></tr>
<tr><td>Jobs piling up for workers</td><td>CPU does not say how long the queue is</td><td>Scale on queue length (the KEDA project, for example)</td></tr>
<tr><td>The cluster is full</td><td>New Pods stay Pending</td><td>Add nodes or autoscale nodes</td></tr>
</tbody></table>
<p><strong>Do this arithmetic before choosing a ceiling.</strong> Suppose each Pod opens a pool of 10 connections, PostgreSQL has <code>max_connections</code> 100 (the usual default) and reserves 3 for superusers:</p>
<pre><code class="language-text">10 Pod x 10 kết nối = 100 &gt; 100 - 3 = 97 chỗ dùng được
Đang rolling update với maxSurge 25%: tối đa 10 + 3 = 13 Pod -&gt; 130 kết nối</code></pre>
<p>In English: 10 Pods × 10 connections = 100, more than the 97 usable slots; during a rolling update with maxSurge 25% there can be 13 Pods, so 130 connections. The HPA works "correctly" and the system still fails for lack of connections. Compute <code>maxReplicas × pool</code> first. And do not let VPA rewrite the CPU request of a Deployment that scales on CPU: the two controllers will skew each other.</p>

<h4>A real incident: more nodes needed, but no IP addresses left</h4>
<p>Source: <a href="https://deploy.live/blog/when-gke-ran-out-of-ip-addresses/" target="_blank" rel="noopener">When GKE ran out of IP addresses</a> (3 February 2020) on Dmitri Lerko's personal blog; the k8s.af list attributes it to loveholidays. It is a <strong>node autoscaling</strong> incident (the GKE Cluster Autoscaler); the original post does not mention the HPA.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Symptom</span><span class="lz-t">A deploy hangs for about an hour</span><span class="lz-d">It normally takes minutes. About half of the new Pods run, the rest stay Pending with a <code>FailedScheduling</code> event.</span></div>
<div class="lz-step"><span class="lz-k">Clue</span><span class="lz-t">The autoscaler cannot add nodes</span><span class="lz-d">A <code>ScaleUpFailed</code> event says the subnet's IP range is used up (<code>IP space ... is exhausted</code>).</span></div>
<div class="lz-step"><span class="lz-k">Cause</span><span class="lz-t">Every node reserves 256 IPs</span><span class="lz-d">A /16 Pod range holds 65,536 addresses. With at most 110 Pods per node, GKE pre-allocates 256 addresses to each node: 65,536 / 256 = 256 nodes and it is full.</span></div>
<div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Lower the maximum Pods per node</span><span class="lz-d">Done on node pools that do not need many Pods, cutting total IP consumption by about 30%. They also used larger machines in some pools.</span></div>
</div>
<p><strong>Prevention</strong> (lessons drawn here for the HPA, not the original post's words):</p>
<ul>
<li>Before raising <code>maxReplicas</code>, work out how many nodes the cluster can really add: machine quota, IP range, node pool ceiling. Spare CPU on paper is not enough.</li>
<li>Alert when Pods stay Pending for more than a few minutes and when the autoscaler reports <code>ScaleUpFailed</code>.</li>
<li>Rehearse scaling all the way to the ceiling in a production-like environment before you need it.</li>
</ul>
<p>With an HPA the effect would be similar: REPLICAS rises exactly as the formula says but new Pods sit Pending, so watch the number of <em>ready</em> Pods too.</p>

<h3>13. The attacker's angle: making you spend your own money</h3>
<p>Someone hammers an expensive route such as <code>/report</code>. The HPA obediently adds Pods. On a cluster billed per node, if nodes autoscale too the bill grows with the attacker (sometimes called "denial of wallet"). If they do not, the Pod ceiling is used up and real users still wait.</p>
<ul>
<li>Always set <code>maxReplicas</code> from your budget and your database's capacity, not "generously".</li>
<li>Rate limit and authenticate before heavy routes; filter some traffic at the outer layer such as Cloudflare or the Ingress.</li>
<li>Alert when the HPA sits at its ceiling for long, and when Pods grow while real users do not.</li>
<li>Restrict who may edit the HPA with RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>): raising the ceiling or lowering the floor are both dangerous rights.</li>
</ul>

<h3>14. cuongthai.com: what about a single VPS?</h3>
<p>cuongthai.com runs Docker Compose on one VPS with 6 GB of RAM. Running another backend copy on the same machine creates no extra CPU or RAM; it only re-divides them. An HPA is worth it when there is <em>room to spread into</em> (several nodes, or nodes added automatically), load clearly rises and falls, and the app keeps no state in memory.</p>
<p>On one machine: push images and video to R2 (the site already does), cache, and measure where the real bottleneck is. The site's long AI jobs are mostly <em>waiting</em>, and Cloudflare cuts requests longer than roughly 100–125 seconds; that is a reason to stream or run in the background, not to add replicas on CPU. You will study the wider scaling picture in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Operating large systems 2.3</a>.</p>
<p><strong>SWP391 project scenario:</strong> the LabFlow team wants "autoscaling to look impressive". The honest answer at the defence: demonstrate the HPA on kind to prove you understand the mechanism, while one VPS is enough for real use unless measurements say otherwise.</p>

<h3>How companies do it</h3>
<ul>
<li>The HPA lives in Git next to the Deployment and is reviewed like code; dev and prod differ in min/max through overlays. No hand-typed <code>kubectl autoscale</code> against production.</li>
<li>metrics-server is pinned to a version; many managed services preinstall it or offer a switch, so check the provider's docs.</li>
<li>The production floor is usually 2 or more, spread across nodes, with a PDB (lesson 6.4).</li>
<li>Load-test on staging before big events; raise <code>minReplicas</code> ahead of a known busy hour.</li>
<li>Runbook "HPA at ceiling": check ScalingLimited → is the load real → do nodes have room → can the database take it → only then raise the ceiling.</li>
<li>Track cost per namespace; a high floor is money paid even at midnight.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) "What does an HPA do and what does it need?"</strong> Sample: it changes the Pod count based on metrics; for CPU it needs metrics-server and containers with CPU requests. <em>Follow-up:</em> why requests? The percentage is computed against them. <strong>Common mistake:</strong> saying "percent of the limit".</p>
<p><strong>(Intern/fresher) "4 Pods, CPU 90%, target 60%: how many Pods?"</strong> Sample: ceil(4 × 90/60) = 6, then clamped by min/max and rate policies. <em>Follow-up:</em> why does 63% change nothing? The 0.1 tolerance. <strong>Common mistake:</strong> rounding down.</p>
<p><strong>(1–2 years) "TARGETS shows unknown. What do you do?"</strong> Sample: <code>describe hpa</code> for Conditions/Events, check the metrics APIService, metrics-server logs, every container's request, whether Pods are Ready. <em>Follow-up:</em> why can a sidecar break it? Without its request the Pod's utilization is undefined. <strong>Common mistake:</strong> rebuilding the whole cluster.</p>
<p><strong>(3+ years) "The HPA is on but peak hour still takes you down. Why?"</strong> Sample: reaction delay, ceiling reached, full nodes, database bottleneck, wrong metric (I/O-bound work), long-lived connections. <em>Follow-up:</em> why can more Pods make it worse? More connections and queries into a component that does not scale. <strong>Common mistake:</strong> only saying "raise maxReplicas".</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>Put them in <code>chay/k8s-6-3-hpa/</code>. <code>k8s/hpa.yaml</code> is printed in section 4. <code>load.yaml</code> and <code>load-wave.yaml</code> are not Kubernetes manifests but input data for the simulator.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-3</code></pre>
<p><code>k8s/labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - containerPort: 3000
          resources:
            requests: { cpu: 200m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
            timeoutSeconds: 3
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p><code>k8s/tao-tai.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: bai-6-3
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              for i in 1 2 3 4; do
                (while true; do wget -q -O /dev/null http://labflow-api/report; done) &amp;
              done
              wait
          resources:
            requests: { cpu: 50m, memory: 16Mi }
            limits: { memory: 64Mi }</code></pre>
<p><code>k8s/load.yaml</code>:</p>
<pre><code class="language-yaml">podStartSeconds: 30
endSeconds: 960
phases:
  - { from: 0, totalMilli: 100 }
  - { from: 60, totalMilli: 1500 }
  - { from: 300, totalMilli: 100 }</code></pre>
<p><code>k8s/load-wave.yaml</code>:</p>
<pre><code class="language-yaml">podStartSeconds: 30
endSeconds: 600
waveSeconds: 60
phases:
  - { from: 0, totalMilli: 700 }
  - { from: 60, totalMilli: 200 }</code></pre>
<p><code>app/server.mjs</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';

const port = Number(process.env.PORT ?? 3000);
const rounds = Number(process.env.ROUNDS ?? 12000);
let served = 0;

function buildReport() {
  let value = 'labflow';
  for (let i = 0; i &lt; rounds; i++) value = createHash('sha256').update(value).digest('hex');
  return value.slice(0, 12);
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz' || req.url === '/readyz') return res.end('ok&#92;n');
  if (req.url === '/stats') {
    const { user, system } = process.cpuUsage();
    return res.end(JSON.stringify({ served, cpuMs: (user + system) / 1000 }));
  }
  if (req.url === '/report') {
    served++;
    return res.end(buildReport() + '&#92;n');
  }
  res.statusCode = 404;
  res.end('not found&#92;n');
});

server.listen(port);
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(0), Number(process.env.EXIT_AFTER_MS)).unref();</code></pre>
<p><code>rules.mjs</code> (shared calculation rules):</p>
<pre><code class="language-javascript">export const TOLERANCE = 0.1;

export const average = (pods, request) =&gt;
  (pods.reduce((s, p) =&gt; s + p.usage, 0) * 100) / (pods.length * request);

export function recommend(pods, request, target) {
  const current = pods.length;
  const ready = pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null);
  const missing = pods.filter((p) =&gt; p.ready &amp;&amp; p.usage === null);
  const unready = pods.filter((p) =&gt; !p.ready);
  if (!request || ready.length === 0) return { desired: current, utilization: null, ratio: null };
  const utilization = average(ready, request);
  let ratio = utilization / target;
  const up = ratio &gt; 1;
  const keep = (r) =&gt; ({ desired: current, utilization, ratio: r });
  if (missing.length === 0 &amp;&amp; (!up || unready.length === 0)) {
    if (Math.abs(1 - ratio) &lt;= TOLERANCE) return keep(ratio);
    return { desired: Math.ceil(ratio * ready.length), utilization, ratio };
  }
  const assumed = [
    ...ready,
    ...missing.map(() =&gt; ({ usage: up ? 0 : (request * target) / 100 })),
    ...(up ? unready.map(() =&gt; ({ usage: 0 })) : []),
  ];
  const newRatio = average(assumed, request) / target;
  if (Math.abs(1 - newRatio) &lt;= TOLERANCE || newRatio &gt; 1 !== up) return keep(newRatio);
  const desired = Math.ceil(newRatio * assumed.length);
  if ((up &amp;&amp; desired &lt; current) || (!up &amp;&amp; desired &gt; current)) return keep(newRatio);
  return { desired, utilization, ratio: newRatio };
}</code></pre>
<p><code>read.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(new URL('k8s/' + file, import.meta.url), 'utf8'));
export const hpa = () =&gt; load('hpa.yaml')[0].spec;
export const cpuRequest = () =&gt; {
  const text = load('labflow-api.yaml')[0].spec.template.spec.containers[0].resources.requests.cpu;
  return String(text).endsWith('m') ? parseInt(text, 10) : Number(text) * 1000;
};
export const SIM = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling';</code></pre>
<p><code>00-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { load } from './read.mjs';

for (const file of ['00-namespace.yaml', 'labflow-api.yaml', 'hpa.yaml', 'tao-tai.yaml']) {
  for (const doc of load(file)) console.log(file + ': ' + doc.apiVersion + ' ' + doc.kind + '/' + doc.metadata.name);
}
const out = execFileSync('kubectl', ['create', 'configmap', 'labflow-api-code', '-n', 'bai-6-3',
  '--from-file=chay/k8s-6-3-hpa/app/server.mjs', '--dry-run=client', '-o', 'yaml'],
{ encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });
const map = yaml.load(out);
console.log('--- kubectl create configmap --dry-run=client (không cần cụm) ---');
console.log(map.kind + '/' + map.metadata.name + ' namespace=' + map.metadata.namespace + ' khoá=' + Object.keys(map.data).join(','));
console.log('spec.replicas trong Deployment: ' + (load('labflow-api.yaml')[0].spec.replicas ?? 'không khai (nhường cho HPA)'));</code></pre>
<p><code>01-formula.mjs</code>:</p>
<pre><code class="language-javascript">import { hpa, SIM } from './read.mjs';
import { TOLERANCE } from './rules.mjs';

const spec = hpa();
const target = spec.metrics[0].resource.target.averageUtilization;
const decide = (current, value) =&gt; {
  const ratio = value / target;
  const raw = Math.abs(1 - ratio) &lt;= TOLERANCE ? current : Math.ceil(current * ratio);
  const final = Math.min(spec.maxReplicas, Math.max(spec.minReplicas, raw));
  const note = Math.abs(1 - ratio) &lt;= TOLERANCE ? 'trong dung sai, giữ nguyên'
    : final !== raw ? 'công thức ra ' + raw + ', bị kẹp vào ' + spec.minReplicas + '..' + spec.maxReplicas : '';
  return { ratio, final, note };
};
console.log(SIM);
console.log('mục tiêu ' + target + '% | dung sai ' + TOLERANCE + ' | min ' + spec.minReplicas + ' max ' + spec.maxReplicas);
console.log('đang có | CPU hiện tại | tỉ lệ | kết quả');
const cases = process.argv[2]
  ? [[Number(process.argv[2]), Number(process.argv[3])]]
  : [[3, 90], [3, 63], [3, 67], [3, 55], [4, 30], [3, 10], [6, 200]];
for (const [current, value] of cases) {
  const { ratio, final, note } = decide(current, value);
  console.log(String(current).padStart(7) + ' | ' + (value + '%').padStart(12) + ' | ' + ratio.toFixed(2).padStart(5)
    + ' | ' + final + ' Pod' + (note ? '  (' + note + ')' : ''));
}</code></pre>
<p><code>02-request.mjs</code>:</p>
<pre><code class="language-javascript">import { hpa, cpuRequest, SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const target = hpa().metrics[0].resource.target.averageUtilization;
console.log(SIM);
console.log('3 Pod, mỗi Pod đang dùng 150m CPU THẬT; mục tiêu ' + target + '%. Chỉ đổi request:');
for (const request of [100, cpuRequest(), 500, null]) {
  const pods = [1, 2, 3].map(() =&gt; ({ ready: true, usage: 150 }));
  const r = recommend(pods, request, target);
  console.log('request ' + String(request ? request + 'm' : 'KHÔNG KHAI').padEnd(10) + ' -&gt; '
    + (r.utilization === null ? 'utilization không xác định, HPA không làm gì (TARGETS hiện &lt;unknown&gt;)'
      : 'utilization ' + String(Math.round(r.utilization)).padStart(3) + '% -&gt; muốn ' + r.desired + ' Pod'));
}</code></pre>
<p><code>03-conservative.mjs</code>:</p>
<pre><code class="language-javascript">import { SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const pod = (usage, ready = true) =&gt; ({ ready, usage });
const show = (title, pods) =&gt; {
  const naive = Math.ceil((pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null)
    .reduce((s, p) =&gt; s + p.usage, 0) / pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null).length / 200) * 100 / 60 * pods.length);
  const r = recommend(pods, 200, 60);
  console.log(title);
  console.log('   đo được ' + Math.round(r.utilization) + '% | nếu tính ẩu: ' + naive + ' Pod | HPA (thận trọng): ' + r.desired + ' Pod');
};
console.log(SIM);
console.log('request 200m, mục tiêu 60%');
show('A. 4 Pod: 2 sẵn sàng dùng 180m, 2 Pod mới CHƯA sẵn sàng', [pod(180), pod(180), pod(0, false), pod(0, false)]);
show('B. 4 Pod: 3 dùng 60m, 1 Pod THIẾU số đo (đang muốn giảm)', [pod(60), pod(60), pod(60), pod(null)]);
show('C. 4 Pod: 2 dùng 140m, 2 chưa sẵn sàng', [pod(140), pod(140), pod(0, false), pod(0, false)]);</code></pre>
<p><code>04-timeline.mjs</code>:</p>
<pre><code class="language-javascript">import { load, hpa, cpuRequest, SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const file = process.argv[2] ?? 'load.yaml';
const input = load(file)[0];
const spec = hpa();
const request = cpuRequest();
const target = spec.metrics[0].resource.target.averageUtilization;
const up = spec.behavior.scaleUp;
const down = spec.behavior.scaleDown;
const downWindow = process.argv[3] === undefined ? down.stabilizationWindowSeconds : Number(process.argv[3]);
const TICK = 15;
const ONE_CORE = 1000;

const demandAt = (t) =&gt; {
  if (input.waveSeconds) return input.phases[Math.floor(t / input.waveSeconds) % input.phases.length].totalMilli;
  return input.phases.filter((p) =&gt; p.from &lt;= t).at(-1).totalMilli;
};
let pods = Array.from({ length: spec.minReplicas }, () =&gt; ({ readyAt: 0 }));
const history = [];
const changes = [];
let created = 0;
let removed = 0;

function limit(t, current, wanted) {
  const rules = wanted &gt; current ? up : down;
  const sign = wanted &gt; current ? 1 : -1;
  const allowed = rules.policies.map((p) =&gt; {
    const base = current - changes.filter((c) =&gt; c.t &gt; t - p.periodSeconds &amp;&amp; Math.sign(c.delta) === sign)
      .reduce((s, c) =&gt; s + c.delta, 0);
    if (p.type === 'Pods') return base + sign * p.value;
    return sign &gt; 0 ? Math.ceil(base * (1 + p.value / 100)) : Math.floor(base * (1 - p.value / 100));
  });
  const pickBig = (rules.selectPolicy ?? 'Max') === 'Max';
  const edge = (sign &gt; 0) === pickBig ? Math.max(...allowed) : Math.min(...allowed);
  return sign &gt; 0 ? Math.min(wanted, Math.max(current, edge)) : Math.max(wanted, Math.min(current, edge));
}

console.log(SIM);
console.log(file + ' | Pod mới sẵn sàng sau ' + input.podStartSeconds + 's | cửa sổ ổn định khi giảm ' + downWindow + 's');
console.log('  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành');
const every = process.argv[3] !== undefined || input.waveSeconds ? false : true;
let last = '';
for (let t = 0; t &lt;= input.endSeconds; t += TICK) {
  const demand = demandAt(t);
  const ready = pods.filter((p) =&gt; p.readyAt &lt;= t).length;
  const share = Math.min(ONE_CORE, demand / ready);
  const view = pods.map((p) =&gt; (p.readyAt &lt;= t ? { ready: true, usage: share } : { ready: false, usage: 0 }));
  const current = pods.length;
  const r = recommend(view, request, target);
  history.push({ t, desired: r.desired });
  const within = (w) =&gt; history.filter((h) =&gt; h.t === t || h.t &gt; t - w).map((h) =&gt; h.desired);
  let next = current;
  next = Math.max(next, Math.min(...within(up.stabilizationWindowSeconds)));
  next = Math.min(next, Math.max(...within(downWindow)));
  if (next !== current) next = limit(t, current, next);
  next = Math.min(spec.maxReplicas, Math.max(spec.minReplicas, next));
  const key = [demand, current, ready, next].join();
  if (every &amp;&amp; key !== last) {
    console.log(String(t).padStart(6) + ' | ' + (demand + 'm').padStart(5) + ' | ' + (String(current).padStart(3) + ' (' + ready + ')').padEnd(14)
      + ' | ' + (Math.round(r.utilization) + '%').padStart(6) + ' | ' + String(r.desired).padStart(14) + ' | ' + next);
    last = [demand, next, ready, next].join();
  }
  if (next &gt; current) {
    created += next - current;
    for (let i = current; i &lt; next; i++) pods.push({ readyAt: t + input.podStartSeconds });
  } else if (next &lt; current) {
    removed += current - next;
    pods = pods.slice(0, next);
  }
  if (next !== current) changes.push({ t, delta: next - current });
}
if (!every) console.log('  (bảng từng nhịp được ẩn, chỉ in tổng kết)');
console.log('Tổng kết: ' + changes.length + ' lần đổi số Pod | tạo thêm ' + created + ' | xoá ' + removed + ' | cuối cùng ' + pods.length + ' Pod');</code></pre>
<p><code>05-load-test.mjs</code>:</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { hpa, cpuRequest } from './read.mjs';

const port = 19940;
const base = 'http://127.0.0.1:' + port;
const total = 200;
const assumedRps = Number(process.argv[2] ?? 100);
const server = spawn(process.execPath, [fileURLToPath(new URL('app/server.mjs', import.meta.url))],
  { env: { ...process.env, PORT: String(port), EXIT_AFTER_MS: '18000' }, stdio: 'inherit' });
try {
  for (let i = 0; i &lt; 50; i++) {
    try { await fetch(base + '/healthz'); break; } catch { await sleep(100); }
  }
  const stats = async () =&gt; (await fetch(base + '/stats')).json();
  for (const concurrency of [1, 4, 16]) {
    const before = await stats();
    const times = [];
    let sent = 0;
    const start = performance.now();
    await Promise.all(Array.from({ length: concurrency }, async () =&gt; {
      while (sent &lt; total) {
        sent++;
        const t0 = performance.now();
        await (await fetch(base + '/report')).text();
        times.push(performance.now() - t0);
      }
    }));
    const seconds = (performance.now() - start) / 1000;
    const after = await stats();
    times.sort((a, b) =&gt; a - b);
    const cpu = (after.cpuMs - before.cpuMs) / (after.served - before.served);
    console.log('đồng thời ' + String(concurrency).padStart(2) + ': ' + Math.round(total / seconds) + ' request/giây | p95 '
      + times[Math.floor(times.length * 0.95)].toFixed(0) + ' ms | CPU mỗi request ' + cpu.toFixed(1) + ' ms');
    if (concurrency === 16) {
      const need = cpu * assumedRps;
      const perPod = (cpuRequest() * hpa().metrics[0].resource.target.averageUtilization) / 100;
      console.log('Ước lượng (giả định ' + assumedRps + ' request/giây): cần ' + Math.round(need) + 'm CPU; mỗi Pod nhắm '
        + perPod + 'm -&gt; khoảng ' + Math.ceil(need / perPod) + ' Pod');
    }
  }
} finally {
  server.kill('SIGTERM');
  await once(server, 'exit');
  console.log('server đã tắt (một lần chạy)');
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/k8s-6-3-hpa/01-formula.mjs 4 90</code>. Before pressing Enter, calculate by hand and write it down.</li>
<li>In <code>k8s/hpa.yaml</code> change <code>maxReplicas</code> to 6 and run <code>04-timeline.mjs</code>: how does the last column change, and what is the average CPU while busy?</li>
<li>Restore 10. In <code>k8s/labflow-api.yaml</code> change the CPU request to <code>500m</code> and run again: why is the peak lower? Then restore <code>200m</code>.</li>
<li>Run <code>05-load-test.mjs 300</code>: how many Pods does the estimate give, and is a ceiling of 10 enough by that estimate?</li>
<li>If you have a kind cluster: do section 9b and note the peak Pod count and when shrinking starts. When you are done with the lesson, run the cleanup command at the end of this section.</li>
</ol><p><strong>Done when:</strong> in step 1 your hand calculation and the program both give 6 Pods; you can explain steps 2 and 3 with the formula; (with a cluster) you saw REPLICAS rise under load and fall after stopping it.</p></div>

<h4>Answers for steps 2–4 — try them yourself before reading on</h4>
<p><strong>Step 2 (ceiling 6).</strong> The simulator prints in Vietnamese; the columns are the same as in section 8.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    25% |              1 | 2
    60 | 1500m |   2 (2)        |   375% |             13 | 6
    90 | 1500m |   6 (6)        |   125% |             13 | 6
…
Tổng kết: 5 lần đổi số Pod | tạo thêm 4 | xoá 4 | cuối cùng 2 Pod</div>
<p>The peak is 6 Pods and average CPU while busy is 125% = 1500 / (6 × 200). The formula still wants 13 Pods but the ceiling holds it at 6, so the Pods stay overloaded for the whole rush.</p>
<p><strong>Step 3 (ceiling 10, request 500m).</strong></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    10% |              1 | 2
    60 | 1500m |   2 (2)        |   150% |              5 | 5
    90 | 1500m |   5 (5)        |    60% |              5 | 5
…
Tổng kết: 4 lần đổi số Pod | tạo thêm 3 | xoá 3 | cuối cùng 2 Pod</div>
<p>The peak is 5 Pods at 60% CPU, because 1500 / (500 × 60%) = 5. The real load is unchanged; a larger request lets each Pod use 300m instead of 120m before the HPA calls for more. In exchange, each Pod reserves more CPU on its node.</p>
<p><strong>Step 4 (300 requests/second).</strong> At 5.9 ms of CPU per request: 300 × 5.9 = 1770m; 1770 / 120 = 14.75, rounded up to about 15 Pods. A ceiling of 10 is not enough by this estimate. If your machine measures something else the result will differ; put your own number into the same calculation.</p>
<p><strong>Cleanup at the end of the lesson</strong> (if you used a cluster). This deletes the <code>bai-6-3</code> namespace and everything in it; press Ctrl+C in the window running <code>--watch</code>. metrics-server lives in <code>kube-system</code>, so it stays.</p>
<pre><code class="language-bash">kubectl delete namespace bai-6-3</code></pre>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HorizontalPodAutoscaler</span><span class="v">The object that changes the Pod count according to measured metrics.</span></div>
<div class="kv"><span class="k">metrics-server</span><span class="v">Collects current CPU and memory from kubelets for the HPA and kubectl top.</span></div>
<div class="kv"><span class="k">utilization</span><span class="v">Usage divided by request, as a percentage.</span></div>
<div class="kv"><span class="k">tolerance</span><span class="v">A small deviation that is ignored, 0.1 by default.</span></div>
<div class="kv"><span class="k">stabilization window</span><span class="v">How far back earlier recommendations are considered, to avoid hasty changes.</span></div>
<div class="kv"><span class="k">flapping</span><span class="v">The Pod count bouncing up and down with a swinging load.</span></div>
<div class="kv"><span class="k">load test</span><span class="v">Deliberately creating load to see how the system reacts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The HPA changes the <strong>number of Pods</strong> and adds no machines; for CPU it needs metrics-server and CPU requests.</li>
<li>Formula: ceil(current × value / target), ignored within 0.1, then clamped to min/max.</li>
<li>Unready or unmeasured Pods are treated cautiously.</li>
<li>By default it grows fast and shrinks after a 300-second window; <code>behavior</code> tunes both.</li>
<li>Once you use an HPA, remove <code>spec.replicas</code> from the manifest.</li>
<li>Load-test and size the ceiling against the database too; if the bottleneck is not CPU, a CPU-based HPA will not save you.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Horizontal Pod Autoscaling</span><span class="lc-sub">The algorithm, tolerance, default behavior and how to drop spec.replicas.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">HPA Walkthrough</span><span class="lc-sub">The official hands-on guide, including the status conditions.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">metrics-server</span><span class="lc-sub">Installation, requirements, version compatibility and what it is not for.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Co giãn tự động</span>
<h2>HPA không đoán trước được khách đông: nó đo, chia tỉ lệ rồi thêm Pod</h2>
<p class="lead">Đúng giờ mở đăng ký phòng lab, cả khoá bấm cùng lúc: ai tăng số bản sao, tăng bao nhiêu, và khi vắng thì ai giảm? Học xong, bạn cài được metrics-server (thành phần thu số đo), viết được HPA co giãn theo CPU, tự tính được nó sẽ chọn mấy Pod, và thử tải để thấy tận mắt.</p>
<div class="callout ok"><p><strong>Nhắc lại</strong> <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>: <code>requests</code> là suất đăng ký để bộ lập lịch xếp chỗ, <code>limits</code> là trần cưỡng chế lúc chạy, và hết chỗ thì Pod nằm Pending. Bài này dùng tiếp: HPA tính phần trăm CPU <em>trên chính con số request đó</em>.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code> và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployment (2.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probe (6.1)</a>. Mọi tệp của bài nằm ở mục 📦; chạy lệnh từ thư mục chứa <code>chay/</code>.</p>

<h3>1. Gọi thêm nhân viên thời vụ khi quán đông</h3>
<p><strong>Liên tưởng:</strong> quản lý chuỗi quán cứ một lúc lại đi nhìn các bếp. Quy định ghi sẵn: "mỗi tổ bếp nên bận khoảng 60% sức đã đăng ký; ít nhất 2 tổ, nhiều nhất 10 tổ". Bận quá thì gọi thêm tổ. Rảnh lâu thì cho bớt về, nhưng không vội: khách có thể quay lại ngay.</p>
<p>Đó là <strong>HPA</strong> (HorizontalPodAutoscaler, bộ tự co giãn ngang). "Ngang" nghĩa là đổi <em>số Pod</em>, không đổi sức của từng Pod.</p>
<table><thead><tr><th>Cách thêm sức</th><th>Làm gì</th><th>Đời thường</th></tr></thead><tbody>
<tr><td>Ngang (horizontal) — HPA</td><td>Thêm hoặc bớt Pod giống nhau</td><td>Thêm tổ bếp</td></tr>
<tr><td>Dọc (vertical) — VPA (VerticalPodAutoscaler: bộ tự chỉnh request/limit, cài thêm, không có sẵn trong cụm) hoặc sửa tay</td><td>Đổi request/limit của Pod</td><td>Đổi cho tổ cũ cái bếp to hơn</td></tr>
<tr><td>Thêm máy (node autoscaling)</td><td>Thêm node vào cụm</td><td>Thuê thêm mặt bằng</td></tr>
</tbody></table>
<p>Ba tầng này khác nhau. HPA chỉ làm hàng đầu: nó <strong>không tạo ra máy mới</strong>. HPA dùng được cho thứ co giãn được như Deployment hay StatefulSet; DaemonSet (mỗi node một Pod) thì không.</p>

<h3>2. Bạn đang ở đâu trong cụm: một vòng đo – tính – sửa</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · kubelet</span><span class="lz-t">Đo trên node</span><span class="lz-d">kubelet (tác nhân trên mỗi node) biết mỗi container đang dùng bao nhiêu CPU và bộ nhớ.</span></div>
<div class="lz-step"><span class="lz-k">2 · metrics-server</span><span class="lz-t">Gom số đo</span><span class="lz-d">Hỏi các kubelet, rồi bày ra qua API server dưới nhóm <code>metrics.k8s.io</code>.</span></div>
<div class="lz-step"><span class="lz-k">3 · kube-controller-manager</span><span class="lz-t">HPA controller tính</span><span class="lz-d">Mặc định 15 giây một lượt: đọc số đo, so với mục tiêu, ra số Pod mong muốn.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">Sửa số bản sao</span><span class="lz-d">Controller ghi số mới vào Deployment (lưu trong etcd, kho trạng thái).</span></div>
<div class="lz-step"><span class="lz-k">5 · ReplicaSet → scheduler → kubelet</span><span class="lz-t">Pod mới ra đời</span><span class="lz-d">Tạo Pod, xếp node, kéo ảnh, chạy, chờ readiness đạt rồi Service mới gửi khách tới.</span></div>
</div>
<p>Điều phải nhớ: giữa "khách ùa vào" và "Pod mới nhận khách" có <strong>độ trễ</strong> của cả năm bước. HPA phản ứng, không tiên đoán. Biết trước giờ đông (giờ mở đăng ký) thì nâng <code>minReplicas</code> từ trước.</p>

<h3>3. metrics-server: không có nó thì HPA mù</h3>
<p>Cụm kind mới dựng thường chưa có metrics-server. Thiếu nó, <code>kubectl top</code> không chạy và HPA theo CPU không có số để tính. Nó chỉ giữ số đo <em>gần nhất</em> để phục vụ co giãn; README của dự án nói rõ đừng dùng nó làm hệ giám sát. Muốn xem lịch sử thì cần Prometheus (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">bài 9.2</a>).</p>
<pre><code class="language-bash">kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json &#92;
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl rollout status deployment/metrics-server -n kube-system
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout báo thành công; sau một lúc <code>kubectl top nodes</code> in mỗi node một dòng có CPU và bộ nhớ. Vài giây đầu có thể báo chưa có số đo. Đạt khi: lệnh cuối ra số cho mọi node. README của metrics-server có bảng bản nào hợp với Kubernetes bản nào; cụm cũ thì chọn bản tương ứng thay vì <code>latest</code>.</p></div>
<div class="callout danger"><p><code>--kubelet-insecure-tls</code> tắt việc kiểm chứng chỉ của kubelet. README ghi chỉ dùng để thử nghiệm. Cần nó trên kind vì chứng chỉ phục vụ của kubelet không được CA (tổ chức ký chứng chỉ) của cụm ký. <strong>Không chép cờ này lên production.</strong></p></div>

<h3>4. Manifest: Deployment không ghi replicas, HPA giữ con số</h3>
<p>App <code>app/server.mjs</code> có <code>/report</code> cố tình đốt CPU (băm SHA-256 nhiều vòng), thay cho việc "xuất báo cáo đặt phòng". Code vào Pod qua ConfigMap (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>), đỡ phải build ảnh. Trích Deployment:</p>
<pre><code class="language-yaml">spec:
  selector:
    matchLabels: { app: labflow-api }
  template:
    spec:
      containers:
        - name: api
          image: node:22-alpine
          resources:
            requests: { cpu: 200m, memory: 128Mi }
            limits: { memory: 256Mi }</code></pre>
<p>Toàn bộ <code>k8s/hpa.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      selectPolicy: Max
      policies:
        - { type: Percent, value: 100, periodSeconds: 15 }
        - { type: Pods, value: 4, periodSeconds: 15 }
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - { type: Pods, value: 1, periodSeconds: 60 }</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">scaleTargetRef (đối tượng bị co giãn)</span><span class="v">Chỉ vào Deployment <code>labflow-api</code>.</span></div>
<div class="kv"><span class="k">minReplicas / maxReplicas (sàn / trần)</span><span class="v">Không bao giờ ít hơn 2, không bao giờ nhiều hơn 10.</span></div>
<div class="kv"><span class="k">averageUtilization (mức dùng trung bình)</span><span class="v">Mục tiêu: CPU trung bình bằng 60% request.</span></div>
<div class="kv"><span class="k">behavior (cách cư xử)</span><span class="v">Được tăng và giảm nhanh cỡ nào (mục 8).</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/00-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: v1 Namespace/bai-6-3
labflow-api.yaml: apps/v1 Deployment/labflow-api
labflow-api.yaml: v1 Service/labflow-api
hpa.yaml: autoscaling/v2 HorizontalPodAutoscaler/labflow-api
tao-tai.yaml: apps/v1 Deployment/tao-tai
--- kubectl create configmap --dry-run=client (không cần cụm) ---
ConfigMap/labflow-api-code namespace=bai-6-3 khoá=server.mjs
spec.replicas trong Deployment: không khai (nhường cho HPA)</div>
<p>Có lệnh tạo nhanh: <code>kubectl autoscale deployment labflow-api -n bai-6-3 --min=2 --max=10 --cpu=60%</code> (cú pháp của kubectl 1.34; bản cũ dùng <code>--cpu-percent=60</code>). Lệnh này cần cụm thật, kể cả khi thêm <code>--dry-run=client</code>, nên bài viết manifest bằng tay. Hãy giữ manifest trong Git thay vì gõ lệnh.</p>

<h3>5. "60%" là 60% của request</h3>
<p>Từ mục này, các tệp <code>01</code>–<code>04</code> là mô phỏng Node theo quy tắc ở <a href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">trang Horizontal Pod Autoscaling</a>. Chúng đọc đúng tệp YAML của bài, nhưng không có API server, etcd, node hay mạng thật.</p>
<p>HPA lấy CPU đang dùng chia cho <strong>CPU request</strong>. Không phải chia cho limit, cũng không phải cho sức của node. Cùng một mức dùng thật, đổi request là đổi quyết định:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/02-request.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
3 Pod, mỗi Pod đang dùng 150m CPU THẬT; mục tiêu 60%. Chỉ đổi request:
request 100m       -&gt; utilization 150% -&gt; muốn 8 Pod
request 200m       -&gt; utilization  75% -&gt; muốn 4 Pod
request 500m       -&gt; utilization  30% -&gt; muốn 2 Pod
request KHÔNG KHAI -&gt; utilization không xác định, HPA không làm gì (TARGETS hiện &lt;unknown&gt;)</div>
<p>Dòng đầu: request quá thấp nên chỉ dùng 150m đã thành 150%, HPA gọi 8 Pod. Dòng ba: request quá cao nên Pod trông "rảnh". Vì vậy phải đo rồi đặt request (bài 6.2) <em>trước</em> khi bật HPA. Utilization lớn hơn 100% là bình thường khi Pod mượn CPU rảnh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật HPA cho Deployment mà một container không khai CPU request.</strong> Khi đó utilization của Pod không xác định và HPA không làm gì với chỉ số này. Cái bẫy hay nằm ở sidecar (container phụ) bạn không để ý. Khai request cho <em>mọi</em> container, hoặc dùng loại chỉ số <code>ContainerResource</code> để chỉ nhìn một container.</p></div>

<h3>6. Công thức, tự tính được bằng tay</h3>
<pre><code class="language-text">số Pod muốn = ceil( số Pod hiện tại × giá trị hiện tại / giá trị mục tiêu )
ceil = làm tròn LÊN</code></pre>
<p>Ví dụ: 3 Pod, CPU 90%, mục tiêu 60% → ceil(3 × 1,5) = ceil(4,5) = 5 Pod. Có thêm một luật chống giật: tỉ lệ cách 1 không quá <strong>0,1</strong> (dung sai mặc định) thì bỏ qua.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/01-formula.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
mục tiêu 60% | dung sai 0.1 | min 2 max 10
đang có | CPU hiện tại | tỉ lệ | kết quả
      3 |          90% |  1.50 | 5 Pod
      3 |          63% |  1.05 | 3 Pod  (trong dung sai, giữ nguyên)
      3 |          67% |  1.12 | 4 Pod
      3 |          55% |  0.92 | 3 Pod  (trong dung sai, giữ nguyên)
      4 |          30% |  0.50 | 2 Pod
      3 |          10% |  0.17 | 2 Pod  (công thức ra 1, bị kẹp vào 2..10)
      6 |         200% |  3.33 | 10 Pod  (công thức ra 20, bị kẹp vào 2..10)</div>
<p>So dòng 63% với 67%: 63% nằm trong dung sai nên đứng yên, 67% vượt nên thêm Pod. Tự thử số của bạn: <code>node chay/k8s-6-3-hpa/01-formula.mjs 5 80</code> (5 Pod, CPU 80%). Chương trình này giả sử mọi Pod đều sẵn sàng và có số đo.</p>
<p>Dung sai còn khai riêng được cho từng HPA bằng <code>behavior.scaleUp.tolerance</code> và <code>behavior.scaleDown.tolerance</code>. Tính năng này có từ Kubernetes 1.33 dạng alpha (tắt mặc định, feature gate, tức công tắc bật tính năng, tên <code>HPAConfigurableTolerance</code>), stable (ổn định) từ 1.37. Cụm cũ hơn 1.37 phải kiểm gate trước khi dùng, nếu không trường bạn khai có thể không có tác dụng.</p>

<h3>7. Thiếu số đo thì HPA đoán theo hướng thận trọng</h3>
<p>Pod vừa sinh chưa sẵn sàng, hoặc chưa có số đo. HPA không bỏ qua chúng một cách ngây thơ:</p>
<table><thead><tr><th>Tình huống</th><th>HPA giả định</th><th>Để làm gì</th></tr></thead><tbody>
<tr><td>Đang muốn tăng, có Pod chưa sẵn sàng hoặc thiếu số đo</td><td>Các Pod đó dùng 0%</td><td>Không tăng quá tay</td></tr>
<tr><td>Đang muốn giảm, có Pod thiếu số đo</td><td>Pod đó dùng 100% mức mục tiêu</td><td>Không giảm quá tay</td></tr>
<tr><td>Tính lại mà đổi chiều, hoặc rơi vào dung sai</td><td>Không làm gì</td><td>Chờ số đo rõ hơn</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/03-conservative.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
request 200m, mục tiêu 60%
A. 4 Pod: 2 sẵn sàng dùng 180m, 2 Pod mới CHƯA sẵn sàng
   đo được 90% | nếu tính ẩu: 6 Pod | HPA (thận trọng): 4 Pod
B. 4 Pod: 3 dùng 60m, 1 Pod THIẾU số đo (đang muốn giảm)
   đo được 30% | nếu tính ẩu: 2 Pod | HPA (thận trọng): 3 Pod
C. 4 Pod: 2 dùng 140m, 2 chưa sẵn sàng
   đo được 70% | nếu tính ẩu: 5 Pod | HPA (thận trọng): 4 Pod</div>
<p>Ca A: hai Pod cũ đang 90%, nhưng hai Pod mới sắp vào ca. HPA chờ chúng thay vì gọi thêm. Pod đang bị xoá hoặc đã Failed thì không được tính.</p>
<p><strong>Con số 4 của ca A ở đâu ra?</strong> Mỗi Pod xin 200m, mục tiêu 60%. HPA tính hai lượt:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Chỉ nhìn Pod sẵn sàng</span><span class="lz-d">(180 + 180) / (2 × 200) = 90% &gt; 60%: đang muốn TĂNG.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">Coi 2 Pod mới dùng 0</span><span class="lz-d">(180 + 180 + 0 + 0) / (4 × 200) = 45% &lt; 60%.</span></div>
<div class="lz-step"><span class="lz-k">Kết luận</span><span class="lz-t">Giữ nguyên 4 Pod</span><span class="lz-d">Chiều đổi từ tăng sang giảm nên HPA không làm gì: số Pod vẫn là 4 đang có.</span></div>
</div>
<p>"Tính ẩu" thì lấy 90% áp cho cả 4 Pod: ceil(4 × 90 / 60) = 6, tức gọi thêm 2 Pod trong khi 2 Pod vừa gọi còn chưa kịp làm việc.</p>
<p>Còn hai mốc cấu hình ở cấp cụm cho CPU lúc khởi động: <code>--horizontal-pod-autoscaler-initial-readiness-delay</code> (mặc định 30 giây) và <code>--horizontal-pod-autoscaler-cpu-initialization-period</code> (mặc định 5 phút). Chúng giúp HPA không bị lừa bởi cú vọt CPU khi app khởi động (JVM của Spring Boot chẳng hạn). Mô phỏng của bài không tái hiện hai mốc này.</p>
<p><strong>Nhiều chỉ số cùng lúc</strong> (CPU và bộ nhớ chẳng hạn): HPA tính riêng từng chỉ số rồi lấy <strong>số Pod lớn nhất</strong>. Nếu một chỉ số không đọc được mà các chỉ số còn lại đòi giảm, nó không giảm.</p>
<p>Co giãn theo bộ nhớ thường gây thất vọng: thêm Pod không làm Pod cũ trả bộ nhớ, và Node hay JVM có thể giữ bộ nhớ đã xin. Số Pod dễ lên mà khó xuống.</p>

<h3>8. behavior: tăng nhanh, giảm chậm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Công thức</span><span class="lz-v">Ra số Pod muốn từ số đo hiện tại.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Cửa sổ ổn định</span><span class="lz-v">stabilization window: khi giảm, lấy số <strong>cao nhất</strong> trong các lần tính 300 giây vừa qua (mặc định).</span></div>
<div class="lz-layer"><span class="lz-k">3 · Chính sách tốc độ</span><span class="lz-v">policies: mỗi khoảng thời gian được thêm hoặc bớt tối đa bao nhiêu.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Sàn và trần</span><span class="lz-v">Kẹp vào minReplicas..maxReplicas.</span></div>
</div>
<p>Không khai <code>behavior</code> thì mặc định: <strong>tăng</strong> không chờ, mỗi 15 giây được thêm tối đa 100% hoặc 4 Pod (lấy cái nhiều hơn); <strong>giảm</strong> có cửa sổ 300 giây, sau đó được bớt tới 100% mỗi 15 giây (nhưng không dưới sàn). Tệp của bài giữ phần tăng giống mặc định, còn phần giảm tự đặt chậm hơn: mỗi 60 giây bớt 1 Pod.</p>
<p>Giờ xem cả dòng thời gian. Kịch bản trong <code>k8s/load.yaml</code>: tải tính bằng tổng CPU cả dịch vụ cần, 100m lúc vắng, vọt lên 1500m ở giây 60, hết đông ở giây 300.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    25% |              1 | 2
    60 | 1500m |   2 (2)        |   375% |             13 | 6
    75 | 1500m |   6 (2)        |   375% |             13 | 10
    90 | 1500m |  10 (6)        |   125% |             13 | 10
   105 | 1500m |  10 (10)       |    75% |             13 | 10
   300 |  100m |  10 (10)       |     5% |              1 | 10
   585 |  100m |  10 (10)       |     5% |              1 | 9
…
Tổng kết: 9 lần đổi số Pod | tạo thêm 8 | xoá 7 | cuối cùng 3 Pod</div>
<p>Đọc từng khúc:</p>
<ul>
<li><strong>Giây 60:</strong> công thức muốn 13 nhưng chính sách chỉ cho lên 6 (thêm 4).</li>
<li><strong>Giây 75:</strong> 4 Pod mới chưa sẵn sàng; tính thận trọng vẫn thiếu nên lên tiếp, bị trần 10 chặn.</li>
<li><strong>Giây 105:</strong> đủ 10 Pod mà vẫn 75% (hơn mục tiêu). Công thức muốn 13, trần giữ 10. Đây là lúc xem lại trần hoặc tối ưu app.</li>
<li><strong>Giây 300 → 585:</strong> tải đã hết nhưng chưa giảm Pod nào: cửa sổ 300 giây còn nhớ con số 13.</li>
<li><strong>Sau đó:</strong> cứ 60 giây bớt 1 Pod. Bảng đầy đủ kết thúc ở 3 Pod tại giây 960.</li>
</ul>
<p>Mô phỏng chia tải đều, giả sử Pod mới sẵn sàng sau 30 giây và mỗi Pod Node (một luồng chính) dùng tối đa 1 nhân. Nó bỏ qua độ trễ thu số đo, hai mốc khởi động ở mục 7, việc node hết chỗ và cách chia kết nối thật. Số giây trên cụm sẽ khác.</p>
<p><strong>Nếu… thì sao</strong> bỏ cửa sổ ổn định? <code>k8s/load-wave.yaml</code> cho tải đổi qua lại mỗi 60 giây giữa 700m và 200m. Cửa sổ 0 giây:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs load-wave.yaml 0</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load-wave.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 0s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
  (bảng từng nhịp được ẩn, chỉ in tổng kết)
Tổng kết: 11 lần đổi số Pod | tạo thêm 9 | xoá 5 | cuối cùng 6 Pod</div>
<p>Cửa sổ 300 giây:</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/04-timeline.mjs load-wave.yaml 300</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load-wave.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
  (bảng từng nhịp được ẩn, chỉ in tổng kết)
Tổng kết: 1 lần đổi số Pod | tạo thêm 4 | xoá 0 | cuối cùng 6 Pod</div>
<p>Cùng tải, cửa sổ 0 làm số Pod nhấp nhô (gọi là <strong>flapping</strong>), mỗi lần tạo Pod lại tốn công khởi động. Cái giá của cửa sổ dài: trả tiền cho Pod rảnh thêm một lúc. Khi bớt, ReplicaSet chọn Pod để xoá theo thứ tự riêng (Pod chưa xếp được trước, rồi tới các tiêu chí khác), và Pod bị xoá phải tắt êm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>).</p>

<h3>9. Thử tải: đo một Pod trước, rồi mới thử cả cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo một bản sao</span><span class="lz-d">Mỗi request tốn bao nhiêu CPU?</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ước lượng</span><span class="lz-d">Tải dự kiến cần mấy Pod? Đặt min, max.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bắn tải lên cụm thử</span><span class="lz-d">Xem HPA có đúng như tính không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dừng tải, chờ</span><span class="lz-d">Xem nó thu về có êm không.</span></div>
</div>
<h4>9a. Đo thật trên máy bạn, không cần cụm</h4>
<p><code>05-load-test.mjs</code> bật server thật ở cổng 19940, gửi 200 request với 1, 4, rồi 16 người gọi đồng thời, sau đó tắt. Đo trên máy soạn (macOS arm64, Node 26.8.1), máy bạn sẽ khác; đây là một lần chạy.</p>
<pre><code class="language-bash">node chay/k8s-6-3-hpa/05-load-test.mjs</code></pre>
<div class="out">đồng thời  1: 126 request/giây | p95 10 ms | CPU mỗi request 6.0 ms
đồng thời  4: 168 request/giây | p95 33 ms | CPU mỗi request 5.8 ms
đồng thời 16: 168 request/giây | p95 182 ms | CPU mỗi request 5.9 ms
Ước lượng (giả định 100 request/giây): cần 586m CPU; mỗi Pod nhắm 120m -&gt; khoảng 5 Pod
server đã tắt (một lần chạy)</div>
<p>Nhìn hai dòng cuối của phần đo: từ 4 lên 16 người gọi, thông lượng đứng ở 168 nhưng p95 (95% request nhanh hơn mức này) tăng từ 33 lên 182 ms. Server đã <strong>bão hoà</strong>: thêm người gọi chỉ làm dài hàng chờ.</p>
<p>Phép ước lượng: 100 request/giây × khoảng 5,9 ms CPU ≈ 586m. Mỗi Pod nhắm 60% của 200m là 120m, nên khoảng 5 Pod. Giả định: CPU mỗi request không đổi, một vCPU trên node mạnh như một nhân máy soạn (thường không đúng), và bỏ qua phần CPU không phụ thuộc request. Tự tính lại: <code>node chay/k8s-6-3-hpa/05-load-test.mjs 300</code>.</p>
<h4>9b. Thử tải trên cụm kind</h4>
<p>Mở hai cửa sổ terminal. Cửa sổ 1 dựng app và HPA:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-3-hpa/k8s/00-namespace.yaml
kubectl create configmap labflow-api-code -n bai-6-3 --from-file=chay/k8s-6-3-hpa/app/server.mjs
kubectl apply -f chay/k8s-6-3-hpa/k8s/labflow-api.yaml
kubectl apply -f chay/k8s-6-3-hpa/k8s/hpa.yaml
kubectl get hpa labflow-api -n bai-6-3 --watch</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lúc đầu cột TARGETS có thể là <code>&lt;unknown&gt;</code>, rồi thành một phần trăm so với 60%. Deployment không ghi replicas nên khởi đầu 1 Pod, sau đó HPA kéo lên sàn 2. Đạt khi: TARGETS có số và REPLICAS là 2.</p></div>
<p>Cửa sổ 2 làm ba bước, <strong>chép từng khối một</strong>. Dán cả ba cùng lúc thì bộ tạo tải bị xoá sau vài giây và bạn không thấy HPA tăng.</p>
<p><strong>Bước A — bật tải:</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml</code></pre>
<p><strong>Bước B — chờ vài phút</strong>, nhìn cửa sổ 1 tới khi REPLICAS tăng, rồi quan sát (chạy lại được nhiều lần):</p>
<pre><code class="language-bash">kubectl top pods -n bai-6-3
kubectl get pods -n bai-6-3 -o wide
kubectl describe hpa labflow-api -n bai-6-3</code></pre>
<p><strong>Bước C — chỉ khi đã quan sát xong</strong> mới xoá bộ tạo tải, rồi tiếp tục nhìn cửa sổ 1 để thấy số Pod giảm:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml</code></pre>
<p>Giữ lại namespace <code>bai-6-3</code> vì mục 10 còn dùng; lệnh dọn nằm ở cuối phần 🧪 Thực hành.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau một đến vài phút có tải, TARGETS vượt 60% và REPLICAS tăng; <code>describe</code> có sự kiện đổi số bản sao. Sau khi xoá bộ tạo tải, số Pod chưa giảm ngay mà đợi qua cửa sổ 300 giây rồi giảm từng Pod. Đạt khi: bạn ghi được số Pod đỉnh và thời điểm Pod đầu tiên bị bớt. Số Pod đỉnh tuỳ máy, đừng so với mô phỏng.</p></div>
<p><code>tao-tai</code> dùng <code>wget</code> trong vòng lặp: đủ để thấy HPA, <em>không</em> đủ để đo độ trễ nghiêm túc. Kịch bản tải đúng cách bạn sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Load testing 2.1</a>. Chỉ bắn tải vào hệ thống của chính bạn.</p>
<div class="callout warn"><p><strong>Kết nối giữ lâu làm Pod mới ngồi chơi.</strong> Service chia theo <em>kết nối</em>, không theo request. Client giữ một kết nối HTTP keep-alive hay gRPC thì vẫn dồn vào Pod cũ dù đã có Pod mới. Triệu chứng: HPA tăng Pod mà Pod cũ vẫn nóng. Xem CPU từng Pod bằng <code>kubectl top pods</code>.</p></div>

<h3>10. HPA đứng im: đọc đâu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">TARGETS là unknown?</div><div class="lz-nsub">metrics-server chưa chạy, thiếu CPU request, hoặc Pod chưa sẵn sàng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có số nhưng không tăng?</div><div class="lz-nsub">Trong dung sai 10%, hoặc đã chạm maxReplicas.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">REPLICAS tăng mà Pod Pending?</div><div class="lz-nsub">Hết chỗ theo request (bài 6.2). HPA không thêm node.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pod đủ mà vẫn chậm?</div><div class="lz-nsub">Nghẽn ở chỗ khác: cơ sở dữ liệu, API ngoài, kết nối dồn một Pod.</div></div></div>
</div>
<pre><code class="language-bash">kubectl describe hpa labflow-api -n bai-6-3
kubectl get apiservice v1beta1.metrics.k8s.io
kubectl get --raw /apis/metrics.k8s.io/v1beta1/namespaces/bai-6-3/pods
kubectl logs -n kube-system deployment/metrics-server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>describe</code> có phần Conditions và Events; APIService ở trạng thái Available là True khi metrics-server khoẻ; lệnh <code>--raw</code> trả JSON liệt kê CPU, bộ nhớ từng Pod. Đạt khi: bạn giải thích được ba condition dưới đây của HPA mình.</p></div>
<table><thead><tr><th>Condition (điều kiện trạng thái)</th><th>Hỏi gì</th></tr></thead><tbody>
<tr><td><code>AbleToScale</code></td><td>HPA có đọc và sửa được số bản sao không, có đang bị hãm không?</td></tr>
<tr><td><code>ScalingActive</code></td><td>HPA có đang tính được không? False thường là lỗi lấy số đo.</td></tr>
<tr><td><code>ScalingLimited</code></td><td>Số muốn có bị sàn hoặc trần cắt không? True lâu thì xem lại min/max.</td></tr>
</tbody></table>
<p>Một trường hợp cố ý: đặt <code>replicas: 0</code> cho Deployment trong khi <code>minReplicas</code> lớn hơn 0 thì HPA ngừng điều chỉnh (chế độ bảo trì) cho tới khi bạn bật lại. Còn để HPA tự co về 0 (<code>minReplicas: 0</code>) cần chỉ số loại object hoặc external (lấy từ ngoài Pod, ví dụ độ dài hàng đợi); CPU thì không, vì 0 Pod thì không có CPU để đo. Còn phải xét phiên bản: việc co về 0 nằm sau feature gate (công tắc bật tính năng) <code>HPAScaleToZero</code>, đến Kubernetes 1.37 mới là beta và bật mặc định; các bản trước đó là alpha, tắt mặc định. Gate phải bật ở cả kube-apiserver và kube-controller-manager.</p>

<h3>11. HPA và Git cùng giành một con số</h3>
<p>Nếu manifest ghi <code>replicas: 2</code>, mỗi lần <code>kubectl apply</code> lại kéo số Pod về 2, đúng lúc đang đông. Rồi HPA kéo lên lại. Hai bên giằng co.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — deploy bản vá giữa giờ cao điểm và số Pod tụt từ 10 về 2.</strong> Cách tránh: bỏ <code>spec.replicas</code> khỏi manifest khi đã có HPA. Cẩn thận lần gỡ đầu trên Deployment đang chạy: trường bị bỏ có thể về mặc định 1. Tài liệu HPA có mục chuyển đổi: trước hết chạy <code>kubectl apply edit-last-applied deployment/labflow-api -n bai-6-3</code>, trong trình soạn thảo xoá <code>spec.replicas</code> khỏi bản ghi nhớ, lưu và thoát; rồi mới xoá dòng <code>replicas</code> trong Git. Nếu dùng server-side apply thì làm theo hướng dẫn chuyển quyền sở hữu trường trong cùng mục đó.</p></div>
<p>Với overlay Kustomize đã nói ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>. Với GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>) cũng vậy: Git không khai thì công cụ đồng bộ không giành.</p>

<h3>12. Khi thêm Pod không cứu được</h3>
<table><thead><tr><th>Nghẽn ở đâu</th><th>Vì sao HPA theo CPU không giúp</th><th>Hướng xử lý</th></tr></thead><tbody>
<tr><td>Chờ API ngoài (ví dụ gọi LLM)</td><td>Chờ I/O thì CPU thấp, HPA tưởng đang rảnh</td><td>Hàng đợi, giới hạn đồng thời, chỉ số tuỳ chỉnh</td></tr>
<tr><td>PostgreSQL chậm</td><td>Thêm Pod là thêm truy vấn đổ vào</td><td>Chỉ mục, cache, pooler (lớp trung gian gom và dùng chung kết nối CSDL, ví dụ PgBouncer)</td></tr>
<tr><td>Hàng việc dồn ở worker</td><td>CPU không nói hàng đợi dài bao nhiêu</td><td>Co giãn theo độ dài hàng đợi (ví dụ dự án KEDA)</td></tr>
<tr><td>Cụm hết chỗ</td><td>Pod mới Pending</td><td>Thêm node hoặc tự co giãn node</td></tr>
</tbody></table>
<p><strong>Phép tính phải làm trước khi đặt trần.</strong> Giả sử mỗi Pod mở pool 10 kết nối, PostgreSQL để <code>max_connections</code> 100 (mặc định thường gặp) và giữ 3 chỗ cho superuser:</p>
<pre><code class="language-text">10 Pod x 10 kết nối = 100 &gt; 100 - 3 = 97 chỗ dùng được
Đang rolling update với maxSurge 25%: tối đa 10 + 3 = 13 Pod -&gt; 130 kết nối</code></pre>
<p>HPA chạy "đúng" mà hệ thống vẫn sập vì hết kết nối. Hãy tính <code>maxReplicas × pool</code> trước. Đừng cho VPA tự sửa request CPU của chính Deployment đang co giãn theo CPU: hai bộ điều khiển sẽ làm lệch nhau.</p>

<h4>Sự cố thật: cần thêm node nhưng hết địa chỉ IP</h4>
<p>Nguồn: bài <a href="https://deploy.live/blog/when-gke-ran-out-of-ip-addresses/" target="_blank" rel="noopener">When GKE ran out of IP addresses</a> (03/02/2020) trên blog cá nhân của Dmitri Lerko; danh mục k8s.af ghi đây là sự cố của loveholidays. Đây là sự cố của <strong>tự co giãn node</strong> (Cluster Autoscaler của GKE); bài gốc không nhắc tới HPA.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Dấu hiệu</span><span class="lz-t">Deploy treo cả tiếng</span><span class="lz-d">Việc thường mất vài phút. Khoảng một nửa Pod mới chạy, nửa còn lại Pending với sự kiện <code>FailedScheduling</code>.</span></div>
<div class="lz-step"><span class="lz-k">Manh mối</span><span class="lz-t">Autoscaler không thêm được node</span><span class="lz-d">Sự kiện <code>ScaleUpFailed</code>, báo dải IP của subnet đã cạn (<code>IP space ... is exhausted</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nguyên nhân</span><span class="lz-t">Mỗi node giữ sẵn 256 IP</span><span class="lz-d">Dải Pod /16 có 65.536 địa chỉ. Với tối đa 110 Pod mỗi node, GKE cấp trước 256 địa chỉ cho từng node: 65.536 / 256 = 256 node là hết.</span></div>
<div class="lz-step"><span class="lz-k">Xử lý</span><span class="lz-t">Giảm số Pod tối đa mỗi node</span><span class="lz-d">Làm ở những node pool không cần nhiều Pod, tổng IP tiêu thụ giảm khoảng 30%. Họ cũng tăng cỡ máy ở một số pool.</span></div>
</div>
<p><strong>Cách phòng</strong> (bài học rút ra cho HPA, không phải lời của bài gốc):</p>
<ul>
<li>Trước khi nâng <code>maxReplicas</code>, tính xem cụm thêm được tối đa bao nhiêu node: hạn mức máy, dải IP, trần của node pool. Còn ít CPU trống trên giấy chưa đủ.</li>
<li>Báo động khi có Pod Pending quá vài phút và khi autoscaler báo <code>ScaleUpFailed</code>.</li>
<li>Thử giãn tới đúng trần trên môi trường giống thật, trước khi cần đến nó.</li>
</ul>
<p>Với HPA, hậu quả sẽ tương tự: REPLICAS tăng đúng công thức nhưng Pod mới nằm Pending, nên phải nhìn cả số Pod <em>sẵn sàng</em>.</p>

<h3>13. Góc kẻ xấu: làm bạn tự tốn tiền</h3>
<p>Ai đó bắn liên tục vào một đường tốn CPU như <code>/report</code>. HPA ngoan ngoãn thêm Pod. Trên cụm trả tiền theo node, nếu node cũng tự co giãn thì hoá đơn tăng theo kẻ phá (đôi khi gọi là "denial of wallet", đánh vào ví). Nếu không, trần Pod bị chiếm hết và người thật vẫn chờ.</p>
<ul>
<li>Luôn đặt <code>maxReplicas</code> theo ngân sách và sức của cơ sở dữ liệu, không đặt cho "thoải mái".</li>
<li>Giới hạn tốc độ (rate limit) và xác thực trước các đường nặng; chặn bớt ở lớp ngoài như Cloudflare hay Ingress.</li>
<li>Báo động khi HPA nằm ở trần lâu, và khi số Pod tăng mà lượng người dùng thật không tăng.</li>
<li>Giới hạn ai được sửa HPA bằng RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>): nâng trần hoặc hạ sàn đều là quyền nguy hiểm.</li>
</ul>

<h3>14. cuongthai.com: một VPS thì sao</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS 6 GB RAM. Chạy thêm bản backend trên cùng máy không tạo thêm CPU hay RAM; nó chỉ chia lại. HPA đáng dùng khi có <em>chỗ trống để giãn ra</em> (nhiều node, hoặc node tự thêm), tải lên xuống rõ rệt, và app không giữ trạng thái trong bộ nhớ.</p>
<p>Còn ở một máy: đẩy ảnh và video ra R2 (trang đã làm), cache, đo xem nghẽn thật ở đâu. Việc AI chạy lâu của trang chủ yếu là <em>chờ</em>, và Cloudflare cắt request quá khoảng 100–125 giây; đó là lý do để stream hoặc chạy nền, không phải để thêm bản sao theo CPU. Bức tranh co giãn rộng hơn bạn sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Vận hành hệ thống lớn 2.3</a>.</p>
<p><strong>Tình huống đồ án SWP391:</strong> nhóm LabFlow muốn "có autoscaling cho oai". Câu trả lời trung thực khi bảo vệ: demo HPA trên kind để chứng minh hiểu cơ chế, còn chạy thật thì một VPS là đủ nếu chưa có số đo cho thấy ngược lại.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>HPA nằm trong Git cạnh Deployment, review như mã; dev và prod khác min/max bằng overlay. Không <code>kubectl autoscale</code> tay lên production.</li>
<li>metrics-server được ghim phiên bản; nhiều dịch vụ managed cài sẵn hoặc có tuỳ chọn bật, kiểm tài liệu của nhà cung cấp.</li>
<li>Sàn production thường từ 2 trở lên, trải nhiều node, kèm PDB (bài 6.4).</li>
<li>Thử tải trên staging trước sự kiện lớn; nâng <code>minReplicas</code> trước giờ đông đã biết.</li>
<li>Runbook "HPA ở trần": xem ScalingLimited → tải có thật không → node còn chỗ không → cơ sở dữ liệu chịu được không → rồi mới nâng trần.</li>
<li>Theo dõi chi phí theo namespace; min cao là tiền trả cả lúc nửa đêm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "HPA làm gì, cần gì để chạy?"</strong> Mẫu: đổi số Pod theo chỉ số; theo CPU thì cần metrics-server và container có CPU request. <em>Đào sâu:</em> vì sao cần request? Vì phần trăm được tính trên request. <strong>Lỗi hay gặp:</strong> nói "phần trăm của limit".</p>
<p><strong>(Intern/fresher) "4 Pod, CPU 90%, mục tiêu 60%, HPA đặt mấy Pod?"</strong> Mẫu: ceil(4 × 90/60) = 6, rồi kẹp theo min/max và chính sách tốc độ. <em>Đào sâu:</em> vì sao 63% thì không đổi? Vì dung sai 0,1. <strong>Lỗi hay gặp:</strong> làm tròn xuống.</p>
<p><strong>(1–2 năm) "TARGETS hiện unknown, bạn làm gì?"</strong> Mẫu: <code>describe hpa</code> xem Conditions/Events, kiểm APIService metrics, log metrics-server, request của mọi container, Pod có Ready không. <em>Đào sâu:</em> vì sao một sidecar làm hỏng? Vì thiếu request thì utilization của Pod không xác định. <strong>Lỗi hay gặp:</strong> cài lại cả cụm.</p>
<p><strong>(3+ năm) "Bật HPA rồi mà giờ cao điểm vẫn sập, vì sao?"</strong> Mẫu: phản ứng trễ, chạm trần, node hết chỗ, nghẽn ở cơ sở dữ liệu, chỉ số sai (việc chờ I/O), kết nối giữ lâu. <em>Đào sâu:</em> vì sao thêm Pod làm tệ hơn? Vì tăng kết nối và truy vấn vào thành phần không co giãn. <strong>Lỗi hay gặp:</strong> chỉ nói "tăng maxReplicas".</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt trong <code>chay/k8s-6-3-hpa/</code>. <code>k8s/hpa.yaml</code> đã in ở mục 4. <code>load.yaml</code> và <code>load-wave.yaml</code> không phải manifest Kubernetes mà là dữ liệu cho mô phỏng.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-3</code></pre>
<p><code>k8s/labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - containerPort: 3000
          resources:
            requests: { cpu: 200m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
            timeoutSeconds: 3
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-3
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p><code>k8s/tao-tai.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: bai-6-3
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              for i in 1 2 3 4; do
                (while true; do wget -q -O /dev/null http://labflow-api/report; done) &amp;
              done
              wait
          resources:
            requests: { cpu: 50m, memory: 16Mi }
            limits: { memory: 64Mi }</code></pre>
<p><code>k8s/load.yaml</code>:</p>
<pre><code class="language-yaml">podStartSeconds: 30
endSeconds: 960
phases:
  - { from: 0, totalMilli: 100 }
  - { from: 60, totalMilli: 1500 }
  - { from: 300, totalMilli: 100 }</code></pre>
<p><code>k8s/load-wave.yaml</code>:</p>
<pre><code class="language-yaml">podStartSeconds: 30
endSeconds: 600
waveSeconds: 60
phases:
  - { from: 0, totalMilli: 700 }
  - { from: 60, totalMilli: 200 }</code></pre>
<p><code>app/server.mjs</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';

const port = Number(process.env.PORT ?? 3000);
const rounds = Number(process.env.ROUNDS ?? 12000);
let served = 0;

function buildReport() {
  let value = 'labflow';
  for (let i = 0; i &lt; rounds; i++) value = createHash('sha256').update(value).digest('hex');
  return value.slice(0, 12);
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz' || req.url === '/readyz') return res.end('ok&#92;n');
  if (req.url === '/stats') {
    const { user, system } = process.cpuUsage();
    return res.end(JSON.stringify({ served, cpuMs: (user + system) / 1000 }));
  }
  if (req.url === '/report') {
    served++;
    return res.end(buildReport() + '&#92;n');
  }
  res.statusCode = 404;
  res.end('not found&#92;n');
});

server.listen(port);
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(0), Number(process.env.EXIT_AFTER_MS)).unref();</code></pre>
<p><code>rules.mjs</code> (luật tính dùng chung):</p>
<pre><code class="language-javascript">export const TOLERANCE = 0.1;

export const average = (pods, request) =&gt;
  (pods.reduce((s, p) =&gt; s + p.usage, 0) * 100) / (pods.length * request);

export function recommend(pods, request, target) {
  const current = pods.length;
  const ready = pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null);
  const missing = pods.filter((p) =&gt; p.ready &amp;&amp; p.usage === null);
  const unready = pods.filter((p) =&gt; !p.ready);
  if (!request || ready.length === 0) return { desired: current, utilization: null, ratio: null };
  const utilization = average(ready, request);
  let ratio = utilization / target;
  const up = ratio &gt; 1;
  const keep = (r) =&gt; ({ desired: current, utilization, ratio: r });
  if (missing.length === 0 &amp;&amp; (!up || unready.length === 0)) {
    if (Math.abs(1 - ratio) &lt;= TOLERANCE) return keep(ratio);
    return { desired: Math.ceil(ratio * ready.length), utilization, ratio };
  }
  const assumed = [
    ...ready,
    ...missing.map(() =&gt; ({ usage: up ? 0 : (request * target) / 100 })),
    ...(up ? unready.map(() =&gt; ({ usage: 0 })) : []),
  ];
  const newRatio = average(assumed, request) / target;
  if (Math.abs(1 - newRatio) &lt;= TOLERANCE || newRatio &gt; 1 !== up) return keep(newRatio);
  const desired = Math.ceil(newRatio * assumed.length);
  if ((up &amp;&amp; desired &lt; current) || (!up &amp;&amp; desired &gt; current)) return keep(newRatio);
  return { desired, utilization, ratio: newRatio };
}</code></pre>
<p><code>read.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(new URL('k8s/' + file, import.meta.url), 'utf8'));
export const hpa = () =&gt; load('hpa.yaml')[0].spec;
export const cpuRequest = () =&gt; {
  const text = load('labflow-api.yaml')[0].spec.template.spec.containers[0].resources.requests.cpu;
  return String(text).endsWith('m') ? parseInt(text, 10) : Number(text) * 1000;
};
export const SIM = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling';</code></pre>
<p><code>00-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { load } from './read.mjs';

for (const file of ['00-namespace.yaml', 'labflow-api.yaml', 'hpa.yaml', 'tao-tai.yaml']) {
  for (const doc of load(file)) console.log(file + ': ' + doc.apiVersion + ' ' + doc.kind + '/' + doc.metadata.name);
}
const out = execFileSync('kubectl', ['create', 'configmap', 'labflow-api-code', '-n', 'bai-6-3',
  '--from-file=chay/k8s-6-3-hpa/app/server.mjs', '--dry-run=client', '-o', 'yaml'],
{ encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });
const map = yaml.load(out);
console.log('--- kubectl create configmap --dry-run=client (không cần cụm) ---');
console.log(map.kind + '/' + map.metadata.name + ' namespace=' + map.metadata.namespace + ' khoá=' + Object.keys(map.data).join(','));
console.log('spec.replicas trong Deployment: ' + (load('labflow-api.yaml')[0].spec.replicas ?? 'không khai (nhường cho HPA)'));</code></pre>
<p><code>01-formula.mjs</code>:</p>
<pre><code class="language-javascript">import { hpa, SIM } from './read.mjs';
import { TOLERANCE } from './rules.mjs';

const spec = hpa();
const target = spec.metrics[0].resource.target.averageUtilization;
const decide = (current, value) =&gt; {
  const ratio = value / target;
  const raw = Math.abs(1 - ratio) &lt;= TOLERANCE ? current : Math.ceil(current * ratio);
  const final = Math.min(spec.maxReplicas, Math.max(spec.minReplicas, raw));
  const note = Math.abs(1 - ratio) &lt;= TOLERANCE ? 'trong dung sai, giữ nguyên'
    : final !== raw ? 'công thức ra ' + raw + ', bị kẹp vào ' + spec.minReplicas + '..' + spec.maxReplicas : '';
  return { ratio, final, note };
};
console.log(SIM);
console.log('mục tiêu ' + target + '% | dung sai ' + TOLERANCE + ' | min ' + spec.minReplicas + ' max ' + spec.maxReplicas);
console.log('đang có | CPU hiện tại | tỉ lệ | kết quả');
const cases = process.argv[2]
  ? [[Number(process.argv[2]), Number(process.argv[3])]]
  : [[3, 90], [3, 63], [3, 67], [3, 55], [4, 30], [3, 10], [6, 200]];
for (const [current, value] of cases) {
  const { ratio, final, note } = decide(current, value);
  console.log(String(current).padStart(7) + ' | ' + (value + '%').padStart(12) + ' | ' + ratio.toFixed(2).padStart(5)
    + ' | ' + final + ' Pod' + (note ? '  (' + note + ')' : ''));
}</code></pre>
<p><code>02-request.mjs</code>:</p>
<pre><code class="language-javascript">import { hpa, cpuRequest, SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const target = hpa().metrics[0].resource.target.averageUtilization;
console.log(SIM);
console.log('3 Pod, mỗi Pod đang dùng 150m CPU THẬT; mục tiêu ' + target + '%. Chỉ đổi request:');
for (const request of [100, cpuRequest(), 500, null]) {
  const pods = [1, 2, 3].map(() =&gt; ({ ready: true, usage: 150 }));
  const r = recommend(pods, request, target);
  console.log('request ' + String(request ? request + 'm' : 'KHÔNG KHAI').padEnd(10) + ' -&gt; '
    + (r.utilization === null ? 'utilization không xác định, HPA không làm gì (TARGETS hiện &lt;unknown&gt;)'
      : 'utilization ' + String(Math.round(r.utilization)).padStart(3) + '% -&gt; muốn ' + r.desired + ' Pod'));
}</code></pre>
<p><code>03-conservative.mjs</code>:</p>
<pre><code class="language-javascript">import { SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const pod = (usage, ready = true) =&gt; ({ ready, usage });
const show = (title, pods) =&gt; {
  const naive = Math.ceil((pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null)
    .reduce((s, p) =&gt; s + p.usage, 0) / pods.filter((p) =&gt; p.ready &amp;&amp; p.usage !== null).length / 200) * 100 / 60 * pods.length);
  const r = recommend(pods, 200, 60);
  console.log(title);
  console.log('   đo được ' + Math.round(r.utilization) + '% | nếu tính ẩu: ' + naive + ' Pod | HPA (thận trọng): ' + r.desired + ' Pod');
};
console.log(SIM);
console.log('request 200m, mục tiêu 60%');
show('A. 4 Pod: 2 sẵn sàng dùng 180m, 2 Pod mới CHƯA sẵn sàng', [pod(180), pod(180), pod(0, false), pod(0, false)]);
show('B. 4 Pod: 3 dùng 60m, 1 Pod THIẾU số đo (đang muốn giảm)', [pod(60), pod(60), pod(60), pod(null)]);
show('C. 4 Pod: 2 dùng 140m, 2 chưa sẵn sàng', [pod(140), pod(140), pod(0, false), pod(0, false)]);</code></pre>
<p><code>04-timeline.mjs</code>:</p>
<pre><code class="language-javascript">import { load, hpa, cpuRequest, SIM } from './read.mjs';
import { recommend } from './rules.mjs';

const file = process.argv[2] ?? 'load.yaml';
const input = load(file)[0];
const spec = hpa();
const request = cpuRequest();
const target = spec.metrics[0].resource.target.averageUtilization;
const up = spec.behavior.scaleUp;
const down = spec.behavior.scaleDown;
const downWindow = process.argv[3] === undefined ? down.stabilizationWindowSeconds : Number(process.argv[3]);
const TICK = 15;
const ONE_CORE = 1000;

const demandAt = (t) =&gt; {
  if (input.waveSeconds) return input.phases[Math.floor(t / input.waveSeconds) % input.phases.length].totalMilli;
  return input.phases.filter((p) =&gt; p.from &lt;= t).at(-1).totalMilli;
};
let pods = Array.from({ length: spec.minReplicas }, () =&gt; ({ readyAt: 0 }));
const history = [];
const changes = [];
let created = 0;
let removed = 0;

function limit(t, current, wanted) {
  const rules = wanted &gt; current ? up : down;
  const sign = wanted &gt; current ? 1 : -1;
  const allowed = rules.policies.map((p) =&gt; {
    const base = current - changes.filter((c) =&gt; c.t &gt; t - p.periodSeconds &amp;&amp; Math.sign(c.delta) === sign)
      .reduce((s, c) =&gt; s + c.delta, 0);
    if (p.type === 'Pods') return base + sign * p.value;
    return sign &gt; 0 ? Math.ceil(base * (1 + p.value / 100)) : Math.floor(base * (1 - p.value / 100));
  });
  const pickBig = (rules.selectPolicy ?? 'Max') === 'Max';
  const edge = (sign &gt; 0) === pickBig ? Math.max(...allowed) : Math.min(...allowed);
  return sign &gt; 0 ? Math.min(wanted, Math.max(current, edge)) : Math.max(wanted, Math.min(current, edge));
}

console.log(SIM);
console.log(file + ' | Pod mới sẵn sàng sau ' + input.podStartSeconds + 's | cửa sổ ổn định khi giảm ' + downWindow + 's');
console.log('  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành');
const every = process.argv[3] !== undefined || input.waveSeconds ? false : true;
let last = '';
for (let t = 0; t &lt;= input.endSeconds; t += TICK) {
  const demand = demandAt(t);
  const ready = pods.filter((p) =&gt; p.readyAt &lt;= t).length;
  const share = Math.min(ONE_CORE, demand / ready);
  const view = pods.map((p) =&gt; (p.readyAt &lt;= t ? { ready: true, usage: share } : { ready: false, usage: 0 }));
  const current = pods.length;
  const r = recommend(view, request, target);
  history.push({ t, desired: r.desired });
  const within = (w) =&gt; history.filter((h) =&gt; h.t === t || h.t &gt; t - w).map((h) =&gt; h.desired);
  let next = current;
  next = Math.max(next, Math.min(...within(up.stabilizationWindowSeconds)));
  next = Math.min(next, Math.max(...within(downWindow)));
  if (next !== current) next = limit(t, current, next);
  next = Math.min(spec.maxReplicas, Math.max(spec.minReplicas, next));
  const key = [demand, current, ready, next].join();
  if (every &amp;&amp; key !== last) {
    console.log(String(t).padStart(6) + ' | ' + (demand + 'm').padStart(5) + ' | ' + (String(current).padStart(3) + ' (' + ready + ')').padEnd(14)
      + ' | ' + (Math.round(r.utilization) + '%').padStart(6) + ' | ' + String(r.desired).padStart(14) + ' | ' + next);
    last = [demand, next, ready, next].join();
  }
  if (next &gt; current) {
    created += next - current;
    for (let i = current; i &lt; next; i++) pods.push({ readyAt: t + input.podStartSeconds });
  } else if (next &lt; current) {
    removed += current - next;
    pods = pods.slice(0, next);
  }
  if (next !== current) changes.push({ t, delta: next - current });
}
if (!every) console.log('  (bảng từng nhịp được ẩn, chỉ in tổng kết)');
console.log('Tổng kết: ' + changes.length + ' lần đổi số Pod | tạo thêm ' + created + ' | xoá ' + removed + ' | cuối cùng ' + pods.length + ' Pod');</code></pre>
<p><code>05-load-test.mjs</code>:</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { hpa, cpuRequest } from './read.mjs';

const port = 19940;
const base = 'http://127.0.0.1:' + port;
const total = 200;
const assumedRps = Number(process.argv[2] ?? 100);
const server = spawn(process.execPath, [fileURLToPath(new URL('app/server.mjs', import.meta.url))],
  { env: { ...process.env, PORT: String(port), EXIT_AFTER_MS: '18000' }, stdio: 'inherit' });
try {
  for (let i = 0; i &lt; 50; i++) {
    try { await fetch(base + '/healthz'); break; } catch { await sleep(100); }
  }
  const stats = async () =&gt; (await fetch(base + '/stats')).json();
  for (const concurrency of [1, 4, 16]) {
    const before = await stats();
    const times = [];
    let sent = 0;
    const start = performance.now();
    await Promise.all(Array.from({ length: concurrency }, async () =&gt; {
      while (sent &lt; total) {
        sent++;
        const t0 = performance.now();
        await (await fetch(base + '/report')).text();
        times.push(performance.now() - t0);
      }
    }));
    const seconds = (performance.now() - start) / 1000;
    const after = await stats();
    times.sort((a, b) =&gt; a - b);
    const cpu = (after.cpuMs - before.cpuMs) / (after.served - before.served);
    console.log('đồng thời ' + String(concurrency).padStart(2) + ': ' + Math.round(total / seconds) + ' request/giây | p95 '
      + times[Math.floor(times.length * 0.95)].toFixed(0) + ' ms | CPU mỗi request ' + cpu.toFixed(1) + ' ms');
    if (concurrency === 16) {
      const need = cpu * assumedRps;
      const perPod = (cpuRequest() * hpa().metrics[0].resource.target.averageUtilization) / 100;
      console.log('Ước lượng (giả định ' + assumedRps + ' request/giây): cần ' + Math.round(need) + 'm CPU; mỗi Pod nhắm '
        + perPod + 'm -&gt; khoảng ' + Math.ceil(need / perPod) + ' Pod');
    }
  }
} finally {
  server.kill('SIGTERM');
  await once(server, 'exit');
  console.log('server đã tắt (một lần chạy)');
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/k8s-6-3-hpa/01-formula.mjs 4 90</code>. Trước khi bấm Enter, tính tay và ghi ra giấy.</li>
<li>Trong <code>k8s/hpa.yaml</code>, đổi <code>maxReplicas</code> thành 6, chạy <code>04-timeline.mjs</code>: cột "đặt thành" đổi thế nào, CPU trung bình lúc đông là bao nhiêu?</li>
<li>Trả lại 10. Trong <code>k8s/labflow-api.yaml</code>, đổi request CPU thành <code>500m</code>, chạy lại: vì sao đỉnh ít Pod hơn? Xong thì trả về <code>200m</code>.</li>
<li>Chạy <code>05-load-test.mjs 300</code>: ước lượng ra mấy Pod, trần 10 có đủ theo ước lượng đó không?</li>
<li>Nếu có cụm kind: làm mục 9b, ghi số Pod đỉnh và lúc bắt đầu giảm. Xong cả bài thì chạy lệnh dọn ở cuối phần này.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 tay và máy cùng ra 6 Pod; bạn giải thích được kết quả bước 2 và 3 bằng công thức; (nếu có cụm) bạn thấy REPLICAS tăng khi có tải và giảm sau khi dừng.</p></div>

<h4>Lời giải bước 2–4 — tự làm xong rồi hãy đọc xuống</h4>
<p><strong>Bước 2 (trần 6).</strong></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    25% |              1 | 2
    60 | 1500m |   2 (2)        |   375% |             13 | 6
    90 | 1500m |   6 (6)        |   125% |             13 | 6
…
Tổng kết: 5 lần đổi số Pod | tạo thêm 4 | xoá 4 | cuối cùng 2 Pod</div>
<p>Đỉnh là 6 Pod, CPU trung bình lúc đông là 125% = 1500 / (6 × 200). Công thức vẫn muốn 13 Pod nhưng trần giữ ở 6, nên Pod quá tải suốt đợt đông.</p>
<p><strong>Bước 3 (trần 10, request 500m).</strong></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Horizontal Pod Autoscaling
load.yaml | Pod mới sẵn sàng sau 30s | cửa sổ ổn định khi giảm 300s
  t(s) | tải  | Pod (sẵn sàng) | CPU TB | công thức muốn | đặt thành
     0 |  100m |   2 (2)        |    10% |              1 | 2
    60 | 1500m |   2 (2)        |   150% |              5 | 5
    90 | 1500m |   5 (5)        |    60% |              5 | 5
…
Tổng kết: 4 lần đổi số Pod | tạo thêm 3 | xoá 3 | cuối cùng 2 Pod</div>
<p>Đỉnh là 5 Pod, CPU 60%, vì 1500 / (500 × 60%) = 5. Tải thật không đổi; request to hơn nên mỗi Pod được "phép" dùng 300m thay vì 120m trước khi HPA gọi thêm. Đổi lại, mỗi Pod giữ chỗ nhiều CPU hơn trên node.</p>
<p><strong>Bước 4 (300 request/giây).</strong> Với 5,9 ms CPU mỗi request: 300 × 5,9 = 1770m; 1770 / 120 = 14,75, làm tròn lên khoảng 15 Pod. Trần 10 không đủ theo ước lượng này. Máy bạn đo ra số khác thì kết quả sẽ lệch; hãy thay số của bạn vào cùng phép tính.</p>
<p><strong>Dọn dẹp cuối bài</strong> (nếu đã làm trên cụm). Lệnh này xoá namespace <code>bai-6-3</code> cùng mọi thứ bên trong; nhấn Ctrl+C ở cửa sổ đang <code>--watch</code>. metrics-server nằm ở <code>kube-system</code> nên vẫn còn.</p>
<pre><code class="language-bash">kubectl delete namespace bai-6-3</code></pre>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HorizontalPodAutoscaler (bộ tự co giãn ngang)</span><span class="v">Đối tượng đổi số Pod theo chỉ số đo được.</span></div>
<div class="kv"><span class="k">metrics-server (máy thu số đo)</span><span class="v">Gom CPU, bộ nhớ hiện tại từ kubelet cho HPA và kubectl top.</span></div>
<div class="kv"><span class="k">utilization (mức sử dụng)</span><span class="v">Mức dùng chia cho request, tính bằng phần trăm.</span></div>
<div class="kv"><span class="k">tolerance (dung sai)</span><span class="v">Khoảng lệch nhỏ được bỏ qua, mặc định 0,1.</span></div>
<div class="kv"><span class="k">stabilization window (cửa sổ ổn định)</span><span class="v">Khoảng nhìn lại các lần tính trước để không đổi vội.</span></div>
<div class="kv"><span class="k">flapping (nhấp nhô)</span><span class="v">Số Pod tăng giảm liên tục theo tải dao động.</span></div>
<div class="kv"><span class="k">load test (thử tải)</span><span class="v">Chủ động tạo tải để xem hệ thống phản ứng ra sao.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>HPA đổi <strong>số Pod</strong>, không thêm máy; theo CPU thì cần metrics-server và CPU request.</li>
<li>Công thức: ceil(hiện tại × giá trị / mục tiêu), bỏ qua khi lệch trong 0,1, rồi kẹp min/max.</li>
<li>Pod chưa sẵn sàng hay thiếu số đo được tính theo hướng thận trọng.</li>
<li>Mặc định tăng nhanh, giảm sau cửa sổ 300 giây; <code>behavior</code> chỉnh được cả hai.</li>
<li>Đã dùng HPA thì bỏ <code>spec.replicas</code> khỏi manifest.</li>
<li>Thử tải và tính trần theo cả cơ sở dữ liệu; nghẽn không nằm ở CPU thì HPA theo CPU không cứu.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Horizontal Pod Autoscaling</span><span class="lc-sub">Thuật toán, dung sai, behavior mặc định và cách bỏ spec.replicas.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">HPA Walkthrough</span><span class="lc-sub">Bài làm theo chính thức, có phần giải thích các condition.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">metrics-server</span><span class="lc-sub">Cách cài, yêu cầu, bảng tương thích phiên bản và việc nó không làm.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Disruption budgets and graceful shutdown|||6.4 — Ngân sách gián đoạn và tắt êm",
      slug: "k8s-6-4-pdb",
      type: "LESSON",
      isFreePreview: true,
      description: "Tắt Pod mà không rơi request (SIGTERM, preStop, ân hạn, keep-alive) và dùng PodDisruptionBudget để drain node mà dịch vụ vẫn đủ bản sao.",
      content: `${SL('k8s-06-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Graceful shutdown and disruption budgets</span>
<h2>Every Pod gets shut down eventually: do it gently, and never too many at once</h2>
<p class="lead">Every update, scale-down or machine maintenance makes Kubernetes stop Pods that are serving users. How do in-flight requests survive? How can an operator take a machine out for repair while the service keeps enough replicas? After this lesson you can write a <code>SIGTERM</code> handler (SIGTERM is the "please stop" signal), set <code>preStop</code> (work done right before stopping) and the grace period correctly, write a PDB (PodDisruptionBudget) and explain why a drain command is stuck.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API 12.7 — deployment checklist</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-17-2-server">OS 17.2 — thread-pool server</a>: on SIGTERM, stop taking new work, finish what is in flight, close resources and exit 0. We do not reteach that. This lesson covers what is specific to Kubernetes: who sends the signal, when the Pod leaves the traffic list, <code>preStop</code>, the grace period, and PDB.</p></div>
<p>You need: Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code> and the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rolling updates (2.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Services (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probes (6.1)</a>. All files are in the 📦 section; run commands from the folder that contains <code>chay/</code>. The programs print their messages in Vietnamese; each output is explained below it.</p>

<h3>1. Two different questions</h3>
<p><strong>Analogy:</strong> a cook finishing a shift does not drop the pan halfway. They stop taking new tickets, finish the dish in hand, then leave. That is about <em>one person</em>. The second matter belongs to the manager: on the day one kitchen area is repainted, cooks there can be asked to move, but at least two people must be cooking at all times.</p>
<table><thead><tr><th>Question</th><th>Tool</th><th>Who has to get it right</th></tr></thead><tbody>
<tr><td>When one Pod stops, do its in-flight requests survive?</td><td>Graceful shutdown: SIGTERM, preStop, grace period</td><td>Whoever writes the app and the manifest</td></tr>
<tr><td>During maintenance, how many Pods may stop at once?</td><td>PDB</td><td>Manifest author and cluster operator</td></tr>
</tbody></table>
<p>Without the first, every update drops a few requests. Without the second, one maintenance command can take away most replicas at once.</p>

<h3>2. Where you are in the cluster: deleting a Pod starts two things in parallel</h3>
<p>When you (or a Deployment) delete a Pod, the API server (the front door for every cluster command) marks the Pod as "being deleted", with a grace period. Two groups of components see that mark and <strong>work independently, without waiting for each other</strong>.</p>
<p><strong>Path 1 — stopping the process, on the Pod's node:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Starts the grace clock</span><span class="lz-d">The kubelet (agent on each node) keeps time. Default is 30 seconds.</span></div>
<div class="lz-step"><span class="lz-k">preStop</span><span class="lz-t">Runs the requested work</span><span class="lz-d">Only if the manifest declares it. The grace clock is already running.</span></div>
<div class="lz-step"><span class="lz-k">SIGTERM</span><span class="lz-t">"Please stop"</span><span class="lz-d">The container runtime (software that runs containers) sends it to process number 1 of the container.</span></div>
<div class="lz-step"><span class="lz-k">SIGKILL</span><span class="lz-t">Time is up</span><span class="lz-d">Anything still running when the grace period ends is killed at once; it cannot refuse.</span></div>
</div>
<p><strong>Path 2 — no longer sending traffic to that Pod:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">Edits the EndpointSlice</span><span class="lz-d">The EndpointSlice (list of Pod addresses behind a Service) sets this Pod to <code>ready=false</code>, <code>terminating=true</code>.</span></div>
<div class="lz-step"><span class="lz-k">kube-proxy, Ingress controller</span><span class="lz-t">Hear it, update routes</span><span class="lz-d">kube-proxy on <em>each</em> node updates its forwarding rules; external proxies update themselves too.</span></div>
<div class="lz-step"><span class="lz-k">new clients</span><span class="lz-t">Go to other Pods</span><span class="lz-d">Only once the routes are updated. Connections already open stay on the old Pod.</span></div>
</div>
<p>Two differences from running your own proxy. First, the Pod is removed because it <strong>is being deleted</strong>, not because its readiness probe fails: a terminating endpoint always has <code>ready=false</code>. Second, it does not vanish from the list at once; the <code>serving</code> condition still says whether that terminating Pod can answer.</p>
<p>CoreDNS (the cluster's DNS server) is not involved for an ordinary Service: the name still points at the same virtual IP, only the Pods behind it change.</p>

<h3>3. SIGTERM: your app has to hear it</h3>
<p>This is <code>app/server.mjs</code>, used throughout. The three switches <code>HANDLE_SIGTERM</code>, <code>SAY_CLOSE</code> and <code>ms</code> exist only for experiments.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 30000);
const HANDLE_SIGTERM = process.env.HANDLE_SIGTERM !== '0';
const SAY_CLOSE = process.env.SAY_CLOSE !== '0';
let draining = false;

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  await sleep(Number(url.searchParams.get('ms') ?? 0));
  if (draining &amp;&amp; SAY_CLOSE) res.setHeader('connection', 'close');
  if (draining &amp;&amp; url.pathname === '/readyz') res.statusCode = 503;
  res.end(res.statusCode === 200 ? 'ok&#92;n' : 'dang tat&#92;n');
});

if (HANDLE_SIGTERM) {
  process.on('SIGTERM', () =&gt; {
    if (draining) return;
    draining = true;
    console.log('SIGTERM: thôi nhận kết nối mới, làm nốt request dở');
    setTimeout(() =&gt; { console.log('quá hạn xả, thoát 1'); process.exit(1); }, DRAIN_TIMEOUT_MS).unref();
    server.close(() =&gt; { console.log('xả xong, thoát 0'); process.exit(0); });
  });
}

if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(2), Number(process.env.EXIT_AFTER_MS)).unref();
server.listen(PORT, HOST, () =&gt; console.log('sẵn sàng'));</code></pre>
<p><code>02-tat-em.mjs</code> runs this server as a real process, sends a slow request, then sends SIGTERM in the middle. It plays the kubelet: if the process is still alive when the grace period ends, it sends SIGKILL.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/02-tat-em.mjs</code></pre>
<div class="out">A. Không đăng ký bộ đón SIGTERM
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   request ĐANG DỞ         : LỖI ECONNRESET
   tiến trình kết thúc     : code=null signal=SIGTERM
B. Có bộ đón SIGTERM, việc dở ngắn hơn ân hạn
   [app] SIGTERM: thôi nhận kết nối mới, làm nốt request dở
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   request ĐANG DỞ         : HTTP 200
   [app] xả xong, thoát 0
   tiến trình kết thúc     : code=0 signal=null
C. Có bộ đón, nhưng việc dở (5s) dài hơn ân hạn (2s)
   [app] SIGTERM: thôi nhận kết nối mới, làm nốt request dở
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   hết ân hạn 2s -&gt; SIGKILL
   request ĐANG DỞ         : LỖI ECONNRESET
   tiến trình kết thúc     : code=null signal=SIGKILL</div>
<p><strong>A</strong>: with no handler, SIGTERM kills the process at once and the in-flight request breaks (<code>ECONNRESET</code>, connection cut). <strong>B</strong>: with a handler, the in-flight request gets 200 and the process exits 0. <strong>C</strong>: even a good handler loses to the clock; work longer than the grace period is still cut. All three refuse new connections (<code>ECONNREFUSED</code>) — remember this for section 4.</p>
<div class="callout warn"><p><strong>Inside a container there is one more trap.</strong> The first process of a container has number 1 (PID 1). Linux does not apply the default "die" action to PID 1: with no handler, SIGTERM is ignored, the Pod waits out the whole grace period and then gets SIGKILL. And if PID 1 is a shell or <code>npm</code> standing in front of Node, the signal may never reach Node. That is why the manifest calls <code>["node", "/app/server.mjs"]</code> directly. Further reading: <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node 17.3 — PID 1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-5-pid1">OS 1.5</a>.</p></div>
<p>The stop signal is not always SIGTERM: an image may declare another <code>STOPSIGNAL</code> (the <code>postgres</code> image uses SIGINT, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>). In a Pod with a native sidecar (a helper declared in <code>initContainers</code> with <code>restartPolicy: Always</code>), the sidecar is signalled only after the main containers have fully stopped.</p>
<p>In an Express + Prisma project the equivalent skeleton is (this snippet is not run in the lesson — it needs an app and a database; the equivalent HTTP behaviour ran in demos 02 and 04; <code>apiRouter</code> stands for your router):</p>
<pre><code class="language-typescript">const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 30000);
let draining = false;

app.use((req, res, next) =&gt; {
  if (draining) res.set('Connection', 'close');
  next();
});

app.use('/api', apiRouter);

const server = app.listen(3000);

process.on('SIGTERM', () =&gt; {
  if (draining) return;
  draining = true;
  setTimeout(() =&gt; process.exit(1), DRAIN_TIMEOUT_MS).unref();
  server.close(async () =&gt; {
    await prisma.$disconnect();
    process.exit(0);
  });
});</code></pre>
<p>The skeleton has three parts, and leaving any one out opens a gap:</p>
<ul>
<li><strong>The <code>draining</code> flag and the middleware</strong> (a function that runs before routes). While shutting down, replies carry <code>Connection: close</code> so clients stop reusing the old connection (section 7). The middleware must come <strong>before</strong> every route; placed after, the route has already replied and it never runs.</li>
<li><strong>A drain limit of your own</strong>, set with <code>setTimeout</code>. If a connection stays busy, <code>server.close()</code> never calls back and the app sits there until SIGKILL. With a drain limit the app exits with code 1 at the time you chose. <code>.unref()</code> means this timer alone does not keep the process alive.</li>
<li><strong>Closing order:</strong> the HTTP server first, the database second. Reversed, in-flight requests lose their database connection.</li>
</ul>
<p>Two limits to know. A request that passed the middleware <em>before</em> SIGTERM arrived gets a reply without <code>Connection: close</code>; the next request on that connection gets it. And when the drain limit fires, the process exits straight away and <code>$disconnect()</code> does not run: code 1 means work was cut, which is worth an alert.</p>
<p>Spring Boot has <code>server.shutdown=graceful</code> and <code>spring.lifecycle.timeout-per-shutdown-phase</code> (the drain limit); defaults vary between versions, so check the documentation of yours.</p>

<h3>4. The race: the app closes the door before clients are redirected</h3>
<p>Look back at section 2: path 1 and path 2 do not wait for each other. Your graceful app closes its port as soon as SIGTERM arrives. If routes on some node are not updated yet, new clients are still sent to a closed port.</p>
<p><code>03-cuoc-dua.mjs</code> runs two real servers. The "route table" is held by the simulation itself and drops Pod A <strong>1 second late</strong>. That 1 second is an assumption chosen to make the effect visible, not the delay of a real cluster.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/03-cuoc-dua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
Hai server Node thật; "bảng định tuyến" bỏ Pod A trễ 1000 ms (số giả định)
preStop    0 ms: 60 request | 200: 50 | bị từ chối: 10 | lỗi khác: 0
preStop 1500 ms: 60 request | 200: 60 | bị từ chối: 0 | lỗi khác: 0</div>
<p>Without <code>preStop</code>: 10 of 60 requests are refused, although the app shut down "by the book". Delaying SIGTERM by 1.5 seconds (longer than the route delay): no errors. During the delay the app keeps its port open and serves normally. That is the whole meaning of the saying "add a preStop sleep of a few seconds". These counts come from one run on the authoring machine (macOS arm64, Node 26.8.1).</p>
<p>The simulation keeps exactly one rule: the two paths run in parallel (<a href="https://kubernetes.io/docs/tutorials/services/pods-and-endpoint-termination-flow/" target="_blank" rel="noopener">documentation</a>). It ignores real kube-proxy, multiple nodes, conntrack (the Linux kernel's connection ledger) and Ingress.</p>

<h3>5. preStop: work done before the signal arrives</h3>
<p><code>preStop</code> is a hook (code plugged into one moment of the lifecycle). The kubelet runs it <em>before</em> the container receives the stop signal. From the lesson's manifest:</p>
<pre><code class="language-yaml">    spec:
      terminationGracePeriodSeconds: 45
      containers:
        - name: api
          command: ["node", "/app/server.mjs"]
          lifecycle:
            preStop:
              sleep: { seconds: 5 }</code></pre>
<table><thead><tr><th>Kind</th><th>What it does</th><th>Notes</th></tr></thead><tbody>
<tr><td><code>sleep</code></td><td>The kubelet waits that many seconds</td><td>Added in 1.29, on by default since 1.30, stable since 1.34. Needs nothing inside the image.</td></tr>
<tr><td><code>exec</code></td><td>Runs a command in the container</td><td><code>["sleep","5"]</code> requires a <code>sleep</code> binary; minimal (distroless) images usually have none.</td></tr>
<tr><td><code>httpGet</code></td><td>Calls an HTTP path</td><td>Use it when the app needs advance notice.</td></tr>
</tbody></table>
<p>Three things the documentation warns about. A failing hook kills the container, and a <code>FailedPreStopHook</code> event is recorded. A hook is guaranteed to run <em>at least once</em>, so it can occasionally run twice; its work must be safe to repeat. With a grace period of 0 the hook does not run.</p>
<p>Five seconds here is a starting point, not a constant. Larger clusters or an external load balancer may need longer: measure with the experiment in section 14.</p>

<h3>6. The grace period is a time budget</h3>
<p><code>terminationGracePeriodSeconds</code> (time allowed before the kill) covers <strong>both</strong> preStop and the time the app needs to finish. The clock starts before preStop does.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">0 → 5s</span><span class="lz-v">preStop: wait for routes to update; the app still serves.</span></div>
<div class="lz-layer"><span class="lz-k">5 → 35s</span><span class="lz-v">App drains: finishes in-flight requests, at most <code>DRAIN_TIMEOUT_MS</code> = 30s, a limit the app sets itself.</span></div>
<div class="lz-layer"><span class="lz-k">35 → 45s</span><span class="lz-v">The kubelet's safety margin. If draining ends early, the app closes its pools and exits at once. If work is still in flight at second 35, the app exits with code 1 and the request is cut there, without waiting for 45s.</span></div>
<div class="lz-layer"><span class="lz-k">45s</span><span class="lz-v">SIGKILL, whatever is happening.</span></div>
</div>
<p>So there are <strong>two clocks</strong>, and whichever rings first does the cutting:</p>
<table><thead><tr><th>Clock</th><th>Where it is set</th><th>Counts from</th><th>When it rings</th></tr></thead><tbody>
<tr><td>Grace period (45s)</td><td><code>terminationGracePeriodSeconds</code> in the manifest</td><td>Start of termination, before preStop</td><td>the kubelet sends SIGKILL</td></tr>
<tr><td>Drain limit (30s)</td><td><code>DRAIN_TIMEOUT_MS</code>, read by the app</td><td>The app receiving SIGTERM</td><td>the app calls <code>process.exit(1)</code></td></tr>
</tbody></table>
<p>Here the drain limit rings at second 5 + 30 = 35, before the grace period. <code>05-dong-thoi-gian.mjs</code> reads all three numbers (grace period, preStop, <code>DRAIN_TIMEOUT_MS</code>) from <code>k8s/labflow-api.yaml</code>; "how long the app needs to finish" (<code>drain</code>) is an assumed number, and <code>appLimit</code> on the command line lets you try another drain limit, in seconds. The Kubernetes-side rules follow the <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/" target="_blank" rel="noopener">Pod termination page</a>; the simulation ignores signal delivery time, multiple containers and sidecars.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
ân hạn 45s | preStop 5s | app cần 8s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 40s)
   t=13s  app làm xong, tự thoát -&gt; KHÔNG mất request dở
ân hạn 45s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 40s)
   t=35s  app quá hạn xả, thoát 1 -&gt; request dở bị CẮT
ân hạn 45s | preStop 60s | app cần 8s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t=45s  preStop CHƯA xong mà hết ân hạn -&gt; bỏ dở, gửi SIGTERM, cho thêm 2s
   t=47s  SIGKILL -&gt; request dở bị CẮT</div>
<p>Second case (the app needs 50s): the request is cut at <strong>second 35 by the app itself</strong>, while the kubelet would have waited until second 45. Does raising only the grace period help? Run these two commands; the first raises only the grace period, the second raises the drain limit too (outputs combined, the first "MÔ PHỎNG" line, meaning "simulation", printed once):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=50 grace=65
node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=50 appLimit=55 grace=65</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
ân hạn 65s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 60s)
   t=35s  app quá hạn xả, thoát 1 -&gt; request dở bị CẮT
ân hạn 65s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 55s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 60s)
   t=55s  app làm xong, tự thoát -&gt; KHÔNG mất request dở</div>
<p>With a 65s grace period and the drain limit still 30s, the request still breaks at second 35. Raise both (drain limit 55s, grace period 65s ≥ 5 + 55 + 5) and the request finishes at second 55. In a cluster, "raising the drain limit" means setting <code>DRAIN_TIMEOUT_MS</code> to <code>"55000"</code> in the manifest.</p>
<p>Back in the first run, note the last case too: when preStop is longer than the grace period, the hook is abandoned and the container gets only a one-off 2 extra seconds. Try <code>node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=20 grace=20</code> and predict the result first.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "fixing" a slow shutdown with <code>--grace-period=0 --force</code>.</strong> This removes the Pod from the API server immediately, without waiting for confirmation that the process stopped. The container may still be running on the node. With a StatefulSet (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">5.2</a>) you can end up with two processes sharing one identity and writing data. Avoid it: find out why the Pod will not stop (no SIGTERM handler, preStop too long, node unreachable) and fix the cause.</p></div>

<h3>7. Keep-alive connections: server.close() may not be enough</h3>
<p>Keep-alive means one connection is reused for many requests. Proxies and client apps usually do this. <code>04-keepalive.mjs</code> sends SIGTERM while such a connection is busy, then sends a second request on that same connection.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/04-keepalive.mjs</code></pre>
<div class="out">A. Chỉ gọi server.close()
   request 1 (đang dở) : HTTP 200, Connection: keep-alive, dùng lại kết nối cũ: false
   request 2 (gửi sau) : HTTP 200, Connection: keep-alive, dùng lại kết nối cũ: true
   thoát code=0 sau SIGTERM 6.3 s
B. Đang tắt thì trả thêm Connection: close
   request 1 (đang dở) : HTTP 200, Connection: close, dùng lại kết nối cũ: false
   request 2 (gửi sau) : LỖI ECONNREFUSED
   thoát code=0 sau SIGTERM 0.3 s
Node v26.8.1 (một lần chạy)</div>
<p>In <strong>A</strong>, the "closed" server still accepts another request on the old connection, and the process lingers for several seconds. A client that keeps sending leaves the connection with hardly any idle moment, and the app may only exit when the drain limit expires. In <strong>B</strong>, the reply carries <code>Connection: close</code> ("hang up after this one"), the client has to open a new connection for its next request. Behaviour A was measured on Node 26.8.1; other Node versions may differ, so run it yourself.</p>
<p><strong>Do not read the <code>ECONNREFUSED</code> in B as "approach B causes errors".</strong> Request 2 travels on a <em>new</em> connection, and it is refused because the demo has only <strong>one</strong> server, which has already closed its port: nobody else can take it. A cluster has other Pods. Once the routes have dropped the terminating Pod (preStop buys the time for that), a new connection goes to a Pod that is still up.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">demo, 1 server</span><span class="lz-t">New connection: nowhere to go</span><span class="lz-d">Reply 1 carries Connection: close → the client opens a new connection → the only port is closed → ECONNREFUSED.</span></div>
<div class="lz-step"><span class="lz-k">cluster, 3 Pods</span><span class="lz-t">New connection: another Pod</span><span class="lz-d">Terminating Pod A replies with Connection: close → the client opens a new connection to the Service → routes have dropped A → Pod B or C takes it.</span></div>
</div>
<p>With the lesson's manifest: at second 0 Pod A is deleted; during seconds 0–5 preStop runs, the routes drop A, and A still serves its old connections; at second 5 A gets SIGTERM, idle connections are closed, busy ones receive <code>Connection: close</code> on their reply, and the client reconnects and reaches B or C. If the routes are slower than preStop, a new connection can still hit A and be refused.</p>
<p>WebSocket and SSE (two ways of holding a connection open so the server can push) are even clearer: they never end on their own. The app must close them and clients must reconnect. A queue worker stops taking new jobs and finishes the one it holds (with BullMQ, <code>await worker.close()</code>); see <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node 13.5</a>.</p>

<h3>8. Voluntary and involuntary disruptions, and the drain command</h3>
<p>Kubernetes splits <em>disruptions</em> (a Pod being lost) into two kinds:</p>
<div class="kv-grid">
<div class="kv"><span class="k">voluntary (someone chose it)</span><span class="v">Draining a node to patch or upgrade it, deleting a Pod, editing the Deployment's Pod template.</span></div>
<div class="kv"><span class="k">involuntary (an accident)</span><span class="v">Hardware failure, kernel panic (the operating system crashes), a node short of resources evicting Pods.</span></div>
</div>
<p><strong>Drain</strong> is the command that prepares a node for maintenance. It does two things: <em>cordon</em> (mark the node as taking no new Pods), then ask to <em>evict</em> each Pod through the Eviction API (the API server's "may I evict" route).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl drain: cordon the node</div><div class="lz-nsub">The scheduler places no more Pods there.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Send an Eviction request per Pod</div><div class="lz-nsub">The API server looks up which PDB covers the Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">200: allowed</div><div class="lz-nsub">The Pod is deleted with the graceful flow of section 2. The Deployment creates a replacement elsewhere.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">429: not now</div><div class="lz-nsub">Evicting more would break the budget. kubectl waits and asks again.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">500: misconfiguration</div><div class="lz-nsub">For example two PDBs selecting the same Pod.</div></div></div>
</div>
<p>Drain cannot evict DaemonSet Pods (one per node), because they are recreated at once; add <code>--ignore-daemonsets</code>. Pods using <code>emptyDir</code> (scratch disk that lives with the Pod) need <code>--delete-emptydir-data</code>, and that data is <strong>lost</strong>. Bare Pods with no controller (something that would recreate them) need <code>--force</code> and are not rebuilt.</p>

<h3>9. PDB: how much you may be short</h3>
<p>A PDB is one instruction: "among Pods with this label, voluntary disruption through eviction must not push the number of healthy Pods below X". "Healthy" means the Pod has the <code>Ready</code> condition.</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>selector</code></td><td>Picks Pods by label. It does not point at the Deployment.</td></tr>
<tr><td><code>minAvailable</code></td><td>At least this many healthy Pods must remain. Number or percentage.</td></tr>
<tr><td><code>maxUnavailable</code></td><td>At most this many Pods may be missing. Number or percentage.</td></tr>
</tbody></table>
<p>A PDB may use only <strong>one</strong> of the two. <code>maxUnavailable</code> is usually easier to live with because it follows the replica count when an HPA (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3</a>) changes it. Pods not managed by a Deployment, StatefulSet or similar controller can only use an integer <code>minAvailable</code>.</p>
<p>Percentages are <strong>rounded up</strong> for both fields. This table computes how many Pods may be evicted at once, following the <a href="https://kubernetes.io/docs/tasks/run-application/configure-pdb/" target="_blank" rel="noopener">PDB configuration page</a> (arithmetic only, no Pods involved):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/06-lam-tron.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Specifying a Disruption Budget
Số Pod được đuổi cùng lúc (disruptionsAllowed) khi MỌI Pod đang khoẻ
replicas | minAvailable 2 | minAvailable 50% | maxUnavailable 1 | maxUnavailable 30%
       1 |              0 |                0 |                1 |                  1
       2 |              0 |                1 |                1 |                  1
       3 |              1 |                1 |                1 |                  1
       4 |              2 |                2 |                1 |                  2
       7 |              5 |                3 |                1 |                  3
      10 |              8 |                5 |                1 |                  3</div>
<p>Row 7 replicas: <code>maxUnavailable 30%</code> is 2.1 Pods, rounded up to 3, so you really lose more than 30%. Rows 1 and 2: <code>minAvailable 2</code> gives 0, so no Pod can be evicted.</p>

<h3>10. Draining in the simulator: when it flows, when it sticks</h3>
<p><code>07-drain.mjs</code> reads <code>labflow-api.yaml</code> and one PDB file. Assumptions: 2 Pods on <code>worker1</code>, 1 on <code>worker2</code>; a replacement is Ready after 20 seconds; a refused eviction is retried after 5 seconds; it waits at most 60 seconds. It does not model the time the old Pod spends terminating, the scheduler, or lack of room on nodes. Rules follow the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/api-eviction/" target="_blank" rel="noopener">API-initiated Eviction page</a>.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 3 | IfHealthyBudget | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 3/3): 200 cho đi -&gt; pod-4 được tạo ở worker2
t= 0s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=10s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=15s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=20s  đuổi pod-2 (khoẻ 3/3): 200 cho đi -&gt; pod-5 được tạo ở worker2
t=20s  worker1 đã trống, drain xong</div>
<p>The first Pod leaves at once ("200" lines). The second waits ("429") until the replacement is <em>Ready</em>. The drain takes 20 seconds longer but 2 healthy Pods always remain. Now switch to <code>maxUnavailable: 0</code>:</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs pdb=pdb-ket.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb-ket.yaml | replicas 3 | IfHealthyBudget | cần khoẻ ít nhất 3
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 3/3): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 3/3): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 3/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 3/3): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<p>The last line says the drain failed: waiting longer would not help. The same happens with nobody intending it: the HPA scales down to exactly 2 replicas while the PDB demands <code>minAvailable: 2</code>.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs replicas=2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 2 | IfHealthyBudget | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 2/2): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 2/2): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 2/2): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 2/2): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the stricter the PDB, the safer".</strong> <code>maxUnavailable: 0</code>, <code>minAvailable: 100%</code> or a <code>minAvailable</code> equal to the replica count forbids every voluntary eviction: draining that node never finishes, cluster upgrades stall, security patches are postponed. Avoid it: keep the replica count (and the HPA's <code>minReplicas</code>) at least 1 above what the PDB demands. If an app has a single replica, accept a scheduled interruption instead of locking the drain.</p></div>

<h3>11. Broken Pods can hold a drain hostage too</h3>
<p>The app is failing and no Pod is Ready. Under the default policy <code>IfHealthyBudget</code>, a broken Pod may be evicted only while the number of healthy Pods still meets the requirement:</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs broken=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 3 | IfHealthyBudget | app đang hỏng (không Pod nào Ready) | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 0/3): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 0/3): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 0/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 0/3): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<p>The Pods are broken and serve nobody, yet they are still "protected". Setting <code>unhealthyPodEvictionPolicy</code> (stable since 1.31) to <code>AlwaysAllow</code> lets not-Ready Pods be evicted regardless of the budget; healthy Pods stay protected as before. The documentation recommends this value.</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  minAvailable: 2
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs broken=1 pdb=pdb-cho-duoi-pod-hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb-cho-duoi-pod-hong.yaml | replicas 3 | AlwaysAllow | app đang hỏng (không Pod nào Ready) | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 0/3): 200 cho đi -&gt; pod-4 được tạo ở worker2
t= 0s  đuổi pod-2 (khoẻ 0/3): 200 cho đi -&gt; pod-5 được tạo ở worker2
t= 0s  worker1 đã trống, drain xong</div>

<h3>12. What a PDB does NOT stop</h3>
<table><thead><tr><th>What happens</th><th>Does the PDB stop it?</th><th>What actually handles it</th></tr></thead><tbody>
<tr><td>Deployment rolling update</td><td>No (missing Pods still count against the budget)</td><td>The Deployment's <code>maxUnavailable</code>, <code>maxSurge</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>)</td></tr>
<tr><td><code>kubectl delete pod</code>, deleting the Deployment</td><td>No</td><td>Permissions (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1</a>), review</td></tr>
<tr><td><code>kubectl drain --disable-eviction</code></td><td>No: it deletes directly and bypasses PDBs</td><td>Forbid it in the runbook</td></tr>
<tr><td>Node loses power or breaks</td><td>No</td><td>Several replicas spread over several nodes</td></tr>
<tr><td>Node memory hits the hard eviction threshold</td><td>No</td><td>Correct requests/limits (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2</a>)</td></tr>
<tr><td>The new version is buggy</td><td>No</td><td>Readiness + <code>maxUnavailable: 0</code> + rollback</td></tr>
</tbody></table>
<p>That is why the manifest also declares <code>topologySpreadConstraints</code> (spread Pods across nodes). If all three replicas sit on one machine, no PDB helps when it dies. <code>ScheduleAnyway</code> means: try to spread, but schedule even if you cannot.</p>

<h3>13. What if…, and the attacker's view</h3>
<ul>
<li><strong>What if a request is longer than the grace period</strong> (report export, a slow AI answer)? Raise <strong>two numbers together</strong>: the drain limit in the app (<code>DRAIN_TIMEOUT_MS</code>) to cover the longest request, and <code>terminationGracePeriodSeconds</code> ≥ preStop + drain limit + margin. Raise only the grace period and this lesson's app still cuts itself off 30 seconds after SIGTERM (section 6). For a 50-second request: drain limit 55s, grace period 65s. Keep a sensible ceiling, because a long grace period slows rollouts and drains; better still, turn it into a background job that can be redone.</li>
<li><strong>What if a PostgreSQL Pod uses a local volume</strong> (a disk tied to one node, as by default on kind)? After a drain the new Pod may sit in <code>Pending</code> because the disk stayed on the old node.</li>
<li><strong>What if there is no room for the replacement?</strong> It stays <code>Pending</code>, never becomes Ready, and the drain sticks even with a correct PDB.</li>
<li><strong>What if a drain is abandoned?</strong> The node stays cordoned. Remember <code>kubectl uncordon</code>.</li>
<li><strong>What if evictions keep returning 429 during an emergency?</strong> Stop the automation and find why replacements are not Ready. Deleting the Pod directly is the last step, decided by someone accountable.</li>
</ul>
<p><strong>Attacker's view.</strong> Someone allowed to create PDBs in a namespace (an attacker holding a CI token, or a careless colleague) only needs <code>maxUnavailable: 0</code> to jam every drain of the nodes hosting the selected Pods and delay patching. Someone allowed to <code>delete pods</code> walks around the PDB entirely. Defence: least privilege, PDBs kept in Git and reviewed, an alert when a PDB has allowed 0 disruptions for too long. This lesson does not cite a specific public PDB incident; for real operator stories see the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> collection.</p>

<h3>14. Try it on your kind cluster</h3>
<p>Check the files first (runs for real, no cluster needed):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/01-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: v1 Namespace/bai-6-4
labflow-api.yaml: apps/v1 Deployment/labflow-api
labflow-api.yaml: v1 Service/labflow-api
pdb-cho-duoi-pod-hong.yaml: policy/v1 PodDisruptionBudget/labflow-api
pdb-ket.yaml: policy/v1 PodDisruptionBudget/labflow-api
pdb.yaml: policy/v1 PodDisruptionBudget/labflow-api
--- kubectl --dry-run=client (không cần cụm) ---
policy/v1 PodDisruptionBudget minAvailable=2 selector={"app":"labflow-api"}
ConfigMap/labflow-api-code khoá=server.mjs</div>
<p><strong>Step 1 — deploy the app and the PDB.</strong> Apply files one by one: the three PDB files share a name, so do not <code>apply</code> the whole folder.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-4-pdb/k8s/00-namespace.yaml
kubectl create configmap labflow-api-code -n bai-6-4 --from-file=chay/k8s-6-4-pdb/app/server.mjs
kubectl apply -f chay/k8s-6-4-pdb/k8s/labflow-api.yaml
kubectl apply -f chay/k8s-6-4-pdb/k8s/pdb.yaml
kubectl rollout status deployment/labflow-api -n bai-6-4
kubectl get pdb -n bai-6-4
kubectl get pods -n bai-6-4 -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a successful rollout; the PDB column <code>ALLOWED DISRUPTIONS</code> equal to 1; three Pods <code>READY 1/1</code>, with the <code>NODE</code> column showing their workers. Done when: all three are true. <code>preStop.sleep</code> needs a 1.30 or newer cluster.</p></div>
<p><strong>Step 2 — send requests during an update.</strong> The <code>khach</code> Pod calls continuously and prints a line (<code>LOI</code> = error) only on failure.</p>
<pre><code class="language-bash">kubectl run khach -n bai-6-4 --image=busybox:1.36 --restart=Never -- sh -c 'while true; do wget -q -T 2 -O /dev/null http://labflow-api/ || echo LOI; sleep 0.1; done'
kubectl rollout restart deployment/labflow-api -n bai-6-4
kubectl rollout status deployment/labflow-api -n bai-6-4
kubectl logs khach -n bai-6-4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the rollout completes and <code>khach</code>'s log has no (or almost no) <code>LOI</code> lines. Then remove the <code>lifecycle</code> block from the YAML, <code>apply</code>, wait, <code>rollout restart</code> again and compare. A few error lines may appear, but that is not guaranteed: a small cluster updates routes very fast. Done when: you have noted the error count for both configurations. Afterwards restore <code>lifecycle</code>.</p></div>
<p><strong>Step 3 — watch the endpoint of a terminating Pod.</strong> Watch in one window, delete a Pod in another (use your real Pod name).</p>
<pre><code class="language-bash">kubectl get endpointslice -n bai-6-4 -l kubernetes.io/service-name=labflow-api -o yaml --watch</code></pre>
<pre><code class="language-bash">kubectl delete pod TEN-POD-CUA-BAN -n bai-6-4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> during the preStop seconds, the deleted Pod's endpoint has <code>conditions</code> with <code>ready: false</code>, <code>serving: true</code>, <code>terminating: true</code>; then it disappears. Done when: you can point at those three lines.</p></div>
<p><strong>Step 4 — drain.</strong> Pick a worker that hosts app Pods. If your cluster still holds chapter 5 data, reread section 13 first: a drain can leave the database Pod <code>Pending</code>, and <code>--delete-emptydir-data</code> destroys scratch data.</p>
<p>If the bare Pod <code>khach</code> (no controller) sits on that node, drain will demand <code>--force</code>. Delete it first.</p>
<pre><code class="language-bash">kubectl delete pod khach -n bai-6-4
NODE=TEN-WORKER-CUA-BAN
kubectl drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl get pods -n bai-6-4 -o wide
kubectl uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> drain reports evicted Pods, possibly with a message that the budget blocked it before a retry; new Pods sit on the other worker. Done when: the app still has 3 Ready Pods and the node is back to <code>Ready</code> without <code>SchedulingDisabled</code>.</p></div>
<p><strong>Step 5 — jam it on purpose, then clean up.</strong> After step 4 the app has moved to the other worker. Check the <code>NODE</code> column again and set <code>NODE</code> to the worker that <em>currently</em> hosts Pods.</p>
<pre><code class="language-bash">kubectl get pods -n bai-6-4 -o wide
NODE=TEN-WORKER-DANG-CO-POD
kubectl apply -f chay/k8s-6-4-pdb/k8s/pdb-ket.yaml
kubectl get pdb -n bai-6-4
kubectl drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=60s
kubectl uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>ALLOWED DISRUPTIONS</code> equal to 0; drain keeps reporting a budget violation and then fails on timeout. Done when: you saw that error and ran <code>uncordon</code>.</p></div>
<pre><code class="language-bash">kubectl delete namespace bai-6-4</code></pre>

<h3>15. For cuongthai.com: what one VPS does instead</h3>
<p>cuongthai.com runs Docker Compose on one VPS; each deploy pulls a new image and swaps containers. Graceful shutdown is useful right away: <code>docker stop</code> and Compose also send a stop signal, wait (10 seconds by default, tunable with <code>stop_grace_period</code>), then SIGKILL. "Moving clients to another copy" needs two instances behind nginx, handled by your own script (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy 3.2</a>). A PDB is meaningless on one machine: there is no second machine to move Pods to.</p>
<div class="note-ct"><p>Two real incidents compared. On 06/07/2026 two deploy processes raced while recreating the backend container; the container died with <code>Exited (137)</code> (killed by SIGKILL) and an orphan container remained. In Kubernetes a Deployment is the single place holding desired state, so two scripts do not yank containers; two pipelines can still overwrite each other's version. On 18/08/2026 a broken backend image caused about seven minutes of 502: PDB and graceful shutdown would <strong>not</strong> have helped. What blocks that is a readiness probe with <code>maxUnavailable: 0</code>, keeping the old version until the new one is Ready.</p></div>
<p>When this Kubernetes machinery pays off: two or more nodes, several replicas, and machines that must be maintained without a scheduled outage. For a student project on one VPS, a correct SIGTERM handler is enough.</p>

<h3>How companies do it</h3>
<ul>
<li>PDBs and shutdown settings live in the same manifest folder as the Deployment, in Git, reviewed like code; delivery goes through CI or GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>), never a hand <code>apply</code> to production.</li>
<li>dev usually has one replica and no PDB; staging and prod have several replicas and PDBs, in separate namespaces or clusters.</li>
<li>Clusters are upgraded on a schedule (each minor release is patched for about a year): drain node by node, first checking which PDBs currently allow 0 disruptions.</li>
<li>Managed services also rely on PDBs when upgrading node pools, but each provider has its own waiting limit; read their documentation.</li>
<li>"Drain stuck" runbook: <code>kubectl get pdb -A</code> → <code>kubectl describe pdb</code> → which Pods are not Ready and why → is there room on nodes → who may decide to override the budget.</li>
<li>Role-based access: developers read production only, with no <code>delete pods</code> or <code>drain</code>.</li>
</ul>

<h3>Interview questions</h3>
<ul>
<li><strong>(intern/fresher) "What happens when you delete a Pod?"</strong> Sample: "It is marked for deletion; in parallel the endpoint turns ready=false while the kubelet runs preStop, sends SIGTERM and sends SIGKILL when grace expires." Follow-up: why SIGTERM before SIGKILL? SIGKILL cannot be caught, so the app cannot clean up. Common mistake: saying the endpoint is removed <em>completely</em> before SIGTERM is sent.</li>
<li><strong>(fresher) "The app shuts down gracefully, so why does a deploy still drop requests?"</strong> Sample: "A race between closing the port and updating routes; add a preStop sleep of a few seconds and handle keep-alive connections." Follow-up: why not just make readiness return 503? A deleting Pod is already marked <code>ready=false</code>; the issue is propagation delay. Common mistake: forgetting to add preStop to the grace period.</li>
<li><strong>(1–2 years) "A node drain never finishes. What do you do?"</strong> Sample: "Check the PDB and its allowed disruptions, check whether replacements are Ready or Pending." Follow-up: why can a broken Pod block a drain? The default policy <code>IfHealthyBudget</code>. Common mistake: proposing <code>--disable-eviction</code> right away.</li>
<li><strong>(3+ years) "How do you upgrade a whole cluster without downtime?"</strong> Sample: "Enough replicas across nodes, a PDB that always leaves one Pod free to move, graceful shutdown, spare room for replacements, upgrade node groups one at a time while watching error rate, with a stop point." Follow-up: what does a PDB not cover? Machine failure, rollouts, direct deletion. Common mistake: treating a PDB as an availability guarantee.</li>
</ul>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>Put them at these paths under <code>chay/k8s-6-4-pdb/</code>. <code>app/server.mjs</code> is shown in section 3, <code>k8s/pdb.yaml</code> in section 9, <code>k8s/pdb-cho-duoi-pod-hong.yaml</code> in section 11.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-4</code></pre>
<p><code>k8s/labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  replicas: 3
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 45
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: labflow-api }
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: DRAIN_TIMEOUT_MS, value: "30000" }
          ports:
            - { name: http, containerPort: 3000 }
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /livez, port: http }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>k8s/pdb-ket.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  maxUnavailable: 0
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<p><code>01-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = (p) =&gt; fileURLToPath(new URL(p, import.meta.url));
for (const file of readdirSync(here('k8s')).sort()) {
  for (const d of yaml.loadAll(readFileSync(here('k8s/' + file), 'utf8'))) {
    console.log(file + ': ' + d.apiVersion + ' ' + d.kind + '/' + d.metadata.name);
  }
}
const kubectl = (...args) =&gt; yaml.load(execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: here('khong-co-cum') } }));
console.log('--- kubectl --dry-run=client (không cần cụm) ---');
const pdb = kubectl('create', 'poddisruptionbudget', 'labflow-api', '-n', 'bai-6-4', '--selector=app=labflow-api', '--min-available=2');
console.log(pdb.apiVersion + ' ' + pdb.kind + ' minAvailable=' + pdb.spec.minAvailable + ' selector=' + JSON.stringify(pdb.spec.selector.matchLabels));
const cm = kubectl('create', 'configmap', 'labflow-api-code', '-n', 'bai-6-4', '--from-file=' + here('app/server.mjs'));
console.log(cm.kind + '/' + cm.metadata.name + ' khoá=' + Object.keys(cm.data));</code></pre>
<p><code>lib.mjs</code> (starts child servers and sends requests, using ports in 19900–19949):</p>
<pre><code class="language-javascript">import http from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('app/server.mjs', import.meta.url));

export async function start(port, env = {}, echo = true) {
  const child = spawn(process.execPath, [app], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', EXIT_AFTER_MS: '15000', ...env },
  });
  const ready = new Promise((resolve) =&gt; child.stdout.on('data', (d) =&gt; {
    for (const line of String(d).trim().split('&#92;n')) {
      if (line === 'sẵn sàng') resolve();
      else if (echo) console.log('   [app] ' + line);
    }
  }));
  const exited = once(child, 'exit').then(([code, signal]) =&gt; ({ code, signal }));
  await Promise.race([ready, exited.then(() =&gt; { throw new Error('server không lên được ở cổng ' + port); })]);
  return { child, exited };
}

export const get = (port, path = '/', agent = false) =&gt; new Promise((resolve) =&gt; {
  const req = http.get({ host: '127.0.0.1', port, path, agent }, (res) =&gt; {
    res.resume();
    res.on('end', () =&gt; resolve({ status: res.statusCode, connection: res.headers.connection, reused: req.reusedSocket }));
  });
  req.on('error', (e) =&gt; resolve({ error: e.code }));
});</code></pre>
<p><code>02-tat-em.mjs</code>:</p>
<pre><code class="language-javascript">import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const show = (r) =&gt; (r.error ? 'LỖI ' + r.error : 'HTTP ' + r.status);

async function run(title, port, env, workMs, graceMs) {
  console.log(title);
  const { child, exited } = await start(port, env);
  try {
    const slow = get(port, '/?ms=' + workMs);
    await sleep(200);
    child.kill('SIGTERM');
    const killer = setTimeout(() =&gt; { console.log('   hết ân hạn ' + graceMs / 1000 + 's -&gt; SIGKILL'); child.kill('SIGKILL'); }, graceMs);
    await sleep(100);
    console.log('   request MỚI sau SIGTERM : ' + show(await get(port)));
    console.log('   request ĐANG DỞ         : ' + show(await slow));
    const end = await exited;
    clearTimeout(killer);
    console.log('   tiến trình kết thúc     : code=' + end.code + ' signal=' + end.signal);
  } finally {
    child.kill('SIGKILL');
  }
}

await run('A. Không đăng ký bộ đón SIGTERM', 19901, { HANDLE_SIGTERM: '0' }, 800, 5000);
await run('B. Có bộ đón SIGTERM, việc dở ngắn hơn ân hạn', 19902, {}, 800, 5000);
await run('C. Có bộ đón, nhưng việc dở (5s) dài hơn ân hạn (2s)', 19903, {}, 5000, 2000);</code></pre>
<p><code>03-cuoc-dua.mjs</code>:</p>
<pre><code class="language-javascript">import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const ROUTE_LAG_MS = 1000;

async function run(preStopMs) {
  const a = await start(19911, {}, false);
  const b = await start(19912, {}, false);
  try {
    let routes = [19911, 19912];
    const results = [];
    const timers = [
      setTimeout(() =&gt; {
        setTimeout(() =&gt; a.child.kill('SIGTERM'), preStopMs);
        setTimeout(() =&gt; { routes = [19912]; }, ROUTE_LAG_MS);
      }, 500),
    ];
    for (let i = 0; i &lt; 60; i++) {
      results.push(get(routes[i % routes.length]));
      await sleep(50);
    }
    const all = await Promise.all(results);
    timers.forEach(clearTimeout);
    const ok = all.filter((r) =&gt; r.status === 200).length;
    const refused = all.filter((r) =&gt; r.error === 'ECONNREFUSED').length;
    console.log('preStop ' + String(preStopMs).padStart(4) + ' ms: ' + all.length + ' request | 200: ' + ok
      + ' | bị từ chối: ' + refused + ' | lỗi khác: ' + (all.length - ok - refused));
  } finally {
    a.child.kill('SIGKILL');
    b.child.kill('SIGKILL');
    await Promise.all([a.exited, b.exited]);
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination');
console.log('Hai server Node thật; "bảng định tuyến" bỏ Pod A trễ ' + ROUTE_LAG_MS + ' ms (số giả định)');
await run(0);
await run(1500);</code></pre>
<p><code>04-keepalive.mjs</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const show = (r) =&gt; (r.error ? 'LỖI ' + r.error : 'HTTP ' + r.status + ', Connection: ' + r.connection + ', dùng lại kết nối cũ: ' + r.reused);

async function run(port, sayClose) {
  console.log(sayClose ? 'B. Đang tắt thì trả thêm Connection: close' : 'A. Chỉ gọi server.close()');
  const { child, exited } = await start(port, { SAY_CLOSE: sayClose ? '1' : '0' }, false);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
  try {
    const first = get(port, '/?ms=400', agent);
    await sleep(100);
    child.kill('SIGTERM');
    const t0 = performance.now();
    console.log('   request 1 (đang dở) : ' + show(await first));
    console.log('   request 2 (gửi sau) : ' + show(await get(port, '/', agent)));
    const end = await exited;
    console.log('   thoát code=' + end.code + ' sau SIGTERM ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s');
  } finally {
    agent.destroy();
    child.kill('SIGKILL');
  }
}

await run(19921, false);
await run(19922, true);
console.log('Node ' + process.version + ' (một lần chạy)');</code></pre>
<p><code>05-dong-thoi-gian.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const [deploy] = yaml.loadAll(readFileSync(new URL('k8s/labflow-api.yaml', import.meta.url), 'utf8'));
const pod = deploy.spec.template.spec;
const drainEnv = pod.containers[0].env?.find((e) =&gt; e.name === 'DRAIN_TIMEOUT_MS')?.value;
const base = {
  grace: pod.terminationGracePeriodSeconds ?? 30,
  preStop: pod.containers[0].lifecycle?.preStop?.sleep?.seconds ?? 0,
  drain: 8,
  appLimit: Number(drainEnv ?? 30000) / 1000,
};

function timeline({ grace, preStop, drain, appLimit }) {
  console.log('ân hạn ' + grace + 's | preStop ' + preStop + 's | app cần ' + drain + 's để làm nốt | hạn xả của app ' + appLimit + 's');
  const log = (t, text) =&gt; console.log('   t=' + String(t).padStart(2) + 's  ' + text);
  log(0, 'xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn');
  if (preStop &gt; 0) log(0, 'preStop bắt đầu');
  const termAt = Math.min(preStop, grace);
  const left = Math.max(2, grace - termAt);
  if (preStop &gt; grace) log(termAt, 'preStop CHƯA xong mà hết ân hạn -&gt; bỏ dở, gửi SIGTERM, cho thêm 2s');
  else log(termAt, 'gửi SIGTERM (còn ' + left + 's)');
  if (drain &lt;= Math.min(appLimit, left)) log(termAt + drain, 'app làm xong, tự thoát -&gt; KHÔNG mất request dở');
  else if (appLimit &lt; left) log(termAt + appLimit, 'app quá hạn xả, thoát 1 -&gt; request dở bị CẮT');
  else log(termAt + left, 'SIGKILL -&gt; request dở bị CẮT');
}

const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')).map(([k, v]) =&gt; [k, Number(v)]));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination');
if (Object.keys(args).length) timeline({ ...base, ...args });
else {
  timeline(base);
  timeline({ ...base, drain: 50 });
  timeline({ ...base, preStop: 60 });
}</code></pre>
<p><code>budget.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

export const readPdb = (file) =&gt; yaml.load(readFileSync(new URL('k8s/' + file, import.meta.url), 'utf8')).spec;

const toCount = (value, total) =&gt; (typeof value === 'string' ? Math.ceil((parseInt(value, 10) * total) / 100) : value);

export function desiredHealthy(spec, expected) {
  if (spec.minAvailable !== undefined) return toCount(spec.minAvailable, expected);
  return Math.max(0, expected - toCount(spec.maxUnavailable, expected));
}

export const allowed = (spec, expected, healthy) =&gt; Math.max(0, healthy - desiredHealthy(spec, expected));</code></pre>
<p><code>06-lam-tron.mjs</code>:</p>
<pre><code class="language-javascript">import { allowed } from './budget.mjs';

const rules = [{ minAvailable: 2 }, { minAvailable: '50%' }, { maxUnavailable: 1 }, { maxUnavailable: '30%' }];
const name = (r) =&gt; Object.entries(r)[0].join(' ');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Specifying a Disruption Budget');
console.log('Số Pod được đuổi cùng lúc (disruptionsAllowed) khi MỌI Pod đang khoẻ');
console.log('replicas | ' + rules.map(name).join(' | '));
for (const n of [1, 2, 3, 4, 7, 10]) {
  console.log(String(n).padStart(8) + ' | ' + rules.map((r) =&gt; String(allowed(r, n, n)).padStart(name(r).length)).join(' | '));
}</code></pre>
<p><code>07-drain.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { readPdb, desiredHealthy, allowed } from './budget.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')));
const file = args.pdb ?? 'pdb.yaml';
const [deploy] = yaml.loadAll(readFileSync(new URL('k8s/labflow-api.yaml', import.meta.url), 'utf8'));
const replicas = Number(args.replicas ?? deploy.spec.replicas);
const broken = args.broken === '1';
const spec = readPdb(file);
const policy = spec.unhealthyPodEvictionPolicy ?? 'IfHealthyBudget';
const READY_AFTER = 20;
const RETRY = 5;
const TIMEOUT = 60;

const pods = Array.from({ length: replicas }, (_, i) =&gt; ({
  name: 'pod-' + (i + 1), node: i % 3 === 2 ? 'worker2' : 'worker1', readyAt: broken ? Infinity : 0,
}));
let next = replicas + 1;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction');
console.log(file + ' | replicas ' + replicas + ' | ' + policy + (broken ? ' | app đang hỏng (không Pod nào Ready)' : '')
  + ' | cần khoẻ ít nhất ' + desiredHealthy(spec, replicas));
console.log('drain worker1: ' + pods.filter((p) =&gt; p.node === 'worker1').map((p) =&gt; p.name).join(', ') + ' (node bị cordon)');

let done = false;
for (let t = 0; t &lt;= TIMEOUT &amp;&amp; !done; t += RETRY) {
  for (const pod of pods.filter((p) =&gt; p.node === 'worker1')) {
    const healthy = pods.filter((p) =&gt; p.readyAt &lt;= t).length;
    const isHealthy = pod.readyAt &lt;= t;
    const ok = isHealthy
      ? allowed(spec, replicas, healthy) &gt; 0
      : policy === 'AlwaysAllow' || healthy &gt;= desiredHealthy(spec, replicas);
    const head = 't=' + String(t).padStart(2) + 's  đuổi ' + pod.name + ' (khoẻ ' + healthy + '/' + replicas + '): ';
    if (!ok) { console.log(head + '429 từ chối'); continue; }
    pods.splice(pods.indexOf(pod), 1);
    const fresh = { name: 'pod-' + next++, node: 'worker2', readyAt: broken ? Infinity : t + READY_AFTER };
    pods.push(fresh);
    console.log(head + '200 cho đi -&gt; ' + fresh.name + ' được tạo ở worker2');
  }
  done = !pods.some((p) =&gt; p.node === 'worker1');
  if (done) console.log('t=' + String(t).padStart(2) + 's  worker1 đã trống, drain xong');
}
if (!done) console.log('hết --timeout ' + TIMEOUT + 's: drain THẤT BẠI, worker1 còn ' + pods.filter((p) =&gt; p.node === 'worker1').length + ' Pod (vẫn đang cordon)');</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-tat-em.mjs</code>. Before looking, guess the exit code or signal of cases A, B and C.</li>
<li>In <code>03-cuoc-dua.mjs</code>, change <code>run(1500)</code> to <code>run(500)</code> (shorter than the 1000 ms delay). Guess whether requests are still refused, then run it.</li>
<li>Run <code>05-dong-thoi-gian.mjs drain=40 preStop=10 grace=45</code> and read <em>who</em> cuts the request, and at which second. Try raising only <code>grace=50</code>. Then add the <code>appLimit</code> parameter (the app's drain limit, 30 seconds by default) and find the smallest <code>appLimit</code>, <code>grace</code> pair that no longer cuts it. Finally pick a pair that leaves a margin.</li>
<li>In <code>k8s/pdb.yaml</code> change <code>minAvailable: 2</code> to <code>maxUnavailable: 1</code>, run <code>07-drain.mjs replicas=2</code> and compare with section 10. Restore it afterwards.</li>
<li>If you have a kind cluster: do section 14 and record the number of <code>LOI</code> lines and the message when the drain is blocked.</li>
</ol><p><strong>Done when:</strong> step 2 prints more than 0 refused requests; in step 3, raising only <code>grace=50</code> still ends with the app over its drain limit at second 40, and the smallest pair is <code>appLimit=40 grace=50</code> (exact, no margin); a pair that follows the rule in 📌 Summary is for instance <code>appLimit=45 grace=60</code>, and in a cluster you must also set <code>DRAIN_TIMEOUT_MS</code> to <code>"45000"</code>; in step 4 the drain is no longer refused from the start but moves one Pod at a time, and you can explain it as "1 may be missing".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">graceful shutdown</span><span class="v">Stop taking new work, finish what is in flight, then exit.</span></div>
<div class="kv"><span class="k">grace period</span><span class="v">Time from the start of termination to SIGKILL, preStop included.</span></div>
<div class="kv"><span class="k">preStop hook</span><span class="v">Work the kubelet does before sending the stop signal.</span></div>
<div class="kv"><span class="k">drain / cordon</span><span class="v">Evict Pods from a node / forbid scheduling new Pods onto it.</span></div>
<div class="kv"><span class="k">eviction</span><span class="v">A request to delete a Pod that consults the PDB first.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget</span><span class="v">Limits how many Pods voluntary eviction may take away.</span></div>
<div class="kv"><span class="k">keep-alive</span><span class="v">Reusing one connection for many requests.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">List of Pods behind a Service with ready, serving and terminating conditions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Deleting a Pod stops the process and withdraws traffic <strong>in parallel</strong>; neither waits.</li>
<li>The app must handle SIGTERM and be the process that receives it; remember keep-alive connections.</li>
<li>A <code>preStop</code> sleep of a few seconds covers the route update delay.</li>
<li>Grace period ≥ preStop + the app's drain limit + margin; whichever limit expires first cuts the request, so long requests need both raised.</li>
<li>A PDB guards only the eviction path; not rollouts, direct deletion or dead machines.</li>
<li>A PDB allowing 0 disruptions jams drains; always leave at least one Pod free to move.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Pod Lifecycle</span><span class="lc-sub">Pod lifecycle and the way into the termination material.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Disruptions</span><span class="lc-sub">Voluntary and involuntary, and what a PDB covers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/configure-pdb/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Specifying a Disruption Budget</span><span class="lc-sub">minAvailable, maxUnavailable, rounding and the unhealthy Pod policy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Container Lifecycle Hooks</span><span class="lc-sub">Hook types and what happens when a hook fails.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Tắt êm và ngân sách gián đoạn</span>
<h2>Pod nào rồi cũng bị tắt: tắt cho êm, và đừng để tắt quá nhiều cùng lúc</h2>
<p class="lead">Mỗi lần cập nhật, thu nhỏ hay bảo trì máy, Kubernetes đều tắt Pod đang phục vụ người dùng. Làm sao để request đang dở không bị cắt? Làm sao để người vận hành rút một máy ra sửa mà dịch vụ vẫn còn đủ bản sao? Học xong, bạn viết được bộ đón <code>SIGTERM</code> (tín hiệu "hãy dừng lại"), đặt đúng <code>preStop</code> (việc làm ngay trước khi tắt) và thời gian ân hạn, viết được PDB (PodDisruptionBudget, ngân sách gián đoạn Pod) và giải thích được vì sao một lệnh drain bị kẹt.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API 12.7 — Checklist triển khai</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-17-2-server">OS 17.2 — máy chủ có thread pool</a>: nhận SIGTERM thì thôi nhận việc mới, làm nốt việc dở, đóng tài nguyên rồi thoát 0. Bài này không dạy lại phần đó từ đầu. Bài này trả lời phần chỉ Kubernetes mới có: ai gửi tín hiệu, Pod bị gỡ khỏi danh sách nhận khách lúc nào, <code>preStop</code>, ân hạn, và PDB.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code> và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">cập nhật dần (2.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probe (6.1)</a>. Mọi tệp của bài nằm ở mục 📦; chạy lệnh từ thư mục chứa <code>chay/</code>.</p>

<h3>1. Hai câu hỏi khác nhau</h3>
<p><strong>Liên tưởng:</strong> đầu bếp hết ca không vứt chảo giữa chừng. Họ ngừng nhận phiếu mới, nấu nốt món đang làm rồi mới về. Đó là chuyện của <em>một người</em>. Chuyện thứ hai là của quản lý: hôm sơn lại một khu bếp, có thể mời người ở khu đó chuyển chỗ, nhưng lúc nào cũng phải còn ít nhất hai người đứng nấu.</p>
<table><thead><tr><th>Câu hỏi</th><th>Công cụ</th><th>Ai phải làm đúng</th></tr></thead><tbody>
<tr><td>Một Pod bị tắt thì request đang dở có sống không?</td><td>graceful shutdown (tắt êm): SIGTERM, preStop, ân hạn</td><td>Người viết app và manifest</td></tr>
<tr><td>Bảo trì máy thì được tắt cùng lúc mấy Pod?</td><td>PDB</td><td>Người viết manifest và người vận hành cụm</td></tr>
</tbody></table>
<p>Thiếu cái đầu: lần cập nhật nào cũng rơi vài request. Thiếu cái sau: một lệnh bảo trì có thể lấy đi gần hết bản sao cùng lúc.</p>

<h3>2. Bạn đang ở đâu trong cụm: xoá một Pod thì hai việc chạy song song</h3>
<p>Khi bạn (hoặc Deployment) xoá Pod, API server (cổng tiếp nhận mọi lệnh của cụm) ghi lên Pod một dấu "đang xoá" kèm thời gian ân hạn. Hai nhóm thành phần cùng nhìn thấy dấu đó và <strong>làm việc độc lập, không chờ nhau</strong>.</p>
<p><strong>Đường 1 — dừng tiến trình, trên node có Pod:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Bắt đầu đếm ân hạn</span><span class="lz-d">kubelet (tác nhân trên mỗi node) tính giờ. Mặc định 30 giây.</span></div>
<div class="lz-step"><span class="lz-k">preStop</span><span class="lz-t">Chạy việc dặn trước</span><span class="lz-d">Nếu manifest có khai. Đồng hồ ân hạn vẫn đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">SIGTERM</span><span class="lz-t">"Hãy dừng lại"</span><span class="lz-d">Container runtime (phần mềm chạy container) gửi tới tiến trình số 1 của container.</span></div>
<div class="lz-step"><span class="lz-k">SIGKILL</span><span class="lz-t">Hết giờ thì cắt</span><span class="lz-d">Còn chạy khi hết ân hạn thì bị giết ngay, không xin phép được.</span></div>
</div>
<p><strong>Đường 2 — ngừng gửi khách tới Pod đó:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">Sửa EndpointSlice</span><span class="lz-d">EndpointSlice (danh sách địa chỉ Pod sau một Service) đặt Pod này thành <code>ready=false</code>, <code>terminating=true</code>.</span></div>
<div class="lz-step"><span class="lz-k">kube-proxy, Ingress controller</span><span class="lz-t">Nghe tin, sửa bảng đường</span><span class="lz-d">kube-proxy trên <em>từng</em> node cập nhật luật chuyển gói; proxy đứng ngoài cũng tự cập nhật.</span></div>
<div class="lz-step"><span class="lz-k">khách mới</span><span class="lz-t">Đi sang Pod khác</span><span class="lz-d">Chỉ từ lúc bảng đã sửa xong. Kết nối đã mở thì vẫn ở lại Pod cũ.</span></div>
</div>
<p>Hai điều khác với khi bạn tự làm proxy. Thứ nhất, Pod bị gỡ vì nó <strong>đang bị xoá</strong>, không phải vì readiness probe hỏng: endpoint đang tắt luôn có <code>ready=false</code>. Thứ hai, nó không biến khỏi danh sách ngay; điều kiện <code>serving</code> (còn phục vụ được) vẫn cho biết Pod đang tắt đó còn trả lời hay không.</p>
<p>CoreDNS (máy chủ tên miền trong cụm) không dính vào việc này với Service thường: tên Service vẫn trỏ cùng một IP ảo, chỉ danh sách Pod phía sau đổi.</p>

<h3>3. SIGTERM: app của bạn phải nghe được</h3>
<p>Đây là <code>app/server.mjs</code> dùng cho cả bài. Ba biến <code>HANDLE_SIGTERM</code>, <code>SAY_CLOSE</code>, <code>ms</code> chỉ để làm thí nghiệm.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 30000);
const HANDLE_SIGTERM = process.env.HANDLE_SIGTERM !== '0';
const SAY_CLOSE = process.env.SAY_CLOSE !== '0';
let draining = false;

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  await sleep(Number(url.searchParams.get('ms') ?? 0));
  if (draining &amp;&amp; SAY_CLOSE) res.setHeader('connection', 'close');
  if (draining &amp;&amp; url.pathname === '/readyz') res.statusCode = 503;
  res.end(res.statusCode === 200 ? 'ok&#92;n' : 'dang tat&#92;n');
});

if (HANDLE_SIGTERM) {
  process.on('SIGTERM', () =&gt; {
    if (draining) return;
    draining = true;
    console.log('SIGTERM: thôi nhận kết nối mới, làm nốt request dở');
    setTimeout(() =&gt; { console.log('quá hạn xả, thoát 1'); process.exit(1); }, DRAIN_TIMEOUT_MS).unref();
    server.close(() =&gt; { console.log('xả xong, thoát 0'); process.exit(0); });
  });
}

if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(2), Number(process.env.EXIT_AFTER_MS)).unref();
server.listen(PORT, HOST, () =&gt; console.log('sẵn sàng'));</code></pre>
<p><code>02-tat-em.mjs</code> chạy server này thành tiến trình thật, gửi một request chậm, rồi gửi SIGTERM giữa chừng. Nó đóng vai kubelet: hết ân hạn mà còn sống thì gửi SIGKILL.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/02-tat-em.mjs</code></pre>
<div class="out">A. Không đăng ký bộ đón SIGTERM
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   request ĐANG DỞ         : LỖI ECONNRESET
   tiến trình kết thúc     : code=null signal=SIGTERM
B. Có bộ đón SIGTERM, việc dở ngắn hơn ân hạn
   [app] SIGTERM: thôi nhận kết nối mới, làm nốt request dở
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   request ĐANG DỞ         : HTTP 200
   [app] xả xong, thoát 0
   tiến trình kết thúc     : code=0 signal=null
C. Có bộ đón, nhưng việc dở (5s) dài hơn ân hạn (2s)
   [app] SIGTERM: thôi nhận kết nối mới, làm nốt request dở
   request MỚI sau SIGTERM : LỖI ECONNREFUSED
   hết ân hạn 2s -&gt; SIGKILL
   request ĐANG DỞ         : LỖI ECONNRESET
   tiến trình kết thúc     : code=null signal=SIGKILL</div>
<p><strong>A</strong>: không đăng ký gì thì SIGTERM giết tiến trình ngay, request đang dở đứt (<code>ECONNRESET</code>, kết nối bị ngắt ngang). <strong>B</strong>: có bộ đón thì request dở nhận 200, tiến trình thoát 0. <strong>C</strong>: bộ đón tốt đến đâu cũng thua đồng hồ; việc dài hơn ân hạn vẫn bị cắt. Cả ba đều từ chối kết nối mới (<code>ECONNREFUSED</code>) — nhớ điểm này cho mục 4.</p>
<div class="callout warn"><p><strong>Trong container còn thêm một cái bẫy.</strong> Tiến trình đầu tiên của container có số 1 (PID 1). Linux không áp hành động mặc định "chết" cho PID 1: không đăng ký bộ đón thì SIGTERM bị bỏ qua, Pod nằm chờ hết ân hạn rồi nhận SIGKILL. Và nếu PID 1 là shell hay <code>npm</code> đứng trước Node, tín hiệu có thể không tới Node. Vì vậy manifest của bài gọi thẳng <code>["node", "/app/server.mjs"]</code>. Đọc thêm: <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node 17.3 — PID 1</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-5-pid1">OS 1.5</a>.</p></div>
<p>Tín hiệu dừng không phải lúc nào cũng là SIGTERM: ảnh có thể khai <code>STOPSIGNAL</code> khác (ảnh <code>postgres</code> dùng SIGINT, đã nói ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>). Pod có sidecar gốc (container phụ khai trong <code>initContainers</code> với <code>restartPolicy: Always</code>) thì sidecar chỉ nhận tín hiệu sau khi container chính đã dừng hẳn.</p>
<p>Trong dự án Express + Prisma, khung tương đương (đoạn này không chạy trong bài — cần app và cơ sở dữ liệu; hành vi HTTP tương đương đã chạy ở demo 02 và 04; <code>apiRouter</code> là router của bạn):</p>
<pre><code class="language-typescript">const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 30000);
let draining = false;

app.use((req, res, next) =&gt; {
  if (draining) res.set('Connection', 'close');
  next();
});

app.use('/api', apiRouter);

const server = app.listen(3000);

process.on('SIGTERM', () =&gt; {
  if (draining) return;
  draining = true;
  setTimeout(() =&gt; process.exit(1), DRAIN_TIMEOUT_MS).unref();
  server.close(async () =&gt; {
    await prisma.$disconnect();
    process.exit(0);
  });
});</code></pre>
<p>Khung này có ba phần, thiếu phần nào cũng hở:</p>
<ul>
<li><strong>Cờ <code>draining</code> và middleware</strong> (hàm chạy trước route). Khi đang tắt, câu trả lời mang <code>Connection: close</code> để khách thôi dùng lại kết nối cũ (mục 7). Middleware phải đứng <strong>trước</strong> mọi route; đặt sau thì route đã trả lời xong, nó không bao giờ được chạy.</li>
<li><strong>Hạn xả tự đặt</strong> bằng <code>setTimeout</code>. Nếu còn kết nối bận mãi thì <code>server.close()</code> không gọi lại, và app sẽ nằm đó tới SIGKILL. Có hạn xả, app tự thoát mã 1 đúng giờ đã hẹn. <code>.unref()</code> nghĩa là riêng cái hẹn giờ này không giữ tiến trình sống.</li>
<li><strong>Thứ tự đóng:</strong> server HTTP trước, cơ sở dữ liệu sau. Đảo lại thì request đang dở mất kết nối CSDL.</li>
</ul>
<p>Hai giới hạn cần biết. Request đã đi qua middleware <em>trước</em> khi SIGTERM tới thì câu trả lời của nó chưa mang <code>Connection: close</code>; request kế tiếp trên kết nối đó mới mang. Còn khi hạn xả nổ, tiến trình thoát luôn và <code>$disconnect()</code> không chạy: mã 1 là dấu hiệu có việc bị cắt, đáng để cảnh báo.</p>
<p>Spring Boot có sẵn <code>server.shutdown=graceful</code> và <code>spring.lifecycle.timeout-per-shutdown-phase</code> (hạn xả); mặc định đổi theo phiên bản, hãy kiểm tài liệu bản bạn dùng.</p>

<h3>4. Cuộc đua: app đóng cửa trước khi khách được chỉ đường khác</h3>
<p>Nhìn lại mục 2: đường 1 và đường 2 không chờ nhau. App tắt êm của bạn đóng cổng ngay khi nhận SIGTERM. Nếu bảng đường trên một node chưa kịp sửa, khách mới vẫn bị đưa tới cổng đã đóng.</p>
<p><code>03-cuoc-dua.mjs</code> chạy hai server thật. "Bảng đường" do chính tệp mô phỏng giữ và nó bỏ Pod A <strong>trễ 1 giây</strong>. Con số 1 giây là giả định để nhìn thấy rõ, không phải độ trễ của cụm thật.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/03-cuoc-dua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
Hai server Node thật; "bảng định tuyến" bỏ Pod A trễ 1000 ms (số giả định)
preStop    0 ms: 60 request | 200: 50 | bị từ chối: 10 | lỗi khác: 0
preStop 1500 ms: 60 request | 200: 60 | bị từ chối: 0 | lỗi khác: 0</div>
<p>Không có <code>preStop</code>: 10 request bị từ chối, dù app tắt "đúng bài". Hoãn SIGTERM 1,5 giây (dài hơn độ trễ của bảng đường): không lỗi nào. Trong lúc hoãn, app vẫn mở cổng và phục vụ bình thường. Đó là toàn bộ ý nghĩa của câu thần chú "preStop sleep vài giây". Số đếm này là của một lần chạy trên máy soạn (macOS arm64, Node 26.8.1).</p>
<p>Mô phỏng giữ đúng một quy tắc: hai đường chạy song song (<a href="https://kubernetes.io/docs/tutorials/services/pods-and-endpoint-termination-flow/" target="_blank" rel="noopener">tài liệu</a>). Nó bỏ qua kube-proxy thật, nhiều node, conntrack (sổ ghi kết nối của nhân Linux) và Ingress.</p>

<h3>5. preStop: việc làm trước khi tín hiệu tới</h3>
<p><code>preStop</code> là một hook (móc: việc cắm vào một thời điểm của vòng đời). Kubelet chạy nó <em>trước</em> khi container nhận tín hiệu dừng. Trích manifest của bài:</p>
<pre><code class="language-yaml">    spec:
      terminationGracePeriodSeconds: 45
      containers:
        - name: api
          command: ["node", "/app/server.mjs"]
          lifecycle:
            preStop:
              sleep: { seconds: 5 }</code></pre>
<table><thead><tr><th>Kiểu</th><th>Làm gì</th><th>Lưu ý</th></tr></thead><tbody>
<tr><td><code>sleep</code></td><td>Kubelet chờ đúng số giây</td><td>Có từ 1.29, bật sẵn từ 1.30, ổn định (stable) từ 1.34. Không cần gì trong ảnh.</td></tr>
<tr><td><code>exec</code></td><td>Chạy một lệnh trong container</td><td><code>["sleep","5"]</code> đòi ảnh có lệnh <code>sleep</code>; ảnh tối giản (distroless) thường không có.</td></tr>
<tr><td><code>httpGet</code></td><td>Gọi một đường HTTP</td><td>Dùng khi app cần được báo trước.</td></tr>
</tbody></table>
<p>Ba điều tài liệu dặn. Hook hỏng thì container bị giết, và sự kiện <code>FailedPreStopHook</code> được ghi lại. Hook được bảo đảm chạy <em>ít nhất một lần</em>, tức đôi khi có thể chạy hai lần, nên việc trong hook phải lặp lại được mà không hại. Đặt ân hạn bằng 0 thì hook không chạy.</p>
<p>Năm giây trong bài là điểm xuất phát, không phải hằng số. Cụm nhiều node hay có load balancer (bộ cân bằng tải) bên ngoài có thể cần lâu hơn: đo bằng thử nghiệm ở mục 14.</p>

<h3>6. Ân hạn là một ngân sách thời gian</h3>
<p><code>terminationGracePeriodSeconds</code> (thời gian ân hạn trước khi bị giết) bao <strong>cả</strong> preStop lẫn thời gian app làm nốt việc. Đồng hồ chạy từ trước khi preStop bắt đầu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">0 → 5s</span><span class="lz-v">preStop: chờ bảng đường cập nhật; app vẫn phục vụ.</span></div>
<div class="lz-layer"><span class="lz-k">5 → 35s</span><span class="lz-v">App xả: làm nốt request dở, tối đa <code>DRAIN_TIMEOUT_MS</code> = 30s do chính app tự đặt.</span></div>
<div class="lz-layer"><span class="lz-k">35 → 45s</span><span class="lz-v">Lề an toàn của kubelet. Xả xong sớm thì app đóng pool rồi thoát ngay. Còn việc dở ở giây 35 thì app tự thoát mã 1, request bị cắt tại đó, không đợi tới 45s.</span></div>
<div class="lz-layer"><span class="lz-k">45s</span><span class="lz-v">SIGKILL, bất kể đang làm gì.</span></div>
</div>
<p>Vậy có <strong>hai đồng hồ</strong>, cái nào reo trước thì cái đó cắt:</p>
<table><thead><tr><th>Đồng hồ</th><th>Đặt ở đâu</th><th>Đếm từ lúc</th><th>Reo thì</th></tr></thead><tbody>
<tr><td>Ân hạn (45s)</td><td><code>terminationGracePeriodSeconds</code> trong manifest</td><td>Bắt đầu tắt, trước preStop</td><td>kubelet gửi SIGKILL</td></tr>
<tr><td>Hạn xả (30s)</td><td><code>DRAIN_TIMEOUT_MS</code>, app tự đọc</td><td>App nhận SIGTERM</td><td>app tự <code>process.exit(1)</code></td></tr>
</tbody></table>
<p>Ở đây hạn xả reo ở giây 5 + 30 = 35, sớm hơn ân hạn. <code>05-dong-thoi-gian.mjs</code> đọc cả ba số (ân hạn, preStop, <code>DRAIN_TIMEOUT_MS</code>) từ <code>k8s/labflow-api.yaml</code>; "app cần bao lâu để làm nốt" (<code>drain</code>) là số giả định, và <code>appLimit</code> trên dòng lệnh cho bạn thử hạn xả khác, tính bằng giây. Quy tắc phía Kubernetes theo <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/" target="_blank" rel="noopener">trang Pod termination</a>; mô phỏng bỏ qua thời gian runtime chuyển tín hiệu, nhiều container và sidecar.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
ân hạn 45s | preStop 5s | app cần 8s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 40s)
   t=13s  app làm xong, tự thoát -&gt; KHÔNG mất request dở
ân hạn 45s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 40s)
   t=35s  app quá hạn xả, thoát 1 -&gt; request dở bị CẮT
ân hạn 45s | preStop 60s | app cần 8s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t=45s  preStop CHƯA xong mà hết ân hạn -&gt; bỏ dở, gửi SIGTERM, cho thêm 2s
   t=47s  SIGKILL -&gt; request dở bị CẮT</div>
<p>Ca thứ hai (app cần 50s): request bị cắt ở <strong>giây 35 do chính app</strong>, trong khi kubelet còn chờ tới giây 45. Nâng riêng ân hạn có cứu được không? Chạy hai lệnh sau; lần một chỉ nâng ân hạn, lần hai nâng cả hạn xả (output gộp, dòng "MÔ PHỎNG" in một lần):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=50 grace=65
node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=50 appLimit=55 grace=65</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination
ân hạn 65s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 30s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 60s)
   t=35s  app quá hạn xả, thoát 1 -&gt; request dở bị CẮT
ân hạn 65s | preStop 5s | app cần 50s để làm nốt | hạn xả của app 55s
   t= 0s  xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn
   t= 0s  preStop bắt đầu
   t= 5s  gửi SIGTERM (còn 60s)
   t=55s  app làm xong, tự thoát -&gt; KHÔNG mất request dở</div>
<p>Ân hạn 65s mà hạn xả vẫn 30s: request vẫn đứt ở giây 35. Nâng cả hai (hạn xả 55s, ân hạn 65s ≥ 5 + 55 + 5) thì request làm xong ở giây 55. Trên cụm, "nâng hạn xả" nghĩa là sửa <code>DRAIN_TIMEOUT_MS</code> thành <code>"55000"</code> trong manifest.</p>
<p>Quay lại lần chạy đầu, ca cuối cũng đáng chú ý: preStop dài hơn ân hạn thì hook bị bỏ dở, container chỉ được thêm một lần 2 giây. Tự thử: <code>node chay/k8s-6-4-pdb/05-dong-thoi-gian.mjs drain=20 grace=20</code> và đoán trước kết quả.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Pod tắt lâu thì "xử lý" bằng <code>--grace-period=0 --force</code>.</strong> Lệnh này xoá Pod khỏi API server ngay mà không chờ xác nhận tiến trình đã dừng. Container có thể vẫn đang chạy trên node. Với StatefulSet (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">5.2</a>), bạn có thể có hai tiến trình cùng một danh tính, cùng ghi dữ liệu. Cách tránh: tìm vì sao Pod không chịu tắt (không đón SIGTERM, preStop quá dài, node mất liên lạc) rồi sửa nguyên nhân.</p></div>

<h3>7. Kết nối keep-alive: server.close() chưa chắc đủ</h3>
<p>keep-alive nghĩa là một kết nối được dùng lại cho nhiều request. Proxy và app khách thường làm vậy. <code>04-keepalive.mjs</code> gửi SIGTERM khi một kết nối như thế đang bận, rồi gửi tiếp request thứ hai trên chính nó.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/04-keepalive.mjs</code></pre>
<div class="out">A. Chỉ gọi server.close()
   request 1 (đang dở) : HTTP 200, Connection: keep-alive, dùng lại kết nối cũ: false
   request 2 (gửi sau) : HTTP 200, Connection: keep-alive, dùng lại kết nối cũ: true
   thoát code=0 sau SIGTERM 6.3 s
B. Đang tắt thì trả thêm Connection: close
   request 1 (đang dở) : HTTP 200, Connection: close, dùng lại kết nối cũ: false
   request 2 (gửi sau) : LỖI ECONNREFUSED
   thoát code=0 sau SIGTERM 0.3 s
Node v26.8.1 (một lần chạy)</div>
<p>Ở <strong>A</strong>, server "đã đóng" vẫn nhận thêm request trên kết nối cũ, và tiến trình còn nấn ná vài giây. Khách gửi đều tay thì kết nối đó khó có lúc rảnh, và app có thể phải đợi tới khi hết hạn xả mới thoát. Ở <strong>B</strong>, câu trả lời mang <code>Connection: close</code> ("xong câu này thì ngắt"), khách buộc phải mở kết nối mới cho request sau. Hành vi A đo trên Node 26.8.1; bản Node khác có thể khác, hãy tự chạy.</p>
<p><strong>Đừng đọc <code>ECONNREFUSED</code> ở B thành "cách B gây lỗi".</strong> Request 2 đi trên một kết nối <em>mới</em>, và nó bị từ chối vì demo chỉ có <strong>một</strong> server, mà server đó đã đóng cổng: không còn ai khác để nhận. Trên cụm còn các Pod khác. Khi bảng đường đã bỏ Pod đang tắt (preStop mua thời gian cho việc này), kết nối mới đi sang Pod còn sống.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">demo, 1 server</span><span class="lz-t">Kết nối mới: không có nơi nhận</span><span class="lz-d">Trả lời 1 kèm Connection: close → khách mở kết nối mới → cổng duy nhất đã đóng → ECONNREFUSED.</span></div>
<div class="lz-step"><span class="lz-k">cụm, 3 Pod</span><span class="lz-t">Kết nối mới: sang Pod khác</span><span class="lz-d">Pod A đang tắt trả lời kèm Connection: close → khách mở kết nối mới tới Service → bảng đường đã bỏ A → Pod B hoặc C nhận.</span></div>
</div>
<p>Ví dụ với manifest của bài: giây 0 xoá Pod A; giây 0–5 preStop chạy, bảng đường bỏ A, A vẫn phục vụ các kết nối cũ; giây 5 A nhận SIGTERM, kết nối đang rảnh bị đóng, kết nối đang bận nhận <code>Connection: close</code> ở câu trả lời của nó, khách nối lại và tới B hoặc C. Nếu bảng đường chậm hơn preStop thì kết nối mới vẫn có thể trúng A và bị từ chối.</p>
<p>WebSocket và SSE (hai kiểu giữ kết nối lâu để server đẩy tin) còn rõ hơn: chúng không tự kết thúc. App phải chủ động đóng và client phải biết nối lại. Worker xử lý hàng đợi thì ngừng lấy job mới, làm nốt job đang giữ (với BullMQ là <code>await worker.close()</code>); xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node 13.5</a>.</p>

<h3>8. Gián đoạn tự nguyện và không tự nguyện, và lệnh drain</h3>
<p>Kubernetes chia làm hai loại <em>disruption</em> (gián đoạn: Pod bị mất):</p>
<div class="kv-grid">
<div class="kv"><span class="k">voluntary (tự nguyện — do ai đó chủ động)</span><span class="v">Drain node để vá hay nâng cấp, xoá Pod, sửa mẫu Pod trong Deployment.</span></div>
<div class="kv"><span class="k">involuntary (không tự nguyện — tai nạn)</span><span class="v">Máy hỏng, kernel panic (nhân hệ điều hành sập), node hết tài nguyên nên đuổi Pod.</span></div>
</div>
<p><strong>Drain</strong> (rút cạn node) là lệnh chuẩn bị bảo trì. Nó làm hai việc: <em>cordon</em> (đánh dấu node không nhận Pod mới) rồi xin <em>evict</em> (đuổi) từng Pod qua Eviction API (đường "xin phép đuổi" của API server).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl drain: cordon node</div><div class="lz-nsub">Scheduler (bộ xếp chỗ) không đặt thêm Pod nào lên đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gửi yêu cầu Eviction cho từng Pod</div><div class="lz-nsub">API server tra PDB nào đang che Pod này.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">200: cho đi</div><div class="lz-nsub">Pod bị xoá theo đúng quy trình tắt êm ở mục 2. Deployment tạo Pod bù ở node khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">429: chưa được</div><div class="lz-nsub">Đuổi thêm sẽ phạm ngân sách. kubectl chờ rồi xin lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">500: cấu hình sai</div><div class="lz-nsub">Ví dụ hai PDB cùng chọn một Pod.</div></div></div>
</div>
<p>Pod của DaemonSet (mỗi node một Pod) thì drain không đuổi được, vì chúng được tạo lại ngay; phải thêm <code>--ignore-daemonsets</code>. Pod dùng <code>emptyDir</code> (ổ tạm sống cùng Pod) cần <code>--delete-emptydir-data</code>, và dữ liệu đó <strong>mất</strong>. Pod trần không có controller (bộ điều khiển tạo lại nó) cần <code>--force</code> và sẽ không được dựng lại.</p>

<h3>9. PDB: ngân sách được phép thiếu</h3>
<p>PDB là một câu dặn: "trong nhóm Pod mang nhãn này, gián đoạn tự nguyện qua Eviction không được làm số Pod khoẻ tụt dưới mức X". "Khoẻ" ở đây nghĩa là Pod có điều kiện <code>Ready</code>.</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<table><thead><tr><th>Trường</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>selector</code></td><td>Chọn Pod theo nhãn. Không trỏ vào Deployment.</td></tr>
<tr><td><code>minAvailable</code></td><td>Ít nhất bấy nhiêu Pod khoẻ phải còn lại. Số hoặc phần trăm.</td></tr>
<tr><td><code>maxUnavailable</code></td><td>Nhiều nhất bấy nhiêu Pod được thiếu. Số hoặc phần trăm.</td></tr>
</tbody></table>
<p>Mỗi PDB chỉ được dùng <strong>một</strong> trong hai trường. <code>maxUnavailable</code> thường dễ sống hơn vì nó đi theo số bản sao khi HPA (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3</a>) thay đổi. Pod không do Deployment, StatefulSet hay controller tương tự quản lý thì chỉ dùng được <code>minAvailable</code> dạng số.</p>
<p>Phần trăm được <strong>làm tròn lên</strong> cho cả hai trường. Bảng sau tính ra số Pod được đuổi cùng lúc, theo quy tắc ở <a href="https://kubernetes.io/docs/tasks/run-application/configure-pdb/" target="_blank" rel="noopener">trang cấu hình PDB</a> (mô phỏng chỉ làm phép tính, không có Pod nào):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/06-lam-tron.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Specifying a Disruption Budget
Số Pod được đuổi cùng lúc (disruptionsAllowed) khi MỌI Pod đang khoẻ
replicas | minAvailable 2 | minAvailable 50% | maxUnavailable 1 | maxUnavailable 30%
       1 |              0 |                0 |                1 |                  1
       2 |              0 |                1 |                1 |                  1
       3 |              1 |                1 |                1 |                  1
       4 |              2 |                2 |                1 |                  2
       7 |              5 |                3 |                1 |                  3
      10 |              8 |                5 |                1 |                  3</div>
<p>Đọc hàng 7 bản sao: <code>maxUnavailable 30%</code> là 2,1 Pod, làm tròn lên 3, tức thiếu thật nhiều hơn 30%. Đọc hàng 1 và 2: <code>minAvailable 2</code> cho ra số 0, nghĩa là không đuổi được Pod nào.</p>

<h3>10. Chạy drain trong mô phỏng: lúc trôi, lúc kẹt</h3>
<p><code>07-drain.mjs</code> đọc <code>labflow-api.yaml</code> và một tệp PDB. Giả định: 2 Pod nằm trên <code>worker1</code>, 1 trên <code>worker2</code>; Pod bù sẵn sàng sau 20 giây; bị từ chối thì 5 giây xin lại; chờ tối đa 60 giây. Nó không mô phỏng thời gian Pod cũ đang tắt, scheduler hay thiếu chỗ trên node. Quy tắc theo <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/api-eviction/" target="_blank" rel="noopener">trang API-initiated Eviction</a>.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 3 | IfHealthyBudget | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 3/3): 200 cho đi -&gt; pod-4 được tạo ở worker2
t= 0s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=10s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=15s  đuổi pod-2 (khoẻ 2/3): 429 từ chối
t=20s  đuổi pod-2 (khoẻ 3/3): 200 cho đi -&gt; pod-5 được tạo ở worker2
t=20s  worker1 đã trống, drain xong</div>
<p>Pod thứ nhất được đi ngay. Pod thứ hai phải đợi tới khi Pod bù <em>Ready</em>. Drain chậm hơn 20 giây nhưng lúc nào cũng còn 2 Pod khoẻ. Giờ đổi sang <code>maxUnavailable: 0</code>:</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs pdb=pdb-ket.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb-ket.yaml | replicas 3 | IfHealthyBudget | cần khoẻ ít nhất 3
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 3/3): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 3/3): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 3/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 3/3): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<p>Chờ bao lâu cũng vô ích. Điều tương tự xảy ra mà không ai cố ý: HPA thu về đúng 2 bản sao trong khi PDB đòi <code>minAvailable: 2</code>.</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs replicas=2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 2 | IfHealthyBudget | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 2/2): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 2/2): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 2/2): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 2/2): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — PDB "càng chặt càng an toàn".</strong> <code>maxUnavailable: 0</code>, <code>minAvailable: 100%</code> hay <code>minAvailable</code> bằng số bản sao nghĩa là cấm mọi lần đuổi tự nguyện: drain node đó không bao giờ xong, nâng cấp cụm đứng lại, bản vá bảo mật bị hoãn. Cách tránh: bảo đảm số bản sao (và <code>minReplicas</code> của HPA) luôn lớn hơn mức PDB đòi ít nhất 1. App chỉ có một bản sao thì chấp nhận gián đoạn có hẹn giờ, đừng khoá drain.</p></div>

<h3>11. Pod đang hỏng cũng có thể giữ chân drain</h3>
<p>App đang lỗi, không Pod nào Ready. Với chính sách mặc định <code>IfHealthyBudget</code>, Pod hỏng chỉ được đuổi khi số Pod khoẻ còn đạt mức yêu cầu:</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs broken=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb.yaml | replicas 3 | IfHealthyBudget | app đang hỏng (không Pod nào Ready) | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 0/3): 429 từ chối
t= 0s  đuổi pod-2 (khoẻ 0/3): 429 từ chối
t= 5s  đuổi pod-1 (khoẻ 0/3): 429 từ chối
t= 5s  đuổi pod-2 (khoẻ 0/3): 429 từ chối
…
hết --timeout 60s: drain THẤT BẠI, worker1 còn 2 Pod (vẫn đang cordon)</div>
<p>Pod đã hỏng, không phục vụ ai, vậy mà vẫn được "bảo vệ". <code>unhealthyPodEvictionPolicy</code> (chính sách đuổi Pod không khoẻ, ổn định từ 1.31) đặt <code>AlwaysAllow</code> thì Pod chưa Ready được đuổi bất kể ngân sách; Pod khoẻ vẫn được bảo vệ như cũ. Tài liệu khuyên dùng giá trị này.</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  minAvailable: 2
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/07-drain.mjs broken=1 pdb=pdb-cho-duoi-pod-hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction
pdb-cho-duoi-pod-hong.yaml | replicas 3 | AlwaysAllow | app đang hỏng (không Pod nào Ready) | cần khoẻ ít nhất 2
drain worker1: pod-1, pod-2 (node bị cordon)
t= 0s  đuổi pod-1 (khoẻ 0/3): 200 cho đi -&gt; pod-4 được tạo ở worker2
t= 0s  đuổi pod-2 (khoẻ 0/3): 200 cho đi -&gt; pod-5 được tạo ở worker2
t= 0s  worker1 đã trống, drain xong</div>

<h3>12. PDB KHÔNG chặn những gì</h3>
<table><thead><tr><th>Chuyện xảy ra</th><th>PDB có chặn không</th><th>Cái gì mới lo việc đó</th></tr></thead><tbody>
<tr><td>Rolling update của Deployment</td><td>Không (Pod đang thiếu vẫn bị tính vào ngân sách)</td><td><code>maxUnavailable</code>, <code>maxSurge</code> của Deployment (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>)</td></tr>
<tr><td><code>kubectl delete pod</code>, xoá Deployment</td><td>Không</td><td>Phân quyền (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1</a>), review</td></tr>
<tr><td><code>kubectl drain --disable-eviction</code></td><td>Không: lệnh xoá thẳng, bỏ qua PDB</td><td>Cấm trong runbook (sổ tay xử lý)</td></tr>
<tr><td>Node mất điện, hỏng</td><td>Không</td><td>Nhiều bản sao trải trên nhiều node</td></tr>
<tr><td>Node hết bộ nhớ tới ngưỡng cứng</td><td>Không</td><td>request/limit đúng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2</a>)</td></tr>
<tr><td>Bản mới bị lỗi</td><td>Không</td><td>readiness + <code>maxUnavailable: 0</code> + quay lui</td></tr>
</tbody></table>
<p>Vì vậy manifest của bài khai thêm <code>topologySpreadConstraints</code> (dàn đều Pod theo node). Ba bản sao cùng nằm một máy thì PDB đẹp mấy cũng không cứu được khi máy đó chết. <code>ScheduleAnyway</code> nghĩa là cố dàn đều, không được thì vẫn xếp.</p>

<h3>13. Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu request dài hơn ân hạn</strong> (xuất báo cáo, trợ lý AI trả lời lâu)? Nâng <strong>cùng lúc hai số</strong>: hạn xả trong app (<code>DRAIN_TIMEOUT_MS</code>) cho đủ request dài nhất, và <code>terminationGracePeriodSeconds</code> ≥ preStop + hạn xả + lề. Chỉ nâng ân hạn thì app của bài vẫn tự cắt sau 30 giây kể từ SIGTERM (mục 6). Ví dụ request 50 giây: hạn xả 55s, ân hạn 65s. Đặt trần hợp lý, vì ân hạn dài làm rollout và drain lâu theo; tốt hơn nữa là chuyển thành job chạy nền làm lại được.</li>
<li><strong>Nếu Pod chạy PostgreSQL có local volume</strong> (ổ gắn chặt vào một node, như mặc định trên kind)? Drain xong, Pod mới có thể nằm <code>Pending</code> vì ổ ở lại node cũ.</li>
<li><strong>Nếu node không còn chỗ cho Pod bù?</strong> Pod bù <code>Pending</code>, không bao giờ Ready, drain kẹt dù PDB viết đúng.</li>
<li><strong>Nếu drain bị bỏ dở?</strong> Node vẫn cordon. Nhớ <code>kubectl uncordon</code>.</li>
<li><strong>Nếu đuổi mãi bị 429 khi đang gấp?</strong> Dừng công cụ tự động, tìm vì sao Pod bù không Ready. Xoá thẳng Pod là bước cuối, có người chịu trách nhiệm quyết.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Người có quyền tạo PDB trong một namespace (kẻ chiếm được token CI, hoặc đồng nghiệp bất cẩn) đặt <code>maxUnavailable: 0</code> là đủ làm kẹt mọi lần drain node đang chứa các Pod bị chọn, kéo chậm việc vá máy. Người có quyền <code>delete pods</code> thì đi vòng qua PDB hoàn toàn. Phòng: cấp quyền tối thiểu, PDB nằm trong Git và được review, cảnh báo khi một PDB có số gián đoạn được phép bằng 0 quá lâu. Bài này không dẫn một sự cố công khai cụ thể nào cho PDB; muốn đọc chuyện thật của người vận hành, xem danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>

<h3>14. Chạy thử trên cụm kind của bạn</h3>
<p>Kiểm tệp trước (chạy thật được, không cần cụm):</p>
<pre><code class="language-bash">node chay/k8s-6-4-pdb/01-manifest.mjs</code></pre>
<div class="out">00-namespace.yaml: v1 Namespace/bai-6-4
labflow-api.yaml: apps/v1 Deployment/labflow-api
labflow-api.yaml: v1 Service/labflow-api
pdb-cho-duoi-pod-hong.yaml: policy/v1 PodDisruptionBudget/labflow-api
pdb-ket.yaml: policy/v1 PodDisruptionBudget/labflow-api
pdb.yaml: policy/v1 PodDisruptionBudget/labflow-api
--- kubectl --dry-run=client (không cần cụm) ---
policy/v1 PodDisruptionBudget minAvailable=2 selector={"app":"labflow-api"}
ConfigMap/labflow-api-code khoá=server.mjs</div>
<p><strong>Bước 1 — dựng app và PDB.</strong> Áp từng tệp một: ba tệp PDB cùng tên, đừng <code>apply</code> cả thư mục.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-6-4-pdb/k8s/00-namespace.yaml
kubectl create configmap labflow-api-code -n bai-6-4 --from-file=chay/k8s-6-4-pdb/app/server.mjs
kubectl apply -f chay/k8s-6-4-pdb/k8s/labflow-api.yaml
kubectl apply -f chay/k8s-6-4-pdb/k8s/pdb.yaml
kubectl rollout status deployment/labflow-api -n bai-6-4
kubectl get pdb -n bai-6-4
kubectl get pods -n bai-6-4 -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout thành công; PDB có cột <code>ALLOWED DISRUPTIONS</code> bằng 1; ba Pod <code>READY 1/1</code>, cột <code>NODE</code> cho biết chúng nằm ở worker nào. Đạt khi: cả ba điều đó đúng. Cần cụm 1.30 trở lên cho <code>preStop.sleep</code>.</p></div>
<p><strong>Bước 2 — bắn request trong lúc cập nhật.</strong> Pod <code>khach</code> gọi liên tục và chỉ in dòng khi lỗi.</p>
<pre><code class="language-bash">kubectl run khach -n bai-6-4 --image=busybox:1.36 --restart=Never -- sh -c 'while true; do wget -q -T 2 -O /dev/null http://labflow-api/ || echo LOI; sleep 0.1; done'
kubectl rollout restart deployment/labflow-api -n bai-6-4
kubectl rollout status deployment/labflow-api -n bai-6-4
kubectl logs khach -n bai-6-4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout hoàn tất và log của <code>khach</code> không có (hoặc gần như không có) dòng <code>LOI</code>. Sau đó xoá khối <code>lifecycle</code> trong YAML, <code>apply</code>, chờ xong, rồi <code>rollout restart</code> lần nữa và so. Có thể xuất hiện vài dòng lỗi, nhưng không bảo đảm: cụm nhỏ cập nhật bảng đường rất nhanh. Đạt khi: bạn ghi được số dòng lỗi của hai cấu hình. Làm xong trả lại <code>lifecycle</code>.</p></div>
<p><strong>Bước 3 — xem endpoint lúc Pod đang tắt.</strong> Cửa sổ thứ nhất theo dõi, cửa sổ thứ hai xoá một Pod (thay bằng tên Pod thật của bạn).</p>
<pre><code class="language-bash">kubectl get endpointslice -n bai-6-4 -l kubernetes.io/service-name=labflow-api -o yaml --watch</code></pre>
<pre><code class="language-bash">kubectl delete pod TEN-POD-CUA-BAN -n bai-6-4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong vài giây preStop, endpoint của Pod bị xoá có <code>conditions</code> với <code>ready: false</code>, <code>serving: true</code>, <code>terminating: true</code>; sau đó nó biến mất. Đạt khi: bạn chỉ được đúng ba dòng đó.</p></div>
<p><strong>Bước 4 — drain.</strong> Chọn một worker đang có Pod của app. Nếu cụm còn dữ liệu của chương 5, đọc lại mục 13 trước: drain có thể làm Pod CSDL nằm <code>Pending</code>, và cờ <code>--delete-emptydir-data</code> xoá dữ liệu tạm.</p>
<p>Pod trần <code>khach</code> (không có controller) mà nằm trên node đó thì drain sẽ đòi <code>--force</code>. Xoá nó trước.</p>
<pre><code class="language-bash">kubectl delete pod khach -n bai-6-4
NODE=TEN-WORKER-CUA-BAN
kubectl drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl get pods -n bai-6-4 -o wide
kubectl uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> drain báo đã đuổi các Pod, có thể kèm dòng báo bị ngân sách chặn rồi thử lại; Pod mới nằm ở worker còn lại. Đạt khi: app vẫn đủ 3 Pod Ready và node trở lại <code>Ready</code> không còn <code>SchedulingDisabled</code>.</p></div>
<p><strong>Bước 5 — làm kẹt có chủ ý rồi dọn.</strong> Sau bước 4, app đã dồn sang worker còn lại. Xem lại cột <code>NODE</code> và đặt <code>NODE</code> là worker <em>đang</em> có Pod.</p>
<pre><code class="language-bash">kubectl get pods -n bai-6-4 -o wide
NODE=TEN-WORKER-DANG-CO-POD
kubectl apply -f chay/k8s-6-4-pdb/k8s/pdb-ket.yaml
kubectl get pdb -n bai-6-4
kubectl drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=60s
kubectl uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>ALLOWED DISRUPTIONS</code> bằng 0; drain liên tục báo vi phạm ngân sách rồi thất bại vì hết giờ. Đạt khi: bạn thấy lỗi đó và đã <code>uncordon</code>.</p></div>
<pre><code class="language-bash">kubectl delete namespace bai-6-4</code></pre>

<h3>15. Với cuongthai.com: một VPS thì làm thế nào</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS; mỗi lần deploy là kéo ảnh mới rồi tráo container. Tắt êm vẫn dùng được ngay: <code>docker stop</code> và Compose cũng gửi tín hiệu dừng, chờ một khoảng (mặc định 10 giây, chỉnh bằng <code>stop_grace_period</code>) rồi SIGKILL. Phần "chuyển khách sang bản khác" thì cần hai bản chạy song song sau nginx, do script của bạn tự lo (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy 3.2</a>). PDB thì vô nghĩa với một máy: không có máy thứ hai để chuyển Pod sang.</p>
<div class="note-ct"><p>Đối chiếu hai sự cố thật. Ngày 06/07/2026, hai quy trình deploy đua nhau khi tạo lại container backend, container chết <code>Exited (137)</code> (bị SIGKILL) và còn container mồ côi. Trên Kubernetes, Deployment là một nơi duy nhất giữ trạng thái mong muốn, không có hai script cùng giật container; nhưng hai pipeline vẫn có thể ghi đè bản của nhau. Ngày 18/08/2026, ảnh backend hỏng làm API trả 502 khoảng bảy phút: PDB và tắt êm <strong>không</strong> giúp gì ở đây. Thứ chặn được là readiness probe cùng <code>maxUnavailable: 0</code>, để bản cũ ở lại cho tới khi bản mới Ready.</p></div>
<p>Khi nào đáng dùng cơ chế K8s này: khi bạn có từ hai node trở lên, nhiều bản sao, và phải bảo trì máy mà không hẹn được giờ dừng dịch vụ. Một đồ án một VPS thì viết bộ đón SIGTERM cho đúng là đủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>PDB và cấu hình tắt êm nằm cùng thư mục manifest với Deployment, trong Git, được review như mã; deploy qua CI hoặc GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>), không <code>apply</code> tay lên production.</li>
<li>dev thường một bản sao, không PDB; staging và prod nhiều bản sao, có PDB, tách namespace hoặc tách cụm.</li>
<li>Nâng cấp cụm theo lịch (mỗi bản minor chỉ được vá khoảng một năm): drain từng node, và trước đó kiểm PDB nào đang cho phép 0 gián đoạn.</li>
<li>Dịch vụ managed khi nâng node pool cũng dựa vào PDB, nhưng mỗi nhà cung cấp có giới hạn chờ riêng; đọc tài liệu của họ.</li>
<li>Runbook "drain kẹt": <code>kubectl get pdb -A</code> → <code>kubectl describe pdb</code> → Pod nào chưa Ready, vì sao → còn chỗ trên node không → ai được quyền quyết bỏ qua ngân sách.</li>
<li>Quyền theo vai: dev chỉ đọc production, không có <code>delete pods</code> hay <code>drain</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(intern/fresher) "Xoá một Pod thì chuyện gì xảy ra?"</strong> Mẫu: "Pod được đánh dấu đang xoá; song song, endpoint chuyển ready=false còn kubelet chạy preStop, gửi SIGTERM, hết ân hạn thì SIGKILL." Hỏi tiếp: vì sao cần SIGTERM trước SIGKILL? Vì SIGKILL không bắt được, app không kịp dọn. Lỗi hay gặp: nói endpoint được gỡ <em>xong</em> rồi mới gửi SIGTERM.</li>
<li><strong>(fresher) "App đã tắt êm, sao deploy vẫn rơi request?"</strong> Mẫu: "Cuộc đua giữa đóng cổng và cập nhật bảng đường; thêm preStop sleep vài giây, đồng thời xử lý kết nối keep-alive." Hỏi tiếp: vì sao không chỉ cho readiness trả 503? Vì Pod đang xoá đã tự bị đánh <code>ready=false</code>; vấn đề là độ trễ lan tin. Lỗi hay gặp: quên cộng preStop vào ân hạn.</li>
<li><strong>(1–2 năm) "Drain node mãi không xong, bạn làm gì?"</strong> Mẫu: "Xem PDB và số gián đoạn được phép, xem Pod bù có Ready không, có Pending không." Hỏi tiếp: vì sao một Pod đang hỏng lại chặn drain? Chính sách mặc định <code>IfHealthyBudget</code>. Lỗi hay gặp: đề xuất ngay <code>--disable-eviction</code>.</li>
<li><strong>(3+ năm) "Nâng cấp cả cụm mà không gián đoạn?"</strong> Mẫu: "Đủ bản sao trải nhiều node, PDB chừa được ít nhất một Pod, tắt êm, dư chỗ cho Pod bù, nâng từng nhóm node và theo dõi tỉ lệ lỗi; có điểm dừng." Hỏi tiếp: PDB không che được gì? Hỏng máy, rollout, xoá trực tiếp. Lỗi hay gặp: coi PDB là bảo đảm luôn sẵn sàng.</li>
</ul>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt đúng đường dẫn dưới <code>chay/k8s-6-4-pdb/</code>. <code>app/server.mjs</code> đã in ở mục 3, <code>k8s/pdb.yaml</code> ở mục 9, <code>k8s/pdb-cho-duoi-pod-hong.yaml</code> ở mục 11.</p>
<p><code>k8s/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-6-4</code></pre>
<p><code>k8s/labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  replicas: 3
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 45
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: labflow-api }
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: DRAIN_TIMEOUT_MS, value: "30000" }
          ports:
            - { name: http, containerPort: 3000 }
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /livez, port: http }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>k8s/pdb-ket.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  maxUnavailable: 0
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<p><code>01-manifest.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = (p) =&gt; fileURLToPath(new URL(p, import.meta.url));
for (const file of readdirSync(here('k8s')).sort()) {
  for (const d of yaml.loadAll(readFileSync(here('k8s/' + file), 'utf8'))) {
    console.log(file + ': ' + d.apiVersion + ' ' + d.kind + '/' + d.metadata.name);
  }
}
const kubectl = (...args) =&gt; yaml.load(execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: here('khong-co-cum') } }));
console.log('--- kubectl --dry-run=client (không cần cụm) ---');
const pdb = kubectl('create', 'poddisruptionbudget', 'labflow-api', '-n', 'bai-6-4', '--selector=app=labflow-api', '--min-available=2');
console.log(pdb.apiVersion + ' ' + pdb.kind + ' minAvailable=' + pdb.spec.minAvailable + ' selector=' + JSON.stringify(pdb.spec.selector.matchLabels));
const cm = kubectl('create', 'configmap', 'labflow-api-code', '-n', 'bai-6-4', '--from-file=' + here('app/server.mjs'));
console.log(cm.kind + '/' + cm.metadata.name + ' khoá=' + Object.keys(cm.data));</code></pre>
<p><code>lib.mjs</code> (bật server con và gửi request, dùng cổng trong dải 19900–19949):</p>
<pre><code class="language-javascript">import http from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('app/server.mjs', import.meta.url));

export async function start(port, env = {}, echo = true) {
  const child = spawn(process.execPath, [app], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', EXIT_AFTER_MS: '15000', ...env },
  });
  const ready = new Promise((resolve) =&gt; child.stdout.on('data', (d) =&gt; {
    for (const line of String(d).trim().split('&#92;n')) {
      if (line === 'sẵn sàng') resolve();
      else if (echo) console.log('   [app] ' + line);
    }
  }));
  const exited = once(child, 'exit').then(([code, signal]) =&gt; ({ code, signal }));
  await Promise.race([ready, exited.then(() =&gt; { throw new Error('server không lên được ở cổng ' + port); })]);
  return { child, exited };
}

export const get = (port, path = '/', agent = false) =&gt; new Promise((resolve) =&gt; {
  const req = http.get({ host: '127.0.0.1', port, path, agent }, (res) =&gt; {
    res.resume();
    res.on('end', () =&gt; resolve({ status: res.statusCode, connection: res.headers.connection, reused: req.reusedSocket }));
  });
  req.on('error', (e) =&gt; resolve({ error: e.code }));
});</code></pre>
<p><code>02-tat-em.mjs</code>:</p>
<pre><code class="language-javascript">import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const show = (r) =&gt; (r.error ? 'LỖI ' + r.error : 'HTTP ' + r.status);

async function run(title, port, env, workMs, graceMs) {
  console.log(title);
  const { child, exited } = await start(port, env);
  try {
    const slow = get(port, '/?ms=' + workMs);
    await sleep(200);
    child.kill('SIGTERM');
    const killer = setTimeout(() =&gt; { console.log('   hết ân hạn ' + graceMs / 1000 + 's -&gt; SIGKILL'); child.kill('SIGKILL'); }, graceMs);
    await sleep(100);
    console.log('   request MỚI sau SIGTERM : ' + show(await get(port)));
    console.log('   request ĐANG DỞ         : ' + show(await slow));
    const end = await exited;
    clearTimeout(killer);
    console.log('   tiến trình kết thúc     : code=' + end.code + ' signal=' + end.signal);
  } finally {
    child.kill('SIGKILL');
  }
}

await run('A. Không đăng ký bộ đón SIGTERM', 19901, { HANDLE_SIGTERM: '0' }, 800, 5000);
await run('B. Có bộ đón SIGTERM, việc dở ngắn hơn ân hạn', 19902, {}, 800, 5000);
await run('C. Có bộ đón, nhưng việc dở (5s) dài hơn ân hạn (2s)', 19903, {}, 5000, 2000);</code></pre>
<p><code>03-cuoc-dua.mjs</code>:</p>
<pre><code class="language-javascript">import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const ROUTE_LAG_MS = 1000;

async function run(preStopMs) {
  const a = await start(19911, {}, false);
  const b = await start(19912, {}, false);
  try {
    let routes = [19911, 19912];
    const results = [];
    const timers = [
      setTimeout(() =&gt; {
        setTimeout(() =&gt; a.child.kill('SIGTERM'), preStopMs);
        setTimeout(() =&gt; { routes = [19912]; }, ROUTE_LAG_MS);
      }, 500),
    ];
    for (let i = 0; i &lt; 60; i++) {
      results.push(get(routes[i % routes.length]));
      await sleep(50);
    }
    const all = await Promise.all(results);
    timers.forEach(clearTimeout);
    const ok = all.filter((r) =&gt; r.status === 200).length;
    const refused = all.filter((r) =&gt; r.error === 'ECONNREFUSED').length;
    console.log('preStop ' + String(preStopMs).padStart(4) + ' ms: ' + all.length + ' request | 200: ' + ok
      + ' | bị từ chối: ' + refused + ' | lỗi khác: ' + (all.length - ok - refused));
  } finally {
    a.child.kill('SIGKILL');
    b.child.kill('SIGKILL');
    await Promise.all([a.exited, b.exited]);
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination');
console.log('Hai server Node thật; "bảng định tuyến" bỏ Pod A trễ ' + ROUTE_LAG_MS + ' ms (số giả định)');
await run(0);
await run(1500);</code></pre>
<p><code>04-keepalive.mjs</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { start, get } from './lib.mjs';

const show = (r) =&gt; (r.error ? 'LỖI ' + r.error : 'HTTP ' + r.status + ', Connection: ' + r.connection + ', dùng lại kết nối cũ: ' + r.reused);

async function run(port, sayClose) {
  console.log(sayClose ? 'B. Đang tắt thì trả thêm Connection: close' : 'A. Chỉ gọi server.close()');
  const { child, exited } = await start(port, { SAY_CLOSE: sayClose ? '1' : '0' }, false);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
  try {
    const first = get(port, '/?ms=400', agent);
    await sleep(100);
    child.kill('SIGTERM');
    const t0 = performance.now();
    console.log('   request 1 (đang dở) : ' + show(await first));
    console.log('   request 2 (gửi sau) : ' + show(await get(port, '/', agent)));
    const end = await exited;
    console.log('   thoát code=' + end.code + ' sau SIGTERM ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s');
  } finally {
    agent.destroy();
    child.kill('SIGKILL');
  }
}

await run(19921, false);
await run(19922, true);
console.log('Node ' + process.version + ' (một lần chạy)');</code></pre>
<p><code>05-dong-thoi-gian.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const [deploy] = yaml.loadAll(readFileSync(new URL('k8s/labflow-api.yaml', import.meta.url), 'utf8'));
const pod = deploy.spec.template.spec;
const drainEnv = pod.containers[0].env?.find((e) =&gt; e.name === 'DRAIN_TIMEOUT_MS')?.value;
const base = {
  grace: pod.terminationGracePeriodSeconds ?? 30,
  preStop: pod.containers[0].lifecycle?.preStop?.sleep?.seconds ?? 0,
  drain: 8,
  appLimit: Number(drainEnv ?? 30000) / 1000,
};

function timeline({ grace, preStop, drain, appLimit }) {
  console.log('ân hạn ' + grace + 's | preStop ' + preStop + 's | app cần ' + drain + 's để làm nốt | hạn xả của app ' + appLimit + 's');
  const log = (t, text) =&gt; console.log('   t=' + String(t).padStart(2) + 's  ' + text);
  log(0, 'xoá Pod: EndpointSlice ready=false (đường song song) + kubelet bắt đầu đếm ân hạn');
  if (preStop &gt; 0) log(0, 'preStop bắt đầu');
  const termAt = Math.min(preStop, grace);
  const left = Math.max(2, grace - termAt);
  if (preStop &gt; grace) log(termAt, 'preStop CHƯA xong mà hết ân hạn -&gt; bỏ dở, gửi SIGTERM, cho thêm 2s');
  else log(termAt, 'gửi SIGTERM (còn ' + left + 's)');
  if (drain &lt;= Math.min(appLimit, left)) log(termAt + drain, 'app làm xong, tự thoát -&gt; KHÔNG mất request dở');
  else if (appLimit &lt; left) log(termAt + appLimit, 'app quá hạn xả, thoát 1 -&gt; request dở bị CẮT');
  else log(termAt + left, 'SIGKILL -&gt; request dở bị CẮT');
}

const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')).map(([k, v]) =&gt; [k, Number(v)]));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Pod termination');
if (Object.keys(args).length) timeline({ ...base, ...args });
else {
  timeline(base);
  timeline({ ...base, drain: 50 });
  timeline({ ...base, preStop: 60 });
}</code></pre>
<p><code>budget.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

export const readPdb = (file) =&gt; yaml.load(readFileSync(new URL('k8s/' + file, import.meta.url), 'utf8')).spec;

const toCount = (value, total) =&gt; (typeof value === 'string' ? Math.ceil((parseInt(value, 10) * total) / 100) : value);

export function desiredHealthy(spec, expected) {
  if (spec.minAvailable !== undefined) return toCount(spec.minAvailable, expected);
  return Math.max(0, expected - toCount(spec.maxUnavailable, expected));
}

export const allowed = (spec, expected, healthy) =&gt; Math.max(0, healthy - desiredHealthy(spec, expected));</code></pre>
<p><code>06-lam-tron.mjs</code>:</p>
<pre><code class="language-javascript">import { allowed } from './budget.mjs';

const rules = [{ minAvailable: 2 }, { minAvailable: '50%' }, { maxUnavailable: 1 }, { maxUnavailable: '30%' }];
const name = (r) =&gt; Object.entries(r)[0].join(' ');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Specifying a Disruption Budget');
console.log('Số Pod được đuổi cùng lúc (disruptionsAllowed) khi MỌI Pod đang khoẻ');
console.log('replicas | ' + rules.map(name).join(' | '));
for (const n of [1, 2, 3, 4, 7, 10]) {
  console.log(String(n).padStart(8) + ' | ' + rules.map((r) =&gt; String(allowed(r, n, n)).padStart(name(r).length)).join(' | '));
}</code></pre>
<p><code>07-drain.mjs</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { readPdb, desiredHealthy, allowed } from './budget.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')));
const file = args.pdb ?? 'pdb.yaml';
const [deploy] = yaml.loadAll(readFileSync(new URL('k8s/labflow-api.yaml', import.meta.url), 'utf8'));
const replicas = Number(args.replicas ?? deploy.spec.replicas);
const broken = args.broken === '1';
const spec = readPdb(file);
const policy = spec.unhealthyPodEvictionPolicy ?? 'IfHealthyBudget';
const READY_AFTER = 20;
const RETRY = 5;
const TIMEOUT = 60;

const pods = Array.from({ length: replicas }, (_, i) =&gt; ({
  name: 'pod-' + (i + 1), node: i % 3 === 2 ? 'worker2' : 'worker1', readyAt: broken ? Infinity : 0,
}));
let next = replicas + 1;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Disruptions, API-initiated Eviction');
console.log(file + ' | replicas ' + replicas + ' | ' + policy + (broken ? ' | app đang hỏng (không Pod nào Ready)' : '')
  + ' | cần khoẻ ít nhất ' + desiredHealthy(spec, replicas));
console.log('drain worker1: ' + pods.filter((p) =&gt; p.node === 'worker1').map((p) =&gt; p.name).join(', ') + ' (node bị cordon)');

let done = false;
for (let t = 0; t &lt;= TIMEOUT &amp;&amp; !done; t += RETRY) {
  for (const pod of pods.filter((p) =&gt; p.node === 'worker1')) {
    const healthy = pods.filter((p) =&gt; p.readyAt &lt;= t).length;
    const isHealthy = pod.readyAt &lt;= t;
    const ok = isHealthy
      ? allowed(spec, replicas, healthy) &gt; 0
      : policy === 'AlwaysAllow' || healthy &gt;= desiredHealthy(spec, replicas);
    const head = 't=' + String(t).padStart(2) + 's  đuổi ' + pod.name + ' (khoẻ ' + healthy + '/' + replicas + '): ';
    if (!ok) { console.log(head + '429 từ chối'); continue; }
    pods.splice(pods.indexOf(pod), 1);
    const fresh = { name: 'pod-' + next++, node: 'worker2', readyAt: broken ? Infinity : t + READY_AFTER };
    pods.push(fresh);
    console.log(head + '200 cho đi -&gt; ' + fresh.name + ' được tạo ở worker2');
  }
  done = !pods.some((p) =&gt; p.node === 'worker1');
  if (done) console.log('t=' + String(t).padStart(2) + 's  worker1 đã trống, drain xong');
}
if (!done) console.log('hết --timeout ' + TIMEOUT + 's: drain THẤT BẠI, worker1 còn ' + pods.filter((p) =&gt; p.node === 'worker1').length + ' Pod (vẫn đang cordon)');</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-tat-em.mjs</code>. Trước khi xem, đoán mã thoát hoặc tín hiệu của ba ca A, B, C.</li>
<li>Trong <code>03-cuoc-dua.mjs</code>, đổi <code>run(1500)</code> thành <code>run(500)</code> (ngắn hơn độ trễ 1000 ms). Đoán có còn request bị từ chối không rồi chạy.</li>
<li>Chạy <code>05-dong-thoi-gian.mjs drain=40 preStop=10 grace=45</code> và đọc xem <em>ai</em> cắt request, ở giây nào. Thử chỉ nâng <code>grace=50</code>. Sau đó thêm tham số <code>appLimit</code> (hạn xả của app, mặc định 30 giây) và tìm cặp <code>appLimit</code>, <code>grace</code> nhỏ nhất để không còn bị cắt. Cuối cùng chọn một cặp có chừa lề.</li>
<li>Trong <code>k8s/pdb.yaml</code> đổi <code>minAvailable: 2</code> thành <code>maxUnavailable: 1</code>, chạy <code>07-drain.mjs replicas=2</code> và so với mục 10. Xong trả lại.</li>
<li>Nếu có cụm kind: làm mục 14, ghi lại số dòng <code>LOI</code> và thông báo khi drain bị chặn.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in ra số bị từ chối lớn hơn 0; ở bước 3, chỉ nâng <code>grace=50</code> thì app vẫn quá hạn xả ở giây 40, còn cặp nhỏ nhất là <code>appLimit=40 grace=50</code> (khít, không có lề); cặp theo đúng quy tắc ở 📌 Tóm tắt chẳng hạn <code>appLimit=45 grace=60</code>, và trên cụm phải đổi cả <code>DRAIN_TIMEOUT_MS</code> thành <code>"45000"</code>; bước 4 drain không còn bị từ chối ngay từ đầu mà đi từng Pod, và bạn giải thích được bằng câu "được thiếu 1".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">graceful shutdown (tắt êm)</span><span class="v">Thôi nhận việc mới, làm nốt việc dở rồi mới thoát.</span></div>
<div class="kv"><span class="k">grace period (thời gian ân hạn)</span><span class="v">Khoảng từ lúc bắt đầu tắt tới lúc bị SIGKILL, gồm cả preStop.</span></div>
<div class="kv"><span class="k">preStop hook (móc trước khi dừng)</span><span class="v">Việc kubelet làm trước khi gửi tín hiệu dừng.</span></div>
<div class="kv"><span class="k">drain / cordon (rút cạn / rào node)</span><span class="v">Đuổi Pod khỏi node / cấm xếp Pod mới lên node.</span></div>
<div class="kv"><span class="k">eviction (đuổi Pod qua API)</span><span class="v">Yêu cầu xoá Pod có hỏi PDB trước.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (ngân sách gián đoạn)</span><span class="v">Giới hạn số Pod được mất do gián đoạn tự nguyện qua eviction.</span></div>
<div class="kv"><span class="k">keep-alive (giữ kết nối)</span><span class="v">Dùng một kết nối cho nhiều request.</span></div>
<div class="kv"><span class="k">EndpointSlice (lát danh sách địa chỉ)</span><span class="v">Danh sách Pod sau Service kèm trạng thái ready, serving, terminating.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Xoá Pod thì việc dừng tiến trình và việc ngừng gửi khách chạy <strong>song song</strong>, không chờ nhau.</li>
<li>App phải tự đón SIGTERM và là tiến trình nhận được tín hiệu; nhớ xử lý kết nối keep-alive.</li>
<li><code>preStop</code> sleep vài giây che khoảng trễ cập nhật bảng đường.</li>
<li>Ân hạn ≥ preStop + hạn xả của app + lề; hạn xả nào hết trước cũng cắt request, nên request dài thì phải nâng cả hai.</li>
<li>PDB chỉ chặn đường eviction; không chặn rollout, xoá trực tiếp hay máy chết.</li>
<li>PDB cho phép 0 gián đoạn sẽ làm drain kẹt; luôn chừa ít nhất một Pod được đi.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Pod Lifecycle</span><span class="lc-sub">Vòng đời Pod và đường dẫn tới phần tắt Pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes: Disruptions</span><span class="lc-sub">Tự nguyện và không tự nguyện, PDB che được gì.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/configure-pdb/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Specifying a Disruption Budget</span><span class="lc-sub">minAvailable, maxUnavailable, làm tròn và chính sách Pod không khoẻ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Container Lifecycle Hooks</span><span class="lc-sub">Các kiểu hook và điều gì xảy ra khi hook hỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: Probes, resources, autoscaling and a shutdown that drops nothing|||6.5 — 🧪 Lab 6: Probe, tài nguyên, co giãn và tắt không rơi request",
      slug: "k8s-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa bộ manifest LabFlow hỏng ở bảy tình huống cho đạt 10/10, viết phần tắt êm bằng Node, phá thử trên cụm kind và đưa probe, HPA, PDB vào đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · 🧪 Chapter 6 lab + 🛠 Project milestone 6</span>
<h2>A service is only sturdy when it survives a slow start, a rush hour and a node maintenance</h2>
<p class="lead">You receive the manifests (YAML files that describe objects) of the LabFlow API: they apply cleanly, yet they fail in all seven everyday situations. You fix them until the gate scores 10/10, write the graceful shutdown in Node yourself, break things on your own cluster, then do project milestone 6.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2 — a probe that restarts a healthy service</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 — limits and exit code 137</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — deployment checklist: readiness, graceful shutdown</a>: what health checks mean, memory ceilings, and finishing requests before stopping. This lab does not re-teach them; it makes you assemble them as Kubernetes objects and prove it with results.</p></div>
<p>The lab combines the four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">6.1 Probes</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2 Requests, limits, OOMKilled</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 HPA</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">6.4 PDB and graceful shutdown</a>. If something is fuzzy, open that lesson and come back.</p>
<h3>1. Context — Monday night, lab-room registration opens</h3>
<p>Hypothetical situation: a SWP391 student team puts LabFlow (a lab-room booking app) on a kind cluster (a Kubernetes cluster running inside Docker on your machine). On Monday night the whole cohort registers at once. The same week the cluster owner wants to patch a node (one machine of the cluster). A teammate says: “I declared probes, HPA and PDB already.” You are the reviewer.</p>
<p>Everyday picture: one restaurant branch. A probe is the shift manager asking questions. A request is the meal portion reserved in advance, a limit is the most you may take. The HPA (Horizontal Pod Autoscaler) calls in temporary staff. The PDB (Pod Disruption Budget) is the rule “at least two cooks are always on the line”. A graceful shutdown is the cook finishing the dish in hand before going home.</p>
<p>Words you will meet: <code>SIGTERM</code> is the “please stop” signal, <code>SIGKILL</code> kills at once. <code>preStop</code> is work done before the stop signal arrives. Drain means evicting the Pods of a node so it can be maintained.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Break it on paper</span><span class="lz-d">Simulate seven incidents on the starter: 7/7 are open.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Grade H1–H10</span><span class="lz-d">Fix the YAML from 0/10 to 10/10.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Write the shutdown</span><span class="lz-d">Four tests against a real Node server.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Break it on kind</span><span class="lz-d">Lost database, hang, load, drain, Pod deletion.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Project milestone 6</span><span class="lz-d">Redo it for your own topic.</span></div></div>
<h3>2. Where you are in the cluster</h3>
<p>Every YAML field you edit is read by some component. When something fails, ask: who owns this job?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server (the front door) and etcd (the state store)</div><div class="lz-nsub">Keep the Deployment, HPA and PDB. The API server also receives Eviction requests and checks the PDB.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler</div><div class="lz-nsub">Adds up requests to pick a node. It does not look at real usage.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (the manager on each node)</div><div class="lz-nsub">Runs the three probes, restarts containers, runs preStop, sends SIGTERM then SIGKILL, evicts Pods when the node runs out of memory.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (reconcile loops) and metrics-server</div><div class="lz-nsub">metrics-server collects CPU; the HPA loop computes the replica count; the EndpointSlice loop (address list behind a Service) removes Pods that are not ready.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (network rules on the node) and CoreDNS (name directory)</div><div class="lz-nsub">CoreDNS turns the name labflow-api into the Service IP; kube-proxy sends new connections to ready Pods.</div></div></div></div>
<h3>3. The task — numbered requirements</h3>
<p>Everything lives in the namespace <code>labflow-lab6</code> (a private room inside the cluster). Keep the names <code>labflow-api</code> and <code>labflow-worker</code>. Take these measurements as given: the API needs 40 seconds to start (<code>BOOT_MS</code>), the longest request is a 20-second export. Node and load figures are in <code>extra/cum.yaml</code> — assumptions of the exercise, not measurements.</p>
<table><thead><tr><th>Id</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>H1</td><td><code>startupProbe</code> with <code>periodSeconds × failureThreshold</code> at least twice the start-up time</td><td>6.1</td></tr>
<tr><td>H2</td><td><code>livenessProbe</code> asks <code>/livez</code>, nothing that depends on the database</td><td>6.1</td></tr>
<tr><td>H3</td><td><code>readinessProbe</code> asks <code>/readyz</code></td><td>6.1</td></tr>
<tr><td>H4</td><td>Every container has a CPU request, a memory request and a memory limit</td><td>6.2</td></tr>
<tr><td>H5</td><td>The heap ceiling (memory area for JavaScript objects) <code>--max-old-space-size</code> is at most 75% of the limit</td><td>6.2</td></tr>
<tr><td>H6</td><td>HPA points at the right target, scales on CPU, <code>minReplicas</code> at least 3, and <code>maxReplicas</code> Pods still fit on the nodes</td><td>6.3</td></tr>
<tr><td>H7</td><td>A Deployment with an HPA does not set <code>replicas</code></td><td>6.3</td></tr>
<tr><td>H8</td><td>PDB: at the smallest replica count at least 1 Pod can be evicted and at least 1 is kept</td><td>6.4</td></tr>
<tr><td>H9</td><td>The PDB lets unhealthy Pods be evicted (<code>unhealthyPodEvictionPolicy: AlwaysAllow</code>)</td><td>6.4</td></tr>
<tr><td>H10</td><td>There is a preStop; the app drain limit covers the longest request; the grace period is at least preStop + drain limit + 5 seconds</td><td>6.4</td></tr>
</tbody></table>
<p>The thresholds “twice”, “75%”, “at least 3” and “plus 5 seconds” are <strong>rules of this lab</strong> so a machine can grade it, not rules of Kubernetes. At work you choose numbers from measurements of your own app.</p>
<p><strong>Coding part (T1–T4).</strong> Change <code>server.mjs</code>: on SIGTERM finish the requests in flight (T1), exit with code 0 (T2), answers sent while shutting down carry <code>Connection: close</code> (T3), and with a stuck request exit with code 1 after <code>DRAIN_TIMEOUT_MS</code> milliseconds (T4).</p>
<h3>4. Starter code — copy it and run it</h3>
<p>No cluster is needed here. You need Node 22.18 or later, kubectl (installed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>, client side only here) and the js-yaml package. Port 19930 must be free. Every result block is a real run on the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1; that kubectl release is out of support, use a newer one). The program output is in Vietnamese: <code>ĐẠT</code> means pass, <code>HỎNG</code> fail, <code>ỔN</code> covered, <code>HỞ</code> still exposed.</p>
<pre><code class="language-bash">mkdir -p lab-6-5/chay/k8s-6-5-lab lab-6-5/tmp
cd lab-6-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-6-5-lab/starter chay/k8s-6-5-lab/extra chay/k8s-6-5-lab/bay</code></pre>
<pre><code class="language-text">chay/k8s-6-5-lab/
  kz.mjs  01-cham.mjs  02-pha-thu.mjs  03-tat-em.mjs  04-moc6.mjs
  starter/   kustomization.yaml  namespace.yaml  api.yaml  worker.yaml
             hpa.yaml  pdb.yaml  server.mjs
  extra/     cum.yaml  tao-tai.yaml
  bay/       server.mjs</code></pre>
<p><code>starter/kustomization.yaml</code>. Kustomize (a YAML assembly tool, lesson 4.4) wraps <code>server.mjs</code> into a ConfigMap, so the file you test locally is the file that runs in the Pod, with no image build.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab6
resources:
  - namespace.yaml
  - api.yaml
  - worker.yaml
  - hpa.yaml
  - pdb.yaml
configMapGenerator:
  - name: labflow-api-code
    files:
      - server.mjs</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab6</code></pre>
<p><code>starter/api.yaml</code> — the “I declared everything” version:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 2
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: BOOT_MS, value: "40000" }
          ports:
            - { name: http, containerPort: 3000 }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>starter/worker.yaml</code> (the notification worker, only an idle process in this lab), <code>hpa.yaml</code>, <code>pdb.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-worker }
  template:
    metadata:
      labels: { app: labflow-worker }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]</code></pre>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 1
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60</code></pre>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  minAvailable: "100%"
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<p><code>starter/server.mjs</code>. <code>/export</code> imitates a long export, <code>/report</code> burns CPU on purpose. The <code>/_lab/…</code> routes are sabotage buttons for a learning cluster only.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const send = (code, text) =&gt; {
    res.statusCode = code;
    res.end(text + '&#92;n');
  };
  if (url.pathname === '/livez') return send(200, 'alive');
  if (url.pathname === '/readyz') return dbUp ? send(200, 'ready') : send(503, 'not ready');
  if (url.pathname === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (url.pathname === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (url.pathname === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  if (url.pathname === '/export') {
    await sleep(Math.min(Number(url.searchParams.get('ms') ?? 20000), 60000));
    return send(200, 'export xong');
  }
  if (url.pathname === '/report') {
    let value = 'labflow';
    for (let i = 0; i &lt; 12000; i++) value = createHash('sha256').update(value).digest('hex');
    return send(200, value.slice(0, 12));
  }
  send(404, 'not found');
});

setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p><code>extra/cum.yaml</code> (input of the simulation, not a Kubernetes manifest):</p>
<pre><code class="language-yaml">nodes:
  - name: worker-1
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: postgres, requests: { cpu: 500m, memory: 1Gi } }
      - { name: redis, requests: { cpu: 100m, memory: 256Mi } }
  - name: worker-2
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: web, requests: { cpu: 500m, memory: 512Mi } }
tai: { binhThuongMilli: 150, caoDiemMilli: 1200 }
requestDaiNhatGiay: 20</code></pre>
<p><code>extra/tao-tai.yaml</code> (load generator and client Pod for station 4):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: labflow-lab6
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              for i in 1 2 3 4; do
                (while true; do wget -q -O /dev/null http://labflow-api/report; done) &amp;
              done
              wait
          resources:
            requests: { cpu: 50m, memory: 16Mi }
            limits: { memory: 64Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: khach
  namespace: labflow-lab6
spec:
  nodeSelector: { node-role.kubernetes.io/control-plane: "" }
  tolerations:
    - { key: node-role.kubernetes.io/control-plane, operator: Exists, effect: NoSchedule }
  containers:
    - name: khach
      image: busybox:1.36
      command: ["sleep", "36000"]
      resources:
        requests: { cpu: 10m, memory: 16Mi }
        limits: { memory: 64Mi }</code></pre>
<h3>The grading tools</h3>
<p>Save them into <code>chay/k8s-6-5-lab/</code> and leave them unchanged. <code>kz.mjs</code> calls the real <code>kubectl kustomize</code> and reads the result with js-yaml:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export function build(dir) {
  const text = execFileSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  return yaml.loadAll(text).filter(Boolean);
}

export const cluster = () =&gt; yaml.load(fs.readFileSync(new URL('extra/cum.yaml', import.meta.url), 'utf8'));

export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));

export const envOf = (c, name) =&gt; c?.env?.find((e) =&gt; e.name === name)?.value;

export const cpu = (v) =&gt; (v === undefined ? 0 : String(v).endsWith('m') ? parseInt(v, 10) : Number(v) * 1000);

export const mib = (v) =&gt; (v === undefined ? 0 : String(v).endsWith('Gi') ? parseFloat(v) * 1024 : parseFloat(v));

const toCount = (v, total) =&gt; (typeof v === 'string' ? Math.ceil((parseInt(v, 10) * total) / 100) : v);

export function allowedDisruptions(spec, total) {
  const needed = spec.minAvailable !== undefined
    ? toCount(spec.minAvailable, total)
    : Math.max(0, total - toCount(spec.maxUnavailable, total));
  return { needed, allowed: Math.max(0, total - needed) };
}

export const selects = (selector, workload) =&gt;
  Object.entries(selector?.matchLabels ?? selector ?? {})
    .every(([k, v]) =&gt; workload.spec.template.metadata.labels[k] === v);</code></pre>
<p><code>01-cham.mjs</code> grades H1–H10. The fitting check in H6 only adds up requests and places each Pod on the first node with room; the real scheduler also scores nodes and considers taints and affinity.</p>
<pre><code class="language-javascript">import { build, cluster, find, envOf, cpu, mib, allowedDisruptions, selects } from './kz.mjs';

const dir = process.argv[2];
const docs = build(dir);
const world = cluster();
console.log('kubectl kustomize ' + dir.split('/').pop() + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name.replace(/-[a-z0-9]{10}$/, '')).join(', '));

const api = find(docs, 'Deployment', 'labflow-api');
const worker = find(docs, 'Deployment', 'labflow-worker');
const hpa = find(docs, 'HorizontalPodAutoscaler');
const pdb = find(docs, 'PodDisruptionBudget');
const pod = api.spec.template.spec;
const c = pod.containers[0];
const boot = Number(envOf(c, 'BOOT_MS') ?? 0) / 1000;
const window_ = (p) =&gt; (p ? (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3) : 0);
const all = [...pod.containers, ...worker.spec.template.spec.containers];
const heap = Number(/--max-old-space-size=(&#92;d+)/.exec(envOf(c, 'NODE_OPTIONS') ?? '')?.[1] ?? 0);

function fits(replicas) {
  const free = world.nodes.map((n) =&gt; ({
    cpu: cpu(n.allocatable.cpu) - n.dangChay.reduce((s, p) =&gt; s + cpu(p.requests.cpu), 0),
    mem: mib(n.allocatable.memory) - n.dangChay.reduce((s, p) =&gt; s + mib(p.requests.memory), 0),
  }));
  const sum = (w, key, f) =&gt; w.spec.template.spec.containers.reduce((s, x) =&gt; s + f(x.resources?.requests?.[key]), 0);
  const queue = [...Array(replicas).fill(api), ...Array(worker.spec.replicas ?? 1).fill(worker)];
  return queue.every((w) =&gt; {
    const need = { cpu: sum(w, 'cpu', cpu), mem: sum(w, 'memory', mib) };
    const node = free.find((n) =&gt; n.cpu &gt;= need.cpu &amp;&amp; n.mem &gt;= need.mem);
    if (node) { node.cpu -= need.cpu; node.mem -= need.mem; }
    return Boolean(node);
  });
}

const min = hpa?.spec.minReplicas ?? 1;
const budget = pdb &amp;&amp; selects(pdb.spec.selector, api) ? allowedDisruptions(pdb.spec, min) : null;
const preStop = c.lifecycle?.preStop?.sleep?.seconds ?? 0;
const drain = Number(envOf(c, 'DRAIN_TIMEOUT_MS') ?? 0) / 1000;
const grace = pod.terminationGracePeriodSeconds ?? 30;

const checks = [
  ['H1', 'startupProbe rộng ít nhất 2 lần thời gian khởi động', window_(c.startupProbe) &gt;= 2 * boot],
  ['H2', 'liveness hỏi /livez, không hỏi phụ thuộc', c.livenessProbe?.httpGet?.path === '/livez'],
  ['H3', 'readiness hỏi /readyz', c.readinessProbe?.httpGet?.path === '/readyz'],
  ['H4', 'mọi container có request CPU, bộ nhớ và limit bộ nhớ', all.every((x) =&gt;
    x.resources?.requests?.cpu &amp;&amp; x.resources.requests.memory &amp;&amp; x.resources.limits?.memory)],
  ['H5', 'trần heap V8 không quá 75% limit bộ nhớ', heap &gt; 0 &amp;&amp; heap &lt;= 0.75 * mib(c.resources?.limits?.memory)],
  ['H6', 'HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ', hpa?.spec.scaleTargetRef.name === 'labflow-api'
    &amp;&amp; hpa.spec.metrics?.[0]?.resource?.target.type === 'Utilization' &amp;&amp; min &gt;= 3
    &amp;&amp; Boolean(c.resources?.requests?.cpu) &amp;&amp; fits(hpa.spec.maxReplicas)],
  ['H7', 'Deployment có HPA thì không ghi replicas', Boolean(hpa) &amp;&amp; api.spec.replicas === undefined],
  ['H8', 'PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1', Boolean(budget) &amp;&amp; budget.allowed &gt;= 1 &amp;&amp; budget.needed &gt;= 1],
  ['H9', 'PDB cho đuổi Pod đang hỏng (AlwaysAllow)', pdb?.spec.unhealthyPodEvictionPolicy === 'AlwaysAllow'],
  ['H10', 'ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất', preStop &gt; 0
    &amp;&amp; drain &gt;= world.requestDaiNhatGiay &amp;&amp; grace &gt;= preStop + drain + 5],
];

for (const [id, text, ok] of checks) console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + id.padEnd(4) + text);
const passed = checks.filter(([, , ok]) =&gt; ok).length;
console.log('ĐIỂM CỬA KIỂM: ' + passed + '/' + checks.length);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>02-pha-thu.mjs</code> simulates seven incidents. It keeps: startup before liveness/readiness (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/">Pod Lifecycle</a>), the HPA formula and its 0.1 tolerance (<a href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/">HPA</a>), QoS classes, and percentage rounding in a PDB (<a href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/">Disruptions</a>). It ignores: random jitter of probe times, the HPA <code>behavior</code> rate policies, not-yet-ready Pods, the network between nodes. The times it prints are the rough figure <code>period × failureThreshold</code>. A covered line 5 only means the Pod reserved its share: a Burstable Pod using more than its request can still be evicted.</p>
<pre><code class="language-javascript">import { build, cluster, find, envOf, cpu, mib, allowedDisruptions } from './kz.mjs';

const docs = build(process.argv[2]);
const world = cluster();
const api = find(docs, 'Deployment', 'labflow-api');
const worker = find(docs, 'Deployment', 'labflow-worker');
const hpa = find(docs, 'HorizontalPodAutoscaler').spec;
const pdb = find(docs, 'PodDisruptionBudget').spec;
const pod = api.spec.template.spec;
const c = pod.containers[0];
const boot = Number(envOf(c, 'BOOT_MS') ?? 0) / 1000;
const read = (p) =&gt; p &amp;&amp; {
  path: p.httpGet.path, delay: p.initialDelaySeconds ?? 0,
  period: p.periodSeconds ?? 10, fail: p.failureThreshold ?? 3,
  grace: p.terminationGracePeriodSeconds ?? pod.terminationGracePeriodSeconds ?? 30,
};
const startup = read(c.startupProbe);
const live = read(c.livenessProbe);
const ready = read(c.readinessProbe);
const about = (p) =&gt; p.period * p.fail;
let open = 0;
const row = (ok, title, detail) =&gt; {
  if (!ok) open++;
  console.log((ok ? 'ỔN  ' : 'HỞ  ') + title);
  console.log('    ' + detail);
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions');

const gate = startup ?? live;
const lastAsk = gate ? gate.delay + gate.period * (gate.fail - 1) : Infinity;
const boots = lastAsk &gt;= boot;
row(boots &amp;&amp; Boolean(ready), '1. Khởi động lạnh ' + boot + 's',
  !boots ? 'lần hỏi cuối ở giây ' + lastAsk + ': bị giết trước khi nghe cổng, lặp mãi'
    : ready ? 'sống; chỉ nhận khách sau khi readiness đạt'
      : 'sống, nhưng bị coi là Ready khi chưa nghe cổng');

const killedByDb = live?.path === '/readyz' &amp;&amp; about(live) &lt;= 60;
row(!killedByDb &amp;&amp; Boolean(ready), '2. Mất CSDL 60s',
  killedByDb ? 'liveness giết container sau khoảng ' + about(live) + 's, ở mọi Pod cùng lúc'
    : ready ? 'không khởi động lại; Pod rời Service sau khoảng ' + about(ready) + 's rồi tự quay lại'
      : 'không khởi động lại, nhưng khách vẫn bị gửi vào và nhận lỗi');

row(Boolean(ready) &amp;&amp; Boolean(live) &amp;&amp; boots, '3. Một Pod bị treo (event loop kẹt)',
  (ready ? 'readiness ngắt khách sau khoảng ' + about(ready) + 's' : 'khách vẫn bị gửi vào Pod treo')
  + '; ' + (live ? 'liveness phát hiện sau khoảng ' + about(live) + 's, giết sau thêm tối đa ' + live.grace + 's' : 'không ai khởi động lại')
  + (boots ? '' : ', rồi kẹt ở sự cố 1'));

const request = cpu(c.resources?.requests?.cpu);
const target = hpa.metrics[0].resource.target.averageUtilization;
function settle(total, start) {
  let n = start;
  for (let i = 0; i &lt; 20; i++) {
    const ratio = (total / n / request) * 100 / target;
    if (Math.abs(ratio - 1) &lt;= 0.1) break;
    const next = Math.min(hpa.maxReplicas, Math.max(hpa.minReplicas ?? 1, Math.ceil(n * ratio)));
    if (next === n) break;
    n = next;
  }
  return n;
}
const { binhThuongMilli: calm, caoDiemMilli: peak } = world.tai;
const calmPods = request ? settle(calm, hpa.minReplicas ?? 1) : (api.spec.replicas ?? 1);
const peakPods = request ? settle(peak, calmPods) : calmPods;
const busy = Math.round(peak / peakPods / request * 100);
row(Boolean(request) &amp;&amp; busy &lt;= target * 1.1, '4. Giờ mở đăng ký: tổng tải ' + calm + 'm -&gt; ' + peak + 'm CPU',
  request ? 'HPA: ' + calmPods + ' -&gt; ' + peakPods + ' Pod, mỗi Pod ' + Math.round(peak / peakPods) + 'm = '
    + busy + '% request' + (busy &gt; target * 1.1 ? ' (kẹt ở trần maxReplicas, đích ' + target + '%)' : '')
    : 'không có CPU request: HPA không tính được %, đứng ở ' + calmPods + ' Pod, mỗi Pod gánh ' + Math.round(peak / calmPods) + 'm');

function qos(w) {
  const list = w.spec.template.spec.containers.map((x) =&gt; x.resources ?? {});
  if (list.every((r) =&gt; !r.requests &amp;&amp; !r.limits)) return 'BestEffort';
  const same = (r) =&gt; ['cpu', 'memory'].every((k) =&gt; r.limits?.[k] &amp;&amp; (r.requests?.[k] ?? r.limits[k]) === r.limits[k]);
  return list.every(same) ? 'Guaranteed' : 'Burstable';
}
const describe = (w) =&gt; w.metadata.name + '=' + qos(w) + ' (request '
  + mib(w.spec.template.spec.containers[0].resources?.requests?.memory) + 'Mi)';
row(qos(api) !== 'BestEffort' &amp;&amp; qos(worker) !== 'BestEffort', '5. Node cạn bộ nhớ',
  describe(api) + ', ' + describe(worker));

const budget = allowedDisruptions(pdb, calmPods);
row(budget.allowed &gt;= 1 &amp;&amp; budget.needed &gt;= 1, '6. Drain node để vá (lúc vắng, ' + calmPods + ' Pod)',
  'cần khoẻ ' + budget.needed + '/' + calmPods + ', được đuổi ' + budget.allowed
  + (!budget.allowed ? ': drain KẸT' : budget.needed ? ': đi từng đợt, chờ Pod bù Ready' : ': không giữ lại Pod nào'));

const preStop = c.lifecycle?.preStop?.sleep?.seconds ?? 0;
const grace = pod.terminationGracePeriodSeconds ?? 30;
const need = preStop + world.requestDaiNhatGiay;
row(preStop &gt; 0 &amp;&amp; grace &gt; need, '7. Xoá Pod khi đang xuất tệp ' + world.requestDaiNhatGiay + 's',
  grace &gt; need ? 'preStop ' + preStop + 's + request &lt;= ân hạn ' + grace + 's (app phải tự đón SIGTERM, kiểm ở 03)'
    : 'ân hạn ' + grace + 's &lt; preStop ' + preStop + 's + request: SIGKILL cắt ngang');

console.log('SỰ CỐ CÒN HỞ: ' + open + '/7');</code></pre>
<p><code>03-tat-em.mjs</code> runs your <code>server.mjs</code> as a real process, sends a request, then sends SIGTERM. The drain limit is shortened to 3 seconds to keep the test quick.</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const file = path.resolve(process.argv[2], 'server.mjs');
const PORT = 19930;
const DRAIN_MS = 3000;

async function scenario(ms) {
  const child = spawn(process.execPath, [file], {
    env: { PORT: String(PORT), HOST: '127.0.0.1', BOOT_MS: '0', DRAIN_TIMEOUT_MS: String(DRAIN_MS) },
  });
  const exited = new Promise((r) =&gt; child.on('exit', (code, signal) =&gt; r({ code, signal, at: Date.now() })));
  const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 7000);
  const agent = new http.Agent({ keepAlive: true });
  try {
    await new Promise((resolve, reject) =&gt; {
      child.stdout.on('data', (d) =&gt; String(d).includes('nghe cổng') &amp;&amp; resolve());
      child.on('exit', () =&gt; reject(new Error('server thoát trước khi nghe cổng')));
    });
    const answer = new Promise((resolve) =&gt; {
      http.get({ port: PORT, host: '127.0.0.1', path: '/export?ms=' + ms, agent }, (res) =&gt; {
        let body = '';
        res.on('data', (d) =&gt; (body += d));
        res.on('end', () =&gt; resolve({ status: res.statusCode, connection: res.headers.connection, body: body.trim() }));
        res.on('error', (e) =&gt; resolve({ error: e.code }));
      }).on('error', (e) =&gt; resolve({ error: e.code }));
    });
    await sleep(300);
    const sentAt = Date.now();
    child.kill('SIGTERM');
    const end = await exited;
    return { answer: await answer, end, seconds: (end.at - sentAt) / 1000 };
  } finally {
    clearTimeout(guard);
    agent.destroy();
    if (child.exitCode === null &amp;&amp; child.signalCode === null) child.kill('SIGKILL');
  }
}

const how = (end) =&gt; (end.signal ? 'bị ' + end.signal : 'mã ' + end.code);
const a = await scenario(1000);
const b = await scenario(60000);
const got = a.answer.error ? 'LỖI ' + a.answer.error : 'HTTP ' + a.answer.status + ', Connection: ' + a.answer.connection;
const checks = [
  ['T1', 'request đang dở vẫn nhận đủ câu trả lời', a.answer.status === 200 &amp;&amp; a.answer.body === 'export xong', got],
  ['T2', 'tiến trình tự thoát mã 0 sau SIGTERM', a.end.code === 0, how(a.end)],
  ['T3', 'câu trả lời lúc đang tắt mang Connection: close', a.answer.connection === 'close', got],
  ['T4', 'request kẹt: tự thoát mã 1 đúng hạn xả 3s', b.end.code === 1 &amp;&amp; b.seconds &gt;= 2.5 &amp;&amp; b.seconds &lt; 5,
    how(b.end) + ' sau ' + b.seconds.toFixed(1) + 's'],
];
console.log('server.mjs của thư mục ' + path.basename(process.argv[2]) + ' (server thật, cổng ' + PORT + ')');
for (const [id, text, ok, seen] of checks) console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + id + '  ' + text + ' | thấy: ' + seen);
const passed = checks.filter(([, , ok]) =&gt; ok).length;
console.log('TẮT ÊM: ' + passed + '/4');
process.exitCode = passed === 4 ? 0 : 1;</code></pre>
<h3>5. Stations 1 and 2: break it, then grade it</h3>
<pre><code class="language-bash">node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions
HỞ  1. Khởi động lạnh 40s
    lần hỏi cuối ở giây 20: bị giết trước khi nghe cổng, lặp mãi
HỞ  2. Mất CSDL 60s
    liveness giết container sau khoảng 30s, ở mọi Pod cùng lúc
HỞ  3. Một Pod bị treo (event loop kẹt)
    khách vẫn bị gửi vào Pod treo; liveness phát hiện sau khoảng 30s, giết sau thêm tối đa 5s, rồi kẹt ở sự cố 1
HỞ  4. Giờ mở đăng ký: tổng tải 150m -&gt; 1200m CPU
    không có CPU request: HPA không tính được %, đứng ở 2 Pod, mỗi Pod gánh 600m
HỞ  5. Node cạn bộ nhớ
    labflow-api=BestEffort (request 0Mi), labflow-worker=BestEffort (request 0Mi)
HỞ  6. Drain node để vá (lúc vắng, 2 Pod)
    cần khoẻ 2/2, được đuổi 0: drain KẸT
HỞ  7. Xoá Pod khi đang xuất tệp 20s
    ân hạn 5s &lt; preStop 0s + request: SIGKILL cắt ngang
SỰ CỐ CÒN HỞ: 7/7</div>
<p>Read line 1 slowly. Even “just starting” fails: a default liveness probe asks at seconds 0, 10 and 20, while the app needs 40. Line 4: there is an HPA, but without a CPU request it has no denominator for the percentage. Line 6: a “100%” PDB forbids eviction.</p>
<pre><code class="language-bash">node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">kubectl kustomize starter: Namespace/labflow-lab6, ConfigMap/labflow-api-code, Service/labflow-api, Deployment/labflow-api, Deployment/labflow-worker, PodDisruptionBudget/labflow-api, HorizontalPodAutoscaler/labflow-api
HỎNG H1  startupProbe rộng ít nhất 2 lần thời gian khởi động
HỎNG H2  liveness hỏi /livez, không hỏi phụ thuộc
HỎNG H3  readiness hỏi /readyz
HỎNG H4  mọi container có request CPU, bộ nhớ và limit bộ nhớ
HỎNG H5  trần heap V8 không quá 75% limit bộ nhớ
HỎNG H6  HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ
HỎNG H7  Deployment có HPA thì không ghi replicas
HỎNG H8  PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1
HỎNG H9  PDB cho đuổi Pod đang hỏng (AlwaysAllow)
HỎNG H10 ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất
ĐIỂM CỬA KIỂM: 0/10</div>
<pre><code class="language-bash">node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">server.mjs của thư mục starter (server thật, cổng 19930)
HỎNG T1  request đang dở vẫn nhận đủ câu trả lời | thấy: LỖI ECONNRESET
HỎNG T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: bị SIGTERM
HỎNG T3  câu trả lời lúc đang tắt mang Connection: close | thấy: LỖI ECONNRESET
HỎNG T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: bị SIGTERM sau 0.0s
TẮT ÊM: 0/4</div>
<p>In this test on your machine, without a SIGTERM handler the process dies at once and the request in flight gets <code>ECONNRESET</code> (connection cut). That holds because here Node is <strong>not</strong> PID 1 (the first process of a container).</p>
<div class="callout warn"><p>In the lab's Pod, Node is PID 1, so a SIGTERM with no handler is ignored; the Pod waits out the grace period and then gets SIGKILL, and only requests longer than the time left are cut (lesson 6.4).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “it handles SIGTERM and exits with 0, so it is graceful”.</strong> The folder <code>bay/</code> is the starter plus one line, <code>process.on('SIGTERM', () =&gt; process.exit(0));</code>. A clean exit code, and the request is still cut (measured on the authoring machine, one run):</p><div class="out">server.mjs của thư mục bay (server thật, cổng 19930)
HỎNG T1  request đang dở vẫn nhận đủ câu trả lời | thấy: LỖI ECONNRESET
ĐẠT  T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: mã 0
HỎNG T3  câu trả lời lúc đang tắt mang Connection: close | thấy: LỖI ECONNRESET
HỎNG T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: mã 0 sau 0.0s
TẮT ÊM: 1/4</div><p>How to avoid it: do not grade a shutdown by exit code. Grade it by whether the waiting caller received an answer.</p></div>
<p>Now copy the starter into your own version and fix it. After each change, run all three.</p>
<pre><code class="language-bash">cp -R chay/k8s-6-5-lab/starter chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/myfix</code></pre>
<h3>6. Station 3: three layers that keep a request alive</h3>
<p>Before writing code, see the three layers and what each one does. If one is missing, the other two cannot make up for it.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cluster: preStop</span><span class="lz-v">Waits a few seconds so routing tables can drop the Pod; the app still serves.</span></div><div class="lz-layer"><span class="lz-k">App: handle SIGTERM</span><span class="lz-v">Stop taking new connections, finish current work, tell clients not to reuse the connection, set its own drain limit.</span></div><div class="lz-layer"><span class="lz-k">Cluster: grace period</span><span class="lz-v">The last stop. When time is up comes SIGKILL, whatever the app is doing.</span></div></div>
<h3>7. Hints — open one level at a time</h3>
<p><strong>Level 1 — how to think.</strong> For each exposed line ask two questions: “who decides here (section 2)?” and “which field does it read to decide?”. One missing field often breaks another mechanism: no request breaks both the HPA and the eviction order.</p>
<p><strong>Level 2 — tools.</strong> Probes: <code>startupProbe</code> covers start-up. Resources: <code>resources</code> for the worker too. HPA: change <code>minReplicas</code> and <code>maxReplicas</code>, add up requests yourself to see whether they fit; then delete one line from the Deployment. PDB: switch to <code>maxUnavailable</code>. Shutdown: <code>lifecycle.preStop.sleep</code>, the variable <code>DRAIN_TIMEOUT_MS</code>, <code>terminationGracePeriodSeconds</code>. Code: <code>server.close()</code>.</p>
<p><strong>Level 3 — close to the answer.</strong> Startup 5 seconds × 20 tries. Requests 250m and 256Mi, limit 384Mi, heap 288. PDB <code>maxUnavailable: 1</code>. preStop 5 seconds, drain limit 25000, grace 40. In code: a <code>draining</code> flag; in the function that sends answers, set the header <code>connection: close</code> when the flag is on; in the SIGTERM handler set <code>setTimeout(() =&gt; process.exit(1), …).unref()</code> then call <code>server.close(() =&gt; process.exit(0))</code>.</p>
<h3>8. Rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>H1–H10, 0.5 each</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr>
<tr><td>T1–T4, 0.5 each</td><td><code>03-tat-em.mjs myfix</code></td><td>2</td></tr>
<tr><td>All seven incidents covered and each line explained in your own words</td><td><code>02-pha-thu.mjs myfix</code> + 7 sentences</td><td>1</td></tr>
<tr><td>Capacity by hand: how many API Pods at most fit the two nodes of <code>cum.yaml</code>, and why choose a lower <code>maxReplicas</code></td><td>Written sums</td><td>1</td></tr>
<tr><td>Drill on kind: drain finishes and the <code>/livez</code> call loop has no errors (Step 6); deleting the Pods during an export still returns the complete answer (Step 7)</td><td>Section 9, Steps 6 and 7 (needs a cluster)</td><td>1</td></tr>
</tbody></table>
<h3>9. Station 4: break it on your kind cluster</h3>
<p>You need the kind cluster named <code>labflow</code> with 2 workers (lesson 0.1). Commands are for bash (macOS, Linux; on Windows use WSL or Git Bash), run from the <code>lab-6-5</code> folder. kind nodes take their resources from your machine, so real capacity differs from <code>cum.yaml</code>.</p>
<p><strong>Step 1 — install metrics-server</strong> (skip it if you did lesson 6.3). The flag <code>--kubelet-insecure-tls</code> turns certificate checking off; learning clusters only.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
k apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
k patch deployment metrics-server -n kube-system --type=json &#92;
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
k rollout status deployment/metrics-server -n kube-system
k top nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the metrics-server rollout succeeds; after a while <code>kubectl top nodes</code> prints CPU and memory for each node. <strong>Done when:</strong> every node has numbers.</p></div>
<p><strong>Step 2 — watch the broken version live</strong>, then delete it.</p>
<pre><code class="language-bash">k apply -k chay/k8s-6-5-lab/starter
k -n labflow-lab6 get pods -w            # wait a few minutes, Ctrl+C
k -n labflow-lab6 describe pod -l app=labflow-api
k -n labflow-lab6 get hpa,pdb
k delete namespace labflow-lab6</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> API Pods whose RESTARTS column keeps rising, later with STATUS sometimes <code>CrashLoopBackOff</code> (crash loop with growing waits); events with <code>Unhealthy</code> and <code>Killing</code>; an unknown value in the HPA TARGETS column; 0 in the PDB ALLOWED DISRUPTIONS column. <strong>Done when:</strong> you can point at the line that proves each one.</p></div>
<p><strong>Step 3 — deploy your fixed version.</strong></p>
<pre><code class="language-bash">k apply -k chay/k8s-6-5-lab/myfix
k apply -f chay/k8s-6-5-lab/extra/tao-tai.yaml
k -n labflow-lab6 scale deployment tao-tai --replicas=0   # no load yet
k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 get pods -o wide
k -n labflow-lab6 get hpa,pdb</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> new Pods stay at READY 0/1 while starting, then become 1/1, with RESTARTS 0. There may be only 1 API Pod at first until the HPA raises it to 3. <strong>Done when:</strong> 3 API Pods are READY 1/1 and the <code>khach</code> Pod sits on the control-plane node.</p></div>
<p><strong>Step 4 — lose the database and hang the app, on exactly one Pod.</strong></p>
<pre><code class="language-bash">POD=$(k -n labflow-lab6 get pods -l app=labflow-api -o jsonpath='{.items[0].metadata.name}')
k -n labflow-lab6 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-down
sleep 15; k -n labflow-lab6 get pods
k -n labflow-lab6 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-up
sleep 10; k -n labflow-lab6 get pods
k -n labflow-lab6 exec "$POD" -- wget -qO- -T 2 http://127.0.0.1:3000/_lab/treo
sleep 60; k -n labflow-lab6 get pods
sleep 40; k -n labflow-lab6 get pods
k -n labflow-lab6 describe pod "$POD"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after <code>db-down</code> that very Pod becomes READY 0/1 with RESTARTS unchanged; after <code>db-up</code> it returns to 1/1. After <code>treo</code> its RESTARTS goes up by 1; during the roughly 40 seconds of restarting it stays 0/1. <strong>Done when:</strong> you have seen one reaction without a restart and one with.</p></div>
<p><strong>Step 5 — rush hour.</strong> Open a second terminal (define the <code>k</code> function again) to watch the HPA.</p>
<pre><code class="language-bash"># terminal 2
k -n labflow-lab6 get hpa labflow-api --watch
# terminal 1
k -n labflow-lab6 scale deployment tao-tai --replicas=1
k -n labflow-lab6 top pods
# after a few minutes
k -n labflow-lab6 scale deployment tao-tai --replicas=0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> TARGETS rises, then REPLICAS rises, never above 8; a new Pod needs more than 40 seconds to be Ready, so capacity does not grow at once. After the load is removed the Pod count falls slowly (300-second stabilization window, at most 1 per minute). If TARGETS never passes 60%, add <code>tao-tai</code> replicas with <code>scale</code>. <strong>Done when:</strong> you wrote down the highest Pod count and when it was reached.</p></div>
<p><strong>Step 6 — drain one worker</strong> while a client keeps calling. The second terminal runs the call loop, the first one drains. If your cluster still has bare Pods (no controller) from other lessons, drain will demand <code>--force</code>: clean them up first.</p>
<pre><code class="language-bash"># terminal 2: a client calling all the time (Pod khach is on the control-plane node)
k -n labflow-lab6 exec khach -- sh -c 'while true; do wget -q -T 3 -O /dev/null http://labflow-api/livez || echo "LOI $(date)"; sleep 1; done'
# terminal 1
NODE=$(k -n labflow-lab6 get pods -l app=labflow-api -o jsonpath='{.items[0].spec.nodeName}')
k drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=300s
k get nodes
k uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> drain sometimes reports that an eviction would violate the budget and retries; it waits for the replacement to be Ready before the next eviction; finally the node is reported drained. The node shows SchedulingDisabled until you <code>uncordon</code> it (let it accept Pods again). <strong>Done when:</strong> drain finishes and the call loop prints no <code>LOI</code> line; if there are some, note the times, find the cause and repeat the drill before grading.</p></div>
<p><strong>Step 7 — delete Pods during an export.</strong> This deletes every API Pod, so the service is down while new Pods start. That is on purpose: <code>delete</code> does not consult the PDB.</p>
<pre><code class="language-bash">k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 exec khach -- wget -qO- -T 40 "http://labflow-api/export?ms=20000" &amp;
sleep 3
k -n labflow-lab6 delete pod -l app=labflow-api --wait=false
k -n labflow-lab6 get pods
wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after about 20 seconds the text <code>export xong</code> still arrives although the Pod was deleted halfway; meanwhile the new Pods are not Ready. <strong>Done when:</strong> the answer arrives complete.</p></div>
<p><strong>Now make it break.</strong> Do not use <code>starter/server.mjs</code> for this: it has no handler, and in the Pod Node is PID 1, so SIGTERM is ignored and the 20-second export still finishes before the SIGKILL at second 40. Use <code>bay/server.mjs</code> (section 5), which calls <code>process.exit(0)</code> as soon as SIGTERM arrives. Same manifests in <code>myfix</code> (preStop 5 seconds, grace period 40 seconds), only the code differs:</p>
<table><thead><tr><th><code>server.mjs</code></th><th>SIGTERM arrives 5 seconds after the delete</th><th>20-second export</th></tr></thead><tbody>
<tr><td><code>starter</code> (no handler, PID 1)</td><td>Ignored, the process keeps running</td><td>Arrives complete</td></tr>
<tr><td><code>bay</code> (<code>process.exit(0)</code>)</td><td>Exits at once</td><td>Cut off</td></tr>
<tr><td>Your fixed version</td><td>Closes the port, finishes the request</td><td>Arrives complete</td></tr>
</tbody></table>
<p>The first commands save your fixed file, the last three put it back. Each <code>rollout status</code> may take a few minutes because every Pod needs 40 seconds to start.</p>
<pre><code class="language-bash">mkdir -p tmp
cp chay/k8s-6-5-lab/myfix/server.mjs tmp/server.fixed.mjs   # save your fixed file
cp chay/k8s-6-5-lab/bay/server.mjs chay/k8s-6-5-lab/myfix/server.mjs
k apply -k chay/k8s-6-5-lab/myfix
k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 exec khach -- wget -qO- -T 40 "http://labflow-api/export?ms=20000" &amp;
sleep 3
k -n labflow-lab6 delete pod -l app=labflow-api --wait=false
k -n labflow-lab6 get pods
wait
# put your fixed version back
cp tmp/server.fixed.mjs chay/k8s-6-5-lab/myfix/server.mjs
k apply -k chay/k8s-6-5-lab/myfix
k -n labflow-lab6 rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> about 8 seconds after sending the request (3 seconds of waiting + 5 seconds of preStop), <code>wget</code> reports an error and the text <code>export xong</code> never arrives. <strong>Done when:</strong> the export is cut with the <code>bay</code> version, and after the last three commands the rollout of your fixed version succeeds.</p></div>
<pre><code class="language-bash">k delete namespace labflow-lab6</code></pre>
<h3>10. “What if…?”, the attacker, and cuongthai.com</h3>
<p><strong>What if the HPA has shrunk to 3 right when you drain?</strong> 1 eviction is still allowed because the PDB says <code>maxUnavailable: 1</code>, which follows the replica count. With <code>minAvailable: 3</code> the drain would hang exactly when traffic is low.</p>
<p><strong>What if the new version never becomes Ready?</strong> With <code>maxUnavailable: 0</code> the rollout stops and old Pods keep serving. It does not roll back by itself: you run <code>rollout undo</code> or fix Git.</p>
<p><strong>What if the shared database dies for good?</strong> All 3 Pods leave the Service and callers get errors at the entrance. No useless restarts, but no miracle either: you need an alert.</p>
<p><strong>The attacker's angle.</strong> <code>/report</code> and <code>/export</code> are expensive routes: someone hammering them makes the HPA eagerly add Pods, which on a cloud means money. <code>maxReplicas</code> caps the damage, it does not cure it; you also need rate limiting at the entrance and authentication. A <code>/_lab/treo</code> route exposed to the Internet is an off switch for strangers: remove it from the real build.</p>
<p><strong>For cuongthai.com</strong> (Docker Compose on one VPS): do not build a cluster just to get an HPA — on one machine more copies add no CPU. What you can take home today: the SIGTERM handling of station 3, a memory ceiling per container, and keeping the smoke test (calling the core routes after a deploy). Kubernetes becomes worth considering once you need several machines and must maintain them one by one without stopping the service.</p>
<table><thead><tr><th>Real incident</th><th>What chapter 6 helps with</th><th>What it does not</th></tr></thead><tbody>
<tr><td>18/08/2026: wrong backend image, endless restarts, 502 for about seven minutes</td><td>Rolling update <code>maxUnavailable: 0</code> + readiness: a new Pod that is never Ready leaves old Pods in place</td><td>It cannot fix a broken image; a pre-push check is still needed</td></tr>
<tr><td>02/07/2026: a half-built release missed a route and returned 404</td><td>Nothing</td><td><code>/readyz</code> still returns 200; only the smoke test catches it</td></tr>
<tr><td>06/07/2026: two deploy runs raced, a container died with code 137</td><td>A controller keeps the Pod count according to one desired state</td><td>The recorded cause was two runs racing while the container was recreated, so setting a limit is not the cure; two pipelines writing at once still overwrite each other</td></tr>
<tr><td>18/08/2026: <code>no space left on device</code> during a build</td><td>Not a job for probes or an HPA</td><td>Building still has to happen off the serving machine, with disk cleanup</td></tr>
</tbody></table>
<h3>🛠 Project milestone 6 — your topic reports when it is sick, asks for the right share and stops politely</h3>
<p>Take the topic you fixed in milestone 0 and your repository after milestone 5. Submit:</p>
<ol><li>In <code>k8s/base/</code>: probes and <code>resources</code> for every workload (Deployment, StatefulSet); HPA and PDB for the API; preStop and grace period.</li><li>API code that handles SIGTERM and passes the four tests (replace <code>/export</code> with a slow job of your topic).</li><li><code>docs/mile-6.md</code>: a table “which number — measured how — value chosen” (start-up time, memory, CPU, longest request), the capacity sums, and the result of one drain.</li></ol>
<table><thead><tr><th>Topic</th><th>When it is crowded (HPA)</th><th>Work that must not be cut (graceful shutdown)</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>lab registration opens</td><td>saving a booking, exporting a loan slip</td></tr>
<tr><td>Clinic / court booking</td><td>new slots open</td><td>a reservation being confirmed</td></tr>
<tr><td>ShopFlow</td><td>sale hour</td><td>creating an order, the order worker</td></tr>
<tr><td>Mini LMS</td><td>just before a deadline</td><td>file upload, grading</td></tr>
<tr><td>IoT</td><td>many devices sending at once</td><td>a batch of readings being written</td></tr>
<tr><td>Your own topic</td><td>you say</td><td>you say</td></tr>
</tbody></table>
<p>The generic gate <code>04-moc6.mjs</code> accepts any kustomize folder. It only recognises a <code>sleep</code> preStop, reads the drain limit from <code>DRAIN_TIMEOUT_MS</code>, and cannot tell whether your numbers suit your app.</p>
<pre><code class="language-javascript">import { build, find, envOf, allowedDisruptions, selects } from './kz.mjs';

const docs = build(process.argv[2]);
const of = (kind) =&gt; docs.filter((d) =&gt; d.kind === kind);
const workloads = docs.filter((d) =&gt; d.kind === 'Deployment' || d.kind === 'StatefulSet');
let bad = 0;
const check = (w, ok, text) =&gt; {
  if (!ok) bad++;
  console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + w.metadata.name + ': ' + text);
};
const ask = (p) =&gt; p &amp;&amp; JSON.stringify(p.httpGet ?? p.tcpSocket ?? p.exec ?? p.grpc);

for (const w of workloads) {
  const pod = w.spec.template.spec;
  const served = of('Service').some((s) =&gt; s.spec.selector &amp;&amp; selects(s.spec.selector, w));
  const hpa = of('HorizontalPodAutoscaler').find((h) =&gt; h.spec.scaleTargetRef.name === w.metadata.name);
  const pdb = of('PodDisruptionBudget').find((p) =&gt; selects(p.spec.selector, w));
  check(w, pod.containers.every((c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources.requests.memory
    &amp;&amp; c.resources.limits?.memory), 'request CPU + bộ nhớ, limit bộ nhớ');
  if (served) check(w, pod.containers.some((c) =&gt; c.readinessProbe), 'đứng sau Service thì có readinessProbe');
  if (pod.containers.some((c) =&gt; c.livenessProbe)) {
    check(w, pod.containers.every((c) =&gt; !c.livenessProbe || ask(c.livenessProbe) !== ask(c.readinessProbe)),
      'liveness không chép y câu hỏi của readiness');
  }
  if (hpa) check(w, w.spec.replicas === undefined, 'có HPA thì không ghi replicas');
  if (pdb) {
    const count = hpa ? hpa.spec.minReplicas ?? 1 : w.spec.replicas ?? 1;
    check(w, allowedDisruptions(pdb.spec, count).allowed &gt;= 1, 'PDB còn chừa ít nhất 1 Pod cho drain');
  }
  if (served &amp;&amp; w.kind === 'Deployment') {
    const preStop = Math.max(...pod.containers.map((c) =&gt; c.lifecycle?.preStop?.sleep?.seconds ?? 0));
    const drain = Math.max(...pod.containers.map((c) =&gt; Number(envOf(c, 'DRAIN_TIMEOUT_MS') ?? 0) / 1000));
    check(w, preStop &gt; 0 &amp;&amp; (pod.terminationGracePeriodSeconds ?? 30) &gt;= preStop + drain + 5,
      'có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s');
  }
}
console.log(workloads.length + ' workload, ' + bad + ' chỗ hỏng');
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-6-5-lab/04-moc6.mjs chay/k8s-6-5-lab/starter
node chay/k8s-6-5-lab/04-moc6.mjs chay/k8s-6-5-lab/solution</code></pre>
<p>A real example on the starter and on the solution (if you have not opened the solution yet, use <code>myfix</code> instead of <code>solution</code>):</p>
<div class="out">HỎNG labflow-api: request CPU + bộ nhớ, limit bộ nhớ
HỎNG labflow-api: đứng sau Service thì có readinessProbe
ĐẠT  labflow-api: liveness không chép y câu hỏi của readiness
HỎNG labflow-api: có HPA thì không ghi replicas
HỎNG labflow-api: PDB còn chừa ít nhất 1 Pod cho drain
HỎNG labflow-api: có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s
HỎNG labflow-worker: request CPU + bộ nhớ, limit bộ nhớ
2 workload, 6 chỗ hỏng</div>
<div class="out">ĐẠT  labflow-api: request CPU + bộ nhớ, limit bộ nhớ
ĐẠT  labflow-api: đứng sau Service thì có readinessProbe
ĐẠT  labflow-api: liveness không chép y câu hỏi của readiness
ĐẠT  labflow-api: có HPA thì không ghi replicas
ĐẠT  labflow-api: PDB còn chừa ít nhất 1 Pod cho drain
ĐẠT  labflow-api: có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s
ĐẠT  labflow-worker: request CPU + bộ nhớ, limit bộ nhớ
2 workload, 0 chỗ hỏng</div>
<p><strong>Done when:</strong> the gate prints <code>0 chỗ hỏng</code> (zero failures) on your topic, and every number in your YAML has a line of justification in <code>docs/mile-6.md</code>. Without a cluster, submit the simulation part and state “not verified on a cluster”.</p>
<h3>🚀 Extra challenges</h3>
<ul><li>Add rule H11 to <code>01-cham.mjs</code>: <code>maxReplicas</code> plus <code>maxSurge</code> still fits (a rollout needs extra Pods).</li><li>Give the worker SIGTERM handling: stop taking new jobs, finish the one in hand.</li><li>In the simulation, suppose a node dies: can the remaining Pods carry the peak load?</li><li>Learn controlled load generation in the <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course, then measure the CPU request instead of guessing.</li></ul>
<h3>How companies do it</h3>
<p>Probes, resources, HPA and PDB live in Git and are reviewed like code; the reviewer asks “where was this number measured”. CI runs the gate on the final build of every overlay (per-environment configuration layer). dev, staging and prod are separated by namespace or cluster; developers usually only read production; changes go through CI or GitOps (the cluster syncs itself from Git, lesson 7.2). There are alerts for rising restart counts, an HPA stuck at its ceiling, and a PDB allowing 0 evictions. There are runbooks (incident handbooks) for CrashLoopBackOff and OOMKilled (killed for running out of memory). Clusters are upgraded on a schedule because each minor release is patched for only about a year, and drain is rehearsed on staging first. Cost is tracked per namespace, and over-asked requests are the first place to look.</p>
<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — “A Pod is in CrashLoopBackOff right after a deploy. What do you do?”</strong> Sample: “describe for events, logs --previous, check the exit code; if I see Unhealthy and Killing I compare start-up time with the probe window.” Follow-up: why do the waits grow? Back-off of 10, 20, 40 seconds, capped at 300. Common mistake: deleting the Pod again and again without reading events.</p>
<p><strong>1–2 years — “You declared an HPA but it does not scale. What do you check?”</strong> Sample: “Does TARGETS show a number, is metrics-server healthy, do containers have CPU requests, did it hit maxReplicas.” Follow-up: why a request? The percentage is computed against it. Common mistake: saying percentage of the limit.</p>
<p><strong>1–2 years — “What does a zero-downtime deploy need?”</strong> Sample: “Several replicas, a correct readiness probe, maxUnavailable 0, an app that handles SIGTERM, preStop, a long enough grace period.” Follow-up: why do requests still drop although SIGTERM is handled? Routing tables update in parallel and do not wait for the app. Common mistake: answering only “use a rolling update”.</p>
<p><strong>3+ years — “During a node upgrade the drain hangs forever. What now?”</strong> Sample: “Find which PDB allows 0 and why: too few replicas, unhealthy Pods, or a budget that is too strict. Fix the cause; no --disable-eviction shortcut.” Follow-up: does a PDB stop a node from dying? No, it only covers voluntary disruptions that go through Eviction. Common mistake: deleting the PDB and forgetting to recreate it.</p>
<h3>✅ Reference solution (read only after you finish)</h3>
<p>Copy <code>starter</code> to <code>solution</code>, then overwrite the files below. <code>kustomization.yaml</code> and <code>namespace.yaml</code> stay the same.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 40
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: labflow-api }
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: BOOT_MS, value: "40000" }
            - { name: DRAIN_TIMEOUT_MS, value: "25000" }
            - { name: NODE_OPTIONS, value: "--max-old-space-size=288" }
          ports:
            - { name: http, containerPort: 3000 }
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { memory: 384Mi }
          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 20
          livenessProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 10
            timeoutSeconds: 2
            failureThreshold: 3
            terminationGracePeriodSeconds: 10
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
            timeoutSeconds: 2
            failureThreshold: 2
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-worker }
  template:
    metadata:
      labels: { app: labflow-worker }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 192Mi }</code></pre>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - { type: Pods, value: 1, periodSeconds: 60 }</code></pre>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;
let draining = false;
const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 25000);

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const send = (code, text) =&gt; {
    res.statusCode = code;
    if (draining) res.setHeader('connection', 'close');
    res.end(text + '&#92;n');
  };
  if (url.pathname === '/livez') return send(200, 'alive');
  if (url.pathname === '/readyz') return dbUp &amp;&amp; !draining ? send(200, 'ready') : send(503, 'not ready');
  if (url.pathname === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (url.pathname === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (url.pathname === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  if (url.pathname === '/export') {
    await sleep(Math.min(Number(url.searchParams.get('ms') ?? 20000), 60000));
    return send(200, 'export xong');
  }
  if (url.pathname === '/report') {
    let value = 'labflow';
    for (let i = 0; i &lt; 12000; i++) value = createHash('sha256').update(value).digest('hex');
    return send(200, value.slice(0, 12));
  }
  send(404, 'not found');
});

process.on('SIGTERM', () =&gt; {
  if (draining) return;
  draining = true;
  console.log('SIGTERM: thôi nhận kết nối mới, làm nốt request dở');
  setTimeout(() =&gt; process.exit(1), DRAIN_TIMEOUT_MS).unref();
  if (!server.listening) process.exit(0);
  server.close(() =&gt; process.exit(0));
});

setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p>Two points people ask about. One: <code>terminationGracePeriodSeconds: 10</code> sits inside liveness, because a hung app cannot handle SIGTERM; without it the kubelet waits out the Pod's full 40-second grace period. The 5-second preStop is inside those 10 seconds. Two: there is no CPU limit, for the reason given in lesson 6.2 (exceeding a CPU ceiling throttles you).</p>
<p><strong>The capacity sums.</strong> From <code>cum.yaml</code>: worker-1 has 2000 − 600 = 1400m CPU left, room for 5 API Pods (1250m); worker-2 has 2000 − 500 = 1500m, room for 6. That is 11, and the worker (100m) fits into the 150m left on worker-1; a 12th Pod has no room. CPU runs out before memory. The assumed peak needs 1200 / (250 × 60%) = 8 Pods. Choosing 8 leaves room for <code>maxSurge</code>, but there is <em>no headroom</em> if load exceeds the assumption. Lose a node at peak and the other one cannot hold all 8: a risk to write down.</p>
<p>What happens when a Pod of the solution is deleted:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Second 0</span><span class="lz-t">Pod deleted</span><span class="lz-d">In parallel: the endpoint is marked not ready; preStop sleeps 5 seconds.</span></div><div class="lz-step"><span class="lz-k">Second 5</span><span class="lz-t">SIGTERM</span><span class="lz-d">The app closes its port and finishes requests.</span></div><div class="lz-step"><span class="lz-k">Second 30 at the latest</span><span class="lz-t">The app exits</span><span class="lz-d">Done early means code 0; still stuck means the 25-second drain limit forces code 1.</span></div><div class="lz-step"><span class="lz-k">Second 40</span><span class="lz-t">Last stop</span><span class="lz-d">If the process is still there, SIGKILL.</span></div></div>
<pre><code class="language-bash">node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/solution
node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/solution
node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/solution</code></pre>
<div class="out">kubectl kustomize solution: Namespace/labflow-lab6, ConfigMap/labflow-api-code, Service/labflow-api, Deployment/labflow-api, Deployment/labflow-worker, PodDisruptionBudget/labflow-api, HorizontalPodAutoscaler/labflow-api
ĐẠT  H1  startupProbe rộng ít nhất 2 lần thời gian khởi động
ĐẠT  H2  liveness hỏi /livez, không hỏi phụ thuộc
ĐẠT  H3  readiness hỏi /readyz
ĐẠT  H4  mọi container có request CPU, bộ nhớ và limit bộ nhớ
ĐẠT  H5  trần heap V8 không quá 75% limit bộ nhớ
ĐẠT  H6  HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ
ĐẠT  H7  Deployment có HPA thì không ghi replicas
ĐẠT  H8  PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1
ĐẠT  H9  PDB cho đuổi Pod đang hỏng (AlwaysAllow)
ĐẠT  H10 ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions
ỔN  1. Khởi động lạnh 40s
    sống; chỉ nhận khách sau khi readiness đạt
ỔN  2. Mất CSDL 60s
    không khởi động lại; Pod rời Service sau khoảng 10s rồi tự quay lại
ỔN  3. Một Pod bị treo (event loop kẹt)
    readiness ngắt khách sau khoảng 10s; liveness phát hiện sau khoảng 30s, giết sau thêm tối đa 10s
ỔN  4. Giờ mở đăng ký: tổng tải 150m -&gt; 1200m CPU
    HPA: 3 -&gt; 8 Pod, mỗi Pod 150m = 60% request
ỔN  5. Node cạn bộ nhớ
    labflow-api=Burstable (request 256Mi), labflow-worker=Burstable (request 128Mi)
ỔN  6. Drain node để vá (lúc vắng, 3 Pod)
    cần khoẻ 2/3, được đuổi 1: đi từng đợt, chờ Pod bù Ready
ỔN  7. Xoá Pod khi đang xuất tệp 20s
    preStop 5s + request &lt;= ân hạn 40s (app phải tự đón SIGTERM, kiểm ở 03)
SỰ CỐ CÒN HỞ: 0/7</div>
<p>The four shutdown tests on the solution (measured on the authoring machine, one run):</p>
<div class="out">server.mjs của thư mục solution (server thật, cổng 19930)
ĐẠT  T1  request đang dở vẫn nhận đủ câu trả lời | thấy: HTTP 200, Connection: close
ĐẠT  T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: mã 0
ĐẠT  T3  câu trả lời lúc đang tắt mang Connection: close | thấy: HTTP 200, Connection: close
ĐẠT  T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: mã 1 sau 3.0s
TẮT ÊM: 4/4</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green 10/10 gate means safe.</strong> Change <code>maxReplicas</code> to 4 and rerun: <code>01-cham.mjs</code> still says 10/10, but <code>02-pha-thu.mjs</code> reports incident 4 as exposed, because each Pod runs at 120% of its request, stuck at the ceiling. A gate only asks what its author thought of. How to avoid it: add a load test and an alert for “HPA is at maxReplicas”.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the <code>replicas</code> line of a running Deployment and applying.</strong> With client-side <code>kubectl apply</code> the removed field can fall back to its default of 1, leaving you with a single Pod in working hours. The HPA documentation has a migration section: first run <code>kubectl apply edit-last-applied deployment/labflow-api -n labflow-lab6</code>, remove <code>spec.replicas</code> there, and only then remove it in Git.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Work on a fresh copy of <code>starter</code> named <code>thu</code>. Add only a <code>startupProbe</code> to the <code>api</code> container in <code>thu/api.yaml</code>: <code>httpGet /livez</code>, <code>periodSeconds: 5</code>, <code>failureThreshold: 20</code>. Guess how line 1 will change, then run <code>node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/thu</code>. Then add a <code>readinessProbe</code> with <code>httpGet /readyz</code> and run again. Both blocks sit at the same level as <code>livenessProbe</code> (leave liveness as it is):<pre><code class="language-yaml">          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 20
          # add for the second run
          readinessProbe:
            httpGet: { path: /readyz, port: http }</code></pre>Do not drop the two startup numbers: the defaults are 10 seconds × 3 tries, so the last check falls at second 20 while the app needs 40 seconds to open its port, and line 1 still says it is killed before listening. With 5 × 20 the last check is at second 95.</li><li>On your passing version (<code>myfix</code>), set <code>maxReplicas</code> to 12 in <code>hpa.yaml</code>, run <code>01-cham.mjs</code>, and explain H6 by adding up requests.</li><li>Put <code>maxReplicas</code> back to 8, set <code>minReplicas</code> to 1, run both <code>01-cham.mjs</code> and <code>02-pha-thu.mjs</code>.</li><li>In <code>myfix/server.mjs</code> delete the line that sets the <code>connection</code> header, then run <code>03-tat-em.mjs</code>.</li></ol><p><strong>Done when:</strong> step 1: with startup only, line 1 is still exposed (counted Ready before the port is open), with readiness added lines 1 and 3 become covered while line 2 stays exposed; step 2 shows a score of 9/10 with H6 failing; step 3 shows H6 and H8 failing and a drain line saying no Pod is kept; step 4 shows T1 still passing but T2 and T3 failing; restoring the files turns everything green.</p></div>
<p>Why step 4 behaves so: without <code>Connection: close</code> the client keeps the keep-alive connection (one connection reused for many requests) after receiving its answer. While it is open, <code>server.close()</code> does not call back. Node keeps an idle connection for 5 seconds by default (<code>keepAliveTimeout</code>; Node 26.8.1 on the authoring machine adds a 1-second buffer), longer than the test's 3-second drain limit, so the limit fires first and the app exits with code 1.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Probe</span><span class="v">A question the kubelet asks a container periodically.</span></div><div class="kv"><span class="k">Request / limit</span><span class="v">The number used for placement and the number enforced at run time.</span></div><div class="kv"><span class="k">HPA</span><span class="v">Changes the Pod count according to a measured metric.</span></div><div class="kv"><span class="k">PDB</span><span class="v">Caps how many Pods may be voluntarily evicted at once.</span></div><div class="kv"><span class="k">Drain</span><span class="v">Stop scheduling onto a node, then evict its Pods for maintenance.</span></div><div class="kv"><span class="k">Graceful shutdown</span><span class="v">Finish work in hand before exiting.</span></div><div class="kv"><span class="k">Grace period</span><span class="v">Total time allowed to stop before SIGKILL.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A slow-starting app must be covered by a startupProbe, or liveness kills it forever.</li><li>Liveness asks only about things a restart can fix; dependencies belong to readiness.</li><li>Without a CPU request a percentage-based HPA cannot compute anything.</li><li>An over-strict PDB does not make the service safer, it makes maintenance stall.</li><li>A graceful shutdown needs preStop, code that handles SIGTERM and a long enough grace period.</li><li>A green gate is not proof; breaking things is.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle — kubernetes.io</span><span class="lc-sub">Probes, CrashLoopBackOff and the termination sequence: look here when station 4 surprises you.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Units, requests, limits and how they are enforced.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling</span><span class="lc-sub">The formula, tolerance, behavior and the section on migrating a Deployment to autoscaling.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Disruptions — kubernetes.io</span><span class="lc-sub">What a PDB protects and what it does not.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real failure write-ups; read some and add incident rows for your own topic.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · 🧪 Lab chương 6 + 🛠 Mốc dự án 6</span>
<h2>Dịch vụ chỉ bền khi nó qua được khởi động chậm, giờ cao điểm và một lần bảo trì node</h2>
<p class="lead">Bạn nhận bộ manifest (tệp YAML mô tả đối tượng) của LabFlow API: apply (gửi lên cụm) được, nhưng hỏng ở cả bảy tình huống đời thường. Bạn sửa cho cửa kiểm đạt 10/10, tự viết phần tắt êm trong mã Node, phá thử trên cụm của mình, rồi làm Mốc dự án 6.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Quan sát 8.2 — lượt thăm dò khởi động lại một dịch vụ khoẻ</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 — hạn mức và mã thoát 137</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — checklist triển khai: readiness, tắt êm</a>: ý nghĩa của kiểm sức khoẻ, trần bộ nhớ và việc làm nốt request trước khi tắt. Lab này không giảng lại, mà bắt bạn ghép chúng thành đối tượng Kubernetes rồi chứng minh bằng kết quả chạy.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">6.1 Probe</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2 Request, limit, OOMKilled</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 HPA</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">6.4 PDB và tắt êm</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>
<h3>1. Bối cảnh — tối thứ Hai mở đăng ký phòng lab</h3>
<p>Tình huống giả định: nhóm đồ án SWP391 đưa LabFlow (app đặt phòng lab) lên cụm kind (cụm Kubernetes chạy trong Docker trên máy bạn). Tối thứ Hai cả khoá bấm đăng ký cùng lúc. Cùng tuần đó người quản cụm muốn vá một node (một máy trong cụm). Bạn của bạn nói: “probe, HPA, PDB em khai đủ rồi”. Bạn là người rà lại.</p>
<p>Liên tưởng đời thường: một chi nhánh quán ăn. Probe (phép thăm dò) là quản lý ca đi hỏi. Request (suất đăng ký) là phần cơm chừa sẵn, limit (trần) là mức tối đa được lấy. HPA (bộ tự co giãn số bản sao) là người gọi thêm nhân viên thời vụ. PDB (ngân sách gián đoạn) là quy định “lúc nào cũng còn ít nhất hai đầu bếp đứng bếp”. Tắt êm là đầu bếp nấu nốt món đang làm rồi mới về.</p>
<p>Các từ sẽ gặp: <code>SIGTERM</code> là tín hiệu “hãy dừng lại”, <code>SIGKILL</code> là giết ngay. <code>preStop</code> là việc làm trước khi tín hiệu dừng tới. Drain (rút cạn node) là đuổi Pod khỏi một node để bảo trì.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Phá thử trên giấy</span><span class="lz-d">Mô phỏng bảy sự cố với bộ khởi đầu: hở 7/7.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Chấm H1–H10</span><span class="lz-d">Sửa YAML từ 0/10 lên 10/10.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Viết phần tắt êm</span><span class="lz-d">Bốn phép thử trên server Node thật.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Phá thử trên kind</span><span class="lz-d">Mất CSDL, treo, tải cao, drain, xoá Pod.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Mốc dự án 6</span><span class="lz-d">Làm lại cho đề tài của bạn.</span></div></div>
<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi trường YAML bạn sửa có một thành phần đọc nó. Khi hỏng, hãy hỏi: ai đang giữ việc này?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server (cửa nhận lệnh) và etcd (kho trạng thái)</div><div class="lz-nsub">Lưu Deployment, HPA, PDB. API server cũng là nơi nhận yêu cầu Eviction (xin đuổi Pod) và tra PDB.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler (bộ xếp chỗ)</div><div class="lz-nsub">Chỉ cộng request để chọn node. Không nhìn mức đang dùng thật.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (người quản lý trên mỗi node)</div><div class="lz-nsub">Chạy ba probe, khởi động lại container, chạy preStop, gửi SIGTERM rồi SIGKILL, đuổi Pod khi node cạn bộ nhớ.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (các vòng điều hoà) và metrics-server</div><div class="lz-nsub">metrics-server (thành phần thu số đo) gom CPU; vòng HPA tính số bản sao; vòng EndpointSlice (danh sách địa chỉ sau Service) bỏ Pod chưa sẵn sàng.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (luật mạng trên node) và CoreDNS (danh bạ tên)</div><div class="lz-nsub">CoreDNS đổi tên labflow-api ra IP của Service; kube-proxy chuyển kết nối mới tới Pod sẵn sàng.</div></div></div></div>
<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Mọi thứ nằm trong namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab6</code>. Giữ nguyên tên <code>labflow-api</code>, <code>labflow-worker</code>. Dữ kiện đo được, coi như đã cho: API khởi động mất 40 giây (<code>BOOT_MS</code>), request dài nhất là xuất tệp 20 giây. Số về node và tải nằm trong <code>extra/cum.yaml</code> — đó là giả định của đề, không phải số đo.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>H1</td><td><code>startupProbe</code> có <code>periodSeconds × failureThreshold</code> ít nhất gấp đôi thời gian khởi động</td><td>6.1</td></tr>
<tr><td>H2</td><td><code>livenessProbe</code> hỏi <code>/livez</code>, không hỏi thứ phụ thuộc cơ sở dữ liệu</td><td>6.1</td></tr>
<tr><td>H3</td><td><code>readinessProbe</code> hỏi <code>/readyz</code></td><td>6.1</td></tr>
<tr><td>H4</td><td>Mọi container có request CPU, request bộ nhớ, limit bộ nhớ</td><td>6.2</td></tr>
<tr><td>H5</td><td>Trần heap (vùng nhớ đối tượng JavaScript) <code>--max-old-space-size</code> không quá 75% limit</td><td>6.2</td></tr>
<tr><td>H6</td><td>HPA đúng đích, theo CPU, <code>minReplicas</code> từ 3, và <code>maxReplicas</code> Pod vẫn có chỗ trên node</td><td>6.3</td></tr>
<tr><td>H7</td><td>Deployment có HPA thì không ghi <code>replicas</code></td><td>6.3</td></tr>
<tr><td>H8</td><td>PDB: ở số bản sao nhỏ nhất vẫn đuổi được ít nhất 1 và giữ lại ít nhất 1</td><td>6.4</td></tr>
<tr><td>H9</td><td>PDB cho đuổi Pod đang hỏng (<code>unhealthyPodEvictionPolicy: AlwaysAllow</code>)</td><td>6.4</td></tr>
<tr><td>H10</td><td>Có preStop; hạn xả của app đủ cho request dài nhất; ân hạn ít nhất bằng preStop + hạn xả + 5 giây</td><td>6.4</td></tr>
</tbody></table>
<p>Các ngưỡng “gấp đôi”, “75%”, “từ 3”, “cộng 5 giây” là <strong>luật của đề lab</strong> để chấm được bằng máy, không phải luật của Kubernetes. Đi làm, bạn chọn số theo số đo của chính app.</p>
<p><strong>Phần viết mã (T1–T4).</strong> Sửa <code>server.mjs</code>: nhận SIGTERM thì làm nốt request dở (T1), tự thoát mã 0 (T2), câu trả lời lúc đang tắt mang <code>Connection: close</code> (T3), còn request kẹt thì tự thoát mã 1 sau <code>DRAIN_TIMEOUT_MS</code> mili giây (T4).</p>
<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên, kubectl (cài ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, ở đây chỉ dùng phía client) và gói js-yaml. Cổng 19930 phải trống. Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1; bản kubectl này đã hết hỗ trợ, bạn dùng bản mới hơn).</p>
<pre><code class="language-bash">mkdir -p lab-6-5/chay/k8s-6-5-lab lab-6-5/tmp
cd lab-6-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-6-5-lab/starter chay/k8s-6-5-lab/extra chay/k8s-6-5-lab/bay</code></pre>
<pre><code class="language-text">chay/k8s-6-5-lab/
  kz.mjs  01-cham.mjs  02-pha-thu.mjs  03-tat-em.mjs  04-moc6.mjs
  starter/   kustomization.yaml  namespace.yaml  api.yaml  worker.yaml
             hpa.yaml  pdb.yaml  server.mjs
  extra/     cum.yaml  tao-tai.yaml
  bay/       server.mjs</code></pre>
<p><code>starter/kustomization.yaml</code>. Kustomize (công cụ ghép YAML, bài 4.4) gói <code>server.mjs</code> thành một ConfigMap, nên tệp bạn thử trên máy cũng là tệp chạy trong Pod, không phải build ảnh.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab6
resources:
  - namespace.yaml
  - api.yaml
  - worker.yaml
  - hpa.yaml
  - pdb.yaml
configMapGenerator:
  - name: labflow-api-code
    files:
      - server.mjs</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab6</code></pre>
<p><code>starter/api.yaml</code> — bản “khai đủ rồi”:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 2
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: BOOT_MS, value: "40000" }
          ports:
            - { name: http, containerPort: 3000 }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>starter/worker.yaml</code> (worker gửi thông báo, ở lab chỉ là tiến trình chờ), <code>hpa.yaml</code>, <code>pdb.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-worker }
  template:
    metadata:
      labels: { app: labflow-worker }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]</code></pre>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 1
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60</code></pre>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  minAvailable: "100%"
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<p><code>starter/server.mjs</code>. <code>/export</code> giả lập việc xuất tệp lâu, <code>/report</code> cố ý đốt CPU. Các đường <code>/_lab/…</code> là nút phá thử, chỉ dùng trên cụm học.</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const send = (code, text) =&gt; {
    res.statusCode = code;
    res.end(text + '&#92;n');
  };
  if (url.pathname === '/livez') return send(200, 'alive');
  if (url.pathname === '/readyz') return dbUp ? send(200, 'ready') : send(503, 'not ready');
  if (url.pathname === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (url.pathname === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (url.pathname === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  if (url.pathname === '/export') {
    await sleep(Math.min(Number(url.searchParams.get('ms') ?? 20000), 60000));
    return send(200, 'export xong');
  }
  if (url.pathname === '/report') {
    let value = 'labflow';
    for (let i = 0; i &lt; 12000; i++) value = createHash('sha256').update(value).digest('hex');
    return send(200, value.slice(0, 12));
  }
  send(404, 'not found');
});

setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p><code>extra/cum.yaml</code> (đầu vào của mô phỏng, không phải manifest Kubernetes):</p>
<pre><code class="language-yaml">nodes:
  - name: worker-1
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: postgres, requests: { cpu: 500m, memory: 1Gi } }
      - { name: redis, requests: { cpu: 100m, memory: 256Mi } }
  - name: worker-2
    allocatable: { cpu: "2", memory: 4Gi }
    dangChay:
      - { name: web, requests: { cpu: 500m, memory: 512Mi } }
tai: { binhThuongMilli: 150, caoDiemMilli: 1200 }
requestDaiNhatGiay: 20</code></pre>
<p><code>extra/tao-tai.yaml</code> (máy tạo tải và Pod khách cho Trạm 4):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: labflow-lab6
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              for i in 1 2 3 4; do
                (while true; do wget -q -O /dev/null http://labflow-api/report; done) &amp;
              done
              wait
          resources:
            requests: { cpu: 50m, memory: 16Mi }
            limits: { memory: 64Mi }
---
apiVersion: v1
kind: Pod
metadata:
  name: khach
  namespace: labflow-lab6
spec:
  nodeSelector: { node-role.kubernetes.io/control-plane: "" }
  tolerations:
    - { key: node-role.kubernetes.io/control-plane, operator: Exists, effect: NoSchedule }
  containers:
    - name: khach
      image: busybox:1.36
      command: ["sleep", "36000"]
      resources:
        requests: { cpu: 10m, memory: 16Mi }
        limits: { memory: 64Mi }</code></pre>
<h3>Bộ công cụ chấm</h3>
<p>Lưu vào <code>chay/k8s-6-5-lab/</code> và đừng sửa. <code>kz.mjs</code> gọi <code>kubectl kustomize</code> thật rồi đọc kết quả bằng js-yaml:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export function build(dir) {
  const text = execFileSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  return yaml.loadAll(text).filter(Boolean);
}

export const cluster = () =&gt; yaml.load(fs.readFileSync(new URL('extra/cum.yaml', import.meta.url), 'utf8'));

export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));

export const envOf = (c, name) =&gt; c?.env?.find((e) =&gt; e.name === name)?.value;

export const cpu = (v) =&gt; (v === undefined ? 0 : String(v).endsWith('m') ? parseInt(v, 10) : Number(v) * 1000);

export const mib = (v) =&gt; (v === undefined ? 0 : String(v).endsWith('Gi') ? parseFloat(v) * 1024 : parseFloat(v));

const toCount = (v, total) =&gt; (typeof v === 'string' ? Math.ceil((parseInt(v, 10) * total) / 100) : v);

export function allowedDisruptions(spec, total) {
  const needed = spec.minAvailable !== undefined
    ? toCount(spec.minAvailable, total)
    : Math.max(0, total - toCount(spec.maxUnavailable, total));
  return { needed, allowed: Math.max(0, total - needed) };
}

export const selects = (selector, workload) =&gt;
  Object.entries(selector?.matchLabels ?? selector ?? {})
    .every(([k, v]) =&gt; workload.spec.template.metadata.labels[k] === v);</code></pre>
<p><code>01-cham.mjs</code> chấm H1–H10. Phép xếp chỗ ở H6 chỉ cộng request và nhét vào node đầu tiên còn vừa; scheduler thật còn chấm điểm node, xét taint, affinity.</p>
<pre><code class="language-javascript">import { build, cluster, find, envOf, cpu, mib, allowedDisruptions, selects } from './kz.mjs';

const dir = process.argv[2];
const docs = build(dir);
const world = cluster();
console.log('kubectl kustomize ' + dir.split('/').pop() + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name.replace(/-[a-z0-9]{10}$/, '')).join(', '));

const api = find(docs, 'Deployment', 'labflow-api');
const worker = find(docs, 'Deployment', 'labflow-worker');
const hpa = find(docs, 'HorizontalPodAutoscaler');
const pdb = find(docs, 'PodDisruptionBudget');
const pod = api.spec.template.spec;
const c = pod.containers[0];
const boot = Number(envOf(c, 'BOOT_MS') ?? 0) / 1000;
const window_ = (p) =&gt; (p ? (p.periodSeconds ?? 10) * (p.failureThreshold ?? 3) : 0);
const all = [...pod.containers, ...worker.spec.template.spec.containers];
const heap = Number(/--max-old-space-size=(&#92;d+)/.exec(envOf(c, 'NODE_OPTIONS') ?? '')?.[1] ?? 0);

function fits(replicas) {
  const free = world.nodes.map((n) =&gt; ({
    cpu: cpu(n.allocatable.cpu) - n.dangChay.reduce((s, p) =&gt; s + cpu(p.requests.cpu), 0),
    mem: mib(n.allocatable.memory) - n.dangChay.reduce((s, p) =&gt; s + mib(p.requests.memory), 0),
  }));
  const sum = (w, key, f) =&gt; w.spec.template.spec.containers.reduce((s, x) =&gt; s + f(x.resources?.requests?.[key]), 0);
  const queue = [...Array(replicas).fill(api), ...Array(worker.spec.replicas ?? 1).fill(worker)];
  return queue.every((w) =&gt; {
    const need = { cpu: sum(w, 'cpu', cpu), mem: sum(w, 'memory', mib) };
    const node = free.find((n) =&gt; n.cpu &gt;= need.cpu &amp;&amp; n.mem &gt;= need.mem);
    if (node) { node.cpu -= need.cpu; node.mem -= need.mem; }
    return Boolean(node);
  });
}

const min = hpa?.spec.minReplicas ?? 1;
const budget = pdb &amp;&amp; selects(pdb.spec.selector, api) ? allowedDisruptions(pdb.spec, min) : null;
const preStop = c.lifecycle?.preStop?.sleep?.seconds ?? 0;
const drain = Number(envOf(c, 'DRAIN_TIMEOUT_MS') ?? 0) / 1000;
const grace = pod.terminationGracePeriodSeconds ?? 30;

const checks = [
  ['H1', 'startupProbe rộng ít nhất 2 lần thời gian khởi động', window_(c.startupProbe) &gt;= 2 * boot],
  ['H2', 'liveness hỏi /livez, không hỏi phụ thuộc', c.livenessProbe?.httpGet?.path === '/livez'],
  ['H3', 'readiness hỏi /readyz', c.readinessProbe?.httpGet?.path === '/readyz'],
  ['H4', 'mọi container có request CPU, bộ nhớ và limit bộ nhớ', all.every((x) =&gt;
    x.resources?.requests?.cpu &amp;&amp; x.resources.requests.memory &amp;&amp; x.resources.limits?.memory)],
  ['H5', 'trần heap V8 không quá 75% limit bộ nhớ', heap &gt; 0 &amp;&amp; heap &lt;= 0.75 * mib(c.resources?.limits?.memory)],
  ['H6', 'HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ', hpa?.spec.scaleTargetRef.name === 'labflow-api'
    &amp;&amp; hpa.spec.metrics?.[0]?.resource?.target.type === 'Utilization' &amp;&amp; min &gt;= 3
    &amp;&amp; Boolean(c.resources?.requests?.cpu) &amp;&amp; fits(hpa.spec.maxReplicas)],
  ['H7', 'Deployment có HPA thì không ghi replicas', Boolean(hpa) &amp;&amp; api.spec.replicas === undefined],
  ['H8', 'PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1', Boolean(budget) &amp;&amp; budget.allowed &gt;= 1 &amp;&amp; budget.needed &gt;= 1],
  ['H9', 'PDB cho đuổi Pod đang hỏng (AlwaysAllow)', pdb?.spec.unhealthyPodEvictionPolicy === 'AlwaysAllow'],
  ['H10', 'ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất', preStop &gt; 0
    &amp;&amp; drain &gt;= world.requestDaiNhatGiay &amp;&amp; grace &gt;= preStop + drain + 5],
];

for (const [id, text, ok] of checks) console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + id.padEnd(4) + text);
const passed = checks.filter(([, , ok]) =&gt; ok).length;
console.log('ĐIỂM CỬA KIỂM: ' + passed + '/' + checks.length);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>02-pha-thu.mjs</code> là mô phỏng bảy sự cố. Nó giữ đúng: thứ tự startup rồi mới liveness/readiness (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/">Pod Lifecycle</a>), công thức HPA và dung sai 0,1 (<a href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/">HPA</a>), hạng QoS, cách PDB làm tròn phần trăm (<a href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/">Disruptions</a>). Nó bỏ qua: thời điểm hỏi lệch ngẫu nhiên, chính sách tốc độ <code>behavior</code> của HPA, Pod chưa Ready, mạng giữa các node. Thời gian in ra là số nhẩm <code>period × failureThreshold</code>. Dòng 5 ỔN chỉ nghĩa là Pod đã giữ chỗ: Pod Burstable dùng vượt request vẫn có thể bị đuổi.</p>
<pre><code class="language-javascript">import { build, cluster, find, envOf, cpu, mib, allowedDisruptions } from './kz.mjs';

const docs = build(process.argv[2]);
const world = cluster();
const api = find(docs, 'Deployment', 'labflow-api');
const worker = find(docs, 'Deployment', 'labflow-worker');
const hpa = find(docs, 'HorizontalPodAutoscaler').spec;
const pdb = find(docs, 'PodDisruptionBudget').spec;
const pod = api.spec.template.spec;
const c = pod.containers[0];
const boot = Number(envOf(c, 'BOOT_MS') ?? 0) / 1000;
const read = (p) =&gt; p &amp;&amp; {
  path: p.httpGet.path, delay: p.initialDelaySeconds ?? 0,
  period: p.periodSeconds ?? 10, fail: p.failureThreshold ?? 3,
  grace: p.terminationGracePeriodSeconds ?? pod.terminationGracePeriodSeconds ?? 30,
};
const startup = read(c.startupProbe);
const live = read(c.livenessProbe);
const ready = read(c.readinessProbe);
const about = (p) =&gt; p.period * p.fail;
let open = 0;
const row = (ok, title, detail) =&gt; {
  if (!ok) open++;
  console.log((ok ? 'ỔN  ' : 'HỞ  ') + title);
  console.log('    ' + detail);
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions');

const gate = startup ?? live;
const lastAsk = gate ? gate.delay + gate.period * (gate.fail - 1) : Infinity;
const boots = lastAsk &gt;= boot;
row(boots &amp;&amp; Boolean(ready), '1. Khởi động lạnh ' + boot + 's',
  !boots ? 'lần hỏi cuối ở giây ' + lastAsk + ': bị giết trước khi nghe cổng, lặp mãi'
    : ready ? 'sống; chỉ nhận khách sau khi readiness đạt'
      : 'sống, nhưng bị coi là Ready khi chưa nghe cổng');

const killedByDb = live?.path === '/readyz' &amp;&amp; about(live) &lt;= 60;
row(!killedByDb &amp;&amp; Boolean(ready), '2. Mất CSDL 60s',
  killedByDb ? 'liveness giết container sau khoảng ' + about(live) + 's, ở mọi Pod cùng lúc'
    : ready ? 'không khởi động lại; Pod rời Service sau khoảng ' + about(ready) + 's rồi tự quay lại'
      : 'không khởi động lại, nhưng khách vẫn bị gửi vào và nhận lỗi');

row(Boolean(ready) &amp;&amp; Boolean(live) &amp;&amp; boots, '3. Một Pod bị treo (event loop kẹt)',
  (ready ? 'readiness ngắt khách sau khoảng ' + about(ready) + 's' : 'khách vẫn bị gửi vào Pod treo')
  + '; ' + (live ? 'liveness phát hiện sau khoảng ' + about(live) + 's, giết sau thêm tối đa ' + live.grace + 's' : 'không ai khởi động lại')
  + (boots ? '' : ', rồi kẹt ở sự cố 1'));

const request = cpu(c.resources?.requests?.cpu);
const target = hpa.metrics[0].resource.target.averageUtilization;
function settle(total, start) {
  let n = start;
  for (let i = 0; i &lt; 20; i++) {
    const ratio = (total / n / request) * 100 / target;
    if (Math.abs(ratio - 1) &lt;= 0.1) break;
    const next = Math.min(hpa.maxReplicas, Math.max(hpa.minReplicas ?? 1, Math.ceil(n * ratio)));
    if (next === n) break;
    n = next;
  }
  return n;
}
const { binhThuongMilli: calm, caoDiemMilli: peak } = world.tai;
const calmPods = request ? settle(calm, hpa.minReplicas ?? 1) : (api.spec.replicas ?? 1);
const peakPods = request ? settle(peak, calmPods) : calmPods;
const busy = Math.round(peak / peakPods / request * 100);
row(Boolean(request) &amp;&amp; busy &lt;= target * 1.1, '4. Giờ mở đăng ký: tổng tải ' + calm + 'm -&gt; ' + peak + 'm CPU',
  request ? 'HPA: ' + calmPods + ' -&gt; ' + peakPods + ' Pod, mỗi Pod ' + Math.round(peak / peakPods) + 'm = '
    + busy + '% request' + (busy &gt; target * 1.1 ? ' (kẹt ở trần maxReplicas, đích ' + target + '%)' : '')
    : 'không có CPU request: HPA không tính được %, đứng ở ' + calmPods + ' Pod, mỗi Pod gánh ' + Math.round(peak / calmPods) + 'm');

function qos(w) {
  const list = w.spec.template.spec.containers.map((x) =&gt; x.resources ?? {});
  if (list.every((r) =&gt; !r.requests &amp;&amp; !r.limits)) return 'BestEffort';
  const same = (r) =&gt; ['cpu', 'memory'].every((k) =&gt; r.limits?.[k] &amp;&amp; (r.requests?.[k] ?? r.limits[k]) === r.limits[k]);
  return list.every(same) ? 'Guaranteed' : 'Burstable';
}
const describe = (w) =&gt; w.metadata.name + '=' + qos(w) + ' (request '
  + mib(w.spec.template.spec.containers[0].resources?.requests?.memory) + 'Mi)';
row(qos(api) !== 'BestEffort' &amp;&amp; qos(worker) !== 'BestEffort', '5. Node cạn bộ nhớ',
  describe(api) + ', ' + describe(worker));

const budget = allowedDisruptions(pdb, calmPods);
row(budget.allowed &gt;= 1 &amp;&amp; budget.needed &gt;= 1, '6. Drain node để vá (lúc vắng, ' + calmPods + ' Pod)',
  'cần khoẻ ' + budget.needed + '/' + calmPods + ', được đuổi ' + budget.allowed
  + (!budget.allowed ? ': drain KẸT' : budget.needed ? ': đi từng đợt, chờ Pod bù Ready' : ': không giữ lại Pod nào'));

const preStop = c.lifecycle?.preStop?.sleep?.seconds ?? 0;
const grace = pod.terminationGracePeriodSeconds ?? 30;
const need = preStop + world.requestDaiNhatGiay;
row(preStop &gt; 0 &amp;&amp; grace &gt; need, '7. Xoá Pod khi đang xuất tệp ' + world.requestDaiNhatGiay + 's',
  grace &gt; need ? 'preStop ' + preStop + 's + request &lt;= ân hạn ' + grace + 's (app phải tự đón SIGTERM, kiểm ở 03)'
    : 'ân hạn ' + grace + 's &lt; preStop ' + preStop + 's + request: SIGKILL cắt ngang');

console.log('SỰ CỐ CÒN HỞ: ' + open + '/7');</code></pre>
<p><code>03-tat-em.mjs</code> chạy <code>server.mjs</code> của bạn thành tiến trình thật, gửi request rồi gửi SIGTERM. Hạn xả được rút còn 3 giây cho nhanh.</p>
<pre><code class="language-javascript">import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const file = path.resolve(process.argv[2], 'server.mjs');
const PORT = 19930;
const DRAIN_MS = 3000;

async function scenario(ms) {
  const child = spawn(process.execPath, [file], {
    env: { PORT: String(PORT), HOST: '127.0.0.1', BOOT_MS: '0', DRAIN_TIMEOUT_MS: String(DRAIN_MS) },
  });
  const exited = new Promise((r) =&gt; child.on('exit', (code, signal) =&gt; r({ code, signal, at: Date.now() })));
  const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 7000);
  const agent = new http.Agent({ keepAlive: true });
  try {
    await new Promise((resolve, reject) =&gt; {
      child.stdout.on('data', (d) =&gt; String(d).includes('nghe cổng') &amp;&amp; resolve());
      child.on('exit', () =&gt; reject(new Error('server thoát trước khi nghe cổng')));
    });
    const answer = new Promise((resolve) =&gt; {
      http.get({ port: PORT, host: '127.0.0.1', path: '/export?ms=' + ms, agent }, (res) =&gt; {
        let body = '';
        res.on('data', (d) =&gt; (body += d));
        res.on('end', () =&gt; resolve({ status: res.statusCode, connection: res.headers.connection, body: body.trim() }));
        res.on('error', (e) =&gt; resolve({ error: e.code }));
      }).on('error', (e) =&gt; resolve({ error: e.code }));
    });
    await sleep(300);
    const sentAt = Date.now();
    child.kill('SIGTERM');
    const end = await exited;
    return { answer: await answer, end, seconds: (end.at - sentAt) / 1000 };
  } finally {
    clearTimeout(guard);
    agent.destroy();
    if (child.exitCode === null &amp;&amp; child.signalCode === null) child.kill('SIGKILL');
  }
}

const how = (end) =&gt; (end.signal ? 'bị ' + end.signal : 'mã ' + end.code);
const a = await scenario(1000);
const b = await scenario(60000);
const got = a.answer.error ? 'LỖI ' + a.answer.error : 'HTTP ' + a.answer.status + ', Connection: ' + a.answer.connection;
const checks = [
  ['T1', 'request đang dở vẫn nhận đủ câu trả lời', a.answer.status === 200 &amp;&amp; a.answer.body === 'export xong', got],
  ['T2', 'tiến trình tự thoát mã 0 sau SIGTERM', a.end.code === 0, how(a.end)],
  ['T3', 'câu trả lời lúc đang tắt mang Connection: close', a.answer.connection === 'close', got],
  ['T4', 'request kẹt: tự thoát mã 1 đúng hạn xả 3s', b.end.code === 1 &amp;&amp; b.seconds &gt;= 2.5 &amp;&amp; b.seconds &lt; 5,
    how(b.end) + ' sau ' + b.seconds.toFixed(1) + 's'],
];
console.log('server.mjs của thư mục ' + path.basename(process.argv[2]) + ' (server thật, cổng ' + PORT + ')');
for (const [id, text, ok, seen] of checks) console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + id + '  ' + text + ' | thấy: ' + seen);
const passed = checks.filter(([, , ok]) =&gt; ok).length;
console.log('TẮT ÊM: ' + passed + '/4');
process.exitCode = passed === 4 ? 0 : 1;</code></pre>
<h3>5. Trạm 1 và 2: phá thử rồi chấm</h3>
<pre><code class="language-bash">node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions
HỞ  1. Khởi động lạnh 40s
    lần hỏi cuối ở giây 20: bị giết trước khi nghe cổng, lặp mãi
HỞ  2. Mất CSDL 60s
    liveness giết container sau khoảng 30s, ở mọi Pod cùng lúc
HỞ  3. Một Pod bị treo (event loop kẹt)
    khách vẫn bị gửi vào Pod treo; liveness phát hiện sau khoảng 30s, giết sau thêm tối đa 5s, rồi kẹt ở sự cố 1
HỞ  4. Giờ mở đăng ký: tổng tải 150m -&gt; 1200m CPU
    không có CPU request: HPA không tính được %, đứng ở 2 Pod, mỗi Pod gánh 600m
HỞ  5. Node cạn bộ nhớ
    labflow-api=BestEffort (request 0Mi), labflow-worker=BestEffort (request 0Mi)
HỞ  6. Drain node để vá (lúc vắng, 2 Pod)
    cần khoẻ 2/2, được đuổi 0: drain KẸT
HỞ  7. Xoá Pod khi đang xuất tệp 20s
    ân hạn 5s &lt; preStop 0s + request: SIGKILL cắt ngang
SỰ CỐ CÒN HỞ: 7/7</div>
<p>Đọc chậm dòng 1. Cả “chính nó khởi động” cũng không qua được: liveness mặc định hỏi ở giây 0, 10, 20, trong khi app cần 40 giây. Dòng 4: HPA có khai, nhưng không có CPU request nên không có mẫu số để tính phần trăm. Dòng 6: PDB “100%” là cấm đuổi.</p>
<pre><code class="language-bash">node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">kubectl kustomize starter: Namespace/labflow-lab6, ConfigMap/labflow-api-code, Service/labflow-api, Deployment/labflow-api, Deployment/labflow-worker, PodDisruptionBudget/labflow-api, HorizontalPodAutoscaler/labflow-api
HỎNG H1  startupProbe rộng ít nhất 2 lần thời gian khởi động
HỎNG H2  liveness hỏi /livez, không hỏi phụ thuộc
HỎNG H3  readiness hỏi /readyz
HỎNG H4  mọi container có request CPU, bộ nhớ và limit bộ nhớ
HỎNG H5  trần heap V8 không quá 75% limit bộ nhớ
HỎNG H6  HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ
HỎNG H7  Deployment có HPA thì không ghi replicas
HỎNG H8  PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1
HỎNG H9  PDB cho đuổi Pod đang hỏng (AlwaysAllow)
HỎNG H10 ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất
ĐIỂM CỬA KIỂM: 0/10</div>
<pre><code class="language-bash">node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/starter</code></pre>
<div class="out">server.mjs của thư mục starter (server thật, cổng 19930)
HỎNG T1  request đang dở vẫn nhận đủ câu trả lời | thấy: LỖI ECONNRESET
HỎNG T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: bị SIGTERM
HỎNG T3  câu trả lời lúc đang tắt mang Connection: close | thấy: LỖI ECONNRESET
HỎNG T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: bị SIGTERM sau 0.0s
TẮT ÊM: 0/4</div>
<p>Trong phép thử trên máy này, không bắt SIGTERM thì tiến trình chết ngay, request đang dở nhận <code>ECONNRESET</code> (kết nối bị đứt). Điều đó đúng vì ở đây Node <strong>không phải</strong> PID 1 (tiến trình số 1 của container).</p>
<div class="callout warn"><p>Trong Pod của lab, Node là PID 1 nên SIGTERM không có handler (hàm đón tín hiệu) bị bỏ qua; Pod chờ hết ân hạn rồi nhận SIGKILL, request nào dài hơn thời gian còn lại mới bị cắt (bài 6.4).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “có bắt SIGTERM, thoát mã 0, vậy là tắt êm”.</strong> Thư mục <code>bay/</code> là bản starter thêm đúng một dòng <code>process.on('SIGTERM', () =&gt; process.exit(0));</code>. Mã thoát đẹp, request vẫn đứt (đo trên máy soạn, một lần chạy):</p><div class="out">server.mjs của thư mục bay (server thật, cổng 19930)
HỎNG T1  request đang dở vẫn nhận đủ câu trả lời | thấy: LỖI ECONNRESET
ĐẠT  T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: mã 0
HỎNG T3  câu trả lời lúc đang tắt mang Connection: close | thấy: LỖI ECONNRESET
HỎNG T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: mã 0 sau 0.0s
TẮT ÊM: 1/4</div><p>Cách tránh: đừng chấm tắt êm bằng mã thoát. Chấm bằng việc người đang chờ có nhận được câu trả lời không.</p></div>
<p>Giờ chép bộ khởi đầu thành bản của bạn rồi sửa. Sau mỗi lần sửa, chạy lại cả ba.</p>
<pre><code class="language-bash">cp -R chay/k8s-6-5-lab/starter chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/myfix
node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/myfix</code></pre>
<h3>6. Trạm 3: ba tầng giữ một request sống</h3>
<p>Trước khi viết mã, hãy thấy ba tầng và việc của từng tầng. Thiếu một tầng thì hai tầng kia không bù được.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cụm: preStop</span><span class="lz-v">Chờ vài giây để bảng định tuyến kịp bỏ Pod; app vẫn phục vụ.</span></div><div class="lz-layer"><span class="lz-k">App: đón SIGTERM</span><span class="lz-v">Thôi nhận kết nối mới, làm nốt việc dở, báo client đừng dùng lại kết nối, tự đặt hạn xả.</span></div><div class="lz-layer"><span class="lz-k">Cụm: ân hạn</span><span class="lz-v">Chốt cuối. Hết giờ là SIGKILL, bất kể app đang làm gì.</span></div></div>
<h3>7. Gợi ý — mở từng bậc, đừng đọc hết một lượt</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Với mỗi dòng HỞ, hỏi hai câu: “ai ra quyết định ở đây (mục 2)?” và “nó đọc trường nào để quyết định?”. Một trường thiếu thường làm hỏng một cơ chế khác: thiếu request làm hỏng cả HPA lẫn thứ tự bị đuổi.</p>
<p><strong>Bậc 2 — công cụ.</strong> Probe: <code>startupProbe</code> che giai đoạn khởi động. Tài nguyên: <code>resources</code> cho cả worker. HPA: sửa <code>minReplicas</code>, <code>maxReplicas</code>, tự cộng request xem còn chỗ không; rồi xoá một dòng trong Deployment. PDB: đổi sang <code>maxUnavailable</code>. Tắt: <code>lifecycle.preStop.sleep</code>, biến <code>DRAIN_TIMEOUT_MS</code>, <code>terminationGracePeriodSeconds</code>. Mã: <code>server.close()</code>.</p>
<p><strong>Bậc 3 — gần lời giải.</strong> Startup 5 giây × 20 lần. Request 250m và 256Mi, limit 384Mi, heap 288. PDB <code>maxUnavailable: 1</code>. preStop 5 giây, hạn xả 25000, ân hạn 40. Trong mã: cờ <code>draining</code>; trong hàm gửi câu trả lời, nếu cờ bật thì đặt header <code>connection: close</code>; trong hàm đón SIGTERM đặt <code>setTimeout(() =&gt; process.exit(1), …).unref()</code> rồi gọi <code>server.close(() =&gt; process.exit(0))</code>.</p>
<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>H1–H10, mỗi mục 0,5</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr>
<tr><td>T1–T4, mỗi mục 0,5</td><td><code>03-tat-em.mjs myfix</code></td><td>2</td></tr>
<tr><td>Bảy sự cố đều ỔN và giải thích được từng dòng bằng lời của bạn</td><td><code>02-pha-thu.mjs myfix</code> + viết 7 câu</td><td>1</td></tr>
<tr><td>Tự tính sức chứa: nhiều nhất bao nhiêu Pod API vừa hai node theo <code>cum.yaml</code>, và vì sao chọn <code>maxReplicas</code> thấp hơn</td><td>Phép cộng viết tay</td><td>1</td></tr>
<tr><td>Diễn tập trên kind: drain xong, vòng gọi <code>/livez</code> không lỗi (Bước 6); xoá Pod lúc đang xuất tệp vẫn nhận đủ câu trả lời (Bước 7)</td><td>Mục 9, Bước 6 và 7 (cần cụm)</td><td>1</td></tr>
</tbody></table>
<h3>9. Trạm 4: phá thử trên cụm kind của bạn</h3>
<p>Cần cụm kind tên <code>labflow</code> có 2 worker (bài 0.1). Lệnh viết cho bash (macOS, Linux; Windows dùng WSL hoặc Git Bash), chạy từ thư mục <code>lab-6-5</code>. Node kind lấy tài nguyên từ máy bạn, nên sức chứa thật khác <code>cum.yaml</code>.</p>
<p><strong>Bước 1 — cài metrics-server</strong> (nếu đã cài ở bài 6.3 thì bỏ qua). Cờ <code>--kubelet-insecure-tls</code> tắt kiểm chứng chỉ, chỉ dùng cho cụm học.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
k apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
k patch deployment metrics-server -n kube-system --type=json &#92;
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
k rollout status deployment/metrics-server -n kube-system
k top nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout của metrics-server báo thành công; sau một lúc <code>kubectl top nodes</code> in số CPU và bộ nhớ cho từng node. <strong>Đạt khi:</strong> mọi node đều có số.</p></div>
<p><strong>Bước 2 — xem bản hỏng sống thế nào</strong>, rồi xoá.</p>
<pre><code class="language-bash">k apply -k chay/k8s-6-5-lab/starter
k -n labflow-lab6 get pods -w            # chờ vài phút, Ctrl+C
k -n labflow-lab6 describe pod -l app=labflow-api
k -n labflow-lab6 get hpa,pdb
k delete namespace labflow-lab6</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod API có cột RESTARTS tăng dần, về sau có lúc STATUS là <code>CrashLoopBackOff</code> (sập lặp, đang chờ lâu dần); events (sổ sự kiện) có <code>Unhealthy</code> và <code>Killing</code>; cột TARGETS của HPA là chưa xác định; cột ALLOWED DISRUPTIONS của PDB bằng 0. <strong>Đạt khi:</strong> bạn chỉ ra được dòng chứng minh cho từng điều.</p></div>
<p><strong>Bước 3 — dựng bản đã sửa.</strong></p>
<pre><code class="language-bash">k apply -k chay/k8s-6-5-lab/myfix
k apply -f chay/k8s-6-5-lab/extra/tao-tai.yaml
k -n labflow-lab6 scale deployment tao-tai --replicas=0   # chưa tạo tải
k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 get pods -o wide
k -n labflow-lab6 get hpa,pdb</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod mới đứng ở READY 0/1 trong lúc khởi động rồi lên 1/1, RESTARTS bằng 0. Số Pod API lúc đầu có thể là 1 rồi HPA nâng lên 3. <strong>Đạt khi:</strong> 3 Pod API READY 1/1, Pod <code>khach</code> nằm ở node control-plane.</p></div>
<p><strong>Bước 4 — mất cơ sở dữ liệu và treo app, trên đúng một Pod.</strong></p>
<pre><code class="language-bash">POD=$(k -n labflow-lab6 get pods -l app=labflow-api -o jsonpath='{.items[0].metadata.name}')
k -n labflow-lab6 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-down
sleep 15; k -n labflow-lab6 get pods
k -n labflow-lab6 exec "$POD" -- wget -qO- http://127.0.0.1:3000/_lab/db-up
sleep 10; k -n labflow-lab6 get pods
k -n labflow-lab6 exec "$POD" -- wget -qO- -T 2 http://127.0.0.1:3000/_lab/treo
sleep 60; k -n labflow-lab6 get pods
sleep 40; k -n labflow-lab6 get pods
k -n labflow-lab6 describe pod "$POD"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau <code>db-down</code>, đúng Pod đó thành READY 0/1, RESTARTS không đổi; sau <code>db-up</code> trở lại 1/1. Sau <code>treo</code>, RESTARTS của nó tăng 1; trong khoảng 40 giây khởi động lại nó vẫn là 0/1. <strong>Đạt khi:</strong> bạn thấy một kiểu phản ứng không khởi động lại và một kiểu có.</p></div>
<p><strong>Bước 5 — giờ cao điểm.</strong> Mở cửa sổ thứ hai (nhớ định nghĩa lại hàm <code>k</code>) để canh HPA.</p>
<pre><code class="language-bash"># cửa sổ 2
k -n labflow-lab6 get hpa labflow-api --watch
# cửa sổ 1
k -n labflow-lab6 scale deployment tao-tai --replicas=1
k -n labflow-lab6 top pods
# sau vài phút
k -n labflow-lab6 scale deployment tao-tai --replicas=0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cột TARGETS tăng, rồi REPLICAS tăng, không quá 8; Pod mới cần hơn 40 giây mới Ready nên sức chứa không tăng ngay. Sau khi xoá tải, số Pod giảm chậm (cửa sổ ổn định 300 giây, mỗi phút bớt tối đa 1). Nếu TARGETS không vượt 60%, tăng số bản <code>tao-tai</code> bằng <code>scale</code>. <strong>Đạt khi:</strong> bạn ghi được số Pod lớn nhất và mốc giờ nó đạt.</p></div>
<p><strong>Bước 6 — drain một worker</strong> trong khi khách vẫn gọi. Cửa sổ thứ hai chạy vòng gọi, cửa sổ đầu drain. Nếu cụm còn Pod trần (không controller nào quản) của bài khác, drain sẽ đòi <code>--force</code>: dọn chúng trước.</p>
<pre><code class="language-bash"># cửa sổ 2: khách gọi liên tục (Pod khach ở node control-plane)
k -n labflow-lab6 exec khach -- sh -c 'while true; do wget -q -T 3 -O /dev/null http://labflow-api/livez || echo "LOI $(date)"; sleep 1; done'
# cửa sổ 1
NODE=$(k -n labflow-lab6 get pods -l app=labflow-api -o jsonpath='{.items[0].spec.nodeName}')
k drain "$NODE" --ignore-daemonsets --delete-emptydir-data --timeout=300s
k get nodes
k uncordon "$NODE"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh drain có lúc báo chưa đuổi được vì phạm ngân sách rồi tự thử lại; nó chờ Pod bù Ready mới đuổi Pod kế; cuối cùng báo node đã drain. Node đó mang trạng thái SchedulingDisabled cho tới khi <code>uncordon</code> (mở lại nhận Pod). <strong>Đạt khi:</strong> drain xong, vòng gọi không in dòng <code>LOI</code> nào; nếu có, ghi lại thời điểm, tìm nguyên nhân rồi diễn tập lại trước khi chấm.</p></div>
<p><strong>Bước 7 — xoá Pod khi đang xuất tệp.</strong> Lệnh xoá mọi Pod API, nên dịch vụ sẽ ngưng trong lúc Pod mới khởi động. Đó là cố ý: <code>delete</code> không hỏi PDB.</p>
<pre><code class="language-bash">k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 exec khach -- wget -qO- -T 40 "http://labflow-api/export?ms=20000" &amp;
sleep 3
k -n labflow-lab6 delete pod -l app=labflow-api --wait=false
k -n labflow-lab6 get pods
wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khoảng 20 giây vẫn nhận được chữ <code>export xong</code> dù Pod đã bị xoá giữa chừng; trong khi đó các Pod mới chưa Ready. <strong>Đạt khi:</strong> câu trả lời về đủ.</p></div>
<p><strong>Làm cho nó đứt.</strong> Đừng dùng <code>starter/server.mjs</code> cho việc này: nó không có handler, mà trong Pod Node là PID 1, nên SIGTERM bị bỏ qua và export 20 giây vẫn xong trước SIGKILL ở giây 40. Hãy dùng <code>bay/server.mjs</code> (mục 5), bản gọi <code>process.exit(0)</code> ngay khi nhận SIGTERM. Cùng manifest trong <code>myfix</code> (preStop 5 giây, ân hạn 40 giây), chỉ khác mã:</p>
<table><thead><tr><th><code>server.mjs</code></th><th>SIGTERM tới ở giây 5 sau lệnh xoá</th><th>Export 20 giây</th></tr></thead><tbody>
<tr><td><code>starter</code> (không handler, PID 1)</td><td>Bị bỏ qua, tiến trình chạy tiếp</td><td>Về đủ</td></tr>
<tr><td><code>bay</code> (<code>process.exit(0)</code>)</td><td>Thoát ngay</td><td>Bị cắt</td></tr>
<tr><td>Bản bạn đã sửa</td><td>Đóng cổng, làm nốt request</td><td>Về đủ</td></tr>
</tbody></table>
<p>Lệnh đầu cất bản đã sửa, ba lệnh cuối trả nó lại. Mỗi lần <code>rollout status</code> có thể mất vài phút vì mỗi Pod khởi động 40 giây.</p>
<pre><code class="language-bash">mkdir -p tmp
cp chay/k8s-6-5-lab/myfix/server.mjs tmp/server.fixed.mjs   # cất bản đã sửa
cp chay/k8s-6-5-lab/bay/server.mjs chay/k8s-6-5-lab/myfix/server.mjs
k apply -k chay/k8s-6-5-lab/myfix
k -n labflow-lab6 rollout status deployment/labflow-api
k -n labflow-lab6 exec khach -- wget -qO- -T 40 "http://labflow-api/export?ms=20000" &amp;
sleep 3
k -n labflow-lab6 delete pod -l app=labflow-api --wait=false
k -n labflow-lab6 get pods
wait
# trả lại bản đã sửa
cp tmp/server.fixed.mjs chay/k8s-6-5-lab/myfix/server.mjs
k apply -k chay/k8s-6-5-lab/myfix
k -n labflow-lab6 rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> khoảng 8 giây sau khi gửi request (3 giây chờ + 5 giây preStop), <code>wget</code> báo lỗi và không có chữ <code>export xong</code>. <strong>Đạt khi:</strong> export bị đứt với bản <code>bay</code>, và sau ba lệnh cuối thì rollout của bản đã sửa thành công.</p></div>
<pre><code class="language-bash">k delete namespace labflow-lab6</code></pre>
<h3>10. “Nếu… thì sao?”, kẻ xấu, và cuongthai.com</h3>
<p><strong>Nếu HPA thu về còn 3 đúng lúc drain?</strong> Vẫn đuổi được 1 vì PDB dùng <code>maxUnavailable: 1</code>, đi theo số bản sao. Nếu viết <code>minAvailable: 3</code> thì drain kẹt đúng lúc vắng khách.</p>
<p><strong>Nếu bản mới không bao giờ Ready?</strong> Với <code>maxUnavailable: 0</code>, rollout (đợt cập nhật dần) đứng lại, Pod cũ vẫn phục vụ. Nó không tự quay lui: bạn chạy <code>rollout undo</code> hoặc sửa trong Git.</p>
<p><strong>Nếu cơ sở dữ liệu chung chết hẳn?</strong> Cả 3 Pod rời Service, khách nhận lỗi từ cửa vào. Không restart vô ích, nhưng cũng không có phép màu: bạn cần cảnh báo.</p>
<p><strong>Góc kẻ xấu.</strong> <code>/report</code> và <code>/export</code> là đường đắt: kẻ phá gọi liên tục thì HPA hăng hái thêm Pod, và trên cloud là thêm tiền. <code>maxReplicas</code> là trần thiệt hại, không phải thuốc chữa; cần thêm giới hạn tần suất ở cửa vào và xác thực. <code>/_lab/treo</code> mà lọt ra Internet là nút tắt dịch vụ cho người lạ: xoá khỏi bản thật.</p>
<p><strong>Với cuongthai.com</strong> (Docker Compose trên một VPS): đừng dựng cụm chỉ để có HPA — một máy thì thêm bản sao không thêm CPU. Việc mang về được ngay: phần đón SIGTERM của Trạm 3, đặt trần bộ nhớ cho container, và giữ smoke-test (gọi thử route cốt lõi sau deploy). Đáng nghĩ tới Kubernetes khi đã cần nhiều máy và phải bảo trì từng máy mà không tắt dịch vụ.</p>
<table><thead><tr><th>Sự cố thật</th><th>Cơ chế chương 6 giúp được</th><th>Không giúp được</th></tr></thead><tbody>
<tr><td>18/08/2026: ảnh backend sai, khởi động lại vô tận, 502 khoảng bảy phút</td><td>Rolling update <code>maxUnavailable: 0</code> + readiness: Pod mới không Ready thì Pod cũ còn đó</td><td>Không sửa được ảnh hỏng; vẫn cần chốt kiểm trước khi đẩy</td></tr>
<tr><td>02/07/2026: bản dựng dở thiếu route, trả 404</td><td>Không</td><td><code>/readyz</code> vẫn trả 200; smoke-test mới bắt được</td></tr>
<tr><td>06/07/2026: hai lượt deploy đua nhau, container chết mã 137</td><td>Controller giữ đủ số Pod theo một trạng thái mong muốn</td><td>Sự cố được ghi nhận là do hai lượt đua nhau khi tạo lại container, nên đặt limit không phải cách chữa; hai pipeline cùng ghi vẫn đè nhau</td></tr>
<tr><td>18/08/2026: <code>no space left on device</code> khi build</td><td>Không phải việc của probe hay HPA</td><td>Build vẫn phải làm ngoài máy phục vụ và dọn đĩa</td></tr>
</tbody></table>
<h3>🛠 Mốc dự án 6 — đề tài của bạn biết tự báo ốm, xin đúng suất và tắt tử tế</h3>
<p>Lấy đề tài đã chốt ở Mốc 0 và kho mã sau Mốc 5. Nộp:</p>
<ol><li>Trong <code>k8s/base/</code>: probe và <code>resources</code> cho mọi workload (khối lượng công việc: Deployment, StatefulSet); HPA và PDB cho API; preStop và ân hạn.</li><li>Mã API đón SIGTERM, qua được bốn phép thử (đổi đường <code>/export</code> thành một việc chậm của đề tài).</li><li><code>docs/mile-6.md</code>: bảng “số nào — đo bằng gì — chọn bao nhiêu” (thời gian khởi động, bộ nhớ, CPU, request dài nhất), phép tính sức chứa, và kết quả một lần drain.</li></ol>
<table><thead><tr><th>Đề tài</th><th>Lúc nào đông (HPA)</th><th>Việc dở không được cắt (tắt êm)</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>mở đăng ký phòng lab</td><td>ghi lượt đặt, xuất phiếu mượn</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td>giờ mở lịch mới</td><td>giữ chỗ đang xác nhận</td></tr>
<tr><td>ShopFlow</td><td>giờ giảm giá</td><td>tạo đơn, worker xử lý đơn</td></tr>
<tr><td>LMS mini</td><td>sát hạn nộp bài</td><td>tải tệp lên, chấm bài</td></tr>
<tr><td>IoT</td><td>nhiều thiết bị gửi dồn</td><td>lô số đo đang ghi</td></tr>
<tr><td>Đề tài tự chọn</td><td>bạn tự nêu</td><td>bạn tự nêu</td></tr>
</tbody></table>
<p>Cửa kiểm chung <code>04-moc6.mjs</code> nhận một thư mục kustomize bất kỳ. Nó chỉ nhận preStop kiểu <code>sleep</code>, đọc hạn xả từ biến <code>DRAIN_TIMEOUT_MS</code>, và không biết số bạn chọn có hợp với app không.</p>
<pre><code class="language-javascript">import { build, find, envOf, allowedDisruptions, selects } from './kz.mjs';

const docs = build(process.argv[2]);
const of = (kind) =&gt; docs.filter((d) =&gt; d.kind === kind);
const workloads = docs.filter((d) =&gt; d.kind === 'Deployment' || d.kind === 'StatefulSet');
let bad = 0;
const check = (w, ok, text) =&gt; {
  if (!ok) bad++;
  console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + w.metadata.name + ': ' + text);
};
const ask = (p) =&gt; p &amp;&amp; JSON.stringify(p.httpGet ?? p.tcpSocket ?? p.exec ?? p.grpc);

for (const w of workloads) {
  const pod = w.spec.template.spec;
  const served = of('Service').some((s) =&gt; s.spec.selector &amp;&amp; selects(s.spec.selector, w));
  const hpa = of('HorizontalPodAutoscaler').find((h) =&gt; h.spec.scaleTargetRef.name === w.metadata.name);
  const pdb = of('PodDisruptionBudget').find((p) =&gt; selects(p.spec.selector, w));
  check(w, pod.containers.every((c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources.requests.memory
    &amp;&amp; c.resources.limits?.memory), 'request CPU + bộ nhớ, limit bộ nhớ');
  if (served) check(w, pod.containers.some((c) =&gt; c.readinessProbe), 'đứng sau Service thì có readinessProbe');
  if (pod.containers.some((c) =&gt; c.livenessProbe)) {
    check(w, pod.containers.every((c) =&gt; !c.livenessProbe || ask(c.livenessProbe) !== ask(c.readinessProbe)),
      'liveness không chép y câu hỏi của readiness');
  }
  if (hpa) check(w, w.spec.replicas === undefined, 'có HPA thì không ghi replicas');
  if (pdb) {
    const count = hpa ? hpa.spec.minReplicas ?? 1 : w.spec.replicas ?? 1;
    check(w, allowedDisruptions(pdb.spec, count).allowed &gt;= 1, 'PDB còn chừa ít nhất 1 Pod cho drain');
  }
  if (served &amp;&amp; w.kind === 'Deployment') {
    const preStop = Math.max(...pod.containers.map((c) =&gt; c.lifecycle?.preStop?.sleep?.seconds ?? 0));
    const drain = Math.max(...pod.containers.map((c) =&gt; Number(envOf(c, 'DRAIN_TIMEOUT_MS') ?? 0) / 1000));
    check(w, preStop &gt; 0 &amp;&amp; (pod.terminationGracePeriodSeconds ?? 30) &gt;= preStop + drain + 5,
      'có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s');
  }
}
console.log(workloads.length + ' workload, ' + bad + ' chỗ hỏng');
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-6-5-lab/04-moc6.mjs chay/k8s-6-5-lab/starter
node chay/k8s-6-5-lab/04-moc6.mjs chay/k8s-6-5-lab/solution</code></pre>
<p>Ví dụ thật trên bộ khởi đầu và trên lời giải (chưa mở lời giải thì thay <code>solution</code> bằng <code>myfix</code>):</p>
<div class="out">HỎNG labflow-api: request CPU + bộ nhớ, limit bộ nhớ
HỎNG labflow-api: đứng sau Service thì có readinessProbe
ĐẠT  labflow-api: liveness không chép y câu hỏi của readiness
HỎNG labflow-api: có HPA thì không ghi replicas
HỎNG labflow-api: PDB còn chừa ít nhất 1 Pod cho drain
HỎNG labflow-api: có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s
HỎNG labflow-worker: request CPU + bộ nhớ, limit bộ nhớ
2 workload, 6 chỗ hỏng</div>
<div class="out">ĐẠT  labflow-api: request CPU + bộ nhớ, limit bộ nhớ
ĐẠT  labflow-api: đứng sau Service thì có readinessProbe
ĐẠT  labflow-api: liveness không chép y câu hỏi của readiness
ĐẠT  labflow-api: có HPA thì không ghi replicas
ĐẠT  labflow-api: PDB còn chừa ít nhất 1 Pod cho drain
ĐẠT  labflow-api: có preStop sleep, ân hạn đủ cho preStop + hạn xả + 5s
ĐẠT  labflow-worker: request CPU + bộ nhớ, limit bộ nhớ
2 workload, 0 chỗ hỏng</div>
<p><strong>Đạt khi:</strong> cửa kiểm in <code>0 chỗ hỏng</code> trên đề tài của bạn, và mọi con số trong YAML đều có một dòng giải thích trong <code>docs/mile-6.md</code>. Chưa dựng được cụm thì nộp phần mô phỏng và ghi rõ “chưa kiểm trên cụm”.</p>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm cho <code>01-cham.mjs</code> luật H11: <code>maxReplicas</code> cộng <code>maxSurge</code> vẫn đủ chỗ (lúc rollout cần thêm Pod).</li><li>Thêm cho worker phần đón SIGTERM: thôi lấy việc mới, làm nốt việc đang giữ.</li><li>Trong mô phỏng, giả sử một node chết: số Pod còn lại gánh nổi tải cao điểm không?</li><li>Học cách tạo tải có kiểm soát ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> rồi đo request CPU thay vì đoán.</li></ul>
<h3>Ở công ty làm thế nào</h3>
<p>Probe, resources, HPA, PDB nằm trong Git và được review như mã; người review hỏi “số này đo ở đâu”. CI chạy cửa kiểm trên bản dựng cuối của từng overlay (lớp cấu hình theo môi trường). dev, staging, prod tách namespace hoặc cụm; lập trình viên thường chỉ đọc production; thay đổi đi qua CI hoặc GitOps (cụm tự đồng bộ theo Git, bài 7.2). Có cảnh báo cho số lần khởi động lại tăng, HPA kẹt ở trần, PDB cho phép 0 lần đuổi. Có runbook (sổ tay xử lý) cho CrashLoopBackOff và OOMKilled (bị giết vì hết bộ nhớ). Nâng cấp cụm theo lịch vì mỗi bản minor chỉ được vá khoảng một năm, và drain thử trên staging trước. Chi phí được theo dõi theo namespace, phần request xin thừa là chỗ nhìn đầu tiên.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Pod CrashLoopBackOff ngay sau deploy, bạn làm gì?”</strong> Mẫu: “describe xem events, logs --previous, xem mã thoát; nếu có Unhealthy và Killing thì so thời gian khởi động với cửa sổ probe.” Đào sâu: vì sao khoảng chờ dài dần? Back-off 10, 20, 40 giây, trần 300 giây. Lỗi hay gặp: xoá Pod mãi mà không đọc events.</p>
<p><strong>1–2 năm — “Khai HPA rồi mà không scale, kiểm gì?”</strong> Mẫu: “TARGETS có số không, metrics-server khoẻ không, container có CPU request không, đã chạm maxReplicas chưa.” Đào sâu: vì sao cần request? Phần trăm tính trên request. Lỗi hay gặp: nói phần trăm của limit.</p>
<p><strong>1–2 năm — “Deploy không downtime cần những gì?”</strong> Mẫu: “Nhiều bản sao, readiness đúng, maxUnavailable 0, app đón SIGTERM, preStop, ân hạn đủ.” Đào sâu: vì sao đã đón SIGTERM mà vẫn rơi request? Bảng định tuyến cập nhật song song, không chờ app. Lỗi hay gặp: chỉ trả lời “dùng rolling update”.</p>
<p><strong>3+ năm — “Nâng cấp node mà drain đứng mãi, xử lý?”</strong> Mẫu: “Xem PDB nào cho phép 0, vì sao: thiếu bản sao, Pod hỏng, hay PDB quá chặt. Sửa nguyên nhân; không dùng --disable-eviction cho nhanh.” Đào sâu: PDB có chặn node chết không? Không, nó chỉ xét gián đoạn tự nguyện đi qua Eviction. Lỗi hay gặp: xoá PDB rồi quên tạo lại.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chép <code>starter</code> thành <code>solution</code> rồi ghi đè các tệp dưới. <code>kustomization.yaml</code> và <code>namespace.yaml</code> giữ nguyên.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 40
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: labflow-api }
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: BOOT_MS, value: "40000" }
            - { name: DRAIN_TIMEOUT_MS, value: "25000" }
            - { name: NODE_OPTIONS, value: "--max-old-space-size=288" }
          ports:
            - { name: http, containerPort: 3000 }
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { memory: 384Mi }
          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 20
          livenessProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 10
            timeoutSeconds: 2
            failureThreshold: 3
            terminationGracePeriodSeconds: 10
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
            timeoutSeconds: 2
            failureThreshold: 2
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-worker }
  template:
    metadata:
      labels: { app: labflow-worker }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "-e", "setInterval(() =&gt; {}, 1000)"]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 192Mi }</code></pre>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - { type: Pods, value: 1, periodSeconds: 60 }</code></pre>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: labflow-api }</code></pre>
<pre><code class="language-javascript">import http from 'node:http';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
let dbUp = true;
let draining = false;
const DRAIN_TIMEOUT_MS = Number(process.env.DRAIN_TIMEOUT_MS ?? 25000);

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const send = (code, text) =&gt; {
    res.statusCode = code;
    if (draining) res.setHeader('connection', 'close');
    res.end(text + '&#92;n');
  };
  if (url.pathname === '/livez') return send(200, 'alive');
  if (url.pathname === '/readyz') return dbUp &amp;&amp; !draining ? send(200, 'ready') : send(503, 'not ready');
  if (url.pathname === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (url.pathname === '/_lab/db-up') { dbUp = true; return send(200, 'db up'); }
  if (url.pathname === '/_lab/treo') { send(200, 'treo'); setTimeout(() =&gt; { for (;;); }, 50); return; }
  if (url.pathname === '/export') {
    await sleep(Math.min(Number(url.searchParams.get('ms') ?? 20000), 60000));
    return send(200, 'export xong');
  }
  if (url.pathname === '/report') {
    let value = 'labflow';
    for (let i = 0; i &lt; 12000; i++) value = createHash('sha256').update(value).digest('hex');
    return send(200, value.slice(0, 12));
  }
  send(404, 'not found');
});

process.on('SIGTERM', () =&gt; {
  if (draining) return;
  draining = true;
  console.log('SIGTERM: thôi nhận kết nối mới, làm nốt request dở');
  setTimeout(() =&gt; process.exit(1), DRAIN_TIMEOUT_MS).unref();
  if (!server.listening) process.exit(0);
  server.close(() =&gt; process.exit(0));
});

setTimeout(() =&gt; server.listen(PORT, HOST, () =&gt; console.log('nghe cổng ' + PORT)), BOOT_MS);</code></pre>
<p>Hai chỗ dễ thắc mắc. Một: <code>terminationGracePeriodSeconds: 10</code> nằm riêng trong liveness, vì app treo không đón được SIGTERM; không có nó, kubelet chờ tới hết 40 giây ân hạn của Pod. preStop 5 giây nằm trong 10 giây đó. Hai: không đặt CPU limit, theo lý do ở bài 6.2 (vượt trần CPU thì bị bóp chậm).</p>
<p><strong>Phép tính sức chứa.</strong> Theo <code>cum.yaml</code>: worker-1 còn 2000 − 600 = 1400m CPU, chứa 5 Pod API (1250m); worker-2 còn 2000 − 500 = 1500m, chứa 6 Pod. Tổng 11, và worker (100m) nhét vào 150m còn thừa của worker-1; Pod thứ 12 không còn chỗ. CPU hết trước bộ nhớ. Tải đỉnh giả định cần 1200 / (250 × 60%) = 8 Pod. Chọn 8 nghĩa là chừa chỗ cho <code>maxSurge</code>, nhưng <em>không còn dư</em> nếu tải cao hơn giả định. Mất một node lúc đỉnh thì node còn lại không chứa đủ 8 Pod: đó là rủi ro phải ghi ra.</p>
<p>Đường đi khi một Pod bị xoá theo lời giải:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Giây 0</span><span class="lz-t">Xoá Pod</span><span class="lz-d">Song song: endpoint bị đánh dấu không sẵn sàng; preStop ngủ 5 giây.</span></div><div class="lz-step"><span class="lz-k">Giây 5</span><span class="lz-t">SIGTERM</span><span class="lz-d">App đóng cổng, làm nốt request.</span></div><div class="lz-step"><span class="lz-k">Muộn nhất giây 30</span><span class="lz-t">App tự thoát</span><span class="lz-d">Xong sớm thì mã 0; còn kẹt thì hạn xả 25 giây ép mã 1.</span></div><div class="lz-step"><span class="lz-k">Giây 40</span><span class="lz-t">Chốt cuối</span><span class="lz-d">Nếu tiến trình vẫn còn thì SIGKILL.</span></div></div>
<pre><code class="language-bash">node chay/k8s-6-5-lab/01-cham.mjs chay/k8s-6-5-lab/solution
node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/solution
node chay/k8s-6-5-lab/03-tat-em.mjs chay/k8s-6-5-lab/solution</code></pre>
<div class="out">kubectl kustomize solution: Namespace/labflow-lab6, ConfigMap/labflow-api-code, Service/labflow-api, Deployment/labflow-api, Deployment/labflow-worker, PodDisruptionBudget/labflow-api, HorizontalPodAutoscaler/labflow-api
ĐẠT  H1  startupProbe rộng ít nhất 2 lần thời gian khởi động
ĐẠT  H2  liveness hỏi /livez, không hỏi phụ thuộc
ĐẠT  H3  readiness hỏi /readyz
ĐẠT  H4  mọi container có request CPU, bộ nhớ và limit bộ nhớ
ĐẠT  H5  trần heap V8 không quá 75% limit bộ nhớ
ĐẠT  H6  HPA đúng đích, theo CPU, min &gt;= 3, đỉnh vẫn đủ chỗ
ĐẠT  H7  Deployment có HPA thì không ghi replicas
ĐẠT  H8  PDB: ở min bản sao được đuổi ít nhất 1, vẫn giữ ít nhất 1
ĐẠT  H9  PDB cho đuổi Pod đang hỏng (AlwaysAllow)
ĐẠT  H10 ân hạn &gt;= preStop + hạn xả + 5, hạn xả &gt;= request dài nhất
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Probes, HPA, Eviction, Disruptions
ỔN  1. Khởi động lạnh 40s
    sống; chỉ nhận khách sau khi readiness đạt
ỔN  2. Mất CSDL 60s
    không khởi động lại; Pod rời Service sau khoảng 10s rồi tự quay lại
ỔN  3. Một Pod bị treo (event loop kẹt)
    readiness ngắt khách sau khoảng 10s; liveness phát hiện sau khoảng 30s, giết sau thêm tối đa 10s
ỔN  4. Giờ mở đăng ký: tổng tải 150m -&gt; 1200m CPU
    HPA: 3 -&gt; 8 Pod, mỗi Pod 150m = 60% request
ỔN  5. Node cạn bộ nhớ
    labflow-api=Burstable (request 256Mi), labflow-worker=Burstable (request 128Mi)
ỔN  6. Drain node để vá (lúc vắng, 3 Pod)
    cần khoẻ 2/3, được đuổi 1: đi từng đợt, chờ Pod bù Ready
ỔN  7. Xoá Pod khi đang xuất tệp 20s
    preStop 5s + request &lt;= ân hạn 40s (app phải tự đón SIGTERM, kiểm ở 03)
SỰ CỐ CÒN HỞ: 0/7</div>
<p>Bốn phép thử tắt êm trên lời giải (đo trên máy soạn, một lần chạy):</p>
<div class="out">server.mjs của thư mục solution (server thật, cổng 19930)
ĐẠT  T1  request đang dở vẫn nhận đủ câu trả lời | thấy: HTTP 200, Connection: close
ĐẠT  T2  tiến trình tự thoát mã 0 sau SIGTERM | thấy: mã 0
ĐẠT  T3  câu trả lời lúc đang tắt mang Connection: close | thấy: HTTP 200, Connection: close
ĐẠT  T4  request kẹt: tự thoát mã 1 đúng hạn xả 3s | thấy: mã 1 sau 3.0s
TẮT ÊM: 4/4</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cửa kiểm xanh 10/10 là đã an toàn.</strong> Đổi <code>maxReplicas</code> thành 4 rồi chạy lại: <code>01-cham.mjs</code> vẫn 10/10, nhưng <code>02-pha-thu.mjs</code> báo HỞ ở sự cố 4, vì mỗi Pod chạy 120% request, kẹt ở trần. Cửa kiểm chỉ hỏi những gì người viết nó nghĩ ra. Cách tránh: kèm thử tải và cảnh báo “HPA đang ở maxReplicas”.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá dòng <code>replicas</code> trên một Deployment đang chạy rồi apply.</strong> Với <code>kubectl apply</code> kiểu client-side, trường bị bỏ có thể về mặc định 1, và bạn tụt còn một Pod giữa giờ làm việc. Tài liệu HPA có mục chuyển đổi: trước hết chạy <code>kubectl apply edit-last-applied deployment/labflow-api -n labflow-lab6</code>, xoá <code>spec.replicas</code> trong đó, rồi mới xoá trong Git.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Làm trên một bản chép mới của <code>starter</code> tên <code>thu</code>. Chỉ thêm <code>startupProbe</code> vào container <code>api</code> trong <code>thu/api.yaml</code>: <code>httpGet /livez</code>, <code>periodSeconds: 5</code>, <code>failureThreshold: 20</code>. Đoán dòng 1 sẽ đổi thế nào, rồi chạy <code>node chay/k8s-6-5-lab/02-pha-thu.mjs chay/k8s-6-5-lab/thu</code>. Sau đó thêm <code>readinessProbe</code> là <code>httpGet /readyz</code> và chạy lại. Hai khối đặt ngang hàng với <code>livenessProbe</code> (giữ nguyên liveness):<pre><code class="language-yaml">          startupProbe:
            httpGet: { path: /livez, port: http }
            periodSeconds: 5
            failureThreshold: 20
          # thêm ở lượt chạy thứ hai
          readinessProbe:
            httpGet: { path: /readyz, port: http }</code></pre>Đừng bỏ hai con số của startup: mặc định là 10 giây × 3 lần, lần hỏi cuối rơi vào giây 20 trong khi app cần 40 giây mới nghe cổng, nên dòng 1 vẫn báo “bị giết trước khi nghe cổng”. Với 5 × 20, lần hỏi cuối ở giây 95.</li><li>Trên bản đã đạt (<code>myfix</code>), đổi <code>maxReplicas</code> thành 12 trong <code>hpa.yaml</code>, chạy <code>01-cham.mjs</code>, giải thích H6 bằng phép cộng request.</li><li>Trả <code>maxReplicas</code> về 8, đổi <code>minReplicas</code> thành 1, chạy cả <code>01-cham.mjs</code> và <code>02-pha-thu.mjs</code>.</li><li>Trong <code>myfix/server.mjs</code>, xoá dòng đặt header <code>connection</code> rồi chạy <code>03-tat-em.mjs</code>.</li></ol><p><strong>Đạt khi:</strong> bước 1: chỉ có startup thì dòng 1 vẫn HỞ (“bị coi là Ready khi chưa nghe cổng”), thêm readiness thì dòng 1 và 3 thành ỔN còn dòng 2 vẫn HỞ; bước 2 in <code>ĐIỂM CỬA KIỂM: 9/10</code> với H6 HỎNG; bước 3 thấy H6, H8 HỎNG và dòng “không giữ lại Pod nào”; bước 4 thấy T1 vẫn ĐẠT nhưng T2 và T3 HỎNG; trả lại như cũ thì mọi thứ xanh.</p></div>
<p>Giải thích bước 4: không có <code>Connection: close</code>, client giữ kết nối keep-alive (kết nối dùng lại cho nhiều request) sau khi nhận câu trả lời. Kết nối đó còn mở thì <code>server.close()</code> chưa gọi lại. Node mặc định giữ kết nối rảnh 5 giây (<code>keepAliveTimeout</code>; Node 26.8.1 trên máy soạn còn cộng 1 giây đệm), dài hơn hạn xả 3 giây của phép thử, nên hạn xả nổ trước và app thoát mã 1.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Probe (phép thăm dò)</span><span class="v">Câu hỏi kubelet hỏi container theo chu kỳ.</span></div><div class="kv"><span class="k">Request / limit (suất đăng ký / trần)</span><span class="v">Số để xếp chỗ và số bị cưỡng chế khi chạy.</span></div><div class="kv"><span class="k">HPA (tự co giãn số bản sao)</span><span class="v">Đổi số Pod theo chỉ số đo được.</span></div><div class="kv"><span class="k">PDB (ngân sách gián đoạn)</span><span class="v">Giới hạn số Pod được đuổi tự nguyện cùng lúc.</span></div><div class="kv"><span class="k">Drain (rút cạn node)</span><span class="v">Cấm xếp thêm rồi đuổi Pod khỏi node để bảo trì.</span></div><div class="kv"><span class="k">Graceful shutdown (tắt êm)</span><span class="v">Làm nốt việc dở trước khi thoát.</span></div><div class="kv"><span class="k">Grace period (thời gian ân hạn)</span><span class="v">Tổng thời gian được tắt trước khi bị SIGKILL.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>App khởi động lâu phải được startupProbe che, không thì liveness giết nó mãi.</li><li>Liveness chỉ hỏi thứ mà khởi động lại chữa được; phụ thuộc thuộc về readiness.</li><li>Không có CPU request thì HPA theo phần trăm không tính được gì.</li><li>PDB quá chặt không làm dịch vụ an toàn hơn, nó làm bảo trì đứng lại.</li><li>Tắt êm cần cả preStop, mã đón SIGTERM và ân hạn đủ dài.</li><li>Cửa kiểm xanh chưa phải bằng chứng; phá thử mới là bằng chứng.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle — kubernetes.io</span><span class="lc-sub">Probe, CrashLoopBackOff và trình tự tắt Pod: tra khi Trạm 4 cho kết quả khác bạn đoán.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Đơn vị, request, limit và cách chúng được cưỡng chế.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling</span><span class="lc-sub">Công thức, dung sai, behavior và mục chuyển Deployment sang tự co giãn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Disruptions — kubernetes.io</span><span class="lc-sub">PDB bảo vệ được gì và không bảo vệ được gì.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục bài kể sự cố thật; đọc để tự bổ sung thêm dòng phá thử cho đề tài của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "k8s-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về probe, request và limit, OOM, HPA, tắt êm và PodDisruptionBudget.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Chapter 6 Quiz</span>
<h2>A healthy workload needs the right question, the right numbers and a calm way to stop</h2>
<p class="lead">Eight situations on probes (periodic health checks), requests and limits, the HPA (automatic Pod count) and safe shutdown, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Lesson 7.1 — Helm charts</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. Pen and paper are welcome. For each question ask three things: <em>who acts</em> (kubelet, scheduler or a controller), <em>which number it reads</em>, and <em>what it does when that number is crossed</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can say what each of the startup, liveness and readiness probes does when it fails, and work out after how many seconds.</li>
<li>I can read a Pod stuck in Pending and show with a sum why no node (machine in the cluster) fits it.</li>
<li>I can tell apart different causes of a restart from the reason, the events and the previous log.</li>
<li>I can compute by hand how many Pods an HPA will ask for, and list what to check when its target shows unknown.</li>
<li>I can draw the timeline from deleting a Pod to the forced kill, with every clock on it.</li>
<li>I can read a PDB (Pod disruption budget) and say whether a drain (emptying a node) will pass or hang.</li>
</ul>

<h3>Chapter 6 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 6.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Probes</a></span><span class="lz-d">Is it started, alive, ready? Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Requests and limits</a></span><span class="lz-d">Placing Pods, QoS (service class), exit codes. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Horizontal Pod Autoscaler</a></span><span class="lz-d">Measure, compute, change the replica count. Questions 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Disruption budgets and shutdown</a></span><span class="lz-d">Signals, the grace period, drain. Questions 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-5-lab">Lab 6 and project milestone 6</a></span><span class="lz-d">Put all four together, break it, repair it.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">The front door and the state store: they keep your manifests and answer eviction (removal) requests, where the budget is checked.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Chooses a node for each new Pod.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers and metrics-server</span><span class="lz-v">metrics-server collects usage; controllers (loops that make reality match the declaration) change replica counts and address lists.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">The node agent runs the probes, restarts containers and sends the stop signal.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy and CoreDNS</span><span class="lz-v">kube-proxy steers new connections to the listed Pods; CoreDNS only resolves names.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “exit code 137, so it ran out of memory”.</strong> 137 only says the process received SIGKILL (a forced kill). It does not say who sent it or why. Read the reason in Last State, the events and the previous log before you change any number.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server) with 6 GB of RAM. An HPA there would only split the same machine, and a disruption budget has no second node to move Pods to. Handling the stop signal properly and setting memory ceilings are worth doing today. On 18/08/2026 a bad backend image restarted endlessly and the API returned 502 for about seven minutes. On Kubernetes, a readiness probe with a rolling update using <code>maxUnavailable: 0</code> would keep the old Pods serving; this is worth the cost once you run several copies and machines.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Review probes, restarts and termination (questions 1–2 and 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Resource Management</span><span class="lc-sub">Review requests, limits and scheduling (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Horizontal Pod Autoscaling</span><span class="lc-sub">Review the formula and replica ownership (questions 5–6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Disruptions</span><span class="lc-sub">Review budgets and drain (question 8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra Chương 6</span>
<h2>App khoẻ trên cụm cần đúng câu hỏi thăm, đúng con số và cách dừng cho tử tế</h2>
<p class="lead">Tám tình huống về probe (phép thăm dò sức khoẻ theo chu kỳ), request và limit (suất xin giữ chỗ và mức trần), HPA (bộ tự đổi số Pod) và tắt an toàn, theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Bài 7.1 — Helm chart</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Được dùng giấy bút. Mỗi câu hãy tự hỏi ba điều: <em>ai là người ra tay</em> (kubelet, scheduler hay một controller), <em>nó đọc con số nào</em>, và <em>vượt con số đó thì nó làm gì</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được probe startup (khởi động), liveness (còn sống) và readiness (sẵn sàng) hỏng thì chuyện gì xảy ra, và nhẩm được sau bao nhiêu giây.</li>
<li>Tôi đọc được một Pod đứng Pending (chờ xếp chỗ) và chứng minh bằng phép cộng vì sao không node (máy của cụm) nào nhận nó.</li>
<li>Tôi phân biệt được các nguyên nhân khởi động lại bằng reason (lý do), events (sổ sự kiện) và log của lần chạy trước.</li>
<li>Tôi tính tay được HPA sẽ đòi mấy Pod, và kể được cần kiểm gì khi mục tiêu của nó hiện unknown (không rõ).</li>
<li>Tôi vẽ được dòng thời gian từ lúc xoá Pod tới lúc bị giết cưỡng bức, đủ mọi đồng hồ trên đó.</li>
<li>Tôi đọc được một PDB (ngân sách gián đoạn Pod) và đoán drain (rút cạn node để bảo trì) sẽ qua hay kẹt.</li>
</ul>

<h3>Mạch kiến thức Chương 6</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 6.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Probe</a></span><span class="lz-d">Khởi động xong chưa, còn sống không, nhận khách được chưa? Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Request và limit</a></span><span class="lz-d">Xếp chỗ, QoS (hạng phục vụ), mã thoát. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Horizontal Pod Autoscaler</a></span><span class="lz-d">Đo, tính, đổi số replicas (bản sao Pod). Câu 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Ngân sách gián đoạn và tắt êm</a></span><span class="lz-d">Tín hiệu, thời gian ân hạn, drain. Câu 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-5-lab">Lab 6 và Mốc dự án 6</a></span><span class="lz-d">Ghép cả bốn, phá thử, sửa.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Cửa nhận lệnh và kho trạng thái: giữ manifest của bạn, trả lời yêu cầu eviction (xin đuổi Pod), nơi ngân sách được kiểm.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Bộ xếp chỗ: chọn node cho mỗi Pod mới.</span></div>
<div class="lz-layer"><span class="lz-k">Controller và metrics-server</span><span class="lz-v">metrics-server gom số đo mức dùng; controller (vòng làm cho thực tế khớp khai báo) đổi số bản sao và danh sách địa chỉ.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Tác nhân trên node: chạy probe, khởi động lại container, gửi tín hiệu dừng.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy và CoreDNS</span><span class="lz-v">kube-proxy dẫn kết nối mới tới các Pod trong danh sách; CoreDNS chỉ phân giải tên.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “mã thoát 137, vậy là hết bộ nhớ”.</strong> 137 chỉ nói tiến trình nhận SIGKILL (tín hiệu giết cưỡng bức). Nó không nói ai gửi và vì sao. Hãy đọc reason trong Last State (trạng thái lần chạy trước), events và log lần trước, rồi mới sửa con số nào.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo) 6 GB RAM. Ở đó, HPA chỉ chia lại đúng một cái máy, còn ngân sách gián đoạn không có node thứ hai để chuyển Pod sang. Bắt tín hiệu dừng cho đúng và đặt trần bộ nhớ thì đáng làm ngay hôm nay. Ngày 18/08/2026 một ảnh backend hỏng khởi động lại vô tận, API trả 502 khoảng bảy phút. Trên Kubernetes, readiness probe cùng rolling update (cập nhật dần) có <code>maxUnavailable: 0</code> sẽ giữ Pod cũ phục vụ tiếp; cơ chế này đáng giá khi bạn chạy nhiều bản sao trên nhiều máy.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Ôn probe, khởi động lại và quy trình kết thúc (câu 1–2 và 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Quản lý tài nguyên</span><span class="lc-sub">Ôn request, limit và cách xếp chỗ (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Horizontal Pod Autoscaling</span><span class="lc-sub">Ôn công thức và ai giữ số bản sao (câu 5–6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Disruptions</span><span class="lc-sub">Ôn ngân sách gián đoạn và drain (câu 8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "shop-report opens its port only after it has finished starting, which can take 70 seconds. It has one probe: livenessProbe on /livez, periodSeconds: 10, failureThreshold: 3. It restarts again and again. You must stop the loop AND still restart a hung app within about 30 seconds once it is running. What do you do?|||shop-report chỉ mở cổng sau khi khởi động xong, có lần mất 70 giây. Nó có đúng một probe (phép thăm dò): livenessProbe (còn sống không) hỏi /livez, periodSeconds (chu kỳ hỏi) 10, failureThreshold (số lần hỏng liên tiếp) 3. Nó khởi động lại liên tục. Bạn phải chấm dứt vòng lặp VÀ vẫn khởi động lại được app bị treo trong khoảng 30 giây sau khi nó đã chạy. Làm gì?",
            "options": [
              "Raise the liveness failureThreshold to 12 so the app gets a full two minutes to finish starting|||Tăng failureThreshold của liveness lên 12 để app có trọn hai phút cho việc khởi động rồi mới bị giết",
              "Raise the liveness timeoutSeconds to 10 so each check waits longer for a reply|||Tăng timeoutSeconds của liveness lên 10 để mỗi lần hỏi chờ trả lời lâu hơn",
              "Add a startupProbe on /livez with periodSeconds: 5, failureThreshold: 24; keep liveness as is|||Thêm startupProbe (đã khởi động xong chưa) hỏi /livez, periodSeconds 5, failureThreshold 24; giữ nguyên liveness",
              "Add a readinessProbe with initialDelaySeconds: 90 so that checking begins only after the app has booted|||Thêm readinessProbe (sẵn sàng chưa) có initialDelaySeconds 90 để việc hỏi bắt đầu sau khi khởi động"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "While a startupProbe has not succeeded, liveness does not run. 5 × 24 gives up to 120 seconds to start, and afterwards liveness stays at about 10 × 3 = 30 seconds. Raising failureThreshold to 12 is the tempting one: it also ends the loop, but a hung app then waits about 120 seconds. A longer timeout does not help because a closed port refuses the connection at once. A readiness delay does not delay liveness; the two run independently.|||Khi startupProbe chưa đạt thì liveness chưa chạy. 5 × 24 cho tối đa 120 giây để khởi động, sau đó liveness vẫn giữ khoảng 10 × 3 = 30 giây. Phương án hấp dẫn nhất là tăng failureThreshold lên 12: vòng lặp cũng hết, nhưng app treo phải chờ khoảng 120 giây mới được cứu. Tăng timeout không giúp vì cổng chưa mở thì kết nối bị từ chối ngay. Hoãn readiness không hoãn liveness: hai probe chạy độc lập."
          },
          {
            "question": "shop-api has 3 replicas. livenessProbe (every 10 s, 3 failures) and readinessProbe (every 5 s, 2 failures) both call /health, which runs SELECT 1. The shared database is unreachable for 2 minutes. What happens, and what do you change?|||shop-api có 3 replicas (bản sao Pod). livenessProbe (10 giây một lần, hỏng 3 lần) và readinessProbe (5 giây một lần, hỏng 2 lần) cùng gọi /health, đường này chạy SELECT 1. Cơ sở dữ liệu (CSDL) dùng chung mất liên lạc 2 phút. Chuyện gì xảy ra, và bạn sửa gì?",
            "options": [
              "Pods leave the Service, then get restarted for a fault restarting cannot fix; give liveness a path that skips the database|||Pod rời Service (địa chỉ chung), rồi bị khởi động lại vì lỗi mà khởi động lại không chữa được; cho liveness một đường riêng không đụng CSDL",
              "Pods leave the Service and are never restarted, because readiness fails first and pauses liveness; nothing needs to change|||Pod rời Service và không bao giờ bị khởi động lại, vì readiness hỏng trước sẽ tạm dừng liveness; không cần sửa",
              "The Pods are moved to other nodes until one can reach the database; add more nodes so there is somewhere to go|||Pod được chuyển sang node (máy của cụm) khác tới khi nối được CSDL; thêm node để có chỗ chuyển",
              "The containers restart with fresh connection pools, so recovery gets faster; lower the liveness failureThreshold to 1|||Container khởi động lại với pool (bể kết nối) mới nên hồi nhanh hơn; hạ failureThreshold của liveness xuống 1"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The two probes run independently: readiness removes the Pods after about 10 seconds and liveness kills the containers after about 30. The database is shared, so the new containers fail too, and the growing restart back-off can delay recovery after the database returns. The belief that readiness pauses liveness is the tempting mistake. A probe restarts a container inside the same Pod on the same node; it moves nothing. Whether the shared database belongs in readiness at all is a separate design decision.|||Hai probe chạy độc lập: readiness gỡ Pod sau khoảng 10 giây, liveness giết container sau khoảng 30 giây. CSDL dùng chung nên container mới vẫn hỏng, và thời gian lùi chờ giữa các lần khởi động lại dài dần có thể làm app hồi chậm hơn cả CSDL. Hiểu nhầm hấp dẫn nhất là readiness hỏng thì liveness tạm dừng. Probe chỉ khởi động lại container trong cùng Pod, trên cùng node, không chuyển đi đâu. Còn readiness có nên hỏi CSDL chung hay không là một quyết định thiết kế riêng."
          },
          {
            "question": "Two worker nodes each offer 2 CPU and 4Gi. Pods already there request 1700m on worker-a and 1600m on worker-b; memory requests are low. Monitoring shows both CPUs about 10% busy. A new Pod requesting cpu: 500m, memory: 512Mi stays Pending. All Pods have the same priority. Why?|||Hai worker node (máy chạy Pod), mỗi máy cấp được 2 CPU và 4Gi. Các Pod đang chạy đã request (xin giữ chỗ) 1700m ở worker-a và 1600m ở worker-b; bộ nhớ xin còn ít. Giám sát cho thấy CPU cả hai máy chỉ bận khoảng 10%. Một Pod mới xin cpu: 500m, memory: 512Mi đứng Pending (chờ xếp chỗ). Mọi Pod cùng độ ưu tiên. Vì sao?",
            "options": [
              "The scheduler waits for a few minutes of low usage before it trusts that the CPU is free|||Scheduler (bộ xếp chỗ) chờ vài phút CPU thấp liên tục rồi mới tin là còn trống",
              "The cluster has 700m unrequested in total, so the Pod starts once the two parts are combined|||Cả cụm còn 700m chưa ai xin, nên Pod sẽ chạy khi hai phần đó được gộp lại",
              "The Pod declares no CPU limit, so the scheduler cannot work out how large it may grow|||Pod không khai CPU limit (trần), nên scheduler không biết nó có thể phình tới đâu",
              "The scheduler adds up requests, not actual use, and neither node has 500m left on its own|||Scheduler cộng request chứ không nhìn mức dùng thật, và không node nào còn đủ 500m cho riêng nó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "worker-a has 300m unrequested and worker-b 400m. A Pod runs on one node, so the two remainders cannot be added together, which makes the 700m option tempting but wrong. Real usage and limits play no part in the fit check. Fix it with requests based on measurement, or add capacity. Check the FailedScheduling event to confirm that CPU is what is missing.|||worker-a còn 300m chưa ai xin, worker-b còn 400m. Một Pod chạy trọn trên một node, nên không cộng hai phần dư lại được: đó là chỗ làm phương án 700m nghe hấp dẫn mà sai. Mức dùng thật và limit không tham gia phép kiểm còn chỗ. Sửa bằng cách đặt request theo số đo, hoặc thêm máy. Đọc sự kiện FailedScheduling để xác nhận đúng là thiếu CPU."
          },
          {
            "question": "A Node API has memory limit 384Mi and NODE_OPTIONS=--max-old-space-size=288. It keeps restarting. Last State shows reason Error, not OOMKilled. kubectl logs --previous ends with \"FATAL ERROR: … JavaScript heap out of memory\". What do you conclude and do?|||Một API Node có memory limit (trần bộ nhớ) 384Mi và NODE_OPTIONS=--max-old-space-size=288. Nó khởi động lại liên tục. Last State (trạng thái lần chạy trước) ghi reason (lý do) là Error, không phải OOMKilled. kubectl logs --previous kết thúc bằng \"FATAL ERROR: … JavaScript heap out of memory\". Bạn kết luận và làm gì?",
            "options": [
              "The kernel killed it at the container limit: raise the memory limit to 1Gi and keep the other settings|||Nhân Linux giết nó ở trần container: nâng memory limit (trần container) lên 1Gi, các thiết lập còn lại giữ nguyên",
              "V8 hit its own heap ceiling first: look for a leak; if more is needed, raise heap and limit together|||V8 chạm trần heap (vùng chứa đối tượng JavaScript) của chính nó trước: tìm rò rỉ; cần thêm thật thì nâng cả heap lẫn limit",
              "A failing liveness probe killed it: raise failureThreshold so the app has time to free memory|||Liveness probe hỏng nên giết nó: tăng failureThreshold để app kịp giải phóng bộ nhớ",
              "The node ran out of memory and evicted it: raise the memory request so it is moved elsewhere|||Node cạn bộ nhớ nên đuổi nó: nâng memory request để nó được chuyển đi nơi khác"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "There are two ceilings. The V8 heap (288 MB) is inside the container limit (384Mi). When JavaScript objects fill the heap first, Node aborts itself and says so in the log; the kernel killed nobody, so there is no OOMKilled. Raising only the container limit is tempting, but the heap would still stop at 288. A probe kill would show Unhealthy and Killing events, and an eviction would leave the Pod Failed rather than restarting the container.|||Có hai trần. Heap V8 (288 MB) nằm bên trong trần container (384Mi). Đối tượng JavaScript làm đầy heap trước thì Node tự huỷ và ghi rõ vào log; nhân không giết ai nên không có OOMKilled. Chỉ nâng trần container nghe hấp dẫn, nhưng heap vẫn dừng ở 288. Bị probe giết thì events (sổ sự kiện) có Unhealthy và Killing; bị đuổi thì Pod thành Failed chứ container không được khởi động lại tại chỗ."
          },
          {
            "question": "An HPA has min 2, max 10, target average CPU utilization 50%, default behavior. The Deployment has 4 ready Pods, each requesting 400m CPU (no CPU limit) and each using 300m. All have metrics. How many replicas will the HPA ask for?|||Một HPA (bộ tự co giãn số Pod) có min 2, max 10, mục tiêu CPU trung bình 50%, behavior (tốc độ tăng giảm) mặc định. Deployment có 4 Pod sẵn sàng, mỗi Pod request 400m CPU (không có CPU limit) và đang dùng 300m. Pod nào cũng có số đo. HPA sẽ đòi mấy bản sao?",
            "options": [
              "4, because 300m is still below the 400m that each Pod has requested|||4, vì 300m vẫn thấp hơn 400m mà mỗi Pod đã xin",
              "5, because the HPA adds one Pod at a time and then measures again|||5, vì HPA thêm mỗi lần một Pod rồi đo lại",
              "6, because 75% against a 50% target gives ceil(4 × 75 / 50)|||6, vì 75% so với mục tiêu 50% cho ceil(4 × 75 / 50), ceil là làm tròn lên",
              "10, because any reading above the target sends it straight to the maximum|||10, vì cứ vượt mục tiêu là nó nhảy thẳng lên mức tối đa"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Utilization is measured against the request: 300 / 400 = 75%. The ratio 75 / 50 = 1.5 is outside the 0.1 tolerance, so desired = ceil(4 × 1.5) = 6. Going from 4 to 6 is within the default scale-up speed and between min and max. Staying at 4 is tempting if you read the request as the threshold; the threshold is 50% of it, which is 200m.|||Mức sử dụng tính trên request: 300 / 400 = 75%. Tỉ lệ 75 / 50 = 1,5 nằm ngoài dung sai 0,1, nên số mong muốn = ceil(4 × 1,5) = 6. Từ 4 lên 6 nằm trong tốc độ tăng mặc định và trong khoảng min–max. Chọn 4 là hấp dẫn nếu tưởng request là ngưỡng; ngưỡng thật là 50% của request, tức 200m."
          },
          {
            "question": "The Deployment manifest in Git still says replicas: 2, and an HPA (min 2, max 10) manages the same Deployment. At peak there are 9 Pods. A hotfix is deployed with kubectl apply (client-side) and the count drops to 2 before climbing back. What is the lasting fix?|||Manifest (tệp khai báo) của Deployment trong Git vẫn ghi replicas: 2, trong khi một HPA (min 2, max 10) cũng quản Deployment đó. Giờ cao điểm đang có 9 Pod. Một bản vá được deploy bằng kubectl apply (kiểu client-side, tính khác biệt ở máy gửi) và số Pod tụt về 2 rồi mới leo lại. Cách sửa dứt điểm là gì?",
            "options": [
              "Remove replicas from Git, after first removing it from the live object's last-applied record|||Bỏ replicas khỏi Git, sau khi đã gỡ nó khỏi bản ghi last-applied (lần apply trước) của đối tượng đang chạy",
              "Set replicas: 9 in Git, so every later apply keeps the number the peak needed this time|||Ghi replicas: 9 vào Git, để mọi lần apply sau giữ đúng con số mà đợt cao điểm này cần",
              "Add a PodDisruptionBudget with minAvailable: 9, so an apply cannot lower the Pod count|||Thêm PodDisruptionBudget (ngân sách gián đoạn) minAvailable 9, để apply không hạ được số Pod",
              "Raise maxReplicas of the HPA to 20, so it can win back the lost Pods much more quickly|||Nâng maxReplicas của HPA lên 20, để nó giành lại số Pod đã mất nhanh hơn nhiều"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Git and the HPA are both writing the same field. Leave it to the HPA. Edit the last-applied record first (kubectl apply edit-last-applied): if you simply delete the line, the field can fall back to its default of 1. Writing 9 is tempting but only moves the problem: the next apply overwrites whatever the HPA decided. A PDB limits voluntary evictions, not a change of replicas.|||Git và HPA đang cùng ghi một trường, hãy nhường trường đó cho HPA. Sửa bản ghi last-applied trước (kubectl apply edit-last-applied): nếu chỉ xoá dòng trong tệp, trường có thể về mặc định là 1. Ghi 9 nghe hấp dẫn nhưng chỉ dời vấn đề: lần apply sau vẫn đè lên quyết định của HPA. PDB chỉ giới hạn việc đuổi Pod tự nguyện, không chặn đổi số replicas."
          },
          {
            "question": "An export request takes up to 40 seconds and is cut during deploys. The Pod has preStop sleep 5, terminationGracePeriodSeconds: 30, and the app exits by itself 25 seconds after SIGTERM if work remains (DRAIN_TIMEOUT_MS=25000). New requests can still arrive during preStop. Which change lets every export finish?|||Một request xuất tệp mất tới 40 giây và bị đứt mỗi lần deploy. Pod có preStop (việc làm trước khi tắt) sleep 5, terminationGracePeriodSeconds (thời gian ân hạn) 30, còn app tự thoát sau SIGTERM (tín hiệu xin dừng) 25 giây nếu việc chưa xong (DRAIN_TIMEOUT_MS=25000). Request mới vẫn có thể tới trong lúc preStop. Thay đổi nào cho mọi lần xuất chạy xong?",
            "options": [
              "Set terminationGracePeriodSeconds to 60 and leave the other two values alone|||Đặt terminationGracePeriodSeconds thành 60, hai số còn lại giữ nguyên",
              "Set DRAIN_TIMEOUT_MS to 45000 and terminationGracePeriodSeconds to 60|||Đặt DRAIN_TIMEOUT_MS thành 45000 và terminationGracePeriodSeconds thành 60",
              "Set the preStop sleep to 40 and leave the other two values alone|||Đặt preStop sleep thành 40, hai số còn lại giữ nguyên",
              "Add a PodDisruptionBudget so a Pod with a running export is not removed|||Thêm PodDisruptionBudget để Pod đang xuất tệp không bị gỡ đi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Two clocks run and the first to ring cuts the request. A request that arrives just before SIGTERM needs 40 more seconds, so the app's limit must be at least 40 (45 leaves margin), and the grace period must cover preStop plus that limit: 60 ≥ 5 + 45. Raising only the grace period is the tempting one, but the app still exits 25 seconds after SIGTERM. A 40-second preStop with 30 seconds of grace is cut off by the grace period. A PDB does not apply to a rolling update.|||Có hai đồng hồ, cái nào reo trước thì request đứt ở đó. Request tới ngay trước SIGTERM còn cần 40 giây, nên hạn của app phải ít nhất 40 (45 là có lề), và ân hạn phải bao cả preStop lẫn hạn đó: 60 ≥ 5 + 45. Phương án hấp dẫn nhất là chỉ nâng ân hạn, nhưng app vẫn tự thoát 25 giây sau SIGTERM. preStop 40 giây với ân hạn 30 giây thì bị ân hạn cắt ngang. PDB không áp cho rolling update (cập nhật dần)."
          },
          {
            "question": "At night an HPA (min 2, max 8) keeps shop-cart at 2 Ready Pods. Its PDB says minAvailable: 2. kubectl drain of a node holding one of them is refused again and again. Other nodes have room. You must finish the drain while keeping at least 2 Pods Ready. What do you do?|||Ban đêm HPA (min 2, max 8) giữ shop-cart ở 2 Pod Ready (sẵn sàng). PDB của nó ghi minAvailable: 2. Lệnh kubectl drain (rút cạn node để bảo trì) trên node đang giữ một Pod trong số đó bị từ chối liên tục. Node khác còn chỗ. Bạn phải drain xong mà vẫn còn ít nhất 2 Pod Ready. Làm gì?",
            "options": [
              "Add unhealthyPodEvictionPolicy: AlwaysAllow to the PDB and run the drain again|||Thêm unhealthyPodEvictionPolicy: AlwaysAllow vào PDB rồi chạy drain lại",
              "Run the drain with --disable-eviction so the Pod is deleted without asking|||Chạy drain với --disable-eviction để Pod bị xoá thẳng, không xin phép",
              "Run the drain without a timeout and wait until the budget frees itself up|||Chạy drain không đặt timeout và chờ tới khi ngân sách tự nới ra",
              "Raise the HPA minReplicas to 3, wait until 3 are Ready, then drain|||Nâng minReplicas của HPA lên 3, chờ đủ 3 Pod Ready rồi drain"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "With 2 healthy Pods and a minimum of 2, the number of allowed disruptions is 0. A third Ready Pod makes it 1, so the eviction goes through and two stay Ready. AlwaysAllow is tempting, but it only lets Pods that are NOT Ready be evicted, and these are Ready. --disable-eviction bypasses the budget and can leave one Pod. Waiting helps only if load happens to make the HPA scale up.|||2 Pod khoẻ mà tối thiểu cũng là 2 thì số lần gián đoạn được phép bằng 0. Thêm Pod Ready thứ ba, số đó thành 1, lệnh đuổi đi qua và vẫn còn 2 Pod Ready. AlwaysAllow nghe hấp dẫn nhưng chỉ cho đuổi Pod CHƯA Ready, còn hai Pod này đang Ready. --disable-eviction bỏ qua ngân sách và có thể chỉ còn một Pod. Ngồi chờ chỉ có tác dụng nếu tình cờ tải tăng làm HPA thêm Pod."
          }
        ]
      },
    },
  ],
};
