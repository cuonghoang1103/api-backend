/**
 * observability-monitoring — 🧪 Lab 6 — Distributed tracing, sampling, waterfalls & poor man's tracing / 🧪 Lab 6 — Trace phân tán, lấy mẫu, biểu đồ thác & trace của người nghèo
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-6/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — Distributed tracing, sampling, waterfalls & poor man's tracing|||🧪 Lab 6 — Trace phân tán, lấy mẫu, biểu đồ thác & trace của người nghèo",
  slug: "obs-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 6 trên LabFlow bằng thuần Node.js: dựng cây span đủ 5 loại + span link và vá lỗi self-time âm, tái hiện lỗi thứ tự nạp ESM so với cờ --import cùng vá bẫy rò PII trong db.statement và mất span ở BatchSpanProcessor, tính toán lấy mẫu đầu/đuôi và dựng cấu hình collector 2 tầng theo traceID, đọc và phân loại đủ 5 hình dạng biểu đồ thác (+ ca đối chứng ẩn) rồi sửa N+1 cùng cái thang tuần tự có kiểm chứng phân bố trước/sau, cài trace của người nghèo bằng AsyncLocalStorage và chạy thực tế đường gọi 2 dịch vụ labflow_backend → labflow_tts trên cổng 19546–19547.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Hands-on Lab · Tracing: where the time actually went</span>
<h2>Tracing LabFlow end-to-end: span trees, Node --import setup, tail sampling, five waterfall shapes, and poor man&#39;s tracing</h2>
<p class="lead">Turn slow-request mysteries on LabFlow into clear structural diagnoses without installing external packages: build a parent-linked span tree and fix negative parallel self-time, prove why ESM breaks tracing without <code>node --import</code> while plugging a silent <code>db.statement</code> PII leak, run real head-vs-tail sampling math and fix a split-collector bug, read and patch all five waterfall shapes with p99 proof, and decide honestly when poor man&#39;s tracing beats full OpenTelemetry — before tracing a live two-service hop from <code>labflow_backend</code> to <code>labflow_tts</code>.</p>

<h3>🎬 Scenario</h3>
<p>One week after stabilizing Node.js runtime health in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-5">Lab 5</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and experiment-notes platform on the single 4-core / 6 GB VPS — <code>nginx</code> → <code>labflow_backend</code> → <code>postgres</code> + <code>redis</code>, plus an outbound LLM/embedding gateway and a brand-new <code>labflow_tts</code> container for reading experiment notes aloud, mirroring <code>cuongthai.com</code>&#39;s real TTS container from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">Lesson 6.5</a>) runs into four tracing incidents in a single sprint:</p>
<ol>
  <li><strong>A 3.9-second request where correlated logs still leave you guessing:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-3">Lab 3</a> gave you correlated JSON logs for <code>GET /api/v1/notes</code>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a> showed p99 spiking to 4 seconds. Yet a flat list of timestamps cannot show nesting, causation, or overlap. Worse, a teammate&#39;s starter tracer drops parent links, forgets <code>span.end()</code> on thrown errors, and computes <strong>negative self-time (<code>-3900 ms</code>)</strong> whenever five parallel queries overlap inside one parent span.</li>
  <li><strong>Silent empty auto-traces and a raw SQL PII leak:</strong> another teammate tried setting up OpenTelemetry-style instrumentation and hit four classic traps at once: importing the tracer inside the app instead of preloading via <code>node --import</code> (so ESM resolved the I/O modules before the hook attached), tracing every <code>/health</code> and <code>/metrics</code> probe plus noisy <code>fs</code> calls, dropping spans silently when <code>BatchSpanProcessor</code> overflows without counting drops, and leaking raw student email/phone values inside <code>db.statement</code> straight past Lab 1&#39;s logger redactor!</li>
  <li><strong>1% head sampling missing a real bug for a month + orphan split traces:</strong> someone picked 1% head sampling to fit a storage budget — losing 99% of user-reported failures (requiring <strong>299 occurrences</strong> for a 95% chance to catch even one trace!). When the team switched to two tail-sampling collectors behind round-robin load balancing, spans of the same request landed on different collectors and produced broken one-span orphan traces. Meanwhile, someone multiplied 1%-sampled error spans by <code>100</code> to draw an error-rate chart that read <code>0</code> for 83% of minutes!</li>
  <li><strong>Five slow LabFlow routes + the honest architecture question:</strong> five captured waterfalls (<code>/api/v1/notes</code>, <code>/api/v1/posts</code>, <code>/api/v1/feed</code>, <code>POST /api/v1/notes</code>, <code>/api/v1/dashboard</code>) exhibit every failure shape from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Lesson 6.4</a>. You must diagnose all five, fix the broken N+1 and sequential-ladder handlers with p99 distribution proof, build <strong>poor man&#39;s tracing</strong> (<code>timed()</code> + DB query count) for single-service routes, and wire real W3C <code>traceparent</code> propagation for the two-service hop into <code>labflow_tts</code>.</li>
</ol>
<p>Keep three everyday mental models in mind as you work:</p>
<ul>
  <li><strong>Trace vs. correlated logs = airport baggage tags scanned at each transfer vs. a flat list of clock punches:</strong> correlated logs tell you five events happened at 10:00:00.100 through 10:00:04.012, but a trace tree with <code>parentSpanId</code> shows that the suitcase was stuck <em>inside</em> transfer belt B waiting on truck C — not because belt B itself was broken.</li>
  <li><strong>Head vs. tail sampling = random luggage checks at the entrance door vs. an X-ray scanner before the exit:</strong> checking 1% of bags blindly at the door misses 99% of prohibited items (head sampling); running every bag through X-ray and pulling aside 100% of suspicious bags plus 1% random baseline (tail sampling) catches every real incident at ~2% of storage cost.</li>
  <li><strong>Five waterfall shapes = reading a restaurant kitchen ticket timeline:</strong> N+1 staircase = walking to the fridge 25 separate times for one egg each; sequential ladder = waiting for soup to finish boiling before chopping salad; gap = 20 minutes with zero tickets because the single cook froze; long bar = waiting on an outside delivery van; fan-out straggler = five dishes started together, four done in 2 minutes while one steak takes 20 minutes.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; privacy angle — two real risks in distributed tracing:</strong> (1) <strong><code>db.statement</code> PII leakage:</strong> spans bypass your structured logger&#39;s redaction pipeline (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Lesson 1.2</a>) and often land in a trace backend with broader read access than production logs — raw interpolated emails or tokens in SQL statements become a silent data leak. (2) <strong>Forced-sampling DoS via forged <code>traceparent</code> headers:</strong> if your edge accepts untrusted <code>traceparent: 00-&lt;id&gt;-&lt;id&gt;-01</code> from the public Internet and blindly honors <code>ParentBased</code> <code>sampled=1</code>, an attacker can force 100% tracing on every request, exhausting collector RAM and blowing up your trace storage bill. Always strip or re-decide sampling at the public edge!</p>
</div>
<p><strong>Estimated time:</strong> 3–4 hours (recommended across two sessions: Session 1 for Tasks 1–3 on span trees, <code>--import</code>/PII, and sampling; Session 2 for Tasks 4–6 on waterfalls, poor man&#39;s tracing, and the live two-service demo). This lab drills every lesson of Chapter 6: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">6.1 A span is a duration with a parent</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">6.2 OpenTelemetry in Node</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">6.3 Sampling math</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4 Reading waterfalls: five shapes</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">6.5 When tracing is not worth it</a>. Cross-reference <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Lesson 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Lesson 3.4 (W3C Trace Context)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Lesson 5.1 (Event loop lag)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5 — Tracing</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-6-toi-uu-vo-ich">Node.js 16.6 — Useless optimizations</a>; error tracking follows in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Chapter 7</a> and three-click dashboard-to-trace jumps in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Chapter 10</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Span tree &amp; self-time</span><span class="lz-d">Link parent spans via <code>AsyncLocalStorage</code>, use 5 kinds + queue links, fix negative parallel self-time, measure OTLP bytes + gzip at 50 rps.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">--import &amp; PII trap</span><span class="lz-d">Fix ESM load order with <code>node --import</code>, ignore probes/<code>fs</code>, count <code>BatchSpanProcessor</code> drops, scrub PII from <code>db.statement</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Head &amp; tail sampling</span><span class="lz-d">Compute 29/299/2995 capture math, build deterministic <code>ParentBased</code> + <code>TailSamplingCollector</code>, fix split-collector routing &amp; quantization trap.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">5 waterfalls &amp; fixes</span><span class="lz-d">Classify all 5 shapes from real LabFlow traces, fix N+1 (26→2 queries) and sequential ladder, prove p99 distribution shifted.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Poor man&#39;s trace</span><span class="lz-d">Build <code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>, compare ~120–220 B overhead vs Task 1&#39;s 2,492 B OTLP trace, encode the honest OTel decision rule.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Audit &amp; live 2-hop</span><span class="lz-d">Complete 8-item <code>chan-doan-trace.md</code> and run live <code>labflow_backend</code> (:19546) → <code>labflow_tts</code> (:19547) W3C trace demo.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Entry / Preload Phase</span><span class="lz-v"><code>node --import ./preload-tracer.mjs</code> installs module-load hooks BEFORE ESM evaluates <code>lib/fake-io.mjs</code> or app routes</span></div>
  <div class="lz-layer"><span class="lz-k">labflow_backend (:19546)</span><span class="lz-v">Single-service routes emit Poor Man&#39;s Tracing (<code>timings</code> + <code>dbQueryCount</code>); 2-service routes open <code>SERVER</code>/<code>CLIENT</code> spans &amp; inject W3C <code>traceparent</code></span></div>
  <div class="lz-layer"><span class="lz-k">labflow_tts (:19547)</span><span class="lz-v">Parses incoming <code>traceparent</code>, attaches remote <code>SERVER</code> + <code>tts.piper_infer</code> spans to the same <code>traceId</code> and <code>parentSpanId</code></span></div>
  <div class="lz-layer"><span class="lz-k">Sanitizing Batch Processor</span><span class="lz-v">Scrubs SQL literals from <code>db.statement</code>, enforces <code>maxQueueSize</code> off the request path, counts <code>droppedSpans</code></span></div>
  <div class="lz-layer"><span class="lz-k">Two-Tier Collector</span><span class="lz-v">Tier 1 gateway routes consistently by <code>traceID</code> (<code>loadbalancing</code>); Tier 2 tail-sampling collectors keep 100% <code>ERROR</code> + 100% <code>&gt;= 1000ms</code> + 1% baseline before exporting to Tempo</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can build a parent-linked span tree using <code>AsyncLocalStorage</code>, distinguish all five OpenTelemetry span kinds plus async queue span links, compute true union-based self-time on parallel children, and calculate OTLP storage cost at 50 rps.</li>
  <li>I can explain why ESM static imports defeat in-app tracer initialization, fix load order with <code>node --import</code>, ignore noisy health/metrics/<code>fs</code> spans, bound <code>BatchSpanProcessor</code> with drop counters, and prevent PII leaks in <code>db.statement</code>.</li>
  <li>I can calculate head-sampling blindness (29 / 299 / 2,995 occurrences), implement deterministic <code>TraceIdRatioBased</code> + <code>ParentBased</code> samplers and a <code>TailSamplingCollector</code>, prevent split-collector orphan traces via <code>routing_key: traceID</code>, and explain why sampled traces make broken metrics.</li>
  <li>I can read a waterfall in Lesson 6.4&#39;s four-step human order, build an automated classifier for all five failure shapes plus unmatched healthy traces, fix N+1 and sequential-ladder code, and validate the fix across repeated runs.</li>
  <li>I can implement poor man&#39;s tracing (<code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>) in ~40 lines, apply the honest rule for when tracing is worth its cost, and trace a live two-service HTTP call across ports <code>19546</code> and <code>19547</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All seven verification commands (<code>01</code> through <code>06-triage-and-audit.mjs</code> plus <code>serve-trace-demo.mjs</code>) print <code>TASK N AUDIT : PASS</code> with exit code <code>0</code> without editing any runner script or <code>lib/fake-io.mjs</code> / <code>data/five-waterfalls.json</code>.</li>
    <li><code>01-span-tree-and-cost.mjs</code> prints <code>uniqueTraceIds=1</code>, <code>nestingOk=true</code>, <code>selfTime=90ms</code> (no longer <code>-3900ms</code>), <code>selfTime=1ms</code> on <code>embed.generate</code>, and realistic daily GB rows at 50 rps.</li>
    <li><code>02-otel-setup-and-pii.mjs</code> fails when run without <code>--import</code> (<code>autoClientSpans=0</code>) and passes when run as <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> with <code>exported=5 dropped=3</code> and <code>leakedInExport=false</code>.</li>
    <li><code>03-sampling-math-and-tail.mjs</code> prints <code>10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995</code>, <code>splitDecisions=0</code>, <code>errors=10/10, slow=10/10</code>, <code>baseline</code> in <code>2..25</code>, <code>orphanTraces=0</code>, valid two-tier <code>configs/otel-collector.yaml</code>, and <code>&gt;= 35/60</code> zero-reading minutes in the quantization trap.</li>
    <li><code>04-waterfall-shapes-and-fix.mjs</code> classifies all 6 traces accurately (5 failure shapes + <code>trace-06-healthy-mixed</code> as <code>UNKNOWN</code>), drops <code>listNotesHandler</code> from <code>26</code> queries to <code>2</code>, and lowers <code>createPostHandler</code> across 10 runs by at least 22% at p50 (<code>&lt; 0.78x</code>) and 18% at 10-run max (<code>&lt; 0.82x</code>).</li>
    <li><code>05-poor-mans-trace-and-rule.mjs</code> catches long bar, unaccounted CPU gap (<code>unaccountedMs &gt;= 20ms</code>), N+1 (<code>dbQueryCount=26</code>, <code>nPlusOneWarning=true</code>), parallel overlap limit, and passes all 4 strategy decisions.</li>
    <li><code>06-triage-and-audit.mjs</code> scores <code>8/8</code> on <code>chan-doan-trace.md</code>, and <code>serve-trace-demo.mjs</code> renders a live 5-span distributed waterfall spanning <code>[labflow-backend, labflow-tts]</code> with <code>piiClean=true</code>.</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<ul>
  <li>Your five edited files inside <code>obs-lab-6/</code>: <code>lib/tracing-kit.mjs</code>, <code>preload-tracer.mjs</code>, <code>configs/otel-sdk-config.json</code>, <code>configs/otel-collector.yaml</code>, and <code>chan-doan-trace.md</code> (leave <code>lib/fake-io.mjs</code>, <code>data/five-waterfalls.json</code>, and all seven runner/server scripts untouched).</li>
  <li>Terminal outputs showing <code>TASK 1 AUDIT : PASS</code> through <code>TASK 6B AUDIT : PASS</code> (plus the pre-fix <code>node 02-otel-setup-and-pii.mjs</code> run without <code>--import</code>).</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are needed — everything uses Node.js built-ins (<code>node:async_hooks</code>, <code>node:crypto</code>, <code>node:zlib</code>, <code>node:http</code>, <code>node:fs</code>). Tasks 1–6A open zero network ports; Task 6B runs two short-lived local servers on <code>127.0.0.1:19546</code> and <code>127.0.0.1:19547</code> and closes both cleanly in under 2 seconds.</p>
<p class="note-ct"><strong>Measurement &amp; modeling note:</strong> every <code>.out</code> block below was captured verbatim on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). Exact millisecond values in Tasks 4, 5, and 6B (<code>setTimeout</code> scheduling) and random trace IDs in Task 6B will differ slightly on your machine — every audit script checks structural invariants, counts, and ratios, never machine-specific timings. Also note that Task 2&#39;s <code>lib/fake-io.mjs</code> uses <code>globalThis.__LABFLOW_IO_HOOK__</code> as a simplified zero-install model of load-time patching: in real Node.js ESM with OpenTelemetry, <code>--import</code> alone is not enough — you must also register an ESM module loader hook via <code>node:module</code> <code>register()</code> (e.g., <code>import-in-the-middle</code>).</p>
<p>Verify your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Directory layout created inside <code>obs-lab-6/</code>:</p>
<pre><code class="language-text">obs-lab-6/
├── configs/
│   ├── otel-sdk-config.json          # BROKEN: empty ignoreIncomingRoutes, fs enabled, enhancedDatabaseReporting=true
│   └── otel-collector.yaml           # BROKEN: missing tail_sampling policies &amp; loadbalancing routing_key: traceID
├── data/
│   └── five-waterfalls.json          # 5 captured LabFlow traces (N+1, Ladder, Gap, Long Bar, Fan-out Straggler)
├── lib/
│   ├── fake-io.mjs                   # DO NOT EDIT — captures hook at module load time (proves ESM vs --import)
│   └── tracing-kit.mjs               # Starter tracing engine with BUGS &amp; TODOs for Tasks 1–5
├── preload-tracer.mjs                # Preload file for &#96;node --import ./preload-tracer.mjs&#96; (Task 2)
├── chan-doan-trace.md                # 8-entry Chapter 6 diagnostics &amp; architecture worksheet (Task 6A)
├── 01-span-tree-and-cost.mjs         # Task 1 runner: span tree, 5 kinds + links, true self-time, OTLP bytes
├── 02-otel-setup-and-pii.mjs         # Task 2 runner: --import load order, SDK config, batch drops, PII trap
├── 03-sampling-math-and-tail.mjs     # Task 3 runner: 50 rps math, ParentBased, TailSampler, split-collector, quantization
├── 04-waterfall-shapes-and-fix.mjs   # Task 4 runner: render &amp; classify 5 shapes + fix N+1 &amp; Ladder with p99 proof
├── 05-poor-mans-trace-and-rule.mjs   # Task 5 runner: timed() + dbQueryCount + byte cost + OTel decision rule
├── 06-triage-and-audit.mjs           # Task 6A runner: audits all 8 worksheet entries
└── serve-trace-demo.mjs              # Task 6B live demo: labflow_backend (:19546) -&gt; labflow_tts (:19547)</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter file, broken config, trace dataset, worksheet, and runner script is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-6/configs obs-lab-6/data obs-lab-6/lib

cat &lt;&lt;'EOF' &gt; obs-lab-6/configs/otel-sdk-config.json
{
  "serviceName": "labflow-backend",
  "serviceVersion": "1.6.0",
  "environment": "production",
  "otlpEndpoint": "http://otel-collector:4318/v1/traces",
  "ignoreIncomingRoutes": [],
  "instrumentations": {
    "http": { "enabled": true },
    "express": { "enabled": true },
    "fs": { "enabled": true },
    "prisma": {
      "enabled": true,
      "enhancedDatabaseReporting": true
    }
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/configs/otel-collector.yaml
# LabFlow OpenTelemetry Collector config (BROKEN - fix in Task 3)
# Production multi-collector tail sampling requires TWO separate collector tiers:
#   Tier 1 (Gateway): otlp -&gt; loadbalancing (routing_key: traceID)
#   Tier 2 (Tail-Sampling workers): otlp -&gt; tail_sampling -&gt; batch -&gt; otlp/tempo
#
# Bugs to fix:
# 1. Tier 1 (Gateway): add &#96;loadbalancing&#96; exporter with &#96;routing_key: traceID&#96;
#    and wire &#96;exporters: [loadbalancing]&#96; in its traces pipeline so every span
#    of one trace lands on the exact same Tier 2 collector.
# 2. Tier 2 (Tail-Sampling): add &#96;tail_sampling&#96; processor with &#96;decision_wait: 10s&#96;,
#    &#96;num_traces: 50000&#96;, and 3 policies:
#      - keep-all-errors (type: status_code, status_code: { status_codes: [ERROR] })
#      - keep-slow (type: latency, latency: { threshold_ms: 1000 })
#      - keep-a-baseline (type: probabilistic, probabilistic: { sampling_percentage: 1 })
#    and wire &#96;processors: [tail_sampling, batch]&#96; -&gt; &#96;exporters: [otlp/tempo]&#96;.
#
# Use &#96;---&#96; to separate Tier 1 and Tier 2 YAML documents in this file.

# Tier 1 — Gateway Collector (TODO Task 3: add loadbalancing exporter &amp; wire pipeline)
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  otlp/tempo:
    endpoint: tempo:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp/tempo]
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/data/five-waterfalls.json
{
  "traces": [
    {
      "id": "trace-01-notes-n1",
      "route": "GET /api/v1/notes",
      "description": "Students loading course notes list — db_query_duration p99 is 8ms, yet route takes 220ms",
      "spans": [
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000001", "parentSpanId": null, "name": "GET /api/v1/notes", "kind": "SERVER", "startMs": 0, "endMs": 220, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000002", "parentSpanId": "s000000000000001", "name": "prisma:query Note.findMany", "kind": "CLIENT", "startMs": 2, "endMs": 14, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000010", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 15, "endMs": 23, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000011", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 23, "endMs": 31, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000012", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 31, "endMs": 39, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000013", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 39, "endMs": 47, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000014", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 47, "endMs": 55, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000015", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 55, "endMs": 63, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000016", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 63, "endMs": 71, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000017", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 71, "endMs": 79, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000018", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 79, "endMs": 87, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000019", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 87, "endMs": 95, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000020", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 95, "endMs": 103, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000021", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 103, "endMs": 111, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000022", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 111, "endMs": 119, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000023", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 119, "endMs": 127, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000024", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 127, "endMs": 135, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000025", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 135, "endMs": 143, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000026", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 143, "endMs": 151, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000027", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 151, "endMs": 159, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000028", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 159, "endMs": 167, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000029", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 167, "endMs": 175, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000030", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 175, "endMs": 183, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000031", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 183, "endMs": 191, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000032", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 191, "endMs": 199, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000033", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 199, "endMs": 207, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000034", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 207, "endMs": 215, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000099", "parentSpanId": "s000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 216, "endMs": 220, "status": "OK" }
      ]
    },
    {
      "id": "trace-02-posts-ladder",
      "route": "POST /api/v1/posts",
      "description": "Publishing a lab report with image + embedding — independent steps waited one after another",
      "spans": [
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000001", "parentSpanId": null, "name": "POST /api/v1/posts", "kind": "SERVER", "startMs": 0, "endMs": 1240, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000002", "parentSpanId": "p000000000000001", "name": "upload.toR2", "kind": "CLIENT", "startMs": 10, "endMs": 390, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000003", "parentSpanId": "p000000000000001", "name": "image.generateThumbnail", "kind": "INTERNAL", "startMs": 395, "endMs": 815, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000004", "parentSpanId": "p000000000000001", "name": "embed.generate", "kind": "CLIENT", "startMs": 820, "endMs": 1210, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000005", "parentSpanId": "p000000000000001", "name": "prisma:query Post.create", "kind": "CLIENT", "startMs": 1218, "endMs": 1230, "status": "OK" }
      ]
    },
    {
      "id": "trace-03-feed-gap",
      "route": "GET /api/v1/feed",
      "description": "Lab activity feed takes 2100ms, yet DB + auth + serialise add up to only 42ms",
      "spans": [
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000001", "parentSpanId": null, "name": "GET /api/v1/feed", "kind": "SERVER", "startMs": 0, "endMs": 2100, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000002", "parentSpanId": "f000000000000001", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 2, "endMs": 6, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000003", "parentSpanId": "f000000000000001", "name": "prisma:query Post.findMany", "kind": "CLIENT", "startMs": 8, "endMs": 38, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000004", "parentSpanId": "f000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 2088, "endMs": 2096, "status": "OK" }
      ]
    },
    {
      "id": "trace-04-notes-longbar",
      "route": "POST /api/v1/notes",
      "description": "Saving a note takes 3912ms — embed.generate looks slow until you see its child",
      "spans": [
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000001", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 0, "endMs": 3912, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000002", "parentSpanId": "n000000000000001", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 0, "endMs": 4, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000003", "parentSpanId": "n000000000000001", "name": "prisma:query Note.findMany", "kind": "CLIENT", "startMs": 4, "endMs": 16, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000004", "parentSpanId": "n000000000000001", "name": "embed.generate", "kind": "INTERNAL", "startMs": 16, "endMs": 3906, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000005", "parentSpanId": "n000000000000004", "name": "POST modelapi.vn", "kind": "CLIENT", "startMs": 17, "endMs": 3906, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000006", "parentSpanId": "n000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 3906, "endMs": 3912, "status": "OK" }
      ]
    },
    {
      "id": "trace-05-dashboard-fanout",
      "route": "GET /api/v1/dashboard",
      "description": "Five parallel count queries via Promise.all — four finish in ~20ms, one straggler takes 1170ms",
      "spans": [
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000001", "parentSpanId": null, "name": "GET /api/v1/dashboard", "kind": "SERVER", "startMs": 0, "endMs": 1185, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000002", "parentSpanId": "d000000000000001", "name": "prisma:query Note.count", "kind": "CLIENT", "startMs": 10, "endMs": 28, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000003", "parentSpanId": "d000000000000001", "name": "prisma:query Post.count", "kind": "CLIENT", "startMs": 10, "endMs": 32, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000004", "parentSpanId": "d000000000000001", "name": "prisma:query Course.count", "kind": "CLIENT", "startMs": 10, "endMs": 29, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000005", "parentSpanId": "d000000000000001", "name": "prisma:query Message.count", "kind": "CLIENT", "startMs": 10, "endMs": 1180, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000006", "parentSpanId": "d000000000000001", "name": "prisma:query Media.count", "kind": "CLIENT", "startMs": 10, "endMs": 31, "status": "OK" }
      ]
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/chan-doan-trace.md
# LabFlow Chapter 6 — Trace Diagnostics &amp; Architecture Worksheet
# Fill every value after the colon on a single line (replace TODO).

SELF_TIME_BUG: TODO
ESM_IMPORT_ORDER: TODO
PII_TRAP_SPAN: TODO
HEAD_SAMPLING_95: TODO
TAIL_COLLECTOR_SPLIT: TODO
WATERFALL_GAP_DIAGNOSIS: TODO
SINGLE_TRACE_TRAP: TODO
LABFLOW_TRIGGER: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/lib/fake-io.mjs
// Simulated HTTP &amp; Prisma I/O target module (DO NOT EDIT).
// Captures whatever instrumentation hook was ALREADY registered when this
// module was first evaluated — the exact mechanism of Node module-load patching.
const hook = globalThis.__LABFLOW_IO_HOOK__ ?? null;

async function rawHttpRequest(host, path, delayMs = 8) {
  await new Promise((r) =&gt; setTimeout(r, delayMs));
  return { host, path, status: 200, bytes: 512 };
}

async function rawDbQuery(model, action, statement, delayMs = 5) {
  await new Promise((r) =&gt; setTimeout(r, delayMs));
  return { model, action, statement, rows: 3 };
}

export const ioAutoInstrumented = Boolean(hook);
export const httpRequest = hook ? hook.wrapHttp(rawHttpRequest) : rawHttpRequest;
export const dbQuery = hook ? hook.wrapDb(rawDbQuery) : rawDbQuery;
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/preload-tracer.mjs
// Preload tracing hook — run via: node --import ./preload-tracer.mjs &lt;script&gt;
// TODO Task 2: register globalThis.__LABFLOW_IO_HOOK__ BEFORE app modules load.
// The hook object must provide:
//   wrapHttp(rawFn): opens a CLIENT span named &#96;HTTP GET &#36;{host}&#36;{path}&#96; with
//                    attributes { 'net.peer.name': host, 'http.target': path }
//   wrapDb(rawFn):   opens a CLIENT span named &#96;prisma:query &#36;{model}.&#36;{action}&#96;
//                    with attributes { 'db.system': 'postgresql', 'db.statement': statement }
// Both wrappers should use globalThis.__LABFLOW_AUTO_TRACER__ (when set by the test)
// or record into globalThis.__LABFLOW_AUTO_SPANS__ (an array).
//
// Starter bug: nothing is registered yet!
globalThis.__LABFLOW_PRELOAD_RAN__ = true;
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/lib/tracing-kit.mjs
// LabFlow Chapter 6 Starter Tracing Kit (CONTAINS INTENTIONAL BUGS &amp; TODOs).
// Complete Tasks 1 through 5 here so every runner script passes its audit.
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export const SPAN_KINDS = Object.freeze({
  SERVER: 'SERVER',
  CLIENT: 'CLIENT',
  INTERNAL: 'INTERNAL',
  PRODUCER: 'PRODUCER',
  CONSUMER: 'CONSUMER',
});

export function generateTraceId() {
  return randomBytes(16).toString('hex');
}

export function generateSpanId() {
  return randomBytes(8).toString('hex');
}

// ============================================================================
// TASK 1 — Span tree, 4 core fields, 5 kinds + links, TRUE self-time &amp; OTLP cost
// ============================================================================

export class MiniTracer {
  constructor(serviceName = 'labflow-backend') {
    this.serviceName = serviceName;
    this.als = new AsyncLocalStorage();
    this.spans = [];
  }

  getActiveSpan() {
    return this.als.getStore() ?? null;
  }

  // TODO Task 1: inherit traceId and parentSpanId from the active span (or options.parent),
  // preserve span kind + links (for PRODUCER -&gt; CONSUMER queue boundaries),
  // run fn(span) inside this.als.run(span, ...), and ALWAYS end the span in finally!
  // Starter bug: ignores active parent context and forgets to end on error.
  async startActiveSpan(name, optionsOrFn, maybeFn) {
    const options = typeof optionsOrFn === 'function' ? {} : (optionsOrFn ?? {});
    const fn = typeof optionsOrFn === 'function' ? optionsOrFn : maybeFn;
    const span = {
      traceId: options.traceId ?? generateTraceId(),
      spanId: generateSpanId(),
      parentSpanId: null,
      name,
      kind: options.kind ?? SPAN_KINDS.INTERNAL,
      serviceName: this.serviceName,
      startMs: Number(process.hrtime.bigint()) / 1e6,
      endMs: null,
      attributes: { ...(options.attributes ?? {}) },
      links: options.links ? [...options.links] : [],
      events: [],
      status: 'UNSET',
      ended: false,
      setAttribute(k, v) { this.attributes[k] = v; },
      recordException(err) {
        this.events.push({ name: 'exception', message: err?.message ?? String(err) });
      },
      setStatus(code) { this.status = code; },
      end() {
        if (this.ended) return;
        this.endMs = Number(process.hrtime.bigint()) / 1e6;
        this.ended = true;
      },
    };
    this.spans.push(span);
    const result = await fn(span);
    span.end();
    return result;
  }
}

// TODO Task 1: Fix the Lesson 6.1 negative self-time bug!
// Starter bug naively subtracts the SUM of direct children durations, which turns
// NEGATIVE when parallel children overlap (e.g., 5 x 1000ms under a 1100ms parent = -3900ms).
// Fix: clamp direct children intervals to [span.startMs, span.endMs], sort &amp; merge
// overlapping intervals into a union, then return spanDuration - unionChildrenDuration.
export function computeSelfTimeMs(span, allSpans) {
  const duration = Math.max(0, span.endMs - span.startMs);
  const directChildren = allSpans.filter((s) =&gt; s.parentSpanId === span.spanId);
  const childSum = directChildren.reduce((acc, c) =&gt; acc + Math.max(0, c.endMs - c.startMs), 0);
  return Math.round((duration - childSum) * 100) / 100;
}

export function validateSpanNesting(allSpans) {
  const byId = new Map(allSpans.map((s) =&gt; [s.spanId, s]));
  const violations = [];
  for (const s of allSpans) {
    if (s.endMs == null || s.endMs &lt; s.startMs) {
      violations.push(&#96;span &#36;{s.name} not ended cleanly&#96;);
      continue;
    }
    if (s.parentSpanId) {
      const parent = byId.get(s.parentSpanId);
      if (!parent) violations.push(&#96;orphan span &#36;{s.name}: missing parent &#36;{s.parentSpanId}&#96;);
      else if (s.endMs &gt; parent.endMs + 0.01) {
        violations.push(&#96;child &#36;{s.name} ended after parent &#36;{parent.name}&#96;);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

// TODO Task 1: Calculate OTLP trace byte size, real gzip compression ratio, and daily GB
// at a given rps across sampleRates (e.g. [1, 0.1, 0.01, 0.001]).
// Starter bug: returns placeholder zeros.
export function estimateTraceVolume(otlpTraceObject, rps = 50, sampleRates = [1, 0.1, 0.01, 0.001]) {
  const rawJson = JSON.stringify(otlpTraceObject);
  const bytesPerTrace = Buffer.byteLength(rawJson, 'utf8');
  return {
    spanCount: otlpTraceObject.spans?.length ?? 0,
    bytesPerTrace,
    bytesPerSpan: 0,
    vsLogMultiple: 0,
    measuredGzipRatio: 1,
    rows: sampleRates.map((rate) =&gt; ({
      rate,
      tracesPerDay: 0,
      rawGbPerDay: 0,
      gzipGbPerDay: 0,
    })),
  };
}

// ============================================================================
// TASK 2 — OpenTelemetry setup, ignore probes, BatchSpanProcessor &amp; PII trap
// ============================================================================

// TODO Task 2: ignore health/metrics routes even when query strings are attached
// (e.g., /health/ready?probe=1). Starter bug: returns false for everything.
export function shouldIgnoreIncomingRequest(url, sdkConfig) {
  void url;
  void sdkConfig;
  return false;
}

// TODO Task 2: Fix Lesson 6.2 PII trap!
// If sdkConfig.instrumentations.prisma.enhancedDatabaseReporting is false (or always as
// defense-in-depth), scrub raw SQL literals (emails, quoted strings, long digit sequences)
// inside attributes['db.statement'] so exported spans never leak user PII.
// Starter bug: returns attributes untouched.
export function sanitizeSpanAttributes(attributes, sdkConfig) {
  void sdkConfig;
  return { ...(attributes ?? {}) };
}

// TODO Task 2: Implement a bounded BatchSpanProcessor that:
// 1. Runs sanitizeSpanAttributes() before queueing
// 2. Drops incoming spans when queue.length &gt;= maxQueueSize AND increments droppedSpans
// 3. Flushes in chunks of maxExportBatchSize off the request path
// Starter bug: unbounded queue, never sanitizes, never tracks droppedSpans.
export class BatchSpanProcessor {
  constructor(exporter, options = {}) {
    this.exporter = exporter;
    this.sdkConfig = options.sdkConfig ?? {};
    this.maxQueueSize = options.maxQueueSize ?? 2048;
    this.maxExportBatchSize = options.maxExportBatchSize ?? 512;
    this.queue = [];
    this.droppedSpans = 0;
    this.exportedSpans = 0;
    this.exportBatches = 0;
  }

  onEnd(span) {
    this.queue.push(span);
  }

  async flush() {
    while (this.queue.length &gt; 0) {
      const batch = this.queue.splice(0, this.maxExportBatchSize);
      await this.exporter(batch);
      this.exportedSpans += batch.length;
      this.exportBatches += 1;
    }
  }

  getStats() {
    return {
      queued: this.queue.length,
      exportedSpans: this.exportedSpans,
      droppedSpans: this.droppedSpans,
      exportBatches: this.exportBatches,
    };
  }
}

// ============================================================================
// TASK 3 — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling &amp; trap
// ============================================================================

// TODO Task 3: Exact number of error occurrences needed for 95% chance of capturing
// at least 1 trace under head sampling rate r (derive from 1 - (1 - r)^n &gt;= 0.95).
// Starter bug: returns 0.
export function errorsNeededFor95PctCapture(sampleRate) {
  void sampleRate;
  return 0;
}

// TODO Task 3: Compute daily error trace capture table at rps (e.g. 50 rps = 4.32M req/day).
export function computeHeadSamplingTable(rps, errorRates, sampleRates) {
  const reqsPerDay = rps * 86400;
  return {
    reqsPerDay,
    rows: errorRates.map((errRate) =&gt; ({
      errorRate: errRate,
      errorsPerDay: Math.round(reqsPerDay * errRate),
      captured: Object.fromEntries(sampleRates.map((sr) =&gt; [String(sr), 0])),
    })),
  };
}

// TODO Task 3: Deterministic TraceIdRatioBased head sampler.
// Starter bug: uses Math.random(), so two services seeing the same traceId disagree!
export function traceIdRatioSample(traceId, ratio) {
  void traceId;
  return Math.random() &lt; ratio;
}

// TODO Task 3: ParentBased wrapper — if parentSampled is boolean (from traceparent flags),
// follow parent's decision; otherwise decide at root using traceIdRatioSample(traceId, ratio).
// Starter bug: ignores parentSampled and rolls independently!
export function parentBasedSample({ traceId, parentSampled, ratio }) {
  void parentSampled;
  return traceIdRatioSample(traceId, ratio);
}

// TODO Task 3: Route spans consistently by traceId so all spans of one trace hit
// the SAME tail-sampling collector instance (fixes "broken / orphan trace" split).
// Starter bug: uses round-robin index, splitting one trace across collectors!
let rrCounter = 0;
export function routeSpanToCollector(span, numCollectors) {
  void span;
  const idx = rrCounter % numCollectors;
  rrCounter += 1;
  return idx;
}

// TODO Task 3: Complete TailSamplingCollector policies:
// Keep a trace if ANY of:
//   1. keep-all-errors: any span has status === 'ERROR'
//   2. keep-slow: total trace duration &gt;= latencyThresholdMs (default 1000)
//   3. keep-a-baseline: traceIdRatioSample(traceId, baselineRatio) (default 0.01)
// Also enforce numTraces capacity limit (track evictedTraces if exceeded).
export class TailSamplingCollector {
  constructor(options = {}) {
    this.latencyThresholdMs = options.latencyThresholdMs ?? 1000;
    this.baselineRatio = options.baselineRatio ?? 0.01;
    this.numTraces = options.numTraces ?? 50000;
    this.buffer = new Map();
    this.keptTraces = [];
    this.droppedTraces = 0;
    this.evictedTraces = 0;
  }

  ingest(span) {
    if (!this.buffer.has(span.traceId)) {
      if (this.buffer.size &gt;= this.numTraces) {
        const oldestKey = this.buffer.keys().next().value;
        this.buffer.delete(oldestKey);
        this.evictedTraces += 1;
      }
      this.buffer.set(span.traceId, []);
    }
    this.buffer.get(span.traceId).push(span);
  }

  evaluateAll() {
    // Starter bug: drops everything instead of applying the 3 tail-sampling policies!
    for (const [traceId] of this.buffer) {
      void traceId;
      this.droppedTraces += 1;
    }
    this.buffer.clear();
    return {
      kept: this.keptTraces.length,
      dropped: this.droppedTraces,
      evicted: this.evictedTraces,
    };
  }
}

// TODO Task 3 (Trap): Quantify why deriving error counts from 1%-sampled traces
// breaks alerting (multiplying sampled errors by 1/sampleRate creates 0 / 100 / 200 steps).
export function analyzeSamplingQuantization(minuteBuckets, sampleRate = 0.01) {
  const multiplier = Math.round(1 / sampleRate);
  let zeroMinutes = 0;
  let maxEstimated = 0;
  let totalTrueErrors = 0;
  for (const b of minuteBuckets) {
    totalTrueErrors += b.trueErrors;
    const est = b.sampledErrors * multiplier;
    if (est === 0) zeroMinutes += 1;
    if (est &gt; maxEstimated) maxEstimated = est;
  }
  return {
    minutes: minuteBuckets.length,
    avgTrueErrorsPerMin: Math.round((totalTrueErrors / minuteBuckets.length) * 10) / 10,
    zeroReadingMinutes: zeroMinutes,
    zeroReadingPct: Math.round((zeroMinutes / minuteBuckets.length) * 1000) / 10,
    maxEstimatedErrorsInOneMin: maxEstimated,
    stepSize: multiplier,
  };
}

// ============================================================================
// TASK 4 — Waterfall rendering, 5-shape classifier &amp; fixing N+1 / Ladder code
// ============================================================================

export function renderWaterfall(spans, barWidth = 36) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
  const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
  const total = Math.max(1, maxEnd - minStart);
  const byParent = new Map();
  for (const s of spans) {
    const key = s.parentSpanId ?? '__ROOT__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(s);
  }
  for (const list of byParent.values()) list.sort((a, b) =&gt; a.startMs - b.startMs);

  const lines = [];
  function walk(span, depth) {
    const dur = Math.round((span.endMs - span.startMs) * 10) / 10;
    const selfMs = computeSelfTimeMs(span, spans);
    const offsetChars = Math.floor(((span.startMs - minStart) / total) * barWidth);
    const lenChars = Math.max(1, Math.round(((span.endMs - span.startMs) / total) * barWidth));
    const bar =
      '.'.repeat(Math.min(barWidth - 1, offsetChars)) +
      '#'.repeat(Math.min(barWidth - offsetChars, lenChars)) +
      '.'.repeat(Math.max(0, barWidth - offsetChars - lenChars));
    const indent = '  '.repeat(depth);
    const label = &#96;&#36;{indent}&#36;{span.name}&#96;.slice(0, 32).padEnd(32);
    lines.push(&#96;&#36;{label} |&#36;{bar}| &#36;{String(dur).padStart(6)}ms (self &#36;{String(selfMs).padStart(6)}ms)&#96;);
    for (const child of byParent.get(span.spanId) ?? []) walk(child, depth + 1);
  }
  if (root) walk(root, 0);
  return lines.join('&#92;n');
}

// TODO Task 4: Classify a trace into one of Lesson 6.4's 5 failure shapes (or 'UNKNOWN' if none match):
//   'N_PLUS_ONE_STAIRCASE' | 'UNACCOUNTED_GAP' | 'FANOUT_STRAGGLER' | 'LONG_BAR' | 'SEQUENTIAL_LADDER' | 'UNKNOWN'
// Note: automated rule priority differs from Lesson 6.4's human 4-step reading order so specific
// patterns (N+1, gap, fan-out straggler) are checked before broad rules (long bar, ladder).
// Return { shape, suspectSpan, evidence }.
// Starter bug: always returns 'UNKNOWN'.
export function classifyWaterfall(spans) {
  void spans;
  return { shape: 'UNKNOWN', suspectSpan: null, evidence: 'not implemented' };
}

// TODO Task 4 (Bug Fix 1): Fix the N+1 query staircase!
// Starter bug queries each note's author inside a loop (26 DB queries).
// Fix: batch the author lookup so total DB queries &lt;= 2 while preserving exact output shape.
export async function listNotesHandler(db) {
  const notes = await db.findManyNotes(25);
  const enriched = [];
  for (const note of notes) {
    const author = await db.findUserById(note.authorId);
    enriched.push({ id: note.id, title: note.title, authorName: author.name });
  }
  return enriched;
}

// TODO Task 4 (Bug Fix 2): Fix the sequential ladder!
// Keep dependent steps sequential (thumbnail needs uploaded key), while overlapping
// independent work concurrently so p50 drops &gt;= 22% and 10-run max drops &gt;= 18%.
// Starter bug awaits all steps one after another.
export async function createPostHandler(services, post) {
  const uploaded = await services.uploadToR2(post.imageBytes);
  const thumb = await services.generateThumbnail(uploaded.key);
  const embedding = await services.generateEmbedding(post.text);
  const saved = await services.savePost({ title: post.title, thumbUrl: thumb.url, dims: embedding.dims });
  return saved;
}

// ============================================================================
// TASK 5 — Poor Man's Tracing (AsyncLocalStorage timed()) &amp; Decision Rule
// ============================================================================

const requestTimingsAls = new AsyncLocalStorage();

export function currentTimingsContext() {
  return requestTimingsAls.getStore() ?? null;
}

export function runWithRequestTimings(meta, fn) {
  const ctx = {
    requestId: meta.requestId ?? &#96;req_&#36;{randomBytes(6).toString('hex')}&#96;,
    route: meta.route ?? 'unknown',
    timings: [],
    dbQueryCount: 0,
  };
  return requestTimingsAls.run(ctx, () =&gt; fn(ctx));
}

// TODO Task 5: Implement Poor Man's Tracing &#96;timed(name, fn)&#96; from Lesson 6.5!
// Measure duration with process.hrtime.bigint() inside try/finally and push
// { name, ms } (rounded to 1 decimal) onto ctx.timings.
// Starter bug: runs fn() without recording any timing.
export async function timed(name, fn) {
  void name;
  return fn();
}

export function recordDbQuery() {
  const ctx = currentTimingsContext();
  if (ctx) ctx.dbQueryCount += 1;
}

// TODO Task 5: Build the single request-completed JSON log object with:
//   ts, level, msg: 'request completed', route, status, ms, requestId,
//   timings, dbQueryCount, unaccountedMs, parallelOverlapDetected, nPlusOneWarning
// Starter bug: omits timings, unaccountedMs, and nPlusOneWarning.
export function buildCompletionLogLine({ status = 200, totalMs }) {
  const ctx = currentTimingsContext();
  return {
    ts: new Date().toISOString(),
    level: 'info',
    msg: 'request completed',
    route: ctx?.route ?? 'unknown',
    status,
    ms: Math.round(totalMs * 10) / 10,
    requestId: ctx?.requestId ?? null,
  };
}

// TODO Task 5: Encode Lesson 6.5's honest decision rule!
// Return { strategy, reason } where strategy is one of:
//   'FULL_OTEL_TRACING' | 'POOR_MANS_TRACING' | 'LOGS_AND_METRICS_ONLY'
// Rules:
//   - If ownServicesOnPath &gt;= 2 OR vendorLatencyDispute OR asyncQueueTraceGap -&gt; 'FULL_OTEL_TRACING'
//   - Else if isStandaloneCron &amp;&amp; !hasOutboundServiceHops -&gt; 'LOGS_AND_METRICS_ONLY'
//   - Else -&gt; 'POOR_MANS_TRACING'
export function decideTracingStrategy(profile) {
  void profile;
  return { strategy: 'UNKNOWN', reason: 'not implemented' };
}

// Helper for W3C traceparent parsing &amp; building (reused from Chapter 3, used in Task 6B)
export function parseTraceparent(header) {
  if (typeof header !== 'string') return null;
  const m = header.trim().match(/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/);
  if (!m) return null;
  const [, traceId, parentSpanId, flags] = m;
  if (/^0+$/.test(traceId) || /^0+$/.test(parentSpanId)) return null;
  return { traceId, parentSpanId, sampled: (parseInt(flags, 16) &amp; 1) === 1 };
}

export function buildTraceparent(traceId, spanId, sampled = true) {
  return &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampled ? '01' : '00'}&#96;;
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/01-span-tree-and-cost.mjs
// Task 1 Runner (DO NOT EDIT) — Span tree, 4 fields, 5 kinds + links, self-time &amp; OTLP cost
import {
  MiniTracer,
  SPAN_KINDS,
  computeSelfTimeMs,
  validateSpanNesting,
  estimateTraceVolume,
} from './lib/tracing-kit.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

console.log('=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===');

// 1. Build a real nested 6-span trace + async queue PRODUCER -&gt; CONSUMER link
const tracer = new MiniTracer('labflow-backend');
let producerContext = null;

await tracer.startActiveSpan('GET /api/v1/notes', { kind: SPAN_KINDS.SERVER, attributes: { 'http.route': '/api/v1/notes' } }, async (root) =&gt; {
  await tracer.startActiveSpan('auth.verifyJwt', { kind: SPAN_KINDS.INTERNAL }, async () =&gt; {
    await sleep(4);
  });
  await tracer.startActiveSpan('prisma:query Note.findMany', { kind: SPAN_KINDS.CLIENT, attributes: { 'db.system': 'postgresql', 'db.rows': 12 } }, async () =&gt; {
    await sleep(8);
  });
  await tracer.startActiveSpan('embed.generate', { kind: SPAN_KINDS.INTERNAL, attributes: { 'embed.chars': 4210 } }, async () =&gt; {
    await tracer.startActiveSpan('POST modelapi.vn', { kind: SPAN_KINDS.CLIENT, attributes: { 'net.peer.name': 'modelapi.vn' } }, async () =&gt; {
      await sleep(30);
    });
  });
  await tracer.startActiveSpan('queue.publish embed_jobs', { kind: SPAN_KINDS.PRODUCER }, async (pSpan) =&gt; {
    producerContext = { traceId: pSpan.traceId, spanId: pSpan.spanId };
    await sleep(2);
  });
  root.setAttribute('http.status_code', 200);
});

// Async worker picks up job later -&gt; linked via span LINK (NOT parentSpanId)
const workerTracer = new MiniTracer('labflow-worker');
await workerTracer.startActiveSpan(
  'queue.consume embed_jobs',
  { kind: SPAN_KINDS.CONSUMER, links: producerContext ? [producerContext] : [] },
  async () =&gt; {
    await sleep(5);
  },
);

const reqSpans = tracer.spans;
const uniqueTraceIds = new Set(reqSpans.map((s) =&gt; s.traceId));
const rootSpan = reqSpans[0];
const embedSpan = reqSpans.find((s) =&gt; s.name === 'embed.generate');
const gatewaySpan = reqSpans.find((s) =&gt; s.name === 'POST modelapi.vn');
const consumerSpan = workerTracer.spans[0];

const nesting = validateSpanNesting(reqSpans);
const all5Kinds = new Set([...reqSpans, ...workerTracer.spans].map((s) =&gt; s.kind));
const sharedTraceOk = uniqueTraceIds.size === 1;
const parentLinksOk =
  rootSpan.parentSpanId === null &amp;&amp;
  embedSpan?.parentSpanId === rootSpan.spanId &amp;&amp;
  gatewaySpan?.parentSpanId === embedSpan?.spanId;
const queueLinkOk =
  consumerSpan.kind === SPAN_KINDS.CONSUMER &amp;&amp;
  consumerSpan.parentSpanId === null &amp;&amp;
  consumerSpan.links.length === 1 &amp;&amp;
  consumerSpan.links[0].traceId === producerContext?.traceId &amp;&amp;
  consumerSpan.links[0].spanId === producerContext?.spanId;

console.log(&#96;Request spans=&#36;{reqSpans.length} uniqueTraceIds=&#36;{uniqueTraceIds.size} nestingOk=&#36;{nesting.ok}&#96;);
console.log(&#96;Parent chain: root(null) -&gt; embed.generate(&#36;{embedSpan?.parentSpanId === rootSpan.spanId ? 'ok' : 'BROKEN'}) -&gt; POST modelapi.vn(&#36;{gatewaySpan?.parentSpanId === embedSpan?.spanId ? 'ok' : 'BROKEN'})&#96;);
console.log(&#96;5 span kinds present: &#36;{[...all5Kinds].sort().join(', ')} (count=&#36;{all5Kinds.size})&#96;);
console.log(&#96;Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=&#36;{queueLinkOk}&#96;);

// 2. Test error safety: span MUST end in finally even when fn throws
let errorSpanEnded = false;
try {
  await tracer.startActiveSpan('faulty.op', { kind: SPAN_KINDS.INTERNAL }, async () =&gt; {
    throw new Error('simulated failure');
  });
} catch {
  const errSpan = tracer.spans.find((s) =&gt; s.name === 'faulty.op');
  errorSpanEnded = Boolean(errSpan?.ended &amp;&amp; errSpan.endMs != null);
}
console.log(&#96;Span ended cleanly on throw (finally): ok=&#36;{errorSpanEnded}&#96;);

// 3. Test Lesson 6.1 Trap: parallel children self-time MUST NOT go negative
const parallelTrace = [
  { traceId: 't1', spanId: 'root', parentSpanId: null, name: 'GET /api/v1/dashboard', startMs: 0, endMs: 1100 },
  { traceId: 't1', spanId: 'c1', parentSpanId: 'root', name: 'prisma:query q1', startMs: 10, endMs: 1010 },
  { traceId: 't1', spanId: 'c2', parentSpanId: 'root', name: 'prisma:query q2', startMs: 12, endMs: 1012 },
  { traceId: 't1', spanId: 'c3', parentSpanId: 'root', name: 'prisma:query q3', startMs: 15, endMs: 1015 },
  { traceId: 't1', spanId: 'c4', parentSpanId: 'root', name: 'prisma:query q4', startMs: 18, endMs: 1018 },
  { traceId: 't1', spanId: 'c5', parentSpanId: 'root', name: 'prisma:query q5', startMs: 20, endMs: 1020 },
];
const parallelSelfMs = computeSelfTimeMs(parallelTrace[0], parallelTrace);
const waitTrace = [
  { traceId: 't2', spanId: 'e1', parentSpanId: null, name: 'embed.generate', startMs: 16, endMs: 3906 },
  { traceId: 't2', spanId: 'g1', parentSpanId: 'e1', name: 'POST modelapi.vn', startMs: 17, endMs: 3906 },
];
const embedSelfMs = computeSelfTimeMs(waitTrace[0], waitTrace);
const selfTimeOk = parallelSelfMs === 90 &amp;&amp; embedSelfMs === 1;
console.log(&#96;Parallel 5x1000ms under 1100ms parent -&gt; selfTime=&#36;{parallelSelfMs}ms (expected 90ms; naive bug gives -3900ms)&#96;);
console.log(&#96;Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=&#36;{embedSelfMs}ms (expected 1ms)&#96;);

// 4. Measure OTLP trace byte size, real gzip compression, and 50 rps daily volume
const sampleOtlpTrace = {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spans: [
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000001', parentSpanId: '', name: 'GET /api/v1/notes', kind: 1, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108803912000000', attributes: [{ key: 'http.method', value: { stringValue: 'GET' } }, { key: 'http.route', value: { stringValue: '/api/v1/notes' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000002', parentSpanId: '0020000000000001', name: 'auth.verifyJwt', kind: 0, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108800004000000', attributes: [{ key: 'auth.scheme', value: { stringValue: 'bearer' } }, { key: 'user.role', value: { stringValue: 'student' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000003', parentSpanId: '0020000000000001', name: 'prisma:query Note.findMany', kind: 2, startTimeUnixNano: '1756108800004000000', endTimeUnixNano: '1756108800016000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, title, content FROM "Note" WHERE "courseId" = $1 ORDER BY "createdAt" DESC LIMIT 20' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000004', parentSpanId: '0020000000000001', name: 'prisma:query User.findMany', kind: 2, startTimeUnixNano: '1756108800016000000', endTimeUnixNano: '1756108800024000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, name FROM "User" WHERE id = ANY($1)' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000005', parentSpanId: '0020000000000001', name: 'embed.generate', kind: 0, startTimeUnixNano: '1756108800024000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'embed.chars', value: { intValue: 4210 } }, { key: 'embed.model', value: { stringValue: 'text-embedding-3-small' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000006', parentSpanId: '0020000000000005', name: 'POST modelapi.vn', kind: 2, startTimeUnixNano: '1756108800025000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'net.peer.name', value: { stringValue: 'modelapi.vn' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
  ],
};

const vol = estimateTraceVolume(sampleOtlpTrace, 50, [1, 0.1, 0.01, 0.001]);
console.log(&#96;&#92;nOTLP 6-span trace: &#36;{vol.bytesPerTrace} bytes (&#36;{vol.bytesPerSpan} bytes/span) = &#36;{vol.vsLogMultiple}x a 157B log line&#96;);
console.log(&#96;Measured gzip compression ratio (batch of 50 traces): &#36;{vol.measuredGzipRatio}x&#96;);
console.log('rate       traces/day      raw GB/day    gzip GB/day');
for (const r of vol.rows) {
  console.log(
    &#96;&#36;{(r.rate * 100).toFixed(1).padStart(5)}%  &#36;{String(r.tracesPerDay).padStart(12)}  &#36;{r.rawGbPerDay.toFixed(2).padStart(12)}  &#36;{r.gzipGbPerDay.toFixed(2).padStart(12)}&#96;,
  );
}

const volOk =
  vol.spanCount === 6 &amp;&amp;
  vol.bytesPerSpan &gt; 300 &amp;&amp;
  vol.vsLogMultiple &gt; 14 &amp;&amp;
  vol.measuredGzipRatio &gt;= 8 &amp;&amp;
  vol.rows[0].tracesPerDay === 4320000 &amp;&amp;
  vol.rows[0].rawGbPerDay &gt; 9 &amp;&amp;
  vol.rows[0].gzipGbPerDay &gt; 0 &amp;&amp;
  vol.rows[0].gzipGbPerDay &lt; vol.rows[0].rawGbPerDay;

const pass = sharedTraceOk &amp;&amp; parentLinksOk &amp;&amp; nesting.ok &amp;&amp; all5Kinds.size === 5 &amp;&amp; queueLinkOk &amp;&amp; errorSpanEnded &amp;&amp; selfTimeOk &amp;&amp; volOk;
console.log(&#96;&#92;nTASK 1 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/02-otel-setup-and-pii.mjs
// Task 2 Runner (DO NOT EDIT) — ESM --import load order, SDK config, manual span, BatchSpanProcessor &amp; PII trap
// Run first WITHOUT preload to witness missing auto-spans:
//   node 02-otel-setup-and-pii.mjs
// Then run WITH preload after fixing preload-tracer.mjs:
//   node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { httpRequest, dbQuery, ioAutoInstrumented } from './lib/fake-io.mjs';
import {
  MiniTracer,
  SPAN_KINDS,
  shouldIgnoreIncomingRequest,
  sanitizeSpanAttributes,
  BatchSpanProcessor,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sdkConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'configs/otel-sdk-config.json'), 'utf8'));

console.log('=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===');

// 1. Auto-instrumentation check (depends on --import ./preload-tracer.mjs running BEFORE fake-io.mjs loaded!)
const tracer = new MiniTracer(sdkConfig.serviceName);
globalThis.__LABFLOW_AUTO_TRACER__ = tracer;

await tracer.startActiveSpan('POST /api/v1/notes', { kind: SPAN_KINDS.SERVER }, async () =&gt; {
  await dbQuery(
    'User',
    'findFirst',
    "SELECT id, email, phone FROM &#92;"User&#92;" WHERE email = 'cuong@fptu.edu.vn' AND phone = '0912345678'",
    4,
  );
  await httpRequest('modelapi.vn', '/v1/embeddings', 6);
});

const autoSpans = tracer.spans.filter((s) =&gt; s.kind === SPAN_KINDS.CLIENT);
const preloadOk = Boolean(globalThis.__LABFLOW_PRELOAD_RAN__) &amp;&amp; ioAutoInstrumented &amp;&amp; autoSpans.length === 2;
console.log(&#96;Preload ran=&#36;{Boolean(globalThis.__LABFLOW_PRELOAD_RAN__)} ioAutoInstrumented=&#36;{ioAutoInstrumented} autoClientSpans=&#36;{autoSpans.length}&#96;);
if (!preloadOk) {
  console.log('  -&gt; HINT: Without &#96;node --import ./preload-tracer.mjs&#96;, ESM loads lib/fake-io.mjs BEFORE your hook exists!');
}

// 2. Validate configs/otel-sdk-config.json + ignoreIncomingRoutes logic
const ignoredRoutes = new Set(sdkConfig.ignoreIncomingRoutes ?? []);
const requiredIgnored = ['/health', '/health/live', '/health/ready', '/metrics'];
const configIgnoreOk = requiredIgnored.every((r) =&gt; ignoredRoutes.has(r));
const fsDisabledOk = sdkConfig.instrumentations?.fs?.enabled === false;
const enhancedDbDisabledOk = sdkConfig.instrumentations?.prisma?.enhancedDatabaseReporting === false;
const ignoreFnOk =
  shouldIgnoreIncomingRequest('/health', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/health/ready?probe=1', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/metrics', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/api/v1/notes', sdkConfig) === false;
console.log(&#96;SDK config: ignoreProbes=&#36;{configIgnoreOk} fsDisabled=&#36;{fsDisabledOk} enhancedDbReportingOff=&#36;{enhancedDbDisabledOk} ignoreFnOk=&#36;{ignoreFnOk}&#96;);

// 3. Manual business span with error recording &amp; finally end()
let manualSpanOk = false;
try {
  await tracer.startActiveSpan('embed.generate', { kind: SPAN_KINDS.INTERNAL, attributes: { 'embed.chars': 1500 } }, async (span) =&gt; {
    try {
      throw new Error('gateway timeout 504');
    } catch (err) {
      span.recordException(err);
      span.setStatus('ERROR');
      throw err;
    }
  });
} catch {
  const ms = tracer.spans.find((s) =&gt; s.name === 'embed.generate');
  manualSpanOk = Boolean(ms?.ended &amp;&amp; ms.status === 'ERROR' &amp;&amp; ms.events.length === 1);
}
console.log(&#96;Manual span (recordException + ERROR + ended in finally): ok=&#36;{manualSpanOk}&#96;);

// 4. BatchSpanProcessor queue bound + PII sanitization on db.statement
const exported = [];
const processor = new BatchSpanProcessor(
  async (batch) =&gt; {
    exported.push(...batch);
  },
  { sdkConfig, maxQueueSize: 5, maxExportBatchSize: 2 },
);

const rawDbSpan = {
  traceId: '11111111111111111111111111111111',
  spanId: '2222222222222222',
  name: 'prisma:query User.findFirst',
  attributes: {
    'db.system': 'postgresql',
    'db.statement': "SELECT id, email FROM &#92;"User&#92;" WHERE email = 'cuong@fptu.edu.vn' AND phone = '0912345678'",
  },
};

const directSanitized = sanitizeSpanAttributes(rawDbSpan.attributes, sdkConfig);
const piiCleanedDirect =
  !String(directSanitized['db.statement'] ?? '').includes('cuong@fptu.edu.vn') &amp;&amp;
  !String(directSanitized['db.statement'] ?? '').includes('0912345678');

// Push 8 spans into a maxQueueSize=5 processor -&gt; 5 queued, 3 dropped
processor.onEnd(rawDbSpan);
for (let i = 0; i &lt; 7; i++) {
  processor.onEnd({ traceId: '11111111111111111111111111111111', spanId: &#96;000000000000000&#36;{i}&#96;, name: &#96;op.&#36;{i}&#96;, attributes: {} });
}
await processor.flush();
const stats = processor.getStats();
const exportedJson = JSON.stringify(exported);
const piiLeakedInExport = exportedJson.includes('cuong@fptu.edu.vn') || exportedJson.includes('0912345678');
const batchOk = stats.exportedSpans === 5 &amp;&amp; stats.droppedSpans === 3 &amp;&amp; stats.exportBatches === 3 &amp;&amp; !piiLeakedInExport &amp;&amp; piiCleanedDirect;

console.log(&#96;BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=&#36;{stats.exportedSpans} dropped=&#36;{stats.droppedSpans} batches=&#36;{stats.exportBatches}&#96;);
console.log(&#96;PII trap check (db.statement): sanitizedStatement="&#36;{directSanitized['db.statement']}" leakedInExport=&#36;{piiLeakedInExport}&#96;);

const pass = preloadOk &amp;&amp; configIgnoreOk &amp;&amp; fsDisabledOk &amp;&amp; enhancedDbDisabledOk &amp;&amp; ignoreFnOk &amp;&amp; manualSpanOk &amp;&amp; batchOk;
console.log(&#96;&#92;nTASK 2 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/03-sampling-math-and-tail.mjs
// Task 3 Runner (DO NOT EDIT) — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling, split-collector bug &amp; quantization trap
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  errorsNeededFor95PctCapture,
  computeHeadSamplingTable,
  traceIdRatioSample,
  parentBasedSample,
  routeSpanToCollector,
  TailSamplingCollector,
  analyzeSamplingQuantization,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const collectorYaml = fs.readFileSync(path.join(__dirname, 'configs/otel-collector.yaml'), 'utf8');

console.log('=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===');

// 1. Exact sampling math at 50 rps (4.32M req/day)
const errorRates = [0.05, 0.01, 0.001, 0.0001, 0.00001];
const sampleRates = [0.1, 0.01, 0.001];
const table = computeHeadSamplingTable(50, errorRates, sampleRates);
const n10 = errorsNeededFor95PctCapture(0.1);
const n1 = errorsNeededFor95PctCapture(0.01);
const n01 = errorsNeededFor95PctCapture(0.001);

console.log(&#96;Daily traffic at 50 rps: &#36;{(table.reqsPerDay / 1e6).toFixed(2)}M requests/day&#96;);
console.log('errorRate   errors/day   @10% kept    @1% kept  @0.1% kept');
for (const row of table.rows) {
  console.log(
    &#96;&#36;{(row.errorRate * 100).toFixed(3).padStart(7)}%  &#36;{String(row.errorsPerDay).padStart(11)}  &#36;{String(row.captured['0.1']).padStart(10)}  &#36;{String(row.captured['0.01']).padStart(10)}  &#36;{String(row.captured['0.001']).padStart(10)}&#96;,
  );
}
console.log(&#96;Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;&#36;{n10}, 1%-&gt;&#36;{n1}, 0.1%-&gt;&#36;{n01}&#96;);

const mathOk =
  n10 === 29 &amp;&amp;
  n1 === 299 &amp;&amp;
  n01 === 2995 &amp;&amp;
  table.rows[0].captured['0.1'] === 21600 &amp;&amp;
  table.rows[2].captured['0.01'] === 43.2 &amp;&amp;
  table.rows[3].captured['0.01'] === 4.32;

// 2. Deterministic TraceIdRatioBased + ParentBased consistency across 2 services
let splitDecisions = 0;
let sampledAt10Pct = 0;
for (let i = 0; i &lt; 400; i++) {
  const traceId = &#96;aa&#36;{(i + 1).toString(16).padStart(30, '0')}&#96;;
  const rootDecision = parentBasedSample({ traceId, parentSampled: null, ratio: 0.1 });
  const childDecision = parentBasedSample({ traceId, parentSampled: rootDecision, ratio: 0.1 });
  const deterministicRepeat = traceIdRatioSample(traceId, 0.1);
  if (rootDecision !== childDecision || rootDecision !== deterministicRepeat) splitDecisions += 1;
  if (rootDecision) sampledAt10Pct += 1;
}
const parentForcedKeep = parentBasedSample({ traceId: 'ffffffffffffffffffffffffffffffff', parentSampled: true, ratio: 0.01 }) === true;
const parentForcedDrop = parentBasedSample({ traceId: '00000000000000000000000000000001', parentSampled: false, ratio: 0.99 }) === false;
const headSamplerOk = splitDecisions === 0 &amp;&amp; sampledAt10Pct &gt;= 20 &amp;&amp; sampledAt10Pct &lt;= 65 &amp;&amp; parentForcedKeep &amp;&amp; parentForcedDrop;
console.log(&#96;Head sampling (400 multi-hop traces @10%): kept=&#36;{sampledAt10Pct}/400 splitDecisions=&#36;{splitDecisions} parentOverrideOk=&#36;{parentForcedKeep &amp;&amp; parentForcedDrop}&#96;);

// 3. Tail sampling + split-collector routing bug ("trace thung lo")
const collectors = [
  new TailSamplingCollector({ latencyThresholdMs: 1000, baselineRatio: 0.01, numTraces: 5000 }),
  new TailSamplingCollector({ latencyThresholdMs: 1000, baselineRatio: 0.01, numTraces: 5000 }),
];

// Send 1000 realistic traces (10 errors, 10 slow &gt;= 1200ms, 980 normal fast) across 2 collectors
for (let i = 0; i &lt; 1000; i++) {
  const traceId = &#96;bb&#36;{(i + 1).toString(16).padStart(30, '0')}&#96;;
  const isErr = i &lt; 10;
  const isSlow = i &gt;= 10 &amp;&amp; i &lt; 20;
  const spans = [
    { traceId, spanId: '0000000000000001', parentSpanId: null, name: 'GET /api/v1/notes', startMs: 0, endMs: isSlow ? 1450 : 25, status: 'OK' },
    { traceId, spanId: '0000000000000002', parentSpanId: '0000000000000001', name: 'prisma:query', startMs: 3, endMs: 15, status: 'OK' },
    { traceId, spanId: '0000000000000003', parentSpanId: '0000000000000001', name: 'POST modelapi.vn', startMs: 16, endMs: isSlow ? 1445 : 22, status: isErr ? 'ERROR' : 'OK' },
  ];
  for (const s of spans) {
    const idx = routeSpanToCollector(s, collectors.length);
    collectors[idx].ingest(s);
  }
}

const s0 = collectors[0].evaluateAll();
const s1 = collectors[1].evaluateAll();
const allKept = [...collectors[0].keptTraces, ...collectors[1].keptTraces];
const orphanKept = allKept.filter((t) =&gt; t.spans.length &lt; 3).length;
const errorsKept = allKept.filter((t) =&gt; t.spans.some((s) =&gt; s.status === 'ERROR')).length;
const slowKept = allKept.filter((t) =&gt; !t.spans.some((s) =&gt; s.status === 'ERROR') &amp;&amp; t.durationMs &gt;= 1000).length;
const baselineKept = allKept.length - errorsKept - slowKept;

console.log(&#96;Tail sampling (1000 traces -&gt; 2 collectors): kept=&#36;{allKept.length} (errors=&#36;{errorsKept}/10, slow=&#36;{slowKept}/10, baseline=&#36;{baselineKept}) dropped=&#36;{s0.dropped + s1.dropped} orphanTraces=&#36;{orphanKept}&#96;);
const tailOk = orphanKept === 0 &amp;&amp; allKept.length + s0.dropped + s1.dropped === 1000 &amp;&amp; errorsKept === 10 &amp;&amp; slowKept === 10 &amp;&amp; baselineKept &gt;= 2 &amp;&amp; baselineKept &lt;= 25 &amp;&amp; allKept.length &lt; 60;

// 4. Audit configs/otel-collector.yaml (2-tier: Tier 1 gateway loadbalancing -&gt; Tier 2 tail_sampling + batch -&gt; otlp/tempo)
const yamlDocs = collectorYaml.split(/^---&#92;s*$/m).map((d) =&gt; d.trim()).filter(Boolean);
const gatewayDoc = yamlDocs.find((d) =&gt; /loadbalancing:/.test(d)) ?? '';
const tailDoc = yamlDocs.find((d) =&gt; /tail_sampling:/.test(d)) ?? '';
const yamlOk =
  yamlDocs.length &gt;= 2 &amp;&amp;
  gatewayDoc !== tailDoc &amp;&amp;
  /routing_key:&#92;s*traceID/.test(gatewayDoc) &amp;&amp;
  /exporters:&#92;s*&#92;[[^&#92;]]*&#92;bloadbalancing&#92;b[^&#92;]]*&#92;]/.test(gatewayDoc) &amp;&amp;
  !/tail_sampling:/.test(gatewayDoc) &amp;&amp;
  /decision_wait:&#92;s*10s/.test(tailDoc) &amp;&amp;
  /num_traces:&#92;s*50000/.test(tailDoc) &amp;&amp;
  /status_codes:&#92;s*&#92;[&#92;s*ERROR&#92;s*&#92;]/.test(tailDoc) &amp;&amp;
  /threshold_ms:&#92;s*1000/.test(tailDoc) &amp;&amp;
  /sampling_percentage:&#92;s*1&#92;b/.test(tailDoc) &amp;&amp;
  /processors:&#92;s*&#92;[[^&#92;]]*&#92;btail_sampling&#92;b[^&#92;]]*&#92;bbatch&#92;b[^&#92;]]*&#92;]/.test(tailDoc) &amp;&amp;
  /exporters:&#92;s*&#92;[[^&#92;]]*&#92;botlp&#92;/tempo&#92;b[^&#92;]]*&#92;]/.test(tailDoc);
console.log(&#96;configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=&#36;{yamlOk}&#96;);

// 5. Lesson 6.3 Trap: derived error metrics from 1%-sampled traces
const minuteBuckets = [];
for (let m = 0; m &lt; 60; m++) {
  let sampledErrors = 0;
  for (let e = 0; e &lt; 15; e++) {
    const tid = &#96;cc&#36;{(m * 100 + e + 1).toString(16).padStart(30, '0')}&#96;;
    if (traceIdRatioSample(tid, 0.01)) sampledErrors += 1;
  }
  minuteBuckets.push({ minute: m, trueErrors: 15, sampledErrors });
}
const quant = analyzeSamplingQuantization(minuteBuckets, 0.01);
console.log(&#96;Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=&#36;{quant.zeroReadingMinutes}/&#36;{quant.minutes} (&#36;{quant.zeroReadingPct}%), maxEstimated=&#36;{quant.maxEstimatedErrorsInOneMin} (step=&#36;{quant.stepSize})&#96;);

const pass = mathOk &amp;&amp; headSamplerOk &amp;&amp; tailOk &amp;&amp; yamlOk &amp;&amp; quant.zeroReadingMinutes &gt;= 35;
console.log(&#96;&#92;nTASK 3 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/04-waterfall-shapes-and-fix.mjs
// Task 4 Runner (DO NOT EDIT) — Render &amp; classify all 5 waterfall shapes + fix N+1 &amp; Sequential Ladder handlers
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderWaterfall,
  classifyWaterfall,
  listNotesHandler,
  createPostHandler,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/five-waterfalls.json'), 'utf8'));
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

console.log('=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===');

const expectedShapes = {
  'trace-01-notes-n1': 'N_PLUS_ONE_STAIRCASE',
  'trace-02-posts-ladder': 'SEQUENTIAL_LADDER',
  'trace-03-feed-gap': 'UNACCOUNTED_GAP',
  'trace-04-notes-longbar': 'LONG_BAR',
  'trace-05-dashboard-fanout': 'FANOUT_STRAGGLER',
  'trace-06-healthy-mixed': 'UNKNOWN',
};

// Unseen 6th control trace: healthy mixed parallel+sequential profile matching none of the 5 failure shapes
const unseenControlTrace = {
  id: 'trace-06-healthy-mixed',
  route: 'GET /api/v1/profile',
  spans: [
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000001', parentSpanId: null, name: 'GET /api/v1/profile', kind: 'SERVER', startMs: 0, endMs: 120, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000002', parentSpanId: 'm000000000000001', name: 'auth.verifyJwt', kind: 'INTERNAL', startMs: 2, endMs: 8, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000003', parentSpanId: 'm000000000000001', name: 'prisma:query User.findUnique', kind: 'CLIENT', startMs: 10, endMs: 65, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000004', parentSpanId: 'm000000000000001', name: 'redis:get user:prefs', kind: 'CLIENT', startMs: 25, endMs: 80, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000005', parentSpanId: 'm000000000000001', name: 'response.serialise', kind: 'INTERNAL', startMs: 82, endMs: 100, status: 'OK' },
  ],
};

let shapesMatched = 0;
for (const t of [...dataset.traces, unseenControlTrace]) {
  const result = classifyWaterfall(t.spans);
  const ok = result.shape === expectedShapes[t.id];
  if (ok) shapesMatched += 1;
  console.log(&#96;&#92;n--- &#36;{t.id} (&#36;{t.route}) ---&#96;);
  // Print compact waterfall (limit to first 8 lines for N+1 readability)
  const lines = renderWaterfall(t.spans, 30).split('&#92;n');
  const shown = lines.length &gt; 8 ? [...lines.slice(0, 6), &#96;  ... (&#36;{lines.length - 7} more spans)&#96;, lines[lines.length - 1]] : lines;
  console.log(shown.join('&#92;n'));
  console.log(&#96;Classified: &#36;{result.shape} (expected &#36;{expectedShapes[t.id]}) | suspect=&#36;{result.suspectSpan} | &#36;{result.evidence}&#96;);
}

// Part B: Verify Bug Fix 1 — N+1 Query Handler
function makeMockDb() {
  const notes = Array.from({ length: 25 }, (_, i) =&gt; ({
    id: &#96;n_&#36;{i + 1}&#96;,
    title: &#96;Lab Note &#36;{i + 1}&#96;,
    authorId: &#96;u_&#36;{(i % 6) + 1}&#96;,
  }));
  const users = new Map(
    Array.from({ length: 6 }, (_, i) =&gt; [&#96;u_&#36;{i + 1}&#96;, { id: &#96;u_&#36;{i + 1}&#96;, name: &#96;Student &#36;{i + 1}&#96; }]),
  );
  return {
    queries: 0,
    async findManyNotes(limit) {
      this.queries += 1;
      await sleep(3);
      return notes.slice(0, limit);
    },
    async findUserById(id) {
      this.queries += 1;
      await sleep(2);
      return users.get(id);
    },
    async findUsersByIds(ids) {
      this.queries += 1;
      await sleep(3);
      return ids.map((id) =&gt; users.get(id)).filter(Boolean);
    },
  };
}

const dbRun = makeMockDb();
const tN1Start = performance.now();
const notesOut = await listNotesHandler(dbRun);
const n1Ms = Math.round((performance.now() - tN1Start) * 10) / 10;
const n1FixedOk =
  notesOut.length === 25 &amp;&amp;
  notesOut[0].authorName === 'Student 1' &amp;&amp;
  notesOut[24].authorName === 'Student 1' &amp;&amp;
  dbRun.queries &lt;= 2;
console.log(&#96;&#92;nBug Fix 1 (listNotesHandler): rows=&#36;{notesOut.length} dbQueries=&#36;{dbRun.queries} (broken=26, target&lt;=2) elapsed=&#36;{n1Ms}ms ok=&#36;{n1FixedOk}&#96;);

// Part C: Verify Bug Fix 2 — Sequential Ladder -&gt; Parallel + 10-run p50/max distribution check (Lesson 6.4 Trap!)
const services = {
  async uploadToR2() { await sleep(20); return { key: 'r2/lab-img.webp' }; },
  async generateThumbnail(key) { await sleep(25); return { url: &#96;https://cdn.labflow.local/&#36;{key}&#96; }; },
  async generateEmbedding(text) { await sleep(35); return { dims: 1536, chars: text.length }; },
  async savePost(doc) { await sleep(4); return { id: 'post_1', ...doc }; },
};

async function measureDist(fn, runs = 10) {
  const samples = [];
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    await fn();
    samples.push(performance.now() - t0);
  }
  samples.sort((a, b) =&gt; a - b);
  return {
    p50: Math.round(samples[Math.floor(samples.length * 0.5)] * 10) / 10,
    max: Math.round(samples[samples.length - 1] * 10) / 10,
  };
}

// Baseline sequential reference (20 + 25 + 35 + 4 = ~84ms) vs learner's createPostHandler (~49ms)
const seqRef = await measureDist(async () =&gt; {
  const u = await services.uploadToR2();
  const th = await services.generateThumbnail(u.key);
  const em = await services.generateEmbedding('LabFlow experiment report');
  await services.savePost({ title: 'Report', thumbUrl: th.url, dims: em.dims });
}, 10);

const fixedOut = await createPostHandler(services, { title: 'Report', imageBytes: 4096, text: 'LabFlow experiment report' });
const fixedDist = await measureDist(
  () =&gt; createPostHandler(services, { title: 'Report', imageBytes: 4096, text: 'LabFlow experiment report' }),
  10,
);

// Require &gt;= 22% p50 drop (&lt; 0.78x) and &gt;= 18% 10-run max drop (&lt; 0.82x)
const ladderFixedOk =
  fixedOut?.thumbUrl === 'https://cdn.labflow.local/r2/lab-img.webp' &amp;&amp;
  fixedOut?.dims === 1536 &amp;&amp;
  fixedDist.p50 &lt; seqRef.p50 * 0.78 &amp;&amp;
  fixedDist.max &lt; seqRef.max * 0.82;

console.log(&#96;Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=&#36;{seqRef.p50}ms max=&#36;{seqRef.max}ms -&gt; fixed p50=&#36;{fixedDist.p50}ms max=&#36;{fixedDist.max}ms ok=&#36;{ladderFixedOk}&#96;);

const pass = shapesMatched === 6 &amp;&amp; n1FixedOk &amp;&amp; ladderFixedOk;
console.log(&#96;&#92;nTASK 4 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/05-poor-mans-trace-and-rule.mjs
// Task 5 Runner (DO NOT EDIT) — Poor Man's Tracing (timed + dbQueryCount), byte cost &amp; Lesson 6.5 decision rule
import {
  estimateTraceVolume,
  runWithRequestTimings,
  timed,
  recordDbQuery,
  buildCompletionLogLine,
  decideTracingStrategy,
} from './lib/tracing-kit.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
function busyCpuMs(ms) {
  const end = performance.now() + ms;
  while (performance.now() &lt; end) {
    // intentional uninstrumented CPU work (Shape 3 gap)
  }
}

console.log("=== TASK 5: POOR MAN'S TRACING (TIMINGS + QUERY COUNT) &amp; WHEN NOT TO TRACE ===");

// Scenario A: Long bar (embed dominates)
const logLongBar = await runWithRequestTimings({ requestId: 'V1StGXR8_Z5j', route: '/api/v1/notes' }, async () =&gt; {
  const t0 = performance.now();
  await timed('auth', () =&gt; sleep(4));
  await timed('db.notes', async () =&gt; { recordDbQuery(); await sleep(8); });
  await timed('embed', () =&gt; sleep(45));
  await timed('serialise', () =&gt; sleep(3));
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log('Scenario A (Long bar):');
console.log(JSON.stringify(logLongBar));

// Scenario B: Unaccounted CPU gap (25ms NOT wrapped in timed())
const logGap = await runWithRequestTimings({ requestId: 'req_gap_002', route: '/api/v1/feed' }, async () =&gt; {
  const t0 = performance.now();
  await timed('auth', () =&gt; sleep(3));
  await timed('db.posts', async () =&gt; { recordDbQuery(); await sleep(6); });
  busyCpuMs(28); // uninstrumented JS CPU loop -&gt; exposed by subtraction!
  await timed('serialise', () =&gt; sleep(2));
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario B (Unaccounted gap): total=&#36;{logGap.ms}ms unaccountedMs=&#36;{logGap.unaccountedMs}ms&#96;);

// Scenario C: N+1 query detection via dbQueryCount &gt; 20 without any waterfall UI
const logN1 = await runWithRequestTimings({ requestId: 'req_n1_003', route: '/api/v1/notes' }, async () =&gt; {
  const t0 = performance.now();
  await timed('db.notes', async () =&gt; { recordDbQuery(); await sleep(3); });
  for (let i = 0; i &lt; 25; i++) recordDbQuery();
  await sleep(6);
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario C (N+1 query counter): dbQueryCount=&#36;{logN1.dbQueryCount} nPlusOneWarning=&#36;{logN1.nPlusOneWarning}&#96;);

// Scenario D: Parallel fan-out limit (sum of timings exceeds wall time -&gt; parallelOverlapDetected=true)
const logParallel = await runWithRequestTimings({ requestId: 'req_par_004', route: '/api/v1/dashboard' }, async () =&gt; {
  const t0 = performance.now();
  await Promise.all([
    timed('count.notes', () =&gt; sleep(25)),
    timed('count.posts', () =&gt; sleep(25)),
    timed('count.messages', () =&gt; sleep(25)),
  ]);
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario D (Parallel limit): total=&#36;{logParallel.ms}ms sumTimings=&#36;{Math.round((logParallel.timings ?? []).reduce((a, b) =&gt; a + b.ms, 0) * 10) / 10}ms parallelOverlapDetected=&#36;{logParallel.parallelOverlapDetected}&#96;);

// Byte cost comparison: Poor Man's Tracing addition vs Task 1's measured 6-span OTLP trace (2492B)
const task1SampleOtlpTrace = {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spans: [
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000001', parentSpanId: '', name: 'GET /api/v1/notes', kind: 1, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108803912000000', attributes: [{ key: 'http.method', value: { stringValue: 'GET' } }, { key: 'http.route', value: { stringValue: '/api/v1/notes' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000002', parentSpanId: '0020000000000001', name: 'auth.verifyJwt', kind: 0, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108800004000000', attributes: [{ key: 'auth.scheme', value: { stringValue: 'bearer' } }, { key: 'user.role', value: { stringValue: 'student' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000003', parentSpanId: '0020000000000001', name: 'prisma:query Note.findMany', kind: 2, startTimeUnixNano: '1756108800004000000', endTimeUnixNano: '1756108800016000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, title, content FROM "Note" WHERE "courseId" = $1 ORDER BY "createdAt" DESC LIMIT 20' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000004', parentSpanId: '0020000000000001', name: 'prisma:query User.findMany', kind: 2, startTimeUnixNano: '1756108800016000000', endTimeUnixNano: '1756108800024000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, name FROM "User" WHERE id = ANY($1)' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000005', parentSpanId: '0020000000000001', name: 'embed.generate', kind: 0, startTimeUnixNano: '1756108800024000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'embed.chars', value: { intValue: 4210 } }, { key: 'embed.model', value: { stringValue: 'text-embedding-3-small' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000006', parentSpanId: '0020000000000005', name: 'POST modelapi.vn', kind: 2, startTimeUnixNano: '1756108800025000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'net.peer.name', value: { stringValue: 'modelapi.vn' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
  ],
};
const task1Vol = estimateTraceVolume(task1SampleOtlpTrace, 50, [1]);
const baseLogOnly = {
  ts: logLongBar.ts,
  level: logLongBar.level,
  msg: logLongBar.msg,
  route: logLongBar.route,
  status: logLongBar.status,
  ms: logLongBar.ms,
  requestId: logLongBar.requestId,
};
const addedBytes = Buffer.byteLength(JSON.stringify(logLongBar), 'utf8') - Buffer.byteLength(JSON.stringify(baseLogOnly), 'utf8');
const timingsOnlyBytes = Buffer.byteLength(JSON.stringify({ timings: logLongBar.timings ?? [] }), 'utf8');
const vsFullTraceRatio = Math.round((task1Vol.bytesPerTrace / Math.max(1, addedBytes)) * 10) / 10;
const vsTimingsOnlyRatio = Math.round((task1Vol.bytesPerTrace / Math.max(1, timingsOnlyBytes)) * 10) / 10;
console.log(&#96;&#92;nByte overhead: timings array alone = +&#36;{timingsOnlyBytes} bytes (~&#36;{vsTimingsOnlyRatio}x smaller); full diagnostic fields = +&#36;{addedBytes} bytes (~&#36;{vsFullTraceRatio}x smaller than Task 1's &#36;{task1Vol.bytesPerTrace}B OTLP trace)&#96;);

// Decision rule across 4 real scenarios
const scenarios = [
  {
    name: '1. LabFlow single-service CRUD monolith',
    profile: { ownServicesOnPath: 1, isStandaloneCron: false, hasOutboundServiceHops: false, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'POOR_MANS_TRACING',
  },
  {
    name: '2. Nightly DB cleanup cron (no outbound service hops)',
    profile: { ownServicesOnPath: 1, isStandaloneCron: true, hasOutboundServiceHops: false, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'LOGS_AND_METRICS_ONLY',
  },
  {
    name: '3. LabFlow backend -&gt; labflow_tts container (2 own services)',
    profile: { ownServicesOnPath: 2, isStandaloneCron: false, hasOutboundServiceHops: true, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'FULL_OTEL_TRACING',
  },
  {
    name: '4. Disputed LLM gateway latency + failing async workers',
    profile: { ownServicesOnPath: 1, isStandaloneCron: false, hasOutboundServiceHops: true, vendorLatencyDispute: true, asyncQueueTraceGap: true },
    expected: 'FULL_OTEL_TRACING',
  },
];

let decisionsOk = 0;
console.log('&#92;nTracing strategy decisions:');
for (const sc of scenarios) {
  const res = decideTracingStrategy(sc.profile);
  const ok = res.strategy === sc.expected;
  if (ok) decisionsOk += 1;
  console.log(&#96;  &#36;{sc.name} -&gt; &#36;{res.strategy} (expected &#36;{sc.expected}) | &#36;{res.reason}&#96;);
}

const poorMansOk =
  Array.isArray(logLongBar.timings) &amp;&amp;
  logLongBar.timings.length === 4 &amp;&amp;
  logLongBar.timings.find((t) =&gt; t.name === 'embed')?.ms &gt;= 35 &amp;&amp;
  typeof logGap.unaccountedMs === 'number' &amp;&amp;
  logGap.unaccountedMs &gt;= 20 &amp;&amp;
  logN1.dbQueryCount === 26 &amp;&amp;
  logN1.nPlusOneWarning === true &amp;&amp;
  logParallel.parallelOverlapDetected === true &amp;&amp;
  addedBytes &gt; 40 &amp;&amp;
  addedBytes &lt; 260;

const pass = poorMansOk &amp;&amp; decisionsOk === 4;
console.log(&#96;&#92;nTASK 5 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/06-triage-and-audit.mjs
// Task 6A Runner (DO NOT EDIT) — Audits chan-doan-trace.md (8 diagnostic &amp; architecture entries)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const md = fs.readFileSync(path.join(__dirname, 'chan-doan-trace.md'), 'utf8');

console.log('=== TASK 6A: CHAPTER 6 DIAGNOSTICS WORKSHEET AUDIT ===');

const entries = new Map();
for (const line of md.split('&#92;n')) {
  const m = line.match(/^([A-Z0-9_]+):&#92;s*(.+)$/);
  if (m) entries.set(m[1], m[2].trim());
}

const checks = [
  {
    key: 'SELF_TIME_BUG',
    test: (v) =&gt; /(union|merge|overlap|gộp|hợp|giao|song song|parallel)/i.test(v) &amp;&amp; /(âm|negative|trừ|subtract)/i.test(v),
    hint: 'mention negative self-time on parallel children and merging/union of child intervals',
  },
  {
    key: 'ESM_IMPORT_ORDER',
    test: (v) =&gt; /--import/.test(v) &amp;&amp; /(hoist|cẩu|nạp trước|before|preload)/i.test(v),
    hint: 'mention ESM import hoisting and node --import',
  },
  {
    key: 'PII_TRAP_SPAN',
    test: (v) =&gt; /db&#92;.statement/i.test(v) &amp;&amp; /(enhancedDatabaseReporting|processor|sanitiz|xoá|che|scrub)/i.test(v),
    hint: 'mention db.statement and enhancedDatabaseReporting: false or sanitizing span processor',
  },
  {
    key: 'HEAD_SAMPLING_95',
    test: (v) =&gt; /299/.test(v) &amp;&amp; /(tail|đuôi|100%|lỗi|error)/i.test(v),
    hint: 'mention 299 occurrences at 1% head sampling and tail sampling keeping 100% errors',
  },
  {
    key: 'TAIL_COLLECTOR_SPLIT',
    test: (v) =&gt; /(traceID|traceId|trace_id)/i.test(v) &amp;&amp; /(loadbalanc|cân bằng tải|định tuyến|rout|mồ côi|orphan|thủng lỗ|split)/i.test(v),
    hint: 'mention broken/orphan traces on round-robin collectors and loadbalancing routing_key: traceID',
  },
  {
    key: 'WATERFALL_GAP_DIAGNOSIS',
    test: (v) =&gt; /(CPU|event loop|vòng lặp)/i.test(v) &amp;&amp; /(pool|bể|native|sharp|ffmpeg)/i.test(v),
    hint: 'mention JS CPU (cross-check event loop lag p99), connection pool wait, or uninstrumented native module',
  },
  {
    key: 'SINGLE_TRACE_TRAP',
    test: (v) =&gt; /(p99|phân bố|distribution|metric|chỉ số)/i.test(v) &amp;&amp; /(một mẫu|1 mẫu|single|anecdot|giai thoại|trước|before)/i.test(v),
    hint: 'mention single trace is 1 sample and verifying p99 distribution before/after with metrics',
  },
  {
    key: 'LABFLOW_TRIGGER',
    test: (v) =&gt; /(dịch vụ thứ hai|2 dịch vụ|second service|two services|tts|multi-service)/i.test(v) &amp;&amp; /(OTel|OpenTelemetry|trace)/i.test(v),
    hint: 'mention a second self-owned service (e.g. labflow_tts) entering the request path triggers OpenTelemetry',
  },
];

let passed = 0;
for (const c of checks) {
  const val = entries.get(c.key) ?? '';
  const ok = val.length &gt;= 20 &amp;&amp; !/^TODO&#92;b/i.test(val) &amp;&amp; c.test(val);
  if (ok) passed += 1;
  console.log(&#96;  [&#36;{ok ? 'OK' : 'FAIL'}] &#36;{c.key}&#36;{ok ? '' : &#96; -&gt; needs: &#36;{c.hint}&#96;}&#96;);
}

const pass = passed === checks.length;
console.log(&#96;&#92;nWorksheet score: &#36;{passed}/&#36;{checks.length}&#96;);
console.log(&#96;TASK 6A AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/serve-trace-demo.mjs
// Task 6B Live 2-Service HTTP Demo (DO NOT EDIT)
// Starts TWO real local HTTP servers on 127.0.0.1:19546 (labflow_backend)
// and 127.0.0.1:19547 (labflow_tts), fires real HTTP requests, and prints:
//   1. Single-service Poor Man's Tracing JSON log line (/api/v1/notes)
//   2. Multi-service W3C traceparent waterfall across both services (/api/v1/notes/read-aloud)
// Auto-closes cleanly in &lt; 2 seconds (or pass --serve to keep open for 15s for manual curl).
import http from 'node:http';
import {
  MiniTracer,
  SPAN_KINDS,
  TailSamplingCollector,
  renderWaterfall,
  runWithRequestTimings,
  timed,
  recordDbQuery,
  buildCompletionLogLine,
  parseTraceparent,
  buildTraceparent,
  sanitizeSpanAttributes,
} from './lib/tracing-kit.mjs';

const BACKEND_PORT = 19546;
const TTS_PORT = 19547;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const serveMode = process.argv.includes('--serve');

const sharedCollector = new TailSamplingCollector({ latencyThresholdMs: 50, baselineRatio: 1.0, numTraces: 1000 });
const backendTracer = new MiniTracer('labflow-backend');
const ttsTracer = new MiniTracer('labflow-tts');
const sdkConfig = { instrumentations: { prisma: { enhancedDatabaseReporting: false } } };

// Service 2: labflow_tts (127.0.0.1:19547) — parses W3C traceparent from labflow_backend!
const ttsServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/tts/synthesize') {
    const remote = parseTraceparent(req.headers['traceparent']);
    let body = '';
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body || '{}');

    const result = await ttsTracer.startActiveSpan(
      'tts:POST /tts/synthesize',
      {
        kind: SPAN_KINDS.SERVER,
        traceId: remote?.traceId,
        parentSpanId: remote?.parentSpanId ?? null,
        attributes: { 'tts.chars': String(payload.text ?? '').length },
      },
      async () =&gt; {
        await ttsTracer.startActiveSpan('tts.piper_infer', { kind: SPAN_KINDS.INTERNAL }, () =&gt; sleep(35));
        return { audioBytes: 18432, voice: 'vi_VN-vais1000' };
      },
    );

    for (const s of ttsTracer.spans.splice(0)) sharedCollector.ingest(s);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, ...result, traceId: remote?.traceId ?? null }));
    return;
  }
  res.writeHead(404).end('not found');
});

// Service 1: labflow_backend (127.0.0.1:19546)
const backendServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/api/v1/notes') {
    // Single-service route -&gt; Poor Man's Tracing (no OTel needed)
    const { notes, logLine } = await runWithRequestTimings({ requestId: 'req_live_001', route: '/api/v1/notes' }, async () =&gt; {
      const t0 = performance.now();
      await timed('auth', () =&gt; sleep(3));
      const rows = await timed('db.notes', async () =&gt; {
        recordDbQuery();
        await sleep(10);
        return [{ id: 'n_1', title: 'Chapter 6 Tracing Lab' }];
      });
      await timed('serialise', () =&gt; sleep(2));
      return { notes: rows, logLine: buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 }) };
    });
    console.log('[labflow_backend single-service log]', JSON.stringify(logLine));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, notes, poorMansTimings: logLine.timings }));
    return;
  }

  if (req.method === 'POST' &amp;&amp; req.url === '/api/v1/notes/read-aloud') {
    // 2-service route -&gt; Full distributed trace via W3C traceparent!
    let ttsData = null;
    await backendTracer.startActiveSpan(
      'backend:POST /api/v1/notes/read-aloud',
      { kind: SPAN_KINDS.SERVER, attributes: { 'http.route': '/api/v1/notes/read-aloud' } },
      async (root) =&gt; {
        await backendTracer.startActiveSpan(
          'prisma:query Note.findUnique',
          {
            kind: SPAN_KINDS.CLIENT,
            attributes: sanitizeSpanAttributes(
              { 'db.system': 'postgresql', 'db.statement': "SELECT id, text FROM &#92;"Note&#92;" WHERE email = 'cuong@fptu.edu.vn'" },
              sdkConfig,
            ),
          },
          () =&gt; sleep(8),
        );

        await backendTracer.startActiveSpan(
          'HTTP POST labflow_tts/tts/synthesize',
          { kind: SPAN_KINDS.CLIENT, attributes: { 'net.peer.name': '127.0.0.1:19547' } },
          async (clientSpan) =&gt; {
            const tp = buildTraceparent(clientSpan.traceId, clientSpan.spanId, true);
            const r = await fetch(&#96;http://127.0.0.1:&#36;{TTS_PORT}/tts/synthesize&#96;, {
              method: 'POST',
              headers: { 'content-type': 'application/json', traceparent: tp },
              body: JSON.stringify({ text: 'Xin chao LabFlow tracing' }),
            });
            ttsData = await r.json();
          },
        );
        root.setAttribute('http.status_code', 200);
      },
    );

    const exportedSpans = backendTracer.spans.splice(0);
    for (const s of exportedSpans) sharedCollector.ingest(s);
    const traceId = exportedSpans[0]?.traceId ?? null;
    res.writeHead(200, { 'content-type': 'application/json', 'x-trace-id': traceId ?? '' });
    res.end(JSON.stringify({ ok: true, traceId, tts: ttsData }));
    return;
  }

  res.writeHead(404).end('not found');
});

await new Promise((resolve) =&gt; ttsServer.listen(TTS_PORT, '127.0.0.1', resolve));
await new Promise((resolve) =&gt; backendServer.listen(BACKEND_PORT, '127.0.0.1', resolve));

console.log(&#96;=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :&#36;{BACKEND_PORT} -&gt; tts :&#36;{TTS_PORT}) ===&#96;);

if (serveMode) {
  console.log(&#96;Serving for 15s. Try: curl http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes&#96;);
  console.log(&#96;And:                  curl -X POST http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes/read-aloud&#96;);
  setTimeout(() =&gt; {
    backendServer.close();
    ttsServer.close();
  }, 15000).unref();
} else {
  // Self-contained live verification (runs real HTTP over 127.0.0.1 then shuts down cleanly)
  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes&#96;);
  const d1 = await r1.json();
  console.log(&#96;HTTP 1 GET /api/v1/notes -&gt; status=&#36;{r1.status} timingsCount=&#36;{d1.poorMansTimings?.length ?? 0}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes/read-aloud&#96;, { method: 'POST' });
  const d2 = await r2.json();
  console.log(&#96;HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=&#36;{r2.status} traceId=&#36;{d2.traceId} ttsTraceIdMatch=&#36;{d2.traceId === d2.tts?.traceId}&#96;);

  const evalSummary = sharedCollector.evaluateAll();
  const kept = sharedCollector.keptTraces[0];
  const servicesSeen = new Set((kept?.spans ?? []).map((s) =&gt; s.serviceName));
  const rawExport = JSON.stringify(kept?.spans ?? []);
  const piiClean = !rawExport.includes('cuong@fptu.edu.vn');

  if (kept) {
    console.log('&#92;nLive 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):');
    console.log(renderWaterfall(kept.spans, 30));
  }
  console.log(&#96;&#92;nTail collector kept=&#36;{evalSummary.kept} spansInTrace=&#36;{kept?.spans?.length ?? 0} services=[&#36;{[...servicesSeen].sort().join(', ')}] piiClean=&#36;{piiClean}&#96;);

  backendServer.close();
  ttsServer.close();

  const pass =
    r1.status === 200 &amp;&amp;
    (d1.poorMansTimings?.length ?? 0) === 3 &amp;&amp;
    r2.status === 200 &amp;&amp;
    d2.traceId === d2.tts?.traceId &amp;&amp;
    (kept?.spans?.length ?? 0) === 5 &amp;&amp;
    servicesSeen.size === 2 &amp;&amp;
    piiClean;
  console.log(&#96;TASK 6B AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  process.exit(pass ? 0 : 1);
}
EOF</code></pre>
<p>Change into <code>obs-lab-6/</code> before starting Task 1:</p>
<pre><code class="language-bash">cd obs-lab-6</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Build a parent-linked span tree, fix negative parallel self-time, and measure OTLP byte cost</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Lesson 6.1</a>):</strong> Correlated logs give you a flat list ordered by timestamp; only <code>parentSpanId</code> turns that list into a tree showing causation and nesting. And because a parent span&#39;s wall duration includes all its children, naively subtracting <code>sum(children)</code> goes negative the moment children run in parallel — you must subtract the <em>merged union</em> of child intervals.</p>
<ol>
  <li>First, run the broken starter script to witness every failure (6 separate <code>traceId</code>s, broken parent chain, un-ended span on throw, and <code>selfTime=-3900ms</code>):
    <pre><code class="language-bash">node 01-span-tree-and-cost.mjs</code></pre>
    <div class="out">=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===
Request spans=6 uniqueTraceIds=6 nestingOk=true
Parent chain: root(null) -&gt; embed.generate(BROKEN) -&gt; POST modelapi.vn(BROKEN)
5 span kinds present: CLIENT, CONSUMER, INTERNAL, PRODUCER, SERVER (count=5)
Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=true
Span ended cleanly on throw (finally): ok=false
Parallel 5x1000ms under 1100ms parent -&gt; selfTime=-3900ms (expected 90ms; naive bug gives -3900ms)
Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=1ms (expected 1ms)

OTLP 6-span trace: 2492 bytes (0 bytes/span) = 0x a 157B log line
Measured gzip compression ratio (batch of 50 traces): 1x
rate       traces/day      raw GB/day    gzip GB/day
100.0%             0          0.00          0.00
 10.0%             0          0.00          0.00
  1.0%             0          0.00          0.00
  0.1%             0          0.00          0.00

TASK 1 AUDIT : FAIL</div>
  </li>
  <li>Open <code>lib/tracing-kit.mjs</code> and fix three functions in the Task 1 section:
    <ul>
      <li><code>MiniTracer.startActiveSpan()</code>: inherit <code>traceId</code> and <code>parentSpanId</code> from the currently active span in <code>AsyncLocalStorage</code> (unless explicitly overridden in <code>options</code>, so async <code>CONSUMER</code> spans can pass <code>links</code> with <code>parentSpanId: null</code>); run <code>fn(span)</code> inside the new active context; guarantee <code>span.end()</code> always runs even when <code>fn</code> throws (recording exception and <code>ERROR</code> status if not already recorded).</li>
      <li><code>computeSelfTimeMs(span, allSpans)</code>: compute how much wall time of <code>span</code> is NOT covered by any direct child — handling parallel overlapping children without ever double-subtracting or returning a negative number.</li>
      <li><code>estimateTraceVolume(otlpTraceObject, rps, sampleRates)</code>: measure <code>bytesPerSpan</code>, ratio against a <code>157 B</code> LabFlow log line, real <code>gzipSync</code> compression ratio on a batch of 50 traces with distinct IDs and timestamps, and daily <code>tracesPerDay</code>, <code>rawGbPerDay</code>, and <code>gzipGbPerDay</code> at <code>rps * 86400</code> requests/day using binary gigabytes (<code>GB = bytes / 1024^3</code>, matching Lesson 6.1; decimal <code>1e9</code> would give <code>10.77 GB</code> instead of <code>10.03 GB</code>).</li>
    </ul>
  </li>
  <li>Re-run <code>node 01-span-tree-and-cost.mjs</code>. Note which numbers match exactly vs approximately: <code>2492 bytes</code>, <code>415 bytes/span</code>, <code>15.9x</code>, <code>4320000</code> traces/day, and <code>10.03</code> raw GB/day (binary <code>1024^3</code>) are exact for this fixture, while the gzip ratio (<code>~18.6x</code> in the reference batch; audit requires <code>&gt;= 8x</code>) and <code>gzip GB/day</code> column depend on how you vary IDs/timestamps across the 50 traces. <em>Why do these numbers differ from Lesson 6.1&#39;s <code>2796 B / 466 B/span / 17.8x / 12.8x / 11.25 GB</code>?</em> Lesson 6.1 serialized a fuller OTLP envelope with extra resource/scope attributes and applied Lesson 2.5&#39;s empirical <code>12.8x</code> mixed-traffic gzip factor, whereas this lab&#39;s leaner 6-span fixture is <code>2492 B</code> and compresses tighter on a single-route batch:
    <div class="out">=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===
Request spans=6 uniqueTraceIds=1 nestingOk=true
Parent chain: root(null) -&gt; embed.generate(ok) -&gt; POST modelapi.vn(ok)
5 span kinds present: CLIENT, CONSUMER, INTERNAL, PRODUCER, SERVER (count=5)
Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=true
Span ended cleanly on throw (finally): ok=true
Parallel 5x1000ms under 1100ms parent -&gt; selfTime=90ms (expected 90ms; naive bug gives -3900ms)
Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=1ms (expected 1ms)

OTLP 6-span trace: 2492 bytes (415 bytes/span) = 15.9x a 157B log line
Measured gzip compression ratio (batch of 50 traces): 18.6x
rate       traces/day      raw GB/day    gzip GB/day
100.0%       4320000         10.03          0.54
 10.0%        432000          1.00          0.05
  1.0%         43200          0.10          0.01
  0.1%          4320          0.01          0.00

TASK 1 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Done when:</strong> <code>01-span-tree-and-cost.mjs</code> prints <code>uniqueTraceIds=1</code>, <code>nestingOk=true</code>, all 5 span kinds + queue <code>links</code> valid, <code>selfTime=90ms</code> on the 5×1000 ms parallel test, <code>selfTime=1ms</code> on <code>embed.generate</code>, and <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Task 2 (Bug-Fixing Incident) — Fix ESM --import load order, filter noisy probes, bound BatchSpanProcessor, and plug the db.statement PII leak</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">Lesson 6.2</a>):</strong> OpenTelemetry auto-instrumentation patches Node modules at load time. Because ESM resolves and links static <code>import</code> declarations across the module graph before executing module bodies, placing <code>import &#39;./tracing.js&#39;</code> alongside app imports leaves Express/HTTP/Prisma loaded unpatched — silently emitting zero auto spans. Worse, raw SQL in <code>db.statement</code> bypasses your logger&#39;s redactor and leaks user PII into your trace store.</p>
<p class="note-ct"><strong>Simplified model note:</strong> in this zero-install lab, <code>lib/fake-io.mjs</code> models load-time patching by reading <code>globalThis.__LABFLOW_IO_HOOK__</code> at module evaluation time. In real Node.js ESM with OpenTelemetry, <code>--import</code> alone is not enough — because static ESM bindings are immutable, you must also register an ESM module loader hook via <code>node:module</code> <code>register()</code> (for example <code>import-in-the-middle/hook.mjs</code> or <code>--import @opentelemetry/auto-instrumentations-node/register</code>).</p>
<p>In a real Node.js project with OpenTelemetry packages installed, your startup file follows this pattern (illustrative syntax only — not executed directly in this zero-install lab):</p>
<pre><code class="language-typescript">// Reference syntax for real @opentelemetry/sdk-node (illustrative only — not run in this zero-install lab)
// Start with: node --import ./dist/tracing.js dist/index.js (plus ESM loader register() when using ESM)
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    'service.name': 'labflow-backend',
    'service.version': process.env.APP_VERSION ?? '1.6.0',
    'deployment.environment': process.env.NODE_ENV ?? 'production',
  }),
  // Omit url so OTLPTraceExporter auto-reads OTEL_EXPORTER_OTLP_TRACES_ENDPOINT
  // or appends /v1/traces to OTEL_EXPORTER_OTLP_ENDPOINT.
  // (Passing base OTEL_EXPORTER_OTLP_ENDPOINT directly to url would POST to the wrong path!)
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [getNodeAutoInstrumentations({
    '@opentelemetry/instrumentation-http': {
      ignoreIncomingRequestHook: (req) =&gt;
        ['/health', '/health/live', '/health/ready', '/metrics'].includes((req.url ?? '').split('?')[0]),
    },
    '@opentelemetry/instrumentation-fs': { enabled: false },
  })],
});
sdk.start();</code></pre>
<ol>
  <li>First, fix <code>configs/otel-sdk-config.json</code>:
    <ul>
      <li>Add <code>"/health"</code>, <code>"/health/live"</code>, <code>"/health/ready"</code>, and <code>"/metrics"</code> to <code>ignoreIncomingRoutes</code>.</li>
      <li>Set <code>instrumentations.fs.enabled</code> to <code>false</code> (filesystem spans are noisy and outnumber everything else).</li>
      <li>Set <code>instrumentations.prisma.enhancedDatabaseReporting</code> to <code>false</code>.</li>
    </ul>
  </li>
  <li>In <code>preload-tracer.mjs</code>, register <code>globalThis.__LABFLOW_IO_HOOK__</code> with <code>wrapHttp(rawFn)</code> and <code>wrapDb(rawFn)</code> so outbound HTTP and DB calls automatically create <code>CLIENT</code> spans on <code>globalThis.__LABFLOW_AUTO_TRACER__</code> when present (passing through to <code>rawFn</code> if no tracer is attached).</li>
  <li>In <code>lib/tracing-kit.mjs</code>, complete the three Task 2 components:
    <ul>
      <li><code>shouldIgnoreIncomingRequest(url, sdkConfig)</code>: ignore configured probe/metrics paths even when query parameters are attached (e.g., <code>/health/ready?probe=1</code>).</li>
      <li><code>sanitizeSpanAttributes(attributes, sdkConfig)</code>: scrub quoted SQL literals, email addresses, and long digit strings inside <code>db.statement</code> so raw student PII never leaves the process.</li>
      <li><code>BatchSpanProcessor.onEnd(span)</code>: enforce <code>maxQueueSize</code> by dropping overflow spans while incrementing <code>droppedSpans</code> (visibility instead of silent loss), and sanitize attributes before enqueueing.</li>
    </ul>
  </li>
  <li>Now prove the ESM hoisting bug with your own eyes! Run WITHOUT <code>--import</code> first — notice everything else passes, yet <code>ioAutoInstrumented=false</code> and <code>autoClientSpans=0</code>:
    <pre><code class="language-bash">node 02-otel-setup-and-pii.mjs</code></pre>
    <div class="out">=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===
Preload ran=false ioAutoInstrumented=false autoClientSpans=0
  -&gt; HINT: Without &#96;node --import ./preload-tracer.mjs&#96;, ESM loads lib/fake-io.mjs BEFORE your hook exists!
SDK config: ignoreProbes=true fsDisabled=true enhancedDbReportingOff=true ignoreFnOk=true
Manual span (recordException + ERROR + ended in finally): ok=true
BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=5 dropped=3 batches=3
PII trap check (db.statement): sanitizedStatement="SELECT id, email FROM "User" WHERE email = '?' AND phone = '?'" leakedInExport=false

TASK 2 AUDIT : FAIL</div>
  </li>
  <li>Now run WITH Node&#39;s preload phase (<code>--import</code>) so <code>preload-tracer.mjs</code> executes BEFORE ESM loads <code>lib/fake-io.mjs</code>:
    <pre><code class="language-bash">node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code></pre>
    <div class="out">=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===
Preload ran=true ioAutoInstrumented=true autoClientSpans=2
SDK config: ignoreProbes=true fsDisabled=true enhancedDbReportingOff=true ignoreFnOk=true
Manual span (recordException + ERROR + ended in finally): ok=true
BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=5 dropped=3 batches=3
PII trap check (db.statement): sanitizedStatement="SELECT id, email FROM "User" WHERE email = '?' AND phone = '?'" leakedInExport=false

TASK 2 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Done when:</strong> running without <code>--import</code> shows <code>autoClientSpans=0</code> (FAIL), and running with <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> prints <code>ioAutoInstrumented=true autoClientSpans=2</code>, <code>exported=5 dropped=3 batches=3</code>, <code>leakedInExport=false</code>, and <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Task 3 — Sampling math, deterministic ParentBased + TailSamplingCollector, split-collector routing bug, and the quantization trap</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Lesson 6.3</a>):</strong> Picking a head-sampling percentage to hit a storage budget throws away the exact rare failures you actually need to debug. Tail sampling keeps 100% of errors and 100% of slow requests plus a 1% baseline — but ONLY if every span of a trace lands on the same collector instance. And never derive error-rate metrics from sampled traces!</p>
<ol>
  <li>Run the starter script to inspect the broken outputs (roughly a quarter of the 400 traces have <code>splitDecisions</code> — the exact count and starter quantization percentage change on every run because starter uses <code>Math.random()</code> — plus zero errors kept and a broken single-tier YAML):
    <pre><code class="language-bash">node 03-sampling-math-and-tail.mjs</code></pre>
    <div class="out">=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===
Daily traffic at 50 rps: 4.32M requests/day
errorRate   errors/day   @10% kept    @1% kept  @0.1% kept
  5.000%       216000           0           0           0
  1.000%        43200           0           0           0
  0.100%         4320           0           0           0
  0.010%          432           0           0           0
  0.001%           43           0           0           0
Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;0, 1%-&gt;0, 0.1%-&gt;0
Head sampling (400 multi-hop traces @10%): kept=36/400 splitDecisions=99 parentOverrideOk=false
Tail sampling (1000 traces -&gt; 2 collectors): kept=0 (errors=0/10, slow=0/10, baseline=0) dropped=2000 orphanTraces=0
configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=false
Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=44/60 (73.3%), maxEstimated=100 (step=100)

TASK 3 AUDIT : FAIL</div>
  </li>
  <li>In <code>lib/tracing-kit.mjs</code>, implement all Task 3 functions:
    <ul>
      <li><code>errorsNeededFor95PctCapture(sampleRate)</code>: compute the smallest integer number of occurrences needed for at least a 95% probability of capturing one trace under head-sampling rate <code>sampleRate</code>.</li>
      <li><code>computeHeadSamplingTable(rps, errorRates, sampleRates)</code>: compute daily errors and expected captured traces per sample rate (rounded to 2 decimals) at <code>rps * 86400</code> requests/day.</li>
      <li><code>traceIdRatioSample(traceId, ratio)</code>: hash <code>traceId</code> deterministically using <strong>SHA-256, first 4 bytes via <code>readUInt32BE(0) / 2**32</code></strong> (this exact convention reproduces the reference output below; any uniform 32-bit hash still satisfies the audit ranges).</li>
      <li><code>parentBasedSample({ traceId, parentSampled, ratio })</code>: always honor an explicit boolean parent decision; otherwise decide at root with <code>traceIdRatioSample</code>.</li>
      <li><code>routeSpanToCollector(span, numCollectors)</code>: replace round-robin with consistent hashing on <code>span.traceId</code> so all spans of one trace hit the exact same collector (eliminating broken one-span orphan traces).</li>
      <li><code>TailSamplingCollector.evaluateAll()</code>: compute each buffered trace&#39;s total duration and keep it if it has any <code>ERROR</code> span, meets the latency threshold, or passes the deterministic baseline ratio; otherwise count it as dropped.</li>
    </ul>
  </li>
  <li>Fix <code>configs/otel-collector.yaml</code> as a <strong>two-tier collector architecture</strong> separated by <code>---</code>:
    <ul>
      <li><strong>Tier 1 (Gateway Collector):</strong> receives OTLP HTTP on <code>:4318</code> and wires <code>exporters: [loadbalancing]</code> (with <code>routing_key: traceID</code> pointing to <code>otel-collector-1:4317</code> and <code>otel-collector-2:4317</code>) — no <code>tail_sampling</code> here.</li>
      <li><strong>Tier 2 (Tail-Sampling Collectors):</strong> receives OTLP gRPC on <code>:4317</code>, runs <code>processors: [tail_sampling, batch]</code> (<code>decision_wait: 10s</code>, <code>num_traces: 50000</code>, three policies keeping errors, slow traces &gt;= 1000 ms, and 1% baseline), and wires <code>exporters: [otlp/tempo]</code>.</li>
      <li><em>Why must these be two separate tiers?</em> A single collector instance cannot both re-route spans by <code>traceID</code> and run <code>tail_sampling</code>: Tier 1 is stateless and routes all spans of one trace to the same Tier 2 replica BEFORE buffering, while Tier 2 is stateful and holds complete traces for 10 seconds before deciding keep vs drop (see Hint 2 for the YAML <code>policies:</code> skeleton).</li>
    </ul>
  </li>
  <li>Re-run <code>node 03-sampling-math-and-tail.mjs</code>. Note the final line proving the Lesson 6.3 trap: 15 real errors/min under 1% head sampling reads <code>0</code> errors on <strong>50 out of 60 minutes (83.3%)</strong> in the reference run (statistically ~86% expected) and jumps in steps of <code>100</code>!
    <div class="out">=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===
Daily traffic at 50 rps: 4.32M requests/day
errorRate   errors/day   @10% kept    @1% kept  @0.1% kept
  5.000%       216000       21600        2160         216
  1.000%        43200        4320         432        43.2
  0.100%         4320         432        43.2        4.32
  0.010%          432        43.2        4.32        0.43
  0.001%           43         4.3        0.43        0.04
Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995
Head sampling (400 multi-hop traces @10%): kept=38/400 splitDecisions=0 parentOverrideOk=true
Tail sampling (1000 traces -&gt; 2 collectors): kept=27 (errors=10/10, slow=10/10, baseline=7) dropped=973 orphanTraces=0
configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=true
Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=50/60 (83.3%), maxEstimated=100 (step=100)

TASK 3 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Done when:</strong> <code>03-sampling-math-and-tail.mjs</code> prints <code>10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995</code>, <code>splitDecisions=0</code>, <code>errors=10/10, slow=10/10</code>, <code>baseline</code> in <code>2..25</code> (the reference SHA-256 <code>readUInt32BE(0) / 2**32</code> run gives <code>kept=27, baseline=7, dropped=973</code>), <code>orphanTraces=0</code>, <code>configs/otel-collector.yaml audit ... ok=true</code>, <code>zeroReadingMinutes &gt;= 35/60</code>, and <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Task 4 (Bug-Fixing Incident) — Read and classify all five waterfall shapes, then fix the N+1 and sequential-ladder routes with p99 proof</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Lesson 6.4</a>):</strong> Most slow-request bugs have an unmistakable visual signature on a waterfall chart that logs and aggregate metrics hide — especially N+1 queries (where per-query p99 looks spotless at 8 ms!) and blank CPU/pool gaps. And remember the Lesson 6.4 trap: fixing one slow trace proves nothing until you confirm the whole p50/p99 <em>distribution</em> moved.</p>
<ol>
  <li>Run the starter script first to inspect all five captured waterfalls from <code>data/five-waterfalls.json</code> (notice how the unpatched <code>listNotesHandler</code> fires <strong>26 DB queries</strong> and <code>createPostHandler</code> runs sequentially in ~90 ms):
    <pre><code class="language-bash">node 04-waterfall-shapes-and-fix.mjs</code></pre>
    <div class="out">=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===

--- trace-01-notes-n1 (GET /api/v1/notes) ---
GET /api/v1/notes                |##############################|    220ms (self      4ms)
  prisma:query Note.findMany     |##............................|     12ms (self     12ms)
  prisma:query User.findUnique   |..#...........................|      8ms (self      8ms)
  prisma:query User.findUnique   |...#..........................|      8ms (self      8ms)
  prisma:query User.findUnique   |....#.........................|      8ms (self      8ms)
  prisma:query User.findUnique   |.....#........................|      8ms (self      8ms)
  ... (21 more spans)
  response.serialise             |.............................#|      4ms (self      4ms)
Classified: UNKNOWN (expected N_PLUS_ONE_STAIRCASE) | suspect=null | not implemented

--- trace-02-posts-ladder (POST /api/v1/posts) ---
POST /api/v1/posts               |##############################|   1240ms (self     38ms)
  upload.toR2                    |#########.....................|    380ms (self    380ms)
  image.generateThumbnail        |.........##########...........|    420ms (self    420ms)
  embed.generate                 |...................#########..|    390ms (self    390ms)
  prisma:query Post.create       |.............................#|     12ms (self     12ms)
Classified: UNKNOWN (expected SEQUENTIAL_LADDER) | suspect=null | not implemented

--- trace-03-feed-gap (GET /api/v1/feed) ---
GET /api/v1/feed                 |##############################|   2100ms (self   2058ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Post.findMany     |#.............................|     30ms (self     30ms)
  response.serialise             |.............................#|      8ms (self      8ms)
Classified: UNKNOWN (expected UNACCOUNTED_GAP) | suspect=null | not implemented

--- trace-04-notes-longbar (POST /api/v1/notes) ---
POST /api/v1/notes               |##############################|   3912ms (self      0ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Note.findMany     |#.............................|     12ms (self     12ms)
  embed.generate                 |##############################|   3890ms (self      1ms)
    POST modelapi.vn             |##############################|   3889ms (self   3889ms)
  response.serialise             |.............................#|      6ms (self      6ms)
Classified: UNKNOWN (expected LONG_BAR) | suspect=null | not implemented

--- trace-05-dashboard-fanout (GET /api/v1/dashboard) ---
GET /api/v1/dashboard            |##############################|   1185ms (self    -65ms)
  prisma:query Note.count        |#.............................|     18ms (self     18ms)
  prisma:query Post.count        |#.............................|     22ms (self     22ms)
  prisma:query Course.count      |#.............................|     19ms (self     19ms)
  prisma:query Message.count     |##############################|   1170ms (self   1170ms)
  prisma:query Media.count       |#.............................|     21ms (self     21ms)
Classified: UNKNOWN (expected FANOUT_STRAGGLER) | suspect=null | not implemented

--- trace-06-healthy-mixed (GET /api/v1/profile) ---
GET /api/v1/profile              |##############################|    120ms (self    -14ms)
  auth.verifyJwt                 |##............................|      6ms (self      6ms)
  prisma:query User.findUnique   |..##############..............|     55ms (self     55ms)
  redis:get user:prefs           |......##############..........|     55ms (self     55ms)
  response.serialise             |....................#####.....|     18ms (self     18ms)
Classified: UNKNOWN (expected UNKNOWN) | suspect=null | not implemented

Bug Fix 1 (listNotesHandler): rows=25 dbQueries=26 (broken=26, target&lt;=2) elapsed=66.1ms ok=false
Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=89.5ms max=91ms -&gt; fixed p50=89.8ms max=90.7ms ok=false

TASK 4 AUDIT : FAIL</div>
  </li>
  <li>In <code>lib/tracing-kit.mjs</code>, implement three Task 4 functions:
    <ul>
      <li><code>classifyWaterfall(spans)</code>: classify a trace into one of Lesson 6.4&#39;s five failure shapes (<code>&#39;N_PLUS_ONE_STAIRCASE&#39;</code>, <code>&#39;UNACCOUNTED_GAP&#39;</code>, <code>&#39;FANOUT_STRAGGLER&#39;</code>, <code>&#39;LONG_BAR&#39;</code>, <code>&#39;SEQUENTIAL_LADDER&#39;</code>) — OR return <code>&#39;UNKNOWN&#39;</code> when a trace matches none of them (tested by the unseen 6th control trace <code>trace-06-healthy-mixed</code>!).
        <em>Important order note:</em> the automated classifier checks specific signatures first (repetition → uncovered root gap → parallel fan-out straggler → single dominant leaf self-time → non-overlapping sequential ladder), which intentionally differs from Lesson 6.4&#39;s four-step <em>human visual reading order</em> (self-time → repetition → left edges → account for every ms). Why? In code, checking <code>LONG_BAR</code> before <code>FANOUT_STRAGGLER</code> would misclassify <code>trace-05</code> because <code>Message.count</code> alone takes 98.7% of root duration! Also, when checking parallel left edges for fan-out, measure the start-time spread across <strong>ALL direct children</strong> (not just any 3 children) — otherwise <code>trace-04</code>, whose first 3 children start at <code>0, 4, 16 ms</code> while its 4th child starts at <code>3906 ms</code>, would be misclassified as fan-out. (See Hint 2 if you want the exact threshold table.)</li>
      <li><code>listNotesHandler(db)</code>: eliminate the N+1 loop so all 25 notes are enriched with author names in at most <code>2</code> DB queries (instead of <code>26</code>).</li>
      <li><code>createPostHandler(services, post)</code>: keep dependent steps sequential (thumbnail needs the R2 upload key) while running independent work concurrently so the 10-run local distribution drops cleanly.</li>
    </ul>
  </li>
  <li>Re-run <code>node 04-waterfall-shapes-and-fix.mjs</code> (note: on 10 local runs, the runner reports <code>p50</code> and <code>max</code> — the 10-run maximum is a local stand-in for production p99, which needs hundreds of requests; exact ms values vary by CPU/OS scheduler, while the audit requires <code>dbQueries &lt;= 2</code>, <code>p50</code> dropping at least 22% [<code>&lt; 0.78x</code>], and 10-run <code>max</code> dropping at least 18% [<code>&lt; 0.82x</code>]; in practice you will typically see ~40% faster):
    <div class="out">=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===

--- trace-01-notes-n1 (GET /api/v1/notes) ---
GET /api/v1/notes                |##############################|    220ms (self      4ms)
  prisma:query Note.findMany     |##............................|     12ms (self     12ms)
  prisma:query User.findUnique   |..#...........................|      8ms (self      8ms)
  prisma:query User.findUnique   |...#..........................|      8ms (self      8ms)
  prisma:query User.findUnique   |....#.........................|      8ms (self      8ms)
  prisma:query User.findUnique   |.....#........................|      8ms (self      8ms)
  ... (21 more spans)
  response.serialise             |.............................#|      4ms (self      4ms)
Classified: N_PLUS_ONE_STAIRCASE (expected N_PLUS_ONE_STAIRCASE) | suspect=prisma:query User.findUnique | 25 repeated spans totaling 200ms/220ms (each ~8ms)

--- trace-02-posts-ladder (POST /api/v1/posts) ---
POST /api/v1/posts               |##############################|   1240ms (self     38ms)
  upload.toR2                    |#########.....................|    380ms (self    380ms)
  image.generateThumbnail        |.........##########...........|    420ms (self    420ms)
  embed.generate                 |...................#########..|    390ms (self    390ms)
  prisma:query Post.create       |.............................#|     12ms (self     12ms)
Classified: SEQUENTIAL_LADDER (expected SEQUENTIAL_LADDER) | suspect=upload.toR2 -&gt; image.generateThumbnail -&gt; embed.generate -&gt; prisma:query Post.create | 4 sequential non-overlapping children summing to 1202ms/1240ms

--- trace-03-feed-gap (GET /api/v1/feed) ---
GET /api/v1/feed                 |##############################|   2100ms (self   2058ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Post.findMany     |#.............................|     30ms (self     30ms)
  response.serialise             |.............................#|      8ms (self      8ms)
Classified: UNACCOUNTED_GAP (expected UNACCOUNTED_GAP) | suspect=GET /api/v1/feed | 2058ms/2100ms (98%) uncovered by any child span

--- trace-04-notes-longbar (POST /api/v1/notes) ---
POST /api/v1/notes               |##############################|   3912ms (self      0ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Note.findMany     |#.............................|     12ms (self     12ms)
  embed.generate                 |##############################|   3890ms (self      1ms)
    POST modelapi.vn             |##############################|   3889ms (self   3889ms)
  response.serialise             |.............................#|      6ms (self      6ms)
Classified: LONG_BAR (expected LONG_BAR) | suspect=POST modelapi.vn | single leaf self-time 3889ms/3912ms (99%)

--- trace-05-dashboard-fanout (GET /api/v1/dashboard) ---
GET /api/v1/dashboard            |##############################|   1185ms (self     15ms)
  prisma:query Note.count        |#.............................|     18ms (self     18ms)
  prisma:query Post.count        |#.............................|     22ms (self     22ms)
  prisma:query Course.count      |#.............................|     19ms (self     19ms)
  prisma:query Message.count     |##############################|   1170ms (self   1170ms)
  prisma:query Media.count       |#.............................|     21ms (self     21ms)
Classified: FANOUT_STRAGGLER (expected FANOUT_STRAGGLER) | suspect=prisma:query Message.count | 5 parallel spans (left spread 0ms); straggler 1170ms vs median 21ms

--- trace-06-healthy-mixed (GET /api/v1/profile) ---
GET /api/v1/profile              |##############################|    120ms (self     26ms)
  auth.verifyJwt                 |##............................|      6ms (self      6ms)
  prisma:query User.findUnique   |..##############..............|     55ms (self     55ms)
  redis:get user:prefs           |......##############..........|     55ms (self     55ms)
  response.serialise             |....................#####.....|     18ms (self     18ms)
Classified: UNKNOWN (expected UNKNOWN) | suspect=null | no shape rule matched

Bug Fix 1 (listNotesHandler): rows=25 dbQueries=2 (broken=26, target&lt;=2) elapsed=7.9ms ok=true
Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=88.9ms max=99.6ms -&gt; fixed p50=51.8ms max=52.4ms ok=true

TASK 4 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Done when:</strong> all 6 traces match their expected outputs (5 failure shapes + <code>trace-06-healthy-mixed</code> as <code>UNKNOWN</code>), <code>dbQueries &lt;= 2</code>, <code>createPostHandler</code> drops by at least 22% at p50 and 18% at 10-run max, and <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Task 5 — Build poor man&#39;s tracing (timed + dbQueryCount) and apply the honest OTel decision rule</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">Lesson 6.5</a>):</strong> On a single-service backend like LabFlow&#39;s core API on a 6 GB VPS, full OpenTelemetry adds SDK maintenance, silent instrumentation breakage on upgrades, collector RAM, and 10+ GB/day of raw trace data. Poor man&#39;s tracing reuses your <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">AsyncLocalStorage</a> context to attach a compact <code>timings</code> array + <code>dbQueryCount</code> onto the single completion log line — getting ~80% of the value at ~2% of the setup cost, while making its exact boundary (parallel overlap &amp; multi-service hops) explicit.</p>
<ol>
  <li>In <code>lib/tracing-kit.mjs</code>, complete three Task 5 functions:
    <ul>
      <li><code>timed(name, fn)</code>: time <code>fn()</code> with high-resolution monotonic time and always record <code>{ name, ms }</code> onto the active <code>AsyncLocalStorage</code> request context (even if <code>fn</code> throws).</li>
      <li><code>buildCompletionLogLine({ status, totalMs })</code>: build the single completion log line carrying <code>timings</code> and <code>dbQueryCount</code>, flagging parallel overlap when the sum of individual timings exceeds wall time, exposing uninstrumented gaps via subtraction (<code>unaccountedMs</code>) when not overlapping, and raising <code>nPlusOneWarning</code> when query count crosses an N+1 threshold.</li>
      <li><code>decideTracingStrategy(profile)</code>: encode Lesson 6.5&#39;s decision rule across <code>&#39;FULL_OTEL_TRACING&#39;</code>, <code>&#39;POOR_MANS_TRACING&#39;</code>, and <code>&#39;LOGS_AND_METRICS_ONLY&#39;</code> based on self-owned service hops, vendor disputes / async queue blind spots, and standalone cron jobs.</li>
    </ul>
  </li>
  <li>Run <code>node 05-poor-mans-trace-and-rule.mjs</code> (exact ms values and byte counts vary slightly by digit length across runs, while <code>unaccountedMs</code> catches the ~28 ms CPU gap, <code>dbQueryCount=26</code> triggers <code>nPlusOneWarning=true</code>, Scenario D flags <code>parallelOverlapDetected=true</code>, and the byte comparison uses Task 1&#39;s measured <code>2492 B</code> OTLP trace):
    <pre><code class="language-bash">node 05-poor-mans-trace-and-rule.mjs</code></pre>
    <div class="out">=== TASK 5: POOR MAN'S TRACING (TIMINGS + QUERY COUNT) &amp; WHEN NOT TO TRACE ===
Scenario A (Long bar):
{"ts":"2026-12-07T04:01:13.337Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":65.5,"requestId":"V1StGXR8_Z5j","dbQueryCount":1,"timings":[{"name":"auth","ms":6},{"name":"db.notes","ms":8.4},{"name":"embed","ms":47.1},{"name":"serialise","ms":3.8}],"unaccountedMs":0.2,"parallelOverlapDetected":false,"nPlusOneWarning":false}
Scenario B (Unaccounted gap): total=42.1ms unaccountedMs=28.2ms
Scenario C (N+1 query counter): dbQueryCount=26 nPlusOneWarning=true
Scenario D (Parallel limit): total=25.9ms sumTimings=77.7ms parallelOverlapDetected=true

Byte overhead: timings array alone = +122 bytes (~20.4x smaller); full diagnostic fields = +214 bytes (~11.6x smaller than Task 1's 2492B OTLP trace)

Tracing strategy decisions:
  1. LabFlow single-service CRUD monolith -&gt; POOR_MANS_TRACING (expected POOR_MANS_TRACING) | Single-service backend gets ~80% of trace value at ~2% setup cost via timed() + DB query count on completion log
  2. Nightly DB cleanup cron (no outbound service hops) -&gt; LOGS_AND_METRICS_ONLY (expected LOGS_AND_METRICS_ONLY) | Standalone single-process cron without outbound service hops needs only structured logs + duration histogram
  3. LabFlow backend -&gt; labflow_tts container (2 own services) -&gt; FULL_OTEL_TRACING (expected FULL_OTEL_TRACING) | 2 self-owned services on the request path — cross-service hops trigger OpenTelemetry
  4. Disputed LLM gateway latency + failing async workers -&gt; FULL_OTEL_TRACING (expected FULL_OTEL_TRACING) | Vendor latency dispute or hard-to-link async queue failures justify full OpenTelemetry tracing

TASK 5 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Done when:</strong> Scenarios A–D verify all four behaviors, added byte overhead for the full diagnostic fields stays in the range <code>40 &lt; addedBytes &lt; 260</code> (over 10× smaller than Task 1&#39;s <code>2,492 B</code> OTLP trace, with the <code>timings</code> array alone around ~120 B — roughly 20× smaller), all 4 strategy decisions pass, and <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Task 6 — Complete the Chapter 6 diagnostic worksheet and trace a live two-service HTTP hop (backend :19546 → tts :19547)</h4>
<p><strong>Why this matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Lessons 6.1–6.5</a>):</strong> Remember Lesson 6.5&#39;s exact trigger for LabFlow / <code>cuongthai.com</code>: keep poor man&#39;s tracing for single-service CRUD routes, and turn on real cross-service tracing the moment a second self-owned service (<code>labflow_tts</code>) enters the request path! Here you lock in every Chapter 6 concept in <code>chan-doan-trace.md</code> and watch both strategies run side by side over real local HTTP sockets.</p>
<ol>
  <li><strong>Task 6A — Complete <code>chan-doan-trace.md</code>:</strong> replace all eight <code>TODO</code> lines with concise, accurate single-line answers covering: <code>SELF_TIME_BUG</code>, <code>ESM_IMPORT_ORDER</code>, <code>PII_TRAP_SPAN</code>, <code>HEAD_SAMPLING_95</code>, <code>TAIL_COLLECTOR_SPLIT</code>, <code>WATERFALL_GAP_DIAGNOSIS</code>, <code>SINGLE_TRACE_TRAP</code>, and <code>LABFLOW_TRIGGER</code>. Then run:
    <pre><code class="language-bash">node 06-triage-and-audit.mjs</code></pre>
    <div class="out">=== TASK 6A: CHAPTER 6 DIAGNOSTICS WORKSHEET AUDIT ===
  [OK] SELF_TIME_BUG
  [OK] ESM_IMPORT_ORDER
  [OK] PII_TRAP_SPAN
  [OK] HEAD_SAMPLING_95
  [OK] TAIL_COLLECTOR_SPLIT
  [OK] WATERFALL_GAP_DIAGNOSIS
  [OK] SINGLE_TRACE_TRAP
  [OK] LABFLOW_TRIGGER

Worksheet score: 8/8
TASK 6A AUDIT : PASS</div>
  </li>
  <li><strong>Task 6B — Run the live two-service HTTP demo:</strong> <code>serve-trace-demo.mjs</code> spins up two real <code>node:http</code> servers on <code>127.0.0.1:19546</code> (<code>labflow_backend</code>) and <code>127.0.0.1:19547</code> (<code>labflow_tts</code>), sends one single-service <code>GET /api/v1/notes</code> (poor man&#39;s tracing) and one two-service <code>POST /api/v1/notes/read-aloud</code> (propagating W3C <code>traceparent</code> into <code>labflow_tts</code>, sanitizing <code>db.statement</code>, collecting via <code>TailSamplingCollector</code>, and printing the distributed waterfall), then closes both servers automatically:
    <pre><code class="language-bash">node serve-trace-demo.mjs</code></pre>
    <div class="out">=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :19546 -&gt; tts :19547) ===
[labflow_backend single-service log] {"ts":"2026-12-07T03:45:53.833Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":17.4,"requestId":"req_live_001","dbQueryCount":1,"timings":[{"name":"auth","ms":3.1},{"name":"db.notes","ms":11.7},{"name":"serialise","ms":2.6}],"unaccountedMs":0,"parallelOverlapDetected":false,"nPlusOneWarning":false}
HTTP 1 GET /api/v1/notes -&gt; status=200 timingsCount=3
HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=200 traceId=750ed6918254ecef486c22d26b38f2c0 ttsTraceIdMatch=true

Live 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):
backend:POST /api/v1/notes/read- |##############################|   50.2ms (self   0.28ms)
  prisma:query Note.findUnique   |######........................|    9.2ms (self   9.24ms)
  HTTP POST labflow_tts/tts/synt |.....########################.|   40.7ms (self   3.43ms)
    tts:POST /tts/synthesize     |.......######################.|   37.2ms (self   0.04ms)
      tts.piper_infer            |.......######################.|   37.2ms (self  37.18ms)

Tail collector kept=1 spansInTrace=5 services=[labflow-backend, labflow-tts] piiClean=true
TASK 6B AUDIT : PASS</div>
    <p><em>Optional manual check:</em> run <code>node serve-trace-demo.mjs --serve</code> in one terminal (stays open for 15 seconds) and hit both routes yourself with <code>curl http://127.0.0.1:19546/api/v1/notes</code> and <code>curl -X POST http://127.0.0.1:19546/api/v1/notes/read-aloud</code> (your <code>traceId</code> and exact ms numbers will differ on each run).</p>
  </li>
</ol>
<p><strong>Done when:</strong> <code>06-triage-and-audit.mjs</code> prints <code>Worksheet score: 8/8</code> + <code>TASK 6A AUDIT : PASS</code>, and <code>serve-trace-demo.mjs</code> prints <code>ttsTraceIdMatch=true</code>, <code>spansInTrace=5</code>, <code>services=[labflow-backend, labflow-tts]</code>, <code>piiClean=true</code>, and <code>TASK 6B AUDIT : PASS</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Negative self-time on parallel children &amp; reading raw root duration.</strong> Subtracting <code>sum(children)</code> from parent duration yields negative numbers whenever sibling spans overlap (e.g., five 1,000 ms queries inside a 1,100 ms parent produce <code>-3,900 ms</code>), and reading raw duration instead of self-time makes the root HTTP span look like the bottleneck every single time. Always compute self-time by subtracting the <em>merged interval union</em> of direct children, and sort spans by self-time first.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Silent PII leakage in <code>db.statement</code> and silent span loss in <code>BatchSpanProcessor</code>.</strong> Spans never pass through your structured logger&#39;s redactor, so interpolated emails or tokens in raw SQL land straight in your trace backend unless you disable <code>enhancedDatabaseReporting</code> and scrub literals in a span processor. Likewise, <code>BatchSpanProcessor</code>&#39;s <code>maxQueueSize</code> is a <em>drop threshold</em>, not backpressure — without tracking dropped/failed export counters, &quot;10% sampling&quot; silently becomes &quot;10% minus whatever dropped during the traffic spike.&quot;</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Deriving error-rate metrics from sampled traces &amp; optimizing from one slow trace.</strong> Multiplying 1%-sampled error spans by <code>100</code> turned 15 real errors/min into <code>0</code> on 83.3% of minutes in Task 3 and steps of <code>100</code> on the rest — always count metrics BEFORE sampling. Similarly, one 4-second trace is a single sample; use metrics to confirm a problem is systemic, traces to find where the time goes, and metrics again (before/after p99) to prove your fix moved the distribution.</p>
</div>
<ul>
  <li><strong>Symptom:</strong> App starts with zero errors, yet auto-instrumented HTTP/Prisma spans never appear. <strong>Cause:</strong> <code>import &#39;./tracing.js&#39;</code> was written alongside app imports in <code>index.js</code>, where ESM resolves and links the static module graph before module bodies execute (and in real Node ESM, static bindings also require a loader hook registered via <code>node:module</code> <code>register()</code>, not <code>--import</code> alone). <strong>Fix:</strong> Start Node with <code>node --import ./preload-tracer.mjs app.mjs</code> (and register the OTel ESM loader hook such as <code>import-in-the-middle</code> in production ESM apps).</li>
  <li><strong>Symptom:</strong> Tail sampling in production shows single-span orphan traces with no root HTTP span, or a declared <code>loadbalancing</code> exporter never routes anything. <strong>Cause:</strong> Two collector replicas sit behind round-robin load balancing — or someone declared <code>loadbalancing</code> and <code>tail_sampling</code> in one collector without wiring a separate Tier 1 gateway pipeline. <strong>Fix:</strong> Run one collector for VPS-scale workloads, or deploy two tiers: Tier 1 gateway (<code>otlp → loadbalancing</code> with <code>routing_key: traceID</code>) feeding Tier 2 tail-sampling collectors (<code>otlp → tail_sampling → batch → otlp/tempo</code>).</li>
  <li><strong>Symptom:</strong> A span stays open forever or shows impossible duration when a downstream call throws. <strong>Cause:</strong> <code>span.end()</code> was placed after <code>await</code> instead of inside <code>finally</code>. <strong>Fix:</strong> Always wrap span work in <code>try { ... } catch (err) { span.recordException(err); span.setStatus(&#39;ERROR&#39;); throw err; } finally { span.end(); }</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open Hint 1 for conceptual direction, Hint 2 for exact formulas, thresholds, and YAML structure, and Hint 3 only if you are genuinely stuck.</p>
<details>
  <summary>Hint 1 — Conceptual direction for Tasks 1–5 (no code or magic numbers)</summary>
  <ul>
    <li><strong>Task 1:</strong> Think of <code>computeSelfTimeMs</code> as classic &quot;Merge Intervals&quot;: clamp each direct child to its parent&#39;s window, merge overlapping intervals into a single non-overlapping union, and subtract the union length from the parent&#39;s duration.</li>
    <li><strong>Task 2:</strong> Wrap raw I/O functions in <code>preload-tracer.mjs</code> so each call opens a <code>CLIENT</code> span only when a tracer is attached. For PII scrubbing, strip quoted SQL string literals, emails, and long numeric strings before queueing in <code>BatchSpanProcessor</code>.</li>
    <li><strong>Task 3:</strong> Start from the complement probability &quot;all <code>n</code> errors miss the sample&quot; to solve for 95% capture. Replace randomness and round-robin with a deterministic hash of <code>traceId</code>, and keep Tier 1 routing separate from Tier 2 stateful buffering.</li>
    <li><strong>Task 4:</strong> Automated classification needs specific failure signatures (repetition, large root gap, parallel fan-out with one outlier across ALL direct children) evaluated BEFORE broad rules (long bar, sequential ladder) — and must fall back to <code>UNKNOWN</code> on healthy mixed traces.</li>
    <li><strong>Task 5:</strong> Compare the sum of recorded <code>timings</code> against the request&#39;s wall-clock duration: if the sum is larger, work overlapped in parallel; if wall time is larger, the difference is uninstrumented time.</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Exact formulas, classifier thresholds, and 2-tier YAML skeleton</summary>
  <ul>
    <li><strong>Task 1 (50-trace gzip batch &amp; binary GB):</strong> generate 50 distinct trace JSON lines by substituting unique SHA-256 hex <code>traceId</code>/<code>spanId</code> prefixes and incremented timestamps, compress with <code>gzipSync</code>, and convert raw bytes to binary gigabytes via <code>bytes / (1024 ** 3)</code>.</li>
    <li><strong>Task 2 (ignore routes &amp; PII regex):</strong> strip query strings with <code>url.split(&#39;?&#39;)[0]</code> before checking <code>ignoreIncomingRoutes</code>; in <code>sanitizeSpanAttributes</code>, replace <code>&#39;[^&#39;]*&#39;</code> with <code>&#39;?&#39;</code>, emails with <code>[REDACTED_EMAIL]</code>, and 7+ digit numbers with <code>?</code>.</li>
    <li><strong>Task 3 (95% capture &amp; hash math):</strong> <code>1 - (1 - r)^n &gt;= 0.95</code> rearranges to <code>Math.ceil(Math.log(0.05) / Math.log(1 - sampleRate))</code> (giving <code>29</code>, <code>299</code>, <code>2995</code>). Deterministic unit hash: <code>const u32 = createHash(&#39;sha256&#39;).update(traceId).digest().readUInt32BE(0);</code> → <code>u32 / 0x100000000 &lt; ratio</code> and <code>u32 % numCollectors</code>. For <code>ParentBased</code>: <code>if (typeof parentSampled === &#39;boolean&#39;) return parentSampled;</code>.</li>
    <li><strong>Task 3 (2-tier <code>configs/otel-collector.yaml</code> policies skeleton):</strong> note plural <code>status_codes: [ERROR]</code> nested inside <code>status_code:</code> and two separate YAML documents separated by <code>---</code>:
      <pre><code class="language-yaml"># Tier 1 — Gateway: otlp -&gt; loadbalancing
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [loadbalancing]   # routing_key: traceID -&gt; otel-collector-1/2:4317
---
# Tier 2 — Tail-Sampling Collector: otlp -&gt; tail_sampling -&gt; batch -&gt; otlp/tempo
processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-all-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-a-baseline
        type: probabilistic
        probabilistic: { sampling_percentage: 1 }</code></pre>
    </li>
    <li><strong>Task 4 (<code>classifyWaterfall</code> exact thresholds &amp; handler fixes):</strong>
      (1) <code>N_PLUS_ONE_STAIRCASE</code>: any non-root name repeats <code>&gt;= 10</code> times and sums to <code>&gt;= 50%</code> of root duration;
      (2) <code>UNACCOUNTED_GAP</code>: root self-time <code>&gt;= 40%</code> of root duration;
      (3) <code>FANOUT_STRAGGLER</code>: <code>&gt;= 3</code> direct children where spread across ALL direct children <code>&lt;= 5%</code> of root duration AND slowest <code>&gt;= 5x</code> median;
      (4) <code>LONG_BAR</code>: top non-root span self-time <code>&gt;= 70%</code> of root duration;
      (5) <code>SEQUENTIAL_LADDER</code>: <code>&gt;= 3</code> direct children with <code>0</code> overlaps; else <code>UNKNOWN</code>.
      For <code>listNotesHandler</code>, batch unique author IDs via <code>[...new Set(notes.map((n) =&gt; n.authorId))]</code> → <code>db.findUsersByIds(uniqueAuthorIds)</code> → <code>Map</code>. For <code>createPostHandler</code>, run <code>uploadToR2 → generateThumbnail</code> concurrently with <code>generateEmbedding</code> via <code>Promise.all([uploadAndThumb(), services.generateEmbedding(post.text)])</code>.</li>
    <li><strong>Task 5 (<code>buildCompletionLogLine</code> &amp; decision thresholds):</strong> set <code>parallelOverlapDetected = sumTimings &gt; roundedTotal + 1</code>, <code>unaccountedMs = parallelOverlapDetected ? 0 : Math.max(0, roundedTotal - sumTimings)</code>, and <code>nPlusOneWarning = dbQueryCount &gt; 20</code>. Return <code>FULL_OTEL_TRACING</code> when <code>ownServicesOnPath &gt;= 2 || vendorLatencyDispute || asyncQueueTraceGap</code>, <code>LOGS_AND_METRICS_ONLY</code> when <code>isStandaloneCron &amp;&amp; !hasOutboundServiceHops</code>, else <code>POOR_MANS_TRACING</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Near-solution structure for preload-tracer.mjs &amp; two-tier otel-collector.yaml</summary>
  <p>For <code>preload-tracer.mjs</code>, assign <code>globalThis.__LABFLOW_IO_HOOK__ = { wrapHttp(rawFn) { ... }, wrapDb(rawFn) { ... } }</code> at top level. Inside each wrapper, fetch <code>const tracer = globalThis.__LABFLOW_AUTO_TRACER__</code>; if missing, call <code>rawFn</code> directly; otherwise call <code>tracer.startActiveSpan(name, { kind: &#39;CLIENT&#39;, attributes }, async (span) =&gt; { ... })</code>.</p>
  <p>For <code>configs/otel-collector.yaml</code>, put Tier 1 first (<code>receivers.otlp.protocols.http</code> on <code>0.0.0.0:4318</code>, <code>exporters.loadbalancing</code> with <code>routing_key: traceID</code> and <code>resolver.static.hostnames</code>, <code>service.pipelines.traces.exporters: [loadbalancing]</code>), add a <code>---</code> separator line, then put Tier 2 (<code>receivers.otlp.protocols.grpc</code> on <code>0.0.0.0:4317</code>, <code>processors.tail_sampling</code> + <code>batch</code>, <code>exporters.otlp/tempo</code>, and <code>service.pipelines.traces</code> wiring <code>processors: [tail_sampling, batch]</code> → <code>exporters: [otlp/tempo]</code>).</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Points</th>
      <th>How to self-verify</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Task 1 — Parent-linked span tree, 5 kinds + queue link, union self-time, OTLP byte/gzip math</td>
      <td>1.5</td>
      <td><code>node 01-span-tree-and-cost.mjs</code> prints <code>selfTime=90ms</code>, <code>uniqueTraceIds=1</code>, and <code>TASK 1 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Task 2 — ESM <code>--import</code> preload, SDK probe/<code>fs</code> config, bounded batch drop count, <code>db.statement</code> PII redaction</td>
      <td>2</td>
      <td>Fails without <code>--import</code>, passes with <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> (<code>leakedInExport=false</code>, <code>dropped=3</code>)</td>
    </tr>
    <tr>
      <td>Task 3 — 50 rps sampling math (29/299/2995), deterministic <code>ParentBased</code> + <code>TailSamplingCollector</code>, <code>traceID</code> routing &amp; collector YAML</td>
      <td>1.5</td>
      <td><code>node 03-sampling-math-and-tail.mjs</code> prints <code>splitDecisions=0</code>, <code>orphanTraces=0</code>, <code>errors=10/10</code>, <code>TASK 3 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Task 4 — 5-shape waterfall classifier (+ unseen control trace) + N+1 (26→2 queries) and sequential-ladder fixes verified on p50/max</td>
      <td>2</td>
      <td><code>node 04-waterfall-shapes-and-fix.mjs</code> classifies 6/6 traces, cuts DB queries to 2, drops p50 &gt;= 22% and 10-run max &gt;= 18%, prints <code>TASK 4 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Task 5 — Poor man&#39;s tracing (<code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>) &amp; 4-scenario OTel decision rule</td>
      <td>1.5</td>
      <td><code>node 05-poor-mans-trace-and-rule.mjs</code> catches gap/N+1/parallel limit, passes 4/4 decisions, prints <code>TASK 5 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Task 6 — Complete 8-entry worksheet + live two-service W3C <code>traceparent</code> waterfall on ports 19546–19547</td>
      <td>1.5</td>
      <td><code>node 06-triage-and-audit.mjs</code> scores <code>8/8</code> and <code>node serve-trace-demo.mjs</code> prints <code>TASK 6B AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td><strong>10</strong></td>
      <td>All seven runner/server checks exit <code>0</code> without editing any runner script</td>
    </tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p>Below are all five completed files plus the verified explanations of why each design decision matters.</p>

  <h4>1. <code>configs/otel-sdk-config.json</code></h4>
  <p><strong>Why:</strong> Health checks every 15–30 seconds and Prometheus scrapes every 15 seconds otherwise flood your trace backend with useless traces; <code>fs</code> instrumentation produces thousands of tiny file spans; and setting <code>enhancedDatabaseReporting: false</code> closes the primary route for SQL parameter PII leakage.</p>
  <pre><code class="language-json">{
  "serviceName": "labflow-backend",
  "serviceVersion": "1.6.0",
  "environment": "production",
  "otlpEndpoint": "http://otel-collector:4318/v1/traces",
  "ignoreIncomingRoutes": [
    "/health",
    "/health/live",
    "/health/ready",
    "/metrics"
  ],
  "instrumentations": {
    "http": { "enabled": true },
    "express": { "enabled": true },
    "fs": { "enabled": false },
    "prisma": {
      "enabled": true,
      "enhancedDatabaseReporting": false
    }
  }
}</code></pre>

  <h4>2. <code>configs/otel-collector.yaml</code></h4>
  <p><strong>Why:</strong> Multi-collector tail sampling must be split into two tiers: Tier 1 (gateway) is stateless and wires <code>exporters: [loadbalancing]</code> with <code>routing_key: traceID</code> so every span of a trace reaches the exact same Tier 2 worker BEFORE buffering; Tier 2 (tail-sampling workers) is stateful and wires <code>processors: [tail_sampling, batch]</code> → <code>exporters: [otlp/tempo]</code>, dropping ~98% of normal fast traces while keeping 100% of errors, 100% of slow requests (&gt;= 1,000 ms), and a 1% baseline.</p>
  <pre><code class="language-yaml"># LabFlow OpenTelemetry Collector 2-tier config (FIXED in Task 3)
# Tier 1 (Gateway) routes all spans of the same traceID to the same Tier 2 worker.
# Tier 2 (Tail-Sampling) buffers complete traces before deciding keep vs drop.

# Tier 1 — Gateway / Load-Balancing Collector
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  loadbalancing:
    routing_key: traceID
    protocol:
      otlp:
        tls:
          insecure: true
    resolver:
      static:
        hostnames:
          - otel-collector-1:4317
          - otel-collector-2:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [loadbalancing]
---
# Tier 2 — Tail-Sampling Collector (otel-collector-1 / otel-collector-2)
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-all-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-a-baseline
        type: probabilistic
        probabilistic: { sampling_percentage: 1 }
  batch:
    timeout: 5s

exporters:
  otlp/tempo:
    endpoint: tempo:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp/tempo]</code></pre>

  <h4>3. <code>preload-tracer.mjs</code></h4>
  <p><strong>Why:</strong> Running with <code>node --import ./preload-tracer.mjs</code> executes this module in Node&#39;s preload phase before ESM evaluates <code>lib/fake-io.mjs</code>, guaranteeing <code>globalThis.__LABFLOW_IO_HOOK__</code> is installed in time to wrap HTTP and DB calls automatically.</p>
  <pre><code class="language-javascript">// Preload tracing hook — run via: node --import ./preload-tracer.mjs &lt;script&gt;
// Registers globalThis.__LABFLOW_IO_HOOK__ in the preload phase BEFORE app
// modules (like lib/fake-io.mjs) are evaluated by ESM.
globalThis.__LABFLOW_PRELOAD_RAN__ = true;

globalThis.__LABFLOW_IO_HOOK__ = {
  wrapHttp(rawFn) {
    return async function instrumentedHttpRequest(host, reqPath, delayMs) {
      const tracer = globalThis.__LABFLOW_AUTO_TRACER__;
      if (!tracer) return rawFn(host, reqPath, delayMs);
      return tracer.startActiveSpan(
        &#96;HTTP GET &#36;{host}&#36;{reqPath}&#96;,
        {
          kind: 'CLIENT',
          attributes: { 'net.peer.name': host, 'http.target': reqPath },
        },
        async (span) =&gt; {
          const res = await rawFn(host, reqPath, delayMs);
          span.setAttribute('http.status_code', res.status);
          return res;
        },
      );
    };
  },

  wrapDb(rawFn) {
    return async function instrumentedDbQuery(model, action, statement, delayMs) {
      const tracer = globalThis.__LABFLOW_AUTO_TRACER__;
      if (!tracer) return rawFn(model, action, statement, delayMs);
      return tracer.startActiveSpan(
        &#96;prisma:query &#36;{model}.&#36;{action}&#96;,
        {
          kind: 'CLIENT',
          attributes: { 'db.system': 'postgresql', 'db.statement': statement },
        },
        async (span) =&gt; {
          const res = await rawFn(model, action, statement, delayMs);
          span.setAttribute('db.rows', res.rows);
          return res;
        },
      );
    };
  },
};</code></pre>

  <h4>4. <code>lib/tracing-kit.mjs</code></h4>
  <p><strong>Why:</strong> Every decision reflects a Chapter 6 rule: <code>AsyncLocalStorage</code> carries active span context safely across concurrent async calls; interval-union merging prevents negative parallel self-time; SHA-256 hashing makes both <code>TraceIdRatioBased</code> and collector routing 100% deterministic across services; <code>classifyWaterfall</code> checks repetition and gaps before raw bar length; and <code>timed()</code> delivers ~80% of tracing&#39;s value in ~40 lines for single-service routes.</p>
  <pre><code class="language-javascript">// LabFlow Chapter 6 Reference Solution — Tracing Kit (Tasks 1–5)
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export const SPAN_KINDS = Object.freeze({
  SERVER: 'SERVER',
  CLIENT: 'CLIENT',
  INTERNAL: 'INTERNAL',
  PRODUCER: 'PRODUCER',
  CONSUMER: 'CONSUMER',
});

export function generateTraceId() {
  return randomBytes(16).toString('hex');
}

export function generateSpanId() {
  return randomBytes(8).toString('hex');
}

// ============================================================================
// TASK 1 — Span tree, 4 core fields, 5 kinds + links, TRUE self-time &amp; OTLP cost
// ============================================================================

export class MiniTracer {
  constructor(serviceName = 'labflow-backend') {
    this.serviceName = serviceName;
    this.als = new AsyncLocalStorage();
    this.spans = [];
  }

  getActiveSpan() {
    return this.als.getStore() ?? null;
  }

  async startActiveSpan(name, optionsOrFn, maybeFn) {
    const options = typeof optionsOrFn === 'function' ? {} : (optionsOrFn ?? {});
    const fn = typeof optionsOrFn === 'function' ? optionsOrFn : maybeFn;
    const activeParent = this.getActiveSpan();

    const traceId = options.traceId ?? activeParent?.traceId ?? generateTraceId();
    const parentSpanId =
      options.parentSpanId !== undefined
        ? options.parentSpanId
        : (activeParent?.spanId ?? null);

    const span = {
      traceId,
      spanId: generateSpanId(),
      parentSpanId,
      name,
      kind: options.kind ?? SPAN_KINDS.INTERNAL,
      serviceName: this.serviceName,
      startMs: Number(process.hrtime.bigint()) / 1e6,
      endMs: null,
      attributes: { ...(options.attributes ?? {}) },
      links: options.links ? [...options.links] : [],
      events: [],
      status: 'UNSET',
      ended: false,
      setAttribute(k, v) { this.attributes[k] = v; },
      recordException(err) {
        this.events.push({ name: 'exception', message: err?.message ?? String(err) });
      },
      setStatus(code) { this.status = code; },
      end() {
        if (this.ended) return;
        this.endMs = Number(process.hrtime.bigint()) / 1e6;
        this.ended = true;
      },
    };
    this.spans.push(span);

    return this.als.run(span, async () =&gt; {
      try {
        const result = await fn(span);
        if (span.status === 'UNSET') span.setStatus('OK');
        return result;
      } catch (err) {
        if (span.events.length === 0) span.recordException(err);
        span.setStatus('ERROR');
        throw err;
      } finally {
        span.end();
      }
    });
  }
}

export function computeSelfTimeMs(span, allSpans) {
  const duration = Math.max(0, span.endMs - span.startMs);
  const intervals = allSpans
    .filter((s) =&gt; s.parentSpanId === span.spanId &amp;&amp; s.endMs != null)
    .map((c) =&gt; [Math.max(span.startMs, c.startMs), Math.min(span.endMs, c.endMs)])
    .filter(([start, end]) =&gt; end &gt; start)
    .sort((a, b) =&gt; a[0] - b[0]);

  let covered = 0;
  let curStart = null;
  let curEnd = null;
  for (const [start, end] of intervals) {
    if (curStart === null) {
      curStart = start;
      curEnd = end;
    } else if (start &lt;= curEnd) {
      curEnd = Math.max(curEnd, end);
    } else {
      covered += curEnd - curStart;
      curStart = start;
      curEnd = end;
    }
  }
  if (curStart !== null) covered += curEnd - curStart;

  return Math.round(Math.max(0, duration - covered) * 100) / 100;
}

export function validateSpanNesting(allSpans) {
  const byId = new Map(allSpans.map((s) =&gt; [s.spanId, s]));
  const violations = [];
  for (const s of allSpans) {
    if (s.endMs == null || s.endMs &lt; s.startMs) {
      violations.push(&#96;span &#36;{s.name} not ended cleanly&#96;);
      continue;
    }
    if (s.parentSpanId) {
      const parent = byId.get(s.parentSpanId);
      if (!parent) violations.push(&#96;orphan span &#36;{s.name}: missing parent &#36;{s.parentSpanId}&#96;);
      else if (s.endMs &gt; parent.endMs + 0.01) {
        violations.push(&#96;child &#36;{s.name} ended after parent &#36;{parent.name}&#96;);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

export function estimateTraceVolume(otlpTraceObject, rps = 50, sampleRates = [1, 0.1, 0.01, 0.001]) {
  const rawJson = JSON.stringify(otlpTraceObject);
  const bytesPerTrace = Buffer.byteLength(rawJson, 'utf8');
  const spanCount = otlpTraceObject.spans?.length ?? 0;
  const bytesPerSpan = spanCount &gt; 0 ? Math.round(bytesPerTrace / spanCount) : 0;
  const vsLogMultiple = Math.round((bytesPerTrace / 157) * 10) / 10;

  // Compress a batch of 50 realistic traces with distinct IDs and nanosecond timestamps
  const batchPayload = Array.from({ length: 50 }, (_, idx) =&gt; {
    const tid = createHash('sha256').update(&#96;trace-&#36;{idx}&#96;).digest('hex').slice(0, 32);
    const sid = createHash('sha256').update(&#96;span-&#36;{idx}&#96;).digest('hex').slice(0, 12);
    const tsShift = String(1756108800 + idx * 17);
    return rawJson
      .replaceAll('4bf92f3577b34da6a3ce929d0e0e4736', tid)
      .replaceAll('002000000000', sid)
      .replaceAll('1756108800', tsShift)
      .replaceAll('4210', String(1200 + idx * 73));
  }).join('&#92;n');
  const rawBatchBytes = Buffer.byteLength(batchPayload, 'utf8');
  const gzBatchBytes = gzipSync(Buffer.from(batchPayload, 'utf8')).length;
  const measuredGzipRatio = Math.round((rawBatchBytes / gzBatchBytes) * 10) / 10;

  const reqsPerDay = rps * 86400;
  const GB = 1024 ** 3;
  const rows = sampleRates.map((rate) =&gt; {
    const tracesPerDay = Math.round(reqsPerDay * rate);
    const rawGbPerDay = Math.round(((tracesPerDay * bytesPerTrace) / GB) * 100) / 100;
    const gzipGbPerDay = Math.round((rawGbPerDay / measuredGzipRatio) * 100) / 100;
    return { rate, tracesPerDay, rawGbPerDay, gzipGbPerDay };
  });

  return { spanCount, bytesPerTrace, bytesPerSpan, vsLogMultiple, measuredGzipRatio, rows };
}

// ============================================================================
// TASK 2 — OpenTelemetry setup, ignore probes, BatchSpanProcessor &amp; PII trap
// ============================================================================

export function shouldIgnoreIncomingRequest(url, sdkConfig) {
  if (!url) return false;
  const pathname = url.split('?')[0];
  const ignored = sdkConfig?.ignoreIncomingRoutes ?? [];
  return ignored.includes(pathname);
}

export function sanitizeSpanAttributes(attributes, sdkConfig) {
  const clean = { ...(attributes ?? {}) };
  if (typeof clean['db.statement'] === 'string') {
    const enhanced = sdkConfig?.instrumentations?.prisma?.enhancedDatabaseReporting;
    let stmt = clean['db.statement'];
    // Scrub single-quoted SQL string literals, emails, and long digit literals (phones/IDs)
    stmt = stmt
      .replace(/'[^']*'/g, "'?'")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+&#92;.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
      .replace(/&#92;b&#92;d{7,}&#92;b/g, '?');
    clean['db.statement'] = enhanced === false ? stmt : stmt;
  }
  return clean;
}

export class BatchSpanProcessor {
  constructor(exporter, options = {}) {
    this.exporter = exporter;
    this.sdkConfig = options.sdkConfig ?? {};
    this.maxQueueSize = options.maxQueueSize ?? 2048;
    this.maxExportBatchSize = options.maxExportBatchSize ?? 512;
    this.queue = [];
    this.droppedSpans = 0;
    this.exportedSpans = 0;
    this.exportBatches = 0;
  }

  onEnd(span) {
    if (this.queue.length &gt;= this.maxQueueSize) {
      this.droppedSpans += 1;
      return;
    }
    const sanitized = {
      ...span,
      attributes: sanitizeSpanAttributes(span.attributes, this.sdkConfig),
    };
    this.queue.push(sanitized);
  }

  async flush() {
    while (this.queue.length &gt; 0) {
      const batch = this.queue.splice(0, this.maxExportBatchSize);
      await this.exporter(batch);
      this.exportedSpans += batch.length;
      this.exportBatches += 1;
    }
  }

  getStats() {
    return {
      queued: this.queue.length,
      exportedSpans: this.exportedSpans,
      droppedSpans: this.droppedSpans,
      exportBatches: this.exportBatches,
    };
  }
}

// ============================================================================
// TASK 3 — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling &amp; trap
// ============================================================================

export function errorsNeededFor95PctCapture(sampleRate) {
  if (sampleRate &gt;= 1) return 1;
  if (sampleRate &lt;= 0) return Infinity;
  return Math.ceil(Math.log(0.05) / Math.log(1 - sampleRate));
}

export function computeHeadSamplingTable(rps, errorRates, sampleRates) {
  const reqsPerDay = rps * 86400;
  return {
    reqsPerDay,
    rows: errorRates.map((errRate) =&gt; {
      const errorsPerDay = Math.round(reqsPerDay * errRate);
      const captured = {};
      for (const sr of sampleRates) {
        captured[String(sr)] = Math.round(errorsPerDay * sr * 100) / 100;
      }
      return { errorRate: errRate, errorsPerDay, captured };
    }),
  };
}

function hashTraceIdUnit(traceId) {
  const digest = createHash('sha256').update(String(traceId)).digest();
  return digest.readUInt32BE(0) / 0x100000000;
}

export function traceIdRatioSample(traceId, ratio) {
  if (ratio &lt;= 0) return false;
  if (ratio &gt;= 1) return true;
  return hashTraceIdUnit(traceId) &lt; ratio;
}

export function parentBasedSample({ traceId, parentSampled, ratio }) {
  if (typeof parentSampled === 'boolean') return parentSampled;
  return traceIdRatioSample(traceId, ratio);
}

export function routeSpanToCollector(span, numCollectors) {
  const digest = createHash('sha256').update(String(span.traceId)).digest();
  return digest.readUInt32BE(0) % numCollectors;
}

export class TailSamplingCollector {
  constructor(options = {}) {
    this.latencyThresholdMs = options.latencyThresholdMs ?? 1000;
    this.baselineRatio = options.baselineRatio ?? 0.01;
    this.numTraces = options.numTraces ?? 50000;
    this.buffer = new Map();
    this.keptTraces = [];
    this.droppedTraces = 0;
    this.evictedTraces = 0;
  }

  ingest(span) {
    if (!this.buffer.has(span.traceId)) {
      if (this.buffer.size &gt;= this.numTraces) {
        const oldestKey = this.buffer.keys().next().value;
        this.buffer.delete(oldestKey);
        this.evictedTraces += 1;
      }
      this.buffer.set(span.traceId, []);
    }
    this.buffer.get(span.traceId).push(span);
  }

  evaluateAll() {
    for (const [traceId, spans] of this.buffer) {
      const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
      const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
      const durationMs = Math.round((maxEnd - minStart) * 10) / 10;

      const hasError = spans.some((s) =&gt; s.status === 'ERROR');
      const isSlow = durationMs &gt;= this.latencyThresholdMs;
      const isBaseline = traceIdRatioSample(traceId, this.baselineRatio);

      if (hasError || isSlow || isBaseline) {
        const reason = hasError ? 'keep-all-errors' : isSlow ? 'keep-slow' : 'keep-a-baseline';
        this.keptTraces.push({ traceId, durationMs, reason, spans });
      } else {
        this.droppedTraces += 1;
      }
    }
    this.buffer.clear();
    return {
      kept: this.keptTraces.length,
      dropped: this.droppedTraces,
      evicted: this.evictedTraces,
    };
  }
}

export function analyzeSamplingQuantization(minuteBuckets, sampleRate = 0.01) {
  const multiplier = Math.round(1 / sampleRate);
  let zeroMinutes = 0;
  let maxEstimated = 0;
  let totalTrueErrors = 0;
  for (const b of minuteBuckets) {
    totalTrueErrors += b.trueErrors;
    const est = b.sampledErrors * multiplier;
    if (est === 0) zeroMinutes += 1;
    if (est &gt; maxEstimated) maxEstimated = est;
  }
  return {
    minutes: minuteBuckets.length,
    avgTrueErrorsPerMin: Math.round((totalTrueErrors / minuteBuckets.length) * 10) / 10,
    zeroReadingMinutes: zeroMinutes,
    zeroReadingPct: Math.round((zeroMinutes / minuteBuckets.length) * 1000) / 10,
    maxEstimatedErrorsInOneMin: maxEstimated,
    stepSize: multiplier,
  };
}

// ============================================================================
// TASK 4 — Waterfall rendering, 5-shape classifier &amp; fixing N+1 / Ladder code
// ============================================================================

export function renderWaterfall(spans, barWidth = 36) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
  const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
  const total = Math.max(1, maxEnd - minStart);
  const byParent = new Map();
  for (const s of spans) {
    const key = s.parentSpanId ?? '__ROOT__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(s);
  }
  for (const list of byParent.values()) list.sort((a, b) =&gt; a.startMs - b.startMs);

  const lines = [];
  function walk(span, depth) {
    const dur = Math.round((span.endMs - span.startMs) * 10) / 10;
    const selfMs = computeSelfTimeMs(span, spans);
    const offsetChars = Math.floor(((span.startMs - minStart) / total) * barWidth);
    const lenChars = Math.max(1, Math.round(((span.endMs - span.startMs) / total) * barWidth));
    const bar =
      '.'.repeat(Math.min(barWidth - 1, offsetChars)) +
      '#'.repeat(Math.min(barWidth - offsetChars, lenChars)) +
      '.'.repeat(Math.max(0, barWidth - offsetChars - lenChars));
    const indent = '  '.repeat(depth);
    const label = &#96;&#36;{indent}&#36;{span.name}&#96;.slice(0, 32).padEnd(32);
    lines.push(&#96;&#36;{label} |&#36;{bar}| &#36;{String(dur).padStart(6)}ms (self &#36;{String(selfMs).padStart(6)}ms)&#96;);
    for (const child of byParent.get(span.spanId) ?? []) walk(child, depth + 1);
  }
  if (root) walk(root, 0);
  return lines.join('&#92;n');
}

export function classifyWaterfall(spans) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const rootDur = Math.max(1, root.endMs - root.startMs);
  const nonRoot = spans.filter((s) =&gt; s.spanId !== root.spanId);
  const directChildren = spans.filter((s) =&gt; s.parentSpanId === root.spanId);

  // Automated classifier priority order (distinct from Lesson 6.4's human 4-step reading order:
  // human eye checks self-time -&gt; repetition -&gt; left edges -&gt; gaps; automated rules check specific
  // signatures like N+1, gap, and fan-out straggler BEFORE the broader LONG_BAR rule so a
  // straggler taking 98% of root duration is not misclassified as LONG_BAR).

  // Rule 1: Repetition -&gt; Shape 1 (N+1)
  const byName = new Map();
  for (const s of nonRoot) {
    const entry = byName.get(s.name) ?? { count: 0, totalMs: 0 };
    entry.count += 1;
    entry.totalMs += Math.max(0, s.endMs - s.startMs);
    byName.set(s.name, entry);
  }
  for (const [name, info] of byName) {
    if (info.count &gt;= 10 &amp;&amp; info.totalMs / rootDur &gt;= 0.5) {
      return {
        shape: 'N_PLUS_ONE_STAIRCASE',
        suspectSpan: name,
        evidence: &#96;&#36;{info.count} repeated spans totaling &#36;{Math.round(info.totalMs)}ms/&#36;{rootDur}ms (each ~&#36;{Math.round(info.totalMs / info.count)}ms)&#96;,
      };
    }
  }

  // Rule 2: Uncovered root self-time -&gt; Shape 3 (Unaccounted Gap)
  const rootSelf = computeSelfTimeMs(root, spans);
  if (rootSelf / rootDur &gt;= 0.4) {
    return {
      shape: 'UNACCOUNTED_GAP',
      suspectSpan: root.name,
      evidence: &#96;&#36;{rootSelf}ms/&#36;{rootDur}ms (&#36;{Math.round((rootSelf / rootDur) * 100)}%) uncovered by any child span&#96;,
    };
  }

  // Rule 3: Left-edge spread across ALL direct children -&gt; Shape 5 (Fan-out Straggler)
  // Measuring spread across ALL direct children (not just any 3) avoids misclassifying
  // trace-04 where 3 early children start at 0/4/16ms but the 4th child starts at 3906ms.
  if (directChildren.length &gt;= 3) {
    const starts = directChildren.map((c) =&gt; c.startMs);
    const leftEdgeSpread = Math.max(...starts) - Math.min(...starts);
    if (leftEdgeSpread &lt;= rootDur * 0.05) {
      const sortedByDur = [...directChildren].sort((a, b) =&gt; (b.endMs - b.startMs) - (a.endMs - a.startMs));
      const slowest = sortedByDur[0];
      const median = sortedByDur[Math.floor(sortedByDur.length / 2)];
      const slowDur = slowest.endMs - slowest.startMs;
      const medDur = Math.max(1, median.endMs - median.startMs);
      if (slowDur &gt;= medDur * 5) {
        return {
          shape: 'FANOUT_STRAGGLER',
          suspectSpan: slowest.name,
          evidence: &#96;&#36;{directChildren.length} parallel spans (left spread &#36;{leftEdgeSpread}ms); straggler &#36;{slowDur}ms vs median &#36;{medDur}ms&#96;,
        };
      }
    }
  }

  // Rule 4: Single dominant leaf self-time -&gt; Shape 4 (Long Bar)
  const rankedBySelf = nonRoot
    .map((s) =&gt; ({ span: s, selfMs: computeSelfTimeMs(s, spans) }))
    .sort((a, b) =&gt; b.selfMs - a.selfMs);
  if (rankedBySelf.length &gt; 0 &amp;&amp; rankedBySelf[0].selfMs / rootDur &gt;= 0.7) {
    const top = rankedBySelf[0];
    return {
      shape: 'LONG_BAR',
      suspectSpan: top.span.name,
      evidence: &#96;single leaf self-time &#36;{top.selfMs}ms/&#36;{rootDur}ms (&#36;{Math.round((top.selfMs / rootDur) * 100)}%)&#96;,
    };
  }

  // Rule 5: Non-overlapping sequential children -&gt; Shape 2 (Sequential Ladder)
  const ordered = [...directChildren].sort((a, b) =&gt; a.startMs - b.startMs);
  let overlaps = 0;
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i].startMs &lt; ordered[i - 1].endMs) overlaps += 1;
  }
  if (ordered.length &gt;= 3 &amp;&amp; overlaps === 0) {
    const sumDur = ordered.reduce((acc, c) =&gt; acc + (c.endMs - c.startMs), 0);
    return {
      shape: 'SEQUENTIAL_LADDER',
      suspectSpan: ordered.map((c) =&gt; c.name).join(' -&gt; '),
      evidence: &#96;&#36;{ordered.length} sequential non-overlapping children summing to &#36;{sumDur}ms/&#36;{rootDur}ms&#96;,
    };
  }

  return { shape: 'UNKNOWN', suspectSpan: null, evidence: 'no shape rule matched' };
}

export async function listNotesHandler(db) {
  const notes = await db.findManyNotes(25);
  const uniqueAuthorIds = [...new Set(notes.map((n) =&gt; n.authorId))];
  const authors = await db.findUsersByIds(uniqueAuthorIds);
  const byId = new Map(authors.map((a) =&gt; [a.id, a]));
  return notes.map((note) =&gt; ({
    id: note.id,
    title: note.title,
    authorName: byId.get(note.authorId)?.name ?? 'Unknown',
  }));
}

export async function createPostHandler(services, post) {
  const uploadAndThumb = async () =&gt; {
    const uploaded = await services.uploadToR2(post.imageBytes);
    return services.generateThumbnail(uploaded.key);
  };
  const [thumb, embedding] = await Promise.all([
    uploadAndThumb(),
    services.generateEmbedding(post.text),
  ]);
  return services.savePost({ title: post.title, thumbUrl: thumb.url, dims: embedding.dims });
}

// ============================================================================
// TASK 5 — Poor Man's Tracing (AsyncLocalStorage timed()) &amp; Decision Rule
// ============================================================================

const requestTimingsAls = new AsyncLocalStorage();

export function currentTimingsContext() {
  return requestTimingsAls.getStore() ?? null;
}

export function runWithRequestTimings(meta, fn) {
  const ctx = {
    requestId: meta.requestId ?? &#96;req_&#36;{randomBytes(6).toString('hex')}&#96;,
    route: meta.route ?? 'unknown',
    timings: [],
    dbQueryCount: 0,
  };
  return requestTimingsAls.run(ctx, () =&gt; fn(ctx));
}

export async function timed(name, fn) {
  const t0 = process.hrtime.bigint();
  try {
    return await fn();
  } finally {
    const ms = Math.round((Number(process.hrtime.bigint() - t0) / 1e6) * 10) / 10;
    const ctx = currentTimingsContext();
    if (ctx) ctx.timings.push({ name, ms });
  }
}

export function recordDbQuery() {
  const ctx = currentTimingsContext();
  if (ctx) ctx.dbQueryCount += 1;
}

export function buildCompletionLogLine({ status = 200, totalMs }) {
  const ctx = currentTimingsContext();
  const roundedTotal = Math.round(totalMs * 10) / 10;
  const timings = ctx?.timings ?? [];
  const sumTimings = timings.reduce((acc, t) =&gt; acc + t.ms, 0);
  const parallelOverlapDetected = sumTimings &gt; roundedTotal + 1;
  const unaccountedMs = parallelOverlapDetected
    ? 0
    : Math.round(Math.max(0, roundedTotal - sumTimings) * 10) / 10;
  const dbQueryCount = ctx?.dbQueryCount ?? 0;

  return {
    ts: new Date().toISOString(),
    level: 'info',
    msg: 'request completed',
    route: ctx?.route ?? 'unknown',
    status,
    ms: roundedTotal,
    requestId: ctx?.requestId ?? null,
    dbQueryCount,
    timings,
    unaccountedMs,
    parallelOverlapDetected,
    nPlusOneWarning: dbQueryCount &gt; 20,
  };
}

export function decideTracingStrategy(profile) {
  if (profile.ownServicesOnPath &gt;= 2) {
    return {
      strategy: 'FULL_OTEL_TRACING',
      reason: &#96;&#36;{profile.ownServicesOnPath} self-owned services on the request path — cross-service hops trigger OpenTelemetry&#96;,
    };
  }
  if (profile.vendorLatencyDispute || profile.asyncQueueTraceGap) {
    return {
      strategy: 'FULL_OTEL_TRACING',
      reason: 'Vendor latency dispute or hard-to-link async queue failures justify full OpenTelemetry tracing',
    };
  }
  if (profile.isStandaloneCron &amp;&amp; !profile.hasOutboundServiceHops) {
    return {
      strategy: 'LOGS_AND_METRICS_ONLY',
      reason: 'Standalone single-process cron without outbound service hops needs only structured logs + duration histogram',
    };
  }
  return {
    strategy: 'POOR_MANS_TRACING',
    reason: 'Single-service backend gets ~80% of trace value at ~2% setup cost via timed() + DB query count on completion log',
  };
}

export function parseTraceparent(header) {
  if (typeof header !== 'string') return null;
  const m = header.trim().match(/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/);
  if (!m) return null;
  const [, traceId, parentSpanId, flags] = m;
  if (/^0+$/.test(traceId) || /^0+$/.test(parentSpanId)) return null;
  return { traceId, parentSpanId, sampled: (parseInt(flags, 16) &amp; 1) === 1 };
}

export function buildTraceparent(traceId, spanId, sampled = true) {
  return &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampled ? '01' : '00'}&#96;;
}</code></pre>

  <h4>5. <code>chan-doan-trace.md</code></h4>
  <pre><code class="language-text"># LabFlow Chapter 6 — Trace Diagnostics &amp; Architecture Worksheet
# Filled reference answers for Task 6A.

SELF_TIME_BUG: Subtracting sum of children gives negative self-time when parallel children overlap; fix by merging overlapping child intervals (union) before subtracting from parent duration.
ESM_IMPORT_ORDER: ESM resolves static imports before module bodies run (and real OTel also needs a loader hook via register()), so express/pg get cached unpatched; fix by preloading via node --import ./tracing.js before app modules load.
PII_TRAP_SPAN: db.statement can capture raw user emails/values bypassing logger redaction; defend with enhancedDatabaseReporting: false plus a sanitizing span processor that scrubs SQL literals.
HEAD_SAMPLING_95: At 1% head sampling an error must happen 299 times for a 95% chance of capturing 1 trace; tail sampling fixes this by buffering traces and keeping 100% of error and slow traces.
TAIL_COLLECTOR_SPLIT: Round-robin across 2 tail-sampling collectors splits spans so each collector decides partially and creates orphan broken traces; fix with a 2-tier setup: Tier 1 gateway loadbalancing exporter (routing_key: traceID) feeding Tier 2 tail-sampling collectors.
WATERFALL_GAP_DIAGNOSIS: Top 3 causes are uninstrumented JS CPU work (cross-check event loop lag p99 from Lab 5), waiting on a DB connection pool, or an uninstrumented native library like sharp/ffmpeg.
SINGLE_TRACE_TRAP: One slow trace is only a single sample (anecdote) and does not prove a systemic bottleneck; verify with metrics before and after to confirm the p99 distribution actually shifted.
LABFLOW_TRIGGER: Keep Poor Man's Tracing + DB query counter for single-service LabFlow, and trigger full OpenTelemetry tracing as soon as a second self-owned service like labflow_tts enters the request path.</code></pre>

  <h4>6. Verified live two-service output (<code>node serve-trace-demo.mjs</code>)</h4>
  <div class="out">=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :19546 -&gt; tts :19547) ===
[labflow_backend single-service log] {"ts":"2026-12-07T03:45:53.833Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":17.4,"requestId":"req_live_001","dbQueryCount":1,"timings":[{"name":"auth","ms":3.1},{"name":"db.notes","ms":11.7},{"name":"serialise","ms":2.6}],"unaccountedMs":0,"parallelOverlapDetected":false,"nPlusOneWarning":false}
HTTP 1 GET /api/v1/notes -&gt; status=200 timingsCount=3
HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=200 traceId=750ed6918254ecef486c22d26b38f2c0 ttsTraceIdMatch=true

Live 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):
backend:POST /api/v1/notes/read- |##############################|   50.2ms (self   0.28ms)
  prisma:query Note.findUnique   |######........................|    9.2ms (self   9.24ms)
  HTTP POST labflow_tts/tts/synt |.....########################.|   40.7ms (self   3.43ms)
    tts:POST /tts/synthesize     |.......######################.|   37.2ms (self   0.04ms)
      tts.piper_infer            |.......######################.|   37.2ms (self  37.18ms)

Tail collector kept=1 spansInTrace=5 services=[labflow-backend, labflow-tts] piiClean=true
TASK 6B AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Diagnosing an unseen hybrid trace (<code>trace-06-hybrid</code>):</strong> Real production slow traces rarely match just one textbook shape. Construct a custom hybrid trace <code>trace-06-hybrid</code> combining TWO simultaneous anomalies — for example, 15 parallel N+1 queries (<code>Promise.all</code> over <code>User.findUnique</code>, where naive sum-of-children exceeds root duration) followed by a 900 ms unaccounted CPU gap, OR a 900 ms gap followed by a 5-way fan-out with one straggler. Extend <code>classifyWaterfall(spans)</code> into <code>classifyWaterfallMulti(spans)</code> that returns an ordered array <code>shapes: [{ shape, suspectSpan, evidence }, ...]</code> containing EVERY matching failure signature (using merged-union duration for parallel N+1 instead of naive sum) without false positives on <code>trace-06-healthy-mixed</code>. <strong>Done when:</strong> your multi-shape classifier detects BOTH embedded failures on your hybrid trace in severity order, still returns <code>[]</code> (or <code>UNKNOWN</code>) on <code>trace-06-healthy-mixed</code>, and preserves all 5 single-shape classifications from Task 4.</li>
  <li><strong>Critical-path highlighter on waterfalls:</strong> Extend <code>renderWaterfall(spans)</code> to compute the exact <strong>critical path</strong> (the chain of non-overlapping spans whose durations determine total request time) and mark critical-path spans with <code>[CRIT]</code> while leaving non-critical fast parallel siblings unmarked (e.g., on <code>trace-05-dashboard-fanout</code>, only the root and <code>Message.count</code> should be marked <code>[CRIT]</code>). <strong>Done when:</strong> running on all 5 traces marks only spans that actually move total latency if shortened.</li>
  <li><strong>Edge anti-DoS sampling guard:</strong> Add a <code>trustPublicTraceparent</code> flag to <code>serve-trace-demo.mjs</code> and simulate an attacker sending 100 requests with forged <code>traceparent: 00-...-...-01</code>. When <code>trustPublicTraceparent=false</code>, strip the untrusted sampled bit at the edge and apply your own deterministic head/tail policy while optionally keeping the external ID only as a span link. <strong>Done when:</strong> 100 forged <code>-01</code> requests do not force 100% sampling on your collector.</li>
  <li><strong>Connect trace IDs to Prometheus exemplars (preview of Chapter 10):</strong> Attach the <code>traceId</code> of the slowest request in each histogram bucket from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a> as an exemplar comment (<code># {trace_id="..."} &lt;val&gt;</code>) on <code>/metrics</code> so you can jump from a p99 spike straight to its waterfall in one click. <strong>Done when:</strong> your histogram bucket line prints a valid 32-hex exemplar <code>trace_id</code> matching a trace stored in <code>TailSamplingCollector</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>How this maps to real backend work:</strong> During an OJT or junior backend role (Node.js / Express / Spring Boot), you will routinely inherit slow endpoints where &quot;DB p99 is 8 ms and CPU is 20%&quot; or get asked to wire OpenTelemetry without blowing up the observability bill. Knowing why <code>--import</code> fixes missing spans, how to read the 5 waterfall shapes in 30 seconds, how to scrub PII from <code>db.statement</code>, and when to ship poor man&#39;s tracing instead of a collector immediately separates engineers who understand systems from those who copy-paste SDK docs.</p>
<ul>
  <li><strong>Interview Q1: &quot;We enabled 1% head sampling on our API, and a customer just reported a 500 error. Why can&#39;t we find their trace, and how do we fix it without storing 100% of traces?&quot;</strong><br><em>Model answer:</em> Head sampling decides at the root span before the request finishes, so any single user report has a 99% chance of being dropped — and a bug must happen 299 times for a 95% chance of catching even one trace. Switch to tail sampling in an OpenTelemetry Collector with policies keeping 100% of <code>ERROR</code> traces, 100% of slow traces (e.g. &gt;= 1,000 ms), and a 1% baseline — retaining all actionable traces at roughly 2% of raw volume — while routing spans by <code>traceID</code> if running multiple collectors.</li>
  <li><strong>Interview Q2: &quot;In a waterfall chart, our parent handler span is 3,900 ms and its child HTTP call is 3,890 ms. Where is the bottleneck, and what if the waterfall has a 1.9-second empty gap instead?&quot;</strong><br><em>Model answer:</em> Always sort by self-time, not raw duration: the handler&#39;s self-time is only 10 ms, meaning it is waiting on the outbound HTTP call (move it off the request path or optimize downstream). A 1.9-second empty gap means uninstrumented work: check event loop lag p99 for synchronous JS CPU work, check DB connection pool <code>waiting</code> count for pool starvation, or add a manual span around uninstrumented native libraries like <code>sharp</code>/<code>ffmpeg</code>.</li>
  <li><strong>Interview Q3: &quot;Should every new Express monolith immediately deploy OpenTelemetry + Grafana Tempo?&quot;</strong><br><em>Model answer:</em> No. Tracing&#39;s value scales with network hops between services you own. For a single-service backend, finish structured logging, correlation IDs, and RED/runtime metrics first, and add poor man&#39;s tracing (a <code>timings</code> array in <code>AsyncLocalStorage</code> plus a per-request DB query counter on the completion log) — ~80% of the value at ~2% of the setup and byte cost. Turn on OpenTelemetry as soon as a second self-owned service enters the request path, or when debugging disputed vendor latency or complex async workers.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Span</span><span class="v">A timed unit of work with <code>traceId</code>, <code>spanId</code>, optional <code>parentSpanId</code>, kind, timestamps, attributes, and status.</span></div>
  <div class="kv"><span class="k">Self-time</span><span class="v">A span&#39;s duration minus the merged interval union of its direct children — prevents negative values under parallel overlap.</span></div>
  <div class="kv"><span class="k">Span kind &amp; Span link</span><span class="v">Five kinds (<code>SERVER</code>, <code>CLIENT</code>, <code>INTERNAL</code>, <code>PRODUCER</code>, <code>CONSUMER</code>) build service maps; span links connect async queue producers to consumers without parent nesting.</span></div>
  <div class="kv"><span class="k">ESM --import preload</span><span class="v">Node flag that runs tracing setup before ESM resolves application modules; in real Node ESM with OpenTelemetry, pair it with an ESM loader hook registered via <code>node:module</code> <code>register()</code>.</span></div>
  <div class="kv"><span class="k">Head vs. Tail sampling</span><span class="v">Head decides at span start (cheap, blind to errors); tail buffers completed traces in a collector to keep 100% of error and slow traces.</span></div>
  <div class="kv"><span class="k">Load-balancing by traceID</span><span class="v">Consistent routing so all spans sharing a <code>traceId</code> land on the same tail-sampling collector, preventing orphan broken traces.</span></div>
  <div class="kv"><span class="k">Waterfall chart</span><span class="v">Timeline view of nested spans exposing five instant failure shapes: N+1 staircase, sequential ladder, gap, long bar, and fan-out straggler.</span></div>
  <div class="kv"><span class="k">Poor man&#39;s tracing</span><span class="v">Accumulating lightweight <code>{name, ms}</code> timings and DB query counts in <code>AsyncLocalStorage</code> and emitting them on the single completion log line.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A trace turns a flat list of correlated logs into a parent-linked tree; always read spans by merged-union <strong>self-time</strong> rather than raw wall duration.</li>
  <li>Auto-instrumentation in Node ESM requires preloading via <code>node --import</code> (plus an ESM loader hook via <code>register()</code> in real OTel), filtering health/metrics/<code>fs</code> noise, monitoring <code>BatchSpanProcessor</code> drops, and scrubbing PII from <code>db.statement</code>.</li>
  <li>1% head sampling needs 299 occurrences for a 95% chance to capture one error; use two-tier tail sampling (Tier 1 gateway <code>loadbalancing</code> by <code>traceID</code> → Tier 2 <code>tail_sampling</code> keeping 100% errors + slow traces + 1% baseline) — and never compute metrics from sampled spans.</li>
  <li>Read waterfalls visually using Lesson 6.4&#39;s four-step order (self-time → repetition → left edges → account for every ms), while automating classification with specific rules first (repetition → gap → fan-out across all direct children → long bar → ladder) — and always validate fixes across repeated runs / p99 metrics.</li>
  <li>Start a single-service backend with poor man&#39;s tracing + a DB query counter, and adopt full OpenTelemetry the moment a second self-owned service (like <code>labflow_tts</code>) enters the request path.</li>
</ul>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔭</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Official Documentation</span><span class="lc-sub">Core concepts for spans, kinds, links, Node.js --import setup, OTLP protocol, and Collector tail sampling.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/concepts/context-propagation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry — Context Propagation</span><span class="lc-sub">How traceId, spanId, and the sampled flag travel across HTTP boundaries via W3C traceparent.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Node.js API — AsyncLocalStorage</span><span class="lc-sub">Official reference for carrying active span context and poor man&#39;s tracing timings safely across async awaits.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why metrics measure distributions while traces explain individual slow paths — and how the pillars reinforce each other.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab thực hành · Trace: thời gian thật sự đi đâu</span>
<h2>Trace trọn đường request trên LabFlow: cây span, nạp --import trong Node, lấy mẫu đuôi, năm hình dạng biểu đồ thác và trace của người nghèo</h2>
<p class="lead">Biến những ca request chậm mù mờ trên LabFlow thành chẩn đoán rõ ràng bằng thuần Node.js (không cài gói ngoài): dựng cây span (khoảng thời gian có cha) và vá lỗi self-time (thời gian tự thân) âm khi chạy song song, tự tay tái hiện lỗi ESM làm mất sạch auto-span nếu quên <code>node --import</code> đồng thời bịt lỗ rò PII trong <code>db.statement</code>, tính toán lấy mẫu đầu/đuôi và vá lỗi chia tách collector theo <code>traceID</code>, đọc và sửa đủ 5 hình dạng biểu đồ thác kèm kiểm chứng phân vị p99, rồi tự viết trace của người nghèo trước khi chạy thật đường gọi 2 dịch vụ <code>labflow_backend</code> → <code>labflow_tts</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi ổn định các chỉ số runtime Node.js ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-5">Lab 5</a>, <strong>LabFlow</strong> (hệ thống đặt phòng lab và ghi chú thí nghiệm đồ án SWP391 chạy trên đúng một VPS 4 nhân / 6 GB RAM — <code>nginx</code> → <code>labflow_backend</code> → <code>postgres</code> + <code>redis</code>, kèm cổng LLM/embedding bên ngoài và một container <code>labflow_tts</code> mới tách riêng để đọc to ghi chú thí nghiệm, giống đúng container TTS thật của <code>cuongthai.com</code> ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">Bài 6.5</a>) gặp liền bốn tình huống về trace (cây vết yêu cầu) trong cùng một sprint:</p>
<ol>
  <li><strong>Request mất 3,9 giây mà log đã ghép vẫn không trả lời được:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-3">Lab 3</a> đã ghép được đủ dòng log của <code>GET /api/v1/notes</code>, còn <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a> báo p99 vọt lên 4 giây. Nhưng danh sách log phẳng theo mốc giờ không cho thấy sự lồng nhau, quan hệ nhân quả hay chạy song song. Tệ hơn, bộ mini-tracer khởi đầu do đồng đội viết bị đứt liên kết cha-con, quên gọi <code>span.end()</code> khi ném lỗi, và tính ra <strong>thời gian tự thân ÂM (<code>-3900 ms</code>)</strong> ngay khi có 5 truy vấn chạy song song dưới một span cha.</li>
  <li><strong>Auto-instrumentation (tự-đo-đạc) trống trơn trong im lặng &amp; lỗ rò PII từ SQL thô:</strong> đồng đội khác thử bật trace kiểu OpenTelemetry và dính liền bốn bẫy kinh điển: nạp file trace bằng lệnh <code>import</code> thường thay vì cờ <code>node --import</code> (nên ESM phân giải module I/O trước khi móc vá kịp gắn — không sinh ra span nào!), để lọt toàn bộ <code>/health</code>, <code>/metrics</code> và hàng nghìn span <code>fs</code> ồn ào, để <code>BatchSpanProcessor</code> (bộ gom lô span) tràn hàng đợi và vứt span trong im lặng mà không đếm số span rơi, và làm rò nguyên địa chỉ email cùng số điện thoại sinh viên trong thuộc tính <code>db.statement</code> đi vòng qua bộ che log của Lab 1!</li>
  <li><strong>Lấy mẫu đầu 1% bỏ sót lỗi thật cả tháng + trace thủng lỗ:</strong> ai đó chọn head sampling (lấy mẫu đầu) 1% cho vừa túi tiền lưu trữ — kết quả là 99% báo lỗi từ sinh viên không tra được trace (một lỗi phải nổ <strong>299 lần</strong> mới có 95% cơ hội bắt được 1 cái!). Khi đội chuyển sang 2 collector chạy tail sampling (lấy mẫu đuôi) sau bộ cân bằng tải xoay vòng, các span của cùng một request rơi sang hai collector khác nhau tạo ra trace mồ côi chỉ có 1 span. Chưa hết, có người còn lấy số span lỗi sau lấy mẫu 1% nhân <code>100</code> để vẽ đồ thị tỉ lệ lỗi — kết quả 83% số phút đọc ra đúng số <code>0</code>!</li>
  <li><strong>Năm route LabFlow chậm đủ năm hình dạng + câu hỏi thật thà &quot;có đáng dùng OTel không?&quot;:</strong> năm file trace thật (<code>/api/v1/notes</code>, <code>/api/v1/posts</code>, <code>/api/v1/feed</code>, <code>POST /api/v1/notes</code>, <code>/api/v1/dashboard</code>) mang đủ 5 chữ ký hình ảnh của <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Bài 6.4</a>. Bạn phải phân loại đúng cả 5, trực tiếp sửa mã cho hai route N+1 và bậc thang tuần tự kèm kiểm chứng p99 trước/sau, cài <strong>poor man&#39;s tracing (trace của người nghèo)</strong> (<code>timed()</code> + đếm truy vấn CSDL) cho tuyến một dịch vụ, rồi bật trace phân tán chuẩn W3C <code>traceparent</code> cho đường gọi 2 dịch vụ sang <code>labflow_tts</code>.</li>
</ol>
<p>Hãy giữ ba liên tưởng đời thường này trong đầu suốt buổi lab:</p>
<ul>
  <li><strong>Trace so với log đã ghép = vé hành lý quét qua từng băng chuyền sân bay so với tờ biên lai chấm công phẳng:</strong> log đã ghép chỉ cho bạn 5 mốc giờ từ 10:00:00.100 tới 10:00:04.012; còn cây trace có <code>parentSpanId</code> cho thấy ngay va-li bị kẹt <em>bên trong</em> chặng băng chuyền B vì phải chờ xe tải C — chứ bản thân băng chuyền B không hề chậm.</li>
  <li><strong>Lấy mẫu đầu so với lấy mẫu đuôi = kiểm tra ngẫu nhiên 1% va-li ngay cửa ra vào so với soi X-quang toàn bộ trước khi xuất cổng:</strong> chặn ngẫu nhiên 1% ngay cửa (head sampling) bỏ lọt 99% đồ cấm; cho mọi va-li qua máy soi X-quang rồi giữ lại 100% ca nghi vấn cộng 1% mẫu chuẩn ngẫu nhiên (tail sampling) bắt trọn mọi sự cố mà chỉ tốn ~2% dung lượng.</li>
  <li><strong>Năm hình dạng biểu đồ thác = đọc phiếu bếp nhà hàng theo dòng thời gian:</strong> bậc thang N+1 = đầu bếp mở tủ lạnh 25 lượt riêng lẻ, mỗi lượt lấy đúng 1 quả trứng; cái thang tuần tự = đứng chờ nồi canh sôi xong hẳn mới chịu thái rau sống; khoảng trống = 20 phút không có phiếu bếp nào vì người nấu duy nhất bị đơ; cột dài = chờ xe giao hàng bên ngoài; toả ra có kẻ tụt hậu = 5 món đặt bếp cùng lúc, 4 món xong trong 2 phút còn đúng 1 miếng bít-tết mất 20 phút.</li>
</ul>
<div class="callout danger">
  <p><strong>Góc bảo mật &amp; riêng tư — hai rủi ro thật khi bật trace:</strong> (1) <strong>Rò PII qua <code>db.statement</code>:</strong> span không đi qua bộ che của logger (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a>) và thường rơi vào kho trace có quyền xem rộng hơn kho log production — câu SQL thô chứa email hay số điện thoại sinh viên sẽ biến thành lỗ rò dữ liệu âm thầm. (2) <strong>Tấn công ép lấy mẫu (forced-sampling DoS) bằng header <code>traceparent</code> giả:</strong> nếu cổng public tin mù header <code>traceparent: 00-&lt;id&gt;-&lt;id&gt;-01</code> từ Internet và để <code>ParentBased</code> giữ mọi request có cờ <code>sampled=1</code>, kẻ xấu chỉ cần gắn cờ <code>-01</code> vào mọi request để ép hệ thống trace 100%, làm tràn RAM collector và đội vọt hoá đơn lưu trữ. Luôn xoá hoặc tự quyết định lại cờ lấy mẫu ở biên public!</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 3–4 giờ (nên chia thành 2 buổi: Buổi 1 làm Nhiệm vụ 1–3 về cây span, nạp <code>--import</code>/PII và lấy mẫu; Buổi 2 làm Nhiệm vụ 4–6 về biểu đồ thác, trace của người nghèo và demo 2 dịch vụ). Lab này luyện đủ cả 5 bài của Chương 6: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">6.1 Một span là một khoảng thời gian có cha</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">6.2 OpenTelemetry trong Node</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">6.3 Lấy mẫu: phép tính chẳng ai chịu làm</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4 Đọc biểu đồ thác: năm hình dạng</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">6.5 Khi nào trace không đáng</a>. Bạn có thể đối chiếu lại <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Bài 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Bài 3.4 (W3C Trace Context)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Bài 5.1 (Độ trễ vòng lặp)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5 — Trace</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-6-toi-uu-vo-ich">Node.js 16.6 — Những phép tối ưu vô ích</a>; phần theo dõi lỗi sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Chương 7</a> và nhảy 3 cú bấm từ bảng theo dõi sang trace ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Chương 10</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Cây span &amp; self-time</span><span class="lz-d">Nối cha-con qua <code>AsyncLocalStorage</code>, đủ 5 loại + queue link, vá self-time âm, đo byte OTLP + gzip ở 50 rps.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">--import &amp; bẫy PII</span><span class="lz-d">Vá thứ tự nạp ESM bằng <code>node --import</code>, lọc probe/<code>fs</code>, đếm span rơi ở <code>BatchSpanProcessor</code>, tẩy PII trong <code>db.statement</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Lấy mẫu đầu &amp; đuôi</span><span class="lz-d">Tính ngưỡng 29/299/2995, cài <code>ParentBased</code> tất định + <code>TailSamplingCollector</code>, vá chia tách collector &amp; bẫy lượng tử hoá.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">5 biểu đồ thác &amp; vá</span><span class="lz-d">Phân loại 5/5 hình dạng trên trace LabFlow, vá N+1 (26→2 truy vấn) và cái thang tuần tự có kiểm chứng p99.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Trace người nghèo</span><span class="lz-d">Viết <code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>, so ~120–220 B phụ trội với trace OTLP 2.492 B ở Nhiệm vụ 1, mã hoá quy tắc chọn OTel trung thực.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Phiếu &amp; 2 dịch vụ thật</span><span class="lz-d">Hoàn thiện 8 mục <code>chan-doan-trace.md</code> và chạy thật <code>labflow_backend</code> (:19546) → <code>labflow_tts</code> (:19547) qua W3C <code>traceparent</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pha nạp trước (--import)</span><span class="lz-v"><code>node --import ./preload-tracer.mjs</code> gắn móc vá lúc nạp TRƯỚC KHI ESM đánh giá <code>lib/fake-io.mjs</code> hay mã app</span></div>
  <div class="lz-layer"><span class="lz-k">labflow_backend (:19546)</span><span class="lz-v">Route một dịch vụ xuất Trace người nghèo (<code>timings</code> + <code>dbQueryCount</code>); route hai dịch vụ mở span <code>SERVER</code>/<code>CLIENT</code> và chèn W3C <code>traceparent</code></span></div>
  <div class="lz-layer"><span class="lz-k">labflow_tts (:19547)</span><span class="lz-v">Bóc header <code>traceparent</code> đến, gắn span <code>SERVER</code> + <code>tts.piper_infer</code> vào đúng <code>traceId</code> và <code>parentSpanId</code></span></div>
  <div class="lz-layer"><span class="lz-k">Bộ gom lô tẩy PII</span><span class="lz-v">Tẩy giá trị SQL thô khỏi <code>db.statement</code>, chặn <code>maxQueueSize</code> tách khỏi đường request, đếm <code>droppedSpans</code></span></div>
  <div class="lz-layer"><span class="lz-k">Collector 2 tầng</span><span class="lz-v">Tầng 1 (gateway) định tuyến nhất quán theo <code>traceID</code> (<code>loadbalancing</code>); Tầng 2 (lấy mẫu đuôi) giữ 100% <code>ERROR</code> + 100% <code>&gt;= 1000ms</code> + 1% mốc rồi xuất sang Tempo</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi dựng được cây span liên kết cha-con bằng <code>AsyncLocalStorage</code>, phân biệt đủ 5 loại span OpenTelemetry cùng span link cho hàng đợi, tính đúng self-time (thời gian tự thân) bằng hợp khoảng khi có con song song, và tính được chi phí byte/GB mỗi ngày ở 50 rps.</li>
  <li>Tôi giải thích được vì sao <code>import</code> tĩnh trong ESM làm vô hiệu bộ tự-đo-đạc, sửa đúng thứ tự nạp bằng <code>node --import</code>, lọc bỏ probe sức khoẻ/<code>fs</code>, chặn hàng đợi <code>BatchSpanProcessor</code> có đếm span rơi, và bịt lỗ rò PII trong <code>db.statement</code>.</li>
  <li>Tôi tính được độ mù của lấy mẫu đầu (29 / 299 / 2.995 lần), cài được bộ lấy mẫu <code>TraceIdRatioBased</code> + <code>ParentBased</code> tất định và <code>TailSamplingCollector</code>, vá được lỗi trace mồ côi bằng <code>routing_key: traceID</code>, và chứng minh được vì sao không bao giờ suy ra chỉ số từ trace đã lấy mẫu.</li>
  <li>Tôi đọc được biểu đồ thác bằng mắt theo đúng thứ tự 4 bước Bài 6.4, cài được bộ phân loại tự động cho đủ 5 hình dạng hỏng hóc lẫn ca bình thường không khớp luật, vá mã N+1 cùng mã tuần tự và xác nhận phân bố thực sự dịch chuyển qua nhiều lượt chạy.</li>
  <li>Tôi tự cài được trace của người nghèo (<code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>) trong ~40 dòng, áp dụng đúng quy tắc trung thực khi nào đáng dùng OTel, và chạy được một trace phân tán thật đi qua hai server HTTP ở cổng <code>19546</code> và <code>19547</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt cả lab khi:</strong></p>
  <ul>
    <li>Cả bảy lệnh kiểm thử (<code>01</code> tới <code>06-triage-and-audit.mjs</code> và <code>serve-trace-demo.mjs</code>) đều in <code>TASK N AUDIT : PASS</code> với mã thoát <code>0</code> mà không sửa bất kỳ tệp runner hay <code>lib/fake-io.mjs</code>, <code>data/five-waterfalls.json</code> nào.</li>
    <li><code>01-span-tree-and-cost.mjs</code> in <code>uniqueTraceIds=1</code>, <code>nestingOk=true</code>, <code>selfTime=90ms</code> (hết lỗi <code>-3900ms</code>), <code>selfTime=1ms</code> trên <code>embed.generate</code>, và đủ bảng GB/ngày ở 50 rps.</li>
    <li><code>02-otel-setup-and-pii.mjs</code> báo lỗi khi chạy thiếu <code>--import</code> (<code>autoClientSpans=0</code>) và đạt khi chạy <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> với <code>exported=5 dropped=3</code> cùng <code>leakedInExport=false</code>.</li>
    <li><code>03-sampling-math-and-tail.mjs</code> in đúng <code>10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995</code>, <code>splitDecisions=0</code>, <code>errors=10/10, slow=10/10</code>, <code>baseline</code> trong khoảng <code>2..25</code>, <code>orphanTraces=0</code>, đạt kiểm 2 tầng <code>configs/otel-collector.yaml</code>, và hiện <code>&gt;= 35/60</code> phút đọc bằng 0 ở bẫy lượng tử hoá.</li>
    <li><code>04-waterfall-shapes-and-fix.mjs</code> phân loại đúng 6/6 trace (5 hình dạng hỏng + <code>trace-06-healthy-mixed</code> trả về <code>UNKNOWN</code>), kéo <code>listNotesHandler</code> từ <code>26</code> truy vấn xuống <code>2</code>, và giảm <code>createPostHandler</code> qua 10 lượt ít nhất 22% ở p50 (<code>&lt; 0.78x</code>) và 18% ở max 10 lượt (<code>&lt; 0.82x</code>).</li>
    <li><code>05-poor-mans-trace-and-rule.mjs</code> bắt được cột dài, khoảng trống CPU (<code>unaccountedMs &gt;= 20ms</code>), N+1 (<code>dbQueryCount=26</code>, <code>nPlusOneWarning=true</code>), giới hạn song song, và đúng 4/4 quyết định chiến lược.</li>
    <li><code>06-triage-and-audit.mjs</code> đạt <code>8/8</code> trên <code>chan-doan-trace.md</code>, và <code>serve-trace-demo.mjs</code> in ra biểu đồ thác phân tán 5 span đi qua <code>[labflow-backend, labflow-tts]</code> với <code>piiClean=true</code>.</li>
  </ul>
</div>
<h4>Sản phẩm nộp bài</h4>
<ul>
  <li>Năm tệp bạn đã chỉnh sửa trong <code>obs-lab-6/</code>: <code>lib/tracing-kit.mjs</code>, <code>preload-tracer.mjs</code>, <code>configs/otel-sdk-config.json</code>, <code>configs/otel-collector.yaml</code>, và <code>chan-doan-trace.md</code> (giữ nguyên <code>lib/fake-io.mjs</code>, <code>data/five-waterfalls.json</code> và cả bảy tệp runner/server).</li>
  <li>Ảnh/output terminal chứng minh <code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6B AUDIT : PASS</code> (kèm lần chạy thiếu <code>--import</code> của Nhiệm vụ 2 để thấy sự khác biệt).</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code> và không cần bật Docker — mọi phần đều dùng module dựng sẵn của Node.js (<code>node:async_hooks</code>, <code>node:crypto</code>, <code>node:zlib</code>, <code>node:http</code>, <code>node:fs</code>). Nhiệm vụ 1–6A không mở cổng mạng nào; Nhiệm vụ 6B bật hai server cục bộ ngắn hạn trên <code>127.0.0.1:19546</code> và <code>127.0.0.1:19547</code> rồi tự đóng sạch dưới 2 giây.</p>
<p class="note-ct"><strong>Ghi chú số đo &amp; mô hình rút gọn:</strong> mọi khối <code>.out</code> bên dưới đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>). Các con số mili-giây cụ thể ở Nhiệm vụ 4, 5, 6B (phụ thuộc lịch hẹn giờ <code>setTimeout</code> của hệ điều hành) và chuỗi <code>traceId</code> ngẫu nhiên ở Nhiệm vụ 6B sẽ hơi khác trên máy bạn — mọi script tự kiểm đều chấm theo bất biến cấu trúc, số lượng và tỉ lệ chứ không ép cứng con số ms của máy soạn. Ngoài ra, <code>lib/fake-io.mjs</code> ở Nhiệm vụ 2 chỉ mô phỏng việc vá lúc nạp module bằng <code>globalThis.__LABFLOW_IO_HOOK__</code> như một mô hình rút gọn không cần cài gói ngoài: với OpenTelemetry thật trong Node.js ESM, cờ <code>--import</code> một mình chưa đủ mà còn cần đăng ký thêm hook nạp module (loader) qua <code>node:module</code> <code>register()</code> (như <code>import-in-the-middle</code>).</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cây thư mục bạn sắp dựng trong <code>obs-lab-6/</code>:</p>
<pre><code class="language-text">obs-lab-6/
├── configs/
│   ├── otel-sdk-config.json          # HỎNG: thiếu ignoreIncomingRoutes, bật fs, bật enhancedDatabaseReporting
│   └── otel-collector.yaml           # HỎNG: thiếu chính sách tail_sampling &amp; loadbalancing routing_key: traceID
├── data/
│   └── five-waterfalls.json          # 5 trace thật của LabFlow (N+1, Thang tuần tự, Khoảng trống, Cột dài, Toả ra)
├── lib/
│   ├── fake-io.mjs                   # KHÔNG SỬA — chộp móc vá ngay lúc module nạp (chứng minh ESM vs --import)
│   └── tracing-kit.mjs               # Bộ khung trace khởi đầu có LỖI &amp; TODO cho Nhiệm vụ 1–5
├── preload-tracer.mjs                # Tệp nạp trước cho &#96;node --import ./preload-tracer.mjs&#96; (Nhiệm vụ 2)
├── chan-doan-trace.md                # Phiếu chẩn đoán &amp; kiến trúc Chương 6 gồm 8 mục (Nhiệm vụ 6A)
├── 01-span-tree-and-cost.mjs         # Runner Nhiệm vụ 1: cây span, 5 loại + link, self-time chuẩn, chi phí OTLP
├── 02-otel-setup-and-pii.mjs         # Runner Nhiệm vụ 2: thứ tự nạp --import, cấu hình SDK, rơi lô, bẫy PII
├── 03-sampling-math-and-tail.mjs     # Runner Nhiệm vụ 3: phép tính 50 rps, ParentBased, TailSampler, chia collector
├── 04-waterfall-shapes-and-fix.mjs   # Runner Nhiệm vụ 4: vẽ &amp; phân loại 5 hình dạng + vá N+1 &amp; Thang tuần tự
├── 05-poor-mans-trace-and-rule.mjs   # Runner Nhiệm vụ 5: timed() + dbQueryCount + so byte + quy tắc quyết định
├── 06-triage-and-audit.mjs           # Runner Nhiệm vụ 6A: tự chấm đủ 8 mục phiếu chẩn đoán
└── serve-trace-demo.mjs              # Demo sống Nhiệm vụ 6B: labflow_backend (:19546) -&gt; labflow_tts (:19547)</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách sao chép và chạy duy nhất khối lệnh bash bên dưới trong terminal. Mọi tệp mã khởi đầu, cấu hình hỏng, dữ liệu mẫu, phiếu chẩn đoán và script kiểm đều nằm đầy đủ bên trong:</p>
<pre><code class="language-bash">mkdir -p obs-lab-6/configs obs-lab-6/data obs-lab-6/lib

cat &lt;&lt;'EOF' &gt; obs-lab-6/configs/otel-sdk-config.json
{
  "serviceName": "labflow-backend",
  "serviceVersion": "1.6.0",
  "environment": "production",
  "otlpEndpoint": "http://otel-collector:4318/v1/traces",
  "ignoreIncomingRoutes": [],
  "instrumentations": {
    "http": { "enabled": true },
    "express": { "enabled": true },
    "fs": { "enabled": true },
    "prisma": {
      "enabled": true,
      "enhancedDatabaseReporting": true
    }
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/configs/otel-collector.yaml
# LabFlow OpenTelemetry Collector config (BROKEN - fix in Task 3)
# Production multi-collector tail sampling requires TWO separate collector tiers:
#   Tier 1 (Gateway): otlp -&gt; loadbalancing (routing_key: traceID)
#   Tier 2 (Tail-Sampling workers): otlp -&gt; tail_sampling -&gt; batch -&gt; otlp/tempo
#
# Bugs to fix:
# 1. Tier 1 (Gateway): add &#96;loadbalancing&#96; exporter with &#96;routing_key: traceID&#96;
#    and wire &#96;exporters: [loadbalancing]&#96; in its traces pipeline so every span
#    of one trace lands on the exact same Tier 2 collector.
# 2. Tier 2 (Tail-Sampling): add &#96;tail_sampling&#96; processor with &#96;decision_wait: 10s&#96;,
#    &#96;num_traces: 50000&#96;, and 3 policies:
#      - keep-all-errors (type: status_code, status_code: { status_codes: [ERROR] })
#      - keep-slow (type: latency, latency: { threshold_ms: 1000 })
#      - keep-a-baseline (type: probabilistic, probabilistic: { sampling_percentage: 1 })
#    and wire &#96;processors: [tail_sampling, batch]&#96; -&gt; &#96;exporters: [otlp/tempo]&#96;.
#
# Use &#96;---&#96; to separate Tier 1 and Tier 2 YAML documents in this file.

# Tier 1 — Gateway Collector (TODO Task 3: add loadbalancing exporter &amp; wire pipeline)
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  otlp/tempo:
    endpoint: tempo:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp/tempo]
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/data/five-waterfalls.json
{
  "traces": [
    {
      "id": "trace-01-notes-n1",
      "route": "GET /api/v1/notes",
      "description": "Students loading course notes list — db_query_duration p99 is 8ms, yet route takes 220ms",
      "spans": [
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000001", "parentSpanId": null, "name": "GET /api/v1/notes", "kind": "SERVER", "startMs": 0, "endMs": 220, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000002", "parentSpanId": "s000000000000001", "name": "prisma:query Note.findMany", "kind": "CLIENT", "startMs": 2, "endMs": 14, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000010", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 15, "endMs": 23, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000011", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 23, "endMs": 31, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000012", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 31, "endMs": 39, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000013", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 39, "endMs": 47, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000014", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 47, "endMs": 55, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000015", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 55, "endMs": 63, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000016", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 63, "endMs": 71, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000017", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 71, "endMs": 79, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000018", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 79, "endMs": 87, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000019", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 87, "endMs": 95, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000020", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 95, "endMs": 103, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000021", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 103, "endMs": 111, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000022", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 111, "endMs": 119, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000023", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 119, "endMs": 127, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000024", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 127, "endMs": 135, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000025", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 135, "endMs": 143, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000026", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 143, "endMs": 151, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000027", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 151, "endMs": 159, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000028", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 159, "endMs": 167, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000029", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 167, "endMs": 175, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000030", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 175, "endMs": 183, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000031", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 183, "endMs": 191, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000032", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 191, "endMs": 199, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000033", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 199, "endMs": 207, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000034", "parentSpanId": "s000000000000001", "name": "prisma:query User.findUnique", "kind": "CLIENT", "startMs": 207, "endMs": 215, "status": "OK" },
        { "traceId": "aa110000000000000000000000000001", "spanId": "s000000000000099", "parentSpanId": "s000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 216, "endMs": 220, "status": "OK" }
      ]
    },
    {
      "id": "trace-02-posts-ladder",
      "route": "POST /api/v1/posts",
      "description": "Publishing a lab report with image + embedding — independent steps waited one after another",
      "spans": [
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000001", "parentSpanId": null, "name": "POST /api/v1/posts", "kind": "SERVER", "startMs": 0, "endMs": 1240, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000002", "parentSpanId": "p000000000000001", "name": "upload.toR2", "kind": "CLIENT", "startMs": 10, "endMs": 390, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000003", "parentSpanId": "p000000000000001", "name": "image.generateThumbnail", "kind": "INTERNAL", "startMs": 395, "endMs": 815, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000004", "parentSpanId": "p000000000000001", "name": "embed.generate", "kind": "CLIENT", "startMs": 820, "endMs": 1210, "status": "OK" },
        { "traceId": "bb220000000000000000000000000002", "spanId": "p000000000000005", "parentSpanId": "p000000000000001", "name": "prisma:query Post.create", "kind": "CLIENT", "startMs": 1218, "endMs": 1230, "status": "OK" }
      ]
    },
    {
      "id": "trace-03-feed-gap",
      "route": "GET /api/v1/feed",
      "description": "Lab activity feed takes 2100ms, yet DB + auth + serialise add up to only 42ms",
      "spans": [
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000001", "parentSpanId": null, "name": "GET /api/v1/feed", "kind": "SERVER", "startMs": 0, "endMs": 2100, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000002", "parentSpanId": "f000000000000001", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 2, "endMs": 6, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000003", "parentSpanId": "f000000000000001", "name": "prisma:query Post.findMany", "kind": "CLIENT", "startMs": 8, "endMs": 38, "status": "OK" },
        { "traceId": "cc330000000000000000000000000003", "spanId": "f000000000000004", "parentSpanId": "f000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 2088, "endMs": 2096, "status": "OK" }
      ]
    },
    {
      "id": "trace-04-notes-longbar",
      "route": "POST /api/v1/notes",
      "description": "Saving a note takes 3912ms — embed.generate looks slow until you see its child",
      "spans": [
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000001", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 0, "endMs": 3912, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000002", "parentSpanId": "n000000000000001", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 0, "endMs": 4, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000003", "parentSpanId": "n000000000000001", "name": "prisma:query Note.findMany", "kind": "CLIENT", "startMs": 4, "endMs": 16, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000004", "parentSpanId": "n000000000000001", "name": "embed.generate", "kind": "INTERNAL", "startMs": 16, "endMs": 3906, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000005", "parentSpanId": "n000000000000004", "name": "POST modelapi.vn", "kind": "CLIENT", "startMs": 17, "endMs": 3906, "status": "OK" },
        { "traceId": "dd440000000000000000000000000004", "spanId": "n000000000000006", "parentSpanId": "n000000000000001", "name": "response.serialise", "kind": "INTERNAL", "startMs": 3906, "endMs": 3912, "status": "OK" }
      ]
    },
    {
      "id": "trace-05-dashboard-fanout",
      "route": "GET /api/v1/dashboard",
      "description": "Five parallel count queries via Promise.all — four finish in ~20ms, one straggler takes 1170ms",
      "spans": [
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000001", "parentSpanId": null, "name": "GET /api/v1/dashboard", "kind": "SERVER", "startMs": 0, "endMs": 1185, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000002", "parentSpanId": "d000000000000001", "name": "prisma:query Note.count", "kind": "CLIENT", "startMs": 10, "endMs": 28, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000003", "parentSpanId": "d000000000000001", "name": "prisma:query Post.count", "kind": "CLIENT", "startMs": 10, "endMs": 32, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000004", "parentSpanId": "d000000000000001", "name": "prisma:query Course.count", "kind": "CLIENT", "startMs": 10, "endMs": 29, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000005", "parentSpanId": "d000000000000001", "name": "prisma:query Message.count", "kind": "CLIENT", "startMs": 10, "endMs": 1180, "status": "OK" },
        { "traceId": "ee550000000000000000000000000005", "spanId": "d000000000000006", "parentSpanId": "d000000000000001", "name": "prisma:query Media.count", "kind": "CLIENT", "startMs": 10, "endMs": 31, "status": "OK" }
      ]
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/chan-doan-trace.md
# LabFlow Chapter 6 — Trace Diagnostics &amp; Architecture Worksheet
# Fill every value after the colon on a single line (replace TODO).

SELF_TIME_BUG: TODO
ESM_IMPORT_ORDER: TODO
PII_TRAP_SPAN: TODO
HEAD_SAMPLING_95: TODO
TAIL_COLLECTOR_SPLIT: TODO
WATERFALL_GAP_DIAGNOSIS: TODO
SINGLE_TRACE_TRAP: TODO
LABFLOW_TRIGGER: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/lib/fake-io.mjs
// Simulated HTTP &amp; Prisma I/O target module (DO NOT EDIT).
// Captures whatever instrumentation hook was ALREADY registered when this
// module was first evaluated — the exact mechanism of Node module-load patching.
const hook = globalThis.__LABFLOW_IO_HOOK__ ?? null;

async function rawHttpRequest(host, path, delayMs = 8) {
  await new Promise((r) =&gt; setTimeout(r, delayMs));
  return { host, path, status: 200, bytes: 512 };
}

async function rawDbQuery(model, action, statement, delayMs = 5) {
  await new Promise((r) =&gt; setTimeout(r, delayMs));
  return { model, action, statement, rows: 3 };
}

export const ioAutoInstrumented = Boolean(hook);
export const httpRequest = hook ? hook.wrapHttp(rawHttpRequest) : rawHttpRequest;
export const dbQuery = hook ? hook.wrapDb(rawDbQuery) : rawDbQuery;
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/preload-tracer.mjs
// Preload tracing hook — run via: node --import ./preload-tracer.mjs &lt;script&gt;
// TODO Task 2: register globalThis.__LABFLOW_IO_HOOK__ BEFORE app modules load.
// The hook object must provide:
//   wrapHttp(rawFn): opens a CLIENT span named &#96;HTTP GET &#36;{host}&#36;{path}&#96; with
//                    attributes { 'net.peer.name': host, 'http.target': path }
//   wrapDb(rawFn):   opens a CLIENT span named &#96;prisma:query &#36;{model}.&#36;{action}&#96;
//                    with attributes { 'db.system': 'postgresql', 'db.statement': statement }
// Both wrappers should use globalThis.__LABFLOW_AUTO_TRACER__ (when set by the test)
// or record into globalThis.__LABFLOW_AUTO_SPANS__ (an array).
//
// Starter bug: nothing is registered yet!
globalThis.__LABFLOW_PRELOAD_RAN__ = true;
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/lib/tracing-kit.mjs
// LabFlow Chapter 6 Starter Tracing Kit (CONTAINS INTENTIONAL BUGS &amp; TODOs).
// Complete Tasks 1 through 5 here so every runner script passes its audit.
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export const SPAN_KINDS = Object.freeze({
  SERVER: 'SERVER',
  CLIENT: 'CLIENT',
  INTERNAL: 'INTERNAL',
  PRODUCER: 'PRODUCER',
  CONSUMER: 'CONSUMER',
});

export function generateTraceId() {
  return randomBytes(16).toString('hex');
}

export function generateSpanId() {
  return randomBytes(8).toString('hex');
}

// ============================================================================
// TASK 1 — Span tree, 4 core fields, 5 kinds + links, TRUE self-time &amp; OTLP cost
// ============================================================================

export class MiniTracer {
  constructor(serviceName = 'labflow-backend') {
    this.serviceName = serviceName;
    this.als = new AsyncLocalStorage();
    this.spans = [];
  }

  getActiveSpan() {
    return this.als.getStore() ?? null;
  }

  // TODO Task 1: inherit traceId and parentSpanId from the active span (or options.parent),
  // preserve span kind + links (for PRODUCER -&gt; CONSUMER queue boundaries),
  // run fn(span) inside this.als.run(span, ...), and ALWAYS end the span in finally!
  // Starter bug: ignores active parent context and forgets to end on error.
  async startActiveSpan(name, optionsOrFn, maybeFn) {
    const options = typeof optionsOrFn === 'function' ? {} : (optionsOrFn ?? {});
    const fn = typeof optionsOrFn === 'function' ? optionsOrFn : maybeFn;
    const span = {
      traceId: options.traceId ?? generateTraceId(),
      spanId: generateSpanId(),
      parentSpanId: null,
      name,
      kind: options.kind ?? SPAN_KINDS.INTERNAL,
      serviceName: this.serviceName,
      startMs: Number(process.hrtime.bigint()) / 1e6,
      endMs: null,
      attributes: { ...(options.attributes ?? {}) },
      links: options.links ? [...options.links] : [],
      events: [],
      status: 'UNSET',
      ended: false,
      setAttribute(k, v) { this.attributes[k] = v; },
      recordException(err) {
        this.events.push({ name: 'exception', message: err?.message ?? String(err) });
      },
      setStatus(code) { this.status = code; },
      end() {
        if (this.ended) return;
        this.endMs = Number(process.hrtime.bigint()) / 1e6;
        this.ended = true;
      },
    };
    this.spans.push(span);
    const result = await fn(span);
    span.end();
    return result;
  }
}

// TODO Task 1: Fix the Lesson 6.1 negative self-time bug!
// Starter bug naively subtracts the SUM of direct children durations, which turns
// NEGATIVE when parallel children overlap (e.g., 5 x 1000ms under a 1100ms parent = -3900ms).
// Fix: clamp direct children intervals to [span.startMs, span.endMs], sort &amp; merge
// overlapping intervals into a union, then return spanDuration - unionChildrenDuration.
export function computeSelfTimeMs(span, allSpans) {
  const duration = Math.max(0, span.endMs - span.startMs);
  const directChildren = allSpans.filter((s) =&gt; s.parentSpanId === span.spanId);
  const childSum = directChildren.reduce((acc, c) =&gt; acc + Math.max(0, c.endMs - c.startMs), 0);
  return Math.round((duration - childSum) * 100) / 100;
}

export function validateSpanNesting(allSpans) {
  const byId = new Map(allSpans.map((s) =&gt; [s.spanId, s]));
  const violations = [];
  for (const s of allSpans) {
    if (s.endMs == null || s.endMs &lt; s.startMs) {
      violations.push(&#96;span &#36;{s.name} not ended cleanly&#96;);
      continue;
    }
    if (s.parentSpanId) {
      const parent = byId.get(s.parentSpanId);
      if (!parent) violations.push(&#96;orphan span &#36;{s.name}: missing parent &#36;{s.parentSpanId}&#96;);
      else if (s.endMs &gt; parent.endMs + 0.01) {
        violations.push(&#96;child &#36;{s.name} ended after parent &#36;{parent.name}&#96;);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

// TODO Task 1: Calculate OTLP trace byte size, real gzip compression ratio, and daily GB
// at a given rps across sampleRates (e.g. [1, 0.1, 0.01, 0.001]).
// Starter bug: returns placeholder zeros.
export function estimateTraceVolume(otlpTraceObject, rps = 50, sampleRates = [1, 0.1, 0.01, 0.001]) {
  const rawJson = JSON.stringify(otlpTraceObject);
  const bytesPerTrace = Buffer.byteLength(rawJson, 'utf8');
  return {
    spanCount: otlpTraceObject.spans?.length ?? 0,
    bytesPerTrace,
    bytesPerSpan: 0,
    vsLogMultiple: 0,
    measuredGzipRatio: 1,
    rows: sampleRates.map((rate) =&gt; ({
      rate,
      tracesPerDay: 0,
      rawGbPerDay: 0,
      gzipGbPerDay: 0,
    })),
  };
}

// ============================================================================
// TASK 2 — OpenTelemetry setup, ignore probes, BatchSpanProcessor &amp; PII trap
// ============================================================================

// TODO Task 2: ignore health/metrics routes even when query strings are attached
// (e.g., /health/ready?probe=1). Starter bug: returns false for everything.
export function shouldIgnoreIncomingRequest(url, sdkConfig) {
  void url;
  void sdkConfig;
  return false;
}

// TODO Task 2: Fix Lesson 6.2 PII trap!
// If sdkConfig.instrumentations.prisma.enhancedDatabaseReporting is false (or always as
// defense-in-depth), scrub raw SQL literals (emails, quoted strings, long digit sequences)
// inside attributes['db.statement'] so exported spans never leak user PII.
// Starter bug: returns attributes untouched.
export function sanitizeSpanAttributes(attributes, sdkConfig) {
  void sdkConfig;
  return { ...(attributes ?? {}) };
}

// TODO Task 2: Implement a bounded BatchSpanProcessor that:
// 1. Runs sanitizeSpanAttributes() before queueing
// 2. Drops incoming spans when queue.length &gt;= maxQueueSize AND increments droppedSpans
// 3. Flushes in chunks of maxExportBatchSize off the request path
// Starter bug: unbounded queue, never sanitizes, never tracks droppedSpans.
export class BatchSpanProcessor {
  constructor(exporter, options = {}) {
    this.exporter = exporter;
    this.sdkConfig = options.sdkConfig ?? {};
    this.maxQueueSize = options.maxQueueSize ?? 2048;
    this.maxExportBatchSize = options.maxExportBatchSize ?? 512;
    this.queue = [];
    this.droppedSpans = 0;
    this.exportedSpans = 0;
    this.exportBatches = 0;
  }

  onEnd(span) {
    this.queue.push(span);
  }

  async flush() {
    while (this.queue.length &gt; 0) {
      const batch = this.queue.splice(0, this.maxExportBatchSize);
      await this.exporter(batch);
      this.exportedSpans += batch.length;
      this.exportBatches += 1;
    }
  }

  getStats() {
    return {
      queued: this.queue.length,
      exportedSpans: this.exportedSpans,
      droppedSpans: this.droppedSpans,
      exportBatches: this.exportBatches,
    };
  }
}

// ============================================================================
// TASK 3 — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling &amp; trap
// ============================================================================

// TODO Task 3: Exact number of error occurrences needed for 95% chance of capturing
// at least 1 trace under head sampling rate r (derive from 1 - (1 - r)^n &gt;= 0.95).
// Starter bug: returns 0.
export function errorsNeededFor95PctCapture(sampleRate) {
  void sampleRate;
  return 0;
}

// TODO Task 3: Compute daily error trace capture table at rps (e.g. 50 rps = 4.32M req/day).
export function computeHeadSamplingTable(rps, errorRates, sampleRates) {
  const reqsPerDay = rps * 86400;
  return {
    reqsPerDay,
    rows: errorRates.map((errRate) =&gt; ({
      errorRate: errRate,
      errorsPerDay: Math.round(reqsPerDay * errRate),
      captured: Object.fromEntries(sampleRates.map((sr) =&gt; [String(sr), 0])),
    })),
  };
}

// TODO Task 3: Deterministic TraceIdRatioBased head sampler.
// Starter bug: uses Math.random(), so two services seeing the same traceId disagree!
export function traceIdRatioSample(traceId, ratio) {
  void traceId;
  return Math.random() &lt; ratio;
}

// TODO Task 3: ParentBased wrapper — if parentSampled is boolean (from traceparent flags),
// follow parent's decision; otherwise decide at root using traceIdRatioSample(traceId, ratio).
// Starter bug: ignores parentSampled and rolls independently!
export function parentBasedSample({ traceId, parentSampled, ratio }) {
  void parentSampled;
  return traceIdRatioSample(traceId, ratio);
}

// TODO Task 3: Route spans consistently by traceId so all spans of one trace hit
// the SAME tail-sampling collector instance (fixes "broken / orphan trace" split).
// Starter bug: uses round-robin index, splitting one trace across collectors!
let rrCounter = 0;
export function routeSpanToCollector(span, numCollectors) {
  void span;
  const idx = rrCounter % numCollectors;
  rrCounter += 1;
  return idx;
}

// TODO Task 3: Complete TailSamplingCollector policies:
// Keep a trace if ANY of:
//   1. keep-all-errors: any span has status === 'ERROR'
//   2. keep-slow: total trace duration &gt;= latencyThresholdMs (default 1000)
//   3. keep-a-baseline: traceIdRatioSample(traceId, baselineRatio) (default 0.01)
// Also enforce numTraces capacity limit (track evictedTraces if exceeded).
export class TailSamplingCollector {
  constructor(options = {}) {
    this.latencyThresholdMs = options.latencyThresholdMs ?? 1000;
    this.baselineRatio = options.baselineRatio ?? 0.01;
    this.numTraces = options.numTraces ?? 50000;
    this.buffer = new Map();
    this.keptTraces = [];
    this.droppedTraces = 0;
    this.evictedTraces = 0;
  }

  ingest(span) {
    if (!this.buffer.has(span.traceId)) {
      if (this.buffer.size &gt;= this.numTraces) {
        const oldestKey = this.buffer.keys().next().value;
        this.buffer.delete(oldestKey);
        this.evictedTraces += 1;
      }
      this.buffer.set(span.traceId, []);
    }
    this.buffer.get(span.traceId).push(span);
  }

  evaluateAll() {
    // Starter bug: drops everything instead of applying the 3 tail-sampling policies!
    for (const [traceId] of this.buffer) {
      void traceId;
      this.droppedTraces += 1;
    }
    this.buffer.clear();
    return {
      kept: this.keptTraces.length,
      dropped: this.droppedTraces,
      evicted: this.evictedTraces,
    };
  }
}

// TODO Task 3 (Trap): Quantify why deriving error counts from 1%-sampled traces
// breaks alerting (multiplying sampled errors by 1/sampleRate creates 0 / 100 / 200 steps).
export function analyzeSamplingQuantization(minuteBuckets, sampleRate = 0.01) {
  const multiplier = Math.round(1 / sampleRate);
  let zeroMinutes = 0;
  let maxEstimated = 0;
  let totalTrueErrors = 0;
  for (const b of minuteBuckets) {
    totalTrueErrors += b.trueErrors;
    const est = b.sampledErrors * multiplier;
    if (est === 0) zeroMinutes += 1;
    if (est &gt; maxEstimated) maxEstimated = est;
  }
  return {
    minutes: minuteBuckets.length,
    avgTrueErrorsPerMin: Math.round((totalTrueErrors / minuteBuckets.length) * 10) / 10,
    zeroReadingMinutes: zeroMinutes,
    zeroReadingPct: Math.round((zeroMinutes / minuteBuckets.length) * 1000) / 10,
    maxEstimatedErrorsInOneMin: maxEstimated,
    stepSize: multiplier,
  };
}

// ============================================================================
// TASK 4 — Waterfall rendering, 5-shape classifier &amp; fixing N+1 / Ladder code
// ============================================================================

export function renderWaterfall(spans, barWidth = 36) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
  const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
  const total = Math.max(1, maxEnd - minStart);
  const byParent = new Map();
  for (const s of spans) {
    const key = s.parentSpanId ?? '__ROOT__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(s);
  }
  for (const list of byParent.values()) list.sort((a, b) =&gt; a.startMs - b.startMs);

  const lines = [];
  function walk(span, depth) {
    const dur = Math.round((span.endMs - span.startMs) * 10) / 10;
    const selfMs = computeSelfTimeMs(span, spans);
    const offsetChars = Math.floor(((span.startMs - minStart) / total) * barWidth);
    const lenChars = Math.max(1, Math.round(((span.endMs - span.startMs) / total) * barWidth));
    const bar =
      '.'.repeat(Math.min(barWidth - 1, offsetChars)) +
      '#'.repeat(Math.min(barWidth - offsetChars, lenChars)) +
      '.'.repeat(Math.max(0, barWidth - offsetChars - lenChars));
    const indent = '  '.repeat(depth);
    const label = &#96;&#36;{indent}&#36;{span.name}&#96;.slice(0, 32).padEnd(32);
    lines.push(&#96;&#36;{label} |&#36;{bar}| &#36;{String(dur).padStart(6)}ms (self &#36;{String(selfMs).padStart(6)}ms)&#96;);
    for (const child of byParent.get(span.spanId) ?? []) walk(child, depth + 1);
  }
  if (root) walk(root, 0);
  return lines.join('&#92;n');
}

// TODO Task 4: Classify a trace into one of Lesson 6.4's 5 failure shapes (or 'UNKNOWN' if none match):
//   'N_PLUS_ONE_STAIRCASE' | 'UNACCOUNTED_GAP' | 'FANOUT_STRAGGLER' | 'LONG_BAR' | 'SEQUENTIAL_LADDER' | 'UNKNOWN'
// Note: automated rule priority differs from Lesson 6.4's human 4-step reading order so specific
// patterns (N+1, gap, fan-out straggler) are checked before broad rules (long bar, ladder).
// Return { shape, suspectSpan, evidence }.
// Starter bug: always returns 'UNKNOWN'.
export function classifyWaterfall(spans) {
  void spans;
  return { shape: 'UNKNOWN', suspectSpan: null, evidence: 'not implemented' };
}

// TODO Task 4 (Bug Fix 1): Fix the N+1 query staircase!
// Starter bug queries each note's author inside a loop (26 DB queries).
// Fix: batch the author lookup so total DB queries &lt;= 2 while preserving exact output shape.
export async function listNotesHandler(db) {
  const notes = await db.findManyNotes(25);
  const enriched = [];
  for (const note of notes) {
    const author = await db.findUserById(note.authorId);
    enriched.push({ id: note.id, title: note.title, authorName: author.name });
  }
  return enriched;
}

// TODO Task 4 (Bug Fix 2): Fix the sequential ladder!
// Keep dependent steps sequential (thumbnail needs uploaded key), while overlapping
// independent work concurrently so p50 drops &gt;= 22% and 10-run max drops &gt;= 18%.
// Starter bug awaits all steps one after another.
export async function createPostHandler(services, post) {
  const uploaded = await services.uploadToR2(post.imageBytes);
  const thumb = await services.generateThumbnail(uploaded.key);
  const embedding = await services.generateEmbedding(post.text);
  const saved = await services.savePost({ title: post.title, thumbUrl: thumb.url, dims: embedding.dims });
  return saved;
}

// ============================================================================
// TASK 5 — Poor Man's Tracing (AsyncLocalStorage timed()) &amp; Decision Rule
// ============================================================================

const requestTimingsAls = new AsyncLocalStorage();

export function currentTimingsContext() {
  return requestTimingsAls.getStore() ?? null;
}

export function runWithRequestTimings(meta, fn) {
  const ctx = {
    requestId: meta.requestId ?? &#96;req_&#36;{randomBytes(6).toString('hex')}&#96;,
    route: meta.route ?? 'unknown',
    timings: [],
    dbQueryCount: 0,
  };
  return requestTimingsAls.run(ctx, () =&gt; fn(ctx));
}

// TODO Task 5: Implement Poor Man's Tracing &#96;timed(name, fn)&#96; from Lesson 6.5!
// Measure duration with process.hrtime.bigint() inside try/finally and push
// { name, ms } (rounded to 1 decimal) onto ctx.timings.
// Starter bug: runs fn() without recording any timing.
export async function timed(name, fn) {
  void name;
  return fn();
}

export function recordDbQuery() {
  const ctx = currentTimingsContext();
  if (ctx) ctx.dbQueryCount += 1;
}

// TODO Task 5: Build the single request-completed JSON log object with:
//   ts, level, msg: 'request completed', route, status, ms, requestId,
//   timings, dbQueryCount, unaccountedMs, parallelOverlapDetected, nPlusOneWarning
// Starter bug: omits timings, unaccountedMs, and nPlusOneWarning.
export function buildCompletionLogLine({ status = 200, totalMs }) {
  const ctx = currentTimingsContext();
  return {
    ts: new Date().toISOString(),
    level: 'info',
    msg: 'request completed',
    route: ctx?.route ?? 'unknown',
    status,
    ms: Math.round(totalMs * 10) / 10,
    requestId: ctx?.requestId ?? null,
  };
}

// TODO Task 5: Encode Lesson 6.5's honest decision rule!
// Return { strategy, reason } where strategy is one of:
//   'FULL_OTEL_TRACING' | 'POOR_MANS_TRACING' | 'LOGS_AND_METRICS_ONLY'
// Rules:
//   - If ownServicesOnPath &gt;= 2 OR vendorLatencyDispute OR asyncQueueTraceGap -&gt; 'FULL_OTEL_TRACING'
//   - Else if isStandaloneCron &amp;&amp; !hasOutboundServiceHops -&gt; 'LOGS_AND_METRICS_ONLY'
//   - Else -&gt; 'POOR_MANS_TRACING'
export function decideTracingStrategy(profile) {
  void profile;
  return { strategy: 'UNKNOWN', reason: 'not implemented' };
}

// Helper for W3C traceparent parsing &amp; building (reused from Chapter 3, used in Task 6B)
export function parseTraceparent(header) {
  if (typeof header !== 'string') return null;
  const m = header.trim().match(/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/);
  if (!m) return null;
  const [, traceId, parentSpanId, flags] = m;
  if (/^0+$/.test(traceId) || /^0+$/.test(parentSpanId)) return null;
  return { traceId, parentSpanId, sampled: (parseInt(flags, 16) &amp; 1) === 1 };
}

export function buildTraceparent(traceId, spanId, sampled = true) {
  return &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampled ? '01' : '00'}&#96;;
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/01-span-tree-and-cost.mjs
// Task 1 Runner (DO NOT EDIT) — Span tree, 4 fields, 5 kinds + links, self-time &amp; OTLP cost
import {
  MiniTracer,
  SPAN_KINDS,
  computeSelfTimeMs,
  validateSpanNesting,
  estimateTraceVolume,
} from './lib/tracing-kit.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

console.log('=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===');

// 1. Build a real nested 6-span trace + async queue PRODUCER -&gt; CONSUMER link
const tracer = new MiniTracer('labflow-backend');
let producerContext = null;

await tracer.startActiveSpan('GET /api/v1/notes', { kind: SPAN_KINDS.SERVER, attributes: { 'http.route': '/api/v1/notes' } }, async (root) =&gt; {
  await tracer.startActiveSpan('auth.verifyJwt', { kind: SPAN_KINDS.INTERNAL }, async () =&gt; {
    await sleep(4);
  });
  await tracer.startActiveSpan('prisma:query Note.findMany', { kind: SPAN_KINDS.CLIENT, attributes: { 'db.system': 'postgresql', 'db.rows': 12 } }, async () =&gt; {
    await sleep(8);
  });
  await tracer.startActiveSpan('embed.generate', { kind: SPAN_KINDS.INTERNAL, attributes: { 'embed.chars': 4210 } }, async () =&gt; {
    await tracer.startActiveSpan('POST modelapi.vn', { kind: SPAN_KINDS.CLIENT, attributes: { 'net.peer.name': 'modelapi.vn' } }, async () =&gt; {
      await sleep(30);
    });
  });
  await tracer.startActiveSpan('queue.publish embed_jobs', { kind: SPAN_KINDS.PRODUCER }, async (pSpan) =&gt; {
    producerContext = { traceId: pSpan.traceId, spanId: pSpan.spanId };
    await sleep(2);
  });
  root.setAttribute('http.status_code', 200);
});

// Async worker picks up job later -&gt; linked via span LINK (NOT parentSpanId)
const workerTracer = new MiniTracer('labflow-worker');
await workerTracer.startActiveSpan(
  'queue.consume embed_jobs',
  { kind: SPAN_KINDS.CONSUMER, links: producerContext ? [producerContext] : [] },
  async () =&gt; {
    await sleep(5);
  },
);

const reqSpans = tracer.spans;
const uniqueTraceIds = new Set(reqSpans.map((s) =&gt; s.traceId));
const rootSpan = reqSpans[0];
const embedSpan = reqSpans.find((s) =&gt; s.name === 'embed.generate');
const gatewaySpan = reqSpans.find((s) =&gt; s.name === 'POST modelapi.vn');
const consumerSpan = workerTracer.spans[0];

const nesting = validateSpanNesting(reqSpans);
const all5Kinds = new Set([...reqSpans, ...workerTracer.spans].map((s) =&gt; s.kind));
const sharedTraceOk = uniqueTraceIds.size === 1;
const parentLinksOk =
  rootSpan.parentSpanId === null &amp;&amp;
  embedSpan?.parentSpanId === rootSpan.spanId &amp;&amp;
  gatewaySpan?.parentSpanId === embedSpan?.spanId;
const queueLinkOk =
  consumerSpan.kind === SPAN_KINDS.CONSUMER &amp;&amp;
  consumerSpan.parentSpanId === null &amp;&amp;
  consumerSpan.links.length === 1 &amp;&amp;
  consumerSpan.links[0].traceId === producerContext?.traceId &amp;&amp;
  consumerSpan.links[0].spanId === producerContext?.spanId;

console.log(&#96;Request spans=&#36;{reqSpans.length} uniqueTraceIds=&#36;{uniqueTraceIds.size} nestingOk=&#36;{nesting.ok}&#96;);
console.log(&#96;Parent chain: root(null) -&gt; embed.generate(&#36;{embedSpan?.parentSpanId === rootSpan.spanId ? 'ok' : 'BROKEN'}) -&gt; POST modelapi.vn(&#36;{gatewaySpan?.parentSpanId === embedSpan?.spanId ? 'ok' : 'BROKEN'})&#96;);
console.log(&#96;5 span kinds present: &#36;{[...all5Kinds].sort().join(', ')} (count=&#36;{all5Kinds.size})&#96;);
console.log(&#96;Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=&#36;{queueLinkOk}&#96;);

// 2. Test error safety: span MUST end in finally even when fn throws
let errorSpanEnded = false;
try {
  await tracer.startActiveSpan('faulty.op', { kind: SPAN_KINDS.INTERNAL }, async () =&gt; {
    throw new Error('simulated failure');
  });
} catch {
  const errSpan = tracer.spans.find((s) =&gt; s.name === 'faulty.op');
  errorSpanEnded = Boolean(errSpan?.ended &amp;&amp; errSpan.endMs != null);
}
console.log(&#96;Span ended cleanly on throw (finally): ok=&#36;{errorSpanEnded}&#96;);

// 3. Test Lesson 6.1 Trap: parallel children self-time MUST NOT go negative
const parallelTrace = [
  { traceId: 't1', spanId: 'root', parentSpanId: null, name: 'GET /api/v1/dashboard', startMs: 0, endMs: 1100 },
  { traceId: 't1', spanId: 'c1', parentSpanId: 'root', name: 'prisma:query q1', startMs: 10, endMs: 1010 },
  { traceId: 't1', spanId: 'c2', parentSpanId: 'root', name: 'prisma:query q2', startMs: 12, endMs: 1012 },
  { traceId: 't1', spanId: 'c3', parentSpanId: 'root', name: 'prisma:query q3', startMs: 15, endMs: 1015 },
  { traceId: 't1', spanId: 'c4', parentSpanId: 'root', name: 'prisma:query q4', startMs: 18, endMs: 1018 },
  { traceId: 't1', spanId: 'c5', parentSpanId: 'root', name: 'prisma:query q5', startMs: 20, endMs: 1020 },
];
const parallelSelfMs = computeSelfTimeMs(parallelTrace[0], parallelTrace);
const waitTrace = [
  { traceId: 't2', spanId: 'e1', parentSpanId: null, name: 'embed.generate', startMs: 16, endMs: 3906 },
  { traceId: 't2', spanId: 'g1', parentSpanId: 'e1', name: 'POST modelapi.vn', startMs: 17, endMs: 3906 },
];
const embedSelfMs = computeSelfTimeMs(waitTrace[0], waitTrace);
const selfTimeOk = parallelSelfMs === 90 &amp;&amp; embedSelfMs === 1;
console.log(&#96;Parallel 5x1000ms under 1100ms parent -&gt; selfTime=&#36;{parallelSelfMs}ms (expected 90ms; naive bug gives -3900ms)&#96;);
console.log(&#96;Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=&#36;{embedSelfMs}ms (expected 1ms)&#96;);

// 4. Measure OTLP trace byte size, real gzip compression, and 50 rps daily volume
const sampleOtlpTrace = {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spans: [
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000001', parentSpanId: '', name: 'GET /api/v1/notes', kind: 1, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108803912000000', attributes: [{ key: 'http.method', value: { stringValue: 'GET' } }, { key: 'http.route', value: { stringValue: '/api/v1/notes' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000002', parentSpanId: '0020000000000001', name: 'auth.verifyJwt', kind: 0, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108800004000000', attributes: [{ key: 'auth.scheme', value: { stringValue: 'bearer' } }, { key: 'user.role', value: { stringValue: 'student' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000003', parentSpanId: '0020000000000001', name: 'prisma:query Note.findMany', kind: 2, startTimeUnixNano: '1756108800004000000', endTimeUnixNano: '1756108800016000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, title, content FROM "Note" WHERE "courseId" = $1 ORDER BY "createdAt" DESC LIMIT 20' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000004', parentSpanId: '0020000000000001', name: 'prisma:query User.findMany', kind: 2, startTimeUnixNano: '1756108800016000000', endTimeUnixNano: '1756108800024000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, name FROM "User" WHERE id = ANY($1)' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000005', parentSpanId: '0020000000000001', name: 'embed.generate', kind: 0, startTimeUnixNano: '1756108800024000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'embed.chars', value: { intValue: 4210 } }, { key: 'embed.model', value: { stringValue: 'text-embedding-3-small' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000006', parentSpanId: '0020000000000005', name: 'POST modelapi.vn', kind: 2, startTimeUnixNano: '1756108800025000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'net.peer.name', value: { stringValue: 'modelapi.vn' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
  ],
};

const vol = estimateTraceVolume(sampleOtlpTrace, 50, [1, 0.1, 0.01, 0.001]);
console.log(&#96;&#92;nOTLP 6-span trace: &#36;{vol.bytesPerTrace} bytes (&#36;{vol.bytesPerSpan} bytes/span) = &#36;{vol.vsLogMultiple}x a 157B log line&#96;);
console.log(&#96;Measured gzip compression ratio (batch of 50 traces): &#36;{vol.measuredGzipRatio}x&#96;);
console.log('rate       traces/day      raw GB/day    gzip GB/day');
for (const r of vol.rows) {
  console.log(
    &#96;&#36;{(r.rate * 100).toFixed(1).padStart(5)}%  &#36;{String(r.tracesPerDay).padStart(12)}  &#36;{r.rawGbPerDay.toFixed(2).padStart(12)}  &#36;{r.gzipGbPerDay.toFixed(2).padStart(12)}&#96;,
  );
}

const volOk =
  vol.spanCount === 6 &amp;&amp;
  vol.bytesPerSpan &gt; 300 &amp;&amp;
  vol.vsLogMultiple &gt; 14 &amp;&amp;
  vol.measuredGzipRatio &gt;= 8 &amp;&amp;
  vol.rows[0].tracesPerDay === 4320000 &amp;&amp;
  vol.rows[0].rawGbPerDay &gt; 9 &amp;&amp;
  vol.rows[0].gzipGbPerDay &gt; 0 &amp;&amp;
  vol.rows[0].gzipGbPerDay &lt; vol.rows[0].rawGbPerDay;

const pass = sharedTraceOk &amp;&amp; parentLinksOk &amp;&amp; nesting.ok &amp;&amp; all5Kinds.size === 5 &amp;&amp; queueLinkOk &amp;&amp; errorSpanEnded &amp;&amp; selfTimeOk &amp;&amp; volOk;
console.log(&#96;&#92;nTASK 1 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/02-otel-setup-and-pii.mjs
// Task 2 Runner (DO NOT EDIT) — ESM --import load order, SDK config, manual span, BatchSpanProcessor &amp; PII trap
// Run first WITHOUT preload to witness missing auto-spans:
//   node 02-otel-setup-and-pii.mjs
// Then run WITH preload after fixing preload-tracer.mjs:
//   node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { httpRequest, dbQuery, ioAutoInstrumented } from './lib/fake-io.mjs';
import {
  MiniTracer,
  SPAN_KINDS,
  shouldIgnoreIncomingRequest,
  sanitizeSpanAttributes,
  BatchSpanProcessor,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sdkConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'configs/otel-sdk-config.json'), 'utf8'));

console.log('=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===');

// 1. Auto-instrumentation check (depends on --import ./preload-tracer.mjs running BEFORE fake-io.mjs loaded!)
const tracer = new MiniTracer(sdkConfig.serviceName);
globalThis.__LABFLOW_AUTO_TRACER__ = tracer;

await tracer.startActiveSpan('POST /api/v1/notes', { kind: SPAN_KINDS.SERVER }, async () =&gt; {
  await dbQuery(
    'User',
    'findFirst',
    "SELECT id, email, phone FROM &#92;"User&#92;" WHERE email = 'cuong@fptu.edu.vn' AND phone = '0912345678'",
    4,
  );
  await httpRequest('modelapi.vn', '/v1/embeddings', 6);
});

const autoSpans = tracer.spans.filter((s) =&gt; s.kind === SPAN_KINDS.CLIENT);
const preloadOk = Boolean(globalThis.__LABFLOW_PRELOAD_RAN__) &amp;&amp; ioAutoInstrumented &amp;&amp; autoSpans.length === 2;
console.log(&#96;Preload ran=&#36;{Boolean(globalThis.__LABFLOW_PRELOAD_RAN__)} ioAutoInstrumented=&#36;{ioAutoInstrumented} autoClientSpans=&#36;{autoSpans.length}&#96;);
if (!preloadOk) {
  console.log('  -&gt; HINT: Without &#96;node --import ./preload-tracer.mjs&#96;, ESM loads lib/fake-io.mjs BEFORE your hook exists!');
}

// 2. Validate configs/otel-sdk-config.json + ignoreIncomingRoutes logic
const ignoredRoutes = new Set(sdkConfig.ignoreIncomingRoutes ?? []);
const requiredIgnored = ['/health', '/health/live', '/health/ready', '/metrics'];
const configIgnoreOk = requiredIgnored.every((r) =&gt; ignoredRoutes.has(r));
const fsDisabledOk = sdkConfig.instrumentations?.fs?.enabled === false;
const enhancedDbDisabledOk = sdkConfig.instrumentations?.prisma?.enhancedDatabaseReporting === false;
const ignoreFnOk =
  shouldIgnoreIncomingRequest('/health', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/health/ready?probe=1', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/metrics', sdkConfig) === true &amp;&amp;
  shouldIgnoreIncomingRequest('/api/v1/notes', sdkConfig) === false;
console.log(&#96;SDK config: ignoreProbes=&#36;{configIgnoreOk} fsDisabled=&#36;{fsDisabledOk} enhancedDbReportingOff=&#36;{enhancedDbDisabledOk} ignoreFnOk=&#36;{ignoreFnOk}&#96;);

// 3. Manual business span with error recording &amp; finally end()
let manualSpanOk = false;
try {
  await tracer.startActiveSpan('embed.generate', { kind: SPAN_KINDS.INTERNAL, attributes: { 'embed.chars': 1500 } }, async (span) =&gt; {
    try {
      throw new Error('gateway timeout 504');
    } catch (err) {
      span.recordException(err);
      span.setStatus('ERROR');
      throw err;
    }
  });
} catch {
  const ms = tracer.spans.find((s) =&gt; s.name === 'embed.generate');
  manualSpanOk = Boolean(ms?.ended &amp;&amp; ms.status === 'ERROR' &amp;&amp; ms.events.length === 1);
}
console.log(&#96;Manual span (recordException + ERROR + ended in finally): ok=&#36;{manualSpanOk}&#96;);

// 4. BatchSpanProcessor queue bound + PII sanitization on db.statement
const exported = [];
const processor = new BatchSpanProcessor(
  async (batch) =&gt; {
    exported.push(...batch);
  },
  { sdkConfig, maxQueueSize: 5, maxExportBatchSize: 2 },
);

const rawDbSpan = {
  traceId: '11111111111111111111111111111111',
  spanId: '2222222222222222',
  name: 'prisma:query User.findFirst',
  attributes: {
    'db.system': 'postgresql',
    'db.statement': "SELECT id, email FROM &#92;"User&#92;" WHERE email = 'cuong@fptu.edu.vn' AND phone = '0912345678'",
  },
};

const directSanitized = sanitizeSpanAttributes(rawDbSpan.attributes, sdkConfig);
const piiCleanedDirect =
  !String(directSanitized['db.statement'] ?? '').includes('cuong@fptu.edu.vn') &amp;&amp;
  !String(directSanitized['db.statement'] ?? '').includes('0912345678');

// Push 8 spans into a maxQueueSize=5 processor -&gt; 5 queued, 3 dropped
processor.onEnd(rawDbSpan);
for (let i = 0; i &lt; 7; i++) {
  processor.onEnd({ traceId: '11111111111111111111111111111111', spanId: &#96;000000000000000&#36;{i}&#96;, name: &#96;op.&#36;{i}&#96;, attributes: {} });
}
await processor.flush();
const stats = processor.getStats();
const exportedJson = JSON.stringify(exported);
const piiLeakedInExport = exportedJson.includes('cuong@fptu.edu.vn') || exportedJson.includes('0912345678');
const batchOk = stats.exportedSpans === 5 &amp;&amp; stats.droppedSpans === 3 &amp;&amp; stats.exportBatches === 3 &amp;&amp; !piiLeakedInExport &amp;&amp; piiCleanedDirect;

console.log(&#96;BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=&#36;{stats.exportedSpans} dropped=&#36;{stats.droppedSpans} batches=&#36;{stats.exportBatches}&#96;);
console.log(&#96;PII trap check (db.statement): sanitizedStatement="&#36;{directSanitized['db.statement']}" leakedInExport=&#36;{piiLeakedInExport}&#96;);

const pass = preloadOk &amp;&amp; configIgnoreOk &amp;&amp; fsDisabledOk &amp;&amp; enhancedDbDisabledOk &amp;&amp; ignoreFnOk &amp;&amp; manualSpanOk &amp;&amp; batchOk;
console.log(&#96;&#92;nTASK 2 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/03-sampling-math-and-tail.mjs
// Task 3 Runner (DO NOT EDIT) — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling, split-collector bug &amp; quantization trap
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  errorsNeededFor95PctCapture,
  computeHeadSamplingTable,
  traceIdRatioSample,
  parentBasedSample,
  routeSpanToCollector,
  TailSamplingCollector,
  analyzeSamplingQuantization,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const collectorYaml = fs.readFileSync(path.join(__dirname, 'configs/otel-collector.yaml'), 'utf8');

console.log('=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===');

// 1. Exact sampling math at 50 rps (4.32M req/day)
const errorRates = [0.05, 0.01, 0.001, 0.0001, 0.00001];
const sampleRates = [0.1, 0.01, 0.001];
const table = computeHeadSamplingTable(50, errorRates, sampleRates);
const n10 = errorsNeededFor95PctCapture(0.1);
const n1 = errorsNeededFor95PctCapture(0.01);
const n01 = errorsNeededFor95PctCapture(0.001);

console.log(&#96;Daily traffic at 50 rps: &#36;{(table.reqsPerDay / 1e6).toFixed(2)}M requests/day&#96;);
console.log('errorRate   errors/day   @10% kept    @1% kept  @0.1% kept');
for (const row of table.rows) {
  console.log(
    &#96;&#36;{(row.errorRate * 100).toFixed(3).padStart(7)}%  &#36;{String(row.errorsPerDay).padStart(11)}  &#36;{String(row.captured['0.1']).padStart(10)}  &#36;{String(row.captured['0.01']).padStart(10)}  &#36;{String(row.captured['0.001']).padStart(10)}&#96;,
  );
}
console.log(&#96;Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;&#36;{n10}, 1%-&gt;&#36;{n1}, 0.1%-&gt;&#36;{n01}&#96;);

const mathOk =
  n10 === 29 &amp;&amp;
  n1 === 299 &amp;&amp;
  n01 === 2995 &amp;&amp;
  table.rows[0].captured['0.1'] === 21600 &amp;&amp;
  table.rows[2].captured['0.01'] === 43.2 &amp;&amp;
  table.rows[3].captured['0.01'] === 4.32;

// 2. Deterministic TraceIdRatioBased + ParentBased consistency across 2 services
let splitDecisions = 0;
let sampledAt10Pct = 0;
for (let i = 0; i &lt; 400; i++) {
  const traceId = &#96;aa&#36;{(i + 1).toString(16).padStart(30, '0')}&#96;;
  const rootDecision = parentBasedSample({ traceId, parentSampled: null, ratio: 0.1 });
  const childDecision = parentBasedSample({ traceId, parentSampled: rootDecision, ratio: 0.1 });
  const deterministicRepeat = traceIdRatioSample(traceId, 0.1);
  if (rootDecision !== childDecision || rootDecision !== deterministicRepeat) splitDecisions += 1;
  if (rootDecision) sampledAt10Pct += 1;
}
const parentForcedKeep = parentBasedSample({ traceId: 'ffffffffffffffffffffffffffffffff', parentSampled: true, ratio: 0.01 }) === true;
const parentForcedDrop = parentBasedSample({ traceId: '00000000000000000000000000000001', parentSampled: false, ratio: 0.99 }) === false;
const headSamplerOk = splitDecisions === 0 &amp;&amp; sampledAt10Pct &gt;= 20 &amp;&amp; sampledAt10Pct &lt;= 65 &amp;&amp; parentForcedKeep &amp;&amp; parentForcedDrop;
console.log(&#96;Head sampling (400 multi-hop traces @10%): kept=&#36;{sampledAt10Pct}/400 splitDecisions=&#36;{splitDecisions} parentOverrideOk=&#36;{parentForcedKeep &amp;&amp; parentForcedDrop}&#96;);

// 3. Tail sampling + split-collector routing bug ("trace thung lo")
const collectors = [
  new TailSamplingCollector({ latencyThresholdMs: 1000, baselineRatio: 0.01, numTraces: 5000 }),
  new TailSamplingCollector({ latencyThresholdMs: 1000, baselineRatio: 0.01, numTraces: 5000 }),
];

// Send 1000 realistic traces (10 errors, 10 slow &gt;= 1200ms, 980 normal fast) across 2 collectors
for (let i = 0; i &lt; 1000; i++) {
  const traceId = &#96;bb&#36;{(i + 1).toString(16).padStart(30, '0')}&#96;;
  const isErr = i &lt; 10;
  const isSlow = i &gt;= 10 &amp;&amp; i &lt; 20;
  const spans = [
    { traceId, spanId: '0000000000000001', parentSpanId: null, name: 'GET /api/v1/notes', startMs: 0, endMs: isSlow ? 1450 : 25, status: 'OK' },
    { traceId, spanId: '0000000000000002', parentSpanId: '0000000000000001', name: 'prisma:query', startMs: 3, endMs: 15, status: 'OK' },
    { traceId, spanId: '0000000000000003', parentSpanId: '0000000000000001', name: 'POST modelapi.vn', startMs: 16, endMs: isSlow ? 1445 : 22, status: isErr ? 'ERROR' : 'OK' },
  ];
  for (const s of spans) {
    const idx = routeSpanToCollector(s, collectors.length);
    collectors[idx].ingest(s);
  }
}

const s0 = collectors[0].evaluateAll();
const s1 = collectors[1].evaluateAll();
const allKept = [...collectors[0].keptTraces, ...collectors[1].keptTraces];
const orphanKept = allKept.filter((t) =&gt; t.spans.length &lt; 3).length;
const errorsKept = allKept.filter((t) =&gt; t.spans.some((s) =&gt; s.status === 'ERROR')).length;
const slowKept = allKept.filter((t) =&gt; !t.spans.some((s) =&gt; s.status === 'ERROR') &amp;&amp; t.durationMs &gt;= 1000).length;
const baselineKept = allKept.length - errorsKept - slowKept;

console.log(&#96;Tail sampling (1000 traces -&gt; 2 collectors): kept=&#36;{allKept.length} (errors=&#36;{errorsKept}/10, slow=&#36;{slowKept}/10, baseline=&#36;{baselineKept}) dropped=&#36;{s0.dropped + s1.dropped} orphanTraces=&#36;{orphanKept}&#96;);
const tailOk = orphanKept === 0 &amp;&amp; allKept.length + s0.dropped + s1.dropped === 1000 &amp;&amp; errorsKept === 10 &amp;&amp; slowKept === 10 &amp;&amp; baselineKept &gt;= 2 &amp;&amp; baselineKept &lt;= 25 &amp;&amp; allKept.length &lt; 60;

// 4. Audit configs/otel-collector.yaml (2-tier: Tier 1 gateway loadbalancing -&gt; Tier 2 tail_sampling + batch -&gt; otlp/tempo)
const yamlDocs = collectorYaml.split(/^---&#92;s*$/m).map((d) =&gt; d.trim()).filter(Boolean);
const gatewayDoc = yamlDocs.find((d) =&gt; /loadbalancing:/.test(d)) ?? '';
const tailDoc = yamlDocs.find((d) =&gt; /tail_sampling:/.test(d)) ?? '';
const yamlOk =
  yamlDocs.length &gt;= 2 &amp;&amp;
  gatewayDoc !== tailDoc &amp;&amp;
  /routing_key:&#92;s*traceID/.test(gatewayDoc) &amp;&amp;
  /exporters:&#92;s*&#92;[[^&#92;]]*&#92;bloadbalancing&#92;b[^&#92;]]*&#92;]/.test(gatewayDoc) &amp;&amp;
  !/tail_sampling:/.test(gatewayDoc) &amp;&amp;
  /decision_wait:&#92;s*10s/.test(tailDoc) &amp;&amp;
  /num_traces:&#92;s*50000/.test(tailDoc) &amp;&amp;
  /status_codes:&#92;s*&#92;[&#92;s*ERROR&#92;s*&#92;]/.test(tailDoc) &amp;&amp;
  /threshold_ms:&#92;s*1000/.test(tailDoc) &amp;&amp;
  /sampling_percentage:&#92;s*1&#92;b/.test(tailDoc) &amp;&amp;
  /processors:&#92;s*&#92;[[^&#92;]]*&#92;btail_sampling&#92;b[^&#92;]]*&#92;bbatch&#92;b[^&#92;]]*&#92;]/.test(tailDoc) &amp;&amp;
  /exporters:&#92;s*&#92;[[^&#92;]]*&#92;botlp&#92;/tempo&#92;b[^&#92;]]*&#92;]/.test(tailDoc);
console.log(&#96;configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=&#36;{yamlOk}&#96;);

// 5. Lesson 6.3 Trap: derived error metrics from 1%-sampled traces
const minuteBuckets = [];
for (let m = 0; m &lt; 60; m++) {
  let sampledErrors = 0;
  for (let e = 0; e &lt; 15; e++) {
    const tid = &#96;cc&#36;{(m * 100 + e + 1).toString(16).padStart(30, '0')}&#96;;
    if (traceIdRatioSample(tid, 0.01)) sampledErrors += 1;
  }
  minuteBuckets.push({ minute: m, trueErrors: 15, sampledErrors });
}
const quant = analyzeSamplingQuantization(minuteBuckets, 0.01);
console.log(&#96;Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=&#36;{quant.zeroReadingMinutes}/&#36;{quant.minutes} (&#36;{quant.zeroReadingPct}%), maxEstimated=&#36;{quant.maxEstimatedErrorsInOneMin} (step=&#36;{quant.stepSize})&#96;);

const pass = mathOk &amp;&amp; headSamplerOk &amp;&amp; tailOk &amp;&amp; yamlOk &amp;&amp; quant.zeroReadingMinutes &gt;= 35;
console.log(&#96;&#92;nTASK 3 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/04-waterfall-shapes-and-fix.mjs
// Task 4 Runner (DO NOT EDIT) — Render &amp; classify all 5 waterfall shapes + fix N+1 &amp; Sequential Ladder handlers
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderWaterfall,
  classifyWaterfall,
  listNotesHandler,
  createPostHandler,
} from './lib/tracing-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/five-waterfalls.json'), 'utf8'));
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

console.log('=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===');

const expectedShapes = {
  'trace-01-notes-n1': 'N_PLUS_ONE_STAIRCASE',
  'trace-02-posts-ladder': 'SEQUENTIAL_LADDER',
  'trace-03-feed-gap': 'UNACCOUNTED_GAP',
  'trace-04-notes-longbar': 'LONG_BAR',
  'trace-05-dashboard-fanout': 'FANOUT_STRAGGLER',
  'trace-06-healthy-mixed': 'UNKNOWN',
};

// Unseen 6th control trace: healthy mixed parallel+sequential profile matching none of the 5 failure shapes
const unseenControlTrace = {
  id: 'trace-06-healthy-mixed',
  route: 'GET /api/v1/profile',
  spans: [
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000001', parentSpanId: null, name: 'GET /api/v1/profile', kind: 'SERVER', startMs: 0, endMs: 120, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000002', parentSpanId: 'm000000000000001', name: 'auth.verifyJwt', kind: 'INTERNAL', startMs: 2, endMs: 8, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000003', parentSpanId: 'm000000000000001', name: 'prisma:query User.findUnique', kind: 'CLIENT', startMs: 10, endMs: 65, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000004', parentSpanId: 'm000000000000001', name: 'redis:get user:prefs', kind: 'CLIENT', startMs: 25, endMs: 80, status: 'OK' },
    { traceId: 'ff660000000000000000000000000006', spanId: 'm000000000000005', parentSpanId: 'm000000000000001', name: 'response.serialise', kind: 'INTERNAL', startMs: 82, endMs: 100, status: 'OK' },
  ],
};

let shapesMatched = 0;
for (const t of [...dataset.traces, unseenControlTrace]) {
  const result = classifyWaterfall(t.spans);
  const ok = result.shape === expectedShapes[t.id];
  if (ok) shapesMatched += 1;
  console.log(&#96;&#92;n--- &#36;{t.id} (&#36;{t.route}) ---&#96;);
  // Print compact waterfall (limit to first 8 lines for N+1 readability)
  const lines = renderWaterfall(t.spans, 30).split('&#92;n');
  const shown = lines.length &gt; 8 ? [...lines.slice(0, 6), &#96;  ... (&#36;{lines.length - 7} more spans)&#96;, lines[lines.length - 1]] : lines;
  console.log(shown.join('&#92;n'));
  console.log(&#96;Classified: &#36;{result.shape} (expected &#36;{expectedShapes[t.id]}) | suspect=&#36;{result.suspectSpan} | &#36;{result.evidence}&#96;);
}

// Part B: Verify Bug Fix 1 — N+1 Query Handler
function makeMockDb() {
  const notes = Array.from({ length: 25 }, (_, i) =&gt; ({
    id: &#96;n_&#36;{i + 1}&#96;,
    title: &#96;Lab Note &#36;{i + 1}&#96;,
    authorId: &#96;u_&#36;{(i % 6) + 1}&#96;,
  }));
  const users = new Map(
    Array.from({ length: 6 }, (_, i) =&gt; [&#96;u_&#36;{i + 1}&#96;, { id: &#96;u_&#36;{i + 1}&#96;, name: &#96;Student &#36;{i + 1}&#96; }]),
  );
  return {
    queries: 0,
    async findManyNotes(limit) {
      this.queries += 1;
      await sleep(3);
      return notes.slice(0, limit);
    },
    async findUserById(id) {
      this.queries += 1;
      await sleep(2);
      return users.get(id);
    },
    async findUsersByIds(ids) {
      this.queries += 1;
      await sleep(3);
      return ids.map((id) =&gt; users.get(id)).filter(Boolean);
    },
  };
}

const dbRun = makeMockDb();
const tN1Start = performance.now();
const notesOut = await listNotesHandler(dbRun);
const n1Ms = Math.round((performance.now() - tN1Start) * 10) / 10;
const n1FixedOk =
  notesOut.length === 25 &amp;&amp;
  notesOut[0].authorName === 'Student 1' &amp;&amp;
  notesOut[24].authorName === 'Student 1' &amp;&amp;
  dbRun.queries &lt;= 2;
console.log(&#96;&#92;nBug Fix 1 (listNotesHandler): rows=&#36;{notesOut.length} dbQueries=&#36;{dbRun.queries} (broken=26, target&lt;=2) elapsed=&#36;{n1Ms}ms ok=&#36;{n1FixedOk}&#96;);

// Part C: Verify Bug Fix 2 — Sequential Ladder -&gt; Parallel + 10-run p50/max distribution check (Lesson 6.4 Trap!)
const services = {
  async uploadToR2() { await sleep(20); return { key: 'r2/lab-img.webp' }; },
  async generateThumbnail(key) { await sleep(25); return { url: &#96;https://cdn.labflow.local/&#36;{key}&#96; }; },
  async generateEmbedding(text) { await sleep(35); return { dims: 1536, chars: text.length }; },
  async savePost(doc) { await sleep(4); return { id: 'post_1', ...doc }; },
};

async function measureDist(fn, runs = 10) {
  const samples = [];
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    await fn();
    samples.push(performance.now() - t0);
  }
  samples.sort((a, b) =&gt; a - b);
  return {
    p50: Math.round(samples[Math.floor(samples.length * 0.5)] * 10) / 10,
    max: Math.round(samples[samples.length - 1] * 10) / 10,
  };
}

// Baseline sequential reference (20 + 25 + 35 + 4 = ~84ms) vs learner's createPostHandler (~49ms)
const seqRef = await measureDist(async () =&gt; {
  const u = await services.uploadToR2();
  const th = await services.generateThumbnail(u.key);
  const em = await services.generateEmbedding('LabFlow experiment report');
  await services.savePost({ title: 'Report', thumbUrl: th.url, dims: em.dims });
}, 10);

const fixedOut = await createPostHandler(services, { title: 'Report', imageBytes: 4096, text: 'LabFlow experiment report' });
const fixedDist = await measureDist(
  () =&gt; createPostHandler(services, { title: 'Report', imageBytes: 4096, text: 'LabFlow experiment report' }),
  10,
);

// Require &gt;= 22% p50 drop (&lt; 0.78x) and &gt;= 18% 10-run max drop (&lt; 0.82x)
const ladderFixedOk =
  fixedOut?.thumbUrl === 'https://cdn.labflow.local/r2/lab-img.webp' &amp;&amp;
  fixedOut?.dims === 1536 &amp;&amp;
  fixedDist.p50 &lt; seqRef.p50 * 0.78 &amp;&amp;
  fixedDist.max &lt; seqRef.max * 0.82;

console.log(&#96;Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=&#36;{seqRef.p50}ms max=&#36;{seqRef.max}ms -&gt; fixed p50=&#36;{fixedDist.p50}ms max=&#36;{fixedDist.max}ms ok=&#36;{ladderFixedOk}&#96;);

const pass = shapesMatched === 6 &amp;&amp; n1FixedOk &amp;&amp; ladderFixedOk;
console.log(&#96;&#92;nTASK 4 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/05-poor-mans-trace-and-rule.mjs
// Task 5 Runner (DO NOT EDIT) — Poor Man's Tracing (timed + dbQueryCount), byte cost &amp; Lesson 6.5 decision rule
import {
  estimateTraceVolume,
  runWithRequestTimings,
  timed,
  recordDbQuery,
  buildCompletionLogLine,
  decideTracingStrategy,
} from './lib/tracing-kit.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
function busyCpuMs(ms) {
  const end = performance.now() + ms;
  while (performance.now() &lt; end) {
    // intentional uninstrumented CPU work (Shape 3 gap)
  }
}

console.log("=== TASK 5: POOR MAN'S TRACING (TIMINGS + QUERY COUNT) &amp; WHEN NOT TO TRACE ===");

// Scenario A: Long bar (embed dominates)
const logLongBar = await runWithRequestTimings({ requestId: 'V1StGXR8_Z5j', route: '/api/v1/notes' }, async () =&gt; {
  const t0 = performance.now();
  await timed('auth', () =&gt; sleep(4));
  await timed('db.notes', async () =&gt; { recordDbQuery(); await sleep(8); });
  await timed('embed', () =&gt; sleep(45));
  await timed('serialise', () =&gt; sleep(3));
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log('Scenario A (Long bar):');
console.log(JSON.stringify(logLongBar));

// Scenario B: Unaccounted CPU gap (25ms NOT wrapped in timed())
const logGap = await runWithRequestTimings({ requestId: 'req_gap_002', route: '/api/v1/feed' }, async () =&gt; {
  const t0 = performance.now();
  await timed('auth', () =&gt; sleep(3));
  await timed('db.posts', async () =&gt; { recordDbQuery(); await sleep(6); });
  busyCpuMs(28); // uninstrumented JS CPU loop -&gt; exposed by subtraction!
  await timed('serialise', () =&gt; sleep(2));
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario B (Unaccounted gap): total=&#36;{logGap.ms}ms unaccountedMs=&#36;{logGap.unaccountedMs}ms&#96;);

// Scenario C: N+1 query detection via dbQueryCount &gt; 20 without any waterfall UI
const logN1 = await runWithRequestTimings({ requestId: 'req_n1_003', route: '/api/v1/notes' }, async () =&gt; {
  const t0 = performance.now();
  await timed('db.notes', async () =&gt; { recordDbQuery(); await sleep(3); });
  for (let i = 0; i &lt; 25; i++) recordDbQuery();
  await sleep(6);
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario C (N+1 query counter): dbQueryCount=&#36;{logN1.dbQueryCount} nPlusOneWarning=&#36;{logN1.nPlusOneWarning}&#96;);

// Scenario D: Parallel fan-out limit (sum of timings exceeds wall time -&gt; parallelOverlapDetected=true)
const logParallel = await runWithRequestTimings({ requestId: 'req_par_004', route: '/api/v1/dashboard' }, async () =&gt; {
  const t0 = performance.now();
  await Promise.all([
    timed('count.notes', () =&gt; sleep(25)),
    timed('count.posts', () =&gt; sleep(25)),
    timed('count.messages', () =&gt; sleep(25)),
  ]);
  return buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 });
});
console.log(&#96;Scenario D (Parallel limit): total=&#36;{logParallel.ms}ms sumTimings=&#36;{Math.round((logParallel.timings ?? []).reduce((a, b) =&gt; a + b.ms, 0) * 10) / 10}ms parallelOverlapDetected=&#36;{logParallel.parallelOverlapDetected}&#96;);

// Byte cost comparison: Poor Man's Tracing addition vs Task 1's measured 6-span OTLP trace (2492B)
const task1SampleOtlpTrace = {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spans: [
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000001', parentSpanId: '', name: 'GET /api/v1/notes', kind: 1, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108803912000000', attributes: [{ key: 'http.method', value: { stringValue: 'GET' } }, { key: 'http.route', value: { stringValue: '/api/v1/notes' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000002', parentSpanId: '0020000000000001', name: 'auth.verifyJwt', kind: 0, startTimeUnixNano: '1756108800000000000', endTimeUnixNano: '1756108800004000000', attributes: [{ key: 'auth.scheme', value: { stringValue: 'bearer' } }, { key: 'user.role', value: { stringValue: 'student' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000003', parentSpanId: '0020000000000001', name: 'prisma:query Note.findMany', kind: 2, startTimeUnixNano: '1756108800004000000', endTimeUnixNano: '1756108800016000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, title, content FROM "Note" WHERE "courseId" = $1 ORDER BY "createdAt" DESC LIMIT 20' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000004', parentSpanId: '0020000000000001', name: 'prisma:query User.findMany', kind: 2, startTimeUnixNano: '1756108800016000000', endTimeUnixNano: '1756108800024000000', attributes: [{ key: 'db.system', value: { stringValue: 'postgresql' } }, { key: 'db.statement', value: { stringValue: 'SELECT id, name FROM "User" WHERE id = ANY($1)' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000005', parentSpanId: '0020000000000001', name: 'embed.generate', kind: 0, startTimeUnixNano: '1756108800024000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'embed.chars', value: { intValue: 4210 } }, { key: 'embed.model', value: { stringValue: 'text-embedding-3-small' } }], status: { code: 1 } },
    { traceId: '4bf92f3577b34da6a3ce929d0e0e4736', spanId: '0020000000000006', parentSpanId: '0020000000000005', name: 'POST modelapi.vn', kind: 2, startTimeUnixNano: '1756108800025000000', endTimeUnixNano: '1756108803914000000', attributes: [{ key: 'net.peer.name', value: { stringValue: 'modelapi.vn' } }, { key: 'http.status_code', value: { intValue: 200 } }], status: { code: 1 } },
  ],
};
const task1Vol = estimateTraceVolume(task1SampleOtlpTrace, 50, [1]);
const baseLogOnly = {
  ts: logLongBar.ts,
  level: logLongBar.level,
  msg: logLongBar.msg,
  route: logLongBar.route,
  status: logLongBar.status,
  ms: logLongBar.ms,
  requestId: logLongBar.requestId,
};
const addedBytes = Buffer.byteLength(JSON.stringify(logLongBar), 'utf8') - Buffer.byteLength(JSON.stringify(baseLogOnly), 'utf8');
const timingsOnlyBytes = Buffer.byteLength(JSON.stringify({ timings: logLongBar.timings ?? [] }), 'utf8');
const vsFullTraceRatio = Math.round((task1Vol.bytesPerTrace / Math.max(1, addedBytes)) * 10) / 10;
const vsTimingsOnlyRatio = Math.round((task1Vol.bytesPerTrace / Math.max(1, timingsOnlyBytes)) * 10) / 10;
console.log(&#96;&#92;nByte overhead: timings array alone = +&#36;{timingsOnlyBytes} bytes (~&#36;{vsTimingsOnlyRatio}x smaller); full diagnostic fields = +&#36;{addedBytes} bytes (~&#36;{vsFullTraceRatio}x smaller than Task 1's &#36;{task1Vol.bytesPerTrace}B OTLP trace)&#96;);

// Decision rule across 4 real scenarios
const scenarios = [
  {
    name: '1. LabFlow single-service CRUD monolith',
    profile: { ownServicesOnPath: 1, isStandaloneCron: false, hasOutboundServiceHops: false, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'POOR_MANS_TRACING',
  },
  {
    name: '2. Nightly DB cleanup cron (no outbound service hops)',
    profile: { ownServicesOnPath: 1, isStandaloneCron: true, hasOutboundServiceHops: false, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'LOGS_AND_METRICS_ONLY',
  },
  {
    name: '3. LabFlow backend -&gt; labflow_tts container (2 own services)',
    profile: { ownServicesOnPath: 2, isStandaloneCron: false, hasOutboundServiceHops: true, vendorLatencyDispute: false, asyncQueueTraceGap: false },
    expected: 'FULL_OTEL_TRACING',
  },
  {
    name: '4. Disputed LLM gateway latency + failing async workers',
    profile: { ownServicesOnPath: 1, isStandaloneCron: false, hasOutboundServiceHops: true, vendorLatencyDispute: true, asyncQueueTraceGap: true },
    expected: 'FULL_OTEL_TRACING',
  },
];

let decisionsOk = 0;
console.log('&#92;nTracing strategy decisions:');
for (const sc of scenarios) {
  const res = decideTracingStrategy(sc.profile);
  const ok = res.strategy === sc.expected;
  if (ok) decisionsOk += 1;
  console.log(&#96;  &#36;{sc.name} -&gt; &#36;{res.strategy} (expected &#36;{sc.expected}) | &#36;{res.reason}&#96;);
}

const poorMansOk =
  Array.isArray(logLongBar.timings) &amp;&amp;
  logLongBar.timings.length === 4 &amp;&amp;
  logLongBar.timings.find((t) =&gt; t.name === 'embed')?.ms &gt;= 35 &amp;&amp;
  typeof logGap.unaccountedMs === 'number' &amp;&amp;
  logGap.unaccountedMs &gt;= 20 &amp;&amp;
  logN1.dbQueryCount === 26 &amp;&amp;
  logN1.nPlusOneWarning === true &amp;&amp;
  logParallel.parallelOverlapDetected === true &amp;&amp;
  addedBytes &gt; 40 &amp;&amp;
  addedBytes &lt; 260;

const pass = poorMansOk &amp;&amp; decisionsOk === 4;
console.log(&#96;&#92;nTASK 5 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/06-triage-and-audit.mjs
// Task 6A Runner (DO NOT EDIT) — Audits chan-doan-trace.md (8 diagnostic &amp; architecture entries)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const md = fs.readFileSync(path.join(__dirname, 'chan-doan-trace.md'), 'utf8');

console.log('=== TASK 6A: CHAPTER 6 DIAGNOSTICS WORKSHEET AUDIT ===');

const entries = new Map();
for (const line of md.split('&#92;n')) {
  const m = line.match(/^([A-Z0-9_]+):&#92;s*(.+)$/);
  if (m) entries.set(m[1], m[2].trim());
}

const checks = [
  {
    key: 'SELF_TIME_BUG',
    test: (v) =&gt; /(union|merge|overlap|gộp|hợp|giao|song song|parallel)/i.test(v) &amp;&amp; /(âm|negative|trừ|subtract)/i.test(v),
    hint: 'mention negative self-time on parallel children and merging/union of child intervals',
  },
  {
    key: 'ESM_IMPORT_ORDER',
    test: (v) =&gt; /--import/.test(v) &amp;&amp; /(hoist|cẩu|nạp trước|before|preload)/i.test(v),
    hint: 'mention ESM import hoisting and node --import',
  },
  {
    key: 'PII_TRAP_SPAN',
    test: (v) =&gt; /db&#92;.statement/i.test(v) &amp;&amp; /(enhancedDatabaseReporting|processor|sanitiz|xoá|che|scrub)/i.test(v),
    hint: 'mention db.statement and enhancedDatabaseReporting: false or sanitizing span processor',
  },
  {
    key: 'HEAD_SAMPLING_95',
    test: (v) =&gt; /299/.test(v) &amp;&amp; /(tail|đuôi|100%|lỗi|error)/i.test(v),
    hint: 'mention 299 occurrences at 1% head sampling and tail sampling keeping 100% errors',
  },
  {
    key: 'TAIL_COLLECTOR_SPLIT',
    test: (v) =&gt; /(traceID|traceId|trace_id)/i.test(v) &amp;&amp; /(loadbalanc|cân bằng tải|định tuyến|rout|mồ côi|orphan|thủng lỗ|split)/i.test(v),
    hint: 'mention broken/orphan traces on round-robin collectors and loadbalancing routing_key: traceID',
  },
  {
    key: 'WATERFALL_GAP_DIAGNOSIS',
    test: (v) =&gt; /(CPU|event loop|vòng lặp)/i.test(v) &amp;&amp; /(pool|bể|native|sharp|ffmpeg)/i.test(v),
    hint: 'mention JS CPU (cross-check event loop lag p99), connection pool wait, or uninstrumented native module',
  },
  {
    key: 'SINGLE_TRACE_TRAP',
    test: (v) =&gt; /(p99|phân bố|distribution|metric|chỉ số)/i.test(v) &amp;&amp; /(một mẫu|1 mẫu|single|anecdot|giai thoại|trước|before)/i.test(v),
    hint: 'mention single trace is 1 sample and verifying p99 distribution before/after with metrics',
  },
  {
    key: 'LABFLOW_TRIGGER',
    test: (v) =&gt; /(dịch vụ thứ hai|2 dịch vụ|second service|two services|tts|multi-service)/i.test(v) &amp;&amp; /(OTel|OpenTelemetry|trace)/i.test(v),
    hint: 'mention a second self-owned service (e.g. labflow_tts) entering the request path triggers OpenTelemetry',
  },
];

let passed = 0;
for (const c of checks) {
  const val = entries.get(c.key) ?? '';
  const ok = val.length &gt;= 20 &amp;&amp; !/^TODO&#92;b/i.test(val) &amp;&amp; c.test(val);
  if (ok) passed += 1;
  console.log(&#96;  [&#36;{ok ? 'OK' : 'FAIL'}] &#36;{c.key}&#36;{ok ? '' : &#96; -&gt; needs: &#36;{c.hint}&#96;}&#96;);
}

const pass = passed === checks.length;
console.log(&#96;&#92;nWorksheet score: &#36;{passed}/&#36;{checks.length}&#96;);
console.log(&#96;TASK 6A AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-6/serve-trace-demo.mjs
// Task 6B Live 2-Service HTTP Demo (DO NOT EDIT)
// Starts TWO real local HTTP servers on 127.0.0.1:19546 (labflow_backend)
// and 127.0.0.1:19547 (labflow_tts), fires real HTTP requests, and prints:
//   1. Single-service Poor Man's Tracing JSON log line (/api/v1/notes)
//   2. Multi-service W3C traceparent waterfall across both services (/api/v1/notes/read-aloud)
// Auto-closes cleanly in &lt; 2 seconds (or pass --serve to keep open for 15s for manual curl).
import http from 'node:http';
import {
  MiniTracer,
  SPAN_KINDS,
  TailSamplingCollector,
  renderWaterfall,
  runWithRequestTimings,
  timed,
  recordDbQuery,
  buildCompletionLogLine,
  parseTraceparent,
  buildTraceparent,
  sanitizeSpanAttributes,
} from './lib/tracing-kit.mjs';

const BACKEND_PORT = 19546;
const TTS_PORT = 19547;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const serveMode = process.argv.includes('--serve');

const sharedCollector = new TailSamplingCollector({ latencyThresholdMs: 50, baselineRatio: 1.0, numTraces: 1000 });
const backendTracer = new MiniTracer('labflow-backend');
const ttsTracer = new MiniTracer('labflow-tts');
const sdkConfig = { instrumentations: { prisma: { enhancedDatabaseReporting: false } } };

// Service 2: labflow_tts (127.0.0.1:19547) — parses W3C traceparent from labflow_backend!
const ttsServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; req.url === '/tts/synthesize') {
    const remote = parseTraceparent(req.headers['traceparent']);
    let body = '';
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body || '{}');

    const result = await ttsTracer.startActiveSpan(
      'tts:POST /tts/synthesize',
      {
        kind: SPAN_KINDS.SERVER,
        traceId: remote?.traceId,
        parentSpanId: remote?.parentSpanId ?? null,
        attributes: { 'tts.chars': String(payload.text ?? '').length },
      },
      async () =&gt; {
        await ttsTracer.startActiveSpan('tts.piper_infer', { kind: SPAN_KINDS.INTERNAL }, () =&gt; sleep(35));
        return { audioBytes: 18432, voice: 'vi_VN-vais1000' };
      },
    );

    for (const s of ttsTracer.spans.splice(0)) sharedCollector.ingest(s);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, ...result, traceId: remote?.traceId ?? null }));
    return;
  }
  res.writeHead(404).end('not found');
});

// Service 1: labflow_backend (127.0.0.1:19546)
const backendServer = http.createServer(async (req, res) =&gt; {
  if (req.method === 'GET' &amp;&amp; req.url === '/api/v1/notes') {
    // Single-service route -&gt; Poor Man's Tracing (no OTel needed)
    const { notes, logLine } = await runWithRequestTimings({ requestId: 'req_live_001', route: '/api/v1/notes' }, async () =&gt; {
      const t0 = performance.now();
      await timed('auth', () =&gt; sleep(3));
      const rows = await timed('db.notes', async () =&gt; {
        recordDbQuery();
        await sleep(10);
        return [{ id: 'n_1', title: 'Chapter 6 Tracing Lab' }];
      });
      await timed('serialise', () =&gt; sleep(2));
      return { notes: rows, logLine: buildCompletionLogLine({ status: 200, totalMs: performance.now() - t0 }) };
    });
    console.log('[labflow_backend single-service log]', JSON.stringify(logLine));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, notes, poorMansTimings: logLine.timings }));
    return;
  }

  if (req.method === 'POST' &amp;&amp; req.url === '/api/v1/notes/read-aloud') {
    // 2-service route -&gt; Full distributed trace via W3C traceparent!
    let ttsData = null;
    await backendTracer.startActiveSpan(
      'backend:POST /api/v1/notes/read-aloud',
      { kind: SPAN_KINDS.SERVER, attributes: { 'http.route': '/api/v1/notes/read-aloud' } },
      async (root) =&gt; {
        await backendTracer.startActiveSpan(
          'prisma:query Note.findUnique',
          {
            kind: SPAN_KINDS.CLIENT,
            attributes: sanitizeSpanAttributes(
              { 'db.system': 'postgresql', 'db.statement': "SELECT id, text FROM &#92;"Note&#92;" WHERE email = 'cuong@fptu.edu.vn'" },
              sdkConfig,
            ),
          },
          () =&gt; sleep(8),
        );

        await backendTracer.startActiveSpan(
          'HTTP POST labflow_tts/tts/synthesize',
          { kind: SPAN_KINDS.CLIENT, attributes: { 'net.peer.name': '127.0.0.1:19547' } },
          async (clientSpan) =&gt; {
            const tp = buildTraceparent(clientSpan.traceId, clientSpan.spanId, true);
            const r = await fetch(&#96;http://127.0.0.1:&#36;{TTS_PORT}/tts/synthesize&#96;, {
              method: 'POST',
              headers: { 'content-type': 'application/json', traceparent: tp },
              body: JSON.stringify({ text: 'Xin chao LabFlow tracing' }),
            });
            ttsData = await r.json();
          },
        );
        root.setAttribute('http.status_code', 200);
      },
    );

    const exportedSpans = backendTracer.spans.splice(0);
    for (const s of exportedSpans) sharedCollector.ingest(s);
    const traceId = exportedSpans[0]?.traceId ?? null;
    res.writeHead(200, { 'content-type': 'application/json', 'x-trace-id': traceId ?? '' });
    res.end(JSON.stringify({ ok: true, traceId, tts: ttsData }));
    return;
  }

  res.writeHead(404).end('not found');
});

await new Promise((resolve) =&gt; ttsServer.listen(TTS_PORT, '127.0.0.1', resolve));
await new Promise((resolve) =&gt; backendServer.listen(BACKEND_PORT, '127.0.0.1', resolve));

console.log(&#96;=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :&#36;{BACKEND_PORT} -&gt; tts :&#36;{TTS_PORT}) ===&#96;);

if (serveMode) {
  console.log(&#96;Serving for 15s. Try: curl http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes&#96;);
  console.log(&#96;And:                  curl -X POST http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes/read-aloud&#96;);
  setTimeout(() =&gt; {
    backendServer.close();
    ttsServer.close();
  }, 15000).unref();
} else {
  // Self-contained live verification (runs real HTTP over 127.0.0.1 then shuts down cleanly)
  const r1 = await fetch(&#96;http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes&#96;);
  const d1 = await r1.json();
  console.log(&#96;HTTP 1 GET /api/v1/notes -&gt; status=&#36;{r1.status} timingsCount=&#36;{d1.poorMansTimings?.length ?? 0}&#96;);

  const r2 = await fetch(&#96;http://127.0.0.1:&#36;{BACKEND_PORT}/api/v1/notes/read-aloud&#96;, { method: 'POST' });
  const d2 = await r2.json();
  console.log(&#96;HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=&#36;{r2.status} traceId=&#36;{d2.traceId} ttsTraceIdMatch=&#36;{d2.traceId === d2.tts?.traceId}&#96;);

  const evalSummary = sharedCollector.evaluateAll();
  const kept = sharedCollector.keptTraces[0];
  const servicesSeen = new Set((kept?.spans ?? []).map((s) =&gt; s.serviceName));
  const rawExport = JSON.stringify(kept?.spans ?? []);
  const piiClean = !rawExport.includes('cuong@fptu.edu.vn');

  if (kept) {
    console.log('&#92;nLive 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):');
    console.log(renderWaterfall(kept.spans, 30));
  }
  console.log(&#96;&#92;nTail collector kept=&#36;{evalSummary.kept} spansInTrace=&#36;{kept?.spans?.length ?? 0} services=[&#36;{[...servicesSeen].sort().join(', ')}] piiClean=&#36;{piiClean}&#96;);

  backendServer.close();
  ttsServer.close();

  const pass =
    r1.status === 200 &amp;&amp;
    (d1.poorMansTimings?.length ?? 0) === 3 &amp;&amp;
    r2.status === 200 &amp;&amp;
    d2.traceId === d2.tts?.traceId &amp;&amp;
    (kept?.spans?.length ?? 0) === 5 &amp;&amp;
    servicesSeen.size === 2 &amp;&amp;
    piiClean;
  console.log(&#96;TASK 6B AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  process.exit(pass ? 0 : 1);
}
EOF</code></pre>
<p>Di chuyển vào thư mục <code>obs-lab-6/</code> trước khi bắt đầu Nhiệm vụ 1:</p>
<pre><code class="language-bash">cd obs-lab-6</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Dựng cây span có cha, vá lỗi self-time âm khi chạy song song và đo chi phí byte OTLP</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Bài 6.1</a>):</strong> Log đã ghép chỉ cho bạn một danh sách phẳng xếp theo thời gian; chính trường <code>parentSpanId</code> mới biến danh sách đó thành một cái cây cho thấy việc nào gây ra việc nào. Và vì thời lượng của span cha luôn bao gồm cả các con, công thức trừ ngây thơ <code>tổng các con</code> sẽ ra số âm ngay khi các con chạy song song — bạn phải trừ đi <em>hợp (union) các khoảng thời gian con</em>.</p>
<ol>
  <li>Trước hết, chạy script khởi đầu để tận mắt thấy đủ mọi lỗi (6 <code>traceId</code> rời rạc, đứt chuỗi cha-con, span không đóng khi ném lỗi, và <code>selfTime=-3900ms</code>):
    <pre><code class="language-bash">node 01-span-tree-and-cost.mjs</code></pre>
    <div class="out">=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===
Request spans=6 uniqueTraceIds=6 nestingOk=true
Parent chain: root(null) -&gt; embed.generate(BROKEN) -&gt; POST modelapi.vn(BROKEN)
5 span kinds present: CLIENT, CONSUMER, INTERNAL, PRODUCER, SERVER (count=5)
Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=true
Span ended cleanly on throw (finally): ok=false
Parallel 5x1000ms under 1100ms parent -&gt; selfTime=-3900ms (expected 90ms; naive bug gives -3900ms)
Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=1ms (expected 1ms)

OTLP 6-span trace: 2492 bytes (0 bytes/span) = 0x a 157B log line
Measured gzip compression ratio (batch of 50 traces): 1x
rate       traces/day      raw GB/day    gzip GB/day
100.0%             0          0.00          0.00
 10.0%             0          0.00          0.00
  1.0%             0          0.00          0.00
  0.1%             0          0.00          0.00

TASK 1 AUDIT : FAIL</div>
  </li>
  <li>Mở <code>lib/tracing-kit.mjs</code> và hoàn thiện ba hàm thuộc phần Nhiệm vụ 1:
    <ul>
      <li><code>MiniTracer.startActiveSpan()</code>: kế thừa <code>traceId</code> và <code>parentSpanId</code> từ span đang chạy trong <code>AsyncLocalStorage</code> (trừ khi truyền tường minh trong <code>options</code>, để span <code>CONSUMER</code> của hàng đợi gắn <code>links</code> với <code>parentSpanId: null</code>); chạy <code>fn(span)</code> trong ngữ cảnh hoạt động mới; bảo đảm <code>span.end()</code> LUÔN chạy kể cả khi <code>fn</code> ném lỗi (đồng thời ghi exception và trạng thái <code>ERROR</code> nếu bên trong chưa tự ghi).</li>
      <li><code>computeSelfTimeMs(span, allSpans)</code>: tính phần thời gian tường của <code>span</code> KHÔNG bị bất kỳ con trực tiếp nào phủ lên — xử lý đúng các con chạy song song chồng lấn mà không bao giờ trừ trùng hay ra số âm.</li>
      <li><code>estimateTraceVolume(otlpTraceObject, rps, sampleRates)</code>: đo <code>bytesPerSpan</code>, hệ số so với một dòng log <code>157 B</code> của LabFlow, tỉ lệ nén <code>gzipSync</code> đo thật trên lô 50 trace có ID và dấu thời gian khác nhau, cùng bảng <code>tracesPerDay</code>, <code>rawGbPerDay</code>, <code>gzipGbPerDay</code> ở <code>rps * 86400</code> request/ngày dùng gigabyte nhị phân (<code>GB = bytes / 1024^3</code>, giống Bài 6.1; nếu chia <code>1e9</code> thập phân sẽ ra <code>10,77 GB</code> thay vì <code>10,03 GB</code>).</li>
    </ul>
  </li>
  <li>Chạy lại <code>node 01-span-tree-and-cost.mjs</code>. Chú ý con số nào khớp cứng và con số nào xấp xỉ: <code>2492 bytes</code>, <code>415 bytes/span</code>, <code>15.9x</code>, <code>4320000</code> trace/ngày và <code>10.03</code> GB thô/ngày (nhị phân <code>1024^3</code>) phải khớp chính xác với mẫu này; còn cột tỉ lệ nén gzip (bản tham khảo ra <code>~18.6x</code>; runner yêu cầu <code>&gt;= 8x</code>) và cột <code>gzip GB/day</code> là giá trị xấp xỉ phụ thuộc cách bạn thay đổi ID/dấu thời gian trong lô 50 trace. <em>Vì sao số của lab khác Bài 6.1 (<code>2796 B / 466 B/span / 17,8× / 12,8× / 11,25 GB</code>)?</em> Bài 6.1 tuần tự hoá vỏ OTLP đầy đủ hơn (nhiều thuộc tính resource/scope hơn) và áp hệ số nén <code>12,8×</code> trên dữ liệu thực tế đa dạng từ Bài 2.5, còn mẫu 6 span trong lab gọn hơn (<code>2492 B</code>) và lô 50 trace cùng một tuyến nên nén chặt hơn (<code>~18,6×</code>):
    <div class="out">=== TASK 1: SPAN TREE, 5 KINDS, TRUE SELF-TIME &amp; OTLP BYTE COST ===
Request spans=6 uniqueTraceIds=1 nestingOk=true
Parent chain: root(null) -&gt; embed.generate(ok) -&gt; POST modelapi.vn(ok)
5 span kinds present: CLIENT, CONSUMER, INTERNAL, PRODUCER, SERVER (count=5)
Queue PRODUCER-&gt;CONSUMER span link (not parent): ok=true
Span ended cleanly on throw (finally): ok=true
Parallel 5x1000ms under 1100ms parent -&gt; selfTime=90ms (expected 90ms; naive bug gives -3900ms)
Waiting wrapper embed.generate(3890ms) -&gt; POST modelapi.vn(3889ms) -&gt; selfTime=1ms (expected 1ms)

OTLP 6-span trace: 2492 bytes (415 bytes/span) = 15.9x a 157B log line
Measured gzip compression ratio (batch of 50 traces): 18.6x
rate       traces/day      raw GB/day    gzip GB/day
100.0%       4320000         10.03          0.54
 10.0%        432000          1.00          0.05
  1.0%         43200          0.10          0.01
  0.1%          4320          0.01          0.00

TASK 1 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-span-tree-and-cost.mjs</code> in <code>uniqueTraceIds=1</code>, <code>nestingOk=true</code>, đủ 5 loại span + <code>links</code> hàng đợi hợp lệ, <code>selfTime=90ms</code> ở ca 5×1000 ms song song, <code>selfTime=1ms</code> trên <code>embed.generate</code>, và <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 2 (Bắt lỗi &amp; sửa sự cố) — Vá thứ tự nạp ESM bằng --import, lọc probe ồn, chặn BatchSpanProcessor và bịt lỗ rò PII trong db.statement</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">Bài 6.2</a>):</strong> Tự-đo-đạc của OpenTelemetry vá module ngay tại thời điểm nạp. Trong ESM, đồ thị các lệnh <code>import</code> tĩnh được phân giải và liên kết xong trước khi thân module chạy, nên đặt <code>import &#39;./tracing.js&#39;</code> cạnh các lệnh nạp app khiến Express/HTTP/Prisma được nạp trước khi móc vá kịp gắn — trace rỗng một cách âm thầm. Đồng thời, SQL thô trong <code>db.statement</code> đi vòng qua bộ che log và làm rò dữ liệu cá nhân (PII) thẳng vào kho trace.</p>
<p class="note-ct"><strong>Lưu ý mô hình rút gọn:</strong> trong lab thuần Node không cài gói ngoài này, <code>lib/fake-io.mjs</code> mô phỏng việc vá lúc nạp module bằng biến <code>globalThis.__LABFLOW_IO_HOOK__</code>. Với OpenTelemetry thật trong Node.js ESM, cờ <code>--import</code> một mình chưa đủ — vì liên kết export tĩnh của ESM là chỉ-đọc, bạn còn cần đăng ký thêm hook nạp module (loader) qua <code>node:module</code> <code>register()</code> (chẳng hạn <code>import-in-the-middle/hook.mjs</code> hoặc <code>--import @opentelemetry/auto-instrumentations-node/register</code>).</p>
<p>Trong dự án Node.js thật có cài bộ gói OpenTelemetry, tệp khởi động sẽ theo cấu trúc dưới đây (mã minh hoạ cú pháp tham khảo — không chạy trực tiếp trong lab thuần Node này):</p>
<pre><code class="language-typescript">// Reference syntax for real @opentelemetry/sdk-node (illustrative only — not run in this zero-install lab)
// Start with: node --import ./dist/tracing.js dist/index.js (plus ESM loader register() when using ESM)
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    'service.name': 'labflow-backend',
    'service.version': process.env.APP_VERSION ?? '1.6.0',
    'deployment.environment': process.env.NODE_ENV ?? 'production',
  }),
  // Omit url so OTLPTraceExporter auto-reads OTEL_EXPORTER_OTLP_TRACES_ENDPOINT
  // or appends /v1/traces to OTEL_EXPORTER_OTLP_ENDPOINT.
  // (Passing base OTEL_EXPORTER_OTLP_ENDPOINT directly to url would POST to the wrong path!)
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [getNodeAutoInstrumentations({
    '@opentelemetry/instrumentation-http': {
      ignoreIncomingRequestHook: (req) =&gt;
        ['/health', '/health/live', '/health/ready', '/metrics'].includes((req.url ?? '').split('?')[0]),
    },
    '@opentelemetry/instrumentation-fs': { enabled: false },
  })],
});
sdk.start();</code></pre>
<ol>
  <li>Sửa tệp <code>configs/otel-sdk-config.json</code>:
    <ul>
      <li>Thêm <code>"/health"</code>, <code>"/health/live"</code>, <code>"/health/ready"</code> và <code>"/metrics"</code> vào <code>ignoreIncomingRoutes</code>.</li>
      <li>Đặt <code>instrumentations.fs.enabled</code> thành <code>false</code> (span đọc/ghi tệp rất ồn và dễ áp đảo cả kho trace).</li>
      <li>Đặt <code>instrumentations.prisma.enhancedDatabaseReporting</code> thành <code>false</code>.</li>
    </ul>
  </li>
  <li>Trong <code>preload-tracer.mjs</code>, đăng ký <code>globalThis.__LABFLOW_IO_HOOK__</code> với hai hàm <code>wrapHttp(rawFn)</code> và <code>wrapDb(rawFn)</code> sao cho mọi lời gọi HTTP và CSDL tự động mở span loại <code>CLIENT</code> trên <code>globalThis.__LABFLOW_AUTO_TRACER__</code> khi có tracer (và gọi thẳng <code>rawFn</code> nếu chưa gắn tracer).</li>
  <li>Trong <code>lib/tracing-kit.mjs</code>, hoàn thiện ba thành phần Nhiệm vụ 2:
    <ul>
      <li><code>shouldIgnoreIncomingRequest(url, sdkConfig)</code>: bỏ qua các route sức khoẻ/chỉ số đã cấu hình kể cả khi có gắn query string (ví dụ <code>/health/ready?probe=1</code>).</li>
      <li><code>sanitizeSpanAttributes(attributes, sdkConfig)</code>: che mọi chuỗi nháy đơn SQL, địa chỉ email và dãy số dài trong <code>db.statement</code> để PII sinh viên không bao giờ thoát ra ngoài.</li>
      <li><code>BatchSpanProcessor.onEnd(span)</code>: thực thi giới hạn <code>maxQueueSize</code> bằng cách vứt span tràn hàng đợi và tăng bộ đếm <code>droppedSpans</code> (nhìn thấy rõ thay vì mất trong im lặng), đồng thời tẩy PII trước khi xếp vào hàng đợi.</li>
    </ul>
  </li>
  <li>Tận mắt chứng kiến bẫy ESM hoisting: chạy KHÔNG có cờ <code>--import</code> trước — mọi thứ khác đều xanh nhưng <code>ioAutoInstrumented=false</code> và <code>autoClientSpans=0</code>:
    <pre><code class="language-bash">node 02-otel-setup-and-pii.mjs</code></pre>
    <div class="out">=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===
Preload ran=false ioAutoInstrumented=false autoClientSpans=0
  -&gt; HINT: Without &#96;node --import ./preload-tracer.mjs&#96;, ESM loads lib/fake-io.mjs BEFORE your hook exists!
SDK config: ignoreProbes=true fsDisabled=true enhancedDbReportingOff=true ignoreFnOk=true
Manual span (recordException + ERROR + ended in finally): ok=true
BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=5 dropped=3 batches=3
PII trap check (db.statement): sanitizedStatement="SELECT id, email FROM "User" WHERE email = '?' AND phone = '?'" leakedInExport=false

TASK 2 AUDIT : FAIL</div>
  </li>
  <li>Giờ chạy VỚI cờ nạp trước <code>--import</code> của Node để <code>preload-tracer.mjs</code> chạy TRƯỚC KHI ESM nạp <code>lib/fake-io.mjs</code>:
    <pre><code class="language-bash">node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code></pre>
    <div class="out">=== TASK 2: OTEL LOAD ORDER (--import), CONFIG, BATCH DROP &amp; DB.STATEMENT PII TRAP ===
Preload ran=true ioAutoInstrumented=true autoClientSpans=2
SDK config: ignoreProbes=true fsDisabled=true enhancedDbReportingOff=true ignoreFnOk=true
Manual span (recordException + ERROR + ended in finally): ok=true
BatchSpanProcessor (maxQueue=5, batchSize=2, pushed=8): exported=5 dropped=3 batches=3
PII trap check (db.statement): sanitizedStatement="SELECT id, email FROM "User" WHERE email = '?' AND phone = '?'" leakedInExport=false

TASK 2 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Đạt khi:</strong> chạy không có <code>--import</code> cho <code>autoClientSpans=0</code> (FAIL), còn chạy với <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> in <code>ioAutoInstrumented=true autoClientSpans=2</code>, <code>exported=5 dropped=3 batches=3</code>, <code>leakedInExport=false</code> và <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 3 — Phép tính lấy mẫu, ParentBased + TailSamplingCollector, vá lỗi chia tách collector và bẫy lượng tử hoá chỉ số</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-3-lay-mau">Bài 6.3</a>):</strong> Chọn tỉ lệ lấy mẫu đầu chỉ để vừa ngân sách đĩa sẽ vứt đi đúng những lỗi hiếm bạn cần gỡ. Lấy mẫu đuôi giữ 100% lỗi và 100% request chậm cộng 1% làm mốc — nhưng CHỈ chạy đúng khi mọi span của một trace cùng rơi vào một collector. Và tuyệt đối không lấy span đã lấy mẫu để tính chỉ số tỉ lệ lỗi!</p>
<ol>
  <li>Chạy bản khởi đầu để xem các lỗi hiện tại (<code>splitDecisions</code> rơi vào khoảng một phần tư trong 400 — con số này cùng tỉ lệ lượng tử hoá khởi đầu thay đổi ở mỗi lần chạy vì bản khởi đầu đang dùng <code>Math.random()</code> — kèm việc không giữ được lỗi nào và tệp YAML 1 tầng còn thiếu):
    <pre><code class="language-bash">node 03-sampling-math-and-tail.mjs</code></pre>
    <div class="out">=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===
Daily traffic at 50 rps: 4.32M requests/day
errorRate   errors/day   @10% kept    @1% kept  @0.1% kept
  5.000%       216000           0           0           0
  1.000%        43200           0           0           0
  0.100%         4320           0           0           0
  0.010%          432           0           0           0
  0.001%           43           0           0           0
Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;0, 1%-&gt;0, 0.1%-&gt;0
Head sampling (400 multi-hop traces @10%): kept=36/400 splitDecisions=99 parentOverrideOk=false
Tail sampling (1000 traces -&gt; 2 collectors): kept=0 (errors=0/10, slow=0/10, baseline=0) dropped=2000 orphanTraces=0
configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=false
Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=44/60 (73.3%), maxEstimated=100 (step=100)

TASK 3 AUDIT : FAIL</div>
  </li>
  <li>Trong <code>lib/tracing-kit.mjs</code>, cài đủ các hàm Nhiệm vụ 3:
    <ul>
      <li><code>errorsNeededFor95PctCapture(sampleRate)</code>: tính số lần nổ lỗi nguyên nhỏ nhất để có ít nhất 95% xác suất bắt được ít nhất 1 trace dưới tỉ lệ lấy mẫu đầu <code>sampleRate</code>.</li>
      <li><code>computeHeadSamplingTable(rps, errorRates, sampleRates)</code>: tính số lỗi/ngày và số trace bắt được kỳ vọng theo từng tỉ lệ (làm tròn 2 chữ số) ở mức <code>rps * 86400</code> request/ngày.</li>
      <li><code>traceIdRatioSample(traceId, ratio)</code>: băm tất định <code>traceId</code> theo quy ước <strong>SHA-256, 4 byte đầu, <code>readUInt32BE(0) / 2**32</code></strong> (quy ước này giúp tái lập chính xác con số tham khảo bên dưới; bất kỳ hàm băm 32-bit phân bố đều nào khác vẫn đạt ngưỡng khoảng của runner).</li>
      <li><code>parentBasedSample({ traceId, parentSampled, ratio })</code>: luôn tôn trọng quyết định boolean tường minh từ cha; nếu chưa có mới tự quyết ở gốc bằng <code>traceIdRatioSample</code>.</li>
      <li><code>routeSpanToCollector(span, numCollectors)</code>: thay xoay vòng bằng băm nhất quán theo <code>span.traceId</code> để mọi span của cùng một trace đi về cùng một collector (xử lý tận gốc bệnh &quot;trace thủng lỗ&quot;).</li>
      <li><code>TailSamplingCollector.evaluateAll()</code>: tính tổng thời lượng mỗi trace trong bộ đệm và giữ lại nếu có bất kỳ span <code>ERROR</code> nào, chạm ngưỡng chậm, hoặc vượt qua tỉ lệ mốc tất định; ngược lại tính là bị vứt (<code>droppedTraces</code>).</li>
    </ul>
  </li>
  <li>Sửa <code>configs/otel-collector.yaml</code> thành <strong>kiến trúc collector 2 tầng</strong> ngăn cách bằng <code>---</code>:
    <ul>
      <li><strong>Tầng 1 (Gateway Collector):</strong> nhận OTLP HTTP ở cổng <code>:4318</code> và nối <code>exporters: [loadbalancing]</code> (với <code>routing_key: traceID</code> trỏ tới <code>otel-collector-1:4317</code> và <code>otel-collector-2:4317</code>) — không chạy <code>tail_sampling</code> ở tầng này.</li>
      <li><strong>Tầng 2 (Tail-Sampling Collectors):</strong> nhận OTLP gRPC ở cổng <code>:4317</code>, chạy <code>processors: [tail_sampling, batch]</code> (<code>decision_wait: 10s</code>, <code>num_traces: 50000</code>, 3 chính sách giữ lỗi, giữ ca chậm &gt;= 1000 ms và 1% mốc), rồi nối <code>exporters: [otlp/tempo]</code>.</li>
      <li><em>Vì sao phải tách thành hai tầng riêng?</em> Cùng một collector không thể vừa làm tầng cân bằng tải theo <code>traceID</code> vừa chạy <code>tail_sampling</code>: Tầng 1 là tầng phi trạng thái gom mọi span cùng <code>traceID</code> về đúng một máy Tầng 2 TRƯỚC khi đệm, còn Tầng 2 là tầng có trạng thái giữ trọn trace 10 giây rồi mới quyết định giữ hay bỏ (xem Gợi ý 2 để lấy khung YAML mục <code>policies:</code>).</li>
    </ul>
  </li>
  <li>Chạy lại <code>node 03-sampling-math-and-tail.mjs</code>. Chú ý dòng cuối chứng minh bẫy Bài 6.3: 15 lỗi thật/phút ở mức lấy mẫu đầu 1% nhưng bản tham khảo có <strong>50/60 phút (83,3%)</strong> đọc ra đúng số <code>0</code> (kỳ vọng thống kê ~86%) và phần còn lại nhảy bậc <code>100</code>!
    <div class="out">=== TASK 3: SAMPLING MATH, HEAD/TAIL SAMPLING, SPLIT-COLLECTOR BUG &amp; QUANTIZATION TRAP ===
Daily traffic at 50 rps: 4.32M requests/day
errorRate   errors/day   @10% kept    @1% kept  @0.1% kept
  5.000%       216000       21600        2160         216
  1.000%        43200        4320         432        43.2
  0.100%         4320         432        43.2        4.32
  0.010%          432        43.2        4.32        0.43
  0.001%           43         4.3        0.43        0.04
Occurrences needed for 95% chance of capturing &gt;=1 trace: 10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995
Head sampling (400 multi-hop traces @10%): kept=38/400 splitDecisions=0 parentOverrideOk=true
Tail sampling (1000 traces -&gt; 2 collectors): kept=27 (errors=10/10, slow=10/10, baseline=7) dropped=973 orphanTraces=0
configs/otel-collector.yaml audit (2-tier loadbalancing -&gt; tail_sampling): ok=true
Quantization trap (15 true errors/min @1% head sample): zeroReadingMinutes=50/60 (83.3%), maxEstimated=100 (step=100)

TASK 3 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-sampling-math-and-tail.mjs</code> in <code>10%-&gt;29, 1%-&gt;299, 0.1%-&gt;2995</code>, <code>splitDecisions=0</code>, <code>errors=10/10, slow=10/10</code>, <code>baseline</code> trong khoảng <code>2..25</code> (bản tham khảo dùng SHA-256 <code>readUInt32BE(0) / 2**32</code> ra <code>kept=27, baseline=7, dropped=973</code>), <code>orphanTraces=0</code>, <code>configs/otel-collector.yaml audit ... ok=true</code>, <code>zeroReadingMinutes &gt;= 35/60</code> và <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 4 (Bắt lỗi &amp; sửa sự cố) — Đọc và phân loại đủ 5 hình dạng biểu đồ thác, rồi vá N+1 và cái thang tuần tự kèm kiểm chứng p99</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Bài 6.4</a>):</strong> Rất nhiều lỗi hiệu năng có chữ ký hình ảnh nhìn phát nhận ra ngay trên biểu đồ thác mà log hay chỉ số gộp che mất — điển hình là truy vấn N+1 (p99 từng truy vấn đẹp như mơ ở mức 8 ms!) và khoảng trống CPU/bể kết nối. Và nhớ bẫy Bài 6.4: chữa theo một cái trace chậm đơn lẻ chưa chứng minh được gì cho tới khi chỉ số p50/p99 xác nhận <em>cả phân bố</em> đã dịch chuyển.</p>
<ol>
  <li>Chạy script khởi đầu để ngắm cả năm biểu đồ thác thật trong <code>data/five-waterfalls.json</code> (để ý <code>listNotesHandler</code> đang bắn <strong>26 truy vấn CSDL</strong> còn <code>createPostHandler</code> chạy nối đuôi mất ~90 ms):
    <pre><code class="language-bash">node 04-waterfall-shapes-and-fix.mjs</code></pre>
    <div class="out">=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===

--- trace-01-notes-n1 (GET /api/v1/notes) ---
GET /api/v1/notes                |##############################|    220ms (self      4ms)
  prisma:query Note.findMany     |##............................|     12ms (self     12ms)
  prisma:query User.findUnique   |..#...........................|      8ms (self      8ms)
  prisma:query User.findUnique   |...#..........................|      8ms (self      8ms)
  prisma:query User.findUnique   |....#.........................|      8ms (self      8ms)
  prisma:query User.findUnique   |.....#........................|      8ms (self      8ms)
  ... (21 more spans)
  response.serialise             |.............................#|      4ms (self      4ms)
Classified: UNKNOWN (expected N_PLUS_ONE_STAIRCASE) | suspect=null | not implemented

--- trace-02-posts-ladder (POST /api/v1/posts) ---
POST /api/v1/posts               |##############################|   1240ms (self     38ms)
  upload.toR2                    |#########.....................|    380ms (self    380ms)
  image.generateThumbnail        |.........##########...........|    420ms (self    420ms)
  embed.generate                 |...................#########..|    390ms (self    390ms)
  prisma:query Post.create       |.............................#|     12ms (self     12ms)
Classified: UNKNOWN (expected SEQUENTIAL_LADDER) | suspect=null | not implemented

--- trace-03-feed-gap (GET /api/v1/feed) ---
GET /api/v1/feed                 |##############################|   2100ms (self   2058ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Post.findMany     |#.............................|     30ms (self     30ms)
  response.serialise             |.............................#|      8ms (self      8ms)
Classified: UNKNOWN (expected UNACCOUNTED_GAP) | suspect=null | not implemented

--- trace-04-notes-longbar (POST /api/v1/notes) ---
POST /api/v1/notes               |##############################|   3912ms (self      0ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Note.findMany     |#.............................|     12ms (self     12ms)
  embed.generate                 |##############################|   3890ms (self      1ms)
    POST modelapi.vn             |##############################|   3889ms (self   3889ms)
  response.serialise             |.............................#|      6ms (self      6ms)
Classified: UNKNOWN (expected LONG_BAR) | suspect=null | not implemented

--- trace-05-dashboard-fanout (GET /api/v1/dashboard) ---
GET /api/v1/dashboard            |##############################|   1185ms (self    -65ms)
  prisma:query Note.count        |#.............................|     18ms (self     18ms)
  prisma:query Post.count        |#.............................|     22ms (self     22ms)
  prisma:query Course.count      |#.............................|     19ms (self     19ms)
  prisma:query Message.count     |##############################|   1170ms (self   1170ms)
  prisma:query Media.count       |#.............................|     21ms (self     21ms)
Classified: UNKNOWN (expected FANOUT_STRAGGLER) | suspect=null | not implemented

--- trace-06-healthy-mixed (GET /api/v1/profile) ---
GET /api/v1/profile              |##############################|    120ms (self    -14ms)
  auth.verifyJwt                 |##............................|      6ms (self      6ms)
  prisma:query User.findUnique   |..##############..............|     55ms (self     55ms)
  redis:get user:prefs           |......##############..........|     55ms (self     55ms)
  response.serialise             |....................#####.....|     18ms (self     18ms)
Classified: UNKNOWN (expected UNKNOWN) | suspect=null | not implemented

Bug Fix 1 (listNotesHandler): rows=25 dbQueries=26 (broken=26, target&lt;=2) elapsed=66.1ms ok=false
Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=89.5ms max=91ms -&gt; fixed p50=89.8ms max=90.7ms ok=false

TASK 4 AUDIT : FAIL</div>
  </li>
  <li>Trong <code>lib/tracing-kit.mjs</code>, hoàn thiện ba hàm Nhiệm vụ 4:
    <ul>
      <li><code>classifyWaterfall(spans)</code>: phân loại trace vào một trong 5 hình dạng hỏng hóc của Bài 6.4 (<code>&#39;N_PLUS_ONE_STAIRCASE&#39;</code>, <code>&#39;UNACCOUNTED_GAP&#39;</code>, <code>&#39;FANOUT_STRAGGLER&#39;</code>, <code>&#39;LONG_BAR&#39;</code>, <code>&#39;SEQUENTIAL_LADDER&#39;</code>) — HOẶC trả về <code>&#39;UNKNOWN&#39;</code> khi trace không khớp luật hỏng nào (được kiểm bằng ca đối chứng ẩn thứ sáu <code>trace-06-healthy-mixed</code>!).
        <em>Lưu ý quan trọng về thứ tự:</em> bộ phân loại tự động kiểm tra các chữ ký đặc thù trước (lặp tên → khoảng trống gốc → toả ra có kẻ tụt hậu → một lá self-time trội → bậc thang tuần tự), chủ ý <em>khác với thứ tự đọc bằng mắt 4 bước ở Bài 6.4</em> (self-time → lặp tên → cạnh trái → giải trình từng ms). Vì sao? Trong mã tự động, nếu kiểm <code>LONG_BAR</code> trước <code>FANOUT_STRAGGLER</code> thì <code>trace-05</code> sẽ bị nhận nhầm thành <code>LONG_BAR</code> vì riêng <code>Message.count</code> chiếm tới 98,7% thời lượng gốc! Ngoài ra, khi kiểm cạnh trái song song cho hình toả ra, phải tính độ lệch điểm bắt đầu giữa <strong>MỌI con trực tiếp</strong> (chứ không chỉ bất kỳ 3 con nào) — nếu chỉ xét 3 con thì <code>trace-04</code> (có 3 con đầu xuất phát ở <code>0, 4, 16 ms</code> còn con thứ tư ở <code>3906 ms</code>) sẽ bị nhận nhầm thành toả ra tụt hậu. (Xem Gợi ý 2 nếu cần bảng ngưỡng cụ thể.)</li>
      <li><code>listNotesHandler(db)</code>: bỏ vòng lặp N+1 để ghép đủ tên tác giả cho cả 25 ghi chú trong tối đa <code>2</code> truy vấn CSDL (thay vì <code>26</code>).</li>
      <li><code>createPostHandler(services, post)</code>: giữ các bước phụ thuộc chạy tuần tự (ảnh thu nhỏ cần kết quả upload R2), đồng thời cho các bước độc lập chạy song song để phân bố 10 lượt giảm rõ rệt.</li>
    </ul>
  </li>
  <li>Chạy lại <code>node 04-waterfall-shapes-and-fix.mjs</code> (lưu ý: trên 10 lượt chạy cục bộ, runner đo <code>p50</code> và <code>max</code> — giá trị <code>max</code> của 10 mẫu chỉ là cận đuôi đại diện cục bộ thay cho p99 thật vốn cần hàng trăm request trên production; con số ms cụ thể sẽ xê dịch nhẹ theo bộ lập lịch CPU, còn runner yêu cầu <code>dbQueries &lt;= 2</code>, <code>p50</code> giảm ít nhất 22% [<code>&lt; 0.78x</code>] và <code>max</code> của 10 lượt giảm ít nhất 18% [<code>&lt; 0.82x</code>]; thực tế thường nhanh hơn ~40%):
    <div class="out">=== TASK 4: READING 5 WATERFALL SHAPES + FIXING N+1 &amp; SEQUENTIAL LADDER ===

--- trace-01-notes-n1 (GET /api/v1/notes) ---
GET /api/v1/notes                |##############################|    220ms (self      4ms)
  prisma:query Note.findMany     |##............................|     12ms (self     12ms)
  prisma:query User.findUnique   |..#...........................|      8ms (self      8ms)
  prisma:query User.findUnique   |...#..........................|      8ms (self      8ms)
  prisma:query User.findUnique   |....#.........................|      8ms (self      8ms)
  prisma:query User.findUnique   |.....#........................|      8ms (self      8ms)
  ... (21 more spans)
  response.serialise             |.............................#|      4ms (self      4ms)
Classified: N_PLUS_ONE_STAIRCASE (expected N_PLUS_ONE_STAIRCASE) | suspect=prisma:query User.findUnique | 25 repeated spans totaling 200ms/220ms (each ~8ms)

--- trace-02-posts-ladder (POST /api/v1/posts) ---
POST /api/v1/posts               |##############################|   1240ms (self     38ms)
  upload.toR2                    |#########.....................|    380ms (self    380ms)
  image.generateThumbnail        |.........##########...........|    420ms (self    420ms)
  embed.generate                 |...................#########..|    390ms (self    390ms)
  prisma:query Post.create       |.............................#|     12ms (self     12ms)
Classified: SEQUENTIAL_LADDER (expected SEQUENTIAL_LADDER) | suspect=upload.toR2 -&gt; image.generateThumbnail -&gt; embed.generate -&gt; prisma:query Post.create | 4 sequential non-overlapping children summing to 1202ms/1240ms

--- trace-03-feed-gap (GET /api/v1/feed) ---
GET /api/v1/feed                 |##############################|   2100ms (self   2058ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Post.findMany     |#.............................|     30ms (self     30ms)
  response.serialise             |.............................#|      8ms (self      8ms)
Classified: UNACCOUNTED_GAP (expected UNACCOUNTED_GAP) | suspect=GET /api/v1/feed | 2058ms/2100ms (98%) uncovered by any child span

--- trace-04-notes-longbar (POST /api/v1/notes) ---
POST /api/v1/notes               |##############################|   3912ms (self      0ms)
  auth.verifyJwt                 |#.............................|      4ms (self      4ms)
  prisma:query Note.findMany     |#.............................|     12ms (self     12ms)
  embed.generate                 |##############################|   3890ms (self      1ms)
    POST modelapi.vn             |##############################|   3889ms (self   3889ms)
  response.serialise             |.............................#|      6ms (self      6ms)
Classified: LONG_BAR (expected LONG_BAR) | suspect=POST modelapi.vn | single leaf self-time 3889ms/3912ms (99%)

--- trace-05-dashboard-fanout (GET /api/v1/dashboard) ---
GET /api/v1/dashboard            |##############################|   1185ms (self     15ms)
  prisma:query Note.count        |#.............................|     18ms (self     18ms)
  prisma:query Post.count        |#.............................|     22ms (self     22ms)
  prisma:query Course.count      |#.............................|     19ms (self     19ms)
  prisma:query Message.count     |##############################|   1170ms (self   1170ms)
  prisma:query Media.count       |#.............................|     21ms (self     21ms)
Classified: FANOUT_STRAGGLER (expected FANOUT_STRAGGLER) | suspect=prisma:query Message.count | 5 parallel spans (left spread 0ms); straggler 1170ms vs median 21ms

--- trace-06-healthy-mixed (GET /api/v1/profile) ---
GET /api/v1/profile              |##############################|    120ms (self     26ms)
  auth.verifyJwt                 |##............................|      6ms (self      6ms)
  prisma:query User.findUnique   |..##############..............|     55ms (self     55ms)
  redis:get user:prefs           |......##############..........|     55ms (self     55ms)
  response.serialise             |....................#####.....|     18ms (self     18ms)
Classified: UNKNOWN (expected UNKNOWN) | suspect=null | no shape rule matched

Bug Fix 1 (listNotesHandler): rows=25 dbQueries=2 (broken=26, target&lt;=2) elapsed=7.9ms ok=true
Bug Fix 2 (createPostHandler, 10-run distribution): baseline p50=88.9ms max=99.6ms -&gt; fixed p50=51.8ms max=52.4ms ok=true

TASK 4 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Đạt khi:</strong> cả 6 trace phân loại chuẩn xác (5 hình dạng hỏng + <code>trace-06-healthy-mixed</code> trả về <code>UNKNOWN</code>), <code>dbQueries &lt;= 2</code>, <code>createPostHandler</code> giảm ít nhất 22% ở p50 và 18% ở max của 10 lượt, và <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 5 — Cài trace của người nghèo (timed + dbQueryCount) và quy tắc quyết định trung thực khi nào cần OTel</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-5-khi-nao-khong-dang">Bài 6.5</a>):</strong> Với một backend một-dịch-vụ như lõi LabFlow trên VPS 6 GB, dựng nguyên bộ OpenTelemetry kéo theo công bảo trì SDK, nguy cơ bản vá tự-đo-đạc hỏng ngầm khi nâng gói, RAM cho collector và trên 10 GB/ngày dữ liệu thô. Trace của người nghèo tận dụng chính <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">AsyncLocalStorage</a> để gắn mảng <code>timings</code> + <code>dbQueryCount</code> lên ngay dòng log kết thúc request — mua được ~80% giá trị với ~2% công thiết lập, đồng thời chỉ rõ ranh giới nơi nó dừng lại (song song và vượt dịch vụ).</p>
<ol>
  <li>Trong <code>lib/tracing-kit.mjs</code>, hoàn thiện ba hàm Nhiệm vụ 5:
    <ul>
      <li><code>timed(name, fn)</code>: đo thời gian chạy của <code>fn()</code> bằng đồng hồ đơn điệu độ phân giải cao và luôn ghi <code>{ name, ms }</code> vào ngữ cảnh <code>AsyncLocalStorage</code> của request hiện tại (kể cả khi <code>fn</code> ném lỗi).</li>
      <li><code>buildCompletionLogLine({ status, totalMs })</code>: dựng dòng log kết thúc request kèm mảng <code>timings</code> và <code>dbQueryCount</code>, bật cờ chồng lấn song song khi tổng các chặng vượt thời gian tường, lộ khoảng trống chưa đo (<code>unaccountedMs</code>) bằng phép trừ khi không chồng lấn, và bật <code>nPlusOneWarning</code> khi số truy vấn vượt ngưỡng N+1.</li>
      <li><code>decideTracingStrategy(profile)</code>: mã hoá quy tắc quyết định Bài 6.5 giữa <code>&#39;FULL_OTEL_TRACING&#39;</code>, <code>&#39;POOR_MANS_TRACING&#39;</code> và <code>&#39;LOGS_AND_METRICS_ONLY&#39;</code> dựa trên số dịch vụ tự viết trên đường request, tranh chấp độ trễ đối tác / điểm mù hàng đợi bất đồng bộ, và tác vụ cron độc lập.</li>
    </ul>
  </li>
  <li>Chạy <code>node 05-poor-mans-trace-and-rule.mjs</code> (giá trị ms và số byte phụ trội có thể chênh vài byte theo độ dài chữ số mỗi lần chạy, còn <code>unaccountedMs</code> sẽ tóm gọn khoảng trống CPU ~28 ms, <code>dbQueryCount=26</code> bật <code>nPlusOneWarning=true</code>, Kịch bản D bật <code>parallelOverlapDetected=true</code>, và phép so chi phí dùng đúng trace OTLP <code>2492 B</code> đo ở Nhiệm vụ 1):
    <pre><code class="language-bash">node 05-poor-mans-trace-and-rule.mjs</code></pre>
    <div class="out">=== TASK 5: POOR MAN'S TRACING (TIMINGS + QUERY COUNT) &amp; WHEN NOT TO TRACE ===
Scenario A (Long bar):
{"ts":"2026-12-07T04:01:13.337Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":65.5,"requestId":"V1StGXR8_Z5j","dbQueryCount":1,"timings":[{"name":"auth","ms":6},{"name":"db.notes","ms":8.4},{"name":"embed","ms":47.1},{"name":"serialise","ms":3.8}],"unaccountedMs":0.2,"parallelOverlapDetected":false,"nPlusOneWarning":false}
Scenario B (Unaccounted gap): total=42.1ms unaccountedMs=28.2ms
Scenario C (N+1 query counter): dbQueryCount=26 nPlusOneWarning=true
Scenario D (Parallel limit): total=25.9ms sumTimings=77.7ms parallelOverlapDetected=true

Byte overhead: timings array alone = +122 bytes (~20.4x smaller); full diagnostic fields = +214 bytes (~11.6x smaller than Task 1's 2492B OTLP trace)

Tracing strategy decisions:
  1. LabFlow single-service CRUD monolith -&gt; POOR_MANS_TRACING (expected POOR_MANS_TRACING) | Single-service backend gets ~80% of trace value at ~2% setup cost via timed() + DB query count on completion log
  2. Nightly DB cleanup cron (no outbound service hops) -&gt; LOGS_AND_METRICS_ONLY (expected LOGS_AND_METRICS_ONLY) | Standalone single-process cron without outbound service hops needs only structured logs + duration histogram
  3. LabFlow backend -&gt; labflow_tts container (2 own services) -&gt; FULL_OTEL_TRACING (expected FULL_OTEL_TRACING) | 2 self-owned services on the request path — cross-service hops trigger OpenTelemetry
  4. Disputed LLM gateway latency + failing async workers -&gt; FULL_OTEL_TRACING (expected FULL_OTEL_TRACING) | Vendor latency dispute or hard-to-link async queue failures justify full OpenTelemetry tracing

TASK 5 AUDIT : PASS</div>
  </li>
</ol>
<p><strong>Đạt khi:</strong> đủ bốn kịch bản A–D chứng minh đúng cả điểm mạnh lẫn giới hạn, chi phí byte của đủ trường chẩn đoán nằm trong khoảng <code>40 &lt; addedBytes &lt; 260</code> (nhỏ hơn trace OTLP <code>2.492 B</code> ở Nhiệm vụ 1 hơn chục lần, riêng mảng <code>timings</code> quanh ~120 B — nhỏ hơn vài chục lần), 4/4 quyết định đúng và <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 6 — Hoàn thiện phiếu chẩn đoán Chương 6 và chạy thật trace qua 2 dịch vụ HTTP (backend :19546 → tts :19547)</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Bài 6.1–6.5</a>):</strong> Nhớ đúng điểm kích hoạt ở Bài 6.5 cho LabFlow / <code>cuongthai.com</code>: dùng trace của người nghèo cho các tuyến CRUD một dịch vụ, và chuyển sang trace phân tán ngay khi một dịch vụ thứ hai do bạn viết (<code>labflow_tts</code>) bước vào đường request! Ở bước chốt này bạn khoá lại mọi ý cốt lõi trong <code>chan-doan-trace.md</code> rồi chạy cả hai chiến lược song song trên hai server HTTP thật.</p>
<ol>
  <li><strong>Nhiệm vụ 6A — Hoàn thiện <code>chan-doan-trace.md</code>:</strong> thay cả 8 dòng <code>TODO</code> bằng câu trả lời ngắn gọn, chính xác trên một dòng cho từng mục: <code>SELF_TIME_BUG</code>, <code>ESM_IMPORT_ORDER</code>, <code>PII_TRAP_SPAN</code>, <code>HEAD_SAMPLING_95</code>, <code>TAIL_COLLECTOR_SPLIT</code>, <code>WATERFALL_GAP_DIAGNOSIS</code>, <code>SINGLE_TRACE_TRAP</code> và <code>LABFLOW_TRIGGER</code>. Rồi chạy:
    <pre><code class="language-bash">node 06-triage-and-audit.mjs</code></pre>
    <div class="out">=== TASK 6A: CHAPTER 6 DIAGNOSTICS WORKSHEET AUDIT ===
  [OK] SELF_TIME_BUG
  [OK] ESM_IMPORT_ORDER
  [OK] PII_TRAP_SPAN
  [OK] HEAD_SAMPLING_95
  [OK] TAIL_COLLECTOR_SPLIT
  [OK] WATERFALL_GAP_DIAGNOSIS
  [OK] SINGLE_TRACE_TRAP
  [OK] LABFLOW_TRIGGER

Worksheet score: 8/8
TASK 6A AUDIT : PASS</div>
  </li>
  <li><strong>Nhiệm vụ 6B — Chạy demo sống 2 dịch vụ HTTP:</strong> <code>serve-trace-demo.mjs</code> bật hai server <code>node:http</code> thật trên <code>127.0.0.1:19546</code> (<code>labflow_backend</code>) và <code>127.0.0.1:19547</code> (<code>labflow_tts</code>), gửi một request một-dịch-vụ <code>GET /api/v1/notes</code> (dùng trace của người nghèo) và một request hai-dịch-vụ <code>POST /api/v1/notes/read-aloud</code> (truyền W3C <code>traceparent</code> sang <code>labflow_tts</code>, tẩy PII trong <code>db.statement</code>, gom qua <code>TailSamplingCollector</code> rồi in biểu đồ thác phân tán), sau đó tự đóng sạch cả hai server:
    <pre><code class="language-bash">node serve-trace-demo.mjs</code></pre>
    <div class="out">=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :19546 -&gt; tts :19547) ===
[labflow_backend single-service log] {"ts":"2026-12-07T03:45:53.833Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":17.4,"requestId":"req_live_001","dbQueryCount":1,"timings":[{"name":"auth","ms":3.1},{"name":"db.notes","ms":11.7},{"name":"serialise","ms":2.6}],"unaccountedMs":0,"parallelOverlapDetected":false,"nPlusOneWarning":false}
HTTP 1 GET /api/v1/notes -&gt; status=200 timingsCount=3
HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=200 traceId=750ed6918254ecef486c22d26b38f2c0 ttsTraceIdMatch=true

Live 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):
backend:POST /api/v1/notes/read- |##############################|   50.2ms (self   0.28ms)
  prisma:query Note.findUnique   |######........................|    9.2ms (self   9.24ms)
  HTTP POST labflow_tts/tts/synt |.....########################.|   40.7ms (self   3.43ms)
    tts:POST /tts/synthesize     |.......######################.|   37.2ms (self   0.04ms)
      tts.piper_infer            |.......######################.|   37.2ms (self  37.18ms)

Tail collector kept=1 spansInTrace=5 services=[labflow-backend, labflow-tts] piiClean=true
TASK 6B AUDIT : PASS</div>
    <p><em>Kiểm tra tay tuỳ chọn:</em> chạy <code>node serve-trace-demo.mjs --serve</code> ở một cửa sổ terminal (mở 15 giây rồi tự đóng) và tự gọi bằng <code>curl http://127.0.0.1:19546/api/v1/notes</code> cùng <code>curl -X POST http://127.0.0.1:19546/api/v1/notes/read-aloud</code> (chuỗi <code>traceId</code> và số ms cụ thể sẽ thay đổi ở mỗi lần chạy).</p>
  </li>
</ol>
<p><strong>Đạt khi:</strong> <code>06-triage-and-audit.mjs</code> in <code>Worksheet score: 8/8</code> + <code>TASK 6A AUDIT : PASS</code>, và <code>serve-trace-demo.mjs</code> in <code>ttsTraceIdMatch=true</code>, <code>spansInTrace=5</code>, <code>services=[labflow-backend, labflow-tts]</code>, <code>piiClean=true</code>, cùng <code>TASK 6B AUDIT : PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Self-time âm khi có con chạy song song và đọc nhầm thời lượng thô của span gốc.</strong> Lấy thời lượng cha trừ đi <code>tổng các con</code> sẽ ra số âm ngay khi các con chồng lấn thời gian (ví dụ 5 truy vấn 1.000 ms chạy song song dưới cha 1.100 ms ra <code>-3.900 ms</code>), còn đọc thời lượng thô luôn làm span HTTP gốc trông như thủ phạm. Luôn tính self-time bằng cách trừ <em>hợp khoảng</em> của các con trực tiếp và sắp xếp theo self-time trước tiên.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Rò PII trong <code>db.statement</code> và mất span âm thầm ở <code>BatchSpanProcessor</code>.</strong> Span không đi qua bộ che của logger nên email hay số điện thoại nội suy trong SQL thô sẽ rơi thẳng vào kho trace nếu bạn không tắt <code>enhancedDatabaseReporting</code> và tẩy giá trị ở span processor. Tương tự, <code>maxQueueSize</code> của <code>BatchSpanProcessor</code> là ngưỡng <em>vứt bỏ</em> chứ không phải nghẽn ngược — không theo dõi số span bị rơi/gửi lỗi thì &quot;lấy mẫu 10%&quot; sẽ âm thầm biến thành &quot;10% trừ phần bị vứt lúc cao điểm&quot;.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Suy ra chỉ số tỉ lệ lỗi từ trace đã lấy mẫu và tối ưu dựa trên đúng một cái trace chậm.</strong> Nhân số span lỗi lấy mẫu 1% lên <code>100</code> đã biến 15 lỗi thật/phút thành số <code>0</code> ở 83,3% số phút trong Nhiệm vụ 3 và nhảy bậc <code>100</code> ở các phút còn lại — chỉ số phải luôn đếm TRƯỚC khi lấy mẫu. Tương tự, một cái trace 4 giây chỉ là một mẫu đơn lẻ; luôn dùng chỉ số để xác nhận vấn đề phổ biến, dùng trace để tìm chỗ nghẽn, rồi quay lại chỉ số (p99 trước/sau) để chứng minh bản vá làm dịch chuyển cả phân bố.</p>
</div>
<ul>
  <li><strong>Triệu chứng:</strong> App chạy không báo lỗi nhưng hoàn toàn không thấy auto-span của HTTP hay Prisma. <strong>Nguyên nhân:</strong> Viết <code>import &#39;./tracing.js&#39;</code> cạnh các lệnh nạp app trong <code>index.js</code> nên ESM phân giải và liên kết đồ thị module tĩnh trước khi thân module chạy (và với Node ESM thật, các liên kết tĩnh chỉ-đọc còn đòi hỏi hook nạp module qua <code>node:module</code> <code>register()</code> chứ <code>--import</code> một mình chưa đủ). <strong>Cách sửa:</strong> Khởi chạy bằng <code>node --import ./preload-tracer.mjs app.mjs</code> (và đăng ký thêm loader hook OTel như <code>import-in-the-middle</code> khi chạy ứng dụng ESM thật).</li>
  <li><strong>Triệu chứng:</strong> Lấy mẫu đuôi hiện các trace mồ côi chỉ có 1 span, hoặc đã khai báo exporter <code>loadbalancing</code> mà chẳng thấy định tuyến gì. <strong>Nguyên nhân:</strong> Hai collector chạy sau bộ cân bằng tải xoay vòng — hoặc có người khai báo cả <code>loadbalancing</code> lẫn <code>tail_sampling</code> trong cùng một collector mà không tách tầng gateway riêng. <strong>Cách sửa:</strong> Chạy đúng 1 collector với dịch vụ cỡ VPS, hoặc tách rõ 2 tầng: Tầng 1 gateway (<code>otlp → loadbalancing</code> với <code>routing_key: traceID</code>) đổ về Tầng 2 collector lấy mẫu đuôi (<code>otlp → tail_sampling → batch → otlp/tempo</code>).</li>
  <li><strong>Triệu chứng:</strong> Span không bao giờ kết thúc hoặc lệch thời lượng khi lời gọi bên trong ném lỗi. <strong>Nguyên nhân:</strong> Đặt <code>span.end()</code> sau <code>await</code> thay vì trong khối <code>finally</code>. <strong>Cách sửa:</strong> Luôn bọc trong <code>try { ... } catch (err) { span.recordException(err); span.setStatus(&#39;ERROR&#39;); throw err; } finally { span.end(); }</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Kẹt mới mở Gợi ý 1 để lấy hướng nghĩ, Gợi ý 2 để xem công thức/ngưỡng/khung YAML, và chỉ mở Gợi ý 3 khi thật sự bí.</p>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ khái niệm cho Nhiệm vụ 1–5 (chưa có mã hay con số ngưỡng)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Coi <code>computeSelfTimeMs</code> giống bài toán kinh điển &quot;Gộp khoảng chồng lấn (Merge Intervals)&quot;: kẹp từng con trực tiếp vào khung thời gian cha, gộp các khoảng chồng nhau thành một hợp không giao nhau, rồi lấy thời lượng cha trừ tổng độ dài sau gộp.</li>
    <li><strong>Nhiệm vụ 2:</strong> Bọc hàm I/O gốc trong <code>preload-tracer.mjs</code> sao cho mỗi lượt gọi chỉ mở span <code>CLIENT</code> khi có tracer gắn sẵn. Khi tẩy PII, lọc sạch chuỗi nháy đơn SQL, email và dãy số dài trước khi đẩy vào hàng đợi <code>BatchSpanProcessor</code>.</li>
    <li><strong>Nhiệm vụ 3:</strong> Xuất phát từ xác suất phần bù &quot;cả <code>n</code> lần lỗi đều bị trượt mẫu&quot; để suy ra số lần cần cho 95%. Thay mọi tính ngẫu nhiên/xoay vòng bằng băm tất định trên <code>traceId</code>, và tách hẳn Tầng 1 định tuyến khỏi Tầng 2 đệm có trạng thái.</li>
    <li><strong>Nhiệm vụ 4:</strong> Bộ phân loại tự động cần kiểm các chữ ký hẹp (lặp tên, khoảng trống gốc lớn, toả ra có 1 kẻ tụt hậu xét trên MỌI con trực tiếp) TRƯỚC các luật rộng (cột dài, bậc thang tuần tự) — và phải trả về <code>UNKNOWN</code> trên trace bình thường.</li>
    <li><strong>Nhiệm vụ 5:</strong> So tổng các chặng <code>timings</code> với thời gian tường của request: tổng lớn hơn nghĩa là có việc chạy song song chồng lấn; thời gian tường lớn hơn nghĩa là phần chênh là khoảng trống chưa đo.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Công thức chính xác, bảng ngưỡng và khung YAML 2 tầng</summary>
  <ul>
    <li><strong>Nhiệm vụ 1 (lô 50 trace gzip &amp; GB nhị phân):</strong> dựng 50 dòng JSON trace khác nhau bằng cách thay chuỗi <code>traceId</code>/<code>spanId</code> sinh từ SHA-256 và tăng dần dấu thời gian, nén bằng <code>gzipSync</code>, rồi đổi byte thô sang GB nhị phân bằng <code>bytes / (1024 ** 3)</code>.</li>
    <li><strong>Nhiệm vụ 2 (lọc route &amp; regex tẩy PII):</strong> tách query string bằng <code>url.split(&#39;?&#39;)[0]</code> trước khi so trong <code>ignoreIncomingRoutes</code>; trong <code>sanitizeSpanAttributes</code>, thay <code>&#39;[^&#39;]*&#39;</code> thành <code>&#39;?&#39;</code>, email thành <code>[REDACTED_EMAIL]</code> và dãy từ 7 chữ số trở lên thành <code>?</code>.</li>
    <li><strong>Nhiệm vụ 3 (công thức 95% &amp; băm):</strong> từ <code>1 - (1 - r)^n &gt;= 0.95</code> rút ra <code>Math.ceil(Math.log(0.05) / Math.log(1 - sampleRate))</code> (cho <code>29</code>, <code>299</code>, <code>2995</code>). Băm tất định: <code>const u32 = createHash(&#39;sha256&#39;).update(traceId).digest().readUInt32BE(0);</code> → <code>u32 / 0x100000000 &lt; ratio</code> và <code>u32 % numCollectors</code>. Với <code>ParentBased</code>: <code>if (typeof parentSampled === &#39;boolean&#39;) return parentSampled;</code>.</li>
    <li><strong>Nhiệm vụ 3 (khung <code>policies:</code> 2 tầng cho <code>configs/otel-collector.yaml</code>):</strong> chú ý khoá số nhiều <code>status_codes: [ERROR]</code> lồng bên dưới <code>status_code:</code> và hai khối YAML tách nhau bởi <code>---</code>:
      <pre><code class="language-yaml"># Tier 1 — Gateway: otlp -&gt; loadbalancing
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [loadbalancing]   # routing_key: traceID -&gt; otel-collector-1/2:4317
---
# Tier 2 — Tail-Sampling Collector: otlp -&gt; tail_sampling -&gt; batch -&gt; otlp/tempo
processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-all-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-a-baseline
        type: probabilistic
        probabilistic: { sampling_percentage: 1 }</code></pre>
    </li>
    <li><strong>Nhiệm vụ 4 (bảng ngưỡng <code>classifyWaterfall</code> &amp; mẫu sửa handler):</strong>
      (1) <code>N_PLUS_ONE_STAIRCASE</code>: tên span khác gốc lặp <code>&gt;= 10</code> lần và tổng thời lượng <code>&gt;= 50%</code> gốc;
      (2) <code>UNACCOUNTED_GAP</code>: self-time gốc <code>&gt;= 40%</code> gốc;
      (3) <code>FANOUT_STRAGGLER</code>: có <code>&gt;= 3</code> con trực tiếp với độ trải điểm bắt đầu trên MỌI con trực tiếp <code>&lt;= 5%</code> gốc VÀ con chậm nhất <code>&gt;= 5×</code> trung vị;
      (4) <code>LONG_BAR</code>: span lá khác gốc có self-time cao nhất <code>&gt;= 70%</code> gốc;
      (5) <code>SEQUENTIAL_LADDER</code>: có <code>&gt;= 3</code> con trực tiếp không chồng lấn (<code>overlaps === 0</code>); ngược lại trả <code>UNKNOWN</code>.
      Với <code>listNotesHandler</code>, rút tập ID tác giả không trùng qua <code>[...new Set(notes.map((n) =&gt; n.authorId))]</code> → gọi 1 lần <code>db.findUsersByIds(uniqueAuthorIds)</code> → dựng <code>Map</code>. Với <code>createPostHandler</code>, cho <code>uploadToR2 → generateThumbnail</code> chạy song song với <code>generateEmbedding</code> qua <code>Promise.all([uploadAndThumb(), services.generateEmbedding(post.text)])</code>.</li>
    <li><strong>Nhiệm vụ 5 (ngưỡng <code>buildCompletionLogLine</code> &amp; quyết định):</strong> đặt <code>parallelOverlapDetected = sumTimings &gt; roundedTotal + 1</code>, <code>unaccountedMs = parallelOverlapDetected ? 0 : Math.max(0, roundedTotal - sumTimings)</code> và <code>nPlusOneWarning = dbQueryCount &gt; 20</code>. Trả <code>FULL_OTEL_TRACING</code> khi <code>ownServicesOnPath &gt;= 2 || vendorLatencyDispute || asyncQueueTraceGap</code>, <code>LOGS_AND_METRICS_ONLY</code> khi <code>isStandaloneCron &amp;&amp; !hasOutboundServiceHops</code>, còn lại trả <code>POOR_MANS_TRACING</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Khung gần lời giải cho preload-tracer.mjs &amp; otel-collector.yaml 2 tầng</summary>
  <p>Ở <code>preload-tracer.mjs</code>, gán <code>globalThis.__LABFLOW_IO_HOOK__ = { wrapHttp(rawFn) { ... }, wrapDb(rawFn) { ... } }</code> ở cấp cao nhất. Trong mỗi hàm bọc, lấy <code>const tracer = globalThis.__LABFLOW_AUTO_TRACER__</code>; nếu chưa có thì gọi thẳng <code>rawFn</code>; nếu có thì gọi <code>tracer.startActiveSpan(name, { kind: &#39;CLIENT&#39;, attributes }, async (span) =&gt; { ... })</code>.</p>
  <p>Ở <code>configs/otel-collector.yaml</code>, đặt Tầng 1 trước (<code>receivers.otlp.protocols.http</code> cổng <code>0.0.0.0:4318</code>, <code>exporters.loadbalancing</code> với <code>routing_key: traceID</code> và <code>resolver.static.hostnames</code>, <code>service.pipelines.traces.exporters: [loadbalancing]</code>), thêm dòng ngăn <code>---</code>, rồi đặt Tầng 2 (<code>receivers.otlp.protocols.grpc</code> cổng <code>0.0.0.0:4317</code>, <code>processors.tail_sampling</code> + <code>batch</code>, <code>exporters.otlp/tempo</code>, và <code>service.pipelines.traces</code> nối <code>processors: [tail_sampling, batch]</code> → <code>exporters: [otlp/tempo]</code>).</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Điểm</th>
      <th>Cách tự kiểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Nhiệm vụ 1 — Cây span có cha, 5 loại + queue link, self-time hợp khoảng, phép tính byte/gzip OTLP</td>
      <td>1.5</td>
      <td><code>node 01-span-tree-and-cost.mjs</code> in <code>selfTime=90ms</code>, <code>uniqueTraceIds=1</code> và <code>TASK 1 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Nhiệm vụ 2 — Nạp trước ESM <code>--import</code>, cấu hình lọc probe/<code>fs</code>, đếm span rơi ở batch, tẩy PII <code>db.statement</code></td>
      <td>2</td>
      <td>Thất bại khi thiếu <code>--import</code>, đạt khi chạy <code>node --import ./preload-tracer.mjs 02-otel-setup-and-pii.mjs</code> (<code>leakedInExport=false</code>, <code>dropped=3</code>)</td>
    </tr>
    <tr>
      <td>Nhiệm vụ 3 — Phép tính 50 rps (29/299/2995), <code>ParentBased</code> + <code>TailSamplingCollector</code> tất định, định tuyến <code>traceID</code> &amp; YAML collector</td>
      <td>1.5</td>
      <td><code>node 03-sampling-math-and-tail.mjs</code> in <code>splitDecisions=0</code>, <code>orphanTraces=0</code>, <code>errors=10/10</code>, <code>TASK 3 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Nhiệm vụ 4 — Bộ phân loại 5 hình dạng biểu đồ thác (+ ca đối chứng ẩn) + vá N+1 (26→2 truy vấn) và cái thang tuần tự kiểm chứng trên p50/max</td>
      <td>2</td>
      <td><code>node 04-waterfall-shapes-and-fix.mjs</code> phân loại đúng 6/6 trace, giảm còn 2 truy vấn, giảm p50 &gt;= 22% và max 10 lượt &gt;= 18%, in <code>TASK 4 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Nhiệm vụ 5 — Trace của người nghèo (<code>timed()</code> + <code>dbQueryCount</code> + <code>unaccountedMs</code>) &amp; quy tắc quyết định 4 kịch bản</td>
      <td>1.5</td>
      <td><code>node 05-poor-mans-trace-and-rule.mjs</code> bắt khoảng trống/N+1/giới hạn song song, đạt 4/4 kịch bản, in <code>TASK 5 AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td>Nhiệm vụ 6 — Đủ 8 mục phiếu chẩn đoán + biểu đồ thác sống 2 dịch vụ qua W3C <code>traceparent</code> cổng 19546–19547</td>
      <td>1.5</td>
      <td><code>node 06-triage-and-audit.mjs</code> đạt <code>8/8</code> và <code>node serve-trace-demo.mjs</code> in <code>TASK 6B AUDIT : PASS</code></td>
    </tr>
    <tr>
      <td><strong>Tổng</strong></td>
      <td><strong>10</strong></td>
      <td>Cả 7 lệnh kiểm thử đều thoát mã <code>0</code> mà không sửa bất kỳ tệp runner nào</td>
    </tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p>Dưới đây là trọn bộ 5 tệp lời giải hoàn chỉnh kèm giải thích vì sao chọn từng quyết định thiết kế.</p>

  <h4>1. <code>configs/otel-sdk-config.json</code></h4>
  <p><strong>Vì sao:</strong> Lượt thăm dò sức khoẻ mỗi 15–30 giây và lượt quét Prometheus mỗi 15 giây nếu không lọc sẽ chiếm đa số trace vô ích; tự-đo-đạc <code>fs</code> sinh hàng nghìn span nhỏ ồn ào; còn đặt <code>enhancedDatabaseReporting: false</code> khoá đường rò tham số SQL chứa PII.</p>
  <pre><code class="language-json">{
  "serviceName": "labflow-backend",
  "serviceVersion": "1.6.0",
  "environment": "production",
  "otlpEndpoint": "http://otel-collector:4318/v1/traces",
  "ignoreIncomingRoutes": [
    "/health",
    "/health/live",
    "/health/ready",
    "/metrics"
  ],
  "instrumentations": {
    "http": { "enabled": true },
    "express": { "enabled": true },
    "fs": { "enabled": false },
    "prisma": {
      "enabled": true,
      "enhancedDatabaseReporting": false
    }
  }
}</code></pre>

  <h4>2. <code>configs/otel-collector.yaml</code></h4>
  <p><strong>Vì sao:</strong> Lấy mẫu đuôi nhiều collector bắt buộc phải tách thành 2 tầng: Tầng 1 (gateway) phi trạng thái nối <code>exporters: [loadbalancing]</code> với <code>routing_key: traceID</code> để mọi span cùng một trace đổ về đúng một máy Tầng 2 TRƯỚC khi đệm; Tầng 2 (lấy mẫu đuôi) có trạng thái nối <code>processors: [tail_sampling, batch]</code> → <code>exporters: [otlp/tempo]</code>, lọc bỏ ~98% trace thường mà vẫn giữ trọn 100% lỗi, 100% request chậm (&gt;= 1.000 ms) và 1% mốc.</p>
  <pre><code class="language-yaml"># LabFlow OpenTelemetry Collector 2-tier config (FIXED in Task 3)
# Tier 1 (Gateway) routes all spans of the same traceID to the same Tier 2 worker.
# Tier 2 (Tail-Sampling) buffers complete traces before deciding keep vs drop.

# Tier 1 — Gateway / Load-Balancing Collector
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  loadbalancing:
    routing_key: traceID
    protocol:
      otlp:
        tls:
          insecure: true
    resolver:
      static:
        hostnames:
          - otel-collector-1:4317
          - otel-collector-2:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [loadbalancing]
---
# Tier 2 — Tail-Sampling Collector (otel-collector-1 / otel-collector-2)
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-all-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-a-baseline
        type: probabilistic
        probabilistic: { sampling_percentage: 1 }
  batch:
    timeout: 5s

exporters:
  otlp/tempo:
    endpoint: tempo:4317

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp/tempo]</code></pre>

  <h4>3. <code>preload-tracer.mjs</code></h4>
  <p><strong>Vì sao:</strong> Chạy bằng <code>node --import ./preload-tracer.mjs</code> ép Node thực thi tệp này ở pha nạp trước khi ESM kịp đánh giá <code>lib/fake-io.mjs</code>, bảo đảm <code>globalThis.__LABFLOW_IO_HOOK__</code> đã có mặt để bọc tự động các lệnh HTTP và truy vấn CSDL.</p>
  <pre><code class="language-javascript">// Preload tracing hook — run via: node --import ./preload-tracer.mjs &lt;script&gt;
// Registers globalThis.__LABFLOW_IO_HOOK__ in the preload phase BEFORE app
// modules (like lib/fake-io.mjs) are evaluated by ESM.
globalThis.__LABFLOW_PRELOAD_RAN__ = true;

globalThis.__LABFLOW_IO_HOOK__ = {
  wrapHttp(rawFn) {
    return async function instrumentedHttpRequest(host, reqPath, delayMs) {
      const tracer = globalThis.__LABFLOW_AUTO_TRACER__;
      if (!tracer) return rawFn(host, reqPath, delayMs);
      return tracer.startActiveSpan(
        &#96;HTTP GET &#36;{host}&#36;{reqPath}&#96;,
        {
          kind: 'CLIENT',
          attributes: { 'net.peer.name': host, 'http.target': reqPath },
        },
        async (span) =&gt; {
          const res = await rawFn(host, reqPath, delayMs);
          span.setAttribute('http.status_code', res.status);
          return res;
        },
      );
    };
  },

  wrapDb(rawFn) {
    return async function instrumentedDbQuery(model, action, statement, delayMs) {
      const tracer = globalThis.__LABFLOW_AUTO_TRACER__;
      if (!tracer) return rawFn(model, action, statement, delayMs);
      return tracer.startActiveSpan(
        &#96;prisma:query &#36;{model}.&#36;{action}&#96;,
        {
          kind: 'CLIENT',
          attributes: { 'db.system': 'postgresql', 'db.statement': statement },
        },
        async (span) =&gt; {
          const res = await rawFn(model, action, statement, delayMs);
          span.setAttribute('db.rows', res.rows);
          return res;
        },
      );
    };
  },
};</code></pre>

  <h4>4. <code>lib/tracing-kit.mjs</code></h4>
  <p><strong>Vì sao:</strong> Mỗi phần đều phản ánh trực tiếp một quy tắc Chương 6: <code>AsyncLocalStorage</code> truyền ngữ cảnh span an toàn qua các request đồng thời; gộp hợp khoảng chặn lỗi self-time âm khi chạy song song; băm SHA-256 làm <code>TraceIdRatioBased</code> và định tuyến collector tất định 100% xuyên dịch vụ; <code>classifyWaterfall</code> kiểm lặp tên và khoảng trống trước khi đọc độ dài; còn <code>timed()</code> đem lại ~80% giá trị trace trong ~40 dòng cho tuyến một dịch vụ.</p>
  <pre><code class="language-javascript">// LabFlow Chapter 6 Reference Solution — Tracing Kit (Tasks 1–5)
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export const SPAN_KINDS = Object.freeze({
  SERVER: 'SERVER',
  CLIENT: 'CLIENT',
  INTERNAL: 'INTERNAL',
  PRODUCER: 'PRODUCER',
  CONSUMER: 'CONSUMER',
});

export function generateTraceId() {
  return randomBytes(16).toString('hex');
}

export function generateSpanId() {
  return randomBytes(8).toString('hex');
}

// ============================================================================
// TASK 1 — Span tree, 4 core fields, 5 kinds + links, TRUE self-time &amp; OTLP cost
// ============================================================================

export class MiniTracer {
  constructor(serviceName = 'labflow-backend') {
    this.serviceName = serviceName;
    this.als = new AsyncLocalStorage();
    this.spans = [];
  }

  getActiveSpan() {
    return this.als.getStore() ?? null;
  }

  async startActiveSpan(name, optionsOrFn, maybeFn) {
    const options = typeof optionsOrFn === 'function' ? {} : (optionsOrFn ?? {});
    const fn = typeof optionsOrFn === 'function' ? optionsOrFn : maybeFn;
    const activeParent = this.getActiveSpan();

    const traceId = options.traceId ?? activeParent?.traceId ?? generateTraceId();
    const parentSpanId =
      options.parentSpanId !== undefined
        ? options.parentSpanId
        : (activeParent?.spanId ?? null);

    const span = {
      traceId,
      spanId: generateSpanId(),
      parentSpanId,
      name,
      kind: options.kind ?? SPAN_KINDS.INTERNAL,
      serviceName: this.serviceName,
      startMs: Number(process.hrtime.bigint()) / 1e6,
      endMs: null,
      attributes: { ...(options.attributes ?? {}) },
      links: options.links ? [...options.links] : [],
      events: [],
      status: 'UNSET',
      ended: false,
      setAttribute(k, v) { this.attributes[k] = v; },
      recordException(err) {
        this.events.push({ name: 'exception', message: err?.message ?? String(err) });
      },
      setStatus(code) { this.status = code; },
      end() {
        if (this.ended) return;
        this.endMs = Number(process.hrtime.bigint()) / 1e6;
        this.ended = true;
      },
    };
    this.spans.push(span);

    return this.als.run(span, async () =&gt; {
      try {
        const result = await fn(span);
        if (span.status === 'UNSET') span.setStatus('OK');
        return result;
      } catch (err) {
        if (span.events.length === 0) span.recordException(err);
        span.setStatus('ERROR');
        throw err;
      } finally {
        span.end();
      }
    });
  }
}

export function computeSelfTimeMs(span, allSpans) {
  const duration = Math.max(0, span.endMs - span.startMs);
  const intervals = allSpans
    .filter((s) =&gt; s.parentSpanId === span.spanId &amp;&amp; s.endMs != null)
    .map((c) =&gt; [Math.max(span.startMs, c.startMs), Math.min(span.endMs, c.endMs)])
    .filter(([start, end]) =&gt; end &gt; start)
    .sort((a, b) =&gt; a[0] - b[0]);

  let covered = 0;
  let curStart = null;
  let curEnd = null;
  for (const [start, end] of intervals) {
    if (curStart === null) {
      curStart = start;
      curEnd = end;
    } else if (start &lt;= curEnd) {
      curEnd = Math.max(curEnd, end);
    } else {
      covered += curEnd - curStart;
      curStart = start;
      curEnd = end;
    }
  }
  if (curStart !== null) covered += curEnd - curStart;

  return Math.round(Math.max(0, duration - covered) * 100) / 100;
}

export function validateSpanNesting(allSpans) {
  const byId = new Map(allSpans.map((s) =&gt; [s.spanId, s]));
  const violations = [];
  for (const s of allSpans) {
    if (s.endMs == null || s.endMs &lt; s.startMs) {
      violations.push(&#96;span &#36;{s.name} not ended cleanly&#96;);
      continue;
    }
    if (s.parentSpanId) {
      const parent = byId.get(s.parentSpanId);
      if (!parent) violations.push(&#96;orphan span &#36;{s.name}: missing parent &#36;{s.parentSpanId}&#96;);
      else if (s.endMs &gt; parent.endMs + 0.01) {
        violations.push(&#96;child &#36;{s.name} ended after parent &#36;{parent.name}&#96;);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

export function estimateTraceVolume(otlpTraceObject, rps = 50, sampleRates = [1, 0.1, 0.01, 0.001]) {
  const rawJson = JSON.stringify(otlpTraceObject);
  const bytesPerTrace = Buffer.byteLength(rawJson, 'utf8');
  const spanCount = otlpTraceObject.spans?.length ?? 0;
  const bytesPerSpan = spanCount &gt; 0 ? Math.round(bytesPerTrace / spanCount) : 0;
  const vsLogMultiple = Math.round((bytesPerTrace / 157) * 10) / 10;

  // Compress a batch of 50 realistic traces with distinct IDs and nanosecond timestamps
  const batchPayload = Array.from({ length: 50 }, (_, idx) =&gt; {
    const tid = createHash('sha256').update(&#96;trace-&#36;{idx}&#96;).digest('hex').slice(0, 32);
    const sid = createHash('sha256').update(&#96;span-&#36;{idx}&#96;).digest('hex').slice(0, 12);
    const tsShift = String(1756108800 + idx * 17);
    return rawJson
      .replaceAll('4bf92f3577b34da6a3ce929d0e0e4736', tid)
      .replaceAll('002000000000', sid)
      .replaceAll('1756108800', tsShift)
      .replaceAll('4210', String(1200 + idx * 73));
  }).join('&#92;n');
  const rawBatchBytes = Buffer.byteLength(batchPayload, 'utf8');
  const gzBatchBytes = gzipSync(Buffer.from(batchPayload, 'utf8')).length;
  const measuredGzipRatio = Math.round((rawBatchBytes / gzBatchBytes) * 10) / 10;

  const reqsPerDay = rps * 86400;
  const GB = 1024 ** 3;
  const rows = sampleRates.map((rate) =&gt; {
    const tracesPerDay = Math.round(reqsPerDay * rate);
    const rawGbPerDay = Math.round(((tracesPerDay * bytesPerTrace) / GB) * 100) / 100;
    const gzipGbPerDay = Math.round((rawGbPerDay / measuredGzipRatio) * 100) / 100;
    return { rate, tracesPerDay, rawGbPerDay, gzipGbPerDay };
  });

  return { spanCount, bytesPerTrace, bytesPerSpan, vsLogMultiple, measuredGzipRatio, rows };
}

// ============================================================================
// TASK 2 — OpenTelemetry setup, ignore probes, BatchSpanProcessor &amp; PII trap
// ============================================================================

export function shouldIgnoreIncomingRequest(url, sdkConfig) {
  if (!url) return false;
  const pathname = url.split('?')[0];
  const ignored = sdkConfig?.ignoreIncomingRoutes ?? [];
  return ignored.includes(pathname);
}

export function sanitizeSpanAttributes(attributes, sdkConfig) {
  const clean = { ...(attributes ?? {}) };
  if (typeof clean['db.statement'] === 'string') {
    const enhanced = sdkConfig?.instrumentations?.prisma?.enhancedDatabaseReporting;
    let stmt = clean['db.statement'];
    // Scrub single-quoted SQL string literals, emails, and long digit literals (phones/IDs)
    stmt = stmt
      .replace(/'[^']*'/g, "'?'")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+&#92;.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
      .replace(/&#92;b&#92;d{7,}&#92;b/g, '?');
    clean['db.statement'] = enhanced === false ? stmt : stmt;
  }
  return clean;
}

export class BatchSpanProcessor {
  constructor(exporter, options = {}) {
    this.exporter = exporter;
    this.sdkConfig = options.sdkConfig ?? {};
    this.maxQueueSize = options.maxQueueSize ?? 2048;
    this.maxExportBatchSize = options.maxExportBatchSize ?? 512;
    this.queue = [];
    this.droppedSpans = 0;
    this.exportedSpans = 0;
    this.exportBatches = 0;
  }

  onEnd(span) {
    if (this.queue.length &gt;= this.maxQueueSize) {
      this.droppedSpans += 1;
      return;
    }
    const sanitized = {
      ...span,
      attributes: sanitizeSpanAttributes(span.attributes, this.sdkConfig),
    };
    this.queue.push(sanitized);
  }

  async flush() {
    while (this.queue.length &gt; 0) {
      const batch = this.queue.splice(0, this.maxExportBatchSize);
      await this.exporter(batch);
      this.exportedSpans += batch.length;
      this.exportBatches += 1;
    }
  }

  getStats() {
    return {
      queued: this.queue.length,
      exportedSpans: this.exportedSpans,
      droppedSpans: this.droppedSpans,
      exportBatches: this.exportBatches,
    };
  }
}

// ============================================================================
// TASK 3 — Sampling math, TraceIdRatioBased + ParentBased, Tail Sampling &amp; trap
// ============================================================================

export function errorsNeededFor95PctCapture(sampleRate) {
  if (sampleRate &gt;= 1) return 1;
  if (sampleRate &lt;= 0) return Infinity;
  return Math.ceil(Math.log(0.05) / Math.log(1 - sampleRate));
}

export function computeHeadSamplingTable(rps, errorRates, sampleRates) {
  const reqsPerDay = rps * 86400;
  return {
    reqsPerDay,
    rows: errorRates.map((errRate) =&gt; {
      const errorsPerDay = Math.round(reqsPerDay * errRate);
      const captured = {};
      for (const sr of sampleRates) {
        captured[String(sr)] = Math.round(errorsPerDay * sr * 100) / 100;
      }
      return { errorRate: errRate, errorsPerDay, captured };
    }),
  };
}

function hashTraceIdUnit(traceId) {
  const digest = createHash('sha256').update(String(traceId)).digest();
  return digest.readUInt32BE(0) / 0x100000000;
}

export function traceIdRatioSample(traceId, ratio) {
  if (ratio &lt;= 0) return false;
  if (ratio &gt;= 1) return true;
  return hashTraceIdUnit(traceId) &lt; ratio;
}

export function parentBasedSample({ traceId, parentSampled, ratio }) {
  if (typeof parentSampled === 'boolean') return parentSampled;
  return traceIdRatioSample(traceId, ratio);
}

export function routeSpanToCollector(span, numCollectors) {
  const digest = createHash('sha256').update(String(span.traceId)).digest();
  return digest.readUInt32BE(0) % numCollectors;
}

export class TailSamplingCollector {
  constructor(options = {}) {
    this.latencyThresholdMs = options.latencyThresholdMs ?? 1000;
    this.baselineRatio = options.baselineRatio ?? 0.01;
    this.numTraces = options.numTraces ?? 50000;
    this.buffer = new Map();
    this.keptTraces = [];
    this.droppedTraces = 0;
    this.evictedTraces = 0;
  }

  ingest(span) {
    if (!this.buffer.has(span.traceId)) {
      if (this.buffer.size &gt;= this.numTraces) {
        const oldestKey = this.buffer.keys().next().value;
        this.buffer.delete(oldestKey);
        this.evictedTraces += 1;
      }
      this.buffer.set(span.traceId, []);
    }
    this.buffer.get(span.traceId).push(span);
  }

  evaluateAll() {
    for (const [traceId, spans] of this.buffer) {
      const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
      const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
      const durationMs = Math.round((maxEnd - minStart) * 10) / 10;

      const hasError = spans.some((s) =&gt; s.status === 'ERROR');
      const isSlow = durationMs &gt;= this.latencyThresholdMs;
      const isBaseline = traceIdRatioSample(traceId, this.baselineRatio);

      if (hasError || isSlow || isBaseline) {
        const reason = hasError ? 'keep-all-errors' : isSlow ? 'keep-slow' : 'keep-a-baseline';
        this.keptTraces.push({ traceId, durationMs, reason, spans });
      } else {
        this.droppedTraces += 1;
      }
    }
    this.buffer.clear();
    return {
      kept: this.keptTraces.length,
      dropped: this.droppedTraces,
      evicted: this.evictedTraces,
    };
  }
}

export function analyzeSamplingQuantization(minuteBuckets, sampleRate = 0.01) {
  const multiplier = Math.round(1 / sampleRate);
  let zeroMinutes = 0;
  let maxEstimated = 0;
  let totalTrueErrors = 0;
  for (const b of minuteBuckets) {
    totalTrueErrors += b.trueErrors;
    const est = b.sampledErrors * multiplier;
    if (est === 0) zeroMinutes += 1;
    if (est &gt; maxEstimated) maxEstimated = est;
  }
  return {
    minutes: minuteBuckets.length,
    avgTrueErrorsPerMin: Math.round((totalTrueErrors / minuteBuckets.length) * 10) / 10,
    zeroReadingMinutes: zeroMinutes,
    zeroReadingPct: Math.round((zeroMinutes / minuteBuckets.length) * 1000) / 10,
    maxEstimatedErrorsInOneMin: maxEstimated,
    stepSize: multiplier,
  };
}

// ============================================================================
// TASK 4 — Waterfall rendering, 5-shape classifier &amp; fixing N+1 / Ladder code
// ============================================================================

export function renderWaterfall(spans, barWidth = 36) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const minStart = Math.min(...spans.map((s) =&gt; s.startMs));
  const maxEnd = Math.max(...spans.map((s) =&gt; s.endMs));
  const total = Math.max(1, maxEnd - minStart);
  const byParent = new Map();
  for (const s of spans) {
    const key = s.parentSpanId ?? '__ROOT__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(s);
  }
  for (const list of byParent.values()) list.sort((a, b) =&gt; a.startMs - b.startMs);

  const lines = [];
  function walk(span, depth) {
    const dur = Math.round((span.endMs - span.startMs) * 10) / 10;
    const selfMs = computeSelfTimeMs(span, spans);
    const offsetChars = Math.floor(((span.startMs - minStart) / total) * barWidth);
    const lenChars = Math.max(1, Math.round(((span.endMs - span.startMs) / total) * barWidth));
    const bar =
      '.'.repeat(Math.min(barWidth - 1, offsetChars)) +
      '#'.repeat(Math.min(barWidth - offsetChars, lenChars)) +
      '.'.repeat(Math.max(0, barWidth - offsetChars - lenChars));
    const indent = '  '.repeat(depth);
    const label = &#96;&#36;{indent}&#36;{span.name}&#96;.slice(0, 32).padEnd(32);
    lines.push(&#96;&#36;{label} |&#36;{bar}| &#36;{String(dur).padStart(6)}ms (self &#36;{String(selfMs).padStart(6)}ms)&#96;);
    for (const child of byParent.get(span.spanId) ?? []) walk(child, depth + 1);
  }
  if (root) walk(root, 0);
  return lines.join('&#92;n');
}

export function classifyWaterfall(spans) {
  const root = spans.find((s) =&gt; !s.parentSpanId) ?? spans[0];
  const rootDur = Math.max(1, root.endMs - root.startMs);
  const nonRoot = spans.filter((s) =&gt; s.spanId !== root.spanId);
  const directChildren = spans.filter((s) =&gt; s.parentSpanId === root.spanId);

  // Automated classifier priority order (distinct from Lesson 6.4's human 4-step reading order:
  // human eye checks self-time -&gt; repetition -&gt; left edges -&gt; gaps; automated rules check specific
  // signatures like N+1, gap, and fan-out straggler BEFORE the broader LONG_BAR rule so a
  // straggler taking 98% of root duration is not misclassified as LONG_BAR).

  // Rule 1: Repetition -&gt; Shape 1 (N+1)
  const byName = new Map();
  for (const s of nonRoot) {
    const entry = byName.get(s.name) ?? { count: 0, totalMs: 0 };
    entry.count += 1;
    entry.totalMs += Math.max(0, s.endMs - s.startMs);
    byName.set(s.name, entry);
  }
  for (const [name, info] of byName) {
    if (info.count &gt;= 10 &amp;&amp; info.totalMs / rootDur &gt;= 0.5) {
      return {
        shape: 'N_PLUS_ONE_STAIRCASE',
        suspectSpan: name,
        evidence: &#96;&#36;{info.count} repeated spans totaling &#36;{Math.round(info.totalMs)}ms/&#36;{rootDur}ms (each ~&#36;{Math.round(info.totalMs / info.count)}ms)&#96;,
      };
    }
  }

  // Rule 2: Uncovered root self-time -&gt; Shape 3 (Unaccounted Gap)
  const rootSelf = computeSelfTimeMs(root, spans);
  if (rootSelf / rootDur &gt;= 0.4) {
    return {
      shape: 'UNACCOUNTED_GAP',
      suspectSpan: root.name,
      evidence: &#96;&#36;{rootSelf}ms/&#36;{rootDur}ms (&#36;{Math.round((rootSelf / rootDur) * 100)}%) uncovered by any child span&#96;,
    };
  }

  // Rule 3: Left-edge spread across ALL direct children -&gt; Shape 5 (Fan-out Straggler)
  // Measuring spread across ALL direct children (not just any 3) avoids misclassifying
  // trace-04 where 3 early children start at 0/4/16ms but the 4th child starts at 3906ms.
  if (directChildren.length &gt;= 3) {
    const starts = directChildren.map((c) =&gt; c.startMs);
    const leftEdgeSpread = Math.max(...starts) - Math.min(...starts);
    if (leftEdgeSpread &lt;= rootDur * 0.05) {
      const sortedByDur = [...directChildren].sort((a, b) =&gt; (b.endMs - b.startMs) - (a.endMs - a.startMs));
      const slowest = sortedByDur[0];
      const median = sortedByDur[Math.floor(sortedByDur.length / 2)];
      const slowDur = slowest.endMs - slowest.startMs;
      const medDur = Math.max(1, median.endMs - median.startMs);
      if (slowDur &gt;= medDur * 5) {
        return {
          shape: 'FANOUT_STRAGGLER',
          suspectSpan: slowest.name,
          evidence: &#96;&#36;{directChildren.length} parallel spans (left spread &#36;{leftEdgeSpread}ms); straggler &#36;{slowDur}ms vs median &#36;{medDur}ms&#96;,
        };
      }
    }
  }

  // Rule 4: Single dominant leaf self-time -&gt; Shape 4 (Long Bar)
  const rankedBySelf = nonRoot
    .map((s) =&gt; ({ span: s, selfMs: computeSelfTimeMs(s, spans) }))
    .sort((a, b) =&gt; b.selfMs - a.selfMs);
  if (rankedBySelf.length &gt; 0 &amp;&amp; rankedBySelf[0].selfMs / rootDur &gt;= 0.7) {
    const top = rankedBySelf[0];
    return {
      shape: 'LONG_BAR',
      suspectSpan: top.span.name,
      evidence: &#96;single leaf self-time &#36;{top.selfMs}ms/&#36;{rootDur}ms (&#36;{Math.round((top.selfMs / rootDur) * 100)}%)&#96;,
    };
  }

  // Rule 5: Non-overlapping sequential children -&gt; Shape 2 (Sequential Ladder)
  const ordered = [...directChildren].sort((a, b) =&gt; a.startMs - b.startMs);
  let overlaps = 0;
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i].startMs &lt; ordered[i - 1].endMs) overlaps += 1;
  }
  if (ordered.length &gt;= 3 &amp;&amp; overlaps === 0) {
    const sumDur = ordered.reduce((acc, c) =&gt; acc + (c.endMs - c.startMs), 0);
    return {
      shape: 'SEQUENTIAL_LADDER',
      suspectSpan: ordered.map((c) =&gt; c.name).join(' -&gt; '),
      evidence: &#96;&#36;{ordered.length} sequential non-overlapping children summing to &#36;{sumDur}ms/&#36;{rootDur}ms&#96;,
    };
  }

  return { shape: 'UNKNOWN', suspectSpan: null, evidence: 'no shape rule matched' };
}

export async function listNotesHandler(db) {
  const notes = await db.findManyNotes(25);
  const uniqueAuthorIds = [...new Set(notes.map((n) =&gt; n.authorId))];
  const authors = await db.findUsersByIds(uniqueAuthorIds);
  const byId = new Map(authors.map((a) =&gt; [a.id, a]));
  return notes.map((note) =&gt; ({
    id: note.id,
    title: note.title,
    authorName: byId.get(note.authorId)?.name ?? 'Unknown',
  }));
}

export async function createPostHandler(services, post) {
  const uploadAndThumb = async () =&gt; {
    const uploaded = await services.uploadToR2(post.imageBytes);
    return services.generateThumbnail(uploaded.key);
  };
  const [thumb, embedding] = await Promise.all([
    uploadAndThumb(),
    services.generateEmbedding(post.text),
  ]);
  return services.savePost({ title: post.title, thumbUrl: thumb.url, dims: embedding.dims });
}

// ============================================================================
// TASK 5 — Poor Man's Tracing (AsyncLocalStorage timed()) &amp; Decision Rule
// ============================================================================

const requestTimingsAls = new AsyncLocalStorage();

export function currentTimingsContext() {
  return requestTimingsAls.getStore() ?? null;
}

export function runWithRequestTimings(meta, fn) {
  const ctx = {
    requestId: meta.requestId ?? &#96;req_&#36;{randomBytes(6).toString('hex')}&#96;,
    route: meta.route ?? 'unknown',
    timings: [],
    dbQueryCount: 0,
  };
  return requestTimingsAls.run(ctx, () =&gt; fn(ctx));
}

export async function timed(name, fn) {
  const t0 = process.hrtime.bigint();
  try {
    return await fn();
  } finally {
    const ms = Math.round((Number(process.hrtime.bigint() - t0) / 1e6) * 10) / 10;
    const ctx = currentTimingsContext();
    if (ctx) ctx.timings.push({ name, ms });
  }
}

export function recordDbQuery() {
  const ctx = currentTimingsContext();
  if (ctx) ctx.dbQueryCount += 1;
}

export function buildCompletionLogLine({ status = 200, totalMs }) {
  const ctx = currentTimingsContext();
  const roundedTotal = Math.round(totalMs * 10) / 10;
  const timings = ctx?.timings ?? [];
  const sumTimings = timings.reduce((acc, t) =&gt; acc + t.ms, 0);
  const parallelOverlapDetected = sumTimings &gt; roundedTotal + 1;
  const unaccountedMs = parallelOverlapDetected
    ? 0
    : Math.round(Math.max(0, roundedTotal - sumTimings) * 10) / 10;
  const dbQueryCount = ctx?.dbQueryCount ?? 0;

  return {
    ts: new Date().toISOString(),
    level: 'info',
    msg: 'request completed',
    route: ctx?.route ?? 'unknown',
    status,
    ms: roundedTotal,
    requestId: ctx?.requestId ?? null,
    dbQueryCount,
    timings,
    unaccountedMs,
    parallelOverlapDetected,
    nPlusOneWarning: dbQueryCount &gt; 20,
  };
}

export function decideTracingStrategy(profile) {
  if (profile.ownServicesOnPath &gt;= 2) {
    return {
      strategy: 'FULL_OTEL_TRACING',
      reason: &#96;&#36;{profile.ownServicesOnPath} self-owned services on the request path — cross-service hops trigger OpenTelemetry&#96;,
    };
  }
  if (profile.vendorLatencyDispute || profile.asyncQueueTraceGap) {
    return {
      strategy: 'FULL_OTEL_TRACING',
      reason: 'Vendor latency dispute or hard-to-link async queue failures justify full OpenTelemetry tracing',
    };
  }
  if (profile.isStandaloneCron &amp;&amp; !profile.hasOutboundServiceHops) {
    return {
      strategy: 'LOGS_AND_METRICS_ONLY',
      reason: 'Standalone single-process cron without outbound service hops needs only structured logs + duration histogram',
    };
  }
  return {
    strategy: 'POOR_MANS_TRACING',
    reason: 'Single-service backend gets ~80% of trace value at ~2% setup cost via timed() + DB query count on completion log',
  };
}

export function parseTraceparent(header) {
  if (typeof header !== 'string') return null;
  const m = header.trim().match(/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/);
  if (!m) return null;
  const [, traceId, parentSpanId, flags] = m;
  if (/^0+$/.test(traceId) || /^0+$/.test(parentSpanId)) return null;
  return { traceId, parentSpanId, sampled: (parseInt(flags, 16) &amp; 1) === 1 };
}

export function buildTraceparent(traceId, spanId, sampled = true) {
  return &#96;00-&#36;{traceId}-&#36;{spanId}-&#36;{sampled ? '01' : '00'}&#96;;
}</code></pre>

  <h4>5. <code>chan-doan-trace.md</code></h4>
  <pre><code class="language-text"># LabFlow Chapter 6 — Trace Diagnostics &amp; Architecture Worksheet
# Filled reference answers for Task 6A.

SELF_TIME_BUG: Subtracting sum of children gives negative self-time when parallel children overlap; fix by merging overlapping child intervals (union) before subtracting from parent duration.
ESM_IMPORT_ORDER: ESM resolves static imports before module bodies run (and real OTel also needs a loader hook via register()), so express/pg get cached unpatched; fix by preloading via node --import ./tracing.js before app modules load.
PII_TRAP_SPAN: db.statement can capture raw user emails/values bypassing logger redaction; defend with enhancedDatabaseReporting: false plus a sanitizing span processor that scrubs SQL literals.
HEAD_SAMPLING_95: At 1% head sampling an error must happen 299 times for a 95% chance of capturing 1 trace; tail sampling fixes this by buffering traces and keeping 100% of error and slow traces.
TAIL_COLLECTOR_SPLIT: Round-robin across 2 tail-sampling collectors splits spans so each collector decides partially and creates orphan broken traces; fix with a 2-tier setup: Tier 1 gateway loadbalancing exporter (routing_key: traceID) feeding Tier 2 tail-sampling collectors.
WATERFALL_GAP_DIAGNOSIS: Top 3 causes are uninstrumented JS CPU work (cross-check event loop lag p99 from Lab 5), waiting on a DB connection pool, or an uninstrumented native library like sharp/ffmpeg.
SINGLE_TRACE_TRAP: One slow trace is only a single sample (anecdote) and does not prove a systemic bottleneck; verify with metrics before and after to confirm the p99 distribution actually shifted.
LABFLOW_TRIGGER: Keep Poor Man's Tracing + DB query counter for single-service LabFlow, and trigger full OpenTelemetry tracing as soon as a second self-owned service like labflow_tts enters the request path.</code></pre>

  <h4>6. Output thật của demo sống 2 dịch vụ (<code>node serve-trace-demo.mjs</code>)</h4>
  <div class="out">=== TASK 6B: LIVE 2-SERVICE TRACE DEMO (backend :19546 -&gt; tts :19547) ===
[labflow_backend single-service log] {"ts":"2026-12-07T03:45:53.833Z","level":"info","msg":"request completed","route":"/api/v1/notes","status":200,"ms":17.4,"requestId":"req_live_001","dbQueryCount":1,"timings":[{"name":"auth","ms":3.1},{"name":"db.notes","ms":11.7},{"name":"serialise","ms":2.6}],"unaccountedMs":0,"parallelOverlapDetected":false,"nPlusOneWarning":false}
HTTP 1 GET /api/v1/notes -&gt; status=200 timingsCount=3
HTTP 2 POST /api/v1/notes/read-aloud -&gt; status=200 traceId=750ed6918254ecef486c22d26b38f2c0 ttsTraceIdMatch=true

Live 2-service distributed waterfall (labflow-backend -&gt; labflow-tts):
backend:POST /api/v1/notes/read- |##############################|   50.2ms (self   0.28ms)
  prisma:query Note.findUnique   |######........................|    9.2ms (self   9.24ms)
  HTTP POST labflow_tts/tts/synt |.....########################.|   40.7ms (self   3.43ms)
    tts:POST /tts/synthesize     |.......######################.|   37.2ms (self   0.04ms)
      tts.piper_infer            |.......######################.|   37.2ms (self  37.18ms)

Tail collector kept=1 spansInTrace=5 services=[labflow-backend, labflow-tts] piiClean=true
TASK 6B AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bắt lỗi trên dữ liệu lạ — trace hỏng kiểu &quot;lai&quot; (<code>trace-06-hybrid</code>):</strong> Trace chậm thật trên production hiếm khi chỉ mang đúng một hình dạng sách giáo khoa. Hãy tự dựng một <code>trace-06-hybrid</code> kết hợp ĐỒNG THỜI hai lỗi — ví dụ 15 truy vấn N+1 chạy song song (<code>Promise.all</code> gọi <code>User.findUnique</code>, khiến tổng độ dài con vượt thời lượng gốc) nối tiếp bởi một khoảng trống CPU 900 ms không được đo, HOẶC khoảng trống 900 ms đi kèm một chùm toả ra 5 nhánh có 1 kẻ tụt hậu. Mở rộng <code>classifyWaterfall(spans)</code> thành <code>classifyWaterfallMulti(spans)</code> trả về danh sách xếp hạng <code>shapes: [{ shape, suspectSpan, evidence }, ...]</code> liệt kê ĐẦY ĐỦ mọi chữ ký lỗi hiện diện (tính độ phủ N+1 song song bằng hợp khoảng thay vì cộng thô) mà không báo nhầm trên <code>trace-06-healthy-mixed</code>. <strong>Đạt khi:</strong> bộ phân loại đa hình dạng bắt trúng CẢ HAI lỗi lồng nhau trên trace lai theo thứ tự mức độ, vẫn trả về <code>[]</code> (hoặc <code>UNKNOWN</code>) trên <code>trace-06-healthy-mixed</code>, và giữ nguyên 5/5 kết quả đơn hình ở Nhiệm vụ 4.</li>
  <li><strong>Đánh dấu đường tới hạn (critical path) trên biểu đồ thác:</strong> Mở rộng <code>renderWaterfall(spans)</code> để tính đúng <strong>đường tới hạn</strong> (chuỗi span nối tiếp quyết định tổng thời gian tường) và gắn nhãn <code>[CRIT]</code> chỉ cho các span nằm trên đường đó (ví dụ ở <code>trace-05-dashboard-fanout</code>, chỉ gốc và <code>Message.count</code> được gắn <code>[CRIT]</code>, 4 span count nhanh còn lại thì không). <strong>Đạt khi:</strong> chạy trên cả 5 trace chỉ đánh dấu đúng các span mà rút ngắn nó sẽ rút ngắn tổng thời gian request.</li>
  <li><strong>Lá chắn chống DoS ép lấy mẫu ở cổng biên:</strong> Thêm cờ <code>trustPublicTraceparent</code> vào <code>serve-trace-demo.mjs</code> và mô phỏng kẻ xấu gửi 100 request mang header giả <code>traceparent: 00-...-...-01</code>. Khi <code>trustPublicTraceparent=false</code>, tước bỏ bit lấy mẫu không tin cậy ở biên và áp chính sách đầu/đuôi của riêng bạn (có thể chỉ giữ ID ngoài làm span link). <strong>Đạt khi:</strong> 100 request giả cờ <code>-01</code> không ép được collector lưu 100%.</li>
  <li><strong>Nối <code>traceId</code> vào Prometheus exemplar (mở đường cho Chương 10):</strong> Gắn <code>traceId</code> của request chậm nhất trong mỗi ô histogram từ <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a> thành chú thích exemplar (<code># {trace_id="..."} &lt;val&gt;</code>) trên <code>/metrics</code> để từ gai p99 nhảy thẳng tới biểu đồ thác trong 1 cú bấm. <strong>Đạt khi:</strong> dòng ô histogram in ra đúng <code>trace_id</code> 32 ký tự hex khớp với trace nằm trong <code>TailSamplingCollector</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi OJT / làm backend:</strong> Ở dự án thực tế (Node.js / Express / Spring Boot), bạn sẽ gặp thường xuyên những ticket kiểu &quot;p99 truy vấn DB chỉ 8 ms, CPU 20% mà API vẫn mất 1 giây&quot; hoặc được giao gắn OpenTelemetry sao cho không làm đội hoá đơn lưu trữ. Nắm chắc vì sao <code>--import</code> chữa bệnh mất span, đọc ra 5 hình dạng biểu đồ thác trong 30 giây, tẩy PII khỏi <code>db.statement</code> và biết khi nào nên dùng trace của người nghèo thay vì dựng collector sẽ giúp bạn nổi bật ngay trong buổi phỏng vấn thực tập lẫn đánh giá thử việc.</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn 1: &quot;Hệ thống bật lấy mẫu đầu 1%, hôm nay khách báo lỗi 500 nhưng ta không tìm thấy trace của họ. Vì sao và sửa thế nào mà không phải lưu 100% trace?&quot;</strong><br><em>Trả lời mẫu:</em> Lấy mẫu đầu quyết ngay khi request vừa tới nên một ca khách báo có tới 99% khả năng bị vứt — thậm chí lỗi phải xảy ra 299 lần mới có 95% cơ hội bắt được 1 trace. Giải pháp là dùng lấy mẫu đuôi (tail sampling) trên OpenTelemetry Collector để giữ 100% trace <code>ERROR</code>, 100% trace chậm (vd &gt;= 1.000 ms) và 1% làm mốc — giữ trọn mọi ca giá trị với chỉ ~2% dung lượng thô — và nhớ định tuyến theo <code>traceID</code> nếu chạy nhiều collector.</li>
  <li><strong>Câu hỏi phỏng vấn 2: &quot;Trên biểu đồ thác, span handler cha mất 3.900 ms còn span HTTP con bên trong mất 3.890 ms. Điểm nghẽn nằm ở đâu, và nếu thấy một khoảng trống 1,9 giây không có span nào thì sao?&quot;</strong><br><em>Trả lời mẫu:</em> Luôn đọc theo thời gian tự thân (self-time), không đọc thời lượng thô: self-time của handler chỉ 10 ms tức là nó đang chờ lời gọi HTTP ra ngoài (cần đẩy sang hàng đợi nền hoặc tối ưu dịch vụ đích). Còn khoảng trống 1,9 giây nghĩa là có việc không được đo đạc: kiểm tra p99 độ trễ vòng lặp sự kiện để bắt việc CPU JavaScript, kiểm hàng đợi bể kết nối CSDL, hoặc bọc span viết tay quanh thư viện native như <code>sharp</code>/<code>ffmpeg</code>.</li>
  <li><strong>Câu hỏi phỏng vấn 3: &quot;Có nên bật ngay OpenTelemetry + Grafana Tempo cho mọi dự án Express monolith mới không?&quot;</strong><br><em>Trả lời mẫu:</em> Không. Giá trị của trace tỉ lệ với số chặng qua các dịch vụ do bạn tự viết. Với backend một dịch vụ, làm cho tới nơi tới chốn log có cấu trúc, correlation ID và chỉ số RED/runtime trước, rồi thêm trace của người nghèo (mảng <code>timings</code> trong <code>AsyncLocalStorage</code> + bộ đếm truy vấn DB trên dòng log kết thúc) — đạt ~80% giá trị với ~2% công thiết lập và vài chục byte. Chỉ bật OpenTelemetry khi có dịch vụ thứ hai của mình bước vào đường request, hoặc cần bằng chứng tranh luận độ trễ với đối tác / gỡ lỗi worker bất đồng bộ.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Span (khoảng thời gian có cha)</span><span class="v">Một thao tác có đo giờ mang <code>traceId</code>, <code>spanId</code>, <code>parentSpanId</code> tuỳ chọn, loại span, mốc giờ, thuộc tính và trạng thái.</span></div>
  <div class="kv"><span class="k">Self-time (thời gian tự thân)</span><span class="v">Thời lượng span trừ đi hợp các khoảng thời gian của con trực tiếp — tránh ra số âm khi các con chạy song song.</span></div>
  <div class="kv"><span class="k">Span kind &amp; Span link (loại &amp; liên kết span)</span><span class="v">Năm loại (<code>SERVER</code>, <code>CLIENT</code>, <code>INTERNAL</code>, <code>PRODUCER</code>, <code>CONSUMER</code>) giúp dựng bản đồ dịch vụ; span link nối hàng đợi bất đồng bộ mà không tạo quan hệ cha-con.</span></div>
  <div class="kv"><span class="k">ESM --import preload (nạp trước)</span><span class="v">Cờ của Node chạy mã khởi tạo trace ở pha sớm trước khi ESM phân giải module ứng dụng; với OpenTelemetry thật trên Node ESM cần đi kèm hook nạp module đăng ký qua <code>node:module</code> <code>register()</code>.</span></div>
  <div class="kv"><span class="k">Head vs. Tail sampling (lấy mẫu đầu và đuôi)</span><span class="v">Đầu quyết ở gốc khi chưa biết kết cục (rẻ nhưng mù lỗi hiếm); đuôi đệm trace ở collector để giữ trọn 100% lỗi và ca chậm.</span></div>
  <div class="kv"><span class="k">Load-balancing by traceID (định tuyến theo traceID)</span><span class="v">Băm nhất quán đưa mọi span cùng <code>traceId</code> về đúng một collector lấy mẫu đuôi, ngăn hiện tượng trace thủng lỗ.</span></div>
  <div class="kv"><span class="k">Waterfall chart (biểu đồ thác)</span><span class="v">Góc nhìn dòng thời gian các span lồng nhau lộ ngay 5 hình dạng: bậc thang N+1, cái thang tuần tự, khoảng trống, cột dài và toả ra có kẻ tụt hậu.</span></div>
  <div class="kv"><span class="k">Poor man&#39;s tracing (trace của người nghèo)</span><span class="v">Tích luỹ mảng <code>{name, ms}</code> và số truy vấn CSDL trong <code>AsyncLocalStorage</code> rồi xuất kèm vào dòng log kết thúc request.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trace biến danh sách log phẳng đã ghép thành một cây có quan hệ cha-con; luôn đọc theo <strong>thời gian tự thân (self-time)</strong> tính bằng hợp khoảng thay vì thời lượng thô.</li>
  <li>Tự-đo-đạc trong Node ESM bắt buộc nạp sớm bằng <code>node --import</code> (kèm hook loader qua <code>register()</code> ở OTel thật), tắt span nhiễu của probe sức khoẻ/<code>fs</code>, theo dõi số span rơi ở <code>BatchSpanProcessor</code> và tẩy PII trong <code>db.statement</code>.</li>
  <li>Lấy mẫu đầu 1% cần tới 299 lần nổ lỗi mới có 95% cơ hội bắt được 1 trace; hãy dùng lấy mẫu đuôi 2 tầng (gateway <code>loadbalancing</code> theo <code>traceID</code> → collector <code>tail_sampling</code> giữ 100% lỗi + 100% chậm + 1% mốc) — và không bao giờ tính chỉ số từ span đã lấy mẫu.</li>
  <li>Đọc biểu đồ thác bằng mắt theo 4 bước Bài 6.4 (self-time → lặp tên → cạnh trái → giải trình từng ms), còn khi viết bộ phân loại tự động hãy kiểm các luật hẹp trước (lặp tên → khoảng trống → toả ra trên mọi con trực tiếp → cột dài → bậc thang) — rồi luôn xác nhận bản vá qua nhiều lượt chạy / chỉ số p99.</li>
  <li>Khởi đầu một dịch vụ bằng trace của người nghèo + bộ đếm truy vấn CSDL, và chuyển sang OpenTelemetry đầy đủ ngay khi một dịch vụ thứ hai do bạn viết (như <code>labflow_tts</code>) bước vào đường request.</li>
</ul>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔭</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry — Tài liệu chính thức</span><span class="lc-sub">Chuẩn gốc về span, 5 loại span, span link, cài đặt --import trên Node.js, giao thức OTLP và Collector lấy mẫu đuôi.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/concepts/context-propagation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry — Lan truyền ngữ cảnh</span><span class="lc-sub">Cách traceId, spanId và cờ lấy mẫu đi qua ranh giới HTTP bằng chuẩn W3C traceparent.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Node.js API — AsyncLocalStorage</span><span class="lc-sub">Tài liệu gốc về cách mang ngữ cảnh span đang chạy và mảng timings của trace người nghèo an toàn qua mọi lệnh await.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Giám sát hệ thống phân tán</span><span class="lc-sub">Vì sao chỉ số đo phân bố còn trace giải thích từng request chậm — và cách các trụ cột bổ sung cho nhau.</span></span>
</a>
</div>
`,
};
