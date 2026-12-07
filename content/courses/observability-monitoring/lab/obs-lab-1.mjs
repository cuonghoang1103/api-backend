/**
 * observability-monitoring — 🧪 Lab 1 — Structuring, hardening, benchmarking, and protecting LabFlow's logs / 🧪 Lab 1 — Cấu trúc hoá, bịt rò rỉ, đo chi phí và chống nghẽn log cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Structuring, hardening, benchmarking, and protecting LabFlow's logs|||🧪 Lab 1 — Cấu trúc hoá, bịt rò rỉ, đo chi phí và chống nghẽn log cho LabFlow",
  slug: "obs-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 1 trên mã nguồn LabFlow đang hỏng: chẩn đoán rò rỉ PII/bí mật, tự viết logger JSON hai chế độ có fastTs(), sửa mức log theo phép thử 3 giờ sáng, đo chi phí CPU, tái hiện nghẽn ống stdout và dựng lớp chặn tràn bộ đệm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab · Structured logs and what they cost</span>
<h2>Structuring, hardening, benchmarking, and protecting LabFlow&#39;s logs</h2>
<p class="lead">Fix a broken Node.js logging setup for LabFlow before sprint review: stop password and JWT leaks, cut unbounded log lines by 46×, reclassify noisy 4xx errors, benchmark timestamp cost, and protect the process from a stalled stdout pipe.</p>

<h3>🎬 Scenario</h3>
<p>Monday morning, two hours before your SWP391 sprint review for <strong>LabFlow</strong> (the lab-room booking and equipment lending backend, running Express + Node.js on a single VPS just like <code>cuongthai.com</code>). Your team lead drops an urgent ticket in chat after inspecting the staging container:</p>
<ol>
  <li><strong>Unqueryable prose logs:</strong> staging is printing free-form <code>console.log</code> sentences — nobody can filter bookings slower than 500 ms or group failures by event type without brittle regular expressions.</li>
  <li><strong>Secrets, PII, and 18 KB lines in stdout:</strong> a teammate added quick debug prints that dump <code>req.body</code> (plaintext passwords), <code>req.headers</code> (Bearer JWTs), full ORM <code>user</code> records (emails and phone numbers), <code>err.config</code> (database URL and API keys), and an 80-item <code>items</code> array on every booking.</li>
  <li><strong>Noisy red error charts:</strong> routine 400 validation errors, 401 wrong passwords, and 404 unknown rooms are all logged at <code>error</code>, burying real 503 database timeouts in noise.</li>
  <li><strong>Silent RAM climb and missing crash logs:</strong> when the log shipper lagged on staging, LabFlow threw zero errors yet its RSS jumped by tens of megabytes — and when the container exited via <code>process.exit(0)</code>, the final fatal log line never reached disk.</li>
</ol>
<p>Think of structured logging like a <strong>printed security-desk logbook with fixed columns</strong> (timestamp, severity, event name, user ID, numeric duration) instead of free-form diary notes. And think of <code>stdout</code> over a pipe like a <strong>conveyor belt handing logbooks to a clerk in the next room</strong>: if the clerk falls behind and you keep throwing logbooks onto the belt without checking the full-belt warning light (<code>writableNeedDrain</code>), the pile stacks up inside <em>your</em> room (your Node.js heap) until the floor collapses.</p>
<div class="callout danger">
  <p><strong>Security angle — what an attacker does with leaky logs:</strong> a log store almost always has a wider reader list and longer retention than your database. If an attacker compromises a read-only log viewer account or an exported log archive containing <code>req.body.password</code> or <code>Authorization: Bearer eyJ...</code>, they can replay active sessions or crack passwords immediately without ever touching PostgreSQL. That is why the correct response to a leaked token in logs is to <strong>rotate the token</strong>, never merely delete the log line.</p>
</div>
<p><strong>Estimated time:</strong> 60–90 minutes. This lab drills all five lessons of Chapter 1: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">1.1 Console to JSON</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2 What belongs in a log line</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3 Log levels</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">1.4 Real cost of a log line</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5 stdout is a pipe</a>. Docker log rotation and collectors come next in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">Chapter 2</a>, automatic request IDs in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Chapter 3</a>, and Sentry scrubbing in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Chapter 7</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Audit broken logs</span><span class="lz-d">Run the failing LabFlow handlers and count all 28 Chapter 1 violations automatically.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Build 2-mode logger</span><span class="lz-d">Emit NDJSON in prod and readable text in dev with identical fields, 4 strict levels, and <code>isDebug</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Harden routes</span><span class="lz-d">Strip secrets/PII, bound arrays to counts, apply the 3 AM test, and pass the audit with 0 violations.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Benchmark CPU cost</span><span class="lz-d">Prove <code>toISOString()</code> dominates JSON cost, build <code>fastTs()</code>, and test guarded vs unguarded <code>debug</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Measure pipe backpressure</span><span class="lz-d">Compare <code>/dev/null</code>, file, and pipe; watch RAM and <code>writableLength</code> climb under a slow reader.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Cap buffer &amp; drain</span><span class="lz-d">Add Layer 3 drop-count-report protection and verify graceful drain vs <code>process.exit(0)</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can diagnose and fix a leaky, noisy backend logging setup using an explicit field allow-list and the four-level contract.</li>
  <li>I can write a zero-dependency two-mode Node.js structured logger matching <code>cuongthai.com</code>&#39;s <code>src/utils/logger.ts</code> pattern (NDJSON in production, identical fields in development).</li>
  <li>I can benchmark serialization cost with <code>process.hrtime.bigint()</code>, optimize timestamps with <code>fastTs()</code>, and convert nanoseconds per line into CPU% at target traffic.</li>
  <li>I can reproduce <code>stdout</code> pipe backpressure locally, cap queued bytes with a drop-and-report guard that preserves <code>error</code> lines, and avoid losing final crash logs on exit.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li><code>audit-logs.mjs</code> reports <code>AUDIT RESULT : PASS (0 violations)</code> on your fixed production output, with max line size under 512 bytes and exactly 1 <code>error</code> line (the real 503 database timeout).</li>
    <li><code>02-query-logs.mjs</code> filters by <code>userId</code>, averages numeric <code>ms &gt; 500</code>, and groups cleanly by stable <code>msg</code> without regex.</li>
    <li>Your benchmark shows <code>fastTs()</code> beating <code>new Date().toISOString()</code> and guarded <code>if (logger.isDebug)</code> beating unguarded <code>logger.debug()</code> in production by orders of magnitude.</li>
    <li>Your backpressure run proves Layer 3 caps <code>writableLength</code> near 2 MB, preserves all <code>error</code> lines, emits a <code>warn</code> drop notice, and natural drain delivers 100% of lines including <code>FATAL_CRASH_MARKER</code>.</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<p>Package these artifacts in your lab folder when submitting or self-grading so every criterion in the rubric has verifiable evidence:</p>
<ul>
  <li><code>chan-doan.md</code> — your Task 1 incident diagnosis (the broken audit summary, why 8 requests emitted 15 lines, and all 6 anti-pattern groups mapped to exact lines in <code>labflow-routes.mjs</code>).</li>
  <li><code>logger.mjs</code> — your completed two-mode structured logger (<code>log()</code> + 4 strict levels throwing <code>RangeError</code>, <code>isDebug</code>, <code>fastTs()</code>, Layer 3 buffer cap).</li>
  <li><code>labflow-routes.mjs</code> — your hardened routes passing <code>audit-logs.mjs</code> with 0 violations and matching the required query fields.</li>
  <li><code>04-bench-logger.mjs</code> — your completed 3-part benchmark script (serialization + <code>fastTs()</code>, 500 rps CPU table, guarded vs unguarded <code>debug</code>).</li>
  <li><strong>Four captured terminal outputs</strong> (saved <code>.txt</code> files or screenshots): (1) <code>audit-logs.mjs</code> PASS + <code>02-query-logs.mjs</code> + invalid-level <code>RangeError</code> check + Sentry 5xx gate check, (2) <code>04-bench-logger.mjs</code>, (3) <code>05-dest-bench.mjs</code> + <code>05-pipe-flood.mjs</code>, and (4) <code>06-exit-vs-drain.mjs</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ (macOS, Linux, or Windows — zero npm packages and zero network ports required). Everything uses built-in Node modules (<code>node:fs</code>, <code>node:child_process</code>, <code>node:readline</code>, <code>node:os</code>, <code>node:path</code>). All outputs shown in this lab were measured on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>) — absolute timings and RSS values on your machine will differ, so check the ratios and invariants noted in each task.</p>
<p>The starter directory <code>chay/obs-lab-1/khoi-dau/</code> (the 📦 block below creates it):</p>
<pre><code class="language-text">chay/obs-lab-1/khoi-dau/
├── logger.mjs            # TODO: 2-mode JSON logger, 4 levels, fastTs(), Layer 3 guard
├── labflow-routes.mjs    # BROKEN: 6 Chapter 1 anti-patterns to diagnose and fix
├── 01-run-routes.mjs     # Replays 8 realistic LabFlow requests
├── 02-query-logs.mjs     # Queries NDJSON stream without regex (Task 2 verifier)
├── audit-logs.mjs        # Automated checker for all 6 Chapter 1 log rules
├── 04-bench-logger.mjs   # TODO: add fastTs(), 500 rps CPU budget, debug guard bench
├── 05-dest-bench.mjs     # Benchmarks /dev/null vs FILE vs PIPE (Task 5)
├── slow-reader.mjs       # Pure Node.js slow log-shipper simulator (cross-platform)
├── 05-pipe-flood.mjs     # Single-run raw flood (--single, Task 5) + built-in 3-case A/B/C orchestrator (Task 6)
└── 06-exit-vs-drain.mjs  # Proves process.exit(0) loses final logs vs natural drain</code></pre>


<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-obs-1/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete obs-lab-1 starter kit (10 starter files)
mkdir -p lab-obs-1 &amp;&amp; cd lab-obs-1
mkdir -p chay/obs-lab-1/khoi-dau

cat &gt; chay/obs-lab-1/khoi-dau/01-run-routes.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/01-run-routes.mjs
// Chạy mô phỏng 8 lượt request thật vào LabFlow để kiểm tra dòng log phát ra.
import { createLogger } from './logger.mjs';
import { createRoutes } from './labflow-routes.mjs';

const env = process.argv.includes('--dev') ? 'development' : 'production';
const logger = createLogger({ env });
const routes = createRoutes(logger);

const makeItems = (n) =&gt;
  Array.from({ length: n }, (_, i) =&gt; ({
    equipmentId: &#96;eq_&#36;{i + 1}&#96;,
    name: &#96;Sensor Kit #&#36;{i + 1}&#96;,
    serial: &#96;SN-2026-&#36;{String(i + 1).padStart(4, '0')}&#96;,
  }));

const userA = {
  id: 'u_102',
  email: 'cuong.se@fpt.edu.vn',
  phone: '0901234567',
  role: 'student',
};

const userB = {
  id: 'u_205',
  email: 'an.se@fpt.edu.vn',
  phone: '0909876543',
  role: 'lecturer',
};

const authHeaders = {
  authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.labflow_secret_payload.sig',
  'x-token-id': 'jti_9a2f',
};

// 1. Đăng nhập thành công
routes.login({
  body: { email: userA.email, password: 'LabFlow@2026!' },
  user: userA,
  simulatedMs: 38,
});

// 2. Đăng nhập sai mật khẩu (401)
routes.login({
  body: { email: userA.email, password: 'wrong-password-123' },
  user: userA,
  simulatedMs: 24,
});

// 3. Tạo lịch mượn 80 thiết bị (nhanh)
routes.createBooking({
  bookingId: 'bk_501',
  user: userA,
  headers: authHeaders,
  body: { roomId: 'lab_301', items: makeItems(80) },
  simulatedMs: 145,
});

// 4. Tạo lịch mượn chậm (842 ms &gt; 500 ms)
routes.createBooking({
  bookingId: 'bk_502',
  user: userB,
  headers: authHeaders,
  body: { roomId: 'lab_402', items: makeItems(12) },
  simulatedMs: 842,
});

// 5. Thiếu roomId (400 validation)
routes.createBooking({
  bookingId: 'bk_503',
  user: userA,
  headers: authHeaders,
  body: { items: makeItems(2) },
  simulatedMs: 6,
});

// 6. Tra phòng không tồn tại (404)
routes.getRoom({
  params: { id: 'lab_999' },
  user: userA,
  roomNotFound: true,
  simulatedMs: 9,
});

// 7. Redis lỗi nhẹ, rơi về PostgreSQL vẫn trả 200 (warn)
routes.getRoom({
  params: { id: 'lab_301' },
  user: userB,
  cacheMissFallback: true,
  simulatedMs: 615,
});

// 8. Database timeout thật (503 -&gt; error)
routes.getRoom({
  params: { id: 'lab_301' },
  user: userA,
  dbTimeout: true,
  simulatedMs: 3005,
});
EOF

cat &gt; chay/obs-lab-1/khoi-dau/02-query-logs.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/02-query-logs.mjs
// Bộ truy vấn NDJSON không dùng regex — dùng để kiểm chứng logger của bạn sau Nhiệm vụ 2 &amp; 3.
import fs from 'node:fs';

const input = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : fs.readFileSync(0, 'utf8');

const events = input
  .split('&#92;n')
  .filter((l) =&gt; l.trim().length &gt; 0)
  .map((l) =&gt; JSON.parse(l));

const byUser = events.filter((e) =&gt; e.userId === 'u_102');
console.log(&#96;Q1. Events for userId="u_102" (&#36;{byUser.length}):&#96;);
for (const e of byUser) {
  console.log(&#96;  [&#36;{e.level}] &#36;{e.msg} (status=&#36;{e.statusCode}, ms=&#36;{e.ms})&#96;);
}

const slow = events.filter((e) =&gt; typeof e.ms === 'number' &amp;&amp; e.ms &gt; 500);
const avgSlowMs = slow.length ? Math.round(slow.reduce((sum, e) =&gt; sum + e.ms, 0) / slow.length) : 0;
console.log(&#96;Q2. Events with ms &gt; 500 (&#36;{slow.length}, avg=&#36;{avgSlowMs} ms):&#96;);
for (const e of slow) {
  console.log(&#96;  [&#36;{e.level}] &#36;{e.msg} (room=&#36;{e.roomId ?? '-'}, ms=&#36;{e.ms})&#96;);
}

const counts = new Map();
for (const e of events) {
  counts.set(e.msg, (counts.get(e.msg) ?? 0) + 1);
}
console.log('Q3. Event counts grouped by stable msg:');
for (const [msg, n] of counts) {
  console.log(&#96;  &#36;{msg.padEnd(28)}: &#36;{n}&#96;);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/04-bench-logger.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/04-bench-logger.mjs
// Khung đo chi phí tuần tự hoá log (Bài 1.4) + kiểm chứng bẫy debug không chắn (Bài 1.3).
// TODO (Nhiệm vụ 4):
// 1. Export fastTs() từ ./logger.mjs rồi import { createLogger, fastTs } from './logger.mjs'.
// 2. Thêm phép đo thứ 5: "JSON + fastTs()" và tính % tiết kiệm so với toISOString().
// 3. In bảng ngân sách CPU ở 500 rps cho 1, 5, 20, 100 dòng/request.
// 4. Dựng prodLogger = createLogger({ env: 'production' }) và đo 5.000 lượt
//    logger.debug() KHÔNG chắn vs CÓ chắn if (prodLogger.isDebug) với bigCatalog bên dưới.

// TODO: sau khi viết xong fastTs() trong logger.mjs, mở comment dòng sau:
// import { createLogger, fastTs } from './logger.mjs';

const N = 200_000;
const ctx = { userId: 'u_102', route: '/api/v1/bookings', roomId: 'lab_301', ms: 42, ok: true };

// Cùng mảng danh mục 120 thiết bị như BIG_CATALOG trong labflow-routes.mjs (dùng cho Phần 3)
const bigCatalog = Array.from({ length: 120 }, (_, i) =&gt; ({
  sku: &#96;EQ-&#36;{1000 + i}&#96;,
  name: &#96;Oscilloscope Unit #&#36;{i + 1}&#96;,
  notes: 'x'.repeat(80),
}));

function bench(label, iterations, fn) {
  fn(); // làm nóng JIT
  const t0 = process.hrtime.bigint();
  let sink = '';
  for (let i = 0; i &lt; iterations; i++) {
    const r = fn();
    if (typeof r === 'string') sink = r;
  }
  const elapsedNs = Number(process.hrtime.bigint() - t0);
  const nsPerOp = Math.round(elapsedNs / iterations);
  const totalMs = (elapsedNs / 1e6).toFixed(1);
  if (sink === '__impossible__') console.log(sink);
  console.log(
    &#96;&#36;{label.padEnd(34)} &#36;{String(nsPerOp).padStart(6)} ns/op   &#36;{String(totalMs).padStart(6)} ms for &#36;{iterations}&#96;
  );
  return nsPerOp;
}

console.log('=== 1. Serialization cost (N = 200,000) ===');
bench('plain string, no context', N, () =&gt; '[info] booking created');
bench('template + context', N, () =&gt; &#96;[info] booking created u=&#36;{ctx.userId} r=&#36;{ctx.route} ms=&#36;{ctx.ms}&#96;);
bench('JSON.stringify (static ts)', N, () =&gt;
  JSON.stringify({ ts: '2026-12-06T10:00:00.000Z', level: 'info', msg: 'booking created', ...ctx })
);
const nsIso = bench('JSON + new Date().toISOString()', N, () =&gt;
  JSON.stringify({ ts: new Date().toISOString(), level: 'info', msg: 'booking created', ...ctx })
);

// TODO (Phần 1): thêm phép đo bench('JSON + fastTs()', N, ...) để lấy nsFast

// TODO (Phần 2): in === 2. CPU budget at 500 rps (1 core = 1e9 ns/s) ===
// với [1, 5, 20, 100] dòng/req theo công thức (nsPerOp * linesPerSec) / 1e9 * 100

// TODO (Phần 3): in === 3. Trap check: unguarded vs guarded logger.debug() in production (N = 5,000) ===
// const prodLogger = createLogger({ env: 'production' });
// Dùng M = 5_000 và bigCatalog đã khai báo sẵn ở trên để đo 2 nhánh không chắn vs có chắn if (prodLogger.isDebug).
void nsIso;
void bigCatalog;
EOF

cat &gt; chay/obs-lab-1/khoi-dau/05-dest-bench.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/05-dest-bench.mjs
// Đo cùng 20.000 dòng JSON ra 3 đích đến: /dev/null, file thật, và pipe (Nhiệm vụ 5).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

if (process.argv.includes('--worker')) {
  const N = 20_000;
  const line =
    JSON.stringify({
      ts: '2026-12-06T10:00:00.000Z',
      level: 'info',
      msg: 'booking created',
      route: '/api/v1/bookings',
      userId: 'u_102',
      ms: 42,
    }) + '&#92;n';

  const t0 = process.hrtime.bigint();
  for (let i = 0; i &lt; N; i++) {
    process.stdout.write(line);
  }
  const queuedAfterLoop = process.stdout.writableLength;

  process.stdout.write('', () =&gt; {
    const ns = Number(process.hrtime.bigint() - t0);
    const ms = (ns / 1e6).toFixed(1);
    const nsPerLine = Math.round(ns / N);
    const linesPerSec = Math.round((N * 1e9) / ns);
    process.stderr.write(
      &#96;&#36;{ms.padStart(5)} ms | &#36;{String(nsPerLine).padStart(5)} ns/line | &#36;{linesPerSec.toLocaleString('en-US').padStart(9)} lines/s | queuedAfterLoop=&#36;{queuedAfterLoop} B&#92;n&#96;
    );
  });
} else {
  const self = new URL(import.meta.url).pathname;
  const tmpFile = path.join(os.tmpdir(), &#96;obs-lab-1-dest-&#36;{process.pid}.log&#96;);

  const nullPath = process.platform === 'win32' ? 'NUL' : '/dev/null';
  const fdNull = fs.openSync(nullPath, 'w');
  const rNull = spawnSync(process.execPath, [self, '--worker'], { stdio: ['ignore', fdNull, 'pipe'] });
  fs.closeSync(fdNull);

  const fdFile = fs.openSync(tmpFile, 'w');
  const rFile = spawnSync(process.execPath, [self, '--worker'], { stdio: ['ignore', fdFile, 'pipe'] });
  fs.closeSync(fdFile);
  fs.rmSync(tmpFile, { force: true });

  const rPipe = spawnSync(process.execPath, [self, '--worker'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 32 * 1024 * 1024,
  });
  const pipeLines = rPipe.stdout.toString('utf8').split('&#92;n').filter(Boolean).length;

  console.log('Destination benchmark (20,000 JSON lines, flushed):');
  console.log(&#96;/dev/null : &#36;{rNull.stderr.toString().trim()}&#96;);
  console.log(&#96;FILE      : &#36;{rFile.stderr.toString().trim()}&#96;);
  console.log(&#96;PIPE      : &#36;{rPipe.stderr.toString().trim()} (received=&#36;{pipeLines})&#96;);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
// Hai chế độ chạy:
// 1) Nhiệm vụ 5 (xả đơn 120.000 dòng để nối ống sang slow-reader.mjs):
//      node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs --single | node chay/obs-lab-1/khoi-dau/slow-reader.mjs 1000 10
// 2) Nhiệm vụ 6 (bộ điều phối có sẵn so 3 kịch bản A/B/C trên 250.000 dòng):
//      node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
import { spawn } from 'node:child_process';
import { createLogger } from './logger.mjs';

const SINGLE_TOTAL = 120_000;
const COMPARE_TOTAL = 250_000;

const rawLine =
  JSON.stringify({
    ts: '2026-12-06T10:00:00.000Z',
    level: 'info',
    msg: 'booking created',
    route: '/api/v1/bookings',
    userId: 'u_102',
    roomId: 'lab_301',
    ms: 42,
  }) + '&#92;n';

const rssMb = () =&gt; (process.memoryUsage().rss / 1048576).toFixed(1);

if (process.argv.includes('--single')) {
  // Chế độ Nhiệm vụ 5: ghi trần 120.000 dòng ra stdout để nối pipe sang slow-reader.mjs
  const rssBefore = rssMb();
  for (let i = 0; i &lt; SINGLE_TOTAL; i++) {
    process.stdout.write(rawLine);
  }
  const rssAfter = rssMb();
  process.stderr.write(
    &#96;[flood] lines=&#36;{SINGLE_TOTAL} | RSS &#36;{rssBefore} MB -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} bytes | writableNeedDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
  );
} else if (process.argv.includes('--worker')) {
  const mode = process.argv.includes('--guarded') ? 'guarded' : 'raw';
  const rssBefore = rssMb();

  if (mode === 'raw') {
    for (let i = 0; i &lt; COMPARE_TOTAL; i++) {
      process.stdout.write(rawLine);
    }
    const rssAfter = rssMb();
    process.stderr.write(
      &#96;mode=raw     | lines=&#36;{COMPARE_TOTAL} | RSS &#36;{rssBefore} -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} B | needDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
    );
  } else {
    // TODO (Nhiệm vụ 6): sau khi cài xong Lớp phòng thủ 3 trong logger.mjs:
    // 1. Tạo logger với maxBufferedBytes: 2 * 1024 * 1024 (env: 'production').
    // 2. Trong vòng lặp i = 0 .. COMPARE_TOTAL - 1:
    //    - Cứ mỗi 80.000 dòng (i &gt; 0 &amp;&amp; i % 80_000 === 0 -&gt; 3 dòng tại 80.000, 160.000, 240.000),
    //      gọi logger.error('database query failed', { roomId: 'lab_301', statusCode: 503, errorCode: 'ETIMEDOUT' }).
    //    - Các dòng còn lại gọi logger.info('booking created', { route: '/api/v1/bookings', userId: 'u_102', roomId: 'lab_301', ms: 42 }).
    // 3. Đọc totalDropped từ logger.getStats() và in thống kê ra stderr.
    const logger = createLogger({ env: 'production', maxBufferedBytes: 2 * 1024 * 1024 });
    for (let i = 0; i &lt; COMPARE_TOTAL; i++) {
      if (i &gt; 0 &amp;&amp; i % 80_000 === 0) {
        logger.error('database query failed', { roomId: 'lab_301', statusCode: 503, errorCode: 'ETIMEDOUT' });
      } else {
        logger.info('booking created', {
          route: '/api/v1/bookings',
          userId: 'u_102',
          roomId: 'lab_301',
          ms: 42,
        });
      }
    }
    const rssAfter = rssMb();
    const stats = logger.getStats();
    const totalDropped = stats.totalDropped ?? stats.dropped ?? 0;
    process.stderr.write(
      &#96;mode=guarded | attempted=&#36;{COMPARE_TOTAL} | dropped=&#36;{totalDropped} | RSS &#36;{rssBefore} -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} B | needDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
    );
  }
} else {
  // Bộ điều phối 3 kịch bản (Nhiệm vụ 6): tự spawn tiến trình con --worker qua pipe
  const self = new URL(import.meta.url).pathname;

  function runCase(label, workerArgs, slow) {
    return new Promise((resolve, reject) =&gt; {
      const child = spawn(process.execPath, [self, '--worker', ...workerArgs], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let errText = '';
      let linesReceived = 0;
      let errorLines = 0;
      let dropNotice = '';
      let leftover = '';

      child.stderr.on('data', (d) =&gt; (errText += d.toString()));

      const processChunk = (chunk) =&gt; {
        const text = leftover + chunk.toString('utf8');
        const parts = text.split('&#92;n');
        leftover = parts.pop() ?? '';
        for (const l of parts) {
          if (!l) continue;
          linesReceived++;
          if (l.includes('"level":"error"')) errorLines++;
          if (l.includes('logs dropped due to stdout backpressure')) dropNotice = l;
        }
      };

      if (!slow) {
        child.stdout.on('data', processChunk);
      } else {
        child.stdout.on('data', (chunk) =&gt; {
          processChunk(chunk);
          child.stdout.pause();
          setTimeout(() =&gt; child.stdout.resume(), 8);
        });
      }

      child.on('error', reject);
      child.on('close', () =&gt; {
        if (leftover.trim()) linesReceived++;
        console.log(&#96;--- &#36;{label} ---&#96;);
        console.log(&#96;  writer : &#36;{errText.trim()}&#96;);
        console.log(&#96;  reader : received=&#36;{linesReceived} lines (errorLines=&#36;{errorLines})&#96;);
        if (dropNotice) console.log(&#96;  notice : &#36;{dropNotice}&#96;);
        resolve();
      });
    });
  }

  await runCase('A. Raw stdout + FAST reader', [], false);
  await runCase('B. Raw stdout + SLOW reader (backpressure!)', [], true);
  await runCase('C. Guarded logger (2 MB cap) + SLOW reader', ['--guarded'], true);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs
// Chứng minh bẫy Bài 1.5 trên chính ./logger.mjs của bạn: process.exit(0) vs xả tự nhiên.
import { spawn } from 'node:child_process';
import { createLogger } from './logger.mjs';

const BURST = 10_000;

if (process.argv.includes('--worker')) {
  const hardExit = process.argv.includes('--hard-exit');
  const logger = createLogger({ env: 'production' });

  for (let i = 0; i &lt; BURST; i++) {
    logger.info('booking created', { seq: i, userId: 'u_102', roomId: 'lab_301', ms: 42 });
  }
  logger.error('FATAL_CRASH_MARKER', { reason: 'db_pool_exhausted', statusCode: 503 });

  if (hardExit) {
    process.exit(0);
  }
} else {
  const self = new URL(import.meta.url).pathname;

  function runExitTest(label, hardExit) {
    return new Promise((resolve, reject) =&gt; {
      const args = [self, '--worker', ...(hardExit ? ['--hard-exit'] : [])];
      const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });

      let lines = 0;
      let sawCrashMarker = false;
      let leftover = '';

      child.stdout.on('data', (chunk) =&gt; {
        const text = leftover + chunk.toString('utf8');
        const parts = text.split('&#92;n');
        leftover = parts.pop() ?? '';
        for (const l of parts) {
          if (!l) continue;
          lines++;
          if (l.includes('FATAL_CRASH_MARKER')) sawCrashMarker = true;
        }
        child.stdout.pause();
        setTimeout(() =&gt; child.stdout.resume(), 5);
      });

      child.on('error', reject);
      child.on('close', (code) =&gt; {
        if (leftover.trim()) {
          lines++;
          if (leftover.includes('FATAL_CRASH_MARKER')) sawCrashMarker = true;
        }
        const expected = BURST + 1;
        const lost = expected - lines;
        console.log(
          &#96;&#36;{label.padEnd(28)} | exit=&#36;{code} | received=&#36;{lines}/&#36;{expected} (lost=&#36;{lost}) | sawFatalLog=&#36;{sawCrashMarker}&#96;
        );
        resolve();
      });
    });
  }

  console.log('=== Graceful drain vs process.exit(0) over a pipe ===');
  await runExitTest('A. process.exit(0)', true);
  await runExitTest('B. natural event-loop drain', false);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/audit-logs.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/audit-logs.mjs
// Bộ kiểm tự động 6 quy tắc Chương 1 trên đầu ra log (đọc từ stdin hoặc tệp).
import fs from 'node:fs';

const input = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : fs.readFileSync(0, 'utf8');

const lines = input.split('&#92;n').filter((l) =&gt; l.trim().length &gt; 0);
const ALLOWED_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
const SECRET_RE = /("password"&#92;s*:|Bearer&#92;s+eyJ|eyJhbGci|@fpt&#92;.edu&#92;.vn|090&#92;d{7}|sk_live_|postgres:&#92;/&#92;/[^@&#92;s]+@)/i;
const INTERP_MSG_RE = /(u_&#92;d+|bk_&#92;d+|lab_&#92;d+|@fpt&#92;.edu&#92;.vn)/;
const ISO_UTC_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;d{2}:&#92;d{2}:&#92;d{2}&#92;.&#92;d{3}Z&#36;/;

const violations = {
  invalidJson: 0,
  badCoreFields: 0,
  interpolatedMsg: 0,
  secretOrPii: 0,
  unboundedLine: 0,
  client4xxAsError: 0,
  nonNumericMs: 0,
};

let maxBytes = 0;
let errorCount = 0;

for (const line of lines) {
  const bytes = Buffer.byteLength(line, 'utf8');
  if (bytes &gt; maxBytes) maxBytes = bytes;
  if (bytes &gt; 512) violations.unboundedLine++;
  if (SECRET_RE.test(line)) violations.secretOrPii++;

  let obj;
  try {
    obj = JSON.parse(line);
  } catch {
    violations.invalidJson++;
    continue;
  }

  if (
    typeof obj.ts !== 'string' ||
    !ISO_UTC_RE.test(obj.ts) ||
    !ALLOWED_LEVELS.has(obj.level) ||
    typeof obj.msg !== 'string' ||
    obj.msg.length === 0
  ) {
    violations.badCoreFields++;
  }

  if (typeof obj.msg === 'string' &amp;&amp; INTERP_MSG_RE.test(obj.msg)) {
    violations.interpolatedMsg++;
  }

  if (obj.level === 'error') {
    errorCount++;
    if (typeof obj.statusCode === 'number' &amp;&amp; obj.statusCode &gt;= 400 &amp;&amp; obj.statusCode &lt; 500) {
      violations.client4xxAsError++;
    }
  }

  if ('ms' in obj &amp;&amp; typeof obj.ms !== 'number') {
    violations.nonNumericMs++;
  }
}

const totalViolations = Object.values(violations).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;Lines inspected : &#36;{lines.length}&#96;);
console.log(&#96;Max line bytes  : &#36;{maxBytes} B (limit: 512 B)&#96;);
console.log(&#96;Error lines     : &#36;{errorCount}&#96;);
console.log('--- Violations ---');
for (const [k, v] of Object.entries(violations)) {
  console.log(&#96;  &#36;{k.padEnd(18)}: &#36;{v}&#96;);
}
console.log(&#96;AUDIT RESULT    : &#36;{totalViolations === 0 ? 'PASS (0 violations)' : &#96;FAIL (&#36;{totalViolations} violations)&#96;}&#96;);
EOF

cat &gt; chay/obs-lab-1/khoi-dau/labflow-routes.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/labflow-routes.mjs
// Mã nguồn ĐANG HỎNG của nhóm LabFlow — chứa đầy đủ các lỗi thực tế của Chương 1.
// Nhiệm vụ của bạn (Nhiệm vụ 1 &amp; 3): phát hiện và sửa sạch toàn bộ 6 kiểu lỗi.

const BIG_CATALOG = Array.from({ length: 120 }, (_, i) =&gt; ({
  sku: &#96;EQ-&#36;{1000 + i}&#96;,
  name: &#96;Oscilloscope Unit #&#36;{i + 1}&#96;,
  calibrationNotes: 'x'.repeat(80),
}));

export function createRoutes(logger) {
  return {
    // 1. POST /api/v1/auth/login
    login(req) {
      // TODO: Đừng bao giờ log req.body (lộ password) hay user object (lộ email/phone)!
      logger.info(&#96;login attempt for &#36;{req.body.email}&#96;, { body: req.body });

      if (req.body.password !== 'LabFlow@2026!') {
        // TODO: 401 là lỗi phía client — có đáng gọi dậy lúc 3 giờ sáng không?
        logger.error(&#96;login failed for &#36;{req.body.email}&#96;, {
          statusCode: 401,
          body: req.body,
        });
        return { status: 401, body: { error: 'Invalid credentials' } };
      }

      logger.info('login succeeded', { user: req.user, ms: &#96;&#36;{req.simulatedMs}ms&#96; });
      return { status: 200, body: { ok: true } };
    },

    // 2. POST /api/v1/bookings
    createBooking(req) {
      // TODO: Snapshot tốn CPU vẫn chạy dù production bỏ debug — cần chắn bằng if (logger.isDebug)
      logger.debug('booking catalog snapshot', {
        snapshot: JSON.parse(JSON.stringify(BIG_CATALOG)),
      });

      if (!req.body.roomId) {
        // TODO: 400 validation failed không phải bug hệ thống — không được để mức error!
        logger.error(&#96;booking validation failed for &#36;{req.user.id}&#96;, {
          statusCode: 400,
          headers: req.headers,
        });
        return { status: 400, body: { error: 'roomId is required' } };
      }

      // TODO: Không trải req.headers (chứa Authorization Bearer JWT) và không log nguyên mảng items (không giới hạn)!
      console.log(
        &#96;User &#36;{req.user.id} created booking &#36;{req.bookingId} for room &#36;{req.body.roomId} (&#36;{req.body.items.length} items) in &#36;{req.simulatedMs}ms&#96;
      );
      logger.info(&#96;booking created &#36;{req.bookingId}&#96;, {
        user: req.user,
        headers: req.headers,
        items: req.body.items,
        ms: &#96;&#36;{req.simulatedMs}ms&#96;,
      });
      return { status: 201, body: { bookingId: req.bookingId } };
    },

    // 3. GET /api/v1/rooms/:id
    getRoom(req) {
      if (req.roomNotFound) {
        // TODO: 404 là lỗi client gõ sai mã phòng — không phải error!
        logger.error(&#96;room not found: &#36;{req.params.id}&#96;, {
          statusCode: 404,
          roomId: req.params.id,
          userId: req.user.id,
        });
        return { status: 404, body: { error: 'Room not found' } };
      }

      if (req.cacheMissFallback) {
        // Hệ thống tự rơi về DB và vẫn trả 200 -&gt; mức nào hứa "tự hồi được nhưng cần theo dõi xu hướng"?
        logger.error('redis cache unavailable, fell back to postgres', {
          roomId: req.params.id,
          ms: req.simulatedMs,
        });
        return { status: 200, body: { roomId: req.params.id, source: 'postgres' } };
      }

      if (req.dbTimeout) {
        // TODO: Đây mới là 503 thật sự (mức error), NHƯNG đừng trải err.config vì nó chứa x-api-key!
        const err = {
          code: 'ETIMEDOUT',
          config: {
            url: 'postgres://labflow:supersecret@db:5432/labflow',
            headers: { 'x-api-key': 'sk_live_labflow_987654321' },
          },
        };
        logger.error('database query failed', {
          statusCode: 503,
          roomId: req.params.id,
          config: err.config,
        });
        return { status: 503, body: { error: 'Service unavailable' } };
      }

      return { status: 200, body: { roomId: req.params.id, source: 'redis' } };
    },
  };
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/logger.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/logger.mjs
// Khung khởi đầu: logger này đang in văn xuôi, thiếu cấu trúc JSON, thiếu fastTs(),
// thiếu phân tách dev/prod, thiếu isDebug, và chưa có lớp phòng thủ bộ đệm stdout.

export function createLogger({ env = 'production', maxBufferedBytes = 0 } = {}) {
  // TODO (Nhiệm vụ 2):
  // 1. Chỉ cho phép 4 mức: debug, info, warn, error; ném RangeError nếu emit/log nhận mức khác (vd 'notice', 'fatal').
  // 2. Đặt isDebug = env !== 'production' để chỗ gọi có thể chắn ngữ cảnh đắt.
  // 3. Viết fastTs() nhớ đệm phần giây ISO (19 ký tự đầu) rồi nối .mmmZ (Nhiệm vụ 4).
  // 4. Trong emit(level, msg, context):
  //    - Kiểm ALLOWED_LEVELS.has(level), nếu sai thì throw new RangeError(...).
  //    - Bỏ debug khi env === 'production'.
  //    - Thêm Lớp 3 phòng thủ nghẽn stdout (Nhiệm vụ 6): khi maxBufferedBytes &gt; 0
  //      và process.stdout.writableLength &gt; maxBufferedBytes, đếm dropped++ và bỏ
  //      dòng nếu level !== 'error'; khi áp lực giảm dưới ngưỡng/2 thì báo warn rồi reset.
  //    - Dựng record { ts, level, msg, ...(context || {}) }.
  //    - Nếu env === 'production': in JSON.stringify(record) + '&#92;n' ra process.stdout.
  //    - Nếu env !== 'production': in &#96;[&#36;{record.ts}] &#36;{level.toUpperCase().padEnd(5)} &#36;{msg}&#96; + context JSON.

  function emit(level, msg, context) {
    // Bản hỏng ban đầu: in văn xuôi bằng console.log, không kiểm mức
    console.log(&#96;[&#36;{level.toUpperCase()}] &#36;{msg}&#96;, context ? JSON.stringify(context) : '');
  }

  return {
    isDebug: true, // TODO: đổi theo env
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit('debug', msg, ctx),
    info: (msg, ctx) =&gt; emit('info', msg, ctx),
    warn: (msg, ctx) =&gt; emit('warn', msg, ctx),
    error: (msg, ctx) =&gt; emit('error', msg, ctx),
    getStats: () =&gt; ({ dropped: 0 }),
  };
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/slow-reader.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/slow-reader.mjs
// Mô phỏng một trình thu log bị tụt lại (ngủ pauseMs sau mỗi pauseEvery dòng).
// Thuần Node.js — chạy giống nhau trên macOS, Linux và Windows.
import readline from 'node:readline';

const pauseEvery = Number(process.argv[2] ?? 1000);
const pauseMs = Number(process.argv[3] ?? 10);

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let count = 0;
let closed = false;
let timer = null;

rl.on('line', () =&gt; {
  count++;
  if (count % pauseEvery === 0) {
    rl.pause();
    timer = setTimeout(() =&gt; {
      if (!closed) rl.resume();
    }, pauseMs);
  }
});

rl.on('close', () =&gt; {
  closed = true;
  if (timer) clearTimeout(timer);
  process.stderr.write(&#96;[slow-reader] received &#36;{count} lines&#92;n&#96;);
});
EOF</code></pre>

<p>Verify your Node version and confirm the starter files exist before editing:</p>
<pre><code class="language-bash">node --version
ls -la chay/obs-lab-1/khoi-dau/</code></pre>
<p>Here is the starter skeleton in <code>chay/obs-lab-1/khoi-dau/logger.mjs</code> where your core logger work begins:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/khoi-dau/logger.mjs</span>
export function createLogger({ env = &#39;production&#39;, maxBufferedBytes = 0 } = {}) {
  <span class="tok-comment">// TODO (Task 2, 4, 6):</span>
  <span class="tok-comment">// 1. Restrict to 4 levels: debug, info, warn, error; set isDebug = env !== &#39;production&#39;</span>
  <span class="tok-comment">// 2. Add fastTs() caching the 19-char ISO second prefix</span>
  <span class="tok-comment">// 3. Emit NDJSON in production and [ts] LEVEL msg {ctx} in development</span>
  <span class="tok-comment">// 4. Add Layer 3 stdout buffer cap (drop non-error, count, emit warn on recovery)</span>
  function emit(level, msg, context) {
    console.log(&#96;[&#36;{level.toUpperCase()}] &#36;{msg}&#96;, context ? JSON.stringify(context) : &#39;&#39;);
  }
  return {
    isDebug: true,
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit(&#39;debug&#39;, msg, ctx),
    info: (msg, ctx) =&gt; emit(&#39;info&#39;, msg, ctx),
    warn: (msg, ctx) =&gt; emit(&#39;warn&#39;, msg, ctx),
    error: (msg, ctx) =&gt; emit(&#39;error&#39;, msg, ctx),
    getStats: () =&gt; ({ dropped: 0 }),
  };
}</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">LabFlow route</span><span class="lz-v">Picks explicit safe fields (no <code>req.body</code>, no <code>items</code> array), checks <code>if (logger.isDebug)</code>, applies the 3 AM level rule.</span></div>
  <div class="lz-layer"><span class="lz-k">logger.mjs</span><span class="lz-v">Stamps <code>fastTs()</code>, enforces 4 levels, checks Layer 3 <code>writableLength</code> ceiling, serializes NDJSON in prod.</span></div>
  <div class="lz-layer"><span class="lz-k">fd 1 (stdout)</span><span class="lz-v">Sync when redirected to a file or TTY; <strong>async buffered in V8/Node heap</strong> when piped to a collector or Docker daemon.</span></div>
  <div class="lz-layer"><span class="lz-k">Reader / Docker</span><span class="lz-v">Reads the pipe (<code>slow-reader.mjs</code> in this lab; Docker <code>json-file</code> driver in production). If it lags, backpressure hits the app.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Reproduce the broken LabFlow logs and run the automated audit</h4>
<p><strong>Why:</strong> Before changing a single line of code, real incident diagnosis starts by capturing the current broken output and measuring every failure objectively (applying <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>).</p>
<p><strong>Do this:</strong> Run the starter replay script, save its output, inspect the first four lines, and feed the file to <code>audit-logs.mjs</code>:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; chay/obs-lab-1/khoi-dau/01-broken-raw.txt
node chay/obs-lab-1/khoi-dau/audit-logs.mjs chay/obs-lab-1/khoi-dau/01-broken-raw.txt</code></pre>
<p><strong>Expected output</strong> (first lines of <code>01-broken-raw.txt</code> followed by the audit report):</p>
<div class="out">[INFO] login attempt for cuong.se@fpt.edu.vn {"body":{"email":"cuong.se@fpt.edu.vn","password":"LabFlow@2026!"}}
[INFO] login succeeded {"user":{"id":"u_102","email":"cuong.se@fpt.edu.vn","phone":"0901234567","role":"student"},"ms":"38ms"}
[INFO] login attempt for cuong.se@fpt.edu.vn {"body":{"email":"cuong.se@fpt.edu.vn","password":"wrong-password-123"}}
[ERROR] login failed for cuong.se@fpt.edu.vn {"statusCode":401,"body":{"email":"cuong.se@fpt.edu.vn","password":"wrong-password-123"}}
…
Lines inspected : 15
Max line bytes  : 18179 B (limit: 512 B)
Error lines     : 0
--- Violations ---
  invalidJson       : 15
  badCoreFields     : 0
  interpolatedMsg   : 0
  secretOrPii       : 8
  unboundedLine     : 5
  client4xxAsError  : 0
  nonNumericMs      : 0
AUDIT RESULT    : FAIL (28 violations)</div>
<p>Look closely at three details in that output: (1) <strong>Why did 8 requests produce 15 lines?</strong> Do not worry — you did not run it wrong: the 2 <code>login</code> calls each emit an extra <code>login attempt</code> line (+2), all 3 <code>createBooking</code> calls leak an un-suppressed 18,179-byte <code>[DEBUG] booking catalog snapshot</code> line (+3) because the starter logger never mutes <code>debug</code> in production, and the 2 successful bookings each print a duplicate prose <code>console.log</code> line (+2) — giving <code>8 + 2 + 3 + 2 = 15</code> lines totaling <strong>62,847 bytes</strong>. (2) A single line hit <strong>18,179 bytes</strong> (a 120-item catalog snapshot plus an 80-item equipment array). (3) <code>client4xxAsError</code> and <code>interpolatedMsg</code> read 0 only because <em>none of the 15 lines are even valid JSON yet</em> — once you switch to JSON in Task 2, those hidden bugs will immediately surface!</p>
<p>Record your findings in a new file <code>chay/obs-lab-1/khoi-dau/chan-doan.md</code> (paste the audit summary, explain the 15 lines, and list all 6 anti-pattern groups with their exact route/line locations in <code>labflow-routes.mjs</code>).</p>
<p><strong>Done when:</strong> You have saved <code>chan-doan.md</code> listing all 6 distinct anti-patterns present in <code>khoi-dau/labflow-routes.mjs</code> (plaintext passwords/JWT/API keys, email/phone PII, unbounded arrays, interpolated <code>msg</code>, formatted string <code>ms</code>, and 4xx/fallback events logged at <code>error</code>) together with the broken audit counts.</p>

<h4>Task 2 — Build the two-mode structured logger and verify NDJSON queries</h4>
<p><strong>Why:</strong> A log line serves two audiences — machines querying a million lines want JSON fields, while humans reading a local terminal want readable text. Keeping the exact same fields in both modes (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">1.1</a>) guarantees you never ship a production log shape you have never seen in development.</p>
<p><strong>Do this:</strong> Implement <code>logger.mjs</code> with:</p>
<ul>
  <li>Four fixed levels only (<code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code>). Expose a generic <code>log(level, msg, ctx)</code> method alongside the 4 shorthand methods (<code>debug</code>/<code>info</code>/<code>warn</code>/<code>error</code>), and validate <code>level</code> inside <code>emit()</code> so calling <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> or <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> throws a <code>RangeError</code> (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>).</li>
  <li><code>isDebug: env !== &#39;production&#39;</code> exposed on the logger object, plus early return inside <code>emit()</code> when <code>level === &#39;debug&#39; &amp;&amp; env === &#39;production&#39;</code>.</li>
  <li>Three invariant fields on every record: <code>ts</code> (ISO 8601 UTC), <code>level</code>, and <code>msg</code>, followed by <code>...(context || {})</code>.</li>
  <li><code>env === &#39;production&#39;</code> writes one JSON object per line (NDJSON) to <code>process.stdout</code>; <code>env === &#39;development&#39;</code> writes <code>[ts] LEVEL msg {context}</code> preserving every single context field.</li>
</ul>
<p>Test both modes once Task 2 and Task 3 are wired up, verify that invalid levels passed to <code>log()</code> throw <code>RangeError</code>, then run <code>02-query-logs.mjs</code> (without regex!) on the production NDJSON stream:</p>
<pre><code class="language-bash">node -e &quot;import(&#39;./chay/obs-lab-1/khoi-dau/logger.mjs&#39;).then(({ createLogger }) =&gt; { const l = createLogger(); for (const bad of [&#39;notice&#39;, &#39;fatal&#39;]) { try { l.log(bad, &#39;test&#39;); } catch (e) { console.log(bad + &#39; -&gt; &#39; + e.name + &#39;: &#39; + e.message); } } })&quot;
node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; prod.ndjson
node chay/obs-lab-1/khoi-dau/01-run-routes.mjs --dev
node chay/obs-lab-1/khoi-dau/02-query-logs.mjs prod.ndjson</code></pre>
<p><strong>Expected output</strong> (invalid-level <code>RangeError</code> check, production NDJSON, dev formatting, then the 3 queries — your <code>ts</code> values will reflect your current UTC clock):</p>
<div class="out">notice -&gt; RangeError: Invalid log level &quot;notice&quot;. Allowed: debug, info, warn, error
fatal -&gt; RangeError: Invalid log level &quot;fatal&quot;. Allowed: debug, info, warn, error
…
{"ts":"2026-12-06T14:55:45.732Z","level":"info","msg":"login succeeded","userId":"u_102","authScheme":"password","statusCode":200,"ms":38}
{"ts":"2026-12-06T14:55:45.733Z","level":"info","msg":"login rejected","authScheme":"password","reason":"invalid_credentials","statusCode":401,"ms":24}
{"ts":"2026-12-06T14:55:45.734Z","level":"info","msg":"booking created","bookingId":"bk_501","userId":"u_102","roomId":"lab_301","authScheme":"Bearer","tokenId":"jti_9a2f","itemCount":80,"statusCode":201,"ms":145}
…
[2026-12-06T14:54:35.387Z] INFO  login succeeded {"userId":"u_102","authScheme":"password","statusCode":200,"ms":38}
[2026-12-06T14:54:35.388Z] INFO  login rejected {"authScheme":"password","reason":"invalid_credentials","statusCode":401,"ms":24}
[2026-12-06T14:54:35.388Z] DEBUG booking catalog snapshot {"catalogCount":120}
…
Q1. Events for userId="u_102" (5):
  [info] login succeeded (status=200, ms=38)
  [info] booking created (status=201, ms=145)
  [info] booking rejected (status=400, ms=6)
  [info] room not found (status=404, ms=9)
  [error] database query failed (status=503, ms=3005)
Q2. Events with ms &gt; 500 (3, avg=1487 ms):
  [info] booking created (room=lab_402, ms=842)
  [warn] cache fallback to database (room=lab_301, ms=615)
  [error] database query failed (room=lab_301, ms=3005)
Q3. Event counts grouped by stable msg:
  login succeeded             : 1
  login rejected              : 1
  booking created             : 2
  booking rejected            : 1
  room not found              : 1
  cache fallback to database  : 1
  database query failed       : 1</div>
<p><strong>Done when:</strong> Calling <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> and <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> throws <code>RangeError</code>, every production line parses with <code>JSON.parse()</code>, development mode shows the exact same fields plus <code>DEBUG</code> lines, and <code>02-query-logs.mjs</code> returns 5 events for <code>u_102</code>, 3 events with <code>ms &gt; 500</code> (avg 1487 ms), and <code>booking created : 2</code> grouped under one stable <code>msg</code>.</p>

<h4>Task 3 — Fix LabFlow&#39;s routes: scrub secrets/PII, bound arrays, and fix log levels</h4>
<p><strong>Why:</strong> Even a perfect JSON logger cannot save you if routes pass <code>{ body: req.body }</code> or mark every 404 as <code>error</code>. Remember Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a>: leaks happen by spreading objects you did not build yourself, and Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>: 4xx client errors mean the system worked correctly — only genuine 5xx failures deserve a 3 AM wake-up call.</p>
<p><strong>Do this:</strong> Rewrite every log call in <code>labflow-routes.mjs</code> following this table (never bump a routine event to <code>warn</code> or <code>error</code> just to mark it &quot;important&quot; or tag a subsystem — put topic tags in structured context fields like <code>reason</code>, <code>fallbackSource</code>, or <code>dependency</code>):</p>
<table>
  <thead>
    <tr><th>Handler &amp; case</th><th>Broken behavior</th><th>Required level &amp; <code>msg</code></th><th>Required fields (exact names)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>login</code> (200)</td><td>Spreads <code>req.body</code> (password) &amp; <code>user</code> (email/phone); <code>ms: "38ms"</code></td><td><code>info</code> · <code>login succeeded</code></td><td><code>userId</code>, <code>authScheme: &#39;password&#39;</code>, <code>statusCode: 200</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>login</code> (401)</td><td>Spreads <code>req.body</code>; logs 401 at <code>error</code>; interpolates email into <code>msg</code></td><td><code>info</code> · <code>login rejected</code></td><td><code>authScheme: &#39;password&#39;</code>, <code>reason: &#39;invalid_credentials&#39;</code>, <code>statusCode: 401</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>createBooking</code> (debug)</td><td>Runs <code>JSON.parse(JSON.stringify(BIG_CATALOG))</code> on every prod request</td><td><code>debug</code> (inside <code>if (logger.isDebug)</code>) · <code>booking catalog snapshot</code></td><td><code>catalogCount</code> (number)</td></tr>
    <tr><td><code>createBooking</code> (400)</td><td>400 at <code>error</code> + spreads <code>headers</code> (Bearer JWT); interpolates <code>userId</code></td><td><code>info</code> · <code>booking rejected</code></td><td><code>userId</code>, <code>reason: &#39;missing_room_id&#39;</code>, <code>statusCode: 400</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>createBooking</code> (201)</td><td>Spreads <code>user</code>, <code>headers</code> (JWT), 80-item <code>items</code> + duplicate prose <code>console.log</code></td><td><code>info</code> · <code>booking created</code> (single line; remove <code>console.log</code>)</td><td><code>bookingId</code>, <code>userId</code>, <code>roomId</code>, <code>authScheme: &#39;Bearer&#39;</code>, <code>tokenId</code>, <code>itemCount</code> (number), <code>statusCode: 201</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>getRoom</code> (404)</td><td>404 logged at <code>error</code>; interpolates <code>roomId</code> into <code>msg</code></td><td><code>info</code> · <code>room not found</code></td><td><code>roomId</code>, <code>userId</code>, <code>statusCode: 404</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>getRoom</code> (Redis fallback, 200)</td><td>Redis fallback (still returns 200) logged at <code>error</code></td><td><code>warn</code> · <code>cache fallback to database</code></td><td><code>roomId</code>, <code>userId</code>, <code>fallbackSource: &#39;postgres&#39;</code>, <code>statusCode: 200</code>, numeric <code>ms</code></td></tr>
    <tr><td><code>getRoom</code> (DB timeout, 503)</td><td>503 dumps <code>err.config</code> (DB URL + <code>x-api-key</code>)</td><td><code>error</code> · <code>database query failed</code></td><td><code>roomId</code>, <code>userId</code>, <code>dependency: &#39;postgres&#39;</code>, <code>errorCode: &#39;ETIMEDOUT&#39;</code>, <code>statusCode: 503</code>, numeric <code>ms</code></td></tr>
  </tbody>
</table>
<div class="callout warn">
  <p><strong>Keep field names exact:</strong> <code>02-query-logs.mjs</code> reads <code>userId</code>, <code>roomId</code>, <code>statusCode</code>, and numeric <code>ms</code> directly. If you rename <code>statusCode</code> to <code>status</code> or omit <code>roomId</code>, <code>audit-logs.mjs</code> may still pass while Q1/Q2 print <code>status=undefined</code> or <code>room=-</code>.</p>
</div>
<p>Re-run the automated audit on your fixed production output, then run a quick <strong>Sentry 5xx gate check</strong> (applying Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a>&#39;s privacy-first Sentry rule and Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>&#39;s <code>errorHandler.ts</code> rule: only <code>statusCode &gt;= 500</code> may call <code>reportToSentry</code>):</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; prod.ndjson
node chay/obs-lab-1/khoi-dau/audit-logs.mjs prod.ndjson
node -e &quot;import fs from &#39;node:fs&#39;; const lines = fs.readFileSync(&#39;prod.ndjson&#39;, &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;).map(JSON.parse); const reportToSentry = (e) =&gt; typeof e.statusCode === &#39;number&#39; &amp;&amp; e.statusCode &gt;= 500; const sent = lines.filter(reportToSentry); console.log(&#39;Total log lines  :&#39;, lines.length); console.log(&#39;Sent to Sentry   :&#39;, sent.length); for (const e of sent) console.log(&#39;  -&gt;&#39;, e.statusCode, e.level, e.msg, &#39;(&#39; + e.dependency + &#39;/&#39; + e.errorCode + &#39;)&#39;);&quot;</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">Lines inspected : 8
Max line bytes  : 213 B (limit: 512 B)
Error lines     : 1
--- Violations ---
  invalidJson       : 0
  badCoreFields     : 0
  interpolatedMsg   : 0
  secretOrPii       : 0
  unboundedLine     : 0
  client4xxAsError  : 0
  nonNumericMs      : 0
AUDIT RESULT    : PASS (0 violations)
…
Total log lines  : 8
Sent to Sentry   : 1
  -&gt; 503 error database query failed (postgres/ETIMEDOUT)</div>
<p>Notice the before-and-after impact: 15 lines (62,847 bytes, max line 18,179 B, 28 violations) dropped to <strong>8 lines (1,358 bytes, max line 213 B, 0 violations)</strong> — a 46× volume reduction with <em>better</em> operational visibility, and your Sentry gate forwards <strong>only 1 of 8 lines</strong> (the real 503 timeout, with zero PII/secrets) instead of spamming Sentry with 400/401/404 client errors!</p>
<p><strong>Done when:</strong> <code>audit-logs.mjs</code> prints <code>AUDIT RESULT : PASS (0 violations)</code>, <code>Error lines : 1</code>, <code>Max line bytes</code> stays well under 512 B, and the Sentry 5xx gate forwards exactly 1 of 8 lines (<code>503</code>).</p>

<h4>Task 4 — Benchmark serialization cost, add fastTs(), and verify the debug-guard trap</h4>
<p><strong>Why:</strong> Guessing about performance leads to optimizing the wrong line. Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">1.4</a> showed that <code>new Date().toISOString()</code> — not <code>JSON.stringify</code> — is the biggest slice of in-process log cost, and Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a> warned that early-returning inside <code>emit()</code> still pays full CPU cost for computing debug arguments.</p>
<p><strong>Do this:</strong> Complete <code>04-bench-logger.mjs</code> using a JIT warm-up call and <code>process.hrtime.bigint()</code> (from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-3-dung-moi-truong">Lesson 0.3</a>):</p>
<ol>
  <li>Implement and export <code>fastTs()</code> in <code>logger.mjs</code>: cache the 19-character UTC second prefix (<code>YYYY-MM-DDTHH:mm:ss</code>) using <code>Math.floor(now / 1000)</code> and append <code>.mmmZ</code>. Then uncomment <code>import { createLogger, fastTs } from &#39;./logger.mjs&#39;;</code> in <code>04-bench-logger.mjs</code>.</li>
  <li>Benchmark all 5 variants for <code>N = 200_000</code> iterations and compute the CPU% table at 500 rps for 1, 5, 20, and 100 lines/request using <code>(nsPerOp * linesPerSec) / 1e9 * 100</code>.</li>
  <li>For section 3, create <code>const prodLogger = createLogger({ env: &#39;production&#39; })</code> from your fixed <code>logger.mjs</code> and reuse the 120-item <code>bigCatalog</code> array already declared in <code>khoi-dau/04-bench-logger.mjs</code> (same shape as <code>BIG_CATALOG</code> in <code>labflow-routes.mjs</code>). Benchmark 5,000 iterations of unguarded <code>prodLogger.debug(&#39;catalog snapshot&#39;, { snapshot: JSON.parse(JSON.stringify(bigCatalog)) })</code> vs guarded <code>if (prodLogger.isDebug) ...</code>.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/04-bench-logger.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — your absolute <code>ns/op</code> and <code>ms</code> columns will vary by CPU and Node version, and your exact print headings/units do not need to match word-for-word as long as the ordering and ratios hold):</p>
<div class="out">=== 1. Serialization cost (N = 200,000) ===
plain string, no context                3 ns/op      0.6 ms for 200000
template + context                      9 ns/op      1.7 ms for 200000
JSON.stringify (static ts)            204 ns/op     40.9 ms for 200000
JSON + new Date().toISOString()       751 ns/op    150.2 ms for 200000
JSON + fastTs()                       552 ns/op    110.4 ms for 200000
fastTs() saved 199 ns/line (26.5% faster than new Date().toISOString())

=== 2. CPU budget at 500 rps (1 core = 1e9 ns/s) ===
lines/req | lines/sec | CPU% (toISOString) | CPU% (fastTs)
        1 |       500 |              0.04% |         0.03%
        5 |      2500 |              0.19% |         0.14%
       20 |     10000 |              0.75% |         0.55%
      100 |     50000 |              3.75% |         2.76%

=== 3. Trap check: unguarded vs guarded logger.debug() in production (N = 5,000) ===
unguarded logger.debug (prod)       35893 ns/op    179.5 ms for 5000
guarded if (logger.isDebug)            23 ns/op      0.1 ms for 5000</div>
<p>Read section 1 carefully: <code>JSON.stringify</code> alone cost 204 ns/op, while adding <code>new Date().toISOString()</code> jumped to 751 ns/op — the timestamp alone added ~547 ns (more than 2.5× the JSON serialization itself!). And in section 3, an unguarded <code>logger.debug()</code> burned <strong>35,893 ns/op</strong> in production to print <em>nothing</em>, while <code>if (logger.isDebug)</code> dropped it to <strong>23 ns/op</strong> (over 1,500× faster).</p>
<p><strong>Done when:</strong> Your run confirms (a) <code>JSON + new Date().toISOString()</code> is clearly slower than <code>JSON.stringify (static ts)</code>, (b) <code>fastTs()</code> reduces per-line time, and (c) guarded <code>isDebug</code> cuts the production debug cost by at least 100×.</p>

<h4>Task 5 — Compare fd 1 destinations and reproduce stdout pipe backpressure</h4>
<p><strong>Why:</strong> Serialization is only the cheap floor. Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5</a> showed that Node changes how <code>stdout</code> behaves depending on what fd 1 points to: files and TTYs write <strong>synchronously</strong>, whereas pipes — including every Docker container&#39;s <code>json-file</code> driver — write <strong>asynchronously</strong> by buffering in your app&#39;s heap.</p>
<p><strong>Do this:</strong> First, run the 3-destination benchmark (<code>/dev/null</code>, file, and pipe) measuring both total flush time and <code>process.stdout.writableLength</code> right after the write loop:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-dest-bench.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — timings vary by OS/filesystem, watch the <code>queuedAfterLoop</code> column!):</p>
<div class="out">Destination benchmark (20,000 JSON lines, flushed):
/dev/null : 31.3 ms |  1564 ns/line |   639,339 lines/s | queuedAfterLoop=0 B
FILE      : 69.5 ms |  3474 ns/line |   287,836 lines/s | queuedAfterLoop=0 B
PIPE      : 24.9 ms |  1247 ns/line |   802,087 lines/s | queuedAfterLoop=300750 B (received=20000)</div>
<p>Look at <code>queuedAfterLoop</code>: for <code>/dev/null</code> and <code>FILE</code>, it is <strong>0 bytes</strong> because Node writes synchronously and never returns from the loop until the kernel takes every byte. For <code>PIPE</code>, even with an ultra-fast in-memory reader, <strong>300,750 bytes</strong> are still queued inside Node&#39;s buffer after the loop finishes — and notice that even the cheapest write (1,247–3,474 ns/line) still costs 2× to 6× more than JSON serialization! (On macOS APFS with a fast in-memory reader, async pipe batching can finish sooner than 20,000 sync APFS syscalls; on Linux with <code>cat &gt; out.log</code> as in Lesson 1.5, pipe throughput is lower — either way, the hidden danger is the async heap buffer.)</p>
<p>Now test what happens when the reader on the far end of the pipe slows down (just like a Docker daemon writing to a near-full VPS disk, or a stalled log shipper). Run the starter flood in single-pipe mode (<code>--single</code>, writing 120,000 raw lines to stdout) piped to <code>slow-reader.mjs</code>:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs --single | node chay/obs-lab-1/khoi-dau/slow-reader.mjs 1000 10</code></pre>
<p><strong>Expected output</strong> (RSS and exact queued bytes vary by machine; look for multi-MB <code>writableLength</code> and <code>writableNeedDrain=true</code>):</p>
<div class="out">[flood] lines=120000 | RSS 39.8 MB -&gt; 59.5 MB | writableLength=17053776 bytes | writableNeedDrain=true
[slow-reader] received 120000 lines</div>
<p>The loop finished without throwing a single error, yet <strong>~17 MB</strong> of undelivered log text piled up inside your application&#39;s memory and Node raised the <code>writableNeedDrain=true</code> flag that nobody checked. A slow log shipper is a memory leak inside <em>your app</em>.</p>
<p><strong>Done when:</strong> You have observed <code>queuedAfterLoop=0 B</code> for <code>FILE</code> vs <code>queuedAfterLoop &gt; 0</code> for <code>PIPE</code>, and confirmed <code>writableNeedDrain=true</code> with tens of megabytes in <code>writableLength</code> under <code>slow-reader.mjs</code>.</p>

<h4>Task 6 — Implement Layer 3 buffer protection and prove graceful drain vs process.exit(0)</h4>
<p><strong>Why:</strong> In production, losing a burst of <code>info</code> lines during a shipper stall is far better than having the Linux OOM killer terminate your entire API container — <em>provided</em> you keep <code>error</code> lines, count every dropped line, and report the drop once pressure clears (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5</a>). And on shutdown, calling <code>process.exit(0)</code> discards whatever is still sitting in the pipe buffer — usually the exact final crash logs you need most.</p>
<p><strong>Do this:</strong></p>
<ol>
  <li>Add Layer 3 defense to <code>logger.mjs</code> using <code>maxBufferedBytes</code> (set to <code>2 * 1024 * 1024</code> in the lab test; <code>8 * 1024 * 1024</code> is a good starting point in production): when <code>stream.writableLength &gt; maxBufferedBytes</code>, increment <code>dropped++</code> and return early for non-<code>error</code> levels (always let <code>error</code> through!). Register a single <code>drain</code> listener (and check inside <code>emit()</code> when pressure drops below <code>maxBufferedBytes / 2</code>) to emit a <code>warn</code> event <code>{ msg: &#39;logs dropped due to stdout backpressure&#39;, dropped }</code> and reset <code>dropped = 0</code>.</li>
  <li>Run <code>05-pipe-flood.mjs</code> with <strong>no flags</strong> (no shell pipe needed). The starter file already includes the 3-scenario orchestrator: it spawns child <code>--worker</code> processes over a Node pipe for <strong>250,000 lines</strong> across Case A (raw stdout + fast reader), Case B (raw stdout + slow reader pausing <code>child.stdout</code> for 8 ms per chunk), and Case C (your guarded <code>createLogger({ env: &#39;production&#39;, maxBufferedBytes: 2 * 1024 * 1024 })</code> + slow reader, injecting 3 genuine <code>error</code> lines at iterations <code>80_000</code>, <code>160_000</code>, and <code>240_000</code>). Once Layer 3 is implemented in <code>logger.mjs</code>, Case C tests your logger directly.</li>
  <li>Run <code>06-exit-vs-drain.mjs</code> to compare <code>process.exit(0)</code> vs letting the event loop drain naturally over a pipe.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
node chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — your RSS, exact <code>dropped</code>, and <code>lost</code> numbers will vary, while the cap at ~2 MB, <code>errorLines=3</code>, drop notice, and <code>lost=0</code> on natural drain stay invariant):</p>
<div class="out">--- A. Raw stdout + FAST reader ---
  writer : mode=raw     | lines=250000 | RSS 39.9 -&gt; 47.5 MB | writableLength=0 B | needDrain=false
  reader : received=250000 lines (errorLines=0)
--- B. Raw stdout + SLOW reader (backpressure!) ---
  writer : mode=raw     | lines=250000 | RSS 39.7 -&gt; 72.5 MB | writableLength=35868384 B | needDrain=true
  reader : received=250000 lines (errorLines=0)
--- C. Guarded logger (2 MB cap) + SLOW reader ---
  writer : mode=guarded | attempted=250000 | dropped=234520 | RSS 39.7 -&gt; 62.6 MB | writableLength=2097636 B | needDrain=true
  reader : received=15481 lines (errorLines=3)
  notice : {"ts":"2026-12-06T15:11:02.565Z","level":"warn","msg":"logs dropped due to stdout backpressure","dropped":234520}</div>
<div class="out">=== Graceful drain vs process.exit(0) over a pipe ===
A. process.exit(0)           | exit=0 | received=1041/10001 (lost=8960) | sawFatalLog=false
B. natural event-loop drain  | exit=0 | received=10001/10001 (lost=0) | sawFatalLog=true</div>
<p>Look at case C vs case B: <code>writableLength</code> dropped from <strong>35.8 MB</strong> to <strong>2.09 MB</strong> (capped right at your 2 MB ceiling), all <strong>3 error lines</strong> made it through untouched, and the logger explicitly announced <code>dropped: 234520</code> in a <code>warn</code> record instead of leaving an invisible gap. And in <code>06-exit-vs-drain.mjs</code>, calling <code>process.exit(0)</code> threw away <strong>8,960 lines including <code>FATAL_CRASH_MARKER</code></strong>, while letting the event loop drain delivered <strong>10,001/10,001 lines</strong>.</p>
<p><strong>Done when:</strong> Guarded mode caps <code>writableLength</code> near <code>2 * 1024 * 1024</code> bytes, delivers all 3 <code>error</code> lines plus the <code>warn</code> drop notice, and natural drain delivers <code>lost=0</code> with <code>sawFatalLog=true</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing JSON formatting while leaving interpolated IDs inside <code>msg</code>.</strong> Writing <code>logger.info(&#96;booking created &#36;{bookingId}&#96;, { userId })</code> produces valid JSON that passes a naive JSON parser, yet breaks every aggregation query: <code>GROUP BY msg</code> creates a unique bucket per booking, so you can neither chart booking rate nor alert on spikes. Always keep <code>msg</code> a static string literal per call site (<code>&#39;booking created&#39;</code>) and put dynamic values into context fields.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>error</code> or <code>warn</code> as an &quot;important&quot; flag or subsystem label.</strong> Marking a normal business event like <code>booking created</code> as <code>error</code> or <code>warn</code> &quot;so it stands out in production&quot; — or trying to encode which module emitted it via log level — breaks the level contract (Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>). Log levels are a promise about <em>what a human must do</em>, never a topic tag or verbosity knob. Put subsystem and priority tags in structured context fields (e.g. <code>module: &#39;bookings&#39;</code>), and reserve <code>error</code> strictly for real failures that deserve waking someone up.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — dropping logs silently under backpressure or calling <code>process.exit(0)</code> inside a <code>SIGTERM</code> handler.</strong> If Layer 3 returns early without counting and reporting <code>dropped</code>, an outage hides behind a quiet log stream — you traded a visible crash for invisible missing evidence. Equally bad, calling <code>process.exit(0)</code> right after <code>server.close()</code> cuts off the async <code>stdout</code> pipe buffer before the last error lines reach Docker. Stop accepting new requests on <code>SIGTERM</code> and let the event loop drain naturally instead.</p></div>
<ul>
  <li><strong>Symptom:</strong> Sentry is flooded with 400/401/404 alerts, or Sentry scrubs PII (<code>sendDefaultPii: false</code>) while <code>stdout</code> logs still leak passwords and emails. <strong>Cause:</strong> Calling <code>reportToSentry</code> on every handled 4xx error instead of gating on <code>statusCode &gt;= 500</code>, and assuming Sentry&#39;s scrubbing protects your logger (Lessons <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>). <strong>Fix:</strong> Forward only <code>statusCode &gt;= 500</code> to Sentry, and apply the same privacy-first field allow-list to every <code>logger.*</code> call.</li>
  <li><strong>Symptom:</strong> <code>02-query-logs.mjs</code> returns 0 slow requests even though bookings took 842 ms. <strong>Cause:</strong> <code>ms</code> was logged as a formatted string (<code>"842ms"</code>) instead of a raw number (<code>842</code>). <strong>Fix:</strong> Always store aggregatable metrics (<code>ms</code>, <code>bytes</code>, <code>itemCount</code>) as JSON numbers; let the UI format units.</li>
  <li><strong>Symptom:</strong> Audit still flags <code>secretOrPii</code> even after removing <code>req.body</code>. <strong>Cause:</strong> A route still spreads <code>user</code> (which carries <code>email</code> and <code>phone</code>) or <code>err.config</code> (which carries <code>x-api-key</code> and DB credentials). <strong>Fix:</strong> Build an explicit allow-list object at every call site — never pass raw ORM models, Axios error configs, or request headers.</li>
  <li><strong>Symptom:</strong> Benchmark numbers jump wildly or <code>plain string</code> looks slower than expected. <strong>Cause:</strong> Missing the JIT warm-up call before starting <code>process.hrtime.bigint()</code>, or benchmarking with <code>Date.now()</code> (wall clock, millisecond granularity). <strong>Fix:</strong> Warm up once, use <code>process.hrtime.bigint()</code>, and divide by <code>N</code> after the loop.</li>
  <li><strong>Symptom:</strong> Layer 3 never emits the <code>logs dropped due to stdout backpressure</code> warning after a burst ends. <strong>Cause:</strong> Checking <code>dropped &gt; 0</code> only inside the next <code>emit()</code> call means if traffic goes quiet right after a burst, the counter sits unreported. <strong>Fix:</strong> Attach a single <code>stream.once(&#39;drain&#39;, ...)</code> callback when dropping starts so the summary fires the moment the pipe recovers.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open one hint layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Direction for structuring logs, scrubbing, and log levels (Tasks 1–3)</summary>
  <p>Run <code>audit-logs.mjs</code> after each change — let the 7 violation counters guide you in order: first make every line valid NDJSON in <code>logger.mjs</code> (eliminates <code>invalidJson</code> and exposes hidden JSON-level bugs), then replace every spread object (<code>body</code>, <code>user</code>, <code>headers</code>, <code>config</code>, <code>items</code>) with an explicit allow-list, and finally ask the 3 AM question for every <code>logger.error</code> call (400/401/404 → <code>info</code>, Redis fallback returning 200 → <code>warn</code>, 503 DB timeout → <code>error</code>).</p>
</details>
<details><summary>Hint 2 — Formula for fastTs(), CPU budget, and the isDebug guard (Task 4)</summary>
  <p>For <code>fastTs()</code>, keep two module-level variables: <code>let cachedSec = 0, cachedPrefix = &#39;&#39;;</code>. Compute <code>const sec = Math.floor(now / 1000);</code>. Only when <code>sec !== cachedSec</code>, recompute <code>cachedPrefix = new Date(sec * 1000).toISOString().slice(0, 19);</code>, then return <code>cachedPrefix + &#39;.&#39; + String(now % 1000).padStart(3, &#39;0&#39;) + &#39;Z&#39;</code>. For CPU% at 500 rps: one core has <code>1e9</code> nanoseconds per second, so <code>cpuPct = (nsPerLine * linesPerReq * 500) / 1e9 * 100</code>. For the debug trap, expose <code>isDebug: env !== &#39;production&#39;</code> on the returned logger object and check <code>if (logger.isDebug)</code> <em>before</em> running <code>JSON.parse(JSON.stringify(...))</code>.</p>
</details>
<details><summary>Hint 3 — Layer 3 backpressure guard and drain behavior (Tasks 5–6)</summary>
  <p>Inside <code>emit(level, msg, context)</code>, check <code>if (maxBufferedBytes &gt; 0)</code> before writing to <code>stream</code>:</p>
  <pre><code class="language-javascript">if (stream.writableLength &gt; maxBufferedBytes) {
  if (level !== &#39;error&#39;) {
    dropped++;
    if (!drainScheduled) {
      drainScheduled = true;
      stream.once(&#39;drain&#39;, () =&gt; {
        drainScheduled = false;
        flushDroppedNotice();
      });
    }
    return false;
  }
} else if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
  flushDroppedNotice();
}</code></pre>
  <p>And in Task 6&#39;s drain test, remember why Case A loses logs: calling <code>process.exit(0)</code> exits immediately without waiting for buffered chunks on <code>process.stdout</code> to flush through the pipe. Simply letting the script finish without <code>process.exit()</code> lets libuv finish flushing all 10,001 lines.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Complete incident audit of broken LabFlow logs</td><td>1</td><td>Saved <code>chan-doan.md</code> with broken audit summary (15 lines, 28 violations, 18,179 B max line), explanation of why 8 requests emitted 15 lines, and all 6 anti-pattern classes mapped to <code>labflow-routes.mjs</code></td></tr>
    <tr><td>Task 2: Two-mode structured logger + 4 strict levels + NDJSON queries</td><td>2</td><td>Prod outputs valid NDJSON, dev preserves identical fields, <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> &amp; <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> throw <code>RangeError</code>, <code>02-query-logs.mjs</code> matches all 3 queries</td></tr>
    <tr><td>Task 3: Hardened LabFlow routes (0 secrets/PII, bounded arrays, 3 AM levels, <code>isDebug</code> guard, Sentry 5xx gate)</td><td>2.5</td><td><code>audit-logs.mjs</code> prints <code>PASS (0 violations)</code>, <code>Error lines : 1</code>, max line &lt; 512 B, <code>debug</code> snapshot skipped in prod, Sentry 5xx filter forwards only 1/8 lines (<code>503</code>)</td></tr>
    <tr><td>Task 4: <code>hrtime.bigint()</code> benchmark + <code>fastTs()</code> + 500 rps CPU budget + debug-guard proof</td><td>1.5</td><td><code>fastTs()</code> beats <code>toISOString()</code>, CPU% table calculated correctly, guarded <code>isDebug</code> &gt; 100× faster in prod</td></tr>
    <tr><td>Task 5: 3-destination benchmark + slow-reader backpressure reproduction</td><td>1.5</td><td><code>queuedAfterLoop=0 B</code> on FILE vs <code>&gt; 0</code> on PIPE; slow-reader run hits multi-MB <code>writableLength</code> and <code>writableNeedDrain=true</code></td></tr>
    <tr><td>Task 6: Layer 3 buffer cap (drop + count + report, keep <code>error</code>) + graceful drain proof</td><td>1.5</td><td>Guarded run caps <code>writableLength</code> near 2 MB, keeps all 3 <code>error</code> lines, emits <code>warn</code> notice; natural drain gets <code>lost=0</code> and <code>sawFatalLog=true</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: ≥ 8/10 with <strong>0 secret/PII leaks</strong></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
  <p><strong>1. Complete two-mode logger with <code>fastTs()</code>, 4 strict levels, <code>isDebug</code>, and Layer 3 backpressure protection (<code>chay/obs-lab-1/giai/logger.mjs</code>):</strong></p>
  <pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/giai/logger.mjs</span>
const ALLOWED_LEVELS = new Set([&#39;debug&#39;, &#39;info&#39;, &#39;warn&#39;, &#39;error&#39;]);

let cachedSec = 0;
let cachedPrefix = &#39;&#39;;

export function fastTs() {
  const now = Date.now();
  const sec = Math.floor(now / 1000); <span class="tok-comment">// safe past year 2038 unlike | 0</span>
  if (sec !== cachedSec) {
    cachedSec = sec;
    cachedPrefix = new Date(sec * 1000).toISOString().slice(0, 19);
  }
  return cachedPrefix + &#39;.&#39; + String(now % 1000).padStart(3, &#39;0&#39;) + &#39;Z&#39;;
}

export function createLogger({
  env = &#39;production&#39;,
  maxBufferedBytes = 0,
  stream = process.stdout,
} = {}) {
  const isProd = env === &#39;production&#39;;
  const isDebug = !isProd;
  let dropped = 0;
  let totalDropped = 0;
  let drainScheduled = false;

  function formatLine(level, msg, context) {
    const record = { ts: fastTs(), level, msg, ...(context || {}) };
    if (isProd) return JSON.stringify(record) + &#39;&#92;n&#39;;
    const ctxText = context &amp;&amp; Object.keys(context).length &gt; 0 ? &#39; &#39; + JSON.stringify(context) : &#39;&#39;;
    return &#96;[&#36;{record.ts}] &#36;{level.toUpperCase().padEnd(5)} &#36;{msg}&#36;{ctxText}&#92;n&#96;;
  }

  function flushDroppedNotice() {
    if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
      const count = dropped;
      dropped = 0;
      stream.write(formatLine(&#39;warn&#39;, &#39;logs dropped due to stdout backpressure&#39;, { dropped: count }));
    }
  }

  function emit(level, msg, context) {
    if (!ALLOWED_LEVELS.has(level)) {
      throw new RangeError(&#96;Invalid log level &quot;&#36;{level}&quot;. Allowed: debug, info, warn, error&#96;);
    }
    if (level === &#39;debug&#39; &amp;&amp; isProd) return false;

    if (maxBufferedBytes &gt; 0) {
      if (stream.writableLength &gt; maxBufferedBytes) {
        if (level !== &#39;error&#39;) {
          dropped++;
          totalDropped++;
          if (!drainScheduled) {
            drainScheduled = true;
            stream.once(&#39;drain&#39;, () =&gt; {
              drainScheduled = false;
              flushDroppedNotice();
            });
          }
          return false;
        }
      } else if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
        flushDroppedNotice();
      }
    }

    stream.write(formatLine(level, msg, context));
    return true;
  }

  return {
    isDebug,
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit(&#39;debug&#39;, msg, ctx),
    info: (msg, ctx) =&gt; emit(&#39;info&#39;, msg, ctx),
    warn: (msg, ctx) =&gt; emit(&#39;warn&#39;, msg, ctx),
    error: (msg, ctx) =&gt; emit(&#39;error&#39;, msg, ctx),
    getStats: () =&gt; ({ droppedPending: dropped, totalDropped }),
  };
}</code></pre>
  <p><strong>2. Hardened LabFlow route handlers (<code>chay/obs-lab-1/giai/labflow-routes.mjs</code>):</strong></p>
  <pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/giai/labflow-routes.mjs</span>
export function createRoutes(logger) {
  return {
    login(req) {
      if (req.body.password !== &#39;LabFlow@2026!&#39;) {
        logger.info(&#39;login rejected&#39;, {
          authScheme: &#39;password&#39;,
          reason: &#39;invalid_credentials&#39;,
          statusCode: 401,
          ms: req.simulatedMs,
        });
        return { status: 401, body: { error: &#39;Invalid credentials&#39; } };
      }
      logger.info(&#39;login succeeded&#39;, {
        userId: req.user.id,
        authScheme: &#39;password&#39;,
        statusCode: 200,
        ms: req.simulatedMs,
      });
      return { status: 200, body: { ok: true } };
    },

    createBooking(req) {
      if (logger.isDebug) {
        const snapshotCount = JSON.parse(JSON.stringify(BIG_CATALOG)).length;
        logger.debug(&#39;booking catalog snapshot&#39;, { catalogCount: snapshotCount });
      }
      if (!req.body.roomId) {
        logger.info(&#39;booking rejected&#39;, {
          userId: req.user.id,
          reason: &#39;missing_room_id&#39;,
          statusCode: 400,
          ms: req.simulatedMs,
        });
        return { status: 400, body: { error: &#39;roomId is required&#39; } };
      }
      logger.info(&#39;booking created&#39;, {
        bookingId: req.bookingId,
        userId: req.user.id,
        roomId: req.body.roomId,
        authScheme: &#39;Bearer&#39;,
        tokenId: req.headers[&#39;x-token-id&#39;],
        itemCount: req.body.items.length,
        statusCode: 201,
        ms: req.simulatedMs,
      });
      return { status: 201, body: { bookingId: req.bookingId } };
    },

    getRoom(req) {
      if (req.roomNotFound) {
        logger.info(&#39;room not found&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          statusCode: 404,
          ms: req.simulatedMs,
        });
        return { status: 404, body: { error: &#39;Room not found&#39; } };
      }
      if (req.cacheMissFallback) {
        logger.warn(&#39;cache fallback to database&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          fallbackSource: &#39;postgres&#39;,
          statusCode: 200,
          ms: req.simulatedMs,
        });
        return { status: 200, body: { roomId: req.params.id, source: &#39;postgres&#39; } };
      }
      if (req.dbTimeout) {
        logger.error(&#39;database query failed&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          dependency: &#39;postgres&#39;,
          errorCode: &#39;ETIMEDOUT&#39;,
          statusCode: 503,
          ms: req.simulatedMs,
        });
        return { status: 503, body: { error: &#39;Service unavailable&#39; } };
      }
      return { status: 200, body: { roomId: req.params.id, source: &#39;redis&#39; } };
    },
  };
}</code></pre>
  <p><strong>Verified end-to-end solution outputs:</strong></p>
  <div class="out">notice -&gt; RangeError: Invalid log level &quot;notice&quot;. Allowed: debug, info, warn, error
AUDIT RESULT    : PASS (0 violations)
Sent to Sentry   : 1
fastTs() saved 199 ns/line (26.5% faster than new Date().toISOString())
unguarded logger.debug (prod)       35893 ns/op    179.5 ms for 5000
guarded if (logger.isDebug)            23 ns/op      0.1 ms for 5000
  writer : mode=guarded | attempted=250000 | dropped=234520 | RSS 39.7 -&gt; 62.6 MB | writableLength=2097636 B | needDrain=true
  notice : {"ts":"2026-12-06T15:11:02.565Z","level":"warn","msg":"logs dropped due to stdout backpressure","dropped":234520}
A. process.exit(0)           | exit=0 | received=1041/10001 (lost=8960) | sawFatalLog=false
B. natural event-loop drain  | exit=0 | received=10001/10001 (lost=0) | sawFatalLog=true</div>
  <p><strong>Why every design choice matters:</strong></p>
  <ul>
    <li><strong><code>Math.floor(now / 1000)</code> in <code>fastTs()</code>:</strong> avoids the 32-bit signed integer overflow of <code>| 0</code> in 2038 while keeping the exact same O(1) second-prefix caching benefit.</li>
    <li><strong><code>authScheme</code> + <code>tokenId</code> instead of raw <code>authorization</code>:</strong> still lets you correlate every action belonging to one compromised token (<code>jti_9a2f</code>) without exposing a replayable JWT.</li>
    <li><strong><code>stream.once(&#39;drain&#39;, ...)</code> + hysteresis (<code>&lt; maxBufferedBytes / 2</code>):</strong> prevents emitting a storm of drop notices while the buffer hovers around the threshold, and guarantees the drop count is reported even if traffic stops right after the burst.</li>
  </ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Sentry 5xx reporter + defense-in-depth redactor inside <code>logger.mjs</code>:</strong> Apply both Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a> (<code>sentry.service.ts</code>&#39;s <code>sendDefaultPii: false</code> scrubbing) and Lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a> (<code>errorHandler.ts</code> reporting only <code>statusCode &gt;= 500</code>). Add an automatic recursive scrubber option to <code>logger.mjs</code> that replaces any key matching <code>/password|token|secret|authorization|cookie|apiKey/i</code> with <code>&#39;[REDACTED]&#39;</code> and truncates any array longer than 10 items to <code>{ _truncatedArrayLength: arr.length }</code>, AND wire an optional <code>onSentryReport</code> hook that fires <em>only</em> when <code>typeof record.statusCode === &#39;number&#39; &amp;&amp; record.statusCode &gt;= 500</code> (after scrubbing!). <em>Done when:</em> replaying all 8 LabFlow routes triggers <code>onSentryReport</code> exactly once (the <code>503</code> DB timeout, zero PII/secrets), passing <code>{ body: { password: &#39;abc&#39; }, items: new Array(100) }</code> into <code>logger.info()</code> still passes <code>audit-logs.mjs</code> with 0 violations, AND you benchmark the extra <code>ns/op</code> cost of running that scrubber on every line.</li>
  <li><strong>Optimize <code>fastTs()</code> even further:</strong> Notice <code>String(now % 1000).padStart(3, &#39;0&#39;)</code> still allocates strings. Pre-build a 1,000-element lookup array <code>MS_TABLE[0..999]</code> (<code>&#39;.000Z&#39;</code> … <code>&#39;.999Z&#39;</code>) at startup and re-run <code>04-bench-logger.mjs</code>. <em>Done when:</em> you measure the exact <code>ns/op</code> difference between <code>padStart</code> and <code>MS_TABLE</code> on your machine.</li>
  <li><strong>Real <code>SIGTERM</code> handler on a zero-dependency HTTP server:</strong> Wire your <code>logger.mjs</code> into a tiny <code>node:http</code> server (zero npm installs needed; or run <code>npm i express</code> if you optionally want to test on Express) with <code>/health</code> and <code>/bookings</code> routes, trap <code>SIGTERM</code>, call <code>server.close()</code>, log <code>&#39;shutdown complete&#39;</code>, and verify that all buffered logs flush cleanly without calling <code>process.exit(0)</code>. <em>Done when:</em> sending <code>kill -TERM &lt;pid&gt;</code> while piping stdout to <code>slow-reader.mjs</code> delivers 100% of logged requests plus <code>shutdown complete</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In a real Node.js backend team (including FPT Software OJT and production services like <code>cuongthai.com</code>), your very first production-readiness PR or security review almost always includes a <strong>logging audit</strong>: replacing scattered <code>console.log</code> calls with structured JSON, scrubbing PII/secrets to satisfy OWASP/GDPR audits, fixing noisy 4xx alerts, and ensuring graceful shutdown inside Docker containers.</p>
<div class="note-ct">On <code>cuongthai.com</code>, the backend already uses the two-mode pattern in <code>src/utils/logger.ts</code> (JSON in production, readable text with the same fields in development), restricts Sentry reporting in <code>errorHandler.ts</code> to 5xx only, and suffered a real disk-full incident on 18/08/2026 — the exact condition that turns Docker&#39;s <code>stdout</code> pipe into a slow reader.</div>
<ul>
  <li><strong>Q1: Why is interpolating variables into the log message (<code>&#96;User &#36;{id} failed&#96;</code>) bad even if you wrap it in JSON?</strong><br><em>Sample answer:</em> Because <code>msg</code> is the stable event key used for grouping, counting, and alerting. Putting a dynamic ID inside <code>msg</code> turns one event class into thousands of one-off strings, breaking <code>GROUP BY msg</code> and rate alerts. Keep <code>msg</code> constant and place <code>userId</code> in its own JSON field.</li>
  <li><strong>Q2: Someone accidentally logged a user&#39;s JWT in production. What do you do first?</strong><br><em>Sample answer:</em> First, treat the token as compromised and <strong>rotate/revoke it immediately</strong> — logs are replicated to collectors, dashboards, and backups with much wider access than the database. Second, remove the offending field spread, add an allow-list or scrubber, and then purge/expire the affected log slice if retention policy requires it.</li>
  <li><strong>Q3: How can a slow log collector cause your Node.js API container to OOM-kill?</strong><br><em>Sample answer:</em> In Docker, <code>fd 1</code> (<code>stdout</code>) is a pipe, so Node writes to it asynchronously by buffering bytes in process memory when the reader lags. <code>console.log</code> never throws or blocks on a full pipe; <code>process.stdout.writableLength</code> grows unbounded in your app&#39;s RAM until the container hits its memory limit and gets SIGKILLed. Defend by reducing log volume first, decoupling via file + sidecar or capping <code>writableLength</code> (drop non-error, count, report), and draining instead of calling <code>process.exit()</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NDJSON / JSON Lines</span><span class="v">One self-contained JSON object per newline, so huge log streams can still be streamed, piped, and grepped line by line.</span></div>
  <div class="kv"><span class="k">Explicit allow-list</span><span class="v">Naming each field you intentionally log instead of spreading whole objects like <code>req.body</code>, <code>user</code>, or <code>err.config</code>.</span></div>
  <div class="kv"><span class="k">3 AM test</span><span class="v">Rule separating log levels: would you wake a human at 3 AM (<code>error</code>), watch a trend (<code>warn</code>), record a business event (<code>info</code>), or turn it off in prod (<code>debug</code>)?</span></div>
  <div class="kv"><span class="k">Timestamp caching (<code>fastTs</code>)</span><span class="v">Formatting the ISO-8601 UTC second prefix once per second and appending milliseconds, cutting the costliest part of a JSON log line.</span></div>
  <div class="kv"><span class="k">stdout backpressure</span><span class="v">When a pipe reader lags behind a Node.js writer, causing un-flushed log bytes to pile up inside the app&#39;s own memory.</span></div>
  <div class="kv"><span class="k"><code>writableLength</code> &amp; <code>writableNeedDrain</code></span><span class="v">Built-in Node stream properties exposing how many bytes are queued in <code>process.stdout</code> and whether Node wants the caller to pause.</span></div>
  <div class="kv"><span class="k">Graceful drain</span><span class="v">Letting the Node.js event loop flush buffered streams before exiting instead of cutting off pending bytes with <code>process.exit()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Serve machine queries first with NDJSON (<code>ts</code>, <code>level</code>, <code>msg</code> + explicit numeric/filterable fields), and format human-readable output in development with the exact same fields.</li>
  <li>Never spread raw request bodies, headers, ORM models, error configs, or unbounded arrays into logs — one allow-list pass cut LabFlow&#39;s 8-request log output 46× (62.8 KB → 1.36 KB) and eliminated 28 violations.</li>
  <li>Keep log levels honest with the 3 AM test (4xx client errors are not <code>error</code>) and wrap expensive <code>debug</code> payloads in <code>if (logger.isDebug)</code> so production pays near zero.</li>
  <li>Always measure before optimizing: <code>new Date().toISOString()</code> dominates JSON serialization cost, and writing to <code>fd 1</code> costs 2×–6× more than serializing — reduce line count first.</li>
  <li>Because Docker connects <code>stdout</code> to an async pipe, guard against backpressure (cap <code>writableLength</code>, preserve <code>error</code>, report <code>dropped</code>) and drain naturally instead of calling <code>process.exit(0)</code>.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — Process &amp; stdout I/O notes</span><span class="lc-sub">Official specification of when process.stdout writes synchronously (files/TTYs) vs asynchronously (pipes) across platforms.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/stream.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — Writable Streams &amp; Backpressure</span><span class="lc-sub">Exact semantics of writableLength, writableNeedDrain, highWaterMark, and the drain event used in Layer 3 protection.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why alerts and error signals must correspond to actionable human intervention — the foundation of the 3 AM test.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Node.js Course — Lesson 15.1: Structured logs and the limit of console.log</span><span class="lc-sub">Cross-reference benchmark comparing 5 logging approaches, heartbeat latency, and pipe buffering in Node.js 22.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành · Log có cấu trúc và cái giá của nó</span>
<h2>Cấu trúc hoá, bịt rò rỉ, đo chi phí và chống nghẽn log cho LabFlow</h2>
<p class="lead">Sửa dứt điểm hệ thống log Node.js đang hỏng của LabFlow trước buổi duyệt sprint: chặn rò rỉ mật khẩu và JWT, cắt gọn kích thước log giảm 46×, phân loại lại các lỗi 4xx gây nhiễu, đo thật chi phí dấu thời gian và bảo vệ tiến trình khỏi ống stdout bị nghẽn.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sáng thứ Hai, hai tiếng trước buổi review sprint đồ án SWP391 <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị chạy Express + Node.js trên một VPS giống kiến trúc của <code>cuongthai.com</code>). Anh lead vừa nhắn một ticket khẩn sau khi soi container staging:</p>
<ol>
  <li><strong>Log văn xuôi không truy vấn được:</strong> staging đang in toàn <code>console.log</code> dạng câu chữ tự do — không ai lọc nổi lượt đặt phòng nào chậm quá 500 ms hay gom số lần hỏng theo loại sự kiện mà không phải viết biểu thức chính quy (regex) mong manh.</li>
  <li><strong>Lộ bí mật, PII và dòng log nặng tới 18 KB ra stdout:</strong> một bạn trong nhóm thêm log "cho dễ gỡ lỗi" rồi trải thẳng <code>req.body</code> (chứa mật khẩu trần), <code>req.headers</code> (chứa mã phiên JWT dạng Bearer), cả object <code>user</code> từ ORM (chứa email, số điện thoại), <code>err.config</code> (chứa chuỗi kết nối CSDL và khoá API), kèm nguyên mảng <code>items</code> 80 thiết bị vào mỗi lượt đặt phòng.</li>
  <li><strong>Biểu đồ lỗi đỏ rực toàn nhiễu:</strong> mấy ca 400 nhập thiếu trường, 401 sai mật khẩu, 404 gõ nhầm mã phòng đều bị ghi ở mức <code>error</code>, chôn vùi cú 503 timeout cơ sở dữ liệu thật.</li>
  <li><strong>RAM tự leo âm thầm và mất đúng dòng log cuối lúc sập:</strong> khi trình thu log (log shipper) trên staging bị chậm, tiến trình Node của LabFlow không hề báo lỗi nhưng bộ nhớ thực (RSS — Resident Set Size) vọt tăng hàng chục MB — và lúc container thoát bằng <code>process.exit(0)</code>, đúng dòng log lỗi chí mạng cuối cùng biến mất không xuống tới đĩa.</li>
</ol>
<p>Hãy tưởng tượng <strong>log có cấu trúc (structured log) giống một cuốn sổ trực bảo vệ in sẵn ô cột cố định</strong> (giờ UTC · mức độ · tên sự kiện · mã người dùng · thời lượng dạng số) thay vì tờ giấy viết văn xuôi tự do. Còn <code>stdout</code> nối qua ống (pipe) giống <strong>băng chuyền chuyển sổ trực sang cho người ghi chép ở phòng bên cạnh</strong>: nếu người bên kia bị nghẽn mà bạn vẫn cứ ném sổ lên băng chuyền mà không nhìn đèn báo đầy (<code>writableNeedDrain</code>), đống sổ sẽ chất ngập ngay trong phòng của <em>chính bạn</em> (vùng nhớ heap của Node.js) cho tới khi sập sàn.</p>
<div class="callout danger">
  <p><strong>Góc bảo mật — kẻ xấu làm gì với kho log bị rò rỉ:</strong> kho log gần như luôn có danh sách người được xem rộng hơn và thời hạn lưu dài hơn cơ sở dữ liệu gốc. Nếu kẻ tấn công chiếm được một tài khoản chỉ-đọc (read-only) trên hệ thống xem log hoặc tệp log xuất ra có chứa <code>req.body.password</code> hay <code>Authorization: Bearer eyJ...</code>, chúng phát lại phiên đăng nhập (session replay) hoặc bẻ mật khẩu ngay lập tức mà không cần đụng tới PostgreSQL. Vì vậy phản ứng đúng khi lỡ log một token là <strong>xoay / thu hồi (rotate) token đó ngay</strong>, không bao giờ chỉ đi xoá dòng log.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 60–90 phút. Bài lab này luyện đủ năm bài nền của Chương 1: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">1.1 Từ console.log tới JSON</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2 Cái gì thuộc về một dòng log</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3 Mức log</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">1.4 Chi phí thật của một dòng log</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">1.5 stdout là một cái ống</a>. Đường ống Docker và xoay vòng file log sẽ học tiếp ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">Chương 2</a>, gắn mã request tự động bằng AsyncLocalStorage ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Chương 3</a>, và tẩy dữ liệu cá nhân trong Sentry ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Chương 7</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Soi hiện trường hỏng</span><span class="lz-d">Chạy bộ route LabFlow đang lỗi và đếm tự động toàn bộ 28 vi phạm Chương 1.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Tự viết logger 2 chế độ</span><span class="lz-d">Phát NDJSON ở prod và bản dễ đọc ở dev với cùng tập trường, 4 mức cứng và cờ <code>isDebug</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Bịt rò rỉ &amp; sửa mức log</span><span class="lz-d">Bỏ PII/bí mật, chặn mảng bằng count, áp phép thử 3 giờ sáng để đạt 0 vi phạm.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Đo chi phí CPU thật</span><span class="lz-d">Chứng minh <code>toISOString()</code> đắt hơn cả JSON, viết <code>fastTs()</code>, kiểm bẫy <code>debug</code> không chắn.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Đo nghẽn ống stdout</span><span class="lz-d">So <code>/dev/null</code>, file và pipe; nhìn RAM và <code>writableLength</code> phình dưới bên đọc chậm.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Chặn trần &amp; xả êm</span><span class="lz-d">Dựng Lớp 3 (bỏ–đếm–báo, giữ <code>error</code>) và chứng minh xả tự nhiên vs <code>process.exit(0)</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi tự chẩn đoán và sửa được một hệ thống log rò rỉ, ồn ào bằng danh sách trường cho phép tường minh (explicit allow-list) và quy ước bốn mức log.</li>
  <li>Tôi tự viết được một logger có cấu trúc hai chế độ không phụ thuộc thư viện ngoài, đúng mẫu <code>src/utils/logger.ts</code> của <code>cuongthai.com</code> (NDJSON ở production, giữ nguyên các trường ở development).</li>
  <li>Tôi đo được chi phí tuần tự hoá bằng <code>process.hrtime.bigint()</code>, tối ưu dấu thời gian bằng <code>fastTs()</code> và đổi nano giây/dòng sang % CPU ở lưu lượng mục tiêu.</li>
  <li>Tôi tái hiện được hiện tượng nghẽn ngược (backpressure) trên ống <code>stdout</code> ngay trên máy cá nhân, chặn trần bộ đệm bằng cơ chế bỏ–đếm–báo có giữ lại <code>error</code>, và tránh mất dòng log cuối khi tiến trình tắt.</li>
</ul>
<div class="callout ok">
  <p><strong>Tiêu chí đạt của cả bài lab:</strong></p>
  <ul>
    <li><code>audit-logs.mjs</code> báo <code>AUDIT RESULT : PASS (0 violations)</code> trên đầu ra production sau khi sửa, dòng dài nhất dưới 512 byte và chỉ còn đúng 1 dòng <code>error</code> (lỗi 503 timeout DB thật).</li>
    <li><code>02-query-logs.mjs</code> lọc đúng theo <code>userId</code>, tính trung bình trên trường số <code>ms &gt; 500</code> và gom nhóm sạch theo <code>msg</code> cố định mà không cần regex.</li>
    <li>Phép đo của bạn xác nhận <code>fastTs()</code> nhanh hơn <code>new Date().toISOString()</code> và <code>if (logger.isDebug)</code> giảm chi phí <code>logger.debug()</code> ở production hàng trăm tới hàng nghìn lần.</li>
    <li>Phép thử nghẽn ống chứng minh Lớp 3 ghìm <code>writableLength</code> quanh ngưỡng 2 MB, giữ đủ cả 3 dòng <code>error</code>, phát cảnh báo <code>warn</code> báo số dòng đã bỏ, và thoát tự nhiên giao đủ 100% dòng kể cả <code>FATAL_CRASH_MARKER</code>.</li>
  </ul>
</div>
<h4>Nộp bài (Danh sách sản phẩm cần nộp)</h4>
<p>Gom đủ các tệp sau trong thư mục làm bài khi nộp hoặc tự chấm để mọi tiêu chí trong rubric đều có bằng chứng kiểm chứng:</p>
<ul>
  <li><code>chan-doan.md</code> — báo cáo chẩn đoán Nhiệm vụ 1 (tóm tắt kết quả audit ban đầu, giải thích vì sao 8 request sinh ra 15 dòng, và đủ 6 nhóm lỗi kèm vị trí route/dòng trong <code>labflow-routes.mjs</code>).</li>
  <li><code>logger.mjs</code> — logger có cấu trúc hai chế độ hoàn chỉnh (<code>log()</code> + 4 mức cứng ném <code>RangeError</code>, <code>isDebug</code>, <code>fastTs()</code>, Lớp phòng thủ 3 chặn trần bộ đệm).</li>
  <li><code>labflow-routes.mjs</code> — các route đã làm sạch, vượt qua <code>audit-logs.mjs</code> với 0 vi phạm và đủ tên trường bắt buộc để truy vấn.</li>
  <li><code>04-bench-logger.mjs</code> — kịch bản benchmark đủ 3 phần (tuần tự hoá + <code>fastTs()</code>, bảng % CPU ở 500 rps, đo bẫy <code>debug</code> có chắn vs không chắn).</li>
  <li><strong>4 ảnh chụp hoặc tệp output terminal</strong>: (1) <code>audit-logs.mjs</code> PASS + <code>02-query-logs.mjs</code> + kiểm <code>RangeError</code> cho mức sai + kiểm bộ lọc Sentry 5xx, (2) <code>04-bench-logger.mjs</code>, (3) <code>05-dest-bench.mjs</code> + <code>05-pipe-flood.mjs</code>, và (4) <code>06-exit-vs-drain.mjs</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ (macOS, Linux hoặc Windows — không cần cài gói npm nào và không cần mở cổng mạng). Mọi tệp dùng module có sẵn của Node (<code>node:fs</code>, <code>node:child_process</code>, <code>node:readline</code>, <code>node:os</code>, <code>node:path</code>). Mọi output và số đo trong bài này được đo thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>) — con số tuyệt đối về nano giây hay MB RAM trên máy bạn sẽ khác, vì vậy hãy kiểm theo tỷ lệ và bất biến ghi trong từng mục "Đạt khi".</p>
<p>Thư mục khung khởi đầu <code>chay/obs-lab-1/khoi-dau/</code> (khối 📦 bên dưới sẽ tạo nó):</p>
<pre><code class="language-text">chay/obs-lab-1/khoi-dau/
├── logger.mjs            # TODO: logger JSON 2 chế độ, 4 mức, fastTs(), Lớp phòng thủ 3
├── labflow-routes.mjs    # ĐANG HỎNG: 6 kiểu lỗi Chương 1 cần chẩn đoán và sửa
├── 01-run-routes.mjs     # Chạy mô phỏng 8 lượt request thật vào LabFlow
├── 02-query-logs.mjs     # Truy vấn luồng NDJSON không cần regex (kiểm Nhiệm vụ 2)
├── audit-logs.mjs        # Bộ kiểm tự động 6 quy tắc log Chương 1
├── 04-bench-logger.mjs   # TODO: thêm fastTs(), bảng CPU% 500 rps, phép đo bẫy debug
├── 05-dest-bench.mjs     # Đo 3 đích /dev/null vs FILE vs PIPE (Nhiệm vụ 5)
├── slow-reader.mjs       # Giả lập trình thu log chậm thuần Node (chạy mọi hệ điều hành)
├── 05-pipe-flood.mjs     # Xả đơn (--single, Nhiệm vụ 5) + bộ điều phối sẵn 3 kịch bản A/B/C (Nhiệm vụ 6)
└── 06-exit-vs-drain.mjs  # Chứng minh process.exit(0) làm mất log cuối vs xả tự nhiên</code></pre>


<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-obs-1/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu obs-lab-1 (10 tệp khởi đầu)
mkdir -p lab-obs-1 &amp;&amp; cd lab-obs-1
mkdir -p chay/obs-lab-1/khoi-dau

cat &gt; chay/obs-lab-1/khoi-dau/01-run-routes.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/01-run-routes.mjs
// Chạy mô phỏng 8 lượt request thật vào LabFlow để kiểm tra dòng log phát ra.
import { createLogger } from './logger.mjs';
import { createRoutes } from './labflow-routes.mjs';

const env = process.argv.includes('--dev') ? 'development' : 'production';
const logger = createLogger({ env });
const routes = createRoutes(logger);

const makeItems = (n) =&gt;
  Array.from({ length: n }, (_, i) =&gt; ({
    equipmentId: &#96;eq_&#36;{i + 1}&#96;,
    name: &#96;Sensor Kit #&#36;{i + 1}&#96;,
    serial: &#96;SN-2026-&#36;{String(i + 1).padStart(4, '0')}&#96;,
  }));

const userA = {
  id: 'u_102',
  email: 'cuong.se@fpt.edu.vn',
  phone: '0901234567',
  role: 'student',
};

const userB = {
  id: 'u_205',
  email: 'an.se@fpt.edu.vn',
  phone: '0909876543',
  role: 'lecturer',
};

const authHeaders = {
  authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.labflow_secret_payload.sig',
  'x-token-id': 'jti_9a2f',
};

// 1. Đăng nhập thành công
routes.login({
  body: { email: userA.email, password: 'LabFlow@2026!' },
  user: userA,
  simulatedMs: 38,
});

// 2. Đăng nhập sai mật khẩu (401)
routes.login({
  body: { email: userA.email, password: 'wrong-password-123' },
  user: userA,
  simulatedMs: 24,
});

// 3. Tạo lịch mượn 80 thiết bị (nhanh)
routes.createBooking({
  bookingId: 'bk_501',
  user: userA,
  headers: authHeaders,
  body: { roomId: 'lab_301', items: makeItems(80) },
  simulatedMs: 145,
});

// 4. Tạo lịch mượn chậm (842 ms &gt; 500 ms)
routes.createBooking({
  bookingId: 'bk_502',
  user: userB,
  headers: authHeaders,
  body: { roomId: 'lab_402', items: makeItems(12) },
  simulatedMs: 842,
});

// 5. Thiếu roomId (400 validation)
routes.createBooking({
  bookingId: 'bk_503',
  user: userA,
  headers: authHeaders,
  body: { items: makeItems(2) },
  simulatedMs: 6,
});

// 6. Tra phòng không tồn tại (404)
routes.getRoom({
  params: { id: 'lab_999' },
  user: userA,
  roomNotFound: true,
  simulatedMs: 9,
});

// 7. Redis lỗi nhẹ, rơi về PostgreSQL vẫn trả 200 (warn)
routes.getRoom({
  params: { id: 'lab_301' },
  user: userB,
  cacheMissFallback: true,
  simulatedMs: 615,
});

// 8. Database timeout thật (503 -&gt; error)
routes.getRoom({
  params: { id: 'lab_301' },
  user: userA,
  dbTimeout: true,
  simulatedMs: 3005,
});
EOF

cat &gt; chay/obs-lab-1/khoi-dau/02-query-logs.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/02-query-logs.mjs
// Bộ truy vấn NDJSON không dùng regex — dùng để kiểm chứng logger của bạn sau Nhiệm vụ 2 &amp; 3.
import fs from 'node:fs';

const input = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : fs.readFileSync(0, 'utf8');

const events = input
  .split('&#92;n')
  .filter((l) =&gt; l.trim().length &gt; 0)
  .map((l) =&gt; JSON.parse(l));

const byUser = events.filter((e) =&gt; e.userId === 'u_102');
console.log(&#96;Q1. Events for userId="u_102" (&#36;{byUser.length}):&#96;);
for (const e of byUser) {
  console.log(&#96;  [&#36;{e.level}] &#36;{e.msg} (status=&#36;{e.statusCode}, ms=&#36;{e.ms})&#96;);
}

const slow = events.filter((e) =&gt; typeof e.ms === 'number' &amp;&amp; e.ms &gt; 500);
const avgSlowMs = slow.length ? Math.round(slow.reduce((sum, e) =&gt; sum + e.ms, 0) / slow.length) : 0;
console.log(&#96;Q2. Events with ms &gt; 500 (&#36;{slow.length}, avg=&#36;{avgSlowMs} ms):&#96;);
for (const e of slow) {
  console.log(&#96;  [&#36;{e.level}] &#36;{e.msg} (room=&#36;{e.roomId ?? '-'}, ms=&#36;{e.ms})&#96;);
}

const counts = new Map();
for (const e of events) {
  counts.set(e.msg, (counts.get(e.msg) ?? 0) + 1);
}
console.log('Q3. Event counts grouped by stable msg:');
for (const [msg, n] of counts) {
  console.log(&#96;  &#36;{msg.padEnd(28)}: &#36;{n}&#96;);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/04-bench-logger.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/04-bench-logger.mjs
// Khung đo chi phí tuần tự hoá log (Bài 1.4) + kiểm chứng bẫy debug không chắn (Bài 1.3).
// TODO (Nhiệm vụ 4):
// 1. Export fastTs() từ ./logger.mjs rồi import { createLogger, fastTs } from './logger.mjs'.
// 2. Thêm phép đo thứ 5: "JSON + fastTs()" và tính % tiết kiệm so với toISOString().
// 3. In bảng ngân sách CPU ở 500 rps cho 1, 5, 20, 100 dòng/request.
// 4. Dựng prodLogger = createLogger({ env: 'production' }) và đo 5.000 lượt
//    logger.debug() KHÔNG chắn vs CÓ chắn if (prodLogger.isDebug) với bigCatalog bên dưới.

// TODO: sau khi viết xong fastTs() trong logger.mjs, mở comment dòng sau:
// import { createLogger, fastTs } from './logger.mjs';

const N = 200_000;
const ctx = { userId: 'u_102', route: '/api/v1/bookings', roomId: 'lab_301', ms: 42, ok: true };

// Cùng mảng danh mục 120 thiết bị như BIG_CATALOG trong labflow-routes.mjs (dùng cho Phần 3)
const bigCatalog = Array.from({ length: 120 }, (_, i) =&gt; ({
  sku: &#96;EQ-&#36;{1000 + i}&#96;,
  name: &#96;Oscilloscope Unit #&#36;{i + 1}&#96;,
  notes: 'x'.repeat(80),
}));

function bench(label, iterations, fn) {
  fn(); // làm nóng JIT
  const t0 = process.hrtime.bigint();
  let sink = '';
  for (let i = 0; i &lt; iterations; i++) {
    const r = fn();
    if (typeof r === 'string') sink = r;
  }
  const elapsedNs = Number(process.hrtime.bigint() - t0);
  const nsPerOp = Math.round(elapsedNs / iterations);
  const totalMs = (elapsedNs / 1e6).toFixed(1);
  if (sink === '__impossible__') console.log(sink);
  console.log(
    &#96;&#36;{label.padEnd(34)} &#36;{String(nsPerOp).padStart(6)} ns/op   &#36;{String(totalMs).padStart(6)} ms for &#36;{iterations}&#96;
  );
  return nsPerOp;
}

console.log('=== 1. Serialization cost (N = 200,000) ===');
bench('plain string, no context', N, () =&gt; '[info] booking created');
bench('template + context', N, () =&gt; &#96;[info] booking created u=&#36;{ctx.userId} r=&#36;{ctx.route} ms=&#36;{ctx.ms}&#96;);
bench('JSON.stringify (static ts)', N, () =&gt;
  JSON.stringify({ ts: '2026-12-06T10:00:00.000Z', level: 'info', msg: 'booking created', ...ctx })
);
const nsIso = bench('JSON + new Date().toISOString()', N, () =&gt;
  JSON.stringify({ ts: new Date().toISOString(), level: 'info', msg: 'booking created', ...ctx })
);

// TODO (Phần 1): thêm phép đo bench('JSON + fastTs()', N, ...) để lấy nsFast

// TODO (Phần 2): in === 2. CPU budget at 500 rps (1 core = 1e9 ns/s) ===
// với [1, 5, 20, 100] dòng/req theo công thức (nsPerOp * linesPerSec) / 1e9 * 100

// TODO (Phần 3): in === 3. Trap check: unguarded vs guarded logger.debug() in production (N = 5,000) ===
// const prodLogger = createLogger({ env: 'production' });
// Dùng M = 5_000 và bigCatalog đã khai báo sẵn ở trên để đo 2 nhánh không chắn vs có chắn if (prodLogger.isDebug).
void nsIso;
void bigCatalog;
EOF

cat &gt; chay/obs-lab-1/khoi-dau/05-dest-bench.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/05-dest-bench.mjs
// Đo cùng 20.000 dòng JSON ra 3 đích đến: /dev/null, file thật, và pipe (Nhiệm vụ 5).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

if (process.argv.includes('--worker')) {
  const N = 20_000;
  const line =
    JSON.stringify({
      ts: '2026-12-06T10:00:00.000Z',
      level: 'info',
      msg: 'booking created',
      route: '/api/v1/bookings',
      userId: 'u_102',
      ms: 42,
    }) + '&#92;n';

  const t0 = process.hrtime.bigint();
  for (let i = 0; i &lt; N; i++) {
    process.stdout.write(line);
  }
  const queuedAfterLoop = process.stdout.writableLength;

  process.stdout.write('', () =&gt; {
    const ns = Number(process.hrtime.bigint() - t0);
    const ms = (ns / 1e6).toFixed(1);
    const nsPerLine = Math.round(ns / N);
    const linesPerSec = Math.round((N * 1e9) / ns);
    process.stderr.write(
      &#96;&#36;{ms.padStart(5)} ms | &#36;{String(nsPerLine).padStart(5)} ns/line | &#36;{linesPerSec.toLocaleString('en-US').padStart(9)} lines/s | queuedAfterLoop=&#36;{queuedAfterLoop} B&#92;n&#96;
    );
  });
} else {
  const self = new URL(import.meta.url).pathname;
  const tmpFile = path.join(os.tmpdir(), &#96;obs-lab-1-dest-&#36;{process.pid}.log&#96;);

  const nullPath = process.platform === 'win32' ? 'NUL' : '/dev/null';
  const fdNull = fs.openSync(nullPath, 'w');
  const rNull = spawnSync(process.execPath, [self, '--worker'], { stdio: ['ignore', fdNull, 'pipe'] });
  fs.closeSync(fdNull);

  const fdFile = fs.openSync(tmpFile, 'w');
  const rFile = spawnSync(process.execPath, [self, '--worker'], { stdio: ['ignore', fdFile, 'pipe'] });
  fs.closeSync(fdFile);
  fs.rmSync(tmpFile, { force: true });

  const rPipe = spawnSync(process.execPath, [self, '--worker'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 32 * 1024 * 1024,
  });
  const pipeLines = rPipe.stdout.toString('utf8').split('&#92;n').filter(Boolean).length;

  console.log('Destination benchmark (20,000 JSON lines, flushed):');
  console.log(&#96;/dev/null : &#36;{rNull.stderr.toString().trim()}&#96;);
  console.log(&#96;FILE      : &#36;{rFile.stderr.toString().trim()}&#96;);
  console.log(&#96;PIPE      : &#36;{rPipe.stderr.toString().trim()} (received=&#36;{pipeLines})&#96;);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
// Hai chế độ chạy:
// 1) Nhiệm vụ 5 (xả đơn 120.000 dòng để nối ống sang slow-reader.mjs):
//      node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs --single | node chay/obs-lab-1/khoi-dau/slow-reader.mjs 1000 10
// 2) Nhiệm vụ 6 (bộ điều phối có sẵn so 3 kịch bản A/B/C trên 250.000 dòng):
//      node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
import { spawn } from 'node:child_process';
import { createLogger } from './logger.mjs';

const SINGLE_TOTAL = 120_000;
const COMPARE_TOTAL = 250_000;

const rawLine =
  JSON.stringify({
    ts: '2026-12-06T10:00:00.000Z',
    level: 'info',
    msg: 'booking created',
    route: '/api/v1/bookings',
    userId: 'u_102',
    roomId: 'lab_301',
    ms: 42,
  }) + '&#92;n';

const rssMb = () =&gt; (process.memoryUsage().rss / 1048576).toFixed(1);

if (process.argv.includes('--single')) {
  // Chế độ Nhiệm vụ 5: ghi trần 120.000 dòng ra stdout để nối pipe sang slow-reader.mjs
  const rssBefore = rssMb();
  for (let i = 0; i &lt; SINGLE_TOTAL; i++) {
    process.stdout.write(rawLine);
  }
  const rssAfter = rssMb();
  process.stderr.write(
    &#96;[flood] lines=&#36;{SINGLE_TOTAL} | RSS &#36;{rssBefore} MB -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} bytes | writableNeedDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
  );
} else if (process.argv.includes('--worker')) {
  const mode = process.argv.includes('--guarded') ? 'guarded' : 'raw';
  const rssBefore = rssMb();

  if (mode === 'raw') {
    for (let i = 0; i &lt; COMPARE_TOTAL; i++) {
      process.stdout.write(rawLine);
    }
    const rssAfter = rssMb();
    process.stderr.write(
      &#96;mode=raw     | lines=&#36;{COMPARE_TOTAL} | RSS &#36;{rssBefore} -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} B | needDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
    );
  } else {
    // TODO (Nhiệm vụ 6): sau khi cài xong Lớp phòng thủ 3 trong logger.mjs:
    // 1. Tạo logger với maxBufferedBytes: 2 * 1024 * 1024 (env: 'production').
    // 2. Trong vòng lặp i = 0 .. COMPARE_TOTAL - 1:
    //    - Cứ mỗi 80.000 dòng (i &gt; 0 &amp;&amp; i % 80_000 === 0 -&gt; 3 dòng tại 80.000, 160.000, 240.000),
    //      gọi logger.error('database query failed', { roomId: 'lab_301', statusCode: 503, errorCode: 'ETIMEDOUT' }).
    //    - Các dòng còn lại gọi logger.info('booking created', { route: '/api/v1/bookings', userId: 'u_102', roomId: 'lab_301', ms: 42 }).
    // 3. Đọc totalDropped từ logger.getStats() và in thống kê ra stderr.
    const logger = createLogger({ env: 'production', maxBufferedBytes: 2 * 1024 * 1024 });
    for (let i = 0; i &lt; COMPARE_TOTAL; i++) {
      if (i &gt; 0 &amp;&amp; i % 80_000 === 0) {
        logger.error('database query failed', { roomId: 'lab_301', statusCode: 503, errorCode: 'ETIMEDOUT' });
      } else {
        logger.info('booking created', {
          route: '/api/v1/bookings',
          userId: 'u_102',
          roomId: 'lab_301',
          ms: 42,
        });
      }
    }
    const rssAfter = rssMb();
    const stats = logger.getStats();
    const totalDropped = stats.totalDropped ?? stats.dropped ?? 0;
    process.stderr.write(
      &#96;mode=guarded | attempted=&#36;{COMPARE_TOTAL} | dropped=&#36;{totalDropped} | RSS &#36;{rssBefore} -&gt; &#36;{rssAfter} MB | writableLength=&#36;{process.stdout.writableLength} B | needDrain=&#36;{process.stdout.writableNeedDrain}&#92;n&#96;
    );
  }
} else {
  // Bộ điều phối 3 kịch bản (Nhiệm vụ 6): tự spawn tiến trình con --worker qua pipe
  const self = new URL(import.meta.url).pathname;

  function runCase(label, workerArgs, slow) {
    return new Promise((resolve, reject) =&gt; {
      const child = spawn(process.execPath, [self, '--worker', ...workerArgs], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let errText = '';
      let linesReceived = 0;
      let errorLines = 0;
      let dropNotice = '';
      let leftover = '';

      child.stderr.on('data', (d) =&gt; (errText += d.toString()));

      const processChunk = (chunk) =&gt; {
        const text = leftover + chunk.toString('utf8');
        const parts = text.split('&#92;n');
        leftover = parts.pop() ?? '';
        for (const l of parts) {
          if (!l) continue;
          linesReceived++;
          if (l.includes('"level":"error"')) errorLines++;
          if (l.includes('logs dropped due to stdout backpressure')) dropNotice = l;
        }
      };

      if (!slow) {
        child.stdout.on('data', processChunk);
      } else {
        child.stdout.on('data', (chunk) =&gt; {
          processChunk(chunk);
          child.stdout.pause();
          setTimeout(() =&gt; child.stdout.resume(), 8);
        });
      }

      child.on('error', reject);
      child.on('close', () =&gt; {
        if (leftover.trim()) linesReceived++;
        console.log(&#96;--- &#36;{label} ---&#96;);
        console.log(&#96;  writer : &#36;{errText.trim()}&#96;);
        console.log(&#96;  reader : received=&#36;{linesReceived} lines (errorLines=&#36;{errorLines})&#96;);
        if (dropNotice) console.log(&#96;  notice : &#36;{dropNotice}&#96;);
        resolve();
      });
    });
  }

  await runCase('A. Raw stdout + FAST reader', [], false);
  await runCase('B. Raw stdout + SLOW reader (backpressure!)', [], true);
  await runCase('C. Guarded logger (2 MB cap) + SLOW reader', ['--guarded'], true);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs
// Chứng minh bẫy Bài 1.5 trên chính ./logger.mjs của bạn: process.exit(0) vs xả tự nhiên.
import { spawn } from 'node:child_process';
import { createLogger } from './logger.mjs';

const BURST = 10_000;

if (process.argv.includes('--worker')) {
  const hardExit = process.argv.includes('--hard-exit');
  const logger = createLogger({ env: 'production' });

  for (let i = 0; i &lt; BURST; i++) {
    logger.info('booking created', { seq: i, userId: 'u_102', roomId: 'lab_301', ms: 42 });
  }
  logger.error('FATAL_CRASH_MARKER', { reason: 'db_pool_exhausted', statusCode: 503 });

  if (hardExit) {
    process.exit(0);
  }
} else {
  const self = new URL(import.meta.url).pathname;

  function runExitTest(label, hardExit) {
    return new Promise((resolve, reject) =&gt; {
      const args = [self, '--worker', ...(hardExit ? ['--hard-exit'] : [])];
      const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });

      let lines = 0;
      let sawCrashMarker = false;
      let leftover = '';

      child.stdout.on('data', (chunk) =&gt; {
        const text = leftover + chunk.toString('utf8');
        const parts = text.split('&#92;n');
        leftover = parts.pop() ?? '';
        for (const l of parts) {
          if (!l) continue;
          lines++;
          if (l.includes('FATAL_CRASH_MARKER')) sawCrashMarker = true;
        }
        child.stdout.pause();
        setTimeout(() =&gt; child.stdout.resume(), 5);
      });

      child.on('error', reject);
      child.on('close', (code) =&gt; {
        if (leftover.trim()) {
          lines++;
          if (leftover.includes('FATAL_CRASH_MARKER')) sawCrashMarker = true;
        }
        const expected = BURST + 1;
        const lost = expected - lines;
        console.log(
          &#96;&#36;{label.padEnd(28)} | exit=&#36;{code} | received=&#36;{lines}/&#36;{expected} (lost=&#36;{lost}) | sawFatalLog=&#36;{sawCrashMarker}&#96;
        );
        resolve();
      });
    });
  }

  console.log('=== Graceful drain vs process.exit(0) over a pipe ===');
  await runExitTest('A. process.exit(0)', true);
  await runExitTest('B. natural event-loop drain', false);
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/audit-logs.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/audit-logs.mjs
// Bộ kiểm tự động 6 quy tắc Chương 1 trên đầu ra log (đọc từ stdin hoặc tệp).
import fs from 'node:fs';

const input = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : fs.readFileSync(0, 'utf8');

const lines = input.split('&#92;n').filter((l) =&gt; l.trim().length &gt; 0);
const ALLOWED_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
const SECRET_RE = /("password"&#92;s*:|Bearer&#92;s+eyJ|eyJhbGci|@fpt&#92;.edu&#92;.vn|090&#92;d{7}|sk_live_|postgres:&#92;/&#92;/[^@&#92;s]+@)/i;
const INTERP_MSG_RE = /(u_&#92;d+|bk_&#92;d+|lab_&#92;d+|@fpt&#92;.edu&#92;.vn)/;
const ISO_UTC_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}T&#92;d{2}:&#92;d{2}:&#92;d{2}&#92;.&#92;d{3}Z&#36;/;

const violations = {
  invalidJson: 0,
  badCoreFields: 0,
  interpolatedMsg: 0,
  secretOrPii: 0,
  unboundedLine: 0,
  client4xxAsError: 0,
  nonNumericMs: 0,
};

let maxBytes = 0;
let errorCount = 0;

for (const line of lines) {
  const bytes = Buffer.byteLength(line, 'utf8');
  if (bytes &gt; maxBytes) maxBytes = bytes;
  if (bytes &gt; 512) violations.unboundedLine++;
  if (SECRET_RE.test(line)) violations.secretOrPii++;

  let obj;
  try {
    obj = JSON.parse(line);
  } catch {
    violations.invalidJson++;
    continue;
  }

  if (
    typeof obj.ts !== 'string' ||
    !ISO_UTC_RE.test(obj.ts) ||
    !ALLOWED_LEVELS.has(obj.level) ||
    typeof obj.msg !== 'string' ||
    obj.msg.length === 0
  ) {
    violations.badCoreFields++;
  }

  if (typeof obj.msg === 'string' &amp;&amp; INTERP_MSG_RE.test(obj.msg)) {
    violations.interpolatedMsg++;
  }

  if (obj.level === 'error') {
    errorCount++;
    if (typeof obj.statusCode === 'number' &amp;&amp; obj.statusCode &gt;= 400 &amp;&amp; obj.statusCode &lt; 500) {
      violations.client4xxAsError++;
    }
  }

  if ('ms' in obj &amp;&amp; typeof obj.ms !== 'number') {
    violations.nonNumericMs++;
  }
}

const totalViolations = Object.values(violations).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;Lines inspected : &#36;{lines.length}&#96;);
console.log(&#96;Max line bytes  : &#36;{maxBytes} B (limit: 512 B)&#96;);
console.log(&#96;Error lines     : &#36;{errorCount}&#96;);
console.log('--- Violations ---');
for (const [k, v] of Object.entries(violations)) {
  console.log(&#96;  &#36;{k.padEnd(18)}: &#36;{v}&#96;);
}
console.log(&#96;AUDIT RESULT    : &#36;{totalViolations === 0 ? 'PASS (0 violations)' : &#96;FAIL (&#36;{totalViolations} violations)&#96;}&#96;);
EOF

cat &gt; chay/obs-lab-1/khoi-dau/labflow-routes.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/labflow-routes.mjs
// Mã nguồn ĐANG HỎNG của nhóm LabFlow — chứa đầy đủ các lỗi thực tế của Chương 1.
// Nhiệm vụ của bạn (Nhiệm vụ 1 &amp; 3): phát hiện và sửa sạch toàn bộ 6 kiểu lỗi.

const BIG_CATALOG = Array.from({ length: 120 }, (_, i) =&gt; ({
  sku: &#96;EQ-&#36;{1000 + i}&#96;,
  name: &#96;Oscilloscope Unit #&#36;{i + 1}&#96;,
  calibrationNotes: 'x'.repeat(80),
}));

export function createRoutes(logger) {
  return {
    // 1. POST /api/v1/auth/login
    login(req) {
      // TODO: Đừng bao giờ log req.body (lộ password) hay user object (lộ email/phone)!
      logger.info(&#96;login attempt for &#36;{req.body.email}&#96;, { body: req.body });

      if (req.body.password !== 'LabFlow@2026!') {
        // TODO: 401 là lỗi phía client — có đáng gọi dậy lúc 3 giờ sáng không?
        logger.error(&#96;login failed for &#36;{req.body.email}&#96;, {
          statusCode: 401,
          body: req.body,
        });
        return { status: 401, body: { error: 'Invalid credentials' } };
      }

      logger.info('login succeeded', { user: req.user, ms: &#96;&#36;{req.simulatedMs}ms&#96; });
      return { status: 200, body: { ok: true } };
    },

    // 2. POST /api/v1/bookings
    createBooking(req) {
      // TODO: Snapshot tốn CPU vẫn chạy dù production bỏ debug — cần chắn bằng if (logger.isDebug)
      logger.debug('booking catalog snapshot', {
        snapshot: JSON.parse(JSON.stringify(BIG_CATALOG)),
      });

      if (!req.body.roomId) {
        // TODO: 400 validation failed không phải bug hệ thống — không được để mức error!
        logger.error(&#96;booking validation failed for &#36;{req.user.id}&#96;, {
          statusCode: 400,
          headers: req.headers,
        });
        return { status: 400, body: { error: 'roomId is required' } };
      }

      // TODO: Không trải req.headers (chứa Authorization Bearer JWT) và không log nguyên mảng items (không giới hạn)!
      console.log(
        &#96;User &#36;{req.user.id} created booking &#36;{req.bookingId} for room &#36;{req.body.roomId} (&#36;{req.body.items.length} items) in &#36;{req.simulatedMs}ms&#96;
      );
      logger.info(&#96;booking created &#36;{req.bookingId}&#96;, {
        user: req.user,
        headers: req.headers,
        items: req.body.items,
        ms: &#96;&#36;{req.simulatedMs}ms&#96;,
      });
      return { status: 201, body: { bookingId: req.bookingId } };
    },

    // 3. GET /api/v1/rooms/:id
    getRoom(req) {
      if (req.roomNotFound) {
        // TODO: 404 là lỗi client gõ sai mã phòng — không phải error!
        logger.error(&#96;room not found: &#36;{req.params.id}&#96;, {
          statusCode: 404,
          roomId: req.params.id,
          userId: req.user.id,
        });
        return { status: 404, body: { error: 'Room not found' } };
      }

      if (req.cacheMissFallback) {
        // Hệ thống tự rơi về DB và vẫn trả 200 -&gt; mức nào hứa "tự hồi được nhưng cần theo dõi xu hướng"?
        logger.error('redis cache unavailable, fell back to postgres', {
          roomId: req.params.id,
          ms: req.simulatedMs,
        });
        return { status: 200, body: { roomId: req.params.id, source: 'postgres' } };
      }

      if (req.dbTimeout) {
        // TODO: Đây mới là 503 thật sự (mức error), NHƯNG đừng trải err.config vì nó chứa x-api-key!
        const err = {
          code: 'ETIMEDOUT',
          config: {
            url: 'postgres://labflow:supersecret@db:5432/labflow',
            headers: { 'x-api-key': 'sk_live_labflow_987654321' },
          },
        };
        logger.error('database query failed', {
          statusCode: 503,
          roomId: req.params.id,
          config: err.config,
        });
        return { status: 503, body: { error: 'Service unavailable' } };
      }

      return { status: 200, body: { roomId: req.params.id, source: 'redis' } };
    },
  };
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/logger.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/logger.mjs
// Khung khởi đầu: logger này đang in văn xuôi, thiếu cấu trúc JSON, thiếu fastTs(),
// thiếu phân tách dev/prod, thiếu isDebug, và chưa có lớp phòng thủ bộ đệm stdout.

export function createLogger({ env = 'production', maxBufferedBytes = 0 } = {}) {
  // TODO (Nhiệm vụ 2):
  // 1. Chỉ cho phép 4 mức: debug, info, warn, error; ném RangeError nếu emit/log nhận mức khác (vd 'notice', 'fatal').
  // 2. Đặt isDebug = env !== 'production' để chỗ gọi có thể chắn ngữ cảnh đắt.
  // 3. Viết fastTs() nhớ đệm phần giây ISO (19 ký tự đầu) rồi nối .mmmZ (Nhiệm vụ 4).
  // 4. Trong emit(level, msg, context):
  //    - Kiểm ALLOWED_LEVELS.has(level), nếu sai thì throw new RangeError(...).
  //    - Bỏ debug khi env === 'production'.
  //    - Thêm Lớp 3 phòng thủ nghẽn stdout (Nhiệm vụ 6): khi maxBufferedBytes &gt; 0
  //      và process.stdout.writableLength &gt; maxBufferedBytes, đếm dropped++ và bỏ
  //      dòng nếu level !== 'error'; khi áp lực giảm dưới ngưỡng/2 thì báo warn rồi reset.
  //    - Dựng record { ts, level, msg, ...(context || {}) }.
  //    - Nếu env === 'production': in JSON.stringify(record) + '&#92;n' ra process.stdout.
  //    - Nếu env !== 'production': in &#96;[&#36;{record.ts}] &#36;{level.toUpperCase().padEnd(5)} &#36;{msg}&#96; + context JSON.

  function emit(level, msg, context) {
    // Bản hỏng ban đầu: in văn xuôi bằng console.log, không kiểm mức
    console.log(&#96;[&#36;{level.toUpperCase()}] &#36;{msg}&#96;, context ? JSON.stringify(context) : '');
  }

  return {
    isDebug: true, // TODO: đổi theo env
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit('debug', msg, ctx),
    info: (msg, ctx) =&gt; emit('info', msg, ctx),
    warn: (msg, ctx) =&gt; emit('warn', msg, ctx),
    error: (msg, ctx) =&gt; emit('error', msg, ctx),
    getStats: () =&gt; ({ dropped: 0 }),
  };
}
EOF

cat &gt; chay/obs-lab-1/khoi-dau/slow-reader.mjs &lt;&lt;'EOF'
// chay/obs-lab-1/khoi-dau/slow-reader.mjs
// Mô phỏng một trình thu log bị tụt lại (ngủ pauseMs sau mỗi pauseEvery dòng).
// Thuần Node.js — chạy giống nhau trên macOS, Linux và Windows.
import readline from 'node:readline';

const pauseEvery = Number(process.argv[2] ?? 1000);
const pauseMs = Number(process.argv[3] ?? 10);

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let count = 0;
let closed = false;
let timer = null;

rl.on('line', () =&gt; {
  count++;
  if (count % pauseEvery === 0) {
    rl.pause();
    timer = setTimeout(() =&gt; {
      if (!closed) rl.resume();
    }, pauseMs);
  }
});

rl.on('close', () =&gt; {
  closed = true;
  if (timer) clearTimeout(timer);
  process.stderr.write(&#96;[slow-reader] received &#36;{count} lines&#92;n&#96;);
});
EOF</code></pre>

<p>Kiểm phiên bản Node và danh sách tệp khởi đầu trước khi sửa:</p>
<pre><code class="language-bash">node --version
ls -la chay/obs-lab-1/khoi-dau/</code></pre>
<p>Đây là khung khởi đầu trong <code>chay/obs-lab-1/khoi-dau/logger.mjs</code> nơi bạn sẽ bắt đầu xây logger chuẩn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/khoi-dau/logger.mjs</span>
export function createLogger({ env = &#39;production&#39;, maxBufferedBytes = 0 } = {}) {
  <span class="tok-comment">// TODO (Nhiệm vụ 2, 4, 6):</span>
  <span class="tok-comment">// 1. Chỉ cho phép 4 mức: debug, info, warn, error; đặt isDebug = env !== &#39;production&#39;</span>
  <span class="tok-comment">// 2. Viết fastTs() nhớ đệm 19 ký tự đầu của giây ISO UTC</span>
  <span class="tok-comment">// 3. Phát NDJSON ở production và [ts] LEVEL msg {ctx} ở development</span>
  <span class="tok-comment">// 4. Thêm Lớp 3 chặn trần bộ đệm stdout (bỏ dòng khác error, đếm, phát warn khi hồi)</span>
  function emit(level, msg, context) {
    console.log(&#96;[&#36;{level.toUpperCase()}] &#36;{msg}&#96;, context ? JSON.stringify(context) : &#39;&#39;);
  }
  return {
    isDebug: true,
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit(&#39;debug&#39;, msg, ctx),
    info: (msg, ctx) =&gt; emit(&#39;info&#39;, msg, ctx),
    warn: (msg, ctx) =&gt; emit(&#39;warn&#39;, msg, ctx),
    error: (msg, ctx) =&gt; emit(&#39;error&#39;, msg, ctx),
    getStats: () =&gt; ({ dropped: 0 }),
  };
}</code></pre>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Route LabFlow</span><span class="lz-v">Chọn danh sách trường an toàn (không <code>req.body</code>, không mảng <code>items</code>), chắn <code>if (logger.isDebug)</code>, chọn mức theo phép thử 3 giờ sáng.</span></div>
  <div class="lz-layer"><span class="lz-k">logger.mjs</span><span class="lz-v">Đóng dấu <code>fastTs()</code>, khoá cứng 4 mức, kiểm trần <code>writableLength</code> Lớp 3, tuần tự hoá NDJSON ở prod.</span></div>
  <div class="lz-layer"><span class="lz-k">fd 1 (stdout)</span><span class="lz-v">Ghi đồng bộ khi trỏ file hoặc TTY; <strong>ghi không đồng bộ, đệm trong heap Node</strong> khi nối qua ống tới trình thu log hoặc Docker daemon.</span></div>
  <div class="lz-layer"><span class="lz-k">Bên đọc / Docker</span><span class="lz-v">Đọc đầu kia ống (<code>slow-reader.mjs</code> trong lab; trình <code>json-file</code> của Docker ở production). Bên này chậm thì áp lực dồn ngược về RAM app.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tái hiện hiện trường log hỏng của LabFlow và chạy bộ kiểm tự động</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi sửa một dòng mã nào, kỹ năng chẩn đoán sự cố thật luôn bắt đầu bằng việc chụp lại đầu ra đang lỗi và đếm rõ từng sai phạm (áp dụng <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Bài 1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a>).</p>
<p><strong>Việc cần làm:</strong> Chạy kịch bản mô phỏng 8 request trên khung khởi đầu, lưu đầu ra vào tệp, xem 4 dòng đầu rồi chạy <code>audit-logs.mjs</code>:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; chay/obs-lab-1/khoi-dau/01-broken-raw.txt
node chay/obs-lab-1/khoi-dau/audit-logs.mjs chay/obs-lab-1/khoi-dau/01-broken-raw.txt</code></pre>
<p><strong>Output mong đợi</strong> (4 dòng đầu trong <code>01-broken-raw.txt</code> kèm bảng kết quả kiểm toán):</p>
<div class="out">[INFO] login attempt for cuong.se@fpt.edu.vn {"body":{"email":"cuong.se@fpt.edu.vn","password":"LabFlow@2026!"}}
[INFO] login succeeded {"user":{"id":"u_102","email":"cuong.se@fpt.edu.vn","phone":"0901234567","role":"student"},"ms":"38ms"}
[INFO] login attempt for cuong.se@fpt.edu.vn {"body":{"email":"cuong.se@fpt.edu.vn","password":"wrong-password-123"}}
[ERROR] login failed for cuong.se@fpt.edu.vn {"statusCode":401,"body":{"email":"cuong.se@fpt.edu.vn","password":"wrong-password-123"}}
…
Lines inspected : 15
Max line bytes  : 18179 B (limit: 512 B)
Error lines     : 0
--- Violations ---
  invalidJson       : 15
  badCoreFields     : 0
  interpolatedMsg   : 0
  secretOrPii       : 8
  unboundedLine     : 5
  client4xxAsError  : 0
  nonNumericMs      : 0
AUDIT RESULT    : FAIL (28 violations)</div>
<p>Để ý ba chi tiết rất đáng giá trong bảng đó: (1) <strong>Vì sao 8 request lại ra tới 15 dòng?</strong> Đừng tưởng nhầm bạn chạy sai: 2 lượt <code>login</code> mỗi lượt ghi thêm 1 dòng <code>login attempt</code> (+2), cả 3 lượt <code>createBooking</code> đều xả ra 1 dòng <code>[DEBUG] booking catalog snapshot</code> nặng 18.179 byte (+3) vì logger khởi đầu chưa chặn <code>debug</code> ở production, và 2 lượt đặt phòng thành công còn in thêm 1 dòng <code>console.log</code> văn xuôi trùng lặp (+2) — cộng lại đúng <code>8 + 2 + 3 + 2 = 15</code> dòng nặng tổng cộng <strong>62.847 byte</strong>. (2) Riêng một dòng đã phình tới <strong>18.179 byte</strong> (ảnh chụp danh mục 120 thiết bị cộng mảng <code>items</code> 80 phần tử). (3) <code>client4xxAsError</code> cùng <code>interpolatedMsg</code> đang là 0 đơn giản vì <em>chưa có dòng nào là JSON hợp lệ để phân tích</em> — ngay khi bạn đổi sang JSON ở Nhiệm vụ 2, các lỗi ẩn đó sẽ lập tức lộ mặt!</p>
<p>Ghi kết quả chẩn đoán vào tệp mới <code>chay/obs-lab-1/khoi-dau/chan-doan.md</code> (dán tóm tắt bảng audit, giải thích vì sao ra 15 dòng, và liệt kê đủ 6 nhóm lỗi kèm route/số dòng cụ thể trong <code>labflow-routes.mjs</code>).</p>
<p><strong>Đạt khi:</strong> Bạn đã lưu tệp <code>chan-doan.md</code> liệt kê đủ cả 6 nhóm lỗi đang nằm trong <code>khoi-dau/labflow-routes.mjs</code> (lộ mật khẩu/JWT/khoá API, lộ email/SĐT, mảng không giới hạn kích thước, nội suy biến vào <code>msg</code>, lưu <code>ms</code> dạng chuỗi <code>"38ms"</code>, và ghi 4xx/fallback ở mức <code>error</code>) kèm các con số từ lần chạy audit hỏng.</p>

<h4>Nhiệm vụ 2 — Tự viết Structured Logger hai chế độ và truy vấn NDJSON không cần regex</h4>
<p><strong>Vì sao làm bước này:</strong> Một dòng log phục vụ hai độc giả — máy truy vấn hàng triệu dòng cần các trường JSON, còn con người đọc terminal lúc dev cần dòng dễ đọc. Giữ nguyên tập trường giống hệt nhau ở hai chế độ (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Bài 1.1</a>) đảm bảo bạn không bao giờ đẩy lên production một dạng log mà bạn chưa từng thấy lúc phát triển.</p>
<p><strong>Việc cần làm:</strong> Hoàn thiện <code>logger.mjs</code> với đủ 4 yêu cầu:</p>
<ul>
  <li>Chỉ chấp nhận đúng 4 mức (<code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code>). Xuất thêm hàm tổng quát <code>log(level, msg, ctx)</code> bên cạnh 4 hàm viết tắt (<code>debug</code>/<code>info</code>/<code>warn</code>/<code>error</code>), và kiểm tra <code>level</code> ngay trong <code>emit()</code> để gọi <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> hay <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> phải ném <code>RangeError</code> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a>).</li>
  <li>Phơi thuộc tính <code>isDebug: env !== &#39;production&#39;</code> trên object logger, đồng thời bỏ qua ngay dòng <code>debug</code> bên trong <code>emit()</code> khi <code>env === &#39;production&#39;</code>.</li>
  <li>Ba trường bất biến trên mọi bản ghi: <code>ts</code> (ISO 8601 theo giờ UTC), <code>level</code>, <code>msg</code>, rồi trải ngữ cảnh <code>...(context || {})</code>.</li>
  <li><code>env === &#39;production&#39;</code> ghi mỗi dòng một object JSON (NDJSON) ra <code>process.stdout</code>; <code>env === &#39;development&#39;</code> ghi dạng <code>[ts] LEVEL msg {context}</code> giữ đủ từng trường ngữ cảnh.</li>
</ul>
<p>Sau khi nối logger mới (và hoàn thành Nhiệm vụ 3), thử gọi <code>log()</code> với mức sai để kiểm chứng <code>RangeError</code>, chạy cả hai chế độ rồi dùng <code>02-query-logs.mjs</code> truy vấn trực tiếp luồng NDJSON mà không cần một ký tự regex nào:</p>
<pre><code class="language-bash">node -e &quot;import(&#39;./chay/obs-lab-1/khoi-dau/logger.mjs&#39;).then(({ createLogger }) =&gt; { const l = createLogger(); for (const bad of [&#39;notice&#39;, &#39;fatal&#39;]) { try { l.log(bad, &#39;test&#39;); } catch (e) { console.log(bad + &#39; -&gt; &#39; + e.name + &#39;: &#39; + e.message); } } })&quot;
node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; prod.ndjson
node chay/obs-lab-1/khoi-dau/01-run-routes.mjs --dev
node chay/obs-lab-1/khoi-dau/02-query-logs.mjs prod.ndjson</code></pre>
<p><strong>Output mong đợi</strong> (kiểm <code>RangeError</code> cho mức sai, NDJSON ở production, bản dễ đọc ở development, rồi kết quả 3 câu truy vấn — giá trị <code>ts</code> của bạn sẽ mang giờ UTC hiện tại):</p>
<div class="out">notice -&gt; RangeError: Invalid log level &quot;notice&quot;. Allowed: debug, info, warn, error
fatal -&gt; RangeError: Invalid log level &quot;fatal&quot;. Allowed: debug, info, warn, error
…
{"ts":"2026-12-06T14:55:45.732Z","level":"info","msg":"login succeeded","userId":"u_102","authScheme":"password","statusCode":200,"ms":38}
{"ts":"2026-12-06T14:55:45.733Z","level":"info","msg":"login rejected","authScheme":"password","reason":"invalid_credentials","statusCode":401,"ms":24}
{"ts":"2026-12-06T14:55:45.734Z","level":"info","msg":"booking created","bookingId":"bk_501","userId":"u_102","roomId":"lab_301","authScheme":"Bearer","tokenId":"jti_9a2f","itemCount":80,"statusCode":201,"ms":145}
…
[2026-12-06T14:54:35.387Z] INFO  login succeeded {"userId":"u_102","authScheme":"password","statusCode":200,"ms":38}
[2026-12-06T14:54:35.388Z] INFO  login rejected {"authScheme":"password","reason":"invalid_credentials","statusCode":401,"ms":24}
[2026-12-06T14:54:35.388Z] DEBUG booking catalog snapshot {"catalogCount":120}
…
Q1. Events for userId="u_102" (5):
  [info] login succeeded (status=200, ms=38)
  [info] booking created (status=201, ms=145)
  [info] booking rejected (status=400, ms=6)
  [info] room not found (status=404, ms=9)
  [error] database query failed (status=503, ms=3005)
Q2. Events with ms &gt; 500 (3, avg=1487 ms):
  [info] booking created (room=lab_402, ms=842)
  [warn] cache fallback to database (room=lab_301, ms=615)
  [error] database query failed (room=lab_301, ms=3005)
Q3. Event counts grouped by stable msg:
  login succeeded             : 1
  login rejected              : 1
  booking created             : 2
  booking rejected            : 1
  room not found              : 1
  cache fallback to database  : 1
  database query failed       : 1</div>
<p><strong>Đạt khi:</strong> Gọi <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> và <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> ném đúng <code>RangeError</code>, mọi dòng ở chế độ production phân tích được bằng <code>JSON.parse()</code>, chế độ development giữ đủ cùng tập trường cộng thêm dòng <code>DEBUG</code>, và <code>02-query-logs.mjs</code> trả đúng 5 sự kiện của <code>u_102</code>, 3 sự kiện có <code>ms &gt; 500</code> (trung bình 1487 ms), và <code>booking created : 2</code> gom gọn vào đúng một tên sự kiện cố định.</p>

<h4>Nhiệm vụ 3 — Sửa các route của LabFlow: tẩy PII/bí mật, chặn mảng và đặt lại mức log</h4>
<p><strong>Vì sao làm bước này:</strong> Một logger JSON xịn cũng bất lực nếu route vẫn truyền <code>{ body: req.body }</code> hay đánh dấu mọi ca 404 là <code>error</code>. Nhớ bài học <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">1.2</a>: tai nạn rò rỉ đến từ việc trải cả object mà bạn không tự tay dựng từng trường; và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">1.3</a>: lỗi 4xx phía client là hệ thống đang chạy ĐÚNG — chỉ lỗi 5xx thật mới xứng đáng gọi người dậy lúc 3 giờ sáng.</p>
<p><strong>Việc cần làm:</strong> Viết lại toàn bộ các lời gọi log trong <code>labflow-routes.mjs</code> theo bảng đối chiếu sau (không bao giờ đẩy một sự kiện thường lên <code>warn</code> hay <code>error</code> chỉ để đánh dấu &quot;quan trọng&quot; hay phân loại phân hệ — hãy đặt nhãn chủ đề vào trường ngữ cảnh như <code>reason</code>, <code>fallbackSource</code>, hay <code>dependency</code>):</p>
<table>
  <thead>
    <tr><th>Route &amp; tình huống</th><th>Cách làm đang hỏng</th><th>Mức &amp; <code>msg</code> bắt buộc</th><th>Tên trường bắt buộc (đúng tên)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>login</code> (200)</td><td>Trải <code>req.body</code> (mật khẩu) và <code>user</code> (email/SĐT); <code>ms: "38ms"</code></td><td><code>info</code> · <code>login succeeded</code></td><td><code>userId</code>, <code>authScheme: &#39;password&#39;</code>, <code>statusCode: 200</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>login</code> (401)</td><td>Trải <code>req.body</code>; ghi 401 ở mức <code>error</code>; nội suy email vào <code>msg</code></td><td><code>info</code> · <code>login rejected</code></td><td><code>authScheme: &#39;password&#39;</code>, <code>reason: &#39;invalid_credentials&#39;</code>, <code>statusCode: 401</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>createBooking</code> (debug)</td><td>Chạy <code>JSON.parse(JSON.stringify(BIG_CATALOG))</code> ở mọi request trên prod</td><td><code>debug</code> (bọc trong <code>if (logger.isDebug)</code>) · <code>booking catalog snapshot</code></td><td><code>catalogCount</code> (số)</td></tr>
    <tr><td><code>createBooking</code> (400)</td><td>400 ở mức <code>error</code> + trải <code>headers</code> (Bearer JWT); nội suy <code>userId</code></td><td><code>info</code> · <code>booking rejected</code></td><td><code>userId</code>, <code>reason: &#39;missing_room_id&#39;</code>, <code>statusCode: 400</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>createBooking</code> (201)</td><td>Trải <code>user</code>, <code>headers</code> (JWT), mảng 80 <code>items</code> + dòng <code>console.log</code> văn xuôi trùng</td><td><code>info</code> · <code>booking created</code> (1 dòng duy nhất; xoá <code>console.log</code>)</td><td><code>bookingId</code>, <code>userId</code>, <code>roomId</code>, <code>authScheme: &#39;Bearer&#39;</code>, <code>tokenId</code>, <code>itemCount</code> (số), <code>statusCode: 201</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>getRoom</code> (404)</td><td>404 ghi ở mức <code>error</code>; nội suy <code>roomId</code> vào <code>msg</code></td><td><code>info</code> · <code>room not found</code></td><td><code>roomId</code>, <code>userId</code>, <code>statusCode: 404</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>getRoom</code> (Redis fallback, 200)</td><td>Redis rơi về Postgres (vẫn trả 200) nhưng ghi ở mức <code>error</code></td><td><code>warn</code> · <code>cache fallback to database</code></td><td><code>roomId</code>, <code>userId</code>, <code>fallbackSource: &#39;postgres&#39;</code>, <code>statusCode: 200</code>, <code>ms</code> (số)</td></tr>
    <tr><td><code>getRoom</code> (timeout DB, 503)</td><td>503 trải cả <code>err.config</code> (URL DB + <code>x-api-key</code>)</td><td><code>error</code> · <code>database query failed</code></td><td><code>roomId</code>, <code>userId</code>, <code>dependency: &#39;postgres&#39;</code>, <code>errorCode: &#39;ETIMEDOUT&#39;</code>, <code>statusCode: 503</code>, <code>ms</code> (số)</td></tr>
  </tbody>
</table>
<div class="callout warn">
  <p><strong>Giữ đúng tên trường:</strong> <code>02-query-logs.mjs</code> đọc thẳng các khoá <code>userId</code>, <code>roomId</code>, <code>statusCode</code> và <code>ms</code> (kiểu số). Nếu bạn tự đổi <code>statusCode</code> thành <code>status</code> hoặc bỏ quên <code>roomId</code>, <code>audit-logs.mjs</code> vẫn có thể báo PASS nhưng Q1/Q2 sẽ in <code>status=undefined</code> hoặc <code>room=-</code>.</p>
</div>
<p>Chạy lại bộ kiểm tự động trên đầu ra production sau khi sửa, rồi chạy thêm một bước <strong>kiểm bộ lọc Sentry 5xx</strong> (áp dụng đúng quy tắc tẩy PII của Sentry trong <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a> và quy tắc chỉ <code>statusCode &gt;= 500</code> mới gọi <code>reportToSentry</code> của <code>errorHandler.ts</code> trong <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a>):</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/01-run-routes.mjs &gt; prod.ndjson
node chay/obs-lab-1/khoi-dau/audit-logs.mjs prod.ndjson
node -e &quot;import fs from &#39;node:fs&#39;; const lines = fs.readFileSync(&#39;prod.ndjson&#39;, &#39;utf8&#39;).trim().split(&#39;&#92;n&#39;).map(JSON.parse); const reportToSentry = (e) =&gt; typeof e.statusCode === &#39;number&#39; &amp;&amp; e.statusCode &gt;= 500; const sent = lines.filter(reportToSentry); console.log(&#39;Total log lines  :&#39;, lines.length); console.log(&#39;Sent to Sentry   :&#39;, sent.length); for (const e of sent) console.log(&#39;  -&gt;&#39;, e.statusCode, e.level, e.msg, &#39;(&#39; + e.dependency + &#39;/&#39; + e.errorCode + &#39;)&#39;);&quot;</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">Lines inspected : 8
Max line bytes  : 213 B (limit: 512 B)
Error lines     : 1
--- Violations ---
  invalidJson       : 0
  badCoreFields     : 0
  interpolatedMsg   : 0
  secretOrPii       : 0
  unboundedLine     : 0
  client4xxAsError  : 0
  nonNumericMs      : 0
AUDIT RESULT    : PASS (0 violations)
…
Total log lines  : 8
Sent to Sentry   : 1
  -&gt; 503 error database query failed (postgres/ETIMEDOUT)</div>
<p>Nhìn con số trước và sau khi sửa: từ 15 dòng (62.847 byte, dòng lớn nhất 18.179 B, 28 vi phạm) xuống còn <strong>8 dòng (1.358 byte, dòng lớn nhất 213 B, 0 vi phạm)</strong> — giảm dung lượng log tới <strong>46 lần</strong> mà khả năng chẩn đoán lại sắc bén hơn hẳn, đồng thời bộ lọc Sentry chỉ đẩy đi đúng <strong>1/8 dòng</strong> (lỗi 503 timeout thật, không dính PII/bí mật) thay vì xả rác 400/401/404 lên Sentry!</p>
<p><strong>Đạt khi:</strong> <code>audit-logs.mjs</code> in <code>AUDIT RESULT : PASS (0 violations)</code>, <code>Error lines : 1</code>, <code>Max line bytes</code> nằm gọn dưới 512 B, và bộ lọc Sentry 5xx chỉ cho lọt đúng 1/8 dòng (<code>503</code>).</p>

<h4>Nhiệm vụ 4 — Đo chi phí tuần tự hoá bằng hrtime, viết fastTs() và kiểm bẫy debug không chắn</h4>
<p><strong>Vì sao làm bước này:</strong> Đoán mò hiệu năng rất dễ tối ưu nhầm chỗ. <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Bài 1.4</a> chỉ ra phần đắt nhất trong một dòng JSON không phải <code>JSON.stringify</code> mà là <code>new Date().toISOString()</code>, còn <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a> cảnh báo lệnh <code>return</code> sớm bên trong <code>emit()</code> vẫn bắt CPU trả trọn chi phí dựng đối số cho dòng <code>debug</code>.</p>
<p><strong>Việc cần làm:</strong> Hoàn thiện <code>04-bench-logger.mjs</code> dùng đúng khung đo có bước làm nóng JIT (warm-up) và đồng hồ đơn điệu <code>process.hrtime.bigint()</code> (từ <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-3-dung-moi-truong">Bài 0.3</a>):</p>
<ol>
  <li>Cài đặt và <code>export</code> hàm <code>fastTs()</code> trong <code>logger.mjs</code>: nhớ đệm 19 ký tự đầu của phần giây ISO UTC (<code>YYYY-MM-DDTHH:mm:ss</code>) theo <code>Math.floor(now / 1000)</code> rồi nối thêm <code>.mmmZ</code>. Sau đó mở comment dòng <code>import { createLogger, fastTs } from &#39;./logger.mjs&#39;;</code> trong <code>04-bench-logger.mjs</code>.</li>
  <li>Đo đủ 5 trường hợp trên <code>N = 200_000</code> vòng lặp và in bảng ngân sách % CPU tại 500 rps cho 1, 5, 20 và 100 dòng/request theo công thức <code>(nsPerOp * linesPerSec) / 1e9 * 100</code>.</li>
  <li>Cho phần 3, tự dựng <code>const prodLogger = createLogger({ env: &#39;production&#39; })</code> từ <code>logger.mjs</code> đã sửa và dùng ngay mảng 120 phần tử <code>bigCatalog</code> đã khai báo sẵn trong <code>khoi-dau/04-bench-logger.mjs</code> (cùng cấu trúc với <code>BIG_CATALOG</code> trong <code>labflow-routes.mjs</code>). Đo 5.000 lượt gọi <code>prodLogger.debug(&#39;catalog snapshot&#39;, { snapshot: JSON.parse(JSON.stringify(bigCatalog)) })</code> khi KHÔNG chắn so với khi CÓ chắn <code>if (prodLogger.isDebug)</code>.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/04-bench-logger.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — giá trị tuyệt đối ở cột <code>ns/op</code> và <code>ms</code> trên máy bạn sẽ khác theo CPU và phiên bản Node, và định dạng tiêu đề/nhãn in ra không cần y nguyên từng chữ, chỉ cần giữ đúng thứ tự và tỷ lệ chênh lệch):</p>
<div class="out">=== 1. Serialization cost (N = 200,000) ===
plain string, no context                3 ns/op      0.6 ms for 200000
template + context                      9 ns/op      1.7 ms for 200000
JSON.stringify (static ts)            204 ns/op     40.9 ms for 200000
JSON + new Date().toISOString()       751 ns/op    150.2 ms for 200000
JSON + fastTs()                       552 ns/op    110.4 ms for 200000
fastTs() saved 199 ns/line (26.5% faster than new Date().toISOString())

=== 2. CPU budget at 500 rps (1 core = 1e9 ns/s) ===
lines/req | lines/sec | CPU% (toISOString) | CPU% (fastTs)
        1 |       500 |              0.04% |         0.03%
        5 |      2500 |              0.19% |         0.14%
       20 |     10000 |              0.75% |         0.55%
      100 |     50000 |              3.75% |         2.76%

=== 3. Trap check: unguarded vs guarded logger.debug() in production (N = 5,000) ===
unguarded logger.debug (prod)       35893 ns/op    179.5 ms for 5000
guarded if (logger.isDebug)            23 ns/op      0.1 ms for 5000</div>
<p>Đọc kỹ phần 1: riêng <code>JSON.stringify</code> chỉ tốn 204 ns/op, thêm <code>new Date().toISOString()</code> nhảy vọt lên 751 ns/op — tức riêng dấu thời gian đã ngốn thêm ~547 ns (gấp hơn 2,5 lần cả phép chuyển JSON!). Còn ở phần 3, một dòng <code>logger.debug()</code> không chắn đốt tới <strong>35.893 ns/op</strong> trên production chỉ để <em>không in gì cả</em>, trong khi thêm <code>if (logger.isDebug)</code> kéo tụt xuống còn <strong>23 ns/op</strong> (nhanh hơn hơn 1.500 lần).</p>
<p><strong>Đạt khi:</strong> Lần chạy của bạn xác nhận (a) <code>JSON + new Date().toISOString()</code> chậm hơn rõ rệt so với <code>JSON.stringify (static ts)</code>, (b) <code>fastTs()</code> giảm được thời gian mỗi dòng, và (c) chắn <code>if (logger.isDebug)</code> giảm chi phí <code>debug</code> ở production tối thiểu 100×.</p>

<h4>Nhiệm vụ 5 — So ba đích đến của fd 1 và tái hiện nghẽn ống stdout (backpressure)</h4>
<p><strong>Vì sao làm bước này:</strong> Chi phí tuần tự hoá mới là tầng rẻ. <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">Bài 1.5</a> giải thích rằng Node tự đổi hành vi ghi ra <code>fd 1</code> tuỳ đích đến: file và TTY ghi <strong>đồng bộ</strong>, còn ống (pipe) — đúng trường hợp mặc định của mọi container Docker với trình <code>json-file</code> — lại ghi <strong>không đồng bộ</strong> bằng cách đệm vào heap của ứng dụng.</p>
<p><strong>Việc cần làm:</strong> Trước hết chạy phép đo 3 đích đến (<code>/dev/null</code>, file thật, và pipe) để xem cả thời gian xả xong lẫn <code>process.stdout.writableLength</code> ngay sau khi vòng lặp kết thúc:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-dest-bench.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên macOS arm64, Node 26.8.1 — thời gian thay đổi theo hệ điều hành và ổ đĩa, hãy chú ý cột <code>queuedAfterLoop</code>!):</p>
<div class="out">Destination benchmark (20,000 JSON lines, flushed):
/dev/null : 31.3 ms |  1564 ns/line |   639,339 lines/s | queuedAfterLoop=0 B
FILE      : 69.5 ms |  3474 ns/line |   287,836 lines/s | queuedAfterLoop=0 B
PIPE      : 24.9 ms |  1247 ns/line |   802,087 lines/s | queuedAfterLoop=300750 B (received=20000)</div>
<p>Nhìn cột <code>queuedAfterLoop</code>: ở <code>/dev/null</code> và <code>FILE</code>, giá trị là <strong>0 byte</strong> vì Node ghi đồng bộ, không trả về khỏi vòng lặp cho tới khi nhân hệ điều hành nhận đủ byte. Riêng ở <code>PIPE</code>, ngay cả với bên đọc siêu nhanh trong RAM vẫn còn <strong>300.750 byte</strong> đang nằm chờ trong bộ đệm của Node sau khi vòng lặp đã chạy xong — và dù đích nào thì phép ghi (1.247–3.474 ns/dòng) vẫn đắt gấp 2×–6× phép tuần tự hoá JSON! (Trên macOS APFS với bên đọc trong RAM, ống gom lô bất đồng bộ có thể xong sớm hơn 20.000 lời gọi syscall đồng bộ xuống APFS; trên Linux khi nối <code>| cat &gt; out.log</code> như Bài 1.5 thì ống chậm hơn file — dù ở máy nào, hiểm hoạ thật vẫn nằm ở bộ đệm không đồng bộ trong heap.)</p>
<p>Giờ thử điều xảy ra khi bên đọc ở đầu kia ống tụt lại (giống Docker daemon gặp đĩa gần đầy hoặc trình thu log khựng mạng). Chạy kịch bản xả log ở chế độ ghi đơn (<code>--single</code>, xả 120.000 dòng trần ra stdout) nối sang <code>slow-reader.mjs</code>:</p>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs --single | node chay/obs-lab-1/khoi-dau/slow-reader.mjs 1000 10</code></pre>
<p><strong>Output mong đợi</strong> (RSS và số byte đệm thay đổi theo máy; dấu hiệu cần thấy là <code>writableLength</code> lên hàng chục MB và <code>writableNeedDrain=true</code>):</p>
<div class="out">[flood] lines=120000 | RSS 39.8 MB -&gt; 59.5 MB | writableLength=17053776 bytes | writableNeedDrain=true
[slow-reader] received 120000 lines</div>
<p>Vòng lặp kết thúc mà không ném một lỗi nào, vậy mà gần <strong>17 MB</strong> chữ log chưa thoát kịp đã ùn tắc ngay trong bộ nhớ ứng dụng của bạn và Node bật cờ cảnh báo <code>writableNeedDrain=true</code> mà không ai đọc. Một trình thu log chậm chính là một vết rò rỉ bộ nhớ nằm trong <em>ứng dụng của bạn</em>.</p>
<p><strong>Đạt khi:</strong> Bạn nhìn thấy <code>queuedAfterLoop=0 B</code> ở <code>FILE</code> so với <code>queuedAfterLoop &gt; 0</code> ở <code>PIPE</code>, và xác nhận <code>writableNeedDrain=true</code> cùng <code>writableLength</code> lên hàng chục MB khi nối với <code>slow-reader.mjs</code>.</p>

<h4>Nhiệm vụ 6 — Dựng Lớp phòng thủ 3 (chặn trần bộ đệm) và chứng minh xả êm vs process.exit(0)</h4>
<p><strong>Vì sao làm bước này:</strong> Trên production, bỏ bớt một đợt dòng <code>info</code> khi trình thu log khựng vẫn tốt hơn nhiều so với việc bị OOM killer của Linux giết sạch cả container API — <em>miễn là</em> bạn vẫn giữ lại các dòng <code>error</code>, đếm đủ số dòng đã bỏ, và báo lại con số đó ngay khi áp lực hạ (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-5-stdout-la-mot-cai-ong">Bài 1.5</a>). Đồng thời, khi tắt tiến trình, gọi <code>process.exit(0)</code> sẽ cắt ngang bộ đệm ống <code>stdout</code> và làm bốc hơi đúng mấy dòng log lỗi cuối cùng.</p>
<p><strong>Việc cần làm:</strong></p>
<ol>
  <li>Bổ sung Lớp phòng thủ 3 vào <code>logger.mjs</code> với tham số <code>maxBufferedBytes</code> (đặt <code>2 * 1024 * 1024</code> để dễ quan sát trong lab; ngoài thực tế thường khởi điểm <code>8 * 1024 * 1024</code>): khi <code>stream.writableLength &gt; maxBufferedBytes</code>, tăng <code>dropped++</code> và bỏ qua nếu <code>level !== &#39;error&#39;</code> (luôn cho <code>error</code> đi qua!). Đăng ký một listener <code>drain</code> (kèm kiểm tra trong <code>emit()</code> khi áp lực giảm dưới <code>maxBufferedBytes / 2</code>) để phát dòng <code>warn</code> <code>{ msg: &#39;logs dropped due to stdout backpressure&#39;, dropped }</code> rồi đặt lại <code>dropped = 0</code>.</li>
  <li>Chạy <code>05-pipe-flood.mjs</code> <strong>không truyền tham số</strong> (không cần nối pipe thủ công). Tệp khởi đầu đã gắn sẵn bộ điều phối 3 kịch bản: tự gọi tiến trình con <code>--worker</code> qua ống Node trên <strong>250.000 dòng</strong> cho Kịch bản A (ghi trần + bên đọc nhanh), Kịch bản B (ghi trần + bên đọc chậm tạm dừng <code>child.stdout</code> 8 ms sau mỗi chunk) và Kịch bản C (<code>createLogger({ env: &#39;production&#39;, maxBufferedBytes: 2 * 1024 * 1024 })</code> của bạn + bên đọc chậm, xen sẵn 3 dòng <code>error</code> thật tại các lượt <code>80_000</code>, <code>160_000</code>, <code>240_000</code>). Chỉ cần cài xong Lớp 3 trong <code>logger.mjs</code> là Kịch bản C sẽ kiểm trực tiếp logger của bạn.</li>
  <li>Chạy <code>06-exit-vs-drain.mjs</code> để so <code>process.exit(0)</code> với việc để vòng lặp sự kiện tự xả cạn qua ống.</li>
</ol>
<pre><code class="language-bash">node chay/obs-lab-1/khoi-dau/05-pipe-flood.mjs
node chay/obs-lab-1/khoi-dau/06-exit-vs-drain.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên macOS arm64, Node 26.8.1 — RSS, số <code>dropped</code> và <code>lost</code> trên máy bạn sẽ khác, nhưng trần ~2 MB, <code>errorLines=3</code>, dòng thông báo <code>warn</code> và <code>lost=0</code> ở nhánh thoát tự nhiên là bất biến):</p>
<div class="out">--- A. Raw stdout + FAST reader ---
  writer : mode=raw     | lines=250000 | RSS 39.9 -&gt; 47.5 MB | writableLength=0 B | needDrain=false
  reader : received=250000 lines (errorLines=0)
--- B. Raw stdout + SLOW reader (backpressure!) ---
  writer : mode=raw     | lines=250000 | RSS 39.7 -&gt; 72.5 MB | writableLength=35868384 B | needDrain=true
  reader : received=250000 lines (errorLines=0)
--- C. Guarded logger (2 MB cap) + SLOW reader ---
  writer : mode=guarded | attempted=250000 | dropped=234520 | RSS 39.7 -&gt; 62.6 MB | writableLength=2097636 B | needDrain=true
  reader : received=15481 lines (errorLines=3)
  notice : {"ts":"2026-12-06T15:11:02.565Z","level":"warn","msg":"logs dropped due to stdout backpressure","dropped":234520}</div>
<div class="out">=== Graceful drain vs process.exit(0) over a pipe ===
A. process.exit(0)           | exit=0 | received=1041/10001 (lost=8960) | sawFatalLog=false
B. natural event-loop drain  | exit=0 | received=10001/10001 (lost=0) | sawFatalLog=true</div>
<p>So kịch bản C với kịch bản B: <code>writableLength</code> tụt từ <strong>35,8 MB</strong> xuống còn <strong>2,09 MB</strong> (ghìm sát ngưỡng 2 MB bạn đặt), cả <strong>3 dòng error</strong> đều đi lọt nguyên vẹn, và logger chủ động báo <code>dropped: 234520</code> bằng một dòng <code>warn</code> thay vì để lại khoảng trống vô hình. Còn ở <code>06-exit-vs-drain.mjs</code>, gọi <code>process.exit(0)</code> làm bốc hơi <strong>8.960 dòng gồm luôn <code>FATAL_CRASH_MARKER</code></strong>, trong khi để vòng lặp sự kiện tự xả giao đủ <strong>10.001/10.001 dòng</strong>.</p>
<p><strong>Đạt khi:</strong> Chế độ có bảo vệ giữ <code>writableLength</code> quanh <code>2 * 1024 * 1024</code> byte, giao đủ cả 3 dòng <code>error</code> kèm dòng <code>warn</code> báo số dòng đã bỏ, và nhánh thoát tự nhiên đạt <code>lost=0</code> với <code>sawFatalLog=true</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa sang JSON nhưng vẫn nội suy biến ID vào trong <code>msg</code>.</strong> Viết <code>logger.info(&#96;booking created &#36;{bookingId}&#96;, { userId })</code> vẫn ra JSON hợp lệ và qua mặt được bộ kiểm cú pháp đơn giản, nhưng phá hỏng mọi truy vấn tổng hợp: <code>GROUP BY msg</code> tạo ra một nhóm riêng cho từng mã đặt phòng, nên bạn không vẽ nổi biểu đồ lượt đặt hay đặt cảnh báo tăng vọt. Luôn giữ <code>msg</code> là chuỗi hằng cố định theo từng chỗ gọi (<code>&#39;booking created&#39;</code>) và đưa phần biến thiên vào trường ngữ cảnh.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng mức <code>error</code> hoặc <code>warn</code> làm cờ &quot;quan trọng&quot; hay nhãn phân hệ.</strong> Đánh dấu một sự kiện nghiệp vụ bình thường như <code>booking created</code> là <code>error</code> hay <code>warn</code> &quot;để nổi bật trên production&quot; — hoặc dùng mức log thay cho tên phân hệ — sẽ phá vỡ lời hứa của mức log (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a>). Mức log hứa <em>con người phải làm gì</em>, tuyệt đối không phải nhãn chủ đề hay núm vặn độ chi tiết. Hãy đặt nhãn phân hệ/mức ưu tiên vào trường ngữ cảnh (ví dụ <code>module: &#39;bookings&#39;</code>), và chỉ dành <code>error</code> cho lỗi thật đáng gọi người dậy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ dòng trong im lặng khi nghẽn ống hoặc gọi <code>process.exit(0)</code> trong trình xử lý <code>SIGTERM</code>.</strong> Nếu Lớp 3 chỉ <code>return</code> mà không đếm và không báo <code>dropped</code>, sự cố sẽ ẩn sau một luồng log yên ắng — bạn đổi một cú sập nhìn thấy được lấy một lỗ hổng vô hình trong bằng chứng. Tương tự, gọi <code>process.exit(0)</code> ngay sau <code>server.close()</code> sẽ chặt đứt bộ đệm ống <code>stdout</code> trước khi mấy dòng lỗi cuối cùng kịp sang tới Docker. Khi nhận <code>SIGTERM</code>, hãy ngừng nhận request mới rồi để vòng lặp sự kiện tự cạn.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> Sentry bị xả đầy cảnh báo 400/401/404, hoặc Sentry đã tẩy PII (<code>sendDefaultPii: false</code>) nhưng log <code>stdout</code> vẫn lộ mật khẩu và email. <strong>Nguyên nhân:</strong> Gọi <code>reportToSentry</code> cho mọi lỗi 4xx đã xử lý thay vì chặn theo <code>statusCode &gt;= 500</code>, và quên rằng lớp tẩy của Sentry không bảo vệ <code>logger</code> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a>). <strong>Cách sửa:</strong> Chỉ gửi <code>statusCode &gt;= 500</code> lên Sentry, và áp đúng tư duy danh sách trường cho phép cho mọi lời gọi <code>logger.*</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>02-query-logs.mjs</code> trả về 0 request chậm dù có lượt đặt mất 842 ms. <strong>Nguyên nhân:</strong> lưu <code>ms</code> thành chuỗi đã định dạng (<code>"842ms"</code>) thay vì số thô (<code>842</code>). <strong>Cách sửa:</strong> mọi trường đem cộng/lấy trung bình (<code>ms</code>, <code>bytes</code>, <code>itemCount</code>) phải lưu kiểu số JSON; chuyện gắn đơn vị để giao diện lo.</li>
  <li><strong>Triệu chứng:</strong> Đã bỏ <code>req.body</code> mà bộ kiểm vẫn báo <code>secretOrPii</code>. <strong>Nguyên nhân:</strong> còn route vẫn trải nguyên <code>user</code> (chứa <code>email</code>, <code>phone</code>) hoặc <code>err.config</code> (chứa <code>x-api-key</code> và mật khẩu CSDL). <strong>Cách sửa:</strong> luôn tự tay dựng object chỉ gồm các trường cho phép ở từng chỗ gọi — tuyệt đối không trải model ORM, config lỗi Axios hay header thô.</li>
  <li><strong>Triệu chứng:</strong> Kết quả benchmark nhảy loạn hoặc chuỗi trần trông chậm bất thường. <strong>Nguyên nhân:</strong> quên lời gọi làm nóng JIT trước khi bấm <code>process.hrtime.bigint()</code>, hoặc đo bằng <code>Date.now()</code> (đồng hồ tường, độ mịn chỉ tới mili giây). <strong>Cách sửa:</strong> luôn làm nóng 1 lượt, dùng <code>process.hrtime.bigint()</code> và chia cho <code>N</code> sau vòng lặp.</li>
  <li><strong>Triệu chứng:</strong> Lớp 3 không bao giờ phát dòng cảnh báo <code>logs dropped due to stdout backpressure</code> sau khi cơn bùng nổ đi qua. <strong>Nguyên nhân:</strong> chỉ kiểm <code>dropped &gt; 0</code> ở lần gọi <code>emit()</code> tiếp theo khiến khi hết tải sẽ không có ai kích hoạt việc báo cáo. <strong>Cách sửa:</strong> gắn thêm đúng một callback <code>stream.once(&#39;drain&#39;, ...)</code> lúc bắt đầu bỏ dòng để báo ngay khoảnh khắc ống xả xong.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay làm trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho việc cấu trúc hoá, tẩy dữ liệu và chọn mức log (Nhiệm vụ 1–3)</summary>
  <p>Chạy <code>audit-logs.mjs</code> sau mỗi bước sửa — để 7 bộ đếm vi phạm dẫn đường theo đúng thứ tự: trước hết làm mọi dòng ra NDJSON hợp lệ trong <code>logger.mjs</code> (xoá sạch <code>invalidJson</code> và làm lộ các lỗi ẩn bên trong JSON), tiếp theo thay từng chỗ trải object (<code>body</code>, <code>user</code>, <code>headers</code>, <code>config</code>, <code>items</code>) bằng danh sách trường tường minh, rồi hỏi câu "có gọi dậy lúc 3 giờ sáng không?" cho từng dòng <code>logger.error</code> (400/401/404 → <code>info</code>, Redis fallback vẫn trả 200 → <code>warn</code>, 503 timeout DB → <code>error</code>).</p>
</details>
<details><summary>Gợi ý 2 — Công thức viết fastTs(), ngân sách CPU và chắn isDebug (Nhiệm vụ 4)</summary>
  <p>Với <code>fastTs()</code>, giữ hai biến cấp module: <code>let cachedSec = 0, cachedPrefix = &#39;&#39;;</code>. Tính <code>const sec = Math.floor(now / 1000);</code>. Chỉ khi <code>sec !== cachedSec</code> mới tính lại <code>cachedPrefix = new Date(sec * 1000).toISOString().slice(0, 19);</code>, sau đó trả <code>cachedPrefix + &#39;.&#39; + String(now % 1000).padStart(3, &#39;0&#39;) + &#39;Z&#39;</code>. Với bảng % CPU tại 500 rps: 1 nhân CPU có <code>1e9</code> nano giây mỗi giây, nên <code>cpuPct = (nsPerLine * linesPerReq * 500) / 1e9 * 100</code>. Với bẫy debug, trả thêm <code>isDebug: env !== &#39;production&#39;</code> từ <code>createLogger()</code> và kiểm <code>if (logger.isDebug)</code> <em>trước</em> khi chạy <code>JSON.parse(JSON.stringify(...))</code>.</p>
</details>
<details><summary>Gợi ý 3 — Khung mã Lớp phòng thủ 3 và cách xả bộ đệm (Nhiệm vụ 5–6)</summary>
  <p>Trong <code>emit(level, msg, context)</code>, kiểm <code>if (maxBufferedBytes &gt; 0)</code> ngay trước khi ghi ra <code>stream</code>:</p>
  <pre><code class="language-javascript">if (stream.writableLength &gt; maxBufferedBytes) {
  if (level !== &#39;error&#39;) {
    dropped++;
    if (!drainScheduled) {
      drainScheduled = true;
      stream.once(&#39;drain&#39;, () =&gt; {
        drainScheduled = false;
        flushDroppedNotice();
      });
    }
    return false;
  }
} else if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
  flushDroppedNotice();
}</code></pre>
  <p>Và ở phép thử thoát tiến trình của Nhiệm vụ 6, hãy nhớ lý do Nhánh A mất log: <code>process.exit(0)</code> ngắt tiến trình ngay lập tức mà không chờ libuv xả hết các mảng byte còn nằm trong <code>process.stdout</code> sang pipe. Chỉ cần bỏ <code>process.exit(0)</code> và để tiến trình tự kết thúc khi vòng lặp sự kiện rỗng, toàn bộ 10.001 dòng sẽ sang đủ.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Kiểm toán đầy đủ hiện trường log hỏng của LabFlow</td><td>1</td><td>Đã lưu <code>chan-doan.md</code> gồm tóm tắt audit hỏng (15 dòng, 28 vi phạm, dòng lớn nhất 18.179 B), giải thích vì sao 8 request ra 15 dòng và chỉ đủ 6 nhóm lỗi trong <code>labflow-routes.mjs</code></td></tr>
    <tr><td>Nhiệm vụ 2: Logger có cấu trúc 2 chế độ + 4 mức cứng + truy vấn NDJSON</td><td>2</td><td>Prod ra NDJSON hợp lệ, dev giữ nguyên tập trường, <code>logger.log(&#39;notice&#39;, &#39;test&#39;)</code> &amp; <code>logger.log(&#39;fatal&#39;, &#39;test&#39;)</code> ném <code>RangeError</code>, <code>02-query-logs.mjs</code> ra đúng cả 3 câu</td></tr>
    <tr><td>Nhiệm vụ 3: Sửa route LabFlow (0 PII/bí mật, chặn mảng, mức 3 giờ sáng, chắn <code>isDebug</code>, lọc Sentry 5xx)</td><td>2.5</td><td><code>audit-logs.mjs</code> báo <code>PASS (0 violations)</code>, <code>Error lines : 1</code>, dòng dài nhất &lt; 512 B, prod bỏ qua snapshot <code>debug</code>, bộ lọc Sentry 5xx chỉ gửi 1/8 dòng (<code>503</code>)</td></tr>
    <tr><td>Nhiệm vụ 4: Benchmark bằng <code>hrtime.bigint()</code> + <code>fastTs()</code> + bảng CPU 500 rps + bẫy debug</td><td>1.5</td><td><code>fastTs()</code> nhanh hơn <code>toISOString()</code>, tính đúng bảng % CPU, chắn <code>isDebug</code> nhanh hơn &gt; 100× ở prod</td></tr>
    <tr><td>Nhiệm vụ 5: Đo 3 đích fd 1 + tái hiện nghẽn ống với bên đọc chậm</td><td>1.5</td><td><code>queuedAfterLoop=0 B</code> ở FILE vs <code>&gt; 0</code> ở PIPE; bên đọc chậm đẩy <code>writableLength</code> lên hàng chục MB và <code>writableNeedDrain=true</code></td></tr>
    <tr><td>Nhiệm vụ 6: Lớp 3 chặn trần bộ đệm (bỏ–đếm–báo, giữ <code>error</code>) + chứng minh xả êm</td><td>1.5</td><td>Bản có bảo vệ ghìm <code>writableLength</code> gần 2 MB, giữ đủ 3 dòng <code>error</code>, phát dòng <code>warn</code>; thoát tự nhiên đạt <code>lost=0</code> và <code>sawFatalLog=true</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10 và bắt buộc <strong>0 lỗi rò rỉ bí mật/PII</strong></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
  <p><strong>1. Logger hai chế độ hoàn chỉnh có <code>fastTs()</code>, 4 mức cứng, <code>isDebug</code> và Lớp phòng thủ 3 (<code>chay/obs-lab-1/giai/logger.mjs</code>):</strong></p>
  <pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/giai/logger.mjs</span>
const ALLOWED_LEVELS = new Set([&#39;debug&#39;, &#39;info&#39;, &#39;warn&#39;, &#39;error&#39;]);

let cachedSec = 0;
let cachedPrefix = &#39;&#39;;

export function fastTs() {
  const now = Date.now();
  const sec = Math.floor(now / 1000); <span class="tok-comment">// an toàn qua năm 2038, không bị tràn 32-bit như | 0</span>
  if (sec !== cachedSec) {
    cachedSec = sec;
    cachedPrefix = new Date(sec * 1000).toISOString().slice(0, 19);
  }
  return cachedPrefix + &#39;.&#39; + String(now % 1000).padStart(3, &#39;0&#39;) + &#39;Z&#39;;
}

export function createLogger({
  env = &#39;production&#39;,
  maxBufferedBytes = 0,
  stream = process.stdout,
} = {}) {
  const isProd = env === &#39;production&#39;;
  const isDebug = !isProd;
  let dropped = 0;
  let totalDropped = 0;
  let drainScheduled = false;

  function formatLine(level, msg, context) {
    const record = { ts: fastTs(), level, msg, ...(context || {}) };
    if (isProd) return JSON.stringify(record) + &#39;&#92;n&#39;;
    const ctxText = context &amp;&amp; Object.keys(context).length &gt; 0 ? &#39; &#39; + JSON.stringify(context) : &#39;&#39;;
    return &#96;[&#36;{record.ts}] &#36;{level.toUpperCase().padEnd(5)} &#36;{msg}&#36;{ctxText}&#92;n&#96;;
  }

  function flushDroppedNotice() {
    if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
      const count = dropped;
      dropped = 0;
      stream.write(formatLine(&#39;warn&#39;, &#39;logs dropped due to stdout backpressure&#39;, { dropped: count }));
    }
  }

  function emit(level, msg, context) {
    if (!ALLOWED_LEVELS.has(level)) {
      throw new RangeError(&#96;Invalid log level &quot;&#36;{level}&quot;. Allowed: debug, info, warn, error&#96;);
    }
    if (level === &#39;debug&#39; &amp;&amp; isProd) return false;

    if (maxBufferedBytes &gt; 0) {
      if (stream.writableLength &gt; maxBufferedBytes) {
        if (level !== &#39;error&#39;) {
          dropped++;
          totalDropped++;
          if (!drainScheduled) {
            drainScheduled = true;
            stream.once(&#39;drain&#39;, () =&gt; {
              drainScheduled = false;
              flushDroppedNotice();
            });
          }
          return false;
        }
      } else if (dropped &gt; 0 &amp;&amp; stream.writableLength &lt; maxBufferedBytes / 2) {
        flushDroppedNotice();
      }
    }

    stream.write(formatLine(level, msg, context));
    return true;
  }

  return {
    isDebug,
    log: (level, msg, ctx) =&gt; emit(level, msg, ctx),
    debug: (msg, ctx) =&gt; emit(&#39;debug&#39;, msg, ctx),
    info: (msg, ctx) =&gt; emit(&#39;info&#39;, msg, ctx),
    warn: (msg, ctx) =&gt; emit(&#39;warn&#39;, msg, ctx),
    error: (msg, ctx) =&gt; emit(&#39;error&#39;, msg, ctx),
    getStats: () =&gt; ({ droppedPending: dropped, totalDropped }),
  };
}</code></pre>
  <p><strong>2. Các route LabFlow sau khi làm sạch và đặt đúng mức log (<code>chay/obs-lab-1/giai/labflow-routes.mjs</code>):</strong></p>
  <pre><code class="language-javascript"><span class="tok-comment">// chay/obs-lab-1/giai/labflow-routes.mjs</span>
export function createRoutes(logger) {
  return {
    login(req) {
      if (req.body.password !== &#39;LabFlow@2026!&#39;) {
        logger.info(&#39;login rejected&#39;, {
          authScheme: &#39;password&#39;,
          reason: &#39;invalid_credentials&#39;,
          statusCode: 401,
          ms: req.simulatedMs,
        });
        return { status: 401, body: { error: &#39;Invalid credentials&#39; } };
      }
      logger.info(&#39;login succeeded&#39;, {
        userId: req.user.id,
        authScheme: &#39;password&#39;,
        statusCode: 200,
        ms: req.simulatedMs,
      });
      return { status: 200, body: { ok: true } };
    },

    createBooking(req) {
      if (logger.isDebug) {
        const snapshotCount = JSON.parse(JSON.stringify(BIG_CATALOG)).length;
        logger.debug(&#39;booking catalog snapshot&#39;, { catalogCount: snapshotCount });
      }
      if (!req.body.roomId) {
        logger.info(&#39;booking rejected&#39;, {
          userId: req.user.id,
          reason: &#39;missing_room_id&#39;,
          statusCode: 400,
          ms: req.simulatedMs,
        });
        return { status: 400, body: { error: &#39;roomId is required&#39; } };
      }
      logger.info(&#39;booking created&#39;, {
        bookingId: req.bookingId,
        userId: req.user.id,
        roomId: req.body.roomId,
        authScheme: &#39;Bearer&#39;,
        tokenId: req.headers[&#39;x-token-id&#39;],
        itemCount: req.body.items.length,
        statusCode: 201,
        ms: req.simulatedMs,
      });
      return { status: 201, body: { bookingId: req.bookingId } };
    },

    getRoom(req) {
      if (req.roomNotFound) {
        logger.info(&#39;room not found&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          statusCode: 404,
          ms: req.simulatedMs,
        });
        return { status: 404, body: { error: &#39;Room not found&#39; } };
      }
      if (req.cacheMissFallback) {
        logger.warn(&#39;cache fallback to database&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          fallbackSource: &#39;postgres&#39;,
          statusCode: 200,
          ms: req.simulatedMs,
        });
        return { status: 200, body: { roomId: req.params.id, source: &#39;postgres&#39; } };
      }
      if (req.dbTimeout) {
        logger.error(&#39;database query failed&#39;, {
          roomId: req.params.id,
          userId: req.user.id,
          dependency: &#39;postgres&#39;,
          errorCode: &#39;ETIMEDOUT&#39;,
          statusCode: 503,
          ms: req.simulatedMs,
        });
        return { status: 503, body: { error: &#39;Service unavailable&#39; } };
      }
      return { status: 200, body: { roomId: req.params.id, source: &#39;redis&#39; } };
    },
  };
}</code></pre>
  <p><strong>Kết quả chạy kiểm chứng trọn bộ lời giải:</strong></p>
  <div class="out">notice -&gt; RangeError: Invalid log level &quot;notice&quot;. Allowed: debug, info, warn, error
AUDIT RESULT    : PASS (0 violations)
Sent to Sentry   : 1
fastTs() saved 199 ns/line (26.5% faster than new Date().toISOString())
unguarded logger.debug (prod)       35893 ns/op    179.5 ms for 5000
guarded if (logger.isDebug)            23 ns/op      0.1 ms for 5000
  writer : mode=guarded | attempted=250000 | dropped=234520 | RSS 39.7 -&gt; 62.6 MB | writableLength=2097636 B | needDrain=true
  notice : {"ts":"2026-12-06T15:11:02.565Z","level":"warn","msg":"logs dropped due to stdout backpressure","dropped":234520}
A. process.exit(0)           | exit=0 | received=1041/10001 (lost=8960) | sawFatalLog=false
B. natural event-loop drain  | exit=0 | received=10001/10001 (lost=0) | sawFatalLog=true</div>
  <p><strong>Vì sao mỗi quyết định thiết kế đều cần thiết:</strong></p>
  <ul>
    <li><strong>Dùng <code>Math.floor(now / 1000)</code> trong <code>fastTs()</code>:</strong> tránh lỗi tràn số nguyên 32-bit có dấu của phép <code>| 0</code> vào năm 2038 mà vẫn giữ nguyên tốc độ đệm phần giây O(1).</li>
    <li><strong>Log <code>authScheme</code> + <code>tokenId</code> thay vì nguyên header <code>authorization</code>:</strong> vẫn cho phép bạn lần ra mọi hành động gắn với một token bị lộ (<code>jti_9a2f</code>) mà không phơi bày chuỗi JWT dùng để phát lại phiên.</li>
    <li><strong><code>stream.once(&#39;drain&#39;, ...)</code> kèm độ trễ ngưỡng (<code>&lt; maxBufferedBytes / 2</code>):</strong> tránh phát hàng loạt dòng báo rớt khi bộ đệm dao động quanh ngưỡng, đồng thời đảm bảo số dòng bị bỏ luôn được báo ra ngay cả khi lưu lượng dừng hẳn sau cơn bùng nổ.</li>
  </ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Cổng báo Sentry 5xx + lớp tẩy dữ liệu phòng thủ theo chiều sâu ngay trong <code>logger.mjs</code>:</strong> Áp dụng đồng thời <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a> (tẩy PII kiểu <code>sendDefaultPii: false</code> của <code>sentry.service.ts</code>) và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-3-muc-log">Bài 1.3</a> (<code>errorHandler.ts</code> chỉ báo <code>statusCode &gt;= 500</code>). Hãy thêm tuỳ chọn tẩy đệ quy (scrubber) trong <code>logger.mjs</code> tự thay mọi khoá khớp <code>/password|token|secret|authorization|cookie|apiKey/i</code> thành <code>&#39;[REDACTED]&#39;</code> và cắt mọi mảng dài hơn 10 phần tử thành <code>{ _truncatedArrayLength: arr.length }</code>, ĐỒNG THỜI gắn thêm hook tuỳ chọn <code>onSentryReport</code> chỉ kích hoạt khi <code>typeof record.statusCode === &#39;number&#39; &amp;&amp; record.statusCode &gt;= 500</code> (sau khi đã tẩy!). <em>Đạt khi:</em> chạy lại đủ 8 route LabFlow chỉ kích hoạt <code>onSentryReport</code> đúng 1 lần (lỗi <code>503</code> timeout DB, 0 PII/bí mật), cố tình truyền <code>{ body: { password: &#39;abc&#39; }, items: new Array(100) }</code> vào <code>logger.info()</code> vẫn vượt qua <code>audit-logs.mjs</code> với 0 vi phạm, VÀ bạn đo được thêm bao nhiêu <code>ns/op</code> cho lớp tẩy đó.</li>
  <li><strong>Tối ưu <code>fastTs()</code> sâu hơn nữa:</strong> Để ý rằng <code>String(now % 1000).padStart(3, &#39;0&#39;)</code> vẫn cấp phát chuỗi mỗi lần gọi. Hãy dựng sẵn mảng tra cứu 1.000 phần tử <code>MS_TABLE[0..999]</code> (<code>&#39;.000Z&#39;</code> … <code>&#39;.999Z&#39;</code>) lúc khởi động rồi chạy lại <code>04-bench-logger.mjs</code>. <em>Đạt khi:</em> bạn đo được chính xác chênh lệch <code>ns/op</code> giữa <code>padStart</code> và <code>MS_TABLE</code> trên máy mình.</li>
  <li><strong>Bắt <code>SIGTERM</code> thật trên máy chủ HTTP không phụ thuộc thư viện ngoài:</strong> Nối <code>logger.mjs</code> của bạn vào một máy chủ nhỏ viết bằng <code>node:http</code> (không cần cài gói npm nào; hoặc cài tuỳ chọn <code>npm i express</code> nếu bạn muốn thử trực tiếp trên Express) gồm route <code>/health</code> và <code>/bookings</code>, bắt tín hiệu <code>SIGTERM</code>, gọi <code>server.close()</code>, ghi dòng <code>&#39;shutdown complete&#39;</code> và kiểm chứng toàn bộ log trong bộ đệm xả sạch mà không gọi <code>process.exit(0)</code>. <em>Đạt khi:</em> gửi <code>kill -TERM &lt;pid&gt;</code> trong lúc nối stdout sang <code>slow-reader.mjs</code> vẫn nhận đủ 100% dòng request cộng thêm dòng <code>shutdown complete</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở một đội backend Node.js đi làm thật (kể cả kỳ OJT tại FPT Software hay khi tự vận hành hệ thống thật như <code>cuongthai.com</code>), PR chuẩn bị lên production hoặc buổi rà soát bảo mật đầu tiên gần như luôn có một lượt <strong>kiểm toán log (logging audit)</strong>: thay toàn bộ <code>console.log</code> rời rạc sang JSON có cấu trúc, tẩy PII/bí mật đạt chuẩn OWASP/GDPR, dẹp nhiễu cảnh báo 4xx và đảm bảo tiến trình tắt êm trong container Docker.</p>
<div class="note-ct">Trên <code>cuongthai.com</code>, backend đã dùng đúng mẫu logger hai chế độ trong <code>src/utils/logger.ts</code> (JSON ở production, văn bản dễ đọc cùng tập trường ở development), giới hạn báo lỗi Sentry trong <code>errorHandler.ts</code> chỉ cho 5xx, và từng gặp sự cố đầy đĩa VPS thật ngày 18/08/2026 — đúng điều kiện biến ống <code>stdout</code> của Docker thành một bên đọc chậm.</div>
<ul>
  <li><strong>Câu 1: Vì sao nội suy biến vào thông điệp log (<code>&#96;User &#36;{id} failed&#96;</code>) vẫn sai kể cả khi đã bọc trong JSON?</strong><br><em>Trả lời mẫu:</em> Vì <code>msg</code> là khoá định danh loại sự kiện dùng để gom nhóm, đếm và đặt cảnh báo. Nhét ID động vào <code>msg</code> biến một loại sự kiện thành hàng nghìn chuỗi dùng một lần, làm hỏng phép <code>GROUP BY msg</code> và cảnh báo tỷ lệ lỗi. Phải giữ <code>msg</code> cố định và đặt <code>userId</code> thành một trường JSON riêng.</li>
  <li><strong>Câu 2: Có người lỡ đẩy đoạn mã làm lộ JWT của người dùng vào log production. Bạn làm gì đầu tiên?</strong><br><em>Trả lời mẫu:</em> Việc đầu tiên là coi token đó đã bị lộ và <strong>xoay / thu hồi ngay lập tức</strong> — vì kho log được nhân bản sang trình thu, bảng điều khiển và bản sao lưu với phạm vi truy cập rộng hơn nhiều so với cơ sở dữ liệu. Sau đó mới sửa mã bỏ chỗ trải object, thêm allow-list/scrubber, rồi dọn lát log bị ảnh hưởng nếu chính sách lưu trữ yêu cầu.</li>
  <li><strong>Câu 3: Làm sao một trình thu log bị chậm có thể khiến container API Node.js bị OOM-kill?</strong><br><em>Trả lời mẫu:</em> Trong Docker, <code>fd 1</code> (<code>stdout</code>) là một cái ống nên Node ghi không đồng bộ bằng cách đệm byte trong RAM của tiến trình khi bên đọc tụt lại. <code>console.log</code> không bao giờ báo lỗi hay chặn khi ống đầy; <code>process.stdout.writableLength</code> phình không trần trong bộ nhớ ứng dụng cho tới khi chạm giới hạn RAM container và bị SIGKILL. Cách phòng theo thứ tự: giảm số dòng log trước, tách qua file + sidecar hoặc chặn trần <code>writableLength</code> (bỏ dòng khác error, đếm, báo), và để event loop tự xả thay vì gọi <code>process.exit()</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NDJSON / JSON Lines (JSON từng dòng)</span><span class="v">Mỗi dòng là một object JSON độc lập, giúp tệp log khổng lồ vẫn truyền theo luồng, nối ống và grep từng dòng được.</span></div>
  <div class="kv"><span class="k">Explicit allow-list (Danh sách trường cho phép)</span><span class="v">Tự liệt kê rõ từng trường muốn ghi thay vì trải nguyên object như <code>req.body</code>, <code>user</code> hay <code>err.config</code>.</span></div>
  <div class="kv"><span class="k">3 AM test (Phép thử 3 giờ sáng)</span><span class="v">Quy tắc tách mức log: có gọi người dậy lúc 3 giờ sáng không (<code>error</code>), chỉ cần theo dõi xu hướng (<code>warn</code>), sự kiện nghiệp vụ (<code>info</code>), hay tắt ở prod (<code>debug</code>)?</span></div>
  <div class="kv"><span class="k">Timestamp caching / <code>fastTs</code> (Đệm dấu thời gian)</span><span class="v">Định dạng phần giây ISO-8601 UTC một lần mỗi giây rồi nối mili giây, cắt gọn phần đắt nhất của một dòng log JSON.</span></div>
  <div class="kv"><span class="k">stdout backpressure (Nghẽn ngược ống stdout)</span><span class="v">Hiện tượng bên đọc ống tụt sau bên ghi Node.js, khiến các byte log chưa thoát kịp dồn ứ ngay trong RAM ứng dụng.</span></div>
  <div class="kv"><span class="k"><code>writableLength</code> &amp; <code>writableNeedDrain</code></span><span class="v">Hai thuộc tính có sẵn trên stream Node cho biết bao nhiêu byte đang xếp hàng trong <code>process.stdout</code> và liệu Node có đang đề nghị tạm ngừng ghi hay không.</span></div>
  <div class="kv"><span class="k">Graceful drain (Xả cạn êm ái)</span><span class="v">Để vòng lặp sự kiện Node.js tự xả sạch bộ đệm các luồng ghi trước khi thoát, thay vì cắt ngang bằng <code>process.exit()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phục vụ máy truy vấn trước bằng NDJSON (<code>ts</code>, <code>level</code>, <code>msg</code> + các trường lọc/số tường minh), và hiển thị dễ đọc lúc development với đúng tập trường đó.</li>
  <li>Không bao giờ trải thân request, header, model ORM, config lỗi hay mảng không giới hạn vào log — chỉ một lượt áp allow-list đã cắt gọn đầu ra 8 request của LabFlow đi 46× (62,8 KB → 1,36 KB) và dọn sạch 28 vi phạm.</li>
  <li>Giữ lời hứa mức log bằng phép thử 3 giờ sáng (lỗi 4xx phía client không phải <code>error</code>) và bọc ngữ cảnh <code>debug</code> đắt đỏ bằng <code>if (logger.isDebug)</code> để production trả gần như 0 ns.</li>
  <li>Luôn đo trước khi tối ưu: <code>new Date().toISOString()</code> chiếm phần lớn chi phí tuần tự hoá JSON, còn bản thân phép ghi ra <code>fd 1</code> lại đắt gấp 2×–6× tuần tự hoá — hãy cắt số dòng log trước.</li>
  <li>Vì Docker nối <code>stdout</code> vào một ống bất đồng bộ, hãy phòng thủ nghẽn ngược (chặn trần <code>writableLength</code>, giữ <code>error</code>, báo <code>dropped</code>) và để tiến trình tự xả cạn thay vì gọi <code>process.exit(0)</code>.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Ghi chú về Process &amp; I/O của stdout</span><span class="lc-sub">Đặc tả chính thức cho biết khi nào process.stdout ghi đồng bộ (file/TTY) và khi nào ghi không đồng bộ (ống) trên từng hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/stream.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Writable Streams &amp; Nghẽn ngược</span><span class="lc-sub">Ý nghĩa chính xác của writableLength, writableNeedDrain, highWaterMark và sự kiện drain dùng trong Lớp phòng thủ 3.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Sổ tay SRE của Google — Giám sát hệ thống phân tán</span><span class="lc-sub">Vì sao mọi tín hiệu lỗi và cảnh báo phải gắn với hành động thật của con người — nền tảng của phép thử 3 giờ sáng.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Khoá Node.js — Bài 15.1: Ba trụ cột và điểm dừng của console.log</span><span class="lc-sub">Tham chiếu chéo phép đo 5 cách ghi log, độ trễ nhịp tim và đệm ống stdout trên Node.js 22.</span></span>
</a>
</div>
`,
};
