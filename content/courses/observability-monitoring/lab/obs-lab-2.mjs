/**
 * observability-monitoring — 🧪 Lab 2 — LabFlow log pipeline: Docker rotation, Vector, LogQL & retention / 🧪 Lab 2 — Đường ống log LabFlow: xoay vòng Docker, Vector, LogQL & lưu trữ
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-2.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-2/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — LabFlow log pipeline: Docker rotation, Vector, LogQL & retention|||🧪 Lab 2 — Đường ống log LabFlow: xoay vòng Docker, Vector, LogQL & lưu trữ",
  slug: "obs-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 2 trên hạ tầng Docker + VPS của LabFlow: đo độ phình phong bì json-file, đặt trần xoay vòng thay cron cắt cụt, vá điểm mù và rớt dòng non-JSON trong Vector kèm checkpoint, chặn nổ luồng Loki, viết 5 truy vấn LogQL đo chi phí quét, và đo nén gzip/zstd để lập kế hoạch lưu trữ 4 bậc.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Hands-on Lab · The log pipeline: from stdout to something you can query</span>
<h2>Securing LabFlow&#39;s log pipeline: Docker rotation, Vector shipper, LogQL, and retention</h2>
<p class="lead">Fix a broken five-container VPS log pipeline for LabFlow after a 2:40 AM disk-full outage: measure Docker&#39;s 1.63× envelope bloat, enforce hard rotation ceilings, repair Vector blind spots and checkpointing, eliminate Loki stream explosion, write low-cost LogQL queries, and design a four-tier retention budget.</p>

<h3>🎬 Scenario</h3>
<p>One week after shipping your clean JSON logger from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-1">Lab 1</a>, <strong>LabFlow</strong> is running in Docker Compose on a single 6 GB VPS (five services: <code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>redis</code>, and <code>media_worker</code> — the exact shape of <code>cuongthai.com</code>). At 02:40 AM on Tuesday, during a lab-booking rush plus a student video-upload batch, four things broke at once:</p>
<ol>
  <li><strong>Disk hit 100% (<code>no space left on device</code>):</strong> even though a Sunday cron ran <code>truncate -s 0</code> on container logs over 200 MB, unbounded <code>-json.log</code> files filled the shared PostgreSQL disk in just over a day. Worse, a panicked teammate ran <code>rm</code> on a running container&#39;s log file and stared in disbelief as <code>df</code> still reported 100% full while <code>du</code> said the file was gone.</li>
  <li><strong>False 3 AM alarms and invisible crashes:</strong> someone built an alert on Docker&#39;s <code>stream == &quot;stderr&quot;</code>, so routine FFmpeg progress bars in <code>media_worker</code> and <code>prisma migrate</code> notices paged on-call — while Vector&#39;s broken <code>include_images</code> filter hid every <code>nginx</code> 502 and <code>postgres</code> slow query, and <code>parse_json!</code> silently dropped an unhandled Node.js <code>TypeError</code> stack trace.</li>
  <li><strong>Loki stream explosion:</strong> a teammate copied a Promtail pipeline that promoted <code>msg</code>, <code>route</code>, and <code>userId</code> to Loki labels — multiplying 20 healthy streams into <strong>1.62 billion</strong> theoretical streams and blowing past Loki&#39;s ~10,000 active-stream ceiling.</li>
  <li><strong>Runaway cloud bill projection (~17.7× higher than necessary):</strong> keeping <code>debug</code> on, logging every 30-second <code>/health</code> probe (14,400 noise lines/day across 5 containers), and ingesting 100% of routine HTTP 200s pushed ingestion to <strong>100,000 lines</strong> instead of the <strong>5,650 useful lines</strong> kept after filtering and sampling (<code>100,000 / 5,650 ≈ 17.7×</code> — which you will measure directly in Task 6).</li>
</ol>
<p>Keep four everyday pictures in mind as you repair the pipeline: Docker&#39;s <code>json-file</code> envelope is like <strong>stuffing every sticky note into its own thick padded mailing envelope</strong> before filing it (a 155-byte note becomes 253 bytes — 63% extra paper). Log rotation (<code>max-size</code> + <code>max-file</code>) is a <strong>three-slot ring binder that automatically replaces only the oldest folder</strong>, instead of a Sunday janitor who shreds the entire filing cabinet (<code>truncate -s 0</code>). A tail-file shipper with a disk checkpoint (Architecture A) is a <strong>courier who bookmarks the exact page number they finished copying</strong> so if they trip or restart, they pick up right from that page without slowing down the clerk writing new pages. And Loki labels vs. log content are <strong>library shelf codes vs. book pages</strong>: 20 shelf codes (<code>container</code>, <code>level</code>) take you straight to the right shelf in milliseconds, whereas giving every unique sentence (<code>msg</code>) or student ID (<code>userId</code>) its own shelf collapses the catalog.</p>
<div class="callout danger">
  <p><strong>Security angle — what an attacker does to an unhardened log pipeline:</strong> (1) <strong>Log-flooding DoS:</strong> an attacker hammering an unauthenticated 404 or validation endpoint forces an unbounded Docker <code>-json.log</code> file to fill the VPS disk shared with PostgreSQL, crashing the database without ever finding an SQL bug. Hard <code>max-size</code> + <code>max-file</code> rotation caps the blast radius per container. (2) <strong>Compliance &amp; privacy breach via retention lag:</strong> retention is <em>not</em> deletion — if PII ever enters logs, it spreads across Docker, Loki chunks, Cloudflare R2 daily archives, and Sentry with independent expiry clocks, making GDPR/user-deletion requests nearly impossible to honor cleanly.</p>
</div>
<p><strong>Estimated time:</strong> 60–90 minutes. This lab drills all five lessons of Chapter 2: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">2.1 What Docker does to your log line</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">2.2 Rotation, or a full disk</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">2.3 Log shippers: getting logs off the box</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">2.4 LogQL: ask a question and get an answer</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">2.5 Retention and what it costs</a>. Cross-service request correlation comes next in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-1-id-di-den-hu-vo">Chapter 3</a>, and cheap p99 latency histograms in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Chapter 4</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Measure envelope bloat</span><span class="lz-d">Wrap JSON in Docker&#39;s <code>json-file</code> envelope, project 6 GB VPS exhaustion, and disprove <code>stream==&quot;stderr&quot;</code> alerts.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Fix rotation ceilings</span><span class="lz-d">Cap all 5 compose services + <code>daemon.json</code>, prove continuous rotation keeps crash evidence, and reproduce the open-fd <code>rm</code> trap.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Repair Vector &amp; tailer</span><span class="lz-d">Remove <code>include_images</code> blind spot, replace <code>parse_json!</code>, add disk byte checkpoints, and verify at-least-once delivery.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Stop stream explosion</span><span class="lz-d">Cut Promtail labels from 1.62B streams down to 20 and reproduce the non-retroactive Day-24 label trap.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Write low-cost LogQL</span><span class="lz-d">Pin <code>container</code> first (-99.3% bytes scanned), run <code>|=</code>, <code>| json</code>, numeric filters, <code>topk</code>, and expensive <code>p99</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Compress &amp; tier retention</span><span class="lz-d">Measure <code>gzip</code>/<code>zstd</code> on 200k lines, cut ingestion volume 94.3% with 0 lost errors, wire R2 sink, and complete the 4-tier plan.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can quantify Docker&#39;s <code>json-file</code> envelope overhead (~1.63×), project VPS disk life accurately, and explain why alerting belongs on <code>level</code> instead of <code>stream</code>.</li>
  <li>I can configure hard log rotation caps in both <code>docker-compose.yml</code> and <code>/etc/docker/daemon.json</code>, explain why weekly <code>truncate -s 0</code> and <code>rm</code> on open log files fail, verify <code>LogConfig</code> after recreation, and implement a rotating gzip writer.</li>
  <li>I can diagnose and fix production Vector blind spots (<code>include_images</code>) and silent drops (<code>parse_json!</code>), build a crash-resilient byte-offset checkpoint tailer (Architecture A), and reason about at-least-once duplicates.</li>
  <li>I can audit Promtail/Loki label cardinality to stay far under ~10,000 active streams, write pinned low-cost LogQL queries using <code>| json</code>, and design a four-tier retention + ingestion-reduction plan backed by real <code>zlib</code> compression measurements.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li><code>01-envelope-audit.mjs</code> reports <code>Bloat factor : 1.63x</code>, <code>6 GB full in 1.18 days</code> at 50 rps × 5 lines/req, and exposes 6 routine <code>stderr</code> false alarms plus 1 missed <code>stdout</code> JSON error.</li>
    <li><code>02-audit-rotation.mjs</code> reports <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code> with a <code>200 MB hard ceiling</code>, proves rotation preserves <code>INCIDENT_ROOT_CAUSE_503</code> while weekly truncate wipes it, and demonstrates the open-fd <code>rm</code> vs. <code>ftruncate</code> trap.</li>
    <li><code>03-shipper-sim.mjs</code> reports <code>SHIPPER AUDIT : PASS</code> (0 skipped containers, 0 dropped non-JSON lines, exact 2-line resume after restart, and <code>Deliveries of u_777 : 2</code> on crash-before-checkpoint).</li>
    <li><code>04-cardinality-audit.mjs</code> reports <code>CARDINALITY AUDIT : PASS (20 active streams)</code>, <code>05-logql-lab.mjs</code> cuts scanned bytes by <code>99.3%</code> and passes all 5 queries, and <code>06-compression-retention.mjs</code> reports <code>RETENTION AUDIT : PASS</code> with ~14.2× gzip compression, <code>-94.3%</code> ingestion volume (100% errors preserved), valid R2 sink, and a completed 4-tier <code>ke-hoach-luu-tru.md</code>.</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<ul>
  <li>Four fixed config files in <code>chay/obs-lab-2/khoi-dau/configs/</code>: <code>docker-compose.yml</code>, <code>daemon.json</code>, <code>vector.toml</code> (with <code>[sinks.loki]</code> labels and <code>[sinks.r2_archive]</code> including <code>region = &quot;auto&quot;</code>), and <code>promtail.yml</code>.</li>
  <li>Your completed scripts: <code>01-envelope-audit.mjs</code>, <code>02-audit-rotation.mjs</code>, <code>03-shipper-sim.mjs</code>, <code>05-logql-lab.mjs</code>, and <code>06-compression-retention.mjs</code>.</li>
  <li><code>ke-hoach-luu-tru.md</code> — LabFlow&#39;s 4-tier retention table (Tier 1 Docker → Tier 2 Loki → Tier 3 R2 → Tier 4 Intentional Delete) with exact columns, GB estimates, and a one-sentence justification per tier (verified by <code>06-compression-retention.mjs</code>).</li>
  <li>Six captured terminal outputs (<code>01</code> through <code>06</code>) showing every audit passing.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ (macOS, Linux, or Windows — zero npm packages, zero network ports, and no running Docker daemon required for the 6 scripts; <code>zlib.zstdCompressSync</code> is built into Node 22.15+ / 23.8+ and safely skipped on older Node 22). All measured outputs below were run on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>) — compression sizes match deterministically on the same corpus, while optional Docker and <code>logcli</code> inspection commands are provided for your own Docker/Loki host.</p>
<p>Check your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Target workspace layout you are about to build in <code>chay/obs-lab-2/khoi-dau/</code>:</p>
<pre><code class="language-text">chay/obs-lab-2/khoi-dau/
├── configs/
│   ├── docker-compose.yml       # BROKEN: 5 LabFlow services with zero logging: blocks
│   ├── daemon.json              # BROKEN: empty {} (no daemon-wide rotation defaults)
│   ├── vector.toml              # BROKEN: include_images blind spot + parse_json! + no R2 sink
│   └── promtail.yml             # BROKEN: promotes msg, route, userId to Loki labels
├── docker-logs/                 # 22 total Docker json-file lines (12 + 4 + 2 + 4)
│   ├── labflow_backend-json.log # 12 lines (JSON + startup + Prisma + TypeError)
│   ├── nginx-json.log           # 4 lines (200s + critical 502 error on stderr &amp; stdout)
│   ├── postgres-json.log        # 2 lines (checkpoint + 3011ms slow query on stderr)
│   └── media_worker-json.log    # 4 lines (FFmpeg normal progress on stderr + OOM error)
├── ke-hoach-luu-tru.md          # Starter 4-tier retention table (Tier 1 sample + TODOs)
├── 01-envelope-audit.mjs        # Full starter provided in Task 1
├── 02-audit-rotation.mjs        # Full starter provided in Task 2
├── 03-shipper-sim.mjs           # Full starter provided in Task 3
├── 04-cardinality-audit.mjs     # Full starter provided in Task 4
├── 05-logql-lab.mjs             # Full starter provided in Task 5
└── 06-compression-retention.mjs # Full starter provided in Task 6</code></pre>


<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-obs-2/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete obs-lab-2 starter kit (15 starter files)
mkdir -p lab-obs-2 &amp;&amp; cd lab-obs-2
mkdir -p chay/obs-lab-2/khoi-dau chay/obs-lab-2/khoi-dau/configs chay/obs-lab-2/khoi-dau/docker-logs

cat &gt; chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs
// Task 1: Measure Docker json-file envelope bloat, project 6 GB VPS disk exhaustion,
// and prove why alerting on stream === "stderr" causes false alarms.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, 'docker-logs');

const sampleAppLine = JSON.stringify({
  ts: '2026-12-06T02:40:04.220Z',
  level: 'info',
  msg: 'booking created',
  method: 'POST',
  route: '/api/v1/bookings',
  status: 201,
  ms: 145,
  userId: 'u_102',
});

// TODO (Task 1a): Wrap sampleAppLine in Docker's json-file envelope:
//   { log: sampleAppLine + '&#92;n', stream: 'stdout', time: '2026-12-06T02:40:04.223890000Z' }
// Compute rawBytes (+1 for trailing newline), wrappedBytes (+1 for trailing newline),
// bloatFactor (wrappedBytes / rawBytes), and escapedQuotes (number of &#96;"&#96; in sampleAppLine).
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  // BROKEN starter: ignores Docker json-file envelope completely!
  return {
    rawBytes,
    wrappedBytes: rawBytes,
    bloatFactor: 1.0,
    escapedQuotes: 0,
    wrappedPreview: '(TODO: wrap in Docker json-file envelope)',
  };
}

const SCENARIOS = [
  [50, 1],
  [50, 5],
  [50, 20],
  [200, 5],
];

// TODO (Task 1b): Audit all 4 files in docker-logs/ and compare:
//   - Naive alert rule: envelope.stream === 'stderr'
//   - Proper alert rule: parsed JSON has level === 'error'
// Also count:
//   - missedStdoutErrors: JSON lines with level==='error' written to stdout (missed by stderr rule!)
//   - nonErrorStderr: stderr lines that are routine progress/info/warn (FFmpeg, Prisma, Postgres LOG, JSON warn)
function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith('-json.log')).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    const lines = fs.readFileSync(path.join(LOG_DIR, file), 'utf8').trim().split('&#92;n');
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      if (env.stream === 'stderr') stderrLines++;
      // BROKEN starter: treats every stderr line as an error and misses stdout JSON errors!
      if (env.stream === 'stderr') {
        realJsonErrors++;
      }
    }
    void container;
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}

const m = measureEnvelope(sampleAppLine);
console.log('=== 1. Docker json-file Envelope Bloat ===');
console.log(&#96;App JSON line    : &#36;{m.rawBytes} bytes&#96;);
console.log(&#96;Docker wrapped   : &#36;{m.wrappedBytes} bytes&#96;);
console.log(&#96;Bloat factor     : &#36;{m.bloatFactor.toFixed(2)}x&#96;);
console.log(&#96;Escaped quotes   : &#36;{m.escapedQuotes} (each " becomes &#92;&#92;", +1 byte)&#96;);

console.log('&#92;n=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===');
const GB = 1024 ** 3;
for (const [rps, lpr] of SCENARIOS) {
  const linesPerDay = rps * lpr * 86_400;
  const rawGb = (linesPerDay * m.rawBytes) / GB;
  const wrappedGb = (linesPerDay * m.wrappedBytes) / GB;
  const daysToFill6Gb = 6 / wrappedGb;
  console.log(
    &#96;&#36;{String(rps).padStart(3)} rps x &#36;{String(lpr).padStart(2)} lines/req = &#96; +
    &#96;&#36;{(linesPerDay / 1e6).toFixed(1).padStart(5)}M lines/day | &#96; +
    &#96;raw &#36;{rawGb.toFixed(2).padStart(5)} GB | wrapped &#36;{wrappedGb.toFixed(2).padStart(5)} GB/day | &#96; +
    &#96;6 GB full in &#36;{daysToFill6Gb.toFixed(2)} days&#96;
  );
}

const trap = auditStderrTrap();
console.log('&#92;n=== 3. Alert Rule Audit: stream=="stderr" vs level=="error" ===');
console.log(&#96;Total container lines      : &#36;{trap.totalLines}&#96;);
console.log(&#96;Naive stream=="stderr"     : &#36;{trap.stderrLines} alerts (missed &#36;{trap.missedStdoutErrors} JSON error on stdout)&#96;);
console.log(&#96;Proper JSON level=="error" : &#36;{trap.realJsonErrors} alerts&#96;);
console.log(&#96;Routine stderr false alarms: &#36;{trap.nonErrorStderr.length}&#96;);
for (const ex of trap.nonErrorStderr) {
  console.log(&#96;  - [&#36;{ex.container}] &#36;{ex.preview}&#96;);
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs
// Task 2: Audit docker-compose.yml &amp; daemon.json rotation ceilings,
// and simulate weekly truncate -s 0 vs continuous max-size + max-file + compress rotation.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_PATH = path.join(__dirname, 'configs', 'docker-compose.yml');
const DAEMON_PATH = path.join(__dirname, 'configs', 'daemon.json');

function parseSizeMb(val) {
  if (!val) return null;
  const m = String(val).trim().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*([kmg])?&#36;/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = (m[2] || 'm').toLowerCase();
  if (u === 'k') return n / 1024;
  if (u === 'g') return n * 1024;
  return n;
}

function auditComposeAndDaemon() {
  const composeText = fs.readFileSync(COMPOSE_PATH, 'utf8');
  const daemon = JSON.parse(fs.readFileSync(DAEMON_PATH, 'utf8'));
  const lines = composeText.split('&#92;n');

  const services = [];
  let current = null;
  let inServices = false;
  for (const line of lines) {
    if (/^services:&#92;s*&#36;/.test(line)) { inServices = true; continue; }
    if (!inServices) continue;
    const svcMatch = line.match(/^  ([a-z0-9_]+):&#92;s*&#36;/i);
    if (svcMatch) {
      current = { name: svcMatch[1], driver: null, maxSize: null, maxFile: null, compress: null };
      services.push(current);
      continue;
    }
    if (!current) continue;
    const drv = line.match(/^&#92;s+driver:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (drv) current.driver = drv[1];
    const ms = line.match(/^&#92;s+max-size:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (ms) current.maxSize = ms[1];
    const mf = line.match(/^&#92;s+max-file:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (mf) current.maxFile = Number(mf[1]);
    const cp = line.match(/^&#92;s+compress:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (cp) current.compress = cp[1] === 'true';
  }

  const daemonDriver = daemon['log-driver'] || null;
  const daemonOpts = daemon['log-opts'] || {};
  const daemonMaxSize = daemonOpts['max-size'] || null;
  const daemonMaxFile = daemonOpts['max-file'] ? Number(daemonOpts['max-file']) : null;
  const daemonCompress = daemonOpts['compress'] === 'true' || daemonOpts['compress'] === true;

  let bounded = 0;
  let totalWorstCaseMb = 0;
  let unlimited = false;
  for (const s of services) {
    const effSize = parseSizeMb(s.maxSize);
    const effFiles = s.maxFile;
    if (s.driver === 'json-file' &amp;&amp; effSize &amp;&amp; effFiles &amp;&amp; s.compress === true) {
      bounded++;
      s.worstCaseMb = effSize * effFiles;
      totalWorstCaseMb += s.worstCaseMb;
    } else {
      s.worstCaseMb = Infinity;
      unlimited = true;
    }
  }

  const daemonOk =
    daemonDriver === 'json-file' &amp;&amp;
    parseSizeMb(daemonMaxSize) !== null &amp;&amp;
    Number.isInteger(daemonMaxFile) &amp;&amp; daemonMaxFile &gt;= 2 &amp;&amp;
    daemonCompress === true;

  return {
    services,
    bounded,
    totalWorstCaseMb,
    unlimited,
    daemonOk,
    daemonSummary: { daemonDriver, daemonMaxSize, daemonMaxFile, daemonCompress },
  };
}

// TODO (Task 2): Implement continuous log rotation inside simulateRotation(tmpDir, logLines, maxBytes, maxFiles)
// Rules:
//   - Track &#96;activeSize&#96; and &#96;rotations&#96; starting at 0, and initialize &#96;&#36;{tmpDir}/app.log&#96; empty.
//   - For each line (&#96;chunk = line + '&#92;n'&#96;, &#96;chunkBytes = Buffer.byteLength(chunk)&#96;):
//       1. Rotate BEFORE appending whenever &#96;activeSize + chunkBytes &gt; maxBytes&#96;:
//          - Increment &#96;rotations&#96;.
//          - Delete oldest archive if &#96;app.log.&#36;{maxFiles - 1}.gz&#96; exists.
//          - Shift existing archives down: &#96;app.log.&#36;{i}.gz&#96; -&gt; &#96;app.log.&#36;{i + 1}.gz&#96; (from &#96;maxFiles - 2&#96; down to &#96;1&#96;).
//          - Gzip &#96;app.log&#96; into &#96;app.log.1.gz&#96; using &#96;zlib.gzipSync(buf, { level: 6 })&#96;.
//          - Truncate/reset &#96;app.log&#96; to empty and reset &#96;activeSize = 0&#96;.
//       2. Append &#96;chunk&#96; to &#96;&#36;{tmpDir}/app.log&#96; and add &#96;chunkBytes&#96; to &#96;activeSize&#96;.
//   - Return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations } where keptIncidentMarker checks
//     if 'INCIDENT_ROOT_CAUSE_503' still exists in &#96;app.log&#96; or any &#96;.gz&#96; archive.
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  // BROKEN starter: appends everything into one unbounded file (no rotation!)
  const active = path.join(tmpDir, 'app.log');
  fs.writeFileSync(active, logLines.join('&#92;n') + '&#92;n');
  const stat = fs.statSync(active);
  return {
    filesOnDisk: ['app.log'],
    totalBytesOnDisk: stat.size,
    keptIncidentMarker: true,
    rotations: 0,
    maxBytes,
    maxFiles,
  };
}

function simulateWeeklyTruncate(tmpDir, logLines, truncateThresholdBytes) {
  const active = path.join(tmpDir, 'weekly.log');
  let size = 0;
  let truncated = false;
  fs.writeFileSync(active, '');
  for (const line of logLines) {
    const chunk = line + '&#92;n';
    fs.appendFileSync(active, chunk);
    size += Buffer.byteLength(chunk);
  }
  const peakBytes = size;
  if (size &gt; truncateThresholdBytes) {
    fs.truncateSync(active, 0);
    truncated = true;
  }
  const afterContent = fs.readFileSync(active, 'utf8');
  return {
    peakBytes,
    afterBytes: fs.statSync(active).size,
    truncated,
    keptIncidentMarker: afterContent.includes('INCIDENT_ROOT_CAUSE_503'),
  };
}

// 1. Audit config files
const audit = auditComposeAndDaemon();
console.log('=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===');
for (const s of audit.services) {
  const cap = Number.isFinite(s.worstCaseMb) ? &#96;&#36;{s.worstCaseMb} MB&#96; : 'UNLIMITED';
  console.log(
    &#96;  &#36;{s.name.padEnd(16)} | driver=&#36;{String(s.driver || 'default').padEnd(9)} | &#96; +
    &#96;max-size=&#36;{String(s.maxSize || 'none').padEnd(4)} | max-file=&#36;{String(s.maxFile || 'none').padEnd(4)} | &#96; +
    &#96;compress=&#36;{String(s.compress ?? 'false').padEnd(5)} | cap=&#36;{cap}&#96;
  );
}
console.log(
  &#96;daemon.json defaults : driver=&#36;{audit.daemonSummary.daemonDriver || 'missing'}, &#96; +
  &#96;max-size=&#36;{audit.daemonSummary.daemonMaxSize || 'missing'}, &#96; +
  &#96;max-file=&#36;{audit.daemonSummary.daemonMaxFile || 'missing'}, &#96; +
  &#96;compress=&#36;{audit.daemonSummary.daemonCompress}&#96;
);
console.log(
  &#96;Worst-case 5 services: &#36;{audit.unlimited ? 'UNLIMITED (fills VPS disk!)' : audit.totalWorstCaseMb + ' MB hard ceiling'}&#96;
);
const passConfig = !audit.unlimited &amp;&amp; audit.daemonOk;
console.log(&#96;CONFIG AUDIT         : &#36;{passConfig ? 'PASS' : 'FAIL'} (&#36;{audit.bounded}/&#36;{audit.services.length} services bounded, daemon.json=&#36;{audit.daemonOk ? 'OK' : 'FAIL'})&#96;);

// 2. Real filesystem simulation (scaled 1000x: 50 KB = 50 MB, 200 KB = 200 MB)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-rot-'));
try {
  const logLines = [];
  for (let i = 1; i &lt;= 1800; i++) {
    const marker = i === 1750 ? 'INCIDENT_ROOT_CAUSE_503' : 'request completed';
    logLines.push(JSON.stringify({
      ts: &#96;2026-12-06T02:&#36;{String(Math.floor(i / 60)).padStart(2, '0')}:&#36;{String(i % 60).padStart(2, '0')}.000Z&#96;,
      level: i === 1750 ? 'error' : 'info',
      msg: marker,
      route: '/api/v1/bookings',
      status: i === 1750 ? 503 : 200,
      ms: 42 + (i % 100),
      seq: i,
    }));
  }

  const weekly = simulateWeeklyTruncate(tmpDir, logLines, 200 * 1024);
  // Simulation uses maxFiles=3 (50 KB x 3) to clearly demonstrate .1.gz -&gt; .2.gz shifting;
  // LabFlow's real config uses 20m x 2 because Vector ships logs off-host in Task 3.
  const rotated = simulateRotation(tmpDir, logLines, 50 * 1024, 3);

  console.log('&#92;n=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===');
  console.log(
    &#96;A. Weekly truncate (&gt;200 KB)  | peak=&#36;{weekly.peakBytes} B | after=&#36;{weekly.afterBytes} B | &#96; +
    &#96;truncated=&#36;{weekly.truncated} | keptIncidentMarker=&#36;{weekly.keptIncidentMarker}&#96;
  );
  console.log(
    &#96;B. Continuous rotation (50KBx3)| rotations=&#36;{rotated.rotations} | files=[&#36;{rotated.filesOnDisk.join(', ')}] | &#96; +
    &#96;diskNow=&#36;{rotated.totalBytesOnDisk} B | keptIncidentMarker=&#36;{rotated.keptIncidentMarker}&#96;
  );

  // 3. Open-FD unlink trap simulation (why &#96;rm&#96; on a running container log fails while &#96;truncate -s 0&#96; frees space)
  console.log('&#92;n=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===');
  const openPath = path.join(tmpDir, 'open-container-json.log');
  const fd = fs.openSync(openPath, 'w+');
  try {
    fs.writeSync(fd, Buffer.alloc(102_400, 65)); // 100 KB held by daemon fd
    fs.unlinkSync(openPath);                     // Simulates &#96;rm -json.log&#96; while daemon keeps fd open
    const afterRmStat = fs.fstatSync(fd);
    console.log(
      &#96;After rm (unlink) on open fd  | pathExists=&#36;{fs.existsSync(openPath)} (du sees 0 B) | &#96; +
      &#96;inodeSize=&#36;{afterRmStat.size} B | nlink=&#36;{afterRmStat.nlink} (df &amp; lsof +L1 still see 100 KB!)&#96;
    );
    fs.ftruncateSync(fd, 0);                     // Simulates &#96;truncate -s 0&#96; keeping fd valid
    const afterTruncStat = fs.fstatSync(fd);
    console.log(
      &#96;After ftruncate(fd, 0)        | inodeSize=&#36;{afterTruncStat.size} B (blocks freed immediately while fd stays valid)&#96;
    );
  } finally {
    fs.closeSync(fd);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs
// Task 3: Parse vector.toml, tail Docker json-file logs with disk checkpointing,
// handle non-JSON lines safely (without parse_json! dropping them), and prove
// crash recovery + at-least-once delivery.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, 'configs', 'vector.toml');
const SRC_LOGS_DIR = path.join(__dirname, 'docker-logs');

function parseVectorConfig(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, '');
  const includeMatch = clean.match(/include_images&#92;s*=&#92;s*&#92;[([^&#92;]]*)&#92;]/);
  const includeImages = includeMatch
    ? [...includeMatch[1].matchAll(/["']([^"']+)["']/g)].map((m) =&gt; m[1])
    : null;
  const usesFatalParse = /parse_json!&#92;s*&#92;(/.test(clean);
  const usesSafeParse = /parse_json&#92;s*&#92;(/.test(clean) &amp;&amp; /&#92;.unparsed&#92;s*=&#92;s*true/.test(clean);
  const hasR2Sink = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean) &amp;&amp; /type&#92;s*=&#92;s*["']aws_s3["']/.test(clean);
  return { includeImages, usesFatalParse, usesSafeParse, hasR2Sink };
}

// TODO (Task 3): Implement disk checkpoint load/save so the shipper remembers exact byte offsets
// per container log file across restarts.
function loadCheckpoint(checkpointPath) {
  void checkpointPath;
  return {}; // BROKEN starter: never loads saved offsets!
}

function saveCheckpoint(checkpointPath, offsets) {
  void checkpointPath;
  void offsets;
  // BROKEN starter: never persists offsets to disk!
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith('-json.log')).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const fullPath = path.join(logsDir, file);
    const buf = fs.readFileSync(fullPath);
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const newChunk = buf.subarray(startOffset).toString('utf8');
    const lines = newChunk.split('&#92;n').filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n&#36;/, '');
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) {
          // Simulates Vector's &#96;parse_json!(.message)&#96; aborting/dropping non-JSON events!
          droppedNonJson++;
        } else {
          // Safe VRL fallback: keep raw message and flag unparsed=true
          shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
        }
      }
    }
    offsets[file] = buf.length;
  }

  if (!simulateCrashBeforeSave) {
    saveCheckpoint(checkpointPath, offsets);
  }
  return { shipped, droppedNonJson, skippedContainers, offsets };
}

const cfg = parseVectorConfig(fs.readFileSync(VECTOR_PATH, 'utf8'));
console.log('=== 1. vector.toml Config Inspection ===');
console.log(&#96;include_images filter : &#36;{cfg.includeImages ? JSON.stringify(cfg.includeImages) + ' (BLIND SPOT!)' : 'none (collects ALL containers)'}&#96;);
console.log(&#96;VRL JSON parser       : &#36;{cfg.usesFatalParse ? 'parse_json! (UNSAFE - drops non-JSON!)' : cfg.usesSafeParse ? 'parse_json + .unparsed=true (SAFE)' : 'unknown'}&#96;);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-ship-'));
try {
  const logsCopy = path.join(tmpDir, 'logs');
  fs.mkdirSync(logsCopy);
  for (const f of fs.readdirSync(SRC_LOGS_DIR)) {
    fs.copyFileSync(path.join(SRC_LOGS_DIR, f), path.join(logsCopy, f));
  }
  const cpPath = path.join(tmpDir, 'checkpoint.json');

  // Phase 1: Initial tail
  const p1 = tailOnce(logsCopy, cpPath, cfg);
  const byContainer1 = {};
  for (const e of p1.shipped) byContainer1[e.container] = (byContainer1[e.container] || 0) + 1;

  console.log('&#92;n=== 2. Phase 1: Initial Tail ===');
  console.log(&#96;Shipped events        : &#36;{p1.shipped.length} | byContainer=&#36;{JSON.stringify(byContainer1)}&#96;);
  console.log(&#96;Skipped containers    : &#36;{p1.skippedContainers.length ? p1.skippedContainers.join(', ') : 'none'}&#96;);
  console.log(&#96;Dropped non-JSON      : &#36;{p1.droppedNonJson}&#96;);

  // Phase 2: Shipper stops for 10s while apps keep writing to disk (Architecture A buffer!)
  fs.appendFileSync(
    path.join(logsCopy, 'nginx-json.log'),
    JSON.stringify({
      log: JSON.stringify({ ts: '2026-12-06T02:41:02.000Z', level: 'error', msg: 'upstream bad gateway', method: 'POST', route: '/api/v1/bookings', status: 502, ms: 1005 }) + '&#92;n',
      stream: 'stdout',
      time: '2026-12-06T02:41:02.001000000Z',
    }) + '&#92;n'
  );
  fs.appendFileSync(
    path.join(logsCopy, 'labflow_backend-json.log'),
    JSON.stringify({
      log: 'RangeError: Pool exhausted at BookingRepo.create (/app/src/repo/booking.js:41:11)&#92;n',
      stream: 'stderr',
      time: '2026-12-06T02:41:05.002000000Z',
    }) + '&#92;n'
  );

  // Phase 3: Shipper restarts and resumes from checkpoint.json
  const p3 = tailOnce(logsCopy, cpPath, cfg);
  console.log('&#92;n=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===');
  console.log(&#96;New events delivered  : &#36;{p3.shipped.length} (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)&#96;);
  console.log(&#96;Captured nginx 502    : &#36;{p3.shipped.some((e) =&gt; e.container === 'nginx' &amp;&amp; e.status === 502)}&#96;);
  console.log(&#96;Captured stack trace  : &#36;{p3.shipped.some((e) =&gt; e.unparsed === true &amp;&amp; String(e.message).includes('Pool exhausted'))}&#96;);

  // Phase 4: Crash AFTER shipping a line, BEFORE saving checkpoint -&gt; at-least-once duplicate
  fs.appendFileSync(
    path.join(logsCopy, 'labflow_backend-json.log'),
    JSON.stringify({
      log: JSON.stringify({ ts: '2026-12-06T02:41:10.000Z', level: 'info', msg: 'booking created', route: '/api/v1/bookings', status: 201, ms: 95, userId: 'u_777' }) + '&#92;n',
      stream: 'stdout',
      time: '2026-12-06T02:41:10.001000000Z',
    }) + '&#92;n'
  );
  const p4a = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: true });
  const p4b = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: false });
  const dupCount = p4a.shipped.filter((e) =&gt; e.userId === 'u_777').length + p4b.shipped.filter((e) =&gt; e.userId === 'u_777').length;
  console.log('&#92;n=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===');
  console.log(&#96;Deliveries of u_777   : &#36;{dupCount} (2 = at-least-once duplicate after retry)&#96;);

  const pass = !cfg.includeImages &amp;&amp; !cfg.usesFatalParse &amp;&amp; cfg.usesSafeParse &amp;&amp; p3.shipped.length === 2 &amp;&amp; dupCount === 2;
  console.log(&#96;&#92;nSHIPPER AUDIT         : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs
// Task 4: Audit Promtail/Loki label cardinality in configs/promtail.yml
// and reproduce the "label added today is NOT retroactive" 30-day query trap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMTAIL_PATH = path.join(__dirname, 'configs', 'promtail.yml');

// Measured distinct value counts across LabFlow's 5-container stack (30-day window)
const LABEL_CARDINALITY = {
  container: 5,     // nginx, labflow_backend, postgres, redis, media_worker
  level: 4,         // debug, info, warn, error
  env: 1,           // production
  job: 1,           // docker
  msg: 180,         // grows every time a developer adds a new log call
  route: 45,        // grows with every API endpoint
  userId: 10_000,   // grows with every student/lecturer account
  requestId: 5_000_000,
};

const LOKI_RECOMMENDED_LIMIT = 10_000;
const FORBIDDEN_HIGH_CARD_LABELS = new Set(['msg', 'route', 'userId', 'requestId']);

function parsePromtailLabels(yamlText) {
  const lines = yamlText.split('&#92;n');
  const labels = [];
  let inLabels = false;
  let baseIndent = 0;

  for (const line of lines) {
    if (/^&#92;s*#/.test(line) || !line.trim()) continue;
    const lblHeader = line.match(/^(&#92;s*)-&#92;s*labels:&#92;s*&#36;/);
    if (lblHeader) {
      inLabels = true;
      baseIndent = lblHeader[1].length;
      continue;
    }
    if (inLabels) {
      const indent = line.match(/^(&#92;s*)/)[1].length;
      if (indent &lt;= baseIndent) {
        inLabels = false;
        continue;
      }
      const keyMatch = line.match(/^&#92;s*([a-zA-Z0-9_]+):/);
      if (keyMatch) labels.push(keyMatch[1]);
    }
  }
  return labels;
}

const yamlText = fs.readFileSync(PROMTAIL_PATH, 'utf8');
const labels = parsePromtailLabels(yamlText);

let totalStreams = 1;
const breakdown = [];
const badLabels = [];
for (const lbl of labels) {
  const card = LABEL_CARDINALITY[lbl] ?? 100;
  totalStreams *= card;
  breakdown.push(&#96;&#36;{lbl}(&#36;{card.toLocaleString('en-US')})&#96;);
  if (FORBIDDEN_HIGH_CARD_LABELS.has(lbl)) badLabels.push(lbl);
}

console.log('=== 1. Promtail Label Cardinality Audit ===');
console.log(&#96;Configured labels       : [&#36;{labels.join(', ')}]&#96;);
console.log(&#96;Cartesian product       : &#36;{breakdown.join(' x ')} = &#36;{totalStreams.toLocaleString('en-US')} streams&#96;);
console.log(&#96;Loki active stream cap  : ~&#36;{LOKI_RECOMMENDED_LIMIT.toLocaleString('en-US')} streams/tenant&#96;);
console.log(&#96;High-cardinality traps  : &#36;{badLabels.length ? badLabels.join(', ') : 'none'}&#96;);

const hasContainer = labels.includes('container');
const hasLevel = labels.includes('level');
const pass = hasContainer &amp;&amp; hasLevel &amp;&amp; badLabels.length === 0 &amp;&amp; totalStreams &lt;= 100;
console.log(&#96;CARDINALITY AUDIT       : &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{totalStreams.toLocaleString('en-US')} active streams)&#96;);

// 2. Demonstrate the "label added today is NOT retroactive" trap (Lesson 2.4)
console.log('&#92;n=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===');
const chunks = [];
for (let day = 1; day &lt;= 30; day++) {
  // Days 1..23 were ingested with { container: "labflow_backend", level: "error" }
  // On Day 24, someone added a new label &#96;service: "labflow"&#96; to Promtail
  const chunkLabels = day &lt; 24
    ? { container: 'labflow_backend', level: 'error' }
    : { container: 'labflow_backend', level: 'error', service: 'labflow' };
  chunks.push({ day, labels: chunkLabels, errorCount: 12 });
}

const byNewLabel = chunks.filter((c) =&gt; c.labels.service === 'labflow');
const byOriginalLabel = chunks.filter((c) =&gt; c.labels.container === 'labflow_backend');
console.log(&#96;Query {service="labflow"} over 30d           : &#36;{byNewLabel.length}/30 days returned (&#36;{byNewLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- SILENT 23-DAY GAP!&#96;);
console.log(&#96;Query {container="labflow_backend"} over 30d : &#36;{byOriginalLabel.length}/30 days returned (&#36;{byOriginalLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- COMPLETE HISTORY&#96;);
EOF

cat &gt; chay/obs-lab-2/khoi-dau/05-logql-lab.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/05-logql-lab.mjs
// Task 5: Query LabFlow's Loki-style indexed log streams using LogQL,
// and compare query scan cost (streams &amp; bytes scanned) for pinned vs unpinned selectors.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, 'docker-logs');

// Build Loki-style stream index keyed strictly by low-cardinality labels: {container, level}
function loadIndexedStreams() {
  const streams = new Map();
  const addLine = (container, level, line) =&gt; {
    const key = &#96;container=&#36;{container},level=&#36;{level}&#96;;
    if (!streams.has(key)) streams.set(key, { labels: { container, level }, lines: [], totalBytes: 0 });
    const s = streams.get(key);
    s.lines.push(line);
    s.totalBytes += Buffer.byteLength(line) + 1;
  };

  // Load real fixture lines from all 4 containers
  for (const file of fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith('-json.log')).sort()) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    const rawLines = fs.readFileSync(path.join(LOG_DIR, file), 'utf8').trim().split('&#92;n');
    for (const raw of rawLines) {
      const env = JSON.parse(raw);
      const text = env.log.replace(/&#92;n&#36;/, '');
      let level = 'unparsed';
      try {
        const obj = JSON.parse(text);
        level = obj.level || 'info';
      } catch {
        level = 'unparsed';
      }
      addLine(container, level, text);
    }
  }

  // Add realistic background noise across other containers so scan cost is visible
  for (let i = 0; i &lt; 400; i++) {
    addLine('nginx', 'info', JSON.stringify({ ts: '2026-12-06T02:40:00.000Z', level: 'info', msg: 'proxy request', route: '/static/app.js', status: 200, ms: 4 }));
    addLine('media_worker', 'error', JSON.stringify({ ts: '2026-12-06T02:40:15.000Z', level: 'error', msg: 'ffmpeg frame drop', jobId: &#96;vid_&#36;{i}&#96;, ms: 420 }));
    addLine('redis', 'error', JSON.stringify({ ts: '2026-12-06T02:40:16.000Z', level: 'error', msg: 'bgsave warning', ms: 12 }));
  }
  return [...streams.values()];
}

// Mini LogQL evaluator supporting:
//   {k="v", ...} [|= "substr"] [| json] [| field="val" | field &gt; num]
function runLogQL(streams, query) {
  const m = query.trim().match(/^&#92;{([^}]*)&#92;}(.*)&#36;/);
  if (!m) throw new Error(&#96;Invalid LogQL selector: &#36;{query}&#96;);
  const selectorPairs = [...m[1].matchAll(/([a-zA-Z0-9_]+)&#92;s*=&#92;s*"([^"]*)"/g)].map((x) =&gt; [x[1], x[2]]);
  const rest = m[2].trim();

  // Step 1: Select streams by indexed labels ONLY
  const selected = streams.filter((s) =&gt;
    selectorPairs.every(([k, v]) =&gt; s.labels[k] === v)
  );
  const streamsScanned = selected.length;
  const bytesScanned = selected.reduce((sum, s) =&gt; sum + s.totalBytes, 0);

  // Step 2: Parse pipeline stages
  const lineFilters = [...rest.matchAll(/&#92;|=&#92;s*"([^"]*)"/g)].map((x) =&gt; x[1]);
  const parseJson = /&#92;|&#92;s*json&#92;b/.test(rest);
  const eqFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*=&#92;s*"([^"]*)"/g)].map((x) =&gt; [x[1], x[2]]);
  const gtFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*&gt;&#92;s*(&#92;d+(?:&#92;.&#92;d+)?)/g)].map((x) =&gt; [x[1], Number(x[2])]);

  // Step 3: Scan bytes inside selected streams
  const matches = [];
  for (const s of selected) {
    for (const line of s.lines) {
      if (!lineFilters.every((sub) =&gt; line.includes(sub))) continue;
      let parsed = null;
      if (parseJson) {
        try { parsed = JSON.parse(line); } catch { continue; }
        if (!eqFilters.every(([k, v]) =&gt; String(parsed[k]) === v)) continue;
        if (!gtFilters.every(([k, num]) =&gt; typeof parsed[k] === 'number' &amp;&amp; parsed[k] &gt; num)) continue;
      }
      matches.push({ labels: s.labels, line, parsed });
    }
  }
  return { streamsScanned, bytesScanned, matches };
}

const streams = loadIndexedStreams();

// TODO (Task 5): Fill in the 4 proper LogQL queries below!
// Rules:
//   - Always pin &#96;container="labflow_backend"&#96; first in your selector.
//   - Do NOT assume &#96;route&#96; or &#96;ms&#96; are indexed labels — extract them with &#96;| json&#96;.
const QUERIES = {
  // Anti-pattern (keep as-is to compare scan cost): missing container pin!
  unpinnedBad: '{level="error"} |= "bookings"',

  // TODO Q1: Pin container="labflow_backend" AND level="error"
  q1_backendErrors: '{level="error"}',

  // TODO Q2: Backend errors whose raw line contains "bookings" (selector first, then |=)
  q2_bookingErrors: '{level="error"}',

  // TODO Q3: All labflow_backend logs for route "/api/v1/bookings" using | json
  q3_bookingRoute: '{container="labflow_backend"}',

  // TODO Q4: Slow labflow_backend requests with numeric ms &gt; 1000 using | json
  q4_slowRequests: '{container="labflow_backend"}',
};

console.log('=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===');
const bad = runLogQL(streams, QUERIES.unpinnedBad);
const q2 = runLogQL(streams, QUERIES.q2_bookingErrors);
const savedPct = ((1 - q2.bytesScanned / bad.bytesScanned) * 100).toFixed(1);
console.log(&#96;UNPINNED : &#36;{QUERIES.unpinnedBad}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{bad.streamsScanned}, bytesScanned=&#36;{bad.bytesScanned} B, matches=&#36;{bad.matches.length}&#96;);
console.log(&#96;PINNED   : &#36;{QUERIES.q2_bookingErrors}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{q2.streamsScanned}, bytesScanned=&#36;{q2.bytesScanned} B, matches=&#36;{q2.matches.length} (-&#36;{savedPct}% bytes scanned)&#96;);

console.log('&#92;n=== 2. Diagnostic Queries on LabFlow ===');
const q1 = runLogQL(streams, QUERIES.q1_backendErrors);
console.log(&#96;Q1 (&#36;{QUERIES.q1_backendErrors}): &#36;{q1.matches.length} matches (streamsScanned=&#36;{q1.streamsScanned})&#96;);

const q3 = runLogQL(streams, QUERIES.q3_bookingRoute);
console.log(&#96;Q3 (&#36;{QUERIES.q3_bookingRoute}): &#36;{q3.matches.length} matches&#96;);

const q4 = runLogQL(streams, QUERIES.q4_slowRequests);
console.log(&#96;Q4 (&#36;{QUERIES.q4_slowRequests}): &#36;{q4.matches.length} matches&#96;);
for (const m of q4.matches) {
  if (m.parsed) {
    console.log(&#96;   - [&#36;{m.parsed.level}] &#36;{m.parsed.route} status=&#36;{m.parsed.status} ms=&#36;{m.parsed.ms} (&#36;{m.parsed.msg})&#96;);
  }
}

// TODO Q5: Run &#96;runLogQL(streams, '{container="labflow_backend", level="error"} | json')&#96; so each match has &#96;m.parsed&#96;,
// then group by &#96;m.parsed.route&#96; (simulating topk(5, sum by (route) (count_over_time(...)))), and compute p99 latency
// from &#96;runLogQL(streams, '{container="labflow_backend"} | json')&#96; (showing how many lines had to be scanned &amp; sorted).
console.log('&#92;n=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===');
console.log('TODO: run runLogQL(streams, &#92;'{container="labflow_backend", level="error"} | json&#92;'), group by m.parsed.route, and compute p99 ms from all backend JSON lines');
EOF

cat &gt; chay/obs-lab-2/khoi-dau/06-compression-retention.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/06-compression-retention.mjs
// Task 6: Measure gzip vs zstd compression on 200,000 realistic LabFlow JSON log lines,
// compute ingestion volume reduction levers (/health + debug + 1% 200 sampling),
// and verify the 4-tier retention plan + [sinks.r2_archive] in vector.toml.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, 'configs', 'vector.toml');
const PLAN_PATH = path.join(__dirname, 'ke-hoach-luu-tru.md');

const ROUTES = ['/api/v1/bookings', '/api/v1/rooms', '/api/v1/equipment', '/api/v1/auth/me', '/api/v1/notes'];
const CODES = [200, 200, 200, 200, 200, 200, 200, 200, 201, 400, 404, 500, 503];
const N = 200_000;

function generateCorpus(count) {
  const lines = new Array(count);
  const baseMs = Date.UTC(2026, 11, 6, 2, 0, 0);
  for (let i = 0; i &lt; count; i++) {
    const status = CODES[i % CODES.length];
    lines[i] = JSON.stringify({
      ts: new Date(baseMs + i * 5).toISOString(),
      level: status &gt;= 500 ? 'error' : 'info',
      msg: 'request completed',
      method: i % 7 === 0 ? 'POST' : 'GET',
      route: ROUTES[i % ROUTES.length],
      status,
      ms: 8 + ((i * 37) % 400),
      userId: 'u_' + ((i * 2654435761) % 10000).toString(16).padStart(4, '0'),
    });
  }
  return Buffer.from(lines.join('&#92;n') + '&#92;n');
}

// TODO (Task 6a): Compress &#96;rawBuf&#96; with &#96;zlib.gzipSync(rawBuf, { level: 6 })&#96;
// and &#96;zlib.zstdCompressSync(rawBuf)&#96; (if available on your Node version).
function measureCompression(rawBuf) {
  // BROKEN starter: does not compress at all!
  return {
    rawBytes: rawBuf.length,
    gzipBytes: rawBuf.length,
    zstdBytes: rawBuf.length,
    gzipRatio: 1.0,
    zstdRatio: 1.0,
  };
}

// TODO (Task 6b): Compute ingestion volume reduction on a realistic traffic stream:
//   - 100,000 lines representing mixed LabFlow traffic:
//       * 15% debug lines (left on by accident)
//       * 15% /health 200 OK probe lines (2,880/day/container x 5 containers = 14,400+ noise)
//       * 65% routine 200/201 business requests
//       *  5% error/warn/slow (&gt;1000ms) lines (MUST KEEP 100%!)
//   - Optimization levers:
//       1. Drop all &#96;debug&#96; in production
//       2. Drop successful &#96;/health&#96; probes (status === 200)
//       3. Keep 100% of &#96;error&#96;, &#96;warn&#96;, or slow (&#96;ms &gt; 1000&#96;) lines
//       4. Sample 1% of routine 200/201 requests: increment &#96;routine200Index&#96; on each routine 200/201 line
//          and keep it when &#96;routine200Index % 100 === 0&#96; (do NOT use &#96;i % 100 === 0&#96;, which collides with &#96;debug&#96;!)
function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    // BROKEN starter: ingests 100% of lines without filtering or sampling!
    void isDebug;
    void isHealthOk;
    void routine200Index;
    kept++;
    if (isCritical) errorsKept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}

function auditR2Sink(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, '');
  const hasBlock = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean);
  const hasS3 = /type&#92;s*=&#92;s*["']aws_s3["']/.test(clean);
  const hasRegion = /region&#92;s*=&#92;s*["']auto["']/.test(clean);
  const hasPrefix = /key_prefix&#92;s*=&#92;s*["']logs&#92;/%Y&#92;/%m&#92;/%d&#92;/["']/.test(clean);
  const hasGzip = /compression&#92;s*=&#92;s*["']gzip["']/.test(clean);
  return {
    hasBlock,
    hasS3,
    hasRegion,
    hasPrefix,
    hasGzip,
    ok: hasBlock &amp;&amp; hasS3 &amp;&amp; hasRegion &amp;&amp; hasPrefix &amp;&amp; hasGzip,
  };
}

function auditRetentionPlan(planPath) {
  if (!fs.existsSync(planPath)) return { exists: false, fourTiers: false, noTodo: false, ok: false };
  const text = fs.readFileSync(planPath, 'utf8');
  const dataRows = text.split('&#92;n').filter((l) =&gt; l.trim().startsWith('|') &amp;&amp; !/^&#92;|&#92;s*-+/.test(l.trim())).slice(1);
  const fourTiers = dataRows.length &gt;= 4;
  const noTodo = !/&#92;bTODO&#92;b/i.test(text);
  return { exists: true, fourTiers, noTodo, ok: fourTiers &amp;&amp; noTodo };
}

const rawBuf = generateCorpus(N);
const bytesPerLine = rawBuf.length / N;
const comp = measureCompression(rawBuf);
const MB = 1024 ** 2;
const GB = 1024 ** 3;

console.log('=== 1. Structured Log Compression (N = 200,000 JSON lines) ===');
console.log(&#96;Raw size        : &#36;{(comp.rawBytes / MB).toFixed(2)} MB (&#36;{bytesPerLine.toFixed(0)} B/line)&#96;);
console.log(&#96;gzip -6         : &#36;{(comp.gzipBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.gzipRatio.toFixed(1)}x smaller&#96;);
if (comp.zstdBytes !== null) {
  console.log(&#96;zstd (default)  : &#36;{(comp.zstdBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.zstdRatio.toFixed(1)}x smaller&#96;);
} else {
  console.log('zstd (default)  : N/A (requires Node 22.15+ / 23.8+)');
}

// 30-day projection at 50 rps x 5 lines/req
const lines30d = 50 * 5 * 86_400 * 30;
const raw30dGb = (lines30d * bytesPerLine) / GB;
const gzip30dGb = raw30dGb / comp.gzipRatio;
const zstd30dGb = comp.zstdRatio ? raw30dGb / comp.zstdRatio : null;
console.log('&#92;n=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===');
console.log(&#96;Raw (local disk): &#36;{raw30dGb.toFixed(1)} GB&#96;);
console.log(&#96;gzip -6 (Loki)  : &#36;{gzip30dGb.toFixed(1)} GB&#96;);
if (zstd30dGb !== null) {
  console.log(&#96;zstd            : &#36;{zstd30dGb.toFixed(1)} GB&#96;);
}

const healthNoisePerDay = (86_400 / 30) * 5; // 5 containers polled every 30s
const lev = simulateVolumeLevers();
const cutPct = ((1 - lev.kept / lev.totalLines) * 100).toFixed(1);
console.log('&#92;n=== 3. Ingestion Volume Levers (Real Cost Driver) ===');
console.log(&#96;/health 30s probes (5 svcs): &#36;{healthNoisePerDay.toLocaleString('en-US')} noise lines/day&#96;);
console.log(&#96;Ingested lines             : &#36;{lev.kept.toLocaleString('en-US')} / &#36;{lev.totalLines.toLocaleString('en-US')} (-&#36;{cutPct}% volume)&#96;);
console.log(&#96;Critical errors preserved  : &#36;{lev.errorsKept} / &#36;{lev.errorsTotal} (100% required)&#96;);

const r2 = auditR2Sink(fs.readFileSync(VECTOR_PATH, 'utf8'));
const plan = auditRetentionPlan(PLAN_PATH);
console.log('&#92;n=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===');
console.log(&#96;R2 sink config  : block=&#36;{r2.hasBlock}, aws_s3=&#36;{r2.hasS3}, regionAuto=&#36;{r2.hasRegion}, dailyPrefix=&#36;{r2.hasPrefix}, gzip=&#36;{r2.hasGzip}&#96;);
console.log(&#96;Retention plan  : exists=&#36;{plan.exists}, fourTiers=&#36;{plan.fourTiers}, noTodo=&#36;{plan.noTodo}&#96;);
const pass = comp.gzipRatio &gt;= 8 &amp;&amp; lev.kept / lev.totalLines &lt;= 0.1 &amp;&amp; lev.errorsKept === lev.errorsTotal &amp;&amp; r2.ok &amp;&amp; plan.ok;
console.log(&#96;RETENTION AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/daemon.json &lt;&lt;'EOF'
{}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/docker-compose.yml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# BROKEN: none of the 5 LabFlow services have a logging: block!
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    depends_on:
      - labflow_backend

  labflow_backend:
    image: ghcr.io/labflow/backend:latest
    environment:
      - NODE_ENV=production

  postgres:
    image: postgres:17-alpine
    environment:
      - POSTGRES_DB=labflow

  redis:
    image: redis:7-alpine

  media_worker:
    image: ghcr.io/labflow/media-worker:latest
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/promtail.yml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage's expressions.
# BROKEN: promotes high-cardinality fields (msg, route, userId) to Loki labels!
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      msg:
      route:
      userId:
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/vector.toml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/vector.toml
# BROKEN:
#   1. include_images filters ONLY labflow_backend -&gt; blind spot for nginx, postgres, media_worker!
#   2. parse_json!(.message) with ! silently drops non-JSON lines (startup banners, crash stack traces, nginx/postgres logs)
#   3. Missing [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2

[sources.docker]
type = "docker_logs"
include_images = ["labflow_backend"]

[transforms.parse]
type = "remap"
inputs = ["docker"]
source = '''
  . = parse_json!(.message)
'''

[sinks.loki]
type = "loki"
inputs = ["parse"]
endpoint = "http://loki:3100"
encoding.codec = "json"
labels.container = "{{ container_name }}"
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/labflow_backend-json.log &lt;&lt;'EOF'
{"log":"LabFlow API v2.4 listening on port 3000&#92;n","stream":"stdout","time":"2026-12-06T02:39:50.101234567Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:00.000Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/health&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":2}&#92;n","stream":"stdout","time":"2026-12-06T02:40:00.002100000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:02.110Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":34,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:02.112450000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:04.220Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"booking created&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":145,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:04.223890000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:06.500Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"booking created&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":1380,&#92;"userId&#92;":&#92;"u_205&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:06.504120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:08.700Z&#92;",&#92;"level&#92;":&#92;"warn&#92;",&#92;"msg&#92;":&#92;"cache fallback to database&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":620,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:08.705910000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:11.415Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"database query failed&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":503,&#92;"ms&#92;":3012,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:11.419300000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:14.800Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"database query failed&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":503,&#92;"ms&#92;":3045,&#92;"userId&#92;":&#92;"u_309&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:14.805120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:18.120Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"equipment lock timeout&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/equipment/borrow&#92;",&#92;"status&#92;":500,&#92;"ms&#92;":1540,&#92;"userId&#92;":&#92;"u_411&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:18.126400000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:30.000Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/health&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":3}&#92;n","stream":"stdout","time":"2026-12-06T02:40:30.003200000Z"}
{"log":"Prisma schema loaded from prisma/schema.prisma&#92;n","stream":"stderr","time":"2026-12-06T02:40:31.010000000Z"}
{"log":"TypeError: Cannot read properties of undefined (reading 'roomId') at createBooking (/app/src/routes/bookings.js:84:19)&#92;n","stream":"stderr","time":"2026-12-06T02:40:35.220987654Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/media_worker-json.log &lt;&lt;'EOF'
{"log":"frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2kbits/s&#92;n","stream":"stderr","time":"2026-12-06T02:40:05.001000000Z"}
{"log":"frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2kbits/s&#92;n","stream":"stderr","time":"2026-12-06T02:40:09.001000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:09.120Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"video encoded&#92;",&#92;"jobId&#92;":&#92;"vid_88&#92;",&#92;"ms&#92;":8120}&#92;n","stream":"stdout","time":"2026-12-06T02:40:09.122000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:25.400Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"worker memory near limit&#92;",&#92;"jobId&#92;":&#92;"vid_89&#92;",&#92;"rssMb&#92;":512,&#92;"ms&#92;":1240}&#92;n","stream":"stderr","time":"2026-12-06T02:40:25.402000000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/nginx-json.log &lt;&lt;'EOF'
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:02.115Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"proxy request&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":36}&#92;n","stream":"stdout","time":"2026-12-06T02:40:02.116000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:04.225Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"proxy request&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":148}&#92;n","stream":"stdout","time":"2026-12-06T02:40:04.226000000Z"}
{"log":"2026/12/06 02:40:20 [error] 19#19: *412 upstream prematurely closed connection while reading response header from upstream, request: &#92;"POST /api/v1/bookings HTTP/1.1&#92;"&#92;n","stream":"stderr","time":"2026-12-06T02:40:20.004120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:20.005Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"upstream bad gateway&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":502,&#92;"ms&#92;":1002}&#92;n","stream":"stdout","time":"2026-12-06T02:40:20.006120000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/postgres-json.log &lt;&lt;'EOF'
{"log":"2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time&#92;n","stream":"stderr","time":"2026-12-06T02:40:01.006000000Z"}
{"log":"2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement: SELECT * FROM bookings WHERE room_id = 'lab_301' FOR UPDATE&#92;n","stream":"stderr","time":"2026-12-06T02:40:11.413000000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md &lt;&lt;'EOF'
# Kế hoạch lưu trữ log 4 bậc — LabFlow

| Bậc | Nơi lưu | Thời hạn | Số GB ước tính (50 rps × 5 dòng/req) | Một câu lý do |
|---|---|---|---|---|
| Bậc 1 (Nóng / Đệm tại chỗ) | Docker &#96;json-file&#96; (&#96;20m × 2&#96;, &#96;compress: true&#96;) | 0–1 giờ | Tối đa 0,20 GB (200 MB trần cứng cho 5 container) | Làm đường lùi &#96;docker logs&#96; tức thì khi chính trình thu Vector đang khởi động lại hoặc gặp sự cố, không để log ăn ổ đĩa PostgreSQL. |
| Bậc 2 (Ấm / Truy vấn nhanh) | TODO (Loki) | TODO (0–14 ngày) | TODO (tính từ kết quả nén gzip 30 ngày) | TODO |
| Bậc 3 (Lạnh / Lưu đối tượng) | TODO (Cloudflare R2) | TODO (14–90 ngày) | TODO (tính theo tháng/90 ngày) | TODO |
| Bậc 4 (Xoá có chủ đích) | TODO (Lifecycle delete) | TODO (&gt; 90 ngày) | 0 GB | TODO |
EOF</code></pre>

<p><strong>Step 1 — Create the workspace, 4 broken config files, and the <code>ke-hoach-luu-tru.md</code> template:</strong> copy and run the command block below in your terminal (bash/zsh; on Windows Git Bash or WSL). The full starter code for each of the 6 <code>.mjs</code> scripts — with exact function signatures, deterministic input generators, and <code>TODO</code> lines — is provided directly inside Tasks 1–6 so you can build and solve one script at a time.</p>
<pre><code class="language-bash">mkdir -p chay/obs-lab-2/khoi-dau/configs chay/obs-lab-2/khoi-dau/docker-logs

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# BROKEN: none of the 5 LabFlow services have a logging: block!
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - &quot;80:80&quot;
    depends_on:
      - labflow_backend

  labflow_backend:
    image: ghcr.io/labflow/backend:latest
    environment:
      - NODE_ENV=production

  postgres:
    image: postgres:17-alpine
    environment:
      - POSTGRES_DB=labflow

  redis:
    image: redis:7-alpine

  media_worker:
    image: ghcr.io/labflow/media-worker:latest
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/daemon.json
{}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/vector.toml
# chay/obs-lab-2/khoi-dau/configs/vector.toml
# BROKEN:
#   1. include_images filters ONLY labflow_backend -&gt; blind spot for nginx, postgres, media_worker!
#   2. parse_json!(.message) with ! silently drops non-JSON lines (startup banners, crash stack traces, nginx/postgres logs)
#   3. Missing [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2

[sources.docker]
type = &quot;docker_logs&quot;
include_images = [&quot;labflow_backend&quot;]

[transforms.parse]
type = &quot;remap&quot;
inputs = [&quot;docker&quot;]
source = &#39;&#39;&#39;
  . = parse_json!(.message)
&#39;&#39;&#39;

[sinks.loki]
type = &quot;loki&quot;
inputs = [&quot;parse&quot;]
endpoint = &quot;http://loki:3100&quot;
encoding.codec = &quot;json&quot;
labels.container = &quot;{{ container_name }}&quot;
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/promtail.yml
# chay/obs-lab-2/khoi-dau/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage&#39;s expressions.
# BROKEN: promotes high-cardinality fields (msg, route, userId) to Loki labels!
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      msg:
      route:
      userId:
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md
# Kế hoạch lưu trữ log 4 bậc — LabFlow

| Bậc | Nơi lưu | Thời hạn | Số GB ước tính (50 rps × 5 dòng/req) | Một câu lý do |
|---|---|---|---|---|
| Bậc 1 (Nóng / Đệm tại chỗ) | Docker &#96;json-file&#96; (&#96;20m × 2&#96;, &#96;compress: true&#96;) | 0–1 giờ | Tối đa 0,20 GB (200 MB trần cứng cho 5 container) | Làm đường lùi &#96;docker logs&#96; tức thì khi chính trình thu Vector đang khởi động lại hoặc gặp sự cố, không để log ăn ổ đĩa PostgreSQL. |
| Bậc 2 (Ấm / Truy vấn nhanh) | TODO (Loki) | TODO (0–14 ngày) | TODO (tính từ kết quả nén gzip 30 ngày) | TODO |
| Bậc 3 (Lạnh / Lưu đối tượng) | TODO (Cloudflare R2) | TODO (14–90 ngày) | TODO (tính theo tháng/90 ngày) | TODO |
| Bậc 4 (Xoá có chủ đích) | TODO (Lifecycle delete) | TODO (&gt; 90 ngày) | 0 GB | TODO |
EOF</code></pre>
<p><strong>Step 2 — Create the 4 sample Docker container log fixtures (12 + 4 + 2 + 4 = 22 lines total):</strong> every output count in Tasks 1, 3, and 5 depends on these exact 22 lines.</p>
<pre><code class="language-bash">cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/labflow_backend-json.log
{&quot;log&quot;:&quot;LabFlow API v2.4 listening on port 3000&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:39:50.101234567Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:00.000Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/health&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:2}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:00.002100000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:02.110Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:34,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:02.112450000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:04.220Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;booking created&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:145,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:04.223890000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:06.500Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;booking created&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:1380,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_205&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:06.504120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:08.700Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;warn&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;cache fallback to database&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:620,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:08.705910000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:11.415Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;database query failed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:503,&#92;&quot;ms&#92;&quot;:3012,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:11.419300000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:14.800Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;database query failed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:503,&#92;&quot;ms&#92;&quot;:3045,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_309&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:14.805120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:18.120Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;equipment lock timeout&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/equipment/borrow&#92;&quot;,&#92;&quot;status&#92;&quot;:500,&#92;&quot;ms&#92;&quot;:1540,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_411&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:18.126400000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:30.000Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/health&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:3}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:30.003200000Z&quot;}
{&quot;log&quot;:&quot;Prisma schema loaded from prisma/schema.prisma&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:31.010000000Z&quot;}
{&quot;log&quot;:&quot;TypeError: Cannot read properties of undefined (reading &#39;roomId&#39;) at createBooking (/app/src/routes/bookings.js:84:19)&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:35.220987654Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/nginx-json.log
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:02.115Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;proxy request&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:36}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:02.116000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:04.225Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;proxy request&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:148}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:04.226000000Z&quot;}
{&quot;log&quot;:&quot;2026/12/06 02:40:20 [error] 19#19: *412 upstream prematurely closed connection while reading response header from upstream, request: &#92;&quot;POST /api/v1/bookings HTTP/1.1&#92;&quot;&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:20.004120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:20.005Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;upstream bad gateway&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:502,&#92;&quot;ms&#92;&quot;:1002}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:20.006120000Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/postgres-json.log
{&quot;log&quot;:&quot;2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:01.006000000Z&quot;}
{&quot;log&quot;:&quot;2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement: SELECT * FROM bookings WHERE room_id = &#39;lab_301&#39; FOR UPDATE&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:11.413000000Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/media_worker-json.log
{&quot;log&quot;:&quot;frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2kbits/s&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:05.001000000Z&quot;}
{&quot;log&quot;:&quot;frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2kbits/s&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:09.001000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:09.120Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;video encoded&#92;&quot;,&#92;&quot;jobId&#92;&quot;:&#92;&quot;vid_88&#92;&quot;,&#92;&quot;ms&#92;&quot;:8120}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:09.122000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:25.400Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;worker memory near limit&#92;&quot;,&#92;&quot;jobId&#92;&quot;:&#92;&quot;vid_89&#92;&quot;,&#92;&quot;rssMb&#92;&quot;:512,&#92;&quot;ms&#92;&quot;:1240}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:25.402000000Z&quot;}
EOF</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">App containers (fd 1/2)</span><span class="lz-v"><code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>redis</code>, <code>media_worker</code> write NDJSON (and occasional non-JSON) to pipes.</span></div>
  <div class="lz-layer"><span class="lz-k">Docker json-file + rotation</span><span class="lz-v">Wraps every line (~1.63× bloat) into <code>&lt;id&gt;-json.log</code> capped by <code>max-size: 20m</code> × <code>max-file: 2</code> + <code>compress: true</code> (Tier 1: 0–1h fallback).</span></div>
  <div class="lz-layer"><span class="lz-k">Vector shipper (Arch A)</span><span class="lz-v">Tails ALL containers from disk using byte-offset checkpoints, safely parses JSON (<code>.unparsed = true</code> fallback), drops noise/samples 200s.</span></div>
  <div class="lz-layer"><span class="lz-k">Loki (Tier 2: 0–14d)</span><span class="lz-v">Indexes ONLY bounded labels (<code>container</code>, <code>level</code> → 20 streams), compresses chunks ~14.2×, answers pinned LogQL queries in ms.</span></div>
  <div class="lz-layer"><span class="lz-k">Cloudflare R2 (Tier 3: 14–90d)</span><span class="lz-v">Stores gzipped daily NDJSON (<code>logs/%Y/%m/%d/</code>) with zero egress fees; lifecycle rule deletes intentionally after 90 days (Tier 4).</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Measure Docker&#39;s json-file envelope bloat and disprove stream==&quot;stderr&quot; alerts</h4>
<p><strong>Why:</strong> Every disk estimate made from your application&#39;s own JSON line size is off by ~62–63% because Docker&#39;s default <code>json-file</code> driver wraps your JSON inside another JSON string and escapes every double quote (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">2.1</a>). Meanwhile, alerting on Docker&#39;s <code>stream</code> field confuses a Linux file descriptor with log severity.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs
// Task 1: Measure Docker json-file envelope bloat, project 6 GB VPS disk exhaustion,
// and prove why alerting on stream === &quot;stderr&quot; causes false alarms.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, &#39;docker-logs&#39;);

const sampleAppLine = JSON.stringify({
  ts: &#39;2026-12-06T02:40:04.220Z&#39;,
  level: &#39;info&#39;,
  msg: &#39;booking created&#39;,
  method: &#39;POST&#39;,
  route: &#39;/api/v1/bookings&#39;,
  status: 201,
  ms: 145,
  userId: &#39;u_102&#39;,
});

// TODO (Task 1a): Wrap sampleAppLine in Docker&#39;s json-file envelope:
//   { log: sampleAppLine + &#39;&#92;n&#39;, stream: &#39;stdout&#39;, time: &#39;2026-12-06T02:40:04.223890000Z&#39; }
// Compute rawBytes (+1 for trailing newline), wrappedBytes (+1 for trailing newline),
// bloatFactor (wrappedBytes / rawBytes), and escapedQuotes (number of &#96;&quot;&#96; in sampleAppLine).
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  // BROKEN starter: ignores Docker json-file envelope completely!
  return {
    rawBytes,
    wrappedBytes: rawBytes,
    bloatFactor: 1.0,
    escapedQuotes: 0,
    wrappedPreview: &#39;(TODO: wrap in Docker json-file envelope)&#39;,
  };
}

const SCENARIOS = [
  [50, 1],
  [50, 5],
  [50, 20],
  [200, 5],
];

// TODO (Task 1b): Audit all 4 files in docker-logs/ and compare:
//   - Naive alert rule: envelope.stream === &#39;stderr&#39;
//   - Proper alert rule: parsed JSON has level === &#39;error&#39;
// Also count:
//   - missedStdoutErrors: JSON lines with level===&#39;error&#39; written to stdout (missed by stderr rule!)
//   - nonErrorStderr: stderr lines that are routine progress/info/warn (FFmpeg, Prisma, Postgres LOG, JSON warn)
function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const lines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      if (env.stream === &#39;stderr&#39;) stderrLines++;
      // BROKEN starter: treats every stderr line as an error and misses stdout JSON errors!
      if (env.stream === &#39;stderr&#39;) {
        realJsonErrors++;
      }
    }
    void container;
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}

const m = measureEnvelope(sampleAppLine);
console.log(&#39;=== 1. Docker json-file Envelope Bloat ===&#39;);
console.log(&#96;App JSON line    : &#36;{m.rawBytes} bytes&#96;);
console.log(&#96;Docker wrapped   : &#36;{m.wrappedBytes} bytes&#96;);
console.log(&#96;Bloat factor     : &#36;{m.bloatFactor.toFixed(2)}x&#96;);
console.log(&#96;Escaped quotes   : &#36;{m.escapedQuotes} (each &quot; becomes &#92;&#92;&quot;, +1 byte)&#96;);

console.log(&#39;&#92;n=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===&#39;);
const GB = 1024 ** 3;
for (const [rps, lpr] of SCENARIOS) {
  const linesPerDay = rps * lpr * 86_400;
  const rawGb = (linesPerDay * m.rawBytes) / GB;
  const wrappedGb = (linesPerDay * m.wrappedBytes) / GB;
  const daysToFill6Gb = 6 / wrappedGb;
  console.log(
    &#96;&#36;{String(rps).padStart(3)} rps x &#36;{String(lpr).padStart(2)} lines/req = &#96; +
    &#96;&#36;{(linesPerDay / 1e6).toFixed(1).padStart(5)}M lines/day | &#96; +
    &#96;raw &#36;{rawGb.toFixed(2).padStart(5)} GB | wrapped &#36;{wrappedGb.toFixed(2).padStart(5)} GB/day | &#96; +
    &#96;6 GB full in &#36;{daysToFill6Gb.toFixed(2)} days&#96;
  );
}

const trap = auditStderrTrap();
console.log(&#39;&#92;n=== 3. Alert Rule Audit: stream==&quot;stderr&quot; vs level==&quot;error&quot; ===&#39;);
console.log(&#96;Total container lines      : &#36;{trap.totalLines}&#96;);
console.log(&#96;Naive stream==&quot;stderr&quot;     : &#36;{trap.stderrLines} alerts (missed &#36;{trap.missedStdoutErrors} JSON error on stdout)&#96;);
console.log(&#96;Proper JSON level==&quot;error&quot; : &#36;{trap.realJsonErrors} alerts&#96;);
console.log(&#96;Routine stderr false alarms: &#36;{trap.nonErrorStderr.length}&#96;);
for (const ex of trap.nonErrorStderr) {
  console.log(&#96;  - [&#36;{ex.container}] &#36;{ex.preview}&#96;);
}</code></pre>
<p><strong>Do this:</strong></p>
<ol>
  <li>First run the broken starter <code>01-envelope-audit.mjs</code> to see how naive sizing underestimates disk usage (1.00× bloat, claiming 6 GB lasts 1.92 days) and treats all 12 <code>stderr</code> lines as alerts.</li>
  <li>Complete the two <code>TODO</code>s in <code>01-envelope-audit.mjs</code>:
    <ul>
      <li>In <code>measureEnvelope(appJsonLine)</code>, wrap <code>appJsonLine</code> in <code>{ log: appJsonLine + &#39;&#92;n&#39;, stream: &#39;stdout&#39;, time: &#39;2026-12-06T02:40:04.223890000Z&#39; }</code>, compute <code>wrappedBytes = Buffer.byteLength(wrappedLine) + 1</code>, <code>bloatFactor = wrappedBytes / rawBytes</code>, and count escaped <code>&quot;</code> quotes.</li>
      <li>In <code>auditStderrTrap()</code>, try <code>JSON.parse</code> on each line&#39;s <code>env.log</code>: count genuine JSON errors (<code>parsed?.level === &#39;error&#39;</code>), count how many of those were on <code>stdout</code> (missed by a <code>stderr</code>-only rule!), and collect routine non-error <code>stderr</code> lines (ignoring plaintext <code>TypeError:</code> and nginx <code>[error]</code> lines so only genuine false alarms like FFmpeg, Prisma, Postgres <code>LOG:</code>, and JSON <code>warn</code> appear).</li>
    </ul>
  </li>
  <li><em>Optional on your own Docker host</em> (not executed on the authoring machine, so no captured <code>.out</code>): inspect a real container&#39;s log file with <code>docker inspect --format &#39;{{.LogPath}}&#39; &lt;container&gt;</code> and <code>sudo tail -n 1 &quot;&#36;(docker inspect --format &#39;{{.LogPath}}&#39; &lt;container&gt;)&quot;</code> to see the exact escaped quotes on disk.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs</code></pre>
<p><strong>Expected output after fixing <code>01-envelope-audit.mjs</code>:</strong></p>
<div class="out">=== 1. Docker json-file Envelope Bloat ===
App JSON line    : 155 bytes
Docker wrapped   : 253 bytes
Bloat factor     : 1.63x
Escaped quotes   : 28 (each &quot; becomes &#92;&quot;, +1 byte)

=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===
 50 rps x  1 lines/req =   4.3M lines/day | raw  0.62 GB | wrapped  1.02 GB/day | 6 GB full in 5.89 days
 50 rps x  5 lines/req =  21.6M lines/day | raw  3.12 GB | wrapped  5.09 GB/day | 6 GB full in 1.18 days
 50 rps x 20 lines/req =  86.4M lines/day | raw 12.47 GB | wrapped 20.36 GB/day | 6 GB full in 0.29 days
200 rps x  5 lines/req =  86.4M lines/day | raw 12.47 GB | wrapped 20.36 GB/day | 6 GB full in 0.29 days

=== 3. Alert Rule Audit: stream==&quot;stderr&quot; vs level==&quot;error&quot; ===
Total container lines      : 22
Naive stream==&quot;stderr&quot;     : 12 alerts (missed 1 JSON error on stdout)
Proper JSON level==&quot;error&quot; : 5 alerts
Routine stderr false alarms: 6
  - [labflow_backend] {&quot;ts&quot;:&quot;2026-12-06T02:40:08.700Z&quot;,&quot;level&quot;:&quot;warn&quot;,&quot;msg&quot;:&quot;cache fallback to
  - [labflow_backend] Prisma schema loaded from prisma/schema.prisma
  - [media_worker] frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2k
  - [media_worker] frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2k
  - [postgres] 2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time
  - [postgres] 2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement:</div>
<p>Look closely at section 3: alerting on <code>stream == &quot;stderr&quot;</code> fails in <em>both</em> directions — it fires <strong>6 false alarms</strong> on healthy FFmpeg encoding progress, Prisma schema loading, Postgres routine logs, and a <code>warn</code> fallback, AND it <strong>misses 1 genuine JSON 502 error</strong> emitted by <code>nginx</code> on <code>stdout</code>! Stay on Docker&#39;s <code>json-file</code> driver (unlike <code>local</code>, every shipper can tail it; unlike <code>syslog</code>, <code>docker logs</code> keeps working at 2 AM), and always alert on your own <code>level</code> field.</p>
<p><strong>Done when:</strong> Your script prints <code>Bloat factor : 1.63x</code> (28 escaped quotes), shows <code>50 rps x 5 lines/req</code> filling a 6 GB disk in <code>1.18 days</code>, and identifies all 6 routine <code>stderr</code> false alarms plus the 1 missed <code>stdout</code> JSON error.</p>

<h4>Task 2 — Fix unbounded Docker rotation configs, prove rotation beats weekly truncate, and catch the open-FD <code>rm</code> trap</h4>
<p><strong>Why:</strong> Docker&#39;s <code>json-file</code> driver has <strong>no size limit by default</strong> (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">2.2</a>). A weekly Sunday cron running <code>truncate -s 0</code> when a file passes 200 MB has three fatal flaws: logs fill the disk in hours (not weeks), five services can each sit at 199 MB (~1 GB slack), and <code>truncate</code> erases the exact crash log you need to debug why it grew.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs
// Task 2: Audit docker-compose.yml &amp; daemon.json rotation ceilings,
// and simulate weekly truncate -s 0 vs continuous max-size + max-file + compress rotation.
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;
import zlib from &#39;node:zlib&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_PATH = path.join(__dirname, &#39;configs&#39;, &#39;docker-compose.yml&#39;);
const DAEMON_PATH = path.join(__dirname, &#39;configs&#39;, &#39;daemon.json&#39;);

function parseSizeMb(val) {
  if (!val) return null;
  const m = String(val).trim().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*([kmg])?$/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = (m[2] || &#39;m&#39;).toLowerCase();
  if (u === &#39;k&#39;) return n / 1024;
  if (u === &#39;g&#39;) return n * 1024;
  return n;
}

function auditComposeAndDaemon() {
  const composeText = fs.readFileSync(COMPOSE_PATH, &#39;utf8&#39;);
  const daemon = JSON.parse(fs.readFileSync(DAEMON_PATH, &#39;utf8&#39;));
  const lines = composeText.split(&#39;&#92;n&#39;);

  const services = [];
  let current = null;
  let inServices = false;
  for (const line of lines) {
    if (/^services:&#92;s*$/.test(line)) { inServices = true; continue; }
    if (!inServices) continue;
    const svcMatch = line.match(/^  ([a-z0-9_]+):&#92;s*$/i);
    if (svcMatch) {
      current = { name: svcMatch[1], driver: null, maxSize: null, maxFile: null, compress: null };
      services.push(current);
      continue;
    }
    if (!current) continue;
    const drv = line.match(/^&#92;s+driver:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (drv) current.driver = drv[1];
    const ms = line.match(/^&#92;s+max-size:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (ms) current.maxSize = ms[1];
    const mf = line.match(/^&#92;s+max-file:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (mf) current.maxFile = Number(mf[1]);
    const cp = line.match(/^&#92;s+compress:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (cp) current.compress = cp[1] === &#39;true&#39;;
  }

  const daemonDriver = daemon[&#39;log-driver&#39;] || null;
  const daemonOpts = daemon[&#39;log-opts&#39;] || {};
  const daemonMaxSize = daemonOpts[&#39;max-size&#39;] || null;
  const daemonMaxFile = daemonOpts[&#39;max-file&#39;] ? Number(daemonOpts[&#39;max-file&#39;]) : null;
  const daemonCompress = daemonOpts[&#39;compress&#39;] === &#39;true&#39; || daemonOpts[&#39;compress&#39;] === true;

  let bounded = 0;
  let totalWorstCaseMb = 0;
  let unlimited = false;
  for (const s of services) {
    const effSize = parseSizeMb(s.maxSize);
    const effFiles = s.maxFile;
    if (s.driver === &#39;json-file&#39; &amp;&amp; effSize &amp;&amp; effFiles &amp;&amp; s.compress === true) {
      bounded++;
      s.worstCaseMb = effSize * effFiles;
      totalWorstCaseMb += s.worstCaseMb;
    } else {
      s.worstCaseMb = Infinity;
      unlimited = true;
    }
  }

  const daemonOk =
    daemonDriver === &#39;json-file&#39; &amp;&amp;
    parseSizeMb(daemonMaxSize) !== null &amp;&amp;
    Number.isInteger(daemonMaxFile) &amp;&amp; daemonMaxFile &gt;= 2 &amp;&amp;
    daemonCompress === true;

  return {
    services,
    bounded,
    totalWorstCaseMb,
    unlimited,
    daemonOk,
    daemonSummary: { daemonDriver, daemonMaxSize, daemonMaxFile, daemonCompress },
  };
}

// TODO (Task 2): Implement continuous log rotation inside simulateRotation(tmpDir, logLines, maxBytes, maxFiles)
// Rules:
//   - Track &#96;activeSize&#96; and &#96;rotations&#96; starting at 0, and initialize &#96;&#36;{tmpDir}/app.log&#96; empty.
//   - For each line (&#96;chunk = line + &#39;&#92;n&#39;&#96;, &#96;chunkBytes = Buffer.byteLength(chunk)&#96;):
//       1. Rotate BEFORE appending whenever &#96;activeSize + chunkBytes &gt; maxBytes&#96;:
//          - Increment &#96;rotations&#96;.
//          - Delete oldest archive if &#96;app.log.&#36;{maxFiles - 1}.gz&#96; exists.
//          - Shift existing archives down: &#96;app.log.&#36;{i}.gz&#96; -&gt; &#96;app.log.&#36;{i + 1}.gz&#96; (from &#96;maxFiles - 2&#96; down to &#96;1&#96;).
//          - Gzip &#96;app.log&#96; into &#96;app.log.1.gz&#96; using &#96;zlib.gzipSync(buf, { level: 6 })&#96;.
//          - Truncate/reset &#96;app.log&#96; to empty and reset &#96;activeSize = 0&#96;.
//       2. Append &#96;chunk&#96; to &#96;&#36;{tmpDir}/app.log&#96; and add &#96;chunkBytes&#96; to &#96;activeSize&#96;.
//   - Return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations } where keptIncidentMarker checks
//     if &#39;INCIDENT_ROOT_CAUSE_503&#39; still exists in &#96;app.log&#96; or any &#96;.gz&#96; archive.
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  // BROKEN starter: appends everything into one unbounded file (no rotation!)
  const active = path.join(tmpDir, &#39;app.log&#39;);
  fs.writeFileSync(active, logLines.join(&#39;&#92;n&#39;) + &#39;&#92;n&#39;);
  const stat = fs.statSync(active);
  return {
    filesOnDisk: [&#39;app.log&#39;],
    totalBytesOnDisk: stat.size,
    keptIncidentMarker: true,
    rotations: 0,
    maxBytes,
    maxFiles,
  };
}

function simulateWeeklyTruncate(tmpDir, logLines, truncateThresholdBytes) {
  const active = path.join(tmpDir, &#39;weekly.log&#39;);
  let size = 0;
  let truncated = false;
  fs.writeFileSync(active, &#39;&#39;);
  for (const line of logLines) {
    const chunk = line + &#39;&#92;n&#39;;
    fs.appendFileSync(active, chunk);
    size += Buffer.byteLength(chunk);
  }
  const peakBytes = size;
  if (size &gt; truncateThresholdBytes) {
    fs.truncateSync(active, 0);
    truncated = true;
  }
  const afterContent = fs.readFileSync(active, &#39;utf8&#39;);
  return {
    peakBytes,
    afterBytes: fs.statSync(active).size,
    truncated,
    keptIncidentMarker: afterContent.includes(&#39;INCIDENT_ROOT_CAUSE_503&#39;),
  };
}

// 1. Audit config files
const audit = auditComposeAndDaemon();
console.log(&#39;=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===&#39;);
for (const s of audit.services) {
  const cap = Number.isFinite(s.worstCaseMb) ? &#96;&#36;{s.worstCaseMb} MB&#96; : &#39;UNLIMITED&#39;;
  console.log(
    &#96;  &#36;{s.name.padEnd(16)} | driver=&#36;{String(s.driver || &#39;default&#39;).padEnd(9)} | &#96; +
    &#96;max-size=&#36;{String(s.maxSize || &#39;none&#39;).padEnd(4)} | max-file=&#36;{String(s.maxFile || &#39;none&#39;).padEnd(4)} | &#96; +
    &#96;compress=&#36;{String(s.compress ?? &#39;false&#39;).padEnd(5)} | cap=&#36;{cap}&#96;
  );
}
console.log(
  &#96;daemon.json defaults : driver=&#36;{audit.daemonSummary.daemonDriver || &#39;missing&#39;}, &#96; +
  &#96;max-size=&#36;{audit.daemonSummary.daemonMaxSize || &#39;missing&#39;}, &#96; +
  &#96;max-file=&#36;{audit.daemonSummary.daemonMaxFile || &#39;missing&#39;}, &#96; +
  &#96;compress=&#36;{audit.daemonSummary.daemonCompress}&#96;
);
console.log(
  &#96;Worst-case 5 services: &#36;{audit.unlimited ? &#39;UNLIMITED (fills VPS disk!)&#39; : audit.totalWorstCaseMb + &#39; MB hard ceiling&#39;}&#96;
);
const passConfig = !audit.unlimited &amp;&amp; audit.daemonOk;
console.log(&#96;CONFIG AUDIT         : &#36;{passConfig ? &#39;PASS&#39; : &#39;FAIL&#39;} (&#36;{audit.bounded}/&#36;{audit.services.length} services bounded, daemon.json=&#36;{audit.daemonOk ? &#39;OK&#39; : &#39;FAIL&#39;})&#96;);

// 2. Real filesystem simulation (scaled 1000x: 50 KB = 50 MB, 200 KB = 200 MB)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), &#39;labflow-rot-&#39;));
try {
  const logLines = [];
  for (let i = 1; i &lt;= 1800; i++) {
    const marker = i === 1750 ? &#39;INCIDENT_ROOT_CAUSE_503&#39; : &#39;request completed&#39;;
    logLines.push(JSON.stringify({
      ts: &#96;2026-12-06T02:&#36;{String(Math.floor(i / 60)).padStart(2, &#39;0&#39;)}:&#36;{String(i % 60).padStart(2, &#39;0&#39;)}.000Z&#96;,
      level: i === 1750 ? &#39;error&#39; : &#39;info&#39;,
      msg: marker,
      route: &#39;/api/v1/bookings&#39;,
      status: i === 1750 ? 503 : 200,
      ms: 42 + (i % 100),
      seq: i,
    }));
  }

  const weekly = simulateWeeklyTruncate(tmpDir, logLines, 200 * 1024);
  // Simulation uses maxFiles=3 (50 KB x 3) to clearly demonstrate .1.gz -&gt; .2.gz shifting;
  // LabFlow&#39;s real config uses 20m x 2 because Vector ships logs off-host in Task 3.
  const rotated = simulateRotation(tmpDir, logLines, 50 * 1024, 3);

  console.log(&#39;&#92;n=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===&#39;);
  console.log(
    &#96;A. Weekly truncate (&gt;200 KB)  | peak=&#36;{weekly.peakBytes} B | after=&#36;{weekly.afterBytes} B | &#96; +
    &#96;truncated=&#36;{weekly.truncated} | keptIncidentMarker=&#36;{weekly.keptIncidentMarker}&#96;
  );
  console.log(
    &#96;B. Continuous rotation (50KBx3)| rotations=&#36;{rotated.rotations} | files=[&#36;{rotated.filesOnDisk.join(&#39;, &#39;)}] | &#96; +
    &#96;diskNow=&#36;{rotated.totalBytesOnDisk} B | keptIncidentMarker=&#36;{rotated.keptIncidentMarker}&#96;
  );

  // 3. Open-FD unlink trap simulation (why &#96;rm&#96; on a running container log fails while &#96;truncate -s 0&#96; frees space)
  console.log(&#39;&#92;n=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===&#39;);
  const openPath = path.join(tmpDir, &#39;open-container-json.log&#39;);
  const fd = fs.openSync(openPath, &#39;w+&#39;);
  try {
    fs.writeSync(fd, Buffer.alloc(102_400, 65)); // 100 KB held by daemon fd
    fs.unlinkSync(openPath);                     // Simulates &#96;rm -json.log&#96; while daemon keeps fd open
    const afterRmStat = fs.fstatSync(fd);
    console.log(
      &#96;After rm (unlink) on open fd  | pathExists=&#36;{fs.existsSync(openPath)} (du sees 0 B) | &#96; +
      &#96;inodeSize=&#36;{afterRmStat.size} B | nlink=&#36;{afterRmStat.nlink} (df &amp; lsof +L1 still see 100 KB!)&#96;
    );
    fs.ftruncateSync(fd, 0);                     // Simulates &#96;truncate -s 0&#96; keeping fd valid
    const afterTruncStat = fs.fstatSync(fd);
    console.log(
      &#96;After ftruncate(fd, 0)        | inodeSize=&#36;{afterTruncStat.size} B (blocks freed immediately while fd stays valid)&#96;
    );
  } finally {
    fs.closeSync(fd);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>
<p><strong>Do this:</strong></p>
<ol>
  <li>Run the starter auditor first to observe the broken state (and section 3&#39;s live POSIX open-fd unlink demonstration):</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs</code></pre>
<p><strong>Broken starter output (before your fix):</strong></p>
<div class="out">=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===
  nginx            | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  labflow_backend  | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  postgres         | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  redis            | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  media_worker     | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
daemon.json defaults : driver=missing, max-size=missing, max-file=missing, compress=false
Worst-case 5 services: UNLIMITED (fills VPS disk!)
CONFIG AUDIT         : FAIL (0/5 services bounded, daemon.json=FAIL)

=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===
A. Weekly truncate (&gt;200 KB)  | peak=240856 B | after=0 B | truncated=true | keptIncidentMarker=false
B. Continuous rotation (50KBx3)| rotations=0 | files=[app.log] | diskNow=240856 B | keptIncidentMarker=true

=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
After ftruncate(fd, 0)        | inodeSize=0 B (blocks freed immediately while fd stays valid)</div>
<ol start="2">
  <li>Edit <code>configs/docker-compose.yml</code> to add a <code>logging:</code> block on every one of the 5 services with <code>driver: json-file</code>, <code>max-size: &quot;20m&quot;</code>, <code>max-file: &quot;2&quot;</code>, <code>compress: &quot;true&quot;</code> (because LabFlow is adding a shipper in Task 3, 40 MB per container = <strong>200 MB hard ceiling</strong> across 5 services is plenty as a local fallback; without a shipper, even <code>50m × 3 = 150 MB</code> only buys ~43 minutes at 5 GB/day).</li>
  <li>Edit <code>configs/daemon.json</code> to set matching daemon-wide defaults (<code>log-driver</code> + <code>log-opts</code>) so ad-hoc containers outside Compose inherit the ceiling too.</li>
  <li>Implement <code>simulateRotation(tmpDir, logLines, maxBytes, maxFiles)</code> in <code>02-audit-rotation.mjs</code>: rotate <em>before</em> appending whenever <code>activeSize + chunkBytes &gt; maxBytes</code> — increment <code>rotations</code>, delete the oldest archive (<code>app.log.&#36;{maxFiles - 1}.gz</code>), shift existing archives downward (<code>.1.gz → .2.gz</code>), gzip <code>app.log</code> to <code>app.log.1.gz</code> with <code>zlib.gzipSync(buf, { level: 6 })</code>, reset <code>app.log</code>, and return <code>{ filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations }</code>. <em>(Note: the simulation intentionally uses <code>maxFiles = 3</code> at <code>50 KB</code> so you can clearly observe the <code>.1.gz → .2.gz</code> shift and oldest-archive deletion across <code>[app.log, app.log.1.gz, app.log.2.gz]</code>; LabFlow&#39;s real config uses <code>max-size: &quot;20m&quot;</code>, <code>max-file: &quot;2&quot;</code> because Vector ships logs off-host in Task 3.)</em></li>
  <li><strong>Catch two production traps (<code>LogConfig</code> not retroactive + <code>rm</code> on an open fd):</strong> inspect section 3 of the output below to see why <code>unlink</code> (<code>rm</code>) leaves <code>pathExists=false</code> (what <code>du</code> reports) while the open file descriptor still holds <code>102400 B</code> with <code>nlink=0</code> (what <code>df</code> and <code>lsof +L1 | grep deleted</code> report), whereas <code>ftruncate(fd, 0)</code> frees disk blocks immediately. On a real Docker host, always verify container recreation with <code>docker inspect</code> and check for unlinked open logs with <code>lsof</code>:</li>
</ol>
<pre><code class="language-text"># 1. After editing daemon.json or compose and running ONLY &#96;docker compose restart&#96; (BUG: not retroactive!)
$ docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; labflow_backend
{json-file map[]}

# 2. Recreate the container so it inherits the new rotation ceiling
$ docker compose up -d labflow_backend
$ docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; labflow_backend
{json-file map[compress:true max-file:2 max-size:20m]}

# 3. Catch a deleted-but-open log file when &#96;df -h&#96; says 100% full but &#96;du -sh&#96; says space is gone
$ sudo lsof +L1 | grep deleted
dockerd   842 root   27w   REG  253,1 4294967296   0 /var/lib/docker/containers/a1b2...-json.log (deleted)</code></pre>
<p><strong>Expected output after fixing configs and <code>simulateRotation()</code>:</strong></p>
<div class="out">=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===
  nginx            | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  labflow_backend  | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  postgres         | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  redis            | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  media_worker     | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
daemon.json defaults : driver=json-file, max-size=20m, max-file=2, compress=true
Worst-case 5 services: 200 MB hard ceiling
CONFIG AUDIT         : PASS (5/5 services bounded, daemon.json=OK)

=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===
A. Weekly truncate (&gt;200 KB)  | peak=240856 B | after=0 B | truncated=true | keptIncidentMarker=false
B. Continuous rotation (50KBx3)| rotations=4 | files=[app.log, app.log.1.gz, app.log.2.gz] | diskNow=42865 B | keptIncidentMarker=true

=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
After ftruncate(fd, 0)        | inodeSize=0 B (blocks freed immediately while fd stays valid)</div>
<div class="callout warn">
  <p><strong>Remember the two things <code>/etc/docker/daemon.json</code> will NOT do on a real VPS:</strong> (1) It is <strong>not retroactive</strong> — existing containers keep their old <code>LogConfig</code> (<code>{json-file map[]}</code>) even after <code>systemctl restart docker</code> or <code>docker compose restart</code>; you must <strong>recreate</strong> containers with <code>docker compose up -d &lt;service&gt;</code> and verify via <code>docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; &lt;container&gt;</code>. (2) It does <strong>not shrink</strong> an already 4 GB file — recreating the container is the only safe way to clear it.</p>
</div>
<p><strong>Done when:</strong> <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code> prints a <code>200 MB hard ceiling</code>, section 2 shows Case A losing <code>INCIDENT_ROOT_CAUSE_503</code> (<code>keptIncidentMarker=false</code>) while Case B compresses 240 KB down to ~42.8 KB across <code>[app.log, app.log.1.gz, app.log.2.gz]</code> with <code>keptIncidentMarker=true</code>, and section 3 confirms <code>rm</code> on an open fd leaves <code>inodeSize=102400 B</code> while <code>ftruncate</code> drops it to <code>0 B</code>.</p>

<h4>Task 3 — Repair broken vector.toml and build a checkpointed tail-file shipper</h4>
<p><strong>Why:</strong> Even perfect rotation cannot give you both a small local disk cap and a week of searchable history across 5 services — and recreating a container during a deploy-to-fix erases its old <code>-json.log</code> file. That is why Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">2.3</a> uses Architecture A (tail-file shipper like Vector, keeping backpressure on the OS disk instead of in your Node heap). Yet two tiny bugs in <code>vector.toml</code> — <code>include_images</code> and the <code>!</code> on <code>parse_json!</code> — silently blind your pipeline right when an outage strikes.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs
// Task 3: Parse vector.toml, tail Docker json-file logs with disk checkpointing,
// handle non-JSON lines safely (without parse_json! dropping them), and prove
// crash recovery + at-least-once delivery.
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, &#39;configs&#39;, &#39;vector.toml&#39;);
const SRC_LOGS_DIR = path.join(__dirname, &#39;docker-logs&#39;);

function parseVectorConfig(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, &#39;&#39;);
  const includeMatch = clean.match(/include_images&#92;s*=&#92;s*&#92;[([^&#92;]]*)&#92;]/);
  const includeImages = includeMatch
    ? [...includeMatch[1].matchAll(/[&quot;&#39;]([^&quot;&#39;]+)[&quot;&#39;]/g)].map((m) =&gt; m[1])
    : null;
  const usesFatalParse = /parse_json!&#92;s*&#92;(/.test(clean);
  const usesSafeParse = /parse_json&#92;s*&#92;(/.test(clean) &amp;&amp; /&#92;.unparsed&#92;s*=&#92;s*true/.test(clean);
  const hasR2Sink = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean) &amp;&amp; /type&#92;s*=&#92;s*[&quot;&#39;]aws_s3[&quot;&#39;]/.test(clean);
  return { includeImages, usesFatalParse, usesSafeParse, hasR2Sink };
}

// TODO (Task 3): Implement disk checkpoint load/save so the shipper remembers exact byte offsets
// per container log file across restarts.
function loadCheckpoint(checkpointPath) {
  void checkpointPath;
  return {}; // BROKEN starter: never loads saved offsets!
}

function saveCheckpoint(checkpointPath, offsets) {
  void checkpointPath;
  void offsets;
  // BROKEN starter: never persists offsets to disk!
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const fullPath = path.join(logsDir, file);
    const buf = fs.readFileSync(fullPath);
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const newChunk = buf.subarray(startOffset).toString(&#39;utf8&#39;);
    const lines = newChunk.split(&#39;&#92;n&#39;).filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n$/, &#39;&#39;);
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) {
          // Simulates Vector&#39;s &#96;parse_json!(.message)&#96; aborting/dropping non-JSON events!
          droppedNonJson++;
        } else {
          // Safe VRL fallback: keep raw message and flag unparsed=true
          shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
        }
      }
    }
    offsets[file] = buf.length;
  }

  if (!simulateCrashBeforeSave) {
    saveCheckpoint(checkpointPath, offsets);
  }
  return { shipped, droppedNonJson, skippedContainers, offsets };
}

const cfg = parseVectorConfig(fs.readFileSync(VECTOR_PATH, &#39;utf8&#39;));
console.log(&#39;=== 1. vector.toml Config Inspection ===&#39;);
console.log(&#96;include_images filter : &#36;{cfg.includeImages ? JSON.stringify(cfg.includeImages) + &#39; (BLIND SPOT!)&#39; : &#39;none (collects ALL containers)&#39;}&#96;);
console.log(&#96;VRL JSON parser       : &#36;{cfg.usesFatalParse ? &#39;parse_json! (UNSAFE - drops non-JSON!)&#39; : cfg.usesSafeParse ? &#39;parse_json + .unparsed=true (SAFE)&#39; : &#39;unknown&#39;}&#96;);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), &#39;labflow-ship-&#39;));
try {
  const logsCopy = path.join(tmpDir, &#39;logs&#39;);
  fs.mkdirSync(logsCopy);
  for (const f of fs.readdirSync(SRC_LOGS_DIR)) {
    fs.copyFileSync(path.join(SRC_LOGS_DIR, f), path.join(logsCopy, f));
  }
  const cpPath = path.join(tmpDir, &#39;checkpoint.json&#39;);

  // Phase 1: Initial tail
  const p1 = tailOnce(logsCopy, cpPath, cfg);
  const byContainer1 = {};
  for (const e of p1.shipped) byContainer1[e.container] = (byContainer1[e.container] || 0) + 1;

  console.log(&#39;&#92;n=== 2. Phase 1: Initial Tail ===&#39;);
  console.log(&#96;Shipped events        : &#36;{p1.shipped.length} | byContainer=&#36;{JSON.stringify(byContainer1)}&#96;);
  console.log(&#96;Skipped containers    : &#36;{p1.skippedContainers.length ? p1.skippedContainers.join(&#39;, &#39;) : &#39;none&#39;}&#96;);
  console.log(&#96;Dropped non-JSON      : &#36;{p1.droppedNonJson}&#96;);

  // Phase 2: Shipper stops for 10s while apps keep writing to disk (Architecture A buffer!)
  fs.appendFileSync(
    path.join(logsCopy, &#39;nginx-json.log&#39;),
    JSON.stringify({
      log: JSON.stringify({ ts: &#39;2026-12-06T02:41:02.000Z&#39;, level: &#39;error&#39;, msg: &#39;upstream bad gateway&#39;, method: &#39;POST&#39;, route: &#39;/api/v1/bookings&#39;, status: 502, ms: 1005 }) + &#39;&#92;n&#39;,
      stream: &#39;stdout&#39;,
      time: &#39;2026-12-06T02:41:02.001000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );
  fs.appendFileSync(
    path.join(logsCopy, &#39;labflow_backend-json.log&#39;),
    JSON.stringify({
      log: &#39;RangeError: Pool exhausted at BookingRepo.create (/app/src/repo/booking.js:41:11)&#92;n&#39;,
      stream: &#39;stderr&#39;,
      time: &#39;2026-12-06T02:41:05.002000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );

  // Phase 3: Shipper restarts and resumes from checkpoint.json
  const p3 = tailOnce(logsCopy, cpPath, cfg);
  console.log(&#39;&#92;n=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===&#39;);
  console.log(&#96;New events delivered  : &#36;{p3.shipped.length} (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)&#96;);
  console.log(&#96;Captured nginx 502    : &#36;{p3.shipped.some((e) =&gt; e.container === &#39;nginx&#39; &amp;&amp; e.status === 502)}&#96;);
  console.log(&#96;Captured stack trace  : &#36;{p3.shipped.some((e) =&gt; e.unparsed === true &amp;&amp; String(e.message).includes(&#39;Pool exhausted&#39;))}&#96;);

  // Phase 4: Crash AFTER shipping a line, BEFORE saving checkpoint -&gt; at-least-once duplicate
  fs.appendFileSync(
    path.join(logsCopy, &#39;labflow_backend-json.log&#39;),
    JSON.stringify({
      log: JSON.stringify({ ts: &#39;2026-12-06T02:41:10.000Z&#39;, level: &#39;info&#39;, msg: &#39;booking created&#39;, route: &#39;/api/v1/bookings&#39;, status: 201, ms: 95, userId: &#39;u_777&#39; }) + &#39;&#92;n&#39;,
      stream: &#39;stdout&#39;,
      time: &#39;2026-12-06T02:41:10.001000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );
  const p4a = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: true });
  const p4b = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: false });
  const dupCount = p4a.shipped.filter((e) =&gt; e.userId === &#39;u_777&#39;).length + p4b.shipped.filter((e) =&gt; e.userId === &#39;u_777&#39;).length;
  console.log(&#39;&#92;n=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===&#39;);
  console.log(&#96;Deliveries of u_777   : &#36;{dupCount} (2 = at-least-once duplicate after retry)&#96;);

  const pass = !cfg.includeImages &amp;&amp; !cfg.usesFatalParse &amp;&amp; cfg.usesSafeParse &amp;&amp; p3.shipped.length === 2 &amp;&amp; dupCount === 2;
  console.log(&#96;&#92;nSHIPPER AUDIT         : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;}&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>
<p><strong>Do this:</strong></p>
<ol>
  <li>Run the starter shipper simulation against the broken <code>configs/vector.toml</code> to see the exact incident blind spots:</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs</code></pre>
<p><strong>Broken starter output (before your fix):</strong></p>
<div class="out">=== 1. vector.toml Config Inspection ===
include_images filter : [&quot;labflow_backend&quot;] (BLIND SPOT!)
VRL JSON parser       : parse_json! (UNSAFE - drops non-JSON!)

=== 2. Phase 1: Initial Tail ===
Shipped events        : 9 | byContainer={&quot;labflow_backend&quot;:9}
Skipped containers    : media_worker, nginx, postgres
Dropped non-JSON      : 3

=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===
New events delivered  : 9 (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)
Captured nginx 502    : false
Captured stack trace  : false

=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===
Deliveries of u_777   : 2 (2 = at-least-once duplicate after retry)

SHIPPER AUDIT         : FAIL</div>
<ol start="2">
  <li>Fix <code>configs/vector.toml</code>:
    <ul>
      <li>Delete <code>include_images = [&quot;labflow_backend&quot;]</code> so Vector collects <em>every</em> container (<code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>media_worker</code>) — collect everything, filter at query time!</li>
      <li>Replace the throwing <code>parse_json!(.message)</code> transform with the safe non-throwing VRL <code>parse_json</code> pattern that captures any parse error, merges parsed fields into <code>.</code> on success, and sets <code>.unparsed = true</code> on failure so startup banners, Prisma output, Postgres slow queries, and unhandled crash stack traces are never dropped.</li>
      <li>Keep <code>labels.container = &quot;{{ container_name }}&quot;</code> in <code>[sinks.loki]</code> (required by <code>vector validate</code> — Vector rejects a Loki sink without at least one label).</li>
    </ul>
  </li>
  <li>Implement <code>loadCheckpoint(checkpointPath)</code> and atomic <code>saveCheckpoint(checkpointPath, offsets)</code> (write to <code>.tmp</code> then <code>fs.renameSync</code>) in <code>03-shipper-sim.mjs</code>, then re-run.</li>
</ol>
<p><strong>Expected output after fixing <code>vector.toml</code> and checkpointing:</strong></p>
<div class="out">=== 1. vector.toml Config Inspection ===
include_images filter : none (collects ALL containers)
VRL JSON parser       : parse_json + .unparsed=true (SAFE)

=== 2. Phase 1: Initial Tail ===
Shipped events        : 22 | byContainer={&quot;labflow_backend&quot;:12,&quot;media_worker&quot;:4,&quot;nginx&quot;:4,&quot;postgres&quot;:2}
Skipped containers    : none
Dropped non-JSON      : 0

=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===
New events delivered  : 2 (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)
Captured nginx 502    : true
Captured stack trace  : true

=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===
Deliveries of u_777   : 2 (2 = at-least-once duplicate after retry)

SHIPPER AUDIT         : PASS</div>
<p>Notice Phase 4: even with a working checkpoint, if Vector crashes <em>after</em> sending <code>u_777</code> to Loki but <em>before</em> saving the new byte offset, restarting delivers <code>u_777</code> a second time. Every real log shipper gives you <strong>at-least-once delivery</strong> — which means log line counts are estimates; exact counters belong to Metrics (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Chapter 4</a>).</p>
<p><strong>Done when:</strong> <code>SHIPPER AUDIT : PASS</code> shows 22 initial events across all 4 containers, <code>Dropped non-JSON : 0</code>, exactly <code>2</code> events resumed after restart (capturing both the <code>nginx</code> 502 and the non-JSON <code>Pool exhausted</code> stack trace), and <code>Deliveries of u_777 : 2</code>.</p>

<h4>Task 4 — Audit Promtail label cardinality and eliminate Loki stream explosion</h4>
<div class="callout warn"><p><strong>Promtail is a legacy tool now.</strong> It reached end of life on 2 March 2026 and its successor is Grafana Alloy. You audit a Promtail file here because thousands of running systems still have one, and the label rule is identical in Alloy (<code>stage.labels</code> inside <code>loki.process</code>). On a new machine install Alloy; for an old file, <code>alloy convert --source-format=promtail</code> translates it.</p></div>
<p><strong>Why:</strong> Loki stays cheap because it indexes <em>only</em> stream labels, never log text (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">2.4</a>). Promoting high-cardinality fields like <code>msg</code>, <code>route</code>, or <code>userId</code> to labels — the exact bug found in <code>cuongthai.com</code>&#39;s <code>LOG_PIPELINE.md</code> — creates a separate stream, index entry, and chunk set for every combination until Loki crashes or rejects writes.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs
// Task 4: Audit Promtail/Loki label cardinality in configs/promtail.yml
// and reproduce the &quot;label added today is NOT retroactive&quot; 30-day query trap.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMTAIL_PATH = path.join(__dirname, &#39;configs&#39;, &#39;promtail.yml&#39;);

// Measured distinct value counts across LabFlow&#39;s 5-container stack (30-day window)
const LABEL_CARDINALITY = {
  container: 5,     // nginx, labflow_backend, postgres, redis, media_worker
  level: 4,         // debug, info, warn, error
  env: 1,           // production
  job: 1,           // docker
  msg: 180,         // grows every time a developer adds a new log call
  route: 45,        // grows with every API endpoint
  userId: 10_000,   // grows with every student/lecturer account
  requestId: 5_000_000,
};

const LOKI_RECOMMENDED_LIMIT = 10_000;
const FORBIDDEN_HIGH_CARD_LABELS = new Set([&#39;msg&#39;, &#39;route&#39;, &#39;userId&#39;, &#39;requestId&#39;]);

function parsePromtailLabels(yamlText) {
  const lines = yamlText.split(&#39;&#92;n&#39;);
  const labels = [];
  let inLabels = false;
  let baseIndent = 0;

  for (const line of lines) {
    if (/^&#92;s*#/.test(line) || !line.trim()) continue;
    const lblHeader = line.match(/^(&#92;s*)-&#92;s*labels:&#92;s*$/);
    if (lblHeader) {
      inLabels = true;
      baseIndent = lblHeader[1].length;
      continue;
    }
    if (inLabels) {
      const indent = line.match(/^(&#92;s*)/)[1].length;
      if (indent &lt;= baseIndent) {
        inLabels = false;
        continue;
      }
      const keyMatch = line.match(/^&#92;s*([a-zA-Z0-9_]+):/);
      if (keyMatch) labels.push(keyMatch[1]);
    }
  }
  return labels;
}

const yamlText = fs.readFileSync(PROMTAIL_PATH, &#39;utf8&#39;);
const labels = parsePromtailLabels(yamlText);

let totalStreams = 1;
const breakdown = [];
const badLabels = [];
for (const lbl of labels) {
  const card = LABEL_CARDINALITY[lbl] ?? 100;
  totalStreams *= card;
  breakdown.push(&#96;&#36;{lbl}(&#36;{card.toLocaleString(&#39;en-US&#39;)})&#96;);
  if (FORBIDDEN_HIGH_CARD_LABELS.has(lbl)) badLabels.push(lbl);
}

console.log(&#39;=== 1. Promtail Label Cardinality Audit ===&#39;);
console.log(&#96;Configured labels       : [&#36;{labels.join(&#39;, &#39;)}]&#96;);
console.log(&#96;Cartesian product       : &#36;{breakdown.join(&#39; x &#39;)} = &#36;{totalStreams.toLocaleString(&#39;en-US&#39;)} streams&#96;);
console.log(&#96;Loki active stream cap  : ~&#36;{LOKI_RECOMMENDED_LIMIT.toLocaleString(&#39;en-US&#39;)} streams/tenant&#96;);
console.log(&#96;High-cardinality traps  : &#36;{badLabels.length ? badLabels.join(&#39;, &#39;) : &#39;none&#39;}&#96;);

const hasContainer = labels.includes(&#39;container&#39;);
const hasLevel = labels.includes(&#39;level&#39;);
const pass = hasContainer &amp;&amp; hasLevel &amp;&amp; badLabels.length === 0 &amp;&amp; totalStreams &lt;= 100;
console.log(&#96;CARDINALITY AUDIT       : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;} (&#36;{totalStreams.toLocaleString(&#39;en-US&#39;)} active streams)&#96;);

// 2. Demonstrate the &quot;label added today is NOT retroactive&quot; trap (Lesson 2.4)
console.log(&#39;&#92;n=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===&#39;);
const chunks = [];
for (let day = 1; day &lt;= 30; day++) {
  // Days 1..23 were ingested with { container: &quot;labflow_backend&quot;, level: &quot;error&quot; }
  // On Day 24, someone added a new label &#96;service: &quot;labflow&quot;&#96; to Promtail
  const chunkLabels = day &lt; 24
    ? { container: &#39;labflow_backend&#39;, level: &#39;error&#39; }
    : { container: &#39;labflow_backend&#39;, level: &#39;error&#39;, service: &#39;labflow&#39; };
  chunks.push({ day, labels: chunkLabels, errorCount: 12 });
}

const byNewLabel = chunks.filter((c) =&gt; c.labels.service === &#39;labflow&#39;);
const byOriginalLabel = chunks.filter((c) =&gt; c.labels.container === &#39;labflow_backend&#39;);
console.log(&#96;Query {service=&quot;labflow&quot;} over 30d           : &#36;{byNewLabel.length}/30 days returned (&#36;{byNewLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- SILENT 23-DAY GAP!&#96;);
console.log(&#96;Query {container=&quot;labflow_backend&quot;} over 30d : &#36;{byOriginalLabel.length}/30 days returned (&#36;{byOriginalLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- COMPLETE HISTORY&#96;);</code></pre>
<p><strong>Do this:</strong></p>
<ol>
  <li>Run <code>04-cardinality-audit.mjs</code> against the broken <code>configs/promtail.yml</code>:</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs</code></pre>
<p><strong>Broken starter output (before your fix):</strong></p>
<div class="out">=== 1. Promtail Label Cardinality Audit ===
Configured labels       : [container, level, msg, route, userId]
Cartesian product       : container(5) x level(4) x msg(180) x route(45) x userId(10,000) = 1,620,000,000 streams
Loki active stream cap  : ~10,000 streams/tenant
High-cardinality traps  : msg, route, userId
CARDINALITY AUDIT       : FAIL (1,620,000,000 active streams)

=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===
Query {service=&quot;labflow&quot;} over 30d           : 7/30 days returned (84 errors) &lt;- SILENT 23-DAY GAP!
Query {container=&quot;labflow_backend&quot;} over 30d : 30/30 days returned (360 errors) &lt;- COMPLETE HISTORY</div>
<ol start="2">
  <li>Edit <code>configs/promtail.yml</code> so that <code>- labels:</code> keeps ONLY bounded, low-cardinality keys (<code>container:</code> and <code>level:</code>). Keep <code>msg</code>, <code>route</code>, <code>userId</code>, and <code>ms</code> inside the JSON log body where LogQL can extract them at query time using <code>| json</code> for free at ingest. <em>(Note: <code>configs/promtail.yml</code> here is a simplified <code>pipeline_stages</code> extract used for cardinality auditing; in a full production Promtail deployment, the <code>container</code> label comes from <code>docker_sd_configs</code> + <code>relabel_configs</code> via <code>__meta_docker_container_name</code>, not from the <code>json</code> stage&#39;s <code>expressions</code>.)</em></li>
  <li>Re-run <code>04-cardinality-audit.mjs</code> and confirm the active stream count drops from 1.62 billion to <strong>20</strong>.</li>
</ol>
<p><strong>Expected output after fixing <code>promtail.yml</code>:</strong></p>
<div class="out">=== 1. Promtail Label Cardinality Audit ===
Configured labels       : [container, level]
Cartesian product       : container(5) x level(4) = 20 streams
Loki active stream cap  : ~10,000 streams/tenant
High-cardinality traps  : none
CARDINALITY AUDIT       : PASS (20 active streams)</div>
<p>Also note section 2&#39;s lesson: labels are stamped at <em>ingest time</em>, never retroactively. Adding a new label like <code>service=&quot;labflow&quot;</code> on Day 24 and querying it over &quot;last 30 days&quot; silently returns only the last 7 of 30 days with zero warning — making a chart look as if the outage started on Day 24!</p>
<p><strong>Done when:</strong> <code>CARDINALITY AUDIT : PASS (20 active streams)</code> with zero high-cardinality traps.</p>

<h4>Task 5 — Write five LogQL queries and measure pinned vs. unpinned scan cost</h4>
<p><strong>Why:</strong> Every LogQL query does two things in order: (1) pick streams cheaply via indexed labels, then (2) grep/parse the raw bytes inside those streams (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">2.4</a>). A short query that forgets to pin <code>container</code> or <code>job</code> first looks innocent yet scans gigabytes across every service on a shared Loki. Because this lab runs locally without a Loki server, <code>05-logql-lab.mjs</code> simulates Loki&#39;s exact scan cost via <code>streamsScanned</code> and <code>bytesScanned</code>.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/05-logql-lab.mjs
// Task 5: Query LabFlow&#39;s Loki-style indexed log streams using LogQL,
// and compare query scan cost (streams &amp; bytes scanned) for pinned vs unpinned selectors.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, &#39;docker-logs&#39;);

// Build Loki-style stream index keyed strictly by low-cardinality labels: {container, level}
function loadIndexedStreams() {
  const streams = new Map();
  const addLine = (container, level, line) =&gt; {
    const key = &#96;container=&#36;{container},level=&#36;{level}&#96;;
    if (!streams.has(key)) streams.set(key, { labels: { container, level }, lines: [], totalBytes: 0 });
    const s = streams.get(key);
    s.lines.push(line);
    s.totalBytes += Buffer.byteLength(line) + 1;
  };

  // Load real fixture lines from all 4 containers
  for (const file of fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort()) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const rawLines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of rawLines) {
      const env = JSON.parse(raw);
      const text = env.log.replace(/&#92;n$/, &#39;&#39;);
      let level = &#39;unparsed&#39;;
      try {
        const obj = JSON.parse(text);
        level = obj.level || &#39;info&#39;;
      } catch {
        level = &#39;unparsed&#39;;
      }
      addLine(container, level, text);
    }
  }

  // Add realistic background noise across other containers so scan cost is visible
  for (let i = 0; i &lt; 400; i++) {
    addLine(&#39;nginx&#39;, &#39;info&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:00.000Z&#39;, level: &#39;info&#39;, msg: &#39;proxy request&#39;, route: &#39;/static/app.js&#39;, status: 200, ms: 4 }));
    addLine(&#39;media_worker&#39;, &#39;error&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:15.000Z&#39;, level: &#39;error&#39;, msg: &#39;ffmpeg frame drop&#39;, jobId: &#96;vid_&#36;{i}&#96;, ms: 420 }));
    addLine(&#39;redis&#39;, &#39;error&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:16.000Z&#39;, level: &#39;error&#39;, msg: &#39;bgsave warning&#39;, ms: 12 }));
  }
  return [...streams.values()];
}

// Mini LogQL evaluator supporting:
//   {k=&quot;v&quot;, ...} [|= &quot;substr&quot;] [| json] [| field=&quot;val&quot; | field &gt; num]
function runLogQL(streams, query) {
  const m = query.trim().match(/^&#92;{([^}]*)&#92;}(.*)$/);
  if (!m) throw new Error(&#96;Invalid LogQL selector: &#36;{query}&#96;);
  const selectorPairs = [...m[1].matchAll(/([a-zA-Z0-9_]+)&#92;s*=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; [x[1], x[2]]);
  const rest = m[2].trim();

  // Step 1: Select streams by indexed labels ONLY
  const selected = streams.filter((s) =&gt;
    selectorPairs.every(([k, v]) =&gt; s.labels[k] === v)
  );
  const streamsScanned = selected.length;
  const bytesScanned = selected.reduce((sum, s) =&gt; sum + s.totalBytes, 0);

  // Step 2: Parse pipeline stages
  const lineFilters = [...rest.matchAll(/&#92;|=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; x[1]);
  const parseJson = /&#92;|&#92;s*json&#92;b/.test(rest);
  const eqFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; [x[1], x[2]]);
  const gtFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*&gt;&#92;s*(&#92;d+(?:&#92;.&#92;d+)?)/g)].map((x) =&gt; [x[1], Number(x[2])]);

  // Step 3: Scan bytes inside selected streams
  const matches = [];
  for (const s of selected) {
    for (const line of s.lines) {
      if (!lineFilters.every((sub) =&gt; line.includes(sub))) continue;
      let parsed = null;
      if (parseJson) {
        try { parsed = JSON.parse(line); } catch { continue; }
        if (!eqFilters.every(([k, v]) =&gt; String(parsed[k]) === v)) continue;
        if (!gtFilters.every(([k, num]) =&gt; typeof parsed[k] === &#39;number&#39; &amp;&amp; parsed[k] &gt; num)) continue;
      }
      matches.push({ labels: s.labels, line, parsed });
    }
  }
  return { streamsScanned, bytesScanned, matches };
}

const streams = loadIndexedStreams();

// TODO (Task 5): Fill in the 4 proper LogQL queries below!
// Rules:
//   - Always pin &#96;container=&quot;labflow_backend&quot;&#96; first in your selector.
//   - Do NOT assume &#96;route&#96; or &#96;ms&#96; are indexed labels — extract them with &#96;| json&#96;.
const QUERIES = {
  // Anti-pattern (keep as-is to compare scan cost): missing container pin!
  unpinnedBad: &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,

  // TODO Q1: Pin container=&quot;labflow_backend&quot; AND level=&quot;error&quot;
  q1_backendErrors: &#39;{level=&quot;error&quot;}&#39;,

  // TODO Q2: Backend errors whose raw line contains &quot;bookings&quot; (selector first, then |=)
  q2_bookingErrors: &#39;{level=&quot;error&quot;}&#39;,

  // TODO Q3: All labflow_backend logs for route &quot;/api/v1/bookings&quot; using | json
  q3_bookingRoute: &#39;{container=&quot;labflow_backend&quot;}&#39;,

  // TODO Q4: Slow labflow_backend requests with numeric ms &gt; 1000 using | json
  q4_slowRequests: &#39;{container=&quot;labflow_backend&quot;}&#39;,
};

console.log(&#39;=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===&#39;);
const bad = runLogQL(streams, QUERIES.unpinnedBad);
const q2 = runLogQL(streams, QUERIES.q2_bookingErrors);
const savedPct = ((1 - q2.bytesScanned / bad.bytesScanned) * 100).toFixed(1);
console.log(&#96;UNPINNED : &#36;{QUERIES.unpinnedBad}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{bad.streamsScanned}, bytesScanned=&#36;{bad.bytesScanned} B, matches=&#36;{bad.matches.length}&#96;);
console.log(&#96;PINNED   : &#36;{QUERIES.q2_bookingErrors}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{q2.streamsScanned}, bytesScanned=&#36;{q2.bytesScanned} B, matches=&#36;{q2.matches.length} (-&#36;{savedPct}% bytes scanned)&#96;);

console.log(&#39;&#92;n=== 2. Diagnostic Queries on LabFlow ===&#39;);
const q1 = runLogQL(streams, QUERIES.q1_backendErrors);
console.log(&#96;Q1 (&#36;{QUERIES.q1_backendErrors}): &#36;{q1.matches.length} matches (streamsScanned=&#36;{q1.streamsScanned})&#96;);

const q3 = runLogQL(streams, QUERIES.q3_bookingRoute);
console.log(&#96;Q3 (&#36;{QUERIES.q3_bookingRoute}): &#36;{q3.matches.length} matches&#96;);

const q4 = runLogQL(streams, QUERIES.q4_slowRequests);
console.log(&#96;Q4 (&#36;{QUERIES.q4_slowRequests}): &#36;{q4.matches.length} matches&#96;);
for (const m of q4.matches) {
  if (m.parsed) {
    console.log(&#96;   - [&#36;{m.parsed.level}] &#36;{m.parsed.route} status=&#36;{m.parsed.status} ms=&#36;{m.parsed.ms} (&#36;{m.parsed.msg})&#96;);
  }
}

// TODO Q5: Run &#96;runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;)&#96; so each match has &#96;m.parsed&#96;,
// then group by &#96;m.parsed.route&#96; (simulating topk(5, sum by (route) (count_over_time(...)))), and compute p99 latency
// from &#96;runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;)&#96; (showing how many lines had to be scanned &amp; sorted).
console.log(&#39;&#92;n=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===&#39;);
console.log(&#39;TODO: run runLogQL(streams, &#92;&#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#92;&#39;), group by m.parsed.route, and compute p99 ms from all backend JSON lines&#39;);</code></pre>
<p><strong>Do this:</strong> Complete the five queries in <code>chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code> against LabFlow&#39;s indexed stream store:</p>
<ol>
  <li><strong>Q1 (pinned stream selector):</strong> <code>{container=&quot;labflow_backend&quot;, level=&quot;error&quot;}</code></li>
  <li><strong>Q2 (pinned selector + raw line filter):</strong> <code>{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;</code> — compare its <code>streamsScanned</code> and <code>bytesScanned</code> against the unpinned anti-pattern <code>{level=&quot;error&quot;} |= &quot;bookings&quot;</code>.</li>
  <li><strong>Q3 (query-time JSON extraction):</strong> <code>{container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;</code> (proving you do NOT need <code>route</code> as a label!).</li>
  <li><strong>Q4 (numeric field comparison):</strong> <code>{container=&quot;labflow_backend&quot;} | json | ms &gt; 1000</code></li>
  <li><strong>Q5 (aggregations):</strong> Run <code>runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;)</code> so each match has <code>m.parsed</code> populated (<code>q1</code> has no <code>| json</code> stage, so its <code>m.parsed</code> is <code>null</code>), group those matches by <code>m.parsed.route</code> (simulating <code>topk(5, sum by (route) (count_over_time(...)))</code>), and sort all numeric <code>ms</code> values from <code>runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;)</code> to compute <code>p99</code> (simulating <code>quantile_over_time(0.99, ... | unwrap ms)</code>).</li>
  <li><em>Optional on a real Loki / Grafana host — reading query cost before &amp; during execution:</em> always verify your selector pins <code>container</code> or <code>job</code> before clicking Run; in Grafana Explore check the <strong>Query stats</strong> bar (<code>Total bytes processed</code>), or pass <code>--stats</code> to <code>logcli</code>:</li>
</ol>
<pre><code class="language-text"># Compare processed bytes on a real Loki host using logcli --stats (or Grafana Explore -&gt; Query stats)
$ logcli query --stats &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;
# Summary: Total bytes processed: 74 kB   (or tens of GB on a shared production Loki!)

$ logcli query --stats &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;&#39;
# Summary: Total bytes processed: 498 B   (-99.3% bytes processed)</code></pre>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code></pre>
<p><strong>Expected output after completing all 5 queries:</strong></p>
<div class="out">=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===
UNPINNED : {level=&quot;error&quot;} |= &quot;bookings&quot;
           -&gt; streamsScanned=4, bytesScanned=74255 B, matches=3
PINNED   : {container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;
           -&gt; streamsScanned=1, bytesScanned=498 B, matches=2 (-99.3% bytes scanned)

=== 2. Diagnostic Queries on LabFlow ===
Q1 ({container=&quot;labflow_backend&quot;, level=&quot;error&quot;}): 3 matches (streamsScanned=1)
Q3 ({container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;): 4 matches
Q4 ({container=&quot;labflow_backend&quot;} | json | ms &gt; 1000): 4 matches
   - [info] /api/v1/bookings status=201 ms=1380 (booking created)
   - [error] /api/v1/bookings status=503 ms=3012 (database query failed)
   - [error] /api/v1/bookings status=503 ms=3045 (database query failed)
   - [error] /api/v1/equipment/borrow status=500 ms=1540 (equipment lock timeout)

=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===
topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h]))):
   /api/v1/bookings             : 2 errors
   /api/v1/equipment/borrow     : 1 errors
quantile_over_time(0.99, ... | unwrap ms): p99=3045 ms (had to parse &amp; sort 9 lines / 1585 B -&gt; use Ch.4 histograms for dashboards!)</div>
<p>Look at section 1: pinning <code>container=&quot;labflow_backend&quot;</code> cut scanned bytes from <strong>74,255 B down to 498 B (-99.3%)</strong> because Loki skipped the other three <code>level=&quot;error&quot;</code> streams loaded by <code>loadIndexedStreams()</code> — namely <code>media_worker</code> (400 injected background error lines + 1 fixture line), <code>redis</code> (400 injected background error lines), and <code>nginx</code> (1 fixture line; <code>postgres</code>&#39;s two plaintext lines sit in <code>level=&quot;unparsed&quot;</code>). And notice Q5&#39;s p99 line: computing p99 from logs works in an ad-hoc investigation, but forces Loki to parse and sort <em>every single log line</em> on every dashboard refresh — which is why auto-refreshing latency charts use Prometheus histograms in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Chapter 4</a>.</p>
<p><strong>Done when:</strong> Pinned Q2 scans exactly <code>1</code> stream (<code>498 B</code>, <code>-99.3%</code>), Q1 returns 3 errors, Q3 returns 4 booking events, Q4 prints the 4 slow requests (<code>ms &gt; 1000</code>), and Q5 ranks <code>/api/v1/bookings : 2</code> above <code>/api/v1/equipment/borrow : 1</code> with <code>p99=3045 ms</code>.</p>

<h4>Task 6 — Measure gzip vs. zstd compression, cut ingestion volume, and build LabFlow&#39;s 4-tier retention plan</h4>
<p><strong>Why:</strong> Structured JSON logs compress astonishingly well (~12–15×) because the same field names repeat on every line, yet managed log platforms bill by <strong>GB ingested</strong>, not GB stored (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">2.5</a>). That means the real cost lever is cutting useless volume (<code>debug</code>, <code>/health</code> probe noise, and 99% of routine 200 OKs) while tiering storage by purpose.</p>
<p><strong>Starter script — save as <code>chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/06-compression-retention.mjs
// Task 6: Measure gzip vs zstd compression on 200,000 realistic LabFlow JSON log lines,
// compute ingestion volume reduction levers (/health + debug + 1% 200 sampling),
// and verify the 4-tier retention plan + [sinks.r2_archive] in vector.toml.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import zlib from &#39;node:zlib&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, &#39;configs&#39;, &#39;vector.toml&#39;);
const PLAN_PATH = path.join(__dirname, &#39;ke-hoach-luu-tru.md&#39;);

const ROUTES = [&#39;/api/v1/bookings&#39;, &#39;/api/v1/rooms&#39;, &#39;/api/v1/equipment&#39;, &#39;/api/v1/auth/me&#39;, &#39;/api/v1/notes&#39;];
const CODES = [200, 200, 200, 200, 200, 200, 200, 200, 201, 400, 404, 500, 503];
const N = 200_000;

function generateCorpus(count) {
  const lines = new Array(count);
  const baseMs = Date.UTC(2026, 11, 6, 2, 0, 0);
  for (let i = 0; i &lt; count; i++) {
    const status = CODES[i % CODES.length];
    lines[i] = JSON.stringify({
      ts: new Date(baseMs + i * 5).toISOString(),
      level: status &gt;= 500 ? &#39;error&#39; : &#39;info&#39;,
      msg: &#39;request completed&#39;,
      method: i % 7 === 0 ? &#39;POST&#39; : &#39;GET&#39;,
      route: ROUTES[i % ROUTES.length],
      status,
      ms: 8 + ((i * 37) % 400),
      userId: &#39;u_&#39; + ((i * 2654435761) % 10000).toString(16).padStart(4, &#39;0&#39;),
    });
  }
  return Buffer.from(lines.join(&#39;&#92;n&#39;) + &#39;&#92;n&#39;);
}

// TODO (Task 6a): Compress &#96;rawBuf&#96; with &#96;zlib.gzipSync(rawBuf, { level: 6 })&#96;
// and &#96;zlib.zstdCompressSync(rawBuf)&#96; (if available on your Node version).
function measureCompression(rawBuf) {
  // BROKEN starter: does not compress at all!
  return {
    rawBytes: rawBuf.length,
    gzipBytes: rawBuf.length,
    zstdBytes: rawBuf.length,
    gzipRatio: 1.0,
    zstdRatio: 1.0,
  };
}

// TODO (Task 6b): Compute ingestion volume reduction on a realistic traffic stream:
//   - 100,000 lines representing mixed LabFlow traffic:
//       * 15% debug lines (left on by accident)
//       * 15% /health 200 OK probe lines (2,880/day/container x 5 containers = 14,400+ noise)
//       * 65% routine 200/201 business requests
//       *  5% error/warn/slow (&gt;1000ms) lines (MUST KEEP 100%!)
//   - Optimization levers:
//       1. Drop all &#96;debug&#96; in production
//       2. Drop successful &#96;/health&#96; probes (status === 200)
//       3. Keep 100% of &#96;error&#96;, &#96;warn&#96;, or slow (&#96;ms &gt; 1000&#96;) lines
//       4. Sample 1% of routine 200/201 requests: increment &#96;routine200Index&#96; on each routine 200/201 line
//          and keep it when &#96;routine200Index % 100 === 0&#96; (do NOT use &#96;i % 100 === 0&#96;, which collides with &#96;debug&#96;!)
function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    // BROKEN starter: ingests 100% of lines without filtering or sampling!
    void isDebug;
    void isHealthOk;
    void routine200Index;
    kept++;
    if (isCritical) errorsKept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}

function auditR2Sink(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, &#39;&#39;);
  const hasBlock = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean);
  const hasS3 = /type&#92;s*=&#92;s*[&quot;&#39;]aws_s3[&quot;&#39;]/.test(clean);
  const hasRegion = /region&#92;s*=&#92;s*[&quot;&#39;]auto[&quot;&#39;]/.test(clean);
  const hasPrefix = /key_prefix&#92;s*=&#92;s*[&quot;&#39;]logs&#92;/%Y&#92;/%m&#92;/%d&#92;/[&quot;&#39;]/.test(clean);
  const hasGzip = /compression&#92;s*=&#92;s*[&quot;&#39;]gzip[&quot;&#39;]/.test(clean);
  return {
    hasBlock,
    hasS3,
    hasRegion,
    hasPrefix,
    hasGzip,
    ok: hasBlock &amp;&amp; hasS3 &amp;&amp; hasRegion &amp;&amp; hasPrefix &amp;&amp; hasGzip,
  };
}

function auditRetentionPlan(planPath) {
  if (!fs.existsSync(planPath)) return { exists: false, fourTiers: false, noTodo: false, ok: false };
  const text = fs.readFileSync(planPath, &#39;utf8&#39;);
  const dataRows = text.split(&#39;&#92;n&#39;).filter((l) =&gt; l.trim().startsWith(&#39;|&#39;) &amp;&amp; !/^&#92;|&#92;s*-+/.test(l.trim())).slice(1);
  const fourTiers = dataRows.length &gt;= 4;
  const noTodo = !/&#92;bTODO&#92;b/i.test(text);
  return { exists: true, fourTiers, noTodo, ok: fourTiers &amp;&amp; noTodo };
}

const rawBuf = generateCorpus(N);
const bytesPerLine = rawBuf.length / N;
const comp = measureCompression(rawBuf);
const MB = 1024 ** 2;
const GB = 1024 ** 3;

console.log(&#39;=== 1. Structured Log Compression (N = 200,000 JSON lines) ===&#39;);
console.log(&#96;Raw size        : &#36;{(comp.rawBytes / MB).toFixed(2)} MB (&#36;{bytesPerLine.toFixed(0)} B/line)&#96;);
console.log(&#96;gzip -6         : &#36;{(comp.gzipBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.gzipRatio.toFixed(1)}x smaller&#96;);
if (comp.zstdBytes !== null) {
  console.log(&#96;zstd (default)  : &#36;{(comp.zstdBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.zstdRatio.toFixed(1)}x smaller&#96;);
} else {
  console.log(&#39;zstd (default)  : N/A (requires Node 22.15+ / 23.8+)&#39;);
}

// 30-day projection at 50 rps x 5 lines/req
const lines30d = 50 * 5 * 86_400 * 30;
const raw30dGb = (lines30d * bytesPerLine) / GB;
const gzip30dGb = raw30dGb / comp.gzipRatio;
const zstd30dGb = comp.zstdRatio ? raw30dGb / comp.zstdRatio : null;
console.log(&#39;&#92;n=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===&#39;);
console.log(&#96;Raw (local disk): &#36;{raw30dGb.toFixed(1)} GB&#96;);
console.log(&#96;gzip -6 (Loki)  : &#36;{gzip30dGb.toFixed(1)} GB&#96;);
if (zstd30dGb !== null) {
  console.log(&#96;zstd            : &#36;{zstd30dGb.toFixed(1)} GB&#96;);
}

const healthNoisePerDay = (86_400 / 30) * 5; // 5 containers polled every 30s
const lev = simulateVolumeLevers();
const cutPct = ((1 - lev.kept / lev.totalLines) * 100).toFixed(1);
console.log(&#39;&#92;n=== 3. Ingestion Volume Levers (Real Cost Driver) ===&#39;);
console.log(&#96;/health 30s probes (5 svcs): &#36;{healthNoisePerDay.toLocaleString(&#39;en-US&#39;)} noise lines/day&#96;);
console.log(&#96;Ingested lines             : &#36;{lev.kept.toLocaleString(&#39;en-US&#39;)} / &#36;{lev.totalLines.toLocaleString(&#39;en-US&#39;)} (-&#36;{cutPct}% volume)&#96;);
console.log(&#96;Critical errors preserved  : &#36;{lev.errorsKept} / &#36;{lev.errorsTotal} (100% required)&#96;);

const r2 = auditR2Sink(fs.readFileSync(VECTOR_PATH, &#39;utf8&#39;));
const plan = auditRetentionPlan(PLAN_PATH);
console.log(&#39;&#92;n=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===&#39;);
console.log(&#96;R2 sink config  : block=&#36;{r2.hasBlock}, aws_s3=&#36;{r2.hasS3}, regionAuto=&#36;{r2.hasRegion}, dailyPrefix=&#36;{r2.hasPrefix}, gzip=&#36;{r2.hasGzip}&#96;);
console.log(&#96;Retention plan  : exists=&#36;{plan.exists}, fourTiers=&#36;{plan.fourTiers}, noTodo=&#36;{plan.noTodo}&#96;);
const pass = comp.gzipRatio &gt;= 8 &amp;&amp; lev.kept / lev.totalLines &lt;= 0.1 &amp;&amp; lev.errorsKept === lev.errorsTotal &amp;&amp; r2.ok &amp;&amp; plan.ok;
console.log(&#96;RETENTION AUDIT : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;}&#96;);</code></pre>
<p><strong>Do this:</strong></p>
<ol>
  <li>Complete <code>measureCompression(rawBuf)</code> in <code>chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code> using <code>zlib.gzipSync(rawBuf, { level: 6 })</code> and <code>zlib.zstdCompressSync(rawBuf)</code> (guarded with <code>typeof zlib.zstdCompressSync === &#39;function&#39;</code>).</li>
  <li>Complete <code>simulateVolumeLevers()</code> using the deterministic 100,000-line mix already built into the starter (<code>bucket = i % 100</code>: <strong>15% <code>debug</code></strong> = 15,000 lines, <strong>15% <code>/health</code> 200 OK</strong> = 15,000 lines, <strong>65% routine 200/201</strong> = 65,000 lines, and <strong>5% critical error/warn/slow &gt; 1s</strong> = 5,000 lines): drop <code>debug</code> and successful <code>/health</code> probes, keep <strong>100%</strong> of critical lines (5,000 kept), and for each remaining routine 200/201 line increment <code>routine200Index</code> and keep it when <code>routine200Index % 100 === 0</code> (650 kept; do <em>not</em> use <code>i % 100 === 0</code>, which collides with <code>bucket === 0</code> in <code>debug</code>) — yielding <code>5,000 + 650 = 5,650</code> ingested lines (<code>-94.3%</code>, a <code>17.7×</code> reduction!).</li>
  <li>Append a Tier 3 cold-archive sink <code>[sinks.r2_archive]</code> to <code>configs/vector.toml</code> with <code>type = &quot;aws_s3&quot;</code>, <code>region = &quot;auto&quot;</code> (required for Cloudflare R2), <code>endpoint = &quot;https://&lt;account-id&gt;.r2.cloudflarestorage.com&quot;</code>, <code>key_prefix = &quot;logs/%Y/%m/%d/&quot;</code>, <code>compression = &quot;gzip&quot;</code>, <code>encoding.codec = &quot;json&quot;</code>, and <code>batch.max_bytes = 10000000</code>. Supply R2 credentials through environment variables (<code>AWS_ACCESS_KEY_ID</code> / <code>AWS_SECRET_ACCESS_KEY</code>) — <strong>never</strong> hardcode access keys inside <code>vector.toml</code>.</li>
  <li>Complete <code>chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md</code> by filling in Tiers 2, 3, and 4 using the 5-column template below (Tier 1 is pre-filled as an example; remove every <code>TODO</code> so <code>06-compression-retention.mjs</code> validates it):</li>
</ol>
<table>
  <thead>
    <tr><th>Tier</th><th>Storage</th><th>Retention</th><th>Estimated GB (50 rps × 5 lines/req)</th><th>One-sentence justification</th></tr>
  </thead>
  <tbody>
    <tr><td>Tier 1 (Hot / Local buffer)</td><td>Docker <code>json-file</code> (<code>20m × 2</code>, <code>compress: true</code>)</td><td>0–1 hour</td><td>Max 0.20 GB (200 MB hard cap across 5 containers)</td><td>Immediate <code>docker logs</code> fallback while Vector restarts, without ever threatening PostgreSQL&#39;s disk.</td></tr>
    <tr><td>Tier 2 (Warm / Indexed query)</td><td><code>TODO (Loki)</code></td><td><code>TODO (0–14 days)</code></td><td><code>TODO (derive from 30d gzip GB)</code></td><td><code>TODO</code></td></tr>
    <tr><td>Tier 3 (Cold / Object storage)</td><td><code>TODO (Cloudflare R2)</code></td><td><code>TODO (14–90 days)</code></td><td><code>TODO (monthly &amp; 90d GB)</code></td><td><code>TODO</code></td></tr>
    <tr><td>Tier 4 (Intentional delete)</td><td><code>TODO (R2 lifecycle / Loki compactor)</code></td><td><code>TODO (&gt; 90 days)</code></td><td>0 GB</td><td><code>TODO</code></td></tr>
  </tbody>
</table>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — compression sizes are deterministic for the generated corpus; older Node 22 &lt; 22.15 prints <code>N/A</code> for zstd):</p>
<div class="out">=== 1. Structured Log Compression (N = 200,000 JSON lines) ===
Raw size        : 29.73 MB (156 B/line)
gzip -6         : 2.10 MB -&gt; 14.2x smaller
zstd (default)  : 2.01 MB -&gt; 14.8x smaller

=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===
Raw (local disk): 94.1 GB
gzip -6 (Loki)  : 6.6 GB
zstd            : 6.4 GB

=== 3. Ingestion Volume Levers (Real Cost Driver) ===
/health 30s probes (5 svcs): 14,400 noise lines/day
Ingested lines             : 5,650 / 100,000 (-94.3% volume)
Critical errors preserved  : 5000 / 5000 (100% required)

=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===
R2 sink config  : block=true, aws_s3=true, regionAuto=true, dailyPrefix=true, gzip=true
Retention plan  : exists=true, fourTiers=true, noTodo=true
RETENTION AUDIT : PASS</div>
<p>Look at sections 2 and 3 together: compression turns <strong>94.1 GB</strong> of raw local disk into <strong>6.6 GB</strong> in Loki/R2 (~14.2× smaller), and cutting <code>debug</code> + <code>/health</code> probe noise + sampling 1% of routine 200s slashes ingestion volume by <strong>94.3%</strong> (from 100,000 down to 5,650 lines — 17.7× less) without losing a single one of the <strong>5,000 critical errors</strong>!</p>
<p><strong>Done when:</strong> <code>RETENTION AUDIT : PASS</code> prints ~14.2× gzip compression, <code>-94.3% volume</code> with <code>5000 / 5000</code> errors preserved, <code>R2 sink config</code> all <code>true</code> (including <code>regionAuto=true</code>), and <code>Retention plan : exists=true, fourTiers=true, noTodo=true</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>rm</code> on a running container&#39;s <code>-json.log</code> file during a disk-full panic.</strong> The Docker daemon still holds an open file descriptor to that inode, so unlinking the directory entry frees <strong>zero disk blocks</strong>: <code>du</code> claims the file vanished while <code>df</code> stays stuck at 100% full (proven in Task 2 section 3 and confirmable on Linux via <code>lsof +L1 | grep deleted</code>). If you must reclaim space urgently on an unrotated container, <code>truncate -s 0</code> keeps the fd valid and frees blocks immediately; the permanent fix is recreating the container with <code>max-size</code> + <code>max-file</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>docker compose restart</code> applies new <code>daemon.json</code> or <code>logging:</code> limits.</strong> Container log drivers and options are bound at <em>container creation time</em>. Restarting a container keeps its empty <code>LogConfig</code> map (<code>{json-file map[]}</code>) and leaves an existing multi-gigabyte file untouched. Always recreate via <code>docker compose up -d &lt;service&gt;</code> and confirm with <code>docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39;</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — alerting on <code>stream == &quot;stderr&quot;</code> or filtering Vector with <code>include_images</code> + <code>parse_json!</code>.</strong> Healthy tools like FFmpeg, Prisma, and PostgreSQL write normal status output to <code>stderr</code>, while proxies like <code>nginx</code> can write JSON errors to <code>stdout</code>. Likewise, restricting Vector to a single backend image makes your pipeline look 100% healthy while hiding nginx 502s, Postgres slow queries, and worker OOMs — and <code>parse_json!</code> silently deletes every non-JSON stack trace.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating Loki retention as GDPR/privacy deletion or expecting new labels to work retroactively.</strong> Setting 30-day retention makes chunks eligible for compaction — it does not purge a specific user&#39;s data from Loki, R2 daily archives, and Sentry on command (so never log PII in the first place!). And adding a new label in Promtail/Vector only stamps chunks ingested <em>from that day forward</em>; historical queries on the new label silently return only the last 7 of 30 days with no warning.</p></div>
<ul>
  <li><strong>Symptom:</strong> <code>02-audit-rotation.mjs</code> still reports <code>cap=UNLIMITED</code> after editing <code>docker-compose.yml</code>. <strong>Cause:</strong> Indentation mismatch under <code>logging:</code> or missing <code>compress: &quot;true&quot;</code> on one of the 5 services. <strong>Fix:</strong> Put <code>driver: json-file</code> and <code>options:</code> with <code>max-size</code>, <code>max-file</code>, and <code>compress: &quot;true&quot;</code> under all 5 services.</li>
  <li><strong>Symptom:</strong> <code>03-shipper-sim.mjs</code> delivers 22 events in Phase 3 instead of 2. <strong>Cause:</strong> <code>loadCheckpoint()</code> returned <code>{}</code> or <code>saveCheckpoint()</code> never wrote <code>offsets</code> to <code>checkpointPath</code>, so the restarted shipper re-read every file from byte 0. <strong>Fix:</strong> Persist <code>offsets</code> as JSON via temp file + <code>fs.renameSync</code> and read it back on startup.</li>
  <li><strong>Symptom:</strong> <code>06-compression-retention.mjs</code> shows <code>regionAuto=false</code> or <code>noTodo=false</code>. <strong>Cause:</strong> Missing <code>region = &quot;auto&quot;</code> under <code>[sinks.r2_archive]</code> or leftover <code>TODO</code> placeholders in <code>ke-hoach-luu-tru.md</code>. <strong>Fix:</strong> Add <code>region = &quot;auto&quot;</code> to <code>vector.toml</code> and replace all <code>TODO</code> cells in <code>ke-hoach-luu-tru.md</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only when genuinely stuck.</p>
<details><summary>Hint 1 — Direction for envelope bloat, archive shifting, and safe VRL (Tasks 1–3)</summary>
  <p>In Task 1, calling <code>JSON.stringify</code> on the outer Docker object automatically escapes every <code>&quot;</code> inside <code>appJsonLine</code>; count the quotes in the original string with a global regex match. In Task 2, shift rotated archives from <em>highest index down to 1</em> (<code>maxFiles - 2</code> down to <code>1</code>) so you never overwrite <code>app.log.2.gz</code> before moving <code>app.log.1.gz</code> into it. In Task 3, delete the <code>include_images</code> filter completely, and use Vector&#39;s non-throwing <code>parse_json</code> (without the trailing <code>!</code>): inspect the returned <code>err</code>, merge the parsed object into <code>.</code> when <code>err == null</code>, and never drop the event on failure — keep it with <code>.unparsed = true</code>.</p>
</details>
<details><summary>Hint 2 — Atomic checkpointing, Promtail labels, and pinned LogQL (Tasks 3–5)</summary>
  <p>For <code>saveCheckpoint(checkpointPath, offsets)</code>, write to <code>checkpointPath + &#39;.tmp&#39;</code> first and call <code>fs.renameSync(tmpPath, checkpointPath)</code> so a crash mid-write never leaves half-written JSON. In <code>configs/promtail.yml</code>, delete <code>msg:</code>, <code>route:</code>, and <code>userId:</code> under <code>- labels:</code> while leaving <code>container:</code> and <code>level:</code>. In <code>05-logql-lab.mjs</code>, remember the exact LogQL operators: <code>|= &quot;bookings&quot;</code> for raw substring grep, <code>| json | route=&quot;/api/v1/bookings&quot;</code> for extracted string fields, and <code>| json | ms &gt; 1000</code> for numeric comparisons.</p>
</details>
<details><summary>Hint 3 — Compression calls, 1% sampling counter, and Vector R2 sink (Task 6)</summary>
  <p>In <code>measureCompression(rawBuf)</code>, compute <code>const gzipBuf = zlib.gzipSync(rawBuf, { level: 6 });</code> and guard zstd with <code>typeof zlib.zstdCompressSync === &#39;function&#39;</code>. In <code>simulateVolumeLevers()</code>, check the starter&#39;s bucket flags in strict order: <code>if (isDebug) continue;</code> → <code>if (isHealthOk) continue;</code> → <code>if (isCritical) { kept++; errorsKept++; continue; }</code> → increment a separate <code>routine200Index++</code> counter and keep when <code>routine200Index % 100 === 0</code> (keeping all 5,000 critical lines plus 1% of the 65,000 routine 200/201 lines = <code>5,000 + 650 = 5,650</code> lines). Finally append <code>[sinks.r2_archive]</code> to <code>configs/vector.toml</code> with <code>type = &quot;aws_s3&quot;</code>, <code>region = &quot;auto&quot;</code>, <code>key_prefix = &quot;logs/%Y/%m/%d/&quot;</code>, and <code>compression = &quot;gzip&quot;</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Docker envelope bloat, 6 GB VPS projection, and <code>stderr</code> alert trap</td><td>1.5</td><td><code>01-envelope-audit.mjs</code> outputs <code>1.63x</code> (28 quotes), <code>1.18 days</code> at 50 rps × 5 lines, <code>5</code> JSON errors, <code>6</code> routine <code>stderr</code> false alarms, and <code>1</code> missed <code>stdout</code> error</td></tr>
    <tr><td>Task 2: Hard rotation ceilings in Compose + <code>daemon.json</code>, rotation vs. truncate sim &amp; open-fd trap</td><td>2</td><td><code>02-audit-rotation.mjs</code> prints <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code>, <code>200 MB hard ceiling</code>, Case B preserves <code>INCIDENT_ROOT_CAUSE_503</code> in ~42.8 KB, and section 3 reproduces the open-fd <code>rm</code> vs. <code>ftruncate</code> gap</td></tr>
    <tr><td>Task 3: Fixed <code>vector.toml</code> (all containers, safe VRL, Loki labels) + checkpointed tail-file shipper</td><td>2</td><td><code>03-shipper-sim.mjs</code> prints <code>SHIPPER AUDIT : PASS</code>: 22 initial events, 0 dropped non-JSON, 2 resumed events (nginx 502 + stack trace), and <code>Deliveries of u_777 : 2</code></td></tr>
    <tr><td>Task 4: Promtail label cardinality fix &amp; Day-24 non-retroactive label analysis</td><td>1.5</td><td><code>04-cardinality-audit.mjs</code> prints <code>CARDINALITY AUDIT : PASS (20 active streams)</code> with <code>High-cardinality traps : none</code></td></tr>
    <tr><td>Task 5: Five LogQL queries &amp; pinned vs. unpinned scan cost proof</td><td>1.5</td><td><code>05-logql-lab.mjs</code> shows <code>-99.3% bytes scanned</code> (498 B vs 74,255 B), Q1=3, Q3=4, Q4=4 slow lines, Q5 top routes + <code>p99=3045 ms</code></td></tr>
    <tr><td>Task 6: <code>gzip</code>/<code>zstd</code> measurement, ingestion volume levers, R2 sink, and 4-tier plan</td><td>1.5</td><td><code>06-compression-retention.mjs</code> prints <code>RETENTION AUDIT : PASS</code> (~14.2× gzip, <code>-94.3%</code> volume, <code>5000/5000</code> errors kept, R2 sink valid with <code>regionAuto=true</code>, and <code>ke-hoach-luu-tru.md</code> complete)</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Passing score: ≥ 8/10 with <strong>0 unbounded containers</strong> and <strong>0 high-cardinality labels</strong></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
  <p><strong>1. Fixed <code>configs/daemon.json</code> &amp; per-service <code>configs/docker-compose.yml</code> block:</strong></p>
  <pre><code class="language-json">{
  &quot;log-driver&quot;: &quot;json-file&quot;,
  &quot;log-opts&quot;: {
    &quot;max-size&quot;: &quot;20m&quot;,
    &quot;max-file&quot;: &quot;2&quot;,
    &quot;compress&quot;: &quot;true&quot;
  }
}</code></pre>
  <pre><code class="language-yaml"># Applied to every service (nginx, labflow_backend, postgres, redis, media_worker)
logging:
  driver: json-file
  options:
    max-size: &quot;20m&quot;
    max-file: &quot;2&quot;
    compress: &quot;true&quot;</code></pre>
  <p><strong>2. Fixed <code>configs/vector.toml</code> (all containers, safe VRL parse, Loki sink with required <code>labels</code>, and Tier 3 R2 sink with <code>region = &quot;auto&quot;</code>):</strong></p>
  <pre><code class="language-text"># chay/obs-lab-2/giai/configs/vector.toml
# FIXED:
#   1. No include_images filter -&gt; collects ALL containers (nginx, backend, postgres, redis, media_worker)
#   2. Safe parse_json(.message) -&gt; preserves non-JSON startup banners, stack traces, nginx &amp; postgres logs with .unparsed = true
#   3. Adds [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2 (gzipped daily NDJSON)

[sources.docker]
type = &quot;docker_logs&quot;

[transforms.parse]
type = &quot;remap&quot;
inputs = [&quot;docker&quot;]
source = &#39;&#39;&#39;
  parsed, err = parse_json(.message)
  if err == null {
    . = merge(., object!(parsed))
  } else {
    .unparsed = true
  }
&#39;&#39;&#39;

[sinks.loki]
type = &quot;loki&quot;
inputs = [&quot;parse&quot;]
endpoint = &quot;http://loki:3100&quot;
encoding.codec = &quot;json&quot;
labels.container = &quot;{{ container_name }}&quot;

[sinks.r2_archive]
type = &quot;aws_s3&quot;
inputs = [&quot;parse&quot;]
bucket = &quot;labflow-logs&quot;
region = &quot;auto&quot;
endpoint = &quot;https://&lt;account-id&gt;.r2.cloudflarestorage.com&quot;
key_prefix = &quot;logs/%Y/%m/%d/&quot;
compression = &quot;gzip&quot;
encoding.codec = &quot;json&quot;
batch.max_bytes = 10000000
# R2 credentials are supplied via AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY env vars (never hardcode keys here)</code></pre>
  <p><em>Security note:</em> R2 access credentials (<code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code>) are read from environment variables at runtime (e.g., via Docker Compose <code>env_file</code> or secret manager) — never commit raw keys into <code>vector.toml</code>.</p>
  <p><strong>3. Fixed <code>configs/promtail.yml</code> (bounded labels only):</strong></p>
  <pre><code class="language-yaml"># chay/obs-lab-2/giai/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage&#39;s expressions.
# FIXED: only bounded, low-cardinality keys (container, level) become Loki labels!
# msg, route, userId, and ms stay in the JSON body and are queried at read time via &#96;| json&#96;.
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      # NEVER promote msg, route, userId, or requestId to labels!</code></pre>
  <p><strong>4. Complete JavaScript solutions for Tasks 1, 2, 3, 5, and 6:</strong></p>
  <pre><code class="language-javascript">// Task 1 (01-envelope-audit.mjs): measureEnvelope + auditStderrTrap
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  const wrappedLine = JSON.stringify({
    log: appJsonLine + &#39;&#92;n&#39;,
    stream: &#39;stdout&#39;,
    time: &#39;2026-12-06T02:40:04.223890000Z&#39;,
  });
  const wrappedBytes = Buffer.byteLength(wrappedLine) + 1;
  const escapedQuotes = (appJsonLine.match(/&quot;/g) || []).length;
  return {
    rawBytes,
    wrappedBytes,
    bloatFactor: wrappedBytes / rawBytes,
    escapedQuotes,
    wrappedPreview: wrappedLine,
  };
}

function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const lines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      const msg = env.log.replace(/&#92;n$/, &#39;&#39;);
      let parsed = null;
      try {
        parsed = JSON.parse(msg);
      } catch {
        parsed = null;
      }

      const isJsonError = parsed !== null &amp;&amp; parsed.level === &#39;error&#39;;
      if (isJsonError) {
        realJsonErrors++;
        if (env.stream === &#39;stdout&#39;) missedStdoutErrors++;
      }

      if (env.stream === &#39;stderr&#39;) {
        stderrLines++;
        const isPlaintextError = /TypeError:|&#92;[error&#92;]/i.test(msg);
        if (!isJsonError &amp;&amp; !isPlaintextError) {
          nonErrorStderr.push({ container, preview: msg.slice(0, 72) });
        }
      }
    }
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}</code></pre>
  <pre><code class="language-javascript">// Task 2 (02-audit-rotation.mjs): complete simulateRotation
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  const active = path.join(tmpDir, &#39;app.log&#39;);
  fs.writeFileSync(active, &#39;&#39;);
  let activeSize = 0;
  let rotations = 0;

  const rotate = () =&gt; {
    rotations++;
    const oldest = path.join(tmpDir, &#96;app.log.&#36;{maxFiles - 1}.gz&#96;);
    if (fs.existsSync(oldest)) fs.unlinkSync(oldest);
    for (let i = maxFiles - 2; i &gt;= 1; i--) {
      const src = path.join(tmpDir, &#96;app.log.&#36;{i}.gz&#96;);
      const dst = path.join(tmpDir, &#96;app.log.&#36;{i + 1}.gz&#96;);
      if (fs.existsSync(src)) fs.renameSync(src, dst);
    }
    const rawBuf = fs.readFileSync(active);
    fs.writeFileSync(path.join(tmpDir, &#39;app.log.1.gz&#39;), zlib.gzipSync(rawBuf, { level: 6 }));
    fs.writeFileSync(active, &#39;&#39;);
    activeSize = 0;
  };

  for (const line of logLines) {
    const chunk = line + &#39;&#92;n&#39;;
    const len = Buffer.byteLength(chunk);
    if (activeSize + len &gt; maxBytes) rotate();
    fs.appendFileSync(active, chunk);
    activeSize += len;
  }

  const filesOnDisk = fs.readdirSync(tmpDir).filter((f) =&gt; f.startsWith(&#39;app.log&#39;)).sort();
  let totalBytesOnDisk = 0;
  let keptIncidentMarker = false;
  for (const f of filesOnDisk) {
    const full = path.join(tmpDir, f);
    totalBytesOnDisk += fs.statSync(full).size;
    const text = f.endsWith(&#39;.gz&#39;)
      ? zlib.gunzipSync(fs.readFileSync(full)).toString(&#39;utf8&#39;)
      : fs.readFileSync(full, &#39;utf8&#39;);
    if (text.includes(&#39;INCIDENT_ROOT_CAUSE_503&#39;)) keptIncidentMarker = true;
  }
  return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations };
}</code></pre>
  <pre><code class="language-javascript">// Task 3 (03-shipper-sim.mjs): atomic checkpoint load/save + tailOnce
function loadCheckpoint(checkpointPath) {
  if (!fs.existsSync(checkpointPath)) return {};
  return JSON.parse(fs.readFileSync(checkpointPath, &#39;utf8&#39;));
}

function saveCheckpoint(checkpointPath, offsets) {
  const tmpPath = &#96;&#36;{checkpointPath}.tmp&#96;;
  fs.writeFileSync(tmpPath, JSON.stringify(offsets, null, 2));
  fs.renameSync(tmpPath, checkpointPath);
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const buf = fs.readFileSync(path.join(logsDir, file));
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const lines = buf.subarray(startOffset).toString(&#39;utf8&#39;).split(&#39;&#92;n&#39;).filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n$/, &#39;&#39;);
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) droppedNonJson++;
        else shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
      }
    }
    offsets[file] = buf.length;
  }
  if (!simulateCrashBeforeSave) saveCheckpoint(checkpointPath, offsets);
  return { shipped, droppedNonJson, skippedContainers, offsets };
}</code></pre>
  <pre><code class="language-javascript">// Task 5 (05-logql-lab.mjs): Q1-Q4 queries + Q5 topk &amp; p99 aggregations
const QUERIES = {
  unpinnedBad: &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,
  q1_backendErrors: &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;}&#39;,
  q2_bookingErrors: &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,
  q3_bookingRoute: &#39;{container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;&#39;,
  q4_slowRequests: &#39;{container=&quot;labflow_backend&quot;} | json | ms &gt; 1000&#39;,
};

// Q5a: topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h])))
const q1Json = runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;);
const byRoute = new Map();
for (const m of q1Json.matches) {
  const r = m.parsed.route || &#39;(none)&#39;;
  byRoute.set(r, (byRoute.get(r) || 0) + 1);
}
const ranked = [...byRoute.entries()].sort((a, b) =&gt; b[1] - a[1]);
console.log(&#39;topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h]))):&#39;);
for (const [route, count] of ranked) {
  console.log(&#96;   &#36;{route.padEnd(28)} : &#36;{count} errors&#96;);
}

// Q5b: quantile_over_time(0.99, {container=&quot;labflow_backend&quot;} | json | unwrap ms)
const allBackend = runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;);
const durations = allBackend.matches
  .map((m) =&gt; m.parsed.ms)
  .filter((x) =&gt; typeof x === &#39;number&#39;)
  .sort((a, b) =&gt; a - b);
const p99Idx = Math.min(durations.length - 1, Math.ceil(durations.length * 0.99) - 1);
console.log(
  &#96;quantile_over_time(0.99, ... | unwrap ms): p99=&#36;{durations[p99Idx]} ms &#96; +
  &#96;(had to parse &amp; sort &#36;{durations.length} lines / &#36;{allBackend.bytesScanned} B -&gt; use Ch.4 histograms for dashboards!)&#96;
);</code></pre>
  <pre><code class="language-javascript">// Task 6 (06-compression-retention.mjs): measureCompression + simulateVolumeLevers
function measureCompression(rawBuf) {
  const gzipBuf = zlib.gzipSync(rawBuf, { level: 6 });
  const hasZstd = typeof zlib.zstdCompressSync === &#39;function&#39;;
  const zstdBuf = hasZstd ? zlib.zstdCompressSync(rawBuf) : null;
  return {
    rawBytes: rawBuf.length,
    gzipBytes: gzipBuf.length,
    zstdBytes: zstdBuf ? zstdBuf.length : null,
    gzipRatio: rawBuf.length / gzipBuf.length,
    zstdRatio: zstdBuf ? rawBuf.length / zstdBuf.length : null,
  };
}

function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    if (isDebug) continue;           // Lever 1: drop debug
    if (isHealthOk) continue;        // Lever 2: drop /health 200 OK
    if (isCritical) {                // Lever 3: keep 100% critical
      kept++;
      errorsKept++;
      continue;
    }
    routine200Index++;               // Lever 4: sample 1% routine 200/201
    if (routine200Index % 100 === 0) kept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}</code></pre>
  <p><strong>5. Completed 4-tier retention table (<code>ke-hoach-luu-tru.md</code>):</strong></p>
  <table>
    <thead>
      <tr><th>Tier</th><th>Storage</th><th>Retention</th><th>Estimated GB (50 rps × 5 lines/req)</th><th>One-sentence justification</th></tr>
    </thead>
    <tbody>
      <tr><td>Tier 1 (Hot / Local buffer)</td><td>Docker <code>json-file</code> (<code>20m × 2</code>, <code>compress: true</code>)</td><td>0–1 hour</td><td>Max 0.20 GB (200 MB hard cap across 5 containers)</td><td>Immediate <code>docker logs</code> fallback while Vector restarts or recovers without ever threatening PostgreSQL&#39;s shared disk.</td></tr>
      <tr><td>Tier 2 (Warm / Indexed query)</td><td>Grafana Loki (<code>gzip -6</code> chunks ~14.2×, indexing only <code>container</code>, <code>level</code>)</td><td>0–14 days</td><td>~3.1 GB (raw compressed; ~0.18 GB after -94.3% volume levers)</td><td>Covers 95% of day-to-day incident debugging and two-week release comparisons with millisecond label-pinned searches.</td></tr>
      <tr><td>Tier 3 (Cold / Object storage)</td><td>Cloudflare R2 (<code>logs/%Y/%m/%d/</code>, daily gzipped NDJSON)</td><td>14–90 days</td><td>~6.6 GB/month (~19.8 GB for 90d raw-compressed; ~1.1 GB after volume levers)</td><td>Keeps full-semester audit and booking-dispute history cheaply, using R2&#39;s zero egress so pulling a whole day to grep costs virtually nothing.</td></tr>
      <tr><td>Tier 4 (Intentional delete)</td><td>R2 lifecycle rule &amp; Loki compactor automatic expiration</td><td>&gt; 90 days</td><td>0 GB</td><td>After one 90-day semester, operational logs have no debugging or compliance value, so deleting intentionally prevents indefinite cost and sensitive-data creep.</td></tr>
    </tbody>
  </table>
  <p><strong>Verified summary output across all 6 solution scripts:</strong></p>
  <div class="out">Bloat factor     : 1.63x
Worst-case 5 services: 200 MB hard ceiling
CONFIG AUDIT         : PASS (5/5 services bounded, daemon.json=OK)
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
SHIPPER AUDIT         : PASS
CARDINALITY AUDIT       : PASS (20 active streams)
           -&gt; streamsScanned=1, bytesScanned=498 B, matches=2 (-99.3% bytes scanned)
gzip -6         : 2.10 MB -&gt; 14.2x smaller
zstd (default)  : 2.01 MB -&gt; 14.8x smaller
Ingested lines             : 5,650 / 100,000 (-94.3% volume)
Retention plan  : exists=true, fourTiers=true, noTodo=true
RETENTION AUDIT : PASS</div>
  <p><strong>Why each design decision matters:</strong></p>
  <ul>
    <li><strong><code>20m × 2</code> (40 MB/container) once Vector runs:</strong> local Docker logs only need to survive a brief shipper restart (minutes, not days), freeing your 6 GB VPS disk for PostgreSQL while Loki + R2 hold days and months of compressed history.</li>
    <li><strong>Atomic write-then-rename for <code>checkpoint.json</code>:</strong> writing directly over a checkpoint file risks truncating it to 0 bytes if power fails mid-write, causing a massive duplicate replay; <code>renameSync</code> swaps directory entries atomically on POSIX filesystems.</li>
    <li><strong>Keeping <code>msg</code>, <code>route</code>, and <code>userId</code> out of Loki labels:</strong> pays zero index cardinality at ingest while <code>| json</code> still answers route and latency questions cheaply inside a single container&#39;s stream.</li>
  </ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Handle log rotation inside your checkpointed tailer (inode tracking):</strong> Notice a subtle edge case in <code>03-shipper-sim.mjs</code>: if Docker rotates <code>labflow_backend-json.log</code> while Vector is offline, the new active file starts at byte 0, which is <em>smaller</em> than the saved byte offset! Extend <code>loadCheckpoint</code>/<code>saveCheckpoint</code> to store <code>{ inode: stat.ino, offset }</code> per container, and reset <code>startOffset = 0</code> whenever <code>stat.ino !== saved.inode || buf.length &lt; saved.offset</code>. <em>Done when:</em> you simulate rotating a file while the shipper is offline and prove the restarted shipper reads the new file from byte 0 instead of stalling forever.</li>
  <li><strong>Add deterministic hash-based 1% sampling by <code>userId</code> or <code>requestId</code>:</strong> Instead of sampling every 100th line globally (which fragments a user&#39;s session), hash <code>userId</code> (e.g., via <code>node:crypto</code> SHA-256 first 2 bytes <code>% 100 === 0</code>) so 1% of users have <em>all</em> their 200 OK requests logged coherently while still cutting 99% of routine 200 volume. <em>Done when:</em> you run it over 10,000 simulated users and verify ~1.0% total 200 volume kept with 100% continuity per sampled user.</li>
  <li><strong>Support <code>rate()</code> and negative line filters (<code>!=</code>) in <code>05-logql-lab.mjs</code>:</strong> Extend <code>runLogQL()</code> to handle LogQL&#39;s exclude filter <code>!= &quot;/health&quot;</code> and compute errors-per-minute (<code>rate({container=&quot;labflow_backend&quot;, level=&quot;error&quot;}[1m])</code>) from timestamps in the fixtures. <em>Done when:</em> <code>{container=&quot;labflow_backend&quot;} != &quot;/health&quot;</code> excludes both health probes cleanly and prints the error rate per minute.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every backend engineer on a Node.js/Docker team (during OJT at FPT Software or running your own VPS) eventually inherits a server where Docker logs quietly ate the root volume or a Grafana Loki query timed out across 200 services. Knowing how to cap <code>json-file</code> rotation, ship logs off-host with Vector without creating blind spots, keep Loki label cardinality low, and trim ingestion volume turns you from someone who greps <code>docker logs</code> into an engineer who owns production reliability.</p>
<div class="note-ct">On <code>cuongthai.com</code>, this exact chapter came directly from real operations: the VPS disk actually ran out of space on <strong>18/08/2026</strong> (<code>no space left on device</code>), seven Docker services originally had zero <code>logging:</code> blocks relying only on a Sunday GitHub Actions <code>truncate -s 0 &gt; 200MB</code> cron, and <code>LOG_PIPELINE.md</code> originally promoted <code>msg</code> to a Loki label (325 unique messages turning 28 streams into 9,100!). Fixing those four pieces — plus shipping gzipped daily NDJSON to Cloudflare R2 (already used for media, zero egress) — is the real production blueprint.</div>
<ul>
  <li><strong>Q1: Why is <code>rm /var/lib/docker/containers/.../-json.log</code> dangerous when a VPS disk hits 100%, and what should you do instead?</strong><br><em>Sample answer:</em> The Docker daemon keeps an open file descriptor to that log file, so <code>rm</code> only removes the directory entry without freeing disk blocks — <code>df</code> stays at 100% while <code>du</code> hides the file (visible via <code>lsof +L1 | grep deleted</code>). In an emergency, run <code>truncate -s 0</code> to release blocks while keeping the fd valid; permanently, configure <code>max-size</code>, <code>max-file</code>, and <code>compress</code> and recreate the container with <code>docker compose up -d</code>.</li>
  <li><strong>Q2: Why should a Node.js service write logs to <code>stdout</code> and let a tail-file shipper like Vector send them, rather than POSTing logs directly to Loki over HTTP inside Express?</strong><br><em>Sample answer:</em> Tail-file (Architecture A) places the buffer on the OS disk (tens of GB managed by the kernel) and keeps logging failures isolated from the app. Pushing over HTTP from inside Node (Architecture B) puts the retry queue inside your V8 heap — if Loki slows down, backpressure turns a logging outage into an API OOM crash.</li>
  <li><strong>Q3: A teammate wants to add <code>route</code> and <code>userId</code> as Loki labels so Grafana filters faster. How do you push back?</strong><br><em>Sample answer:</em> Loki creates an active stream and index entry for every unique combination of label values. Multiplying containers × levels × routes × userIds explodes past Loki&#39;s ~10,000 active-stream guideline into millions of tiny chunks, slowing queries and crashing ingesters. Keep only bounded, low-cardinality keys (<code>container</code>, <code>level</code>, <code>env</code>) as labels, and extract <code>route</code> or <code>userId</code> at query time with <code>| json</code> after pinning <code>container</code> first.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Docker <code>json-file</code> envelope</span><span class="v">The outer <code>{log, stream, time}</code> JSON object Docker wraps around every stdout/stderr line, escaping every quote and inflating size ~1.63×.</span></div>
  <div class="kv"><span class="k">Log rotation (<code>max-size</code> / <code>max-file</code>)</span><span class="v">A continuous hard disk ceiling enforced by the Docker daemon on write, keeping the newest <em>N</em> rotated (and gzipped) files instead of wiping history.</span></div>
  <div class="kv"><span class="k">Tail-file shipper (Architecture A)</span><span class="v">An external process like Vector or Promtail that reads rotating container logs from disk with byte-offset checkpoints so app heap stays protected.</span></div>
  <div class="kv"><span class="k">At-least-once delivery</span><span class="v">The guarantee of real log shippers: crashing before saving a checkpoint replays a batch on restart (zero loss, occasional duplicates).</span></div>
  <div class="kv"><span class="k">Stream cardinality</span><span class="v">The number of unique label-value combinations in Loki; high-cardinality fields (<code>msg</code>, <code>route</code>, <code>userId</code>) belong in the JSON body, never in labels.</span></div>
  <div class="kv"><span class="k">LogQL selector &amp; <code>| json</code></span><span class="v">Pick indexed streams first (always pin <code>container</code> or <code>job</code>), then filter raw text (<code>|=</code>) or extract unindexed JSON fields at query time.</span></div>
  <div class="kv"><span class="k">Tiered retention &amp; ingestion volume</span><span class="v">Matching storage tier to query frequency (Docker hours → Loki days → R2 months → delete) and cutting billable ingest volume via sampling and noise removal.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Docker&#39;s <code>json-file</code> envelope escapes every quote and bloats JSON logs by ~1.63× (filling a 6 GB VPS in 1.18 days at 50 rps × 5 lines); alert on your JSON <code>level</code>, never on <code>stream == &quot;stderr&quot;</code>.</li>
  <li>Replace weekly <code>truncate -s 0</code> crons with continuous <code>max-size</code> + <code>max-file</code> + <code>compress</code> ceilings in both <code>docker-compose.yml</code> and <code>daemon.json</code>, recreate containers and verify <code>LogConfig</code>, and never <code>rm</code> an open log file.</li>
  <li>Use Architecture A (tail-file shipper like Vector) collecting <em>all</em> containers with safe non-throwing <code>parse_json</code> and atomic byte-offset checkpoints; design for at-least-once duplicates.</li>
  <li>Keep Loki labels bounded and small (<code>container</code>, <code>level</code> → 20 streams), pin <code>container</code> first in every LogQL query (-99.3% bytes scanned), and extract <code>route</code>/<code>ms</code> at query time with <code>| json</code>.</li>
  <li>Structured logs compress ~14.2× with <code>gzip</code> (14.8× with <code>zstd</code>), but cloud bills follow ingestion volume: mute <code>debug</code>, drop successful <code>/health</code> probes, keep 100% of errors, sample 1% of 200s (-94.3% volume, 5,650 vs. 100,000 lines), and archive cold logs to Cloudflare R2 with an intentional deletion tier.</li>
</ul>

<a class="link-card" href="https://docs.docker.com/engine/logging/drivers/json-file/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — json-file logging driver</span><span class="lc-sub">Official reference for the JSON envelope format, max-size, max-file, compress options, and daemon-level defaults.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/loki/latest/query/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Grafana Loki Docs — LogQL query language</span><span class="lc-sub">Complete guide to stream selectors, line filters (|=), JSON parsers (| json), unwrap, rate(), and label best practices.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/zlib.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗜️</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — node:zlib compression API</span><span class="lc-sub">Official documentation for gzipSync and zstdCompressSync used to benchmark structured log compression in Task 6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why alerts must represent actionable failures (not noisy stderr lines) and when metrics replace log scans.</span></span>
</a>
<a class="link-card" href="/courses/docker/learn?lessonSlug=dk-11-3-log" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Docker Course — Lesson 11.3: Logs, rotation, and a full disk</span><span class="lc-sub">Deep dive into Docker container log paths, daemon.json configuration, and real VPS disk-full recovery.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-2-1-egress" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Object Storage Course — Lesson 2.1: Zero egress pricing on Cloudflare R2</span><span class="lc-sub">Why archiving gzipped daily NDJSON logs to R2 makes downloading an entire day for incident forensics practically free.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài Lab thực hành · Đường ống log: từ stdout tới nơi hỏi được</span>
<h2>Dựng đường ống log cho LabFlow: xoay vòng Docker, trình thu Vector, LogQL và lưu trữ</h2>
<p class="lead">Sửa một đường ống log năm container trên VPS của LabFlow sau sự cố đầy đĩa lúc 2 giờ 40 sáng: đo độ phình 1,63× của phong bì Docker, đặt trần xoay vòng cứng, vá điểm mù và checkpoint cho Vector, chặn bùng nổ luồng Loki, viết truy vấn LogQL ít tốn tài nguyên và lập kế hoạch lưu trữ bốn bậc.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi đưa bộ logger JSON sạch từ <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-1">Lab 1</a> lên chạy thật, hệ thống <strong>LabFlow</strong> (đặt phòng lab và mượn thiết bị — đồ án SWP391) đang chạy bằng Docker Compose trên một VPS 6 GB duy nhất gồm năm dịch vụ: <code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>redis</code> và <code>media_worker</code> — đúng hình dạng kiến trúc của <code>cuongthai.com</code>. Vào 02:40 sáng thứ Ba, giữa giờ cao điểm sinh viên đặt phòng kèm đợt xử lý video tải lên, bốn sự cố ập tới cùng lúc:</p>
<ol>
  <li><strong>Đĩa chạm 100% (<code>no space left on device</code> — hết dung lượng đĩa):</strong> dù đã có cron Chủ nhật hằng tuần chạy <code>truncate -s 0</code> (cắt cụt về 0 byte) với file log container quá 200 MB, các file <code>-json.log</code> không đặt trần vẫn lấp đầy ổ đĩa dùng chung với PostgreSQL chỉ sau hơn một ngày. Tệ hơn, một bạn trong nhóm hoảng quá chạy lệnh <code>rm</code> xoá file log của container đang chạy, rồi ngớ người thấy <code>df</code> vẫn báo đầy 100% trong khi <code>du</code> báo file đã biến mất.</li>
  <li><strong>Báo động giả lúc 3 giờ sáng và lỗi chết ẩn mất dấu:</strong> có người đặt cảnh báo dựa vào <code>stream == &quot;stderr&quot;</code> của Docker, khiến thanh tiến độ bình thường của FFmpeg trong <code>media_worker</code> và thông báo <code>prisma migrate</code> gọi người trực dậy liên tục — trong khi bộ lọc <code>include_images</code> sai trong Vector che khuất sạch mọi lỗi <code>nginx</code> 502 và truy vấn chậm của <code>postgres</code>, còn <code>parse_json!</code> âm thầm vứt luôn stack trace <code>TypeError</code> khi Node.js sập.</li>
  <li><strong>Nổ số luồng (stream explosion) trên Loki:</strong> một thành viên chép cấu hình Promtail đẩy <code>msg</code>, <code>route</code> và <code>userId</code> lên làm nhãn (label) Loki — nhân 20 luồng lành mạnh thành <strong>1,62 tỷ</strong> luồng lý thuyết, vượt xa trần khuyến nghị ~10.000 luồng hoạt động của Loki.</li>
  <li><strong>Dự toán hoá đơn đám mây vọt gấp ~17,7 lần mức cần thiết:</strong> quên tắt <code>debug</code>, ghi log mọi lượt thăm dò <code>/health</code> 30 giây một lần (14.400 dòng nhiễu mỗi ngày trên 5 container) và nạp 100% các request 200 OK bình thường khiến lượng nạp vào tăng lên <strong>100.000 dòng</strong> thay vì chỉ <strong>5.650 dòng có ích</strong> giữ lại sau khi lọc và lấy mẫu (<code>100.000 / 5.650 ≈ 17,7×</code> — con số bạn sẽ đo trực tiếp ở Nhiệm vụ 6).</li>
</ol>
<p>Hãy giữ bốn hình ảnh đời thường này trong đầu suốt buổi lab: <strong>phong bì <code>json-file</code> (log envelope)</strong> của Docker giống như <strong>nhét từng tờ giấy nhớ vào một cái phong bì chống sốc dày cộp</strong> trước khi cất vào tủ (một dòng 155 byte thành 253 byte — phình thêm 63% giấy). <strong>Xoay vòng log (log rotation)</strong> với <code>max-size</code> + <code>max-file</code> giống như <strong>một bìa còng ba ngăn tự động rút ngăn cũ nhất ra khi đầy</strong>, thay vì chờ lao công Chủ nhật tới huỷ toàn bộ tủ hồ sơ (<code>truncate -s 0</code>). <strong>Trình thu log đọc đuổi theo file có điểm đánh dấu (tail-file shipper + checkpoint, Kiến trúc A)</strong> giống như <strong>người giao hồ sơ kẹp thẻ đánh dấu đúng số trang vừa chép xong</strong> — nếu họ vấp ngã hay nghỉ giữa chừng rồi quay lại, họ chép tiếp từ đúng trang đó mà không làm chậm nhân viên đang viết sổ. Còn <strong>nhãn Loki so với nội dung dòng log</strong> giống như <strong>mã kệ sách thư viện so với từng câu chữ trong sách</strong>: 20 mã kệ (<code>container</code>, <code>level</code>) giúp bạn bước thẳng tới đúng kệ trong vài mili giây, còn nếu tạo một cái kệ riêng cho mỗi câu nói (<code>msg</code>) hay mỗi mã sinh viên (<code>userId</code>) thì cuốn mục lục sẽ sập trước khi bạn tìm được sách.</p>
<div class="callout danger">
  <p><strong>Góc kẻ xấu — kẻ tấn công lợi dụng đường ống log lỏng lẻo thế nào:</strong> (1) <strong>Tấn công từ chối dịch vụ bằng bơm log (log-flooding DoS):</strong> kẻ xấu chỉ cần bắn liên tục request 404 hoặc lỗi nhập liệu vào một route công khai là đủ khiến file <code>-json.log</code> không giới hạn phình kín ổ đĩa VPS dùng chung với PostgreSQL, đánh sập cơ sở dữ liệu mà chẳng cần tìm lỗi SQL nào. Đặt trần cứng <code>max-size</code> + <code>max-file</code> khoá chặt phạm vi ảnh hưởng cho từng container. (2) <strong>Rủi ro pháp lý về quyền riêng tư do trễ thời hạn lưu:</strong> thời hạn lưu (retention) <em>không phải</em> là xoá dữ liệu theo yêu cầu — nếu dữ liệu cá nhân (PII) lọt vào log, nó sẽ nằm rải rác ở Docker, các khối (chunk) của Loki, kho lưu trữ ngày trên Cloudflare R2 và Sentry với ba đồng hồ hết hạn độc lập, khiến yêu cầu xoá dữ liệu người dùng gần như bất khả thi.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 60–90 phút. Bài lab này luyện trọn cả năm bài của Chương 2: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">2.1 Docker làm gì với dòng log của bạn</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">2.2 Xoay vòng, hoặc là đĩa đầy</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">2.3 Trình thu log: đưa log rời khỏi cái máy</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">2.4 LogQL: hỏi một câu và nhận được câu trả lời</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">2.5 Giữ bao lâu, và cái đó tốn bao nhiêu</a>. Việc ghép xuyên dịch vụ bằng request ID sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-1-id-di-den-hu-vo">Chương 3</a>, còn histogram đo p99 giá rẻ sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Chương 4</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Đo độ phình phong bì</span><span class="lz-d">Bọc JSON trong phong bì <code>json-file</code> của Docker, tính ngày đầy đĩa 6 GB và bóc trần bẫy cảnh báo <code>stream==&quot;stderr&quot;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đặt trần xoay vòng</span><span class="lz-d">Cấu hình trần cứng cho 5 dịch vụ Compose + <code>daemon.json</code>, chứng minh xoay vòng giữ dấu vết sự cố và tái hiện bẫy <code>rm</code> trên fd đang mở.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Vá Vector &amp; bộ tail</span><span class="lz-d">Xoá điểm mù <code>include_images</code>, thay <code>parse_json!</code>, thêm checkpoint theo byte ra đĩa và kiểm chứng giao ít-nhất-một-lần.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Chặn nổ luồng Loki</span><span class="lz-d">Rút nhãn Promtail từ 1,62 tỷ luồng xuống 20 và tái hiện bẫy nhãn thêm vào Ngày 24 không áp dụng hồi tố.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Viết LogQL tiết kiệm</span><span class="lz-d">Ghim <code>container</code> trước (giảm 99,3% byte quét), chạy <code>|=</code>, <code>| json</code>, lọc số, <code>topk</code> và thấy giá đắt của <code>p99</code> từ log.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Đo nén &amp; phân bậc lưu</span><span class="lz-d">Đo <code>gzip</code>/<code>zstd</code> trên 200.000 dòng, cắt 94,3% lượng nạp mà giữ 100% lỗi, nối sink R2 và hoàn thiện bảng lưu 4 bậc.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi đo được độ phình phong bì <code>json-file</code> của Docker (~1,63×), tính chính xác ngày đầy đĩa VPS và giải thích được vì sao phải cảnh báo theo <code>level</code> thay vì <code>stream</code>.</li>
  <li>Tôi cấu hình được trần xoay vòng cứng trong cả <code>docker-compose.yml</code> lẫn <code>/etc/docker/daemon.json</code>, hiểu rõ vì sao cron <code>truncate -s 0</code> hằng tuần và lệnh <code>rm</code> trên file đang mở đều hỏng, biết kiểm lại <code>LogConfig</code> sau khi tạo lại container, và tự viết được bộ xoay vòng kèm nén gzip.</li>
  <li>Tôi chẩn đoán và sửa được hai lỗi chí mạng trong Vector (điểm mù <code>include_images</code> và rớt dòng từ <code>parse_json!</code>), tự cài bộ tail-file có checkpoint vị trí byte (Kiến trúc A) và hiểu giao kèo ít-nhất-một-lần (at-least-once).</li>
  <li>Tôi kiểm toán được lực lượng nhãn (cardinality) Promtail/Loki để giữ xa ngưỡng ~10.000 luồng hoạt động, viết được các truy vấn LogQL ghim nhãn dùng <code>| json</code>, và lập được kế hoạch lưu trữ 4 bậc + cắt lượng nạp dựa trên phép đo nén <code>zlib</code> thật.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bài lab):</strong></p>
  <ul>
    <li><code>01-envelope-audit.mjs</code> báo <code>Bloat factor : 1.63x</code>, <code>6 GB full in 1.18 days</code> tại 50 rps × 5 dòng/req, chỉ rõ 6 cảnh báo giả trên <code>stderr</code> và 1 lỗi JSON bị bỏ lọt trên <code>stdout</code>.</li>
    <li><code>02-audit-rotation.mjs</code> báo <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code> với <code>200 MB hard ceiling</code>, mô phỏng chứng minh xoay vòng giữ lại <code>INCIDENT_ROOT_CAUSE_503</code> trong khi cron cắt cụt xoá sạch, và tái hiện bẫy <code>rm</code> vs <code>ftruncate</code> trên file descriptor đang mở.</li>
    <li><code>03-shipper-sim.mjs</code> báo <code>SHIPPER AUDIT : PASS</code> (0 container bị bỏ qua, 0 dòng non-JSON bị rớt, đọc nối tiếp đúng 2 dòng sau khi khởi động lại và <code>Deliveries of u_777 : 2</code> khi sập trước lúc lưu checkpoint).</li>
    <li><code>04-cardinality-audit.mjs</code> báo <code>CARDINALITY AUDIT : PASS (20 active streams)</code>, <code>05-logql-lab.mjs</code> giảm <code>99.3%</code> byte quét và chạy đúng đủ 5 truy vấn, còn <code>06-compression-retention.mjs</code> báo <code>RETENTION AUDIT : PASS</code> với tỷ lệ nén gzip ~14,2×, giảm <code>94.3%</code> lượng nạp (giữ trọn 100% lỗi), sink R2 đạt và bảng <code>ke-hoach-luu-tru.md</code> đã điền đủ 4 bậc.</li>
  </ul>
</div>
<h4>Sản phẩm nộp / tự kiểm (Deliverables)</h4>
<ul>
  <li>Bốn tệp cấu hình đã sửa trong <code>chay/obs-lab-2/khoi-dau/configs/</code>: <code>docker-compose.yml</code>, <code>daemon.json</code>, <code>vector.toml</code> (có nhãn ở <code>[sinks.loki]</code> và <code>[sinks.r2_archive]</code> kèm <code>region = &quot;auto&quot;</code>) và <code>promtail.yml</code>.</li>
  <li>Các script đã hoàn thiện: <code>01-envelope-audit.mjs</code>, <code>02-audit-rotation.mjs</code>, <code>03-shipper-sim.mjs</code>, <code>05-logql-lab.mjs</code> và <code>06-compression-retention.mjs</code>.</li>
  <li><code>ke-hoach-luu-tru.md</code> — bảng kế hoạch lưu trữ 4 bậc cho LabFlow (Bậc 1 Docker → Bậc 2 Loki → Bậc 3 R2 → Bậc 4 Xoá có chủ đích) có đủ cột, con số GB ước tính và một câu lý do cho mỗi bậc (được <code>06-compression-retention.mjs</code> tự kiểm).</li>
  <li>Sáu bản chụp kết quả chạy terminal (từ <code>01</code> đến <code>06</code>) cho thấy mọi bài kiểm đều đạt <code>PASS</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 trở lên (macOS, Linux hoặc Windows — không cài gói npm ngoài, không mở cổng mạng và không cần chạy Docker daemon để thực thi 6 script; hàm <code>zlib.zstdCompressSync</code> có sẵn từ Node 22.15+ / 23.8+ và script tự bỏ qua an toàn nếu máy bạn chạy bản Node 22 cũ hơn). Mọi kết quả đo bên dưới được chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>) — kích thước nén trên cùng tập dữ liệu là tất định (deterministic), còn các lệnh soi Docker và <code>logcli</code> được ghi kèm để bạn tự chạy thêm trên máy có Docker/Loki của mình.</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cấu trúc thư mục khởi đầu bạn sắp dựng tại <code>chay/obs-lab-2/khoi-dau/</code>:</p>
<pre><code class="language-text">chay/obs-lab-2/khoi-dau/
├── configs/
│   ├── docker-compose.yml       # ĐANG HỎNG: 5 dịch vụ LabFlow không có khối logging: nào
│   ├── daemon.json              # ĐANG HỎNG: rỗng {} (không có mặc định xoay vòng cấp daemon)
│   ├── vector.toml              # ĐANG HỎNG: điểm mù include_images + parse_json! + thiếu sink R2
│   └── promtail.yml             # ĐANG HỎNG: đẩy msg, route, userId lên làm nhãn Loki
├── docker-logs/                 # Tổng cộng 22 dòng json-file Docker (12 + 4 + 2 + 4)
│   ├── labflow_backend-json.log # 12 dòng (JSON + chào khởi động + Prisma + TypeError)
│   ├── nginx-json.log           # 4 dòng (200 bình thường + lỗi 502 quan trọng ở cả stderr &amp; stdout)
│   ├── postgres-json.log        # 2 dòng (checkpoint + truy vấn chậm 3011ms trên stderr)
│   └── media_worker-json.log    # 4 dòng (tiến độ FFmpeg bình thường trên stderr + lỗi OOM)
├── ke-hoach-luu-tru.md          # Khung bảng lưu trữ 4 bậc khởi đầu (có dòng mẫu Bậc 1 + TODO)
├── 01-envelope-audit.mjs        # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 1
├── 02-audit-rotation.mjs        # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 2
├── 03-shipper-sim.mjs           # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 3
├── 04-cardinality-audit.mjs     # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 4
├── 05-logql-lab.mjs             # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 5
└── 06-compression-retention.mjs # Mã khởi đầu đầy đủ đặt ở Nhiệm vụ 6</code></pre>


<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-obs-2/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu obs-lab-2 (15 tệp khởi đầu)
mkdir -p lab-obs-2 &amp;&amp; cd lab-obs-2
mkdir -p chay/obs-lab-2/khoi-dau chay/obs-lab-2/khoi-dau/configs chay/obs-lab-2/khoi-dau/docker-logs

cat &gt; chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs
// Task 1: Measure Docker json-file envelope bloat, project 6 GB VPS disk exhaustion,
// and prove why alerting on stream === "stderr" causes false alarms.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, 'docker-logs');

const sampleAppLine = JSON.stringify({
  ts: '2026-12-06T02:40:04.220Z',
  level: 'info',
  msg: 'booking created',
  method: 'POST',
  route: '/api/v1/bookings',
  status: 201,
  ms: 145,
  userId: 'u_102',
});

// TODO (Task 1a): Wrap sampleAppLine in Docker's json-file envelope:
//   { log: sampleAppLine + '&#92;n', stream: 'stdout', time: '2026-12-06T02:40:04.223890000Z' }
// Compute rawBytes (+1 for trailing newline), wrappedBytes (+1 for trailing newline),
// bloatFactor (wrappedBytes / rawBytes), and escapedQuotes (number of &#96;"&#96; in sampleAppLine).
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  // BROKEN starter: ignores Docker json-file envelope completely!
  return {
    rawBytes,
    wrappedBytes: rawBytes,
    bloatFactor: 1.0,
    escapedQuotes: 0,
    wrappedPreview: '(TODO: wrap in Docker json-file envelope)',
  };
}

const SCENARIOS = [
  [50, 1],
  [50, 5],
  [50, 20],
  [200, 5],
];

// TODO (Task 1b): Audit all 4 files in docker-logs/ and compare:
//   - Naive alert rule: envelope.stream === 'stderr'
//   - Proper alert rule: parsed JSON has level === 'error'
// Also count:
//   - missedStdoutErrors: JSON lines with level==='error' written to stdout (missed by stderr rule!)
//   - nonErrorStderr: stderr lines that are routine progress/info/warn (FFmpeg, Prisma, Postgres LOG, JSON warn)
function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith('-json.log')).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    const lines = fs.readFileSync(path.join(LOG_DIR, file), 'utf8').trim().split('&#92;n');
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      if (env.stream === 'stderr') stderrLines++;
      // BROKEN starter: treats every stderr line as an error and misses stdout JSON errors!
      if (env.stream === 'stderr') {
        realJsonErrors++;
      }
    }
    void container;
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}

const m = measureEnvelope(sampleAppLine);
console.log('=== 1. Docker json-file Envelope Bloat ===');
console.log(&#96;App JSON line    : &#36;{m.rawBytes} bytes&#96;);
console.log(&#96;Docker wrapped   : &#36;{m.wrappedBytes} bytes&#96;);
console.log(&#96;Bloat factor     : &#36;{m.bloatFactor.toFixed(2)}x&#96;);
console.log(&#96;Escaped quotes   : &#36;{m.escapedQuotes} (each " becomes &#92;&#92;", +1 byte)&#96;);

console.log('&#92;n=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===');
const GB = 1024 ** 3;
for (const [rps, lpr] of SCENARIOS) {
  const linesPerDay = rps * lpr * 86_400;
  const rawGb = (linesPerDay * m.rawBytes) / GB;
  const wrappedGb = (linesPerDay * m.wrappedBytes) / GB;
  const daysToFill6Gb = 6 / wrappedGb;
  console.log(
    &#96;&#36;{String(rps).padStart(3)} rps x &#36;{String(lpr).padStart(2)} lines/req = &#96; +
    &#96;&#36;{(linesPerDay / 1e6).toFixed(1).padStart(5)}M lines/day | &#96; +
    &#96;raw &#36;{rawGb.toFixed(2).padStart(5)} GB | wrapped &#36;{wrappedGb.toFixed(2).padStart(5)} GB/day | &#96; +
    &#96;6 GB full in &#36;{daysToFill6Gb.toFixed(2)} days&#96;
  );
}

const trap = auditStderrTrap();
console.log('&#92;n=== 3. Alert Rule Audit: stream=="stderr" vs level=="error" ===');
console.log(&#96;Total container lines      : &#36;{trap.totalLines}&#96;);
console.log(&#96;Naive stream=="stderr"     : &#36;{trap.stderrLines} alerts (missed &#36;{trap.missedStdoutErrors} JSON error on stdout)&#96;);
console.log(&#96;Proper JSON level=="error" : &#36;{trap.realJsonErrors} alerts&#96;);
console.log(&#96;Routine stderr false alarms: &#36;{trap.nonErrorStderr.length}&#96;);
for (const ex of trap.nonErrorStderr) {
  console.log(&#96;  - [&#36;{ex.container}] &#36;{ex.preview}&#96;);
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs
// Task 2: Audit docker-compose.yml &amp; daemon.json rotation ceilings,
// and simulate weekly truncate -s 0 vs continuous max-size + max-file + compress rotation.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_PATH = path.join(__dirname, 'configs', 'docker-compose.yml');
const DAEMON_PATH = path.join(__dirname, 'configs', 'daemon.json');

function parseSizeMb(val) {
  if (!val) return null;
  const m = String(val).trim().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*([kmg])?&#36;/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = (m[2] || 'm').toLowerCase();
  if (u === 'k') return n / 1024;
  if (u === 'g') return n * 1024;
  return n;
}

function auditComposeAndDaemon() {
  const composeText = fs.readFileSync(COMPOSE_PATH, 'utf8');
  const daemon = JSON.parse(fs.readFileSync(DAEMON_PATH, 'utf8'));
  const lines = composeText.split('&#92;n');

  const services = [];
  let current = null;
  let inServices = false;
  for (const line of lines) {
    if (/^services:&#92;s*&#36;/.test(line)) { inServices = true; continue; }
    if (!inServices) continue;
    const svcMatch = line.match(/^  ([a-z0-9_]+):&#92;s*&#36;/i);
    if (svcMatch) {
      current = { name: svcMatch[1], driver: null, maxSize: null, maxFile: null, compress: null };
      services.push(current);
      continue;
    }
    if (!current) continue;
    const drv = line.match(/^&#92;s+driver:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (drv) current.driver = drv[1];
    const ms = line.match(/^&#92;s+max-size:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (ms) current.maxSize = ms[1];
    const mf = line.match(/^&#92;s+max-file:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (mf) current.maxFile = Number(mf[1]);
    const cp = line.match(/^&#92;s+compress:&#92;s*["']?([^"'&#92;s#]+)["']?/);
    if (cp) current.compress = cp[1] === 'true';
  }

  const daemonDriver = daemon['log-driver'] || null;
  const daemonOpts = daemon['log-opts'] || {};
  const daemonMaxSize = daemonOpts['max-size'] || null;
  const daemonMaxFile = daemonOpts['max-file'] ? Number(daemonOpts['max-file']) : null;
  const daemonCompress = daemonOpts['compress'] === 'true' || daemonOpts['compress'] === true;

  let bounded = 0;
  let totalWorstCaseMb = 0;
  let unlimited = false;
  for (const s of services) {
    const effSize = parseSizeMb(s.maxSize);
    const effFiles = s.maxFile;
    if (s.driver === 'json-file' &amp;&amp; effSize &amp;&amp; effFiles &amp;&amp; s.compress === true) {
      bounded++;
      s.worstCaseMb = effSize * effFiles;
      totalWorstCaseMb += s.worstCaseMb;
    } else {
      s.worstCaseMb = Infinity;
      unlimited = true;
    }
  }

  const daemonOk =
    daemonDriver === 'json-file' &amp;&amp;
    parseSizeMb(daemonMaxSize) !== null &amp;&amp;
    Number.isInteger(daemonMaxFile) &amp;&amp; daemonMaxFile &gt;= 2 &amp;&amp;
    daemonCompress === true;

  return {
    services,
    bounded,
    totalWorstCaseMb,
    unlimited,
    daemonOk,
    daemonSummary: { daemonDriver, daemonMaxSize, daemonMaxFile, daemonCompress },
  };
}

// TODO (Task 2): Implement continuous log rotation inside simulateRotation(tmpDir, logLines, maxBytes, maxFiles)
// Rules:
//   - Track &#96;activeSize&#96; and &#96;rotations&#96; starting at 0, and initialize &#96;&#36;{tmpDir}/app.log&#96; empty.
//   - For each line (&#96;chunk = line + '&#92;n'&#96;, &#96;chunkBytes = Buffer.byteLength(chunk)&#96;):
//       1. Rotate BEFORE appending whenever &#96;activeSize + chunkBytes &gt; maxBytes&#96;:
//          - Increment &#96;rotations&#96;.
//          - Delete oldest archive if &#96;app.log.&#36;{maxFiles - 1}.gz&#96; exists.
//          - Shift existing archives down: &#96;app.log.&#36;{i}.gz&#96; -&gt; &#96;app.log.&#36;{i + 1}.gz&#96; (from &#96;maxFiles - 2&#96; down to &#96;1&#96;).
//          - Gzip &#96;app.log&#96; into &#96;app.log.1.gz&#96; using &#96;zlib.gzipSync(buf, { level: 6 })&#96;.
//          - Truncate/reset &#96;app.log&#96; to empty and reset &#96;activeSize = 0&#96;.
//       2. Append &#96;chunk&#96; to &#96;&#36;{tmpDir}/app.log&#96; and add &#96;chunkBytes&#96; to &#96;activeSize&#96;.
//   - Return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations } where keptIncidentMarker checks
//     if 'INCIDENT_ROOT_CAUSE_503' still exists in &#96;app.log&#96; or any &#96;.gz&#96; archive.
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  // BROKEN starter: appends everything into one unbounded file (no rotation!)
  const active = path.join(tmpDir, 'app.log');
  fs.writeFileSync(active, logLines.join('&#92;n') + '&#92;n');
  const stat = fs.statSync(active);
  return {
    filesOnDisk: ['app.log'],
    totalBytesOnDisk: stat.size,
    keptIncidentMarker: true,
    rotations: 0,
    maxBytes,
    maxFiles,
  };
}

function simulateWeeklyTruncate(tmpDir, logLines, truncateThresholdBytes) {
  const active = path.join(tmpDir, 'weekly.log');
  let size = 0;
  let truncated = false;
  fs.writeFileSync(active, '');
  for (const line of logLines) {
    const chunk = line + '&#92;n';
    fs.appendFileSync(active, chunk);
    size += Buffer.byteLength(chunk);
  }
  const peakBytes = size;
  if (size &gt; truncateThresholdBytes) {
    fs.truncateSync(active, 0);
    truncated = true;
  }
  const afterContent = fs.readFileSync(active, 'utf8');
  return {
    peakBytes,
    afterBytes: fs.statSync(active).size,
    truncated,
    keptIncidentMarker: afterContent.includes('INCIDENT_ROOT_CAUSE_503'),
  };
}

// 1. Audit config files
const audit = auditComposeAndDaemon();
console.log('=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===');
for (const s of audit.services) {
  const cap = Number.isFinite(s.worstCaseMb) ? &#96;&#36;{s.worstCaseMb} MB&#96; : 'UNLIMITED';
  console.log(
    &#96;  &#36;{s.name.padEnd(16)} | driver=&#36;{String(s.driver || 'default').padEnd(9)} | &#96; +
    &#96;max-size=&#36;{String(s.maxSize || 'none').padEnd(4)} | max-file=&#36;{String(s.maxFile || 'none').padEnd(4)} | &#96; +
    &#96;compress=&#36;{String(s.compress ?? 'false').padEnd(5)} | cap=&#36;{cap}&#96;
  );
}
console.log(
  &#96;daemon.json defaults : driver=&#36;{audit.daemonSummary.daemonDriver || 'missing'}, &#96; +
  &#96;max-size=&#36;{audit.daemonSummary.daemonMaxSize || 'missing'}, &#96; +
  &#96;max-file=&#36;{audit.daemonSummary.daemonMaxFile || 'missing'}, &#96; +
  &#96;compress=&#36;{audit.daemonSummary.daemonCompress}&#96;
);
console.log(
  &#96;Worst-case 5 services: &#36;{audit.unlimited ? 'UNLIMITED (fills VPS disk!)' : audit.totalWorstCaseMb + ' MB hard ceiling'}&#96;
);
const passConfig = !audit.unlimited &amp;&amp; audit.daemonOk;
console.log(&#96;CONFIG AUDIT         : &#36;{passConfig ? 'PASS' : 'FAIL'} (&#36;{audit.bounded}/&#36;{audit.services.length} services bounded, daemon.json=&#36;{audit.daemonOk ? 'OK' : 'FAIL'})&#96;);

// 2. Real filesystem simulation (scaled 1000x: 50 KB = 50 MB, 200 KB = 200 MB)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-rot-'));
try {
  const logLines = [];
  for (let i = 1; i &lt;= 1800; i++) {
    const marker = i === 1750 ? 'INCIDENT_ROOT_CAUSE_503' : 'request completed';
    logLines.push(JSON.stringify({
      ts: &#96;2026-12-06T02:&#36;{String(Math.floor(i / 60)).padStart(2, '0')}:&#36;{String(i % 60).padStart(2, '0')}.000Z&#96;,
      level: i === 1750 ? 'error' : 'info',
      msg: marker,
      route: '/api/v1/bookings',
      status: i === 1750 ? 503 : 200,
      ms: 42 + (i % 100),
      seq: i,
    }));
  }

  const weekly = simulateWeeklyTruncate(tmpDir, logLines, 200 * 1024);
  // Simulation uses maxFiles=3 (50 KB x 3) to clearly demonstrate .1.gz -&gt; .2.gz shifting;
  // LabFlow's real config uses 20m x 2 because Vector ships logs off-host in Task 3.
  const rotated = simulateRotation(tmpDir, logLines, 50 * 1024, 3);

  console.log('&#92;n=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===');
  console.log(
    &#96;A. Weekly truncate (&gt;200 KB)  | peak=&#36;{weekly.peakBytes} B | after=&#36;{weekly.afterBytes} B | &#96; +
    &#96;truncated=&#36;{weekly.truncated} | keptIncidentMarker=&#36;{weekly.keptIncidentMarker}&#96;
  );
  console.log(
    &#96;B. Continuous rotation (50KBx3)| rotations=&#36;{rotated.rotations} | files=[&#36;{rotated.filesOnDisk.join(', ')}] | &#96; +
    &#96;diskNow=&#36;{rotated.totalBytesOnDisk} B | keptIncidentMarker=&#36;{rotated.keptIncidentMarker}&#96;
  );

  // 3. Open-FD unlink trap simulation (why &#96;rm&#96; on a running container log fails while &#96;truncate -s 0&#96; frees space)
  console.log('&#92;n=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===');
  const openPath = path.join(tmpDir, 'open-container-json.log');
  const fd = fs.openSync(openPath, 'w+');
  try {
    fs.writeSync(fd, Buffer.alloc(102_400, 65)); // 100 KB held by daemon fd
    fs.unlinkSync(openPath);                     // Simulates &#96;rm -json.log&#96; while daemon keeps fd open
    const afterRmStat = fs.fstatSync(fd);
    console.log(
      &#96;After rm (unlink) on open fd  | pathExists=&#36;{fs.existsSync(openPath)} (du sees 0 B) | &#96; +
      &#96;inodeSize=&#36;{afterRmStat.size} B | nlink=&#36;{afterRmStat.nlink} (df &amp; lsof +L1 still see 100 KB!)&#96;
    );
    fs.ftruncateSync(fd, 0);                     // Simulates &#96;truncate -s 0&#96; keeping fd valid
    const afterTruncStat = fs.fstatSync(fd);
    console.log(
      &#96;After ftruncate(fd, 0)        | inodeSize=&#36;{afterTruncStat.size} B (blocks freed immediately while fd stays valid)&#96;
    );
  } finally {
    fs.closeSync(fd);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs
// Task 3: Parse vector.toml, tail Docker json-file logs with disk checkpointing,
// handle non-JSON lines safely (without parse_json! dropping them), and prove
// crash recovery + at-least-once delivery.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, 'configs', 'vector.toml');
const SRC_LOGS_DIR = path.join(__dirname, 'docker-logs');

function parseVectorConfig(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, '');
  const includeMatch = clean.match(/include_images&#92;s*=&#92;s*&#92;[([^&#92;]]*)&#92;]/);
  const includeImages = includeMatch
    ? [...includeMatch[1].matchAll(/["']([^"']+)["']/g)].map((m) =&gt; m[1])
    : null;
  const usesFatalParse = /parse_json!&#92;s*&#92;(/.test(clean);
  const usesSafeParse = /parse_json&#92;s*&#92;(/.test(clean) &amp;&amp; /&#92;.unparsed&#92;s*=&#92;s*true/.test(clean);
  const hasR2Sink = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean) &amp;&amp; /type&#92;s*=&#92;s*["']aws_s3["']/.test(clean);
  return { includeImages, usesFatalParse, usesSafeParse, hasR2Sink };
}

// TODO (Task 3): Implement disk checkpoint load/save so the shipper remembers exact byte offsets
// per container log file across restarts.
function loadCheckpoint(checkpointPath) {
  void checkpointPath;
  return {}; // BROKEN starter: never loads saved offsets!
}

function saveCheckpoint(checkpointPath, offsets) {
  void checkpointPath;
  void offsets;
  // BROKEN starter: never persists offsets to disk!
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith('-json.log')).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const fullPath = path.join(logsDir, file);
    const buf = fs.readFileSync(fullPath);
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const newChunk = buf.subarray(startOffset).toString('utf8');
    const lines = newChunk.split('&#92;n').filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n&#36;/, '');
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) {
          // Simulates Vector's &#96;parse_json!(.message)&#96; aborting/dropping non-JSON events!
          droppedNonJson++;
        } else {
          // Safe VRL fallback: keep raw message and flag unparsed=true
          shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
        }
      }
    }
    offsets[file] = buf.length;
  }

  if (!simulateCrashBeforeSave) {
    saveCheckpoint(checkpointPath, offsets);
  }
  return { shipped, droppedNonJson, skippedContainers, offsets };
}

const cfg = parseVectorConfig(fs.readFileSync(VECTOR_PATH, 'utf8'));
console.log('=== 1. vector.toml Config Inspection ===');
console.log(&#96;include_images filter : &#36;{cfg.includeImages ? JSON.stringify(cfg.includeImages) + ' (BLIND SPOT!)' : 'none (collects ALL containers)'}&#96;);
console.log(&#96;VRL JSON parser       : &#36;{cfg.usesFatalParse ? 'parse_json! (UNSAFE - drops non-JSON!)' : cfg.usesSafeParse ? 'parse_json + .unparsed=true (SAFE)' : 'unknown'}&#96;);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-ship-'));
try {
  const logsCopy = path.join(tmpDir, 'logs');
  fs.mkdirSync(logsCopy);
  for (const f of fs.readdirSync(SRC_LOGS_DIR)) {
    fs.copyFileSync(path.join(SRC_LOGS_DIR, f), path.join(logsCopy, f));
  }
  const cpPath = path.join(tmpDir, 'checkpoint.json');

  // Phase 1: Initial tail
  const p1 = tailOnce(logsCopy, cpPath, cfg);
  const byContainer1 = {};
  for (const e of p1.shipped) byContainer1[e.container] = (byContainer1[e.container] || 0) + 1;

  console.log('&#92;n=== 2. Phase 1: Initial Tail ===');
  console.log(&#96;Shipped events        : &#36;{p1.shipped.length} | byContainer=&#36;{JSON.stringify(byContainer1)}&#96;);
  console.log(&#96;Skipped containers    : &#36;{p1.skippedContainers.length ? p1.skippedContainers.join(', ') : 'none'}&#96;);
  console.log(&#96;Dropped non-JSON      : &#36;{p1.droppedNonJson}&#96;);

  // Phase 2: Shipper stops for 10s while apps keep writing to disk (Architecture A buffer!)
  fs.appendFileSync(
    path.join(logsCopy, 'nginx-json.log'),
    JSON.stringify({
      log: JSON.stringify({ ts: '2026-12-06T02:41:02.000Z', level: 'error', msg: 'upstream bad gateway', method: 'POST', route: '/api/v1/bookings', status: 502, ms: 1005 }) + '&#92;n',
      stream: 'stdout',
      time: '2026-12-06T02:41:02.001000000Z',
    }) + '&#92;n'
  );
  fs.appendFileSync(
    path.join(logsCopy, 'labflow_backend-json.log'),
    JSON.stringify({
      log: 'RangeError: Pool exhausted at BookingRepo.create (/app/src/repo/booking.js:41:11)&#92;n',
      stream: 'stderr',
      time: '2026-12-06T02:41:05.002000000Z',
    }) + '&#92;n'
  );

  // Phase 3: Shipper restarts and resumes from checkpoint.json
  const p3 = tailOnce(logsCopy, cpPath, cfg);
  console.log('&#92;n=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===');
  console.log(&#96;New events delivered  : &#36;{p3.shipped.length} (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)&#96;);
  console.log(&#96;Captured nginx 502    : &#36;{p3.shipped.some((e) =&gt; e.container === 'nginx' &amp;&amp; e.status === 502)}&#96;);
  console.log(&#96;Captured stack trace  : &#36;{p3.shipped.some((e) =&gt; e.unparsed === true &amp;&amp; String(e.message).includes('Pool exhausted'))}&#96;);

  // Phase 4: Crash AFTER shipping a line, BEFORE saving checkpoint -&gt; at-least-once duplicate
  fs.appendFileSync(
    path.join(logsCopy, 'labflow_backend-json.log'),
    JSON.stringify({
      log: JSON.stringify({ ts: '2026-12-06T02:41:10.000Z', level: 'info', msg: 'booking created', route: '/api/v1/bookings', status: 201, ms: 95, userId: 'u_777' }) + '&#92;n',
      stream: 'stdout',
      time: '2026-12-06T02:41:10.001000000Z',
    }) + '&#92;n'
  );
  const p4a = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: true });
  const p4b = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: false });
  const dupCount = p4a.shipped.filter((e) =&gt; e.userId === 'u_777').length + p4b.shipped.filter((e) =&gt; e.userId === 'u_777').length;
  console.log('&#92;n=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===');
  console.log(&#96;Deliveries of u_777   : &#36;{dupCount} (2 = at-least-once duplicate after retry)&#96;);

  const pass = !cfg.includeImages &amp;&amp; !cfg.usesFatalParse &amp;&amp; cfg.usesSafeParse &amp;&amp; p3.shipped.length === 2 &amp;&amp; dupCount === 2;
  console.log(&#96;&#92;nSHIPPER AUDIT         : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs
// Task 4: Audit Promtail/Loki label cardinality in configs/promtail.yml
// and reproduce the "label added today is NOT retroactive" 30-day query trap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMTAIL_PATH = path.join(__dirname, 'configs', 'promtail.yml');

// Measured distinct value counts across LabFlow's 5-container stack (30-day window)
const LABEL_CARDINALITY = {
  container: 5,     // nginx, labflow_backend, postgres, redis, media_worker
  level: 4,         // debug, info, warn, error
  env: 1,           // production
  job: 1,           // docker
  msg: 180,         // grows every time a developer adds a new log call
  route: 45,        // grows with every API endpoint
  userId: 10_000,   // grows with every student/lecturer account
  requestId: 5_000_000,
};

const LOKI_RECOMMENDED_LIMIT = 10_000;
const FORBIDDEN_HIGH_CARD_LABELS = new Set(['msg', 'route', 'userId', 'requestId']);

function parsePromtailLabels(yamlText) {
  const lines = yamlText.split('&#92;n');
  const labels = [];
  let inLabels = false;
  let baseIndent = 0;

  for (const line of lines) {
    if (/^&#92;s*#/.test(line) || !line.trim()) continue;
    const lblHeader = line.match(/^(&#92;s*)-&#92;s*labels:&#92;s*&#36;/);
    if (lblHeader) {
      inLabels = true;
      baseIndent = lblHeader[1].length;
      continue;
    }
    if (inLabels) {
      const indent = line.match(/^(&#92;s*)/)[1].length;
      if (indent &lt;= baseIndent) {
        inLabels = false;
        continue;
      }
      const keyMatch = line.match(/^&#92;s*([a-zA-Z0-9_]+):/);
      if (keyMatch) labels.push(keyMatch[1]);
    }
  }
  return labels;
}

const yamlText = fs.readFileSync(PROMTAIL_PATH, 'utf8');
const labels = parsePromtailLabels(yamlText);

let totalStreams = 1;
const breakdown = [];
const badLabels = [];
for (const lbl of labels) {
  const card = LABEL_CARDINALITY[lbl] ?? 100;
  totalStreams *= card;
  breakdown.push(&#96;&#36;{lbl}(&#36;{card.toLocaleString('en-US')})&#96;);
  if (FORBIDDEN_HIGH_CARD_LABELS.has(lbl)) badLabels.push(lbl);
}

console.log('=== 1. Promtail Label Cardinality Audit ===');
console.log(&#96;Configured labels       : [&#36;{labels.join(', ')}]&#96;);
console.log(&#96;Cartesian product       : &#36;{breakdown.join(' x ')} = &#36;{totalStreams.toLocaleString('en-US')} streams&#96;);
console.log(&#96;Loki active stream cap  : ~&#36;{LOKI_RECOMMENDED_LIMIT.toLocaleString('en-US')} streams/tenant&#96;);
console.log(&#96;High-cardinality traps  : &#36;{badLabels.length ? badLabels.join(', ') : 'none'}&#96;);

const hasContainer = labels.includes('container');
const hasLevel = labels.includes('level');
const pass = hasContainer &amp;&amp; hasLevel &amp;&amp; badLabels.length === 0 &amp;&amp; totalStreams &lt;= 100;
console.log(&#96;CARDINALITY AUDIT       : &#36;{pass ? 'PASS' : 'FAIL'} (&#36;{totalStreams.toLocaleString('en-US')} active streams)&#96;);

// 2. Demonstrate the "label added today is NOT retroactive" trap (Lesson 2.4)
console.log('&#92;n=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===');
const chunks = [];
for (let day = 1; day &lt;= 30; day++) {
  // Days 1..23 were ingested with { container: "labflow_backend", level: "error" }
  // On Day 24, someone added a new label &#96;service: "labflow"&#96; to Promtail
  const chunkLabels = day &lt; 24
    ? { container: 'labflow_backend', level: 'error' }
    : { container: 'labflow_backend', level: 'error', service: 'labflow' };
  chunks.push({ day, labels: chunkLabels, errorCount: 12 });
}

const byNewLabel = chunks.filter((c) =&gt; c.labels.service === 'labflow');
const byOriginalLabel = chunks.filter((c) =&gt; c.labels.container === 'labflow_backend');
console.log(&#96;Query {service="labflow"} over 30d           : &#36;{byNewLabel.length}/30 days returned (&#36;{byNewLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- SILENT 23-DAY GAP!&#96;);
console.log(&#96;Query {container="labflow_backend"} over 30d : &#36;{byOriginalLabel.length}/30 days returned (&#36;{byOriginalLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- COMPLETE HISTORY&#96;);
EOF

cat &gt; chay/obs-lab-2/khoi-dau/05-logql-lab.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/05-logql-lab.mjs
// Task 5: Query LabFlow's Loki-style indexed log streams using LogQL,
// and compare query scan cost (streams &amp; bytes scanned) for pinned vs unpinned selectors.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, 'docker-logs');

// Build Loki-style stream index keyed strictly by low-cardinality labels: {container, level}
function loadIndexedStreams() {
  const streams = new Map();
  const addLine = (container, level, line) =&gt; {
    const key = &#96;container=&#36;{container},level=&#36;{level}&#96;;
    if (!streams.has(key)) streams.set(key, { labels: { container, level }, lines: [], totalBytes: 0 });
    const s = streams.get(key);
    s.lines.push(line);
    s.totalBytes += Buffer.byteLength(line) + 1;
  };

  // Load real fixture lines from all 4 containers
  for (const file of fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith('-json.log')).sort()) {
    const container = file.replace(/-json&#92;.log&#36;/, '');
    const rawLines = fs.readFileSync(path.join(LOG_DIR, file), 'utf8').trim().split('&#92;n');
    for (const raw of rawLines) {
      const env = JSON.parse(raw);
      const text = env.log.replace(/&#92;n&#36;/, '');
      let level = 'unparsed';
      try {
        const obj = JSON.parse(text);
        level = obj.level || 'info';
      } catch {
        level = 'unparsed';
      }
      addLine(container, level, text);
    }
  }

  // Add realistic background noise across other containers so scan cost is visible
  for (let i = 0; i &lt; 400; i++) {
    addLine('nginx', 'info', JSON.stringify({ ts: '2026-12-06T02:40:00.000Z', level: 'info', msg: 'proxy request', route: '/static/app.js', status: 200, ms: 4 }));
    addLine('media_worker', 'error', JSON.stringify({ ts: '2026-12-06T02:40:15.000Z', level: 'error', msg: 'ffmpeg frame drop', jobId: &#96;vid_&#36;{i}&#96;, ms: 420 }));
    addLine('redis', 'error', JSON.stringify({ ts: '2026-12-06T02:40:16.000Z', level: 'error', msg: 'bgsave warning', ms: 12 }));
  }
  return [...streams.values()];
}

// Mini LogQL evaluator supporting:
//   {k="v", ...} [|= "substr"] [| json] [| field="val" | field &gt; num]
function runLogQL(streams, query) {
  const m = query.trim().match(/^&#92;{([^}]*)&#92;}(.*)&#36;/);
  if (!m) throw new Error(&#96;Invalid LogQL selector: &#36;{query}&#96;);
  const selectorPairs = [...m[1].matchAll(/([a-zA-Z0-9_]+)&#92;s*=&#92;s*"([^"]*)"/g)].map((x) =&gt; [x[1], x[2]]);
  const rest = m[2].trim();

  // Step 1: Select streams by indexed labels ONLY
  const selected = streams.filter((s) =&gt;
    selectorPairs.every(([k, v]) =&gt; s.labels[k] === v)
  );
  const streamsScanned = selected.length;
  const bytesScanned = selected.reduce((sum, s) =&gt; sum + s.totalBytes, 0);

  // Step 2: Parse pipeline stages
  const lineFilters = [...rest.matchAll(/&#92;|=&#92;s*"([^"]*)"/g)].map((x) =&gt; x[1]);
  const parseJson = /&#92;|&#92;s*json&#92;b/.test(rest);
  const eqFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*=&#92;s*"([^"]*)"/g)].map((x) =&gt; [x[1], x[2]]);
  const gtFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*&gt;&#92;s*(&#92;d+(?:&#92;.&#92;d+)?)/g)].map((x) =&gt; [x[1], Number(x[2])]);

  // Step 3: Scan bytes inside selected streams
  const matches = [];
  for (const s of selected) {
    for (const line of s.lines) {
      if (!lineFilters.every((sub) =&gt; line.includes(sub))) continue;
      let parsed = null;
      if (parseJson) {
        try { parsed = JSON.parse(line); } catch { continue; }
        if (!eqFilters.every(([k, v]) =&gt; String(parsed[k]) === v)) continue;
        if (!gtFilters.every(([k, num]) =&gt; typeof parsed[k] === 'number' &amp;&amp; parsed[k] &gt; num)) continue;
      }
      matches.push({ labels: s.labels, line, parsed });
    }
  }
  return { streamsScanned, bytesScanned, matches };
}

const streams = loadIndexedStreams();

// TODO (Task 5): Fill in the 4 proper LogQL queries below!
// Rules:
//   - Always pin &#96;container="labflow_backend"&#96; first in your selector.
//   - Do NOT assume &#96;route&#96; or &#96;ms&#96; are indexed labels — extract them with &#96;| json&#96;.
const QUERIES = {
  // Anti-pattern (keep as-is to compare scan cost): missing container pin!
  unpinnedBad: '{level="error"} |= "bookings"',

  // TODO Q1: Pin container="labflow_backend" AND level="error"
  q1_backendErrors: '{level="error"}',

  // TODO Q2: Backend errors whose raw line contains "bookings" (selector first, then |=)
  q2_bookingErrors: '{level="error"}',

  // TODO Q3: All labflow_backend logs for route "/api/v1/bookings" using | json
  q3_bookingRoute: '{container="labflow_backend"}',

  // TODO Q4: Slow labflow_backend requests with numeric ms &gt; 1000 using | json
  q4_slowRequests: '{container="labflow_backend"}',
};

console.log('=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===');
const bad = runLogQL(streams, QUERIES.unpinnedBad);
const q2 = runLogQL(streams, QUERIES.q2_bookingErrors);
const savedPct = ((1 - q2.bytesScanned / bad.bytesScanned) * 100).toFixed(1);
console.log(&#96;UNPINNED : &#36;{QUERIES.unpinnedBad}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{bad.streamsScanned}, bytesScanned=&#36;{bad.bytesScanned} B, matches=&#36;{bad.matches.length}&#96;);
console.log(&#96;PINNED   : &#36;{QUERIES.q2_bookingErrors}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{q2.streamsScanned}, bytesScanned=&#36;{q2.bytesScanned} B, matches=&#36;{q2.matches.length} (-&#36;{savedPct}% bytes scanned)&#96;);

console.log('&#92;n=== 2. Diagnostic Queries on LabFlow ===');
const q1 = runLogQL(streams, QUERIES.q1_backendErrors);
console.log(&#96;Q1 (&#36;{QUERIES.q1_backendErrors}): &#36;{q1.matches.length} matches (streamsScanned=&#36;{q1.streamsScanned})&#96;);

const q3 = runLogQL(streams, QUERIES.q3_bookingRoute);
console.log(&#96;Q3 (&#36;{QUERIES.q3_bookingRoute}): &#36;{q3.matches.length} matches&#96;);

const q4 = runLogQL(streams, QUERIES.q4_slowRequests);
console.log(&#96;Q4 (&#36;{QUERIES.q4_slowRequests}): &#36;{q4.matches.length} matches&#96;);
for (const m of q4.matches) {
  if (m.parsed) {
    console.log(&#96;   - [&#36;{m.parsed.level}] &#36;{m.parsed.route} status=&#36;{m.parsed.status} ms=&#36;{m.parsed.ms} (&#36;{m.parsed.msg})&#96;);
  }
}

// TODO Q5: Run &#96;runLogQL(streams, '{container="labflow_backend", level="error"} | json')&#96; so each match has &#96;m.parsed&#96;,
// then group by &#96;m.parsed.route&#96; (simulating topk(5, sum by (route) (count_over_time(...)))), and compute p99 latency
// from &#96;runLogQL(streams, '{container="labflow_backend"} | json')&#96; (showing how many lines had to be scanned &amp; sorted).
console.log('&#92;n=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===');
console.log('TODO: run runLogQL(streams, &#92;'{container="labflow_backend", level="error"} | json&#92;'), group by m.parsed.route, and compute p99 ms from all backend JSON lines');
EOF

cat &gt; chay/obs-lab-2/khoi-dau/06-compression-retention.mjs &lt;&lt;'EOF'
// chay/obs-lab-2/khoi-dau/06-compression-retention.mjs
// Task 6: Measure gzip vs zstd compression on 200,000 realistic LabFlow JSON log lines,
// compute ingestion volume reduction levers (/health + debug + 1% 200 sampling),
// and verify the 4-tier retention plan + [sinks.r2_archive] in vector.toml.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, 'configs', 'vector.toml');
const PLAN_PATH = path.join(__dirname, 'ke-hoach-luu-tru.md');

const ROUTES = ['/api/v1/bookings', '/api/v1/rooms', '/api/v1/equipment', '/api/v1/auth/me', '/api/v1/notes'];
const CODES = [200, 200, 200, 200, 200, 200, 200, 200, 201, 400, 404, 500, 503];
const N = 200_000;

function generateCorpus(count) {
  const lines = new Array(count);
  const baseMs = Date.UTC(2026, 11, 6, 2, 0, 0);
  for (let i = 0; i &lt; count; i++) {
    const status = CODES[i % CODES.length];
    lines[i] = JSON.stringify({
      ts: new Date(baseMs + i * 5).toISOString(),
      level: status &gt;= 500 ? 'error' : 'info',
      msg: 'request completed',
      method: i % 7 === 0 ? 'POST' : 'GET',
      route: ROUTES[i % ROUTES.length],
      status,
      ms: 8 + ((i * 37) % 400),
      userId: 'u_' + ((i * 2654435761) % 10000).toString(16).padStart(4, '0'),
    });
  }
  return Buffer.from(lines.join('&#92;n') + '&#92;n');
}

// TODO (Task 6a): Compress &#96;rawBuf&#96; with &#96;zlib.gzipSync(rawBuf, { level: 6 })&#96;
// and &#96;zlib.zstdCompressSync(rawBuf)&#96; (if available on your Node version).
function measureCompression(rawBuf) {
  // BROKEN starter: does not compress at all!
  return {
    rawBytes: rawBuf.length,
    gzipBytes: rawBuf.length,
    zstdBytes: rawBuf.length,
    gzipRatio: 1.0,
    zstdRatio: 1.0,
  };
}

// TODO (Task 6b): Compute ingestion volume reduction on a realistic traffic stream:
//   - 100,000 lines representing mixed LabFlow traffic:
//       * 15% debug lines (left on by accident)
//       * 15% /health 200 OK probe lines (2,880/day/container x 5 containers = 14,400+ noise)
//       * 65% routine 200/201 business requests
//       *  5% error/warn/slow (&gt;1000ms) lines (MUST KEEP 100%!)
//   - Optimization levers:
//       1. Drop all &#96;debug&#96; in production
//       2. Drop successful &#96;/health&#96; probes (status === 200)
//       3. Keep 100% of &#96;error&#96;, &#96;warn&#96;, or slow (&#96;ms &gt; 1000&#96;) lines
//       4. Sample 1% of routine 200/201 requests: increment &#96;routine200Index&#96; on each routine 200/201 line
//          and keep it when &#96;routine200Index % 100 === 0&#96; (do NOT use &#96;i % 100 === 0&#96;, which collides with &#96;debug&#96;!)
function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    // BROKEN starter: ingests 100% of lines without filtering or sampling!
    void isDebug;
    void isHealthOk;
    void routine200Index;
    kept++;
    if (isCritical) errorsKept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}

function auditR2Sink(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, '');
  const hasBlock = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean);
  const hasS3 = /type&#92;s*=&#92;s*["']aws_s3["']/.test(clean);
  const hasRegion = /region&#92;s*=&#92;s*["']auto["']/.test(clean);
  const hasPrefix = /key_prefix&#92;s*=&#92;s*["']logs&#92;/%Y&#92;/%m&#92;/%d&#92;/["']/.test(clean);
  const hasGzip = /compression&#92;s*=&#92;s*["']gzip["']/.test(clean);
  return {
    hasBlock,
    hasS3,
    hasRegion,
    hasPrefix,
    hasGzip,
    ok: hasBlock &amp;&amp; hasS3 &amp;&amp; hasRegion &amp;&amp; hasPrefix &amp;&amp; hasGzip,
  };
}

function auditRetentionPlan(planPath) {
  if (!fs.existsSync(planPath)) return { exists: false, fourTiers: false, noTodo: false, ok: false };
  const text = fs.readFileSync(planPath, 'utf8');
  const dataRows = text.split('&#92;n').filter((l) =&gt; l.trim().startsWith('|') &amp;&amp; !/^&#92;|&#92;s*-+/.test(l.trim())).slice(1);
  const fourTiers = dataRows.length &gt;= 4;
  const noTodo = !/&#92;bTODO&#92;b/i.test(text);
  return { exists: true, fourTiers, noTodo, ok: fourTiers &amp;&amp; noTodo };
}

const rawBuf = generateCorpus(N);
const bytesPerLine = rawBuf.length / N;
const comp = measureCompression(rawBuf);
const MB = 1024 ** 2;
const GB = 1024 ** 3;

console.log('=== 1. Structured Log Compression (N = 200,000 JSON lines) ===');
console.log(&#96;Raw size        : &#36;{(comp.rawBytes / MB).toFixed(2)} MB (&#36;{bytesPerLine.toFixed(0)} B/line)&#96;);
console.log(&#96;gzip -6         : &#36;{(comp.gzipBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.gzipRatio.toFixed(1)}x smaller&#96;);
if (comp.zstdBytes !== null) {
  console.log(&#96;zstd (default)  : &#36;{(comp.zstdBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.zstdRatio.toFixed(1)}x smaller&#96;);
} else {
  console.log('zstd (default)  : N/A (requires Node 22.15+ / 23.8+)');
}

// 30-day projection at 50 rps x 5 lines/req
const lines30d = 50 * 5 * 86_400 * 30;
const raw30dGb = (lines30d * bytesPerLine) / GB;
const gzip30dGb = raw30dGb / comp.gzipRatio;
const zstd30dGb = comp.zstdRatio ? raw30dGb / comp.zstdRatio : null;
console.log('&#92;n=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===');
console.log(&#96;Raw (local disk): &#36;{raw30dGb.toFixed(1)} GB&#96;);
console.log(&#96;gzip -6 (Loki)  : &#36;{gzip30dGb.toFixed(1)} GB&#96;);
if (zstd30dGb !== null) {
  console.log(&#96;zstd            : &#36;{zstd30dGb.toFixed(1)} GB&#96;);
}

const healthNoisePerDay = (86_400 / 30) * 5; // 5 containers polled every 30s
const lev = simulateVolumeLevers();
const cutPct = ((1 - lev.kept / lev.totalLines) * 100).toFixed(1);
console.log('&#92;n=== 3. Ingestion Volume Levers (Real Cost Driver) ===');
console.log(&#96;/health 30s probes (5 svcs): &#36;{healthNoisePerDay.toLocaleString('en-US')} noise lines/day&#96;);
console.log(&#96;Ingested lines             : &#36;{lev.kept.toLocaleString('en-US')} / &#36;{lev.totalLines.toLocaleString('en-US')} (-&#36;{cutPct}% volume)&#96;);
console.log(&#96;Critical errors preserved  : &#36;{lev.errorsKept} / &#36;{lev.errorsTotal} (100% required)&#96;);

const r2 = auditR2Sink(fs.readFileSync(VECTOR_PATH, 'utf8'));
const plan = auditRetentionPlan(PLAN_PATH);
console.log('&#92;n=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===');
console.log(&#96;R2 sink config  : block=&#36;{r2.hasBlock}, aws_s3=&#36;{r2.hasS3}, regionAuto=&#36;{r2.hasRegion}, dailyPrefix=&#36;{r2.hasPrefix}, gzip=&#36;{r2.hasGzip}&#96;);
console.log(&#96;Retention plan  : exists=&#36;{plan.exists}, fourTiers=&#36;{plan.fourTiers}, noTodo=&#36;{plan.noTodo}&#96;);
const pass = comp.gzipRatio &gt;= 8 &amp;&amp; lev.kept / lev.totalLines &lt;= 0.1 &amp;&amp; lev.errorsKept === lev.errorsTotal &amp;&amp; r2.ok &amp;&amp; plan.ok;
console.log(&#96;RETENTION AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/daemon.json &lt;&lt;'EOF'
{}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/docker-compose.yml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# BROKEN: none of the 5 LabFlow services have a logging: block!
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    depends_on:
      - labflow_backend

  labflow_backend:
    image: ghcr.io/labflow/backend:latest
    environment:
      - NODE_ENV=production

  postgres:
    image: postgres:17-alpine
    environment:
      - POSTGRES_DB=labflow

  redis:
    image: redis:7-alpine

  media_worker:
    image: ghcr.io/labflow/media-worker:latest
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/promtail.yml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage's expressions.
# BROKEN: promotes high-cardinality fields (msg, route, userId) to Loki labels!
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      msg:
      route:
      userId:
EOF

cat &gt; chay/obs-lab-2/khoi-dau/configs/vector.toml &lt;&lt;'EOF'
# chay/obs-lab-2/khoi-dau/configs/vector.toml
# BROKEN:
#   1. include_images filters ONLY labflow_backend -&gt; blind spot for nginx, postgres, media_worker!
#   2. parse_json!(.message) with ! silently drops non-JSON lines (startup banners, crash stack traces, nginx/postgres logs)
#   3. Missing [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2

[sources.docker]
type = "docker_logs"
include_images = ["labflow_backend"]

[transforms.parse]
type = "remap"
inputs = ["docker"]
source = '''
  . = parse_json!(.message)
'''

[sinks.loki]
type = "loki"
inputs = ["parse"]
endpoint = "http://loki:3100"
encoding.codec = "json"
labels.container = "{{ container_name }}"
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/labflow_backend-json.log &lt;&lt;'EOF'
{"log":"LabFlow API v2.4 listening on port 3000&#92;n","stream":"stdout","time":"2026-12-06T02:39:50.101234567Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:00.000Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/health&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":2}&#92;n","stream":"stdout","time":"2026-12-06T02:40:00.002100000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:02.110Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":34,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:02.112450000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:04.220Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"booking created&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":145,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:04.223890000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:06.500Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"booking created&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":1380,&#92;"userId&#92;":&#92;"u_205&#92;"}&#92;n","stream":"stdout","time":"2026-12-06T02:40:06.504120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:08.700Z&#92;",&#92;"level&#92;":&#92;"warn&#92;",&#92;"msg&#92;":&#92;"cache fallback to database&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":620,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:08.705910000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:11.415Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"database query failed&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":503,&#92;"ms&#92;":3012,&#92;"userId&#92;":&#92;"u_102&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:11.419300000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:14.800Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"database query failed&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":503,&#92;"ms&#92;":3045,&#92;"userId&#92;":&#92;"u_309&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:14.805120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:18.120Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"equipment lock timeout&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/equipment/borrow&#92;",&#92;"status&#92;":500,&#92;"ms&#92;":1540,&#92;"userId&#92;":&#92;"u_411&#92;"}&#92;n","stream":"stderr","time":"2026-12-06T02:40:18.126400000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:30.000Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"request completed&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/health&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":3}&#92;n","stream":"stdout","time":"2026-12-06T02:40:30.003200000Z"}
{"log":"Prisma schema loaded from prisma/schema.prisma&#92;n","stream":"stderr","time":"2026-12-06T02:40:31.010000000Z"}
{"log":"TypeError: Cannot read properties of undefined (reading 'roomId') at createBooking (/app/src/routes/bookings.js:84:19)&#92;n","stream":"stderr","time":"2026-12-06T02:40:35.220987654Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/media_worker-json.log &lt;&lt;'EOF'
{"log":"frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2kbits/s&#92;n","stream":"stderr","time":"2026-12-06T02:40:05.001000000Z"}
{"log":"frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2kbits/s&#92;n","stream":"stderr","time":"2026-12-06T02:40:09.001000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:09.120Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"video encoded&#92;",&#92;"jobId&#92;":&#92;"vid_88&#92;",&#92;"ms&#92;":8120}&#92;n","stream":"stdout","time":"2026-12-06T02:40:09.122000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:25.400Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"worker memory near limit&#92;",&#92;"jobId&#92;":&#92;"vid_89&#92;",&#92;"rssMb&#92;":512,&#92;"ms&#92;":1240}&#92;n","stream":"stderr","time":"2026-12-06T02:40:25.402000000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/nginx-json.log &lt;&lt;'EOF'
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:02.115Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"proxy request&#92;",&#92;"method&#92;":&#92;"GET&#92;",&#92;"route&#92;":&#92;"/api/v1/rooms&#92;",&#92;"status&#92;":200,&#92;"ms&#92;":36}&#92;n","stream":"stdout","time":"2026-12-06T02:40:02.116000000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:04.225Z&#92;",&#92;"level&#92;":&#92;"info&#92;",&#92;"msg&#92;":&#92;"proxy request&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":201,&#92;"ms&#92;":148}&#92;n","stream":"stdout","time":"2026-12-06T02:40:04.226000000Z"}
{"log":"2026/12/06 02:40:20 [error] 19#19: *412 upstream prematurely closed connection while reading response header from upstream, request: &#92;"POST /api/v1/bookings HTTP/1.1&#92;"&#92;n","stream":"stderr","time":"2026-12-06T02:40:20.004120000Z"}
{"log":"{&#92;"ts&#92;":&#92;"2026-12-06T02:40:20.005Z&#92;",&#92;"level&#92;":&#92;"error&#92;",&#92;"msg&#92;":&#92;"upstream bad gateway&#92;",&#92;"method&#92;":&#92;"POST&#92;",&#92;"route&#92;":&#92;"/api/v1/bookings&#92;",&#92;"status&#92;":502,&#92;"ms&#92;":1002}&#92;n","stream":"stdout","time":"2026-12-06T02:40:20.006120000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/docker-logs/postgres-json.log &lt;&lt;'EOF'
{"log":"2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time&#92;n","stream":"stderr","time":"2026-12-06T02:40:01.006000000Z"}
{"log":"2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement: SELECT * FROM bookings WHERE room_id = 'lab_301' FOR UPDATE&#92;n","stream":"stderr","time":"2026-12-06T02:40:11.413000000Z"}
EOF

cat &gt; chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md &lt;&lt;'EOF'
# Kế hoạch lưu trữ log 4 bậc — LabFlow

| Bậc | Nơi lưu | Thời hạn | Số GB ước tính (50 rps × 5 dòng/req) | Một câu lý do |
|---|---|---|---|---|
| Bậc 1 (Nóng / Đệm tại chỗ) | Docker &#96;json-file&#96; (&#96;20m × 2&#96;, &#96;compress: true&#96;) | 0–1 giờ | Tối đa 0,20 GB (200 MB trần cứng cho 5 container) | Làm đường lùi &#96;docker logs&#96; tức thì khi chính trình thu Vector đang khởi động lại hoặc gặp sự cố, không để log ăn ổ đĩa PostgreSQL. |
| Bậc 2 (Ấm / Truy vấn nhanh) | TODO (Loki) | TODO (0–14 ngày) | TODO (tính từ kết quả nén gzip 30 ngày) | TODO |
| Bậc 3 (Lạnh / Lưu đối tượng) | TODO (Cloudflare R2) | TODO (14–90 ngày) | TODO (tính theo tháng/90 ngày) | TODO |
| Bậc 4 (Xoá có chủ đích) | TODO (Lifecycle delete) | TODO (&gt; 90 ngày) | 0 GB | TODO |
EOF</code></pre>

<p><strong>Bước 1 — Dựng thư mục, 4 tệp cấu hình đang hỏng và khung <code>ke-hoach-luu-tru.md</code>:</strong> chép và chạy khối lệnh bên dưới trên terminal (bash/zsh; trên Windows dùng Git Bash hoặc WSL). Toàn bộ mã khởi đầu của 6 script <code>.mjs</code> — gồm đủ chữ ký hàm, bộ sinh dữ liệu tất định và các dòng <code>TODO</code> — được đặt trực tiếp ngay trong từng Nhiệm vụ 1–6 để bạn dựng và sửa lần lượt từng tệp.</p>
<pre><code class="language-bash">mkdir -p chay/obs-lab-2/khoi-dau/configs chay/obs-lab-2/khoi-dau/docker-logs

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# chay/obs-lab-2/khoi-dau/configs/docker-compose.yml
# BROKEN: none of the 5 LabFlow services have a logging: block!
services:
  nginx:
    image: nginx:1.27-alpine
    ports:
      - &quot;80:80&quot;
    depends_on:
      - labflow_backend

  labflow_backend:
    image: ghcr.io/labflow/backend:latest
    environment:
      - NODE_ENV=production

  postgres:
    image: postgres:17-alpine
    environment:
      - POSTGRES_DB=labflow

  redis:
    image: redis:7-alpine

  media_worker:
    image: ghcr.io/labflow/media-worker:latest
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/daemon.json
{}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/vector.toml
# chay/obs-lab-2/khoi-dau/configs/vector.toml
# BROKEN:
#   1. include_images filters ONLY labflow_backend -&gt; blind spot for nginx, postgres, media_worker!
#   2. parse_json!(.message) with ! silently drops non-JSON lines (startup banners, crash stack traces, nginx/postgres logs)
#   3. Missing [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2

[sources.docker]
type = &quot;docker_logs&quot;
include_images = [&quot;labflow_backend&quot;]

[transforms.parse]
type = &quot;remap&quot;
inputs = [&quot;docker&quot;]
source = &#39;&#39;&#39;
  . = parse_json!(.message)
&#39;&#39;&#39;

[sinks.loki]
type = &quot;loki&quot;
inputs = [&quot;parse&quot;]
endpoint = &quot;http://loki:3100&quot;
encoding.codec = &quot;json&quot;
labels.container = &quot;{{ container_name }}&quot;
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/configs/promtail.yml
# chay/obs-lab-2/khoi-dau/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage&#39;s expressions.
# BROKEN: promotes high-cardinality fields (msg, route, userId) to Loki labels!
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      msg:
      route:
      userId:
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md
# Kế hoạch lưu trữ log 4 bậc — LabFlow

| Bậc | Nơi lưu | Thời hạn | Số GB ước tính (50 rps × 5 dòng/req) | Một câu lý do |
|---|---|---|---|---|
| Bậc 1 (Nóng / Đệm tại chỗ) | Docker &#96;json-file&#96; (&#96;20m × 2&#96;, &#96;compress: true&#96;) | 0–1 giờ | Tối đa 0,20 GB (200 MB trần cứng cho 5 container) | Làm đường lùi &#96;docker logs&#96; tức thì khi chính trình thu Vector đang khởi động lại hoặc gặp sự cố, không để log ăn ổ đĩa PostgreSQL. |
| Bậc 2 (Ấm / Truy vấn nhanh) | TODO (Loki) | TODO (0–14 ngày) | TODO (tính từ kết quả nén gzip 30 ngày) | TODO |
| Bậc 3 (Lạnh / Lưu đối tượng) | TODO (Cloudflare R2) | TODO (14–90 ngày) | TODO (tính theo tháng/90 ngày) | TODO |
| Bậc 4 (Xoá có chủ đích) | TODO (Lifecycle delete) | TODO (&gt; 90 ngày) | 0 GB | TODO |
EOF</code></pre>
<p><strong>Bước 2 — Tạo 4 tệp log mẫu Docker (12 + 4 + 2 + 4 = 22 dòng):</strong> mọi con số đầu ra ở Nhiệm vụ 1, 3 và 5 đều phụ thuộc chính xác vào 22 dòng này.</p>
<pre><code class="language-bash">cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/labflow_backend-json.log
{&quot;log&quot;:&quot;LabFlow API v2.4 listening on port 3000&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:39:50.101234567Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:00.000Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/health&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:2}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:00.002100000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:02.110Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:34,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:02.112450000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:04.220Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;booking created&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:145,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:04.223890000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:06.500Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;booking created&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:1380,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_205&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:06.504120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:08.700Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;warn&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;cache fallback to database&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:620,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:08.705910000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:11.415Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;database query failed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:503,&#92;&quot;ms&#92;&quot;:3012,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_102&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:11.419300000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:14.800Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;database query failed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:503,&#92;&quot;ms&#92;&quot;:3045,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_309&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:14.805120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:18.120Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;equipment lock timeout&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/equipment/borrow&#92;&quot;,&#92;&quot;status&#92;&quot;:500,&#92;&quot;ms&#92;&quot;:1540,&#92;&quot;userId&#92;&quot;:&#92;&quot;u_411&#92;&quot;}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:18.126400000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:30.000Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;request completed&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/health&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:3}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:30.003200000Z&quot;}
{&quot;log&quot;:&quot;Prisma schema loaded from prisma/schema.prisma&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:31.010000000Z&quot;}
{&quot;log&quot;:&quot;TypeError: Cannot read properties of undefined (reading &#39;roomId&#39;) at createBooking (/app/src/routes/bookings.js:84:19)&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:35.220987654Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/nginx-json.log
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:02.115Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;proxy request&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;GET&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/rooms&#92;&quot;,&#92;&quot;status&#92;&quot;:200,&#92;&quot;ms&#92;&quot;:36}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:02.116000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:04.225Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;proxy request&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:201,&#92;&quot;ms&#92;&quot;:148}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:04.226000000Z&quot;}
{&quot;log&quot;:&quot;2026/12/06 02:40:20 [error] 19#19: *412 upstream prematurely closed connection while reading response header from upstream, request: &#92;&quot;POST /api/v1/bookings HTTP/1.1&#92;&quot;&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:20.004120000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:20.005Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;upstream bad gateway&#92;&quot;,&#92;&quot;method&#92;&quot;:&#92;&quot;POST&#92;&quot;,&#92;&quot;route&#92;&quot;:&#92;&quot;/api/v1/bookings&#92;&quot;,&#92;&quot;status&#92;&quot;:502,&#92;&quot;ms&#92;&quot;:1002}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:20.006120000Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/postgres-json.log
{&quot;log&quot;:&quot;2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:01.006000000Z&quot;}
{&quot;log&quot;:&quot;2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement: SELECT * FROM bookings WHERE room_id = &#39;lab_301&#39; FOR UPDATE&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:11.413000000Z&quot;}
EOF

cat &lt;&lt;&#39;EOF&#39; &gt; chay/obs-lab-2/khoi-dau/docker-logs/media_worker-json.log
{&quot;log&quot;:&quot;frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2kbits/s&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:05.001000000Z&quot;}
{&quot;log&quot;:&quot;frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2kbits/s&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:09.001000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:09.120Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;info&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;video encoded&#92;&quot;,&#92;&quot;jobId&#92;&quot;:&#92;&quot;vid_88&#92;&quot;,&#92;&quot;ms&#92;&quot;:8120}&#92;n&quot;,&quot;stream&quot;:&quot;stdout&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:09.122000000Z&quot;}
{&quot;log&quot;:&quot;{&#92;&quot;ts&#92;&quot;:&#92;&quot;2026-12-06T02:40:25.400Z&#92;&quot;,&#92;&quot;level&#92;&quot;:&#92;&quot;error&#92;&quot;,&#92;&quot;msg&#92;&quot;:&#92;&quot;worker memory near limit&#92;&quot;,&#92;&quot;jobId&#92;&quot;:&#92;&quot;vid_89&#92;&quot;,&#92;&quot;rssMb&#92;&quot;:512,&#92;&quot;ms&#92;&quot;:1240}&#92;n&quot;,&quot;stream&quot;:&quot;stderr&quot;,&quot;time&quot;:&quot;2026-12-06T02:40:25.402000000Z&quot;}
EOF</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Container ứng dụng (fd 1/2)</span><span class="lz-v"><code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>redis</code>, <code>media_worker</code> ghi NDJSON (và thỉnh thoảng dòng văn bản thường) ra ống.</span></div>
  <div class="lz-layer"><span class="lz-k">Docker json-file + xoay vòng</span><span class="lz-v">Bọc mỗi dòng (phình ~1,63×) vào <code>&lt;id&gt;-json.log</code> bị chặn trần bởi <code>max-size: 20m</code> × <code>max-file: 2</code> + <code>compress: true</code> (Bậc 1: đệm 0–1 giờ).</span></div>
  <div class="lz-layer"><span class="lz-k">Trình thu Vector (Kiến trúc A)</span><span class="lz-v">Đọc đuổi MỌI container từ đĩa nhờ checkpoint vị trí byte, tách JSON an toàn (gắn <code>.unparsed = true</code> nếu không phải JSON), lọc nhiễu/lấy mẫu mã 200.</span></div>
  <div class="lz-layer"><span class="lz-k">Loki (Bậc 2: 0–14 ngày)</span><span class="lz-v">CHỈ đánh chỉ mục nhãn có chặn (<code>container</code>, <code>level</code> → 20 luồng), nén chunk ~14,2×, trả lời truy vấn LogQL ghim nhãn trong vài mili giây.</span></div>
  <div class="lz-layer"><span class="lz-k">Cloudflare R2 (Bậc 3: 14–90 ngày)</span><span class="lz-v">Lưu NDJSON đã gzip theo ngày (<code>logs/%Y/%m/%d/</code>) không tốn phí băng thông ra; quy tắc vòng đời tự xoá có chủ đích sau 90 ngày (Bậc 4).</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Đo độ phình phong bì json-file của Docker và bóc trần bẫy cảnh báo stream==&quot;stderr&quot;</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi ước lượng dung lượng đĩa tính từ kích thước dòng JSON của ứng dụng đều thiếu khoảng 62–63%, vì trình ghi mặc định <code>json-file</code> của Docker bọc JSON của bạn vào một chuỗi bên trong đối tượng JSON khác và thoát (escape) toàn bộ dấu ngoặc kép (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">Bài 2.1</a>). Đồng thời, đặt cảnh báo theo trường <code>stream</code> của Docker là nhầm lẫn giữa luồng file descriptor của Linux với mức độ nghiêm trọng (log level).</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs
// Task 1: Measure Docker json-file envelope bloat, project 6 GB VPS disk exhaustion,
// and prove why alerting on stream === &quot;stderr&quot; causes false alarms.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, &#39;docker-logs&#39;);

const sampleAppLine = JSON.stringify({
  ts: &#39;2026-12-06T02:40:04.220Z&#39;,
  level: &#39;info&#39;,
  msg: &#39;booking created&#39;,
  method: &#39;POST&#39;,
  route: &#39;/api/v1/bookings&#39;,
  status: 201,
  ms: 145,
  userId: &#39;u_102&#39;,
});

// TODO (Task 1a): Wrap sampleAppLine in Docker&#39;s json-file envelope:
//   { log: sampleAppLine + &#39;&#92;n&#39;, stream: &#39;stdout&#39;, time: &#39;2026-12-06T02:40:04.223890000Z&#39; }
// Compute rawBytes (+1 for trailing newline), wrappedBytes (+1 for trailing newline),
// bloatFactor (wrappedBytes / rawBytes), and escapedQuotes (number of &#96;&quot;&#96; in sampleAppLine).
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  // BROKEN starter: ignores Docker json-file envelope completely!
  return {
    rawBytes,
    wrappedBytes: rawBytes,
    bloatFactor: 1.0,
    escapedQuotes: 0,
    wrappedPreview: &#39;(TODO: wrap in Docker json-file envelope)&#39;,
  };
}

const SCENARIOS = [
  [50, 1],
  [50, 5],
  [50, 20],
  [200, 5],
];

// TODO (Task 1b): Audit all 4 files in docker-logs/ and compare:
//   - Naive alert rule: envelope.stream === &#39;stderr&#39;
//   - Proper alert rule: parsed JSON has level === &#39;error&#39;
// Also count:
//   - missedStdoutErrors: JSON lines with level===&#39;error&#39; written to stdout (missed by stderr rule!)
//   - nonErrorStderr: stderr lines that are routine progress/info/warn (FFmpeg, Prisma, Postgres LOG, JSON warn)
function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const lines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      if (env.stream === &#39;stderr&#39;) stderrLines++;
      // BROKEN starter: treats every stderr line as an error and misses stdout JSON errors!
      if (env.stream === &#39;stderr&#39;) {
        realJsonErrors++;
      }
    }
    void container;
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}

const m = measureEnvelope(sampleAppLine);
console.log(&#39;=== 1. Docker json-file Envelope Bloat ===&#39;);
console.log(&#96;App JSON line    : &#36;{m.rawBytes} bytes&#96;);
console.log(&#96;Docker wrapped   : &#36;{m.wrappedBytes} bytes&#96;);
console.log(&#96;Bloat factor     : &#36;{m.bloatFactor.toFixed(2)}x&#96;);
console.log(&#96;Escaped quotes   : &#36;{m.escapedQuotes} (each &quot; becomes &#92;&#92;&quot;, +1 byte)&#96;);

console.log(&#39;&#92;n=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===&#39;);
const GB = 1024 ** 3;
for (const [rps, lpr] of SCENARIOS) {
  const linesPerDay = rps * lpr * 86_400;
  const rawGb = (linesPerDay * m.rawBytes) / GB;
  const wrappedGb = (linesPerDay * m.wrappedBytes) / GB;
  const daysToFill6Gb = 6 / wrappedGb;
  console.log(
    &#96;&#36;{String(rps).padStart(3)} rps x &#36;{String(lpr).padStart(2)} lines/req = &#96; +
    &#96;&#36;{(linesPerDay / 1e6).toFixed(1).padStart(5)}M lines/day | &#96; +
    &#96;raw &#36;{rawGb.toFixed(2).padStart(5)} GB | wrapped &#36;{wrappedGb.toFixed(2).padStart(5)} GB/day | &#96; +
    &#96;6 GB full in &#36;{daysToFill6Gb.toFixed(2)} days&#96;
  );
}

const trap = auditStderrTrap();
console.log(&#39;&#92;n=== 3. Alert Rule Audit: stream==&quot;stderr&quot; vs level==&quot;error&quot; ===&#39;);
console.log(&#96;Total container lines      : &#36;{trap.totalLines}&#96;);
console.log(&#96;Naive stream==&quot;stderr&quot;     : &#36;{trap.stderrLines} alerts (missed &#36;{trap.missedStdoutErrors} JSON error on stdout)&#96;);
console.log(&#96;Proper JSON level==&quot;error&quot; : &#36;{trap.realJsonErrors} alerts&#96;);
console.log(&#96;Routine stderr false alarms: &#36;{trap.nonErrorStderr.length}&#96;);
for (const ex of trap.nonErrorStderr) {
  console.log(&#96;  - [&#36;{ex.container}] &#36;{ex.preview}&#96;);
}</code></pre>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy thử bản khởi đầu <code>01-envelope-audit.mjs</code> đang hỏng để thấy cách tính ngây thơ bỏ quên phong bì (hệ số 1.00×, tưởng đĩa 6 GB chịu được 1,92 ngày) và coi toàn bộ 12 dòng <code>stderr</code> đều là lỗi.</li>
  <li>Hoàn thiện hai chỗ <code>TODO</code> trong <code>01-envelope-audit.mjs</code>:
    <ul>
      <li>Trong <code>measureEnvelope(appJsonLine)</code>, bọc <code>appJsonLine</code> vào phong bì <code>{ log: appJsonLine + &#39;&#92;n&#39;, stream: &#39;stdout&#39;, time: &#39;2026-12-06T02:40:04.223890000Z&#39; }</code>, tính <code>wrappedBytes = Buffer.byteLength(wrappedLine) + 1</code>, <code>bloatFactor = wrappedBytes / rawBytes</code> và đếm số dấu ngoặc kép <code>&quot;</code> bị escape.</li>
      <li>Trong <code>auditStderrTrap()</code>, thử <code>JSON.parse</code> nội dung <code>env.log</code> của từng dòng: đếm số lỗi JSON thật (<code>parsed?.level === &#39;error&#39;</code>), đếm xem có bao nhiêu lỗi đó nằm trên <code>stdout</code> (bị quy tắc chỉ nghe <code>stderr</code> bỏ lọt!), và gom danh sách các dòng <code>stderr</code> vô hại không phải lỗi (bỏ qua dòng văn bản lỗi thật <code>TypeError:</code> và <code>[error]</code> của nginx để chỉ giữ đúng các báo giả như FFmpeg, Prisma, Postgres <code>LOG:</code> và JSON <code>warn</code>).</li>
    </ul>
  </li>
  <li><em>Tuỳ chọn trên máy có Docker của bạn</em> (bước này không chạy trên máy soạn nên không kèm <code>.out</code>): soi một container đang chạy bằng <code>docker inspect --format &#39;{{.LogPath}}&#39; &lt;container&gt;</code> và <code>sudo tail -n 1 &quot;&#36;(docker inspect --format &#39;{{.LogPath}}&#39; &lt;container&gt;)&quot;</code> để tận mắt nhìn chuỗi dấu ngoặc kép bị escape trên đĩa.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/01-envelope-audit.mjs</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện <code>01-envelope-audit.mjs</code>:</strong></p>
<div class="out">=== 1. Docker json-file Envelope Bloat ===
App JSON line    : 155 bytes
Docker wrapped   : 253 bytes
Bloat factor     : 1.63x
Escaped quotes   : 28 (each &quot; becomes &#92;&quot;, +1 byte)

=== 2. Daily Volume &amp; 6 GB VPS Disk Projection ===
 50 rps x  1 lines/req =   4.3M lines/day | raw  0.62 GB | wrapped  1.02 GB/day | 6 GB full in 5.89 days
 50 rps x  5 lines/req =  21.6M lines/day | raw  3.12 GB | wrapped  5.09 GB/day | 6 GB full in 1.18 days
 50 rps x 20 lines/req =  86.4M lines/day | raw 12.47 GB | wrapped 20.36 GB/day | 6 GB full in 0.29 days
200 rps x  5 lines/req =  86.4M lines/day | raw 12.47 GB | wrapped 20.36 GB/day | 6 GB full in 0.29 days

=== 3. Alert Rule Audit: stream==&quot;stderr&quot; vs level==&quot;error&quot; ===
Total container lines      : 22
Naive stream==&quot;stderr&quot;     : 12 alerts (missed 1 JSON error on stdout)
Proper JSON level==&quot;error&quot; : 5 alerts
Routine stderr false alarms: 6
  - [labflow_backend] {&quot;ts&quot;:&quot;2026-12-06T02:40:08.700Z&quot;,&quot;level&quot;:&quot;warn&quot;,&quot;msg&quot;:&quot;cache fallback to
  - [labflow_backend] Prisma schema loaded from prisma/schema.prisma
  - [media_worker] frame=  120 fps=30.0 q=28.0 size=1024kB time=00:00:04.00 bitrate=2097.2k
  - [media_worker] frame=  240 fps=30.0 q=28.0 size=2048kB time=00:00:08.00 bitrate=2097.2k
  - [postgres] 2026-12-06 02:40:01.005 UTC [1] LOG:  checkpoint starting: time
  - [postgres] 2026-12-06 02:40:11.412 UTC [42] LOG:  duration: 3011.842 ms  statement:</div>
<p>Hãy nhìn kỹ mục 3: cảnh báo theo <code>stream == &quot;stderr&quot;</code> hỏng ở <em>cả hai chiều</em> — nó vừa bắn ra <strong>6 báo động giả</strong> từ tiến độ FFmpeg bình thường, lệnh Prisma nạp schema, log thường của Postgres và mức <code>warn</code>, vừa <strong>bỏ lọt 1 lỗi JSON 502 thật</strong> mà <code>nginx</code> in ra <code>stdout</code>! Hãy giữ nguyên trình ghi <code>json-file</code> của Docker (khác <code>local</code> ở chỗ mọi trình thu đều đọc được, khác <code>syslog</code> ở chỗ <code>docker logs</code> vẫn sống lúc 2 giờ sáng) và luôn cảnh báo theo trường <code>level</code> do bạn kiểm soát.</p>
<p><strong>Đạt khi:</strong> Script in ra <code>Bloat factor : 1.63x</code> (28 dấu ngoặc kép bị escape), chỉ ra mức <code>50 rps x 5 lines/req</code> làm đầy đĩa 6 GB trong <code>1.18 days</code>, và liệt kê đủ 6 báo động giả <code>stderr</code> kèm 1 lỗi JSON bị bỏ lọt trên <code>stdout</code>.</p>

<h4>Nhiệm vụ 2 — Sửa cấu hình xoay vòng Docker, chứng minh xoay vòng thắng cron cắt cụt và bắt bẫy <code>rm</code> trên fd đang mở</h4>
<p><strong>Vì sao làm bước này:</strong> Trình <code>json-file</code> mặc định <strong>không có giới hạn dung lượng</strong> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">Bài 2.2</a>). Một cron Chủ nhật hằng tuần chạy <code>truncate -s 0</code> khi file vượt 200 MB có ba điểm yếu chí mạng: log đầy theo giờ chứ không chờ hết tuần, 5 container có thể cùng giữ 199 MB (~1 GB đĩa bị chiếm trước khi cron ra tay), và <code>truncate</code> xoá sạch chính dòng log giải thích vì sao hệ thống sập.</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs
// Task 2: Audit docker-compose.yml &amp; daemon.json rotation ceilings,
// and simulate weekly truncate -s 0 vs continuous max-size + max-file + compress rotation.
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;
import zlib from &#39;node:zlib&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_PATH = path.join(__dirname, &#39;configs&#39;, &#39;docker-compose.yml&#39;);
const DAEMON_PATH = path.join(__dirname, &#39;configs&#39;, &#39;daemon.json&#39;);

function parseSizeMb(val) {
  if (!val) return null;
  const m = String(val).trim().match(/^(&#92;d+(?:&#92;.&#92;d+)?)&#92;s*([kmg])?$/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = (m[2] || &#39;m&#39;).toLowerCase();
  if (u === &#39;k&#39;) return n / 1024;
  if (u === &#39;g&#39;) return n * 1024;
  return n;
}

function auditComposeAndDaemon() {
  const composeText = fs.readFileSync(COMPOSE_PATH, &#39;utf8&#39;);
  const daemon = JSON.parse(fs.readFileSync(DAEMON_PATH, &#39;utf8&#39;));
  const lines = composeText.split(&#39;&#92;n&#39;);

  const services = [];
  let current = null;
  let inServices = false;
  for (const line of lines) {
    if (/^services:&#92;s*$/.test(line)) { inServices = true; continue; }
    if (!inServices) continue;
    const svcMatch = line.match(/^  ([a-z0-9_]+):&#92;s*$/i);
    if (svcMatch) {
      current = { name: svcMatch[1], driver: null, maxSize: null, maxFile: null, compress: null };
      services.push(current);
      continue;
    }
    if (!current) continue;
    const drv = line.match(/^&#92;s+driver:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (drv) current.driver = drv[1];
    const ms = line.match(/^&#92;s+max-size:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (ms) current.maxSize = ms[1];
    const mf = line.match(/^&#92;s+max-file:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (mf) current.maxFile = Number(mf[1]);
    const cp = line.match(/^&#92;s+compress:&#92;s*[&quot;&#39;]?([^&quot;&#39;&#92;s#]+)[&quot;&#39;]?/);
    if (cp) current.compress = cp[1] === &#39;true&#39;;
  }

  const daemonDriver = daemon[&#39;log-driver&#39;] || null;
  const daemonOpts = daemon[&#39;log-opts&#39;] || {};
  const daemonMaxSize = daemonOpts[&#39;max-size&#39;] || null;
  const daemonMaxFile = daemonOpts[&#39;max-file&#39;] ? Number(daemonOpts[&#39;max-file&#39;]) : null;
  const daemonCompress = daemonOpts[&#39;compress&#39;] === &#39;true&#39; || daemonOpts[&#39;compress&#39;] === true;

  let bounded = 0;
  let totalWorstCaseMb = 0;
  let unlimited = false;
  for (const s of services) {
    const effSize = parseSizeMb(s.maxSize);
    const effFiles = s.maxFile;
    if (s.driver === &#39;json-file&#39; &amp;&amp; effSize &amp;&amp; effFiles &amp;&amp; s.compress === true) {
      bounded++;
      s.worstCaseMb = effSize * effFiles;
      totalWorstCaseMb += s.worstCaseMb;
    } else {
      s.worstCaseMb = Infinity;
      unlimited = true;
    }
  }

  const daemonOk =
    daemonDriver === &#39;json-file&#39; &amp;&amp;
    parseSizeMb(daemonMaxSize) !== null &amp;&amp;
    Number.isInteger(daemonMaxFile) &amp;&amp; daemonMaxFile &gt;= 2 &amp;&amp;
    daemonCompress === true;

  return {
    services,
    bounded,
    totalWorstCaseMb,
    unlimited,
    daemonOk,
    daemonSummary: { daemonDriver, daemonMaxSize, daemonMaxFile, daemonCompress },
  };
}

// TODO (Task 2): Implement continuous log rotation inside simulateRotation(tmpDir, logLines, maxBytes, maxFiles)
// Rules:
//   - Track &#96;activeSize&#96; and &#96;rotations&#96; starting at 0, and initialize &#96;&#36;{tmpDir}/app.log&#96; empty.
//   - For each line (&#96;chunk = line + &#39;&#92;n&#39;&#96;, &#96;chunkBytes = Buffer.byteLength(chunk)&#96;):
//       1. Rotate BEFORE appending whenever &#96;activeSize + chunkBytes &gt; maxBytes&#96;:
//          - Increment &#96;rotations&#96;.
//          - Delete oldest archive if &#96;app.log.&#36;{maxFiles - 1}.gz&#96; exists.
//          - Shift existing archives down: &#96;app.log.&#36;{i}.gz&#96; -&gt; &#96;app.log.&#36;{i + 1}.gz&#96; (from &#96;maxFiles - 2&#96; down to &#96;1&#96;).
//          - Gzip &#96;app.log&#96; into &#96;app.log.1.gz&#96; using &#96;zlib.gzipSync(buf, { level: 6 })&#96;.
//          - Truncate/reset &#96;app.log&#96; to empty and reset &#96;activeSize = 0&#96;.
//       2. Append &#96;chunk&#96; to &#96;&#36;{tmpDir}/app.log&#96; and add &#96;chunkBytes&#96; to &#96;activeSize&#96;.
//   - Return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations } where keptIncidentMarker checks
//     if &#39;INCIDENT_ROOT_CAUSE_503&#39; still exists in &#96;app.log&#96; or any &#96;.gz&#96; archive.
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  // BROKEN starter: appends everything into one unbounded file (no rotation!)
  const active = path.join(tmpDir, &#39;app.log&#39;);
  fs.writeFileSync(active, logLines.join(&#39;&#92;n&#39;) + &#39;&#92;n&#39;);
  const stat = fs.statSync(active);
  return {
    filesOnDisk: [&#39;app.log&#39;],
    totalBytesOnDisk: stat.size,
    keptIncidentMarker: true,
    rotations: 0,
    maxBytes,
    maxFiles,
  };
}

function simulateWeeklyTruncate(tmpDir, logLines, truncateThresholdBytes) {
  const active = path.join(tmpDir, &#39;weekly.log&#39;);
  let size = 0;
  let truncated = false;
  fs.writeFileSync(active, &#39;&#39;);
  for (const line of logLines) {
    const chunk = line + &#39;&#92;n&#39;;
    fs.appendFileSync(active, chunk);
    size += Buffer.byteLength(chunk);
  }
  const peakBytes = size;
  if (size &gt; truncateThresholdBytes) {
    fs.truncateSync(active, 0);
    truncated = true;
  }
  const afterContent = fs.readFileSync(active, &#39;utf8&#39;);
  return {
    peakBytes,
    afterBytes: fs.statSync(active).size,
    truncated,
    keptIncidentMarker: afterContent.includes(&#39;INCIDENT_ROOT_CAUSE_503&#39;),
  };
}

// 1. Audit config files
const audit = auditComposeAndDaemon();
console.log(&#39;=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===&#39;);
for (const s of audit.services) {
  const cap = Number.isFinite(s.worstCaseMb) ? &#96;&#36;{s.worstCaseMb} MB&#96; : &#39;UNLIMITED&#39;;
  console.log(
    &#96;  &#36;{s.name.padEnd(16)} | driver=&#36;{String(s.driver || &#39;default&#39;).padEnd(9)} | &#96; +
    &#96;max-size=&#36;{String(s.maxSize || &#39;none&#39;).padEnd(4)} | max-file=&#36;{String(s.maxFile || &#39;none&#39;).padEnd(4)} | &#96; +
    &#96;compress=&#36;{String(s.compress ?? &#39;false&#39;).padEnd(5)} | cap=&#36;{cap}&#96;
  );
}
console.log(
  &#96;daemon.json defaults : driver=&#36;{audit.daemonSummary.daemonDriver || &#39;missing&#39;}, &#96; +
  &#96;max-size=&#36;{audit.daemonSummary.daemonMaxSize || &#39;missing&#39;}, &#96; +
  &#96;max-file=&#36;{audit.daemonSummary.daemonMaxFile || &#39;missing&#39;}, &#96; +
  &#96;compress=&#36;{audit.daemonSummary.daemonCompress}&#96;
);
console.log(
  &#96;Worst-case 5 services: &#36;{audit.unlimited ? &#39;UNLIMITED (fills VPS disk!)&#39; : audit.totalWorstCaseMb + &#39; MB hard ceiling&#39;}&#96;
);
const passConfig = !audit.unlimited &amp;&amp; audit.daemonOk;
console.log(&#96;CONFIG AUDIT         : &#36;{passConfig ? &#39;PASS&#39; : &#39;FAIL&#39;} (&#36;{audit.bounded}/&#36;{audit.services.length} services bounded, daemon.json=&#36;{audit.daemonOk ? &#39;OK&#39; : &#39;FAIL&#39;})&#96;);

// 2. Real filesystem simulation (scaled 1000x: 50 KB = 50 MB, 200 KB = 200 MB)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), &#39;labflow-rot-&#39;));
try {
  const logLines = [];
  for (let i = 1; i &lt;= 1800; i++) {
    const marker = i === 1750 ? &#39;INCIDENT_ROOT_CAUSE_503&#39; : &#39;request completed&#39;;
    logLines.push(JSON.stringify({
      ts: &#96;2026-12-06T02:&#36;{String(Math.floor(i / 60)).padStart(2, &#39;0&#39;)}:&#36;{String(i % 60).padStart(2, &#39;0&#39;)}.000Z&#96;,
      level: i === 1750 ? &#39;error&#39; : &#39;info&#39;,
      msg: marker,
      route: &#39;/api/v1/bookings&#39;,
      status: i === 1750 ? 503 : 200,
      ms: 42 + (i % 100),
      seq: i,
    }));
  }

  const weekly = simulateWeeklyTruncate(tmpDir, logLines, 200 * 1024);
  // Simulation uses maxFiles=3 (50 KB x 3) to clearly demonstrate .1.gz -&gt; .2.gz shifting;
  // LabFlow&#39;s real config uses 20m x 2 because Vector ships logs off-host in Task 3.
  const rotated = simulateRotation(tmpDir, logLines, 50 * 1024, 3);

  console.log(&#39;&#92;n=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===&#39;);
  console.log(
    &#96;A. Weekly truncate (&gt;200 KB)  | peak=&#36;{weekly.peakBytes} B | after=&#36;{weekly.afterBytes} B | &#96; +
    &#96;truncated=&#36;{weekly.truncated} | keptIncidentMarker=&#36;{weekly.keptIncidentMarker}&#96;
  );
  console.log(
    &#96;B. Continuous rotation (50KBx3)| rotations=&#36;{rotated.rotations} | files=[&#36;{rotated.filesOnDisk.join(&#39;, &#39;)}] | &#96; +
    &#96;diskNow=&#36;{rotated.totalBytesOnDisk} B | keptIncidentMarker=&#36;{rotated.keptIncidentMarker}&#96;
  );

  // 3. Open-FD unlink trap simulation (why &#96;rm&#96; on a running container log fails while &#96;truncate -s 0&#96; frees space)
  console.log(&#39;&#92;n=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===&#39;);
  const openPath = path.join(tmpDir, &#39;open-container-json.log&#39;);
  const fd = fs.openSync(openPath, &#39;w+&#39;);
  try {
    fs.writeSync(fd, Buffer.alloc(102_400, 65)); // 100 KB held by daemon fd
    fs.unlinkSync(openPath);                     // Simulates &#96;rm -json.log&#96; while daemon keeps fd open
    const afterRmStat = fs.fstatSync(fd);
    console.log(
      &#96;After rm (unlink) on open fd  | pathExists=&#36;{fs.existsSync(openPath)} (du sees 0 B) | &#96; +
      &#96;inodeSize=&#36;{afterRmStat.size} B | nlink=&#36;{afterRmStat.nlink} (df &amp; lsof +L1 still see 100 KB!)&#96;
    );
    fs.ftruncateSync(fd, 0);                     // Simulates &#96;truncate -s 0&#96; keeping fd valid
    const afterTruncStat = fs.fstatSync(fd);
    console.log(
      &#96;After ftruncate(fd, 0)        | inodeSize=&#36;{afterTruncStat.size} B (blocks freed immediately while fd stays valid)&#96;
    );
  } finally {
    fs.closeSync(fd);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy bộ kiểm toán khởi đầu để ghi nhận hiện trạng hỏng (cùng phần mô phỏng bẫy <code>unlink</code> trên file descriptor đang mở ở mục 3):</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/02-audit-rotation.mjs</code></pre>
<p><strong>Output hiện trạng hỏng (trước khi sửa):</strong></p>
<div class="out">=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===
  nginx            | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  labflow_backend  | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  postgres         | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  redis            | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
  media_worker     | driver=default   | max-size=none | max-file=none | compress=false | cap=UNLIMITED
daemon.json defaults : driver=missing, max-size=missing, max-file=missing, compress=false
Worst-case 5 services: UNLIMITED (fills VPS disk!)
CONFIG AUDIT         : FAIL (0/5 services bounded, daemon.json=FAIL)

=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===
A. Weekly truncate (&gt;200 KB)  | peak=240856 B | after=0 B | truncated=true | keptIncidentMarker=false
B. Continuous rotation (50KBx3)| rotations=0 | files=[app.log] | diskNow=240856 B | keptIncidentMarker=true

=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
After ftruncate(fd, 0)        | inodeSize=0 B (blocks freed immediately while fd stays valid)</div>
<ol start="2">
  <li>Sửa <code>configs/docker-compose.yml</code> để gắn khối <code>logging:</code> cho cả 5 dịch vụ với <code>driver: json-file</code>, <code>max-size: &quot;20m&quot;</code>, <code>max-file: &quot;2&quot;</code>, <code>compress: &quot;true&quot;</code> (vì LabFlow sẽ có trình thu log ở Nhiệm vụ 3, 40 MB mỗi container = <strong>trần cứng 200 MB</strong> cho 5 dịch vụ là quá đủ làm lớp đệm tại chỗ; còn nếu không có trình thu, ngay cả <code>50m × 3 = 150 MB</code> cũng chỉ mua được ~43 phút ở mức 5 GB/ngày).</li>
  <li>Sửa <code>configs/daemon.json</code> đặt mặc định toàn daemon (<code>log-driver</code> + <code>log-opts</code>) để mọi container khởi động ngoài Compose cũng thừa hưởng trần xoay vòng.</li>
  <li>Hoàn thiện hàm <code>simulateRotation(tmpDir, logLines, maxBytes, maxFiles)</code> trong <code>02-audit-rotation.mjs</code>: xoay vòng <em>trước khi</em> ghi mỗi khi <code>activeSize + chunkBytes &gt; maxBytes</code> — tăng <code>rotations</code>, xoá file nén cũ nhất (<code>app.log.&#36;{maxFiles - 1}.gz</code>), dời các file lưu trữ giảm dần (<code>.1.gz → .2.gz</code>), nén gzip <code>app.log</code> thành <code>app.log.1.gz</code> bằng <code>zlib.gzipSync(buf, { level: 6 })</code>, làm rỗng <code>app.log</code>, rồi trả về <code>{ filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations }</code>. <em>(Lưu ý: phần mô phỏng cố ý dùng <code>maxFiles = 3</code> ở ngưỡng <code>50 KB</code> để bạn thấy rõ thao tác dời <code>.1.gz → .2.gz</code> và xoá file cũ nhất trên <code>[app.log, app.log.1.gz, app.log.2.gz]</code>; còn cấu hình thật của LabFlow dùng <code>max-size: &quot;20m&quot;</code>, <code>max-file: &quot;2&quot;</code> vì đã có Vector đẩy log rời máy ở Nhiệm vụ 3.)</em></li>
  <li><strong>Bước bắt hai lỗi vận hành (<code>LogConfig</code> không hồi tố + bẫy <code>rm</code> trên fd mở):</strong> xem mục 3 trong output để thấy vì sao <code>unlink</code> (<code>rm</code>) làm <code>pathExists=false</code> (như <code>du</code> báo mất file) nhưng file descriptor mở vẫn giữ nguyên <code>102400 B</code> với <code>nlink=0</code> (như <code>df</code> và <code>lsof +L1 | grep deleted</code> thấy), còn <code>ftruncate(fd, 0)</code> giải phóng khối đĩa ngay lập tức. Trên máy chủ Docker thật, luôn kiểm lại sau khi dựng lại container bằng <code>docker inspect</code> và săn file bị xoá nhầm bằng <code>lsof</code>:</li>
</ol>
<pre><code class="language-text"># 1. After editing daemon.json or compose and running ONLY &#96;docker compose restart&#96; (BUG: not retroactive!)
$ docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; labflow_backend
{json-file map[]}

# 2. Recreate the container so it inherits the new rotation ceiling
$ docker compose up -d labflow_backend
$ docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; labflow_backend
{json-file map[compress:true max-file:2 max-size:20m]}

# 3. Catch a deleted-but-open log file when &#96;df -h&#96; says 100% full but &#96;du -sh&#96; says space is gone
$ sudo lsof +L1 | grep deleted
dockerd   842 root   27w   REG  253,1 4294967296   0 /var/lib/docker/containers/a1b2...-json.log (deleted)</code></pre>
<p><strong>Output mong đợi sau khi sửa cấu hình và cài <code>simulateRotation()</code>:</strong></p>
<div class="out">=== 1. Config Audit (docker-compose.yml &amp; daemon.json) ===
  nginx            | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  labflow_backend  | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  postgres         | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  redis            | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
  media_worker     | driver=json-file | max-size=20m  | max-file=2    | compress=true  | cap=40 MB
daemon.json defaults : driver=json-file, max-size=20m, max-file=2, compress=true
Worst-case 5 services: 200 MB hard ceiling
CONFIG AUDIT         : PASS (5/5 services bounded, daemon.json=OK)

=== 2. Filesystem Simulation (scaled 1 KB = 1 MB; 1,800 JSON lines ~ 240 KB) ===
A. Weekly truncate (&gt;200 KB)  | peak=240856 B | after=0 B | truncated=true | keptIncidentMarker=false
B. Continuous rotation (50KBx3)| rotations=4 | files=[app.log, app.log.1.gz, app.log.2.gz] | diskNow=42865 B | keptIncidentMarker=true

=== 3. Open-FD Unlink Trap Simulation (rm vs truncate -s 0) ===
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
After ftruncate(fd, 0)        | inodeSize=0 B (blocks freed immediately while fd stays valid)</div>
<div class="callout warn">
  <p><strong>Nhớ hai điều <code>/etc/docker/daemon.json</code> sẽ KHÔNG làm trên VPS thật:</strong> (1) <strong>Không áp dụng hồi tố</strong> — các container đã tạo từ trước vẫn giữ nguyên <code>LogConfig</code> cũ (<code>{json-file map[]}</code>) kể cả sau khi chạy <code>systemctl restart docker</code> hay <code>docker compose restart</code>; bạn bắt buộc phải <strong>tạo lại container</strong> bằng <code>docker compose up -d &lt;service&gt;</code> rồi kiểm lại qua <code>docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39; &lt;container&gt;</code>. (2) <strong>Không tự thu nhỏ</strong> file đang nặng 4 GB — tạo lại container là cách duy nhất làm sạch an toàn.</p>
</div>
<p><strong>Đạt khi:</strong> Hiện <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code> với <code>200 MB hard ceiling</code>, mục 2 chứng minh Trường hợp A làm mất sạch <code>INCIDENT_ROOT_CAUSE_503</code> (<code>keptIncidentMarker=false</code>) trong khi Trường hợp B gom 240 KB còn ~42,8 KB trên <code>[app.log, app.log.1.gz, app.log.2.gz]</code> với <code>keptIncidentMarker=true</code>, và mục 3 xác nhận <code>rm</code> trên fd mở vẫn giữ <code>inodeSize=102400 B</code> còn <code>ftruncate</code> đưa về <code>0 B</code>.</p>

<h4>Nhiệm vụ 3 — Vá tệp vector.toml hỏng và tự viết trình thu log tail-file có checkpoint</h4>
<p><strong>Vì sao làm bước này:</strong> Không cấu hình xoay vòng nào vừa giữ được trần đĩa nhỏ vừa giữ được cả tuần lịch sử truy vấn được xuyên 5 dịch vụ — và mỗi lần tạo lại container để deploy sửa lỗi là file <code>-json.log</code> cũ biến mất. Vì thế <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">Bài 2.3</a> chọn Kiến trúc A (trình thu đọc đuổi từ file như Vector, để nghẽn ngược nằm trên đĩa của hệ điều hành thay vì nằm trong heap Node.js). Nhưng chỉ hai lỗi nhỏ trong <code>vector.toml</code> — bộ lọc <code>include_images</code> và dấu chấm than <code>!</code> trong <code>parse_json!</code> — đủ làm mù cả đường ống ngay lúc sự cố.</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs
// Task 3: Parse vector.toml, tail Docker json-file logs with disk checkpointing,
// handle non-JSON lines safely (without parse_json! dropping them), and prove
// crash recovery + at-least-once delivery.
import fs from &#39;node:fs&#39;;
import os from &#39;node:os&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, &#39;configs&#39;, &#39;vector.toml&#39;);
const SRC_LOGS_DIR = path.join(__dirname, &#39;docker-logs&#39;);

function parseVectorConfig(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, &#39;&#39;);
  const includeMatch = clean.match(/include_images&#92;s*=&#92;s*&#92;[([^&#92;]]*)&#92;]/);
  const includeImages = includeMatch
    ? [...includeMatch[1].matchAll(/[&quot;&#39;]([^&quot;&#39;]+)[&quot;&#39;]/g)].map((m) =&gt; m[1])
    : null;
  const usesFatalParse = /parse_json!&#92;s*&#92;(/.test(clean);
  const usesSafeParse = /parse_json&#92;s*&#92;(/.test(clean) &amp;&amp; /&#92;.unparsed&#92;s*=&#92;s*true/.test(clean);
  const hasR2Sink = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean) &amp;&amp; /type&#92;s*=&#92;s*[&quot;&#39;]aws_s3[&quot;&#39;]/.test(clean);
  return { includeImages, usesFatalParse, usesSafeParse, hasR2Sink };
}

// TODO (Task 3): Implement disk checkpoint load/save so the shipper remembers exact byte offsets
// per container log file across restarts.
function loadCheckpoint(checkpointPath) {
  void checkpointPath;
  return {}; // BROKEN starter: never loads saved offsets!
}

function saveCheckpoint(checkpointPath, offsets) {
  void checkpointPath;
  void offsets;
  // BROKEN starter: never persists offsets to disk!
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const fullPath = path.join(logsDir, file);
    const buf = fs.readFileSync(fullPath);
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const newChunk = buf.subarray(startOffset).toString(&#39;utf8&#39;);
    const lines = newChunk.split(&#39;&#92;n&#39;).filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n$/, &#39;&#39;);
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) {
          // Simulates Vector&#39;s &#96;parse_json!(.message)&#96; aborting/dropping non-JSON events!
          droppedNonJson++;
        } else {
          // Safe VRL fallback: keep raw message and flag unparsed=true
          shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
        }
      }
    }
    offsets[file] = buf.length;
  }

  if (!simulateCrashBeforeSave) {
    saveCheckpoint(checkpointPath, offsets);
  }
  return { shipped, droppedNonJson, skippedContainers, offsets };
}

const cfg = parseVectorConfig(fs.readFileSync(VECTOR_PATH, &#39;utf8&#39;));
console.log(&#39;=== 1. vector.toml Config Inspection ===&#39;);
console.log(&#96;include_images filter : &#36;{cfg.includeImages ? JSON.stringify(cfg.includeImages) + &#39; (BLIND SPOT!)&#39; : &#39;none (collects ALL containers)&#39;}&#96;);
console.log(&#96;VRL JSON parser       : &#36;{cfg.usesFatalParse ? &#39;parse_json! (UNSAFE - drops non-JSON!)&#39; : cfg.usesSafeParse ? &#39;parse_json + .unparsed=true (SAFE)&#39; : &#39;unknown&#39;}&#96;);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), &#39;labflow-ship-&#39;));
try {
  const logsCopy = path.join(tmpDir, &#39;logs&#39;);
  fs.mkdirSync(logsCopy);
  for (const f of fs.readdirSync(SRC_LOGS_DIR)) {
    fs.copyFileSync(path.join(SRC_LOGS_DIR, f), path.join(logsCopy, f));
  }
  const cpPath = path.join(tmpDir, &#39;checkpoint.json&#39;);

  // Phase 1: Initial tail
  const p1 = tailOnce(logsCopy, cpPath, cfg);
  const byContainer1 = {};
  for (const e of p1.shipped) byContainer1[e.container] = (byContainer1[e.container] || 0) + 1;

  console.log(&#39;&#92;n=== 2. Phase 1: Initial Tail ===&#39;);
  console.log(&#96;Shipped events        : &#36;{p1.shipped.length} | byContainer=&#36;{JSON.stringify(byContainer1)}&#96;);
  console.log(&#96;Skipped containers    : &#36;{p1.skippedContainers.length ? p1.skippedContainers.join(&#39;, &#39;) : &#39;none&#39;}&#96;);
  console.log(&#96;Dropped non-JSON      : &#36;{p1.droppedNonJson}&#96;);

  // Phase 2: Shipper stops for 10s while apps keep writing to disk (Architecture A buffer!)
  fs.appendFileSync(
    path.join(logsCopy, &#39;nginx-json.log&#39;),
    JSON.stringify({
      log: JSON.stringify({ ts: &#39;2026-12-06T02:41:02.000Z&#39;, level: &#39;error&#39;, msg: &#39;upstream bad gateway&#39;, method: &#39;POST&#39;, route: &#39;/api/v1/bookings&#39;, status: 502, ms: 1005 }) + &#39;&#92;n&#39;,
      stream: &#39;stdout&#39;,
      time: &#39;2026-12-06T02:41:02.001000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );
  fs.appendFileSync(
    path.join(logsCopy, &#39;labflow_backend-json.log&#39;),
    JSON.stringify({
      log: &#39;RangeError: Pool exhausted at BookingRepo.create (/app/src/repo/booking.js:41:11)&#92;n&#39;,
      stream: &#39;stderr&#39;,
      time: &#39;2026-12-06T02:41:05.002000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );

  // Phase 3: Shipper restarts and resumes from checkpoint.json
  const p3 = tailOnce(logsCopy, cpPath, cfg);
  console.log(&#39;&#92;n=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===&#39;);
  console.log(&#96;New events delivered  : &#36;{p3.shipped.length} (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)&#96;);
  console.log(&#96;Captured nginx 502    : &#36;{p3.shipped.some((e) =&gt; e.container === &#39;nginx&#39; &amp;&amp; e.status === 502)}&#96;);
  console.log(&#96;Captured stack trace  : &#36;{p3.shipped.some((e) =&gt; e.unparsed === true &amp;&amp; String(e.message).includes(&#39;Pool exhausted&#39;))}&#96;);

  // Phase 4: Crash AFTER shipping a line, BEFORE saving checkpoint -&gt; at-least-once duplicate
  fs.appendFileSync(
    path.join(logsCopy, &#39;labflow_backend-json.log&#39;),
    JSON.stringify({
      log: JSON.stringify({ ts: &#39;2026-12-06T02:41:10.000Z&#39;, level: &#39;info&#39;, msg: &#39;booking created&#39;, route: &#39;/api/v1/bookings&#39;, status: 201, ms: 95, userId: &#39;u_777&#39; }) + &#39;&#92;n&#39;,
      stream: &#39;stdout&#39;,
      time: &#39;2026-12-06T02:41:10.001000000Z&#39;,
    }) + &#39;&#92;n&#39;
  );
  const p4a = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: true });
  const p4b = tailOnce(logsCopy, cpPath, cfg, { simulateCrashBeforeSave: false });
  const dupCount = p4a.shipped.filter((e) =&gt; e.userId === &#39;u_777&#39;).length + p4b.shipped.filter((e) =&gt; e.userId === &#39;u_777&#39;).length;
  console.log(&#39;&#92;n=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===&#39;);
  console.log(&#96;Deliveries of u_777   : &#36;{dupCount} (2 = at-least-once duplicate after retry)&#96;);

  const pass = !cfg.includeImages &amp;&amp; !cfg.usesFatalParse &amp;&amp; cfg.usesSafeParse &amp;&amp; p3.shipped.length === 2 &amp;&amp; dupCount === 2;
  console.log(&#96;&#92;nSHIPPER AUDIT         : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;}&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>03-shipper-sim.mjs</code> trên <code>configs/vector.toml</code> đang hỏng để thấy tận mắt điểm mù và dòng bị rớt:</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/03-shipper-sim.mjs</code></pre>
<p><strong>Output hiện trạng hỏng (trước khi sửa):</strong></p>
<div class="out">=== 1. vector.toml Config Inspection ===
include_images filter : [&quot;labflow_backend&quot;] (BLIND SPOT!)
VRL JSON parser       : parse_json! (UNSAFE - drops non-JSON!)

=== 2. Phase 1: Initial Tail ===
Shipped events        : 9 | byContainer={&quot;labflow_backend&quot;:9}
Skipped containers    : media_worker, nginx, postgres
Dropped non-JSON      : 3

=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===
New events delivered  : 9 (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)
Captured nginx 502    : false
Captured stack trace  : false

=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===
Deliveries of u_777   : 2 (2 = at-least-once duplicate after retry)

SHIPPER AUDIT         : FAIL</div>
<ol start="2">
  <li>Sửa <code>configs/vector.toml</code>:
    <ul>
      <li>Xoá dòng <code>include_images = [&quot;labflow_backend&quot;]</code> để Vector thu log của <em>mọi</em> container (<code>nginx</code>, <code>labflow_backend</code>, <code>postgres</code>, <code>media_worker</code>) — thu đủ mọi nơi, rồi mới lọc lúc truy vấn!</li>
      <li>Thay phép biến đổi <code>parse_json!(.message)</code> dễ vứt dòng bằng dạng <code>parse_json</code> an toàn không ném lỗi trong VRL: bắt biến lỗi <code>err</code>, nếu tách thành công thì gộp các trường vào <code>.</code>, còn nếu thất bại thì gắn cờ <code>.unparsed = true</code> để dòng chào khởi động, đầu ra Prisma, truy vấn chậm Postgres và stack trace khi sập không bao giờ biến mất.</li>
      <li>Giữ dòng <code>labels.container = &quot;{{ container_name }}&quot;</code> trong <code>[sinks.loki]</code> (bắt buộc khi chạy <code>vector validate</code> — Vector từ chối sink Loki không có nhãn).</li>
    </ul>
  </li>
  <li>Hoàn thiện <code>loadCheckpoint(checkpointPath)</code> và <code>saveCheckpoint(checkpointPath, offsets)</code> theo kiểu ghi nguyên tử (ghi ra tệp tạm <code>.tmp</code> rồi <code>fs.renameSync</code>) trong <code>03-shipper-sim.mjs</code>, sau đó chạy lại.</li>
</ol>
<p><strong>Output mong đợi sau khi vá <code>vector.toml</code> và cài checkpoint:</strong></p>
<div class="out">=== 1. vector.toml Config Inspection ===
include_images filter : none (collects ALL containers)
VRL JSON parser       : parse_json + .unparsed=true (SAFE)

=== 2. Phase 1: Initial Tail ===
Shipped events        : 22 | byContainer={&quot;labflow_backend&quot;:12,&quot;media_worker&quot;:4,&quot;nginx&quot;:4,&quot;postgres&quot;:2}
Skipped containers    : none
Dropped non-JSON      : 0

=== 3. Phase 3: After Shipper Restart (2 new lines written while offline) ===
New events delivered  : 2 (expected: 2 if checkpoint works, 22 if re-reading from byte 0!)
Captured nginx 502    : true
Captured stack trace  : true

=== 4. Phase 4: Crash Before Checkpoint Save (At-Least-Once Delivery) ===
Deliveries of u_777   : 2 (2 = at-least-once duplicate after retry)

SHIPPER AUDIT         : PASS</div>
<p>Để ý Giai đoạn 4 (Phase 4): ngay cả khi checkpoint chạy hoàn hảo, nếu Vector sập <em>sau khi</em> đã gửi dòng <code>u_777</code> sang Loki nhưng <em>trước khi</em> kịp lưu offset byte mới, lần khởi động lại sẽ gửi <code>u_777</code> thêm lần nữa. Mọi trình thu log thật đều chỉ đảm bảo <strong>giao ít-nhất-một-lần (at-least-once delivery)</strong> — nghĩa là đếm số dòng log chỉ là ước lượng; cần đếm chính xác tuyệt đối thì phải dùng Chỉ số (Metrics) ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Chương 4</a>.</p>
<p><strong>Đạt khi:</strong> <code>SHIPPER AUDIT : PASS</code> thu đủ 22 sự kiện ban đầu từ cả 4 container, <code>Dropped non-JSON : 0</code>, đọc nối tiếp đúng <code>2</code> dòng phát sinh lúc tắt (bắt trọn cả lỗi <code>nginx</code> 502 lẫn stack trace <code>Pool exhausted</code> không phải JSON) và ghi nhận <code>Deliveries of u_777 : 2</code>.</p>

<h4>Nhiệm vụ 4 — Kiểm toán lực lượng nhãn Promtail và chặn bùng nổ luồng Loki</h4>
<div class="callout warn"><p><strong>Promtail nay là công cụ cũ.</strong> Nó hết vòng đời ngày 02/03/2026, bản kế nhiệm là Grafana Alloy. Ở đây bạn kiểm một tệp Promtail vì rất nhiều hệ thống đang chạy vẫn còn nó, và luật về nhãn trong Alloy giống hệt (<code>stage.labels</code> bên trong <code>loki.process</code>). Máy mới thì cài Alloy; tệp cũ thì <code>alloy convert --source-format=promtail</code> dịch giúp.</p></div>
<p><strong>Vì sao làm bước này:</strong> Loki rẻ là vì nó <em>chỉ</em> đánh chỉ mục các nhãn (label) tạo thành luồng (stream), không đánh chỉ mục nội dung chữ trong log (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">Bài 2.4</a>). Đẩy các trường có lực lượng lớn (high cardinality — số giá trị khác nhau khổng lồ) như <code>msg</code>, <code>route</code> hay <code>userId</code> lên làm nhãn — đúng lỗi đã có trong tệp <code>LOG_PIPELINE.md</code> của <code>cuongthai.com</code> — sẽ tạo ra vô số luồng, mục chỉ mục và chunk tí hon cho tới khi Loki từ chối ghi hoặc sập.</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs
// Task 4: Audit Promtail/Loki label cardinality in configs/promtail.yml
// and reproduce the &quot;label added today is NOT retroactive&quot; 30-day query trap.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMTAIL_PATH = path.join(__dirname, &#39;configs&#39;, &#39;promtail.yml&#39;);

// Measured distinct value counts across LabFlow&#39;s 5-container stack (30-day window)
const LABEL_CARDINALITY = {
  container: 5,     // nginx, labflow_backend, postgres, redis, media_worker
  level: 4,         // debug, info, warn, error
  env: 1,           // production
  job: 1,           // docker
  msg: 180,         // grows every time a developer adds a new log call
  route: 45,        // grows with every API endpoint
  userId: 10_000,   // grows with every student/lecturer account
  requestId: 5_000_000,
};

const LOKI_RECOMMENDED_LIMIT = 10_000;
const FORBIDDEN_HIGH_CARD_LABELS = new Set([&#39;msg&#39;, &#39;route&#39;, &#39;userId&#39;, &#39;requestId&#39;]);

function parsePromtailLabels(yamlText) {
  const lines = yamlText.split(&#39;&#92;n&#39;);
  const labels = [];
  let inLabels = false;
  let baseIndent = 0;

  for (const line of lines) {
    if (/^&#92;s*#/.test(line) || !line.trim()) continue;
    const lblHeader = line.match(/^(&#92;s*)-&#92;s*labels:&#92;s*$/);
    if (lblHeader) {
      inLabels = true;
      baseIndent = lblHeader[1].length;
      continue;
    }
    if (inLabels) {
      const indent = line.match(/^(&#92;s*)/)[1].length;
      if (indent &lt;= baseIndent) {
        inLabels = false;
        continue;
      }
      const keyMatch = line.match(/^&#92;s*([a-zA-Z0-9_]+):/);
      if (keyMatch) labels.push(keyMatch[1]);
    }
  }
  return labels;
}

const yamlText = fs.readFileSync(PROMTAIL_PATH, &#39;utf8&#39;);
const labels = parsePromtailLabels(yamlText);

let totalStreams = 1;
const breakdown = [];
const badLabels = [];
for (const lbl of labels) {
  const card = LABEL_CARDINALITY[lbl] ?? 100;
  totalStreams *= card;
  breakdown.push(&#96;&#36;{lbl}(&#36;{card.toLocaleString(&#39;en-US&#39;)})&#96;);
  if (FORBIDDEN_HIGH_CARD_LABELS.has(lbl)) badLabels.push(lbl);
}

console.log(&#39;=== 1. Promtail Label Cardinality Audit ===&#39;);
console.log(&#96;Configured labels       : [&#36;{labels.join(&#39;, &#39;)}]&#96;);
console.log(&#96;Cartesian product       : &#36;{breakdown.join(&#39; x &#39;)} = &#36;{totalStreams.toLocaleString(&#39;en-US&#39;)} streams&#96;);
console.log(&#96;Loki active stream cap  : ~&#36;{LOKI_RECOMMENDED_LIMIT.toLocaleString(&#39;en-US&#39;)} streams/tenant&#96;);
console.log(&#96;High-cardinality traps  : &#36;{badLabels.length ? badLabels.join(&#39;, &#39;) : &#39;none&#39;}&#96;);

const hasContainer = labels.includes(&#39;container&#39;);
const hasLevel = labels.includes(&#39;level&#39;);
const pass = hasContainer &amp;&amp; hasLevel &amp;&amp; badLabels.length === 0 &amp;&amp; totalStreams &lt;= 100;
console.log(&#96;CARDINALITY AUDIT       : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;} (&#36;{totalStreams.toLocaleString(&#39;en-US&#39;)} active streams)&#96;);

// 2. Demonstrate the &quot;label added today is NOT retroactive&quot; trap (Lesson 2.4)
console.log(&#39;&#92;n=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===&#39;);
const chunks = [];
for (let day = 1; day &lt;= 30; day++) {
  // Days 1..23 were ingested with { container: &quot;labflow_backend&quot;, level: &quot;error&quot; }
  // On Day 24, someone added a new label &#96;service: &quot;labflow&quot;&#96; to Promtail
  const chunkLabels = day &lt; 24
    ? { container: &#39;labflow_backend&#39;, level: &#39;error&#39; }
    : { container: &#39;labflow_backend&#39;, level: &#39;error&#39;, service: &#39;labflow&#39; };
  chunks.push({ day, labels: chunkLabels, errorCount: 12 });
}

const byNewLabel = chunks.filter((c) =&gt; c.labels.service === &#39;labflow&#39;);
const byOriginalLabel = chunks.filter((c) =&gt; c.labels.container === &#39;labflow_backend&#39;);
console.log(&#96;Query {service=&quot;labflow&quot;} over 30d           : &#36;{byNewLabel.length}/30 days returned (&#36;{byNewLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- SILENT 23-DAY GAP!&#96;);
console.log(&#96;Query {container=&quot;labflow_backend&quot;} over 30d : &#36;{byOriginalLabel.length}/30 days returned (&#36;{byOriginalLabel.reduce((s, c) =&gt; s + c.errorCount, 0)} errors) &lt;- COMPLETE HISTORY&#96;);</code></pre>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>04-cardinality-audit.mjs</code> trên tệp <code>configs/promtail.yml</code> đang hỏng:</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/04-cardinality-audit.mjs</code></pre>
<p><strong>Output hiện trạng hỏng (trước khi sửa):</strong></p>
<div class="out">=== 1. Promtail Label Cardinality Audit ===
Configured labels       : [container, level, msg, route, userId]
Cartesian product       : container(5) x level(4) x msg(180) x route(45) x userId(10,000) = 1,620,000,000 streams
Loki active stream cap  : ~10,000 streams/tenant
High-cardinality traps  : msg, route, userId
CARDINALITY AUDIT       : FAIL (1,620,000,000 active streams)

=== 2. Trap Demo: Label Added on Day 24 Queried Over 30 Days ===
Query {service=&quot;labflow&quot;} over 30d           : 7/30 days returned (84 errors) &lt;- SILENT 23-DAY GAP!
Query {container=&quot;labflow_backend&quot;} over 30d : 30/30 days returned (360 errors) &lt;- COMPLETE HISTORY</div>
<ol start="2">
  <li>Sửa <code>configs/promtail.yml</code> để mục <code>- labels:</code> CHỈ giữ lại những khoá có chặn, nhỏ và ổn định (<code>container:</code> và <code>level:</code>). Để nguyên <code>msg</code>, <code>route</code>, <code>userId</code> và <code>ms</code> bên trong thân dòng JSON — lúc truy vấn bạn bóc chúng ra bằng <code>| json</code> mà không tốn một byte chỉ mục nào lúc nạp. <em>(Lưu ý: khung <code>configs/promtail.yml</code> ở đây là bản rút gọn phần <code>pipeline_stages</code> để kiểm toán lực lượng nhãn; trong Promtail thật, nhãn <code>container</code> đến từ <code>docker_sd_configs</code> + <code>relabel_configs</code> qua <code>__meta_docker_container_name</code>, chứ không trích ra từ <code>expressions</code> của stage <code>json</code>.)</em></li>
  <li>Chạy lại <code>04-cardinality-audit.mjs</code> và xác nhận số luồng hoạt động tụt từ 1,62 tỷ xuống đúng <strong>20</strong>.</li>
</ol>
<p><strong>Output mong đợi sau khi sửa <code>promtail.yml</code>:</strong></p>
<div class="out">=== 1. Promtail Label Cardinality Audit ===
Configured labels       : [container, level]
Cartesian product       : container(5) x level(4) = 20 streams
Loki active stream cap  : ~10,000 streams/tenant
High-cardinality traps  : none
CARDINALITY AUDIT       : PASS (20 active streams)</div>
<p>Đồng thời ghi nhớ bài học ở mục 2: nhãn chỉ được đóng dấu <em>lúc nạp</em>, không bao giờ gắn hồi tố cho chunk cũ. Thêm nhãn mới <code>service=&quot;labflow&quot;</code> vào Ngày 24 rồi truy vấn &quot;30 ngày qua&quot; sẽ âm thầm chỉ trả về 7/30 ngày cuối mà không báo lỗi — khiến đồ thị trông như sự cố mới bắt đầu đúng Ngày 24!</p>
<p><strong>Đạt khi:</strong> <code>CARDINALITY AUDIT : PASS (20 active streams)</code> và <code>High-cardinality traps : none</code>.</p>

<h4>Nhiệm vụ 5 — Viết năm truy vấn LogQL và đo chênh lệch chi phí quét khi ghim nhãn</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi truy vấn LogQL đều làm hai việc theo thứ tự: (1) chọn luồng cực rẻ theo nhãn đã đánh chỉ mục, rồi (2) grep/bóc JSON trên các byte thô bên trong luồng đó (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">Bài 2.4</a>). Một câu truy vấn trông rất ngắn nhưng quên ghim <code>container</code> hoặc <code>job</code> ở đầu sẽ quét hàng chục đến hàng trăm GB xuyên mọi dịch vụ trên một Loki dùng chung. Vì bài lab chạy cục bộ không cần dựng cụm Loki, script <code>05-logql-lab.mjs</code> mô phỏng trực tiếp chi phí quét bằng <code>streamsScanned</code> và <code>bytesScanned</code>.</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/05-logql-lab.mjs
// Task 5: Query LabFlow&#39;s Loki-style indexed log streams using LogQL,
// and compare query scan cost (streams &amp; bytes scanned) for pinned vs unpinned selectors.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, &#39;docker-logs&#39;);

// Build Loki-style stream index keyed strictly by low-cardinality labels: {container, level}
function loadIndexedStreams() {
  const streams = new Map();
  const addLine = (container, level, line) =&gt; {
    const key = &#96;container=&#36;{container},level=&#36;{level}&#96;;
    if (!streams.has(key)) streams.set(key, { labels: { container, level }, lines: [], totalBytes: 0 });
    const s = streams.get(key);
    s.lines.push(line);
    s.totalBytes += Buffer.byteLength(line) + 1;
  };

  // Load real fixture lines from all 4 containers
  for (const file of fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort()) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const rawLines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of rawLines) {
      const env = JSON.parse(raw);
      const text = env.log.replace(/&#92;n$/, &#39;&#39;);
      let level = &#39;unparsed&#39;;
      try {
        const obj = JSON.parse(text);
        level = obj.level || &#39;info&#39;;
      } catch {
        level = &#39;unparsed&#39;;
      }
      addLine(container, level, text);
    }
  }

  // Add realistic background noise across other containers so scan cost is visible
  for (let i = 0; i &lt; 400; i++) {
    addLine(&#39;nginx&#39;, &#39;info&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:00.000Z&#39;, level: &#39;info&#39;, msg: &#39;proxy request&#39;, route: &#39;/static/app.js&#39;, status: 200, ms: 4 }));
    addLine(&#39;media_worker&#39;, &#39;error&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:15.000Z&#39;, level: &#39;error&#39;, msg: &#39;ffmpeg frame drop&#39;, jobId: &#96;vid_&#36;{i}&#96;, ms: 420 }));
    addLine(&#39;redis&#39;, &#39;error&#39;, JSON.stringify({ ts: &#39;2026-12-06T02:40:16.000Z&#39;, level: &#39;error&#39;, msg: &#39;bgsave warning&#39;, ms: 12 }));
  }
  return [...streams.values()];
}

// Mini LogQL evaluator supporting:
//   {k=&quot;v&quot;, ...} [|= &quot;substr&quot;] [| json] [| field=&quot;val&quot; | field &gt; num]
function runLogQL(streams, query) {
  const m = query.trim().match(/^&#92;{([^}]*)&#92;}(.*)$/);
  if (!m) throw new Error(&#96;Invalid LogQL selector: &#36;{query}&#96;);
  const selectorPairs = [...m[1].matchAll(/([a-zA-Z0-9_]+)&#92;s*=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; [x[1], x[2]]);
  const rest = m[2].trim();

  // Step 1: Select streams by indexed labels ONLY
  const selected = streams.filter((s) =&gt;
    selectorPairs.every(([k, v]) =&gt; s.labels[k] === v)
  );
  const streamsScanned = selected.length;
  const bytesScanned = selected.reduce((sum, s) =&gt; sum + s.totalBytes, 0);

  // Step 2: Parse pipeline stages
  const lineFilters = [...rest.matchAll(/&#92;|=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; x[1]);
  const parseJson = /&#92;|&#92;s*json&#92;b/.test(rest);
  const eqFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*=&#92;s*&quot;([^&quot;]*)&quot;/g)].map((x) =&gt; [x[1], x[2]]);
  const gtFilters = [...rest.matchAll(/&#92;|&#92;s*([a-zA-Z0-9_]+)&#92;s*&gt;&#92;s*(&#92;d+(?:&#92;.&#92;d+)?)/g)].map((x) =&gt; [x[1], Number(x[2])]);

  // Step 3: Scan bytes inside selected streams
  const matches = [];
  for (const s of selected) {
    for (const line of s.lines) {
      if (!lineFilters.every((sub) =&gt; line.includes(sub))) continue;
      let parsed = null;
      if (parseJson) {
        try { parsed = JSON.parse(line); } catch { continue; }
        if (!eqFilters.every(([k, v]) =&gt; String(parsed[k]) === v)) continue;
        if (!gtFilters.every(([k, num]) =&gt; typeof parsed[k] === &#39;number&#39; &amp;&amp; parsed[k] &gt; num)) continue;
      }
      matches.push({ labels: s.labels, line, parsed });
    }
  }
  return { streamsScanned, bytesScanned, matches };
}

const streams = loadIndexedStreams();

// TODO (Task 5): Fill in the 4 proper LogQL queries below!
// Rules:
//   - Always pin &#96;container=&quot;labflow_backend&quot;&#96; first in your selector.
//   - Do NOT assume &#96;route&#96; or &#96;ms&#96; are indexed labels — extract them with &#96;| json&#96;.
const QUERIES = {
  // Anti-pattern (keep as-is to compare scan cost): missing container pin!
  unpinnedBad: &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,

  // TODO Q1: Pin container=&quot;labflow_backend&quot; AND level=&quot;error&quot;
  q1_backendErrors: &#39;{level=&quot;error&quot;}&#39;,

  // TODO Q2: Backend errors whose raw line contains &quot;bookings&quot; (selector first, then |=)
  q2_bookingErrors: &#39;{level=&quot;error&quot;}&#39;,

  // TODO Q3: All labflow_backend logs for route &quot;/api/v1/bookings&quot; using | json
  q3_bookingRoute: &#39;{container=&quot;labflow_backend&quot;}&#39;,

  // TODO Q4: Slow labflow_backend requests with numeric ms &gt; 1000 using | json
  q4_slowRequests: &#39;{container=&quot;labflow_backend&quot;}&#39;,
};

console.log(&#39;=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===&#39;);
const bad = runLogQL(streams, QUERIES.unpinnedBad);
const q2 = runLogQL(streams, QUERIES.q2_bookingErrors);
const savedPct = ((1 - q2.bytesScanned / bad.bytesScanned) * 100).toFixed(1);
console.log(&#96;UNPINNED : &#36;{QUERIES.unpinnedBad}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{bad.streamsScanned}, bytesScanned=&#36;{bad.bytesScanned} B, matches=&#36;{bad.matches.length}&#96;);
console.log(&#96;PINNED   : &#36;{QUERIES.q2_bookingErrors}&#96;);
console.log(&#96;           -&gt; streamsScanned=&#36;{q2.streamsScanned}, bytesScanned=&#36;{q2.bytesScanned} B, matches=&#36;{q2.matches.length} (-&#36;{savedPct}% bytes scanned)&#96;);

console.log(&#39;&#92;n=== 2. Diagnostic Queries on LabFlow ===&#39;);
const q1 = runLogQL(streams, QUERIES.q1_backendErrors);
console.log(&#96;Q1 (&#36;{QUERIES.q1_backendErrors}): &#36;{q1.matches.length} matches (streamsScanned=&#36;{q1.streamsScanned})&#96;);

const q3 = runLogQL(streams, QUERIES.q3_bookingRoute);
console.log(&#96;Q3 (&#36;{QUERIES.q3_bookingRoute}): &#36;{q3.matches.length} matches&#96;);

const q4 = runLogQL(streams, QUERIES.q4_slowRequests);
console.log(&#96;Q4 (&#36;{QUERIES.q4_slowRequests}): &#36;{q4.matches.length} matches&#96;);
for (const m of q4.matches) {
  if (m.parsed) {
    console.log(&#96;   - [&#36;{m.parsed.level}] &#36;{m.parsed.route} status=&#36;{m.parsed.status} ms=&#36;{m.parsed.ms} (&#36;{m.parsed.msg})&#96;);
  }
}

// TODO Q5: Run &#96;runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;)&#96; so each match has &#96;m.parsed&#96;,
// then group by &#96;m.parsed.route&#96; (simulating topk(5, sum by (route) (count_over_time(...)))), and compute p99 latency
// from &#96;runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;)&#96; (showing how many lines had to be scanned &amp; sorted).
console.log(&#39;&#92;n=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===&#39;);
console.log(&#39;TODO: run runLogQL(streams, &#92;&#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#92;&#39;), group by m.parsed.route, and compute p99 ms from all backend JSON lines&#39;);</code></pre>
<p><strong>Việc phải làm:</strong> Hoàn thiện đủ 5 truy vấn trong <code>chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code> trên kho luồng đánh chỉ mục của LabFlow:</p>
<ol>
  <li><strong>Q1 (bộ chọn ghim nhãn):</strong> <code>{container=&quot;labflow_backend&quot;, level=&quot;error&quot;}</code></li>
  <li><strong>Q2 (ghim nhãn + bộ lọc dòng thô):</strong> <code>{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;</code> — so sánh <code>streamsScanned</code> và <code>bytesScanned</code> với câu truy vấn không ghim container <code>{level=&quot;error&quot;} |= &quot;bookings&quot;</code>.</li>
  <li><strong>Q3 (bóc JSON lúc truy vấn):</strong> <code>{container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;</code> (chứng minh bạn KHÔNG cần đưa <code>route</code> lên làm nhãn!).</li>
  <li><strong>Q4 (so sánh trường số):</strong> <code>{container=&quot;labflow_backend&quot;} | json | ms &gt; 1000</code></li>
  <li><strong>Q5 (phép tổng hợp):</strong> Chạy <code>runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;)</code> để mỗi bản ghi có sẵn <code>m.parsed</code> (lưu ý <code>q1</code> không có chặng <code>| json</code> nên <code>m.parsed</code> của nó là <code>null</code>), gom nhóm các bản ghi đã bóc theo <code>m.parsed.route</code> (mô phỏng <code>topk(5, sum by (route) (count_over_time(...)))</code>), và sắp xếp toàn bộ giá trị <code>ms</code> số từ <code>runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;)</code> để tính <code>p99</code> (mô phỏng <code>quantile_over_time(0.99, ... | unwrap ms)</code>).</li>
  <li><em>Tuỳ chọn trên Loki / Grafana thật — đọc số byte xử lý trước và khi chạy:</em> luôn kiểm tra bộ chọn đầu đã ghim <code>container</code> hoặc <code>job</code> chưa trước khi bấm Run; trong Grafana Explore hãy đọc thanh <strong>Query stats</strong> (<code>Total bytes processed</code>), hoặc dùng cờ <code>--stats</code> với <code>logcli</code>:</li>
</ol>
<pre><code class="language-text"># Compare processed bytes on a real Loki host using logcli --stats (or Grafana Explore -&gt; Query stats)
$ logcli query --stats &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;
# Summary: Total bytes processed: 74 kB   (or tens of GB on a shared production Loki!)

$ logcli query --stats &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;&#39;
# Summary: Total bytes processed: 498 B   (-99.3% bytes processed)</code></pre>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/05-logql-lab.mjs</code></pre>
<p><strong>Output mong đợi sau khi hoàn thiện cả 5 truy vấn:</strong></p>
<div class="out">=== 1. Query Cost Comparison: Unpinned vs Pinned Selector ===
UNPINNED : {level=&quot;error&quot;} |= &quot;bookings&quot;
           -&gt; streamsScanned=4, bytesScanned=74255 B, matches=3
PINNED   : {container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;
           -&gt; streamsScanned=1, bytesScanned=498 B, matches=2 (-99.3% bytes scanned)

=== 2. Diagnostic Queries on LabFlow ===
Q1 ({container=&quot;labflow_backend&quot;, level=&quot;error&quot;}): 3 matches (streamsScanned=1)
Q3 ({container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;): 4 matches
Q4 ({container=&quot;labflow_backend&quot;} | json | ms &gt; 1000): 4 matches
   - [info] /api/v1/bookings status=201 ms=1380 (booking created)
   - [error] /api/v1/bookings status=503 ms=3012 (database query failed)
   - [error] /api/v1/bookings status=503 ms=3045 (database query failed)
   - [error] /api/v1/equipment/borrow status=500 ms=1540 (equipment lock timeout)

=== 3. Q5 Aggregations (count_over_time by route &amp; p99 from logs) ===
topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h]))):
   /api/v1/bookings             : 2 errors
   /api/v1/equipment/borrow     : 1 errors
quantile_over_time(0.99, ... | unwrap ms): p99=3045 ms (had to parse &amp; sort 9 lines / 1585 B -&gt; use Ch.4 histograms for dashboards!)</div>
<p>Nhìn mục 1: chỉ thêm đúng nhãn ghim <code>container=&quot;labflow_backend&quot;</code> đã cắt lượng byte phải quét từ <strong>74.255 B xuống còn 498 B (-99,3%)</strong> vì Loki bỏ qua hoàn toàn ba luồng <code>level=&quot;error&quot;</code> còn lại mà hàm <code>loadIndexedStreams()</code> nạp vào kho luồng — gồm <code>media_worker</code> (400 dòng lỗi nhiễu nền + 1 dòng mẫu), <code>redis</code> (400 dòng lỗi nhiễu nền) và <code>nginx</code> (1 dòng mẫu; còn 2 dòng văn bản thường của <code>postgres</code> nằm ở luồng <code>level=&quot;unparsed&quot;</code>). Ở dòng p99 của Q5: tính phân vị từ log chạy được khi điều tra tay, nhưng nó ép Loki phải đọc, bóc JSON và sắp xếp <em>mọi dòng khớp</em> mỗi lần đồ thị tự làm mới — đó là lý do biểu đồ độ trễ phải dùng histogram của Prometheus ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Chương 4</a>.</p>
<p><strong>Đạt khi:</strong> Câu Q2 ghim nhãn chỉ quét <code>1</code> luồng (<code>498 B</code>, giảm <code>99.3%</code>), Q1 trả 3 lỗi, Q3 trả 4 sự kiện đặt phòng, Q4 in đủ 4 request chậm (<code>ms &gt; 1000</code>), và Q5 xếp <code>/api/v1/bookings : 2</code> trên <code>/api/v1/equipment/borrow : 1</code> kèm <code>p99=3045 ms</code>.</p>

<h4>Nhiệm vụ 6 — Đo nén gzip vs zstd, cắt lượng nạp và lập kế hoạch lưu trữ 4 bậc cho LabFlow</h4>
<p><strong>Vì sao làm bước này:</strong> Log JSON có cấu trúc nén tốt kinh ngạc (~12–15×) vì cùng một bộ tên trường lặp đi lặp lại trên mọi dòng, nhưng các dịch vụ Loki đám mây tính tiền theo <strong>số GB nạp vào (ingest)</strong> chứ không theo số GB lưu trữ (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">Bài 2.5</a>). Vì vậy đòn bẩy giảm hoá đơn thật sự là cắt bỏ lượng rác (<code>debug</code>, tiếng ồn <code>/health</code>, và 99% mã 200 OK thường lệ) kết hợp phân bậc lưu trữ theo mục đích dùng.</p>
<p><strong>Mã khởi đầu — lưu thành <code>chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code>:</strong></p>
<pre><code class="language-javascript">// chay/obs-lab-2/khoi-dau/06-compression-retention.mjs
// Task 6: Measure gzip vs zstd compression on 200,000 realistic LabFlow JSON log lines,
// compute ingestion volume reduction levers (/health + debug + 1% 200 sampling),
// and verify the 4-tier retention plan + [sinks.r2_archive] in vector.toml.
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import zlib from &#39;node:zlib&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VECTOR_PATH = path.join(__dirname, &#39;configs&#39;, &#39;vector.toml&#39;);
const PLAN_PATH = path.join(__dirname, &#39;ke-hoach-luu-tru.md&#39;);

const ROUTES = [&#39;/api/v1/bookings&#39;, &#39;/api/v1/rooms&#39;, &#39;/api/v1/equipment&#39;, &#39;/api/v1/auth/me&#39;, &#39;/api/v1/notes&#39;];
const CODES = [200, 200, 200, 200, 200, 200, 200, 200, 201, 400, 404, 500, 503];
const N = 200_000;

function generateCorpus(count) {
  const lines = new Array(count);
  const baseMs = Date.UTC(2026, 11, 6, 2, 0, 0);
  for (let i = 0; i &lt; count; i++) {
    const status = CODES[i % CODES.length];
    lines[i] = JSON.stringify({
      ts: new Date(baseMs + i * 5).toISOString(),
      level: status &gt;= 500 ? &#39;error&#39; : &#39;info&#39;,
      msg: &#39;request completed&#39;,
      method: i % 7 === 0 ? &#39;POST&#39; : &#39;GET&#39;,
      route: ROUTES[i % ROUTES.length],
      status,
      ms: 8 + ((i * 37) % 400),
      userId: &#39;u_&#39; + ((i * 2654435761) % 10000).toString(16).padStart(4, &#39;0&#39;),
    });
  }
  return Buffer.from(lines.join(&#39;&#92;n&#39;) + &#39;&#92;n&#39;);
}

// TODO (Task 6a): Compress &#96;rawBuf&#96; with &#96;zlib.gzipSync(rawBuf, { level: 6 })&#96;
// and &#96;zlib.zstdCompressSync(rawBuf)&#96; (if available on your Node version).
function measureCompression(rawBuf) {
  // BROKEN starter: does not compress at all!
  return {
    rawBytes: rawBuf.length,
    gzipBytes: rawBuf.length,
    zstdBytes: rawBuf.length,
    gzipRatio: 1.0,
    zstdRatio: 1.0,
  };
}

// TODO (Task 6b): Compute ingestion volume reduction on a realistic traffic stream:
//   - 100,000 lines representing mixed LabFlow traffic:
//       * 15% debug lines (left on by accident)
//       * 15% /health 200 OK probe lines (2,880/day/container x 5 containers = 14,400+ noise)
//       * 65% routine 200/201 business requests
//       *  5% error/warn/slow (&gt;1000ms) lines (MUST KEEP 100%!)
//   - Optimization levers:
//       1. Drop all &#96;debug&#96; in production
//       2. Drop successful &#96;/health&#96; probes (status === 200)
//       3. Keep 100% of &#96;error&#96;, &#96;warn&#96;, or slow (&#96;ms &gt; 1000&#96;) lines
//       4. Sample 1% of routine 200/201 requests: increment &#96;routine200Index&#96; on each routine 200/201 line
//          and keep it when &#96;routine200Index % 100 === 0&#96; (do NOT use &#96;i % 100 === 0&#96;, which collides with &#96;debug&#96;!)
function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    // BROKEN starter: ingests 100% of lines without filtering or sampling!
    void isDebug;
    void isHealthOk;
    void routine200Index;
    kept++;
    if (isCritical) errorsKept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}

function auditR2Sink(tomlText) {
  const clean = tomlText.replace(/#[^&#92;n]*/g, &#39;&#39;);
  const hasBlock = /^&#92;s*&#92;[sinks&#92;.r2_archive&#92;]/m.test(clean);
  const hasS3 = /type&#92;s*=&#92;s*[&quot;&#39;]aws_s3[&quot;&#39;]/.test(clean);
  const hasRegion = /region&#92;s*=&#92;s*[&quot;&#39;]auto[&quot;&#39;]/.test(clean);
  const hasPrefix = /key_prefix&#92;s*=&#92;s*[&quot;&#39;]logs&#92;/%Y&#92;/%m&#92;/%d&#92;/[&quot;&#39;]/.test(clean);
  const hasGzip = /compression&#92;s*=&#92;s*[&quot;&#39;]gzip[&quot;&#39;]/.test(clean);
  return {
    hasBlock,
    hasS3,
    hasRegion,
    hasPrefix,
    hasGzip,
    ok: hasBlock &amp;&amp; hasS3 &amp;&amp; hasRegion &amp;&amp; hasPrefix &amp;&amp; hasGzip,
  };
}

function auditRetentionPlan(planPath) {
  if (!fs.existsSync(planPath)) return { exists: false, fourTiers: false, noTodo: false, ok: false };
  const text = fs.readFileSync(planPath, &#39;utf8&#39;);
  const dataRows = text.split(&#39;&#92;n&#39;).filter((l) =&gt; l.trim().startsWith(&#39;|&#39;) &amp;&amp; !/^&#92;|&#92;s*-+/.test(l.trim())).slice(1);
  const fourTiers = dataRows.length &gt;= 4;
  const noTodo = !/&#92;bTODO&#92;b/i.test(text);
  return { exists: true, fourTiers, noTodo, ok: fourTiers &amp;&amp; noTodo };
}

const rawBuf = generateCorpus(N);
const bytesPerLine = rawBuf.length / N;
const comp = measureCompression(rawBuf);
const MB = 1024 ** 2;
const GB = 1024 ** 3;

console.log(&#39;=== 1. Structured Log Compression (N = 200,000 JSON lines) ===&#39;);
console.log(&#96;Raw size        : &#36;{(comp.rawBytes / MB).toFixed(2)} MB (&#36;{bytesPerLine.toFixed(0)} B/line)&#96;);
console.log(&#96;gzip -6         : &#36;{(comp.gzipBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.gzipRatio.toFixed(1)}x smaller&#96;);
if (comp.zstdBytes !== null) {
  console.log(&#96;zstd (default)  : &#36;{(comp.zstdBytes / MB).toFixed(2)} MB -&gt; &#36;{comp.zstdRatio.toFixed(1)}x smaller&#96;);
} else {
  console.log(&#39;zstd (default)  : N/A (requires Node 22.15+ / 23.8+)&#39;);
}

// 30-day projection at 50 rps x 5 lines/req
const lines30d = 50 * 5 * 86_400 * 30;
const raw30dGb = (lines30d * bytesPerLine) / GB;
const gzip30dGb = raw30dGb / comp.gzipRatio;
const zstd30dGb = comp.zstdRatio ? raw30dGb / comp.zstdRatio : null;
console.log(&#39;&#92;n=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===&#39;);
console.log(&#96;Raw (local disk): &#36;{raw30dGb.toFixed(1)} GB&#96;);
console.log(&#96;gzip -6 (Loki)  : &#36;{gzip30dGb.toFixed(1)} GB&#96;);
if (zstd30dGb !== null) {
  console.log(&#96;zstd            : &#36;{zstd30dGb.toFixed(1)} GB&#96;);
}

const healthNoisePerDay = (86_400 / 30) * 5; // 5 containers polled every 30s
const lev = simulateVolumeLevers();
const cutPct = ((1 - lev.kept / lev.totalLines) * 100).toFixed(1);
console.log(&#39;&#92;n=== 3. Ingestion Volume Levers (Real Cost Driver) ===&#39;);
console.log(&#96;/health 30s probes (5 svcs): &#36;{healthNoisePerDay.toLocaleString(&#39;en-US&#39;)} noise lines/day&#96;);
console.log(&#96;Ingested lines             : &#36;{lev.kept.toLocaleString(&#39;en-US&#39;)} / &#36;{lev.totalLines.toLocaleString(&#39;en-US&#39;)} (-&#36;{cutPct}% volume)&#96;);
console.log(&#96;Critical errors preserved  : &#36;{lev.errorsKept} / &#36;{lev.errorsTotal} (100% required)&#96;);

const r2 = auditR2Sink(fs.readFileSync(VECTOR_PATH, &#39;utf8&#39;));
const plan = auditRetentionPlan(PLAN_PATH);
console.log(&#39;&#92;n=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===&#39;);
console.log(&#96;R2 sink config  : block=&#36;{r2.hasBlock}, aws_s3=&#36;{r2.hasS3}, regionAuto=&#36;{r2.hasRegion}, dailyPrefix=&#36;{r2.hasPrefix}, gzip=&#36;{r2.hasGzip}&#96;);
console.log(&#96;Retention plan  : exists=&#36;{plan.exists}, fourTiers=&#36;{plan.fourTiers}, noTodo=&#36;{plan.noTodo}&#96;);
const pass = comp.gzipRatio &gt;= 8 &amp;&amp; lev.kept / lev.totalLines &lt;= 0.1 &amp;&amp; lev.errorsKept === lev.errorsTotal &amp;&amp; r2.ok &amp;&amp; plan.ok;
console.log(&#96;RETENTION AUDIT : &#36;{pass ? &#39;PASS&#39; : &#39;FAIL&#39;}&#96;);</code></pre>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Hoàn thiện <code>measureCompression(rawBuf)</code> trong <code>chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code> dùng <code>zlib.gzipSync(rawBuf, { level: 6 })</code> và <code>zlib.zstdCompressSync(rawBuf)</code> (chắn bằng <code>typeof zlib.zstdCompressSync === &#39;function&#39;</code>).</li>
  <li>Hoàn thiện <code>simulateVolumeLevers()</code> trên bộ sinh 100.000 dòng tất định đã có sẵn trong khung khởi đầu (<code>bucket = i % 100</code>: <strong>15% <code>debug</code></strong> = 15.000 dòng, <strong>15% <code>/health</code> 200 OK</strong> = 15.000 dòng, <strong>65% mã 200/201 thường lệ</strong> = 65.000 dòng và <strong>5% lỗi/warn/chậm &gt; 1 giây</strong> = 5.000 dòng): bỏ <code>debug</code> và probe <code>/health</code> thành công, giữ <strong>100%</strong> dòng quan trọng (giữ đủ 5.000 dòng), và trên mỗi dòng 200/201 thường lệ tăng <code>routine200Index</code> rồi chỉ giữ khi <code>routine200Index % 100 === 0</code> (giữ 650 dòng; <em>không</em> dùng <code>i % 100 === 0</code> vì trùng nhóm <code>debug</code> <code>bucket === 0</code>) — thu được <code>5.000 + 650 = 5.650</code> dòng nạp vào (giảm <code>94,3%</code>, tương đương ít hơn <code>17,7×</code>!).</li>
  <li>Thêm sink lưu trữ lạnh Bậc 3 <code>[sinks.r2_archive]</code> vào cuối <code>configs/vector.toml</code> với <code>type = &quot;aws_s3&quot;</code>, <code>region = &quot;auto&quot;</code> (bắt buộc khi trỏ Cloudflare R2), <code>endpoint = &quot;https://&lt;account-id&gt;.r2.cloudflarestorage.com&quot;</code>, <code>key_prefix = &quot;logs/%Y/%m/%d/&quot;</code>, <code>compression = &quot;gzip&quot;</code>, <code>encoding.codec = &quot;json&quot;</code> và <code>batch.max_bytes = 10000000</code>. Khoá truy cập R2 (<code>AWS_ACCESS_KEY_ID</code> / <code>AWS_SECRET_ACCESS_KEY</code>) được nạp qua biến môi trường — <strong>tuyệt đối không</strong> viết thẳng vào <code>vector.toml</code>.</li>
  <li>Điền hoàn chỉnh tệp <code>chay/obs-lab-2/khoi-dau/ke-hoach-luu-tru.md</code> theo khung bảng 5 cột bên dưới (Bậc 1 đã điền sẵn làm mẫu; thay sạch mọi chữ <code>TODO</code> để <code>06-compression-retention.mjs</code> kiểm đạt):</li>
</ol>
<table>
  <thead>
    <tr><th>Bậc</th><th>Nơi lưu</th><th>Thời hạn</th><th>Số GB ước tính (50 rps × 5 dòng/req)</th><th>Một câu lý do</th></tr>
  </thead>
  <tbody>
    <tr><td>Bậc 1 (Nóng / Đệm tại chỗ)</td><td>Docker <code>json-file</code> (<code>20m × 2</code>, <code>compress: true</code>)</td><td>0–1 giờ</td><td>Tối đa 0,20 GB (trần cứng 200 MB cho 5 container)</td><td>Làm đường lùi <code>docker logs</code> tức thì khi trình thu Vector khởi động lại mà không bao giờ đe doạ đĩa PostgreSQL.</td></tr>
    <tr><td>Bậc 2 (Ấm / Truy vấn nhanh)</td><td><code>TODO (Loki)</code></td><td><code>TODO (0–14 ngày)</code></td><td><code>TODO (suy từ số GB gzip 30 ngày)</code></td><td><code>TODO</code></td></tr>
    <tr><td>Bậc 3 (Lạnh / Lưu đối tượng)</td><td><code>TODO (Cloudflare R2)</code></td><td><code>TODO (14–90 ngày)</code></td><td><code>TODO (số GB/tháng &amp; 90 ngày)</code></td><td><code>TODO</code></td></tr>
    <tr><td>Bậc 4 (Xoá có chủ đích)</td><td><code>TODO (Quy tắc vòng đời R2 / Loki)</code></td><td><code>TODO (&gt; 90 ngày)</code></td><td>0 GB</td><td><code>TODO</code></td></tr>
  </tbody>
</table>
<pre><code class="language-bash">node chay/obs-lab-2/khoi-dau/06-compression-retention.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — kích thước nén là tất định trên tập sinh mẫu; trên bản Node 22 cũ hơn 22.15 dòng zstd sẽ in <code>N/A</code>):</p>
<div class="out">=== 1. Structured Log Compression (N = 200,000 JSON lines) ===
Raw size        : 29.73 MB (156 B/line)
gzip -6         : 2.10 MB -&gt; 14.2x smaller
zstd (default)  : 2.01 MB -&gt; 14.8x smaller

=== 2. 30-Day Storage Projection (50 rps x 5 lines/req) ===
Raw (local disk): 94.1 GB
gzip -6 (Loki)  : 6.6 GB
zstd            : 6.4 GB

=== 3. Ingestion Volume Levers (Real Cost Driver) ===
/health 30s probes (5 svcs): 14,400 noise lines/day
Ingested lines             : 5,650 / 100,000 (-94.3% volume)
Critical errors preserved  : 5000 / 5000 (100% required)

=== 4. Tier 3 R2 Archive Sink &amp; Retention Plan Check ===
R2 sink config  : block=true, aws_s3=true, regionAuto=true, dailyPrefix=true, gzip=true
Retention plan  : exists=true, fourTiers=true, noTodo=true
RETENTION AUDIT : PASS</div>
<p>Hãy đọc mục 2 cạnh mục 3: nén biến <strong>94,1 GB</strong> trên đĩa tại chỗ thành <strong>6,6 GB</strong> trong Loki/R2 (nhỏ hơn ~14,2×), còn tắt <code>debug</code> + bỏ nhiễu <code>/health</code> + lấy mẫu 1% mã 200 cắt phăng <strong>94,3%</strong> lượng log phải nạp (từ 100.000 xuống còn 5.650 dòng — giảm 17,7×) mà vẫn giữ nguyên vẹn <strong>5.000/5.000 lỗi nghiêm trọng</strong>!</p>
<p><strong>Đạt khi:</strong> <code>RETENTION AUDIT : PASS</code> in tỷ lệ nén gzip ~14,2×, giảm <code>94.3%</code> lượng nạp với <code>5000 / 5000</code> lỗi được giữ nguyên, <code>R2 sink config</code> đều <code>true</code> (gồm cả <code>regionAuto=true</code>) và <code>Retention plan : exists=true, fourTiers=true, noTodo=true</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy lệnh <code>rm</code> xoá file <code>-json.log</code> của container đang chạy khi hoảng loạn vì đĩa đầy.</strong> Docker daemon vẫn đang giữ một file descriptor mở trỏ tới inode đó, nên xoá tên file khỏi thư mục <strong>không giải phóng bất kỳ khối đĩa nào</strong>: <code>du</code> báo file biến mất trong khi <code>df</code> vẫn kẹt cứng 100% đầy (đã chứng minh ở Nhiệm vụ 2 mục 3 và kiểm chứng trên Linux bằng <code>lsof +L1 | grep deleted</code>). Trong tình huống khẩn cấp trên container chưa xoay vòng, <code>truncate -s 0</code> giữ fd còn hợp lệ và trả chỗ đĩa ngay lập tức; cách chữa tận gốc là cấu hình <code>max-size</code> + <code>max-file</code> rồi tạo lại container.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng chạy <code>docker compose restart</code> là áp dụng được <code>daemon.json</code> hoặc khối <code>logging:</code> mới.</strong> Trình log và các tuỳ chọn xoay vòng được gắn cố định <em>lúc tạo container</em>. Khởi động lại container vẫn giữ nguyên map <code>LogConfig</code> rỗng (<code>{json-file map[]}</code>) và không thu nhỏ file 4 GB đang có. Bắt buộc phải tạo lại bằng <code>docker compose up -d &lt;service&gt;</code> và kiểm lại bằng <code>docker inspect -f &#39;{{.HostConfig.LogConfig}}&#39;</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt cảnh báo trên <code>stream == &quot;stderr&quot;</code> hoặc lọc Vector bằng <code>include_images</code> + <code>parse_json!</code>.</strong> Những công cụ chạy bình thường như FFmpeg, Prisma và PostgreSQL vẫn ghi tiến độ thường ra <code>stderr</code>, còn <code>nginx</code> lại có thể ghi lỗi JSON 502 ra <code>stdout</code>. Tương tự, giới hạn Vector vào mỗi container backend khiến đường ống trông khoẻ mạnh 100% trong khi che khuất sạch lỗi 502 của nginx, truy vấn chậm Postgres và OOM của media worker — còn <code>parse_json!</code> âm thầm vứt mọi stack trace không phải JSON.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi thời hạn lưu Loki là xoá dữ liệu theo yêu cầu bảo mật hoặc tưởng nhãn mới có tác dụng ngược về quá khứ.</strong> Đặt thời hạn lưu 30 ngày chỉ khiến chunk đủ điều kiện gom nén để loại bỏ — nó không xoá ngay dữ liệu của một user cụ thể khỏi Loki, bản lưu R2 và Sentry (vì thế tuyệt đối không đưa PII vào log ngay từ đầu!). Và nhãn mới thêm vào Promtail/Vector chỉ gắn cho dữ liệu <em>từ ngày hôm nay trở đi</em>; truy vấn lịch sử 30 ngày bằng nhãn mới sẽ âm thầm chỉ trả về 7/30 ngày cuối mà không báo lỗi.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> <code>02-audit-rotation.mjs</code> vẫn báo <code>cap=UNLIMITED</code> dù đã sửa <code>docker-compose.yml</code>. <strong>Nguyên nhân:</strong> Sai thụt lề YAML trong khối <code>logging:</code> hoặc quên dòng <code>compress: &quot;true&quot;</code> ở một trong 5 dịch vụ. <strong>Cách sửa:</strong> Kiểm tra cả 5 dịch vụ đều có đủ <code>driver: json-file</code> và <code>options:</code> gồm <code>max-size</code>, <code>max-file</code>, <code>compress: &quot;true&quot;</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>03-shipper-sim.mjs</code> giao tới 22 sự kiện ở Giai đoạn 3 thay vì 2. <strong>Nguyên nhân:</strong> <code>loadCheckpoint()</code> trả về <code>{}</code> hoặc <code>saveCheckpoint()</code> chưa ghi <code>offsets</code> xuống <code>checkpointPath</code>, khiến shipper sau khi khởi động lại đọc lại toàn bộ file từ byte 0. <strong>Cách sửa:</strong> Lưu <code>offsets</code> dạng JSON qua tệp tạm + <code>fs.renameSync</code> rồi nạp lại lúc khởi động.</li>
  <li><strong>Triệu chứng:</strong> <code>06-compression-retention.mjs</code> báo <code>regionAuto=false</code> hoặc <code>noTodo=false</code>. <strong>Nguyên nhân:</strong> Thiếu <code>region = &quot;auto&quot;</code> trong <code>[sinks.r2_archive]</code> hoặc còn chữ <code>TODO</code> trong <code>ke-hoach-luu-tru.md</code>. <strong>Cách sửa:</strong> Thêm <code>region = &quot;auto&quot;</code> vào <code>vector.toml</code> và điền đủ 4 bậc trong <code>ke-hoach-luu-tru.md</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay làm trước. Chỉ mở từng bậc gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho phong bì, thứ tự dời file xoay vòng và VRL an toàn (Nhiệm vụ 1–3)</summary>
  <p>Ở Nhiệm vụ 1, gọi <code>JSON.stringify</code> lên đối tượng phong bì Docker sẽ tự thoát mọi dấu <code>&quot;</code> trong <code>appJsonLine</code>; hãy đếm số dấu ngoặc kép trên chuỗi gốc bằng regex toàn cục. Ở Nhiệm vụ 2, luôn dời các file nén theo chiều <em>từ chỉ số lớn giảm dần về 1</em> (từ <code>maxFiles - 2</code> về <code>1</code>) để không ghi đè lên <code>app.log.2.gz</code> trước khi kịp đổi tên <code>app.log.1.gz</code>. Ở Nhiệm vụ 3, xoá hẳn dòng <code>include_images</code> và dùng <code>parse_json</code> không có dấu <code>!</code>: kiểm tra biến lỗi <code>err</code> trả về, gộp đối tượng đã tách vào <code>.</code> khi <code>err == null</code>, và tuyệt đối không vứt sự kiện khi lỗi — hãy giữ nguyên sự kiện kèm cờ <code>.unparsed = true</code>.</p>
</details>
<details><summary>Gợi ý 2 — Ghi checkpoint nguyên tử, rút nhãn Promtail và cú pháp LogQL (Nhiệm vụ 3–5)</summary>
  <p>Trong <code>saveCheckpoint(checkpointPath, offsets)</code>, ghi vào <code>checkpointPath + &#39;.tmp&#39;</code> trước rồi gọi <code>fs.renameSync(tmpPath, checkpointPath)</code> để nếu sập điện giữa chừng không làm rỗng tệp checkpoint. Trong <code>configs/promtail.yml</code>, xoá <code>msg:</code>, <code>route:</code>, <code>userId:</code> khỏi mục <code>- labels:</code> và chỉ giữ <code>container:</code> cùng <code>level:</code>. Trong <code>05-logql-lab.mjs</code>, nhớ đúng toán tử LogQL: <code>|= &quot;bookings&quot;</code> để lọc chuỗi thô, <code>| json | route=&quot;/api/v1/bookings&quot;</code> để lọc trường chữ sau khi bóc JSON, và <code>| json | ms &gt; 1000</code> để so sánh số.</p>
</details>
<details><summary>Gợi ý 3 — Gọi hàm nén zlib, bộ đếm lấy mẫu 1% và cấu hình sink R2 (Nhiệm vụ 6)</summary>
  <p>Trong <code>measureCompression(rawBuf)</code>, tính <code>const gzipBuf = zlib.gzipSync(rawBuf, { level: 6 });</code> và kiểm tra <code>typeof zlib.zstdCompressSync === &#39;function&#39;</code> trước khi gọi zstd. Trong <code>simulateVolumeLevers()</code>, kiểm tra đúng thứ tự các cờ bucket có sẵn trong khung khởi đầu: <code>if (isDebug) continue;</code> → <code>if (isHealthOk) continue;</code> → <code>if (isCritical) { kept++; errorsKept++; continue; }</code> → tăng biến đếm riêng <code>routine200Index++</code> và chỉ giữ khi <code>routine200Index % 100 === 0</code> (giữ đủ 5.000 dòng quan trọng cộng 1% của 65.000 dòng 200/201 thường lệ = <code>5.000 + 650 = 5.650</code> dòng). Cuối cùng nối khối <code>[sinks.r2_archive]</code> vào <code>configs/vector.toml</code> với <code>type = &quot;aws_s3&quot;</code>, <code>region = &quot;auto&quot;</code>, <code>key_prefix = &quot;logs/%Y/%m/%d/&quot;</code> và <code>compression = &quot;gzip&quot;</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Đo phong bì Docker, tính ngày đầy VPS 6 GB và bóc trần bẫy <code>stderr</code></td><td>1.5</td><td><code>01-envelope-audit.mjs</code> in <code>1.63x</code> (28 dấu ngoặc kép), <code>1.18 days</code> ở 50 rps × 5 dòng, <code>5</code> lỗi JSON, <code>6</code> báo giả <code>stderr</code> và <code>1</code> lỗi bị lọt trên <code>stdout</code></td></tr>
    <tr><td>Nhiệm vụ 2: Trần xoay vòng trong Compose + <code>daemon.json</code>, mô phỏng xoay vòng vs cắt cụt &amp; bẫy fd mở</td><td>2</td><td><code>02-audit-rotation.mjs</code> báo <code>CONFIG AUDIT : PASS (5/5 services bounded, daemon.json=OK)</code>, <code>200 MB hard ceiling</code>, Trường hợp B giữ được <code>INCIDENT_ROOT_CAUSE_503</code> trong ~42,8 KB, mục 3 tái hiện chênh lệch <code>rm</code> vs <code>ftruncate</code></td></tr>
    <tr><td>Nhiệm vụ 3: Vá <code>vector.toml</code> (mọi container, VRL an toàn, nhãn Loki) + trình thu tail-file có checkpoint</td><td>2</td><td><code>03-shipper-sim.mjs</code> báo <code>SHIPPER AUDIT : PASS</code>: đủ 22 sự kiện ban đầu, 0 dòng non-JSON rớt, nối đúng 2 dòng mới (nginx 502 + stack trace) và <code>Deliveries of u_777 : 2</code></td></tr>
    <tr><td>Nhiệm vụ 4: Sửa lực lượng nhãn Promtail &amp; hiểu bẫy nhãn Ngày 24 không hồi tố</td><td>1.5</td><td><code>04-cardinality-audit.mjs</code> báo <code>CARDINALITY AUDIT : PASS (20 active streams)</code> với <code>High-cardinality traps : none</code></td></tr>
    <tr><td>Nhiệm vụ 5: Viết đủ 5 truy vấn LogQL &amp; chứng minh chi phí quét khi ghim nhãn</td><td>1.5</td><td><code>05-logql-lab.mjs</code> giảm <code>99.3% bytes scanned</code> (498 B vs 74.255 B), Q1=3, Q3=4, Q4=4 dòng chậm, Q5 xếp hạng route + <code>p99=3045 ms</code></td></tr>
    <tr><td>Nhiệm vụ 6: Đo nén <code>gzip</code>/<code>zstd</code>, cắt lượng nạp, sink R2 và kế hoạch 4 bậc</td><td>1.5</td><td><code>06-compression-retention.mjs</code> báo <code>RETENTION AUDIT : PASS</code> (~14,2× gzip, giảm <code>94.3%</code> lượng nạp, giữ <code>5000/5000</code> lỗi, sink R2 có <code>regionAuto=true</code> và <code>ke-hoach-luu-tru.md</code> đủ 4 bậc)</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10, bắt buộc <strong>0 container không đặt trần</strong> và <strong>0 nhãn lực lượng cao</strong></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
  <p><strong>1. Tệp <code>configs/daemon.json</code> và khối <code>logging:</code> cho từng dịch vụ trong <code>configs/docker-compose.yml</code>:</strong></p>
  <pre><code class="language-json">{
  &quot;log-driver&quot;: &quot;json-file&quot;,
  &quot;log-opts&quot;: {
    &quot;max-size&quot;: &quot;20m&quot;,
    &quot;max-file&quot;: &quot;2&quot;,
    &quot;compress&quot;: &quot;true&quot;
  }
}</code></pre>
  <pre><code class="language-yaml"># Áp dụng cho cả 5 dịch vụ (nginx, labflow_backend, postgres, redis, media_worker)
logging:
  driver: json-file
  options:
    max-size: &quot;20m&quot;
    max-file: &quot;2&quot;
    compress: &quot;true&quot;</code></pre>
  <p><strong>2. Tệp <code>configs/vector.toml</code> đã sửa (thu mọi container, tách JSON an toàn, sink Loki có khoá <code>labels</code> bắt buộc và sink R2 Bậc 3 có <code>region = &quot;auto&quot;</code>):</strong></p>
  <pre><code class="language-text"># chay/obs-lab-2/giai/configs/vector.toml
# FIXED:
#   1. No include_images filter -&gt; collects ALL containers (nginx, backend, postgres, redis, media_worker)
#   2. Safe parse_json(.message) -&gt; preserves non-JSON startup banners, stack traces, nginx &amp; postgres logs with .unparsed = true
#   3. Adds [sinks.r2_archive] for Tier 3 cold retention on Cloudflare R2 (gzipped daily NDJSON)

[sources.docker]
type = &quot;docker_logs&quot;

[transforms.parse]
type = &quot;remap&quot;
inputs = [&quot;docker&quot;]
source = &#39;&#39;&#39;
  parsed, err = parse_json(.message)
  if err == null {
    . = merge(., object!(parsed))
  } else {
    .unparsed = true
  }
&#39;&#39;&#39;

[sinks.loki]
type = &quot;loki&quot;
inputs = [&quot;parse&quot;]
endpoint = &quot;http://loki:3100&quot;
encoding.codec = &quot;json&quot;
labels.container = &quot;{{ container_name }}&quot;

[sinks.r2_archive]
type = &quot;aws_s3&quot;
inputs = [&quot;parse&quot;]
bucket = &quot;labflow-logs&quot;
region = &quot;auto&quot;
endpoint = &quot;https://&lt;account-id&gt;.r2.cloudflarestorage.com&quot;
key_prefix = &quot;logs/%Y/%m/%d/&quot;
compression = &quot;gzip&quot;
encoding.codec = &quot;json&quot;
batch.max_bytes = 10000000
# R2 credentials are supplied via AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY env vars (never hardcode keys here)</code></pre>
  <p><em>Lưu ý bảo mật:</em> khoá truy cập Cloudflare R2 (<code>AWS_ACCESS_KEY_ID</code> và <code>AWS_SECRET_ACCESS_KEY</code>) luôn được nạp qua biến môi trường lúc chạy (ví dụ <code>env_file</code> của Docker Compose hoặc trình quản lý secret) — không bao giờ viết thẳng khoá vào tệp <code>vector.toml</code>.</p>
  <p><strong>3. Tệp <code>configs/promtail.yml</code> đã sửa (chỉ giữ nhãn có chặn):</strong></p>
  <pre><code class="language-yaml"># chay/obs-lab-2/giai/configs/promtail.yml
# Simplified pipeline_stages extract for cardinality auditing.
# Note: in a full Promtail config, the &#96;container&#96; label comes from docker_sd_configs / relabel_configs
# (__meta_docker_container_name), not from the &#96;json&#96; stage&#39;s expressions.
# FIXED: only bounded, low-cardinality keys (container, level) become Loki labels!
# msg, route, userId, and ms stay in the JSON body and are queried at read time via &#96;| json&#96;.
pipeline_stages:
  - docker: {}
  - json:
      expressions:
        level: level
        msg: msg
        route: route
        userId: userId
        ms: ms
  - labels:
      container:
      level:
      # NEVER promote msg, route, userId, or requestId to labels!</code></pre>
  <p><strong>4. Lời giải JavaScript đầy đủ cho các Nhiệm vụ 1, 2, 3, 5 và 6:</strong></p>
  <pre><code class="language-javascript">// Task 1 (01-envelope-audit.mjs): measureEnvelope + auditStderrTrap
function measureEnvelope(appJsonLine) {
  const rawBytes = Buffer.byteLength(appJsonLine) + 1;
  const wrappedLine = JSON.stringify({
    log: appJsonLine + &#39;&#92;n&#39;,
    stream: &#39;stdout&#39;,
    time: &#39;2026-12-06T02:40:04.223890000Z&#39;,
  });
  const wrappedBytes = Buffer.byteLength(wrappedLine) + 1;
  const escapedQuotes = (appJsonLine.match(/&quot;/g) || []).length;
  return {
    rawBytes,
    wrappedBytes,
    bloatFactor: wrappedBytes / rawBytes,
    escapedQuotes,
    wrappedPreview: wrappedLine,
  };
}

function auditStderrTrap() {
  const files = fs.readdirSync(LOG_DIR).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  let totalLines = 0;
  let stderrLines = 0;
  let realJsonErrors = 0;
  let missedStdoutErrors = 0;
  const nonErrorStderr = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    const lines = fs.readFileSync(path.join(LOG_DIR, file), &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;);
    for (const raw of lines) {
      totalLines++;
      const env = JSON.parse(raw);
      const msg = env.log.replace(/&#92;n$/, &#39;&#39;);
      let parsed = null;
      try {
        parsed = JSON.parse(msg);
      } catch {
        parsed = null;
      }

      const isJsonError = parsed !== null &amp;&amp; parsed.level === &#39;error&#39;;
      if (isJsonError) {
        realJsonErrors++;
        if (env.stream === &#39;stdout&#39;) missedStdoutErrors++;
      }

      if (env.stream === &#39;stderr&#39;) {
        stderrLines++;
        const isPlaintextError = /TypeError:|&#92;[error&#92;]/i.test(msg);
        if (!isJsonError &amp;&amp; !isPlaintextError) {
          nonErrorStderr.push({ container, preview: msg.slice(0, 72) });
        }
      }
    }
  }
  return { totalLines, stderrLines, realJsonErrors, missedStdoutErrors, nonErrorStderr };
}</code></pre>
  <pre><code class="language-javascript">// Task 2 (02-audit-rotation.mjs): complete simulateRotation
function simulateRotation(tmpDir, logLines, maxBytes, maxFiles) {
  const active = path.join(tmpDir, &#39;app.log&#39;);
  fs.writeFileSync(active, &#39;&#39;);
  let activeSize = 0;
  let rotations = 0;

  const rotate = () =&gt; {
    rotations++;
    const oldest = path.join(tmpDir, &#96;app.log.&#36;{maxFiles - 1}.gz&#96;);
    if (fs.existsSync(oldest)) fs.unlinkSync(oldest);
    for (let i = maxFiles - 2; i &gt;= 1; i--) {
      const src = path.join(tmpDir, &#96;app.log.&#36;{i}.gz&#96;);
      const dst = path.join(tmpDir, &#96;app.log.&#36;{i + 1}.gz&#96;);
      if (fs.existsSync(src)) fs.renameSync(src, dst);
    }
    const rawBuf = fs.readFileSync(active);
    fs.writeFileSync(path.join(tmpDir, &#39;app.log.1.gz&#39;), zlib.gzipSync(rawBuf, { level: 6 }));
    fs.writeFileSync(active, &#39;&#39;);
    activeSize = 0;
  };

  for (const line of logLines) {
    const chunk = line + &#39;&#92;n&#39;;
    const len = Buffer.byteLength(chunk);
    if (activeSize + len &gt; maxBytes) rotate();
    fs.appendFileSync(active, chunk);
    activeSize += len;
  }

  const filesOnDisk = fs.readdirSync(tmpDir).filter((f) =&gt; f.startsWith(&#39;app.log&#39;)).sort();
  let totalBytesOnDisk = 0;
  let keptIncidentMarker = false;
  for (const f of filesOnDisk) {
    const full = path.join(tmpDir, f);
    totalBytesOnDisk += fs.statSync(full).size;
    const text = f.endsWith(&#39;.gz&#39;)
      ? zlib.gunzipSync(fs.readFileSync(full)).toString(&#39;utf8&#39;)
      : fs.readFileSync(full, &#39;utf8&#39;);
    if (text.includes(&#39;INCIDENT_ROOT_CAUSE_503&#39;)) keptIncidentMarker = true;
  }
  return { filesOnDisk, totalBytesOnDisk, keptIncidentMarker, rotations };
}</code></pre>
  <pre><code class="language-javascript">// Task 3 (03-shipper-sim.mjs): atomic checkpoint load/save + tailOnce
function loadCheckpoint(checkpointPath) {
  if (!fs.existsSync(checkpointPath)) return {};
  return JSON.parse(fs.readFileSync(checkpointPath, &#39;utf8&#39;));
}

function saveCheckpoint(checkpointPath, offsets) {
  const tmpPath = &#96;&#36;{checkpointPath}.tmp&#96;;
  fs.writeFileSync(tmpPath, JSON.stringify(offsets, null, 2));
  fs.renameSync(tmpPath, checkpointPath);
}

function tailOnce(logsDir, checkpointPath, cfg, { simulateCrashBeforeSave = false } = {}) {
  const offsets = loadCheckpoint(checkpointPath);
  const files = fs.readdirSync(logsDir).filter((f) =&gt; f.endsWith(&#39;-json.log&#39;)).sort();
  const shipped = [];
  let droppedNonJson = 0;
  const skippedContainers = [];

  for (const file of files) {
    const container = file.replace(/-json&#92;.log$/, &#39;&#39;);
    if (cfg.includeImages &amp;&amp; !cfg.includeImages.includes(container)) {
      skippedContainers.push(container);
      continue;
    }
    const buf = fs.readFileSync(path.join(logsDir, file));
    const startOffset = offsets[file] || 0;
    if (startOffset &gt;= buf.length) continue;

    const lines = buf.subarray(startOffset).toString(&#39;utf8&#39;).split(&#39;&#92;n&#39;).filter(Boolean);
    for (const raw of lines) {
      const env = JSON.parse(raw);
      const message = env.log.replace(/&#92;n$/, &#39;&#39;);
      try {
        const parsed = JSON.parse(message);
        shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: false, ...parsed });
      } catch {
        if (cfg.usesFatalParse) droppedNonJson++;
        else shipped.push({ container, stream: env.stream, dockerTime: env.time, unparsed: true, message });
      }
    }
    offsets[file] = buf.length;
  }
  if (!simulateCrashBeforeSave) saveCheckpoint(checkpointPath, offsets);
  return { shipped, droppedNonJson, skippedContainers, offsets };
}</code></pre>
  <pre><code class="language-javascript">// Task 5 (05-logql-lab.mjs): Q1-Q4 queries + Q5 topk &amp; p99 aggregations
const QUERIES = {
  unpinnedBad: &#39;{level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,
  q1_backendErrors: &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;}&#39;,
  q2_bookingErrors: &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} |= &quot;bookings&quot;&#39;,
  q3_bookingRoute: &#39;{container=&quot;labflow_backend&quot;} | json | route=&quot;/api/v1/bookings&quot;&#39;,
  q4_slowRequests: &#39;{container=&quot;labflow_backend&quot;} | json | ms &gt; 1000&#39;,
};

// Q5a: topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h])))
const q1Json = runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json&#39;);
const byRoute = new Map();
for (const m of q1Json.matches) {
  const r = m.parsed.route || &#39;(none)&#39;;
  byRoute.set(r, (byRoute.get(r) || 0) + 1);
}
const ranked = [...byRoute.entries()].sort((a, b) =&gt; b[1] - a[1]);
console.log(&#39;topk(5, sum by (route) (count_over_time({container=&quot;labflow_backend&quot;, level=&quot;error&quot;} | json [1h]))):&#39;);
for (const [route, count] of ranked) {
  console.log(&#96;   &#36;{route.padEnd(28)} : &#36;{count} errors&#96;);
}

// Q5b: quantile_over_time(0.99, {container=&quot;labflow_backend&quot;} | json | unwrap ms)
const allBackend = runLogQL(streams, &#39;{container=&quot;labflow_backend&quot;} | json&#39;);
const durations = allBackend.matches
  .map((m) =&gt; m.parsed.ms)
  .filter((x) =&gt; typeof x === &#39;number&#39;)
  .sort((a, b) =&gt; a - b);
const p99Idx = Math.min(durations.length - 1, Math.ceil(durations.length * 0.99) - 1);
console.log(
  &#96;quantile_over_time(0.99, ... | unwrap ms): p99=&#36;{durations[p99Idx]} ms &#96; +
  &#96;(had to parse &amp; sort &#36;{durations.length} lines / &#36;{allBackend.bytesScanned} B -&gt; use Ch.4 histograms for dashboards!)&#96;
);</code></pre>
  <pre><code class="language-javascript">// Task 6 (06-compression-retention.mjs): measureCompression + simulateVolumeLevers
function measureCompression(rawBuf) {
  const gzipBuf = zlib.gzipSync(rawBuf, { level: 6 });
  const hasZstd = typeof zlib.zstdCompressSync === &#39;function&#39;;
  const zstdBuf = hasZstd ? zlib.zstdCompressSync(rawBuf) : null;
  return {
    rawBytes: rawBuf.length,
    gzipBytes: gzipBuf.length,
    zstdBytes: zstdBuf ? zstdBuf.length : null,
    gzipRatio: rawBuf.length / gzipBuf.length,
    zstdRatio: zstdBuf ? rawBuf.length / zstdBuf.length : null,
  };
}

function simulateVolumeLevers() {
  const totalLines = 100_000;
  let kept = 0;
  let errorsTotal = 0;
  let errorsKept = 0;
  let routine200Index = 0;

  for (let i = 0; i &lt; totalLines; i++) {
    const bucket = i % 100;
    const isDebug = bucket &lt; 15;
    const isHealthOk = bucket &gt;= 15 &amp;&amp; bucket &lt; 30;
    const isCritical = bucket &gt;= 95; // error / warn / slow (&gt;1000 ms)
    if (isCritical) errorsTotal++;

    if (isDebug) continue;           // Lever 1: drop debug
    if (isHealthOk) continue;        // Lever 2: drop /health 200 OK
    if (isCritical) {                // Lever 3: keep 100% critical
      kept++;
      errorsKept++;
      continue;
    }
    routine200Index++;               // Lever 4: sample 1% routine 200/201
    if (routine200Index % 100 === 0) kept++;
  }
  return { totalLines, kept, errorsTotal, errorsKept };
}</code></pre>
  <p><strong>5. Bảng kế hoạch lưu trữ 4 bậc đã hoàn thiện (<code>ke-hoach-luu-tru.md</code>):</strong></p>
  <table>
    <thead>
      <tr><th>Bậc</th><th>Nơi lưu</th><th>Thời hạn</th><th>Số GB ước tính (50 rps × 5 dòng/req)</th><th>Một câu lý do</th></tr>
    </thead>
    <tbody>
      <tr><td>Bậc 1 (Nóng / Đệm tại chỗ)</td><td>Docker <code>json-file</code> (<code>20m × 2</code>, <code>compress: true</code>)</td><td>0–1 giờ</td><td>Tối đa 0,20 GB (trần cứng 200 MB cho 5 container)</td><td>Làm đường lùi <code>docker logs</code> tức thì khi trình thu Vector khởi động lại hoặc gặp sự cố mà không bao giờ làm đầy ổ đĩa dùng chung với PostgreSQL.</td></tr>
      <tr><td>Bậc 2 (Ấm / Truy vấn nhanh)</td><td>Grafana Loki (nén chunk <code>gzip -6</code> ~14,2×, chỉ đánh chỉ mục <code>container</code>, <code>level</code>)</td><td>0–14 ngày</td><td>~3,1 GB (trước cắt lượng nạp; chỉ còn ~0,18 GB sau khi cắt 94,3% nhiễu)</td><td>Bao phủ 95% nhu cầu điều tra sự cố hằng ngày và so sánh hồi quy giữa hai tuần deploy với tốc độ tìm vài mili giây.</td></tr>
      <tr><td>Bậc 3 (Lạnh / Lưu đối tượng)</td><td>Cloudflare R2 (<code>logs/%Y/%m/%d/</code>, NDJSON nén gzip theo ngày)</td><td>14–90 ngày</td><td>~6,6 GB/tháng (~19,8 GB cho 90 ngày thô-đã-nén; ~1,1 GB sau cắt lượng nạp)</td><td>Lưu kiểm toán học kỳ và đối soát tranh chấp đặt phòng gần như miễn phí, tận dụng zero egress của R2 để tải cả một ngày về grep mà không tốn phí băng thông ra.</td></tr>
      <tr><td>Bậc 4 (Xoá có chủ đích)</td><td>Quy tắc vòng đời R2 &amp; bộ gom nén Loki tự động xoá</td><td>&gt; 90 ngày</td><td>0 GB</td><td>Sau một học kỳ (90 ngày), log vận hành LabFlow không còn giá trị gỡ lỗi hay nghĩa vụ pháp lý nên xoá chủ động để không tích tụ chi phí và rủi ro tồn đọng dữ liệu nhạy cảm.</td></tr>
    </tbody>
  </table>
  <p><strong>Kết quả chạy kiểm chứng trọn bộ 6 script lời giải:</strong></p>
  <div class="out">Bloat factor     : 1.63x
Worst-case 5 services: 200 MB hard ceiling
CONFIG AUDIT         : PASS (5/5 services bounded, daemon.json=OK)
After rm (unlink) on open fd  | pathExists=false (du sees 0 B) | inodeSize=102400 B | nlink=0 (df &amp; lsof +L1 still see 100 KB!)
SHIPPER AUDIT         : PASS
CARDINALITY AUDIT       : PASS (20 active streams)
           -&gt; streamsScanned=1, bytesScanned=498 B, matches=2 (-99.3% bytes scanned)
gzip -6         : 2.10 MB -&gt; 14.2x smaller
zstd (default)  : 2.01 MB -&gt; 14.8x smaller
Ingested lines             : 5,650 / 100,000 (-94.3% volume)
Retention plan  : exists=true, fourTiers=true, noTodo=true
RETENTION AUDIT : PASS</div>
  <p><strong>Vì sao mỗi quyết định thiết kế đều quan trọng:</strong></p>
  <ul>
    <li><strong>Chọn <code>20m × 2</code> (40 MB/container) khi đã có Vector:</strong> log tại chỗ chỉ cần sống sót qua vài phút lúc trình thu khởi động lại, giải phóng ổ đĩa VPS 6 GB cho PostgreSQL trong khi Loki + R2 gánh lịch sử nhiều ngày đến nhiều tháng ở dạng đã nén.</li>
    <li><strong>Ghi tệp tạm rồi <code>renameSync</code> cho <code>checkpoint.json</code>:</strong> ghi đè trực tiếp có nguy cơ để lại tệp JSON 0 byte nếu máy tắt nguồn giữa chừng, kéo theo cơn bão gửi trùng toàn bộ file; <code>renameSync</code> tráo mục thư mục một cách nguyên tử trên hệ thống tệp POSIX.</li>
    <li><strong>Giữ <code>msg</code>, <code>route</code> và <code>userId</code> ngoài danh sách nhãn Loki:</strong> không tốn một luồng chỉ mục nào lúc nạp, trong khi <code>| json</code> vẫn trả lời nhanh câu hỏi theo route hay độ trễ trên đúng luồng của một container đã ghim.</li>
  </ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Xử lý trường hợp file log bị xoay vòng ngay lúc shipper tắt (theo dõi inode):</strong> Hãy để ý một ca biên tinh tế trong <code>03-shipper-sim.mjs</code>: nếu Docker kịp xoay vòng <code>labflow_backend-json.log</code> trong lúc Vector đang tắt, tệp mới sẽ bắt đầu từ byte 0 — <em>nhỏ hơn</em> offset cũ đã lưu! Hãy mở rộng <code>loadCheckpoint</code>/<code>saveCheckpoint</code> để lưu <code>{ inode: stat.ino, offset }</code> cho từng container và đặt lại <code>startOffset = 0</code> hễ <code>stat.ino !== saved.inode || buf.length &lt; saved.offset</code>. <em>Đạt khi:</em> bạn mô phỏng xoay vòng file lúc shipper tắt và chứng minh khi bật lại nó đọc file mới từ byte 0 thay vì đứng im mãi mãi.</li>
  <li><strong>Lấy mẫu 1% mã 200 nhất quán theo băm <code>userId</code>:</strong> Thay vì giữ dòng thứ 100 một cách rời rạc (làm đứt mạch phiên làm việc của một user), hãy băm <code>userId</code> (ví dụ dùng <code>node:crypto</code> SHA-256 lấy 2 byte đầu <code>% 100 === 0</code>) để 1% người dùng có <em>trọn vẹn</em> mọi request 200 OK được ghi liền mạch mà vẫn cắt 99% tổng lượng 200. <em>Đạt khi:</em> chạy trên 10.000 user mô phỏng và xác nhận tổng lượng 200 giữ lại xấp xỉ 1,0% nhưng mỗi user được chọn đều đủ 100% dòng.</li>
  <li><strong>Thêm bộ lọc loại trừ (<code>!=</code>) và tốc độ <code>rate()</code> vào <code>05-logql-lab.mjs</code>:</strong> Mở rộng <code>runLogQL()</code> để hỗ trợ <code>!= &quot;/health&quot;</code> và tính tốc độ lỗi mỗi phút (<code>rate({container=&quot;labflow_backend&quot;, level=&quot;error&quot;}[1m])</code>) từ dấu thời gian trong dữ liệu mẫu. <em>Đạt khi:</em> <code>{container=&quot;labflow_backend&quot;} != &quot;/health&quot;</code> loại sạch hai dòng probe sức khoẻ và in ra đúng tốc độ lỗi/phút.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Bất kỳ kỹ sư backend Node.js/Docker nào đi làm thật (dù đang OJT ở FPT Software hay tự vận hành VPS cá nhân) sớm muộn cũng gặp cảnh một máy chủ đột ngột chết vì log Docker ăn sạch ổ gốc, hoặc một câu truy vấn Grafana Loki làm treo cả cụm vì quét qua 200 dịch vụ. Biết cách đặt trần xoay vòng <code>json-file</code>, đẩy log rời khỏi máy bằng Vector mà không tạo điểm mù, giữ lực lượng nhãn Loki gọn nhẹ và cắt lượng nạp biến bạn từ người chỉ biết gõ <code>docker logs | grep</code> thành kỹ sư làm chủ được độ tin cậy trên production.</p>
<div class="note-ct">Trên <code>cuongthai.com</code>, toàn bộ chương này xuất phát từ vận hành thật: VPS từng hết sạch đĩa ngày <strong>18/08/2026</strong> (<code>no space left on device</code>), bảy dịch vụ Docker ban đầu không hề có khối <code>logging:</code> nào mà chỉ trông vào một cron GitHub Actions Chủ nhật chạy <code>truncate -s 0 &gt; 200MB</code>, và tệp <code>LOG_PIPELINE.md</code> từng nâng <code>msg</code> lên làm nhãn Loki (325 thông điệp khác nhau đẩy 28 luồng lên thành 9.100 luồng!). Sửa bốn điểm đó — cộng với việc đẩy NDJSON nén gzip hằng ngày lên Cloudflare R2 (vốn đã dùng cho media, miễn phí băng thông ra) — chính là bản thiết kế production thật.</div>
<ul>
  <li><strong>Câu 1: Vì sao chạy <code>rm /var/lib/docker/containers/.../-json.log</code> lại nguy hiểm khi ổ đĩa VPS chạm 100%, và nên làm gì thay vào đó?</strong><br><em>Trả lời mẫu:</em> Docker daemon vẫn đang giữ file descriptor mở trỏ tới file log đó, nên <code>rm</code> chỉ gỡ tên khỏi thư mục mà không trả lại khối đĩa nào — <code>df</code> vẫn báo 100% đầy trong khi <code>du</code> không còn thấy file (kiểm tra bằng <code>lsof +L1 | grep deleted</code>). Để chữa cháy tức thì, dùng <code>truncate -s 0</code> để giữ nguyên fd và trả chỗ đĩa ngay; để chữa tận gốc, cấu hình <code>max-size</code>, <code>max-file</code>, <code>compress</code> rồi tạo lại container bằng <code>docker compose up -d</code>.</li>
  <li><strong>Câu 2: Vì sao dịch vụ Node.js nên ghi log ra <code>stdout</code> để trình thu đọc đuổi từ file như Vector, thay vì gọi HTTP POST bắn thẳng log lên Loki từ bên trong Express?</strong><br><em>Trả lời mẫu:</em> Đọc đuổi từ file (Kiến trúc A) đặt bộ đệm lên ổ đĩa do hệ điều hành quản lý (hàng chục GB) và tách biệt lỗi kho log khỏi ứng dụng. Đẩy qua HTTP từ trong Node (Kiến trúc B) đặt hàng đợi thử lại ngay trong heap V8 — khi Loki chậm, nghẽn ngược biến một sự cố log thành cú sập OOM của API.</li>
  <li><strong>Câu 3: Đồng nghiệp muốn thêm <code>route</code> và <code>userId</code> làm nhãn Loki để lọc trên Grafana cho nhanh. Bạn phản biện thế nào?</strong><br><em>Trả lời mẫu:</em> Loki tạo một luồng hoạt động và mục chỉ mục riêng cho mỗi tổ hợp giá trị nhãn. Nhân container × level × route × userId sẽ đẩy số luồng vượt xa trần khuyến nghị ~10.000 lên hàng triệu chunk tí hon, làm chậm truy vấn và đánh sập ingester. Chỉ giữ các khoá có chặn, lực lượng nhỏ (<code>container</code>, <code>level</code>, <code>env</code>) làm nhãn, còn <code>route</code> và <code>userId</code> để trong thân JSON rồi trích lúc truy vấn bằng <code>| json</code> sau khi đã ghim <code>container</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Docker <code>json-file</code> envelope (Phong bì log Docker)</span><span class="v">Đối tượng JSON ngoài <code>{log, stream, time}</code> mà Docker bọc quanh mỗi dòng stdout/stderr, thoát mọi dấu ngoặc kép và làm phình kích thước ~1,63×.</span></div>
  <div class="kv"><span class="k">Log rotation (Xoay vòng log: <code>max-size</code> / <code>max-file</code>)</span><span class="v">Trần đĩa cứng liên tục do Docker daemon ép ngay lúc ghi, giữ lại <em>N</em> file mới nhất (có nén gzip) thay vì xoá sạch lịch sử.</span></div>
  <div class="kv"><span class="k">Tail-file shipper (Trình thu đọc đuổi — Kiến trúc A)</span><span class="v">Tiến trình ngoài như Vector hay Promtail đọc file log container từ đĩa kèm checkpoint vị trí byte để bảo vệ heap ứng dụng.</span></div>
  <div class="kv"><span class="k">At-least-once delivery (Giao ít-nhất-một-lần)</span><span class="v">Cam kết của mọi trình thu log thật: sập trước khi lưu checkpoint sẽ gửi lại lô cũ lúc khởi động lại (không mất dòng, đôi khi trùng).</span></div>
  <div class="kv"><span class="k">Stream cardinality (Lực lượng nhãn / số luồng)</span><span class="v">Số tổ hợp giá trị nhãn duy nhất trong Loki; các trường lực lượng cao (<code>msg</code>, <code>route</code>, <code>userId</code>) phải nằm trong thân JSON, tuyệt đối không làm nhãn.</span></div>
  <div class="kv"><span class="k">LogQL selector &amp; <code>| json</code> (Bộ chọn luồng &amp; bóc JSON)</span><span class="v">Chọn luồng theo nhãn trước (luôn ghim <code>container</code> hoặc <code>job</code>), rồi mới lọc chữ thô (<code>|=</code>) hay trích trường JSON chưa đánh chỉ mục.</span></div>
  <div class="kv"><span class="k">Tiered retention &amp; ingestion volume (Lưu phân bậc &amp; lượng nạp)</span><span class="v">Khớp bậc lưu trữ theo tần suất đọc (Docker theo giờ → Loki theo ngày → R2 theo tháng → xoá) và cắt lượng nạp tính tiền nhờ bỏ nhiễu và lấy mẫu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phong bì <code>json-file</code> của Docker thoát mọi dấu ngoặc kép và làm phình dòng JSON ~1,63× (làm đầy đĩa VPS 6 GB trong 1,18 ngày ở 50 rps × 5 dòng); luôn cảnh báo theo trường <code>level</code> của bạn, không bao giờ theo <code>stream == &quot;stderr&quot;</code>.</li>
  <li>Thay cron <code>truncate -s 0</code> hằng tuần bằng trần cứng liên tục <code>max-size</code> + <code>max-file</code> + <code>compress</code> trong cả <code>docker-compose.yml</code> lẫn <code>daemon.json</code>, tạo lại container và kiểm <code>LogConfig</code>, và tuyệt đối không <code>rm</code> file log đang mở.</li>
  <li>Dùng Kiến trúc A (trình thu tail-file như Vector) thu <em>toàn bộ</em> container, dùng <code>parse_json</code> an toàn (không có <code>!</code>) kèm checkpoint vị trí byte nguyên tử, và thiết kế truy vấn chịu được bản trùng ít-nhất-một-lần.</li>
  <li>Giữ nhãn Loki nhỏ và có chặn (<code>container</code>, <code>level</code> → 20 luồng), luôn ghim <code>container</code> đầu tiên trong mọi câu LogQL (giảm 99,3% byte quét), và trích <code>route</code>/<code>ms</code> lúc truy vấn bằng <code>| json</code>.</li>
  <li>Log JSON nén ~14,2× bằng <code>gzip</code> (14,8× bằng <code>zstd</code>), nhưng hoá đơn đám mây nằm ở lượng nạp: tắt <code>debug</code>, bỏ probe <code>/health</code> thành công, giữ 100% lỗi, lấy mẫu 1% mã 200 (-94,3% lượng nạp, 5.650 so với 100.000 dòng) và lưu lạnh lên Cloudflare R2 kèm bậc xoá có chủ đích.</li>
</ul>

<a class="link-card" href="https://docs.docker.com/engine/logging/drivers/json-file/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Docker — Trình ghi log json-file</span><span class="lc-sub">Đặc tả chính thức về định dạng phong bì JSON, các tuỳ chọn max-size, max-file, compress và cấu hình mặc định trong daemon.json.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/loki/latest/query/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Grafana Loki — Ngôn ngữ truy vấn LogQL</span><span class="lc-sub">Hướng dẫn đầy đủ về bộ chọn luồng, bộ lọc dòng (|=), trích JSON (| json), unwrap, rate() và quy tắc chọn nhãn tránh nổ cardinality.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/zlib.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗜️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Module nén node:zlib</span><span class="lc-sub">Tài liệu chính thức cho gzipSync và zstdCompressSync dùng để đo tỷ lệ nén log có cấu trúc ở Nhiệm vụ 6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Sổ tay SRE của Google — Giám sát hệ thống phân tán</span><span class="lc-sub">Vì sao cảnh báo phải gắn với lỗi thật cần xử lý (không phải tiếng ồn stderr) và khi nào nên dùng chỉ số thay cho quét log.</span></span>
</a>
<a class="link-card" href="/courses/docker/learn?lessonSlug=dk-11-3-log" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Khoá Docker — Bài 11.3: Log, xoay log, và cái đĩa đầy</span><span class="lc-sub">Đào sâu đường dẫn file log container, cấu hình daemon.json và cách xử lý sự cố đầy đĩa thật trên VPS.</span></span>
</a>
<a class="link-card" href="/courses/object-storage/learn?lessonSlug=os-2-1-egress" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Khoá Object Storage — Bài 2.1: Zero egress — giá của Cloudflare R2</span><span class="lc-sub">Giải thích vì sao lưu lạnh NDJSON nén gzip theo ngày trên R2 giúp tải nguyên một ngày log về điều tra gần như miễn phí.</span></span>
</a>
</div>
`,
};
