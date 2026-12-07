/**
 * observability-monitoring — 🧪 Lab 8 — LabFlow health checks: probes, deploy drain, smoke & external checks / 🧪 Lab 8 — Kiểm sức khoẻ LabFlow: 4 probe, cửa sổ deploy, smoke test & kiểm ngoài
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-8.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-8/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — LabFlow health checks: probes, deploy drain, smoke & external checks|||🧪 Lab 8 — Kiểm sức khoẻ LabFlow: 4 probe, cửa sổ deploy, smoke test & kiểm ngoài",
  slug: "obs-lab-8",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 8 trên LabFlow bằng thuần Node.js: tách 4 lượt thăm dò và vá bẫy HTTP 200 nói dối, sửa healthcheck Docker tránh cơn bão 27 kết nối khi Postgres nấc, bịt hai cửa sổ chết request khi deploy (bind sau cùng và readiness 503 trước khi drain), dựng smoke test mức 2 khẳng định không-404 chặn bản dựng cũ, chẩn đoán 7 tầng từ bên ngoài bằng timing curl, kiểm hạn TLS > 14 ngày, đồng thuận đa vùng và chạy kiểm chứng HTTP thật trên cổng 19540–19543.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Hands-on Lab · Health checks that mean something</span>
<h2>LabFlow health checks: four probes, restart storms, zero-502 deploy drain, Level-2 smoke tests &amp; external checks</h2>
<p class="lead">Fix every health-check failure mode in LabFlow using pure Node.js with zero external installs: separate liveness from readiness and kill a lying HTTP 200 error payload, stop a 35-second Postgres hiccup from triggering a 27-connection restart storm, close both rolling-deploy windows (startup bind-last and SIGTERM readiness-first drain), catch a 02/07/2026-style stale build with a non-404 Level-2 smoke gate, isolate 7-layer external outages with curl timings, TLS expiry and multi-region quorum, and prove it all on live localhost HTTP servers (<code>127.0.0.1:19540–19543</code>).</p>

<h3>🎬 Scenario</h3>
<p>One week after wiring error tracking in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-7">Lab 7</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and equipment-loan backend on a 6 GB VPS — Cloudflare → <code>nginx</code> → Docker Compose → <code>labflow-backend</code> Express/Node + PostgreSQL via Prisma + Redis + LLM gateway, mirroring <code>cuongthai.com</code>) runs into five production health-check incidents in a single release week:</p>
<ol>
  <li><strong>A lying HTTP 200 + hung probes + forbidden probe habits:</strong> when PostgreSQL dropped briefly, <code>/health/ready</code> returned <code>HTTP 200</code> with <code>{"status":"error","database":"disconnected"}</code> — humans saw the JSON, while nginx and Docker saw <code>200</code> and kept sending users into a dead instance. Worse, probes had no explicit timeout, Redis outages were ignored even though comments promised DB+cache, and sibling services shipped probes requiring bearer tokens, running <code>INSERT</code> every 15s (5,760 noise rows/day/container), and cascading into downstream <code>/health/ready</code>.</li>
  <li><strong>A 35-second Postgres checkpoint caused a self-inflicted outage:</strong> <code>docker-compose</code> pointed its <code>healthcheck</code> at <code>/health</code> (which runs <code>SELECT 1</code>) with <code>interval: 15s</code>, <code>retries: 3</code>, and <code>restart: unless-stopped</code>. At second 30, Docker killed all 3 healthy Node replicas; each restarted and slammed the recovering database with 9 fresh Prisma pool connections (<strong>27 connections at once</strong>), killing in-flight cache-served requests and wiping container <code>-json.log</code> files holding the original evidence.</li>
  <li><strong>Every rolling deploy dropped 502s:</strong> on startup, LabFlow bound its HTTP port <em>before</em> connecting to Postgres and registering routes (Window 1). On shutdown, it called <code>server.close()</code> immediately on <code>SIGTERM</code> while nginx still polled it as healthy for several seconds (Window 2), and Docker&#39;s default <code>stop_grace_period: 10s</code> sent <code>SIGKILL</code> before a 10s drain + 25s LLM request could finish.</li>
  <li><strong>Stale build slipped past green probes — and the rushed smoke test broke every deploy:</strong> echoing the real <strong>02/07/2026</strong> incident on <code>cuongthai.com</code> (where an old <code>dist/index.js</code> never mounted <code>/api/v1/gifs</code> while <code>/health</code> stayed 200), a LabFlow build missed <code>/api/v1/equipment-loans</code>. A teammate hastily added a smoke list with <code>POST /api/v1/auth/login</code>, parameterized <code>/api/v1/bookings/:id</code>, duplicate <code>courses</code> routes, and a checker requiring HTTP <code>200</code> — rejecting every auth-protected <code>401</code> route and causing false alarms on every deploy.</li>
  <li><strong>Blind to layers 1–5 + noisy single-runner alerts + dirty synthetic tests:</strong> internal <code>docker exec curl localhost:3001</code> checks stayed green while an expired TLS certificate and a broken nginx <code>location</code> block (<code>502</code> with zero backend logs) took users completely offline. Meanwhile, a single GitHub runner timeout woke the on-call student at 3 AM, and a synthetic check that failed mid-run left orphan records behind and inflated <code>notes_created_total</code>.</li>
</ol>
<p>Hold three everyday analogies in mind while fixing these:</p>
<ul>
  <li><strong>Four probes = pulse check vs. "Open/Closed" door sign vs. "Oven warming up" light vs. full hospital checkup:</strong> you do not call an ambulance (restart via liveness) just because the water supplier paused for 20 seconds — you flip the shop door sign to "Temporarily Closed" (readiness 503) and wait for water to return.</li>
  <li><strong>Seven layers = seven glass doors from the street into your kitchen:</strong> checking from inside the kitchen (layer 7) can confirm the stove is hot, yet stays completely blind to a jammed front lock (expired TLS), a wrong street sign (DNS), or a blocked hallway (nginx 502).</li>
  <li><strong>Safe synthetic check = a mystery shopper with a tagged badge who returns the test dish:</strong> accounting excludes the badge from real revenue metrics, and the shopper always clears the table even if the taste test fails.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; attacker angle — three ways sloppy health endpoints become attack vectors:</strong> (1) <strong>Reconnaissance via public deep-health endpoints:</strong> exposing <code>/health/deep</code> publicly leaks database versions, internal Redis/R2 hostnames, and disk pressure to anyone probing your domain — restrict diagnostic endpoints to localhost or internal networks. (2) <strong>Cheap DoS through unthrottled heavy probes:</strong> if an external-facing <code>/health</code> runs uncached <code>SELECT 1</code> queries with no timeout, an attacker firing concurrent GETs can exhaust your 9-connection Prisma pool and starve real users. (3) <strong>Production data pollution &amp; credential leak via unsafe synthetic checks:</strong> echoing the real <strong>10/10/2026</strong> test-leak incident (98 stray files in production R2 and real outbound emails), running synthetic checks with a normal account or without guaranteed cleanup pollutes production data and business metrics.</p>
</div>
<p><strong>Estimated time:</strong> 2–3 hours (two natural halves: Tasks 1–3 for internal probes, restart storms, and deploy windows; Tasks 4–6 for smoke gates, 7-layer external diagnostics, ops sheet, and live HTTP verification). This lab directly exercises all five lessons of Chapter 8: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">8.1 Four probes, four different questions</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">8.2 The liveness probe that restarts a healthy service</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">8.3 Readiness and the deploy window</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">8.4 How deep to check, and the smoke test this repo already has</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">8.5 Checking from outside, where your users stand</a>. It builds on <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-1-vi-sao">0.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5 (stdout buffering)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">2.1 (Docker json-file logs)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 (event-loop delay)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 (Prisma 9-connection pool)</a>; cross-reference <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>. Alerting policies and SLO burn rates follow in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Chapter 9</a>, and full real incident postmortems appear in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Lesson 11.3</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">4 probes &amp; HTTP contract</span><span class="lz-d">Add <code>withTimeout</code>, isolate liveness from DB, fix lying <code>200</code>, keep Redis <code>degraded</code>, flag 4 forbidden rules.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Stop restart storm</span><span class="lz-d">Fix compose <code>/health</code> → <code>/health/live</code>, prove 27-conn storm drops to 0, check live <code>perf_hooks</code> p99.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Deploy windows</span><span class="lz-d">Bind port last (Window 1), fail readiness before drain &amp; close (Window 2), size <code>stop_grace_period</code> &amp; <code>start_period</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Level-2 smoke gate</span><span class="lz-d">Fix <code>smoke-routes.json</code> (GET, no params, 1/module), assert non-404 (200/401), catch 02/07/2026 stale build.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">External &amp; synthetic</span><span class="lz-d">Diagnose 7-layer curl timings, enforce TLS &gt;14d and 2-region quorum, guarantee synthetic <code>try/finally</code> cleanup.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Ops sheet &amp; live HTTP</span><span class="lz-d">Score 8/8 on <code>phieu-kiem-suc-khoe.md</code> and prove 0 × 502 rolling deploy + smoke + synthetic on <code>:19540–19543</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · DNS</span><span class="lz-v">Resolves domain → VPS/CDN IP (<code>time_namelookup</code>). Blind to internal probes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Cloudflare / CDN</span><span class="lz-v">Origin reachability &amp; proxy timeouts (~100–125s 524). Blind to internal probes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · TCP &amp; Firewall</span><span class="lz-v">Port 443 open &amp; reachable on VPS (<code>time_connect</code>). Blind to internal probes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · TLS Handshake</span><span class="lz-v">Valid certificate &gt; 14 days left (<code>time_appconnect</code>). Expired cert = total outage while internal stays 200.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · nginx Reverse Proxy</span><span class="lz-v">Correct <code>location</code> block &amp; active upstream pool. Bad config = 502 with 0 backend logs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 6 · Docker Network</span><span class="lz-v">Container service DNS &amp; port mapping inside Compose network.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 7 · Node / Express</span><span class="lz-v"><strong>All internal probes &amp; <code>docker exec</code> smoke tests start HERE</strong> (<code>/health/live</code>, <code>/health/ready</code>, mounted routes).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can separate liveness, readiness, startup, and deep diagnostic probes, enforce honest HTTP status codes (<code>503</code> on failure, <code>200 degraded</code> on cache-only failure), bound every dependency check with an explicit timeout, and reject the four forbidden probe practices.</li>
  <li>I can calculate and prevent a liveness-triggered restart storm (3 replicas × 9 Prisma connections = 27 reconnects) with a one-word Compose fix plus an event-loop p99 liveness guard via <code>node:perf_hooks</code>.</li>
  <li>I can eliminate both rolling-deploy failure windows by binding the listening socket last, flipping <code>/health/ready</code> to <code>503</code> before draining and closing (while keeping <code>/health/live</code> at <code>200</code>), and sizing <code>start_period</code> and <code>stop_grace_period</code> honestly.</li>
  <li>I can design a Level-2 post-deploy smoke gate using the non-404 rule (<code>200</code>/<code>401</code> pass, <code>404</code> blocks deploy) with one parameterless GET route per module router.</li>
  <li>I can isolate external failures across all 7 layers using <code>curl -w</code> timings, enforce TLS expiry &gt; 14 days and multi-region quorum (≥ 2 regions), and execute a safe Level-3 synthetic journey with dedicated-account isolation and guaranteed <code>try/finally</code> cleanup.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All seven verification commands (<code>01</code> through <code>06-ops-audit.mjs</code> and <code>serve-health-demo.mjs</code>) exit with code <code>0</code> without editing any runner script or <code>data/*.json</code>.</li>
    <li><code>01-four-probes-and-status.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (timeout caught, liveness <code>dbCalled=false</code>, Redis down <code>200 degraded</code>, DB down <code>503</code>, all 4 forbidden probe rules caught including <code>writesPerDay=5760</code>).</li>
    <li><code>02-liveness-restart-storm.mjs</code> prints <code>TASK 2 AUDIT : PASS</code> (broken <code>/health</code> yields <code>restarts=3 stormConns=27</code>; fixed <code>/health/live</code> yields <code>restarts=0 stormConns=0</code>; live <code>monitorEventLoopDelay</code> passes).</li>
    <li><code>03-readiness-deploy-window.mjs</code> prints <code>TASK 3 AUDIT : PASS</code> (<code>bindPort</code> last, drain <code>17000ms</code>/<code>60000ms</code>, 5-call SIGTERM order, <code>stop_grace_period_sec &gt;= 35</code> and <code>start_period_sec &gt;= 44</code>).</li>
    <li><code>04-depth-ladder-smoke.mjs</code> prints <code>TASK 4 AUDIT : PASS</code> (6/6 valid module routes, <code>401</code> accepted, stale build <code>404</code> on <code>equipment-loans</code> &amp; <code>gifs</code> caught).</li>
    <li><code>05-external-blackbox-synthetic.mjs</code> prints <code>TASK 5 AUDIT : PASS</code> (all 5 timing layers isolated, TLS <code>&gt; 14</code> days, quorum prevents single-runner page, synthetic cleanup leaves <code>remainingNotes=0</code> even on readback error).</li>
    <li><code>06-ops-audit.mjs</code> scores <code>8/8</code>, and <code>serve-health-demo.mjs</code> passes all four live HTTP phases on <code>127.0.0.1:19540–19543</code> with <code>err502=0</code>, <code>drainLive=200</code>, <code>drainReady=503</code>, stale build blocked, and <code>businessMetricNotes=0</code>.</li>
  </ul>
</div>
<h4>Deliverables (Files you edit)</h4>
<ul>
  <li>Your four edited files inside <code>obs-lab-8/</code>: <code>lib/health-kit.mjs</code>, <code>configs/docker-compose.labflow.json</code>, <code>configs/smoke-routes.json</code>, and <code>phieu-kiem-suc-khoe.md</code> (leave <code>data/*.json</code> and all seven runner scripts untouched).</li>
  <li>Terminal outputs proving <code>TASK 1 AUDIT : PASS</code> through <code>TASK 6B AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are needed — every script uses Node.js built-ins (<code>node:fs</code>, <code>node:http</code>, <code>node:perf_hooks</code>, global <code>fetch</code>, and <code>AbortSignal.timeout</code>). Tasks 1–6A open zero ports; Task 6B runs short-lived localhost HTTP servers on <code>127.0.0.1:19540–19543</code> and closes every socket cleanly in ~1 second.</p>
<p class="note-ct"><strong>Measurement &amp; determinism note:</strong> every <code>.out</code> block below was captured verbatim on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). On your machine, <code>totalReqs</code> in Task 6B Phase 2 (<code>12</code> here) and the raw event-loop p99 reading in Task 2D may vary slightly with CPU scheduling — every pass assertion checks structural invariants (<code>err502 === 0</code>, <code>ok200 === totalReqs</code>, <code>totalReqs &gt;= 5</code>, <code>measuredP99Ms &lt; 5000</code>), never fragile exact timing counts. Reference snippets for <code>docker-compose.yml</code>, optional real <code>curl</code> smoke loops, external <code>curl</code>/<code>openssl</code> commands, and <code>.github/workflows/uptime.yml</code> are marked as host/CI references (not executed on the authoring machine, so no <code>.out</code> is attached to them).</p>
<p>Check your Node.js version:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Workspace layout inside <code>obs-lab-8/</code>:</p>
<pre><code class="language-text">obs-lab-8/
├── configs/
│   ├── docker-compose.labflow.json      # BROKEN: calls /health, start_period=10s, stop_grace=10s
│   └── smoke-routes.json                # BROKEN: missing equipment-loans, has POST &amp; :id &amp; duplicate
├── data/
│   ├── probe-audit-cases.json           # 5 sample probes to check the 4 forbidden rules
│   └── curl-timings.json                # 5 external incidents + 4 TLS cert checks + 3 quorum cases
├── lib/
│   └── health-kit.mjs                   # Starter health/probe kit with BUGS &amp; TODOs (Tasks 1–5)
├── phieu-kiem-suc-khoe.md               # 8-section Chapter 8 health-check ops sheet (Task 6A)
├── 01-four-probes-and-status.mjs        # Task 1 runner: timeout, 4 probes, 200-lying bug, 4 rules
├── 02-liveness-restart-storm.mjs        # Task 2 runner: compose audit, 35s DB blip sim, perf_hooks
├── 03-readiness-deploy-window.mjs       # Task 3 runner: bind-last, drain formula, SIGTERM order
├── 04-depth-ladder-smoke.mjs            # Task 4 runner: smoke rules, non-404, 02/07/2026 stale build
├── 05-external-blackbox-synthetic.mjs   # Task 5 runner: 7-layer curl, TLS &gt;14d, quorum, synthetic
├── 06-ops-audit.mjs                     # Task 6A runner: grades all 8 sections of the ops sheet
└── serve-health-demo.mjs                # Task 6B live HTTP demo on 127.0.0.1:19540–19543</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter file, broken config, incident dataset, ops worksheet, and audit runner is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-8/configs obs-lab-8/data obs-lab-8/lib

cat &lt;&lt;'EOF' &gt; obs-lab-8/configs/docker-compose.labflow.json
{
  "service": "labflow-backend",
  "replicas": 3,
  "prismaPoolSize": 9,
  "restart": "unless-stopped",
  "stop_grace_period_sec": 10,
  "lb_drain_ms": 10000,
  "slowest_request_sec": 25,
  "worst_boot_sec": 22,
  "healthcheck": {
    "endpoint": "/health",
    "interval_sec": 15,
    "timeout_sec": 5,
    "retries": 3,
    "start_period_sec": 10
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/configs/smoke-routes.json
{
  "basePath": "/api/v1",
  "modules": [
    "courses",
    "bookings",
    "equipment-loans",
    "notes",
    "auth",
    "gifs"
  ],
  "routes": [
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses/observability/summary",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings/:id",
      "requiresAuth": true,
      "hasParams": true
    },
    {
      "module": "auth",
      "method": "POST",
      "path": "/api/v1/auth/login",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "notes",
      "method": "GET",
      "path": "/api/v1/notes",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "gifs",
      "method": "GET",
      "path": "/api/v1/gifs",
      "requiresAuth": true,
      "hasParams": false
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/data/probe-audit-cases.json
[
  {
    "id": "p1-auth-probe",
    "endpoint": "/health/live",
    "requiresAuth": true,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 4,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  },
  {
    "id": "p2-write-probe",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": true,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 28,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  },
  {
    "id": "p3-slow-unbounded",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 6200,
    "hasExplicitTimeout": false,
    "callsDownstreamReady": false
  },
  {
    "id": "p4-cascading-ready",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 140,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": true
  },
  {
    "id": "p5-clean-ready",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 18,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  }
]
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/data/curl-timings.json
{
  "curlSamples": [
    {
      "id": "inc-dns",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 1.42,
      "time_connect": 1.455,
      "time_appconnect": 1.54,
      "time_starttransfer": 1.62,
      "time_total": 1.625,
      "http_code": 200,
      "backendLogsReceived": 1
    },
    {
      "id": "inc-tls-expired",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.018,
      "time_connect": 0.062,
      "time_appconnect": 0,
      "time_starttransfer": 0,
      "time_total": 0.065,
      "http_code": 0,
      "tlsError": "SSL certificate problem: certificate has expired",
      "backendLogsReceived": 0
    },
    {
      "id": "inc-nginx-502",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.015,
      "time_connect": 0.055,
      "time_appconnect": 0.13,
      "time_starttransfer": 0.145,
      "time_total": 0.146,
      "http_code": 502,
      "backendLogsReceived": 0
    },
    {
      "id": "inc-app-slow",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.02,
      "time_connect": 0.065,
      "time_appconnect": 0.14,
      "time_starttransfer": 2.38,
      "time_total": 2.39,
      "http_code": 200,
      "backendLogsReceived": 1
    },
    {
      "id": "inc-payload-slow",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.019,
      "time_connect": 0.06,
      "time_appconnect": 0.135,
      "time_starttransfer": 0.24,
      "time_total": 3.12,
      "http_code": 200,
      "backendLogsReceived": 1
    }
  ],
  "certChecks": [
    { "domain": "labflow.example.com", "daysLeft": 42 },
    { "domain": "staging.labflow.example.com", "daysLeft": 14 },
    { "domain": "api.labflow.example.com", "daysLeft": 7 },
    { "domain": "old.labflow.example.com", "daysLeft": -1 }
  ],
  "quorumCases": [
    {
      "id": "q1-single-runner-blip",
      "regions": [
        { "region": "sg-runner", "ok": false, "error": "ETIMEDOUT" },
        { "region": "us-east", "ok": true, "httpCode": 200 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    },
    {
      "id": "q2-two-regions-down",
      "regions": [
        { "region": "sg-runner", "ok": false, "httpCode": 502 },
        { "region": "us-east", "ok": false, "httpCode": 502 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    },
    {
      "id": "q3-all-green",
      "regions": [
        { "region": "sg-runner", "ok": true, "httpCode": 200 },
        { "region": "us-east", "ok": true, "httpCode": 200 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/lib/health-kit.mjs
// LabFlow Health &amp; Probes Kit — STARTER (co BUG va TODO cho Nhiem vu 1-5)

// === NHIEM VU 1 (Bai 8.1) ===================================================

// TODO 1A: Ham dua 1 promise voi nguong timeout (ms).
// Neu qua ms ma promise chua xong, reject voi Error('timeout:' + label + ':' + ms + 'ms').
// Nho clearTimeout trong finally de khong giu timer treo.
export function withTimeout(promise, ms, label = 'check') {
  // BUG: chua dat timeout -&gt; neu Postgres treo, probe se treo theo!
  void ms;
  void label;
  return promise;
}

// TODO 1B: Liveness probe — KHONG duoc lam I/O, KHONG goi DB hay Redis!
// Chi kiem eventLoopP99Ms &gt; thresholdMs (mac dinh 5000ms):
//   - Neu &gt; thresholdMs -&gt; { statusCode: 503, body: { status: 'wedged', eventLoopP99Ms: Math.round(eventLoopP99Ms) } }
//   - Nguoc lai         -&gt; { statusCode: 200, body: { status: 'ok', eventLoopP99Ms: Math.round(eventLoopP99Ms) } }
export async function handleLivenessProbe({ eventLoopP99Ms = 1, thresholdMs = 5000, queryDb }) {
  // BUG: Liveness dang goi DB! Mot cu nac Postgres se khoi dong lai container khoe manh.
  if (typeof queryDb === 'function') {
    try {
      await queryDb();
    } catch {
      return { statusCode: 503, body: { status: 'error', database: 'disconnected' } };
    }
  }
  void eventLoopP99Ms;
  void thresholdMs;
  return { statusCode: 200, body: { status: 'ok' } };
}

// TODO 1C: Readiness probe — kiem shuttingDown truoc, sau do chay song song
// withTimeout(queryDb(), 2000, 'db') va withTimeout(pingRedis(), 1000, 'redis') bang Promise.allSettled.
//   - Neu shuttingDown === true -&gt; 503 { status: 'shutting down' } (KHONG can hoi DB)
//   - Neu DB loi                -&gt; 503 { status: 'not ready', database: 'error', cache: cacheOk ? 'ok' : 'error' }
//   - Neu DB ok &amp; Redis ok      -&gt; 200 { status: 'ready', database: 'ok', cache: 'ok' }
//   - Neu DB ok &amp; Redis loi     -&gt; 200 { status: 'degraded', database: 'ok', cache: 'error' }
//     (Redis la cache: suy giam chu khong truot readiness!)
export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  // BUG 1: Bo qua co shuttingDown
  // BUG 2: Khong kiem Redis du chu thich hua "DB + cache"
  // BUG 3: Khi DB loi lai tra HTTP 200 kem { status: 'error' } (bay 200-noi-doi!)
  void shuttingDown;
  void pingRedis;
  try {
    await queryDb();
    return { statusCode: 200, body: { status: 'ready', database: 'ok' } };
  } catch {
    return { statusCode: 200, body: { status: 'error', database: 'disconnected' } };
  }
}

// TODO 1D: Kiem 4 dieu cam ky cua moi probe:
//   - requiresAuth -&gt; them 'NO_AUTH'
//   - writesToDb -&gt; them 'NO_WRITE', tinh writesPerDayPerContainer = Math.floor(86400 / spec.intervalSec)
//   - !hasExplicitTimeout || observedLatencyMs &gt;= timeoutSec * 1000 -&gt; them 'NO_SLOW_UNBOUNDED'
//   - callsDownstreamReady -&gt; them 'NO_CASCADE'
export function auditProbeRules(spec) {
  // TODO: thay khung rong nay bang logic phat hien du 4 vi pham
  void spec;
  return { ok: true, violations: [], writesPerDayPerContainer: 0 };
}

// === NHIEM VU 2 (Bai 8.2) ===================================================

// TODO 2A: Kiem cau hinh docker-compose.labflow.json:
//   1. healthcheck.endpoint phai la '/health/live' (khong duoc la '/health')
//   2. healthcheck.start_period_sec phai &gt;= worst_boot_sec * 2
//   3. stop_grace_period_sec phai &gt;= (lb_drain_ms / 1000) + slowest_request_sec
// Tra ve { ok, issues: string[] }
export function auditComposeHealthcheck(cfg) {
  // TODO: kiem du 3 tieu chi tren
  void cfg;
  return { ok: false, issues: ['NOT_IMPLEMENTED'] };
}

// TODO 2B: Mo phong cu nac DB keo dai dbOutageSec giay:
//   - timeToUnhealthySec = (retries - 1) * interval_sec  (luot 1 tai t=0, luot 2 tai t=15, luot 3 tai t=30)
//   - dependsOnDb = cfg.healthcheck.endpoint !== '/health/live'
//   - Neu dependsOnDb &amp;&amp; dbOutageSec &gt;= timeToUnhealthySec:
//       restartedContainers = cfg.replicas
//       reconnectStormConnections = cfg.replicas * cfg.prismaPoolSize
//       containerLogsLost = true
//       inFlightKilled = true
//       trafficPausedViaReadiness = false
//   - Nguoc lai (liveness doc lap DB):
//       restartedContainers = 0
//       reconnectStormConnections = 0
//       containerLogsLost = false
//       inFlightKilled = false
//       trafficPausedViaReadiness = true
export function simulateDbBlip({ cfg, dbOutageSec }) {
  // TODO: cai phep tinh cu hong tu bai 8.2
  void cfg;
  void dbOutageSec;
  return {
    timeToUnhealthySec: 0,
    dependsOnDb: true,
    restartedContainers: -1,
    reconnectStormConnections: -1,
    containerLogsLost: true,
    inFlightKilled: true,
    trafficPausedViaReadiness: false,
  };
}

// === NHIEM VU 3 (Bai 8.3) ===================================================

// TODO 3A: Sua thu tu khoi dong de bit Cua so 1:
// Phai chay connectDb -&gt; loadConfig -&gt; registerRoutes -&gt; bindPort SAU CUNG!
export async function startupSequence({ connectDb, loadConfig, registerRoutes, bindPort }) {
  // BUG: bindPort chay DAU TIEN -&gt; request toi khi DB &amp; route chua san sang!
  await bindPort();
  await connectDb();
  await loadConfig();
  await registerRoutes();
}

// TODO 3B: Tinh thoi gian drain toi thieu (ms) theo cong thuc Bai 8.3:
//   (readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs
export function computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs = 2000 }) {
  // TODO
  void readinessIntervalSec;
  void failThreshold;
  void safetyMarginMs;
  return 0;
}

// TODO 3C: Sua thu tu tat may tu te (5 loi goi, ung voi 4 y Bai 8.3 + chot chan hard exit) de bit Cua so 2:
//   1. setShuttingDown(true)             -&gt; readiness lap tuc tra 503
//   2. scheduleHardExit(hardLimitMs)     -&gt; dat chot chan hard timeout
//   3. await sleepMs(drainMs)            -&gt; cho LB kip phat hien 503 va rut instance
//   4. await closeServer()               -&gt; ngung nhan ket noi moi, rut can request dang bay
//   5. await disconnectDb()              -&gt; ngat DB sau khi server da dong han
export async function gracefulShutdownOrder({
  setShuttingDown,
  sleepMs,
  drainMs,
  closeServer,
  disconnectDb,
  scheduleHardExit,
  hardLimitMs,
}) {
  // BUG: dong server NGAY khi nhan SIGTERM, khong lat readiness, khong cho LB drain!
  void setShuttingDown;
  void sleepMs;
  void drainMs;
  void scheduleHardExit;
  void hardLimitMs;
  await closeServer();
  await disconnectDb();
}

// === NHIEM VU 4 (Bai 8.4) ===================================================

// TODO 4A: Kiem 3 luat cua configs/smoke-routes.json:
//   - Moi route phai co method === 'GET' (neu khac -&gt; loi 'NON_GET:' + route.path)
//   - Moi route phai co hasParams === false (neu true -&gt; loi 'HAS_PARAMS:' + route.path)
//   - Moi module trong cfg.modules phai xuat hien DUNG 1 lan:
//       * 0 lan -&gt; 'MISSING_MODULE:' + mod
//       * &gt;1 lan -&gt; 'DUPLICATE_MODULE:' + mod
// Tra ve { ok: issues.length === 0, issues }
export function validateSmokeConfig(cfg) {
  // TODO
  void cfg;
  return { ok: false, issues: ['NOT_IMPLEMENTED'] };
}

// TODO 4B: Danh gia ma trang thai HTTP cua 1 route trong smoke test muc 2:
//   - 200 hoac 401 -&gt; { ok: true, mounted: true, reason: statusCode === 200 ? 'PUBLIC_OK' : 'AUTH_MOUNTED' }
//   - 404          -&gt; { ok: false, mounted: false, reason: 'STALE_BUILD_UNMOUNTED' }
//   - khac (5xx..) -&gt; { ok: false, mounted: true, reason: 'UNEXPECTED_STATUS' }
export function evaluateSmokeResponse(statusCode) {
  // BUG: chi chap nhan 200 -&gt; moi route can xac thuc (401) deu bao truot oan!
  if (statusCode === 200) {
    return { ok: true, mounted: true, reason: 'PUBLIC_OK' };
  }
  return { ok: false, mounted: false, reason: 'REJECTED_' + statusCode };
}

// === NHIEM VU 5 (Bai 8.5) ===================================================

// TODO 5A: Chan doan tang hong/cham tu 1 mau curl timing:
//   - Neu sample.tlsError hoac (sample.http_code === 0 &amp;&amp; sample.time_appconnect === 0) -&gt; layer: 'TLS'
//   - Neu sample.http_code === 502 &amp;&amp; sample.backendLogsReceived === 0                 -&gt; layer: 'NGINX_OR_DOCKER'
//   - Neu sample.time_namelookup &gt;= 0.5                                                -&gt; layer: 'DNS'
//   - Neu (sample.time_starttransfer - sample.time_appconnect) &gt;= 1.0                  -&gt; layer: 'APP_OR_NGINX_UPSTREAM'
//   - Neu (sample.time_total - sample.time_starttransfer) &gt;= 1.0                       -&gt; layer: 'RESPONSE_BODY_TRANSFER'
//   - Nguoc lai                                                                        -&gt; layer: 'HEALTHY'
// Tra ve { id: sample.id, layer, appMs, bodyMs } voi appMs = Math.round((ttfb - appconnect)*1000), bodyMs = Math.round((total - ttfb)*1000)
export function diagnoseExternalTiming(sample) {
  // TODO
  void sample;
  return { id: sample.id, layer: 'UNKNOWN', appMs: 0, bodyMs: 0 };
}

// TODO 5B: Kiem han chung chi TLS (Bai 8.5: con &gt; 14 ngay moi dat, &lt;= 14 ngay canh bao)
// Tra ve { ok: daysLeft &gt; minDays, daysLeft, status: daysLeft &lt;= 0 ? 'EXPIRED' : (daysLeft &lt;= minDays ? 'EXPIRING_SOON' : 'VALID') }
export function checkCertExpiry(daysLeft, minDays = 14) {
  // TODO
  void daysLeft;
  void minDays;
  return { ok: false, daysLeft: 0, status: 'UNKNOWN' };
}

// TODO 5C: Danh gia dong thuan da vung (quorum &gt;= minFailLocations moi goi day):
//   - failedRegions = so vung co r.ok === false
//   - failedRegions &gt;= minFailLocations -&gt; { action: 'OUTAGE_PAGE', failedRegions }
//   - failedRegions &gt; 0                 -&gt; { action: 'RUNNER_LOCAL_ISSUE', failedRegions }
//   - failedRegions === 0               -&gt; { action: 'ALL_GREEN', failedRegions: 0 }
export function evaluateMultiRegionQuorum(regions, minFailLocations = 2) {
  // TODO
  void regions;
  void minFailLocations;
  return { action: 'UNKNOWN', failedRegions: 0 };
}

// TODO 5D: Hanh trinh synthetic muc 3 an toan:
//   1. Neu !isSyntheticAccount -&gt; nem Error('SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT')
//   2. Dang nhap -&gt; tao ban ghi (luu createdId) -&gt; doc lai kiem tra -&gt; LUON xoa trong finally!
//   3. Tra ve { ok: true, cleanedUp: true, excludeFromBusinessMetrics: true, createdId }
//      (Neu readNote nem loi, van phai xoa createdId trong finally roi nem lai loi!)
export async function runSafeSyntheticJourney({
  isSyntheticAccount,
  login,
  createNote,
  readNote,
  deleteNote,
}) {
  // BUG 1: Khong kiem tra isSyntheticAccount
  // BUG 2: Khong dung try/finally -&gt; neu readNote loi thi de lai ban ghi rac tren production!
  void isSyntheticAccount;
  const token = await login();
  const createdId = await createNote(token);
  const fetched = await readNote(token, createdId);
  if (!fetched || fetched.id !== createdId) {
    throw new Error('SYNTHETIC_READBACK_MISMATCH');
  }
  await deleteNote(token, createdId);
  return { ok: true, cleanedUp: true, excludeFromBusinessMetrics: false, createdId };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/phieu-kiem-suc-khoe.md
# Phiếu thiết kế &amp; vận hành Health Checks cho LabFlow (Chương 8)

Điền ngắn gọn, cụ thể bằng thông số thật của LabFlow ở từng mục (thay mọi dòng &#96;TODO&#96;). Chạy &#96;node 06-ops-audit.mjs&#96; để tự chấm 8/8 mục.

## 1. Bốn lượt thăm dò &amp; câu hỏi duy nhất
- &#96;/health/live&#96;: TODO
- &#96;/health/ready&#96;: TODO
- Startup (&#96;start_period&#96;): TODO
- &#96;/health/deep&#96;: TODO

## 2. Luật mã trạng thái HTTP (chống bẫy 200-nói-dối)
- Vì sao trả HTTP 200 kèm JSON lỗi là nguy hiểm và công cụ nào bỏ qua JSON: TODO
- Khi Redis lỗi nhưng Postgres sống, &#96;/health/ready&#96; trả mã HTTP nào và trạng thái nào: TODO

## 3. Cấu hình Docker Compose đã vá
- &#96;healthcheck.endpoint&#96; (tương ứng &#96;healthcheck.test&#96; trong &#96;docker-compose.yml&#96;) đổi từ &#96;/health&#96; sang gì và tránh cơn bão kết nối bao nhiêu kết nối (3 replica × 9): TODO
- &#96;start_period&#96; đặt bao nhiêu giây (từ &#96;worst_boot_sec = 22s&#96;): TODO
- &#96;stop_grace_period&#96; đặt bao nhiêu giây (từ &#96;lb_drain_ms = 10s&#96; + &#96;slowest_request = 25s&#96;): TODO

## 4. Trình tự khởi động &amp; tắt máy tử tế
- Cửa sổ 1 (khởi động): bước nào chạy SAU CÙNG: TODO
- Cửa sổ 2 (tắt máy khi nhận &#96;SIGTERM&#96;): ghi đủ 5 lời gọi (ứng với 4 ý Bài 8.3 + chốt chặn hard exit) và trạng thái của &#96;/health/live&#96; trong lúc drain: TODO

## 5. Luật Smoke Test Mức 2 (sau sự cố 02/07/2026)
- Mã HTTP nào ĐẠT và mã nào TRƯỢT (chặn deploy): TODO
- Hai loại route bị CẤM đưa vào smoke test để tránh dương tính giả: TODO
- Nguyên tắc độ phủ theo module (như 52/942 = 5,5%): TODO

## 6. Điểm mù 7 tầng của phép kiểm nội bộ
- Liệt kê các tầng (từ 1 tới 5) mà &#96;docker exec curl localhost:3001&#96; hoàn toàn không nhìn thấy: TODO
- Nêu một ví dụ sự cố xanh-từ-trong nhưng sập-từ-ngoài: TODO

## 7. Ưu tiên kiểm bên ngoài &amp; luật đồng thuận đa vùng
- Bốn thứ tự ưu tiên từ cao tới thấp (kèm ngưỡng hạn chứng chỉ TLS): TODO
- Khi 1/3 vùng báo lỗi so với 2/3 vùng báo lỗi, hành động khác nhau thế nào: TODO

## 8. Kỷ luật Synthetic Check Mức 3 an toàn
- Bốn luật bắt buộc (tài khoản, dọn dẹp, tần suất, kênh cảnh báo): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/01-four-probes-and-status.mjs
import fs from 'node:fs';
import {
  withTimeout,
  handleLivenessProbe,
  handleReadinessProbe,
  auditProbeRules,
} from './lib/health-kit.mjs';

const cases = JSON.parse(
  fs.readFileSync(new URL('./data/probe-audit-cases.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 1A. withTimeout: DB phan hoi cham 250ms voi nguong 80ms phai bi cat som
let timeoutCaught = false;
let timeoutMsg = '';
try {
  const slowDb = new Promise((resolve) =&gt; {
    setTimeout(() =&gt; resolve('LATE_DB_RESULT'), 250);
  });
  await withTimeout(slowDb, 80, 'postgres');
} catch (err) {
  timeoutCaught = true;
  timeoutMsg = err.message;
}
check(
  '1A withTimeout rejects hung dependency',
  timeoutCaught &amp;&amp; timeoutMsg.includes('timeout:postgres:80ms'),
  timeoutCaught ? timeoutMsg : 'DID_NOT_TIMEOUT'
);

// 1B. Liveness doc lap DB + bat event loop wedged (&gt;5000ms)
let dbCalledInLive = false;
const liveWhenDbDown = await handleLivenessProbe({
  eventLoopP99Ms: 2.4,
  thresholdMs: 5000,
  queryDb: async () =&gt; {
    dbCalledInLive = true;
    throw new Error('ECONNREFUSED postgres');
  },
});
check(
  '1B liveness ignores DB outage (no I/O)',
  !dbCalledInLive &amp;&amp; liveWhenDbDown.statusCode === 200 &amp;&amp; liveWhenDbDown.body.status === 'ok',
  'dbCalled=' + dbCalledInLive + ' http=' + liveWhenDbDown.statusCode + ' body=' + JSON.stringify(liveWhenDbDown.body)
);

const liveWhenWedged = await handleLivenessProbe({
  eventLoopP99Ms: 5420,
  thresholdMs: 5000,
});
check(
  '1B liveness flags wedged event loop (&gt;5000ms)',
  liveWhenWedged.statusCode === 503 &amp;&amp; liveWhenWedged.body.status === 'wedged' &amp;&amp; liveWhenWedged.body.eventLoopP99Ms === 5420,
  'http=' + liveWhenWedged.statusCode + ' body=' + JSON.stringify(liveWhenWedged.body)
);

// 1C. Readiness: DB+Redis OK -&gt; 200 ready; Redis down -&gt; 200 degraded; DB down -&gt; 503 not ready; shuttingDown -&gt; 503
const rAllOk = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness DB+Redis OK -&gt; 200 ready',
  rAllOk.statusCode === 200 &amp;&amp; rAllOk.body.status === 'ready' &amp;&amp; rAllOk.body.database === 'ok' &amp;&amp; rAllOk.body.cache === 'ok',
  'http=' + rAllOk.statusCode + ' body=' + JSON.stringify(rAllOk.body)
);

const rRedisDown = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; {
    throw new Error('ECONNREFUSED redis');
  },
});
check(
  '1C readiness Redis down -&gt; 200 degraded (cache is not fatal)',
  rRedisDown.statusCode === 200 &amp;&amp; rRedisDown.body.status === 'degraded' &amp;&amp; rRedisDown.body.database === 'ok' &amp;&amp; rRedisDown.body.cache === 'error',
  'http=' + rRedisDown.statusCode + ' body=' + JSON.stringify(rRedisDown.body)
);

const rDbDown = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; {
    throw new Error('postgres down');
  },
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness DB down -&gt; 503 not ready (no lying 200)',
  rDbDown.statusCode === 503 &amp;&amp; rDbDown.body.status === 'not ready' &amp;&amp; rDbDown.body.database === 'error',
  'http=' + rDbDown.statusCode + ' body=' + JSON.stringify(rDbDown.body)
);

const rShutting = await handleReadinessProbe({
  shuttingDown: true,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness shuttingDown -&gt; 503 shutting down',
  rShutting.statusCode === 503 &amp;&amp; rShutting.body.status === 'shutting down',
  'http=' + rShutting.statusCode + ' body=' + JSON.stringify(rShutting.body)
);

// 1D. Kiem 4 dieu cam ky tren 5 probe mau
const summary = cases.map((c) =&gt; {
  const res = auditProbeRules(c);
  return { id: c.id, ok: res.ok, violations: res.violations, writesPerDay: res.writesPerDayPerContainer };
});
for (const s of summary) {
  console.log('PROBE_AUDIT | ' + s.id + ' | ok=' + s.ok + ' | violations=' + (s.violations.join(',') || 'none') + ' | writesPerDay=' + s.writesPerDay);
}
const p1Ok = summary[0].violations.includes('NO_AUTH');
const p2Ok = summary[1].violations.includes('NO_WRITE') &amp;&amp; summary[1].writesPerDay === 5760;
const p3Ok = summary[2].violations.includes('NO_SLOW_UNBOUNDED');
const p4Ok = summary[3].violations.includes('NO_CASCADE');
const p5Ok = summary[4].ok === true &amp;&amp; summary[4].violations.length === 0;
check(
  '1D auditProbeRules catches all 4 forbidden practices',
  p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok &amp;&amp; p5Ok,
  'p1=' + p1Ok + ' p2=' + p2Ok + ' p3=' + p3Ok + ' p4=' + p4Ok + ' p5=' + p5Ok
);

console.log('TASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/02-liveness-restart-storm.mjs
import fs from 'node:fs';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  auditComposeHealthcheck,
  simulateDbBlip,
  handleLivenessProbe,
} from './lib/health-kit.mjs';

const cfg = JSON.parse(
  fs.readFileSync(new URL('./configs/docker-compose.labflow.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 2A. Kiem phep tinh cu hong tren cau hinh hong (/health) so voi cau hinh da sua (/health/live)
const brokenCfg = {
  ...cfg,
  healthcheck: { ...cfg.healthcheck, endpoint: '/health' },
};
const stormBroken = simulateDbBlip({ cfg: brokenCfg, dbOutageSec: 35 });
console.log('SIM_BROKEN  | ' + JSON.stringify(stormBroken));
check(
  '2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm',
  stormBroken.timeToUnhealthySec === 30 &amp;&amp;
    stormBroken.restartedContainers === 3 &amp;&amp;
    stormBroken.reconnectStormConnections === 27 &amp;&amp;
    stormBroken.containerLogsLost === true &amp;&amp;
    stormBroken.inFlightKilled === true,
  'tUnhealthy=' + stormBroken.timeToUnhealthySec + 's restarts=' + stormBroken.restartedContainers + ' stormConns=' + stormBroken.reconnectStormConnections
);

// 2B. Chay mo phong tren chinh configs/docker-compose.labflow.json nguoi hoc da sua
const simCurrent = simulateDbBlip({ cfg, dbOutageSec: 35 });
console.log('SIM_CURRENT | ' + JSON.stringify(simCurrent));
check(
  '2B current compose config survives 35s DB blip with 0 restarts',
  simCurrent.dependsOnDb === false &amp;&amp;
    simCurrent.restartedContainers === 0 &amp;&amp;
    simCurrent.reconnectStormConnections === 0 &amp;&amp;
    simCurrent.containerLogsLost === false &amp;&amp;
    simCurrent.trafficPausedViaReadiness === true,
  'endpoint=' + cfg.healthcheck.endpoint + ' restarts=' + simCurrent.restartedContainers + ' stormConns=' + simCurrent.reconnectStormConnections
);

// 2C. Kiem toan bo 3 tieu chi trong docker-compose.labflow.json
const composeAudit = auditComposeHealthcheck(cfg);
check(
  '2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules',
  composeAudit.ok === true &amp;&amp; composeAudit.issues.length === 0,
  'endpoint=' + cfg.healthcheck.endpoint + ' start_period=' + cfg.healthcheck.start_period_sec + 's stop_grace=' + cfg.stop_grace_period_sec + 's issues=' + (composeAudit.issues.join(',') || 'none')
);

// 2D. Do that event-loop delay p99 bang node:perf_hooks (khong chan vong lap)
const lag = monitorEventLoopDelay({ resolution: 20 });
lag.enable();
await new Promise((r) =&gt; setTimeout(r, 120));
const measuredP99Ms = lag.percentile(99) / 1e6;
lag.disable();
const liveReal = await handleLivenessProbe({ eventLoopP99Ms: measuredP99Ms, thresholdMs: 5000 });
check(
  '2D live event-loop p99 probe returns 200 on healthy Node process',
  liveReal.statusCode === 200 &amp;&amp; liveReal.body.status === 'ok' &amp;&amp; measuredP99Ms &lt; 5000,
  'http=' + liveReal.statusCode + ' status=' + liveReal.body.status + ' thresholdMs=5000'
);

console.log('TASK 2 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/03-readiness-deploy-window.mjs
import fs from 'node:fs';
import {
  startupSequence,
  computeMinDrainMs,
  gracefulShutdownOrder,
  auditComposeHealthcheck,
} from './lib/health-kit.mjs';

const cfg = JSON.parse(
  fs.readFileSync(new URL('./configs/docker-compose.labflow.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 3A. Cua so 1: bindPort PHAI chay SAU CUNG
const bootTrace = [];
await startupSequence({
  connectDb: async () =&gt; bootTrace.push('connectDb'),
  loadConfig: async () =&gt; bootTrace.push('loadConfig'),
  registerRoutes: async () =&gt; bootTrace.push('registerRoutes'),
  bindPort: async () =&gt; bootTrace.push('bindPort'),
});
check(
  '3A startup sequence binds port LAST (closes Window 1)',
  bootTrace.join('-&gt;') === 'connectDb-&gt;loadConfig-&gt;registerRoutes-&gt;bindPort',
  bootTrace.join(' -&gt; ')
);

// 3B. Tinh thoi gian drain toi thieu theo cong thuc Bai 8.3 (2 tinh huong gia dinh chat hon de tap tinh):
// Mau 1 (nginx hoi moi 5s, 2 lan truot, bien 2000ms) -&gt; (5 + 2*5)*1000 + 2000 = 17000ms
const drainCalc = computeMinDrainMs({ readinessIntervalSec: 5, failThreshold: 2, safetyMarginMs: 2000 });
// Mau 2 (can tren chat cho chu ky 15s, retries 3, cong them 1 chu ky dem = 60000ms; Bai 8.3 noi "toi 45s" la 3x15s)
const drainStrict = computeMinDrainMs({ readinessIntervalSec: 15, failThreshold: 3, safetyMarginMs: 0 });
check(
  '3B computeMinDrainMs matches polling formula',
  drainCalc === 17000 &amp;&amp; drainStrict === 60000,
  'nginxSample=' + drainCalc + 'ms strictDocker=' + drainStrict + 'ms'
);

// 3C. Cua so 2: SIGTERM -&gt; shuttingDown=true -&gt; hardExit -&gt; sleep(drain) -&gt; closeServer -&gt; disconnectDb
const shutdownTrace = [];
let readyFlag = true;
let hardLimitSeen = 0;
let drainSleptMs = 0;

await gracefulShutdownOrder({
  setShuttingDown: (val) =&gt; {
    readyFlag = !val;
    shutdownTrace.push('setShuttingDown(' + val + ')');
  },
  scheduleHardExit: (ms) =&gt; {
    hardLimitSeen = ms;
    shutdownTrace.push('scheduleHardExit(' + ms + ')');
  },
  sleepMs: async (ms) =&gt; {
    drainSleptMs = ms;
    shutdownTrace.push('sleep(' + ms + ')');
  },
  closeServer: async () =&gt; {
    shutdownTrace.push('closeServer');
  },
  disconnectDb: async () =&gt; {
    shutdownTrace.push('disconnectDb');
  },
  // 10000ms = muc thoa hiep thuc te 5-10s cua Bai 8.3 cho nginx (khong bat deploy cho 45-60s)
  drainMs: 10000,
  hardLimitMs: 38000,
});

const expectedOrder = 'setShuttingDown(true)-&gt;scheduleHardExit(38000)-&gt;sleep(10000)-&gt;closeServer-&gt;disconnectDb';
check(
  '3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2)',
  shutdownTrace.join('-&gt;') === expectedOrder &amp;&amp; readyFlag === false &amp;&amp; drainSleptMs === 10000 &amp;&amp; hardLimitSeen === 38000,
  shutdownTrace.join(' -&gt; ')
);

// 3D. Kiem ngan sach stop_grace_period &amp; start_period trong docker-compose.labflow.json
const graceBudgetNeeded = cfg.lb_drain_ms / 1000 + cfg.slowest_request_sec;
const bootBudgetNeeded = cfg.worst_boot_sec * 2;
const composeCheck = auditComposeHealthcheck(cfg);
check(
  '3D stop_grace_period &gt;= drain+slowest (' + graceBudgetNeeded + 's) and start_period &gt;= 2x boot (' + bootBudgetNeeded + 's)',
  cfg.stop_grace_period_sec &gt;= graceBudgetNeeded &amp;&amp;
    cfg.healthcheck.start_period_sec &gt;= bootBudgetNeeded &amp;&amp;
    composeCheck.ok,
  'stop_grace=' + cfg.stop_grace_period_sec + 's (need&gt;=' + graceBudgetNeeded + 's) start_period=' + cfg.healthcheck.start_period_sec + 's (need&gt;=' + bootBudgetNeeded + 's)'
);

console.log('TASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/04-depth-ladder-smoke.mjs
import fs from 'node:fs';
import { validateSmokeConfig, evaluateSmokeResponse } from './lib/health-kit.mjs';

const smokeCfg = JSON.parse(
  fs.readFileSync(new URL('./configs/smoke-routes.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 4A. Kiem 3 luat cua smoke-routes.json
const cfgRes = validateSmokeConfig(smokeCfg);
check(
  '4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module)',
  cfgRes.ok === true &amp;&amp; cfgRes.issues.length === 0 &amp;&amp; smokeCfg.routes.length === smokeCfg.modules.length,
  'routes=' + smokeCfg.routes.length + '/' + smokeCfg.modules.length + ' issues=' + (cfgRes.issues.join(',') || 'none')
);

// 4B. Kiem evaluateSmokeResponse: 200 -&gt; ok, 401 -&gt; ok, 404 -&gt; STALE_BUILD_UNMOUNTED, 500 -&gt; fail
const r200 = evaluateSmokeResponse(200);
const r401 = evaluateSmokeResponse(401);
const r404 = evaluateSmokeResponse(404);
const r500 = evaluateSmokeResponse(500);
check(
  '4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500',
  r200.ok &amp;&amp; r401.ok &amp;&amp; !r404.ok &amp;&amp; r404.reason === 'STALE_BUILD_UNMOUNTED' &amp;&amp; !r500.ok,
  '200=' + r200.ok + ' 401=' + r401.ok + ' 404=' + r404.reason + ' 500=' + r500.reason
);

// 4C. Tai hien su co 02/07/2026: build cu thieu router equipment-loans (va gifs)
// Trong khi ca 3 probe (/health/live, /health, /health/ready) deu tra 200!
const staleBuildResponses = {
  '/api/v1/courses': 200,
  '/api/v1/bookings': 401,
  '/api/v1/equipment-loans': 404,
  '/api/v1/notes': 401,
  '/api/v1/auth/me': 401,
  '/api/v1/gifs': 404,
};
const staleResults = smokeCfg.routes.map((r) =&gt; {
  const code = staleBuildResponses[r.path] ?? 404;
  return { path: r.path, code, ...evaluateSmokeResponse(code) };
});
const staleFailedPaths = staleResults.filter((x) =&gt; !x.ok).map((x) =&gt; x.path + '(' + x.code + ')');
console.log('STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=' + (staleFailedPaths.join(', ') || 'none'));
check(
  '4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs',
  staleFailedPaths.includes('/api/v1/equipment-loans(404)') &amp;&amp; staleFailedPaths.includes('/api/v1/gifs(404)'),
  'caught=' + staleFailedPaths.join(', ')
);

// 4D. Build moi du 6 module -&gt; tat ca 200/401 -&gt; 0 truot
const freshBuildResponses = {
  '/api/v1/courses': 200,
  '/api/v1/bookings': 401,
  '/api/v1/equipment-loans': 401,
  '/api/v1/notes': 401,
  '/api/v1/auth/me': 401,
  '/api/v1/gifs': 401,
};
const freshResults = smokeCfg.routes.map((r) =&gt; {
  const code = freshBuildResponses[r.path] ?? 404;
  return { path: r.path, code, ...evaluateSmokeResponse(code) };
});
const freshFailed = freshResults.filter((x) =&gt; !x.ok);
check(
  '4D Level-2 smoke test passes fresh build (200 public + 401 auth)',
  freshFailed.length === 0 &amp;&amp; freshResults.length === 6,
  'passed=' + (freshResults.length - freshFailed.length) + '/' + freshResults.length
);

console.log('TASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/05-external-blackbox-synthetic.mjs
import fs from 'node:fs';
import {
  diagnoseExternalTiming,
  checkCertExpiry,
  evaluateMultiRegionQuorum,
  runSafeSyntheticJourney,
} from './lib/health-kit.mjs';

const extData = JSON.parse(
  fs.readFileSync(new URL('./data/curl-timings.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 5A. Chan doan 5 su co tu curl timing 7 tang
const expectedLayers = {
  'inc-dns': 'DNS',
  'inc-tls-expired': 'TLS',
  'inc-nginx-502': 'NGINX_OR_DOCKER',
  'inc-app-slow': 'APP_OR_NGINX_UPSTREAM',
  'inc-payload-slow': 'RESPONSE_BODY_TRANSFER',
};
const diagResults = extData.curlSamples.map((s) =&gt; diagnoseExternalTiming(s));
for (const d of diagResults) {
  console.log('CURL_DIAG | ' + d.id + ' | layer=' + d.layer + ' | appMs=' + d.appMs + ' | bodyMs=' + d.bodyMs);
}
const allLayersOk = diagResults.every((d) =&gt; d.layer === expectedLayers[d.id]);
check(
  '5A diagnoseExternalTiming isolates all 5 layers accurately',
  allLayersOk,
  diagResults.map((d) =&gt; d.id + '=' + d.layer).join(', ')
);

// 5B. Han chung chi TLS &gt; 14 ngay
const certResults = extData.certChecks.map((c) =&gt; ({ domain: c.domain, ...checkCertExpiry(c.daysLeft, 14) }));
for (const c of certResults) {
  console.log('CERT_CHECK | ' + c.domain + ' | daysLeft=' + c.daysLeft + ' | ok=' + c.ok + ' | status=' + c.status);
}
const certOk =
  certResults[0].ok === true &amp;&amp;
  certResults[0].status === 'VALID' &amp;&amp;
  certResults[1].ok === false &amp;&amp;
  certResults[1].status === 'EXPIRING_SOON' &amp;&amp;
  certResults[2].ok === false &amp;&amp;
  certResults[2].status === 'EXPIRING_SOON' &amp;&amp;
  certResults[3].ok === false &amp;&amp;
  certResults[3].status === 'EXPIRED';
check(
  '5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1)',
  certOk,
  certResults.map((c) =&gt; c.daysLeft + 'd:' + c.status).join(', ')
);

// 5C. Dong thuan da vung (quorum &gt;= 2 moi page)
const qResults = extData.quorumCases.map((q) =&gt; ({ id: q.id, ...evaluateMultiRegionQuorum(q.regions, 2) }));
for (const q of qResults) {
  console.log('QUORUM | ' + q.id + ' | failed=' + q.failedRegions + ' | action=' + q.action);
}
const quorumOk =
  qResults[0].action === 'RUNNER_LOCAL_ISSUE' &amp;&amp;
  qResults[1].action === 'OUTAGE_PAGE' &amp;&amp;
  qResults[2].action === 'ALL_GREEN';
check(
  '5C multi-region quorum prevents single-runner false pages',
  quorumOk,
  qResults.map((q) =&gt; q.id + '=' + q.action).join(', ')
);

// 5D. Synthetic check muc 3 an toan:
//   (1) Tu choi tai khoan thuong
let nonSynthRejected = false;
try {
  await runSafeSyntheticJourney({
    isSyntheticAccount: false,
    login: async () =&gt; 'tok',
    createNote: async () =&gt; 'n1',
    readNote: async () =&gt; ({ id: 'n1' }),
    deleteNote: async () =&gt; {},
  });
} catch (err) {
  nonSynthRejected = err.message === 'SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT';
}
check(
  '5D-1 synthetic rejects non-dedicated account',
  nonSynthRejected,
  'rejected=' + nonSynthRejected
);

//   (2) Hanh trinh thanh cong: tao -&gt; doc -&gt; xoa + excludeFromBusinessMetrics=true
const dbNotes = new Set();
const okSynth = await runSafeSyntheticJourney({
  isSyntheticAccount: true,
  login: async () =&gt; 'synth-token',
  createNote: async () =&gt; {
    dbNotes.add('note-synth-1');
    return 'note-synth-1';
  },
  readNote: async (_tok, id) =&gt; (dbNotes.has(id) ? { id } : null),
  deleteNote: async (_tok, id) =&gt; {
    dbNotes.delete(id);
  },
});
check(
  '5D-2 synthetic journey cleans up and excludes business metrics',
  okSynth.ok &amp;&amp; okSynth.cleanedUp &amp;&amp; okSynth.excludeFromBusinessMetrics === true &amp;&amp; dbNotes.size === 0,
  'remainingNotes=' + dbNotes.size + ' excludeMetrics=' + okSynth.excludeFromBusinessMetrics
);

//   (3) Khi readNote loi giua chung, finally VAN phai xoa ban ghi rac!
const dbNotesFail = new Set();
let readErrCaught = false;
try {
  await runSafeSyntheticJourney({
    isSyntheticAccount: true,
    login: async () =&gt; 'synth-token',
    createNote: async () =&gt; {
      dbNotesFail.add('note-synth-2');
      return 'note-synth-2';
    },
    readNote: async () =&gt; {
      throw new Error('simulated read timeout');
    },
    deleteNote: async (_tok, id) =&gt; {
      dbNotesFail.delete(id);
    },
  });
} catch {
  readErrCaught = true;
}
check(
  '5D-3 synthetic deletes created record in finally even when readback fails',
  readErrCaught &amp;&amp; dbNotesFail.size === 0,
  'errCaught=' + readErrCaught + ' remainingNotes=' + dbNotesFail.size
);

console.log('TASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/06-ops-audit.mjs
import fs from 'node:fs';

const text = fs.readFileSync(new URL('./phieu-kiem-suc-khoe.md', import.meta.url), 'utf8');

const sections = text.split(/^## /m).slice(1);
const byNum = new Map();
for (const s of sections) {
  const m = s.match(/^(&#92;d+)&#92;./);
  if (m) byNum.set(Number(m[1]), s);
}

const checks = [
  {
    n: 1,
    name: 'Four probes &amp; distinct questions',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /&#92;/health&#92;/live/i.test(s) &amp;&amp;
      /&#92;/health&#92;/ready/i.test(s) &amp;&amp;
      /start_period|startup/i.test(s) &amp;&amp;
      /deep|chẩn đoán|chan doan/i.test(s),
  },
  {
    n: 2,
    name: 'HTTP status contract &amp; Redis degraded',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /200/.test(s) &amp;&amp;
      /503/.test(s) &amp;&amp;
      /degraded/i.test(s) &amp;&amp;
      /redis|cache/i.test(s),
  },
  {
    n: 3,
    name: 'Fixed Docker Compose healthcheck &amp; grace math',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /&#92;/health&#92;/live/i.test(s) &amp;&amp;
      /27/.test(s) &amp;&amp;
      /(4[4-9]|5&#92;d|6&#92;d)/.test(s) &amp;&amp;
      /(3[5-9]|4&#92;d|5&#92;d)/.test(s),
  },
  {
    n: 4,
    name: 'Startup bind-last &amp; 5-call SIGTERM drain',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /listen|bind/i.test(s) &amp;&amp;
      /503/.test(s) &amp;&amp;
      /drain|chờ|cho/i.test(s) &amp;&amp;
      /server&#92;.close/i.test(s) &amp;&amp;
      /200/.test(s),
  },
  {
    n: 5,
    name: 'Level-2 smoke test rules (non-404, GET, 1/module)',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /401/.test(s) &amp;&amp;
      /404/.test(s) &amp;&amp;
      /POST/i.test(s) &amp;&amp;
      /module|router/i.test(s),
  },
  {
    n: 6,
    name: '7-layer blind spot of internal checks',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /DNS/i.test(s) &amp;&amp;
      /TLS|chứng chỉ|chung chi/i.test(s) &amp;&amp;
      /nginx/i.test(s),
  },
  {
    n: 7,
    name: 'External priority order &amp; multi-region quorum',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /14/.test(s) &amp;&amp;
      /401/.test(s) &amp;&amp;
      /(quorum|đồng thuận|dong thuan|2&#92;/3|2 vùng|2 vung)/i.test(s),
  },
  {
    n: 8,
    name: 'Safe Level-3 synthetic discipline',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /(tài khoản riêng|tai khoan rieng|dedicated|synthetic)/i.test(s) &amp;&amp;
      /(dọn|don|delete|finally)/i.test(s) &amp;&amp;
      /(5 phút|5 phut|5m)/i.test(s),
  },
];

let score = 0;
for (const c of checks) {
  const body = byNum.get(c.n) || '';
  const ok = body.length &gt; 40 &amp;&amp; c.test(body);
  if (ok) score++;
  console.log((ok ? 'PASS' : 'FAIL') + ' | Section ' + c.n + ': ' + c.name);
}

console.log('OPS AUDIT SCORE : ' + score + '/8');
console.log('TASK 6A AUDIT : ' + (score === 8 ? 'PASS' : 'FAIL'));
process.exit(score === 8 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/serve-health-demo.mjs
import fs from 'node:fs';
import http from 'node:http';
import {
  handleLivenessProbe,
  handleReadinessProbe,
  gracefulShutdownOrder,
  evaluateSmokeResponse,
  runSafeSyntheticJourney,
} from './lib/health-kit.mjs';

const PORT_OLD = 19540;
const PORT_NEW = 19541;
const PORT_PROXY = 19542;
const PORT_STALE = 19543;

const smokeCfg = JSON.parse(
  fs.readFileSync(new URL('./configs/smoke-routes.json', import.meta.url), 'utf8')
);

// Chot chan an toan: khong bao gio treo qua 15 giay
const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: serve-health-demo exceeded 15s');
  process.exit(2);
}, 15000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createLabflowInstance({ name, mountEquipmentLoans = true }) {
  const state = {
    dbOk: true,
    redisOk: true,
    shuttingDown: false,
    notes: new Map(),
    businessNotesCreated: 0,
    nextNoteId: 1,
  };

  const server = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const path = url.pathname;

    if (req.method === 'GET' &amp;&amp; path === '/health/live') {
      const r = await handleLivenessProbe({
        eventLoopP99Ms: 1.5,
        thresholdMs: 5000,
        queryDb: async () =&gt; {
          if (!state.dbOk) throw new Error('DB_DOWN');
          return 1;
        },
      });
      res.writeHead(r.statusCode, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(r.body));
    }

    if (req.method === 'GET' &amp;&amp; path === '/health/ready') {
      const r = await handleReadinessProbe({
        shuttingDown: state.shuttingDown,
        queryDb: async () =&gt; {
          if (!state.dbOk) throw new Error('DB_DOWN');
          return 1;
        },
        pingRedis: async () =&gt; {
          if (!state.redisOk) throw new Error('REDIS_DOWN');
          return 'PONG';
        },
      });
      res.writeHead(r.statusCode, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(r.body));
    }

    if (req.method === 'GET' &amp;&amp; path === '/api/v1/courses') {
      // Gia lap xu ly nhe 25ms de co request dang bay khi deploy
      await sleep(25);
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ instance: name, courses: ['obs', 'nodejs'] }));
    }

    if (req.method === 'POST' &amp;&amp; path === '/api/v1/auth/login') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const token = body.email === 'synthetic@labflow.internal' ? 'SYNTH_TOKEN' : 'USER_TOKEN';
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ token }));
    }

    const authProtected = ['/api/v1/bookings', '/api/v1/notes', '/api/v1/auth/me', '/api/v1/gifs'];
    if (mountEquipmentLoans) authProtected.push('/api/v1/equipment-loans');

    if (req.method === 'GET' &amp;&amp; authProtected.includes(path)) {
      const auth = req.headers.authorization || '';
      if (!auth.startsWith('Bearer ')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, path }));
    }

    if (req.method === 'POST' &amp;&amp; path === '/api/v1/notes') {
      const auth = req.headers.authorization || '';
      if (!auth.startsWith('Bearer ')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      const isSynth = auth === 'Bearer SYNTH_TOKEN';
      const id = 'n-' + state.nextNoteId++;
      state.notes.set(id, { id, synthetic: isSynth });
      if (!isSynth) state.businessNotesCreated++;
      res.writeHead(201, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id }));
    }

    const noteMatch = path.match(/^&#92;/api&#92;/v1&#92;/notes&#92;/(n-&#92;d+)$/);
    if (noteMatch) {
      const id = noteMatch[1];
      if (req.method === 'GET') {
        const item = state.notes.get(id);
        if (!item) {
          res.writeHead(404, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'not found' }));
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(JSON.stringify(item));
      }
      if (req.method === 'DELETE') {
        state.notes.delete(id);
        res.writeHead(204);
        return res.end();
      }
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found', path }));
  });

  const closeForce = () =&gt;
    new Promise((resolve) =&gt; {
      server.close(() =&gt; resolve());
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    });

  return { server, state, closeForce };
}

function createMiniProxy(targets) {
  const pool = targets.map((t) =&gt; ({ ...t, ready: true, failStreak: 0 }));
  let rr = 0;

  const pollTimer = setInterval(async () =&gt; {
    for (const u of pool) {
      try {
        const res = await fetch('http://127.0.0.1:' + u.port + '/health/ready', {
          signal: AbortSignal.timeout(150),
        });
        if (res.status === 200) {
          u.ready = true;
          u.failStreak = 0;
        } else {
          u.failStreak++;
          if (u.failStreak &gt;= 1) u.ready = false;
        }
      } catch {
        u.failStreak++;
        if (u.failStreak &gt;= 1) u.ready = false;
      }
    }
  }, 80);
  pollTimer.unref();

  const server = http.createServer(async (req, res) =&gt; {
    const active = pool.filter((u) =&gt; u.ready);
    if (active.length === 0) {
      res.writeHead(503, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'no_ready_upstream' }));
    }
    const target = active[rr++ % active.length];
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const upRes = await fetch('http://127.0.0.1:' + target.port + req.url, {
        method: req.method,
        headers: {
          'content-type': req.headers['content-type'] || 'application/json',
          ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}),
        },
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        signal: AbortSignal.timeout(500),
      });
      const text = await upRes.text();
      res.writeHead(upRes.status, {
        'content-type': upRes.headers.get('content-type') || 'application/json',
        'x-upstream': target.name,
      });
      res.end(text);
    } catch {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'bad_gateway', upstream: target.name }));
    }
  });

  const stop = () =&gt;
    new Promise((resolve) =&gt; {
      clearInterval(pollTimer);
      server.close(() =&gt; resolve());
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    });

  return { server, pool, stop };
}

async function listenOn(server, port) {
  await new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

const oldInst = createLabflowInstance({ name: 'old-build', mountEquipmentLoans: false });
const newInst = createLabflowInstance({ name: 'new-build', mountEquipmentLoans: true });
const proxy = createMiniProxy([
  { name: 'old-build', port: PORT_OLD },
  { name: 'new-build', port: PORT_NEW },
]);

try {
  await listenOn(oldInst.server, PORT_OLD);
  await listenOn(newInst.server, PORT_NEW);
  await listenOn(proxy.server, PORT_PROXY);

  // PHASE 1: Live HTTP probe contract tren :19541
  newInst.state.redisOk = false;
  const pDegraded = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/ready');
  const pDegradedBody = await pDegraded.json();
  newInst.state.dbOk = false;
  const pDbDownReady = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/ready');
  const pDbDownLive = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/live');
  newInst.state.dbOk = true;
  newInst.state.redisOk = true;
  console.log('PHASE1_PROBES | redisDownReady=' + pDegraded.status + '/' + pDegradedBody.status + ' dbDownReady=' + pDbDownReady.status + ' dbDownLive=' + pDbDownLive.status);
  check(
    'Phase 1 live HTTP probes enforce status contract',
    pDegraded.status === 200 &amp;&amp; pDegradedBody.status === 'degraded' &amp;&amp; pDbDownReady.status === 503 &amp;&amp; pDbDownLive.status === 200,
    'redisDown=' + pDegraded.status + ' dbDownReady=' + pDbDownReady.status + ' dbDownLive=' + pDbDownLive.status
  );

  // PHASE 2: Live rolling deploy (tat old-build bang gracefulShutdownOrder trong khi traffic chay qua proxy :19542)
  let totalReqs = 0;
  let ok200 = 0;
  let err502 = 0;
  let liveStatusDuringDrain = 0;
  let readyStatusDuringDrain = 0;
  let stopTraffic = false;

  const trafficLoop = (async () =&gt; {
    while (!stopTraffic) {
      totalReqs++;
      try {
        const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/courses');
        if (r.status === 200) ok200++;
        else if (r.status === 502) err502++;
      } catch {
        err502++;
      }
      await sleep(25);
    }
  })();

  await sleep(120);
  await gracefulShutdownOrder({
    setShuttingDown: (val) =&gt; {
      oldInst.state.shuttingDown = val;
    },
    scheduleHardExit: () =&gt; {},
    sleepMs: async (ms) =&gt; {
      await sleep(Math.min(ms, 260));
      const [lv, rd] = await Promise.all([
        fetch('http://127.0.0.1:' + PORT_OLD + '/health/live'),
        fetch('http://127.0.0.1:' + PORT_OLD + '/health/ready'),
      ]);
      liveStatusDuringDrain = lv.status;
      readyStatusDuringDrain = rd.status;
      await sleep(120);
    },
    closeServer: async () =&gt; {
      await oldInst.closeForce();
    },
    disconnectDb: async () =&gt; {},
    drainMs: 380,
    hardLimitMs: 5000,
  });

  await sleep(150);
  stopTraffic = true;
  await trafficLoop;
  console.log(
    'PHASE2_DEPLOY | totalReqs=' + totalReqs + ' ok200=' + ok200 + ' err502=' + err502 +
    ' drainLive=' + liveStatusDuringDrain + ' drainReady=' + readyStatusDuringDrain
  );
  check(
    'Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain',
    err502 === 0 &amp;&amp; ok200 === totalReqs &amp;&amp; totalReqs &gt;= 5 &amp;&amp; liveStatusDuringDrain === 200 &amp;&amp; readyStatusDuringDrain === 503,
    'ok=' + ok200 + '/' + totalReqs + ' err502=' + err502 + ' drainLive=' + liveStatusDuringDrain + ' drainReady=' + readyStatusDuringDrain
  );

  // PHASE 3: Live HTTP Smoke Test muc 2 tren build cu (bat 404) va build moi (pass 6/6)
  const staleInst = createLabflowInstance({ name: 'stale-build', mountEquipmentLoans: false });
  await listenOn(staleInst.server, PORT_STALE);
  const runSmoke = async (port) =&gt; {
    const failed = [];
    for (const r of smokeCfg.routes) {
      const res = await fetch('http://127.0.0.1:' + port + r.path, { method: r.method });
      const ev = evaluateSmokeResponse(res.status);
      if (!ev.ok) failed.push(r.path + ':' + res.status);
    }
    return failed;
  };
  const staleFailed = await runSmoke(PORT_STALE);
  const freshFailed = await runSmoke(PORT_NEW);
  await staleInst.closeForce();
  console.log('PHASE3_SMOKE  | staleFailed=' + (staleFailed.join(',') || 'none') + ' | freshFailed=' + (freshFailed.join(',') || 'none'));
  check(
    'Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401)',
    staleFailed.includes('/api/v1/equipment-loans:404') &amp;&amp; freshFailed.length === 0,
    'staleBlocked=' + staleFailed.join(',') + ' freshFailed=' + freshFailed.length
  );

  // PHASE 4: Live Synthetic Check muc 3 qua Mini-Proxy (:19542)
  const synthRes = await runSafeSyntheticJourney({
    isSyntheticAccount: true,
    login: async () =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'synthetic@labflow.internal' }),
      });
      return (await r.json()).token;
    },
    createNote: async (token) =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'synthetic-check' }),
      });
      return (await r.json()).id;
    },
    readNote: async (token, id) =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes/' + id, {
        headers: { authorization: 'Bearer ' + token },
      });
      return r.status === 200 ? r.json() : null;
    },
    deleteNote: async (token, id) =&gt; {
      await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes/' + id, {
        method: 'DELETE',
        headers: { authorization: 'Bearer ' + token },
      });
    },
  });
  console.log(
    'PHASE4_SYNTH  | ok=' + synthRes.ok + ' cleanedUp=' + synthRes.cleanedUp +
    ' remainingNotes=' + newInst.state.notes.size +
    ' businessMetricNotes=' + newInst.state.businessNotesCreated
  );
  check(
    'Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0',
    synthRes.ok &amp;&amp; synthRes.cleanedUp &amp;&amp; synthRes.excludeFromBusinessMetrics &amp;&amp; newInst.state.notes.size === 0 &amp;&amp; newInst.state.businessNotesCreated === 0,
    'remainingNotes=' + newInst.state.notes.size + ' businessMetric=' + newInst.state.businessNotesCreated
  );
} finally {
  await proxy.stop();
  await oldInst.closeForce();
  await newInst.closeForce();
  clearTimeout(killTimer);
}

console.log('TASK 6B AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Separate the four probes, kill the lying HTTP 200, and enforce the four forbidden rules</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Lesson 8.1</a> shows that liveness and readiness trigger <em>opposite</em> automated actions (restart vs. stop routing), and every orchestrator branches on the <strong>HTTP status code</strong>, not your JSON body. First, run the starter script inside <code>obs-lab-8/</code> to witness all four bugs live:</p>
<pre><code class="language-bash">cd obs-lab-8
node 01-four-probes-and-status.mjs</code></pre>
<div class="out">FAIL | 1A withTimeout rejects hung dependency -&gt; DID_NOT_TIMEOUT
FAIL | 1B liveness ignores DB outage (no I/O) -&gt; dbCalled=true http=503 body={"status":"error","database":"disconnected"}
FAIL | 1B liveness flags wedged event loop (&gt;5000ms) -&gt; http=200 body={"status":"ok"}
FAIL | 1C readiness DB+Redis OK -&gt; 200 ready -&gt; http=200 body={"status":"ready","database":"ok"}
FAIL | 1C readiness Redis down -&gt; 200 degraded (cache is not fatal) -&gt; http=200 body={"status":"ready","database":"ok"}
FAIL | 1C readiness DB down -&gt; 503 not ready (no lying 200) -&gt; http=200 body={"status":"error","database":"disconnected"}
FAIL | 1C readiness shuttingDown -&gt; 503 shutting down -&gt; http=200 body={"status":"ready","database":"ok"}
PROBE_AUDIT | p1-auth-probe | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p2-write-probe | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p3-slow-unbounded | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p4-cascading-ready | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p5-clean-ready | ok=true | violations=none | writesPerDay=0
FAIL | 1D auditProbeRules catches all 4 forbidden practices -&gt; p1=false p2=false p3=false p4=false p5=true
TASK 1 AUDIT : FAIL</div>
<p>Read the failure lines carefully: <code>withTimeout</code> never aborted the slow DB promise, <code>handleLivenessProbe</code> called <code>queryDb()</code> (<code>dbCalled=true</code>), <code>handleReadinessProbe</code> returned <code>HTTP 200</code> even when Postgres threw an error, and <code>auditProbeRules</code> missed all four forbidden practices.</p>
<p><strong>What to implement in <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>withTimeout(promise, ms, label)</code>: race <code>promise</code> against a timer rejecting with <code>new Error(&#39;timeout:&#39; + label + &#39;:&#39; + ms + &#39;ms&#39;)</code>, and call <code>clearTimeout</code> in <code>.finally()</code> so no timer lingers.</li>
  <li><code>handleLivenessProbe({ eventLoopP99Ms, thresholdMs })</code>: remove all DB/I/O calls. Return <code>503</code> with <code>{ status: &#39;wedged&#39;, eventLoopP99Ms: Math.round(eventLoopP99Ms) }</code> only when <code>eventLoopP99Ms &gt; thresholdMs</code> (default <code>5000</code>); otherwise <code>200</code> with <code>{ status: &#39;ok&#39;, eventLoopP99Ms }</code>.</li>
  <li><code>handleReadinessProbe({ shuttingDown, queryDb, pingRedis })</code>: if <code>shuttingDown</code> is true, immediately return <code>503 { status: &#39;shutting down&#39; }</code>. Otherwise run <code>withTimeout(queryDb(), 2000, &#39;db&#39;)</code> and <code>withTimeout(pingRedis(), 1000, &#39;redis&#39;)</code> in parallel via <code>Promise.allSettled</code>. DB failed → <code>503 { status: &#39;not ready&#39;, database: &#39;error&#39;, cache }</code>; DB ok &amp; Redis failed → <code>200 { status: &#39;degraded&#39;, database: &#39;ok&#39;, cache: &#39;error&#39; }</code> (Redis is a cache, not fatal); both ok → <code>200 { status: &#39;ready&#39;, database: &#39;ok&#39;, cache: &#39;ok&#39; }</code>.</li>
  <li><code>auditProbeRules(spec)</code>: flag <code>NO_AUTH</code>, <code>NO_WRITE</code> (computing <code>Math.floor(86400 / spec.intervalSec)</code> = <code>5760</code> rows/day/container at 15s), <code>NO_SLOW_UNBOUNDED</code> (when <code>!hasExplicitTimeout || observedLatencyMs &gt;= timeoutSec * 1000</code>), and <code>NO_CASCADE</code>.</li>
</ol>
<p>Re-run <code>node 01-four-probes-and-status.mjs</code>. Expected output:</p>
<div class="out">PASS | 1A withTimeout rejects hung dependency -&gt; timeout:postgres:80ms
PASS | 1B liveness ignores DB outage (no I/O) -&gt; dbCalled=false http=200 body={"status":"ok","eventLoopP99Ms":2}
PASS | 1B liveness flags wedged event loop (&gt;5000ms) -&gt; http=503 body={"status":"wedged","eventLoopP99Ms":5420}
PASS | 1C readiness DB+Redis OK -&gt; 200 ready -&gt; http=200 body={"status":"ready","database":"ok","cache":"ok"}
PASS | 1C readiness Redis down -&gt; 200 degraded (cache is not fatal) -&gt; http=200 body={"status":"degraded","database":"ok","cache":"error"}
PASS | 1C readiness DB down -&gt; 503 not ready (no lying 200) -&gt; http=503 body={"status":"not ready","database":"error","cache":"ok"}
PASS | 1C readiness shuttingDown -&gt; 503 shutting down -&gt; http=503 body={"status":"shutting down"}
PROBE_AUDIT | p1-auth-probe | ok=false | violations=NO_AUTH | writesPerDay=0
PROBE_AUDIT | p2-write-probe | ok=false | violations=NO_WRITE | writesPerDay=5760
PROBE_AUDIT | p3-slow-unbounded | ok=false | violations=NO_SLOW_UNBOUNDED | writesPerDay=0
PROBE_AUDIT | p4-cascading-ready | ok=false | violations=NO_CASCADE | writesPerDay=0
PROBE_AUDIT | p5-clean-ready | ok=true | violations=none | writesPerDay=0
PASS | 1D auditProbeRules catches all 4 forbidden practices -&gt; p1=true p2=true p3=true p4=true p5=true
TASK 1 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>node 01-four-probes-and-status.mjs</code> exits <code>0</code> with <code>TASK 1 AUDIT : PASS</code>, <code>dbCalled=false</code> on liveness, <code>503</code> on DB outage, <code>200 degraded</code> on Redis-only outage, and <code>writesPerDay=5760</code> flagged on <code>p2-write-probe</code>.</p>

<h4>Task 2 (Incident fix) — Stop the liveness restart storm &amp; verify event-loop p99</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Lesson 8.2</a> caught a subtle bug in the real repository: Docker Compose&#39;s <code>healthcheck</code> called <code>/health</code> (which runs <code>SELECT 1</code>) while <code>/health/live</code> sat unused. Under <code>restart: unless-stopped</code>, a 35-second Postgres hiccup fails 3 checks (t=0s, t=15s, t=30s) and restarts every healthy Node container, throwing <code>3 × 9 = 27</code> fresh Prisma connections at the recovering database.</p>
<p>Run the starter audit first to see the broken baseline:</p>
<pre><code class="language-bash">node 02-liveness-restart-storm.mjs</code></pre>
<div class="out">SIM_BROKEN  | {"timeToUnhealthySec":0,"dependsOnDb":true,"restartedContainers":-1,"reconnectStormConnections":-1,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
FAIL | 2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm -&gt; tUnhealthy=0s restarts=-1 stormConns=-1
SIM_CURRENT | {"timeToUnhealthySec":0,"dependsOnDb":true,"restartedContainers":-1,"reconnectStormConnections":-1,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
FAIL | 2B current compose config survives 35s DB blip with 0 restarts -&gt; endpoint=/health restarts=-1 stormConns=-1
FAIL | 2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules -&gt; endpoint=/health start_period=10s stop_grace=10s issues=NOT_IMPLEMENTED
PASS | 2D live event-loop p99 probe returns 200 on healthy Node process -&gt; http=200 status=ok thresholdMs=5000
TASK 2 AUDIT : FAIL</div>
<p><strong>What to fix:</strong></p>
<ol>
  <li>In <code>configs/docker-compose.labflow.json</code>: change <code>healthcheck.endpoint</code> from <code>"/health"</code> to <code>"/health/live"</code> (the one-word fix), raise <code>healthcheck.start_period_sec</code> to at least <code>44</code> (e.g. <code>45</code>, twice <code>worst_boot_sec = 22</code>), and raise <code>stop_grace_period_sec</code> to at least <code>35</code> (e.g. <code>40</code>, covering <code>10s</code> drain + <code>25s</code> slowest LLM request).</li>
  <li>In <code>lib/health-kit.mjs</code>: implement <code>auditComposeHealthcheck(cfg)</code> checking all three rules above, and <code>simulateDbBlip({ cfg, dbOutageSec })</code> computing <code>timeToUnhealthySec = (retries - 1) * interval_sec</code> and proving the contrast between <code>/health</code> (<code>3</code> restarts, <code>27</code> storm connections, logs &amp; in-flight lost) and <code>/health/live</code> (<code>0</code> restarts, <code>0</code> storm connections, traffic paused via readiness).</li>
</ol>
<p>For reference when applying the exact same fix to a real Docker Compose file on your own machine or VPS (not executed on the authoring machine):</p>
<pre><code class="language-yaml"># Reference docker-compose.yml snippet for your own VPS/Docker host
# (Not executed on the authoring machine — inspect &amp; apply on your local Docker project)
services:
  backend:
    restart: unless-stopped
    stop_grace_period: 40s
    healthcheck:
      test: ["CMD-SHELL", "curl -sf http://localhost:3001/health/live || exit 1"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 45s</code></pre>
<p>Re-run <code>node 02-liveness-restart-storm.mjs</code> (which also runs live <code>monitorEventLoopDelay({ resolution: 20 })</code> from <code>node:perf_hooks</code>). Expected output:</p>
<div class="out">SIM_BROKEN  | {"timeToUnhealthySec":30,"dependsOnDb":true,"restartedContainers":3,"reconnectStormConnections":27,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
PASS | 2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm -&gt; tUnhealthy=30s restarts=3 stormConns=27
SIM_CURRENT | {"timeToUnhealthySec":30,"dependsOnDb":false,"restartedContainers":0,"reconnectStormConnections":0,"containerLogsLost":false,"inFlightKilled":false,"trafficPausedViaReadiness":true}
PASS | 2B current compose config survives 35s DB blip with 0 restarts -&gt; endpoint=/health/live restarts=0 stormConns=0
PASS | 2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules -&gt; endpoint=/health/live start_period=45s stop_grace=40s issues=none
PASS | 2D live event-loop p99 probe returns 200 on healthy Node process -&gt; http=200 status=ok thresholdMs=5000
TASK 2 AUDIT : PASS</div>
<p><strong>Optional experiment (watch <code>503 wedged</code> trigger live):</strong> on an idle machine, step 2D always stays far below <code>thresholdMs=5000</code> and never trips. To verify that a blocked event loop genuinely flips your liveness probe to <code>503 wedged</code>, block the loop synchronously for 300ms with <code>while (Date.now() - t &lt; 300) {}</code> and call <code>handleLivenessProbe</code> with a tighter <code>100ms</code> threshold:</p>
<pre><code class="language-bash">node --input-type=module -e "import { monitorEventLoopDelay } from 'node:perf_hooks'; import { handleLivenessProbe } from './lib/health-kit.mjs'; const lag = monitorEventLoopDelay({ resolution: 20 }); lag.enable(); await new Promise((r) =&gt; setTimeout(r, 30)); const t = Date.now(); while (Date.now() - t &lt; 300) {} await new Promise((r) =&gt; setTimeout(r, 30)); const p99 = lag.percentile(99) / 1e6; lag.disable(); const res = await handleLivenessProbe({ eventLoopP99Ms: p99, thresholdMs: 100 }); console.log('WEDGED_TEST | http=' + res.statusCode + ' status=' + res.body.status + ' thresholdMs=100 p99Over300=' + (res.body.eventLoopP99Ms &gt;= 300));"</code></pre>
<div class="out">WEDGED_TEST | http=503 status=wedged thresholdMs=100 p99Over300=true</div>
<p><strong>Done when:</strong> <code>node 02-liveness-restart-storm.mjs</code> exits <code>0</code> with <code>TASK 2 AUDIT : PASS</code>, showing <code>restarts=3 stormConns=27</code> on broken <code>/health</code> vs. <code>restarts=0 stormConns=0</code> on your fixed config.</p>

<h4>Task 3 — Close both rolling-deploy windows (bind-last &amp; readiness-first drain)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">Lesson 8.3</a> identifies the two windows where requests die on every deploy: (1) binding the HTTP port before dependencies and routes are ready, and (2) calling <code>server.close()</code> immediately on <code>SIGTERM</code> while the load balancer is still polling you as healthy (causing 502s). Run the starter check first:</p>
<pre><code class="language-bash">node 03-readiness-deploy-window.mjs</code></pre>
<div class="out">FAIL | 3A startup sequence binds port LAST (closes Window 1) -&gt; bindPort -&gt; connectDb -&gt; loadConfig -&gt; registerRoutes
FAIL | 3B computeMinDrainMs matches polling formula -&gt; nginxSample=0ms strictDocker=0ms
FAIL | 3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2) -&gt; closeServer -&gt; disconnectDb
FAIL | 3D stop_grace_period &gt;= drain+slowest (35s) and start_period &gt;= 2x boot (44s) -&gt; stop_grace=10s (need&gt;=35s) start_period=10s (need&gt;=44s)
TASK 3 AUDIT : FAIL</div>
<p><strong>What to implement in <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>startupSequence(...)</code>: reorder so <code>connectDb()</code> → <code>loadConfig()</code> → <code>registerRoutes()</code> finish <em>before</em> <code>bindPort()</code> runs last.</li>
  <li><code>computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs })</code>: return <code>(readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs</code> (polling interval + failures × interval + safety margin).</li>
  <li><code>gracefulShutdownOrder(...)</code>: execute all <strong>5 calls</strong> in strict order — mapping to the 4 stages of Lesson 8.3 (flip readiness, wait out drain, <code>server.close()</code>, disconnect DB) plus the <code>scheduleHardExit</code> safety net: (1) <code>setShuttingDown(true)</code> (so <code>/health/ready</code> immediately returns <code>503</code> while <code>/health/live</code> stays <code>200</code>), (2) <code>scheduleHardExit(hardLimitMs)</code>, (3) <code>await sleepMs(drainMs)</code>, (4) <code>await closeServer()</code>, and (5) <code>await disconnectDb()</code>.</li>
</ol>
<p><strong>Reconciling the drain numbers:</strong> the two 3B test cases — <code>17000ms</code> (5s polling interval, 2 failures, 2s margin) and <code>60000ms</code> (15s interval, 3 retries, 0s margin) — are <em>stricter hypothetical worst-case scenarios</em> for practicing the polling upper-bound formula (<code>60000ms = 15s + 3×15s</code> adds one full polling cycle on top of the "up to 45 seconds" = <code>3×15s</code> window cited in Lesson 8.3). By contrast, LabFlow&#39;s <code>lb_drain_ms: 10000</code> and 3C&#39;s <code>drainMs: 10000</code> apply Lesson 8.3&#39;s <strong>practical 5–10s compromise for nginx</strong>: waiting the strict 45–60s on every deploy is rarely worth the slowdown, whereas 10s lets nginx drop the exiting instance while fitting cleanly inside <code>stop_grace_period: 40s</code> alongside the 25s slowest LLM request.</p>
<p>Re-run <code>node 03-readiness-deploy-window.mjs</code>. Expected output:</p>
<div class="out">PASS | 3A startup sequence binds port LAST (closes Window 1) -&gt; connectDb -&gt; loadConfig -&gt; registerRoutes -&gt; bindPort
PASS | 3B computeMinDrainMs matches polling formula -&gt; nginxSample=17000ms strictDocker=60000ms
PASS | 3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2) -&gt; setShuttingDown(true) -&gt; scheduleHardExit(38000) -&gt; sleep(10000) -&gt; closeServer -&gt; disconnectDb
PASS | 3D stop_grace_period &gt;= drain+slowest (35s) and start_period &gt;= 2x boot (44s) -&gt; stop_grace=40s (need&gt;=35s) start_period=45s (need&gt;=44s)
TASK 3 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>node 03-readiness-deploy-window.mjs</code> exits <code>0</code> with <code>TASK 3 AUDIT : PASS</code>, <code>bindPort</code> executes last, <code>computeMinDrainMs</code> returns <code>17000ms</code> / <code>60000ms</code>, and <code>stop_grace_period</code> &amp; <code>start_period</code> both pass their budgets.</p>

<h4>Task 4 (Incident fix) — Level-2 smoke gate: catch the 02/07/2026 stale build without false alarms</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">Lesson 8.4</a> explains why Level 0 (liveness) and Level 1 (<code>SELECT 1</code>) stayed green throughout the <strong>02/07/2026</strong> stale-build incident on <code>cuongthai.com</code>: they ask about the process and database, not whether your routers were actually mounted. Only a Level-2 smoke test (1 parameterless GET per module, asserting <strong>non-404</strong> so both public <code>200</code> and auth-gated <code>401</code> pass) catches an unmounted router without needing credentials.</p>
<p>Run the starter smoke audit first to see how the broken config both misses <code>equipment-loans</code> and triggers false alarms on valid auth routes:</p>
<pre><code class="language-bash">node 04-depth-ladder-smoke.mjs</code></pre>
<div class="out">FAIL | 4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module) -&gt; routes=7/6 issues=NOT_IMPLEMENTED
FAIL | 4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500 -&gt; 200=true 401=false 404=REJECTED_404 500=REJECTED_500
STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=/api/v1/courses/observability/summary(404), /api/v1/bookings(401), /api/v1/bookings/:id(404), /api/v1/auth/login(404), /api/v1/notes(401), /api/v1/gifs(404)
FAIL | 4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs -&gt; caught=/api/v1/courses/observability/summary(404), /api/v1/bookings(401), /api/v1/bookings/:id(404), /api/v1/auth/login(404), /api/v1/notes(401), /api/v1/gifs(404)
FAIL | 4D Level-2 smoke test passes fresh build (200 public + 401 auth) -&gt; passed=1/7
TASK 4 AUDIT : FAIL</div>
<p><strong>What to fix:</strong></p>
<ol>
  <li>In <code>configs/smoke-routes.json</code>: remove the duplicate <code>courses</code> route (<code>/api/v1/courses/observability/summary</code>), remove the parameterized route (<code>/api/v1/bookings/:id</code>), replace <code>POST /api/v1/auth/login</code> with parameterless <code>GET /api/v1/auth/me</code> (<code>requiresAuth: true, hasParams: false</code>), and add the missing <code>equipment-loans</code> module route (<code>GET /api/v1/equipment-loans</code>, <code>requiresAuth: true, hasParams: false</code>). You should end up with exactly <strong>6 routes for 6 modules</strong>.</li>
  <li>In <code>lib/health-kit.mjs</code>: implement <code>validateSmokeConfig(cfg)</code> (enforcing GET-only, <code>hasParams === false</code>, and exact 1-to-1 module coverage) and fix <code>evaluateSmokeResponse(statusCode)</code> so <code>200</code> (<code>PUBLIC_OK</code>) and <code>401</code> (<code>AUTH_MOUNTED</code>) both pass, <code>404</code> fails with <code>STALE_BUILD_UNMOUNTED</code>, and any other status (e.g. <code>500</code>) fails with <code>UNEXPECTED_STATUS</code>.</li>
</ol>
<p>Re-run <code>node 04-depth-ladder-smoke.mjs</code>. Expected output:</p>
<div class="out">PASS | 4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module) -&gt; routes=6/6 issues=none
PASS | 4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500 -&gt; 200=true 401=true 404=STALE_BUILD_UNMOUNTED 500=UNEXPECTED_STATUS
STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=/api/v1/equipment-loans(404), /api/v1/gifs(404)
PASS | 4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs -&gt; caught=/api/v1/equipment-loans(404), /api/v1/gifs(404)
PASS | 4D Level-2 smoke test passes fresh build (200 public + 401 auth) -&gt; passed=6/6
TASK 4 AUDIT : PASS</div>
<p><strong>Optional real-world step (run Level-2 smoke checks against your own staging/VPS):</strong> once your code passes locally, drop the same 6-route non-404 loop into your <code>deploy.sh</code> right after containers become ready (host-side reference — not executed on the authoring machine, so no <code>.out</code> is attached):</p>
<pre><code class="language-bash"># Optional — run against your own staging/VPS (not executed on the authoring machine; no .out)
BASE="https://staging.labflow.example.com"
FAIL=0
for route in /api/v1/courses /api/v1/bookings /api/v1/auth/me /api/v1/notes /api/v1/equipment-loans /api/v1/gifs; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 5 "$BASE$route")
  if [ "$code" != "200" ] &amp;&amp; [ "$code" != "401" ]; then
    echo "SMOKE FAIL: $route -&gt; HTTP $code"
    FAIL=1
  else
    echo "SMOKE OK  : $route -&gt; HTTP $code"
  fi
done
[ "$FAIL" -eq 0 ]</code></pre>
<p><strong>Done when:</strong> <code>node 04-depth-ladder-smoke.mjs</code> exits <code>0</code> with <code>TASK 4 AUDIT : PASS</code>, catching both missing routes on the stale build while passing <code>6/6</code> routes (1 × <code>200</code>, 5 × <code>401</code>) on the fresh build.</p>

<h4>Task 5 — External 7-layer diagnostics, TLS expiry, multi-region quorum &amp; safe Level-3 synthetic</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Lesson 8.5</a> exposes the blind spot of internal checks: layers 1–5 (DNS, Cloudflare, firewall, TLS, nginx) are invisible from inside the container. Run the starter script first:</p>
<pre><code class="language-bash">node 05-external-blackbox-synthetic.mjs</code></pre>
<div class="out">CURL_DIAG | inc-dns | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-tls-expired | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-nginx-502 | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-app-slow | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-payload-slow | layer=UNKNOWN | appMs=0 | bodyMs=0
FAIL | 5A diagnoseExternalTiming isolates all 5 layers accurately -&gt; inc-dns=UNKNOWN, inc-tls-expired=UNKNOWN, inc-nginx-502=UNKNOWN, inc-app-slow=UNKNOWN, inc-payload-slow=UNKNOWN
CERT_CHECK | labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | staging.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | api.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | old.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
FAIL | 5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1) -&gt; 0d:UNKNOWN, 0d:UNKNOWN, 0d:UNKNOWN, 0d:UNKNOWN
QUORUM | q1-single-runner-blip | failed=0 | action=UNKNOWN
QUORUM | q2-two-regions-down | failed=0 | action=UNKNOWN
QUORUM | q3-all-green | failed=0 | action=UNKNOWN
FAIL | 5C multi-region quorum prevents single-runner false pages -&gt; q1-single-runner-blip=UNKNOWN, q2-two-regions-down=UNKNOWN, q3-all-green=UNKNOWN
FAIL | 5D-1 synthetic rejects non-dedicated account -&gt; rejected=false
FAIL | 5D-2 synthetic journey cleans up and excludes business metrics -&gt; remainingNotes=0 excludeMetrics=false
FAIL | 5D-3 synthetic deletes created record in finally even when readback fails -&gt; errCaught=true remainingNotes=1
TASK 5 AUDIT : FAIL</div>
<p>On a real machine outside your VPS (not executed on the authoring machine; note that <code>date -d "$end"</code> requires Linux/VPS or WSL GNU <code>date</code> — use the commented macOS BSD <code>date -j -f</code> line on macOS), you gather these exact timing breakdowns and certificate expiry days with two commands:</p>
<pre><code class="language-bash"># Run from a machine OUTSIDE your VPS (not executed on the authoring machine)
curl -sS -o /dev/null -w &#92;
  'dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s total:%{time_total}s code:%{http_code}&#92;n' &#92;
  https://cuongthai.com/api/v1/courses

# Check TLS certificate expiry (&gt; 14 days remaining)
end=$(echo | openssl s_client -servername cuongthai.com -connect cuongthai.com:443 2&gt;/dev/null &#92;
  | openssl x509 -noout -enddate | cut -d= -f2)
# Linux / VPS / WSL (GNU date):
left=$(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 ))
# macOS (BSD date — uncomment this line instead of the GNU date line above):
# left=$(( ($(date -j -f "%b %e %T %Y %Z" "$end" +%s) - $(date +%s)) / 86400 ))
echo "cert expires in $left days" &amp;&amp; [ "$left" -gt 14 ]</code></pre>
<p><strong>What to implement in <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>diagnoseExternalTiming(sample)</code>: compute <code>appMs = Math.round((ttfb - appconnect) * 1000)</code> and <code>bodyMs = Math.round((total - ttfb) * 1000)</code> (zero when handshake failed), then isolate the failing/slow layer in order: <code>TLS</code> (if <code>tlsError</code> or <code>http_code === 0 &amp;&amp; time_appconnect === 0</code>) → <code>NGINX_OR_DOCKER</code> (<code>http_code === 502 &amp;&amp; backendLogsReceived === 0</code>) → <code>DNS</code> (<code>time_namelookup &gt;= 0.5</code>) → <code>APP_OR_NGINX_UPSTREAM</code> (<code>ttfb - appconnect &gt;= 1.0</code>) → <code>RESPONSE_BODY_TRANSFER</code> (<code>total - ttfb &gt;= 1.0</code>) → <code>HEALTHY</code>.</li>
  <li><code>checkCertExpiry(daysLeft, minDays = 14)</code>: pass only when <code>daysLeft &gt; minDays</code>; return status <code>EXPIRED</code> (<code>&lt;= 0</code>), <code>EXPIRING_SOON</code> (<code>&lt;= minDays</code>), or <code>VALID</code>.</li>
  <li><code>evaluateMultiRegionQuorum(regions, minFailLocations = 2)</code>: return <code>OUTAGE_PAGE</code> when <code>failedRegions &gt;= minFailLocations</code>, <code>RUNNER_LOCAL_ISSUE</code> when <code>failedRegions &gt; 0</code> (do not wake anyone for a single runner blip!), and <code>ALL_GREEN</code> when <code>0</code>.</li>
  <li><code>runSafeSyntheticJourney(...)</code>: throw <code>SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT</code> if <code>!isSyntheticAccount</code>; wrap create/read inside <code>try { ... } finally { if (createdId !== null) await deleteNote(token, createdId); }</code> so cleanup ALWAYS runs even when readback throws; return <code>excludeFromBusinessMetrics: true</code>.</li>
</ol>
<p>Re-run <code>node 05-external-blackbox-synthetic.mjs</code>. Expected output:</p>
<div class="out">CURL_DIAG | inc-dns | layer=DNS | appMs=80 | bodyMs=5
CURL_DIAG | inc-tls-expired | layer=TLS | appMs=0 | bodyMs=0
CURL_DIAG | inc-nginx-502 | layer=NGINX_OR_DOCKER | appMs=15 | bodyMs=1
CURL_DIAG | inc-app-slow | layer=APP_OR_NGINX_UPSTREAM | appMs=2240 | bodyMs=10
CURL_DIAG | inc-payload-slow | layer=RESPONSE_BODY_TRANSFER | appMs=105 | bodyMs=2880
PASS | 5A diagnoseExternalTiming isolates all 5 layers accurately -&gt; inc-dns=DNS, inc-tls-expired=TLS, inc-nginx-502=NGINX_OR_DOCKER, inc-app-slow=APP_OR_NGINX_UPSTREAM, inc-payload-slow=RESPONSE_BODY_TRANSFER
CERT_CHECK | labflow.example.com | daysLeft=42 | ok=true | status=VALID
CERT_CHECK | staging.labflow.example.com | daysLeft=14 | ok=false | status=EXPIRING_SOON
CERT_CHECK | api.labflow.example.com | daysLeft=7 | ok=false | status=EXPIRING_SOON
CERT_CHECK | old.labflow.example.com | daysLeft=-1 | ok=false | status=EXPIRED
PASS | 5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1) -&gt; 42d:VALID, 14d:EXPIRING_SOON, 7d:EXPIRING_SOON, -1d:EXPIRED
QUORUM | q1-single-runner-blip | failed=1 | action=RUNNER_LOCAL_ISSUE
QUORUM | q2-two-regions-down | failed=2 | action=OUTAGE_PAGE
QUORUM | q3-all-green | failed=0 | action=ALL_GREEN
PASS | 5C multi-region quorum prevents single-runner false pages -&gt; q1-single-runner-blip=RUNNER_LOCAL_ISSUE, q2-two-regions-down=OUTAGE_PAGE, q3-all-green=ALL_GREEN
PASS | 5D-1 synthetic rejects non-dedicated account -&gt; rejected=true
PASS | 5D-2 synthetic journey cleans up and excludes business metrics -&gt; remainingNotes=0 excludeMetrics=true
PASS | 5D-3 synthetic deletes created record in finally even when readback fails -&gt; errCaught=true remainingNotes=0
TASK 5 AUDIT : PASS</div>
<p><strong>Optional CI step (schedule external checks with <code>.github/workflows/uptime.yml</code> from Lesson 8.5):</strong> to run priorities 1–3 automatically every 5 minutes from outside your VPS on Linux runners, add the workflow skeleton below to your repository and pair it with a second independent monitor (e.g., UptimeRobot / Better Stack) so only ≥ 2 failing regions trigger a page. Keep Level-3 synthetic write journeys at <code>*/5</code> or slower using a dedicated account secret (CI reference — not executed on the authoring machine, so no <code>.out</code> is attached):</p>
<pre><code class="language-yaml"># Optional CI reference: .github/workflows/uptime.yml (not executed on authoring machine; no .out)
name: External Uptime Check
on:
  schedule:
    - cron: '*/5 * * * *'
  workflow_dispatch:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: 1. Public homepage returns 200 over HTTPS
        run: |
          code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 https://cuongthai.com/)
          echo "Homepage HTTP $code"
          [ "$code" -eq 200 ]

      - name: 2. TLS certificate has &gt; 14 days left (GNU date on ubuntu-latest)
        run: |
          end=$(echo | openssl s_client -servername cuongthai.com -connect cuongthai.com:443 2&gt;/dev/null &#92;
            | openssl x509 -noout -enddate | cut -d= -f2)
          left=$(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 ))
          echo "TLS cert expires in $left days"
          [ "$left" -gt 14 ]

      - name: 3. Auth-protected API returns 401 (proves nginx -&gt; Docker -&gt; Express router)
        run: |
          code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 https://cuongthai.com/api/v1/bookings)
          echo "Auth API HTTP $code"
          [ "$code" -eq 401 ]</code></pre>
<p><strong>Done when:</strong> <code>node 05-external-blackbox-synthetic.mjs</code> exits <code>0</code> with <code>TASK 5 AUDIT : PASS</code>, isolating all 5 layers, rejecting <code>14</code>/<code>7</code>/<code>-1</code>-day certs, suppressing single-runner pages, and leaving <code>remainingNotes=0</code> even when <code>readNote</code> throws.</p>

<h4>Task 6 — Ops health-check worksheet (6A) &amp; live HTTP rolling-deploy verification (6B)</h4>
<p><strong>Why this step matters:</strong> in real engineering teams, health-check contracts fail when teammates forget <em>why</em> a route or grace period was chosen. Part 6A codifies your LabFlow decisions into an 8-section runbook; Part 6B spins up real <code>node:http</code> servers on <code>127.0.0.1:19540–19543</code> (Old LabFlow, New LabFlow, a polling Mini-Proxy, and a Stale Build) so you watch your own code achieve <strong>zero 502s during a live rolling deploy</strong>.</p>
<p><strong>Part 6A:</strong> Open <code>phieu-kiem-suc-khoe.md</code>, replace every <code>TODO</code> with concrete LabFlow decisions backed by your numbers from Tasks 1–5, and audit it. <em>Note:</em> <code>06-ops-audit.mjs</code> grades automatically by keywords and numeric tokens — Section 3 must include <code>/health/live</code>, <code>27</code>, <code>45</code> (or 44–69), and <code>40</code> (or 35–59); Section 7 must include <code>14</code>, <code>401</code>, and a quorum term (<code>quorum</code>/<code>2/3</code>/<code>2 vùng</code>); Section 8 must write <code>5 phút</code> or <code>5m</code> (rather than spelling out "five minutes"):</p>
<pre><code class="language-bash">node 06-ops-audit.mjs</code></pre>
<div class="out">PASS | Section 1: Four probes &amp; distinct questions
PASS | Section 2: HTTP status contract &amp; Redis degraded
PASS | Section 3: Fixed Docker Compose healthcheck &amp; grace math
PASS | Section 4: Startup bind-last &amp; 5-call SIGTERM drain
PASS | Section 5: Level-2 smoke test rules (non-404, GET, 1/module)
PASS | Section 6: 7-layer blind spot of internal checks
PASS | Section 7: External priority order &amp; multi-region quorum
PASS | Section 8: Safe Level-3 synthetic discipline
OPS AUDIT SCORE : 8/8
TASK 6A AUDIT : PASS</div>
<p><strong>Part 6B:</strong> Run the live end-to-end HTTP verification script:</p>
<pre><code class="language-bash">node serve-health-demo.mjs</code></pre>
<p>For contrast, if you had run <code>serve-health-demo.mjs</code> against the broken starter kit before fixing Tasks 1–5, you would have witnessed the lying <code>200</code> on DB down, liveness crashing to <code>503</code>, a real <strong><code>err502=1</code></strong> during deploy, and <code>5</code> false smoke failures on the fresh build:</p>
<div class="out">PHASE1_PROBES | redisDownReady=200/ready dbDownReady=200 dbDownLive=503
FAIL | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=200 dbDownLive=503
PHASE2_DEPLOY | totalReqs=6 ok200=5 err502=1 drainLive=0 drainReady=0
FAIL | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=5/6 err502=1 drainLive=0 drainReady=0
PHASE3_SMOKE  | staleFailed=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401 | freshFailed=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401
FAIL | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401 freshFailed=5
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
FAIL | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : FAIL</div>
<p>With your fixes in place, expected output (measured on macOS arm64, Node 26.8.1 — your <code>totalReqs</code> count may differ from <code>12</code> on slower CPUs or Windows 15ms timers, so the script only requires <code>totalReqs &gt;= 5</code> while enforcing <code>err502 === 0</code>):</p>
<div class="out">PHASE1_PROBES | redisDownReady=200/degraded dbDownReady=503 dbDownLive=200
PASS | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=503 dbDownLive=200
PHASE2_DEPLOY | totalReqs=12 ok200=12 err502=0 drainLive=200 drainReady=503
PASS | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=12/12 err502=0 drainLive=200 drainReady=503
PHASE3_SMOKE  | staleFailed=/api/v1/equipment-loans:404 | freshFailed=none
PASS | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/equipment-loans:404 freshFailed=0
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
PASS | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>06-ops-audit.mjs</code> prints <code>OPS AUDIT SCORE : 8/8</code> and <code>serve-health-demo.mjs</code> exits <code>0</code> with <code>TASK 6B AUDIT : PASS</code>, <code>err502=0</code>, <code>drainLive=200</code>, <code>drainReady=503</code>, stale build blocked on <code>/api/v1/equipment-loans:404</code>, and <code>remainingNotes=0</code> / <code>businessMetricNotes=0</code>.</p>

<h3>⚠️ Common mistakes</h3>
<ol>
  <li><strong>Putting <code>SELECT 1</code> in liveness (or pointing Docker <code>healthcheck</code> at <code>/health</code>):</strong> <em>Symptom:</em> every brief Postgres stall causes 30–45s sawtooth restarts across all replicas and wipes container logs. <em>Cause:</em> liveness triggers restart, which cannot fix an external DB. <em>Fix:</em> point Docker/Kubernetes liveness at <code>/health/live</code> (zero I/O, event-loop p99 guard only) and keep DB checks in <code>/health/ready</code>.</li>
  <li><strong>Failing readiness on Redis cache loss:</strong> <em>Symptom:</em> a Redis restart takes your entire API offline with 503s even though Postgres is healthy. <em>Cause:</em> treating an optional cache the same as the primary database. <em>Fix:</em> report <code>status: &#39;degraded&#39;</code> and <code>cache: &#39;error&#39;</code> with HTTP <code>200</code> when Postgres is healthy and only Redis is down.</li>
  <li><strong>Adding POST or parameterized routes to Level-2 smoke tests:</strong> <em>Symptom:</em> every deploy fails smoke testing on <code>/auth/login</code> or <code>/bookings/:id</code>, so teammates delete the smoke test within a month. <em>Cause:</em> unauthenticated GET requests to POST-only or ID-parameterized routes return <code>404</code>/<code>405</code> even on healthy builds. <em>Fix:</em> strictly one parameterless GET per module, accepting <code>200</code> or <code>401</code>.</li>
  <li><strong>Forgetting to keep <code>/health/live</code> at <code>200</code> during shutdown drain:</strong> <em>Symptom:</em> orchestrator kills the container mid-drain before in-flight requests finish. <em>Cause:</em> returning <code>503</code> from both readiness and liveness when <code>shuttingDown = true</code>. <em>Fix:</em> only <code>/health/ready</code> flips to <code>503</code>; <code>/health/live</code> stays <code>200</code> until the process exits.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — HTTP 200 with <code>{"status":"error"}</code> in the body is completely invisible to infrastructure.</strong> Load balancers, Docker, Kubernetes, and uptime monitors branch on the HTTP status code; almost none parse JSON bodies. Returning <code>200</code> when Postgres is disconnected tells a human the truth while telling every machine that the instance is healthy, so live user traffic keeps pouring into a broken container. Always return <code>503</code> on failure and test with <code>curl -o /dev/null -w "%{http_code}"</code> rather than eyeballing JSON.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Docker&#39;s default <code>stop_grace_period: 10s</code> silently sends <code>SIGKILL</code> right in the middle of your drain — and a single-region external check cries wolf at 3 AM.</strong> Your drain sleep and slowest in-flight request share the same grace budget (<code>10s drain + 25s LLM request = 35s</code> → set <code>stop_grace_period: 40s</code>), otherwise Docker hard-kills the container at 10s, dropping active users and losing buffered stdout logs (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">Lesson 1.5</a>). On the external side, never page on a single runner failing: require multi-region quorum (≥ 2 independent locations) before declaring a site outage.</p></div>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open hints one layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Mental direction for Tasks 1–5</summary>
<ul>
  <li><strong>Task 1:</strong> Liveness asks "is the Node process wedged?" (never call <code>queryDb</code>); readiness asks "can I take traffic now?" (check <code>shuttingDown</code> first, then DB + Redis with timeouts). Remember: <code>86400 / 15 = 5760</code>.</li>
  <li><strong>Task 2:</strong> Check when the 3rd failure happens when checks run at t=0, t=15, t=30: that is <code>(retries - 1) * interval_sec</code> = <code>30s</code>, not <code>45s</code>!</li>
  <li><strong>Task 3:</strong> Think of nginx polling you from outside: it only discovers you are shutting down <em>after</em> you flip readiness to <code>503</code> and wait longer than its polling window. Only then may you close the socket.</li>
  <li><strong>Task 4:</strong> Compare <code>smokeCfg.modules</code> against <code>smokeCfg.routes</code> using a <code>Map</code> of counts. Any route whose method is not <code>GET</code> or has <code>hasParams: true</code> must be flagged.</li>
  <li><strong>Task 5:</strong> Check <code>curl</code> failure modes from outermost layer inward: TLS handshake failure → nginx 502 with 0 backend logs → slow DNS → slow app (<code>ttfb - appconnect</code>) → slow body transfer (<code>total - ttfb</code>).</li>
</ul>
</details>
<details><summary>Hint 2 — Exact formulas and edge cases</summary>
<ul>
  <li><code>withTimeout</code>: declare <code>let timer;</code>, create a rejecting timeout promise, and return <code>Promise.race([promise, timeoutPromise]).finally(() =&gt; clearTimeout(timer))</code>.</li>
  <li><code>auditComposeHealthcheck</code>: require <code>endpoint === &#39;/health/live&#39;</code>, <code>start_period_sec &gt;= worst_boot_sec * 2</code> (44s), and <code>stop_grace_period_sec &gt;= lb_drain_ms / 1000 + slowest_request_sec</code> (35s).</li>
  <li><code>computeMinDrainMs</code>: <code>(readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs</code> gives <code>17000</code> for <code>(5, 2, 2000)</code> and <code>60000</code> for <code>(15, 3, 0)</code>.</li>
  <li><code>checkCertExpiry</code>: strict greater-than (<code>daysLeft &gt; minDays</code>) matches Lesson 8.5&#39;s <code>[ "$left" -gt 14 ]</code>, so <code>14</code> days returns <code>ok: false, status: &#39;EXPIRING_SOON&#39;</code>.</li>
  <li><code>runSafeSyntheticJourney</code>: store <code>let createdId = null;</code> outside <code>try</code>, assign inside <code>try</code>, and run <code>if (createdId !== null) await deleteNote(token, createdId);</code> inside <code>finally</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution code sketch for the trickiest helpers</summary>
<pre><code class="language-javascript">// 1) Readiness: shuttingDown first, then Promise.allSettled with explicit timeouts
export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  if (shuttingDown) return { statusCode: 503, body: { status: 'shutting down' } };
  const checks = await Promise.allSettled([
    withTimeout(queryDb(), 2000, 'db'),
    withTimeout(pingRedis(), 1000, 'redis'),
  ]);
  const dbOk = checks[0].status === 'fulfilled';
  const cacheOk = checks[1].status === 'fulfilled';
  return {
    statusCode: dbOk ? 200 : 503,
    body: {
      status: dbOk ? (cacheOk ? 'ready' : 'degraded') : 'not ready',
      database: dbOk ? 'ok' : 'error',
      cache: cacheOk ? 'ok' : 'error',
    },
  };
}

// 2) Graceful shutdown: fail readiness -&gt; arm hard exit -&gt; drain -&gt; close -&gt; disconnect DB
export async function gracefulShutdownOrder({
  setShuttingDown, sleepMs, drainMs, closeServer, disconnectDb, scheduleHardExit, hardLimitMs,
}) {
  setShuttingDown(true);
  scheduleHardExit(hardLimitMs);
  await sleepMs(drainMs);
  await closeServer();
  await disconnectDb();
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — 4 probes, <code>withTimeout</code>, honest <code>503</code>/<code>200 degraded</code>, 4 forbidden rules</td><td>2</td><td><code>node 01-four-probes-and-status.mjs</code> exits <code>0</code> with <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Task 2 — Compose <code>/health/live</code> fix, 27-conn storm math &amp; live <code>perf_hooks</code> p99</td><td>1.5</td><td><code>node 02-liveness-restart-storm.mjs</code> exits <code>0</code> with <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td>Task 3 — Bind-last startup, drain formula, 5-call SIGTERM &amp; grace budgets</td><td>2</td><td><code>node 03-readiness-deploy-window.mjs</code> exits <code>0</code> with <code>TASK 3 AUDIT : PASS</code></td></tr>
    <tr><td>Task 4 — Clean <code>smoke-routes.json</code> (6/6) &amp; non-404 Level-2 smoke gate</td><td>1.5</td><td><code>node 04-depth-ladder-smoke.mjs</code> exits <code>0</code> with <code>TASK 4 AUDIT : PASS</code></td></tr>
    <tr><td>Task 5 — 7-layer curl diagnosis, TLS &gt;14d, multi-region quorum &amp; safe synthetic</td><td>1.5</td><td><code>node 05-external-blackbox-synthetic.mjs</code> exits <code>0</code> with <code>TASK 5 AUDIT : PASS</code></td></tr>
    <tr><td>Task 6 — Ops worksheet (8/8) &amp; live localhost rolling deploy (0 × 502)</td><td>1.5</td><td><code>06-ops-audit.mjs</code> = <code>8/8</code> and <code>serve-health-demo.mjs</code> = <code>TASK 6B AUDIT : PASS</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 7 scripts exit <code>0</code> without modifying runners or <code>data/*.json</code></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the four edited files from the verified solution plus why each design decision matters.</p>
<h4>1. <code>configs/docker-compose.labflow.json</code></h4>
<pre><code class="language-json">{
  "service": "labflow-backend",
  "replicas": 3,
  "prismaPoolSize": 9,
  "restart": "unless-stopped",
  "stop_grace_period_sec": 40,
  "lb_drain_ms": 10000,
  "slowest_request_sec": 25,
  "worst_boot_sec": 22,
  "healthcheck": {
    "endpoint": "/health/live",
    "interval_sec": 15,
    "timeout_sec": 5,
    "retries": 3,
    "start_period_sec": 45
  }
}</code></pre>
<h4>2. <code>configs/smoke-routes.json</code></h4>
<pre><code class="language-json">{
  "basePath": "/api/v1",
  "modules": [
    "courses",
    "bookings",
    "equipment-loans",
    "notes",
    "auth",
    "gifs"
  ],
  "routes": [
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "equipment-loans",
      "method": "GET",
      "path": "/api/v1/equipment-loans",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "notes",
      "method": "GET",
      "path": "/api/v1/notes",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "auth",
      "method": "GET",
      "path": "/api/v1/auth/me",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "gifs",
      "method": "GET",
      "path": "/api/v1/gifs",
      "requiresAuth": true,
      "hasParams": false
    }
  ]
}</code></pre>
<h4>3. <code>lib/health-kit.mjs</code></h4>
<pre><code class="language-javascript">// LabFlow Health &amp; Probes Kit — REFERENCE SOLUTION

// === NHIEM VU 1 (Bai 8.1) ===================================================

export function withTimeout(promise, ms, label = 'check') {
  let timer;
  const timeoutPromise = new Promise((_, reject) =&gt; {
    timer = setTimeout(() =&gt; {
      reject(new Error('timeout:' + label + ':' + ms + 'ms'));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() =&gt; {
    clearTimeout(timer);
  });
}

export async function handleLivenessProbe({ eventLoopP99Ms = 1, thresholdMs = 5000 }) {
  // Khong I/O, khong DB, khong Redis — chi kiem event loop co ket cung khong
  const rounded = Math.round(eventLoopP99Ms);
  if (eventLoopP99Ms &gt; thresholdMs) {
    return { statusCode: 503, body: { status: 'wedged', eventLoopP99Ms: rounded } };
  }
  return { statusCode: 200, body: { status: 'ok', eventLoopP99Ms: rounded } };
}

export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  if (shuttingDown) {
    return { statusCode: 503, body: { status: 'shutting down' } };
  }
  const checks = await Promise.allSettled([
    withTimeout(queryDb(), 2000, 'db'),
    withTimeout(pingRedis(), 1000, 'redis'),
  ]);
  const dbOk = checks[0].status === 'fulfilled';
  const cacheOk = checks[1].status === 'fulfilled';
  // Redis la cache: suy giam (200 degraded), KHONG truot readiness (503)
  return {
    statusCode: dbOk ? 200 : 503,
    body: {
      status: dbOk ? (cacheOk ? 'ready' : 'degraded') : 'not ready',
      database: dbOk ? 'ok' : 'error',
      cache: cacheOk ? 'ok' : 'error',
    },
  };
}

export function auditProbeRules(spec) {
  const violations = [];
  let writesPerDayPerContainer = 0;
  if (spec.requiresAuth) violations.push('NO_AUTH');
  if (spec.writesToDb) {
    violations.push('NO_WRITE');
    writesPerDayPerContainer = Math.floor(86400 / spec.intervalSec);
  }
  if (!spec.hasExplicitTimeout || spec.observedLatencyMs &gt;= spec.timeoutSec * 1000) {
    violations.push('NO_SLOW_UNBOUNDED');
  }
  if (spec.callsDownstreamReady) violations.push('NO_CASCADE');
  return {
    ok: violations.length === 0,
    violations,
    writesPerDayPerContainer,
  };
}

// === NHIEM VU 2 (Bai 8.2) ===================================================

export function auditComposeHealthcheck(cfg) {
  const issues = [];
  if (cfg.healthcheck.endpoint !== '/health/live') {
    issues.push('HEALTHCHECK_MUST_CALL_LIVE');
  }
  const minStartPeriod = cfg.worst_boot_sec * 2;
  if (cfg.healthcheck.start_period_sec &lt; minStartPeriod) {
    issues.push('START_PERIOD_TOO_SHORT');
  }
  const minStopGrace = cfg.lb_drain_ms / 1000 + cfg.slowest_request_sec;
  if (cfg.stop_grace_period_sec &lt; minStopGrace) {
    issues.push('STOP_GRACE_BELOW_DRAIN_PLUS_SLOWEST');
  }
  return { ok: issues.length === 0, issues };
}

export function simulateDbBlip({ cfg, dbOutageSec }) {
  const timeToUnhealthySec = (cfg.healthcheck.retries - 1) * cfg.healthcheck.interval_sec;
  const dependsOnDb = cfg.healthcheck.endpoint !== '/health/live';
  if (dependsOnDb &amp;&amp; dbOutageSec &gt;= timeToUnhealthySec) {
    return {
      timeToUnhealthySec,
      dependsOnDb: true,
      restartedContainers: cfg.replicas,
      reconnectStormConnections: cfg.replicas * cfg.prismaPoolSize,
      containerLogsLost: true,
      inFlightKilled: true,
      trafficPausedViaReadiness: false,
    };
  }
  return {
    timeToUnhealthySec,
    dependsOnDb,
    restartedContainers: 0,
    reconnectStormConnections: 0,
    containerLogsLost: false,
    inFlightKilled: false,
    trafficPausedViaReadiness: true,
  };
}

// === NHIEM VU 3 (Bai 8.3) ===================================================

export async function startupSequence({ connectDb, loadConfig, registerRoutes, bindPort }) {
  await connectDb();
  await loadConfig();
  await registerRoutes();
  await bindPort();
}

export function computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs = 2000 }) {
  return (readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs;
}

export async function gracefulShutdownOrder({
  setShuttingDown,
  sleepMs,
  drainMs,
  closeServer,
  disconnectDb,
  scheduleHardExit,
  hardLimitMs,
}) {
  setShuttingDown(true);
  scheduleHardExit(hardLimitMs);
  await sleepMs(drainMs);
  await closeServer();
  await disconnectDb();
}

// === NHIEM VU 4 (Bai 8.4) ===================================================

export function validateSmokeConfig(cfg) {
  const issues = [];
  const counts = new Map();
  for (const mod of cfg.modules) counts.set(mod, 0);

  for (const route of cfg.routes) {
    if (route.method !== 'GET') issues.push('NON_GET:' + route.path);
    if (route.hasParams) issues.push('HAS_PARAMS:' + route.path);
    if (counts.has(route.module)) {
      counts.set(route.module, counts.get(route.module) + 1);
    }
  }

  for (const [mod, count] of counts.entries()) {
    if (count === 0) issues.push('MISSING_MODULE:' + mod);
    else if (count &gt; 1) issues.push('DUPLICATE_MODULE:' + mod);
  }
  return { ok: issues.length === 0, issues };
}

export function evaluateSmokeResponse(statusCode) {
  if (statusCode === 200) {
    return { ok: true, mounted: true, reason: 'PUBLIC_OK' };
  }
  if (statusCode === 401) {
    return { ok: true, mounted: true, reason: 'AUTH_MOUNTED' };
  }
  if (statusCode === 404) {
    return { ok: false, mounted: false, reason: 'STALE_BUILD_UNMOUNTED' };
  }
  return { ok: false, mounted: true, reason: 'UNEXPECTED_STATUS' };
}

// === NHIEM VU 5 (Bai 8.5) ===================================================

export function diagnoseExternalTiming(sample) {
  const appMs =
    sample.time_starttransfer &gt; 0 &amp;&amp; sample.time_appconnect &gt; 0
      ? Math.round((sample.time_starttransfer - sample.time_appconnect) * 1000)
      : 0;
  const bodyMs =
    sample.time_total &gt; 0 &amp;&amp; sample.time_starttransfer &gt; 0
      ? Math.round((sample.time_total - sample.time_starttransfer) * 1000)
      : 0;

  let layer = 'HEALTHY';
  if (sample.tlsError || (sample.http_code === 0 &amp;&amp; sample.time_appconnect === 0)) {
    layer = 'TLS';
  } else if (sample.http_code === 502 &amp;&amp; sample.backendLogsReceived === 0) {
    layer = 'NGINX_OR_DOCKER';
  } else if (sample.time_namelookup &gt;= 0.5) {
    layer = 'DNS';
  } else if (sample.time_starttransfer - sample.time_appconnect &gt;= 1.0) {
    layer = 'APP_OR_NGINX_UPSTREAM';
  } else if (sample.time_total - sample.time_starttransfer &gt;= 1.0) {
    layer = 'RESPONSE_BODY_TRANSFER';
  }
  return { id: sample.id, layer, appMs, bodyMs };
}

export function checkCertExpiry(daysLeft, minDays = 14) {
  let status = 'VALID';
  if (daysLeft &lt;= 0) status = 'EXPIRED';
  else if (daysLeft &lt;= minDays) status = 'EXPIRING_SOON';
  return { ok: daysLeft &gt; minDays, daysLeft, status };
}

export function evaluateMultiRegionQuorum(regions, minFailLocations = 2) {
  const failedRegions = regions.filter((r) =&gt; !r.ok).length;
  if (failedRegions &gt;= minFailLocations) {
    return { action: 'OUTAGE_PAGE', failedRegions };
  }
  if (failedRegions &gt; 0) {
    return { action: 'RUNNER_LOCAL_ISSUE', failedRegions };
  }
  return { action: 'ALL_GREEN', failedRegions: 0 };
}

export async function runSafeSyntheticJourney({
  isSyntheticAccount,
  login,
  createNote,
  readNote,
  deleteNote,
}) {
  if (!isSyntheticAccount) {
    throw new Error('SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT');
  }
  const token = await login();
  let createdId = null;
  try {
    createdId = await createNote(token);
    const fetched = await readNote(token, createdId);
    if (!fetched || fetched.id !== createdId) {
      throw new Error('SYNTHETIC_READBACK_MISMATCH');
    }
    return {
      ok: true,
      cleanedUp: true,
      excludeFromBusinessMetrics: true,
      createdId,
    };
  } finally {
    if (createdId !== null) {
      await deleteNote(token, createdId);
    }
  }
}</code></pre>
<h4>4. <code>phieu-kiem-suc-khoe.md</code></h4>
<pre><code class="language-text"># Phiếu thiết kế &amp; vận hành Health Checks cho LabFlow (Chương 8)

## 1. Bốn lượt thăm dò &amp; câu hỏi duy nhất
- &#96;/health/live&#96;: Trả lời "tiến trình Node.js có bị kẹt cứng (event loop p99 &gt; 5000ms) không?". Không I/O, không DB/Redis; trượt đồng nghĩa khởi động lại container.
- &#96;/health/ready&#96;: Trả lời "instance này có nên nhận lưu lượng ngay lúc này không?". Kiểm cờ &#96;shuttingDown&#96; + Postgres (&#96;withTimeout 2000ms&#96;) + Redis (&#96;withTimeout 1000ms&#96;); trượt đồng nghĩa rút khỏi bộ cân bằng tải, không khởi động lại.
- Startup (&#96;start_period&#96;): Trả lời "ứng dụng đã khởi động xong chưa?". Che chắn cho liveness trong lúc boot chậm để tránh vòng lặp restart trước khi đứng dậy.
- &#96;/health/deep&#96;: Lượt kiểm sâu/chẩn đoán cho người vận hành và bảng theo dõi (DB, Redis, R2, cổng LLM, đĩa) — tuyệt đối không nối vào hành động tự động restart hay cân bằng tải.

## 2. Luật mã trạng thái HTTP (chống bẫy 200-nói-dối)
- Bộ cân bằng tải, Docker và trình theo dõi thời gian sống rẽ nhánh theo mã trạng thái HTTP, không đọc JSON. Trả HTTP 200 kèm &#96;{"status":"error"}&#96; khiến máy móc tưởng dịch vụ vẫn ổn và tiếp tục đẩy lưu lượng vào instance đang chết; phải kiểm bằng &#96;curl -o /dev/null -w "%{http_code}"&#96; và trả 503 ở nhánh hỏng.
- Khi Redis lỗi nhưng Postgres vẫn sống, &#96;/health/ready&#96; trả HTTP 200 với &#96;status: "degraded"&#96; (&#96;database: "ok"&#96;, &#96;cache: "error"&#96;) vì Redis là lớp cache: dịch vụ chỉ suy giảm tốc độ chứ không mất khả năng phục vụ.

## 3. Cấu hình Docker Compose đã vá
- Đổi &#96;healthcheck.endpoint&#96; (tương ứng &#96;healthcheck.test&#96; trong &#96;docker-compose.yml&#96;) từ &#96;/health&#96; sang &#96;/health/live&#96; (một từ duy nhất). Khi Postgres nấc 35 giây, 3 replica không bị khởi động lại đồng loạt, tránh cơn bão kết nối &#96;3 × 9 = 27&#96; kết nối Prisma đập vào Postgres đang hồi phục và giữ nguyên file log container.
- &#96;start_period&#96; đặt 45 giây (lớn hơn hoặc bằng &#96;2 × worst_boot_sec = 44s&#96;), tránh vòng lặp boot khi VPS bận.
- &#96;stop_grace_period&#96; đặt 40 giây (lớn hơn &#96;lb_drain_ms 10s + slowest_request 25s = 35s&#96;), tránh bị Docker gửi SIGKILL sớm ở giây thứ 10 làm đứt request đang bay và mất stdout đang đệm.

## 4. Trình tự khởi động &amp; tắt máy tử tế
- Cửa sổ 1 (khởi động): gọi &#96;server.listen()&#96; (bind cổng) SAU CÙNG — chỉ sau khi &#96;prisma.$connect()&#96;, nạp cấu hình và đăng ký đủ route đã hoàn tất.
- Cửa sổ 2 (tắt máy khi nhận &#96;SIGTERM&#96;) gồm 5 lời gọi (ứng với 4 ý Bài 8.3 cộng chốt chặn hard exit): (1) lật &#96;shuttingDown = true&#96; để &#96;/health/ready&#96; trả 503 ngay lập tức; (2) đặt chốt chặn &#96;setTimeout(process.exit(1), 38000).unref()&#96;; (3) chờ &#96;LB_DRAIN_MS&#96; (10s) để nginx/LB kịp rút instance khỏi pool; (4) gọi &#96;server.close()&#96; để ngừng nhận kết nối mới và rút cạn request đang bay; (5) gọi &#96;prisma.$disconnect()&#96;. Suốt cửa sổ drain, &#96;/health/live&#96; PHẢI giữ HTTP 200 để orchestrator không giết ngang tiến trình.

## 5. Luật Smoke Test Mức 2 (sau sự cố 02/07/2026)
- Mã HTTP 200 (route công khai) và 401 (route cần xác thực) đều ĐẠT (chứng minh router đã gắn). Mã 404 là TRƯỢT (bản dựng cũ/chưa gắn router) và chặn deploy ngay; các mã 5xx cũng trượt.
- Hai loại route bị CẤM: route chỉ-POST (ví dụ &#96;POST /api/v1/auth/login&#96;) và route bắt buộc tham số (ví dụ &#96;/api/v1/bookings/:id&#96;) vì sẽ trả 404/405 trên GET trần không auth, gây báo động giả ở mọi lần deploy.
- Nguyên tắc độ phủ theo module: chọn đúng 1 route GET không tham số cho mỗi module router (như 52/942 = 5,5% của &#96;cuongthai.com&#96;) — đủ chứng minh từng router đã được gắn mà không nhân thời gian chạy lên 18 lần.

## 6. Điểm mù 7 tầng của phép kiểm nội bộ
- &#96;docker exec ... curl localhost:3001&#96; bắt đầu ở tầng 7 (Node/Express) nên hoàn toàn mù với tầng 1 tới tầng 5: (1) Phân giải DNS, (2) Cloudflare/CDN, (3) TCP &amp; tường lửa cổng 443 tới VPS, (4) Bắt tay TLS &amp; hạn chứng chỉ, (5) nginx (khối &#96;location&#96; &amp; upstream).
- Ví dụ sự cố xanh-từ-trong nhưng sập-từ-ngoài: chứng chỉ Let's Encrypt hết hạn hoặc khối &#96;location&#96; của nginx trỏ nhầm upstream khiến mọi người dùng bị từ chối kết nối hoặc dính 502 với log backend sạch bong, trong khi mọi probe nội bộ và smoke test trong container vẫn trả 200.

## 7. Ưu tiên kiểm bên ngoài &amp; luật đồng thuận đa vùng
- Bốn thứ tự ưu tiên: (1) Trang chủ công khai trả 200 qua HTTPS; (2) Chứng chỉ TLS còn hạn trên 14 ngày; (3) Một route API cần xác thực trả 401 (không 404, không 502) chứng minh cả đường nginx → backend → router; (4) Trọn hành trình synthetic mức 3.
- Luật đồng thuận (quorum): khi chỉ 1/3 vùng báo lỗi, coi là sự cố cục bộ của runner (&#96;RUNNER_LOCAL_ISSUE&#96;, ghi nhận chứ không đánh thức người trực); chỉ khi từ 2/3 vùng trở lên cùng trượt mới phát cảnh báo sự cố diện rộng (&#96;OUTAGE_PAGE&#96;).

## 8. Kỷ luật Synthetic Check Mức 3 an toàn
- (1) Dùng tài khoản riêng được gắn cờ &#96;isSynthetic&#96; để loại khỏi phân tích và chỉ số nghiệp vụ (&#96;notes_created_total&#96;). (2) Luôn dọn dẹp dữ liệu đã tạo bằng &#96;DELETE&#96; trong khối &#96;try/finally&#96; kể cả khi bước đọc lại thất bại. (3) Chạy tần suất thưa 5 phút một lần (không phải 30 giây/lần) vì thao tác ghi vào production. (4) Đưa vào kênh cảnh báo riêng vì trượt synthetic đồng nghĩa cả hành trình người dùng đã hỏng.</code></pre>
<h4>Verified live end-to-end output (<code>node serve-health-demo.mjs</code>)</h4>
<div class="out">PHASE1_PROBES | redisDownReady=200/degraded dbDownReady=503 dbDownLive=200
PASS | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=503 dbDownLive=200
PHASE2_DEPLOY | totalReqs=12 ok200=12 err502=0 drainLive=200 drainReady=503
PASS | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=12/12 err502=0 drainLive=200 drainReady=503
PHASE3_SMOKE  | staleFailed=/api/v1/equipment-loans:404 | freshFailed=none
PASS | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/equipment-loans:404 freshFailed=0
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
PASS | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : PASS</div>
<h4>Why these decisions work</h4>
<ul>
  <li><strong>Separating <code>/health/live</code> from <code>/health/ready</code>:</strong> breaks the positive feedback loop where a brief Postgres blip triggers synchronized container restarts and a 27-connection Prisma storm. Keeping Redis as <code>200 degraded</code> prevents a cache outage from turning into a full site outage.</li>
  <li><strong><code>shuttingDown = true</code> → <code>sleep(drainMs)</code> → <code>server.close()</code> → <code>disconnectDb()</code>:</strong> matches how polling load balancers (nginx / Kubernetes / Docker) actually learn about an exiting instance. Sizing <code>stop_grace_period: 40s</code> above <code>10s + 25s</code> guarantees Docker does not send <code>SIGKILL</code> mid-drain.</li>
  <li><strong>Non-404 on 1 GET per module:</strong> proves every Express router was mounted in the deployed bundle (catching 02/07/2026 stale builds) without requiring auth tokens or generating deploy-blocking false positives.</li>
  <li><strong>External 7-layer checks + quorum + <code>try/finally</code> synthetic:</strong> covers DNS, CDN, firewall, TLS, and nginx that internal probes never touch, refuses to wake engineers for a single-runner hiccup, and never leaks synthetic rows or pollutes business metrics.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Defeat HTTP keep-alive hangs during shutdown:</strong> in Node.js, idle HTTP keep-alive sockets can keep <code>server.close()</code> waiting until the keep-alive timeout expires. Extend <code>serve-health-demo.mjs</code> to hold an idle keep-alive connection open during shutdown and call <code>server.closeIdleConnections()</code> right after <code>server.close()</code>. <em>Done when:</em> shutdown finishes in under 50ms after drain ends while still allowing an active in-flight request to complete.</li>
  <li><strong>Readiness result cache against probe floods:</strong> wrap <code>handleReadinessProbe</code> with a short in-memory TTL cache (e.g., 3 seconds) so 20 concurrent calls to <code>/health/ready</code> execute only ONE <code>SELECT 1</code> against Postgres, while still bypassing the cache immediately when <code>shuttingDown</code> flips to <code>true</code>. <em>Done when:</em> 20 simultaneous readiness requests increment a DB-query counter by <code>1</code>, yet flipping <code>shuttingDown = true</code> returns <code>503</code> immediately without waiting for TTL expiry.</li>
  <li><strong>Git-SHA build identity gate:</strong> add <code>GET /health/version</code> returning the deployed git SHA (from <code>process.env.GIT_SHA</code>) and extend your Level-2 smoke script so deploy fails if the running container reports an older SHA even when all 6 routes return <code>200</code>/<code>401</code>. <em>Done when:</em> a container running SHA <code>a1b2c3d</code> fails the gate when expected SHA is <code>9f8e7d6</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>During OJT and backend roles (Node.js/Express or Spring Boot on Docker/Kubernetes), you will configure liveness/readiness probes, eliminate 502 bursts during CI/CD deploys, write post-deploy smoke gates, and triage "works on localhost, down for users" outages. Three high-frequency interview questions:</p>
<ol>
  <li><strong>"We already call <code>server.close()</code> on <code>SIGTERM</code>, yet users still see occasional 502s during every deploy. Why?"</strong><br /><em>Model answer:</em> Load balancers discover an exiting instance by <em>polling</em> readiness, not via push. Closing the socket immediately leaves a window where nginx or Kubernetes still routes requests to a closed port. The fix is to flip <code>/health/ready</code> to <code>503</code> first (keeping <code>/health/live</code> at <code>200</code>), sleep longer than the LB polling window, then call <code>server.close()</code>, and set <code>stop_grace_period</code> above drain time plus the slowest request.</li>
  <li><strong>"When Redis goes down, should <code>/health/ready</code> return <code>503</code>?"</strong><br /><em>Model answer:</em> Only if your service literally cannot serve requests without Redis (e.g., mandatory session store with no DB fallback). When Redis is a cache layer in front of PostgreSQL, returning <code>503</code> turns a cache hiccup into a full outage; return <code>200</code> with <code>status: &#39;degraded&#39;</code> and <code>cache: &#39;error&#39;</code> so traffic keeps flowing while dashboards and alerts capture the degradation.</li>
  <li><strong>"Users report the site is unreachable, but <code>docker exec ... curl localhost:3001/health</code> returns <code>200</code>. How do you find the failing layer in 10 seconds?"</strong><br /><em>Model answer:</em> Internal checks start at Layer 7 and skip DNS, CDN, firewall, TLS, and nginx. Run <code>curl -sS -o /dev/null -w &#39;dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} code:%{http_code}&#39;</code> from outside the VPS: <code>appconnect=0</code> points to TLS/cert expiry, <code>502</code> with zero backend logs points to nginx/Docker routing, high <code>namelookup</code> points to DNS, and high <code>ttfb - appconnect</code> points back to the app.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Liveness probe</span><span class="v">Answers "is the process wedged?" — failure triggers container restart; must never do external I/O.</span></div>
  <div class="kv"><span class="k">Readiness probe</span><span class="v">Answers "should traffic route here right now?" — failure removes the instance from the load balancer without restarting.</span></div>
  <div class="kv"><span class="k">Startup probe / start_period</span><span class="v">Shields a slow-booting process from liveness failures until initialization finishes.</span></div>
  <div class="kv"><span class="k">Restart storm (thundering herd)</span><span class="v">Cascading failure when DB-dependent liveness restarts all replicas at once, flooding a recovering DB with new pools.</span></div>
  <div class="kv"><span class="k">Graceful drain &amp; stop_grace_period</span><span class="v">Failing readiness before closing sockets, sized strictly below the container SIGKILL grace limit.</span></div>
  <div class="kv"><span class="k">Level-2 smoke test (non-404)</span><span class="v">Post-deploy check hitting one parameterless GET per router; 200 or 401 proves mounted, 404 catches stale builds.</span></div>
  <div class="kv"><span class="k">Black-box / external check</span><span class="v">Probe running outside the VPS across all 7 layers (DNS, CDN, TCP, TLS, nginx, Docker, app).</span></div>
  <div class="kv"><span class="k">Multi-region quorum &amp; synthetic check</span><span class="v">Requiring ≥ 2 failing regions before paging, and running scheduled end-to-end journeys on a dedicated cleaned-up account.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One probe, one question: liveness restarts (no I/O, event-loop p99 guard), readiness controls routing (explicit timeouts, <code>503</code> on DB loss, <code>200 degraded</code> on cache loss), startup shields boot, and deep checks stay human-only.</li>
  <li>The HTTP status code is the machine interface; JSON is only documentation. A <code>200</code> with <code>"status":"error"</code> silently sends users into a broken server.</li>
  <li>Fix Docker Compose with one word (<code>/health</code> → <code>/health/live</code>) and size both <code>start_period</code> (≥ 2× worst boot) and <code>stop_grace_period</code> (≥ drain + slowest request) honestly.</li>
  <li>Close both rolling-deploy windows: bind the port last on startup, and on <code>SIGTERM</code> flip readiness to <code>503</code> → wait out LB polling → <code>server.close()</code> → disconnect DB (while liveness stays <code>200</code>).</li>
  <li>Gate deploys with a Level-2 non-404 smoke test (one parameterless GET per module) to catch stale builds like 02/07/2026 without false alarms.</li>
  <li>Watch from outside the VPS across all 7 layers using <code>curl -w</code> timings, TLS expiry &gt; 14 days, multi-region quorum, and isolated <code>try/finally</code> synthetic journeys.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">White-box vs. black-box monitoring — the foundation behind combining internal probes with external user-perspective checks.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — node:perf_hooks (monitorEventLoopDelay)</span><span class="lc-sub">Official reference for measuring event-loop p99 delay used to build a meaningful Node.js liveness probe.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — Process &amp; Signal Events (SIGTERM)</span><span class="lc-sub">Signal handling semantics in Node.js for orchestrating clean readiness-first shutdown drains without dropping in-flight requests.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab thực hành · Phép kiểm sức khoẻ nói được điều gì đó</span>
<h2>Kiểm sức khoẻ cho LabFlow: bốn lượt thăm dò, cơn bão restart, cửa sổ deploy 0 lỗi 502, smoke test mức 2 &amp; kiểm từ bên ngoài</h2>
<p class="lead">Tự tay vá toàn bộ hệ thống kiểm sức khoẻ của LabFlow bằng thuần Node.js không cần cài thêm gói ngoài: tách bạch liveness với readiness và diệt bẫy HTTP 200 nói dối, chặn đứng cơn bão 27 kết nối khi Postgres nấc 35 giây, bịt kín hai cửa sổ chết request lúc deploy (bind cổng sau cùng và cho readiness trượt 503 trước khi rút cạn), bắt gọn bản dựng cũ kiểu sự cố 02/07/2026 bằng smoke test mức 2 khẳng định không-404, chẩn đoán 7 tầng từ bên ngoài bằng thời gian curl, hạn TLS &gt; 14 ngày và đồng thuận đa vùng, rồi kiểm chứng trực tiếp trên các máy chủ HTTP chạy thật (<code>127.0.0.1:19540–19543</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi hoàn thiện hệ thống theo dõi lỗi ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-7">Lab 7</a>, <strong>LabFlow</strong> (backend đặt phòng lab và mượn thiết bị đồ án SWP391 chạy trên một VPS 6 GB — Cloudflare → <code>nginx</code> → Docker Compose → <code>labflow-backend</code> Express/Node + PostgreSQL qua Prisma + Redis + cổng LLM, cùng kiến trúc thật của <code>cuongthai.com</code>) dính liên tiếp năm sự cố kiểm sức khoẻ chỉ trong một tuần phát hành:</p>
<ol>
  <li><strong>Bẫy HTTP 200 nói dối + probe không timeout + bốn thói quen cấm kỵ:</strong> khi PostgreSQL rớt ngắn, <code>/health/ready</code> lại trả <code>HTTP 200</code> kèm JSON <code>{"status":"error","database":"disconnected"}</code> — con người đọc thấy lỗi, còn nginx và Docker chỉ thấy mã <code>200</code> nên cứ đổ tiếp người dùng vào instance đang hỏng. Tệ hơn, các lượt thăm dò không đặt ngưỡng thời gian (timeout), bỏ qua kiểm tra Redis dù chú thích hứa kiểm "DB + cache", và vài dịch vụ lân cận còn viết probe đòi token xác thực, chạy <code>INSERT</code> mỗi 15 giây (5.760 hàng rác/ngày/container), hoặc gọi dây chuyền sang <code>/health/ready</code> của dịch vụ hạ nguồn.</li>
  <li><strong>Một cú nấc Postgres 35 giây biến thành sự cố tự mình gây ra:</strong> cấu hình <code>docker-compose</code> trỏ <code>healthcheck</code> vào <code>/health</code> (chạy <code>SELECT 1</code>) với <code>interval: 15s</code>, <code>retries: 3</code> và <code>restart: unless-stopped</code>. Đúng giây thứ 30, Docker giết đồng loạt cả 3 replica Node đang hoàn toàn khoẻ mạnh; mỗi replica khởi động lại mở ngay bể 9 kết nối Prisma mới (<strong>27 kết nối đập cùng lúc</strong> vào Postgres đang khó thở), cắt ngang các request đang phục vụ từ cache và xoá sạch tệp <code>-json.log</code> của container cũ chứa bằng chứng cú đứng DB.</li>
  <li><strong>Mỗi lần rolling deploy đều rơi lỗi 502:</strong> lúc khởi động, LabFlow bind cổng HTTP <em>trước khi</em> kết nối Postgres và gắn route (Cửa sổ 1). Lúc tắt máy, nó gọi <code>server.close()</code> ngay khi nhận <code>SIGTERM</code> trong khi nginx vẫn tưởng nó còn sống thêm vài giây nữa (Cửa sổ 2), còn mặc định <code>stop_grace_period: 10s</code> của Docker bắn <code>SIGKILL</code> sớm trước khi 10 giây xả kết nối (drain) cộng 25 giây request LLM kịp hoàn tất.</li>
  <li><strong>Bản dựng cũ lọt qua mọi probe xanh — còn bài kiểm khói viết vội làm trượt mọi lần deploy:</strong> lặp lại đúng sự cố thật ngày <strong>02/07/2026</strong> của <code>cuongthai.com</code> (production chạy <code>dist/index.js</code> cũ chưa gắn <code>/api/v1/gifs</code> trong khi <code>/health</code> vẫn xanh 200), một bản dựng LabFlow bị thiếu router <code>/api/v1/equipment-loans</code>. Một bạn trong nhóm vội thêm danh sách kiểm khói nhưng nhét cả <code>POST /api/v1/auth/login</code>, route có tham số <code>/api/v1/bookings/:id</code>, trùng 2 route của <code>courses</code>, lại còn viết hàm kiểm chỉ chấp nhận <code>HTTP 200</code> — khiến mọi route cần đăng nhập (<code>401</code>) bị báo hỏng oan ở mọi lần deploy.</li>
  <li><strong>Mù hoàn toàn tầng 1–5 + cảnh báo kêu sai từ một vùng + synthetic xả rác:</strong> lệnh nội bộ <code>docker exec curl localhost:3001</code> vẫn xanh 200 trong lúc chứng chỉ TLS hết hạn và một khối <code>location</code> sai của nginx trả <code>502</code> với log backend sạch bong. Cùng lúc, một runner GitHub duy nhất bị timeout gọi dậy lúc 3 giờ sáng dù web vẫn sống, còn bài kiểm tổng hợp (synthetic check) khi lỗi giữa chừng đã bỏ quên bản ghi rác trên production và làm phình sai chỉ số <code>notes_created_total</code>.</li>
</ol>
<p>Hãy giữ ba liên tưởng đời thường này suốt quá trình làm lab:</p>
<ul>
  <li><strong>Bốn lượt thăm dò = bắt mạch sinh tồn (liveness) vs bảng "Mở cửa / Tạm nghỉ" trước quán (readiness) vs đèn "Đang khởi động bếp" (startup) vs phiếu khám tổng quát (deep/diagnostic):</strong> nhà cung cấp nước vừa cúp 20 giây thì bạn lật bảng "Tạm nghỉ" (readiness 503) để khách khỏi bước vào rồi chờ nước chảy lại, chứ KHÔNG gọi xe cấp cứu kéo sập quán xây lại (liveness restart)!</li>
  <li><strong>Bảy tầng mạng = bảy lớp cửa kính từ ngoài phố vào gian bếp:</strong> đứng ngay trong bếp tự kiểm tra (tầng 7) biết chắc bếp đang đỏ lửa, nhưng hoàn toàn mù nếu cổng ngoài phố bị khoá kẹt (chứng chỉ TLS hết hạn), biển chỉ đường sai địa chỉ (DNS), hay hành lang bị chặn (nginx 502).</li>
  <li><strong>Theo dõi tổng hợp an toàn = khách bí mật mang thẻ riêng và luôn dọn bàn sau khi thử món:</strong> kế toán loại mã thẻ đó ra khỏi doanh thu thật (tách chỉ số nghiệp vụ), và dù món ăn đạt hay lỗi thì người thử vẫn dọn sạch bàn (<code>try/finally</code>) để không chất đống rác trong quán.</li>
</ul>
<div class="callout danger">
  <p><strong>Góc nhìn bảo mật &amp; kẻ xấu — ba cách thiết kế health check cẩu thả bị lợi dụng:</strong> (1) <strong>Do thám hạ tầng qua <code>/health/deep</code> công khai:</strong> nếu mở công khai endpoint chẩn đoán sâu ra internet, kẻ xấu đọc được ngay phiên bản CSDL, tên host Redis/R2 nội bộ và tình trạng đĩa — luôn khoá <code>/health/deep</code> ở mạng nội bộ/localhost. (2) <strong>Tấn công cạn tài nguyên (DoS) giá rẻ vào probe nặng:</strong> nếu <code>/health</code> công khai chạy <code>SELECT 1</code> không cache và không timeout, kẻ xấu chỉ cần bắn vài chục GET đồng thời là chiếm hết bể 9 kết nối Prisma và làm nghẽn người dùng thật. (3) <strong>Làm bẩn dữ liệu production từ synthetic check thiếu kỷ luật:</strong> giống sự cố thật ngày <strong>10/10/2026</strong> (chạy test bằng khoá thật làm lọt 98 tệp rác lên bucket R2 production và gửi email thật), synthetic check dùng tài khoản thường hoặc không dọn sạch sẽ làm sai lệch số liệu và phình đĩa production.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 2–3 giờ (có thể chia hai chặng gọn: Nhiệm vụ 1–3 cho 4 probe, cơn bão restart và cửa sổ deploy; Nhiệm vụ 4–6 cho smoke test mức 2, chẩn đoán 7 tầng bên ngoài, phiếu vận hành và chạy HTTP thật). Lab này luyện trực tiếp trọn bộ 5 bài của Chương 8: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">8.1 Bốn lượt thăm dò, bốn câu hỏi khác nhau</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">8.2 Lượt thăm dò liveness khởi động lại một dịch vụ khoẻ mạnh</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">8.3 Readiness và cửa sổ deploy</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">8.4 Kiểm sâu tới đâu, và bài kiểm khói kho này vốn đã có</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">8.5 Kiểm từ bên ngoài, chỗ người dùng đứng</a>. Đồng thời nối tiếp <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-1-vi-sao">0.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5 (đệm stdout)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">2.1 (log json-file của Docker)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 (độ trễ vòng lặp sự kiện)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 (bể 9 kết nối Prisma)</a>; đọc mở rộng tại <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>. Quy tắc cảnh báo và SLO bạn sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Chương 9</a>, còn phân tích đủ bốn sự cố thật của kho sẽ gặp ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Bài 11.3</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">4 probe &amp; mã HTTP</span><span class="lz-d">Thêm <code>withTimeout</code>, tách liveness khỏi DB, vá bẫy <code>200</code> nói dối, giữ Redis ở <code>degraded</code>, bắt 4 luật cấm.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Chặn bão restart</span><span class="lz-d">Đổi 1 từ <code>/health</code> → <code>/health/live</code>, chứng minh bão 27 kết nối về 0, đo p99 thật bằng <code>perf_hooks</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Hai cửa sổ deploy</span><span class="lz-d">Bind cổng sau cùng (Cửa sổ 1), readiness 503 trước khi drain (Cửa sổ 2), tính đúng <code>stop_grace_period</code> &amp; <code>start_period</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Smoke test mức 2</span><span class="lz-d">Sửa <code>smoke-routes.json</code> (GET, không tham số, 1/module), chấp nhận 200/401, tóm build cũ 02/07/2026.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Kiểm ngoài &amp; synthetic</span><span class="lz-d">Chẩn đoán 7 tầng qua timing curl, hạn TLS &gt;14 ngày, đồng thuận ≥2 vùng, đảm bảo synthetic dọn trong <code>finally</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Phiếu &amp; chạy HTTP thật</span><span class="lz-d">Đạt 8/8 phiếu <code>phieu-kiem-suc-khoe.md</code> và chạy thật deploy 0 lỗi 502 + smoke + synthetic trên <code>:19540–19543</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · DNS</span><span class="lz-v">Phân giải tên miền → IP (<code>time_namelookup</code>). Mọi probe nội bộ đều mù tầng này.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cloudflare / CDN</span><span class="lz-v">Trạng thái origin và ngưỡng cắt ~100–125 giây (lỗi 524). Probe nội bộ không thấy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · TCP &amp; Tường lửa</span><span class="lz-v">Cổng 443 trên VPS có mở và nhận kết nối không (<code>time_connect</code>). Probe nội bộ không thấy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Bắt tay TLS</span><span class="lz-v">Chứng chỉ hợp lệ và còn &gt; 14 ngày (<code>time_appconnect</code>). Hết hạn = sập toàn phần dù nội bộ 200.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · nginx Reverse Proxy</span><span class="lz-v">Khối <code>location</code> đúng và upstream đang sống. Sai cấu hình = 502 với 0 dòng log backend.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 6 · Mạng Docker</span><span class="lz-v">Phân giải tên container và ánh xạ cổng bên trong mạng Compose.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 7 · Node / Express</span><span class="lz-v"><strong>Mọi probe nội bộ và <code>docker exec</code> smoke test đều bắt đầu TỪ ĐÂY</strong> (<code>/health/live</code>, <code>/health/ready</code>, các route đã gắn).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi phân biệt và cài đặt đúng bốn lượt thăm dò (liveness, readiness, startup, deep/chẩn đoán), giữ hợp đồng mã trạng thái HTTP trung thực (<code>503</code> khi hỏng, <code>200 degraded</code> khi chỉ rớt cache), đặt timeout tường minh cho mọi phụ thuộc và loại bỏ 4 điều cấm kỵ.</li>
  <li>Tôi tính toán và chặn được cơn bão khởi động lại do liveness phụ thuộc DB (3 replica × 9 kết nối Prisma = 27 kết nối) chỉ bằng một cú đổi một từ trong Compose cùng chốt bảo vệ độ trễ vòng lặp sự kiện p99 qua <code>node:perf_hooks</code>.</li>
  <li>Tôi bịt kín hai cửa sổ chết request khi rolling deploy bằng cách bind cổng sau cùng lúc khởi động, lật <code>/health/ready</code> sang <code>503</code> trước khi xả kết nối (drain) và đóng server (trong khi <code>/health/live</code> giữ <code>200</code>), và đặt <code>start_period</code> / <code>stop_grace_period</code> đủ ngân sách.</li>
  <li>Tôi xây dựng được cổng kiểm khói (smoke test) mức 2 dùng luật khẳng định không-404 (<code>200</code>/<code>401</code> đạt, <code>404</code> chặn deploy) với đúng một route GET không tham số cho mỗi module router.</li>
  <li>Tôi khoanh vùng được sự cố trên đủ 7 tầng từ bên ngoài qua số đo <code>curl -w</code>, kiểm hạn chứng chỉ TLS &gt; 14 ngày, áp luật đồng thuận đa vùng (≥ 2 vùng) và chạy hành trình synthetic mức 3 an toàn có tài khoản riêng cùng <code>try/finally</code> dọn sạch.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bài lab):</strong></p>
  <ul>
    <li>Cả bảy lệnh kiểm chứng (<code>01</code> tới <code>06-ops-audit.mjs</code> và <code>serve-health-demo.mjs</code>) kết thúc với mã thoát <code>0</code> mà không sửa bất kỳ script kiểm hay tệp <code>data/*.json</code> nào.</li>
    <li><code>01-four-probes-and-status.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (cắt timeout đúng hạn, liveness <code>dbCalled=false</code>, rớt Redis trả <code>200 degraded</code>, rớt DB trả <code>503</code>, bắt đủ 4 vi phạm gồm <code>writesPerDay=5760</code>).</li>
    <li><code>02-liveness-restart-storm.mjs</code> in <code>TASK 2 AUDIT : PASS</code> (<code>/health</code> hỏng sinh <code>restarts=3 stormConns=27</code>; <code>/health/live</code> đã sửa ra <code>restarts=0 stormConns=0</code>; đo <code>monitorEventLoopDelay</code> thật đạt).</li>
    <li><code>03-readiness-deploy-window.mjs</code> in <code>TASK 3 AUDIT : PASS</code> (<code>bindPort</code> sau cùng, drain <code>17000ms</code>/<code>60000ms</code>, đúng trình tự SIGTERM 5 lời gọi, <code>stop_grace_period_sec &gt;= 35</code> và <code>start_period_sec &gt;= 44</code>).</li>
    <li><code>04-depth-ladder-smoke.mjs</code> in <code>TASK 4 AUDIT : PASS</code> (đủ 6/6 route hợp lệ, chấp nhận <code>401</code>, tóm gọn <code>404</code> của <code>equipment-loans</code> và <code>gifs</code> trên bản dựng cũ).</li>
    <li><code>05-external-blackbox-synthetic.mjs</code> in <code>TASK 5 AUDIT : PASS</code> (phân tầng đủ 5 ca timing, chặn TLS ≤ 14 ngày, đồng thuận chặn báo động giả từ 1 vùng, synthetic dọn sạch <code>remainingNotes=0</code> ngay cả khi đọc lại bị lỗi).</li>
    <li><code>06-ops-audit.mjs</code> đạt <code>8/8</code> và <code>serve-health-demo.mjs</code> vượt qua cả 4 giai đoạn HTTP thật trên <code>127.0.0.1:19540–19543</code> với <code>err502=0</code>, <code>drainLive=200</code>, <code>drainReady=503</code>, chặn được build cũ và <code>businessMetricNotes=0</code>.</li>
  </ul>
</div>
<h4>Sản phẩm hoàn thành (4 tệp bạn chỉnh sửa)</h4>
<ul>
  <li>Bốn tệp trong <code>obs-lab-8/</code>: <code>lib/health-kit.mjs</code>, <code>configs/docker-compose.labflow.json</code>, <code>configs/smoke-routes.json</code>, và <code>phieu-kiem-suc-khoe.md</code> (giữ nguyên <code>data/*.json</code> và toàn bộ 7 script kiểm chứng).</li>
  <li>Output terminal chứng minh từ <code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6B AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code> và không cần bật Docker daemon — toàn bộ chạy bằng module có sẵn của Node.js (<code>node:fs</code>, <code>node:http</code>, <code>node:perf_hooks</code>, <code>fetch</code> và <code>AbortSignal.timeout</code>). Nhiệm vụ 1–6A không mở cổng mạng; Nhiệm vụ 6B tự bật vài máy chủ HTTP cục bộ trên <code>127.0.0.1:19540–19543</code> rồi tự đóng sạch trong khoảng 1 giây.</p>
<p class="note-ct"><strong>Lưu ý về số đo và độ ổn định:</strong> mọi khối <code>.out</code> dưới đây đều được chụp nguyên văn từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>). Trên máy bạn, con số <code>totalReqs</code> ở Nhiệm vụ 6B Giai đoạn 2 (<code>12</code> trên máy soạn) và chỉ số p99 event loop đo thật ở 2D sẽ hơi khác tuỳ tải CPU — mọi điều kiện đạt chỉ kiểm bất biến cấu trúc (<code>err502 === 0</code>, <code>ok200 === totalReqs</code>, <code>totalReqs &gt;= 5</code>, <code>measuredP99Ms &lt; 5000</code>), không khoá cứng vào ngưỡng thời gian dễ gãy. Các đoạn <code>docker-compose.yml</code>, vòng lặp <code>curl</code> kiểm khói tuỳ chọn, lệnh <code>curl</code>/<code>openssl</code> ra tên miền công khai và <code>.github/workflows/uptime.yml</code> là mẫu đối chiếu để bạn dùng trên máy/VPS hoặc CI của mình (không chạy trên máy soạn nên không kèm <code>.out</code>).</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cây thư mục khởi đầu trong <code>obs-lab-8/</code>:</p>
<pre><code class="language-text">obs-lab-8/
├── configs/
│   ├── docker-compose.labflow.json      # HỎNG: gọi /health, start_period=10s, stop_grace=10s
│   └── smoke-routes.json                # HỎNG: thiếu equipment-loans, dính POST &amp; :id &amp; trùng module
├── data/
│   ├── probe-audit-cases.json           # 5 mẫu probe để bắt 4 điều cấm kỵ
│   └── curl-timings.json                # 5 sự cố timing curl + 4 chứng chỉ TLS + 3 ca đồng thuận
├── lib/
│   └── health-kit.mjs                   # Khung health/probe có BUG &amp; TODO (Nhiệm vụ 1–5)
├── phieu-kiem-suc-khoe.md               # Phiếu vận hành 8 mục Chương 8 (Nhiệm vụ 6A)
├── 01-four-probes-and-status.mjs        # Kiểm Nhiệm vụ 1: timeout, 4 probe, bẫy 200 nói dối, 4 luật
├── 02-liveness-restart-storm.mjs        # Kiểm Nhiệm vụ 2: kiểm compose, mô phỏng DB nấc 35s, perf_hooks
├── 03-readiness-deploy-window.mjs       # Kiểm Nhiệm vụ 3: bind sau cùng, công thức drain, thứ tự SIGTERM
├── 04-depth-ladder-smoke.mjs            # Kiểm Nhiệm vụ 4: luật smoke, non-404, tái hiện build cũ 02/07/2026
├── 05-external-blackbox-synthetic.mjs   # Kiểm Nhiệm vụ 5: chẩn đoán 7 tầng, TLS &gt;14 ngày, quorum, synthetic
├── 06-ops-audit.mjs                     # Kiểm Nhiệm vụ 6A: tự chấm 8/8 mục trong phiếu vận hành
└── serve-health-demo.mjs                # Kiểm Nhiệm vụ 6B: demo HTTP thật trên 127.0.0.1:19540–19543</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách sao chép và chạy một lần duy nhất khối lệnh sau trong terminal. Mọi tệp mã khởi đầu, cấu hình bị cài lỗi, dữ liệu sự cố mẫu, phiếu vận hành và script kiểm chứng đều nằm sẵn ngay bên dưới:</p>
<pre><code class="language-bash">mkdir -p obs-lab-8/configs obs-lab-8/data obs-lab-8/lib

cat &lt;&lt;'EOF' &gt; obs-lab-8/configs/docker-compose.labflow.json
{
  "service": "labflow-backend",
  "replicas": 3,
  "prismaPoolSize": 9,
  "restart": "unless-stopped",
  "stop_grace_period_sec": 10,
  "lb_drain_ms": 10000,
  "slowest_request_sec": 25,
  "worst_boot_sec": 22,
  "healthcheck": {
    "endpoint": "/health",
    "interval_sec": 15,
    "timeout_sec": 5,
    "retries": 3,
    "start_period_sec": 10
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/configs/smoke-routes.json
{
  "basePath": "/api/v1",
  "modules": [
    "courses",
    "bookings",
    "equipment-loans",
    "notes",
    "auth",
    "gifs"
  ],
  "routes": [
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses/observability/summary",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings/:id",
      "requiresAuth": true,
      "hasParams": true
    },
    {
      "module": "auth",
      "method": "POST",
      "path": "/api/v1/auth/login",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "notes",
      "method": "GET",
      "path": "/api/v1/notes",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "gifs",
      "method": "GET",
      "path": "/api/v1/gifs",
      "requiresAuth": true,
      "hasParams": false
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/data/probe-audit-cases.json
[
  {
    "id": "p1-auth-probe",
    "endpoint": "/health/live",
    "requiresAuth": true,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 4,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  },
  {
    "id": "p2-write-probe",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": true,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 28,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  },
  {
    "id": "p3-slow-unbounded",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 6200,
    "hasExplicitTimeout": false,
    "callsDownstreamReady": false
  },
  {
    "id": "p4-cascading-ready",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 140,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": true
  },
  {
    "id": "p5-clean-ready",
    "endpoint": "/health/ready",
    "requiresAuth": false,
    "writesToDb": false,
    "intervalSec": 15,
    "timeoutSec": 5,
    "observedLatencyMs": 18,
    "hasExplicitTimeout": true,
    "callsDownstreamReady": false
  }
]
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/data/curl-timings.json
{
  "curlSamples": [
    {
      "id": "inc-dns",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 1.42,
      "time_connect": 1.455,
      "time_appconnect": 1.54,
      "time_starttransfer": 1.62,
      "time_total": 1.625,
      "http_code": 200,
      "backendLogsReceived": 1
    },
    {
      "id": "inc-tls-expired",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.018,
      "time_connect": 0.062,
      "time_appconnect": 0,
      "time_starttransfer": 0,
      "time_total": 0.065,
      "http_code": 0,
      "tlsError": "SSL certificate problem: certificate has expired",
      "backendLogsReceived": 0
    },
    {
      "id": "inc-nginx-502",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.015,
      "time_connect": 0.055,
      "time_appconnect": 0.13,
      "time_starttransfer": 0.145,
      "time_total": 0.146,
      "http_code": 502,
      "backendLogsReceived": 0
    },
    {
      "id": "inc-app-slow",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.02,
      "time_connect": 0.065,
      "time_appconnect": 0.14,
      "time_starttransfer": 2.38,
      "time_total": 2.39,
      "http_code": 200,
      "backendLogsReceived": 1
    },
    {
      "id": "inc-payload-slow",
      "url": "https://labflow.example.com/api/v1/courses",
      "time_namelookup": 0.019,
      "time_connect": 0.06,
      "time_appconnect": 0.135,
      "time_starttransfer": 0.24,
      "time_total": 3.12,
      "http_code": 200,
      "backendLogsReceived": 1
    }
  ],
  "certChecks": [
    { "domain": "labflow.example.com", "daysLeft": 42 },
    { "domain": "staging.labflow.example.com", "daysLeft": 14 },
    { "domain": "api.labflow.example.com", "daysLeft": 7 },
    { "domain": "old.labflow.example.com", "daysLeft": -1 }
  ],
  "quorumCases": [
    {
      "id": "q1-single-runner-blip",
      "regions": [
        { "region": "sg-runner", "ok": false, "error": "ETIMEDOUT" },
        { "region": "us-east", "ok": true, "httpCode": 200 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    },
    {
      "id": "q2-two-regions-down",
      "regions": [
        { "region": "sg-runner", "ok": false, "httpCode": 502 },
        { "region": "us-east", "ok": false, "httpCode": 502 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    },
    {
      "id": "q3-all-green",
      "regions": [
        { "region": "sg-runner", "ok": true, "httpCode": 200 },
        { "region": "us-east", "ok": true, "httpCode": 200 },
        { "region": "eu-west", "ok": true, "httpCode": 200 }
      ]
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/lib/health-kit.mjs
// LabFlow Health &amp; Probes Kit — STARTER (co BUG va TODO cho Nhiem vu 1-5)

// === NHIEM VU 1 (Bai 8.1) ===================================================

// TODO 1A: Ham dua 1 promise voi nguong timeout (ms).
// Neu qua ms ma promise chua xong, reject voi Error('timeout:' + label + ':' + ms + 'ms').
// Nho clearTimeout trong finally de khong giu timer treo.
export function withTimeout(promise, ms, label = 'check') {
  // BUG: chua dat timeout -&gt; neu Postgres treo, probe se treo theo!
  void ms;
  void label;
  return promise;
}

// TODO 1B: Liveness probe — KHONG duoc lam I/O, KHONG goi DB hay Redis!
// Chi kiem eventLoopP99Ms &gt; thresholdMs (mac dinh 5000ms):
//   - Neu &gt; thresholdMs -&gt; { statusCode: 503, body: { status: 'wedged', eventLoopP99Ms: Math.round(eventLoopP99Ms) } }
//   - Nguoc lai         -&gt; { statusCode: 200, body: { status: 'ok', eventLoopP99Ms: Math.round(eventLoopP99Ms) } }
export async function handleLivenessProbe({ eventLoopP99Ms = 1, thresholdMs = 5000, queryDb }) {
  // BUG: Liveness dang goi DB! Mot cu nac Postgres se khoi dong lai container khoe manh.
  if (typeof queryDb === 'function') {
    try {
      await queryDb();
    } catch {
      return { statusCode: 503, body: { status: 'error', database: 'disconnected' } };
    }
  }
  void eventLoopP99Ms;
  void thresholdMs;
  return { statusCode: 200, body: { status: 'ok' } };
}

// TODO 1C: Readiness probe — kiem shuttingDown truoc, sau do chay song song
// withTimeout(queryDb(), 2000, 'db') va withTimeout(pingRedis(), 1000, 'redis') bang Promise.allSettled.
//   - Neu shuttingDown === true -&gt; 503 { status: 'shutting down' } (KHONG can hoi DB)
//   - Neu DB loi                -&gt; 503 { status: 'not ready', database: 'error', cache: cacheOk ? 'ok' : 'error' }
//   - Neu DB ok &amp; Redis ok      -&gt; 200 { status: 'ready', database: 'ok', cache: 'ok' }
//   - Neu DB ok &amp; Redis loi     -&gt; 200 { status: 'degraded', database: 'ok', cache: 'error' }
//     (Redis la cache: suy giam chu khong truot readiness!)
export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  // BUG 1: Bo qua co shuttingDown
  // BUG 2: Khong kiem Redis du chu thich hua "DB + cache"
  // BUG 3: Khi DB loi lai tra HTTP 200 kem { status: 'error' } (bay 200-noi-doi!)
  void shuttingDown;
  void pingRedis;
  try {
    await queryDb();
    return { statusCode: 200, body: { status: 'ready', database: 'ok' } };
  } catch {
    return { statusCode: 200, body: { status: 'error', database: 'disconnected' } };
  }
}

// TODO 1D: Kiem 4 dieu cam ky cua moi probe:
//   - requiresAuth -&gt; them 'NO_AUTH'
//   - writesToDb -&gt; them 'NO_WRITE', tinh writesPerDayPerContainer = Math.floor(86400 / spec.intervalSec)
//   - !hasExplicitTimeout || observedLatencyMs &gt;= timeoutSec * 1000 -&gt; them 'NO_SLOW_UNBOUNDED'
//   - callsDownstreamReady -&gt; them 'NO_CASCADE'
export function auditProbeRules(spec) {
  // TODO: thay khung rong nay bang logic phat hien du 4 vi pham
  void spec;
  return { ok: true, violations: [], writesPerDayPerContainer: 0 };
}

// === NHIEM VU 2 (Bai 8.2) ===================================================

// TODO 2A: Kiem cau hinh docker-compose.labflow.json:
//   1. healthcheck.endpoint phai la '/health/live' (khong duoc la '/health')
//   2. healthcheck.start_period_sec phai &gt;= worst_boot_sec * 2
//   3. stop_grace_period_sec phai &gt;= (lb_drain_ms / 1000) + slowest_request_sec
// Tra ve { ok, issues: string[] }
export function auditComposeHealthcheck(cfg) {
  // TODO: kiem du 3 tieu chi tren
  void cfg;
  return { ok: false, issues: ['NOT_IMPLEMENTED'] };
}

// TODO 2B: Mo phong cu nac DB keo dai dbOutageSec giay:
//   - timeToUnhealthySec = (retries - 1) * interval_sec  (luot 1 tai t=0, luot 2 tai t=15, luot 3 tai t=30)
//   - dependsOnDb = cfg.healthcheck.endpoint !== '/health/live'
//   - Neu dependsOnDb &amp;&amp; dbOutageSec &gt;= timeToUnhealthySec:
//       restartedContainers = cfg.replicas
//       reconnectStormConnections = cfg.replicas * cfg.prismaPoolSize
//       containerLogsLost = true
//       inFlightKilled = true
//       trafficPausedViaReadiness = false
//   - Nguoc lai (liveness doc lap DB):
//       restartedContainers = 0
//       reconnectStormConnections = 0
//       containerLogsLost = false
//       inFlightKilled = false
//       trafficPausedViaReadiness = true
export function simulateDbBlip({ cfg, dbOutageSec }) {
  // TODO: cai phep tinh cu hong tu bai 8.2
  void cfg;
  void dbOutageSec;
  return {
    timeToUnhealthySec: 0,
    dependsOnDb: true,
    restartedContainers: -1,
    reconnectStormConnections: -1,
    containerLogsLost: true,
    inFlightKilled: true,
    trafficPausedViaReadiness: false,
  };
}

// === NHIEM VU 3 (Bai 8.3) ===================================================

// TODO 3A: Sua thu tu khoi dong de bit Cua so 1:
// Phai chay connectDb -&gt; loadConfig -&gt; registerRoutes -&gt; bindPort SAU CUNG!
export async function startupSequence({ connectDb, loadConfig, registerRoutes, bindPort }) {
  // BUG: bindPort chay DAU TIEN -&gt; request toi khi DB &amp; route chua san sang!
  await bindPort();
  await connectDb();
  await loadConfig();
  await registerRoutes();
}

// TODO 3B: Tinh thoi gian drain toi thieu (ms) theo cong thuc Bai 8.3:
//   (readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs
export function computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs = 2000 }) {
  // TODO
  void readinessIntervalSec;
  void failThreshold;
  void safetyMarginMs;
  return 0;
}

// TODO 3C: Sua thu tu tat may tu te (5 loi goi, ung voi 4 y Bai 8.3 + chot chan hard exit) de bit Cua so 2:
//   1. setShuttingDown(true)             -&gt; readiness lap tuc tra 503
//   2. scheduleHardExit(hardLimitMs)     -&gt; dat chot chan hard timeout
//   3. await sleepMs(drainMs)            -&gt; cho LB kip phat hien 503 va rut instance
//   4. await closeServer()               -&gt; ngung nhan ket noi moi, rut can request dang bay
//   5. await disconnectDb()              -&gt; ngat DB sau khi server da dong han
export async function gracefulShutdownOrder({
  setShuttingDown,
  sleepMs,
  drainMs,
  closeServer,
  disconnectDb,
  scheduleHardExit,
  hardLimitMs,
}) {
  // BUG: dong server NGAY khi nhan SIGTERM, khong lat readiness, khong cho LB drain!
  void setShuttingDown;
  void sleepMs;
  void drainMs;
  void scheduleHardExit;
  void hardLimitMs;
  await closeServer();
  await disconnectDb();
}

// === NHIEM VU 4 (Bai 8.4) ===================================================

// TODO 4A: Kiem 3 luat cua configs/smoke-routes.json:
//   - Moi route phai co method === 'GET' (neu khac -&gt; loi 'NON_GET:' + route.path)
//   - Moi route phai co hasParams === false (neu true -&gt; loi 'HAS_PARAMS:' + route.path)
//   - Moi module trong cfg.modules phai xuat hien DUNG 1 lan:
//       * 0 lan -&gt; 'MISSING_MODULE:' + mod
//       * &gt;1 lan -&gt; 'DUPLICATE_MODULE:' + mod
// Tra ve { ok: issues.length === 0, issues }
export function validateSmokeConfig(cfg) {
  // TODO
  void cfg;
  return { ok: false, issues: ['NOT_IMPLEMENTED'] };
}

// TODO 4B: Danh gia ma trang thai HTTP cua 1 route trong smoke test muc 2:
//   - 200 hoac 401 -&gt; { ok: true, mounted: true, reason: statusCode === 200 ? 'PUBLIC_OK' : 'AUTH_MOUNTED' }
//   - 404          -&gt; { ok: false, mounted: false, reason: 'STALE_BUILD_UNMOUNTED' }
//   - khac (5xx..) -&gt; { ok: false, mounted: true, reason: 'UNEXPECTED_STATUS' }
export function evaluateSmokeResponse(statusCode) {
  // BUG: chi chap nhan 200 -&gt; moi route can xac thuc (401) deu bao truot oan!
  if (statusCode === 200) {
    return { ok: true, mounted: true, reason: 'PUBLIC_OK' };
  }
  return { ok: false, mounted: false, reason: 'REJECTED_' + statusCode };
}

// === NHIEM VU 5 (Bai 8.5) ===================================================

// TODO 5A: Chan doan tang hong/cham tu 1 mau curl timing:
//   - Neu sample.tlsError hoac (sample.http_code === 0 &amp;&amp; sample.time_appconnect === 0) -&gt; layer: 'TLS'
//   - Neu sample.http_code === 502 &amp;&amp; sample.backendLogsReceived === 0                 -&gt; layer: 'NGINX_OR_DOCKER'
//   - Neu sample.time_namelookup &gt;= 0.5                                                -&gt; layer: 'DNS'
//   - Neu (sample.time_starttransfer - sample.time_appconnect) &gt;= 1.0                  -&gt; layer: 'APP_OR_NGINX_UPSTREAM'
//   - Neu (sample.time_total - sample.time_starttransfer) &gt;= 1.0                       -&gt; layer: 'RESPONSE_BODY_TRANSFER'
//   - Nguoc lai                                                                        -&gt; layer: 'HEALTHY'
// Tra ve { id: sample.id, layer, appMs, bodyMs } voi appMs = Math.round((ttfb - appconnect)*1000), bodyMs = Math.round((total - ttfb)*1000)
export function diagnoseExternalTiming(sample) {
  // TODO
  void sample;
  return { id: sample.id, layer: 'UNKNOWN', appMs: 0, bodyMs: 0 };
}

// TODO 5B: Kiem han chung chi TLS (Bai 8.5: con &gt; 14 ngay moi dat, &lt;= 14 ngay canh bao)
// Tra ve { ok: daysLeft &gt; minDays, daysLeft, status: daysLeft &lt;= 0 ? 'EXPIRED' : (daysLeft &lt;= minDays ? 'EXPIRING_SOON' : 'VALID') }
export function checkCertExpiry(daysLeft, minDays = 14) {
  // TODO
  void daysLeft;
  void minDays;
  return { ok: false, daysLeft: 0, status: 'UNKNOWN' };
}

// TODO 5C: Danh gia dong thuan da vung (quorum &gt;= minFailLocations moi goi day):
//   - failedRegions = so vung co r.ok === false
//   - failedRegions &gt;= minFailLocations -&gt; { action: 'OUTAGE_PAGE', failedRegions }
//   - failedRegions &gt; 0                 -&gt; { action: 'RUNNER_LOCAL_ISSUE', failedRegions }
//   - failedRegions === 0               -&gt; { action: 'ALL_GREEN', failedRegions: 0 }
export function evaluateMultiRegionQuorum(regions, minFailLocations = 2) {
  // TODO
  void regions;
  void minFailLocations;
  return { action: 'UNKNOWN', failedRegions: 0 };
}

// TODO 5D: Hanh trinh synthetic muc 3 an toan:
//   1. Neu !isSyntheticAccount -&gt; nem Error('SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT')
//   2. Dang nhap -&gt; tao ban ghi (luu createdId) -&gt; doc lai kiem tra -&gt; LUON xoa trong finally!
//   3. Tra ve { ok: true, cleanedUp: true, excludeFromBusinessMetrics: true, createdId }
//      (Neu readNote nem loi, van phai xoa createdId trong finally roi nem lai loi!)
export async function runSafeSyntheticJourney({
  isSyntheticAccount,
  login,
  createNote,
  readNote,
  deleteNote,
}) {
  // BUG 1: Khong kiem tra isSyntheticAccount
  // BUG 2: Khong dung try/finally -&gt; neu readNote loi thi de lai ban ghi rac tren production!
  void isSyntheticAccount;
  const token = await login();
  const createdId = await createNote(token);
  const fetched = await readNote(token, createdId);
  if (!fetched || fetched.id !== createdId) {
    throw new Error('SYNTHETIC_READBACK_MISMATCH');
  }
  await deleteNote(token, createdId);
  return { ok: true, cleanedUp: true, excludeFromBusinessMetrics: false, createdId };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/phieu-kiem-suc-khoe.md
# Phiếu thiết kế &amp; vận hành Health Checks cho LabFlow (Chương 8)

Điền ngắn gọn, cụ thể bằng thông số thật của LabFlow ở từng mục (thay mọi dòng &#96;TODO&#96;). Chạy &#96;node 06-ops-audit.mjs&#96; để tự chấm 8/8 mục.

## 1. Bốn lượt thăm dò &amp; câu hỏi duy nhất
- &#96;/health/live&#96;: TODO
- &#96;/health/ready&#96;: TODO
- Startup (&#96;start_period&#96;): TODO
- &#96;/health/deep&#96;: TODO

## 2. Luật mã trạng thái HTTP (chống bẫy 200-nói-dối)
- Vì sao trả HTTP 200 kèm JSON lỗi là nguy hiểm và công cụ nào bỏ qua JSON: TODO
- Khi Redis lỗi nhưng Postgres sống, &#96;/health/ready&#96; trả mã HTTP nào và trạng thái nào: TODO

## 3. Cấu hình Docker Compose đã vá
- &#96;healthcheck.endpoint&#96; (tương ứng &#96;healthcheck.test&#96; trong &#96;docker-compose.yml&#96;) đổi từ &#96;/health&#96; sang gì và tránh cơn bão kết nối bao nhiêu kết nối (3 replica × 9): TODO
- &#96;start_period&#96; đặt bao nhiêu giây (từ &#96;worst_boot_sec = 22s&#96;): TODO
- &#96;stop_grace_period&#96; đặt bao nhiêu giây (từ &#96;lb_drain_ms = 10s&#96; + &#96;slowest_request = 25s&#96;): TODO

## 4. Trình tự khởi động &amp; tắt máy tử tế
- Cửa sổ 1 (khởi động): bước nào chạy SAU CÙNG: TODO
- Cửa sổ 2 (tắt máy khi nhận &#96;SIGTERM&#96;): ghi đủ 5 lời gọi (ứng với 4 ý Bài 8.3 + chốt chặn hard exit) và trạng thái của &#96;/health/live&#96; trong lúc drain: TODO

## 5. Luật Smoke Test Mức 2 (sau sự cố 02/07/2026)
- Mã HTTP nào ĐẠT và mã nào TRƯỢT (chặn deploy): TODO
- Hai loại route bị CẤM đưa vào smoke test để tránh dương tính giả: TODO
- Nguyên tắc độ phủ theo module (như 52/942 = 5,5%): TODO

## 6. Điểm mù 7 tầng của phép kiểm nội bộ
- Liệt kê các tầng (từ 1 tới 5) mà &#96;docker exec curl localhost:3001&#96; hoàn toàn không nhìn thấy: TODO
- Nêu một ví dụ sự cố xanh-từ-trong nhưng sập-từ-ngoài: TODO

## 7. Ưu tiên kiểm bên ngoài &amp; luật đồng thuận đa vùng
- Bốn thứ tự ưu tiên từ cao tới thấp (kèm ngưỡng hạn chứng chỉ TLS): TODO
- Khi 1/3 vùng báo lỗi so với 2/3 vùng báo lỗi, hành động khác nhau thế nào: TODO

## 8. Kỷ luật Synthetic Check Mức 3 an toàn
- Bốn luật bắt buộc (tài khoản, dọn dẹp, tần suất, kênh cảnh báo): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/01-four-probes-and-status.mjs
import fs from 'node:fs';
import {
  withTimeout,
  handleLivenessProbe,
  handleReadinessProbe,
  auditProbeRules,
} from './lib/health-kit.mjs';

const cases = JSON.parse(
  fs.readFileSync(new URL('./data/probe-audit-cases.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 1A. withTimeout: DB phan hoi cham 250ms voi nguong 80ms phai bi cat som
let timeoutCaught = false;
let timeoutMsg = '';
try {
  const slowDb = new Promise((resolve) =&gt; {
    setTimeout(() =&gt; resolve('LATE_DB_RESULT'), 250);
  });
  await withTimeout(slowDb, 80, 'postgres');
} catch (err) {
  timeoutCaught = true;
  timeoutMsg = err.message;
}
check(
  '1A withTimeout rejects hung dependency',
  timeoutCaught &amp;&amp; timeoutMsg.includes('timeout:postgres:80ms'),
  timeoutCaught ? timeoutMsg : 'DID_NOT_TIMEOUT'
);

// 1B. Liveness doc lap DB + bat event loop wedged (&gt;5000ms)
let dbCalledInLive = false;
const liveWhenDbDown = await handleLivenessProbe({
  eventLoopP99Ms: 2.4,
  thresholdMs: 5000,
  queryDb: async () =&gt; {
    dbCalledInLive = true;
    throw new Error('ECONNREFUSED postgres');
  },
});
check(
  '1B liveness ignores DB outage (no I/O)',
  !dbCalledInLive &amp;&amp; liveWhenDbDown.statusCode === 200 &amp;&amp; liveWhenDbDown.body.status === 'ok',
  'dbCalled=' + dbCalledInLive + ' http=' + liveWhenDbDown.statusCode + ' body=' + JSON.stringify(liveWhenDbDown.body)
);

const liveWhenWedged = await handleLivenessProbe({
  eventLoopP99Ms: 5420,
  thresholdMs: 5000,
});
check(
  '1B liveness flags wedged event loop (&gt;5000ms)',
  liveWhenWedged.statusCode === 503 &amp;&amp; liveWhenWedged.body.status === 'wedged' &amp;&amp; liveWhenWedged.body.eventLoopP99Ms === 5420,
  'http=' + liveWhenWedged.statusCode + ' body=' + JSON.stringify(liveWhenWedged.body)
);

// 1C. Readiness: DB+Redis OK -&gt; 200 ready; Redis down -&gt; 200 degraded; DB down -&gt; 503 not ready; shuttingDown -&gt; 503
const rAllOk = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness DB+Redis OK -&gt; 200 ready',
  rAllOk.statusCode === 200 &amp;&amp; rAllOk.body.status === 'ready' &amp;&amp; rAllOk.body.database === 'ok' &amp;&amp; rAllOk.body.cache === 'ok',
  'http=' + rAllOk.statusCode + ' body=' + JSON.stringify(rAllOk.body)
);

const rRedisDown = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; {
    throw new Error('ECONNREFUSED redis');
  },
});
check(
  '1C readiness Redis down -&gt; 200 degraded (cache is not fatal)',
  rRedisDown.statusCode === 200 &amp;&amp; rRedisDown.body.status === 'degraded' &amp;&amp; rRedisDown.body.database === 'ok' &amp;&amp; rRedisDown.body.cache === 'error',
  'http=' + rRedisDown.statusCode + ' body=' + JSON.stringify(rRedisDown.body)
);

const rDbDown = await handleReadinessProbe({
  shuttingDown: false,
  queryDb: async () =&gt; {
    throw new Error('postgres down');
  },
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness DB down -&gt; 503 not ready (no lying 200)',
  rDbDown.statusCode === 503 &amp;&amp; rDbDown.body.status === 'not ready' &amp;&amp; rDbDown.body.database === 'error',
  'http=' + rDbDown.statusCode + ' body=' + JSON.stringify(rDbDown.body)
);

const rShutting = await handleReadinessProbe({
  shuttingDown: true,
  queryDb: async () =&gt; 1,
  pingRedis: async () =&gt; 'PONG',
});
check(
  '1C readiness shuttingDown -&gt; 503 shutting down',
  rShutting.statusCode === 503 &amp;&amp; rShutting.body.status === 'shutting down',
  'http=' + rShutting.statusCode + ' body=' + JSON.stringify(rShutting.body)
);

// 1D. Kiem 4 dieu cam ky tren 5 probe mau
const summary = cases.map((c) =&gt; {
  const res = auditProbeRules(c);
  return { id: c.id, ok: res.ok, violations: res.violations, writesPerDay: res.writesPerDayPerContainer };
});
for (const s of summary) {
  console.log('PROBE_AUDIT | ' + s.id + ' | ok=' + s.ok + ' | violations=' + (s.violations.join(',') || 'none') + ' | writesPerDay=' + s.writesPerDay);
}
const p1Ok = summary[0].violations.includes('NO_AUTH');
const p2Ok = summary[1].violations.includes('NO_WRITE') &amp;&amp; summary[1].writesPerDay === 5760;
const p3Ok = summary[2].violations.includes('NO_SLOW_UNBOUNDED');
const p4Ok = summary[3].violations.includes('NO_CASCADE');
const p5Ok = summary[4].ok === true &amp;&amp; summary[4].violations.length === 0;
check(
  '1D auditProbeRules catches all 4 forbidden practices',
  p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok &amp;&amp; p5Ok,
  'p1=' + p1Ok + ' p2=' + p2Ok + ' p3=' + p3Ok + ' p4=' + p4Ok + ' p5=' + p5Ok
);

console.log('TASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/02-liveness-restart-storm.mjs
import fs from 'node:fs';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  auditComposeHealthcheck,
  simulateDbBlip,
  handleLivenessProbe,
} from './lib/health-kit.mjs';

const cfg = JSON.parse(
  fs.readFileSync(new URL('./configs/docker-compose.labflow.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 2A. Kiem phep tinh cu hong tren cau hinh hong (/health) so voi cau hinh da sua (/health/live)
const brokenCfg = {
  ...cfg,
  healthcheck: { ...cfg.healthcheck, endpoint: '/health' },
};
const stormBroken = simulateDbBlip({ cfg: brokenCfg, dbOutageSec: 35 });
console.log('SIM_BROKEN  | ' + JSON.stringify(stormBroken));
check(
  '2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm',
  stormBroken.timeToUnhealthySec === 30 &amp;&amp;
    stormBroken.restartedContainers === 3 &amp;&amp;
    stormBroken.reconnectStormConnections === 27 &amp;&amp;
    stormBroken.containerLogsLost === true &amp;&amp;
    stormBroken.inFlightKilled === true,
  'tUnhealthy=' + stormBroken.timeToUnhealthySec + 's restarts=' + stormBroken.restartedContainers + ' stormConns=' + stormBroken.reconnectStormConnections
);

// 2B. Chay mo phong tren chinh configs/docker-compose.labflow.json nguoi hoc da sua
const simCurrent = simulateDbBlip({ cfg, dbOutageSec: 35 });
console.log('SIM_CURRENT | ' + JSON.stringify(simCurrent));
check(
  '2B current compose config survives 35s DB blip with 0 restarts',
  simCurrent.dependsOnDb === false &amp;&amp;
    simCurrent.restartedContainers === 0 &amp;&amp;
    simCurrent.reconnectStormConnections === 0 &amp;&amp;
    simCurrent.containerLogsLost === false &amp;&amp;
    simCurrent.trafficPausedViaReadiness === true,
  'endpoint=' + cfg.healthcheck.endpoint + ' restarts=' + simCurrent.restartedContainers + ' stormConns=' + simCurrent.reconnectStormConnections
);

// 2C. Kiem toan bo 3 tieu chi trong docker-compose.labflow.json
const composeAudit = auditComposeHealthcheck(cfg);
check(
  '2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules',
  composeAudit.ok === true &amp;&amp; composeAudit.issues.length === 0,
  'endpoint=' + cfg.healthcheck.endpoint + ' start_period=' + cfg.healthcheck.start_period_sec + 's stop_grace=' + cfg.stop_grace_period_sec + 's issues=' + (composeAudit.issues.join(',') || 'none')
);

// 2D. Do that event-loop delay p99 bang node:perf_hooks (khong chan vong lap)
const lag = monitorEventLoopDelay({ resolution: 20 });
lag.enable();
await new Promise((r) =&gt; setTimeout(r, 120));
const measuredP99Ms = lag.percentile(99) / 1e6;
lag.disable();
const liveReal = await handleLivenessProbe({ eventLoopP99Ms: measuredP99Ms, thresholdMs: 5000 });
check(
  '2D live event-loop p99 probe returns 200 on healthy Node process',
  liveReal.statusCode === 200 &amp;&amp; liveReal.body.status === 'ok' &amp;&amp; measuredP99Ms &lt; 5000,
  'http=' + liveReal.statusCode + ' status=' + liveReal.body.status + ' thresholdMs=5000'
);

console.log('TASK 2 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/03-readiness-deploy-window.mjs
import fs from 'node:fs';
import {
  startupSequence,
  computeMinDrainMs,
  gracefulShutdownOrder,
  auditComposeHealthcheck,
} from './lib/health-kit.mjs';

const cfg = JSON.parse(
  fs.readFileSync(new URL('./configs/docker-compose.labflow.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 3A. Cua so 1: bindPort PHAI chay SAU CUNG
const bootTrace = [];
await startupSequence({
  connectDb: async () =&gt; bootTrace.push('connectDb'),
  loadConfig: async () =&gt; bootTrace.push('loadConfig'),
  registerRoutes: async () =&gt; bootTrace.push('registerRoutes'),
  bindPort: async () =&gt; bootTrace.push('bindPort'),
});
check(
  '3A startup sequence binds port LAST (closes Window 1)',
  bootTrace.join('-&gt;') === 'connectDb-&gt;loadConfig-&gt;registerRoutes-&gt;bindPort',
  bootTrace.join(' -&gt; ')
);

// 3B. Tinh thoi gian drain toi thieu theo cong thuc Bai 8.3 (2 tinh huong gia dinh chat hon de tap tinh):
// Mau 1 (nginx hoi moi 5s, 2 lan truot, bien 2000ms) -&gt; (5 + 2*5)*1000 + 2000 = 17000ms
const drainCalc = computeMinDrainMs({ readinessIntervalSec: 5, failThreshold: 2, safetyMarginMs: 2000 });
// Mau 2 (can tren chat cho chu ky 15s, retries 3, cong them 1 chu ky dem = 60000ms; Bai 8.3 noi "toi 45s" la 3x15s)
const drainStrict = computeMinDrainMs({ readinessIntervalSec: 15, failThreshold: 3, safetyMarginMs: 0 });
check(
  '3B computeMinDrainMs matches polling formula',
  drainCalc === 17000 &amp;&amp; drainStrict === 60000,
  'nginxSample=' + drainCalc + 'ms strictDocker=' + drainStrict + 'ms'
);

// 3C. Cua so 2: SIGTERM -&gt; shuttingDown=true -&gt; hardExit -&gt; sleep(drain) -&gt; closeServer -&gt; disconnectDb
const shutdownTrace = [];
let readyFlag = true;
let hardLimitSeen = 0;
let drainSleptMs = 0;

await gracefulShutdownOrder({
  setShuttingDown: (val) =&gt; {
    readyFlag = !val;
    shutdownTrace.push('setShuttingDown(' + val + ')');
  },
  scheduleHardExit: (ms) =&gt; {
    hardLimitSeen = ms;
    shutdownTrace.push('scheduleHardExit(' + ms + ')');
  },
  sleepMs: async (ms) =&gt; {
    drainSleptMs = ms;
    shutdownTrace.push('sleep(' + ms + ')');
  },
  closeServer: async () =&gt; {
    shutdownTrace.push('closeServer');
  },
  disconnectDb: async () =&gt; {
    shutdownTrace.push('disconnectDb');
  },
  // 10000ms = muc thoa hiep thuc te 5-10s cua Bai 8.3 cho nginx (khong bat deploy cho 45-60s)
  drainMs: 10000,
  hardLimitMs: 38000,
});

const expectedOrder = 'setShuttingDown(true)-&gt;scheduleHardExit(38000)-&gt;sleep(10000)-&gt;closeServer-&gt;disconnectDb';
check(
  '3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2)',
  shutdownTrace.join('-&gt;') === expectedOrder &amp;&amp; readyFlag === false &amp;&amp; drainSleptMs === 10000 &amp;&amp; hardLimitSeen === 38000,
  shutdownTrace.join(' -&gt; ')
);

// 3D. Kiem ngan sach stop_grace_period &amp; start_period trong docker-compose.labflow.json
const graceBudgetNeeded = cfg.lb_drain_ms / 1000 + cfg.slowest_request_sec;
const bootBudgetNeeded = cfg.worst_boot_sec * 2;
const composeCheck = auditComposeHealthcheck(cfg);
check(
  '3D stop_grace_period &gt;= drain+slowest (' + graceBudgetNeeded + 's) and start_period &gt;= 2x boot (' + bootBudgetNeeded + 's)',
  cfg.stop_grace_period_sec &gt;= graceBudgetNeeded &amp;&amp;
    cfg.healthcheck.start_period_sec &gt;= bootBudgetNeeded &amp;&amp;
    composeCheck.ok,
  'stop_grace=' + cfg.stop_grace_period_sec + 's (need&gt;=' + graceBudgetNeeded + 's) start_period=' + cfg.healthcheck.start_period_sec + 's (need&gt;=' + bootBudgetNeeded + 's)'
);

console.log('TASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/04-depth-ladder-smoke.mjs
import fs from 'node:fs';
import { validateSmokeConfig, evaluateSmokeResponse } from './lib/health-kit.mjs';

const smokeCfg = JSON.parse(
  fs.readFileSync(new URL('./configs/smoke-routes.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 4A. Kiem 3 luat cua smoke-routes.json
const cfgRes = validateSmokeConfig(smokeCfg);
check(
  '4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module)',
  cfgRes.ok === true &amp;&amp; cfgRes.issues.length === 0 &amp;&amp; smokeCfg.routes.length === smokeCfg.modules.length,
  'routes=' + smokeCfg.routes.length + '/' + smokeCfg.modules.length + ' issues=' + (cfgRes.issues.join(',') || 'none')
);

// 4B. Kiem evaluateSmokeResponse: 200 -&gt; ok, 401 -&gt; ok, 404 -&gt; STALE_BUILD_UNMOUNTED, 500 -&gt; fail
const r200 = evaluateSmokeResponse(200);
const r401 = evaluateSmokeResponse(401);
const r404 = evaluateSmokeResponse(404);
const r500 = evaluateSmokeResponse(500);
check(
  '4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500',
  r200.ok &amp;&amp; r401.ok &amp;&amp; !r404.ok &amp;&amp; r404.reason === 'STALE_BUILD_UNMOUNTED' &amp;&amp; !r500.ok,
  '200=' + r200.ok + ' 401=' + r401.ok + ' 404=' + r404.reason + ' 500=' + r500.reason
);

// 4C. Tai hien su co 02/07/2026: build cu thieu router equipment-loans (va gifs)
// Trong khi ca 3 probe (/health/live, /health, /health/ready) deu tra 200!
const staleBuildResponses = {
  '/api/v1/courses': 200,
  '/api/v1/bookings': 401,
  '/api/v1/equipment-loans': 404,
  '/api/v1/notes': 401,
  '/api/v1/auth/me': 401,
  '/api/v1/gifs': 404,
};
const staleResults = smokeCfg.routes.map((r) =&gt; {
  const code = staleBuildResponses[r.path] ?? 404;
  return { path: r.path, code, ...evaluateSmokeResponse(code) };
});
const staleFailedPaths = staleResults.filter((x) =&gt; !x.ok).map((x) =&gt; x.path + '(' + x.code + ')');
console.log('STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=' + (staleFailedPaths.join(', ') || 'none'));
check(
  '4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs',
  staleFailedPaths.includes('/api/v1/equipment-loans(404)') &amp;&amp; staleFailedPaths.includes('/api/v1/gifs(404)'),
  'caught=' + staleFailedPaths.join(', ')
);

// 4D. Build moi du 6 module -&gt; tat ca 200/401 -&gt; 0 truot
const freshBuildResponses = {
  '/api/v1/courses': 200,
  '/api/v1/bookings': 401,
  '/api/v1/equipment-loans': 401,
  '/api/v1/notes': 401,
  '/api/v1/auth/me': 401,
  '/api/v1/gifs': 401,
};
const freshResults = smokeCfg.routes.map((r) =&gt; {
  const code = freshBuildResponses[r.path] ?? 404;
  return { path: r.path, code, ...evaluateSmokeResponse(code) };
});
const freshFailed = freshResults.filter((x) =&gt; !x.ok);
check(
  '4D Level-2 smoke test passes fresh build (200 public + 401 auth)',
  freshFailed.length === 0 &amp;&amp; freshResults.length === 6,
  'passed=' + (freshResults.length - freshFailed.length) + '/' + freshResults.length
);

console.log('TASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/05-external-blackbox-synthetic.mjs
import fs from 'node:fs';
import {
  diagnoseExternalTiming,
  checkCertExpiry,
  evaluateMultiRegionQuorum,
  runSafeSyntheticJourney,
} from './lib/health-kit.mjs';

const extData = JSON.parse(
  fs.readFileSync(new URL('./data/curl-timings.json', import.meta.url), 'utf8')
);

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

// 5A. Chan doan 5 su co tu curl timing 7 tang
const expectedLayers = {
  'inc-dns': 'DNS',
  'inc-tls-expired': 'TLS',
  'inc-nginx-502': 'NGINX_OR_DOCKER',
  'inc-app-slow': 'APP_OR_NGINX_UPSTREAM',
  'inc-payload-slow': 'RESPONSE_BODY_TRANSFER',
};
const diagResults = extData.curlSamples.map((s) =&gt; diagnoseExternalTiming(s));
for (const d of diagResults) {
  console.log('CURL_DIAG | ' + d.id + ' | layer=' + d.layer + ' | appMs=' + d.appMs + ' | bodyMs=' + d.bodyMs);
}
const allLayersOk = diagResults.every((d) =&gt; d.layer === expectedLayers[d.id]);
check(
  '5A diagnoseExternalTiming isolates all 5 layers accurately',
  allLayersOk,
  diagResults.map((d) =&gt; d.id + '=' + d.layer).join(', ')
);

// 5B. Han chung chi TLS &gt; 14 ngay
const certResults = extData.certChecks.map((c) =&gt; ({ domain: c.domain, ...checkCertExpiry(c.daysLeft, 14) }));
for (const c of certResults) {
  console.log('CERT_CHECK | ' + c.domain + ' | daysLeft=' + c.daysLeft + ' | ok=' + c.ok + ' | status=' + c.status);
}
const certOk =
  certResults[0].ok === true &amp;&amp;
  certResults[0].status === 'VALID' &amp;&amp;
  certResults[1].ok === false &amp;&amp;
  certResults[1].status === 'EXPIRING_SOON' &amp;&amp;
  certResults[2].ok === false &amp;&amp;
  certResults[2].status === 'EXPIRING_SOON' &amp;&amp;
  certResults[3].ok === false &amp;&amp;
  certResults[3].status === 'EXPIRED';
check(
  '5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1)',
  certOk,
  certResults.map((c) =&gt; c.daysLeft + 'd:' + c.status).join(', ')
);

// 5C. Dong thuan da vung (quorum &gt;= 2 moi page)
const qResults = extData.quorumCases.map((q) =&gt; ({ id: q.id, ...evaluateMultiRegionQuorum(q.regions, 2) }));
for (const q of qResults) {
  console.log('QUORUM | ' + q.id + ' | failed=' + q.failedRegions + ' | action=' + q.action);
}
const quorumOk =
  qResults[0].action === 'RUNNER_LOCAL_ISSUE' &amp;&amp;
  qResults[1].action === 'OUTAGE_PAGE' &amp;&amp;
  qResults[2].action === 'ALL_GREEN';
check(
  '5C multi-region quorum prevents single-runner false pages',
  quorumOk,
  qResults.map((q) =&gt; q.id + '=' + q.action).join(', ')
);

// 5D. Synthetic check muc 3 an toan:
//   (1) Tu choi tai khoan thuong
let nonSynthRejected = false;
try {
  await runSafeSyntheticJourney({
    isSyntheticAccount: false,
    login: async () =&gt; 'tok',
    createNote: async () =&gt; 'n1',
    readNote: async () =&gt; ({ id: 'n1' }),
    deleteNote: async () =&gt; {},
  });
} catch (err) {
  nonSynthRejected = err.message === 'SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT';
}
check(
  '5D-1 synthetic rejects non-dedicated account',
  nonSynthRejected,
  'rejected=' + nonSynthRejected
);

//   (2) Hanh trinh thanh cong: tao -&gt; doc -&gt; xoa + excludeFromBusinessMetrics=true
const dbNotes = new Set();
const okSynth = await runSafeSyntheticJourney({
  isSyntheticAccount: true,
  login: async () =&gt; 'synth-token',
  createNote: async () =&gt; {
    dbNotes.add('note-synth-1');
    return 'note-synth-1';
  },
  readNote: async (_tok, id) =&gt; (dbNotes.has(id) ? { id } : null),
  deleteNote: async (_tok, id) =&gt; {
    dbNotes.delete(id);
  },
});
check(
  '5D-2 synthetic journey cleans up and excludes business metrics',
  okSynth.ok &amp;&amp; okSynth.cleanedUp &amp;&amp; okSynth.excludeFromBusinessMetrics === true &amp;&amp; dbNotes.size === 0,
  'remainingNotes=' + dbNotes.size + ' excludeMetrics=' + okSynth.excludeFromBusinessMetrics
);

//   (3) Khi readNote loi giua chung, finally VAN phai xoa ban ghi rac!
const dbNotesFail = new Set();
let readErrCaught = false;
try {
  await runSafeSyntheticJourney({
    isSyntheticAccount: true,
    login: async () =&gt; 'synth-token',
    createNote: async () =&gt; {
      dbNotesFail.add('note-synth-2');
      return 'note-synth-2';
    },
    readNote: async () =&gt; {
      throw new Error('simulated read timeout');
    },
    deleteNote: async (_tok, id) =&gt; {
      dbNotesFail.delete(id);
    },
  });
} catch {
  readErrCaught = true;
}
check(
  '5D-3 synthetic deletes created record in finally even when readback fails',
  readErrCaught &amp;&amp; dbNotesFail.size === 0,
  'errCaught=' + readErrCaught + ' remainingNotes=' + dbNotesFail.size
);

console.log('TASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/06-ops-audit.mjs
import fs from 'node:fs';

const text = fs.readFileSync(new URL('./phieu-kiem-suc-khoe.md', import.meta.url), 'utf8');

const sections = text.split(/^## /m).slice(1);
const byNum = new Map();
for (const s of sections) {
  const m = s.match(/^(&#92;d+)&#92;./);
  if (m) byNum.set(Number(m[1]), s);
}

const checks = [
  {
    n: 1,
    name: 'Four probes &amp; distinct questions',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /&#92;/health&#92;/live/i.test(s) &amp;&amp;
      /&#92;/health&#92;/ready/i.test(s) &amp;&amp;
      /start_period|startup/i.test(s) &amp;&amp;
      /deep|chẩn đoán|chan doan/i.test(s),
  },
  {
    n: 2,
    name: 'HTTP status contract &amp; Redis degraded',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /200/.test(s) &amp;&amp;
      /503/.test(s) &amp;&amp;
      /degraded/i.test(s) &amp;&amp;
      /redis|cache/i.test(s),
  },
  {
    n: 3,
    name: 'Fixed Docker Compose healthcheck &amp; grace math',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /&#92;/health&#92;/live/i.test(s) &amp;&amp;
      /27/.test(s) &amp;&amp;
      /(4[4-9]|5&#92;d|6&#92;d)/.test(s) &amp;&amp;
      /(3[5-9]|4&#92;d|5&#92;d)/.test(s),
  },
  {
    n: 4,
    name: 'Startup bind-last &amp; 5-call SIGTERM drain',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /listen|bind/i.test(s) &amp;&amp;
      /503/.test(s) &amp;&amp;
      /drain|chờ|cho/i.test(s) &amp;&amp;
      /server&#92;.close/i.test(s) &amp;&amp;
      /200/.test(s),
  },
  {
    n: 5,
    name: 'Level-2 smoke test rules (non-404, GET, 1/module)',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /401/.test(s) &amp;&amp;
      /404/.test(s) &amp;&amp;
      /POST/i.test(s) &amp;&amp;
      /module|router/i.test(s),
  },
  {
    n: 6,
    name: '7-layer blind spot of internal checks',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /DNS/i.test(s) &amp;&amp;
      /TLS|chứng chỉ|chung chi/i.test(s) &amp;&amp;
      /nginx/i.test(s),
  },
  {
    n: 7,
    name: 'External priority order &amp; multi-region quorum',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /14/.test(s) &amp;&amp;
      /401/.test(s) &amp;&amp;
      /(quorum|đồng thuận|dong thuan|2&#92;/3|2 vùng|2 vung)/i.test(s),
  },
  {
    n: 8,
    name: 'Safe Level-3 synthetic discipline',
    test: (s) =&gt;
      !/&#92;bTODO&#92;b/.test(s) &amp;&amp;
      /(tài khoản riêng|tai khoan rieng|dedicated|synthetic)/i.test(s) &amp;&amp;
      /(dọn|don|delete|finally)/i.test(s) &amp;&amp;
      /(5 phút|5 phut|5m)/i.test(s),
  },
];

let score = 0;
for (const c of checks) {
  const body = byNum.get(c.n) || '';
  const ok = body.length &gt; 40 &amp;&amp; c.test(body);
  if (ok) score++;
  console.log((ok ? 'PASS' : 'FAIL') + ' | Section ' + c.n + ': ' + c.name);
}

console.log('OPS AUDIT SCORE : ' + score + '/8');
console.log('TASK 6A AUDIT : ' + (score === 8 ? 'PASS' : 'FAIL'));
process.exit(score === 8 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-8/serve-health-demo.mjs
import fs from 'node:fs';
import http from 'node:http';
import {
  handleLivenessProbe,
  handleReadinessProbe,
  gracefulShutdownOrder,
  evaluateSmokeResponse,
  runSafeSyntheticJourney,
} from './lib/health-kit.mjs';

const PORT_OLD = 19540;
const PORT_NEW = 19541;
const PORT_PROXY = 19542;
const PORT_STALE = 19543;

const smokeCfg = JSON.parse(
  fs.readFileSync(new URL('./configs/smoke-routes.json', import.meta.url), 'utf8')
);

// Chot chan an toan: khong bao gio treo qua 15 giay
const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: serve-health-demo exceeded 15s');
  process.exit(2);
}, 15000);
killTimer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createLabflowInstance({ name, mountEquipmentLoans = true }) {
  const state = {
    dbOk: true,
    redisOk: true,
    shuttingDown: false,
    notes: new Map(),
    businessNotesCreated: 0,
    nextNoteId: 1,
  };

  const server = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const path = url.pathname;

    if (req.method === 'GET' &amp;&amp; path === '/health/live') {
      const r = await handleLivenessProbe({
        eventLoopP99Ms: 1.5,
        thresholdMs: 5000,
        queryDb: async () =&gt; {
          if (!state.dbOk) throw new Error('DB_DOWN');
          return 1;
        },
      });
      res.writeHead(r.statusCode, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(r.body));
    }

    if (req.method === 'GET' &amp;&amp; path === '/health/ready') {
      const r = await handleReadinessProbe({
        shuttingDown: state.shuttingDown,
        queryDb: async () =&gt; {
          if (!state.dbOk) throw new Error('DB_DOWN');
          return 1;
        },
        pingRedis: async () =&gt; {
          if (!state.redisOk) throw new Error('REDIS_DOWN');
          return 'PONG';
        },
      });
      res.writeHead(r.statusCode, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(r.body));
    }

    if (req.method === 'GET' &amp;&amp; path === '/api/v1/courses') {
      // Gia lap xu ly nhe 25ms de co request dang bay khi deploy
      await sleep(25);
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ instance: name, courses: ['obs', 'nodejs'] }));
    }

    if (req.method === 'POST' &amp;&amp; path === '/api/v1/auth/login') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const token = body.email === 'synthetic@labflow.internal' ? 'SYNTH_TOKEN' : 'USER_TOKEN';
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ token }));
    }

    const authProtected = ['/api/v1/bookings', '/api/v1/notes', '/api/v1/auth/me', '/api/v1/gifs'];
    if (mountEquipmentLoans) authProtected.push('/api/v1/equipment-loans');

    if (req.method === 'GET' &amp;&amp; authProtected.includes(path)) {
      const auth = req.headers.authorization || '';
      if (!auth.startsWith('Bearer ')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, path }));
    }

    if (req.method === 'POST' &amp;&amp; path === '/api/v1/notes') {
      const auth = req.headers.authorization || '';
      if (!auth.startsWith('Bearer ')) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      const isSynth = auth === 'Bearer SYNTH_TOKEN';
      const id = 'n-' + state.nextNoteId++;
      state.notes.set(id, { id, synthetic: isSynth });
      if (!isSynth) state.businessNotesCreated++;
      res.writeHead(201, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ id }));
    }

    const noteMatch = path.match(/^&#92;/api&#92;/v1&#92;/notes&#92;/(n-&#92;d+)$/);
    if (noteMatch) {
      const id = noteMatch[1];
      if (req.method === 'GET') {
        const item = state.notes.get(id);
        if (!item) {
          res.writeHead(404, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'not found' }));
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(JSON.stringify(item));
      }
      if (req.method === 'DELETE') {
        state.notes.delete(id);
        res.writeHead(204);
        return res.end();
      }
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found', path }));
  });

  const closeForce = () =&gt;
    new Promise((resolve) =&gt; {
      server.close(() =&gt; resolve());
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    });

  return { server, state, closeForce };
}

function createMiniProxy(targets) {
  const pool = targets.map((t) =&gt; ({ ...t, ready: true, failStreak: 0 }));
  let rr = 0;

  const pollTimer = setInterval(async () =&gt; {
    for (const u of pool) {
      try {
        const res = await fetch('http://127.0.0.1:' + u.port + '/health/ready', {
          signal: AbortSignal.timeout(150),
        });
        if (res.status === 200) {
          u.ready = true;
          u.failStreak = 0;
        } else {
          u.failStreak++;
          if (u.failStreak &gt;= 1) u.ready = false;
        }
      } catch {
        u.failStreak++;
        if (u.failStreak &gt;= 1) u.ready = false;
      }
    }
  }, 80);
  pollTimer.unref();

  const server = http.createServer(async (req, res) =&gt; {
    const active = pool.filter((u) =&gt; u.ready);
    if (active.length === 0) {
      res.writeHead(503, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'no_ready_upstream' }));
    }
    const target = active[rr++ % active.length];
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const upRes = await fetch('http://127.0.0.1:' + target.port + req.url, {
        method: req.method,
        headers: {
          'content-type': req.headers['content-type'] || 'application/json',
          ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}),
        },
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        signal: AbortSignal.timeout(500),
      });
      const text = await upRes.text();
      res.writeHead(upRes.status, {
        'content-type': upRes.headers.get('content-type') || 'application/json',
        'x-upstream': target.name,
      });
      res.end(text);
    } catch {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'bad_gateway', upstream: target.name }));
    }
  });

  const stop = () =&gt;
    new Promise((resolve) =&gt; {
      clearInterval(pollTimer);
      server.close(() =&gt; resolve());
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    });

  return { server, pool, stop };
}

async function listenOn(server, port) {
  await new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

let pass = true;
const check = (label, ok, detail) =&gt; {
  console.log((ok ? 'PASS' : 'FAIL') + ' | ' + label + ' -&gt; ' + detail);
  if (!ok) pass = false;
};

const oldInst = createLabflowInstance({ name: 'old-build', mountEquipmentLoans: false });
const newInst = createLabflowInstance({ name: 'new-build', mountEquipmentLoans: true });
const proxy = createMiniProxy([
  { name: 'old-build', port: PORT_OLD },
  { name: 'new-build', port: PORT_NEW },
]);

try {
  await listenOn(oldInst.server, PORT_OLD);
  await listenOn(newInst.server, PORT_NEW);
  await listenOn(proxy.server, PORT_PROXY);

  // PHASE 1: Live HTTP probe contract tren :19541
  newInst.state.redisOk = false;
  const pDegraded = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/ready');
  const pDegradedBody = await pDegraded.json();
  newInst.state.dbOk = false;
  const pDbDownReady = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/ready');
  const pDbDownLive = await fetch('http://127.0.0.1:' + PORT_NEW + '/health/live');
  newInst.state.dbOk = true;
  newInst.state.redisOk = true;
  console.log('PHASE1_PROBES | redisDownReady=' + pDegraded.status + '/' + pDegradedBody.status + ' dbDownReady=' + pDbDownReady.status + ' dbDownLive=' + pDbDownLive.status);
  check(
    'Phase 1 live HTTP probes enforce status contract',
    pDegraded.status === 200 &amp;&amp; pDegradedBody.status === 'degraded' &amp;&amp; pDbDownReady.status === 503 &amp;&amp; pDbDownLive.status === 200,
    'redisDown=' + pDegraded.status + ' dbDownReady=' + pDbDownReady.status + ' dbDownLive=' + pDbDownLive.status
  );

  // PHASE 2: Live rolling deploy (tat old-build bang gracefulShutdownOrder trong khi traffic chay qua proxy :19542)
  let totalReqs = 0;
  let ok200 = 0;
  let err502 = 0;
  let liveStatusDuringDrain = 0;
  let readyStatusDuringDrain = 0;
  let stopTraffic = false;

  const trafficLoop = (async () =&gt; {
    while (!stopTraffic) {
      totalReqs++;
      try {
        const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/courses');
        if (r.status === 200) ok200++;
        else if (r.status === 502) err502++;
      } catch {
        err502++;
      }
      await sleep(25);
    }
  })();

  await sleep(120);
  await gracefulShutdownOrder({
    setShuttingDown: (val) =&gt; {
      oldInst.state.shuttingDown = val;
    },
    scheduleHardExit: () =&gt; {},
    sleepMs: async (ms) =&gt; {
      await sleep(Math.min(ms, 260));
      const [lv, rd] = await Promise.all([
        fetch('http://127.0.0.1:' + PORT_OLD + '/health/live'),
        fetch('http://127.0.0.1:' + PORT_OLD + '/health/ready'),
      ]);
      liveStatusDuringDrain = lv.status;
      readyStatusDuringDrain = rd.status;
      await sleep(120);
    },
    closeServer: async () =&gt; {
      await oldInst.closeForce();
    },
    disconnectDb: async () =&gt; {},
    drainMs: 380,
    hardLimitMs: 5000,
  });

  await sleep(150);
  stopTraffic = true;
  await trafficLoop;
  console.log(
    'PHASE2_DEPLOY | totalReqs=' + totalReqs + ' ok200=' + ok200 + ' err502=' + err502 +
    ' drainLive=' + liveStatusDuringDrain + ' drainReady=' + readyStatusDuringDrain
  );
  check(
    'Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain',
    err502 === 0 &amp;&amp; ok200 === totalReqs &amp;&amp; totalReqs &gt;= 5 &amp;&amp; liveStatusDuringDrain === 200 &amp;&amp; readyStatusDuringDrain === 503,
    'ok=' + ok200 + '/' + totalReqs + ' err502=' + err502 + ' drainLive=' + liveStatusDuringDrain + ' drainReady=' + readyStatusDuringDrain
  );

  // PHASE 3: Live HTTP Smoke Test muc 2 tren build cu (bat 404) va build moi (pass 6/6)
  const staleInst = createLabflowInstance({ name: 'stale-build', mountEquipmentLoans: false });
  await listenOn(staleInst.server, PORT_STALE);
  const runSmoke = async (port) =&gt; {
    const failed = [];
    for (const r of smokeCfg.routes) {
      const res = await fetch('http://127.0.0.1:' + port + r.path, { method: r.method });
      const ev = evaluateSmokeResponse(res.status);
      if (!ev.ok) failed.push(r.path + ':' + res.status);
    }
    return failed;
  };
  const staleFailed = await runSmoke(PORT_STALE);
  const freshFailed = await runSmoke(PORT_NEW);
  await staleInst.closeForce();
  console.log('PHASE3_SMOKE  | staleFailed=' + (staleFailed.join(',') || 'none') + ' | freshFailed=' + (freshFailed.join(',') || 'none'));
  check(
    'Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401)',
    staleFailed.includes('/api/v1/equipment-loans:404') &amp;&amp; freshFailed.length === 0,
    'staleBlocked=' + staleFailed.join(',') + ' freshFailed=' + freshFailed.length
  );

  // PHASE 4: Live Synthetic Check muc 3 qua Mini-Proxy (:19542)
  const synthRes = await runSafeSyntheticJourney({
    isSyntheticAccount: true,
    login: async () =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'synthetic@labflow.internal' }),
      });
      return (await r.json()).token;
    },
    createNote: async (token) =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'synthetic-check' }),
      });
      return (await r.json()).id;
    },
    readNote: async (token, id) =&gt; {
      const r = await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes/' + id, {
        headers: { authorization: 'Bearer ' + token },
      });
      return r.status === 200 ? r.json() : null;
    },
    deleteNote: async (token, id) =&gt; {
      await fetch('http://127.0.0.1:' + PORT_PROXY + '/api/v1/notes/' + id, {
        method: 'DELETE',
        headers: { authorization: 'Bearer ' + token },
      });
    },
  });
  console.log(
    'PHASE4_SYNTH  | ok=' + synthRes.ok + ' cleanedUp=' + synthRes.cleanedUp +
    ' remainingNotes=' + newInst.state.notes.size +
    ' businessMetricNotes=' + newInst.state.businessNotesCreated
  );
  check(
    'Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0',
    synthRes.ok &amp;&amp; synthRes.cleanedUp &amp;&amp; synthRes.excludeFromBusinessMetrics &amp;&amp; newInst.state.notes.size === 0 &amp;&amp; newInst.state.businessNotesCreated === 0,
    'remainingNotes=' + newInst.state.notes.size + ' businessMetric=' + newInst.state.businessNotesCreated
  );
} finally {
  await proxy.stop();
  await oldInst.closeForce();
  await newInst.closeForce();
  clearTimeout(killTimer);
}

console.log('TASK 6B AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tách bốn lượt thăm dò, diệt bẫy HTTP 200 nói dối và kiểm 4 điều cấm kỵ</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Bài 8.1</a> chỉ ra hai hành động khi trượt liveness (khởi động lại) và readiness (rút khỏi bộ cân bằng tải) hoàn toàn <em>ngược nhau</em>, và mọi công cụ hạ tầng đều rẽ nhánh theo <strong>mã trạng thái HTTP</strong> chứ không đọc JSON. Trước hết, vào thư mục <code>obs-lab-8/</code> và chạy khung khởi đầu để tận mắt thấy cả bốn cái lỗi:</p>
<pre><code class="language-bash">cd obs-lab-8
node 01-four-probes-and-status.mjs</code></pre>
<div class="out">FAIL | 1A withTimeout rejects hung dependency -&gt; DID_NOT_TIMEOUT
FAIL | 1B liveness ignores DB outage (no I/O) -&gt; dbCalled=true http=503 body={"status":"error","database":"disconnected"}
FAIL | 1B liveness flags wedged event loop (&gt;5000ms) -&gt; http=200 body={"status":"ok"}
FAIL | 1C readiness DB+Redis OK -&gt; 200 ready -&gt; http=200 body={"status":"ready","database":"ok"}
FAIL | 1C readiness Redis down -&gt; 200 degraded (cache is not fatal) -&gt; http=200 body={"status":"ready","database":"ok"}
FAIL | 1C readiness DB down -&gt; 503 not ready (no lying 200) -&gt; http=200 body={"status":"error","database":"disconnected"}
FAIL | 1C readiness shuttingDown -&gt; 503 shutting down -&gt; http=200 body={"status":"ready","database":"ok"}
PROBE_AUDIT | p1-auth-probe | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p2-write-probe | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p3-slow-unbounded | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p4-cascading-ready | ok=true | violations=none | writesPerDay=0
PROBE_AUDIT | p5-clean-ready | ok=true | violations=none | writesPerDay=0
FAIL | 1D auditProbeRules catches all 4 forbidden practices -&gt; p1=false p2=false p3=false p4=false p5=true
TASK 1 AUDIT : FAIL</div>
<p>Đọc kỹ các dòng <code>FAIL</code>: <code>withTimeout</code> không hề cắt promise DB bị treo, <code>handleLivenessProbe</code> đang gọi <code>queryDb()</code> (<code>dbCalled=true</code>), <code>handleReadinessProbe</code> trả <code>HTTP 200</code> ngay cả khi Postgres ném lỗi, còn <code>auditProbeRules</code> bỏ lọt cả 4 điều cấm kỵ.</p>
<p><strong>Việc bạn cần làm trong <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>withTimeout(promise, ms, label)</code>: cho <code>promise</code> đua với một timer reject lỗi <code>new Error(&#39;timeout:&#39; + label + &#39;:&#39; + ms + &#39;ms&#39;)</code> bằng <code>Promise.race</code>, và gọi <code>clearTimeout</code> trong <code>.finally()</code> để không giữ timer treo.</li>
  <li><code>handleLivenessProbe({ eventLoopP99Ms, thresholdMs })</code>: xoá sạch mọi lệnh gọi DB/I/O. Chỉ trả <code>503</code> kèm <code>{ status: &#39;wedged&#39;, eventLoopP99Ms: Math.round(eventLoopP99Ms) }</code> khi <code>eventLoopP99Ms &gt; thresholdMs</code> (mặc định <code>5000</code>); ngược lại trả <code>200</code> kèm <code>{ status: &#39;ok&#39;, eventLoopP99Ms }</code>.</li>
  <li><code>handleReadinessProbe({ shuttingDown, queryDb, pingRedis })</code>: nếu <code>shuttingDown</code> là <code>true</code> thì lập tức trả <code>503 { status: &#39;shutting down&#39; }</code>. Ngược lại chạy song song <code>withTimeout(queryDb(), 2000, &#39;db&#39;)</code> và <code>withTimeout(pingRedis(), 1000, &#39;redis&#39;)</code> bằng <code>Promise.allSettled</code>. DB lỗi → <code>503 { status: &#39;not ready&#39;, database: &#39;error&#39;, cache }</code>; DB sống nhưng Redis lỗi → <code>200 { status: &#39;degraded&#39;, database: &#39;ok&#39;, cache: &#39;error&#39; }</code> (Redis là cache: suy giảm chứ không trượt readiness); cả hai sống → <code>200 { status: &#39;ready&#39;, database: &#39;ok&#39;, cache: &#39;ok&#39; }</code>.</li>
  <li><code>auditProbeRules(spec)</code>: bắt đủ <code>NO_AUTH</code>, <code>NO_WRITE</code> (tính <code>Math.floor(86400 / spec.intervalSec)</code> = <code>5760</code> hàng/ngày/container ở chu kỳ 15s), <code>NO_SLOW_UNBOUNDED</code> (khi <code>!hasExplicitTimeout || observedLatencyMs &gt;= timeoutSec * 1000</code>), và <code>NO_CASCADE</code>.</li>
</ol>
<p>Chạy lại <code>node 01-four-probes-and-status.mjs</code>. Output mong đợi:</p>
<div class="out">PASS | 1A withTimeout rejects hung dependency -&gt; timeout:postgres:80ms
PASS | 1B liveness ignores DB outage (no I/O) -&gt; dbCalled=false http=200 body={"status":"ok","eventLoopP99Ms":2}
PASS | 1B liveness flags wedged event loop (&gt;5000ms) -&gt; http=503 body={"status":"wedged","eventLoopP99Ms":5420}
PASS | 1C readiness DB+Redis OK -&gt; 200 ready -&gt; http=200 body={"status":"ready","database":"ok","cache":"ok"}
PASS | 1C readiness Redis down -&gt; 200 degraded (cache is not fatal) -&gt; http=200 body={"status":"degraded","database":"ok","cache":"error"}
PASS | 1C readiness DB down -&gt; 503 not ready (no lying 200) -&gt; http=503 body={"status":"not ready","database":"error","cache":"ok"}
PASS | 1C readiness shuttingDown -&gt; 503 shutting down -&gt; http=503 body={"status":"shutting down"}
PROBE_AUDIT | p1-auth-probe | ok=false | violations=NO_AUTH | writesPerDay=0
PROBE_AUDIT | p2-write-probe | ok=false | violations=NO_WRITE | writesPerDay=5760
PROBE_AUDIT | p3-slow-unbounded | ok=false | violations=NO_SLOW_UNBOUNDED | writesPerDay=0
PROBE_AUDIT | p4-cascading-ready | ok=false | violations=NO_CASCADE | writesPerDay=0
PROBE_AUDIT | p5-clean-ready | ok=true | violations=none | writesPerDay=0
PASS | 1D auditProbeRules catches all 4 forbidden practices -&gt; p1=true p2=true p3=true p4=true p5=true
TASK 1 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>node 01-four-probes-and-status.mjs</code> thoát mã <code>0</code> với <code>TASK 1 AUDIT : PASS</code>, liveness có <code>dbCalled=false</code>, rớt DB trả <code>503</code>, rớt Redis trả <code>200 degraded</code> và <code>p2-write-probe</code> bị gắn cờ <code>NO_WRITE</code> với <code>writesPerDay=5760</code>.</p>

<h4>Nhiệm vụ 2 (Bắt lỗi / sửa sự cố) — Dập cơn bão khởi động lại và kiểm độ trễ event loop p99</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Bài 8.2</a> soi ra đúng lỗi thật trong kho mã: <code>healthcheck</code> của Docker Compose đang gọi <code>/health</code> (chạy <code>SELECT 1</code>) trong khi <code>/health/live</code> bị bỏ không. Với <code>restart: unless-stopped</code>, một cú nấc Postgres 35 giây làm trượt 3 lượt thăm dò (t=0s, t=15s, t=30s) rồi giết toàn bộ 3 container Node khoẻ mạnh, ném <code>3 × 9 = 27</code> kết nối Prisma mới vào Postgres đang hồi phục.</p>
<p>Chạy khung khởi đầu trước để xem trạng thái hỏng:</p>
<pre><code class="language-bash">node 02-liveness-restart-storm.mjs</code></pre>
<div class="out">SIM_BROKEN  | {"timeToUnhealthySec":0,"dependsOnDb":true,"restartedContainers":-1,"reconnectStormConnections":-1,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
FAIL | 2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm -&gt; tUnhealthy=0s restarts=-1 stormConns=-1
SIM_CURRENT | {"timeToUnhealthySec":0,"dependsOnDb":true,"restartedContainers":-1,"reconnectStormConnections":-1,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
FAIL | 2B current compose config survives 35s DB blip with 0 restarts -&gt; endpoint=/health restarts=-1 stormConns=-1
FAIL | 2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules -&gt; endpoint=/health start_period=10s stop_grace=10s issues=NOT_IMPLEMENTED
PASS | 2D live event-loop p99 probe returns 200 on healthy Node process -&gt; http=200 status=ok thresholdMs=5000
TASK 2 AUDIT : FAIL</div>
<p><strong>Việc bạn cần sửa:</strong></p>
<ol>
  <li>Trong <code>configs/docker-compose.labflow.json</code>: đổi <code>healthcheck.endpoint</code> từ <code>"/health"</code> sang <code>"/health/live"</code> (cách chữa đúng một từ), tăng <code>healthcheck.start_period_sec</code> lên tối thiểu <code>44</code> (ví dụ <code>45</code>, gấp đôi <code>worst_boot_sec = 22</code>), và tăng <code>stop_grace_period_sec</code> lên tối thiểu <code>35</code> (ví dụ <code>40</code>, đủ chứa <code>10s</code> drain + <code>25s</code> request LLM chậm nhất).</li>
  <li>Trong <code>lib/health-kit.mjs</code>: hoàn thiện <code>auditComposeHealthcheck(cfg)</code> kiểm đủ 3 điều kiện trên, và <code>simulateDbBlip({ cfg, dbOutageSec })</code> tính <code>timeToUnhealthySec = (retries - 1) * interval_sec</code> rồi đối chiếu rõ cấu hình <code>/health</code> (<code>3</code> container bị restart, bão <code>27</code> kết nối, mất log và request đang bay) với <code>/health/live</code> (<code>0</code> restart, <code>0</code> kết nối bão, tạm ngắt lưu lượng qua readiness).</li>
</ol>
<p>Mẫu <code>docker-compose.yml</code> tương ứng để bạn áp vào VPS/Docker của mình (không chạy lệnh Docker trên máy soạn):</p>
<pre><code class="language-yaml"># Mẫu đối chiếu docker-compose.yml cho máy Docker/VPS của bạn
# (Bước này không chạy trên máy soạn — bạn đối chiếu và áp vào dự án Docker của mình)
services:
  backend:
    restart: unless-stopped
    stop_grace_period: 40s
    healthcheck:
      test: ["CMD-SHELL", "curl -sf http://localhost:3001/health/live || exit 1"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 45s</code></pre>
<p>Chạy lại <code>node 02-liveness-restart-storm.mjs</code> (bước 2D đo thật <code>monitorEventLoopDelay({ resolution: 20 })</code> từ <code>node:perf_hooks</code>). Output mong đợi:</p>
<div class="out">SIM_BROKEN  | {"timeToUnhealthySec":30,"dependsOnDb":true,"restartedContainers":3,"reconnectStormConnections":27,"containerLogsLost":true,"inFlightKilled":true,"trafficPausedViaReadiness":false}
PASS | 2A broken /health during 35s DB blip triggers 3 restarts &amp; 27-conn storm -&gt; tUnhealthy=30s restarts=3 stormConns=27
SIM_CURRENT | {"timeToUnhealthySec":30,"dependsOnDb":false,"restartedContainers":0,"reconnectStormConnections":0,"containerLogsLost":false,"inFlightKilled":false,"trafficPausedViaReadiness":true}
PASS | 2B current compose config survives 35s DB blip with 0 restarts -&gt; endpoint=/health/live restarts=0 stormConns=0
PASS | 2C docker-compose.labflow.json passes all 3 healthcheck &amp; grace rules -&gt; endpoint=/health/live start_period=45s stop_grace=40s issues=none
PASS | 2D live event-loop p99 probe returns 200 on healthy Node process -&gt; http=200 status=ok thresholdMs=5000
TASK 2 AUDIT : PASS</div>
<p><strong>Thử nghiệm tuỳ chọn (tận mắt thấy <code>503 wedged</code> khi vòng lặp bị chặn):</strong> trên máy đang rảnh, bước 2D luôn nằm xa dưới <code>thresholdMs=5000</code> nên không bao giờ trượt. Để kiểm chứng rằng event loop bị chặn thật sự đẩy liveness sang <code>503 wedged</code>, hãy chặn đồng bộ vòng lặp 300ms bằng <code>while (Date.now() - t &lt; 300) {}</code> rồi gọi lại <code>handleLivenessProbe</code> với ngưỡng chặt hơn là <code>100ms</code>:</p>
<pre><code class="language-bash">node --input-type=module -e "import { monitorEventLoopDelay } from 'node:perf_hooks'; import { handleLivenessProbe } from './lib/health-kit.mjs'; const lag = monitorEventLoopDelay({ resolution: 20 }); lag.enable(); await new Promise((r) =&gt; setTimeout(r, 30)); const t = Date.now(); while (Date.now() - t &lt; 300) {} await new Promise((r) =&gt; setTimeout(r, 30)); const p99 = lag.percentile(99) / 1e6; lag.disable(); const res = await handleLivenessProbe({ eventLoopP99Ms: p99, thresholdMs: 100 }); console.log('WEDGED_TEST | http=' + res.statusCode + ' status=' + res.body.status + ' thresholdMs=100 p99Over300=' + (res.body.eventLoopP99Ms &gt;= 300));"</code></pre>
<div class="out">WEDGED_TEST | http=503 status=wedged thresholdMs=100 p99Over300=true</div>
<p><strong>Đạt khi:</strong> <code>node 02-liveness-restart-storm.mjs</code> thoát <code>0</code> với <code>TASK 2 AUDIT : PASS</code>, đối chiếu rõ <code>restarts=3 stormConns=27</code> trên <code>/health</code> hỏng và <code>restarts=0 stormConns=0</code> trên cấu hình bạn đã vá.</p>

<h4>Nhiệm vụ 3 — Bịt hai cửa sổ chết request khi deploy (bind sau cùng &amp; readiness trượt trước khi drain)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">Bài 8.3</a> chỉ ra hai cửa sổ làm rơi request ở mọi lần deploy: (1) lắng nghe cổng quá sớm trước khi DB và route sẵn sàng, và (2) gọi <code>server.close()</code> ngay khi nhận <code>SIGTERM</code> trong khi bộ cân bằng tải (nginx) chưa biết do cơ chế hỏi đều (polling) → gây hàng loạt mã 502. Chạy khung khởi đầu trước:</p>
<pre><code class="language-bash">node 03-readiness-deploy-window.mjs</code></pre>
<div class="out">FAIL | 3A startup sequence binds port LAST (closes Window 1) -&gt; bindPort -&gt; connectDb -&gt; loadConfig -&gt; registerRoutes
FAIL | 3B computeMinDrainMs matches polling formula -&gt; nginxSample=0ms strictDocker=0ms
FAIL | 3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2) -&gt; closeServer -&gt; disconnectDb
FAIL | 3D stop_grace_period &gt;= drain+slowest (35s) and start_period &gt;= 2x boot (44s) -&gt; stop_grace=10s (need&gt;=35s) start_period=10s (need&gt;=44s)
TASK 3 AUDIT : FAIL</div>
<p><strong>Việc bạn cần sửa trong <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>startupSequence(...)</code>: đảo thứ tự để <code>connectDb()</code> → <code>loadConfig()</code> → <code>registerRoutes()</code> chạy xong hết rồi mới gọi <code>bindPort()</code> SAU CÙNG.</li>
  <li><code>computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs })</code>: trả về <code>(readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs</code> (chu kỳ hỏi + số lần trượt × chu kỳ + biên an toàn).</li>
  <li><code>gracefulShutdownOrder(...)</code>: thực hiện đúng <strong>5 lời gọi</strong> theo thứ tự — ứng với 4 ý chính của Bài 8.3 (lật readiness, chờ drain, <code>server.close()</code>, ngắt DB), trong đó chốt chặn <code>scheduleHardExit</code> là phần thêm để tránh tiến trình treo vô hạn: (1) <code>setShuttingDown(true)</code> (lật <code>/health/ready</code> sang <code>503</code> ngay lập tức trong khi <code>/health/live</code> giữ <code>200</code>), (2) <code>scheduleHardExit(hardLimitMs)</code>, (3) <code>await sleepMs(drainMs)</code>, (4) <code>await closeServer()</code>, và (5) <code>await disconnectDb()</code>.</li>
</ol>
<p><strong>Giải thích các con số drain để tránh nhầm lẫn:</strong> hai bộ mẫu <code>17000ms</code> (chu kỳ 5s, 2 lần trượt, biên 2s) và <code>60000ms</code> (chu kỳ 15s, 3 lần trượt, biên 0s) ở mục 3B là <em>hai tình huống giả định chặt hơn</em> để tập tính cận trên của công thức hỏi đều (trong đó <code>60000ms = 15s + 3×15s</code> cộng thêm trọn một chu kỳ đệm lên trên mốc "tới 45 giây" = <code>3×15s</code> mà Bài 8.3 nhắc tới). Còn trong cấu hình LabFlow thực tế phía sau nginx, <code>lb_drain_ms: 10000</code> và <code>drainMs: 10000</code> ở mục 3C là <strong>mức thoả hiệp 5–10 giây</strong> của Bài 8.3 cho nginx (Bài 8.3 nói thẳng chờ đủ 45–60 giây tuy chặt về lý thuyết nhưng hiếm khi đáng chờ mỗi lần deploy; mức 10 giây vừa đủ để nginx rút upstream vừa nằm gọn trong <code>stop_grace_period: 40s</code> cùng request LLM chậm nhất 25 giây).</p>
<p>Chạy lại <code>node 03-readiness-deploy-window.mjs</code>. Output mong đợi:</p>
<div class="out">PASS | 3A startup sequence binds port LAST (closes Window 1) -&gt; connectDb -&gt; loadConfig -&gt; registerRoutes -&gt; bindPort
PASS | 3B computeMinDrainMs matches polling formula -&gt; nginxSample=17000ms strictDocker=60000ms
PASS | 3C gracefulShutdownOrder flips readiness FIRST, drains, then closes (closes Window 2) -&gt; setShuttingDown(true) -&gt; scheduleHardExit(38000) -&gt; sleep(10000) -&gt; closeServer -&gt; disconnectDb
PASS | 3D stop_grace_period &gt;= drain+slowest (35s) and start_period &gt;= 2x boot (44s) -&gt; stop_grace=40s (need&gt;=35s) start_period=45s (need&gt;=44s)
TASK 3 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>node 03-readiness-deploy-window.mjs</code> thoát <code>0</code> với <code>TASK 3 AUDIT : PASS</code>, <code>bindPort</code> nằm cuối, công thức drain ra <code>17000ms</code> / <code>60000ms</code>, và <code>stop_grace_period</code> cùng <code>start_period</code> đạt chuẩn ngân sách.</p>

<h4>Nhiệm vụ 4 (Bắt lỗi / sửa sự cố) — Smoke test mức 2: bắt bản dựng cũ 02/07/2026 không báo động giả</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">Bài 8.4</a> giải thích vì sao mức 0 (liveness) và mức 1 (<code>SELECT 1</code>) vẫn xanh suốt sự cố bản dựng cũ <strong>02/07/2026</strong> trên <code>cuongthai.com</code>: chúng chỉ hỏi về tiến trình và CSDL, không hỏi xem router đã được gắn vào bản build chưa. Chỉ bài kiểm khói (smoke test) mức 2 (mỗi module router 1 route GET không tham số, khẳng định <strong>không-404</strong> nên cả <code>200</code> công khai lẫn <code>401</code> cần xác thực đều qua) mới tóm được bản build cũ mà không cần lưu token đăng nhập.</p>
<p>Chạy khung khởi đầu để thấy cấu hình lỗi vừa bỏ lọt <code>equipment-loans</code> vừa báo trượt oan các route <code>401</code>:</p>
<pre><code class="language-bash">node 04-depth-ladder-smoke.mjs</code></pre>
<div class="out">FAIL | 4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module) -&gt; routes=7/6 issues=NOT_IMPLEMENTED
FAIL | 4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500 -&gt; 200=true 401=false 404=REJECTED_404 500=REJECTED_500
STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=/api/v1/courses/observability/summary(404), /api/v1/bookings(401), /api/v1/bookings/:id(404), /api/v1/auth/login(404), /api/v1/notes(401), /api/v1/gifs(404)
FAIL | 4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs -&gt; caught=/api/v1/courses/observability/summary(404), /api/v1/bookings(401), /api/v1/bookings/:id(404), /api/v1/auth/login(404), /api/v1/notes(401), /api/v1/gifs(404)
FAIL | 4D Level-2 smoke test passes fresh build (200 public + 401 auth) -&gt; passed=1/7
TASK 4 AUDIT : FAIL</div>
<p><strong>Việc bạn cần sửa:</strong></p>
<ol>
  <li>Trong <code>configs/smoke-routes.json</code>: xoá route trùng của <code>courses</code> (<code>/api/v1/courses/observability/summary</code>), xoá route có tham số (<code>/api/v1/bookings/:id</code>), thay <code>POST /api/v1/auth/login</code> bằng route GET không tham số <code>GET /api/v1/auth/me</code> (<code>requiresAuth: true, hasParams: false</code>), và bổ sung module bị thiếu là <code>equipment-loans</code> (<code>GET /api/v1/equipment-loans</code>, <code>requiresAuth: true, hasParams: false</code>). Kết quả cuối phải có đúng <strong>6 route cho 6 module</strong>.</li>
  <li>Trong <code>lib/health-kit.mjs</code>: cài <code>validateSmokeConfig(cfg)</code> (ép chỉ <code>GET</code>, <code>hasParams === false</code>, phủ đúng 1-1 cho mọi module trong <code>cfg.modules</code>) và sửa <code>evaluateSmokeResponse(statusCode)</code> để <code>200</code> (<code>PUBLIC_OK</code>) và <code>401</code> (<code>AUTH_MOUNTED</code>) đều qua, <code>404</code> trượt với lý do <code>STALE_BUILD_UNMOUNTED</code>, còn các mã lỗi khác (như <code>500</code>) trượt với <code>UNEXPECTED_STATUS</code>.</li>
</ol>
<p>Chạy lại <code>node 04-depth-ladder-smoke.mjs</code>. Output mong đợi:</p>
<div class="out">PASS | 4A smoke-routes.json obeys all 3 rules (GET only, no params, 1 route/module) -&gt; routes=6/6 issues=none
PASS | 4B non-404 assertion accepts 200 &amp; 401, rejects 404 &amp; 500 -&gt; 200=true 401=true 404=STALE_BUILD_UNMOUNTED 500=UNEXPECTED_STATUS
STALE_BUILD | probes(live/health/ready)=200/200/200 | smokeFailed=/api/v1/equipment-loans(404), /api/v1/gifs(404)
PASS | 4C Level-2 smoke test catches stale build missing equipment-loans &amp; gifs -&gt; caught=/api/v1/equipment-loans(404), /api/v1/gifs(404)
PASS | 4D Level-2 smoke test passes fresh build (200 public + 401 auth) -&gt; passed=6/6
TASK 4 AUDIT : PASS</div>
<p><strong>Bước tuỳ chọn chạy thật (kiểm khói mức 2 lên staging/VPS của bạn):</strong> sau khi vượt qua bản mô phỏng cục bộ, bạn có thể đưa thẳng vòng lặp <code>curl</code> không-404 cho 6 route dưới đây vào cuối <code>deploy.sh</code> ngay sau khi container lên <code>ready</code> (mẫu chạy trên máy/VPS của bạn — không chạy mạng ngoài trên máy soạn nên không kèm <code>.out</code>):</p>
<pre><code class="language-bash"># Tuỳ chọn — chạy thật lên staging/VPS của bạn (không chạy trên máy soạn; không kèm .out)
BASE="https://staging.labflow.example.com"
FAIL=0
for route in /api/v1/courses /api/v1/bookings /api/v1/auth/me /api/v1/notes /api/v1/equipment-loans /api/v1/gifs; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 5 "$BASE$route")
  if [ "$code" != "200" ] &amp;&amp; [ "$code" != "401" ]; then
    echo "SMOKE FAIL: $route -&gt; HTTP $code"
    FAIL=1
  else
    echo "SMOKE OK  : $route -&gt; HTTP $code"
  fi
done
[ "$FAIL" -eq 0 ]</code></pre>
<p><strong>Đạt khi:</strong> <code>node 04-depth-ladder-smoke.mjs</code> thoát <code>0</code> với <code>TASK 4 AUDIT : PASS</code>, bắt gọn 2 route <code>404</code> trên bản dựng cũ trong khi bản mới qua sạch <code>6/6</code> (1 × <code>200</code>, 5 × <code>401</code>).</p>

<h4>Nhiệm vụ 5 — Chẩn đoán 7 tầng từ bên ngoài, hạn TLS &gt; 14 ngày, đồng thuận đa vùng &amp; synthetic an toàn</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Bài 8.5</a> vạch trần điểm mù của mọi phép kiểm nội bộ: tầng 1 tới tầng 5 (DNS, Cloudflare, tường lửa, TLS, nginx) đều nằm ngoài tầm mắt của container. Chạy khung khởi đầu trước:</p>
<pre><code class="language-bash">node 05-external-blackbox-synthetic.mjs</code></pre>
<div class="out">CURL_DIAG | inc-dns | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-tls-expired | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-nginx-502 | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-app-slow | layer=UNKNOWN | appMs=0 | bodyMs=0
CURL_DIAG | inc-payload-slow | layer=UNKNOWN | appMs=0 | bodyMs=0
FAIL | 5A diagnoseExternalTiming isolates all 5 layers accurately -&gt; inc-dns=UNKNOWN, inc-tls-expired=UNKNOWN, inc-nginx-502=UNKNOWN, inc-app-slow=UNKNOWN, inc-payload-slow=UNKNOWN
CERT_CHECK | labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | staging.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | api.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
CERT_CHECK | old.labflow.example.com | daysLeft=0 | ok=false | status=UNKNOWN
FAIL | 5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1) -&gt; 0d:UNKNOWN, 0d:UNKNOWN, 0d:UNKNOWN, 0d:UNKNOWN
QUORUM | q1-single-runner-blip | failed=0 | action=UNKNOWN
QUORUM | q2-two-regions-down | failed=0 | action=UNKNOWN
QUORUM | q3-all-green | failed=0 | action=UNKNOWN
FAIL | 5C multi-region quorum prevents single-runner false pages -&gt; q1-single-runner-blip=UNKNOWN, q2-two-regions-down=UNKNOWN, q3-all-green=UNKNOWN
FAIL | 5D-1 synthetic rejects non-dedicated account -&gt; rejected=false
FAIL | 5D-2 synthetic journey cleans up and excludes business metrics -&gt; remainingNotes=0 excludeMetrics=false
FAIL | 5D-3 synthetic deletes created record in finally even when readback fails -&gt; errCaught=true remainingNotes=1
TASK 5 AUDIT : FAIL</div>
<p>Trên máy ở ngoài VPS của bạn (không chạy mạng ngoài trên máy soạn; lưu ý <code>date -d "$end"</code> chạy trên Linux/VPS hoặc WSL dùng GNU <code>date</code> — nếu chạy trên macOS thì mở dòng BSD <code>date -j -f</code> bên dưới), đây là đúng hai lệnh lấy bảng thời gian từng tầng và số ngày còn lại của chứng chỉ TLS:</p>
<pre><code class="language-bash"># Chạy từ máy BÊN NGOÀI VPS (không chạy mạng ngoài trên máy soạn)
curl -sS -o /dev/null -w &#92;
  'dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s total:%{time_total}s code:%{http_code}&#92;n' &#92;
  https://cuongthai.com/api/v1/courses

# Kiểm hạn chứng chỉ TLS (còn trên 14 ngày)
end=$(echo | openssl s_client -servername cuongthai.com -connect cuongthai.com:443 2&gt;/dev/null &#92;
  | openssl x509 -noout -enddate | cut -d= -f2)
# Linux / VPS / WSL (GNU date):
left=$(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 ))
# macOS (BSD date — bỏ dấu # ở dòng dưới thay cho dòng GNU date phía trên):
# left=$(( ($(date -j -f "%b %e %T %Y %Z" "$end" +%s) - $(date +%s)) / 86400 ))
echo "chứng chỉ còn $left ngày" &amp;&amp; [ "$left" -gt 14 ]</code></pre>
<p><strong>Việc bạn cần cài trong <code>lib/health-kit.mjs</code>:</strong></p>
<ol>
  <li><code>diagnoseExternalTiming(sample)</code>: tính <code>appMs = Math.round((ttfb - appconnect) * 1000)</code> và <code>bodyMs = Math.round((total - ttfb) * 1000)</code> (bằng 0 nếu bắt tay TLS thất bại), rồi phân tầng theo thứ tự: <code>TLS</code> (có <code>tlsError</code> hoặc <code>http_code === 0 &amp;&amp; time_appconnect === 0</code>) → <code>NGINX_OR_DOCKER</code> (<code>http_code === 502 &amp;&amp; backendLogsReceived === 0</code>) → <code>DNS</code> (<code>time_namelookup &gt;= 0.5</code>) → <code>APP_OR_NGINX_UPSTREAM</code> (<code>ttfb - appconnect &gt;= 1.0</code>) → <code>RESPONSE_BODY_TRANSFER</code> (<code>total - ttfb &gt;= 1.0</code>) → <code>HEALTHY</code>.</li>
  <li><code>checkCertExpiry(daysLeft, minDays = 14)</code>: chỉ đạt khi <code>daysLeft &gt; minDays</code>; trả trạng thái <code>EXPIRED</code> (<code>&lt;= 0</code>), <code>EXPIRING_SOON</code> (<code>&lt;= minDays</code>), hoặc <code>VALID</code>.</li>
  <li><code>evaluateMultiRegionQuorum(regions, minFailLocations = 2)</code>: trả <code>OUTAGE_PAGE</code> khi <code>failedRegions &gt;= minFailLocations</code>, <code>RUNNER_LOCAL_ISSUE</code> khi <code>failedRegions &gt; 0</code> (không gọi dậy vì một runner đơn lẻ!), và <code>ALL_GREEN</code> khi <code>0</code>.</li>
  <li><code>runSafeSyntheticJourney(...)</code>: ném <code>SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT</code> nếu <code>!isSyntheticAccount</code>; bọc phần tạo/đọc trong <code>try { ... } finally { if (createdId !== null) await deleteNote(token, createdId); }</code> để LUÔN xoá bản ghi rác ngay cả khi bước đọc lại ném lỗi; trả <code>excludeFromBusinessMetrics: true</code>.</li>
</ol>
<p>Chạy lại <code>node 05-external-blackbox-synthetic.mjs</code>. Output mong đợi:</p>
<div class="out">CURL_DIAG | inc-dns | layer=DNS | appMs=80 | bodyMs=5
CURL_DIAG | inc-tls-expired | layer=TLS | appMs=0 | bodyMs=0
CURL_DIAG | inc-nginx-502 | layer=NGINX_OR_DOCKER | appMs=15 | bodyMs=1
CURL_DIAG | inc-app-slow | layer=APP_OR_NGINX_UPSTREAM | appMs=2240 | bodyMs=10
CURL_DIAG | inc-payload-slow | layer=RESPONSE_BODY_TRANSFER | appMs=105 | bodyMs=2880
PASS | 5A diagnoseExternalTiming isolates all 5 layers accurately -&gt; inc-dns=DNS, inc-tls-expired=TLS, inc-nginx-502=NGINX_OR_DOCKER, inc-app-slow=APP_OR_NGINX_UPSTREAM, inc-payload-slow=RESPONSE_BODY_TRANSFER
CERT_CHECK | labflow.example.com | daysLeft=42 | ok=true | status=VALID
CERT_CHECK | staging.labflow.example.com | daysLeft=14 | ok=false | status=EXPIRING_SOON
CERT_CHECK | api.labflow.example.com | daysLeft=7 | ok=false | status=EXPIRING_SOON
CERT_CHECK | old.labflow.example.com | daysLeft=-1 | ok=false | status=EXPIRED
PASS | 5B checkCertExpiry requires &gt; 14 days (flags 14, 7, and -1) -&gt; 42d:VALID, 14d:EXPIRING_SOON, 7d:EXPIRING_SOON, -1d:EXPIRED
QUORUM | q1-single-runner-blip | failed=1 | action=RUNNER_LOCAL_ISSUE
QUORUM | q2-two-regions-down | failed=2 | action=OUTAGE_PAGE
QUORUM | q3-all-green | failed=0 | action=ALL_GREEN
PASS | 5C multi-region quorum prevents single-runner false pages -&gt; q1-single-runner-blip=RUNNER_LOCAL_ISSUE, q2-two-regions-down=OUTAGE_PAGE, q3-all-green=ALL_GREEN
PASS | 5D-1 synthetic rejects non-dedicated account -&gt; rejected=true
PASS | 5D-2 synthetic journey cleans up and excludes business metrics -&gt; remainingNotes=0 excludeMetrics=true
PASS | 5D-3 synthetic deletes created record in finally even when readback fails -&gt; errCaught=true remainingNotes=0
TASK 5 AUDIT : PASS</div>
<p><strong>Bước tuỳ chọn trên CI (đặt lịch kiểm ngoài bằng <code>.github/workflows/uptime.yml</code> từ Bài 8.5):</strong> để tự động chạy đủ 3 ưu tiên đầu mỗi 5 phút từ ngoài VPS trên runner Linux, bạn có thể đưa khung workflow dưới đây vào kho mã của mình và ghép thêm một dịch vụ giám sát độc lập thứ hai (ví dụ UptimeRobot / Better Stack) để chỉ gọi dậy khi ≥ 2 vùng cùng báo lỗi. Với hành trình synthetic mức 3 có ghi DB, giữ lịch chạy thưa (<code>*/5</code> trở lên) bằng secret của tài khoản riêng (mẫu CI tham khảo — không chạy trên máy soạn nên không kèm <code>.out</code>):</p>
<pre><code class="language-yaml"># Mẫu CI tuỳ chọn: .github/workflows/uptime.yml (không chạy trên máy soạn; không kèm .out)
name: External Uptime Check
on:
  schedule:
    - cron: '*/5 * * * *'
  workflow_dispatch:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: 1. Public homepage returns 200 over HTTPS
        run: |
          code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 https://cuongthai.com/)
          echo "Homepage HTTP $code"
          [ "$code" -eq 200 ]

      - name: 2. TLS certificate has &gt; 14 days left (GNU date on ubuntu-latest)
        run: |
          end=$(echo | openssl s_client -servername cuongthai.com -connect cuongthai.com:443 2&gt;/dev/null &#92;
            | openssl x509 -noout -enddate | cut -d= -f2)
          left=$(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 ))
          echo "TLS cert expires in $left days"
          [ "$left" -gt 14 ]

      - name: 3. Auth-protected API returns 401 (proves nginx -&gt; Docker -&gt; Express router)
        run: |
          code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 10 https://cuongthai.com/api/v1/bookings)
          echo "Auth API HTTP $code"
          [ "$code" -eq 401 ]</code></pre>
<p><strong>Đạt khi:</strong> <code>node 05-external-blackbox-synthetic.mjs</code> thoát <code>0</code> với <code>TASK 5 AUDIT : PASS</code>, phân tầng chuẩn cả 5 sự cố, cảnh báo chứng chỉ <code>14</code>/<code>7</code>/<code>-1</code> ngày, chặn báo động giả từ 1 vùng, và giữ <code>remainingNotes=0</code> ngay cả khi <code>readNote</code> ném lỗi.</p>

<h4>Nhiệm vụ 6 — Phiếu thiết kế kiểm sức khoẻ (6A) &amp; chạy kiểm chứng HTTP thật (6B)</h4>
<p><strong>Vì sao làm bước này:</strong> ở dự án thật, hợp đồng kiểm sức khoẻ thường bị phá vỡ vài tháng sau khi một thành viên khác không hiểu vì sao lại đặt các con số đó. Phần 6A buộc bạn chốt toàn bộ quy ước LabFlow vào phiếu 8 mục; Phần 6B bật các máy chủ <code>node:http</code> chạy thật trên <code>127.0.0.1:19540–19543</code> (Old LabFlow, New LabFlow, Mini-Proxy hỏi đều <code>/health/ready</code>, và một bản dựng cũ thiếu route) để bạn tự mắt chứng kiến <strong>0 lỗi 502 trong lúc rolling deploy</strong>.</p>
<p><strong>Phần 6A:</strong> Mở <code>phieu-kiem-suc-khoe.md</code>, thay mọi dòng <code>TODO</code> bằng quyết định và con số cụ thể bạn vừa chứng minh ở Nhiệm vụ 1–5, rồi tự chấm. <em>Lưu ý:</em> <code>06-ops-audit.mjs</code> chấm tự động theo từ khoá và con số cụ thể — mục 3 phải có <code>/health/live</code>, <code>27</code>, <code>45</code> (hoặc 44–69) và <code>40</code> (hoặc 35–59); mục 7 phải có <code>14</code>, <code>401</code> và từ khoá đồng thuận (<code>quorum</code>/<code>2/3</code>/<code>2 vùng</code>); mục 8 phải viết <code>5 phút</code> hoặc <code>5m</code> (không viết bằng chữ "năm phút"):</p>
<pre><code class="language-bash">node 06-ops-audit.mjs</code></pre>
<div class="out">PASS | Section 1: Four probes &amp; distinct questions
PASS | Section 2: HTTP status contract &amp; Redis degraded
PASS | Section 3: Fixed Docker Compose healthcheck &amp; grace math
PASS | Section 4: Startup bind-last &amp; 5-call SIGTERM drain
PASS | Section 5: Level-2 smoke test rules (non-404, GET, 1/module)
PASS | Section 6: 7-layer blind spot of internal checks
PASS | Section 7: External priority order &amp; multi-region quorum
PASS | Section 8: Safe Level-3 synthetic discipline
OPS AUDIT SCORE : 8/8
TASK 6A AUDIT : PASS</div>
<p><strong>Phần 6B:</strong> Chạy bài kiểm chứng HTTP đầu-cuối:</p>
<pre><code class="language-bash">node serve-health-demo.mjs</code></pre>
<p>Để đối chiếu, nếu chạy <code>serve-health-demo.mjs</code> trên bộ khởi đầu khi chưa sửa Nhiệm vụ 1–5, bạn sẽ thấy ngay bẫy <code>dbDownReady=200</code>, liveness tự chết <code>503</code>, một lỗi <strong><code>err502=1</code></strong> nhảy ra giữa lúc deploy, và <code>5</code> báo động giả trên bản dựng mới:</p>
<div class="out">PHASE1_PROBES | redisDownReady=200/ready dbDownReady=200 dbDownLive=503
FAIL | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=200 dbDownLive=503
PHASE2_DEPLOY | totalReqs=6 ok200=5 err502=1 drainLive=0 drainReady=0
FAIL | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=5/6 err502=1 drainLive=0 drainReady=0
PHASE3_SMOKE  | staleFailed=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401 | freshFailed=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401
FAIL | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/courses/observability/summary:404,/api/v1/bookings:401,/api/v1/bookings/:id:404,/api/v1/notes:401,/api/v1/gifs:401 freshFailed=5
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
FAIL | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : FAIL</div>
<p>Sau khi bạn sửa đủ 4 tệp, output mong đợi (đo trên máy soạn macOS arm64, Node 26.8.1 — trên máy chậm hoặc Windows có độ phân giải timer ~15ms, con số <code>totalReqs</code> có thể thấp hơn <code>12</code> nên script chỉ đòi <code>totalReqs &gt;= 5</code> trong khi bắt buộc <code>err502 === 0</code>):</p>
<div class="out">PHASE1_PROBES | redisDownReady=200/degraded dbDownReady=503 dbDownLive=200
PASS | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=503 dbDownLive=200
PHASE2_DEPLOY | totalReqs=12 ok200=12 err502=0 drainLive=200 drainReady=503
PASS | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=12/12 err502=0 drainLive=200 drainReady=503
PHASE3_SMOKE  | staleFailed=/api/v1/equipment-loans:404 | freshFailed=none
PASS | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/equipment-loans:404 freshFailed=0
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
PASS | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>06-ops-audit.mjs</code> đạt <code>OPS AUDIT SCORE : 8/8</code> và <code>serve-health-demo.mjs</code> thoát <code>0</code> với <code>TASK 6B AUDIT : PASS</code>, <code>err502=0</code>, <code>drainLive=200</code>, <code>drainReady=503</code>, chặn được build cũ <code>/api/v1/equipment-loans:404</code>, và giữ <code>remainingNotes=0</code> / <code>businessMetricNotes=0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
  <li><strong>Đặt <code>SELECT 1</code> vào liveness (hoặc trỏ <code>healthcheck</code> Docker vào <code>/health</code>):</strong> <em>Triệu chứng:</em> mỗi cú đứng Postgres ngắn kéo theo đồ thị uptime răng cưa 30–45 giây trên mọi replica và mất log container. <em>Nguyên nhân:</em> hành động của liveness là restart, không hề chữa được DB bên ngoài. <em>Cách sửa:</em> trỏ liveness về <code>/health/live</code> (không I/O, chỉ canh event loop p99) và chuyển phép kiểm DB sang <code>/health/ready</code>.</li>
  <li><strong>Cho readiness trượt 503 khi chỉ rớt Redis cache:</strong> <em>Triệu chứng:</em> Redis khởi động lại vài giây mà toàn bộ API sập 503 dù Postgres vẫn khoẻ. <em>Nguyên nhân:</em> đánh đồng lớp đệm tăng tốc (cache) với cơ sở dữ liệu gốc. <em>Cách sửa:</em> trả HTTP <code>200</code> với <code>status: &#39;degraded&#39;</code> và <code>cache: &#39;error&#39;</code> khi Postgres còn sống.</li>
  <li><strong>Nhét route POST hoặc route có <code>:id</code> vào smoke test mức 2:</strong> <em>Triệu chứng:</em> deploy nào cũng trượt smoke test vì <code>/auth/login</code> hoặc <code>/bookings/:id</code> trả 404/405, khiến cả đội gỡ bỏ smoke test sau vài tuần. <em>Nguyên nhân:</em> GET trần không xác thực vào route chỉ-POST hoặc thiếu tham số luôn trả 404/405. <em>Cách sửa:</em> chỉ chọn đúng 1 route GET không tham số cho mỗi module, chấp nhận <code>200</code> hoặc <code>401</code>.</li>
  <li><strong>Cho cả <code>/health/live</code> trả 503 trong lúc đang drain tắt máy:</strong> <em>Triệu chứng:</em> container bị giết ngang giữa chừng trước khi các request đang bay kịp trả kết quả. <em>Nguyên nhân:</em> lật chung cờ <code>shuttingDown</code> cho cả liveness lẫn readiness. <em>Cách sửa:</em> chỉ <code>/health/ready</code> chuyển sang <code>503</code>; <code>/health/live</code> giữ nguyên <code>200</code> tới lúc tiến trình thoát hẳn.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả về HTTP 200 kèm <code>{"status":"error"}</code> trong phần thân là VÔ HÌNH với mọi công cụ hạ tầng.</strong> Bộ cân bằng tải, Docker, Kubernetes và công cụ đo uptime đều rẽ nhánh theo mã trạng thái HTTP; hầu như không cái nào mở JSON ra đọc. Trả <code>200</code> khi Postgres mất kết nối nghĩa là nói thật với con người nhưng nói dối với cái máy, để lưu lượng thật tiếp tục đổ vào container hỏng. Luôn trả <code>503</code> ở nhánh lỗi và kiểm lại bằng <code>curl -o /dev/null -w "%{http_code}"</code> thay vì nhìn phần thân JSON.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>stop_grace_period: 10s</code> mặc định của Docker sẽ bắn <code>SIGKILL</code> giữa lúc bạn đang drain — và kiểm bên ngoài từ 1 vùng sẽ gọi dậy oan lúc 3 giờ sáng.</strong> Lệnh chờ xả kết nối và request chậm nhất ăn chung một ngân sách ân hạn (<code>10s drain + 25s request LLM = 35s</code> → đặt tường minh <code>stop_grace_period: 40s</code>); nếu để mặc định 10 giây, Docker giết cứng tiến trình, cắt ngang khách đang dùng và vứt sạch phần stdout đang đệm (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">Bài 1.5</a>). Ở chiều kiểm ngoài, đừng bao giờ gọi dậy vì một runner đơn lẻ báo đỏ: luôn đòi đồng thuận đa vùng (≥ 2 vị trí độc lập) trước khi kết luận trang chết.</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–5</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Liveness hỏi "tiến trình Node có kẹt cứng không?" (tuyệt đối không gọi <code>queryDb</code>); readiness hỏi "lúc này nhận lưu lượng được không?" (kiểm <code>shuttingDown</code> trước, rồi DB + Redis có timeout). Nhớ phép tính: <code>86400 / 15 = 5760</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Đếm thời điểm trượt lần thứ 3 khi các lượt chạy ở t=0, t=15, t=30: đó là <code>(retries - 1) * interval_sec</code> = <code>30s</code>, không phải <code>45s</code>!</li>
  <li><strong>Nhiệm vụ 3:</strong> Hình dung nginx đứng ngoài hỏi đều: nó chỉ biết bạn sắp tắt <em>sau khi</em> bạn lật readiness sang <code>503</code> và chờ lâu hơn chu kỳ hỏi của nó. Xong bước chờ đó mới được đóng socket.</li>
  <li><strong>Nhiệm vụ 4:</strong> So sánh <code>smokeCfg.modules</code> với <code>smokeCfg.routes</code> bằng một <code>Map</code> đếm số lần xuất hiện. Route nào khác <code>GET</code> hoặc có <code>hasParams: true</code> đều phải báo lỗi.</li>
  <li><strong>Nhiệm vụ 5:</strong> Kiểm từ lớp ngoài vào lớp trong của <code>curl</code>: lỗi bắt tay TLS → 502 của nginx với 0 log backend → DNS chậm → ứng dụng chậm (<code>ttfb - appconnect</code>) → truyền phần thân chậm (<code>total - ttfb</code>).</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Công thức và các trường hợp biên</summary>
<ul>
  <li><code>withTimeout</code>: khai báo <code>let timer;</code>, tạo promise timeout gọi <code>reject</code>, rồi trả <code>Promise.race([promise, timeoutPromise]).finally(() =&gt; clearTimeout(timer))</code>.</li>
  <li><code>auditComposeHealthcheck</code>: đòi <code>endpoint === &#39;/health/live&#39;</code>, <code>start_period_sec &gt;= worst_boot_sec * 2</code> (44s), và <code>stop_grace_period_sec &gt;= lb_drain_ms / 1000 + slowest_request_sec</code> (35s).</li>
  <li><code>computeMinDrainMs</code>: <code>(readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs</code> cho ra <code>17000</code> với <code>(5, 2, 2000)</code> và <code>60000</code> với <code>(15, 3, 0)</code>.</li>
  <li><code>checkCertExpiry</code>: dùng dấu lớn hơn chặt (<code>daysLeft &gt; minDays</code>) khớp đúng <code>[ "$left" -gt 14 ]</code> của Bài 8.5, nên đúng <code>14</code> ngày trả <code>ok: false, status: &#39;EXPIRING_SOON&#39;</code>.</li>
  <li><code>runSafeSyntheticJourney</code>: giữ <code>let createdId = null;</code> bên ngoài <code>try</code>, gán giá trị bên trong <code>try</code>, và đặt <code>if (createdId !== null) await deleteNote(token, createdId);</code> trong <code>finally</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung mã gần lời giải cho hai hàm dễ vướng nhất</summary>
<pre><code class="language-javascript">// 1) Readiness: shuttingDown first, then Promise.allSettled with explicit timeouts
export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  if (shuttingDown) return { statusCode: 503, body: { status: 'shutting down' } };
  const checks = await Promise.allSettled([
    withTimeout(queryDb(), 2000, 'db'),
    withTimeout(pingRedis(), 1000, 'redis'),
  ]);
  const dbOk = checks[0].status === 'fulfilled';
  const cacheOk = checks[1].status === 'fulfilled';
  return {
    statusCode: dbOk ? 200 : 503,
    body: {
      status: dbOk ? (cacheOk ? 'ready' : 'degraded') : 'not ready',
      database: dbOk ? 'ok' : 'error',
      cache: cacheOk ? 'ok' : 'error',
    },
  };
}

// 2) Graceful shutdown: fail readiness -&gt; arm hard exit -&gt; drain -&gt; close -&gt; disconnect DB
export async function gracefulShutdownOrder({
  setShuttingDown, sleepMs, drainMs, closeServer, disconnectDb, scheduleHardExit, hardLimitMs,
}) {
  setShuttingDown(true);
  scheduleHardExit(hardLimitMs);
  await sleepMs(drainMs);
  await closeServer();
  await disconnectDb();
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — 4 probe, <code>withTimeout</code>, <code>503</code>/<code>200 degraded</code> trung thực, 4 luật cấm</td><td>2</td><td><code>node 01-four-probes-and-status.mjs</code> thoát <code>0</code> với <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 2 — Sửa Compose <code>/health/live</code>, mô phỏng bão 27 kết nối &amp; <code>perf_hooks</code> p99</td><td>1.5</td><td><code>node 02-liveness-restart-storm.mjs</code> thoát <code>0</code> với <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 3 — Khởi động bind sau cùng, công thức drain, trình tự SIGTERM 5 lời gọi &amp; ngân sách grace</td><td>2</td><td><code>node 03-readiness-deploy-window.mjs</code> thoát <code>0</code> với <code>TASK 3 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 4 — Chuẩn hoá <code>smoke-routes.json</code> (6/6) &amp; cổng smoke test mức 2 không-404</td><td>1.5</td><td><code>node 04-depth-ladder-smoke.mjs</code> thoát <code>0</code> với <code>TASK 4 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 5 — Chẩn đoán 7 tầng curl, hạn TLS &gt;14 ngày, đồng thuận đa vùng &amp; synthetic an toàn</td><td>1.5</td><td><code>node 05-external-blackbox-synthetic.mjs</code> thoát <code>0</code> với <code>TASK 5 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 6 — Phiếu vận hành (8/8) &amp; kiểm chứng HTTP deploy 0 lỗi 502</td><td>1.5</td><td><code>06-ops-audit.mjs</code> = <code>8/8</code> và <code>serve-health-demo.mjs</code> = <code>TASK 6B AUDIT : PASS</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 7 script đều thoát <code>0</code>, không sửa runner hay <code>data/*.json</code></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là trọn vẹn bốn tệp đã chỉnh sửa của lời giải đã chạy thật cùng giải thích vì sao chọn từng thiết kế.</p>
<h4>1. <code>configs/docker-compose.labflow.json</code></h4>
<pre><code class="language-json">{
  "service": "labflow-backend",
  "replicas": 3,
  "prismaPoolSize": 9,
  "restart": "unless-stopped",
  "stop_grace_period_sec": 40,
  "lb_drain_ms": 10000,
  "slowest_request_sec": 25,
  "worst_boot_sec": 22,
  "healthcheck": {
    "endpoint": "/health/live",
    "interval_sec": 15,
    "timeout_sec": 5,
    "retries": 3,
    "start_period_sec": 45
  }
}</code></pre>
<h4>2. <code>configs/smoke-routes.json</code></h4>
<pre><code class="language-json">{
  "basePath": "/api/v1",
  "modules": [
    "courses",
    "bookings",
    "equipment-loans",
    "notes",
    "auth",
    "gifs"
  ],
  "routes": [
    {
      "module": "courses",
      "method": "GET",
      "path": "/api/v1/courses",
      "requiresAuth": false,
      "hasParams": false
    },
    {
      "module": "bookings",
      "method": "GET",
      "path": "/api/v1/bookings",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "equipment-loans",
      "method": "GET",
      "path": "/api/v1/equipment-loans",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "notes",
      "method": "GET",
      "path": "/api/v1/notes",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "auth",
      "method": "GET",
      "path": "/api/v1/auth/me",
      "requiresAuth": true,
      "hasParams": false
    },
    {
      "module": "gifs",
      "method": "GET",
      "path": "/api/v1/gifs",
      "requiresAuth": true,
      "hasParams": false
    }
  ]
}</code></pre>
<h4>3. <code>lib/health-kit.mjs</code></h4>
<pre><code class="language-javascript">// LabFlow Health &amp; Probes Kit — REFERENCE SOLUTION

// === NHIEM VU 1 (Bai 8.1) ===================================================

export function withTimeout(promise, ms, label = 'check') {
  let timer;
  const timeoutPromise = new Promise((_, reject) =&gt; {
    timer = setTimeout(() =&gt; {
      reject(new Error('timeout:' + label + ':' + ms + 'ms'));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() =&gt; {
    clearTimeout(timer);
  });
}

export async function handleLivenessProbe({ eventLoopP99Ms = 1, thresholdMs = 5000 }) {
  // Khong I/O, khong DB, khong Redis — chi kiem event loop co ket cung khong
  const rounded = Math.round(eventLoopP99Ms);
  if (eventLoopP99Ms &gt; thresholdMs) {
    return { statusCode: 503, body: { status: 'wedged', eventLoopP99Ms: rounded } };
  }
  return { statusCode: 200, body: { status: 'ok', eventLoopP99Ms: rounded } };
}

export async function handleReadinessProbe({ shuttingDown = false, queryDb, pingRedis }) {
  if (shuttingDown) {
    return { statusCode: 503, body: { status: 'shutting down' } };
  }
  const checks = await Promise.allSettled([
    withTimeout(queryDb(), 2000, 'db'),
    withTimeout(pingRedis(), 1000, 'redis'),
  ]);
  const dbOk = checks[0].status === 'fulfilled';
  const cacheOk = checks[1].status === 'fulfilled';
  // Redis la cache: suy giam (200 degraded), KHONG truot readiness (503)
  return {
    statusCode: dbOk ? 200 : 503,
    body: {
      status: dbOk ? (cacheOk ? 'ready' : 'degraded') : 'not ready',
      database: dbOk ? 'ok' : 'error',
      cache: cacheOk ? 'ok' : 'error',
    },
  };
}

export function auditProbeRules(spec) {
  const violations = [];
  let writesPerDayPerContainer = 0;
  if (spec.requiresAuth) violations.push('NO_AUTH');
  if (spec.writesToDb) {
    violations.push('NO_WRITE');
    writesPerDayPerContainer = Math.floor(86400 / spec.intervalSec);
  }
  if (!spec.hasExplicitTimeout || spec.observedLatencyMs &gt;= spec.timeoutSec * 1000) {
    violations.push('NO_SLOW_UNBOUNDED');
  }
  if (spec.callsDownstreamReady) violations.push('NO_CASCADE');
  return {
    ok: violations.length === 0,
    violations,
    writesPerDayPerContainer,
  };
}

// === NHIEM VU 2 (Bai 8.2) ===================================================

export function auditComposeHealthcheck(cfg) {
  const issues = [];
  if (cfg.healthcheck.endpoint !== '/health/live') {
    issues.push('HEALTHCHECK_MUST_CALL_LIVE');
  }
  const minStartPeriod = cfg.worst_boot_sec * 2;
  if (cfg.healthcheck.start_period_sec &lt; minStartPeriod) {
    issues.push('START_PERIOD_TOO_SHORT');
  }
  const minStopGrace = cfg.lb_drain_ms / 1000 + cfg.slowest_request_sec;
  if (cfg.stop_grace_period_sec &lt; minStopGrace) {
    issues.push('STOP_GRACE_BELOW_DRAIN_PLUS_SLOWEST');
  }
  return { ok: issues.length === 0, issues };
}

export function simulateDbBlip({ cfg, dbOutageSec }) {
  const timeToUnhealthySec = (cfg.healthcheck.retries - 1) * cfg.healthcheck.interval_sec;
  const dependsOnDb = cfg.healthcheck.endpoint !== '/health/live';
  if (dependsOnDb &amp;&amp; dbOutageSec &gt;= timeToUnhealthySec) {
    return {
      timeToUnhealthySec,
      dependsOnDb: true,
      restartedContainers: cfg.replicas,
      reconnectStormConnections: cfg.replicas * cfg.prismaPoolSize,
      containerLogsLost: true,
      inFlightKilled: true,
      trafficPausedViaReadiness: false,
    };
  }
  return {
    timeToUnhealthySec,
    dependsOnDb,
    restartedContainers: 0,
    reconnectStormConnections: 0,
    containerLogsLost: false,
    inFlightKilled: false,
    trafficPausedViaReadiness: true,
  };
}

// === NHIEM VU 3 (Bai 8.3) ===================================================

export async function startupSequence({ connectDb, loadConfig, registerRoutes, bindPort }) {
  await connectDb();
  await loadConfig();
  await registerRoutes();
  await bindPort();
}

export function computeMinDrainMs({ readinessIntervalSec, failThreshold, safetyMarginMs = 2000 }) {
  return (readinessIntervalSec + failThreshold * readinessIntervalSec) * 1000 + safetyMarginMs;
}

export async function gracefulShutdownOrder({
  setShuttingDown,
  sleepMs,
  drainMs,
  closeServer,
  disconnectDb,
  scheduleHardExit,
  hardLimitMs,
}) {
  setShuttingDown(true);
  scheduleHardExit(hardLimitMs);
  await sleepMs(drainMs);
  await closeServer();
  await disconnectDb();
}

// === NHIEM VU 4 (Bai 8.4) ===================================================

export function validateSmokeConfig(cfg) {
  const issues = [];
  const counts = new Map();
  for (const mod of cfg.modules) counts.set(mod, 0);

  for (const route of cfg.routes) {
    if (route.method !== 'GET') issues.push('NON_GET:' + route.path);
    if (route.hasParams) issues.push('HAS_PARAMS:' + route.path);
    if (counts.has(route.module)) {
      counts.set(route.module, counts.get(route.module) + 1);
    }
  }

  for (const [mod, count] of counts.entries()) {
    if (count === 0) issues.push('MISSING_MODULE:' + mod);
    else if (count &gt; 1) issues.push('DUPLICATE_MODULE:' + mod);
  }
  return { ok: issues.length === 0, issues };
}

export function evaluateSmokeResponse(statusCode) {
  if (statusCode === 200) {
    return { ok: true, mounted: true, reason: 'PUBLIC_OK' };
  }
  if (statusCode === 401) {
    return { ok: true, mounted: true, reason: 'AUTH_MOUNTED' };
  }
  if (statusCode === 404) {
    return { ok: false, mounted: false, reason: 'STALE_BUILD_UNMOUNTED' };
  }
  return { ok: false, mounted: true, reason: 'UNEXPECTED_STATUS' };
}

// === NHIEM VU 5 (Bai 8.5) ===================================================

export function diagnoseExternalTiming(sample) {
  const appMs =
    sample.time_starttransfer &gt; 0 &amp;&amp; sample.time_appconnect &gt; 0
      ? Math.round((sample.time_starttransfer - sample.time_appconnect) * 1000)
      : 0;
  const bodyMs =
    sample.time_total &gt; 0 &amp;&amp; sample.time_starttransfer &gt; 0
      ? Math.round((sample.time_total - sample.time_starttransfer) * 1000)
      : 0;

  let layer = 'HEALTHY';
  if (sample.tlsError || (sample.http_code === 0 &amp;&amp; sample.time_appconnect === 0)) {
    layer = 'TLS';
  } else if (sample.http_code === 502 &amp;&amp; sample.backendLogsReceived === 0) {
    layer = 'NGINX_OR_DOCKER';
  } else if (sample.time_namelookup &gt;= 0.5) {
    layer = 'DNS';
  } else if (sample.time_starttransfer - sample.time_appconnect &gt;= 1.0) {
    layer = 'APP_OR_NGINX_UPSTREAM';
  } else if (sample.time_total - sample.time_starttransfer &gt;= 1.0) {
    layer = 'RESPONSE_BODY_TRANSFER';
  }
  return { id: sample.id, layer, appMs, bodyMs };
}

export function checkCertExpiry(daysLeft, minDays = 14) {
  let status = 'VALID';
  if (daysLeft &lt;= 0) status = 'EXPIRED';
  else if (daysLeft &lt;= minDays) status = 'EXPIRING_SOON';
  return { ok: daysLeft &gt; minDays, daysLeft, status };
}

export function evaluateMultiRegionQuorum(regions, minFailLocations = 2) {
  const failedRegions = regions.filter((r) =&gt; !r.ok).length;
  if (failedRegions &gt;= minFailLocations) {
    return { action: 'OUTAGE_PAGE', failedRegions };
  }
  if (failedRegions &gt; 0) {
    return { action: 'RUNNER_LOCAL_ISSUE', failedRegions };
  }
  return { action: 'ALL_GREEN', failedRegions: 0 };
}

export async function runSafeSyntheticJourney({
  isSyntheticAccount,
  login,
  createNote,
  readNote,
  deleteNote,
}) {
  if (!isSyntheticAccount) {
    throw new Error('SYNTHETIC_MUST_USE_DEDICATED_ACCOUNT');
  }
  const token = await login();
  let createdId = null;
  try {
    createdId = await createNote(token);
    const fetched = await readNote(token, createdId);
    if (!fetched || fetched.id !== createdId) {
      throw new Error('SYNTHETIC_READBACK_MISMATCH');
    }
    return {
      ok: true,
      cleanedUp: true,
      excludeFromBusinessMetrics: true,
      createdId,
    };
  } finally {
    if (createdId !== null) {
      await deleteNote(token, createdId);
    }
  }
}</code></pre>
<h4>4. <code>phieu-kiem-suc-khoe.md</code></h4>
<pre><code class="language-text"># Phiếu thiết kế &amp; vận hành Health Checks cho LabFlow (Chương 8)

## 1. Bốn lượt thăm dò &amp; câu hỏi duy nhất
- &#96;/health/live&#96;: Trả lời "tiến trình Node.js có bị kẹt cứng (event loop p99 &gt; 5000ms) không?". Không I/O, không DB/Redis; trượt đồng nghĩa khởi động lại container.
- &#96;/health/ready&#96;: Trả lời "instance này có nên nhận lưu lượng ngay lúc này không?". Kiểm cờ &#96;shuttingDown&#96; + Postgres (&#96;withTimeout 2000ms&#96;) + Redis (&#96;withTimeout 1000ms&#96;); trượt đồng nghĩa rút khỏi bộ cân bằng tải, không khởi động lại.
- Startup (&#96;start_period&#96;): Trả lời "ứng dụng đã khởi động xong chưa?". Che chắn cho liveness trong lúc boot chậm để tránh vòng lặp restart trước khi đứng dậy.
- &#96;/health/deep&#96;: Lượt kiểm sâu/chẩn đoán cho người vận hành và bảng theo dõi (DB, Redis, R2, cổng LLM, đĩa) — tuyệt đối không nối vào hành động tự động restart hay cân bằng tải.

## 2. Luật mã trạng thái HTTP (chống bẫy 200-nói-dối)
- Bộ cân bằng tải, Docker và trình theo dõi thời gian sống rẽ nhánh theo mã trạng thái HTTP, không đọc JSON. Trả HTTP 200 kèm &#96;{"status":"error"}&#96; khiến máy móc tưởng dịch vụ vẫn ổn và tiếp tục đẩy lưu lượng vào instance đang chết; phải kiểm bằng &#96;curl -o /dev/null -w "%{http_code}"&#96; và trả 503 ở nhánh hỏng.
- Khi Redis lỗi nhưng Postgres vẫn sống, &#96;/health/ready&#96; trả HTTP 200 với &#96;status: "degraded"&#96; (&#96;database: "ok"&#96;, &#96;cache: "error"&#96;) vì Redis là lớp cache: dịch vụ chỉ suy giảm tốc độ chứ không mất khả năng phục vụ.

## 3. Cấu hình Docker Compose đã vá
- Đổi &#96;healthcheck.endpoint&#96; (tương ứng &#96;healthcheck.test&#96; trong &#96;docker-compose.yml&#96;) từ &#96;/health&#96; sang &#96;/health/live&#96; (một từ duy nhất). Khi Postgres nấc 35 giây, 3 replica không bị khởi động lại đồng loạt, tránh cơn bão kết nối &#96;3 × 9 = 27&#96; kết nối Prisma đập vào Postgres đang hồi phục và giữ nguyên file log container.
- &#96;start_period&#96; đặt 45 giây (lớn hơn hoặc bằng &#96;2 × worst_boot_sec = 44s&#96;), tránh vòng lặp boot khi VPS bận.
- &#96;stop_grace_period&#96; đặt 40 giây (lớn hơn &#96;lb_drain_ms 10s + slowest_request 25s = 35s&#96;), tránh bị Docker gửi SIGKILL sớm ở giây thứ 10 làm đứt request đang bay và mất stdout đang đệm.

## 4. Trình tự khởi động &amp; tắt máy tử tế
- Cửa sổ 1 (khởi động): gọi &#96;server.listen()&#96; (bind cổng) SAU CÙNG — chỉ sau khi &#96;prisma.$connect()&#96;, nạp cấu hình và đăng ký đủ route đã hoàn tất.
- Cửa sổ 2 (tắt máy khi nhận &#96;SIGTERM&#96;) gồm 5 lời gọi (ứng với 4 ý Bài 8.3 cộng chốt chặn hard exit): (1) lật &#96;shuttingDown = true&#96; để &#96;/health/ready&#96; trả 503 ngay lập tức; (2) đặt chốt chặn &#96;setTimeout(process.exit(1), 38000).unref()&#96;; (3) chờ &#96;LB_DRAIN_MS&#96; (10s) để nginx/LB kịp rút instance khỏi pool; (4) gọi &#96;server.close()&#96; để ngừng nhận kết nối mới và rút cạn request đang bay; (5) gọi &#96;prisma.$disconnect()&#96;. Suốt cửa sổ drain, &#96;/health/live&#96; PHẢI giữ HTTP 200 để orchestrator không giết ngang tiến trình.

## 5. Luật Smoke Test Mức 2 (sau sự cố 02/07/2026)
- Mã HTTP 200 (route công khai) và 401 (route cần xác thực) đều ĐẠT (chứng minh router đã gắn). Mã 404 là TRƯỢT (bản dựng cũ/chưa gắn router) và chặn deploy ngay; các mã 5xx cũng trượt.
- Hai loại route bị CẤM: route chỉ-POST (ví dụ &#96;POST /api/v1/auth/login&#96;) và route bắt buộc tham số (ví dụ &#96;/api/v1/bookings/:id&#96;) vì sẽ trả 404/405 trên GET trần không auth, gây báo động giả ở mọi lần deploy.
- Nguyên tắc độ phủ theo module: chọn đúng 1 route GET không tham số cho mỗi module router (như 52/942 = 5,5% của &#96;cuongthai.com&#96;) — đủ chứng minh từng router đã được gắn mà không nhân thời gian chạy lên 18 lần.

## 6. Điểm mù 7 tầng của phép kiểm nội bộ
- &#96;docker exec ... curl localhost:3001&#96; bắt đầu ở tầng 7 (Node/Express) nên hoàn toàn mù với tầng 1 tới tầng 5: (1) Phân giải DNS, (2) Cloudflare/CDN, (3) TCP &amp; tường lửa cổng 443 tới VPS, (4) Bắt tay TLS &amp; hạn chứng chỉ, (5) nginx (khối &#96;location&#96; &amp; upstream).
- Ví dụ sự cố xanh-từ-trong nhưng sập-từ-ngoài: chứng chỉ Let's Encrypt hết hạn hoặc khối &#96;location&#96; của nginx trỏ nhầm upstream khiến mọi người dùng bị từ chối kết nối hoặc dính 502 với log backend sạch bong, trong khi mọi probe nội bộ và smoke test trong container vẫn trả 200.

## 7. Ưu tiên kiểm bên ngoài &amp; luật đồng thuận đa vùng
- Bốn thứ tự ưu tiên: (1) Trang chủ công khai trả 200 qua HTTPS; (2) Chứng chỉ TLS còn hạn trên 14 ngày; (3) Một route API cần xác thực trả 401 (không 404, không 502) chứng minh cả đường nginx → backend → router; (4) Trọn hành trình synthetic mức 3.
- Luật đồng thuận (quorum): khi chỉ 1/3 vùng báo lỗi, coi là sự cố cục bộ của runner (&#96;RUNNER_LOCAL_ISSUE&#96;, ghi nhận chứ không đánh thức người trực); chỉ khi từ 2/3 vùng trở lên cùng trượt mới phát cảnh báo sự cố diện rộng (&#96;OUTAGE_PAGE&#96;).

## 8. Kỷ luật Synthetic Check Mức 3 an toàn
- (1) Dùng tài khoản riêng được gắn cờ &#96;isSynthetic&#96; để loại khỏi phân tích và chỉ số nghiệp vụ (&#96;notes_created_total&#96;). (2) Luôn dọn dẹp dữ liệu đã tạo bằng &#96;DELETE&#96; trong khối &#96;try/finally&#96; kể cả khi bước đọc lại thất bại. (3) Chạy tần suất thưa 5 phút một lần (không phải 30 giây/lần) vì thao tác ghi vào production. (4) Đưa vào kênh cảnh báo riêng vì trượt synthetic đồng nghĩa cả hành trình người dùng đã hỏng.</code></pre>
<h4>Output chạy HTTP thật đã kiểm chứng (<code>node serve-health-demo.mjs</code>)</h4>
<div class="out">PHASE1_PROBES | redisDownReady=200/degraded dbDownReady=503 dbDownLive=200
PASS | Phase 1 live HTTP probes enforce status contract -&gt; redisDown=200 dbDownReady=503 dbDownLive=200
PHASE2_DEPLOY | totalReqs=12 ok200=12 err502=0 drainLive=200 drainReady=503
PASS | Phase 2 live rolling deploy drops 0 requests (0 x 502) while live=200 &amp; ready=503 during drain -&gt; ok=12/12 err502=0 drainLive=200 drainReady=503
PHASE3_SMOKE  | staleFailed=/api/v1/equipment-loans:404 | freshFailed=none
PASS | Phase 3 live HTTP smoke test blocks stale build (404) and passes fresh build (200/401) -&gt; staleBlocked=/api/v1/equipment-loans:404 freshFailed=0
PHASE4_SYNTH  | ok=true cleanedUp=true remainingNotes=0 businessMetricNotes=0
PASS | Phase 4 live external synthetic check cleans up &amp; keeps business metric at 0 -&gt; remainingNotes=0 businessMetric=0
TASK 6B AUDIT : PASS</div>
<h4>Vì sao từng quyết định là đúng</h4>
<ul>
  <li><strong>Tách <code>/health/live</code> khỏi <code>/health/ready</code>:</strong> cắt đứt vòng phản hồi dương khi một cú nấc Postgres ngắn kéo cả 3 replica tự khởi động lại và đập 27 kết nối mới vào DB. Giữ Redis ở trạng thái <code>200 degraded</code> ngăn một lỗi cache làm sập toàn bộ dịch vụ.</li>
  <li><strong><code>shuttingDown = true</code> → <code>sleep(drainMs)</code> → <code>server.close()</code> → <code>disconnectDb()</code>:</strong> khớp với bản chất hỏi đều (polling) của nginx/Docker/Kubernetes. Đặt <code>stop_grace_period: 40s</code> vượt <code>10s + 25s</code> giúp Docker không bắn <code>SIGKILL</code> giữa lúc rút cạn kết nối.</li>
  <li><strong>Khẳng định không-404 trên 1 route GET/module:</strong> chứng minh mọi router Express đã được gắn trong bản dựng (bắt gọn sự cố build cũ 02/07/2026) mà không cần bí mật đăng nhập và không gây báo động giả.</li>
  <li><strong>Kiểm ngoài 7 tầng + đồng thuận đa vùng + synthetic bọc <code>try/finally</code>:</strong> che kín DNS, CDN, tường lửa, TLS và nginx mà probe nội bộ không bao giờ thấy, không gọi dậy oan vì một runner trục trặc, và không bao giờ bỏ quên rác hay làm sai chỉ số nghiệp vụ.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Xử lý kết nối HTTP keep-alive treo <code>server.close()</code>:</strong> trong Node.js, các kết nối keep-alive đang rảnh có thể giữ <code>server.close()</code> chờ mãi tới khi hết hạn keep-alive. Hãy mở rộng <code>serve-health-demo.mjs</code> giữ một kết nối keep-alive rảnh khi tắt máy và gọi thêm <code>server.closeIdleConnections()</code> ngay sau <code>server.close()</code>. <em>Đạt khi:</em> quá trình tắt kết thúc dưới 50ms sau khi hết drain mà vẫn để các request đang xử lý dở chạy xong trọn vẹn.</li>
  <li><strong>Đệm kết quả readiness chống lũ probe:</strong> bọc <code>handleReadinessProbe</code> bằng bộ đệm RAM ngắn hạn (TTL 3 giây) để 20 lời gọi đồng thời tới <code>/health/ready</code> chỉ chạy ĐÚNG MỘT câu <code>SELECT 1</code> lên Postgres, nhưng vẫn bỏ qua đệm ngay lập tức nếu <code>shuttingDown</code> chuyển sang <code>true</code>. <em>Đạt khi:</em> 20 yêu cầu song song chỉ tăng bộ đếm truy vấn DB lên <code>1</code>, còn khi lật <code>shuttingDown = true</code> thì trả <code>503</code> ngay mà không đợi hết TTL.</li>
  <li><strong>Cổng đối chiếu mã commit (Git SHA) sau deploy:</strong> thêm <code>GET /health/version</code> trả về mã git SHA từ <code>process.env.GIT_SHA</code> và nối vào bài kiểm khói mức 2 sao cho deploy bị chặn nếu container đang chạy SHA cũ hơn commit vừa đẩy (ngay cả khi 6 route đều trả <code>200</code>/<code>401</code>). <em>Đạt khi:</em> container mang SHA <code>a1b2c3d</code> bị chặn khi kỳ vọng SHA <code>9f8e7d6</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi OJT hoặc làm backend (Node.js/Express hay Spring Boot trên Docker/Kubernetes), kỹ năng Chương 8 dùng trực tiếp mỗi tuần: viết liveness/readiness probe, diệt lỗi 502 lúc deploy CI/CD, dựng smoke gate sau deploy và khoanh vùng sự cố "localhost chạy được, khách không vào được". Ba câu hỏi phỏng vấn rất hay gặp:</p>
<ol>
  <li><strong>"Bên anh đã gọi <code>server.close()</code> khi nhận <code>SIGTERM</code> rồi mà mỗi lần deploy vẫn lác đác vài lỗi 502. Theo em vì sao?"</strong><br /><em>Trả lời mẫu:</em> Vì bộ cân bằng tải (nginx/Kubernetes) phát hiện instance sắp tắt bằng cách <em>hỏi đều</em> readiness chứ không có cơ chế đẩy. Đóng socket ngay lập tức tạo ra khoảng trống vài giây mà proxy vẫn gửi request tới cổng đã đóng. Cách sửa là lật <code>/health/ready</code> sang <code>503</code> trước (vẫn giữ <code>/health/live</code> ở <code>200</code>), chờ lớn hơn chu kỳ hỏi của LB, rồi mới gọi <code>server.close()</code>, đồng thời đặt <code>stop_grace_period</code> lớn hơn thời gian drain cộng request chậm nhất.</li>
  <li><strong>"Khi Redis chết, <code>/health/ready</code> có nên trả về <code>503</code> không?"</strong><br /><em>Trả lời mẫu:</em> Chỉ trả <code>503</code> nếu dịch vụ thật sự không phục vụ được khi thiếu Redis (ví dụ lưu session bắt buộc không có phương án dự phòng). Nếu Redis chỉ là lớp cache trước PostgreSQL thì trả <code>503</code> sẽ biến lỗi cache thành sập cả hệ thống; nên trả <code>200</code> kèm <code>status: &#39;degraded&#39;</code> và <code>cache: &#39;error&#39;</code> để vẫn phục vụ được khách trong lúc dashboard ghi nhận suy giảm.</li>
  <li><strong>"Khách báo web không vào được, nhưng anh <code>docker exec ... curl localhost:3001/health</code> vẫn thấy <code>200</code>. Trong 10 giây em tìm tầng hỏng thế nào?"</strong><br /><em>Trả lời mẫu:</em> Phép kiểm trong container bắt đầu ở tầng 7 nên bỏ qua DNS, CDN, tường lửa, TLS và nginx. Em sẽ chạy ngay một lệnh <code>curl -sS -o /dev/null -w &#39;dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} code:%{http_code}&#39;</code> từ máy ngoài VPS: <code>appconnect=0</code> là hỏng TLS/hết hạn chứng chỉ, <code>502</code> kèm 0 log backend là lỗi định tuyến nginx/Docker, <code>namelookup</code> cao là DNS, còn <code>ttfb - appconnect</code> cao mới là do ứng dụng.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Liveness probe (lượt thăm dò sống)</span><span class="v">Hỏi "tiến trình có kẹt cứng không?" — trượt thì khởi động lại container; tuyệt đối không làm I/O ra ngoài.</span></div>
  <div class="kv"><span class="k">Readiness probe (lượt thăm dò sẵn sàng)</span><span class="v">Hỏi "lúc này có nên nhận lưu lượng không?" — trượt thì rút khỏi bộ cân bằng tải, không khởi động lại.</span></div>
  <div class="kv"><span class="k">Startup probe / start_period (thời gian ân hạn khởi động)</span><span class="v">Che chắn cho ứng dụng boot chậm khỏi bị liveness giết nhầm trước khi khởi động xong.</span></div>
  <div class="kv"><span class="k">Restart storm / Thundering herd (cơn bão khởi động lại / đàn trâu húc cửa)</span><span class="v">Hiệu ứng dây chuyền khi liveness gọi DB làm mọi replica restart cùng lúc, dội bão kết nối mới vào DB đang yếu.</span></div>
  <div class="kv"><span class="k">Graceful drain &amp; stop_grace_period (xả kết nối êm &amp; hạn ân hạn tắt)</span><span class="v">Cho readiness trượt 503 rồi chờ LB rút traffic trước khi đóng server, nằm gọn dưới ngưỡng SIGKILL của container.</span></div>
  <div class="kv"><span class="k">Level-2 smoke test (kiểm khói mức 2 không-404)</span><span class="v">Kiểm sau deploy gọi 1 route GET không tham số cho mỗi module; 200 hoặc 401 là đã gắn, 404 là bản dựng cũ.</span></div>
  <div class="kv"><span class="k">Black-box / external check (kiểm hộp đen từ bên ngoài)</span><span class="v">Phép kiểm chạy ngoài VPS đi xuyên đủ 7 tầng (DNS, CDN, TCP, TLS, nginx, Docker, ứng dụng).</span></div>
  <div class="kv"><span class="k">Multi-region quorum &amp; Synthetic check (đồng thuận đa vùng &amp; theo dõi tổng hợp)</span><span class="v">Cần ≥ 2 vùng cùng trượt mới gọi dậy, và chạy kịch bản người dùng giả định kỳ trên tài khoản riêng có dọn sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mỗi probe một câu hỏi duy nhất: liveness để khởi động lại (không I/O, canh p99 vòng lặp), readiness để điều tiết lưu lượng (có timeout tường minh, <code>503</code> khi rớt DB, <code>200 degraded</code> khi rớt cache), startup che chắn lúc boot, còn kiểm sâu chỉ dành cho con người.</li>
  <li>Mã trạng thái HTTP mới là giao diện cho máy; phần thân JSON chỉ là tài liệu. Trả <code>200</code> kèm <code>"status":"error"</code> sẽ âm thầm đẩy khách vào máy chủ hỏng.</li>
  <li>Sửa Docker Compose chỉ bằng một từ (<code>/health</code> → <code>/health/live</code>) và đặt đúng ngân sách cho cả <code>start_period</code> (≥ 2× boot tệ nhất) lẫn <code>stop_grace_period</code> (≥ drain + request chậm nhất).</li>
  <li>Bịt hai cửa sổ deploy: bind cổng sau cùng khi khởi động; khi nhận <code>SIGTERM</code> thì lật readiness sang <code>503</code> → chờ qua chu kỳ hỏi của LB → <code>server.close()</code> → ngắt DB (trong khi liveness giữ <code>200</code>).</li>
  <li>Chặn bản dựng cũ kiểu 02/07/2026 bằng bài kiểm khói mức 2 khẳng định không-404 (đúng 1 GET không tham số cho mỗi module router).</li>
  <li>Canh gác từ bên ngoài VPS qua đủ 7 tầng bằng <code>curl -w</code>, hạn TLS &gt; 14 ngày, đồng thuận đa vùng và hành trình synthetic có tài khoản riêng cùng <code>try/finally</code> dọn sạch.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu kinh điển về theo dõi hộp trắng (bên trong) so với hộp đen (từ phía người dùng bên ngoài).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — node:perf_hooks (monitorEventLoopDelay)</span><span class="lc-sub">API chính thức đo độ trễ p99 vòng lặp sự kiện để xây lượt thăm dò liveness có ý nghĩa thực tế.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Process &amp; Signal Events (SIGTERM)</span><span class="lc-sub">Cơ chế bắt tín hiệu SIGTERM trong Node.js để xả kết nối êm mà không đánh rơi request đang bay.</span></span>
</a>
</div>
`,
};
