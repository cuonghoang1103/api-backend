/**
 * observability-monitoring — 🧪 Lab 9 — LabFlow alerting & SLOs: burn rate, derived thresholds & solo on-call / 🧪 Lab 9 — Cảnh báo & SLO LabFlow: ngưỡng suy ra, tốc độ đốt & trực ca 1 người
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-9.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-9/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 9 — LabFlow alerting & SLOs: burn rate, derived thresholds & solo on-call|||🧪 Lab 9 — Cảnh báo & SLO LabFlow: ngưỡng suy ra, tốc độ đốt & trực ca 1 người",
  slug: "obs-lab-9",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 9 trên LabFlow bằng thuần Node.js: phân loại cảnh báo 3 bậc và vá cấu hình 14 luật ồn ào cùng bẫy tắt tiếng vô thời hạn, suy ra ngưỡng theo 3 cách (baseline 14 ngày kèm bắt bẫy cửa sổ nhiễm bẩn, giới hạn người dùng 1 giây, hồi quy tuyến tính predictLinear cho RSS và đĩa 18/08/2026) và phá bẫy phần trăm 4 giờ sáng, tính bảng ngân sách SLO và SLI trung thực loại trừ /health* + /metrics cùng cảnh báo tốc độ đốt đa cửa sổ 14,4×/6×/1× và ngày gỡ đóng băng 30 ngày, rà soát mệt mỏi 10 phút nâng tỉ lệ hành động được từ 17,2% lên 83,3%, cài gom nhóm và ức chế Alertmanager thu gọn bão 11 cảnh báo thành 1 cuộc gọi điện thoại, rồi kiểm chứng sống qua HTTP trên 127.0.0.1:19530–19531.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Hands-on Lab · Alerting: a promise to wake someone</span>
<h2>LabFlow alerting &amp; SLOs: derived thresholds, multi-window burn rate, fatigue cleanup &amp; solo on-call routing</h2>
<p class="lead">Fix a broken alerting setup on LabFlow using pure Node.js with zero external installs: replace 7 noisy blog-copied pages with 3 honest symptom pages plus a zero-traffic guard and expiring silences, derive thresholds from 14-day baselines (catching tainted windows), user budgets, linear regression (<code>predictLinear</code>) and dual rate+count guards, compute 30-day SLO budgets, honest SLIs excluding <code>/health*</code> and <code>/metrics</code>, and multi-window burn-rate alerts (<code>14.4×</code> / <code>6×</code> / <code>1×</code>), clean up a dead <code>17.2%</code> actionable ratio to <code>83.3%</code>, collapse an 11-alert outage storm into 1 DND-bypassing phone page via Alertmanager grouping and inhibition, and prove the entire pipeline live over HTTP on <code>127.0.0.1:19530–19531</code>.</p>

<h3>🎬 Scenario</h3>
<p>One week after fixing health probes in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-8">Lab 8</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and equipment-loan backend on a 6 GB VPS — Cloudflare → <code>nginx</code> → Docker Compose → Express/Node + PostgreSQL via Prisma + Redis + LLM gateway, mirroring <code>cuongthai.com</code>) enters exam week with an alerting disaster:</p>
<ol>
  <li><strong>Seven noisy pages, a silent outage, and a permanent silence:</strong> a teammate pasted a blog&#39;s "production Prometheus starter pack" (<code>CpuHigh80</code>, <code>LatencyP99Over500ms</code>, <code>ErrorRateOver1Pct</code>, <code>DiskOver80Pct</code>, <code>RssOver400Mb</code>) all marked <code>severity: page</code>, with <code>for: 0</code> or <code>1m</code> and no dashboard, runbook, or LogQL query links. Worse, <code>LatencyP99Over500ms</code> fired every single hour (because LabFlow&#39;s normal p99 from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Lesson 4.2</a> is <code>989.4ms</code>), so someone silenced it "just for tonight" with <code>expiresAt: null</code> and forgot it forever. Meanwhile, a 02:14 nginx misroute dropped traffic to zero — every error-rate alert stayed green, and nobody noticed until 09:30.</li>
  <li><strong>4 AM percentage noise and blind resource walls:</strong> at 04:00 AM (<code>0.5 rps</code>, 150 requests in 5 minutes), two stray 500s produced <code>1.33% &gt; 1%</code> and fired a page. Meanwhile, fixed <code>RSS &gt; 400MB</code> fired on healthy GC sawtooth waves yet gave zero early warning before either a container OOM wall (<code>512 MB</code>) or a disk-fill crash like the real <strong>18/08/2026</strong> VPS incident (where disk dropped to <code>1.8 GB</code> during Next.js build and crashed with <code>no space left on device</code>).</li>
  <li><strong>A decorative 99.99% SLO and an inflated SLI:</strong> someone wrote "99.99% SLO" (only <code>4.32 minutes/month</code>) on a single manually deployed VPS where one rollback takes ~10 minutes, and forgot to exclude <code>/health</code>, <code>/health/ready</code>, and <code>/metrics</code> (<code>3 × 5,760 = 17,280</code> instant-200 monitoring requests per day), making the dashboard show <code>99.62%</code> while real users experienced <code>99.40%</code>!</li>
  <li><strong>Dead pager health and an 11-alert Slack storm:</strong> over the past month, <code>29</code> pages fired and only <code>5</code> led to action (<code>17.2%</code> actionable ratio — deep in the <code>&lt; 30%</code> dead zone). When a real outage struck, <code>11</code> alerts flooded <code>#labflow-alerts</code> on Slack in 90 seconds because Alertmanager had empty <code>group_by</code>, no <code>inhibit_rules</code>, and routed <code>severity="page"</code> to Slack instead of a Do-Not-Disturb-bypassing phone channel.</li>
</ol>
<p>Hold four everyday analogies in mind while fixing these:</p>
<ul>
  <li><strong>Alert = a fire alarm:</strong> if it rings every time someone boils instant noodles, residents unplug it — and nobody evacuates during a real fire.</li>
  <li><strong>SLO &amp; error budget = a monthly leave allowance:</strong> it is not a scoreboard for "zero errors"; it turns emotional arguments ("ship or freeze?") into one shared number (e.g., <code>43.2 minutes</code> at <code>99.9%</code> or <code>3.6 hours</code> at <code>99.5%</code>).</li>
  <li><strong>Multi-window burn rate = a fuel gauge plus drop speed:</strong> if the needle drops <code>14.4×</code> faster than normal for 5 minutes AND pulls the 1-hour average past the red line, the tank has a real puncture (page now); a 30-second uphill wobble does not trigger a call.</li>
  <li><strong>Grouping &amp; inhibition = a main circuit breaker outage:</strong> when the whole building loses power (<code>SiteUnreachable</code>), you want one call saying "main power out", not 10 separate texts for "fridge off", "Wi-Fi off", and "hallway light off".</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; attacker angle — three ways sloppy alerting gets weaponized:</strong> (1) <strong>Alert-flooding smokescreen:</strong> if you page on unguarded percentages at low traffic or on client-triggered <code>4xx</code> bursts, an attacker can spam noise at 3 AM to trigger fatigue and bury a real intrusion inside dozens of ignored pings. (2) <strong>Unauthenticated Alertmanager silence/webhook APIs:</strong> exposing Alertmanager&#39;s silence API or webhook receiver on a public IP lets an attacker create a silent blackout window ("blinding" your monitoring right before attacking) or spoof fake alerts with malicious runbook URLs — keep Alertmanager strictly on internal networks with authentication. (3) <strong>PII &amp; secret leakage in alert annotations:</strong> dumping raw SQL parameters, user emails, or internal IPs/tokens into <code>summary</code> pushes sensitive data straight into third-party Slack/SMS logs.</p>
</div>
<p><strong>Estimated time:</strong> 2–2.5 hours (Tasks 1–3 for triage, derived thresholds, and SLO burn rates; Tasks 4–6 for fatigue cleanup, Alertmanager routing, ops sheet, and live HTTP webhook verification). This lab directly exercises all four lessons of Chapter 9: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1 An alert is a promise to wake someone</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2 Derived thresholds instead of guessing</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3 SLOs, error budgets, and burn rate</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 Alert fatigue, and on-call for a team of one</a>. It connects back to <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3 (log levels as the same promise)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2 (p50/p95/p99 tail latency)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5 (zero-traffic blindness &amp; 5,760 scrapes/day)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">5.2 (RSS sawtooth vs container limit)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">8.5 (2-region external probe)</a>; cross-reference <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debugging Methodically 10.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>, and <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a>. Dashboards built to read beside these alerts come next in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Chapter 10</a>, and incident diagnosis starts in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Chapter 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Triage &amp; contract</span><span class="lz-d">Apply 4 questions → 3 tiers, cap solo <code>page</code> at 3, add <code>TrafficStopped</code> + 4 annotations, block permanent silences.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Derived thresholds</span><span class="lz-d">Derive 14d baseline <code>×1.5</code> (catch tainted window), check <code>1s</code> user budget, run <code>predictLinear</code>, fix 4 AM % trap.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">SLO &amp; burn rate</span><span class="lz-d">Compute 30d budgets, exclude <code>/health*</code>+<code>/metrics</code> from SLI, wire <code>14.4×</code>/<code>6×</code>/<code>1×</code> windows &amp; freeze dates.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fatigue &amp; routing</span><span class="lz-d">Lift actionable ratio <code>17.2%</code>→<code>83.3%</code>, inhibit <code>11→1</code> phone page, route solo default to <code>morning-digest</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Ops worksheet</span><span class="lz-d">Complete all 8 sections of <code>phieu-canh-bao-slo.md</code> with LabFlow numbers and score <code>8/8</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Live HTTP proof</span><span class="lz-d">Run live rule evaluator + Mini-Alertmanager webhooks on <code>127.0.0.1:19530–19531</code> across all 4 phases.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Phone (Page)</span><span class="lz-v">Max <strong>3 rules</strong> (<code>SiteUnreachable</code>, <code>ErrorBudgetBurningFast</code>, <code>PostgresUnreachable</code>) → DND-bypassing call/SMS with 4 annotations.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer · Inhibit &amp; Group</span><span class="lz-v"><code>SiteUnreachable</code> inhibits all downstream <code>page</code> rules on the same <code>service</code>; <code>group_by: ['alertname','severity']</code> collapses route bursts.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Morning Digest (Ticket)</span><span class="lz-v">Default quiet route (batched 08:00 email): <code>ErrorBudgetBurningSlowly</code> (3d <code>1×</code>), <code>DiskWillFillIn24h</code>, <code>MemoryWillOomIn4h</code>, <code>TrafficStopped</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Dashboard Only</span><span class="lz-v">Zero notifications: CPU%, GC sawtooth RSS, event-loop lag trends, DB pool usage, LLM auto-retry counts — context you open when investigating.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can apply the 4-question gate to classify alerts into <code>page</code>, <code>ticket</code>, and <code>dashboard</code>, enforce a strict ≤ 3-page budget for a solo maintainer with a zero-traffic guard and full 4-field annotations, and reject permanent silences.</li>
  <li>I can derive thresholds using all three methods (14-day baseline <code>× 1.5</code> with tainted-window detection, user-facing budget headroom, and OLS <code>predictLinear</code> for RSS leaks and disk exhaustion) and defeat the 4 AM percentage trap with a dual ratio + absolute rate guard.</li>
  <li>I can calculate 30-day SLO error budgets, compute an honest availability SLI that excludes <code>/health*</code> and <code>/metrics</code>, implement Google SRE multi-window burn-rate alerts (<code>14.4×</code>, <code>6×</code>, <code>1×</code>), and attach explicit rolling-window recovery dates to deploy freezes.</li>
  <li>I can run a 10-minute monthly alert review to lift actionable ratio from <code>&lt; 30%</code> (dead) to <code>&gt; 70%</code> (healthy), configure Alertmanager grouping + inhibition + solo routing (<code>morning-digest</code> default, <code>phone</code> DND bypass), and eliminate noisy alerts permanently with <code>RETRY</code> / <code>DEGRADE</code> / <code>SHED</code> / <code>QUEUE</code>.</li>
  <li>I can verify the complete alerting and webhook routing pipeline live over HTTP on <code>127.0.0.1:19530–19531</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All six verification scripts (<code>01</code> through <code>05</code> plus <code>serve-alert-demo.mjs</code>) exit with code <code>0</code> without modifying any runner script or any file under <code>data/</code>.</li>
    <li><code>01-triage-and-contract.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (<code>pageCount=3</code>, <code>violations=0</code> on both rules and silences, anti-hardcoding guards pass).</li>
    <li><code>02-derived-thresholds.mjs</code> prints <code>TASK 2 AUDIT : PASS</code> (<code>1965ms</code> clean derivation, tainted fallback to <code>1000ms</code>, <code>10.6ms</code> headroom, sawtooth ignored vs leak <code>660MB</code> &amp; disk <code>-19.8GB</code> caught, 4 AM trap suppressed).</li>
    <li><code>03-slo-and-burn-rate.mjs</code> prints <code>TASK 3 AUDIT : PASS</code> (SLO table <code>99%</code>–<code>99.99%</code>, honest SLI <code>99.40%</code> vs inflated <code>99.62%</code>, 30s blip ignored, 1h+5m/6h+30m/3d burn rates accurate, freeze recovery date <code>2026-10-03</code>).</li>
    <li><code>04-fatigue-and-routing.mjs</code> prints <code>TASK 4 AUDIT : PASS</code> (<code>17.2%</code> → <code>83.3%</code>, storm <code>11 → 1</code> phone page, 6 routes grouped into <code>1</code> morning-digest, all 4 engineering fixes matched).</li>
    <li><code>05-ops-audit.mjs</code> prints <code>OPS SHEET SCORE: 8/8</code> and <code>TASK 5 AUDIT : PASS</code>.</li>
    <li><code>serve-alert-demo.mjs</code> prints <code>TASK 6 AUDIT : PASS</code> across all 4 live HTTP phases on <code>127.0.0.1:19530–19531</code> with <code>phone=1</code>, <code>digest=2</code>, <code>slack=0</code>, and <code>contract=true</code>.</li>
  </ul>
</div>
<h4>Deliverables (Files you edit)</h4>
<ul>
  <li>Your four edited files inside <code>obs-lab-9/</code>: <code>configs/alert-rules.labflow.json</code>, <code>configs/alertmanager.labflow.json</code>, <code>lib/alert-kit.mjs</code>, and <code>phieu-canh-bao-slo.md</code> (leave <code>data/*.json</code> and all six runner scripts untouched).</li>
  <li>Terminal outputs proving <code>TASK 1 AUDIT : PASS</code> through <code>TASK 6 AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are needed — every script runs on built-in Node.js modules (<code>node:fs</code>, <code>node:http</code>, <code>node:path</code>, <code>node:url</code>, global <code>fetch</code>, <code>AbortSignal.timeout</code>). Tasks 1–5 open zero sockets; Task 6 binds short-lived localhost servers on <code>127.0.0.1:19530–19531</code> and shuts down cleanly in under 1 second.</p>
<p class="note-ct"><strong>Measurement &amp; determinism note:</strong> every <code>.out</code> block below was captured verbatim on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). Because all 6 tasks run on deterministic JSON datasets and local HTTP exchanges with no wall-clock races, your numeric outputs will match line-for-line on macOS, Linux, and Windows. The Prometheus YAML (<code>prometheus-rules.yml</code>) and Alertmanager YAML (<code>alertmanager.yml</code>) blocks in Tasks 3 and 4 are host/VPS deployment references (Prometheus and Docker are not executed on the authoring machine, so no <code>.out</code> is attached to those YAML blocks).</p>
<p>Verify your Node.js version:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Workspace layout inside <code>obs-lab-9/</code>:</p>
<pre><code class="language-text">obs-lab-9/
├── configs/
│   ├── alert-rules.labflow.json       # BROKEN: 7 noisy pages, no TrafficStopped, permanent silence
│   └── alertmanager.labflow.json      # BROKEN: Slack as pager, empty group_by, no inhibit_rules
├── data/
│   ├── latency-14d.json               # Clean 14d hourly p99 (max 1310ms) + tainted window (max 2400ms)
│   ├── resource-trends.json           # Healthy GC sawtooth RSS, real leak RSS, 18/08/2026 VPS disk drop
│   ├── traffic-windows.json           # 4 AM vs peak % trap, SLI probe inflation, 4 burn-rate cases
│   └── monthly-alert-log.json         # 30-day firing log (29 fires, 5 actions), missed outage, 11-alert storm
├── lib/
│   └── alert-kit.mjs                  # Starter toolkit with intentional BUGs &amp; TODOs (Tasks 1–4)
├── phieu-canh-bao-slo.md              # 8-section Chapter 9 ops worksheet (Task 5)
├── 01-triage-and-contract.mjs         # Task 1 audit runner
├── 02-derived-thresholds.mjs          # Task 2 audit runner
├── 03-slo-and-burn-rate.mjs           # Task 3 audit runner
├── 04-fatigue-and-routing.mjs         # Task 4 audit runner
├── 05-ops-audit.mjs                   # Task 5 ops-sheet grader (8/8)
└── serve-alert-demo.mjs               # Task 6 live HTTP evaluator + Mini-Alertmanager (:19530–19531)</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter config, dataset, buggy library, worksheet, and verifier script is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-9/configs obs-lab-9/data obs-lab-9/lib

cat &lt;&lt;'EOF' &gt; obs-lab-9/configs/alert-rules.labflow.json
{
  "service": "labflow",
  "rules": [
    {
      "alert": "CpuHigh80",
      "category": "cause",
      "expr": "avg(rate(process_cpu_seconds_total[5m])) &gt; 0.80",
      "for_minutes": 1,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "CPU is above 80%"
      }
    },
    {
      "alert": "LatencyP99Over500ms",
      "category": "symptom",
      "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 0.5",
      "for_minutes": 1,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "p99 &gt; 500ms (copied from blog)"
      }
    },
    {
      "alert": "ErrorRateOver1Pct",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{code=~&#92;"5..&#92;"}[5m])) / sum(rate(http_requests_total[5m])) &gt; 0.01",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "5xx error rate over 1%"
      }
    },
    {
      "alert": "DiskOver80Pct",
      "category": "cause",
      "expr": "1 - (node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"} / node_filesystem_size_bytes{mountpoint=&#92;"/&#92;"}) &gt; 0.80",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Disk usage &gt; 80%"
      }
    },
    {
      "alert": "RssOver400Mb",
      "category": "cause",
      "expr": "process_resident_memory_bytes &gt; 400000000",
      "for_minutes": 2,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Memory RSS &gt; 400MB"
      }
    },
    {
      "alert": "SiteUnreachable",
      "category": "symptom",
      "expr": "probe_success{service=&#92;"labflow&#92;"} == 0",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Site down"
      }
    },
    {
      "alert": "PostgresUnreachable",
      "category": "symptom",
      "expr": "labflow_postgres_up == 0",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "DB down"
      }
    }
  ],
  "silences": [
    {
      "id": "sil-001",
      "matcher": "alertname=LatencyP99Over500ms",
      "createdBy": "oncall-student",
      "createdAt": "2026-08-10T02:15:00Z",
      "expiresAt": null,
      "reason": "noisy tonight, mute for now",
      "fixNote": ""
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/configs/alertmanager.labflow.json
{
  "route": {
    "receiver": "slack",
    "group_by": [],
    "group_wait_sec": 0,
    "group_interval_sec": 30,
    "repeat_interval_sec": 120,
    "routes": [
      {
        "matchers": { "severity": "page" },
        "receiver": "slack",
        "repeat_interval_sec": 120
      },
      {
        "matchers": { "severity": "ticket" },
        "receiver": "slack",
        "repeat_interval_sec": 300
      }
    ]
  },
  "inhibit_rules": [],
  "receivers": [
    { "name": "slack", "channel": "#labflow-alerts", "bypassesDnd": false },
    { "name": "phone", "channel": "sms-call-dnd-bypass", "bypassesDnd": true },
    { "name": "morning-digest", "channel": "email-0800-batch", "bypassesDnd": false }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/latency-14d.json
{
  "windowDays": 14,
  "snapshotDate": "2026-08-25",
  "userNoteSaveLimitMs": 1000,
  "copiedBlogThresholdMs": 500,
  "normalObservedSummary": {
    "p50Ms": 15.2,
    "p95Ms": 21.7,
    "p99Ms": 989.4
  },
  "cleanHourlyP99Ms": [
    890, 912, 945, 970, 985, 989.4, 995, 1010,
    920, 960, 1020, 1045, 988, 975, 992, 1030,
    940, 980, 1060, 1110, 1005, 990, 965, 1085,
    955, 1015, 1140, 1185, 998, 982, 1040, 1210,
    972, 1050, 1190, 1245, 1012, 994, 1075, 1310
  ],
  "taintedHourlyP99Ms": [
    1850, 1920, 2010, 2140, 2190, 2230, 2280, 2310,
    1900, 1980, 2080, 2150, 2210, 2260, 2340, 2400
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/resource-trends.json
{
  "containerMemoryLimitMb": 512,
  "memoryHorizonSec": 14400,
  "diskHorizonSec": 86400,
  "healthySawtoothRssMb": [
    { "tSec": 0, "value": 280 },
    { "tSec": 300, "value": 325 },
    { "tSec": 600, "value": 368 },
    { "tSec": 900, "value": 285 },
    { "tSec": 1200, "value": 330 },
    { "tSec": 1500, "value": 372 },
    { "tSec": 1800, "value": 282 },
    { "tSec": 2100, "value": 328 },
    { "tSec": 2400, "value": 370 },
    { "tSec": 2700, "value": 284 },
    { "tSec": 3000, "value": 326 },
    { "tSec": 3300, "value": 369 },
    { "tSec": 3600, "value": 283 }
  ],
  "leakingRssMb": [
    { "tSec": 0, "value": 240 },
    { "tSec": 300, "value": 247 },
    { "tSec": 600, "value": 254 },
    { "tSec": 900, "value": 261 },
    { "tSec": 1200, "value": 268 },
    { "tSec": 1500, "value": 275 },
    { "tSec": 1800, "value": 282 },
    { "tSec": 2100, "value": 289 },
    { "tSec": 2400, "value": 296 },
    { "tSec": 2700, "value": 303 },
    { "tSec": 3000, "value": 310 },
    { "tSec": 3300, "value": 317 },
    { "tSec": 3600, "value": 324 }
  ],
  "vpsDiskAvailGb": [
    { "tSec": 0, "value": 7.2 },
    { "tSec": 3600, "value": 6.3 },
    { "tSec": 7200, "value": 5.4 },
    { "tSec": 10800, "value": 4.5 },
    { "tSec": 14400, "value": 3.6 },
    { "tSec": 18000, "value": 2.7 },
    { "tSec": 21600, "value": 1.8 }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/traffic-windows.json
{
  "percentageTrapCases": [
    {
      "id": "night_4am",
      "label": "04:00 AM quiet traffic (0.5 rps)",
      "err5xxCount": 2,
      "totalCount": 150,
      "windowSec": 300
    },
    {
      "id": "peak_noon",
      "label": "12:00 PM peak traffic (500 rps)",
      "err5xxCount": 1800,
      "totalCount": 150000,
      "windowSec": 300
    },
    {
      "id": "moderate_low_ratio",
      "label": "Evening traffic (25 rps, 0.6% error)",
      "err5xxCount": 45,
      "totalCount": 7500,
      "windowSec": 300
    }
  ],
  "sliRouteStats": [
    { "route": "/api/v1/bookings", "total": 14000, "err5xx": 90 },
    { "route": "/api/v1/equipment-loans", "total": 8000, "err5xx": 60 },
    { "route": "/api/v1/notes", "total": 8000, "err5xx": 30 },
    { "route": "/health", "total": 5760, "err5xx": 0 },
    { "route": "/health/ready", "total": 5760, "err5xx": 0 },
    { "route": "/metrics", "total": 5760, "err5xx": 0 }
  ],
  "burnRateCases": [
    {
      "id": "deploy_blip_30s",
      "label": "30-second deploy blip",
      "slo": 0.999,
      "rate5m": 0.02,
      "rate1h": 0.002,
      "rate30m": 0.004,
      "rate6h": 0.0005,
      "rate3d": 0.0002
    },
    {
      "id": "total_outage_5m",
      "label": "Total outage (5m elapsed)",
      "slo": 0.999,
      "rate5m": 1.0,
      "rate1h": 0.0833,
      "rate30m": 0.1667,
      "rate6h": 0.0139,
      "rate3d": 0.0012
    },
    {
      "id": "slow_bleed_6h",
      "label": "Partial DB timeouts (6h sustained)",
      "slo": 0.999,
      "rate5m": 0.0075,
      "rate1h": 0.0075,
      "rate30m": 0.0075,
      "rate6h": 0.0075,
      "rate3d": 0.0009
    },
    {
      "id": "quiet_trickle_3d",
      "label": "Quiet error trickle (3d sustained)",
      "slo": 0.999,
      "rate5m": 0.0015,
      "rate1h": 0.0015,
      "rate30m": 0.0015,
      "rate6h": 0.0015,
      "rate3d": 0.0015
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/monthly-alert-log.json
{
  "month": "2026-09",
  "firings": [
    { "alert": "CpuHigh80", "fired": 9, "actionTaken": 0, "cause": "cause_not_symptom" },
    { "alert": "LatencyP99Over500ms", "fired": 7, "actionTaken": 0, "cause": "threshold_too_tight" },
    { "alert": "NightlyBackupSlow", "fired": 5, "actionTaken": 0, "cause": "predictable_schedule" },
    { "alert": "DbPoolOver70Pct", "fired": 2, "actionTaken": 0, "cause": "cause_not_symptom" },
    { "alert": "ErrorBudgetBurningFast", "fired": 4, "actionTaken": 3, "cause": "user_symptom" },
    { "alert": "SiteUnreachable", "fired": 1, "actionTaken": 1, "cause": "user_symptom" },
    { "alert": "PostgresUnreachable", "fired": 1, "actionTaken": 1, "cause": "critical_dep" }
  ],
  "missedIncidents": [
    {
      "id": "INC-2026-0912",
      "date": "2026-09-12",
      "detectedBy": "user",
      "occurredAt": "02:14",
      "noticedAt": "09:30",
      "summary": "nginx misroute dropped traffic to zero; Slack alert sat unread until 09:30",
      "proposedAlert": {
        "name": "SiteUnreachable",
        "userImpacted": true,
        "gettingWorse": true,
        "actionableNow": true,
        "wakeAt3am": true
      }
    }
  ],
  "outageStormAlerts": [
    {
      "labels": { "alertname": "SiteUnreachable", "severity": "page", "service": "labflow", "route": "external" },
      "annotations": {
        "summary": "LabFlow unreachable from 2 external probe regions for 5m",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "labels": { "alertname": "ErrorBudgetBurningFast", "severity": "page", "service": "labflow", "route": "all" },
      "annotations": {
        "summary": "5xx burn rate 14.4x - 2% monthly budget in 1h",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "labels": { "alertname": "PostgresUnreachable", "severity": "page", "service": "labflow", "route": "db" },
      "annotations": {
        "summary": "Backend cannot reach PostgreSQL for 5m",
        "dashboard": "https://grafana.labflow.local/d/db-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down",
        "query": "{container=&#92;"labflow_postgres&#92;", level=&#92;"error&#92;"}"
      }
    },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/bookings" }, "annotations": { "summary": "High latency on bookings" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/equipment-loans" }, "annotations": { "summary": "High latency on loans" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/notes" }, "annotations": { "summary": "High latency on notes" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/courses" }, "annotations": { "summary": "High latency on courses" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/rooms" }, "annotations": { "summary": "High latency on rooms" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/auth/me" }, "annotations": { "summary": "High latency on auth" } },
    { "labels": { "alertname": "DbPoolWaitHigh", "severity": "page", "service": "labflow", "route": "db" }, "annotations": { "summary": "Prisma pool wait elevated" } },
    { "labels": { "alertname": "EventLoopLagHigh", "severity": "page", "service": "labflow", "route": "runtime" }, "annotations": { "summary": "Event loop lag elevated" } }
  ],
  "multiRouteGroupBatch": [
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/bookings" }, "annotations": { "summary": "Slow /bookings" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/equipment-loans" }, "annotations": { "summary": "Slow /equipment-loans" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/notes" }, "annotations": { "summary": "Slow /notes" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/courses" }, "annotations": { "summary": "Slow /courses" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/rooms" }, "annotations": { "summary": "Slow /rooms" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/auth/me" }, "annotations": { "summary": "Slow /auth/me" } }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/lib/alert-kit.mjs
// lib/alert-kit.mjs — Lab 9 starter toolkit (has intentional BUGs &amp; TODOs for Tasks 1–4)

/**
 * TASK 1A: Classify an alert candidate into 'page' | 'ticket' | 'dashboard'
 * using the 4 questions from Lesson 9.1.
 *
 * BUG: starter code pages on ANY condition where userImpacted or gettingWorse is true.
 */
export function classifyAlertTier({
  userImpacted,
  gettingWorse,
  actionableNow,
  wakeAt3am,
  realIssueLater = false,
}) {
  // TODO (Task 1A):
  // - Return 'page' ONLY if ALL 4 are true: userImpacted &amp;&amp; gettingWorse &amp;&amp; actionableNow &amp;&amp; wakeAt3am.
  // - Otherwise return 'ticket' if realIssueLater || (userImpacted &amp;&amp; !gettingWorse) || (actionableNow &amp;&amp; !wakeAt3am).
  // - Otherwise return 'dashboard'.
  if (userImpacted || gettingWorse) return 'page';
  return 'dashboard';
}

/**
 * TASK 1B: Audit LabFlow alert rules against Lesson 9.1 contract.
 *
 * BUG: starter code skips all checks and always says ok: true.
 */
export function auditAlertRules(config) {
  const rules = config.rules || [];
  const pageRules = rules.filter((r) =&gt; r.severity === 'page');
  const violations = [];

  // TODO (Task 1B):
  // 1. Check pageRules.length &gt;= 1 &amp;&amp; pageRules.length &lt;= 3 (violation: 'TOO_MANY_PAGES_FOR_SOLO').
  // 2. Check the 3 core page rules exist with severity === 'page':
  //    'SiteUnreachable', 'ErrorBudgetBurningFast', 'PostgresUnreachable'
  //    (violation: 'MISSING_CORE_PAGE:&lt;name&gt;').
  // 3. No page rule may have category === 'cause' (violation: 'CAUSE_RULE_AS_PAGE:&lt;alert&gt;').
  // 4. A zero-traffic guard rule named 'TrafficStopped' must exist with for_minutes &gt;= 5,
  //    expr checking http_requests_total dropping to zero ('== 0' or '&lt; 0.01'), AND excluding
  //    /health* and /metrics (e.g. route!~"/health.*|/metrics") so 15s probes don't mask a blackout
  //    (violation: 'MISSING_ZERO_TRAFFIC_GUARD').
  // 5. Every page rule must have for_minutes &gt;= 5 || usesMultiWindow === true
  //    (violation: 'MISSING_FOR_DURATION:&lt;alert&gt;').
  // 6. Every page rule must have non-empty annotations: summary, dashboard, runbook, query
  //    (violation: 'MISSING_ANNOTATION:&lt;alert&gt;:&lt;field&gt;').

  return {
    ok: violations.length === 0,
    pageCount: pageRules.length,
    violations,
  };
}

/**
 * TASK 1C: Audit active silences — catch permanent "just for tonight" silences (Lesson 9.1 trap).
 *
 * BUG: starter code allows null expiresAt and empty fixNote.
 */
export function auditSilences(silences, maxDurationHours = 168) {
  const violations = [];

  // TODO (Task 1C):
  // For each silence s:
  // - If !s.expiresAt -&gt; push &#96;PERMANENT_SILENCE:&#36;{s.id}&#96;
  // - Else parse createdAt and expiresAt; if invalid or durationHours &lt;= 0 or durationHours &gt; maxDurationHours
  //   -&gt; push &#96;SILENCE_DURATION_INVALID:&#36;{s.id}&#96;
  // - If !s.reason || !s.reason.trim() -&gt; push &#96;MISSING_SILENCE_REASON:&#36;{s.id}&#96;
  // - If !s.fixNote || !s.fixNote.trim() -&gt; push &#96;MISSING_SILENCE_FIX_NOTE:&#36;{s.id}&#96;

  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * TASK 2A: Derive a latency threshold from 14-day historical hourly p99 values (Method 1)
 * AND catch the Lesson 9.2 tainted-baseline trap.
 *
 * BUG: starter code returns the copied blog threshold (500ms) unconditionally.
 */
export function deriveBaselineThreshold(hourlyP99Ms, multiplier = 1.5, userLimitMs = null) {
  // TODO (Task 2A):
  // 1. Sort a copy of hourlyP99Ms ascending.
  // 2. Compute medianMs (middle element or avg of 2 middle elements) and worstNormalMs (max / p99).
  // 3. Compute derivedMs = Math.round(worstNormalMs * multiplier).
  // 4. Tainted-baseline check: if userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs,
  //    set taintedBaseline = true, recommendedThresholdMs = userLimitMs, method = 'user-requirement-fallback'.
  //    Otherwise taintedBaseline = false, recommendedThresholdMs = derivedMs, method = 'data-baseline'.
  // 5. Return { medianMs, worstNormalMs, derivedMs, taintedBaseline, recommendedThresholdMs, method, provenance }.
  return {
    medianMs: 0,
    worstNormalMs: 0,
    derivedMs: 500,
    taintedBaseline: false,
    recommendedThresholdMs: 500,
    method: 'copied-blog',
    provenance: 'copied from blog post',
  };
}

/**
 * TASK 2B: Evaluate headroom against a hard user-facing latency requirement (Method 2).
 *
 * BUG: starter code returns zeros.
 */
export function evaluateUserLimit(observedP99Ms, userLimitMs) {
  // TODO (Task 2B):
  // headroomMs = Number((userLimitMs - observedP99Ms).toFixed(1))
  // headroomPct = Number(((headroomMs / userLimitMs) * 100).toFixed(2))
  // atRisk = headroomPct &lt; 10
  return {
    observedP99Ms,
    userLimitMs,
    headroomMs: 0,
    headroomPct: 0,
    atRisk: false,
  };
}

/**
 * TASK 2C: Rate-of-change prediction using Ordinary Least Squares linear regression,
 * matching Prometheus predict_linear(v[range], horizonSec) (Method 3).
 *
 * BUG: starter code just returns the last sample value with slope 0 (cannot predict walls).
 */
export function predictLinear(samples, horizonSec) {
  // TODO (Task 2C):
  // Implement OLS linear regression over samples = [{ tSec, value }, ...]:
  //   meanT = avg(tSec), meanY = avg(value)
  //   slopePerSec = sum((t - meanT)*(y - meanY)) / sum((t - meanT)^2)
  //   projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT)
  // Return { slopePerSec (6 decimals), slopePerHour (2 decimals), projectedValue (2 decimals) }.
  const last = samples[samples.length - 1];
  return {
    slopePerSec: 0,
    slopePerHour: 0,
    projectedValue: last ? last.value : 0,
  };
}

/**
 * TASK 2D: Defeat the percentage trap by requiring BOTH a ratio AND a minimum absolute error rate.
 *
 * BUG: starter code checks ratio &gt; minRatio alone (pages at 4 AM on 2 stray errors!).
 */
export function evaluateDualErrorGuard({
  err5xxCount,
  totalCount,
  windowSec,
  minRatio = 0.01,
  minErrRatePerSec = 0.1,
}) {
  const ratio = totalCount &gt; 0 ? err5xxCount / totalCount : 0;
  const errRatePerSec = windowSec &gt; 0 ? err5xxCount / windowSec : 0;
  // TODO (Task 2D): require BOTH ratio &gt; minRatio AND errRatePerSec &gt; minErrRatePerSec.
  return {
    ratio: Number(ratio.toFixed(4)),
    errRatePerSec: Number(errRatePerSec.toFixed(4)),
    errPerMin: Number((errRatePerSec * 60).toFixed(2)),
    shouldAlert: ratio &gt; minRatio,
  };
}

/**
 * TASK 3A: Compute 30-day SLO error budget and VPS operational feasibility (Lesson 9.3).
 *
 * BUG: starter code uses 24 days and ignores rollback feasibility.
 */
export function computeSloBudget(slo, windowDays = 30) {
  // TODO (Task 3A):
  // - totalMin = windowDays * 24 * 60
  // - budgetRatio = Number((1 - slo).toFixed(6))
  // - budgetMinutes30d = Number((totalMin * (1 - slo)).toFixed(2))
  // - budgetMinutes1d = Number((24 * 60 * (1 - slo)).toFixed(2))
  // - budgetSeconds1h = Number((3600 * (1 - slo)).toFixed(2))
  // - singleRollbackSharePct = Number(((10 / budgetMinutes30d) * 100).toFixed(1))
  // - achievableOnSingleManualVps = budgetMinutes30d &gt;= 20
  return {
    slo,
    budgetRatio: 0,
    budgetMinutes30d: 0,
    budgetMinutes1d: 0,
    budgetSeconds1h: 0,
    singleRollbackSharePct: 0,
    achievableOnSingleManualVps: true,
  };
}

/**
 * TASK 3B: Compute an honest availability SLI excluding /health, /health/*, and /metrics.
 *
 * BUG: starter code includes all probe and scrape routes, inflating SLI.
 */
export function computeHonestSli(routeStats) {
  let allTotal = 0;
  let allErr = 0;
  for (const r of routeStats) {
    allTotal += r.total;
    allErr += r.err5xx;
  }
  const naiveSli = allTotal &gt; 0 ? Number(((allTotal - allErr) / allTotal).toFixed(6)) : 1;

  // TODO (Task 3B):
  // Exclude routes matching /^&#92;/(health($|&#92;/)|metrics$)/.
  // Compute userRequests, userErrors, excludedRequests, and honestSli = (userRequests - userErrors) / userRequests.
  return {
    naiveSli,
    honestSli: naiveSli,
    userRequests: allTotal,
    userErrors: allErr,
    excludedRequests: 0,
  };
}

/**
 * TASK 3C: Multi-window burn-rate alerting (Lesson 9.3).
 *
 * BUG: starter code only checks the 5m short window, so 30s blips page and 3d slow burns are missed.
 */
export function evaluateMultiWindowBurnRate({ slo, rate5m, rate1h, rate30m, rate6h, rate3d }) {
  const budget = 1 - slo;
  // TODO (Task 3C):
  // 1. Fast burn (1h + 5m): rate1h &gt; 14.4 * budget &amp;&amp; rate5m &gt; 14.4 * budget
  //    -&gt; { severity: 'page', alert: 'ErrorBudgetBurningFast', window: '1h+5m', burnRate: Number((rate1h / budget).toFixed(1)) }
  // 2. Medium-fast burn (6h + 30m): rate6h &gt; 6 * budget &amp;&amp; rate30m &gt; 6 * budget
  //    -&gt; { severity: 'page', alert: 'ErrorBudgetBurningFast', window: '6h+30m', burnRate: Number((rate6h / budget).toFixed(1)) }
  // 3. Slow burn (3d): rate3d &gt; 1 * budget
  //    -&gt; { severity: 'ticket', alert: 'ErrorBudgetBurningSlowly', window: '3d', burnRate: Number((rate3d / budget).toFixed(1)) }
  // 4. Otherwise -&gt; { severity: 'none', alert: null, window: null, burnRate: Number((rate1h / budget).toFixed(1)) }
  if (rate5m &gt; 14.4 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '5m-only',
      burnRate: Number((rate5m / budget).toFixed(1)),
    };
  }
  return { severity: 'none', alert: null, window: null, burnRate: 0 };
}

/**
 * TASK 3D: Error-budget decision policy &amp; honest rolling-window recovery date (Lesson 9.3 trap).
 *
 * BUG: starter code always ships and never computes recoveryDateIso.
 */
export function decideBudgetPolicy({
  incidentDateIso,
  minutesBurned,
  monthlyBudgetMin,
  windowDays = 30,
}) {
  // TODO (Task 3D):
  // - remainingMin = Number(Math.max(0, monthlyBudgetMin - minutesBurned).toFixed(2))
  // - remainingPct = Number(((remainingMin / monthlyBudgetMin) * 100).toFixed(1))
  // - decision:
  //     if minutesBurned === 0 -&gt; 'review-slo-or-ship-faster'
  //     else if remainingPct &lt;= 15 -&gt; 'freeze-deploys'
  //     else -&gt; 'ship-features'
  // - recoveryDateIso: add windowDays UTC days to incidentDateIso (YYYY-MM-DD) when incidentDateIso is given, else null.
  return {
    remainingMin: monthlyBudgetMin,
    remainingPct: 100,
    decision: 'ship-features',
    recoveryDateIso: null,
  };
}

/**
 * TASK 4A: 10-minute monthly alert review &amp; actionable ratio (Lesson 9.4).
 *
 * BUG: starter code recommends silencing noisy alerts and does not compute actionable ratio properly.
 */
export function runMonthlyAlertReview(firings, missedIncidents) {
  // TODO (Task 4A):
  // - totalFirings = sum(f.fired), totalActions = sum(f.actionTaken)
  // - actionableRatio = totalFirings &gt; 0 ? Number((totalActions / totalFirings).toFixed(4)) : 1
  // - healthStatus: &gt; 0.70 -&gt; 'healthy', &gt;= 0.30 -&gt; 'decaying', else 'dead'
  // - rulesToDeleteOrDemote: array of { alert, fired, action: 'delete-or-demote' } for rules with fired &gt; 0 &amp;&amp; actionTaken === 0
  // - kept = firings.filter((f) =&gt; f.actionTaken &gt; 0)
  // - projectedRatioAfterCleanup = keptTotal &gt; 0 ? Number((keptActions / keptTotal).toFixed(4)) : 1
  // - approvedNewAlerts: names of missedIncidents whose proposedAlert classifies as 'page' via classifyAlertTier()
  return {
    totalFirings: 0,
    totalActions: 0,
    actionableRatio: 0,
    healthStatus: 'dead',
    rulesToDeleteOrDemote: [],
    projectedRatioAfterCleanup: 0,
    approvedNewAlerts: [],
  };
}

/**
 * TASK 4B-1: Audit Alertmanager routing config for a 1-person team (Lesson 9.4).
 *
 * BUG: starter code never checks Slack-as-pager or missing inhibit_rules.
 */
export function auditAlertmanagerConfig(amConfig) {
  const violations = [];
  // TODO (Task 4B-1):
  // 1. Default route.receiver must be 'morning-digest' (violation: 'DEFAULT_RECEIVER_NOT_QUIET').
  // 2. Route with matchers.severity === 'page' must route to a receiver with bypassesDnd === true (not 'slack')
  //    (violation: 'PAGE_NOT_BYPASSING_DND').
  // 3. route.group_by must include 'alertname' AND 'severity' (violation: 'MISSING_GROUP_BY').
  // 4. route.group_wait_sec &gt;= 15 and route.repeat_interval_sec &gt;= 3600 (violation: 'TIMING_TOO_NOISY').
  // 5. inhibit_rules must contain a rule where source_matchers.alertname === 'SiteUnreachable',
  //    target_matchers.severity === 'page', and equal includes 'service'
  //    (violation: 'MISSING_SITE_UNREACHABLE_INHIBIT').
  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * TASK 4B-2: Simulate Alertmanager inhibition, grouping, and routing.
 *
 * BUG: starter code ignores inhibit_rules and group_by, sending every single alert separately.
 */
export function processAlertBatch(firingAlerts, amConfig) {
  // TODO (Task 4B-2):
  // 1. Apply amConfig.inhibit_rules:
  //    An alert &#96;target&#96; is inhibited if there exists a &#96;source&#96; alert matching rule.source_matchers,
  //    &#96;target&#96; matches rule.target_matchers, &#96;target&#96; does NOT itself match rule.source_matchers,
  //    and for every label key k in rule.equal, source.labels[k] === target.labels[k].
  // 2. Group remaining alerts using amConfig.route.group_by:
  //    - If group_by is empty, each alert gets its own unique group key (&#96;ungrouped-&#36;{idx}&#96;).
  //    - Otherwise join values of each key in group_by with '|'.
  // 3. Route each group by checking amConfig.route.routes (first route whose matchers all match group's first alert),
  //    falling back to amConfig.route.receiver.
  // Return { totalInput, inhibitedCount, notificationCount, notifications }.
  const notifications = firingAlerts.map((a, idx) =&gt; ({
    receiver: amConfig.route.receiver,
    groupKey: 'ungrouped-' + idx,
    alertname: a.labels.alertname,
    severity: a.labels.severity,
    itemCount: 1,
    alerts: [a],
  }));

  return {
    totalInput: firingAlerts.length,
    inhibitedCount: 0,
    notificationCount: notifications.length,
    notifications,
  };
}

/**
 * TASK 4C: Recommend one of the 4 engineering fixes instead of paging a solo maintainer (Lesson 9.4).
 *
 * BUG: starter code pages for everything.
 */
export function recommendEngineeringFix(conditionType) {
  // TODO (Task 4C):
  // - 'transient_upstream_llm' -&gt; { strategy: 'RETRY', targetTier: 'dashboard', note: '...' }
  // - 'redis_unavailable' -&gt; { strategy: 'DEGRADE', targetTier: 'ticket', note: '...' }
  // - 'traffic_overload' -&gt; { strategy: 'SHED', targetTier: 'ticket', note: '...' }
  // - 'background_embedding_failed' -&gt; { strategy: 'QUEUE', targetTier: 'ticket', note: '...' }
  return { strategy: 'PAGE', targetTier: 'page', note: 'Wake solo developer at 3 AM' };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/phieu-canh-bao-slo.md
# Phiếu vận hành Cảnh báo &amp; SLO — LabFlow (Chương 9)

Điền ngắn gọn, cụ thể bằng thông số thật của LabFlow ở từng mục (thay mọi dòng &#96;TODO&#96;). Mục 1 đã được điền sẵn làm mẫu về độ sâu — hãy tự hoàn thiện các mục 2–8 theo cùng mức cụ thể (chạy &#96;node 05-ops-audit.mjs&#96; để kiểm 8/8 mục, lưu ý 8/8 chỉ là điều kiện cần).

## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1) — MẪU ĐÃ ĐIỀN SẴN
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).

## 2. Cảnh báo mất lưu lượng, hợp đồng annotation &amp; bẫy tắt tiếng (Bài 9.1)
- Biểu thức cảnh báo khi lưu lượng về 0 (&#96;TrafficStopped&#96;) và vì sao cần &#96;for: 5m&#96;: TODO
- Bốn trường annotation bắt buộc trên mọi &#96;page&#96; lúc 3 giờ sáng: TODO
- Quy định chống bẫy "tắt tiếng chỉ đêm nay thôi" (silence): TODO

## 3. Ba cách suy ra ngưỡng &amp; bẫy cửa sổ nhiễm bẩn (Bài 9.2)
- Cách 1 (từ dữ liệu 14 ngày): phép tính từ đỉnh bình thường &#96;1310ms&#96; × &#96;1,5&#96; và khi nào dữ liệu lịch sử bị nhiễm bẩn phải chuyển sang Cách 2: TODO
- Cách 2 (từ người dùng): cam kết lưu ghi chú dưới bao nhiêu giây và khoảng dư so với &#96;p99 = 989,4ms&#96;: TODO
- Cách 3 (tốc độ đổi &#96;predict_linear&#96;): dùng cho bộ nhớ RSS (răng cưa vs rò rỉ tới &#96;512 MB&#96;) và đĩa VPS (sự cố 18/08/2026 còn &#96;1,8 GB&#96;): TODO

## 4. Phá bẫy phần trăm bằng hai con số &amp; lịch rà soát ngưỡng (Bài 9.2)
- Vì sao &#96;error_rate &gt; 1%&#96; sai ở 0,5 rps (4 giờ sáng) và công thức hai điều kiện (tỉ lệ + số đếm &#96;0,1 lỗi/giây&#96; = 6 lỗi/phút): TODO
- Hai câu hỏi trong buổi rà soát ngưỡng hằng quý: TODO

## 5. SLO, ngân sách lỗi &amp; SLI trung thực của LabFlow (Bài 9.3)
- Chọn SLO cho LabFlow trên một VPS deploy thủ công (&#96;99,5%&#96; hay &#96;99,9%&#96;), số phút ngân sách/30 ngày, và vì sao KHÔNG chọn &#96;99,99%&#96; (4 phút): TODO
- Công thức SLI khả dụng trung thực — phải loại trừ route nào và vì sao (con số 5.760 req/ngày): TODO

## 6. Tốc độ đốt đa cửa sổ &amp; quyết định đóng băng trung thực (Bài 9.3)
- Ba ngưỡng tốc độ đốt chuẩn Google SRE ở SLO &#96;99,9%&#96; (&#96;14,4×&#96; 1h+5m, &#96;6×&#96; 6h+30m, &#96;1×&#96; 3d) và vai trò của cửa sổ ngắn vs cửa sổ dài: TODO
- Quy tắc hành động khi ngân sách còn nhiều / gần cạn / luôn còn nguyên, và cách ghi ngày gỡ đóng băng trên cửa sổ trượt 30 ngày: TODO

## 7. Chữa mệt mỏi vì cảnh báo: gom nhóm, ức chế &amp; trực ca 1 người (Bài 9.4)
- Ba mốc tỉ lệ hành động được (&#96;&gt;70%&#96;, &#96;30–70%&#96;, &#96;&lt;30%&#96;) và 4 nguyên nhân gây mệt mỏi: TODO
- Cấu hình Alertmanager (&#96;group_by&#96;, &#96;group_wait&#96;, &#96;repeat_interval&#96;, &#96;inhibit_rules&#96; từ &#96;SiteUnreachable&#96;): TODO
- Định tuyến đội 1 người (&#96;morning-digest&#96; mặc định, &#96;phone&#96; xuyên Không làm phiền cho 3 &#96;page&#96;, và vì sao Slack KHÔNG phải máy nhắn tin): TODO

## 8. Bốn cách chữa kỹ thuật thay vì gọi dậy &amp; buổi rà soát 10 phút hằng tháng (Bài 9.4)
- Bốn hướng chữa kỹ thuật (&#96;RETRY&#96;, &#96;DEGRADE&#96;, &#96;SHED&#96;, &#96;QUEUE&#96;) gắn với từng thành phần của LabFlow: TODO
- Quy trình rà soát 10 phút cuối tháng (xử lý cảnh báo 0 hành động bằng XOÁ/hạ bậc chứ không tắt tiếng, và cách thêm cảnh báo mới từ sự cố bị lọt): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/01-triage-and-contract.mjs
// 01-triage-and-contract.mjs — Task 1 verifier (Lesson 9.1)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyAlertTier, auditAlertRules, auditSilences } from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const rulesConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alert-rules.labflow.json'), 'utf8'),
);

console.log('=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===');

// 1A: 4-question classification matrix
const candidates = [
  {
    name: 'CpuHigh80',
    input: { userImpacted: false, gettingWorse: false, actionableNow: false, wakeAt3am: false },
    expected: 'dashboard',
  },
  {
    name: 'CertExpiresIn14d',
    input: { userImpacted: false, gettingWorse: false, actionableNow: true, wakeAt3am: false, realIssueLater: true },
    expected: 'ticket',
  },
  {
    name: 'StableElevated5xx',
    input: { userImpacted: true, gettingWorse: false, actionableNow: true, wakeAt3am: false },
    expected: 'ticket',
  },
  {
    name: 'SiteUnreachable2Regions',
    input: { userImpacted: true, gettingWorse: true, actionableNow: true, wakeAt3am: true },
    expected: 'page',
  },
  {
    name: 'PostgresUnreachable',
    input: { userImpacted: true, gettingWorse: true, actionableNow: true, wakeAt3am: true },
    expected: 'page',
  },
];

let tierPass = true;
for (const c of candidates) {
  const actual = classifyAlertTier(c.input);
  const ok = actual === c.expected;
  if (!ok) tierPass = false;
  console.log(
    &#96;1A TRIAGE | &#36;{c.name.padEnd(24)} -&gt; got=&#36;{actual.padEnd(9)} expected=&#36;{c.expected.padEnd(9)} &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 1B: Rules config audit
const ruleAudit = auditAlertRules(rulesConfig);
console.log(
  &#96;1B RULES  | total=&#36;{rulesConfig.rules.length} pageCount=&#36;{ruleAudit.pageCount} violations=&#36;{ruleAudit.violations.length} -&gt; &#36;{ruleAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of ruleAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

// Also verify auditAlertRules itself catches broken rules (anti-hardcoding test)
const syntheticBroken = {
  service: 'labflow',
  rules: [
    { alert: 'CpuHigh80', category: 'cause', expr: 'cpu &gt; 0.8', for_minutes: 0, usesMultiWindow: false, severity: 'page', annotations: { summary: 'cpu' } },
  ],
};
const catchesBrokenRules = auditAlertRules(syntheticBroken).violations.length &gt;= 4;
console.log(&#96;1B GUARD  | auditAlertRules catches synthetic broken config -&gt; &#36;{catchesBrokenRules ? 'OK' : 'FAIL'}&#96;);

// 1C: Silence audit
const silenceAudit = auditSilences(rulesConfig.silences || []);
console.log(
  &#96;1C SILENCE| count=&#36;{(rulesConfig.silences || []).length} violations=&#36;{silenceAudit.violations.length} -&gt; &#36;{silenceAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of silenceAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

const catchesPermSilence =
  auditSilences([{ id: 's-bad', createdAt: '2026-08-10T02:00:00Z', expiresAt: null, reason: '', fixNote: '' }]).violations.length &gt;= 3;
console.log(&#96;1C GUARD  | auditSilences catches permanent silence -&gt; &#36;{catchesPermSilence ? 'OK' : 'FAIL'}&#96;);

const passed = tierPass &amp;&amp; ruleAudit.ok &amp;&amp; catchesBrokenRules &amp;&amp; silenceAudit.ok &amp;&amp; catchesPermSilence;
console.log(&#96;TASK 1 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/02-derived-thresholds.mjs
// 02-derived-thresholds.mjs — Task 2 verifier (Lesson 9.2)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  deriveBaselineThreshold,
  evaluateUserLimit,
  predictLinear,
  evaluateDualErrorGuard,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const latData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/latency-14d.json'), 'utf8'));
const resData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/resource-trends.json'), 'utf8'));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

console.log('=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===');

// 2A: Copied blog 500ms vs clean 14d baseline vs tainted 14d baseline
const copiedFalseFires = latData.cleanHourlyP99Ms.filter((x) =&gt; x &gt; latData.copiedBlogThresholdMs).length;
console.log(
  &#96;2A COPIED | blogThreshold=&#36;{latData.copiedBlogThresholdMs}ms fires on &#36;{copiedFalseFires}/&#36;{latData.cleanHourlyP99Ms.length} normal hours (100% false-fire)&#96;,
);

const clean = deriveBaselineThreshold(latData.cleanHourlyP99Ms, 1.5, latData.userNoteSaveLimitMs);
const cleanOk =
  clean.worstNormalMs === 1310 &amp;&amp;
  clean.derivedMs === 1965 &amp;&amp;
  clean.taintedBaseline === false &amp;&amp;
  clean.recommendedThresholdMs === 1965 &amp;&amp;
  clean.method === 'data-baseline' &amp;&amp;
  typeof clean.provenance === 'string' &amp;&amp;
  clean.provenance.includes('1310');
console.log(
  &#96;2A CLEAN  | median=&#36;{clean.medianMs}ms worst=&#36;{clean.worstNormalMs}ms derived=&#36;{clean.derivedMs}ms tainted=&#36;{clean.taintedBaseline} rec=&#36;{clean.recommendedThresholdMs}ms -&gt; &#36;{cleanOk ? 'OK' : 'FAIL'}&#96;,
);

const tainted = deriveBaselineThreshold(latData.taintedHourlyP99Ms, 1.5, latData.userNoteSaveLimitMs);
const taintedOk =
  tainted.worstNormalMs === 2400 &amp;&amp;
  tainted.taintedBaseline === true &amp;&amp;
  tainted.recommendedThresholdMs === 1000 &amp;&amp;
  tainted.method === 'user-requirement-fallback';
console.log(
  &#96;2A TAINTED| median=&#36;{tainted.medianMs}ms worst=&#36;{tainted.worstNormalMs}ms tainted=&#36;{tainted.taintedBaseline} rec=&#36;{tainted.recommendedThresholdMs}ms method=&#36;{tainted.method} -&gt; &#36;{taintedOk ? 'OK' : 'FAIL'}&#96;,
);

// 2B: User requirement (&lt; 1s note save vs observed p99 989.4ms)
const userEval = evaluateUserLimit(latData.normalObservedSummary.p99Ms, latData.userNoteSaveLimitMs);
const userOk = userEval.headroomMs === 10.6 &amp;&amp; userEval.headroomPct === 1.06 &amp;&amp; userEval.atRisk === true;
console.log(
  &#96;2B USER   | observedP99=&#36;{userEval.observedP99Ms}ms limit=&#36;{userEval.userLimitMs}ms headroom=&#36;{userEval.headroomMs}ms (&#36;{userEval.headroomPct}%) atRisk=&#36;{userEval.atRisk} -&gt; &#36;{userOk ? 'OK' : 'FAIL'}&#96;,
);

// 2C: Rate-of-change predictLinear (healthy sawtooth vs real leak vs VPS disk 18/08/2026)
const saw = predictLinear(resData.healthySawtoothRssMb, resData.memoryHorizonSec);
const sawAlerts = saw.projectedValue &gt; resData.containerMemoryLimitMb;
const naiveSawFires = resData.healthySawtoothRssMb.filter((p) =&gt; p.value &gt; 350).length;
const sawOk = !sawAlerts &amp;&amp; Math.abs(saw.slopePerHour) &lt; 10 &amp;&amp; saw.projectedValue &lt; 400;
console.log(
  &#96;2C SAWTOOTH| slope=&#36;{saw.slopePerHour}MB/h proj4h=&#36;{saw.projectedValue}MB limit=&#36;{resData.containerMemoryLimitMb}MB alert=&#36;{sawAlerts} (naive&gt;350MB fired &#36;{naiveSawFires}x) -&gt; &#36;{sawOk ? 'OK' : 'FAIL'}&#96;,
);

const leak = predictLinear(resData.leakingRssMb, resData.memoryHorizonSec);
const leakAlerts = leak.projectedValue &gt; resData.containerMemoryLimitMb;
const leakOk = leakAlerts &amp;&amp; leak.slopePerHour === 84 &amp;&amp; leak.projectedValue === 660;
console.log(
  &#96;2C LEAK   | slope=&#36;{leak.slopePerHour}MB/h proj4h=&#36;{leak.projectedValue}MB limit=&#36;{resData.containerMemoryLimitMb}MB alert=&#36;{leakAlerts} -&gt; &#36;{leakOk ? 'OK' : 'FAIL'}&#96;,
);

const disk = predictLinear(resData.vpsDiskAvailGb, resData.diskHorizonSec);
const diskAlerts = disk.projectedValue &lt;= 0;
const diskOk = diskAlerts &amp;&amp; disk.slopePerHour === -0.9 &amp;&amp; disk.projectedValue === -19.8;
console.log(
  &#96;2C DISK   | slope=&#36;{disk.slopePerHour}GB/h proj24h=&#36;{disk.projectedValue}GB wall=0GB alert=&#36;{diskAlerts} -&gt; &#36;{diskOk ? 'OK' : 'FAIL'}&#96;,
);

// 2D: Percentage trap — dual rate + count guard
const expectedAlerts = { night_4am: false, peak_noon: true, moderate_low_ratio: false };
let dualOk = true;
for (const tc of trafData.percentageTrapCases) {
  const res = evaluateDualErrorGuard(tc);
  const ok = res.shouldAlert === expectedAlerts[tc.id];
  if (!ok) dualOk = false;
  console.log(
    &#96;2D DUAL   | &#36;{tc.id.padEnd(18)} ratio=&#36;{(res.ratio * 100).toFixed(2)}% errRate=&#36;{res.errRatePerSec}/s (&#36;{res.errPerMin}/m) alert=&#36;{res.shouldAlert} expected=&#36;{expectedAlerts[tc.id]} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

const passed = cleanOk &amp;&amp; taintedOk &amp;&amp; userOk &amp;&amp; sawOk &amp;&amp; leakOk &amp;&amp; diskOk &amp;&amp; dualOk;
console.log(&#96;TASK 2 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/03-slo-and-burn-rate.mjs
// 03-slo-and-burn-rate.mjs — Task 3 verifier (Lesson 9.3)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeSloBudget,
  computeHonestSli,
  evaluateMultiWindowBurnRate,
  decideBudgetPolicy,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

console.log('=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===');

// 3A: SLO table (99% to 99.99%)
const targets = [
  { slo: 0.99, exp30d: 432, expAchievable: true },
  { slo: 0.995, exp30d: 216, expAchievable: true },
  { slo: 0.999, exp30d: 43.2, expAchievable: true },
  { slo: 0.9995, exp30d: 21.6, expAchievable: true },
  { slo: 0.9999, exp30d: 4.32, expAchievable: false },
];
let sloTableOk = true;
for (const t of targets) {
  const b = computeSloBudget(t.slo, 30);
  const ok =
    Math.abs(b.budgetMinutes30d - t.exp30d) &lt; 0.05 &amp;&amp;
    b.achievableOnSingleManualVps === t.expAchievable;
  if (!ok) sloTableOk = false;
  console.log(
    &#96;3A SLO    | &#36;{(t.slo * 100).toFixed(2).padStart(6)}% -&gt; 30d=&#36;{String(b.budgetMinutes30d).padStart(6)}m 1d=&#36;{String(b.budgetMinutes1d).padStart(5)}m 1h=&#36;{String(b.budgetSeconds1h).padStart(5)}s rollback10m=&#36;{String(b.singleRollbackSharePct).padStart(5)}% vpsOk=&#36;{b.achievableOnSingleManualVps} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 3B: Honest SLI excluding /health, /health/ready, /metrics
const sli = computeHonestSli(trafData.sliRouteStats);
const sliOk =
  sli.excludedRequests === 17280 &amp;&amp;
  sli.userRequests === 30000 &amp;&amp;
  sli.userErrors === 180 &amp;&amp;
  sli.honestSli === 0.994 &amp;&amp;
  sli.naiveSli &gt; 0.995 &amp;&amp;
  sli.honestSli &lt; 0.995;
console.log(
  &#96;3B SLI    | naive=&#36;{(sli.naiveSli * 100).toFixed(2)}% (hides breach!) honest=&#36;{(sli.honestSli * 100).toFixed(2)}% excluded=&#36;{sli.excludedRequests} userReqs=&#36;{sli.userRequests} userErr=&#36;{sli.userErrors} -&gt; &#36;{sliOk ? 'OK' : 'FAIL'}&#96;,
);

// 3C: Multi-window burn-rate alerts
const expBurn = {
  deploy_blip_30s: { severity: 'none', window: null },
  total_outage_5m: { severity: 'page', window: '1h+5m' },
  slow_bleed_6h: { severity: 'page', window: '6h+30m' },
  quiet_trickle_3d: { severity: 'ticket', window: '3d' },
};
let burnOk = true;
for (const bc of trafData.burnRateCases) {
  const res = evaluateMultiWindowBurnRate(bc);
  const exp = expBurn[bc.id];
  const ok = res.severity === exp.severity &amp;&amp; res.window === exp.window;
  if (!ok) burnOk = false;
  console.log(
    &#96;3C BURN   | &#36;{bc.id.padEnd(18)} -&gt; sev=&#36;{res.severity.padEnd(6)} win=&#36;{String(res.window).padEnd(6)} burn=&#36;{String(res.burnRate).padStart(5)}x alert=&#36;{res.alert || 'none'} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 3D: Error-budget decisions &amp; rolling-window freeze end date (Lesson 9.3 trap)
const dShip = decideBudgetPolicy({ incidentDateIso: '2026-09-03', minutesBurned: 5, monthlyBudgetMin: 43.2 });
const dFreeze = decideBudgetPolicy({ incidentDateIso: '2026-09-03', minutesBurned: 39.2, monthlyBudgetMin: 43.2 });
const dLoose = decideBudgetPolicy({ incidentDateIso: null, minutesBurned: 0, monthlyBudgetMin: 43.2 });

const policyOk =
  dShip.decision === 'ship-features' &amp;&amp;
  dFreeze.decision === 'freeze-deploys' &amp;&amp;
  dFreeze.remainingMin === 4 &amp;&amp;
  dFreeze.recoveryDateIso === '2026-10-03' &amp;&amp;
  dLoose.decision === 'review-slo-or-ship-faster';
console.log(
  &#96;3D POLICY | ship=&#36;{dShip.decision} freeze=&#36;{dFreeze.decision} (rem=&#36;{dFreeze.remainingMin}m recover=&#36;{dFreeze.recoveryDateIso}) untouched=&#36;{dLoose.decision} -&gt; &#36;{policyOk ? 'OK' : 'FAIL'}&#96;,
);

const passed = sloTableOk &amp;&amp; sliOk &amp;&amp; burnOk &amp;&amp; policyOk;
console.log(&#96;TASK 3 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/04-fatigue-and-routing.mjs
// 04-fatigue-and-routing.mjs — Task 4 verifier (Lesson 9.4)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  runMonthlyAlertReview,
  auditAlertmanagerConfig,
  processAlertBatch,
  recommendEngineeringFix,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const logData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/monthly-alert-log.json'), 'utf8'));
const amConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alertmanager.labflow.json'), 'utf8'),
);

console.log('=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===');

// 4A: Monthly 10-minute review &amp; actionable ratio
const review = runMonthlyAlertReview(logData.firings, logData.missedIncidents);
const reviewOk =
  review.totalFirings === 29 &amp;&amp;
  review.totalActions === 5 &amp;&amp;
  Math.abs(review.actionableRatio - 0.1724) &lt; 0.001 &amp;&amp;
  review.healthStatus === 'dead' &amp;&amp;
  review.rulesToDeleteOrDemote.length === 4 &amp;&amp;
  review.rulesToDeleteOrDemote.every((r) =&gt; r.action === 'delete-or-demote') &amp;&amp;
  review.projectedRatioAfterCleanup &gt; 0.7 &amp;&amp;
  review.approvedNewAlerts.includes('SiteUnreachable');
console.log(
  &#96;4A REVIEW | before=&#36;{(review.actionableRatio * 100).toFixed(1)}% (&#36;{review.healthStatus}) remove=&#36;{review.rulesToDeleteOrDemote.length} projectedAfter=&#36;{(review.projectedRatioAfterCleanup * 100).toFixed(1)}% newApproved=[&#36;{review.approvedNewAlerts.join(',')}] -&gt; &#36;{reviewOk ? 'OK' : 'FAIL'}&#96;,
);

// 4B-1: Alertmanager config audit
const amAudit = auditAlertmanagerConfig(amConfig);
console.log(
  &#96;4B CONFIG | default=&#36;{amConfig.route.receiver} group_by=[&#36;{(amConfig.route.group_by || []).join(',')}] inhibit=&#36;{(amConfig.inhibit_rules || []).length} violations=&#36;{amAudit.violations.length} -&gt; &#36;{amAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of amAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

const catchesBrokenAm =
  auditAlertmanagerConfig({
    route: { receiver: 'slack', group_by: [], group_wait_sec: 0, repeat_interval_sec: 60, routes: [{ matchers: { severity: 'page' }, receiver: 'slack' }] },
    inhibit_rules: [],
    receivers: [{ name: 'slack', bypassesDnd: false }],
  }).violations.length &gt;= 5;
console.log(&#96;4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; &#36;{catchesBrokenAm ? 'OK' : 'FAIL'}&#96;);

// 4B-2: Outage storm (11 alerts -&gt; 1 phone page via inhibit)
const storm = processAlertBatch(logData.outageStormAlerts, amConfig);
const stormOk =
  storm.totalInput === 11 &amp;&amp;
  storm.inhibitedCount === 10 &amp;&amp;
  storm.notificationCount === 1 &amp;&amp;
  storm.notifications[0].receiver === 'phone' &amp;&amp;
  storm.notifications[0].alertname === 'SiteUnreachable';
console.log(
  &#96;4B STORM  | input=&#36;{storm.totalInput} inhibited=&#36;{storm.inhibitedCount} sent=&#36;{storm.notificationCount} receiver=&#36;{storm.notifications[0]?.receiver} alert=&#36;{storm.notifications[0]?.alertname} -&gt; &#36;{stormOk ? 'OK' : 'FAIL'}&#96;,
);

// 4B-3: Multi-route grouping (6 route alerts -&gt; 1 morning-digest notification with itemCount=6)
const grouped = processAlertBatch(logData.multiRouteGroupBatch, amConfig);
const groupOk =
  grouped.totalInput === 6 &amp;&amp;
  grouped.inhibitedCount === 0 &amp;&amp;
  grouped.notificationCount === 1 &amp;&amp;
  grouped.notifications[0].itemCount === 6 &amp;&amp;
  grouped.notifications[0].receiver === 'morning-digest';
console.log(
  &#96;4B GROUP  | input=&#36;{grouped.totalInput} sent=&#36;{grouped.notificationCount} itemCount=&#36;{grouped.notifications[0]?.itemCount} receiver=&#36;{grouped.notifications[0]?.receiver} -&gt; &#36;{groupOk ? 'OK' : 'FAIL'}&#96;,
);

// 4C: 4 engineering fixes instead of waking a solo developer
const engCases = [
  ['transient_upstream_llm', 'RETRY', 'dashboard'],
  ['redis_unavailable', 'DEGRADE', 'ticket'],
  ['traffic_overload', 'SHED', 'ticket'],
  ['background_embedding_failed', 'QUEUE', 'ticket'],
];
let engOk = true;
for (const [cond, expStrat, expTier] of engCases) {
  const res = recommendEngineeringFix(cond);
  const ok = res.strategy === expStrat &amp;&amp; res.targetTier === expTier;
  if (!ok) engOk = false;
  console.log(
    &#96;4C FIX    | &#36;{cond.padEnd(28)} -&gt; strategy=&#36;{res.strategy.padEnd(7)} tier=&#36;{res.targetTier.padEnd(9)} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

const passed = reviewOk &amp;&amp; amAudit.ok &amp;&amp; catchesBrokenAm &amp;&amp; stormOk &amp;&amp; groupOk &amp;&amp; engOk;
console.log(&#96;TASK 4 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/05-ops-audit.mjs
// 05-ops-audit.mjs — Task 5 verifier: grades all 8 sections of phieu-canh-bao-slo.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(DIR, 'phieu-canh-bao-slo.md'), 'utf8');

console.log('=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===');

const sections = text.split(/^## /m).slice(1);
const checks = [
  {
    id: 1,
    name: '4 questions, 3 tiers &amp; 3 core pages',
    patterns: [/page/i, /ticket/i, /dashboard/i, /SiteUnreachable/i, /PostgresUnreachable/i, /ErrorBudgetBurningFast/i],
  },
  {
    id: 2,
    name: 'Zero-traffic guard, 4 annotations &amp; silence expiry',
    patterns: [/TrafficStopped|http_requests_total/i, /for:&#92;s*5m|5m/i, /runbook/i, /dashboard/i, /query/i, /hạn|expir/i],
  },
  {
    id: 3,
    name: '3 threshold derivations &amp; tainted-window trap',
    patterns: [/1310|1&#92;.?31/, /1965|2&#92;.?0/, /1000|1&#92;s*s|1&#92;s*giây/i, /predict_linear/i, /512/, /18&#92;/08&#92;/2026|1[.,]8&#92;s*GB/i],
  },
  {
    id: 4,
    name: 'Dual rate+count trap &amp; quarterly review',
    patterns: [/0[.,]1|6&#92;s*lỗi|6&#92;s*cú/i, /0[.,]5&#92;s*rps|4&#92;s*giờ/i, /quý|quarter|6&#92;s*tháng/i, /hành động|action/i],
  },
  {
    id: 5,
    name: 'SLO choice, error budget &amp; honest SLI',
    patterns: [/99[.,]5|99[.,]9/, /43|216|3[.,]6/, /99[.,]99/, /health/i, /metrics/i, /5[.,]?760/],
  },
  {
    id: 6,
    name: 'Multi-window burn rate &amp; rolling freeze date',
    patterns: [/14[.,]4/, /1h|1&#92;s*giờ/i, /5m|5&#92;s*phút/i, /6&#92;s*×|6x|6&#92;s*giờ|6h/i, /3&#92;s*ngày|3d/i, /30&#92;s*ngày|trượt|rolling/i],
  },
  {
    id: 7,
    name: 'Alert fatigue, group/inhibit &amp; solo routing',
    patterns: [/70%/, /30%/, /group_by/i, /inhibit/i, /morning-digest/i, /Slack/i, /phone|điện thoại|Không làm phiền|DND/i],
  },
  {
    id: 8,
    name: '4 engineering fixes &amp; 10-min monthly review',
    patterns: [/RETRY/i, /DEGRADE/i, /SHED/i, /QUEUE/i, /xoá|xóa|delete/i, /10&#92;s*phút|mười phút/i],
  },
];

let score = 0;
for (const c of checks) {
  const body = sections[c.id - 1] || '';
  const hasTodo = /&#92;bTODO&#92;b/.test(body);
  const missing = c.patterns.filter((p) =&gt; !p.test(body)).length;
  const ok = !hasTodo &amp;&amp; missing === 0 &amp;&amp; body.trim().length &gt;= 120;
  if (ok) score++;
  console.log(
    &#96;SECTION &#36;{c.id} | &#36;{c.name.padEnd(50)} todo=&#36;{hasTodo} missing=&#36;{missing} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

console.log(&#96;OPS SHEET SCORE: &#36;{score}/&#36;{checks.length}&#96;);
const passed = score === checks.length;
console.log(&#96;TASK 5 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/serve-alert-demo.mjs
// serve-alert-demo.mjs — Task 6 live HTTP verifier on 127.0.0.1:19530-19531
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evaluateDualErrorGuard,
  evaluateMultiWindowBurnRate,
  processAlertBatch,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const amConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alertmanager.labflow.json'), 'utf8'),
);
const logData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/monthly-alert-log.json'), 'utf8'));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

const PORT_AM = 19530;
const PORT_SINK = 19531;

// Hard safety exit so the script never hangs
const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: serve-alert-demo exceeded 15s');
  process.exit(1);
}, 15000);
safetyTimer.unref();

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let body = '';
    req.on('data', (chunk) =&gt; {
      body += chunk;
    });
    req.on('end', () =&gt; {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function listenOn(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function closeServer(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

async function postJson(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(4000),
  });
  const data = await res.json();
  return { status: res.status, data };
}

const delivered = { phone: [], 'morning-digest': [], slack: [] };

// Server 2: Notification Sink on 127.0.0.1:19531
const sinkServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url.startsWith('/webhook/')) {
    const channel = req.url.slice('/webhook/'.length);
    const payload = await readJson(req);
    if (!delivered[channel]) delivered[channel] = [];
    delivered[channel].push(payload);
    res.writeHead(202, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ accepted: true, channel }));
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 1: Mini-Alertmanager Router on 127.0.0.1:19530
const amServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/api/v2/alerts') {
    const firingAlerts = await readJson(req);
    const result = processAlertBatch(firingAlerts, amConfig);
    for (const notif of result.notifications) {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_SINK}/webhook/&#36;{notif.receiver}&#96;, notif);
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        totalInput: result.totalInput,
        inhibitedCount: result.inhibitedCount,
        notificationCount: result.notificationCount,
      }),
    );
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

async function main() {
  console.log('=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===');
  await listenOn(sinkServer, PORT_SINK);
  await listenOn(amServer, PORT_AM);

  try {
    // Phase 1: 30-second deploy blip -&gt; multi-window burn rate suppresses -&gt; 0 alerts posted
    const blipCase = trafData.burnRateCases.find((c) =&gt; c.id === 'deploy_blip_30s');
    const blipEval = evaluateMultiWindowBurnRate(blipCase);
    if (blipEval.severity !== 'none') {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, [
        {
          labels: { alertname: blipEval.alert, severity: blipEval.severity, service: 'labflow' },
          annotations: { summary: '30s blip false alarm' },
        },
      ]);
    }
    const p1Ok = blipEval.severity === 'none' &amp;&amp; delivered.phone.length === 0 &amp;&amp; delivered.slack.length === 0;
    console.log(
      &#96;PHASE 1 BLIP  | eval=&#36;{blipEval.severity} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} -&gt; &#36;{p1Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 2: 04:00 AM 0.5 rps percentage trap (2 errors in 5m = 1.33%) -&gt; dual guard suppresses
    const nightCase = trafData.percentageTrapCases.find((c) =&gt; c.id === 'night_4am');
    const nightEval = evaluateDualErrorGuard(nightCase);
    if (nightEval.shouldAlert) {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, [
        {
          labels: { alertname: 'ErrorRateOver1Pct', severity: 'page', service: 'labflow' },
          annotations: { summary: '4 AM noise page' },
        },
      ]);
    }
    const p2Ok = !nightEval.shouldAlert &amp;&amp; delivered.phone.length === 0 &amp;&amp; delivered.slack.length === 0;
    console.log(
      &#96;PHASE 2 4AM   | ratio=&#36;{(nightEval.ratio * 100).toFixed(2)}% errRate=&#36;{nightEval.errRatePerSec}/s alert=&#36;{nightEval.shouldAlert} phone=&#36;{delivered.phone.length} -&gt; &#36;{p2Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 3: Real outage storm (11 alerts in 90s) -&gt; inhibited &amp; grouped into EXACTLY 1 phone webhook
    const p3Res = await postJson(
      &#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;,
      logData.outageStormAlerts,
    );
    const firstPhone = delivered.phone[0];
    const ann = firstPhone?.alerts?.[0]?.annotations || {};
    const hasContract = Boolean(ann.summary &amp;&amp; ann.dashboard &amp;&amp; ann.runbook &amp;&amp; ann.query);
    const p3Ok =
      p3Res.status === 200 &amp;&amp;
      p3Res.data.inhibitedCount === 10 &amp;&amp;
      delivered.phone.length === 1 &amp;&amp;
      delivered.slack.length === 0 &amp;&amp;
      firstPhone?.alertname === 'SiteUnreachable' &amp;&amp;
      hasContract;
    console.log(
      &#96;PHASE 3 STORM | http=&#36;{p3Res.status} input=&#36;{p3Res.data.totalInput} inhibited=&#36;{p3Res.data.inhibitedCount} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} alert=&#36;{firstPhone?.alertname || 'none'} contract=&#36;{hasContract} -&gt; &#36;{p3Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 4: Slow burn (3d ticket) + disk warning (ticket) -&gt; routed to morning-digest only
    const slowCase = trafData.burnRateCases.find((c) =&gt; c.id === 'quiet_trickle_3d');
    const slowEval = evaluateMultiWindowBurnRate(slowCase);
    const ticketBatch = [];
    if (slowEval.severity === 'ticket') {
      ticketBatch.push({
        labels: { alertname: slowEval.alert, severity: 'ticket', service: 'labflow' },
        annotations: { summary: '10%+ monthly error budget consumed over 3d' },
      });
    }
    ticketBatch.push({
      labels: { alertname: 'DiskWillFillIn24h', severity: 'ticket', service: 'labflow' },
      annotations: { summary: 'VPS root disk projected to hit 0 GB within 24h' },
    });
    const p4Res = await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, ticketBatch);
    const p4Ok =
      p4Res.status === 200 &amp;&amp;
      delivered['morning-digest'].length === 2 &amp;&amp;
      delivered.phone.length === 1 &amp;&amp;
      delivered.slack.length === 0;
    console.log(
      &#96;PHASE 4 TICKET| http=&#36;{p4Res.status} digest=&#36;{delivered['morning-digest'].length} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} -&gt; &#36;{p4Ok ? 'OK' : 'FAIL'}&#96;,
    );

    const passed = p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok;
    console.log(&#96;TASK 6 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
    process.exitCode = passed ? 0 : 1;
  } finally {
    await closeServer(amServer);
    await closeServer(sinkServer);
    clearTimeout(safetyTimer);
  }
}

main().catch(async (err) =&gt; {
  console.error(err);
  await closeServer(amServer).catch(() =&gt; {});
  await closeServer(sinkServer).catch(() =&gt; {});
  clearTimeout(safetyTimer);
  process.exit(1);
});
EOF</code></pre>
<p>Enter the folder and confirm the broken starter kit fails on Task 1 before making any edits:</p>
<pre><code class="language-bash">cd obs-lab-9
node 01-triage-and-contract.mjs</code></pre>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=dashboard expected=ticket    FAIL
1A TRIAGE | StableElevated5xx        -&gt; got=page      expected=ticket    FAIL
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=7 pageCount=7 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; FAIL
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; FAIL
TASK 1 AUDIT : FAIL</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Triage alerts into 3 tiers, fix the broken rule pack &amp; kill permanent silences (Bug-fix &amp; Audit)</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Lesson 9.1</a>):</strong> an alert is a promise that a human must act <em>right now</em>. Every page that requires no action trains you to ignore the next real one. On a 1-person VPS like LabFlow / <code>cuongthai.com</code>, at most 3 rules deserve <code>severity: "page"</code> (<code>SiteUnreachable</code>, <code>ErrorBudgetBurningFast</code>, <code>PostgresUnreachable</code>), every <code>page</code> needs either <code>for_minutes &gt;= 5</code> or dual-window confirmation plus all four 3 AM annotations (<code>summary</code>, <code>dashboard</code>, <code>runbook</code>, <code>query</code>), a zero-traffic guard (<code>TrafficStopped</code>) catches silent routing blackouts, and every silence needs an expiry date and a concrete <code>fixNote</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>In <code>lib/alert-kit.mjs</code>, implement <code>classifyAlertTier()</code>, <code>auditAlertRules()</code>, and <code>auditSilences()</code> according to the <code>TODO</code> comments (Tasks 1A–1C).</li>
  <li>Inspect and repair <code>configs/alert-rules.labflow.json</code> so the final pack contains <strong>exactly 8 rules</strong> (<code>3 page</code> + <code>5 ticket</code>):
    <ul>
      <li><strong>Delete completely (do NOT keep as <code>ticket</code>)</strong> all 5 old noisy/naive rules from the starter file: <code>CpuHigh80</code>, <code>LatencyP99Over500ms</code>, <code>ErrorRateOver1Pct</code>, <code>DiskOver80Pct</code>, and <code>RssOver400Mb</code>. Leaving them demoted will make <code>total &gt; 8</code> even if <code>pageCount=3</code>.</li>
      <li><strong>Keep and repair the 2 existing <code>page</code> rules</strong> (<code>SiteUnreachable</code> and <code>PostgresUnreachable</code>): update <code>SiteUnreachable</code> to require <code>&gt;= 2</code> external regions (<code>count(probe_success{service="labflow"} == 0) &gt;= 2</code>), add <code>for_minutes: 5</code> on both, and fill all four 3 AM annotations (<code>summary</code>, <code>dashboard</code>, <code>runbook</code>, <code>query</code>).</li>
      <li><strong>ADD 1 new <code>page</code> rule — <code>ErrorBudgetBurningFast</code></strong> (this rule is <em>not</em> in the 7-rule starter file!). Use the full JSON entry below as your schema template for <code>category</code>, <code>usesMultiWindow: true</code>, <code>for_minutes: 0</code>, and all four annotation URLs/queries:</li>
    </ul>
  </li>
</ol>
<pre><code class="language-json">{
  "alert": "ErrorBudgetBurningFast",
  "category": "symptom",
  "expr": "(sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[1h])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[1h])) &gt; 14.4 * 0.001) and (sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[5m])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) &gt; 14.4 * 0.001)",
  "for_minutes": 0,
  "usesMultiWindow": true,
  "severity": "page",
  "annotations": {
    "summary": "5xx burn rate 14.4x - burning 2% monthly error budget in 1h",
    "dashboard": "https://grafana.labflow.local/d/api-overview",
    "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
    "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
  }
}</code></pre>
<ol start="3">
  <li>In the same <code>rules</code> array, <strong>ADD the 5 new <code>ticket</code> rules</strong> (bringing the final rule pack to <code>total=8</code>: 3 <code>page</code> + 5 <code>ticket</code>):
    <ul>
      <li><code>TrafficStopped</code> (<code>category: "symptom"</code>, <code>for_minutes: 5</code>, <code>severity: "ticket"</code> on a solo low-traffic overnight site — or <code>page</code> on steady 24/7 traffic) with sample expression: <code>sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0</code>. <strong>Why excluding <code>/health*</code> and <code>/metrics</code> is mandatory:</strong> at a 15-second probe/scrape interval, those three internal routes generate <code>3 × 5,760 = 17,280</code> requests/day, so a bare <code>sum(rate(http_requests_total[5m])) == 0</code> will <em>never</em> drop to zero even during a 02:14 nginx misroute!</li>
      <li><code>ErrorBudgetBurningSlowly</code> (<code>category: "symptom"</code>, <code>for_minutes: 30</code>, <code>severity: "ticket"</code>): <code>sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[3d])) / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[3d])) &gt; 1 * 0.001</code> (math verified in Task 3).</li>
      <li>Three derived rules using <strong>provisional thresholds here — you will derive and verify the exact numbers in Task 2 and can adjust afterward</strong> (follow the same 4-annotation pattern as above):
        <ul>
          <li><code>DiskWillFillIn24h</code> (<code>category: "cause"</code>, <code>for_minutes: 15</code>, <code>severity: "ticket"</code>): <code>predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0</code></li>
          <li><code>MemoryWillOomIn4h</code> (<code>category: "cause"</code>, <code>for_minutes: 15</code>, <code>severity: "ticket"</code>): <code>predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024</code></li>
          <li><code>LatencyP99Derived</code> (<code>category: "symptom"</code>, <code>for_minutes: 10</code>, <code>severity: "ticket"</code>): <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965</code></li>
        </ul>
      </li>
    </ul>
  </li>
  <li>Replace the permanent silence <code>sil-001</code> (<code>expiresAt: null</code>) with a bounded silence (≤ 7 days) that states both <code>reason</code> and <code>fixNote</code>.</li>
</ol>
<p>Run the Task 1 verifier:</p>
<pre><code class="language-bash">node 01-triage-and-contract.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | StableElevated5xx        -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=8 pageCount=3 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; OK
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; OK
TASK 1 AUDIT : PASS</div>
<p><strong>Done when:</strong> all 5 triage cases match, your cleaned rule pack has the exact 8 final rules (<code>total=8</code> after deleting the 5 old rules, <code>pageCount=3</code>) with <code>violations=0</code> on both rules and silences, <code>TrafficStopped</code> excludes <code>/health*</code> and <code>/metrics</code>, both anti-hardcoding guards pass, and the script prints <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Task 2 — Derive thresholds 3 ways, catch a tainted baseline, run <code>predictLinear</code> &amp; defeat the 4 AM percentage trap</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Lesson 9.2</a>):</strong> copying <code>p99 &gt; 500ms</code> onto LabFlow (whose normal p99 is <code>989.4ms</code>) fires on <code>40/40</code> normal hours from day one. You need three principled derivations — historical baseline <code>× 1.5</code> (with a guard against baselines poisoned by an existing bug), hard user budgets (<code>&lt; 1000ms</code> note save), and linear rate-of-change prediction (<code>predict_linear</code>) for container RAM (<code>512 MB</code>) and VPS disk (the real <strong>18/08/2026</strong> <code>1.8 GB</code> wall) — plus a dual ratio + absolute rate guard so 2 stray 500s at 4 AM never wake you.</p>
<p>First run the starter script to observe all four failures (including <code>40/40</code> false-fires from the copied <code>500ms</code> threshold and the <code>night_4am</code> false alarm):</p>
<pre><code class="language-bash">node 02-derived-thresholds.mjs</code></pre>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=0ms worst=0ms derived=500ms tainted=false rec=500ms -&gt; FAIL
2A TAINTED| median=0ms worst=0ms tainted=false rec=500ms method=copied-blog -&gt; FAIL
2B USER   | observedP99=989.4ms limit=1000ms headroom=0ms (0%) atRisk=false -&gt; FAIL
2C SAWTOOTH| slope=0MB/h proj4h=283MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=0MB/h proj4h=324MB limit=512MB alert=false -&gt; FAIL
2C DISK   | slope=0GB/h proj24h=1.8GB wall=0GB alert=false -&gt; FAIL
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=true expected=false -&gt; FAIL
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : FAIL</div>
<p><strong>What to do:</strong> in <code>lib/alert-kit.mjs</code>, implement:</p>
<ol>
  <li><code>deriveBaselineThreshold(hourlyP99Ms, multiplier, userLimitMs)</code>: compute sorted <code>medianMs</code>, <code>worstNormalMs</code>, <code>derivedMs = Math.round(worstNormalMs * multiplier)</code>, detect a tainted baseline whenever <code>userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs</code> (falling back to Method 2 <code>userLimitMs</code>), and emit a clear <code>provenance</code> string containing <code>worstNormalMs</code>.</li>
  <li><code>evaluateUserLimit(observedP99Ms, userLimitMs)</code>: return <code>headroomMs</code>, <code>headroomPct</code>, and <code>atRisk: headroomPct &lt; 10</code>.</li>
  <li><code>predictLinear(samples, horizonSec)</code>: implement exact ordinary least-squares linear regression matching Prometheus <code>predict_linear</code> so healthy GC sawtooth stays well below <code>512 MB</code> (<code>6.79 MB/h → 353.79 MB</code>), the real leak warns 4 hours ahead (<code>84 MB/h → 660 MB</code>), and the 18/08/2026 VPS disk trend warns 24 hours ahead (<code>-0.9 GB/h → -19.8 GB ≤ 0</code>).</li>
  <li><code>evaluateDualErrorGuard()</code>: require <strong>both</strong> <code>ratio &gt; minRatio</code> (<code>1%</code>) <strong>and</strong> <code>errRatePerSec &gt; minErrRatePerSec</code> (<code>0.1/s</code> = 6 errors/min).</li>
</ol>
<p>Re-run Task 2:</p>
<pre><code class="language-bash">node 02-derived-thresholds.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=996.5ms worst=1310ms derived=1965ms tainted=false rec=1965ms -&gt; OK
2A TAINTED| median=2170ms worst=2400ms tainted=true rec=1000ms method=user-requirement-fallback -&gt; OK
2B USER   | observedP99=989.4ms limit=1000ms headroom=10.6ms (1.06%) atRisk=true -&gt; OK
2C SAWTOOTH| slope=6.79MB/h proj4h=353.79MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=84MB/h proj4h=660MB limit=512MB alert=true -&gt; OK
2C DISK   | slope=-0.9GB/h proj24h=-19.8GB wall=0GB alert=true -&gt; OK
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=false expected=false -&gt; OK
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : PASS</div>
<div class="callout ok"><p><strong>Why is the Method 1 derived threshold (<code>1965ms</code>) higher than the Method 2 user limit (<code>1000ms</code>)?</strong> Just as in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Lesson 9.2</a>, the two methods answer different questions and you need <em>both</em>. <strong>Method 1 (<code>1965ms</code>, <code>ticket</code> tier)</strong> catches <em>"abnormal relative to how this service normally behaves"</em> (<code>1.5×</code> the worst normal hour <code>1310ms</code>) so it does not false-fire every afternoon. <strong>Method 2 (<code>1000ms</code>)</strong> measures the <em>user experience promise</em>: because normal p99 (<code>989.4ms</code>) already sits only <code>10.6ms</code> (<code>1.06%</code>) away, alerting at <code>&gt; 1000ms</code> right now would cry wolf constantly — instead, <code>atRisk=true</code> tells you to schedule performance work immediately to widen headroom while Method 1 guards against sudden regressions.</p></div>
<p><strong>Done when:</strong> clean baseline derives <code>1965ms</code>, tainted window falls back to <code>1000ms</code>, user headroom flags <code>atRisk=true</code> at <code>10.6ms</code>, all three <code>predictLinear</code> series behave accurately, <code>night_4am</code> is suppressed while <code>peak_noon</code> alerts, and the output ends with <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Task 3 — Compute 30-day SLO error budgets, honest SLIs, multi-window burn rates &amp; rolling freeze dates</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Lesson 9.3</a>):</strong> pick one honest SLO and arithmetic produces every alert threshold automatically. On a single manually deployed VPS, <code>99.99%</code> (<code>4.32 minutes/month</code>) is pure decoration because a single 10-minute rollback consumes <code>231.5%</code> of the month. Keeping <code>/health</code>, <code>/health/ready</code>, and <code>/metrics</code> inside your availability SLI adds <code>17,280</code> instant-200 requests/day that hide real user failures. And pairing a long window (ignores 30-second deploy blips without a <code>for:</code> delay) with a short window (lets the page stop minutes after the fix) removes both kinds of noise.</p>
<p>First inspect how the broken starter script fails (inflated <code>99.62%</code> SLI, 30s blip paging on <code>5m-only</code>, 6h slow bleed and 3d trickle completely missed):</p>
<pre><code class="language-bash">node 03-slo-and-burn-rate.mjs</code></pre>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.50% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.90% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.95% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.99% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3B SLI    | naive=99.62% (hides breach!) honest=99.62% excluded=0 userReqs=47280 userErr=180 -&gt; FAIL
3C BURN   | deploy_blip_30s    -&gt; sev=page   win=5m-only burn=   20x alert=ErrorBudgetBurningFast -&gt; FAIL
3C BURN   | total_outage_5m    -&gt; sev=page   win=5m-only burn= 1000x alert=ErrorBudgetBurningFast -&gt; FAIL
3C BURN   | slow_bleed_6h      -&gt; sev=none   win=null   burn=    0x alert=none -&gt; FAIL
3C BURN   | quiet_trickle_3d   -&gt; sev=none   win=null   burn=    0x alert=none -&gt; FAIL
3D POLICY | ship=ship-features freeze=ship-features (rem=43.2m recover=null) untouched=ship-features -&gt; FAIL
TASK 3 AUDIT : FAIL</div>
<p><strong>What to do:</strong> in <code>lib/alert-kit.mjs</code>, implement:</p>
<ol>
  <li><code>computeSloBudget(slo, windowDays = 30)</code>: compute 30-day minutes (<code>windowDays * 24 * 60 * (1 - slo)</code>), 1-day minutes, 1-hour seconds, 10-minute rollback share percentage, and <code>achievableOnSingleManualVps: budgetMinutes30d &gt;= 20</code>.</li>
  <li><code>computeHonestSli(routeStats)</code>: exclude routes matching <code>/^&#92;/(health($|&#92;/)|metrics$)/</code> so <code>honestSli</code> reveals <code>99.40%</code> beneath the inflated <code>99.62%</code>.</li>
  <li><code>evaluateMultiWindowBurnRate()</code>: check <code>14.4×</code> on <code>1h + 5m</code> → <code>page</code>, then <code>6×</code> on <code>6h + 30m</code> → <code>page</code>, then <code>1×</code> on <code>3d</code> → <code>ticket</code>, else <code>none</code>.</li>
  <li><code>decideBudgetPolicy()</code>: compute remaining budget &amp; percentage, return <code>review-slo-or-ship-faster</code> when <code>minutesBurned === 0</code>, <code>freeze-deploys</code> when <code>remainingPct &lt;= 15</code>, else <code>ship-features</code>, and add <code>windowDays</code> UTC days to <code>incidentDateIso</code> to produce an honest <code>recoveryDateIso</code> (<code>2026-09-03</code> → <code>2026-10-03</code>).</li>
</ol>
<p>Re-run Task 3:</p>
<pre><code class="language-bash">node 03-slo-and-burn-rate.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=   432m 1d= 14.4m 1h=   36s rollback10m=  2.3% vpsOk=true -&gt; OK
3A SLO    |  99.50% -&gt; 30d=   216m 1d=  7.2m 1h=   18s rollback10m=  4.6% vpsOk=true -&gt; OK
3A SLO    |  99.90% -&gt; 30d=  43.2m 1d= 1.44m 1h=  3.6s rollback10m= 23.1% vpsOk=true -&gt; OK
3A SLO    |  99.95% -&gt; 30d=  21.6m 1d= 0.72m 1h=  1.8s rollback10m= 46.3% vpsOk=true -&gt; OK
3A SLO    |  99.99% -&gt; 30d=  4.32m 1d= 0.14m 1h= 0.36s rollback10m=231.5% vpsOk=false -&gt; OK
3B SLI    | naive=99.62% (hides breach!) honest=99.40% excluded=17280 userReqs=30000 userErr=180 -&gt; OK
3C BURN   | deploy_blip_30s    -&gt; sev=none   win=null   burn=    2x alert=none -&gt; OK
3C BURN   | total_outage_5m    -&gt; sev=page   win=1h+5m  burn= 83.3x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | slow_bleed_6h      -&gt; sev=page   win=6h+30m burn=  7.5x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | quiet_trickle_3d   -&gt; sev=ticket win=3d     burn=  1.5x alert=ErrorBudgetBurningSlowly -&gt; OK
3D POLICY | ship=ship-features freeze=freeze-deploys (rem=4m recover=2026-10-03) untouched=review-slo-or-ship-faster -&gt; OK
TASK 3 AUDIT : PASS</div>
<p>For your real VPS Prometheus deployment, the multi-window rules above translate directly to this YAML (host/VPS reference — not executed on the authoring machine):</p>
<pre><code class="language-yaml"># prometheus-rules.yml — VPS / Prometheus reference (not run on authoring machine)
groups:
  - name: labflow-slo-and-core
    rules:
      - alert: SiteUnreachable
        expr: count(probe_success{service="labflow"} == 0) &gt;= 2
        for: 5m
        labels:
          severity: page
          service: labflow
        annotations:
          summary: "LabFlow unreachable from &gt;=2 external regions for 5m"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable"
          query: '{container="labflow_backend", level="error"}'

      - alert: PostgresUnreachable
        expr: labflow_postgres_up == 0
        for: 5m
        labels:
          severity: page
          service: labflow
        annotations:
          summary: "LabFlow backend lost PostgreSQL connectivity for 5m"
          dashboard: "https://grafana.labflow.local/d/db-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down"
          query: '{container="labflow_postgres", level="error"}'

      - alert: ErrorBudgetBurningFast
        expr: |
          (
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[1h]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[1h])) &gt; 14.4 * 0.001
            and
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[5m]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) &gt; 14.4 * 0.001
          )
        labels:
          severity: page
          service: labflow
          window: "1h-5m"
        annotations:
          summary: "5xx burn rate 14.4x — 2% monthly error budget in 1h"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate"
          query: '{container="labflow_backend", level="error"}'

      - alert: ErrorBudgetBurningFast
        expr: |
          (
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[6h]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[6h])) &gt; 6 * 0.001
            and
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[30m]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[30m])) &gt; 6 * 0.001
          )
        labels:
          severity: page
          service: labflow
          window: "6h-30m"
        annotations:
          summary: "5xx burn rate 6x — 5% monthly error budget in 6h"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate"
          query: '{container="labflow_backend", level="error"}'

      - alert: ErrorBudgetBurningSlowly
        expr: |
          sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[3d]))
            / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[3d])) &gt; 1 * 0.001
        for: 30m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "10% monthly error budget burned over 3d"
          dashboard: "https://grafana.labflow.local/d/slo-budget"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#slow-burn"
          query: '{container="labflow_backend", level="error"}'

      - alert: TrafficStopped
        expr: sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0
        for: 5m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "User traffic dropped to 0 for 5m (check DNS/nginx/Cloudflare)"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#traffic-stopped"
          query: '{container="labflow_nginx"}'

      - alert: DiskWillFillIn24h
        expr: predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0
        for: 15m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "VPS root disk projected to hit 0 GB within 24h (6h trend)"
          dashboard: "https://grafana.labflow.local/d/vps-host"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#disk-cleanup"
          query: '{host="vps-labflow"}'

      - alert: MemoryWillOomIn4h
        expr: predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024
        for: 15m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "RSS projected to exceed 512MB container limit within 4h"
          dashboard: "https://grafana.labflow.local/d/node-runtime"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#memory-leak"
          query: '{container="labflow_backend", msg=~"heap|oom"}'

      - alert: LatencyP99Derived
        expr: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965
        for: 10m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "p99 exceeded 1.965s (1.5x worst normal hour 1.31s over 14d baseline)"
          dashboard: "https://grafana.labflow.local/d/api-latency"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-latency"
          query: '{container="labflow_backend"} | json | durationMs &gt; 1000'</code></pre>
<p><strong>Done when:</strong> the 5-row SLO table matches, <code>honest=99.40%</code> catches the breach hidden by <code>naive=99.62%</code>, all 4 burn-rate cases route accurately, freeze recovery date equals <code>2026-10-03</code>, and the script prints <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Task 4 — Cure alert fatigue: 10-minute monthly review, grouping + inhibition &amp; solo on-call routing (Bug-fix &amp; Audit)</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Lesson 9.4</a>):</strong> every alerting system decays the same way — not by missing failures, but by crying wolf until you stop reading. When your actionable ratio drops below <code>30%</code> (LabFlow starts at <code>5 / 29 = 17.2%</code>), you must <strong>delete or demote</strong> zero-action alerts (never silence them), route solo defaults silently to <code>morning-digest</code>, route only the 3 <code>page</code> rules to a DND-bypassing <code>phone</code> channel (never Slack!), collapse storms via <code>group_by</code> and <code>inhibit_rules</code>, and permanently replace avoidable pages with engineering fixes (<code>RETRY</code>, <code>DEGRADE</code>, <code>SHED</code>, <code>QUEUE</code>).</p>
<p>First run the starter script to see all 11 outage-storm alerts flooding Slack with <code>0</code> inhibited and <code>0</code> phone calls:</p>
<pre><code class="language-bash">node 04-fatigue-and-routing.mjs</code></pre>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=0.0% (dead) remove=0 projectedAfter=0.0% newApproved=[] -&gt; FAIL
4B CONFIG | default=slack group_by=[] inhibit=0 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; FAIL
4B STORM  | input=11 inhibited=0 sent=11 receiver=slack alert=SiteUnreachable -&gt; FAIL
4B GROUP  | input=6 sent=6 itemCount=1 receiver=slack -&gt; FAIL
4C FIX    | transient_upstream_llm       -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | redis_unavailable            -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | traffic_overload             -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | background_embedding_failed  -&gt; strategy=PAGE    tier=page      -&gt; FAIL
TASK 4 AUDIT : FAIL</div>
<p><strong>What to do:</strong></p>
<ol>
  <li>Fix <code>configs/alertmanager.labflow.json</code>:
    <ul>
      <li>Set default <code>route.receiver</code> to <code>"morning-digest"</code>, <code>group_by: ["alertname", "severity"]</code>, <code>group_wait_sec: 30</code>, <code>group_interval_sec: 300</code>, <code>repeat_interval_sec: 14400</code>.</li>
      <li>Route <code>severity: "page"</code> to <code>"phone"</code> (<code>repeat_interval_sec: 3600</code>) and <code>severity: "ticket"</code> to <code>"morning-digest"</code>.</li>
      <li>Add an <code>inhibit_rules</code> entry where <code>source_matchers: { "alertname": "SiteUnreachable" }</code> inhibits <code>target_matchers: { "severity": "page" }</code> on equal <code>["service"]</code>.</li>
    </ul>
  </li>
  <li>In <code>lib/alert-kit.mjs</code>, implement <code>runMonthlyAlertReview()</code>, <code>auditAlertmanagerConfig()</code>, <code>processAlertBatch()</code>, and <code>recommendEngineeringFix()</code>.</li>
</ol>
<p>Re-run Task 4:</p>
<pre><code class="language-bash">node 04-fatigue-and-routing.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=17.2% (dead) remove=4 projectedAfter=83.3% newApproved=[SiteUnreachable] -&gt; OK
4B CONFIG | default=morning-digest group_by=[alertname,severity] inhibit=1 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; OK
4B STORM  | input=11 inhibited=10 sent=1 receiver=phone alert=SiteUnreachable -&gt; OK
4B GROUP  | input=6 sent=1 itemCount=6 receiver=morning-digest -&gt; OK
4C FIX    | transient_upstream_llm       -&gt; strategy=RETRY   tier=dashboard -&gt; OK
4C FIX    | redis_unavailable            -&gt; strategy=DEGRADE tier=ticket    -&gt; OK
4C FIX    | traffic_overload             -&gt; strategy=SHED    tier=ticket    -&gt; OK
4C FIX    | background_embedding_failed  -&gt; strategy=QUEUE   tier=ticket    -&gt; OK
TASK 4 AUDIT : PASS</div>
<p>On a real VPS running Prometheus Alertmanager, your fixed JSON maps straight to this <code>alertmanager.yml</code> (host/VPS reference — not executed on the authoring machine):</p>
<pre><code class="language-yaml"># alertmanager.yml — VPS / Alertmanager reference (not run on authoring machine)
route:
  receiver: morning-digest
  group_by: ['alertname', 'severity']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers: [ severity="page" ]
      receiver: phone
      repeat_interval: 1h
    - matchers: [ severity="ticket" ]
      receiver: morning-digest

inhibit_rules:
  - source_matchers: [ alertname="SiteUnreachable" ]
    target_matchers: [ severity="page" ]
    equal: ['service']

receivers:
  - name: phone
    # SMS or call that bypasses Do Not Disturb — NOT Slack
  - name: morning-digest
    # Batched 08:00 email summary for business-hours triage</code></pre>
<p><strong>Done when:</strong> actionable ratio climbs from <code>17.2%</code> (<code>dead</code>) to <code>83.3%</code>, the 11-alert storm collapses to <code>1</code> <code>phone</code> notification (<code>inhibited=10</code>), 6 multi-route tickets collapse to <code>1</code> <code>morning-digest</code> (<code>itemCount=6</code>), all 4 engineering fixes match, and the script prints <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Task 5 — Complete the 8-section Chapter 9 Alerting &amp; SLO Operations Sheet</h4>
<p><strong>Why this matters (All of Chapter 9):</strong> thresholds and SLOs decay whenever nobody writes down their origin and review cadence. Completing <code>phieu-canh-bao-slo.md</code> gives you a concise, battle-ready runbook reference for LabFlow (and a ready-made cheat sheet for backend/SRE interviews).</p>
<p>First check the starter score — Section 1 is pre-filled as a worked example so you start at <code>1/8</code>:</p>
<pre><code class="language-bash">node 05-ops-audit.mjs</code></pre>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=true missing=4 -&gt; FAIL
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=true missing=1 -&gt; FAIL
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=true missing=1 -&gt; FAIL
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=true missing=3 -&gt; FAIL
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=true missing=0 -&gt; FAIL
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=true missing=0 -&gt; FAIL
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=true missing=0 -&gt; FAIL
OPS SHEET SCORE: 1/8
TASK 5 AUDIT : FAIL</div>
<p><strong>Worked sample (Section 1, already pre-filled in <code>phieu-canh-bao-slo.md</code>)</strong> — match this level of concrete detail and real LabFlow figures in Sections 2–8:</p>
<pre><code class="language-text">## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1) — MẪU ĐÃ ĐIỀN SẴN
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).</code></pre>
<p><strong>What to do:</strong> edit <code>phieu-canh-bao-slo.md</code>, replacing every remaining <code>TODO</code> in Sections 2–8 with concrete LabFlow numbers, formulas, and rules (<code>TrafficStopped</code> + 4 annotations + silence expiry; 3 threshold derivations + tainted window; dual rate+count + quarterly review; SLO choice + honest SLI excluding 5,760/day probes; <code>14.4×</code>/<code>6×</code>/<code>1×</code> burn rates + rolling freeze date; fatigue thresholds + Alertmanager group/inhibit + solo phone vs Slack; 4 engineering fixes + 10-minute monthly review). Then run:</p>
<pre><code class="language-bash">node 05-ops-audit.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=false missing=0 -&gt; OK
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=false missing=0 -&gt; OK
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=false missing=0 -&gt; OK
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=false missing=0 -&gt; OK
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=false missing=0 -&gt; OK
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=false missing=0 -&gt; OK
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=false missing=0 -&gt; OK
OPS SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<p><strong>Done when:</strong> every section shows <code>todo=false missing=0 -&gt; OK</code>, score is <code>8/8</code>, and the script prints <code>TASK 5 AUDIT : PASS</code>. <strong>Important:</strong> because <code>05-ops-audit.mjs</code> grades with keyword regexes and minimum section length, <code>8/8</code> is <em>only a necessary condition, not sufficient</em> — self-review every section against your Task 1–4 outputs (and the reference sheet after finishing) to ensure the formulas, numbers, and reasoning are genuinely accurate rather than keyword-stuffed.</p>

<h4>Task 6 — Live HTTP end-to-end proof: Rule Evaluator + Mini-Alertmanager Webhooks (<code>127.0.0.1:19530–19531</code>)</h4>
<p><strong>Why this matters (Full Chapter 9 integration):</strong> unit checks confirm each formula in isolation; now prove the whole pipeline works end-to-end over real HTTP! <code>serve-alert-demo.mjs</code> spins up two local <code>node:http</code> servers — a Mini-Alertmanager router on <code>127.0.0.1:19530</code> (<code>POST /api/v2/alerts</code>) and a notification webhook sink on <code>127.0.0.1:19531</code> (<code>/webhook/phone</code>, <code>/webhook/morning-digest</code>, <code>/webhook/slack</code>) — and replays four real operational scenarios sequentially, then closes both servers automatically.</p>
<p>On the broken starter kit, running <code>node serve-alert-demo.mjs</code> fails all 4 phases (dumping 14 alerts into Slack and 0 into phone or morning-digest):</p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=page phone=0 slack=1 -&gt; FAIL
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=true phone=0 -&gt; FAIL
PHASE 3 STORM | http=200 input=11 inhibited=0 phone=0 slack=13 alert=none contract=false -&gt; FAIL
PHASE 4 TICKET| http=200 digest=0 phone=0 slack=14 -&gt; FAIL
TASK 6 AUDIT : FAIL</div>
<p>Now run it against your completed solution:</p>
<pre><code class="language-bash">node serve-alert-demo.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=10 phone=1 slack=0 alert=SiteUnreachable contract=true -&gt; OK
PHASE 4 TICKET| http=200 digest=2 phone=1 slack=0 -&gt; OK
TASK 6 AUDIT : PASS</div>
<p><strong>Hands-on fault-injection check (prove you understand the pipeline):</strong> after getting <code>TASK 6 AUDIT : PASS</code>, temporarily set <code>"inhibit_rules": []</code> in <code>configs/alertmanager.labflow.json</code> and re-run <code>node serve-alert-demo.mjs</code>. You will observe:</p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=0 phone=6 slack=0 alert=SiteUnreachable contract=true -&gt; FAIL
PHASE 4 TICKET| http=200 digest=2 phone=6 slack=0 -&gt; FAIL
TASK 6 AUDIT : FAIL</div>
<p>Explain all three numbers before restoring <code>inhibit_rules</code>: (1) why <code>phone=6</code> instead of <code>11</code>? Because <code>group_by: ["alertname", "severity"]</code> <em>still</em> collapses the 6 <code>RouteLatencyHigh</code> alerts into 1 call (<code>11 → 6</code>), proving what grouping alone achieves; (2) why <code>inhibited=0</code> causes Phase 3 and Phase 4 to <code>FAIL</code>? Without <code>inhibit_rules</code>, the 5 downstream page groups still ring the phone instead of collapsing <code>6 → 1</code>; and (3) why <code>slack=0</code>? Because your solo route still sends <code>severity="page"</code> to <code>phone</code> and <code>ticket</code> to <code>morning-digest</code>. Restore <code>inhibit_rules</code> and re-run <code>node serve-alert-demo.mjs</code> so it returns to <code>TASK 6 AUDIT : PASS</code>.</p>
<p><strong>Done when:</strong> Phase 1 suppresses the 30s blip (<code>phone=0 slack=0</code>), Phase 2 suppresses the 4 AM <code>0.5 rps</code> error trap (<code>alert=false</code>), Phase 3 collapses all 11 outage-storm alerts into <strong>1</strong> <code>phone</code> webhook (<code>SiteUnreachable</code>, <code>inhibited=10</code>, <code>contract=true</code>, <code>slack=0</code>), Phase 4 delivers 2 slow-burn/disk tickets to <code>morning-digest</code> without paging, you have verified and explained the <code>inhibit_rules: []</code> fault-injection run (<code>phone=6 slack=0</code>), and restoring the config prints <code>TASK 6 AUDIT : PASS</code>.</p>

<h3>⚠️ Common mistakes</h3>
<ol>
  <li><strong>Silencing a noisy alert "just for tonight" with no expiry:</strong> two seconds of relief turns into a permanent blind spot. Six months later a real outage triggers that exact rule and nothing fires because the old silence never expired. Every silence must have an <code>expiresAt</code> (≤ 7 days) and a <code>fixNote</code> — and if an alert fires repeatedly with zero action, <strong>delete or demote it</strong> instead of silencing it.</li>
  <li><strong>Deriving a baseline from a tainted 14-day window:</strong> <code>quantile_over_time(0.99, ...)</code> faithfully describes what your system <em>did</em>, not what it <em>should</em> do. If an unfixed slow query lived in production all two weeks (median <code>2170ms</code>), multiplying by <code>1.5</code> encodes the bug as "normal". Always inspect the window against user limits first; when baseline already violates user expectations, switch to Method 2.</li>
  <li><strong>Routing <code>severity="page"</code> into Slack and calling it on-call:</strong> Slack waits until someone opens the app — nobody at 02:14 AM, and 20 minutes late during deep work. Your postmortem reads "alerted at 02:14" when a human actually saw it at 09:30. Either route your ≤ 3 pages to a DND-bypassing phone channel or honestly adjust your SLO for next-morning response.</li>
  <li><strong>Alerting on percentages without a minimum count:</strong> <code>error_rate &gt; 1%</code> means 5 errors/sec at <code>500 rps</code> (disaster) and 2 errors in 5 minutes at <code>0.5 rps</code> (4 AM noise). Always pair ratio with an absolute rate floor (e.g., <code>&gt; 0.1/s</code> = 6 errors/min).</li>
  <li><strong>Forgetting the 30-day rolling-window illusion during a deploy freeze:</strong> burning 39 minutes on Sept 3 freezes deploys until Oct 3 — when Sept 3 rolls out of the 30-day window, the budget jumps back purely from arithmetic, not because a fix worked. Always record the incident date and explicit recovery date (<code>+30d</code>) when announcing a freeze.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — Excluding nothing from your availability SLI makes monitoring measure itself.</strong> At a 15-second scrape/probe interval, <code>/health</code>, <code>/health/ready</code>, and <code>/metrics</code> generate <code>17,280</code> instant HTTP 200 responses every day. Leaving them in your SLI turns a breaching <code>99.40%</code> user experience into a fake green <code>99.62%</code>. Always filter out <code>route!~"/health.*|/metrics"</code> before dividing.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Self-inhibition bug in <code>processAlertBatch()</code>.</strong> A subtle bug when implementing Alertmanager&#39;s <code>inhibit_rules</code> (where <code>SiteUnreachable</code> inhibits <code>target_matchers: { severity: "page" }</code>) makes the 11-alert outage storm collapse from 11 notifications down to <strong>0</strong> instead of <strong>1</strong> — creating a silent blackout where nobody gets woken up at all. If you hit <code>sent=0</code> during Task 4, check which alerts match both sides of the rule (see Hint 1 and Hint 3).</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Thinking direction (start here before peeking at code)</summary>
  <ul>
    <li><strong>Task 1:</strong> Count your <code>severity: "page"</code> rules in <code>configs/alert-rules.labflow.json</code> — you need <strong>3</strong> total (2 fixed from the starter + 1 newly added <code>ErrorBudgetBurningFast</code>), and you should <em>delete</em> the 5 old noisy rules rather than keeping them as <code>ticket</code> so the clean pack has <code>total=8</code>. Also ask: why would a bare <code>http_requests_total == 0</code> rule stay silent when nginx misroutes user traffic?</li>
    <li><strong>Task 2:</strong> For <code>predictLinear(samples, horizonSec)</code>, ask two questions before writing any formula: (1) how do you shift time and value around their averages so large timestamps stay numerically stable? (2) When predicting 4 hours ahead, <em>at which timestamp</em> are you projecting — at <code>horizonSec</code> itself, or <code>horizonSec</code> after the last sample?</li>
    <li><strong>Task 3:</strong> For <code>decideBudgetPolicy()</code>, when adding <code>windowDays</code> calendar days to an ISO date string like <code>"2026-09-03"</code>, could the machine&#39;s local timezone shift the result by 1 day — and how do you keep calendar arithmetic strictly timezone-independent?</li>
    <li><strong>Task 4:</strong> In <code>processAlertBatch()</code>, which stage should run first — inhibition or grouping? And if your 11-alert storm drops to <code>0</code> notifications instead of <code>1</code>, notice that <code>SiteUnreachable</code> also carries <code>severity: "page"</code> — what happens when the inhibition rule evaluates <code>SiteUnreachable</code> itself?</li>
  </ul>
</details>
<details><summary>Hint 2 — Exact formulas and edge cases</summary>
  <ul>
    <li><strong>Tainted baseline (Task 2A):</strong> sort a shallow copy <code>[...hourlyP99Ms].sort((a, b) =&gt; a - b)</code>. For even array lengths (40 and 16), <code>medianMs = (sorted[n/2 - 1] + sorted[n/2]) / 2</code> → <code>996.5ms</code> (clean) vs <code>2170ms</code> (tainted). Check <code>userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs</code>.</li>
    <li><strong>OLS <code>predictLinear</code> (Task 2C):</strong> subtract <code>meanT</code> and <code>meanY</code> first, then compute <code>slopePerSec = sum((t - meanT) * (y - meanY)) / sum((t - meanT) ** 2)</code>; <code>slopePerHour = slopePerSec * 3600</code>; and project at <code>lastT + horizonSec</code> (not <code>horizonSec</code> alone): <code>projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT)</code>.</li>
    <li><strong>Multi-window burn rate (Task 3C):</strong> let <code>budget = 1 - slo</code>. Check <code>1h + 5m &gt; 14.4 * budget</code> first, then <code>6h + 30m &gt; 6 * budget</code>, then <code>3d &gt; 1 * budget</code>. Report <code>burnRate</code> using the long window of the matched rule (<code>rate1h / budget</code>, <code>rate6h / budget</code>, or <code>rate3d / budget</code>).</li>
    <li><strong>UTC freeze recovery date (Task 3D):</strong> parse <code>incidentDateIso</code> strictly as UTC via <code>const dt = new Date(incidentDateIso + 'T00:00:00Z')</code>, advance with <code>dt.setUTCDate(dt.getUTCDate() + windowDays)</code>, and format via <code>dt.toISOString().slice(0, 10)</code> so local timezones never shift the date by 1 day.</li>
    <li><strong>Alertmanager inhibition &amp; grouping (Task 4B):</strong> run inhibition <em>before</em> grouping, and never let a rule inhibit an alert that matches its own <code>source_matchers</code>. Then for grouping with <code>group_by = ['alertname', 'severity']</code>, join <code>group_by.map((k) =&gt; alert.labels[k] ?? '').join('|')</code> into a <code>Map</code> key, and match each group&#39;s first alert against <code>amConfig.route.routes</code> before falling back to <code>amConfig.route.receiver</code>.</li>
  </ul>
</details>
<details><summary>Hint 3 — Almost the solution (function skeletons)</summary>
  <pre><code class="language-javascript">// Task 2C skeleton: OLS linear regression
const n = samples.length;
let sumT = 0, sumY = 0;
for (const p of samples) { sumT += p.tSec; sumY += p.value; }
const meanT = sumT / n, meanY = sumY / n;
let num = 0, den = 0;
for (const p of samples) {
  const dt = p.tSec - meanT;
  num += dt * (p.value - meanY);
  den += dt * dt;
}
const slopePerSec = den === 0 ? 0 : num / den;
const projectedValue = meanY + slopePerSec * (samples[n - 1].tSec + horizonSec - meanT);

// Task 4B-2 skeleton: inhibition without self-inhibiting
const isInhibited = inhibitRules.some((rule) =&gt; {
  if (!matchesAll(target.labels, rule.target_matchers)) return false;
  if (matchesAll(target.labels, rule.source_matchers)) return false;
  return firingAlerts.some((source) =&gt;
    matchesAll(source.labels, rule.source_matchers) &amp;&amp;
    (rule.equal || []).every((k) =&gt; source.labels?.[k] === target.labels?.[k])
  );
});</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Task 1:</strong> 4-question triage, 3 solo <code>page</code> rules, <code>TrafficStopped</code>, 4 annotations &amp; expiring silence</td><td>1.5</td><td><code>node 01-triage-and-contract.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (<code>pageCount=3</code>, <code>violations=0</code>).</td></tr>
    <tr><td><strong>Task 2:</strong> 3 threshold derivations (clean + tainted fallback), OLS <code>predictLinear</code> &amp; dual rate+count guard</td><td>2</td><td><code>node 02-derived-thresholds.mjs</code> prints <code>TASK 2 AUDIT : PASS</code> (<code>1965ms</code>, <code>1000ms</code>, <code>660MB</code>, <code>-19.8GB</code>, 4 AM suppressed).</td></tr>
    <tr><td><strong>Task 3:</strong> 30-day SLO table, honest SLI (<code>99.40%</code>), multi-window burn rate (<code>14.4×</code>/<code>6×</code>/<code>1×</code>) &amp; freeze recovery date</td><td>2</td><td><code>node 03-slo-and-burn-rate.mjs</code> prints <code>TASK 3 AUDIT : PASS</code>.</td></tr>
    <tr><td><strong>Task 4:</strong> 10-minute monthly review (<code>17.2%</code>→<code>83.3%</code>), Alertmanager group/inhibit (<code>11→1</code>), solo routing &amp; 4 engineering fixes</td><td>2</td><td><code>node 04-fatigue-and-routing.mjs</code> prints <code>TASK 4 AUDIT : PASS</code>.</td></tr>
    <tr><td><strong>Task 5:</strong> Complete 8-section <code>phieu-canh-bao-slo.md</code> with concrete LabFlow metrics and rules</td><td>1</td><td><code>node 05-ops-audit.mjs</code> scores <code>8/8</code> and prints <code>TASK 5 AUDIT : PASS</code> (necessary condition — verify content accuracy, not just keywords).</td></tr>
    <tr><td><strong>Task 6:</strong> Live HTTP evaluator + Mini-Alertmanager webhook verification across all 4 phases + fault-injection check</td><td>1.5</td><td><code>node serve-alert-demo.mjs</code> prints <code>TASK 6 AUDIT : PASS</code> on <code>127.0.0.1:19530–19531</code>, and removing <code>inhibit_rules</code> reproduces <code>phone=6 slack=0</code>.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All six commands exit <code>0</code> with zero edits to <code>data/</code> or runner scripts.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Why each design decision was made:</strong></p>
<ul>
  <li><strong>Exactly 3 <code>page</code> rules + <code>TrafficStopped</code> as <code>ticket</code>:</strong> matches Lesson 9.1 and Lesson 9.4 (≤ 3 pages for a 1-person VPS). At 4 AM on a small Vietnamese app, legitimate user traffic can hit 0 briefly — so external 2-region <code>SiteUnreachable</code> is the 3 AM pager while <code>TrafficStopped</code> (<code>for: 5m</code>) catches proxy/routing drops without waking you for an empty quiet night.</li>
  <li><strong>Finite-window sawtooth slope (<code>6.79 MB/h</code>):</strong> real OLS over a finite 1-hour sawtooth window rarely equals exact <code>0.00</code> because phase boundaries are asymmetric — yet its 4-hour projection (<code>353.79 MB</code>) stays safely under the <code>512 MB</code> wall, whereas a genuine leak (<code>84 MB/h → 660 MB</code>) triggers hours before OOM.</li>
  <li><strong>Multi-window burn-rate order:</strong> checking <code>14.4×</code> (<code>1h+5m</code>) before <code>6×</code> (<code>6h+30m</code>) reports a catastrophic outage at its real severity (in a total outage the 1-hour window crosses 1.44% after about 52 seconds), while the 1-hour window still ignores 30-second deploy blips.</li>
  <li><strong>Self-inhibition guard in <code>processAlertBatch()</code>:</strong> explicitly skipping <code>source_matchers</code> targets guarantees <code>SiteUnreachable</code> suppresses the 10 downstream pages without suppressing itself.</li>
</ul>

<h4>1. Fixed <code>configs/alert-rules.labflow.json</code></h4>
<pre><code class="language-json">{
  "service": "labflow",
  "rules": [
    {
      "alert": "SiteUnreachable",
      "category": "symptom",
      "expr": "count(probe_success{service=&#92;"labflow&#92;"} == 0) &gt;= 2",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "LabFlow khong truy cap duoc tu &gt;=2 vung kiem ben ngoai trong 5 phut",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "ErrorBudgetBurningFast",
      "category": "symptom",
      "expr": "(sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[1h])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[1h])) &gt; 14.4 * 0.001) and (sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[5m])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) &gt; 14.4 * 0.001)",
      "for_minutes": 0,
      "usesMultiWindow": true,
      "severity": "page",
      "annotations": {
        "summary": "Toc do dot 5xx dat 14.4x - tieu 2% ngan sach thang trong 1 gio",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "PostgresUnreachable",
      "category": "symptom",
      "expr": "labflow_postgres_up == 0",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Backend LabFlow mat ket noi PostgreSQL lien tuc 5 phut",
        "dashboard": "https://grafana.labflow.local/d/db-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down",
        "query": "{container=&#92;"labflow_postgres&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "TrafficStopped",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) == 0",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Luu luong nguoi dung ve 0 suot 5 phut (kiem tra DNS/nginx/Cloudflare)",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#traffic-stopped",
        "query": "{container=&#92;"labflow_nginx&#92;"}"
      }
    },
    {
      "alert": "ErrorBudgetBurningSlowly",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[3d])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[3d])) &gt; 1 * 0.001",
      "for_minutes": 30,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Da tieu &gt;=10% ngan sach loi thang trong 3 ngay (dot cham 1x)",
        "dashboard": "https://grafana.labflow.local/d/slo-budget",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#slow-burn",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "DiskWillFillIn24h",
      "category": "cause",
      "expr": "predict_linear(node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"}[6h], 24*3600) &lt;= 0",
      "for_minutes": 15,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Dia VPS du bao cham 0 GB trong 24 gio toi (predict_linear 6h)",
        "dashboard": "https://grafana.labflow.local/d/vps-host",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#disk-cleanup",
        "query": "{host=&#92;"vps-labflow&#92;"}"
      }
    },
    {
      "alert": "MemoryWillOomIn4h",
      "category": "cause",
      "expr": "predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024",
      "for_minutes": 15,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "RSS du bao cham han muc container 512MB trong 4 gio toi",
        "dashboard": "https://grafana.labflow.local/d/node-runtime",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#memory-leak",
        "query": "{container=&#92;"labflow_backend&#92;", msg=~&#92;"heap|oom&#92;"}"
      }
    },
    {
      "alert": "LatencyP99Derived",
      "category": "symptom",
      "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965",
      "for_minutes": 10,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "p99 vuot 1.965s (1.5x dinh binh thuong 1.31s trong 14 ngay truoc 2026-08-25)",
        "dashboard": "https://grafana.labflow.local/d/api-latency",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-latency",
        "query": "{container=&#92;"labflow_backend&#92;"} | json | durationMs &gt; 1000"
      }
    }
  ],
  "silences": [
    {
      "id": "sil-001",
      "matcher": "alertname=DiskWillFillIn24h",
      "createdBy": "oncall-student",
      "createdAt": "2026-08-18T08:00:00Z",
      "expiresAt": "2026-08-18T14:00:00Z",
      "reason": "Dang chay docker builder prune va chuyen build sang may nha",
      "fixNote": "Xoa cache build 7.6 GB va bat cron don dia hang tuan truoc khi het han"
    }
  ]
}</code></pre>

<h4>2. Fixed <code>configs/alertmanager.labflow.json</code></h4>
<pre><code class="language-json">{
  "route": {
    "receiver": "morning-digest",
    "group_by": ["alertname", "severity"],
    "group_wait_sec": 30,
    "group_interval_sec": 300,
    "repeat_interval_sec": 14400,
    "routes": [
      {
        "matchers": { "severity": "page" },
        "receiver": "phone",
        "repeat_interval_sec": 3600
      },
      {
        "matchers": { "severity": "ticket" },
        "receiver": "morning-digest",
        "repeat_interval_sec": 14400
      }
    ]
  },
  "inhibit_rules": [
    {
      "source_matchers": { "alertname": "SiteUnreachable" },
      "target_matchers": { "severity": "page" },
      "equal": ["service"]
    }
  ],
  "receivers": [
    { "name": "slack", "channel": "#labflow-alerts", "bypassesDnd": false },
    { "name": "phone", "channel": "sms-call-dnd-bypass", "bypassesDnd": true },
    { "name": "morning-digest", "channel": "email-0800-batch", "bypassesDnd": false }
  ]
}</code></pre>

<h4>3. Fixed <code>lib/alert-kit.mjs</code></h4>
<pre><code class="language-javascript">// lib/alert-kit.mjs — Lab 9 reference solution (Tasks 1–4)

export function classifyAlertTier({
  userImpacted,
  gettingWorse,
  actionableNow,
  wakeAt3am,
  realIssueLater = false,
}) {
  if (userImpacted &amp;&amp; gettingWorse &amp;&amp; actionableNow &amp;&amp; wakeAt3am) {
    return 'page';
  }
  if (realIssueLater || (userImpacted &amp;&amp; !gettingWorse) || (actionableNow &amp;&amp; !wakeAt3am)) {
    return 'ticket';
  }
  return 'dashboard';
}

export function auditAlertRules(config) {
  const rules = config.rules || [];
  const pageRules = rules.filter((r) =&gt; r.severity === 'page');
  const violations = [];

  if (pageRules.length &lt; 1 || pageRules.length &gt; 3) {
    violations.push(&#96;TOO_MANY_PAGES_FOR_SOLO:&#36;{pageRules.length}&#96;);
  }

  for (const core of ['SiteUnreachable', 'ErrorBudgetBurningFast', 'PostgresUnreachable']) {
    if (!pageRules.some((r) =&gt; r.alert === core)) {
      violations.push(&#96;MISSING_CORE_PAGE:&#36;{core}&#96;);
    }
  }

  for (const r of pageRules) {
    if (r.category === 'cause') {
      violations.push(&#96;CAUSE_RULE_AS_PAGE:&#36;{r.alert}&#96;);
    }
    if (!r.usesMultiWindow &amp;&amp; !(r.for_minutes &gt;= 5)) {
      violations.push(&#96;MISSING_FOR_DURATION:&#36;{r.alert}&#96;);
    }
    const ann = r.annotations || {};
    for (const field of ['summary', 'dashboard', 'runbook', 'query']) {
      if (!ann[field] || !String(ann[field]).trim()) {
        violations.push(&#96;MISSING_ANNOTATION:&#36;{r.alert}:&#36;{field}&#96;);
      }
    }
  }

  const zeroRule = rules.find((r) =&gt; r.alert === 'TrafficStopped');
  const zeroOk =
    zeroRule &amp;&amp;
    zeroRule.for_minutes &gt;= 5 &amp;&amp;
    typeof zeroRule.expr === 'string' &amp;&amp;
    zeroRule.expr.includes('http_requests_total') &amp;&amp;
    (zeroRule.expr.includes('== 0') || zeroRule.expr.includes('&lt; 0.01')) &amp;&amp;
    zeroRule.expr.includes('health') &amp;&amp;
    zeroRule.expr.includes('metrics');
  if (!zeroOk) {
    violations.push('MISSING_ZERO_TRAFFIC_GUARD');
  }

  return {
    ok: violations.length === 0,
    pageCount: pageRules.length,
    violations,
  };
}

export function auditSilences(silences, maxDurationHours = 168) {
  const violations = [];
  for (const s of silences) {
    if (!s.expiresAt) {
      violations.push(&#96;PERMANENT_SILENCE:&#36;{s.id}&#96;);
    } else {
      const start = Date.parse(s.createdAt);
      const end = Date.parse(s.expiresAt);
      const hours = (end - start) / 3600000;
      if (!Number.isFinite(hours) || hours &lt;= 0 || hours &gt; maxDurationHours) {
        violations.push(&#96;SILENCE_DURATION_INVALID:&#36;{s.id}&#96;);
      }
    }
    if (!s.reason || !s.reason.trim()) {
      violations.push(&#96;MISSING_SILENCE_REASON:&#36;{s.id}&#96;);
    }
    if (!s.fixNote || !s.fixNote.trim()) {
      violations.push(&#96;MISSING_SILENCE_FIX_NOTE:&#36;{s.id}&#96;);
    }
  }
  return {
    ok: violations.length === 0,
    violations,
  };
}

export function deriveBaselineThreshold(hourlyP99Ms, multiplier = 1.5, userLimitMs = null) {
  const sorted = [...hourlyP99Ms].sort((a, b) =&gt; a - b);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const medianMs =
    n % 2 === 1 ? sorted[mid] : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1));
  const worstNormalMs = sorted[n - 1];
  const derivedMs = Math.round(worstNormalMs * multiplier);
  const taintedBaseline = userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs;
  const recommendedThresholdMs = taintedBaseline ? userLimitMs : derivedMs;
  const method = taintedBaseline ? 'user-requirement-fallback' : 'data-baseline';
  const provenance = taintedBaseline
    ? &#96;Baseline tainted (median &#36;{medianMs}ms &gt; user limit &#36;{userLimitMs}ms); using Method 2 user limit &#36;{userLimitMs}ms&#96;
    : &#96;&#36;{multiplier}x worst normal hour (&#36;{worstNormalMs}ms) over 14d baseline&#96;;

  return {
    medianMs,
    worstNormalMs,
    derivedMs,
    taintedBaseline,
    recommendedThresholdMs,
    method,
    provenance,
  };
}

export function evaluateUserLimit(observedP99Ms, userLimitMs) {
  const headroomMs = Number((userLimitMs - observedP99Ms).toFixed(1));
  const headroomPct = Number(((headroomMs / userLimitMs) * 100).toFixed(2));
  return {
    observedP99Ms,
    userLimitMs,
    headroomMs,
    headroomPct,
    atRisk: headroomPct &lt; 10,
  };
}

export function predictLinear(samples, horizonSec) {
  const n = samples.length;
  if (n &lt; 2) {
    return { slopePerSec: 0, slopePerHour: 0, projectedValue: samples[0]?.value ?? 0 };
  }
  let sumT = 0;
  let sumY = 0;
  for (const p of samples) {
    sumT += p.tSec;
    sumY += p.value;
  }
  const meanT = sumT / n;
  const meanY = sumY / n;
  let num = 0;
  let den = 0;
  for (const p of samples) {
    const dt = p.tSec - meanT;
    num += dt * (p.value - meanY);
    den += dt * dt;
  }
  const slopePerSec = den === 0 ? 0 : num / den;
  const lastT = samples[n - 1].tSec;
  const projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT);
  return {
    slopePerSec: Number(slopePerSec.toFixed(6)),
    slopePerHour: Number((slopePerSec * 3600).toFixed(2)),
    projectedValue: Number(projectedValue.toFixed(2)),
  };
}

export function evaluateDualErrorGuard({
  err5xxCount,
  totalCount,
  windowSec,
  minRatio = 0.01,
  minErrRatePerSec = 0.1,
}) {
  const ratio = totalCount &gt; 0 ? err5xxCount / totalCount : 0;
  const errRatePerSec = windowSec &gt; 0 ? err5xxCount / windowSec : 0;
  return {
    ratio: Number(ratio.toFixed(4)),
    errRatePerSec: Number(errRatePerSec.toFixed(4)),
    errPerMin: Number((errRatePerSec * 60).toFixed(2)),
    shouldAlert: ratio &gt; minRatio &amp;&amp; errRatePerSec &gt; minErrRatePerSec,
  };
}

export function computeSloBudget(slo, windowDays = 30) {
  const totalMin = windowDays * 24 * 60;
  const budgetRatio = Number((1 - slo).toFixed(6));
  const budgetMinutes30d = Number((totalMin * (1 - slo)).toFixed(2));
  const budgetMinutes1d = Number((24 * 60 * (1 - slo)).toFixed(2));
  const budgetSeconds1h = Number((3600 * (1 - slo)).toFixed(2));
  const singleRollbackSharePct = Number(((10 / budgetMinutes30d) * 100).toFixed(1));
  return {
    slo,
    budgetRatio,
    budgetMinutes30d,
    budgetMinutes1d,
    budgetSeconds1h,
    singleRollbackSharePct,
    achievableOnSingleManualVps: budgetMinutes30d &gt;= 20,
  };
}

export function computeHonestSli(routeStats) {
  const excludedRe = /^&#92;/(health($|&#92;/)|metrics$)/;
  let allTotal = 0;
  let allErr = 0;
  let userRequests = 0;
  let userErrors = 0;
  let excludedRequests = 0;

  for (const r of routeStats) {
    allTotal += r.total;
    allErr += r.err5xx;
    if (excludedRe.test(r.route)) {
      excludedRequests += r.total;
    } else {
      userRequests += r.total;
      userErrors += r.err5xx;
    }
  }

  const naiveSli = allTotal &gt; 0 ? Number(((allTotal - allErr) / allTotal).toFixed(6)) : 1;
  const honestSli =
    userRequests &gt; 0 ? Number(((userRequests - userErrors) / userRequests).toFixed(6)) : 1;

  return {
    naiveSli,
    honestSli,
    userRequests,
    userErrors,
    excludedRequests,
  };
}

export function evaluateMultiWindowBurnRate({ slo, rate5m, rate1h, rate30m, rate6h, rate3d }) {
  const budget = 1 - slo;
  if (rate1h &gt; 14.4 * budget &amp;&amp; rate5m &gt; 14.4 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '1h+5m',
      burnRate: Number((rate1h / budget).toFixed(1)),
    };
  }
  if (rate6h &gt; 6 * budget &amp;&amp; rate30m &gt; 6 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '6h+30m',
      burnRate: Number((rate6h / budget).toFixed(1)),
    };
  }
  if (rate3d &gt; 1 * budget) {
    return {
      severity: 'ticket',
      alert: 'ErrorBudgetBurningSlowly',
      window: '3d',
      burnRate: Number((rate3d / budget).toFixed(1)),
    };
  }
  return {
    severity: 'none',
    alert: null,
    window: null,
    burnRate: Number((rate1h / budget).toFixed(1)),
  };
}

export function decideBudgetPolicy({
  incidentDateIso,
  minutesBurned,
  monthlyBudgetMin,
  windowDays = 30,
}) {
  const remainingMin = Number(Math.max(0, monthlyBudgetMin - minutesBurned).toFixed(2));
  const remainingPct = Number(((remainingMin / monthlyBudgetMin) * 100).toFixed(1));
  let decision = 'ship-features';
  if (minutesBurned === 0) {
    decision = 'review-slo-or-ship-faster';
  } else if (remainingPct &lt;= 15) {
    decision = 'freeze-deploys';
  }

  let recoveryDateIso = null;
  if (incidentDateIso) {
    const dt = new Date(&#96;&#36;{incidentDateIso}T00:00:00Z&#96;);
    dt.setUTCDate(dt.getUTCDate() + windowDays);
    recoveryDateIso = dt.toISOString().slice(0, 10);
  }

  return {
    remainingMin,
    remainingPct,
    decision,
    recoveryDateIso,
  };
}

export function runMonthlyAlertReview(firings, missedIncidents) {
  let totalFirings = 0;
  let totalActions = 0;
  const rulesToDeleteOrDemote = [];
  let keptTotal = 0;
  let keptActions = 0;

  for (const f of firings) {
    totalFirings += f.fired;
    totalActions += f.actionTaken;
    if (f.fired &gt; 0 &amp;&amp; f.actionTaken === 0) {
      rulesToDeleteOrDemote.push({
        alert: f.alert,
        fired: f.fired,
        action: 'delete-or-demote',
      });
    } else if (f.actionTaken &gt; 0) {
      keptTotal += f.fired;
      keptActions += f.actionTaken;
    }
  }

  const actionableRatio =
    totalFirings &gt; 0 ? Number((totalActions / totalFirings).toFixed(4)) : 1;
  const healthStatus =
    actionableRatio &gt; 0.7 ? 'healthy' : actionableRatio &gt;= 0.3 ? 'decaying' : 'dead';
  const projectedRatioAfterCleanup =
    keptTotal &gt; 0 ? Number((keptActions / keptTotal).toFixed(4)) : 1;

  const approvedNewAlerts = [];
  for (const inc of missedIncidents || []) {
    if (inc.proposedAlert &amp;&amp; classifyAlertTier(inc.proposedAlert) === 'page') {
      approvedNewAlerts.push(inc.proposedAlert.name);
    }
  }

  return {
    totalFirings,
    totalActions,
    actionableRatio,
    healthStatus,
    rulesToDeleteOrDemote,
    projectedRatioAfterCleanup,
    approvedNewAlerts,
  };
}

function matchesAll(labels, matchers) {
  return Object.entries(matchers || {}).every(([k, v]) =&gt; labels?.[k] === v);
}

export function auditAlertmanagerConfig(amConfig) {
  const violations = [];
  const route = amConfig.route || {};
  const receivers = new Map((amConfig.receivers || []).map((r) =&gt; [r.name, r]));

  if (route.receiver !== 'morning-digest') {
    violations.push(&#96;DEFAULT_RECEIVER_NOT_QUIET:&#36;{route.receiver}&#96;);
  }

  const pageRoute = (route.routes || []).find((r) =&gt; r.matchers?.severity === 'page');
  const pageReceiver = pageRoute ? receivers.get(pageRoute.receiver) : null;
  if (!pageRoute || !pageReceiver || !pageReceiver.bypassesDnd) {
    violations.push(&#96;PAGE_NOT_BYPASSING_DND:&#36;{pageRoute?.receiver || 'none'}&#96;);
  }

  const gb = route.group_by || [];
  if (!gb.includes('alertname') || !gb.includes('severity')) {
    violations.push('MISSING_GROUP_BY');
  }

  if (!(route.group_wait_sec &gt;= 15) || !(route.repeat_interval_sec &gt;= 3600)) {
    violations.push('TIMING_TOO_NOISY');
  }

  const hasInhibit = (amConfig.inhibit_rules || []).some(
    (rule) =&gt;
      rule.source_matchers?.alertname === 'SiteUnreachable' &amp;&amp;
      rule.target_matchers?.severity === 'page' &amp;&amp;
      Array.isArray(rule.equal) &amp;&amp;
      rule.equal.includes('service'),
  );
  if (!hasInhibit) {
    violations.push('MISSING_SITE_UNREACHABLE_INHIBIT');
  }

  return {
    ok: violations.length === 0,
    violations,
  };
}

export function processAlertBatch(firingAlerts, amConfig) {
  const inhibitRules = amConfig.inhibit_rules || [];
  const active = [];
  let inhibitedCount = 0;

  for (const target of firingAlerts) {
    const isInhibited = inhibitRules.some((rule) =&gt; {
      if (!matchesAll(target.labels, rule.target_matchers)) return false;
      if (matchesAll(target.labels, rule.source_matchers)) return false;
      return firingAlerts.some(
        (source) =&gt;
          matchesAll(source.labels, rule.source_matchers) &amp;&amp;
          (rule.equal || []).every((k) =&gt; source.labels?.[k] === target.labels?.[k]),
      );
    });
    if (isInhibited) {
      inhibitedCount++;
    } else {
      active.push(target);
    }
  }

  const groupBy = amConfig.route?.group_by || [];
  const groups = new Map();
  active.forEach((alert, idx) =&gt; {
    const key =
      groupBy.length === 0
        ? &#96;ungrouped-&#36;{idx}&#96;
        : groupBy.map((k) =&gt; alert.labels?.[k] ?? '').join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(alert);
  });

  const notifications = [];
  for (const [groupKey, alerts] of groups.entries()) {
    const sample = alerts[0];
    const matched = (amConfig.route?.routes || []).find((r) =&gt;
      matchesAll(sample.labels, r.matchers),
    );
    const receiver = matched ? matched.receiver : amConfig.route?.receiver || 'morning-digest';
    notifications.push({
      receiver,
      groupKey,
      alertname: sample.labels?.alertname || 'unknown',
      severity: sample.labels?.severity || 'unknown',
      itemCount: alerts.length,
      alerts,
    });
  }

  return {
    totalInput: firingAlerts.length,
    inhibitedCount,
    notificationCount: notifications.length,
    notifications,
  };
}

export function recommendEngineeringFix(conditionType) {
  const map = {
    transient_upstream_llm: {
      strategy: 'RETRY',
      targetTier: 'dashboard',
      note: 'Tu chuyen cong/model LLM du phong trong cung luot; chi ghi chi so, khong bao dong',
    },
    redis_unavailable: {
      strategy: 'DEGRADE',
      targetTier: 'ticket',
      note: 'Lui ve doc PostgreSQL (cham hon nhung van song); dem chi so va gui trong ban tong hop sang',
    },
    traffic_overload: {
      strategy: 'SHED',
      targetTier: 'ticket',
      note: 'Tra 503 cho mot phan luu luong du thua de giu phan con lai chay nhanh thay vi sap toan bo',
    },
    background_embedding_failed: {
      strategy: 'QUEUE',
      targetTier: 'ticket',
      note: 'Day vao hang doi thu lai bat dong bo; xu ly trong gio hanh chinh',
    },
  };
  return (
    map[conditionType] || {
      strategy: 'TICKET',
      targetTier: 'ticket',
      note: 'Danh gia lai theo 4 cau hoi truoc khi tao page',
    }
  );
}</code></pre>

<h4>4. Completed <code>phieu-canh-bao-slo.md</code></h4>
<pre><code class="language-text"># Phiếu vận hành Cảnh báo &amp; SLO — LabFlow (Chương 9)

## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1)
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).

## 2. Cảnh báo mất lưu lượng, hợp đồng annotation &amp; bẫy tắt tiếng (Bài 9.1)
- Biểu thức cảnh báo mất lưu lượng &#96;TrafficStopped&#96;: &#96;sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0&#96; kèm &#96;for: 5m&#96; để bắt tình huống DNS/nginx/Cloudflare cắt đứt toàn bộ lưu lượng (khi mọi chỉ số lỗi nội bộ đều trông xanh); &#96;for: 5m&#96; lọc bỏ các cú chớp ngắn khi khởi động lại container lúc deploy.
- Bốn trường annotation bắt buộc trên mọi &#96;page&#96; để đọc được ngay trên màn hình khoá lúc 3 giờ sáng: &#96;summary&#96; (cái gì hỏng &amp; tệ tới đâu), &#96;dashboard&#96; (link bảng theo dõi), &#96;runbook&#96; (link sổ tay xử lý từng bước), và &#96;query&#96; (truy vấn LogQL/log dán vào chạy ngay).
- Quy định chống bẫy "tắt tiếng chỉ đêm nay thôi": mọi lệnh silence bắt buộc có thời hạn kết thúc (&#96;expiresAt&#96;, tối đa ≤ 7 ngày), ghi rõ &#96;reason&#96; và &#96;fixNote&#96; (cái gì phải sửa trước khi hết hạn); tuyệt đối không tạo silence vô thời hạn.

## 3. Ba cách suy ra ngưỡng &amp; bẫy cửa sổ nhiễm bẩn (Bài 9.2)
- Cách 1 (từ dữ liệu 14 ngày): đo &#96;quantile_over_time(0.99, ...)&#96; trên 14 ngày vận hành bình thường, lấy giờ bình thường tệ nhất &#96;1310ms&#96; × &#96;1,5&#96; = &#96;1965ms&#96; (~&#96;2,0s&#96;) và ghi rõ nguồn gốc vào annotation; trước khi tin phân vị lịch sử phải nhìn đồ thị để tránh bẫy cửa sổ nhiễm bẩn (nếu median đã vượt giới hạn người dùng như &#96;2170ms &gt; 1000ms&#96; thì bỏ Cách 1, chuyển sang Cách 2).
- Cách 2 (từ mức người dùng chịu được): yêu cầu lưu ghi chú dưới &#96;1000ms&#96; (&#96;1 giây&#96;), bất kể &#96;p99&#96; hiện tại đang là &#96;989,4ms&#96; — khoảng dư chỉ còn &#96;10,6ms&#96; (&#96;1,06%&#96;), báo hiệu chỉ cách một ngày xấu trời là vi phạm lời hứa.
- Cách 3 (tốc độ thay đổi &#96;predict_linear&#96;): dùng &#96;predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024&#96; (&#96;512 MB&#96;) để bỏ qua răng cưa GC khoẻ mạnh (độ dốc ≈ 0) nhưng báo trước 4 giờ khi có rò rỉ thật; và &#96;predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0&#96; để báo từ tối hôm trước thay vì chết giữa chừng như sự cố 18/08/2026 lúc đĩa VPS tụt còn &#96;1,8 GB&#96;.

## 4. Phá bẫy phần trăm bằng hai con số &amp; lịch rà soát ngưỡng (Bài 9.2)
- &#96;error_rate &gt; 1%&#96; sai vì ở 0,5 rps lúc 4 giờ sáng chỉ cần 2 lỗi trong 5 phút đã cho tỉ lệ 1,33% và đánh thức vô cớ, trong khi ở 500 rps 1% là 5 lỗi/giây; phải đòi cả hai điều kiện: &#96;tỉ lệ 5xx &gt; 0,01&#96; VÀ &#96;số lỗi/giây &gt; 0,1&#96; (ít nhất 6 lỗi/phút).
- Buổi rà soát ngưỡng đặt lịch mỗi quý (và kiểm tra lại cảnh báo im ắng sau 6 tháng) hỏi đúng 2 câu: (1) Cảnh báo này đã từng nổ chưa — nếu 6 tháng im bặt thì thử có chủ ý xem nó chỉnh tốt hay đã hỏng? (2) Khi nó nổ, có ai hành động không — nếu toàn xác nhận rồi bỏ qua thì hạ xuống &#96;ticket&#96;.

## 5. SLO, ngân sách lỗi &amp; SLI trung thực của LabFlow (Bài 9.3)
- Chọn SLO cho LabFlow trên một VPS deploy thủ công: &#96;99,5%&#96; (216 phút = 3,6 giờ/30 ngày — trung thực) hoặc &#96;99,9%&#96; (43,2 phút/30 ngày — mục tiêu tham vọng, một lần quay lui 10 phút tốn gần 1/4 tháng). KHÔNG chọn &#96;99,99%&#96; vì chỉ cho phép 4,32 phút/tháng — bất khả thi với một VPS và thao tác deploy/quay lui thủ công.
- Công thức SLI khả dụng trung thực: &#96;sum(rate(http_requests_total{code!~"5..", route!~"/health.*|/metrics"}[30d])) / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[30d]))&#96; — bắt buộc loại trừ &#96;/health&#96;, &#96;/health/*&#96; và &#96;/metrics&#96; vì mỗi endpoint quét 15 giây tạo 5.760 request thành công tức thì mỗi ngày, làm phồng SLI giả tạo (như 99,62% che giấu 99,40% thật của người dùng).

## 6. Tốc độ đốt đa cửa sổ &amp; quyết định đóng băng trung thực (Bài 9.3)
- Ba ngưỡng tốc độ đốt chuẩn Google SRE ở SLO &#96;99,9%&#96; (&#96;ngân sách = 0,001&#96;): &#96;14,4×&#96; (lỗi &#96;1,44%&#96;, đốt 2% ngân sách trong 1h) trên cặp &#96;1h + 5m&#96; → &#96;page&#96;; &#96;6×&#96; (lỗi &#96;0,60%&#96;, đốt 5% trong 6h) trên cặp &#96;6h + 30m&#96; → &#96;page&#96;; &#96;1×&#96; (lỗi &#96;0,10%&#96;, đốt 10% trong 3 ngày) trên cửa sổ &#96;3d&#96; → &#96;ticket&#96;. Cửa sổ dài (&#96;1h&#96;) lọc các cú chớp 30 giây mà không cần &#96;for:&#96;, và vẫn nổ sau khoảng 1 phút khi sập toàn phần; cửa sổ ngắn (&#96;5m&#96;) làm cảnh báo tắt vài phút sau khi sửa xong.
- Quy tắc dùng ngân sách: còn nhiều (vd 38/43 phút) → tiếp tục ship tính năng; gần cạn (vd ≤ 15% hoặc 4/43 phút) → đóng băng deploy và sửa độ tin cậy; tháng nào cũng còn nguyên 100% → xem lại SLO quá lỏng hoặc đang ship quá chậm. Khi tuyên bố đóng băng trên cửa sổ trượt 30 ngày, phải ghi chú ngày sự cố và nêu rõ ngày gỡ đóng băng (ngày sự cố + 30 ngày) để không nhầm số học trượt cửa sổ là "bản vá đã phát huy tác dụng".

## 7. Chữa mệt mỏi vì cảnh báo: gom nhóm, ức chế &amp; trực ca 1 người (Bài 9.4)
- Ba mốc tỉ lệ hành động được: &#96;&gt; 70%&#96; khoẻ mạnh (tin máy nhắn tin), &#96;30–70%&#96; đang suy tàn (bắt đầu đọc lướt), &#96;&lt; 30%&#96; đã chết (bỏ lỡ sự cố thật). Bốn nguyên nhân gây mệt mỏi: ngưỡng quá chặt, cảnh báo theo nguyên nhân thay vì triệu chứng, không gom nhóm, và cảnh báo về lịch chạy đoán trước được (backup/cron 03:00).
- Cấu hình Alertmanager: &#96;group_by: ['alertname', 'severity']&#96;, &#96;group_wait: 30s&#96;, &#96;group_interval: 5m&#96;, &#96;repeat_interval: 4h&#96; (và &#96;1h&#96; cho &#96;page&#96;), kèm &#96;inhibit_rules&#96; lấy &#96;alertname="SiteUnreachable"&#96; ức chế toàn bộ các &#96;severity="page"&#96; khác cùng &#96;service&#96; để 11 cảnh báo sự cố thu gọn thành 1 lần gọi.
- Định tuyến trực ca 1 người: mặc định gửi im lặng về &#96;morning-digest&#96; (gom email 08:00), chỉ 3 luật &#96;severity="page"&#96; đi tới &#96;phone&#96; (SMS/cuộc gọi xuyên chế độ Không làm phiền / DND). Slack KHÔNG phải máy nhắn tin vì tin nhắn lúc 02:14 nằm im chờ người mở ứng dụng tới 09:30 sáng hôm sau.

## 8. Bốn cách chữa kỹ thuật thay vì gọi dậy &amp; buổi rà soát 10 phút hằng tháng (Bài 9.4)
- Bốn cách chữa kỹ thuật gỡ bỏ vĩnh viễn cảnh báo thừa: &#96;RETRY&#96; (cổng LLM tự chuyển sang model/cổng dự phòng khi thượng nguồn lỗi thoáng qua → chỉ ghi dashboard), &#96;DEGRADE&#96; (mất Redis → lùi về đọc PostgreSQL và đếm chỉ số suy giảm đưa vào bản tổng hợp sáng), &#96;SHED&#96; (quá tải → trả 503 cho phần lưu lượng dư để bảo vệ phần lõi), &#96;QUEUE&#96; (job embedding nền lỗi → đưa vào hàng đợi thử lại và xử lý dạng &#96;ticket&#96;).
- Quy trình rà soát 10 phút cuối tháng: (1) Với mọi cảnh báo đã nổ, đếm số lần nổ và số lần dẫn tới hành động — nếu bằng 0 thì XOÁ hoặc hạ xuống &#96;morning-digest&#96; (tuyệt đối không tắt tiếng để giấu nợ); (2) Với mọi sự cố do người dùng báo bị lọt, chỉ thêm đúng cảnh báo lẽ ra đã bắt được nó sau khi qua đủ 4 câu hỏi Bài 9.1.</code></pre>

<h4>5. Passing verification outputs (macOS arm64, Node 26.8.1)</h4>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | StableElevated5xx        -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=8 pageCount=3 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; OK
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; OK
TASK 1 AUDIT : PASS</div>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=996.5ms worst=1310ms derived=1965ms tainted=false rec=1965ms -&gt; OK
2A TAINTED| median=2170ms worst=2400ms tainted=true rec=1000ms method=user-requirement-fallback -&gt; OK
2B USER   | observedP99=989.4ms limit=1000ms headroom=10.6ms (1.06%) atRisk=true -&gt; OK
2C SAWTOOTH| slope=6.79MB/h proj4h=353.79MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=84MB/h proj4h=660MB limit=512MB alert=true -&gt; OK
2C DISK   | slope=-0.9GB/h proj24h=-19.8GB wall=0GB alert=true -&gt; OK
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=false expected=false -&gt; OK
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : PASS</div>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=   432m 1d= 14.4m 1h=   36s rollback10m=  2.3% vpsOk=true -&gt; OK
3A SLO    |  99.50% -&gt; 30d=   216m 1d=  7.2m 1h=   18s rollback10m=  4.6% vpsOk=true -&gt; OK
3A SLO    |  99.90% -&gt; 30d=  43.2m 1d= 1.44m 1h=  3.6s rollback10m= 23.1% vpsOk=true -&gt; OK
3A SLO    |  99.95% -&gt; 30d=  21.6m 1d= 0.72m 1h=  1.8s rollback10m= 46.3% vpsOk=true -&gt; OK
3A SLO    |  99.99% -&gt; 30d=  4.32m 1d= 0.14m 1h= 0.36s rollback10m=231.5% vpsOk=false -&gt; OK
3B SLI    | naive=99.62% (hides breach!) honest=99.40% excluded=17280 userReqs=30000 userErr=180 -&gt; OK
3C BURN   | deploy_blip_30s    -&gt; sev=none   win=null   burn=    2x alert=none -&gt; OK
3C BURN   | total_outage_5m    -&gt; sev=page   win=1h+5m  burn= 83.3x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | slow_bleed_6h      -&gt; sev=page   win=6h+30m burn=  7.5x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | quiet_trickle_3d   -&gt; sev=ticket win=3d     burn=  1.5x alert=ErrorBudgetBurningSlowly -&gt; OK
3D POLICY | ship=ship-features freeze=freeze-deploys (rem=4m recover=2026-10-03) untouched=review-slo-or-ship-faster -&gt; OK
TASK 3 AUDIT : PASS</div>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=17.2% (dead) remove=4 projectedAfter=83.3% newApproved=[SiteUnreachable] -&gt; OK
4B CONFIG | default=morning-digest group_by=[alertname,severity] inhibit=1 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; OK
4B STORM  | input=11 inhibited=10 sent=1 receiver=phone alert=SiteUnreachable -&gt; OK
4B GROUP  | input=6 sent=1 itemCount=6 receiver=morning-digest -&gt; OK
4C FIX    | transient_upstream_llm       -&gt; strategy=RETRY   tier=dashboard -&gt; OK
4C FIX    | redis_unavailable            -&gt; strategy=DEGRADE tier=ticket    -&gt; OK
4C FIX    | traffic_overload             -&gt; strategy=SHED    tier=ticket    -&gt; OK
4C FIX    | background_embedding_failed  -&gt; strategy=QUEUE   tier=ticket    -&gt; OK
TASK 4 AUDIT : PASS</div>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=false missing=0 -&gt; OK
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=false missing=0 -&gt; OK
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=false missing=0 -&gt; OK
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=false missing=0 -&gt; OK
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=false missing=0 -&gt; OK
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=false missing=0 -&gt; OK
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=false missing=0 -&gt; OK
OPS SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=10 phone=1 slack=0 alert=SiteUnreachable contract=true -&gt; OK
PHASE 4 TICKET| http=200 digest=2 phone=1 slack=0 -&gt; OK
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Dual-SLI error budget (Availability + Latency):</strong> extend <code>computeHonestSli()</code> so a request counts as "good" only if it is non-5xx <em>and</em> completed in <code>&lt; 1000ms</code> (using histogram bucket <code>le="1"</code> while still excluding <code>/health*</code> and <code>/metrics</code>). Compare your combined SLI against availability-only SLI. <em>Done when:</em> you can show an endpoint with <code>100%</code> HTTP 200s that still burns error budget when <code>3%</code> of requests exceed <code>1s</code>.</li>
  <li><strong>State-machine <code>for: 5m</code> + <code>repeat_interval</code> simulator:</strong> extend <code>serve-alert-demo.mjs</code> with a simulated clock so an alert enters <code>pending</code> first and only promotes to <code>firing</code> after 5 consecutive 1-minute evaluations, and does not re-post to <code>/webhook/phone</code> until <code>repeat_interval_sec</code> elapses. <em>Done when:</em> a 3-minute spike stays <code>pending</code> (<code>0</code> webhooks), while a 6-minute outage posts once at minute 5 and does not spam again at minute 6.</li>
  <li><strong>Silence-expiry watcher cron:</strong> write a small Node script that reads <code>configs/alert-rules.labflow.json</code> and emits a <code>morning-digest</code> warning for any silence expiring within the next 24 hours (or already expired), listing its <code>fixNote</code> so temporary silences never turn into forgotten debt. <em>Done when:</em> testing with an expired silence and a 12-hour-left silence prints both reminders cleanly.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real engineering teams (including FPT Software outsourcing projects and solo SaaS operations like <code>cuongthai.com</code>), senior backend engineers are judged less on how many alerts they create and more on how few <em>false</em> alerts wake the team. Junior setups almost always copy CPU/memory thresholds from blog posts and pipe them into Slack; production teams derive thresholds from SLIs/SLOs, enforce runbook links on every page, and prune noisy rules every month.</p>
<ul>
  <li><strong>Interview Q1: "Why shouldn&#39;t we page on CPU &gt; 80% or 5xx error rate &gt; 1%?"</strong><br><em>Model answer:</em> High CPU is an internal cause that may affect zero users (e.g., a healthy batch job), so it belongs on a dashboard. A bare <code>&gt; 1%</code> error rate fails at low traffic — at 0.5 rps overnight, two stray errors hit 1.33% and wake someone unnecessarily. Page on user-facing symptoms paired with minimum volume or multi-window SLO burn rates instead.</li>
  <li><strong>Interview Q2: "Explain how multi-window burn-rate alerting works and why it needs two windows."</strong><br><em>Model answer:</em> Given an SLO (e.g., 99.9% → 0.1% monthly error budget), burn rate measures how fast we spend that budget (<code>14.4×</code> spends 2% of the month in 1 hour). The long window (<code>1h</code>) filters out 30-second deploy blips without a <code>for:</code> delay, and still crosses in about a minute on a total outage. The short window (<code>5m</code>) does not make it fire sooner, because both must hold; it makes the page stop within minutes of the fix instead of burning on for most of an hour.</li>
  <li><strong>Interview Q3: "Your on-call team gets 30 pages a month and ignores most of them. How do you fix alert fatigue?"</strong><br><em>Model answer:</em> Measure the actionable ratio first (<code>&lt; 30%</code> means the pager is broken). Delete or demote zero-action alerts instead of muting them with indefinite silences, add Alertmanager <code>group_by</code> and <code>inhibit_rules</code> so one root outage triggers one page instead of a storm, fix recurring noise in code (retry, degrade, shed load, queue), and run a 10-minute monthly review.</li>
  <li><strong>Interview Q4: "Your <code>inhibit_rules</code> let <code>SiteUnreachable</code> suppress all other <code>severity=&quot;page&quot;</code> alerts on the same service — including <code>PostgresUnreachable</code>. If the database crashes at 03:00 AM and takes the site down, doesn&#39;t inhibition hide the real root cause?"</strong><br><em>Model answer:</em> Yes, that is the exact trade-off of broad inhibition: you trade an 11-alert storm for 1 calm wake-up call, at the risk of masking a co-firing root-cause alert like <code>PostgresUnreachable</code>. You mitigate it in three ways: (1) put dependency health (<code>labflow_postgres_up</code>, Redis, disk) at the top of the <code>SiteUnreachable</code> dashboard and step 1 of its runbook — Alertmanager still shows inhibited alerts in its UI rather than deleting them; (2) include active dependency status or a direct query link inside the <code>SiteUnreachable</code> notification template; or (3) narrow <code>target_matchers</code> (e.g., inhibit downstream symptom rules like <code>RouteLatencyHigh</code> and <code>ErrorBudgetBurningFast</code> while leaving a separate critical-dependency label uninhibited if your team prefers two distinct calls).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Actionability</span><span class="v">The mandatory test for every page: is there a concrete action a human must take right now?</span></div>
  <div class="kv"><span class="k">Symptom vs. Cause</span><span class="v">Page on user-felt symptoms (outage, error burn rate), keep internal causes (CPU, pool wait) on dashboards.</span></div>
  <div class="kv"><span class="k">Derived threshold</span><span class="v">A limit calculated from your own 14-day baseline, a user requirement, or rate-of-change (<code>predict_linear</code>) — never copied from a blog.</span></div>
  <div class="kv"><span class="k">SLI / SLO / Error budget</span><span class="v">SLI = measured good-event ratio (excluding <code>/health*</code> and <code>/metrics</code>); SLO = target (e.g., 99.9%/30d); budget = <code>100% − SLO</code> (43.2m).</span></div>
  <div class="kv"><span class="k">Multi-window burn rate</span><span class="v">Pairing a long window (ignore blips) and a short window (stop soon after the fix) to replace dozens of static error thresholds with two rules.</span></div>
  <div class="kv"><span class="k">Actionable ratio</span><span class="v">Fraction of alerts leading to real action: <code>&gt; 70%</code> healthy, <code>30–70%</code> decaying, <code>&lt; 30%</code> dead.</span></div>
  <div class="kv"><span class="k">Grouping &amp; Inhibition</span><span class="v">Alertmanager rules that merge related alerts (<code>group_by</code>) and suppress downstream pages when a root alert like <code>SiteUnreachable</code> is firing.</span></div>
  <div class="kv"><span class="k">Solo morning-digest</span><span class="v">Silent default routing (08:00 batch) for a 1-person project so only ≤ 3 critical pages can bypass Do Not Disturb.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An alert is a promise to wake a human: cap solo <code>page</code> rules at 3 user-facing symptoms with <code>for: 5m</code> (or multi-window), 4 mandatory annotations, a zero-traffic guard, and expiring silences.</li>
  <li>Never copy blog thresholds: derive limits from 14-day data (after checking for tainted windows), user requirements, or OLS <code>predict_linear</code>, and always pair percentages with an absolute error-rate floor.</li>
  <li>Choose an honest SLO your VPS can actually hold, exclude <code>/health*</code> and <code>/metrics</code> from your SLI, replace ad-hoc thresholds with <code>14.4×</code> / <code>6×</code> / <code>1×</code> burn-rate alerts, and track exact 30-day rolling freeze recovery dates.</li>
  <li>Beat alert fatigue by deleting/demoting zero-action rules in a 10-minute monthly review, collapsing outage storms with Alertmanager <code>group_by</code> and <code>inhibit_rules</code>, and eliminating avoidable pages with <code>RETRY</code>, <code>DEGRADE</code>, <code>SHED</code>, and <code>QUEUE</code>.</li>
  <li>Never call Slack a pager: route solo defaults to <code>morning-digest</code> and route your ≤ 3 pages to a channel that genuinely bypasses Do Not Disturb.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Foundational reference on symptom-based alerting, keeping pager volume actionable, and linking alerts to SLOs.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Prometheus Official Documentation — Overview</span><span class="lc-sub">Architecture of Prometheus alerting rules, PromQL functions (histogram_quantile, predict_linear), and Alertmanager grouping/inhibition.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus Metric Types</span><span class="lc-sub">Reference for counters, gauges, and histogram buckets underlying availability SLIs and burn-rate calculations.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài thực hành tổng hợp · Cảnh báo: một lời hứa sẽ đánh thức ai đó</span>
<h2>Cảnh báo &amp; SLO cho LabFlow: ngưỡng suy ra, tốc độ đốt đa cửa sổ, chữa mệt mỏi &amp; trực ca 1 người</h2>
<p class="lead">Chữa toàn bộ hệ thống cảnh báo đang hỏng của LabFlow bằng thuần Node.js, không cần cài thêm gói ngoài: rút 7 luật gọi dậy chép từ blog xuống đúng 3 luật triệu chứng cốt lõi kèm cảnh báo mất lưu lượng và quy định tắt tiếng có hạn; suy ra ngưỡng theo 3 cách (baseline 14 ngày có bắt bẫy cửa sổ nhiễm bẩn, giới hạn người dùng 1 giây, hồi quy tuyến tính <code>predictLinear</code>) và phá bẫy phần trăm lúc 4 giờ sáng; tính bảng ngân sách SLO 30 ngày, SLI trung thực loại trừ <code>/health*</code> và <code>/metrics</code> cùng cảnh báo tốc độ đốt đa cửa sổ (<code>14,4×</code> / <code>6×</code> / <code>1×</code>); kéo tỉ lệ hành động được từ mức chết <code>17,2%</code> lên <code>83,3%</code>, thu gọn cơn bão 11 cảnh báo thành đúng 1 cuộc gọi điện thoại xuyên Không làm phiền qua gom nhóm &amp; ức chế của Alertmanager, và kiểm chứng sống toàn bộ đường ống qua HTTP trên <code>127.0.0.1:19530–19531</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi sửa xong các lượt thăm dò sức khoẻ ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-8">Lab 8</a>, dự án <strong>LabFlow</strong> (backend đặt phòng lab và mượn thiết bị đồ án SWP391 chạy trên một VPS 6 GB — Cloudflare → <code>nginx</code> → Docker Compose → Express/Node + PostgreSQL qua Prisma + Redis + cổng LLM, phản chiếu đúng kiến trúc <code>cuongthai.com</code>) bước vào tuần thi và gặp ngay một thảm hoạ cảnh báo:</p>
<ol>
  <li><strong>Bảy luật gọi dậy ồn ào, một cú sập im lặng và một lệnh tắt tiếng vĩnh viễn:</strong> một bạn trong nhóm chép nguyên "bộ luật Prometheus mẫu" trên blog (<code>CpuHigh80</code>, <code>LatencyP99Over500ms</code>, <code>ErrorRateOver1Pct</code>, <code>DiskOver80Pct</code>, <code>RssOver400Mb</code>), gắn tất cả là <code>severity: page</code> (gọi dậy ngay), đặt <code>for: 0</code> hoặc <code>1m</code>, và bỏ trống hoàn toàn link bảng theo dõi, sổ tay xử lý (runbook) lẫn truy vấn log. Tệ hơn, <code>LatencyP99Over500ms</code> nổ liên tục từng giờ (vì <code>p99</code> bình thường của LabFlow đo ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Bài 4.2</a> là <code>989,4ms</code>), nên có người tắt tiếng (silence) nó "chỉ đêm nay thôi" với <code>expiresAt: null</code> rồi quên bẵng. Trong khi đó, một lỗi định tuyến nginx lúc 02:14 kéo lưu lượng về 0 — mọi cảnh báo tỉ lệ lỗi đều xanh rì, tới 09:30 sáng người dùng báo mới phát hiện!</li>
  <li><strong>Bẫy phần trăm lúc 4 giờ sáng và đâm tường tài nguyên không báo trước:</strong> lúc 04:00 sáng (<code>0,5 rps</code>, 150 request trong 5 phút), chỉ cần 2 request 500 lạc đã cho <code>1,33% &gt; 1%</code> và gọi dậy vô cớ. Ngược lại, ngưỡng cứng <code>RSS &gt; 400MB</code> kêu liên tục theo nhịp răng cưa GC khoẻ mạnh nhưng lại không báo trước khi tiến trình chạm trần container <code>512 MB</code> hay sự cố đầy đĩa VPS như ngày <strong>18/08/2026</strong> thật trên <code>cuongthai.com</code> (đĩa tụt còn <code>1,8 GB</code> giữa lúc dựng Next.js rồi chết vì <code>no space left on device</code>).</li>
  <li><strong>SLO 99,99% làm cảnh và SLI bị bơm phồng:</strong> ai đó đặt SLO (Service Level Objective — mục tiêu mức dịch vụ) là <code>99,99%</code> (chỉ <code>4,32 phút/tháng</code>) trên một VPS deploy thủ công nơi một lần quay lui (rollback) tốn ~10 phút, đồng thời quên loại <code>/health</code>, <code>/health/ready</code> và <code>/metrics</code> (<code>3 × 5.760 = 17.280</code> request trả 200 tức thì mỗi ngày) khỏi SLI (Service Level Indicator — chỉ báo mức dịch vụ), khiến bảng báo xanh <code>99,62%</code> trong khi người dùng thật đang chịu <code>99,40%</code>!</li>
  <li><strong>Hệ thống gọi dậy đã chết và cơn bão 11 tin nhắn Slack trong 90 giây:</strong> cả tháng qua có <code>29</code> cảnh báo nổ mà chỉ <code>5</code> lần dẫn tới hành động (tỉ lệ hành động được <code>17,2%</code> — rơi sâu dưới ngưỡng chết <code>&lt; 30%</code>). Khi sự cố thật xảy ra, <code>11</code> cảnh báo dội vào kênh <code>#labflow-alerts</code> trên Slack trong 90 giây vì Alertmanager để trống <code>group_by</code>, không có <code>inhibit_rules</code> (luật ức chế), và đẩy thẳng <code>severity="page"</code> vào Slack thay vì kênh điện thoại xuyên chế độ Không làm phiền (DND).</li>
</ol>
<p>Giữ bốn liên tưởng đời thường này trong đầu suốt buổi lab:</p>
<ul>
  <li><strong>Cảnh báo = chuông báo cháy:</strong> nếu cứ nấu mì gói bốc khói là chuông reo inh ỏi, cả khu trọ sẽ rút phích cắm — tới hôm cháy thật chẳng ai chạy.</li>
  <li><strong>SLO &amp; ngân sách lỗi (error budget) = hạn mức ngày phép / ngân sách chi tiêu tháng:</strong> không phải để khoe "0 lỗi là giỏi", mà để biến tranh cãi cảm tính ("deploy tiếp hay dừng?") thành một con số chung (<code>43,2 phút</code> ở <code>99,9%</code> hoặc <code>3,6 giờ</code> ở <code>99,5%</code>).</li>
  <li><strong>Tốc độ đốt đa cửa sổ (multi-window burn rate) = kim xăng + tốc độ kim tụt:</strong> kim tụt nhanh gấp <code>14,4×</code> bình thường suốt 5 phút VÀ kéo trung bình 1 giờ vượt vạch đỏ ⇒ thủng bình xăng thật (gọi ngay); còn xe lên dốc làm kim giật 30 giây thì chưa gọi.</li>
  <li><strong>Gom nhóm &amp; ức chế (grouping &amp; inhibition) = cầu dao tổng cúp điện:</strong> khi cả toà nhà mất điện (<code>SiteUnreachable</code>), bạn chỉ cần 1 cuộc gọi "mất điện tổng", không cần 10 tin nhắn riêng lẻ "tủ lạnh tắt", "Wi-Fi tắt", "đèn hành lang tắt".</li>
</ul>
<div class="callout danger">
  <p><strong>Góc kẻ xấu / bảo mật — ba cách hệ thống cảnh báo cẩu thả bị lợi dụng:</strong> (1) <strong>Tung hoả mù bằng bão cảnh báo (alert flooding):</strong> nếu bạn gọi dậy theo phần trăm không kèm số đếm tối thiểu hoặc cảnh báo trên lưu lượng <code>4xx</code>, kẻ tấn công có thể cố tình gửi nhiễu lúc 3 giờ sáng để gây mệt mỏi và giấu hành vi xâm nhập thật giữa hàng chục thông báo bị bỏ qua. (2) <strong>Lộ API silence / webhook của Alertmanager ra mạng công khai:</strong> nếu không khoá trong mạng nội bộ và xác thực, kẻ xấu có thể tự tạo silence vô thời hạn để "bịt mắt" toàn bộ hệ thống giám sát trước khi tấn công, hoặc giả mạo cảnh báo (alert spoofing) gắn link runbook chứa mã độc. (3) <strong>Rò rỉ PII và thông tin nội bộ qua annotation:</strong> nhồi nguyên chuỗi truy vấn chứa email người dùng, token hoặc IP nội bộ vào trường <code>summary</code> sẽ đẩy dữ liệu nhạy cảm ra thẳng máy chủ Slack/SMS bên thứ ba.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 2–2,5 giờ (Nhiệm vụ 1–3 luyện phân loại, suy ngưỡng và tốc độ đốt SLO; Nhiệm vụ 4–6 luyện chữa mệt mỏi, cấu hình Alertmanager, điền phiếu vận hành và kiểm chứng HTTP sống). Bài lab luyện trực tiếp đủ 4 bài của Chương 9: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1 Một cảnh báo là lời hứa sẽ đánh thức ai đó</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2 Ngưỡng suy ra được thay vì đoán mò</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3 SLO, ngân sách lỗi, tốc độ đốt</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 Mệt mỏi vì cảnh báo, và trực ca khi chỉ có một người</a>. Đồng thời nối trực tiếp với <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3 (mức log error — cùng một lời hứa)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Bài 4.2 (phân vị p50/p95/p99)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Bài 4.5 (lưu lượng về 0 &amp; 5.760 lượt quét/ngày)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Bài 5.2 (răng cưa RSS &amp; hạn mức container)</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Bài 8.5 (kiểm từ bên ngoài 2 vùng)</a>; xem thêm liên kết chéo <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Gỡ lỗi có phương pháp 10.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>, và <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">Thiết kế API 12.7</a>. Bảng theo dõi đọc cạnh các cảnh báo này sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Chương 10</a>, và quy trình chẩn đoán sự cố bắt đầu ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Chương 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Phân loại &amp; hợp đồng</span><span class="lz-d">Áp 4 câu hỏi → 3 bậc, giữ tối đa 3 <code>page</code>, thêm <code>TrafficStopped</code> + 4 annotation, chặn silence vô hạn.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Suy ngưỡng 3 cách</span><span class="lz-d">Tính baseline 14 ngày <code>×1,5</code> (bắt cửa sổ nhiễm bẩn), đo khoảng dư <code>1s</code>, chạy <code>predictLinear</code>, phá bẫy 4 giờ sáng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">SLO &amp; tốc độ đốt</span><span class="lz-d">Tính ngân sách 30 ngày, loại <code>/health*</code>+<code>/metrics</code> khỏi SLI, cài <code>14,4×</code>/<code>6×</code>/<code>1×</code> &amp; ngày gỡ đóng băng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Mệt mỏi &amp; định tuyến</span><span class="lz-d">Kéo tỉ lệ hành động <code>17,2%</code>→<code>83,3%</code>, ức chế bão <code>11→1</code> cuộc gọi, mặc định im lặng về <code>morning-digest</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Phiếu vận hành</span><span class="lz-d">Hoàn thiện đủ 8 mục trong <code>phieu-canh-bao-slo.md</code> bằng thông số LabFlow và đạt <code>8/8</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm chứng HTTP sống</span><span class="lz-d">Chạy bộ đánh giá + Mini-Alertmanager webhook thật trên <code>127.0.0.1:19530–19531</code> đủ 4 pha.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Điện thoại (Page)</span><span class="lz-v">Tối đa <strong>3 luật</strong> (<code>SiteUnreachable</code>, <code>ErrorBudgetBurningFast</code>, <code>PostgresUnreachable</code>) → gọi/SMS xuyên Không làm phiền kèm đủ 4 annotation.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng · Ức chế &amp; Gom nhóm</span><span class="lz-v"><code>SiteUnreachable</code> ức chế mọi <code>page</code> hạ nguồn cùng <code>service</code>; <code>group_by: ['alertname','severity']</code> gộp các cảnh báo trùng loại.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Tổng hợp sáng (Ticket)</span><span class="lz-v">Đích mặc định im lặng (email gom lúc 08:00): <code>ErrorBudgetBurningSlowly</code> (3 ngày <code>1×</code>), <code>DiskWillFillIn24h</code>, <code>MemoryWillOomIn4h</code>, <code>TrafficStopped</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Chỉ bảng theo dõi</span><span class="lz-v">Không gửi thông báo: CPU%, răng cưa RSS, xu hướng event-loop lag, tỉ lệ dùng bể DB, số lần LLM tự thử lại — chỉ mở xem khi điều tra.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi áp dụng được 4 câu hỏi sàng lọc để phân loại cảnh báo vào <code>page</code> (gọi dậy), <code>ticket</code> (phiếu làm giờ hành chính), hay <code>dashboard</code> (chỉ vẽ đồ thị), giữ giới hạn ≤ 3 <code>page</code> cho đội 1 người kèm cảnh báo mất lưu lượng, đủ 4 annotation và chặn tắt tiếng vô thời hạn.</li>
  <li>Tôi suy ra được ngưỡng theo cả 3 cách (từ baseline 14 ngày nhân <code>1,5</code> có kiểm tra bẫy cửa sổ nhiễm bẩn, từ giới hạn người dùng chịu được, và từ độ dốc hồi quy tuyến tính <code>predictLinear</code> cho rò rỉ RAM và đầy đĩa) cùng công thức 2 điều kiện phá bẫy phần trăm lúc 4 giờ sáng.</li>
  <li>Tôi tính được bảng ngân sách lỗi SLO 30 ngày, đo SLI khả dụng trung thực sau khi loại <code>/health*</code> và <code>/metrics</code>, cài cảnh báo tốc độ đốt đa cửa sổ (<code>14,4×</code>, <code>6×</code>, <code>1×</code>), và ghi đúng ngày gỡ đóng băng trên cửa sổ trượt 30 ngày.</li>
  <li>Tôi chạy được buổi rà soát 10 phút hằng tháng để kéo tỉ lệ hành động được từ <code>&lt; 30%</code> (đã chết) lên <code>&gt; 70%</code> (khoẻ mạnh), cấu hình gom nhóm + ức chế Alertmanager + định tuyến 1 người (mặc định <code>morning-digest</code>, <code>phone</code> xuyên DND), và loại bỏ cảnh báo thừa bằng <code>RETRY</code> / <code>DEGRADE</code> / <code>SHED</code> / <code>QUEUE</code>.</li>
  <li>Tôi tự tay kiểm chứng toàn bộ luồng đánh giá và chuyển tiếp webhook Alertmanager trên HTTP thật tại <code>127.0.0.1:19530–19531</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt cả lab khi:</strong></p>
  <ul>
    <li>Cả 6 lệnh kiểm chứng (<code>01</code> đến <code>05</code> và <code>serve-alert-demo.mjs</code>) đều thoát với mã <code>0</code> mà không sửa bất kỳ script kiểm hay tệp nào trong <code>data/</code>.</li>
    <li><code>01-triage-and-contract.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (<code>pageCount=3</code>, <code>violations=0</code> ở cả luật lẫn silence, hai phép thử chống hardcode đều <code>OK</code>).</li>
    <li><code>02-derived-thresholds.mjs</code> in <code>TASK 2 AUDIT : PASS</code> (baseline sạch ra <code>1965ms</code>, cửa sổ nhiễm bẩn lùi về <code>1000ms</code>, khoảng dư <code>10,6ms</code>, bỏ qua răng cưa GC nhưng bắt rò rỉ <code>660MB</code> &amp; đĩa <code>-19,8GB</code>, chặn bẫy 4 giờ sáng).</li>
    <li><code>03-slo-and-burn-rate.mjs</code> in <code>TASK 3 AUDIT : PASS</code> (bảng SLO <code>99%</code>–<code>99,99%</code>, SLI thật <code>99,40%</code> so với <code>99,62%</code> giả, lọc cú chớp 30s, đúng các ngưỡng <code>1h+5m</code>/<code>6h+30m</code>/<code>3d</code>, ngày hồi phục <code>2026-10-03</code>).</li>
    <li><code>04-fatigue-and-routing.mjs</code> in <code>TASK 4 AUDIT : PASS</code> (<code>17,2%</code> → <code>83,3%</code>, cơn bão <code>11 → 1</code> cuộc gọi <code>phone</code>, 6 cảnh báo theo route gộp thành <code>1</code> <code>morning-digest</code>, khớp cả 4 cách chữa kỹ thuật).</li>
    <li><code>05-ops-audit.mjs</code> chấm <code>OPS SHEET SCORE: 8/8</code> và in <code>TASK 5 AUDIT : PASS</code>.</li>
    <li><code>serve-alert-demo.mjs</code> in <code>TASK 6 AUDIT : PASS</code> qua đủ 4 pha HTTP thật trên <code>127.0.0.1:19530–19531</code> với <code>phone=1</code>, <code>digest=2</code>, <code>slack=0</code>, và <code>contract=true</code>.</li>
  </ul>
</div>
<h4>Sản phẩm nộp (Các tệp bạn chỉnh sửa)</h4>
<ul>
  <li>Bốn tệp bạn tự sửa trong <code>obs-lab-9/</code>: <code>configs/alert-rules.labflow.json</code>, <code>configs/alertmanager.labflow.json</code>, <code>lib/alert-kit.mjs</code>, và <code>phieu-canh-bao-slo.md</code> (giữ nguyên toàn bộ <code>data/*.json</code> và 6 script kiểm).</li>
  <li>Kết quả terminal chứng minh <code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6 AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code>, không cần bật Docker — mọi script chỉ dùng module có sẵn của Node.js (<code>node:fs</code>, <code>node:http</code>, <code>node:path</code>, <code>node:url</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>). Nhiệm vụ 1–5 không mở cổng mạng; Nhiệm vụ 6 mở 2 máy chủ HTTP cục bộ ngắn hạn trên <code>127.0.0.1:19530–19531</code> và tự tắt sạch trong dưới 1 giây.</p>
<p class="note-ct"><strong>Ghi chú đo đạc &amp; tính lặp lại:</strong> mọi khối <code>.out</code> bên dưới đều được chép nguyên văn từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>). Vì cả 6 nhiệm vụ đều chạy trên dữ liệu JSON xác định và trao đổi HTTP cục bộ không phụ thuộc đồng hồ CPU, kết quả số trên máy bạn (macOS/Linux/Windows) sẽ khớp từng dòng. Hai khối YAML mẫu (<code>prometheus-rules.yml</code> và <code>alertmanager.yml</code>) ở Nhiệm vụ 3 và 4 là bản đối chiếu để triển khai lên VPS của bạn (máy soạn không chạy Prometheus/Docker nên không gắn <code>.out</code> cho hai khối YAML đó).</p>
<p>Kiểm tra phiên bản Node.js:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cấu trúc thư mục khởi đầu trong <code>obs-lab-9/</code>:</p>
<pre><code class="language-text">obs-lab-9/
├── configs/
│   ├── alert-rules.labflow.json       # ĐANG HỎNG: 7 page ồn ào, thiếu TrafficStopped, silence vô hạn
│   └── alertmanager.labflow.json      # ĐANG HỎNG: đẩy page vào Slack, group_by rỗng, thiếu inhibit_rules
├── data/
│   ├── latency-14d.json               # p99 từng giờ 14 ngày sạch (đỉnh 1310ms) + cửa sổ nhiễm bẩn (2400ms)
│   ├── resource-trends.json           # Răng cưa RSS khoẻ, rò rỉ RSS thật, đĩa VPS tụt ngày 18/08/2026
│   ├── traffic-windows.json           # Bẫy % 4h sáng vs cao điểm, phồng SLI, 4 ca tốc độ đốt
│   └── monthly-alert-log.json         # Lịch sử 30 ngày (29 lần nổ, 5 hành động), sự cố bị lọt, bão 11 cảnh báo
├── lib/
│   └── alert-kit.mjs                  # Bộ hàm khởi đầu có BUG &amp; TODO cố ý (Nhiệm vụ 1–4)
├── phieu-canh-bao-slo.md              # Phiếu vận hành 8 mục Chương 9 (Nhiệm vụ 5)
├── 01-triage-and-contract.mjs         # Script kiểm Nhiệm vụ 1
├── 02-derived-thresholds.mjs          # Script kiểm Nhiệm vụ 2
├── 03-slo-and-burn-rate.mjs           # Script kiểm Nhiệm vụ 3
├── 04-fatigue-and-routing.mjs         # Script kiểm Nhiệm vụ 4
├── 05-ops-audit.mjs                   # Script chấm Phiếu vận hành 8/8 (Nhiệm vụ 5)
└── serve-alert-demo.mjs               # Script kiểm chứng HTTP sống trên 127.0.0.1:19530–19531 (Nhiệm vụ 6)</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách dán và chạy duy nhất khối lệnh sau trong terminal. Toàn bộ tệp cấu hình hỏng, dữ liệu mẫu, thư viện có <code>TODO</code>, phiếu vận hành và 6 script kiểm đều nằm sẵn bên trong:</p>
<pre><code class="language-bash">mkdir -p obs-lab-9/configs obs-lab-9/data obs-lab-9/lib

cat &lt;&lt;'EOF' &gt; obs-lab-9/configs/alert-rules.labflow.json
{
  "service": "labflow",
  "rules": [
    {
      "alert": "CpuHigh80",
      "category": "cause",
      "expr": "avg(rate(process_cpu_seconds_total[5m])) &gt; 0.80",
      "for_minutes": 1,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "CPU is above 80%"
      }
    },
    {
      "alert": "LatencyP99Over500ms",
      "category": "symptom",
      "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 0.5",
      "for_minutes": 1,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "p99 &gt; 500ms (copied from blog)"
      }
    },
    {
      "alert": "ErrorRateOver1Pct",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{code=~&#92;"5..&#92;"}[5m])) / sum(rate(http_requests_total[5m])) &gt; 0.01",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "5xx error rate over 1%"
      }
    },
    {
      "alert": "DiskOver80Pct",
      "category": "cause",
      "expr": "1 - (node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"} / node_filesystem_size_bytes{mountpoint=&#92;"/&#92;"}) &gt; 0.80",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Disk usage &gt; 80%"
      }
    },
    {
      "alert": "RssOver400Mb",
      "category": "cause",
      "expr": "process_resident_memory_bytes &gt; 400000000",
      "for_minutes": 2,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Memory RSS &gt; 400MB"
      }
    },
    {
      "alert": "SiteUnreachable",
      "category": "symptom",
      "expr": "probe_success{service=&#92;"labflow&#92;"} == 0",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Site down"
      }
    },
    {
      "alert": "PostgresUnreachable",
      "category": "symptom",
      "expr": "labflow_postgres_up == 0",
      "for_minutes": 0,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "DB down"
      }
    }
  ],
  "silences": [
    {
      "id": "sil-001",
      "matcher": "alertname=LatencyP99Over500ms",
      "createdBy": "oncall-student",
      "createdAt": "2026-08-10T02:15:00Z",
      "expiresAt": null,
      "reason": "noisy tonight, mute for now",
      "fixNote": ""
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/configs/alertmanager.labflow.json
{
  "route": {
    "receiver": "slack",
    "group_by": [],
    "group_wait_sec": 0,
    "group_interval_sec": 30,
    "repeat_interval_sec": 120,
    "routes": [
      {
        "matchers": { "severity": "page" },
        "receiver": "slack",
        "repeat_interval_sec": 120
      },
      {
        "matchers": { "severity": "ticket" },
        "receiver": "slack",
        "repeat_interval_sec": 300
      }
    ]
  },
  "inhibit_rules": [],
  "receivers": [
    { "name": "slack", "channel": "#labflow-alerts", "bypassesDnd": false },
    { "name": "phone", "channel": "sms-call-dnd-bypass", "bypassesDnd": true },
    { "name": "morning-digest", "channel": "email-0800-batch", "bypassesDnd": false }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/latency-14d.json
{
  "windowDays": 14,
  "snapshotDate": "2026-08-25",
  "userNoteSaveLimitMs": 1000,
  "copiedBlogThresholdMs": 500,
  "normalObservedSummary": {
    "p50Ms": 15.2,
    "p95Ms": 21.7,
    "p99Ms": 989.4
  },
  "cleanHourlyP99Ms": [
    890, 912, 945, 970, 985, 989.4, 995, 1010,
    920, 960, 1020, 1045, 988, 975, 992, 1030,
    940, 980, 1060, 1110, 1005, 990, 965, 1085,
    955, 1015, 1140, 1185, 998, 982, 1040, 1210,
    972, 1050, 1190, 1245, 1012, 994, 1075, 1310
  ],
  "taintedHourlyP99Ms": [
    1850, 1920, 2010, 2140, 2190, 2230, 2280, 2310,
    1900, 1980, 2080, 2150, 2210, 2260, 2340, 2400
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/resource-trends.json
{
  "containerMemoryLimitMb": 512,
  "memoryHorizonSec": 14400,
  "diskHorizonSec": 86400,
  "healthySawtoothRssMb": [
    { "tSec": 0, "value": 280 },
    { "tSec": 300, "value": 325 },
    { "tSec": 600, "value": 368 },
    { "tSec": 900, "value": 285 },
    { "tSec": 1200, "value": 330 },
    { "tSec": 1500, "value": 372 },
    { "tSec": 1800, "value": 282 },
    { "tSec": 2100, "value": 328 },
    { "tSec": 2400, "value": 370 },
    { "tSec": 2700, "value": 284 },
    { "tSec": 3000, "value": 326 },
    { "tSec": 3300, "value": 369 },
    { "tSec": 3600, "value": 283 }
  ],
  "leakingRssMb": [
    { "tSec": 0, "value": 240 },
    { "tSec": 300, "value": 247 },
    { "tSec": 600, "value": 254 },
    { "tSec": 900, "value": 261 },
    { "tSec": 1200, "value": 268 },
    { "tSec": 1500, "value": 275 },
    { "tSec": 1800, "value": 282 },
    { "tSec": 2100, "value": 289 },
    { "tSec": 2400, "value": 296 },
    { "tSec": 2700, "value": 303 },
    { "tSec": 3000, "value": 310 },
    { "tSec": 3300, "value": 317 },
    { "tSec": 3600, "value": 324 }
  ],
  "vpsDiskAvailGb": [
    { "tSec": 0, "value": 7.2 },
    { "tSec": 3600, "value": 6.3 },
    { "tSec": 7200, "value": 5.4 },
    { "tSec": 10800, "value": 4.5 },
    { "tSec": 14400, "value": 3.6 },
    { "tSec": 18000, "value": 2.7 },
    { "tSec": 21600, "value": 1.8 }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/traffic-windows.json
{
  "percentageTrapCases": [
    {
      "id": "night_4am",
      "label": "04:00 AM quiet traffic (0.5 rps)",
      "err5xxCount": 2,
      "totalCount": 150,
      "windowSec": 300
    },
    {
      "id": "peak_noon",
      "label": "12:00 PM peak traffic (500 rps)",
      "err5xxCount": 1800,
      "totalCount": 150000,
      "windowSec": 300
    },
    {
      "id": "moderate_low_ratio",
      "label": "Evening traffic (25 rps, 0.6% error)",
      "err5xxCount": 45,
      "totalCount": 7500,
      "windowSec": 300
    }
  ],
  "sliRouteStats": [
    { "route": "/api/v1/bookings", "total": 14000, "err5xx": 90 },
    { "route": "/api/v1/equipment-loans", "total": 8000, "err5xx": 60 },
    { "route": "/api/v1/notes", "total": 8000, "err5xx": 30 },
    { "route": "/health", "total": 5760, "err5xx": 0 },
    { "route": "/health/ready", "total": 5760, "err5xx": 0 },
    { "route": "/metrics", "total": 5760, "err5xx": 0 }
  ],
  "burnRateCases": [
    {
      "id": "deploy_blip_30s",
      "label": "30-second deploy blip",
      "slo": 0.999,
      "rate5m": 0.02,
      "rate1h": 0.002,
      "rate30m": 0.004,
      "rate6h": 0.0005,
      "rate3d": 0.0002
    },
    {
      "id": "total_outage_5m",
      "label": "Total outage (5m elapsed)",
      "slo": 0.999,
      "rate5m": 1.0,
      "rate1h": 0.0833,
      "rate30m": 0.1667,
      "rate6h": 0.0139,
      "rate3d": 0.0012
    },
    {
      "id": "slow_bleed_6h",
      "label": "Partial DB timeouts (6h sustained)",
      "slo": 0.999,
      "rate5m": 0.0075,
      "rate1h": 0.0075,
      "rate30m": 0.0075,
      "rate6h": 0.0075,
      "rate3d": 0.0009
    },
    {
      "id": "quiet_trickle_3d",
      "label": "Quiet error trickle (3d sustained)",
      "slo": 0.999,
      "rate5m": 0.0015,
      "rate1h": 0.0015,
      "rate30m": 0.0015,
      "rate6h": 0.0015,
      "rate3d": 0.0015
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/data/monthly-alert-log.json
{
  "month": "2026-09",
  "firings": [
    { "alert": "CpuHigh80", "fired": 9, "actionTaken": 0, "cause": "cause_not_symptom" },
    { "alert": "LatencyP99Over500ms", "fired": 7, "actionTaken": 0, "cause": "threshold_too_tight" },
    { "alert": "NightlyBackupSlow", "fired": 5, "actionTaken": 0, "cause": "predictable_schedule" },
    { "alert": "DbPoolOver70Pct", "fired": 2, "actionTaken": 0, "cause": "cause_not_symptom" },
    { "alert": "ErrorBudgetBurningFast", "fired": 4, "actionTaken": 3, "cause": "user_symptom" },
    { "alert": "SiteUnreachable", "fired": 1, "actionTaken": 1, "cause": "user_symptom" },
    { "alert": "PostgresUnreachable", "fired": 1, "actionTaken": 1, "cause": "critical_dep" }
  ],
  "missedIncidents": [
    {
      "id": "INC-2026-0912",
      "date": "2026-09-12",
      "detectedBy": "user",
      "occurredAt": "02:14",
      "noticedAt": "09:30",
      "summary": "nginx misroute dropped traffic to zero; Slack alert sat unread until 09:30",
      "proposedAlert": {
        "name": "SiteUnreachable",
        "userImpacted": true,
        "gettingWorse": true,
        "actionableNow": true,
        "wakeAt3am": true
      }
    }
  ],
  "outageStormAlerts": [
    {
      "labels": { "alertname": "SiteUnreachable", "severity": "page", "service": "labflow", "route": "external" },
      "annotations": {
        "summary": "LabFlow unreachable from 2 external probe regions for 5m",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "labels": { "alertname": "ErrorBudgetBurningFast", "severity": "page", "service": "labflow", "route": "all" },
      "annotations": {
        "summary": "5xx burn rate 14.4x - 2% monthly budget in 1h",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "labels": { "alertname": "PostgresUnreachable", "severity": "page", "service": "labflow", "route": "db" },
      "annotations": {
        "summary": "Backend cannot reach PostgreSQL for 5m",
        "dashboard": "https://grafana.labflow.local/d/db-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down",
        "query": "{container=&#92;"labflow_postgres&#92;", level=&#92;"error&#92;"}"
      }
    },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/bookings" }, "annotations": { "summary": "High latency on bookings" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/equipment-loans" }, "annotations": { "summary": "High latency on loans" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/notes" }, "annotations": { "summary": "High latency on notes" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/courses" }, "annotations": { "summary": "High latency on courses" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/rooms" }, "annotations": { "summary": "High latency on rooms" } },
    { "labels": { "alertname": "RouteLatencyHigh", "severity": "page", "service": "labflow", "route": "/api/v1/auth/me" }, "annotations": { "summary": "High latency on auth" } },
    { "labels": { "alertname": "DbPoolWaitHigh", "severity": "page", "service": "labflow", "route": "db" }, "annotations": { "summary": "Prisma pool wait elevated" } },
    { "labels": { "alertname": "EventLoopLagHigh", "severity": "page", "service": "labflow", "route": "runtime" }, "annotations": { "summary": "Event loop lag elevated" } }
  ],
  "multiRouteGroupBatch": [
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/bookings" }, "annotations": { "summary": "Slow /bookings" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/equipment-loans" }, "annotations": { "summary": "Slow /equipment-loans" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/notes" }, "annotations": { "summary": "Slow /notes" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/courses" }, "annotations": { "summary": "Slow /courses" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/rooms" }, "annotations": { "summary": "Slow /rooms" } },
    { "labels": { "alertname": "RouteSlowDegraded", "severity": "ticket", "service": "labflow", "route": "/api/v1/auth/me" }, "annotations": { "summary": "Slow /auth/me" } }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/lib/alert-kit.mjs
// lib/alert-kit.mjs — Lab 9 starter toolkit (has intentional BUGs &amp; TODOs for Tasks 1–4)

/**
 * TASK 1A: Classify an alert candidate into 'page' | 'ticket' | 'dashboard'
 * using the 4 questions from Lesson 9.1.
 *
 * BUG: starter code pages on ANY condition where userImpacted or gettingWorse is true.
 */
export function classifyAlertTier({
  userImpacted,
  gettingWorse,
  actionableNow,
  wakeAt3am,
  realIssueLater = false,
}) {
  // TODO (Task 1A):
  // - Return 'page' ONLY if ALL 4 are true: userImpacted &amp;&amp; gettingWorse &amp;&amp; actionableNow &amp;&amp; wakeAt3am.
  // - Otherwise return 'ticket' if realIssueLater || (userImpacted &amp;&amp; !gettingWorse) || (actionableNow &amp;&amp; !wakeAt3am).
  // - Otherwise return 'dashboard'.
  if (userImpacted || gettingWorse) return 'page';
  return 'dashboard';
}

/**
 * TASK 1B: Audit LabFlow alert rules against Lesson 9.1 contract.
 *
 * BUG: starter code skips all checks and always says ok: true.
 */
export function auditAlertRules(config) {
  const rules = config.rules || [];
  const pageRules = rules.filter((r) =&gt; r.severity === 'page');
  const violations = [];

  // TODO (Task 1B):
  // 1. Check pageRules.length &gt;= 1 &amp;&amp; pageRules.length &lt;= 3 (violation: 'TOO_MANY_PAGES_FOR_SOLO').
  // 2. Check the 3 core page rules exist with severity === 'page':
  //    'SiteUnreachable', 'ErrorBudgetBurningFast', 'PostgresUnreachable'
  //    (violation: 'MISSING_CORE_PAGE:&lt;name&gt;').
  // 3. No page rule may have category === 'cause' (violation: 'CAUSE_RULE_AS_PAGE:&lt;alert&gt;').
  // 4. A zero-traffic guard rule named 'TrafficStopped' must exist with for_minutes &gt;= 5,
  //    expr checking http_requests_total dropping to zero ('== 0' or '&lt; 0.01'), AND excluding
  //    /health* and /metrics (e.g. route!~"/health.*|/metrics") so 15s probes don't mask a blackout
  //    (violation: 'MISSING_ZERO_TRAFFIC_GUARD').
  // 5. Every page rule must have for_minutes &gt;= 5 || usesMultiWindow === true
  //    (violation: 'MISSING_FOR_DURATION:&lt;alert&gt;').
  // 6. Every page rule must have non-empty annotations: summary, dashboard, runbook, query
  //    (violation: 'MISSING_ANNOTATION:&lt;alert&gt;:&lt;field&gt;').

  return {
    ok: violations.length === 0,
    pageCount: pageRules.length,
    violations,
  };
}

/**
 * TASK 1C: Audit active silences — catch permanent "just for tonight" silences (Lesson 9.1 trap).
 *
 * BUG: starter code allows null expiresAt and empty fixNote.
 */
export function auditSilences(silences, maxDurationHours = 168) {
  const violations = [];

  // TODO (Task 1C):
  // For each silence s:
  // - If !s.expiresAt -&gt; push &#96;PERMANENT_SILENCE:&#36;{s.id}&#96;
  // - Else parse createdAt and expiresAt; if invalid or durationHours &lt;= 0 or durationHours &gt; maxDurationHours
  //   -&gt; push &#96;SILENCE_DURATION_INVALID:&#36;{s.id}&#96;
  // - If !s.reason || !s.reason.trim() -&gt; push &#96;MISSING_SILENCE_REASON:&#36;{s.id}&#96;
  // - If !s.fixNote || !s.fixNote.trim() -&gt; push &#96;MISSING_SILENCE_FIX_NOTE:&#36;{s.id}&#96;

  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * TASK 2A: Derive a latency threshold from 14-day historical hourly p99 values (Method 1)
 * AND catch the Lesson 9.2 tainted-baseline trap.
 *
 * BUG: starter code returns the copied blog threshold (500ms) unconditionally.
 */
export function deriveBaselineThreshold(hourlyP99Ms, multiplier = 1.5, userLimitMs = null) {
  // TODO (Task 2A):
  // 1. Sort a copy of hourlyP99Ms ascending.
  // 2. Compute medianMs (middle element or avg of 2 middle elements) and worstNormalMs (max / p99).
  // 3. Compute derivedMs = Math.round(worstNormalMs * multiplier).
  // 4. Tainted-baseline check: if userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs,
  //    set taintedBaseline = true, recommendedThresholdMs = userLimitMs, method = 'user-requirement-fallback'.
  //    Otherwise taintedBaseline = false, recommendedThresholdMs = derivedMs, method = 'data-baseline'.
  // 5. Return { medianMs, worstNormalMs, derivedMs, taintedBaseline, recommendedThresholdMs, method, provenance }.
  return {
    medianMs: 0,
    worstNormalMs: 0,
    derivedMs: 500,
    taintedBaseline: false,
    recommendedThresholdMs: 500,
    method: 'copied-blog',
    provenance: 'copied from blog post',
  };
}

/**
 * TASK 2B: Evaluate headroom against a hard user-facing latency requirement (Method 2).
 *
 * BUG: starter code returns zeros.
 */
export function evaluateUserLimit(observedP99Ms, userLimitMs) {
  // TODO (Task 2B):
  // headroomMs = Number((userLimitMs - observedP99Ms).toFixed(1))
  // headroomPct = Number(((headroomMs / userLimitMs) * 100).toFixed(2))
  // atRisk = headroomPct &lt; 10
  return {
    observedP99Ms,
    userLimitMs,
    headroomMs: 0,
    headroomPct: 0,
    atRisk: false,
  };
}

/**
 * TASK 2C: Rate-of-change prediction using Ordinary Least Squares linear regression,
 * matching Prometheus predict_linear(v[range], horizonSec) (Method 3).
 *
 * BUG: starter code just returns the last sample value with slope 0 (cannot predict walls).
 */
export function predictLinear(samples, horizonSec) {
  // TODO (Task 2C):
  // Implement OLS linear regression over samples = [{ tSec, value }, ...]:
  //   meanT = avg(tSec), meanY = avg(value)
  //   slopePerSec = sum((t - meanT)*(y - meanY)) / sum((t - meanT)^2)
  //   projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT)
  // Return { slopePerSec (6 decimals), slopePerHour (2 decimals), projectedValue (2 decimals) }.
  const last = samples[samples.length - 1];
  return {
    slopePerSec: 0,
    slopePerHour: 0,
    projectedValue: last ? last.value : 0,
  };
}

/**
 * TASK 2D: Defeat the percentage trap by requiring BOTH a ratio AND a minimum absolute error rate.
 *
 * BUG: starter code checks ratio &gt; minRatio alone (pages at 4 AM on 2 stray errors!).
 */
export function evaluateDualErrorGuard({
  err5xxCount,
  totalCount,
  windowSec,
  minRatio = 0.01,
  minErrRatePerSec = 0.1,
}) {
  const ratio = totalCount &gt; 0 ? err5xxCount / totalCount : 0;
  const errRatePerSec = windowSec &gt; 0 ? err5xxCount / windowSec : 0;
  // TODO (Task 2D): require BOTH ratio &gt; minRatio AND errRatePerSec &gt; minErrRatePerSec.
  return {
    ratio: Number(ratio.toFixed(4)),
    errRatePerSec: Number(errRatePerSec.toFixed(4)),
    errPerMin: Number((errRatePerSec * 60).toFixed(2)),
    shouldAlert: ratio &gt; minRatio,
  };
}

/**
 * TASK 3A: Compute 30-day SLO error budget and VPS operational feasibility (Lesson 9.3).
 *
 * BUG: starter code uses 24 days and ignores rollback feasibility.
 */
export function computeSloBudget(slo, windowDays = 30) {
  // TODO (Task 3A):
  // - totalMin = windowDays * 24 * 60
  // - budgetRatio = Number((1 - slo).toFixed(6))
  // - budgetMinutes30d = Number((totalMin * (1 - slo)).toFixed(2))
  // - budgetMinutes1d = Number((24 * 60 * (1 - slo)).toFixed(2))
  // - budgetSeconds1h = Number((3600 * (1 - slo)).toFixed(2))
  // - singleRollbackSharePct = Number(((10 / budgetMinutes30d) * 100).toFixed(1))
  // - achievableOnSingleManualVps = budgetMinutes30d &gt;= 20
  return {
    slo,
    budgetRatio: 0,
    budgetMinutes30d: 0,
    budgetMinutes1d: 0,
    budgetSeconds1h: 0,
    singleRollbackSharePct: 0,
    achievableOnSingleManualVps: true,
  };
}

/**
 * TASK 3B: Compute an honest availability SLI excluding /health, /health/*, and /metrics.
 *
 * BUG: starter code includes all probe and scrape routes, inflating SLI.
 */
export function computeHonestSli(routeStats) {
  let allTotal = 0;
  let allErr = 0;
  for (const r of routeStats) {
    allTotal += r.total;
    allErr += r.err5xx;
  }
  const naiveSli = allTotal &gt; 0 ? Number(((allTotal - allErr) / allTotal).toFixed(6)) : 1;

  // TODO (Task 3B):
  // Exclude routes matching /^&#92;/(health($|&#92;/)|metrics$)/.
  // Compute userRequests, userErrors, excludedRequests, and honestSli = (userRequests - userErrors) / userRequests.
  return {
    naiveSli,
    honestSli: naiveSli,
    userRequests: allTotal,
    userErrors: allErr,
    excludedRequests: 0,
  };
}

/**
 * TASK 3C: Multi-window burn-rate alerting (Lesson 9.3).
 *
 * BUG: starter code only checks the 5m short window, so 30s blips page and 3d slow burns are missed.
 */
export function evaluateMultiWindowBurnRate({ slo, rate5m, rate1h, rate30m, rate6h, rate3d }) {
  const budget = 1 - slo;
  // TODO (Task 3C):
  // 1. Fast burn (1h + 5m): rate1h &gt; 14.4 * budget &amp;&amp; rate5m &gt; 14.4 * budget
  //    -&gt; { severity: 'page', alert: 'ErrorBudgetBurningFast', window: '1h+5m', burnRate: Number((rate1h / budget).toFixed(1)) }
  // 2. Medium-fast burn (6h + 30m): rate6h &gt; 6 * budget &amp;&amp; rate30m &gt; 6 * budget
  //    -&gt; { severity: 'page', alert: 'ErrorBudgetBurningFast', window: '6h+30m', burnRate: Number((rate6h / budget).toFixed(1)) }
  // 3. Slow burn (3d): rate3d &gt; 1 * budget
  //    -&gt; { severity: 'ticket', alert: 'ErrorBudgetBurningSlowly', window: '3d', burnRate: Number((rate3d / budget).toFixed(1)) }
  // 4. Otherwise -&gt; { severity: 'none', alert: null, window: null, burnRate: Number((rate1h / budget).toFixed(1)) }
  if (rate5m &gt; 14.4 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '5m-only',
      burnRate: Number((rate5m / budget).toFixed(1)),
    };
  }
  return { severity: 'none', alert: null, window: null, burnRate: 0 };
}

/**
 * TASK 3D: Error-budget decision policy &amp; honest rolling-window recovery date (Lesson 9.3 trap).
 *
 * BUG: starter code always ships and never computes recoveryDateIso.
 */
export function decideBudgetPolicy({
  incidentDateIso,
  minutesBurned,
  monthlyBudgetMin,
  windowDays = 30,
}) {
  // TODO (Task 3D):
  // - remainingMin = Number(Math.max(0, monthlyBudgetMin - minutesBurned).toFixed(2))
  // - remainingPct = Number(((remainingMin / monthlyBudgetMin) * 100).toFixed(1))
  // - decision:
  //     if minutesBurned === 0 -&gt; 'review-slo-or-ship-faster'
  //     else if remainingPct &lt;= 15 -&gt; 'freeze-deploys'
  //     else -&gt; 'ship-features'
  // - recoveryDateIso: add windowDays UTC days to incidentDateIso (YYYY-MM-DD) when incidentDateIso is given, else null.
  return {
    remainingMin: monthlyBudgetMin,
    remainingPct: 100,
    decision: 'ship-features',
    recoveryDateIso: null,
  };
}

/**
 * TASK 4A: 10-minute monthly alert review &amp; actionable ratio (Lesson 9.4).
 *
 * BUG: starter code recommends silencing noisy alerts and does not compute actionable ratio properly.
 */
export function runMonthlyAlertReview(firings, missedIncidents) {
  // TODO (Task 4A):
  // - totalFirings = sum(f.fired), totalActions = sum(f.actionTaken)
  // - actionableRatio = totalFirings &gt; 0 ? Number((totalActions / totalFirings).toFixed(4)) : 1
  // - healthStatus: &gt; 0.70 -&gt; 'healthy', &gt;= 0.30 -&gt; 'decaying', else 'dead'
  // - rulesToDeleteOrDemote: array of { alert, fired, action: 'delete-or-demote' } for rules with fired &gt; 0 &amp;&amp; actionTaken === 0
  // - kept = firings.filter((f) =&gt; f.actionTaken &gt; 0)
  // - projectedRatioAfterCleanup = keptTotal &gt; 0 ? Number((keptActions / keptTotal).toFixed(4)) : 1
  // - approvedNewAlerts: names of missedIncidents whose proposedAlert classifies as 'page' via classifyAlertTier()
  return {
    totalFirings: 0,
    totalActions: 0,
    actionableRatio: 0,
    healthStatus: 'dead',
    rulesToDeleteOrDemote: [],
    projectedRatioAfterCleanup: 0,
    approvedNewAlerts: [],
  };
}

/**
 * TASK 4B-1: Audit Alertmanager routing config for a 1-person team (Lesson 9.4).
 *
 * BUG: starter code never checks Slack-as-pager or missing inhibit_rules.
 */
export function auditAlertmanagerConfig(amConfig) {
  const violations = [];
  // TODO (Task 4B-1):
  // 1. Default route.receiver must be 'morning-digest' (violation: 'DEFAULT_RECEIVER_NOT_QUIET').
  // 2. Route with matchers.severity === 'page' must route to a receiver with bypassesDnd === true (not 'slack')
  //    (violation: 'PAGE_NOT_BYPASSING_DND').
  // 3. route.group_by must include 'alertname' AND 'severity' (violation: 'MISSING_GROUP_BY').
  // 4. route.group_wait_sec &gt;= 15 and route.repeat_interval_sec &gt;= 3600 (violation: 'TIMING_TOO_NOISY').
  // 5. inhibit_rules must contain a rule where source_matchers.alertname === 'SiteUnreachable',
  //    target_matchers.severity === 'page', and equal includes 'service'
  //    (violation: 'MISSING_SITE_UNREACHABLE_INHIBIT').
  return {
    ok: violations.length === 0,
    violations,
  };
}

/**
 * TASK 4B-2: Simulate Alertmanager inhibition, grouping, and routing.
 *
 * BUG: starter code ignores inhibit_rules and group_by, sending every single alert separately.
 */
export function processAlertBatch(firingAlerts, amConfig) {
  // TODO (Task 4B-2):
  // 1. Apply amConfig.inhibit_rules:
  //    An alert &#96;target&#96; is inhibited if there exists a &#96;source&#96; alert matching rule.source_matchers,
  //    &#96;target&#96; matches rule.target_matchers, &#96;target&#96; does NOT itself match rule.source_matchers,
  //    and for every label key k in rule.equal, source.labels[k] === target.labels[k].
  // 2. Group remaining alerts using amConfig.route.group_by:
  //    - If group_by is empty, each alert gets its own unique group key (&#96;ungrouped-&#36;{idx}&#96;).
  //    - Otherwise join values of each key in group_by with '|'.
  // 3. Route each group by checking amConfig.route.routes (first route whose matchers all match group's first alert),
  //    falling back to amConfig.route.receiver.
  // Return { totalInput, inhibitedCount, notificationCount, notifications }.
  const notifications = firingAlerts.map((a, idx) =&gt; ({
    receiver: amConfig.route.receiver,
    groupKey: 'ungrouped-' + idx,
    alertname: a.labels.alertname,
    severity: a.labels.severity,
    itemCount: 1,
    alerts: [a],
  }));

  return {
    totalInput: firingAlerts.length,
    inhibitedCount: 0,
    notificationCount: notifications.length,
    notifications,
  };
}

/**
 * TASK 4C: Recommend one of the 4 engineering fixes instead of paging a solo maintainer (Lesson 9.4).
 *
 * BUG: starter code pages for everything.
 */
export function recommendEngineeringFix(conditionType) {
  // TODO (Task 4C):
  // - 'transient_upstream_llm' -&gt; { strategy: 'RETRY', targetTier: 'dashboard', note: '...' }
  // - 'redis_unavailable' -&gt; { strategy: 'DEGRADE', targetTier: 'ticket', note: '...' }
  // - 'traffic_overload' -&gt; { strategy: 'SHED', targetTier: 'ticket', note: '...' }
  // - 'background_embedding_failed' -&gt; { strategy: 'QUEUE', targetTier: 'ticket', note: '...' }
  return { strategy: 'PAGE', targetTier: 'page', note: 'Wake solo developer at 3 AM' };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/phieu-canh-bao-slo.md
# Phiếu vận hành Cảnh báo &amp; SLO — LabFlow (Chương 9)

Điền ngắn gọn, cụ thể bằng thông số thật của LabFlow ở từng mục (thay mọi dòng &#96;TODO&#96;). Mục 1 đã được điền sẵn làm mẫu về độ sâu — hãy tự hoàn thiện các mục 2–8 theo cùng mức cụ thể (chạy &#96;node 05-ops-audit.mjs&#96; để kiểm 8/8 mục, lưu ý 8/8 chỉ là điều kiện cần).

## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1) — MẪU ĐÃ ĐIỀN SẴN
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).

## 2. Cảnh báo mất lưu lượng, hợp đồng annotation &amp; bẫy tắt tiếng (Bài 9.1)
- Biểu thức cảnh báo khi lưu lượng về 0 (&#96;TrafficStopped&#96;) và vì sao cần &#96;for: 5m&#96;: TODO
- Bốn trường annotation bắt buộc trên mọi &#96;page&#96; lúc 3 giờ sáng: TODO
- Quy định chống bẫy "tắt tiếng chỉ đêm nay thôi" (silence): TODO

## 3. Ba cách suy ra ngưỡng &amp; bẫy cửa sổ nhiễm bẩn (Bài 9.2)
- Cách 1 (từ dữ liệu 14 ngày): phép tính từ đỉnh bình thường &#96;1310ms&#96; × &#96;1,5&#96; và khi nào dữ liệu lịch sử bị nhiễm bẩn phải chuyển sang Cách 2: TODO
- Cách 2 (từ người dùng): cam kết lưu ghi chú dưới bao nhiêu giây và khoảng dư so với &#96;p99 = 989,4ms&#96;: TODO
- Cách 3 (tốc độ đổi &#96;predict_linear&#96;): dùng cho bộ nhớ RSS (răng cưa vs rò rỉ tới &#96;512 MB&#96;) và đĩa VPS (sự cố 18/08/2026 còn &#96;1,8 GB&#96;): TODO

## 4. Phá bẫy phần trăm bằng hai con số &amp; lịch rà soát ngưỡng (Bài 9.2)
- Vì sao &#96;error_rate &gt; 1%&#96; sai ở 0,5 rps (4 giờ sáng) và công thức hai điều kiện (tỉ lệ + số đếm &#96;0,1 lỗi/giây&#96; = 6 lỗi/phút): TODO
- Hai câu hỏi trong buổi rà soát ngưỡng hằng quý: TODO

## 5. SLO, ngân sách lỗi &amp; SLI trung thực của LabFlow (Bài 9.3)
- Chọn SLO cho LabFlow trên một VPS deploy thủ công (&#96;99,5%&#96; hay &#96;99,9%&#96;), số phút ngân sách/30 ngày, và vì sao KHÔNG chọn &#96;99,99%&#96; (4 phút): TODO
- Công thức SLI khả dụng trung thực — phải loại trừ route nào và vì sao (con số 5.760 req/ngày): TODO

## 6. Tốc độ đốt đa cửa sổ &amp; quyết định đóng băng trung thực (Bài 9.3)
- Ba ngưỡng tốc độ đốt chuẩn Google SRE ở SLO &#96;99,9%&#96; (&#96;14,4×&#96; 1h+5m, &#96;6×&#96; 6h+30m, &#96;1×&#96; 3d) và vai trò của cửa sổ ngắn vs cửa sổ dài: TODO
- Quy tắc hành động khi ngân sách còn nhiều / gần cạn / luôn còn nguyên, và cách ghi ngày gỡ đóng băng trên cửa sổ trượt 30 ngày: TODO

## 7. Chữa mệt mỏi vì cảnh báo: gom nhóm, ức chế &amp; trực ca 1 người (Bài 9.4)
- Ba mốc tỉ lệ hành động được (&#96;&gt;70%&#96;, &#96;30–70%&#96;, &#96;&lt;30%&#96;) và 4 nguyên nhân gây mệt mỏi: TODO
- Cấu hình Alertmanager (&#96;group_by&#96;, &#96;group_wait&#96;, &#96;repeat_interval&#96;, &#96;inhibit_rules&#96; từ &#96;SiteUnreachable&#96;): TODO
- Định tuyến đội 1 người (&#96;morning-digest&#96; mặc định, &#96;phone&#96; xuyên Không làm phiền cho 3 &#96;page&#96;, và vì sao Slack KHÔNG phải máy nhắn tin): TODO

## 8. Bốn cách chữa kỹ thuật thay vì gọi dậy &amp; buổi rà soát 10 phút hằng tháng (Bài 9.4)
- Bốn hướng chữa kỹ thuật (&#96;RETRY&#96;, &#96;DEGRADE&#96;, &#96;SHED&#96;, &#96;QUEUE&#96;) gắn với từng thành phần của LabFlow: TODO
- Quy trình rà soát 10 phút cuối tháng (xử lý cảnh báo 0 hành động bằng XOÁ/hạ bậc chứ không tắt tiếng, và cách thêm cảnh báo mới từ sự cố bị lọt): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/01-triage-and-contract.mjs
// 01-triage-and-contract.mjs — Task 1 verifier (Lesson 9.1)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyAlertTier, auditAlertRules, auditSilences } from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const rulesConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alert-rules.labflow.json'), 'utf8'),
);

console.log('=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===');

// 1A: 4-question classification matrix
const candidates = [
  {
    name: 'CpuHigh80',
    input: { userImpacted: false, gettingWorse: false, actionableNow: false, wakeAt3am: false },
    expected: 'dashboard',
  },
  {
    name: 'CertExpiresIn14d',
    input: { userImpacted: false, gettingWorse: false, actionableNow: true, wakeAt3am: false, realIssueLater: true },
    expected: 'ticket',
  },
  {
    name: 'StableElevated5xx',
    input: { userImpacted: true, gettingWorse: false, actionableNow: true, wakeAt3am: false },
    expected: 'ticket',
  },
  {
    name: 'SiteUnreachable2Regions',
    input: { userImpacted: true, gettingWorse: true, actionableNow: true, wakeAt3am: true },
    expected: 'page',
  },
  {
    name: 'PostgresUnreachable',
    input: { userImpacted: true, gettingWorse: true, actionableNow: true, wakeAt3am: true },
    expected: 'page',
  },
];

let tierPass = true;
for (const c of candidates) {
  const actual = classifyAlertTier(c.input);
  const ok = actual === c.expected;
  if (!ok) tierPass = false;
  console.log(
    &#96;1A TRIAGE | &#36;{c.name.padEnd(24)} -&gt; got=&#36;{actual.padEnd(9)} expected=&#36;{c.expected.padEnd(9)} &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 1B: Rules config audit
const ruleAudit = auditAlertRules(rulesConfig);
console.log(
  &#96;1B RULES  | total=&#36;{rulesConfig.rules.length} pageCount=&#36;{ruleAudit.pageCount} violations=&#36;{ruleAudit.violations.length} -&gt; &#36;{ruleAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of ruleAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

// Also verify auditAlertRules itself catches broken rules (anti-hardcoding test)
const syntheticBroken = {
  service: 'labflow',
  rules: [
    { alert: 'CpuHigh80', category: 'cause', expr: 'cpu &gt; 0.8', for_minutes: 0, usesMultiWindow: false, severity: 'page', annotations: { summary: 'cpu' } },
  ],
};
const catchesBrokenRules = auditAlertRules(syntheticBroken).violations.length &gt;= 4;
console.log(&#96;1B GUARD  | auditAlertRules catches synthetic broken config -&gt; &#36;{catchesBrokenRules ? 'OK' : 'FAIL'}&#96;);

// 1C: Silence audit
const silenceAudit = auditSilences(rulesConfig.silences || []);
console.log(
  &#96;1C SILENCE| count=&#36;{(rulesConfig.silences || []).length} violations=&#36;{silenceAudit.violations.length} -&gt; &#36;{silenceAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of silenceAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

const catchesPermSilence =
  auditSilences([{ id: 's-bad', createdAt: '2026-08-10T02:00:00Z', expiresAt: null, reason: '', fixNote: '' }]).violations.length &gt;= 3;
console.log(&#96;1C GUARD  | auditSilences catches permanent silence -&gt; &#36;{catchesPermSilence ? 'OK' : 'FAIL'}&#96;);

const passed = tierPass &amp;&amp; ruleAudit.ok &amp;&amp; catchesBrokenRules &amp;&amp; silenceAudit.ok &amp;&amp; catchesPermSilence;
console.log(&#96;TASK 1 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/02-derived-thresholds.mjs
// 02-derived-thresholds.mjs — Task 2 verifier (Lesson 9.2)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  deriveBaselineThreshold,
  evaluateUserLimit,
  predictLinear,
  evaluateDualErrorGuard,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const latData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/latency-14d.json'), 'utf8'));
const resData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/resource-trends.json'), 'utf8'));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

console.log('=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===');

// 2A: Copied blog 500ms vs clean 14d baseline vs tainted 14d baseline
const copiedFalseFires = latData.cleanHourlyP99Ms.filter((x) =&gt; x &gt; latData.copiedBlogThresholdMs).length;
console.log(
  &#96;2A COPIED | blogThreshold=&#36;{latData.copiedBlogThresholdMs}ms fires on &#36;{copiedFalseFires}/&#36;{latData.cleanHourlyP99Ms.length} normal hours (100% false-fire)&#96;,
);

const clean = deriveBaselineThreshold(latData.cleanHourlyP99Ms, 1.5, latData.userNoteSaveLimitMs);
const cleanOk =
  clean.worstNormalMs === 1310 &amp;&amp;
  clean.derivedMs === 1965 &amp;&amp;
  clean.taintedBaseline === false &amp;&amp;
  clean.recommendedThresholdMs === 1965 &amp;&amp;
  clean.method === 'data-baseline' &amp;&amp;
  typeof clean.provenance === 'string' &amp;&amp;
  clean.provenance.includes('1310');
console.log(
  &#96;2A CLEAN  | median=&#36;{clean.medianMs}ms worst=&#36;{clean.worstNormalMs}ms derived=&#36;{clean.derivedMs}ms tainted=&#36;{clean.taintedBaseline} rec=&#36;{clean.recommendedThresholdMs}ms -&gt; &#36;{cleanOk ? 'OK' : 'FAIL'}&#96;,
);

const tainted = deriveBaselineThreshold(latData.taintedHourlyP99Ms, 1.5, latData.userNoteSaveLimitMs);
const taintedOk =
  tainted.worstNormalMs === 2400 &amp;&amp;
  tainted.taintedBaseline === true &amp;&amp;
  tainted.recommendedThresholdMs === 1000 &amp;&amp;
  tainted.method === 'user-requirement-fallback';
console.log(
  &#96;2A TAINTED| median=&#36;{tainted.medianMs}ms worst=&#36;{tainted.worstNormalMs}ms tainted=&#36;{tainted.taintedBaseline} rec=&#36;{tainted.recommendedThresholdMs}ms method=&#36;{tainted.method} -&gt; &#36;{taintedOk ? 'OK' : 'FAIL'}&#96;,
);

// 2B: User requirement (&lt; 1s note save vs observed p99 989.4ms)
const userEval = evaluateUserLimit(latData.normalObservedSummary.p99Ms, latData.userNoteSaveLimitMs);
const userOk = userEval.headroomMs === 10.6 &amp;&amp; userEval.headroomPct === 1.06 &amp;&amp; userEval.atRisk === true;
console.log(
  &#96;2B USER   | observedP99=&#36;{userEval.observedP99Ms}ms limit=&#36;{userEval.userLimitMs}ms headroom=&#36;{userEval.headroomMs}ms (&#36;{userEval.headroomPct}%) atRisk=&#36;{userEval.atRisk} -&gt; &#36;{userOk ? 'OK' : 'FAIL'}&#96;,
);

// 2C: Rate-of-change predictLinear (healthy sawtooth vs real leak vs VPS disk 18/08/2026)
const saw = predictLinear(resData.healthySawtoothRssMb, resData.memoryHorizonSec);
const sawAlerts = saw.projectedValue &gt; resData.containerMemoryLimitMb;
const naiveSawFires = resData.healthySawtoothRssMb.filter((p) =&gt; p.value &gt; 350).length;
const sawOk = !sawAlerts &amp;&amp; Math.abs(saw.slopePerHour) &lt; 10 &amp;&amp; saw.projectedValue &lt; 400;
console.log(
  &#96;2C SAWTOOTH| slope=&#36;{saw.slopePerHour}MB/h proj4h=&#36;{saw.projectedValue}MB limit=&#36;{resData.containerMemoryLimitMb}MB alert=&#36;{sawAlerts} (naive&gt;350MB fired &#36;{naiveSawFires}x) -&gt; &#36;{sawOk ? 'OK' : 'FAIL'}&#96;,
);

const leak = predictLinear(resData.leakingRssMb, resData.memoryHorizonSec);
const leakAlerts = leak.projectedValue &gt; resData.containerMemoryLimitMb;
const leakOk = leakAlerts &amp;&amp; leak.slopePerHour === 84 &amp;&amp; leak.projectedValue === 660;
console.log(
  &#96;2C LEAK   | slope=&#36;{leak.slopePerHour}MB/h proj4h=&#36;{leak.projectedValue}MB limit=&#36;{resData.containerMemoryLimitMb}MB alert=&#36;{leakAlerts} -&gt; &#36;{leakOk ? 'OK' : 'FAIL'}&#96;,
);

const disk = predictLinear(resData.vpsDiskAvailGb, resData.diskHorizonSec);
const diskAlerts = disk.projectedValue &lt;= 0;
const diskOk = diskAlerts &amp;&amp; disk.slopePerHour === -0.9 &amp;&amp; disk.projectedValue === -19.8;
console.log(
  &#96;2C DISK   | slope=&#36;{disk.slopePerHour}GB/h proj24h=&#36;{disk.projectedValue}GB wall=0GB alert=&#36;{diskAlerts} -&gt; &#36;{diskOk ? 'OK' : 'FAIL'}&#96;,
);

// 2D: Percentage trap — dual rate + count guard
const expectedAlerts = { night_4am: false, peak_noon: true, moderate_low_ratio: false };
let dualOk = true;
for (const tc of trafData.percentageTrapCases) {
  const res = evaluateDualErrorGuard(tc);
  const ok = res.shouldAlert === expectedAlerts[tc.id];
  if (!ok) dualOk = false;
  console.log(
    &#96;2D DUAL   | &#36;{tc.id.padEnd(18)} ratio=&#36;{(res.ratio * 100).toFixed(2)}% errRate=&#36;{res.errRatePerSec}/s (&#36;{res.errPerMin}/m) alert=&#36;{res.shouldAlert} expected=&#36;{expectedAlerts[tc.id]} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

const passed = cleanOk &amp;&amp; taintedOk &amp;&amp; userOk &amp;&amp; sawOk &amp;&amp; leakOk &amp;&amp; diskOk &amp;&amp; dualOk;
console.log(&#96;TASK 2 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/03-slo-and-burn-rate.mjs
// 03-slo-and-burn-rate.mjs — Task 3 verifier (Lesson 9.3)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeSloBudget,
  computeHonestSli,
  evaluateMultiWindowBurnRate,
  decideBudgetPolicy,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

console.log('=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===');

// 3A: SLO table (99% to 99.99%)
const targets = [
  { slo: 0.99, exp30d: 432, expAchievable: true },
  { slo: 0.995, exp30d: 216, expAchievable: true },
  { slo: 0.999, exp30d: 43.2, expAchievable: true },
  { slo: 0.9995, exp30d: 21.6, expAchievable: true },
  { slo: 0.9999, exp30d: 4.32, expAchievable: false },
];
let sloTableOk = true;
for (const t of targets) {
  const b = computeSloBudget(t.slo, 30);
  const ok =
    Math.abs(b.budgetMinutes30d - t.exp30d) &lt; 0.05 &amp;&amp;
    b.achievableOnSingleManualVps === t.expAchievable;
  if (!ok) sloTableOk = false;
  console.log(
    &#96;3A SLO    | &#36;{(t.slo * 100).toFixed(2).padStart(6)}% -&gt; 30d=&#36;{String(b.budgetMinutes30d).padStart(6)}m 1d=&#36;{String(b.budgetMinutes1d).padStart(5)}m 1h=&#36;{String(b.budgetSeconds1h).padStart(5)}s rollback10m=&#36;{String(b.singleRollbackSharePct).padStart(5)}% vpsOk=&#36;{b.achievableOnSingleManualVps} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 3B: Honest SLI excluding /health, /health/ready, /metrics
const sli = computeHonestSli(trafData.sliRouteStats);
const sliOk =
  sli.excludedRequests === 17280 &amp;&amp;
  sli.userRequests === 30000 &amp;&amp;
  sli.userErrors === 180 &amp;&amp;
  sli.honestSli === 0.994 &amp;&amp;
  sli.naiveSli &gt; 0.995 &amp;&amp;
  sli.honestSli &lt; 0.995;
console.log(
  &#96;3B SLI    | naive=&#36;{(sli.naiveSli * 100).toFixed(2)}% (hides breach!) honest=&#36;{(sli.honestSli * 100).toFixed(2)}% excluded=&#36;{sli.excludedRequests} userReqs=&#36;{sli.userRequests} userErr=&#36;{sli.userErrors} -&gt; &#36;{sliOk ? 'OK' : 'FAIL'}&#96;,
);

// 3C: Multi-window burn-rate alerts
const expBurn = {
  deploy_blip_30s: { severity: 'none', window: null },
  total_outage_5m: { severity: 'page', window: '1h+5m' },
  slow_bleed_6h: { severity: 'page', window: '6h+30m' },
  quiet_trickle_3d: { severity: 'ticket', window: '3d' },
};
let burnOk = true;
for (const bc of trafData.burnRateCases) {
  const res = evaluateMultiWindowBurnRate(bc);
  const exp = expBurn[bc.id];
  const ok = res.severity === exp.severity &amp;&amp; res.window === exp.window;
  if (!ok) burnOk = false;
  console.log(
    &#96;3C BURN   | &#36;{bc.id.padEnd(18)} -&gt; sev=&#36;{res.severity.padEnd(6)} win=&#36;{String(res.window).padEnd(6)} burn=&#36;{String(res.burnRate).padStart(5)}x alert=&#36;{res.alert || 'none'} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

// 3D: Error-budget decisions &amp; rolling-window freeze end date (Lesson 9.3 trap)
const dShip = decideBudgetPolicy({ incidentDateIso: '2026-09-03', minutesBurned: 5, monthlyBudgetMin: 43.2 });
const dFreeze = decideBudgetPolicy({ incidentDateIso: '2026-09-03', minutesBurned: 39.2, monthlyBudgetMin: 43.2 });
const dLoose = decideBudgetPolicy({ incidentDateIso: null, minutesBurned: 0, monthlyBudgetMin: 43.2 });

const policyOk =
  dShip.decision === 'ship-features' &amp;&amp;
  dFreeze.decision === 'freeze-deploys' &amp;&amp;
  dFreeze.remainingMin === 4 &amp;&amp;
  dFreeze.recoveryDateIso === '2026-10-03' &amp;&amp;
  dLoose.decision === 'review-slo-or-ship-faster';
console.log(
  &#96;3D POLICY | ship=&#36;{dShip.decision} freeze=&#36;{dFreeze.decision} (rem=&#36;{dFreeze.remainingMin}m recover=&#36;{dFreeze.recoveryDateIso}) untouched=&#36;{dLoose.decision} -&gt; &#36;{policyOk ? 'OK' : 'FAIL'}&#96;,
);

const passed = sloTableOk &amp;&amp; sliOk &amp;&amp; burnOk &amp;&amp; policyOk;
console.log(&#96;TASK 3 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/04-fatigue-and-routing.mjs
// 04-fatigue-and-routing.mjs — Task 4 verifier (Lesson 9.4)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  runMonthlyAlertReview,
  auditAlertmanagerConfig,
  processAlertBatch,
  recommendEngineeringFix,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const logData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/monthly-alert-log.json'), 'utf8'));
const amConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alertmanager.labflow.json'), 'utf8'),
);

console.log('=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===');

// 4A: Monthly 10-minute review &amp; actionable ratio
const review = runMonthlyAlertReview(logData.firings, logData.missedIncidents);
const reviewOk =
  review.totalFirings === 29 &amp;&amp;
  review.totalActions === 5 &amp;&amp;
  Math.abs(review.actionableRatio - 0.1724) &lt; 0.001 &amp;&amp;
  review.healthStatus === 'dead' &amp;&amp;
  review.rulesToDeleteOrDemote.length === 4 &amp;&amp;
  review.rulesToDeleteOrDemote.every((r) =&gt; r.action === 'delete-or-demote') &amp;&amp;
  review.projectedRatioAfterCleanup &gt; 0.7 &amp;&amp;
  review.approvedNewAlerts.includes('SiteUnreachable');
console.log(
  &#96;4A REVIEW | before=&#36;{(review.actionableRatio * 100).toFixed(1)}% (&#36;{review.healthStatus}) remove=&#36;{review.rulesToDeleteOrDemote.length} projectedAfter=&#36;{(review.projectedRatioAfterCleanup * 100).toFixed(1)}% newApproved=[&#36;{review.approvedNewAlerts.join(',')}] -&gt; &#36;{reviewOk ? 'OK' : 'FAIL'}&#96;,
);

// 4B-1: Alertmanager config audit
const amAudit = auditAlertmanagerConfig(amConfig);
console.log(
  &#96;4B CONFIG | default=&#36;{amConfig.route.receiver} group_by=[&#36;{(amConfig.route.group_by || []).join(',')}] inhibit=&#36;{(amConfig.inhibit_rules || []).length} violations=&#36;{amAudit.violations.length} -&gt; &#36;{amAudit.ok ? 'OK' : 'FAIL'}&#96;,
);
for (const v of amAudit.violations) {
  console.log(&#96;   violation: &#36;{v}&#96;);
}

const catchesBrokenAm =
  auditAlertmanagerConfig({
    route: { receiver: 'slack', group_by: [], group_wait_sec: 0, repeat_interval_sec: 60, routes: [{ matchers: { severity: 'page' }, receiver: 'slack' }] },
    inhibit_rules: [],
    receivers: [{ name: 'slack', bypassesDnd: false }],
  }).violations.length &gt;= 5;
console.log(&#96;4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; &#36;{catchesBrokenAm ? 'OK' : 'FAIL'}&#96;);

// 4B-2: Outage storm (11 alerts -&gt; 1 phone page via inhibit)
const storm = processAlertBatch(logData.outageStormAlerts, amConfig);
const stormOk =
  storm.totalInput === 11 &amp;&amp;
  storm.inhibitedCount === 10 &amp;&amp;
  storm.notificationCount === 1 &amp;&amp;
  storm.notifications[0].receiver === 'phone' &amp;&amp;
  storm.notifications[0].alertname === 'SiteUnreachable';
console.log(
  &#96;4B STORM  | input=&#36;{storm.totalInput} inhibited=&#36;{storm.inhibitedCount} sent=&#36;{storm.notificationCount} receiver=&#36;{storm.notifications[0]?.receiver} alert=&#36;{storm.notifications[0]?.alertname} -&gt; &#36;{stormOk ? 'OK' : 'FAIL'}&#96;,
);

// 4B-3: Multi-route grouping (6 route alerts -&gt; 1 morning-digest notification with itemCount=6)
const grouped = processAlertBatch(logData.multiRouteGroupBatch, amConfig);
const groupOk =
  grouped.totalInput === 6 &amp;&amp;
  grouped.inhibitedCount === 0 &amp;&amp;
  grouped.notificationCount === 1 &amp;&amp;
  grouped.notifications[0].itemCount === 6 &amp;&amp;
  grouped.notifications[0].receiver === 'morning-digest';
console.log(
  &#96;4B GROUP  | input=&#36;{grouped.totalInput} sent=&#36;{grouped.notificationCount} itemCount=&#36;{grouped.notifications[0]?.itemCount} receiver=&#36;{grouped.notifications[0]?.receiver} -&gt; &#36;{groupOk ? 'OK' : 'FAIL'}&#96;,
);

// 4C: 4 engineering fixes instead of waking a solo developer
const engCases = [
  ['transient_upstream_llm', 'RETRY', 'dashboard'],
  ['redis_unavailable', 'DEGRADE', 'ticket'],
  ['traffic_overload', 'SHED', 'ticket'],
  ['background_embedding_failed', 'QUEUE', 'ticket'],
];
let engOk = true;
for (const [cond, expStrat, expTier] of engCases) {
  const res = recommendEngineeringFix(cond);
  const ok = res.strategy === expStrat &amp;&amp; res.targetTier === expTier;
  if (!ok) engOk = false;
  console.log(
    &#96;4C FIX    | &#36;{cond.padEnd(28)} -&gt; strategy=&#36;{res.strategy.padEnd(7)} tier=&#36;{res.targetTier.padEnd(9)} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

const passed = reviewOk &amp;&amp; amAudit.ok &amp;&amp; catchesBrokenAm &amp;&amp; stormOk &amp;&amp; groupOk &amp;&amp; engOk;
console.log(&#96;TASK 4 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/05-ops-audit.mjs
// 05-ops-audit.mjs — Task 5 verifier: grades all 8 sections of phieu-canh-bao-slo.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(DIR, 'phieu-canh-bao-slo.md'), 'utf8');

console.log('=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===');

const sections = text.split(/^## /m).slice(1);
const checks = [
  {
    id: 1,
    name: '4 questions, 3 tiers &amp; 3 core pages',
    patterns: [/page/i, /ticket/i, /dashboard/i, /SiteUnreachable/i, /PostgresUnreachable/i, /ErrorBudgetBurningFast/i],
  },
  {
    id: 2,
    name: 'Zero-traffic guard, 4 annotations &amp; silence expiry',
    patterns: [/TrafficStopped|http_requests_total/i, /for:&#92;s*5m|5m/i, /runbook/i, /dashboard/i, /query/i, /hạn|expir/i],
  },
  {
    id: 3,
    name: '3 threshold derivations &amp; tainted-window trap',
    patterns: [/1310|1&#92;.?31/, /1965|2&#92;.?0/, /1000|1&#92;s*s|1&#92;s*giây/i, /predict_linear/i, /512/, /18&#92;/08&#92;/2026|1[.,]8&#92;s*GB/i],
  },
  {
    id: 4,
    name: 'Dual rate+count trap &amp; quarterly review',
    patterns: [/0[.,]1|6&#92;s*lỗi|6&#92;s*cú/i, /0[.,]5&#92;s*rps|4&#92;s*giờ/i, /quý|quarter|6&#92;s*tháng/i, /hành động|action/i],
  },
  {
    id: 5,
    name: 'SLO choice, error budget &amp; honest SLI',
    patterns: [/99[.,]5|99[.,]9/, /43|216|3[.,]6/, /99[.,]99/, /health/i, /metrics/i, /5[.,]?760/],
  },
  {
    id: 6,
    name: 'Multi-window burn rate &amp; rolling freeze date',
    patterns: [/14[.,]4/, /1h|1&#92;s*giờ/i, /5m|5&#92;s*phút/i, /6&#92;s*×|6x|6&#92;s*giờ|6h/i, /3&#92;s*ngày|3d/i, /30&#92;s*ngày|trượt|rolling/i],
  },
  {
    id: 7,
    name: 'Alert fatigue, group/inhibit &amp; solo routing',
    patterns: [/70%/, /30%/, /group_by/i, /inhibit/i, /morning-digest/i, /Slack/i, /phone|điện thoại|Không làm phiền|DND/i],
  },
  {
    id: 8,
    name: '4 engineering fixes &amp; 10-min monthly review',
    patterns: [/RETRY/i, /DEGRADE/i, /SHED/i, /QUEUE/i, /xoá|xóa|delete/i, /10&#92;s*phút|mười phút/i],
  },
];

let score = 0;
for (const c of checks) {
  const body = sections[c.id - 1] || '';
  const hasTodo = /&#92;bTODO&#92;b/.test(body);
  const missing = c.patterns.filter((p) =&gt; !p.test(body)).length;
  const ok = !hasTodo &amp;&amp; missing === 0 &amp;&amp; body.trim().length &gt;= 120;
  if (ok) score++;
  console.log(
    &#96;SECTION &#36;{c.id} | &#36;{c.name.padEnd(50)} todo=&#36;{hasTodo} missing=&#36;{missing} -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;,
  );
}

console.log(&#96;OPS SHEET SCORE: &#36;{score}/&#36;{checks.length}&#96;);
const passed = score === checks.length;
console.log(&#96;TASK 5 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
process.exit(passed ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-9/serve-alert-demo.mjs
// serve-alert-demo.mjs — Task 6 live HTTP verifier on 127.0.0.1:19530-19531
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evaluateDualErrorGuard,
  evaluateMultiWindowBurnRate,
  processAlertBatch,
} from './lib/alert-kit.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const amConfig = JSON.parse(
  fs.readFileSync(path.join(DIR, 'configs/alertmanager.labflow.json'), 'utf8'),
);
const logData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/monthly-alert-log.json'), 'utf8'));
const trafData = JSON.parse(fs.readFileSync(path.join(DIR, 'data/traffic-windows.json'), 'utf8'));

const PORT_AM = 19530;
const PORT_SINK = 19531;

// Hard safety exit so the script never hangs
const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: serve-alert-demo exceeded 15s');
  process.exit(1);
}, 15000);
safetyTimer.unref();

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let body = '';
    req.on('data', (chunk) =&gt; {
      body += chunk;
    });
    req.on('end', () =&gt; {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function listenOn(server, port) {
  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; resolve());
  });
}

function closeServer(server) {
  return new Promise((resolve) =&gt; server.close(() =&gt; resolve()));
}

async function postJson(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(4000),
  });
  const data = await res.json();
  return { status: res.status, data };
}

const delivered = { phone: [], 'morning-digest': [], slack: [] };

// Server 2: Notification Sink on 127.0.0.1:19531
const sinkServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url.startsWith('/webhook/')) {
    const channel = req.url.slice('/webhook/'.length);
    const payload = await readJson(req);
    if (!delivered[channel]) delivered[channel] = [];
    delivered[channel].push(payload);
    res.writeHead(202, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ accepted: true, channel }));
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 1: Mini-Alertmanager Router on 127.0.0.1:19530
const amServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/api/v2/alerts') {
    const firingAlerts = await readJson(req);
    const result = processAlertBatch(firingAlerts, amConfig);
    for (const notif of result.notifications) {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_SINK}/webhook/&#36;{notif.receiver}&#96;, notif);
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        totalInput: result.totalInput,
        inhibitedCount: result.inhibitedCount,
        notificationCount: result.notificationCount,
      }),
    );
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

async function main() {
  console.log('=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===');
  await listenOn(sinkServer, PORT_SINK);
  await listenOn(amServer, PORT_AM);

  try {
    // Phase 1: 30-second deploy blip -&gt; multi-window burn rate suppresses -&gt; 0 alerts posted
    const blipCase = trafData.burnRateCases.find((c) =&gt; c.id === 'deploy_blip_30s');
    const blipEval = evaluateMultiWindowBurnRate(blipCase);
    if (blipEval.severity !== 'none') {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, [
        {
          labels: { alertname: blipEval.alert, severity: blipEval.severity, service: 'labflow' },
          annotations: { summary: '30s blip false alarm' },
        },
      ]);
    }
    const p1Ok = blipEval.severity === 'none' &amp;&amp; delivered.phone.length === 0 &amp;&amp; delivered.slack.length === 0;
    console.log(
      &#96;PHASE 1 BLIP  | eval=&#36;{blipEval.severity} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} -&gt; &#36;{p1Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 2: 04:00 AM 0.5 rps percentage trap (2 errors in 5m = 1.33%) -&gt; dual guard suppresses
    const nightCase = trafData.percentageTrapCases.find((c) =&gt; c.id === 'night_4am');
    const nightEval = evaluateDualErrorGuard(nightCase);
    if (nightEval.shouldAlert) {
      await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, [
        {
          labels: { alertname: 'ErrorRateOver1Pct', severity: 'page', service: 'labflow' },
          annotations: { summary: '4 AM noise page' },
        },
      ]);
    }
    const p2Ok = !nightEval.shouldAlert &amp;&amp; delivered.phone.length === 0 &amp;&amp; delivered.slack.length === 0;
    console.log(
      &#96;PHASE 2 4AM   | ratio=&#36;{(nightEval.ratio * 100).toFixed(2)}% errRate=&#36;{nightEval.errRatePerSec}/s alert=&#36;{nightEval.shouldAlert} phone=&#36;{delivered.phone.length} -&gt; &#36;{p2Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 3: Real outage storm (11 alerts in 90s) -&gt; inhibited &amp; grouped into EXACTLY 1 phone webhook
    const p3Res = await postJson(
      &#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;,
      logData.outageStormAlerts,
    );
    const firstPhone = delivered.phone[0];
    const ann = firstPhone?.alerts?.[0]?.annotations || {};
    const hasContract = Boolean(ann.summary &amp;&amp; ann.dashboard &amp;&amp; ann.runbook &amp;&amp; ann.query);
    const p3Ok =
      p3Res.status === 200 &amp;&amp;
      p3Res.data.inhibitedCount === 10 &amp;&amp;
      delivered.phone.length === 1 &amp;&amp;
      delivered.slack.length === 0 &amp;&amp;
      firstPhone?.alertname === 'SiteUnreachable' &amp;&amp;
      hasContract;
    console.log(
      &#96;PHASE 3 STORM | http=&#36;{p3Res.status} input=&#36;{p3Res.data.totalInput} inhibited=&#36;{p3Res.data.inhibitedCount} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} alert=&#36;{firstPhone?.alertname || 'none'} contract=&#36;{hasContract} -&gt; &#36;{p3Ok ? 'OK' : 'FAIL'}&#96;,
    );

    // Phase 4: Slow burn (3d ticket) + disk warning (ticket) -&gt; routed to morning-digest only
    const slowCase = trafData.burnRateCases.find((c) =&gt; c.id === 'quiet_trickle_3d');
    const slowEval = evaluateMultiWindowBurnRate(slowCase);
    const ticketBatch = [];
    if (slowEval.severity === 'ticket') {
      ticketBatch.push({
        labels: { alertname: slowEval.alert, severity: 'ticket', service: 'labflow' },
        annotations: { summary: '10%+ monthly error budget consumed over 3d' },
      });
    }
    ticketBatch.push({
      labels: { alertname: 'DiskWillFillIn24h', severity: 'ticket', service: 'labflow' },
      annotations: { summary: 'VPS root disk projected to hit 0 GB within 24h' },
    });
    const p4Res = await postJson(&#96;http://127.0.0.1:&#36;{PORT_AM}/api/v2/alerts&#96;, ticketBatch);
    const p4Ok =
      p4Res.status === 200 &amp;&amp;
      delivered['morning-digest'].length === 2 &amp;&amp;
      delivered.phone.length === 1 &amp;&amp;
      delivered.slack.length === 0;
    console.log(
      &#96;PHASE 4 TICKET| http=&#36;{p4Res.status} digest=&#36;{delivered['morning-digest'].length} phone=&#36;{delivered.phone.length} slack=&#36;{delivered.slack.length} -&gt; &#36;{p4Ok ? 'OK' : 'FAIL'}&#96;,
    );

    const passed = p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok;
    console.log(&#96;TASK 6 AUDIT : &#36;{passed ? 'PASS' : 'FAIL'}&#96;);
    process.exitCode = passed ? 0 : 1;
  } finally {
    await closeServer(amServer);
    await closeServer(sinkServer);
    clearTimeout(safetyTimer);
  }
}

main().catch(async (err) =&gt; {
  console.error(err);
  await closeServer(amServer).catch(() =&gt; {});
  await closeServer(sinkServer).catch(() =&gt; {});
  clearTimeout(safetyTimer);
  process.exit(1);
});
EOF</code></pre>
<p>Vào thư mục vừa tạo và chạy thử Nhiệm vụ 1 để thấy rõ lỗi của bộ khởi đầu trước khi sửa:</p>
<pre><code class="language-bash">cd obs-lab-9
node 01-triage-and-contract.mjs</code></pre>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=dashboard expected=ticket    FAIL
1A TRIAGE | StableElevated5xx        -&gt; got=page      expected=ticket    FAIL
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=7 pageCount=7 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; FAIL
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; FAIL
TASK 1 AUDIT : FAIL</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Phân loại cảnh báo 3 bậc, sửa bộ luật hỏng &amp; chặn tắt tiếng vô thời hạn (Bắt lỗi &amp; sửa sự cố)</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Bài 9.1</a>):</strong> một cảnh báo là lời hứa rằng một con người phải hành động <em>ngay bây giờ</em>. Mỗi lần chuông reo mà chẳng ai cần làm gì sẽ huấn luyện não bạn phớt lờ cú reo thật tiếp theo. Với dự án 1 người như LabFlow / <code>cuongthai.com</code>, chỉ tối đa 3 luật xứng đáng mang <code>severity: "page"</code> (<code>SiteUnreachable</code>, <code>ErrorBudgetBurningFast</code>, <code>PostgresUnreachable</code>); mọi <code>page</code> phải có <code>for_minutes &gt;= 5</code> (hoặc đa cửa sổ) và đủ 4 trường annotation đọc trên màn hình khoá lúc 3 giờ sáng (<code>summary</code>, <code>dashboard</code>, <code>runbook</code>, <code>query</code>); phải có luật bắt lưu lượng về 0 (<code>TrafficStopped</code>); và mọi lệnh tắt tiếng (silence) đều bắt buộc có hạn kết thúc cùng <code>fixNote</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Mở <code>lib/alert-kit.mjs</code>, hoàn thiện 3 hàm <code>classifyAlertTier()</code>, <code>auditAlertRules()</code> và <code>auditSilences()</code> theo đúng các ghi chú <code>TODO</code> (Nhiệm vụ 1A–1C).</li>
  <li>Mở và sửa <code>configs/alert-rules.labflow.json</code> sao cho bộ luật cuối cùng có <strong>đúng 8 luật</strong> (<code>3 page</code> + <code>5 ticket</code>):
    <ul>
      <li><strong>Xoá hẳn (KHÔNG giữ lại ở bậc <code>ticket</code>)</strong> cả 5 luật cũ ồn ào/chép vội từ khung khởi đầu: <code>CpuHigh80</code>, <code>LatencyP99Over500ms</code>, <code>ErrorRateOver1Pct</code>, <code>DiskOver80Pct</code>, và <code>RssOver400Mb</code>. Nếu bạn chỉ hạ bậc mà giữ chúng lại thì <code>total</code> sẽ lớn hơn 8 dù <code>pageCount=3</code> vẫn đạt.</li>
      <li><strong>Giữ lại và sửa 2 luật <code>page</code> có sẵn</strong> (<code>SiteUnreachable</code> và <code>PostgresUnreachable</code>): cập nhật <code>SiteUnreachable</code> để yêu cầu hỏng từ <code>&gt;= 2</code> vùng kiểm ngoài (<code>count(probe_success{service="labflow"} == 0) &gt;= 2</code>), thêm <code>for_minutes: 5</code> cho cả hai, và điền đủ cả 4 trường annotation đọc lúc 3 giờ sáng (<code>summary</code>, <code>dashboard</code>, <code>runbook</code>, <code>query</code>).</li>
      <li><strong>THÊM MỚI 1 luật <code>page</code> — <code>ErrorBudgetBurningFast</code></strong> (luật này <em>chưa hề có</em> trong khung khởi đầu 7 luật!). Dùng khối JSON mẫu đầy đủ dưới đây làm chuẩn cấu trúc cho <code>category</code>, <code>usesMultiWindow: true</code>, <code>for_minutes: 0</code> và đủ 4 đường dẫn/truy vấn annotation:</li>
    </ul>
  </li>
</ol>
<pre><code class="language-json">{
  "alert": "ErrorBudgetBurningFast",
  "category": "symptom",
  "expr": "(sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[1h])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[1h])) &gt; 14.4 * 0.001) and (sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[5m])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) &gt; 14.4 * 0.001)",
  "for_minutes": 0,
  "usesMultiWindow": true,
  "severity": "page",
  "annotations": {
    "summary": "5xx burn rate 14.4x - burning 2% monthly error budget in 1h",
    "dashboard": "https://grafana.labflow.local/d/api-overview",
    "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
    "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
  }
}</code></pre>
<ol start="3">
  <li>Trong cùng mảng <code>rules</code>, <strong>THÊM MỚI 5 luật bậc <code>ticket</code></strong> (đưa bộ luật về đúng <code>total=8</code>: 3 <code>page</code> + 5 <code>ticket</code>):
    <ul>
      <li><code>TrafficStopped</code> (<code>category: "symptom"</code>, <code>for_minutes: 5</code>, đặt <code>severity: "ticket"</code> cho web 1 người vắng khách ban đêm — còn web chạy 24/7 có lưu lượng đều thì đặt <code>page</code>) với biểu thức mẫu: <code>sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0</code>. <strong>Vì sao bắt buộc phải loại <code>/health*</code> và <code>/metrics</code>:</strong> ở chu kỳ quét 15 giây, ba route nội bộ này tạo tới <code>3 × 5.760 = 17.280</code> request/ngày, nên biểu thức trơn <code>sum(rate(http_requests_total[5m])) == 0</code> sẽ <em>không bao giờ</em> tụt về 0 ngay cả khi nginx lệch route lúc 02:14!</li>
      <li><code>ErrorBudgetBurningSlowly</code> (<code>category: "symptom"</code>, <code>for_minutes: 30</code>, <code>severity: "ticket"</code>): <code>sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[3d])) / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[3d])) &gt; 1 * 0.001</code> (sẽ kiểm chứng phép tính ở Nhiệm vụ 3).</li>
      <li>Ba luật suy ra từ dữ liệu dùng <strong>ngưỡng tạm ở bước này — bạn sẽ tự tính và kiểm chứng con số chính xác ở Nhiệm vụ 2 rồi chỉnh lại sau</strong> (gắn đủ 4 trường annotation theo mẫu trên):
        <ul>
          <li><code>DiskWillFillIn24h</code> (<code>category: "cause"</code>, <code>for_minutes: 15</code>, <code>severity: "ticket"</code>): <code>predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0</code></li>
          <li><code>MemoryWillOomIn4h</code> (<code>category: "cause"</code>, <code>for_minutes: 15</code>, <code>severity: "ticket"</code>): <code>predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024</code></li>
          <li><code>LatencyP99Derived</code> (<code>category: "symptom"</code>, <code>for_minutes: 10</code>, <code>severity: "ticket"</code>): <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965</code></li>
        </ul>
      </li>
    </ul>
  </li>
  <li>Thay silence vô thời hạn <code>sil-001</code> (<code>expiresAt: null</code>) bằng một silence có hạn ≤ 7 ngày, ghi rõ cả <code>reason</code> lẫn <code>fixNote</code> (cái gì phải sửa trước khi hết hạn).</li>
</ol>
<p>Chạy kiểm tra Nhiệm vụ 1:</p>
<pre><code class="language-bash">node 01-triage-and-contract.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | StableElevated5xx        -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=8 pageCount=3 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; OK
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; OK
TASK 1 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> đủ 5 ca phân loại 3 bậc khớp, bộ luật sau khi xoá 5 luật cũ có đúng 8 luật cuối cùng (<code>total=8</code>, <code>pageCount=3</code>) với <code>violations=0</code> ở cả luật lẫn silence, <code>TrafficStopped</code> loại trừ <code>/health*</code> và <code>/metrics</code>, hai phép thử chống hardcode đều <code>OK</code>, và dòng cuối in <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 2 — Suy ra ngưỡng theo 3 cách, bắt bẫy cửa sổ nhiễm bẩn, cài <code>predictLinear</code> &amp; phá bẫy phần trăm 4 giờ sáng</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Bài 9.2</a>):</strong> chép ngưỡng <code>p99 &gt; 500ms</code> dán lên LabFlow (nơi <code>p99</code> bình thường là <code>989,4ms</code>) khiến cảnh báo nổ sai <code>40/40</code> giờ ngay từ ngày đầu. Bạn cần tự cài đủ 3 cách suy ngưỡng — từ dữ liệu 14 ngày nhân <code>1,5</code> (có kiểm tra bẫy dữ liệu quá khứ đã hỏng sẵn), từ giới hạn người dùng chịu được (<code>&lt; 1000ms</code> khi lưu ghi chú), và từ tốc độ thay đổi bằng hồi quy tuyến tính (<code>predict_linear</code>) cho RAM container (<code>512 MB</code>) cùng đĩa VPS (sự cố thật <strong>18/08/2026</strong> tụt xuống <code>1,8 GB</code>) — cộng thêm chốt chặn 2 điều kiện để 2 lỗi 500 lúc 4 giờ sáng không bao giờ đánh thức bạn.</p>
<p>Chạy thử trên bộ khởi đầu trước để tận mắt thấy ngưỡng chép <code>500ms</code> nổ sai <code>40/40</code> giờ và ca <code>night_4am</code> báo động giả:</p>
<pre><code class="language-bash">node 02-derived-thresholds.mjs</code></pre>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=0ms worst=0ms derived=500ms tainted=false rec=500ms -&gt; FAIL
2A TAINTED| median=0ms worst=0ms tainted=false rec=500ms method=copied-blog -&gt; FAIL
2B USER   | observedP99=989.4ms limit=1000ms headroom=0ms (0%) atRisk=false -&gt; FAIL
2C SAWTOOTH| slope=0MB/h proj4h=283MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=0MB/h proj4h=324MB limit=512MB alert=false -&gt; FAIL
2C DISK   | slope=0GB/h proj24h=1.8GB wall=0GB alert=false -&gt; FAIL
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=true expected=false -&gt; FAIL
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : FAIL</div>
<p><strong>Việc phải làm:</strong> trong <code>lib/alert-kit.mjs</code>, hoàn thiện 4 hàm sau:</p>
<ol>
  <li><code>deriveBaselineThreshold(hourlyP99Ms, multiplier, userLimitMs)</code>: sắp xếp bản sao mảng tăng dần để tính <code>medianMs</code>, <code>worstNormalMs</code>, <code>derivedMs = Math.round(worstNormalMs * multiplier)</code>; nếu <code>userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs</code> thì bật cờ <code>taintedBaseline: true</code> và chuyển sang Cách 2 (trả <code>recommendedThresholdMs = userLimitMs</code>); luôn ghi chuỗi nguồn gốc <code>provenance</code> có chứa <code>worstNormalMs</code>.</li>
  <li><code>evaluateUserLimit(observedP99Ms, userLimitMs)</code>: tính khoảng dư <code>headroomMs</code>, <code>headroomPct</code>, và bật <code>atRisk: headroomPct &lt; 10</code>.</li>
  <li><code>predictLinear(samples, horizonSec)</code>: cài hồi quy tuyến tính bình phương tối thiểu (OLS — Ordinary Least Squares) khớp công thức <code>predict_linear</code> của Prometheus để răng cưa GC khoẻ mạnh không nổ (<code>6,79 MB/h → 353,79 MB &lt; 512 MB</code>), rò rỉ RAM thật báo sớm trước 4 giờ (<code>84 MB/h → 660 MB &gt; 512 MB</code>), và đĩa VPS 18/08/2026 báo trước 24 giờ (<code>-0,9 GB/h → -19,8 GB &lt;= 0</code>).</li>
  <li><code>evaluateDualErrorGuard()</code>: bắt buộc thoả <strong>cả hai</strong>: <code>ratio &gt; minRatio</code> (<code>1%</code>) <strong>VÀ</strong> <code>errRatePerSec &gt; minErrRatePerSec</code> (<code>0,1 lỗi/giây</code> = 6 lỗi/phút).</li>
</ol>
<p>Chạy lại Nhiệm vụ 2:</p>
<pre><code class="language-bash">node 02-derived-thresholds.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=996.5ms worst=1310ms derived=1965ms tainted=false rec=1965ms -&gt; OK
2A TAINTED| median=2170ms worst=2400ms tainted=true rec=1000ms method=user-requirement-fallback -&gt; OK
2B USER   | observedP99=989.4ms limit=1000ms headroom=10.6ms (1.06%) atRisk=true -&gt; OK
2C SAWTOOTH| slope=6.79MB/h proj4h=353.79MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=84MB/h proj4h=660MB limit=512MB alert=true -&gt; OK
2C DISK   | slope=-0.9GB/h proj24h=-19.8GB wall=0GB alert=true -&gt; OK
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=false expected=false -&gt; OK
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : PASS</div>
<div class="callout ok"><p><strong>Vì sao ngưỡng Cách 1 (<code>1965ms</code>) lại cao hơn cả giới hạn người dùng ở Cách 2 (<code>1000ms</code>)?</strong> Đúng như <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Bài 9.2</a> phân biệt, hai cách trả lời hai câu hỏi khác nhau và bạn cần <em>cả hai</em>. <strong>Cách 1 (<code>1965ms</code>, bậc <code>ticket</code>)</strong> bắt trạng thái <em>"khác thường so với lúc hệ thống chạy bình thường"</em> (<code>1,5×</code> giờ đỉnh bình thường <code>1310ms</code>) nên không báo động giả mỗi buổi chiều. <strong>Cách 2 (<code>1000ms</code>)</strong> là <em>giới hạn người dùng chịu được</em>: vì <code>p99</code> hiện tại (<code>989,4ms</code>) chỉ còn cách đó đúng <code>10,6ms</code> (<code>1,06%</code>), đặt cảnh báo <code>&gt; 1000ms</code> ngay lập tức sẽ kêu liên hồi — thay vào đó, cờ <code>atRisk=true</code> báo cho bạn phải lên kế hoạch tối ưu hiệu năng ngay để nới rộng khoảng dư, trong khi Cách 1 làm chốt chặn bắt cú tụt đột biến.</p></div>
<p><strong>Đạt khi:</strong> baseline sạch suy ra <code>1965ms</code>, cửa sổ nhiễm bẩn lùi về <code>1000ms</code>, khoảng dư người dùng cảnh báo <code>atRisk=true</code> ở <code>10,6ms</code>, cả 3 chuỗi <code>predictLinear</code> đúng kết quả, <code>night_4am</code> bị chặn còn <code>peak_noon</code> kích hoạt, và dòng cuối in <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 3 — Tính ngân sách SLO 30 ngày, SLI trung thực, tốc độ đốt đa cửa sổ &amp; ngày gỡ đóng băng</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Bài 9.3</a>):</strong> chỉ cần chọn MỘT con số SLO trung thực, mọi ngưỡng cảnh báo còn lại đều suy ra bằng số học. Trên một VPS deploy thủ công, chọn <code>99,99%</code> (<code>4,32 phút/tháng</code>) là tự lừa mình vì một lần quay lui 10 phút đã ngốn <code>231,5%</code> cả tháng. Giữ <code>/health</code>, <code>/health/ready</code>, <code>/metrics</code> trong SLI bơm thêm <code>17.280</code> request 200 mỗi ngày làm che khuất lỗi người dùng. Còn ghép cửa sổ dài (bỏ qua cú chớp deploy 30 giây mà chẳng cần trễ <code>for:</code>) với cửa sổ ngắn (cho cảnh báo tắt vài phút sau khi sửa) thì bớt được cả hai loại ồn.</p>
<p>Chạy thử bộ khởi đầu để thấy SLI bị phồng lên <code>99,62%</code>, cú chớp 30 giây gọi dậy nhầm trên <code>5m-only</code>, còn cú rỉ máu 6 giờ và 3 ngày bị bỏ lọt hoàn toàn:</p>
<pre><code class="language-bash">node 03-slo-and-burn-rate.mjs</code></pre>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.50% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.90% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.95% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3A SLO    |  99.99% -&gt; 30d=     0m 1d=    0m 1h=    0s rollback10m=    0% vpsOk=true -&gt; FAIL
3B SLI    | naive=99.62% (hides breach!) honest=99.62% excluded=0 userReqs=47280 userErr=180 -&gt; FAIL
3C BURN   | deploy_blip_30s    -&gt; sev=page   win=5m-only burn=   20x alert=ErrorBudgetBurningFast -&gt; FAIL
3C BURN   | total_outage_5m    -&gt; sev=page   win=5m-only burn= 1000x alert=ErrorBudgetBurningFast -&gt; FAIL
3C BURN   | slow_bleed_6h      -&gt; sev=none   win=null   burn=    0x alert=none -&gt; FAIL
3C BURN   | quiet_trickle_3d   -&gt; sev=none   win=null   burn=    0x alert=none -&gt; FAIL
3D POLICY | ship=ship-features freeze=ship-features (rem=43.2m recover=null) untouched=ship-features -&gt; FAIL
TASK 3 AUDIT : FAIL</div>
<p><strong>Việc phải làm:</strong> trong <code>lib/alert-kit.mjs</code>, hoàn thiện 4 hàm sau:</p>
<ol>
  <li><code>computeSloBudget(slo, windowDays = 30)</code>: tính số phút ngân sách trên 30 ngày (<code>windowDays * 24 * 60 * (1 - slo)</code>), trên 1 ngày, số giây trên 1 giờ, tỉ lệ một lần quay lui 10 phút chiếm bao nhiêu phần trăm tháng, và <code>achievableOnSingleManualVps: budgetMinutes30d &gt;= 20</code>.</li>
  <li><code>computeHonestSli(routeStats)</code>: loại trừ mọi route khớp <code>/^&#92;/(health($|&#92;/)|metrics$)/</code> để lộ ra <code>honestSli = 99,40%</code> thật bên dưới con số <code>99,62%</code> giả.</li>
  <li><code>evaluateMultiWindowBurnRate()</code>: kiểm <code>14,4×</code> trên cặp <code>1h + 5m</code> → <code>page</code>, kế tiếp <code>6×</code> trên cặp <code>6h + 30m</code> → <code>page</code>, rồi <code>1×</code> trên <code>3d</code> → <code>ticket</code>, ngược lại trả <code>none</code>.</li>
  <li><code>decideBudgetPolicy()</code>: tính số phút và phần trăm còn lại; trả <code>review-slo-or-ship-faster</code> khi <code>minutesBurned === 0</code>, <code>freeze-deploys</code> khi <code>remainingPct &lt;= 15</code>, ngược lại <code>ship-features</code>; cộng đúng <code>windowDays</code> ngày theo UTC vào <code>incidentDateIso</code> để in ra ngày gỡ đóng băng trung thực <code>recoveryDateIso</code> (<code>2026-09-03</code> → <code>2026-10-03</code>).</li>
</ol>
<p>Chạy lại Nhiệm vụ 3:</p>
<pre><code class="language-bash">node 03-slo-and-burn-rate.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=   432m 1d= 14.4m 1h=   36s rollback10m=  2.3% vpsOk=true -&gt; OK
3A SLO    |  99.50% -&gt; 30d=   216m 1d=  7.2m 1h=   18s rollback10m=  4.6% vpsOk=true -&gt; OK
3A SLO    |  99.90% -&gt; 30d=  43.2m 1d= 1.44m 1h=  3.6s rollback10m= 23.1% vpsOk=true -&gt; OK
3A SLO    |  99.95% -&gt; 30d=  21.6m 1d= 0.72m 1h=  1.8s rollback10m= 46.3% vpsOk=true -&gt; OK
3A SLO    |  99.99% -&gt; 30d=  4.32m 1d= 0.14m 1h= 0.36s rollback10m=231.5% vpsOk=false -&gt; OK
3B SLI    | naive=99.62% (hides breach!) honest=99.40% excluded=17280 userReqs=30000 userErr=180 -&gt; OK
3C BURN   | deploy_blip_30s    -&gt; sev=none   win=null   burn=    2x alert=none -&gt; OK
3C BURN   | total_outage_5m    -&gt; sev=page   win=1h+5m  burn= 83.3x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | slow_bleed_6h      -&gt; sev=page   win=6h+30m burn=  7.5x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | quiet_trickle_3d   -&gt; sev=ticket win=3d     burn=  1.5x alert=ErrorBudgetBurningSlowly -&gt; OK
3D POLICY | ship=ship-features freeze=freeze-deploys (rem=4m recover=2026-10-03) untouched=review-slo-or-ship-faster -&gt; OK
TASK 3 AUDIT : PASS</div>
<p>Khi đưa lên Prometheus trên VPS thật, các luật đa cửa sổ trên tương ứng trực tiếp với tệp YAML đối chiếu sau (mẫu triển khai trên VPS — không chạy trên máy soạn):</p>
<pre><code class="language-yaml"># prometheus-rules.yml — VPS / Prometheus reference (not run on authoring machine)
groups:
  - name: labflow-slo-and-core
    rules:
      - alert: SiteUnreachable
        expr: count(probe_success{service="labflow"} == 0) &gt;= 2
        for: 5m
        labels:
          severity: page
          service: labflow
        annotations:
          summary: "LabFlow unreachable from &gt;=2 external regions for 5m"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable"
          query: '{container="labflow_backend", level="error"}'

      - alert: PostgresUnreachable
        expr: labflow_postgres_up == 0
        for: 5m
        labels:
          severity: page
          service: labflow
        annotations:
          summary: "LabFlow backend lost PostgreSQL connectivity for 5m"
          dashboard: "https://grafana.labflow.local/d/db-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down"
          query: '{container="labflow_postgres", level="error"}'

      - alert: ErrorBudgetBurningFast
        expr: |
          (
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[1h]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[1h])) &gt; 14.4 * 0.001
            and
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[5m]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) &gt; 14.4 * 0.001
          )
        labels:
          severity: page
          service: labflow
          window: "1h-5m"
        annotations:
          summary: "5xx burn rate 14.4x — 2% monthly error budget in 1h"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate"
          query: '{container="labflow_backend", level="error"}'

      - alert: ErrorBudgetBurningFast
        expr: |
          (
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[6h]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[6h])) &gt; 6 * 0.001
            and
            sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[30m]))
              / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[30m])) &gt; 6 * 0.001
          )
        labels:
          severity: page
          service: labflow
          window: "6h-30m"
        annotations:
          summary: "5xx burn rate 6x — 5% monthly error budget in 6h"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate"
          query: '{container="labflow_backend", level="error"}'

      - alert: ErrorBudgetBurningSlowly
        expr: |
          sum(rate(http_requests_total{code=~"5..",route!~"/health.*|/metrics"}[3d]))
            / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[3d])) &gt; 1 * 0.001
        for: 30m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "10% monthly error budget burned over 3d"
          dashboard: "https://grafana.labflow.local/d/slo-budget"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#slow-burn"
          query: '{container="labflow_backend", level="error"}'

      - alert: TrafficStopped
        expr: sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0
        for: 5m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "User traffic dropped to 0 for 5m (check DNS/nginx/Cloudflare)"
          dashboard: "https://grafana.labflow.local/d/api-overview"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#traffic-stopped"
          query: '{container="labflow_nginx"}'

      - alert: DiskWillFillIn24h
        expr: predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0
        for: 15m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "VPS root disk projected to hit 0 GB within 24h (6h trend)"
          dashboard: "https://grafana.labflow.local/d/vps-host"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#disk-cleanup"
          query: '{host="vps-labflow"}'

      - alert: MemoryWillOomIn4h
        expr: predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024
        for: 15m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "RSS projected to exceed 512MB container limit within 4h"
          dashboard: "https://grafana.labflow.local/d/node-runtime"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#memory-leak"
          query: '{container="labflow_backend", msg=~"heap|oom"}'

      - alert: LatencyP99Derived
        expr: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965
        for: 10m
        labels:
          severity: ticket
          service: labflow
        annotations:
          summary: "p99 exceeded 1.965s (1.5x worst normal hour 1.31s over 14d baseline)"
          dashboard: "https://grafana.labflow.local/d/api-latency"
          runbook: "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-latency"
          query: '{container="labflow_backend"} | json | durationMs &gt; 1000'</code></pre>
<p><strong>Đạt khi:</strong> đủ 5 dòng bảng SLO khớp, <code>honest=99.40%</code> vạch trần cú vi phạm bị <code>naive=99.62%</code> che giấu, cả 4 ca tốc độ đốt phân loại chính xác, ngày gỡ đóng băng là <code>2026-10-03</code>, và dòng cuối in <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 4 — Chữa mệt mỏi vì cảnh báo: rà soát 10 phút, gom nhóm + ức chế &amp; định tuyến trực ca 1 người (Bắt lỗi &amp; sửa sự cố)</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Bài 9.4</a>):</strong> mọi hệ thống cảnh báo đều chết theo cùng một kịch bản — kêu sai quá nhiều cho tới khi người nhận bỏ qua luôn sự cố thật. Khi tỉ lệ hành động được tụt dưới <code>30%</code> (LabFlow đang ở mức <code>5 / 29 = 17,2%</code>), bạn phải <strong>XOÁ hoặc hạ bậc</strong> mọi cảnh báo 0 hành động (tuyệt đối không tắt tiếng), đặt kênh mặc định của đội 1 người là <code>morning-digest</code> im lặng, chỉ dẫn 3 <code>page</code> tới <code>phone</code> xuyên Không làm phiền (không dùng Slack!), thu gọn bão sự cố bằng <code>group_by</code> và <code>inhibit_rules</code>, và thay cảnh báo thừa vĩnh viễn bằng 4 hướng chữa kỹ thuật (<code>RETRY</code>, <code>DEGRADE</code>, <code>SHED</code>, <code>QUEUE</code>).</p>
<p>Chạy thử bộ khởi đầu để thấy cơn bão 11 cảnh báo trút sạch vào Slack với <code>inhibited=0</code> và <code>0</code> cuộc gọi điện thoại:</p>
<pre><code class="language-bash">node 04-fatigue-and-routing.mjs</code></pre>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=0.0% (dead) remove=0 projectedAfter=0.0% newApproved=[] -&gt; FAIL
4B CONFIG | default=slack group_by=[] inhibit=0 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; FAIL
4B STORM  | input=11 inhibited=0 sent=11 receiver=slack alert=SiteUnreachable -&gt; FAIL
4B GROUP  | input=6 sent=6 itemCount=1 receiver=slack -&gt; FAIL
4C FIX    | transient_upstream_llm       -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | redis_unavailable            -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | traffic_overload             -&gt; strategy=PAGE    tier=page      -&gt; FAIL
4C FIX    | background_embedding_failed  -&gt; strategy=PAGE    tier=page      -&gt; FAIL
TASK 4 AUDIT : FAIL</div>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Sửa <code>configs/alertmanager.labflow.json</code>:
    <ul>
      <li>Đổi <code>route.receiver</code> mặc định thành <code>"morning-digest"</code>, đặt <code>group_by: ["alertname", "severity"]</code>, <code>group_wait_sec: 30</code>, <code>group_interval_sec: 300</code>, <code>repeat_interval_sec: 14400</code>.</li>
      <li>Định tuyến <code>severity: "page"</code> tới <code>"phone"</code> (<code>repeat_interval_sec: 3600</code>) và <code>severity: "ticket"</code> tới <code>"morning-digest"</code>.</li>
      <li>Thêm luật <code>inhibit_rules</code> lấy <code>source_matchers: { "alertname": "SiteUnreachable" }</code> ức chế <code>target_matchers: { "severity": "page" }</code> khi trùng nhãn <code>["service"]</code>.</li>
    </ul>
  </li>
  <li>Trong <code>lib/alert-kit.mjs</code>, hoàn thiện <code>runMonthlyAlertReview()</code>, <code>auditAlertmanagerConfig()</code>, <code>processAlertBatch()</code>, và <code>recommendEngineeringFix()</code>.</li>
</ol>
<p>Chạy lại Nhiệm vụ 4:</p>
<pre><code class="language-bash">node 04-fatigue-and-routing.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=17.2% (dead) remove=4 projectedAfter=83.3% newApproved=[SiteUnreachable] -&gt; OK
4B CONFIG | default=morning-digest group_by=[alertname,severity] inhibit=1 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; OK
4B STORM  | input=11 inhibited=10 sent=1 receiver=phone alert=SiteUnreachable -&gt; OK
4B GROUP  | input=6 sent=1 itemCount=6 receiver=morning-digest -&gt; OK
4C FIX    | transient_upstream_llm       -&gt; strategy=RETRY   tier=dashboard -&gt; OK
4C FIX    | redis_unavailable            -&gt; strategy=DEGRADE tier=ticket    -&gt; OK
4C FIX    | traffic_overload             -&gt; strategy=SHED    tier=ticket    -&gt; OK
4C FIX    | background_embedding_failed  -&gt; strategy=QUEUE   tier=ticket    -&gt; OK
TASK 4 AUDIT : PASS</div>
<p>Khi triển khai Alertmanager thật trên VPS, cấu hình JSON bạn vừa sửa ánh xạ nguyên vẹn sang <code>alertmanager.yml</code> sau (mẫu triển khai trên VPS — không chạy trên máy soạn):</p>
<pre><code class="language-yaml"># alertmanager.yml — VPS / Alertmanager reference (not run on authoring machine)
route:
  receiver: morning-digest
  group_by: ['alertname', 'severity']
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers: [ severity="page" ]
      receiver: phone
      repeat_interval: 1h
    - matchers: [ severity="ticket" ]
      receiver: morning-digest

inhibit_rules:
  - source_matchers: [ alertname="SiteUnreachable" ]
    target_matchers: [ severity="page" ]
    equal: ['service']

receivers:
  - name: phone
    # SMS or call that bypasses Do Not Disturb — NOT Slack
  - name: morning-digest
    # Batched 08:00 email summary for business-hours triage</code></pre>
<p><strong>Đạt khi:</strong> tỉ lệ hành động được tăng từ <code>17,2%</code> (<code>dead</code>) lên <code>83,3%</code>, cơn bão 11 cảnh báo thu gọn còn đúng <code>1</code> cuộc gọi <code>phone</code> (<code>inhibited=10</code>), 6 cảnh báo theo route gộp thành <code>1</code> mục <code>morning-digest</code> (<code>itemCount=6</code>), đủ 4 hướng chữa kỹ thuật khớp, và dòng cuối in <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 5 — Hoàn thiện Phiếu vận hành Cảnh báo &amp; SLO 8 mục</h4>
<p><strong>Vì sao làm bước này (Tổng hợp Chương 9):</strong> mọi ngưỡng và SLO đều suy tàn nếu nguồn gốc và lịch rà soát chỉ nằm trong đầu một người. Hoàn thiện <code>phieu-canh-bao-slo.md</code> tạo ra bản đặc tả vận hành gọn gàng cho LabFlow (đồng thời là tài liệu ôn phỏng vấn backend/SRE súc tích).</p>
<p>Kiểm tra điểm khởi đầu — Mục 1 đã được điền sẵn làm mẫu nên bạn bắt đầu ở mức <code>1/8</code>:</p>
<pre><code class="language-bash">node 05-ops-audit.mjs</code></pre>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=true missing=4 -&gt; FAIL
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=true missing=1 -&gt; FAIL
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=true missing=1 -&gt; FAIL
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=true missing=3 -&gt; FAIL
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=true missing=0 -&gt; FAIL
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=true missing=0 -&gt; FAIL
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=true missing=0 -&gt; FAIL
OPS SHEET SCORE: 1/8
TASK 5 AUDIT : FAIL</div>
<p><strong>Mẫu đã điền sẵn (Mục 1 trong <code>phieu-canh-bao-slo.md</code>)</strong> — hãy giữ cùng mức cụ thể và số liệu LabFlow thật này cho các Mục 2–8:</p>
<pre><code class="language-text">## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1) — MẪU ĐÃ ĐIỀN SẴN
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).</code></pre>
<p><strong>Việc phải làm:</strong> mở <code>phieu-canh-bao-slo.md</code> và thay toàn bộ các dòng <code>TODO</code> còn lại ở Mục 2–8 bằng con số, công thức và quy tắc cụ thể của LabFlow (<code>TrafficStopped</code> + 4 annotation + hạn silence; 3 cách suy ngưỡng + cửa sổ nhiễm bẩn; bẫy phần trăm 2 điều kiện + rà soát hằng quý; chọn SLO + SLI trung thực loại 5.760 lượt quét/ngày; tốc độ đốt <code>14,4×</code>/<code>6×</code>/<code>1×</code> + ngày gỡ đóng băng 30 ngày; 3 mốc mệt mỏi + gom nhóm/ức chế + định tuyến 1 người vs Slack; 4 hướng kỹ thuật + rà soát 10 phút hằng tháng). Sau đó chạy:</p>
<pre><code class="language-bash">node 05-ops-audit.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=false missing=0 -&gt; OK
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=false missing=0 -&gt; OK
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=false missing=0 -&gt; OK
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=false missing=0 -&gt; OK
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=false missing=0 -&gt; OK
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=false missing=0 -&gt; OK
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=false missing=0 -&gt; OK
OPS SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> cả 8 mục đều báo <code>todo=false missing=0 -&gt; OK</code>, đạt <code>OPS SHEET SCORE: 8/8</code> và in <code>TASK 5 AUDIT : PASS</code>. <strong>Lưu ý quan trọng:</strong> vì <code>05-ops-audit.mjs</code> chấm tự động bằng regex từ khoá và độ dài tối thiểu, nên <code>8/8</code> <em>chỉ là điều kiện cần, chưa phải điều kiện đủ</em> — bạn cần tự đối chiếu lại từng mục với kết quả Nhiệm vụ 1–4 (và phiếu tham khảo sau khi làm xong) để chắc chắn mọi con số, công thức và lập luận đều đúng thực chất chứ không chỉ chứa từ khoá.</p>

<h4>Nhiệm vụ 6 — Kiểm chứng sống trên HTTP thật: Bộ đánh giá cảnh báo + Mini-Alertmanager Webhook (<code>127.0.0.1:19530–19531</code>)</h4>
<p><strong>Vì sao làm bước này (Ghép trọn Chương 9):</strong> các bài test lẻ mới kiểm từng hàm độc lập; giờ bạn chứng minh cả đường ống chạy thông suốt qua HTTP thật! <code>serve-alert-demo.mjs</code> tự bật hai máy chủ <code>node:http</code> cục bộ — Mini-Alertmanager định tuyến trên <code>127.0.0.1:19530</code> (<code>POST /api/v2/alerts</code>) và máy chủ nhận webhook trên <code>127.0.0.1:19531</code> (<code>/webhook/phone</code>, <code>/webhook/morning-digest</code>, <code>/webhook/slack</code>) — chạy liên tiếp 4 kịch bản sự cố thực tế rồi tự đóng sạch cổng.</p>
<p>Trên bộ khởi đầu đang hỏng, chạy <code>node serve-alert-demo.mjs</code> sẽ trượt cả 4 pha (đổ tới 14 tin nhắn vào Slack mà 0 cuộc gọi điện thoại và 0 bản tổng hợp sáng):</p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=page phone=0 slack=1 -&gt; FAIL
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=true phone=0 -&gt; FAIL
PHASE 3 STORM | http=200 input=11 inhibited=0 phone=0 slack=13 alert=none contract=false -&gt; FAIL
PHASE 4 TICKET| http=200 digest=0 phone=0 slack=14 -&gt; FAIL
TASK 6 AUDIT : FAIL</div>
<p>Giờ chạy lại trên bản bạn đã hoàn thiện:</p>
<pre><code class="language-bash">node serve-alert-demo.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=10 phone=1 slack=0 alert=SiteUnreachable contract=true -&gt; OK
PHASE 4 TICKET| http=200 digest=2 phone=1 slack=0 -&gt; OK
TASK 6 AUDIT : PASS</div>
<p><strong>Thử nghiệm tự tay phá đường ống (chứng minh bạn hiểu luồng chạy):</strong> sau khi đã ra <code>TASK 6 AUDIT : PASS</code>, hãy thử tạm đổi <code>"inhibit_rules": []</code> trong <code>configs/alertmanager.labflow.json</code> rồi chạy lại <code>node serve-alert-demo.mjs</code>. Bạn sẽ thấy:</p>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=0 phone=6 slack=0 alert=SiteUnreachable contract=true -&gt; FAIL
PHASE 4 TICKET| http=200 digest=2 phone=6 slack=0 -&gt; FAIL
TASK 6 AUDIT : FAIL</div>
<p>Hãy giải thích đủ ba con số này trước khi khôi phục <code>inhibit_rules</code>: (1) vì sao <code>phone=6</code> chứ không phải <code>11</code>? Vì <code>group_by: ["alertname", "severity"]</code> <em>vẫn đang hoạt động</em> và gộp 6 cảnh báo <code>RouteLatencyHigh</code> thành 1 cuộc gọi (<code>11 → 6</code>) — đó là tác dụng riêng của gom nhóm; (2) vì sao <code>inhibited=0</code> làm cả Pha 3 lẫn Pha 4 <code>FAIL</code>? Khi bỏ <code>inhibit_rules</code>, 5 nhóm cảnh báo hạ nguồn không bị nén xuống <code>1</code> mà đồng loạt đổ chuông điện thoại; và (3) vì sao <code>slack=0</code>? Vì luật định tuyến vẫn giữ <code>severity="page"</code> đi tới <code>phone</code> và <code>ticket</code> đi tới <code>morning-digest</code>. Sau đó khôi phục <code>inhibit_rules</code> và chạy lại <code>node serve-alert-demo.mjs</code> để quay về <code>TASK 6 AUDIT : PASS</code>.</p>
<p><strong>Đạt khi:</strong> Pha 1 lọc gọn cú chớp 30s (<code>phone=0 slack=0</code>), Pha 2 chặn bẫy 4 giờ sáng <code>0,5 rps</code> (<code>alert=false</code>), Pha 3 gom &amp; ức chế trọn cơn bão 11 cảnh báo thành đúng <strong>1</strong> webhook <code>phone</code> (<code>SiteUnreachable</code>, <code>inhibited=10</code>, <code>contract=true</code>, <code>slack=0</code>), Pha 4 chuyển 2 phiếu đốt chậm/đầy đĩa sang <code>morning-digest</code> mà không gọi dậy, bạn đã chạy thử và giải thích được pha bỏ <code>inhibit_rules</code> (<code>phone=6 slack=0</code>), và sau khi khôi phục dòng cuối in <code>TASK 6 AUDIT : PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
  <li><strong>Tắt tiếng (silence) cảnh báo ồn "chỉ đêm nay thôi" mà không đặt hạn kết thúc:</strong> hai giây êm tai đổi lấy một điểm mù vĩnh viễn. Sáu tháng sau sự cố thật xảy ra đúng luật đó nhưng chẳng có chuông nào reo vì lệnh silence cũ chưa từng hết hạn. Mọi silence bắt buộc có <code>expiresAt</code> (≤ 7 ngày) và <code>fixNote</code> — còn cảnh báo nổ nhiều mà 0 hành động thì hãy <strong>XOÁ hoặc hạ bậc</strong> thay vì tắt tiếng.</li>
  <li><strong>Suy ngưỡng Cách 1 từ cửa sổ 14 ngày đang có lỗi sẵn:</strong> <code>quantile_over_time(0.99, ...)</code> chỉ trung thực về việc hệ thống <em>đã làm gì</em>, không nói nó <em>nên làm gì</em>. Nếu một câu truy vấn chậm đã sống suốt 2 tuần đó (median <code>2170ms</code>), nhân thêm <code>1,5</code> sẽ đóng dấu "bình thường" cho chính cái lỗi đó. Luôn đối chiếu đồ thị với giới hạn người dùng trước; nếu đã vượt giới hạn thì dùng Cách 2.</li>
  <li><strong>Đẩy <code>severity="page"</code> vào Slack rồi tự tin mình có hệ thống gọi dậy:</strong> Slack chỉ có người đọc khi ai đó mở ứng dụng — 02:14 sáng là không ai, còn giờ làm việc tập trung là 20 phút sau. Biên bản sự cố sẽ ghi "được báo lúc 02:14" trong khi thực tế 09:30 mới thấy. Hoặc định tuyến ≤ 3 <code>page</code> sang kênh điện thoại xuyên Không làm phiền, hoặc thừa nhận thời gian phản hồi là sáng hôm sau và đặt SLO cho khớp.</li>
  <li><strong>Cảnh báo theo phần trăm mà thiếu số đếm tối thiểu:</strong> <code>error_rate &gt; 1%</code> là 5 lỗi/giây ở <code>500 rps</code> (nghiêm trọng), nhưng chỉ là 2 lỗi trong 5 phút ở <code>0,5 rps</code> (nhiễu lúc 4 giờ sáng). Luôn ghép cả tỉ lệ lẫn sàn tốc độ lỗi tuyệt đối (ví dụ <code>&gt; 0,1 lỗi/giây</code> = 6 lỗi/phút).</li>
  <li><strong>Nhầm lẫn sự hồi phục số học của cửa sổ trượt 30 ngày là "bản vá đã hiệu quả":</strong> đốt 39 phút vào ngày 03/09 khiến bạn đóng băng deploy tới tận 03/10 — khi ngày 03/09 trôi ra khỏi cửa sổ 30 ngày, ngân sách tự nhảy vọt lại thuần do phép trừ thời gian. Luôn chú thích ngày sự cố và ghi rõ ngày gỡ đóng băng (<code>+30 ngày</code>).</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Không loại trừ probe và <code>/metrics</code> khỏi SLI khiến hệ thống tự chấm điểm cho chính nó.</strong> Ở chu kỳ quét 15 giây, ba đường dẫn <code>/health</code>, <code>/health/ready</code> và <code>/metrics</code> tạo ra <code>17.280</code> phản hồi HTTP 200 tức thì mỗi ngày. Để chung chúng vào SLI sẽ phù phép trải nghiệm người dùng đang vi phạm <code>99,40%</code> thành con số giả xanh <code>99,62%</code>. Luôn lọc <code>route!~"/health.*|/metrics"</code> trước khi chia.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự ức chế chính mình trong <code>processAlertBatch()</code>.</strong> Một lỗi rất kín khi cài <code>inhibit_rules</code> của Alertmanager (nơi <code>SiteUnreachable</code> ức chế <code>target_matchers: { severity: "page" }</code>) là cơn bão 11 cảnh báo bị nén từ 11 thông báo xuống thẳng <strong>0</strong> thay vì <strong>1</strong> — tạo thành điểm mù im lặng hoàn toàn lúc sập trang. Nếu chạy Nhiệm vụ 4 thấy <code>sent=0</code>, hãy kiểm xem cảnh báo nào khớp cả hai vế của luật ức chế (xem Gợi ý 1 và Gợi ý 3).</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (mở bậc này trước khi xem mã)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Đếm lại số luật mang <code>severity: "page"</code> trong <code>configs/alert-rules.labflow.json</code> — cần đúng <strong>3</strong> luật (2 luật sửa từ khung khởi đầu + 1 luật thêm mới <code>ErrorBudgetBurningFast</code>), và hãy <em>xoá hẳn</em> 5 luật cũ thay vì giữ lại ở bậc <code>ticket</code> để bộ luật cuối gọn đúng <code>total=8</code>. Ngoài ra hãy tự hỏi: vì sao biểu thức trơn <code>http_requests_total == 0</code> sẽ im lìm ngay cả khi nginx lệch route?</li>
    <li><strong>Nhiệm vụ 2:</strong> Với <code>predictLinear(samples, horizonSec)</code>, hãy tự hỏi hai câu trước khi viết công thức: (1) làm sao dời gốc thời gian và giá trị về quanh trung bình để phép tính ổn định? (2) Khi dự báo trước 4 giờ, bạn đang dự báo tại <em>thời điểm nào</em> — tại đúng <code>horizonSec</code> hay <code>horizonSec</code> tính từ mẫu đo cuối cùng?</li>
    <li><strong>Nhiệm vụ 3:</strong> Với <code>decideBudgetPolicy()</code>, khi cộng thêm <code>windowDays</code> ngày lịch vào chuỗi ngày ISO như <code>"2026-09-03"</code>, múi giờ trên máy người chạy có làm lệch kết quả đi 1 ngày không — và làm sao để phép cộng ngày hoàn toàn không phụ thuộc múi giờ?</li>
    <li><strong>Nhiệm vụ 4:</strong> Trong <code>processAlertBatch()</code>, bước nào cần chạy trước — ức chế (inhibit) hay gom nhóm (group)? Và nếu cơn bão 11 cảnh báo tụt xuống còn <code>0</code> thông báo thay vì <code>1</code>, hãy để ý chính <code>SiteUnreachable</code> cũng mang <code>severity: "page"</code> thì chuyện gì xảy ra khi luật ức chế duyệt qua nó?</li>
  </ul>
</details>
<details><summary>Gợi ý 2 — Công thức chi tiết và điểm dễ trượt</summary>
  <ul>
    <li><strong>Bắt cửa sổ nhiễm bẩn (Nhiệm vụ 2A):</strong> sắp xếp bản sao <code>[...hourlyP99Ms].sort((a, b) =&gt; a - b)</code>. Với độ dài chẵn (40 và 16), <code>medianMs = (sorted[n/2 - 1] + sorted[n/2]) / 2</code> → <code>996,5ms</code> (sạch) so với <code>2170ms</code> (nhiễm bẩn). Kiểm <code>userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs</code>.</li>
    <li><strong>Hồi quy OLS <code>predictLinear</code> (Nhiệm vụ 2C):</strong> trừ <code>meanT</code> và <code>meanY</code> trước rồi tính <code>slopePerSec = sum((t - meanT) * (y - meanY)) / sum((t - meanT) ** 2)</code>; <code>slopePerHour = slopePerSec * 3600</code>; và dự phóng tại <code>lastT + horizonSec</code> (chứ không phải <code>horizonSec</code> đứng một mình): <code>projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT)</code>.</li>
    <li><strong>Tốc độ đốt đa cửa sổ (Nhiệm vụ 3C):</strong> đặt <code>budget = 1 - slo</code>. Kiểm cặp <code>1h + 5m &gt; 14.4 * budget</code> trước, rồi tới <code>6h + 30m &gt; 6 * budget</code>, rồi <code>3d &gt; 1 * budget</code>. Tính <code>burnRate</code> bằng cửa sổ dài của nhánh khớp (<code>rate1h / budget</code>, <code>rate6h / budget</code> hoặc <code>rate3d / budget</code>).</li>
    <li><strong>Ngày gỡ đóng băng theo UTC (Nhiệm vụ 3D):</strong> đọc <code>incidentDateIso</code> chuẩn UTC bằng <code>const dt = new Date(incidentDateIso + 'T00:00:00Z')</code>, cộng ngày bằng <code>dt.setUTCDate(dt.getUTCDate() + windowDays)</code>, rồi xuất chuỗi <code>dt.toISOString().slice(0, 10)</code> để múi giờ máy không bao giờ làm lệch 1 ngày.</li>
    <li><strong>Ức chế &amp; gom nhóm Alertmanager (Nhiệm vụ 4B):</strong> chạy bước ức chế <em>trước</em> bước gom nhóm, và không bao giờ cho một luật ức chế cảnh báo khớp chính <code>source_matchers</code> của nó. Sau đó với <code>group_by = ['alertname', 'severity']</code>, ghép <code>group_by.map((k) =&gt; alert.labels[k] ?? '').join('|')</code> làm khoá <code>Map</code>, rồi khớp phần tử đầu của mỗi nhóm với <code>amConfig.route.routes</code> trước khi lùi về <code>amConfig.route.receiver</code>.</li>
  </ul>
</details>
<details><summary>Gợi ý 3 — Gần lời giải (khung mã trọng tâm)</summary>
  <pre><code class="language-javascript">// Khung Nhiệm vụ 2C: hồi quy tuyến tính OLS
const n = samples.length;
let sumT = 0, sumY = 0;
for (const p of samples) { sumT += p.tSec; sumY += p.value; }
const meanT = sumT / n, meanY = sumY / n;
let num = 0, den = 0;
for (const p of samples) {
  const dt = p.tSec - meanT;
  num += dt * (p.value - meanY);
  den += dt * dt;
}
const slopePerSec = den === 0 ? 0 : num / den;
const projectedValue = meanY + slopePerSec * (samples[n - 1].tSec + horizonSec - meanT);

// Khung Nhiệm vụ 4B-2: ức chế mà không tự ức chế chính mình
const isInhibited = inhibitRules.some((rule) =&gt; {
  if (!matchesAll(target.labels, rule.target_matchers)) return false;
  if (matchesAll(target.labels, rule.source_matchers)) return false;
  return firingAlerts.some((source) =&gt;
    matchesAll(source.labels, rule.source_matchers) &amp;&amp;
    (rule.equal || []).every((k) =&gt; source.labels?.[k] === target.labels?.[k])
  );
});</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhiệm vụ 1:</strong> Phân loại 4 câu hỏi, 3 luật <code>page</code> cho đội 1 người, <code>TrafficStopped</code>, 4 annotation &amp; silence có hạn</td><td>1.5</td><td><code>node 01-triage-and-contract.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (<code>pageCount=3</code>, <code>violations=0</code>).</td></tr>
    <tr><td><strong>Nhiệm vụ 2:</strong> Suy ngưỡng 3 cách (sạch + bắt nhiễm bẩn), <code>predictLinear</code> OLS &amp; chốt 2 điều kiện phá bẫy %</td><td>2</td><td><code>node 02-derived-thresholds.mjs</code> in <code>TASK 2 AUDIT : PASS</code> (<code>1965ms</code>, <code>1000ms</code>, <code>660MB</code>, <code>-19.8GB</code>, chặn 4h sáng).</td></tr>
    <tr><td><strong>Nhiệm vụ 3:</strong> Bảng SLO 30 ngày, SLI trung thực (<code>99,40%</code>), tốc độ đốt <code>14,4×</code>/<code>6×</code>/<code>1×</code> &amp; ngày gỡ đóng băng</td><td>2</td><td><code>node 03-slo-and-burn-rate.mjs</code> in <code>TASK 3 AUDIT : PASS</code>.</td></tr>
    <tr><td><strong>Nhiệm vụ 4:</strong> Rà soát 10 phút (<code>17,2%</code>→<code>83,3%</code>), gom nhóm + ức chế (<code>11→1</code>), định tuyến 1 người &amp; 4 hướng kỹ thuật</td><td>2</td><td><code>node 04-fatigue-and-routing.mjs</code> in <code>TASK 4 AUDIT : PASS</code>.</td></tr>
    <tr><td><strong>Nhiệm vụ 5:</strong> Hoàn thiện đủ 8 mục trong <code>phieu-canh-bao-slo.md</code> bằng số liệu LabFlow thật</td><td>1</td><td><code>node 05-ops-audit.mjs</code> đạt <code>8/8</code> và in <code>TASK 5 AUDIT : PASS</code> (điều kiện cần — tự soát tính chính xác nội dung, không chỉ từ khoá).</td></tr>
    <tr><td><strong>Nhiệm vụ 6:</strong> Kiểm chứng sống bộ đánh giá + Mini-Alertmanager webhook qua HTTP đủ 4 pha + thử nghiệm phá đường ống</td><td>1.5</td><td><code>node serve-alert-demo.mjs</code> in <code>TASK 6 AUDIT : PASS</code> trên <code>127.0.0.1:19530–19531</code>, và khi bỏ <code>inhibit_rules</code> tái hiện được <code>phone=6 slack=0</code>.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 lệnh thoát mã <code>0</code>, không sửa <code>data/</code> hay các script kiểm.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Giải thích VÌ SAO đằng sau từng quyết định chính:</strong></p>
<ul>
  <li><strong>Đúng 3 luật <code>page</code> + đặt <code>TrafficStopped</code> ở <code>ticket</code>:</strong> khớp chặt Bài 9.1 và 9.4 (đội 1 người chỉ chịu được tối đa 3 luật gọi dậy). Trên một web Việt Nam ít người lúc 4 giờ sáng, lưu lượng có thể về 0 tự nhiên vài phút — nên <code>SiteUnreachable</code> (kiểm từ 2 vùng bên ngoài) làm nhiệm vụ đánh thức lúc 3 giờ sáng, còn <code>TrafficStopped</code> (<code>for: 5m</code>) bắt sự cố cắt lưu lượng ở tầng proxy/định tuyến mà không phá giấc ngủ vô cớ.</li>
  <li><strong>Độ dốc <code>6,79 MB/h</code> trên răng cưa hữu hạn:</strong> hồi quy tuyến tính OLS trên một cửa sổ 1 giờ hữu hạn hiếm khi ra đúng <code>0,00</code> do pha cắt ở đầu/cuối cửa sổ — nhưng giá trị dự phóng sau 4 giờ (<code>353,79 MB</code>) vẫn cách xa trần <code>512 MB</code>, khác hẳn rò rỉ thật (<code>84 MB/h → 660 MB</code>) báo sớm trước tường OOM hàng giờ.</li>
  <li><strong>Thứ tự kiểm tốc độ đốt đa cửa sổ:</strong> kiểm <code>14,4×</code> (<code>1h+5m</code>) trước <code>6×</code> (<code>6h+30m</code>) giúp sự cố toàn phần phát báo động chỉ sau ~5 phút thay vì chờ 30 phút, đồng thời cửa sổ 1 giờ tự lọc cú chớp 30 giây mà không cần trễ <code>for:</code>.</li>
  <li><strong>Chốt chống tự ức chế trong <code>processAlertBatch()</code>:</strong> bỏ qua các cảnh báo khớp <code>source_matchers</code> đảm bảo <code>SiteUnreachable</code> nén 10 cảnh báo hạ nguồn mà không tự xoá chính nó.</li>
</ul>

<h4>1. Tệp <code>configs/alert-rules.labflow.json</code> đã sửa</h4>
<pre><code class="language-json">{
  "service": "labflow",
  "rules": [
    {
      "alert": "SiteUnreachable",
      "category": "symptom",
      "expr": "count(probe_success{service=&#92;"labflow&#92;"} == 0) &gt;= 2",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "LabFlow khong truy cap duoc tu &gt;=2 vung kiem ben ngoai trong 5 phut",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#site-unreachable",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "ErrorBudgetBurningFast",
      "category": "symptom",
      "expr": "(sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[1h])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[1h])) &gt; 14.4 * 0.001) and (sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[5m])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) &gt; 14.4 * 0.001)",
      "for_minutes": 0,
      "usesMultiWindow": true,
      "severity": "page",
      "annotations": {
        "summary": "Toc do dot 5xx dat 14.4x - tieu 2% ngan sach thang trong 1 gio",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-error-rate",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "PostgresUnreachable",
      "category": "symptom",
      "expr": "labflow_postgres_up == 0",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "page",
      "annotations": {
        "summary": "Backend LabFlow mat ket noi PostgreSQL lien tuc 5 phut",
        "dashboard": "https://grafana.labflow.local/d/db-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#postgres-down",
        "query": "{container=&#92;"labflow_postgres&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "TrafficStopped",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[5m])) == 0",
      "for_minutes": 5,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Luu luong nguoi dung ve 0 suot 5 phut (kiem tra DNS/nginx/Cloudflare)",
        "dashboard": "https://grafana.labflow.local/d/api-overview",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#traffic-stopped",
        "query": "{container=&#92;"labflow_nginx&#92;"}"
      }
    },
    {
      "alert": "ErrorBudgetBurningSlowly",
      "category": "symptom",
      "expr": "sum(rate(http_requests_total{code=~&#92;"5..&#92;",route!~&#92;"/health.*|/metrics&#92;"}[3d])) / sum(rate(http_requests_total{route!~&#92;"/health.*|/metrics&#92;"}[3d])) &gt; 1 * 0.001",
      "for_minutes": 30,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Da tieu &gt;=10% ngan sach loi thang trong 3 ngay (dot cham 1x)",
        "dashboard": "https://grafana.labflow.local/d/slo-budget",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#slow-burn",
        "query": "{container=&#92;"labflow_backend&#92;", level=&#92;"error&#92;"}"
      }
    },
    {
      "alert": "DiskWillFillIn24h",
      "category": "cause",
      "expr": "predict_linear(node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"}[6h], 24*3600) &lt;= 0",
      "for_minutes": 15,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "Dia VPS du bao cham 0 GB trong 24 gio toi (predict_linear 6h)",
        "dashboard": "https://grafana.labflow.local/d/vps-host",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#disk-cleanup",
        "query": "{host=&#92;"vps-labflow&#92;"}"
      }
    },
    {
      "alert": "MemoryWillOomIn4h",
      "category": "cause",
      "expr": "predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024",
      "for_minutes": 15,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "RSS du bao cham han muc container 512MB trong 4 gio toi",
        "dashboard": "https://grafana.labflow.local/d/node-runtime",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#memory-leak",
        "query": "{container=&#92;"labflow_backend&#92;", msg=~&#92;"heap|oom&#92;"}"
      }
    },
    {
      "alert": "LatencyP99Derived",
      "category": "symptom",
      "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) &gt; 1.965",
      "for_minutes": 10,
      "usesMultiWindow": false,
      "severity": "ticket",
      "annotations": {
        "summary": "p99 vuot 1.965s (1.5x dinh binh thuong 1.31s trong 14 ngay truoc 2026-08-25)",
        "dashboard": "https://grafana.labflow.local/d/api-latency",
        "runbook": "https://github.com/labflow/ops/blob/main/RUNBOOK.md#high-latency",
        "query": "{container=&#92;"labflow_backend&#92;"} | json | durationMs &gt; 1000"
      }
    }
  ],
  "silences": [
    {
      "id": "sil-001",
      "matcher": "alertname=DiskWillFillIn24h",
      "createdBy": "oncall-student",
      "createdAt": "2026-08-18T08:00:00Z",
      "expiresAt": "2026-08-18T14:00:00Z",
      "reason": "Dang chay docker builder prune va chuyen build sang may nha",
      "fixNote": "Xoa cache build 7.6 GB va bat cron don dia hang tuan truoc khi het han"
    }
  ]
}</code></pre>

<h4>2. Tệp <code>configs/alertmanager.labflow.json</code> đã sửa</h4>
<pre><code class="language-json">{
  "route": {
    "receiver": "morning-digest",
    "group_by": ["alertname", "severity"],
    "group_wait_sec": 30,
    "group_interval_sec": 300,
    "repeat_interval_sec": 14400,
    "routes": [
      {
        "matchers": { "severity": "page" },
        "receiver": "phone",
        "repeat_interval_sec": 3600
      },
      {
        "matchers": { "severity": "ticket" },
        "receiver": "morning-digest",
        "repeat_interval_sec": 14400
      }
    ]
  },
  "inhibit_rules": [
    {
      "source_matchers": { "alertname": "SiteUnreachable" },
      "target_matchers": { "severity": "page" },
      "equal": ["service"]
    }
  ],
  "receivers": [
    { "name": "slack", "channel": "#labflow-alerts", "bypassesDnd": false },
    { "name": "phone", "channel": "sms-call-dnd-bypass", "bypassesDnd": true },
    { "name": "morning-digest", "channel": "email-0800-batch", "bypassesDnd": false }
  ]
}</code></pre>

<h4>3. Tệp <code>lib/alert-kit.mjs</code> đã hoàn thiện</h4>
<pre><code class="language-javascript">// lib/alert-kit.mjs — Lab 9 reference solution (Tasks 1–4)

export function classifyAlertTier({
  userImpacted,
  gettingWorse,
  actionableNow,
  wakeAt3am,
  realIssueLater = false,
}) {
  if (userImpacted &amp;&amp; gettingWorse &amp;&amp; actionableNow &amp;&amp; wakeAt3am) {
    return 'page';
  }
  if (realIssueLater || (userImpacted &amp;&amp; !gettingWorse) || (actionableNow &amp;&amp; !wakeAt3am)) {
    return 'ticket';
  }
  return 'dashboard';
}

export function auditAlertRules(config) {
  const rules = config.rules || [];
  const pageRules = rules.filter((r) =&gt; r.severity === 'page');
  const violations = [];

  if (pageRules.length &lt; 1 || pageRules.length &gt; 3) {
    violations.push(&#96;TOO_MANY_PAGES_FOR_SOLO:&#36;{pageRules.length}&#96;);
  }

  for (const core of ['SiteUnreachable', 'ErrorBudgetBurningFast', 'PostgresUnreachable']) {
    if (!pageRules.some((r) =&gt; r.alert === core)) {
      violations.push(&#96;MISSING_CORE_PAGE:&#36;{core}&#96;);
    }
  }

  for (const r of pageRules) {
    if (r.category === 'cause') {
      violations.push(&#96;CAUSE_RULE_AS_PAGE:&#36;{r.alert}&#96;);
    }
    if (!r.usesMultiWindow &amp;&amp; !(r.for_minutes &gt;= 5)) {
      violations.push(&#96;MISSING_FOR_DURATION:&#36;{r.alert}&#96;);
    }
    const ann = r.annotations || {};
    for (const field of ['summary', 'dashboard', 'runbook', 'query']) {
      if (!ann[field] || !String(ann[field]).trim()) {
        violations.push(&#96;MISSING_ANNOTATION:&#36;{r.alert}:&#36;{field}&#96;);
      }
    }
  }

  const zeroRule = rules.find((r) =&gt; r.alert === 'TrafficStopped');
  const zeroOk =
    zeroRule &amp;&amp;
    zeroRule.for_minutes &gt;= 5 &amp;&amp;
    typeof zeroRule.expr === 'string' &amp;&amp;
    zeroRule.expr.includes('http_requests_total') &amp;&amp;
    (zeroRule.expr.includes('== 0') || zeroRule.expr.includes('&lt; 0.01')) &amp;&amp;
    zeroRule.expr.includes('health') &amp;&amp;
    zeroRule.expr.includes('metrics');
  if (!zeroOk) {
    violations.push('MISSING_ZERO_TRAFFIC_GUARD');
  }

  return {
    ok: violations.length === 0,
    pageCount: pageRules.length,
    violations,
  };
}

export function auditSilences(silences, maxDurationHours = 168) {
  const violations = [];
  for (const s of silences) {
    if (!s.expiresAt) {
      violations.push(&#96;PERMANENT_SILENCE:&#36;{s.id}&#96;);
    } else {
      const start = Date.parse(s.createdAt);
      const end = Date.parse(s.expiresAt);
      const hours = (end - start) / 3600000;
      if (!Number.isFinite(hours) || hours &lt;= 0 || hours &gt; maxDurationHours) {
        violations.push(&#96;SILENCE_DURATION_INVALID:&#36;{s.id}&#96;);
      }
    }
    if (!s.reason || !s.reason.trim()) {
      violations.push(&#96;MISSING_SILENCE_REASON:&#36;{s.id}&#96;);
    }
    if (!s.fixNote || !s.fixNote.trim()) {
      violations.push(&#96;MISSING_SILENCE_FIX_NOTE:&#36;{s.id}&#96;);
    }
  }
  return {
    ok: violations.length === 0,
    violations,
  };
}

export function deriveBaselineThreshold(hourlyP99Ms, multiplier = 1.5, userLimitMs = null) {
  const sorted = [...hourlyP99Ms].sort((a, b) =&gt; a - b);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const medianMs =
    n % 2 === 1 ? sorted[mid] : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1));
  const worstNormalMs = sorted[n - 1];
  const derivedMs = Math.round(worstNormalMs * multiplier);
  const taintedBaseline = userLimitMs !== null &amp;&amp; medianMs &gt; userLimitMs;
  const recommendedThresholdMs = taintedBaseline ? userLimitMs : derivedMs;
  const method = taintedBaseline ? 'user-requirement-fallback' : 'data-baseline';
  const provenance = taintedBaseline
    ? &#96;Baseline tainted (median &#36;{medianMs}ms &gt; user limit &#36;{userLimitMs}ms); using Method 2 user limit &#36;{userLimitMs}ms&#96;
    : &#96;&#36;{multiplier}x worst normal hour (&#36;{worstNormalMs}ms) over 14d baseline&#96;;

  return {
    medianMs,
    worstNormalMs,
    derivedMs,
    taintedBaseline,
    recommendedThresholdMs,
    method,
    provenance,
  };
}

export function evaluateUserLimit(observedP99Ms, userLimitMs) {
  const headroomMs = Number((userLimitMs - observedP99Ms).toFixed(1));
  const headroomPct = Number(((headroomMs / userLimitMs) * 100).toFixed(2));
  return {
    observedP99Ms,
    userLimitMs,
    headroomMs,
    headroomPct,
    atRisk: headroomPct &lt; 10,
  };
}

export function predictLinear(samples, horizonSec) {
  const n = samples.length;
  if (n &lt; 2) {
    return { slopePerSec: 0, slopePerHour: 0, projectedValue: samples[0]?.value ?? 0 };
  }
  let sumT = 0;
  let sumY = 0;
  for (const p of samples) {
    sumT += p.tSec;
    sumY += p.value;
  }
  const meanT = sumT / n;
  const meanY = sumY / n;
  let num = 0;
  let den = 0;
  for (const p of samples) {
    const dt = p.tSec - meanT;
    num += dt * (p.value - meanY);
    den += dt * dt;
  }
  const slopePerSec = den === 0 ? 0 : num / den;
  const lastT = samples[n - 1].tSec;
  const projectedValue = meanY + slopePerSec * (lastT + horizonSec - meanT);
  return {
    slopePerSec: Number(slopePerSec.toFixed(6)),
    slopePerHour: Number((slopePerSec * 3600).toFixed(2)),
    projectedValue: Number(projectedValue.toFixed(2)),
  };
}

export function evaluateDualErrorGuard({
  err5xxCount,
  totalCount,
  windowSec,
  minRatio = 0.01,
  minErrRatePerSec = 0.1,
}) {
  const ratio = totalCount &gt; 0 ? err5xxCount / totalCount : 0;
  const errRatePerSec = windowSec &gt; 0 ? err5xxCount / windowSec : 0;
  return {
    ratio: Number(ratio.toFixed(4)),
    errRatePerSec: Number(errRatePerSec.toFixed(4)),
    errPerMin: Number((errRatePerSec * 60).toFixed(2)),
    shouldAlert: ratio &gt; minRatio &amp;&amp; errRatePerSec &gt; minErrRatePerSec,
  };
}

export function computeSloBudget(slo, windowDays = 30) {
  const totalMin = windowDays * 24 * 60;
  const budgetRatio = Number((1 - slo).toFixed(6));
  const budgetMinutes30d = Number((totalMin * (1 - slo)).toFixed(2));
  const budgetMinutes1d = Number((24 * 60 * (1 - slo)).toFixed(2));
  const budgetSeconds1h = Number((3600 * (1 - slo)).toFixed(2));
  const singleRollbackSharePct = Number(((10 / budgetMinutes30d) * 100).toFixed(1));
  return {
    slo,
    budgetRatio,
    budgetMinutes30d,
    budgetMinutes1d,
    budgetSeconds1h,
    singleRollbackSharePct,
    achievableOnSingleManualVps: budgetMinutes30d &gt;= 20,
  };
}

export function computeHonestSli(routeStats) {
  const excludedRe = /^&#92;/(health($|&#92;/)|metrics$)/;
  let allTotal = 0;
  let allErr = 0;
  let userRequests = 0;
  let userErrors = 0;
  let excludedRequests = 0;

  for (const r of routeStats) {
    allTotal += r.total;
    allErr += r.err5xx;
    if (excludedRe.test(r.route)) {
      excludedRequests += r.total;
    } else {
      userRequests += r.total;
      userErrors += r.err5xx;
    }
  }

  const naiveSli = allTotal &gt; 0 ? Number(((allTotal - allErr) / allTotal).toFixed(6)) : 1;
  const honestSli =
    userRequests &gt; 0 ? Number(((userRequests - userErrors) / userRequests).toFixed(6)) : 1;

  return {
    naiveSli,
    honestSli,
    userRequests,
    userErrors,
    excludedRequests,
  };
}

export function evaluateMultiWindowBurnRate({ slo, rate5m, rate1h, rate30m, rate6h, rate3d }) {
  const budget = 1 - slo;
  if (rate1h &gt; 14.4 * budget &amp;&amp; rate5m &gt; 14.4 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '1h+5m',
      burnRate: Number((rate1h / budget).toFixed(1)),
    };
  }
  if (rate6h &gt; 6 * budget &amp;&amp; rate30m &gt; 6 * budget) {
    return {
      severity: 'page',
      alert: 'ErrorBudgetBurningFast',
      window: '6h+30m',
      burnRate: Number((rate6h / budget).toFixed(1)),
    };
  }
  if (rate3d &gt; 1 * budget) {
    return {
      severity: 'ticket',
      alert: 'ErrorBudgetBurningSlowly',
      window: '3d',
      burnRate: Number((rate3d / budget).toFixed(1)),
    };
  }
  return {
    severity: 'none',
    alert: null,
    window: null,
    burnRate: Number((rate1h / budget).toFixed(1)),
  };
}

export function decideBudgetPolicy({
  incidentDateIso,
  minutesBurned,
  monthlyBudgetMin,
  windowDays = 30,
}) {
  const remainingMin = Number(Math.max(0, monthlyBudgetMin - minutesBurned).toFixed(2));
  const remainingPct = Number(((remainingMin / monthlyBudgetMin) * 100).toFixed(1));
  let decision = 'ship-features';
  if (minutesBurned === 0) {
    decision = 'review-slo-or-ship-faster';
  } else if (remainingPct &lt;= 15) {
    decision = 'freeze-deploys';
  }

  let recoveryDateIso = null;
  if (incidentDateIso) {
    const dt = new Date(&#96;&#36;{incidentDateIso}T00:00:00Z&#96;);
    dt.setUTCDate(dt.getUTCDate() + windowDays);
    recoveryDateIso = dt.toISOString().slice(0, 10);
  }

  return {
    remainingMin,
    remainingPct,
    decision,
    recoveryDateIso,
  };
}

export function runMonthlyAlertReview(firings, missedIncidents) {
  let totalFirings = 0;
  let totalActions = 0;
  const rulesToDeleteOrDemote = [];
  let keptTotal = 0;
  let keptActions = 0;

  for (const f of firings) {
    totalFirings += f.fired;
    totalActions += f.actionTaken;
    if (f.fired &gt; 0 &amp;&amp; f.actionTaken === 0) {
      rulesToDeleteOrDemote.push({
        alert: f.alert,
        fired: f.fired,
        action: 'delete-or-demote',
      });
    } else if (f.actionTaken &gt; 0) {
      keptTotal += f.fired;
      keptActions += f.actionTaken;
    }
  }

  const actionableRatio =
    totalFirings &gt; 0 ? Number((totalActions / totalFirings).toFixed(4)) : 1;
  const healthStatus =
    actionableRatio &gt; 0.7 ? 'healthy' : actionableRatio &gt;= 0.3 ? 'decaying' : 'dead';
  const projectedRatioAfterCleanup =
    keptTotal &gt; 0 ? Number((keptActions / keptTotal).toFixed(4)) : 1;

  const approvedNewAlerts = [];
  for (const inc of missedIncidents || []) {
    if (inc.proposedAlert &amp;&amp; classifyAlertTier(inc.proposedAlert) === 'page') {
      approvedNewAlerts.push(inc.proposedAlert.name);
    }
  }

  return {
    totalFirings,
    totalActions,
    actionableRatio,
    healthStatus,
    rulesToDeleteOrDemote,
    projectedRatioAfterCleanup,
    approvedNewAlerts,
  };
}

function matchesAll(labels, matchers) {
  return Object.entries(matchers || {}).every(([k, v]) =&gt; labels?.[k] === v);
}

export function auditAlertmanagerConfig(amConfig) {
  const violations = [];
  const route = amConfig.route || {};
  const receivers = new Map((amConfig.receivers || []).map((r) =&gt; [r.name, r]));

  if (route.receiver !== 'morning-digest') {
    violations.push(&#96;DEFAULT_RECEIVER_NOT_QUIET:&#36;{route.receiver}&#96;);
  }

  const pageRoute = (route.routes || []).find((r) =&gt; r.matchers?.severity === 'page');
  const pageReceiver = pageRoute ? receivers.get(pageRoute.receiver) : null;
  if (!pageRoute || !pageReceiver || !pageReceiver.bypassesDnd) {
    violations.push(&#96;PAGE_NOT_BYPASSING_DND:&#36;{pageRoute?.receiver || 'none'}&#96;);
  }

  const gb = route.group_by || [];
  if (!gb.includes('alertname') || !gb.includes('severity')) {
    violations.push('MISSING_GROUP_BY');
  }

  if (!(route.group_wait_sec &gt;= 15) || !(route.repeat_interval_sec &gt;= 3600)) {
    violations.push('TIMING_TOO_NOISY');
  }

  const hasInhibit = (amConfig.inhibit_rules || []).some(
    (rule) =&gt;
      rule.source_matchers?.alertname === 'SiteUnreachable' &amp;&amp;
      rule.target_matchers?.severity === 'page' &amp;&amp;
      Array.isArray(rule.equal) &amp;&amp;
      rule.equal.includes('service'),
  );
  if (!hasInhibit) {
    violations.push('MISSING_SITE_UNREACHABLE_INHIBIT');
  }

  return {
    ok: violations.length === 0,
    violations,
  };
}

export function processAlertBatch(firingAlerts, amConfig) {
  const inhibitRules = amConfig.inhibit_rules || [];
  const active = [];
  let inhibitedCount = 0;

  for (const target of firingAlerts) {
    const isInhibited = inhibitRules.some((rule) =&gt; {
      if (!matchesAll(target.labels, rule.target_matchers)) return false;
      if (matchesAll(target.labels, rule.source_matchers)) return false;
      return firingAlerts.some(
        (source) =&gt;
          matchesAll(source.labels, rule.source_matchers) &amp;&amp;
          (rule.equal || []).every((k) =&gt; source.labels?.[k] === target.labels?.[k]),
      );
    });
    if (isInhibited) {
      inhibitedCount++;
    } else {
      active.push(target);
    }
  }

  const groupBy = amConfig.route?.group_by || [];
  const groups = new Map();
  active.forEach((alert, idx) =&gt; {
    const key =
      groupBy.length === 0
        ? &#96;ungrouped-&#36;{idx}&#96;
        : groupBy.map((k) =&gt; alert.labels?.[k] ?? '').join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(alert);
  });

  const notifications = [];
  for (const [groupKey, alerts] of groups.entries()) {
    const sample = alerts[0];
    const matched = (amConfig.route?.routes || []).find((r) =&gt;
      matchesAll(sample.labels, r.matchers),
    );
    const receiver = matched ? matched.receiver : amConfig.route?.receiver || 'morning-digest';
    notifications.push({
      receiver,
      groupKey,
      alertname: sample.labels?.alertname || 'unknown',
      severity: sample.labels?.severity || 'unknown',
      itemCount: alerts.length,
      alerts,
    });
  }

  return {
    totalInput: firingAlerts.length,
    inhibitedCount,
    notificationCount: notifications.length,
    notifications,
  };
}

export function recommendEngineeringFix(conditionType) {
  const map = {
    transient_upstream_llm: {
      strategy: 'RETRY',
      targetTier: 'dashboard',
      note: 'Tu chuyen cong/model LLM du phong trong cung luot; chi ghi chi so, khong bao dong',
    },
    redis_unavailable: {
      strategy: 'DEGRADE',
      targetTier: 'ticket',
      note: 'Lui ve doc PostgreSQL (cham hon nhung van song); dem chi so va gui trong ban tong hop sang',
    },
    traffic_overload: {
      strategy: 'SHED',
      targetTier: 'ticket',
      note: 'Tra 503 cho mot phan luu luong du thua de giu phan con lai chay nhanh thay vi sap toan bo',
    },
    background_embedding_failed: {
      strategy: 'QUEUE',
      targetTier: 'ticket',
      note: 'Day vao hang doi thu lai bat dong bo; xu ly trong gio hanh chinh',
    },
  };
  return (
    map[conditionType] || {
      strategy: 'TICKET',
      targetTier: 'ticket',
      note: 'Danh gia lai theo 4 cau hoi truoc khi tao page',
    }
  );
}</code></pre>

<h4>4. Phiếu vận hành <code>phieu-canh-bao-slo.md</code> đạt 8/8</h4>
<pre><code class="language-text"># Phiếu vận hành Cảnh báo &amp; SLO — LabFlow (Chương 9)

## 1. Bốn câu hỏi &amp; ba bậc cảnh báo (Bài 9.1)
- Bốn câu hỏi bắt buộc trước khi một cảnh báo được quyền gọi dậy (&#96;page&#96;): (1) Có người dùng nào bị ảnh hưởng ngay lúc này không? (2) Tình trạng có đang tệ thêm không hay đã ổn định? (3) Có hành động cụ thể gọi tên được ngay lúc này không? (4) Chính mình có sẵn sàng bị đánh thức lúc 3 giờ sáng vì nó không?
- Ba bậc phân loại: &#96;page&#96; (gọi dậy ngay qua điện thoại — bậc DUY NHẤT được làm reo điện thoại), &#96;ticket&#96; (việc có thật nhưng xử lý trong giờ hành chính: chứng chỉ còn 14 ngày, đĩa 80%, lỗi ổn định), và &#96;dashboard&#96; (không gửi thông báo: phân vị độ trễ, CPU, xu hướng bộ nhớ, tốc độ request).
- Đúng 3 cảnh báo mức &#96;page&#96; cho LabFlow (đội 1 người): &#96;SiteUnreachable&#96; (kiểm ngoài trượt từ ≥ 2 vùng), &#96;ErrorBudgetBurningFast&#96; (tốc độ đốt 5xx đe doạ cạn ngân sách tháng trong vài giờ), và &#96;PostgresUnreachable&#96; (phụ thuộc duy nhất không có đường lùi).

## 2. Cảnh báo mất lưu lượng, hợp đồng annotation &amp; bẫy tắt tiếng (Bài 9.1)
- Biểu thức cảnh báo mất lưu lượng &#96;TrafficStopped&#96;: &#96;sum(rate(http_requests_total{route!~"/health.*|/metrics"}[5m])) == 0&#96; kèm &#96;for: 5m&#96; để bắt tình huống DNS/nginx/Cloudflare cắt đứt toàn bộ lưu lượng (khi mọi chỉ số lỗi nội bộ đều trông xanh); &#96;for: 5m&#96; lọc bỏ các cú chớp ngắn khi khởi động lại container lúc deploy.
- Bốn trường annotation bắt buộc trên mọi &#96;page&#96; để đọc được ngay trên màn hình khoá lúc 3 giờ sáng: &#96;summary&#96; (cái gì hỏng &amp; tệ tới đâu), &#96;dashboard&#96; (link bảng theo dõi), &#96;runbook&#96; (link sổ tay xử lý từng bước), và &#96;query&#96; (truy vấn LogQL/log dán vào chạy ngay).
- Quy định chống bẫy "tắt tiếng chỉ đêm nay thôi": mọi lệnh silence bắt buộc có thời hạn kết thúc (&#96;expiresAt&#96;, tối đa ≤ 7 ngày), ghi rõ &#96;reason&#96; và &#96;fixNote&#96; (cái gì phải sửa trước khi hết hạn); tuyệt đối không tạo silence vô thời hạn.

## 3. Ba cách suy ra ngưỡng &amp; bẫy cửa sổ nhiễm bẩn (Bài 9.2)
- Cách 1 (từ dữ liệu 14 ngày): đo &#96;quantile_over_time(0.99, ...)&#96; trên 14 ngày vận hành bình thường, lấy giờ bình thường tệ nhất &#96;1310ms&#96; × &#96;1,5&#96; = &#96;1965ms&#96; (~&#96;2,0s&#96;) và ghi rõ nguồn gốc vào annotation; trước khi tin phân vị lịch sử phải nhìn đồ thị để tránh bẫy cửa sổ nhiễm bẩn (nếu median đã vượt giới hạn người dùng như &#96;2170ms &gt; 1000ms&#96; thì bỏ Cách 1, chuyển sang Cách 2).
- Cách 2 (từ mức người dùng chịu được): yêu cầu lưu ghi chú dưới &#96;1000ms&#96; (&#96;1 giây&#96;), bất kể &#96;p99&#96; hiện tại đang là &#96;989,4ms&#96; — khoảng dư chỉ còn &#96;10,6ms&#96; (&#96;1,06%&#96;), báo hiệu chỉ cách một ngày xấu trời là vi phạm lời hứa.
- Cách 3 (tốc độ thay đổi &#96;predict_linear&#96;): dùng &#96;predict_linear(process_resident_memory_bytes[1h], 4*3600) &gt; 512*1024*1024&#96; (&#96;512 MB&#96;) để bỏ qua răng cưa GC khoẻ mạnh (độ dốc ≈ 0) nhưng báo trước 4 giờ khi có rò rỉ thật; và &#96;predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt;= 0&#96; để báo từ tối hôm trước thay vì chết giữa chừng như sự cố 18/08/2026 lúc đĩa VPS tụt còn &#96;1,8 GB&#96;.

## 4. Phá bẫy phần trăm bằng hai con số &amp; lịch rà soát ngưỡng (Bài 9.2)
- &#96;error_rate &gt; 1%&#96; sai vì ở 0,5 rps lúc 4 giờ sáng chỉ cần 2 lỗi trong 5 phút đã cho tỉ lệ 1,33% và đánh thức vô cớ, trong khi ở 500 rps 1% là 5 lỗi/giây; phải đòi cả hai điều kiện: &#96;tỉ lệ 5xx &gt; 0,01&#96; VÀ &#96;số lỗi/giây &gt; 0,1&#96; (ít nhất 6 lỗi/phút).
- Buổi rà soát ngưỡng đặt lịch mỗi quý (và kiểm tra lại cảnh báo im ắng sau 6 tháng) hỏi đúng 2 câu: (1) Cảnh báo này đã từng nổ chưa — nếu 6 tháng im bặt thì thử có chủ ý xem nó chỉnh tốt hay đã hỏng? (2) Khi nó nổ, có ai hành động không — nếu toàn xác nhận rồi bỏ qua thì hạ xuống &#96;ticket&#96;.

## 5. SLO, ngân sách lỗi &amp; SLI trung thực của LabFlow (Bài 9.3)
- Chọn SLO cho LabFlow trên một VPS deploy thủ công: &#96;99,5%&#96; (216 phút = 3,6 giờ/30 ngày — trung thực) hoặc &#96;99,9%&#96; (43,2 phút/30 ngày — mục tiêu tham vọng, một lần quay lui 10 phút tốn gần 1/4 tháng). KHÔNG chọn &#96;99,99%&#96; vì chỉ cho phép 4,32 phút/tháng — bất khả thi với một VPS và thao tác deploy/quay lui thủ công.
- Công thức SLI khả dụng trung thực: &#96;sum(rate(http_requests_total{code!~"5..", route!~"/health.*|/metrics"}[30d])) / sum(rate(http_requests_total{route!~"/health.*|/metrics"}[30d]))&#96; — bắt buộc loại trừ &#96;/health&#96;, &#96;/health/*&#96; và &#96;/metrics&#96; vì mỗi endpoint quét 15 giây tạo 5.760 request thành công tức thì mỗi ngày, làm phồng SLI giả tạo (như 99,62% che giấu 99,40% thật của người dùng).

## 6. Tốc độ đốt đa cửa sổ &amp; quyết định đóng băng trung thực (Bài 9.3)
- Ba ngưỡng tốc độ đốt chuẩn Google SRE ở SLO &#96;99,9%&#96; (&#96;ngân sách = 0,001&#96;): &#96;14,4×&#96; (lỗi &#96;1,44%&#96;, đốt 2% ngân sách trong 1h) trên cặp &#96;1h + 5m&#96; → &#96;page&#96;; &#96;6×&#96; (lỗi &#96;0,60%&#96;, đốt 5% trong 6h) trên cặp &#96;6h + 30m&#96; → &#96;page&#96;; &#96;1×&#96; (lỗi &#96;0,10%&#96;, đốt 10% trong 3 ngày) trên cửa sổ &#96;3d&#96; → &#96;ticket&#96;. Cửa sổ dài (&#96;1h&#96;) lọc các cú chớp 30 giây mà không cần &#96;for:&#96;, và vẫn nổ sau khoảng 1 phút khi sập toàn phần; cửa sổ ngắn (&#96;5m&#96;) làm cảnh báo tắt vài phút sau khi sửa xong.
- Quy tắc dùng ngân sách: còn nhiều (vd 38/43 phút) → tiếp tục ship tính năng; gần cạn (vd ≤ 15% hoặc 4/43 phút) → đóng băng deploy và sửa độ tin cậy; tháng nào cũng còn nguyên 100% → xem lại SLO quá lỏng hoặc đang ship quá chậm. Khi tuyên bố đóng băng trên cửa sổ trượt 30 ngày, phải ghi chú ngày sự cố và nêu rõ ngày gỡ đóng băng (ngày sự cố + 30 ngày) để không nhầm số học trượt cửa sổ là "bản vá đã phát huy tác dụng".

## 7. Chữa mệt mỏi vì cảnh báo: gom nhóm, ức chế &amp; trực ca 1 người (Bài 9.4)
- Ba mốc tỉ lệ hành động được: &#96;&gt; 70%&#96; khoẻ mạnh (tin máy nhắn tin), &#96;30–70%&#96; đang suy tàn (bắt đầu đọc lướt), &#96;&lt; 30%&#96; đã chết (bỏ lỡ sự cố thật). Bốn nguyên nhân gây mệt mỏi: ngưỡng quá chặt, cảnh báo theo nguyên nhân thay vì triệu chứng, không gom nhóm, và cảnh báo về lịch chạy đoán trước được (backup/cron 03:00).
- Cấu hình Alertmanager: &#96;group_by: ['alertname', 'severity']&#96;, &#96;group_wait: 30s&#96;, &#96;group_interval: 5m&#96;, &#96;repeat_interval: 4h&#96; (và &#96;1h&#96; cho &#96;page&#96;), kèm &#96;inhibit_rules&#96; lấy &#96;alertname="SiteUnreachable"&#96; ức chế toàn bộ các &#96;severity="page"&#96; khác cùng &#96;service&#96; để 11 cảnh báo sự cố thu gọn thành 1 lần gọi.
- Định tuyến trực ca 1 người: mặc định gửi im lặng về &#96;morning-digest&#96; (gom email 08:00), chỉ 3 luật &#96;severity="page"&#96; đi tới &#96;phone&#96; (SMS/cuộc gọi xuyên chế độ Không làm phiền / DND). Slack KHÔNG phải máy nhắn tin vì tin nhắn lúc 02:14 nằm im chờ người mở ứng dụng tới 09:30 sáng hôm sau.

## 8. Bốn cách chữa kỹ thuật thay vì gọi dậy &amp; buổi rà soát 10 phút hằng tháng (Bài 9.4)
- Bốn cách chữa kỹ thuật gỡ bỏ vĩnh viễn cảnh báo thừa: &#96;RETRY&#96; (cổng LLM tự chuyển sang model/cổng dự phòng khi thượng nguồn lỗi thoáng qua → chỉ ghi dashboard), &#96;DEGRADE&#96; (mất Redis → lùi về đọc PostgreSQL và đếm chỉ số suy giảm đưa vào bản tổng hợp sáng), &#96;SHED&#96; (quá tải → trả 503 cho phần lưu lượng dư để bảo vệ phần lõi), &#96;QUEUE&#96; (job embedding nền lỗi → đưa vào hàng đợi thử lại và xử lý dạng &#96;ticket&#96;).
- Quy trình rà soát 10 phút cuối tháng: (1) Với mọi cảnh báo đã nổ, đếm số lần nổ và số lần dẫn tới hành động — nếu bằng 0 thì XOÁ hoặc hạ xuống &#96;morning-digest&#96; (tuyệt đối không tắt tiếng để giấu nợ); (2) Với mọi sự cố do người dùng báo bị lọt, chỉ thêm đúng cảnh báo lẽ ra đã bắt được nó sau khi qua đủ 4 câu hỏi Bài 9.1.</code></pre>

<h4>5. Output chạy thật toàn bộ 6 lệnh kiểm (macOS arm64, Node 26.8.1)</h4>
<div class="out">=== TASK 1: ALERT TRIAGE, ZERO-TRAFFIC &amp; ANNOTATION CONTRACT ===
1A TRIAGE | CpuHigh80                -&gt; got=dashboard expected=dashboard OK
1A TRIAGE | CertExpiresIn14d         -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | StableElevated5xx        -&gt; got=ticket    expected=ticket    OK
1A TRIAGE | SiteUnreachable2Regions  -&gt; got=page      expected=page      OK
1A TRIAGE | PostgresUnreachable      -&gt; got=page      expected=page      OK
1B RULES  | total=8 pageCount=3 violations=0 -&gt; OK
1B GUARD  | auditAlertRules catches synthetic broken config -&gt; OK
1C SILENCE| count=1 violations=0 -&gt; OK
1C GUARD  | auditSilences catches permanent silence -&gt; OK
TASK 1 AUDIT : PASS</div>
<div class="out">=== TASK 2: DERIVED THRESHOLDS, PREDICT_LINEAR &amp; PERCENTAGE TRAP ===
2A COPIED | blogThreshold=500ms fires on 40/40 normal hours (100% false-fire)
2A CLEAN  | median=996.5ms worst=1310ms derived=1965ms tainted=false rec=1965ms -&gt; OK
2A TAINTED| median=2170ms worst=2400ms tainted=true rec=1000ms method=user-requirement-fallback -&gt; OK
2B USER   | observedP99=989.4ms limit=1000ms headroom=10.6ms (1.06%) atRisk=true -&gt; OK
2C SAWTOOTH| slope=6.79MB/h proj4h=353.79MB limit=512MB alert=false (naive&gt;350MB fired 4x) -&gt; OK
2C LEAK   | slope=84MB/h proj4h=660MB limit=512MB alert=true -&gt; OK
2C DISK   | slope=-0.9GB/h proj24h=-19.8GB wall=0GB alert=true -&gt; OK
2D DUAL   | night_4am          ratio=1.33% errRate=0.0067/s (0.4/m) alert=false expected=false -&gt; OK
2D DUAL   | peak_noon          ratio=1.20% errRate=6/s (360/m) alert=true expected=true -&gt; OK
2D DUAL   | moderate_low_ratio ratio=0.60% errRate=0.15/s (9/m) alert=false expected=false -&gt; OK
TASK 2 AUDIT : PASS</div>
<div class="out">=== TASK 3: SLO BUDGET, HONEST SLI &amp; MULTI-WINDOW BURN RATE ===
3A SLO    |  99.00% -&gt; 30d=   432m 1d= 14.4m 1h=   36s rollback10m=  2.3% vpsOk=true -&gt; OK
3A SLO    |  99.50% -&gt; 30d=   216m 1d=  7.2m 1h=   18s rollback10m=  4.6% vpsOk=true -&gt; OK
3A SLO    |  99.90% -&gt; 30d=  43.2m 1d= 1.44m 1h=  3.6s rollback10m= 23.1% vpsOk=true -&gt; OK
3A SLO    |  99.95% -&gt; 30d=  21.6m 1d= 0.72m 1h=  1.8s rollback10m= 46.3% vpsOk=true -&gt; OK
3A SLO    |  99.99% -&gt; 30d=  4.32m 1d= 0.14m 1h= 0.36s rollback10m=231.5% vpsOk=false -&gt; OK
3B SLI    | naive=99.62% (hides breach!) honest=99.40% excluded=17280 userReqs=30000 userErr=180 -&gt; OK
3C BURN   | deploy_blip_30s    -&gt; sev=none   win=null   burn=    2x alert=none -&gt; OK
3C BURN   | total_outage_5m    -&gt; sev=page   win=1h+5m  burn= 83.3x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | slow_bleed_6h      -&gt; sev=page   win=6h+30m burn=  7.5x alert=ErrorBudgetBurningFast -&gt; OK
3C BURN   | quiet_trickle_3d   -&gt; sev=ticket win=3d     burn=  1.5x alert=ErrorBudgetBurningSlowly -&gt; OK
3D POLICY | ship=ship-features freeze=freeze-deploys (rem=4m recover=2026-10-03) untouched=review-slo-or-ship-faster -&gt; OK
TASK 3 AUDIT : PASS</div>
<div class="out">=== TASK 4: ALERT FATIGUE, GROUP/INHIBIT &amp; SOLO ON-CALL ROUTING ===
4A REVIEW | before=17.2% (dead) remove=4 projectedAfter=83.3% newApproved=[SiteUnreachable] -&gt; OK
4B CONFIG | default=morning-digest group_by=[alertname,severity] inhibit=1 violations=0 -&gt; OK
4B GUARD  | auditAlertmanagerConfig catches broken Slack-pager config -&gt; OK
4B STORM  | input=11 inhibited=10 sent=1 receiver=phone alert=SiteUnreachable -&gt; OK
4B GROUP  | input=6 sent=1 itemCount=6 receiver=morning-digest -&gt; OK
4C FIX    | transient_upstream_llm       -&gt; strategy=RETRY   tier=dashboard -&gt; OK
4C FIX    | redis_unavailable            -&gt; strategy=DEGRADE tier=ticket    -&gt; OK
4C FIX    | traffic_overload             -&gt; strategy=SHED    tier=ticket    -&gt; OK
4C FIX    | background_embedding_failed  -&gt; strategy=QUEUE   tier=ticket    -&gt; OK
TASK 4 AUDIT : PASS</div>
<div class="out">=== TASK 5: CHAPTER 9 ALERTING &amp; SLO OPS SHEET AUDIT ===
SECTION 1 | 4 questions, 3 tiers &amp; 3 core pages                todo=false missing=0 -&gt; OK
SECTION 2 | Zero-traffic guard, 4 annotations &amp; silence expiry todo=false missing=0 -&gt; OK
SECTION 3 | 3 threshold derivations &amp; tainted-window trap      todo=false missing=0 -&gt; OK
SECTION 4 | Dual rate+count trap &amp; quarterly review            todo=false missing=0 -&gt; OK
SECTION 5 | SLO choice, error budget &amp; honest SLI              todo=false missing=0 -&gt; OK
SECTION 6 | Multi-window burn rate &amp; rolling freeze date       todo=false missing=0 -&gt; OK
SECTION 7 | Alert fatigue, group/inhibit &amp; solo routing        todo=false missing=0 -&gt; OK
SECTION 8 | 4 engineering fixes &amp; 10-min monthly review        todo=false missing=0 -&gt; OK
OPS SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<div class="out">=== TASK 6: LIVE HTTP ALERT EVALUATOR &amp; MINI-ALERTMANAGER (127.0.0.1:19530-19531) ===
PHASE 1 BLIP  | eval=none phone=0 slack=0 -&gt; OK
PHASE 2 4AM   | ratio=1.33% errRate=0.0067/s alert=false phone=0 -&gt; OK
PHASE 3 STORM | http=200 input=11 inhibited=10 phone=1 slack=0 alert=SiteUnreachable contract=true -&gt; OK
PHASE 4 TICKET| http=200 digest=2 phone=1 slack=0 -&gt; OK
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>SLI kết hợp hai điều kiện (Khả dụng + Độ trễ):</strong> mở rộng <code>computeHonestSli()</code> sao cho một request chỉ được tính là "tốt" khi vừa không-5xx <em>vừa</em> hoàn thành trong <code>&lt; 1000ms</code> (dùng bucket <code>le="1"</code> nhưng vẫn loại trừ <code>/health*</code> và <code>/metrics</code>). So sánh kết quả với SLI chỉ tính khả dụng. <em>Đạt khi:</em> bạn chỉ ra được một endpoint trả <code>100%</code> HTTP 200 nhưng vẫn đốt ngân sách lỗi khi <code>3%</code> request chậm hơn <code>1s</code>.</li>
  <li><strong>Mô phỏng máy trạng thái <code>for: 5m</code> + <code>repeat_interval</code>:</strong> mở rộng <code>serve-alert-demo.mjs</code> với đồng hồ giả lập để cảnh báo đi qua trạng thái <code>pending</code> trước, chỉ chuyển sang <code>firing</code> sau 5 lượt đánh giá liên tiếp cách nhau 1 phút, và không gửi lại tới <code>/webhook/phone</code> trước khi hết <code>repeat_interval_sec</code>. <em>Đạt khi:</em> cú gai kéo dài 3 phút giữ nguyên <code>pending</code> (<code>0</code> webhook), còn sự cố 6 phút gửi đúng 1 lần ở phút thứ 5 và không spam lại ở phút thứ 6.</li>
  <li><strong>Cron canh hạn silence:</strong> viết thêm một script Node đọc <code>configs/alert-rules.labflow.json</code> và phát bản nhắc <code>morning-digest</code> cho mọi silence sắp hết hạn trong 24 giờ tới (hoặc đã quá hạn), in kèm <code>fixNote</code> để không lệnh tắt tiếng nào biến thành nợ bị lãng quên. <em>Đạt khi:</em> thử với 1 silence quá hạn và 1 silence còn 12 giờ đều in đủ lời nhắc rõ ràng.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở doanh nghiệp thực tế (từ dự án outsourcing tại FPT Software tới tự vận hành sản phẩm như <code>cuongthai.com</code>), kỹ sư backend có kinh nghiệm không được đánh giá bằng số lượng cảnh báo họ dựng ra, mà bằng việc hệ thống <em>không gọi dậy nhầm</em> và <em>không bỏ lọt sự cố thật</em>. Dự án mới hay chép ngưỡng CPU/RAM trên mạng rồi đổ hết vào Slack; đội sản xuất thực thụ suy ngưỡng từ SLI/SLO, bắt buộc gắn link runbook trên mọi page, và dọn cảnh báo rác hằng tháng.</p>
<ul>
  <li><strong>Câu hỏi 1: "Vì sao không nên đặt cảnh báo gọi dậy khi CPU &gt; 80% hay tỉ lệ lỗi 5xx &gt; 1%?"</strong><br><em>Trả lời mẫu:</em> CPU cao là nguyên nhân nội bộ có thể chẳng làm hại người dùng nào (ví dụ job nén ảnh đang chạy bình thường), nên chỉ đặt trên bảng theo dõi. Còn tỉ lệ lỗi <code>&gt; 1%</code> đứng một mình dính bẫy lưu lượng thấp — ở 0,5 rps ban đêm chỉ 2 lỗi đã ra 1,33% và đánh thức vô cớ. Hãy gọi dậy theo triệu chứng người dùng cảm nhận kèm sàn số đếm tối thiểu hoặc tốc độ đốt ngân sách lỗi SLO.</li>
  <li><strong>Câu hỏi 2: "Giải thích cảnh báo tốc độ đốt đa cửa sổ (multi-window burn rate) và vì sao cần hai cửa sổ?"</strong><br><em>Trả lời mẫu:</em> Từ một SLO (ví dụ 99,9% → ngân sách lỗi 0,1%/tháng), tốc độ đốt đo mức tiêu ngân sách nhanh gấp mấy lần mức đều (<code>14,4×</code> đốt 2% cả tháng trong 1 giờ). Cửa sổ dài (<code>1h</code>) lọc các cú chớp deploy 30 giây mà không cần độ trễ <code>for:</code>, và vẫn vượt ngưỡng sau khoảng một phút khi sập toàn phần. Cửa sổ ngắn (<code>5m</code>) không làm cảnh báo nổ sớm hơn, vì cả hai phải cùng đúng; nó làm cảnh báo tắt vài phút sau khi sửa xong, thay vì đỏ thêm gần một giờ.</li>
  <li><strong>Câu hỏi 3: "Đội trực ca nhận 30 cảnh báo mỗi tháng và bắt đầu bỏ qua phần lớn. Bạn xử lý mệt mỏi cảnh báo thế nào?"</strong><br><em>Trả lời mẫu:</em> Đo tỉ lệ hành động được trước (dưới <code>30%</code> nghĩa là máy nhắn tin đã hỏng). Xoá hoặc hạ bậc các cảnh báo 0 hành động thay vì tắt tiếng vô thời hạn, bật <code>group_by</code> và <code>inhibit_rules</code> trên Alertmanager để một sự cố gốc chỉ sinh 1 cuộc gọi, sửa tận gốc nhiễu lặp lại bằng mã nguồn (retry, degrade, shed, queue), và duy trì buổi rà soát 10 phút mỗi tháng.</li>
  <li><strong>Câu hỏi 4: "Luật <code>inhibit_rules</code> của bạn cho <code>SiteUnreachable</code> ức chế toàn bộ các <code>severity=&quot;page&quot;</code> khác cùng dịch vụ — kể cả <code>PostgresUnreachable</code>. Nếu 03:00 sáng DB chết kéo theo cả trang sập, chẳng phải việc ức chế đang che mất nguyên nhân gốc sao?"</strong><br><em>Trả lời mẫu:</em> Đúng — đó chính là đánh đổi cố hữu của luật ức chế rộng: bạn đổi cơn bão 11 cảnh báo lấy 1 cuộc gọi bình tĩnh duy nhất, chấp nhận rủi ro giấu cảnh báo nguyên nhân gốc đang nổ song song như <code>PostgresUnreachable</code>. Có 3 cách giữ tầm nhìn mà vẫn tránh bão: (1) đặt trạng thái các phụ thuộc cốt lõi (<code>labflow_postgres_up</code>, Redis, dung lượng đĩa) ngay hàng đầu bảng theo dõi <code>SiteUnreachable</code> và bước 1 của runbook — lưu ý Alertmanager vẫn hiển thị cảnh báo bị ức chế trên giao diện chứ không xoá mất; (2) nhúng trực tiếp trạng thái phụ thuộc hoặc link truy vấn DB vào mẫu nội dung thông báo <code>SiteUnreachable</code>; hoặc (3) thu hẹp <code>target_matchers</code> (chỉ ức chế nhóm triệu chứng hạ nguồn như <code>RouteLatencyHigh</code>, <code>ErrorBudgetBurningFast</code>, còn giữ nhãn phụ thuộc cốt lõi riêng nếu đội muốn nhận 2 cuộc gọi tách biệt).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Actionability (tính hành động được)</span><span class="v">Phép thử bắt buộc cho mọi page: ngay lúc này có việc cụ thể một con người làm được không?</span></div>
  <div class="kv"><span class="k">Symptom vs. Cause (triệu chứng vs nguyên nhân)</span><span class="v">Gọi dậy theo triệu chứng người dùng đau (sập trang, đốt ngân sách lỗi); giữ nguyên nhân nội bộ (CPU, chờ bể) trên bảng theo dõi.</span></div>
  <div class="kv"><span class="k">Derived threshold (ngưỡng suy ra)</span><span class="v">Ngưỡng tính từ dữ liệu 14 ngày của chính bạn, giới hạn người dùng, hoặc độ dốc <code>predict_linear</code> — không chép từ blog.</span></div>
  <div class="kv"><span class="k">SLI / SLO / Error budget (chỉ báo / mục tiêu / ngân sách lỗi)</span><span class="v">SLI = tỉ lệ request tốt thật (đã loại <code>/health*</code>, <code>/metrics</code>); SLO = đích chọn (vd 99,9%/30 ngày); ngân sách = <code>100% − SLO</code> (43,2 phút).</span></div>
  <div class="kv"><span class="k">Multi-window burn rate (tốc độ đốt đa cửa sổ)</span><span class="v">Ghép cửa sổ dài (bỏ qua cú chớp) và cửa sổ ngắn (tắt sớm sau khi sửa) để thay cả tá ngưỡng lỗi lẻ bằng hai luật.</span></div>
  <div class="kv"><span class="k">Actionable ratio (tỉ lệ hành động được)</span><span class="v">Số cảnh báo dẫn tới hành động chia tổng số cảnh báo: <code>&gt; 70%</code> khoẻ, <code>30–70%</code> suy tàn, <code>&lt; 30%</code> đã chết.</span></div>
  <div class="kv"><span class="k">Grouping &amp; Inhibition (gom nhóm &amp; ức chế)</span><span class="v">Luật Alertmanager gộp các cảnh báo cùng loại (<code>group_by</code>) và nén các page hạ nguồn khi cảnh báo gốc như <code>SiteUnreachable</code> đang nổ.</span></div>
  <div class="kv"><span class="k">Morning digest (bản tổng hợp sáng)</span><span class="v">Kênh mặc định im lặng (gom email 08:00) cho dự án 1 người để chỉ tối đa 3 page thật sự quan trọng mới được xuyên Không làm phiền.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một cảnh báo là lời hứa sẽ đánh thức con người: giới hạn tối đa 3 luật <code>page</code> theo triệu chứng cho đội 1 người, kèm <code>for: 5m</code> (hoặc đa cửa sổ), đủ 4 annotation, cảnh báo mất lưu lượng và tắt tiếng có hạn.</li>
  <li>Không bao giờ chép ngưỡng từ blog: suy ra từ dữ liệu 14 ngày (sau khi kiểm bẫy cửa sổ nhiễm bẩn), yêu cầu người dùng, hoặc <code>predict_linear</code>, và luôn kèm sàn số đếm tuyệt đối sau mọi phần trăm.</li>
  <li>Chọn SLO trung thực mà VPS giữ nổi, loại <code>/health*</code> và <code>/metrics</code> khỏi SLI, thay ngưỡng cảm tính bằng tốc độ đốt <code>14,4×</code> / <code>6×</code> / <code>1×</code>, và ghi rõ ngày gỡ đóng băng trên cửa sổ trượt 30 ngày.</li>
  <li>Chữa mệt mỏi bằng buổi rà soát 10 phút hằng tháng (xoá/hạ bậc luật 0 hành động), gom nhóm và ức chế Alertmanager để 1 sự cố chỉ reo 1 lần, và giải quyết nhiễu lặp bằng <code>RETRY</code>, <code>DEGRADE</code>, <code>SHED</code>, <code>QUEUE</code>.</li>
  <li>Đừng gọi Slack là máy nhắn tin: đặt mặc định im lặng về <code>morning-digest</code> và định tuyến 3 luật <code>page</code> tới kênh điện thoại thật sự xuyên chế độ Không làm phiền.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách SRE của Google — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về cảnh báo theo triệu chứng người dùng thấy, giữ máy nhắn tin luôn hành động được và gắn cảnh báo với SLO.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Prometheus — Overview</span><span class="lc-sub">Kiến trúc luật cảnh báo Prometheus, các hàm PromQL (histogram_quantile, predict_linear) và gom nhóm/ức chế trên Alertmanager.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus Metric Types</span><span class="lc-sub">Chuẩn Counter, Gauge và Histogram bucket làm nền cho SLI khả dụng và các công thức tốc độ đốt.</span></span>
</a>
</div>
`,
};
