/**
 * system-design — Chapter 1 — Estimation and cost / Chương 1 — Ước lượng và chi phí
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-02T02:44. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G01_1 from './giang/sysd-01-1.mjs';
import G01_2 from './giang/sysd-01-2.mjs';
import G01_3 from './giang/sysd-01-3.mjs';
import G01_4 from './giang/sysd-01-4.mjs';
import G01_5 from './giang/sysd-01-5.mjs';

export default {
  title: "Chapter 1 — Estimation and cost|||Chương 1 — Ước lượng và chi phí",
  description: "Số liệu trước, sơ đồ sau.",
  lessons: [
    {
      title: "1.1 — Back-of-the-envelope with real measurements|||1.1 — Ước lượng nhanh bằng số đo thật",
      slug: "sysd-1-1-uoc-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự đo tốc độ RAM, CPU, SQLite và đĩa thật trên máy/VPS của bạn rồi tính DAU sang QPS trung bình/đỉnh và dung lượng 5 năm có tính chỉ mục, bloat, WAL và sao lưu.",
      content: `
${G01_1}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Estimation &amp; Capacity</span>
<h2>Back-of-the-envelope estimation anchored to real hardware measurements</h2>
<p class="lead">Back-of-the-envelope estimation is not about memorizing a decade-old latency table from the internet and multiplying random numbers on a whiteboard. It is about measuring what your own machine or VPS can actually do, turning business growth (DAU) into average, peak-hour, and flash-spike QPS, and projecting 5-year storage with real disk overhead (indexes, MVCC/bloat, WAL, and backups) so your architecture decisions rest on numbers instead of guesses.</p>

<p>Think of opening a campus canteen that serves 100 lunches today and expects to serve 10,000 lunches in five years. You do not guess how many pots, refrigerators, and cashiers to buy by reading a blog post about a restaurant in New York. First, you time <strong>your own stove and cashier</strong> (how many seconds to plate one meal, how long to ring up one student). Second, you separate the <strong>24-hour average</strong> from the <strong>12:00 lunch rush</strong> and the <strong>Monday 07:00 flood</strong> when five lecture halls dismiss at the exact same minute. Third, when sizing the cold storage room for the next five years, you never multiply the volume of one cardboard box by 10,000 — because shelves, aisles, spoiled-box buffer, and reserve stock take up two to three times the raw box volume. System capacity estimation follows those exact three steps.</p>

<div class="callout ok"><p><strong>Where we are in the course:</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1</a> you built a starter estimation script, and in <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a> you locked down functional scope, user profiles, and SLO targets. Chapter 1 now gives you the quantitative engine behind every architecture choice in Chapters 2–13: this lesson covers <strong>hardware measurement, DAU &rarr; QPS, and 5-year storage</strong>; <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a> uses these numbers with Little's Law to find your first bottleneck; and <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a> converts them into monthly USD bills.</p></div>

<h3>1. Latency &amp; throughput numbers: measure your own VPS, do not memorize old blogs</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design — 8.1 Latency budgets</a>: you already saw how a single API request splits across network and server hops, why percentiles (p50/p95/p99) beat averages, and how to expose per-step timings with <code>Server-Timing</code>. In this lesson we do not repeat those basics; we go deeper into <strong>measuring your own storage/CPU ceiling honestly</strong> (including durable <code>fsync</code> vs batched writes and OS page cache traps) and turning hardware numbers into system-wide capacity limits.</p></div>

<p>Many engineers still quote the classic "Numbers Every Programmer Should Know" table from the 2010s (L1 cache, spinning HDD seek, datacenter round-trip). The <em>relative order of magnitude</em> is still helpful — RAM is orders of magnitude faster than SSD, which is faster than cross-region network — yet the absolute numbers have shifted dramatically: modern NVMe SSDs behave nothing like spinning disks, cloud VPS block volumes share I/O with neighboring tenants, and Node.js JSON/gzip costs depend heavily on your exact CPU architecture and payload shape. Worse, a sloppy benchmark easily fools you by measuring the OS RAM cache instead of the real disk (for full benchmarking rigor — JIT warm-up, percentiles, and coordinated omission — see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems for Developers — 15.6 Honest benchmarking</a>).</p>

<p>Instead of guessing, run a zero-dependency Node.js benchmark on your laptop <strong>and</strong> on your production VPS so you have a real hardware cheat sheet for the exact machine your code runs on. Copy and save the full script below as <code>01-do-phan-cung-thuc.mjs</code> (or run <code>chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</code> if you cloned the repo; works out of the box on Node 22.13+ / 23.4+ because <code>node:sqlite</code> needs no flag; on older Node 22 releases pass <code>--experimental-sqlite</code>). Notice that it writes temp files to <code>process.env.BENCH_DIR ?? process.cwd()</code> rather than <code>os.tmpdir()</code>, because many Linux distros mount <code>/tmp</code> as RAM-backed <code>tmpfs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</span>
<span class="tok-comment">// Measures real RAM, CPU (JSON, gzip), SQLite (PK read, durable single write, batched write)</span>
<span class="tok-comment">// and sequential disk I/O on your current machine (zero external npm packages).</span>
<span class="tok-comment">// Re-run this exact script on your VPS to get a cheat sheet for your production hardware.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function formatDuration(ms) {
  if (ms &lt; 0.001) return &#96;&#36;{(ms * 1e6).toFixed(1)} ns&#96;;
  if (ms &lt; 1) return &#96;&#36;{(ms * 1e3).toFixed(1)} us&#96;;
  return &#96;&#36;{ms.toFixed(2)} ms&#96;;
}

function measureBatch(name, warmup, runs, opsPerRun, fn) {
  for (let i = 0; i &lt; warmup; i++) fn();
  const samples = [];
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    fn();
    const dt = (performance.now() - t0) / opsPerRun;
    samples.push(dt);
  }
  samples.sort((a, b) =&gt; a - b);
  const p50 = percentile(samples, 50);
  const p95 = percentile(samples, 95);
  const p99 = percentile(samples, 99);
  const opsPerSec = p50 &gt; 0 ? Math.round(1000 / p50) : 0;
  return { name, p50, p95, p99, opsPerSec };
}

<span class="tok-comment">// Write temp files to BENCH_DIR or cwd so we benchmark the real persistent disk partition</span>
<span class="tok-comment">// (avoids os.tmpdir() / /tmp which many Linux distros mount as RAM-backed tmpfs)</span>
const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-1-bench-'));
const dbPath = path.join(tmpDir, 'bench.sqlite');
const seqReadPath = path.join(tmpDir, 'seq-16mb.bin');
const seqWritePath = path.join(tmpDir, 'seq-4mb.bin');

try {
  console.log('=== DO PHAN CUNG &amp; LUU TRU THUC TE (1 lan chay) ===');
  console.log(&#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version} | &#36;{os.cpus().length} CPU logical&#96;);
  console.log('');

  <span class="tok-comment">// 1. RAM Map lookup (100,000 keys)</span>
  const ramMap = new Map();
  for (let i = 0; i &lt; 100_000; i++) {
    ramMap.set(&#96;room:&#36;{i}&#96;, { id: i, capacity: 40, building: 'Beta' });
  }
  let ramSink = 0;
  const rRam = measureBatch('RAM: Map.get (100k keys)', 5, 40, 20_000, () =&gt; {
    for (let i = 0; i &lt; 20_000; i++) {
      ramSink += ramMap.get(&#96;room:&#36;{(i * 17) % 100_000}&#96;).capacity;
    }
  });

  <span class="tok-comment">// 2. CPU: JSON stringify + parse (~4.7 KB response)</span>
  const payloadObj = {
    lessonId: 'sysd-1-1-uoc-luong',
    course: 'system-design',
    sections: Array.from({ length: 24 }, (_, i) =&gt; ({
      id: i + 1,
      code: &#96;SEC-&#36;{String(i + 1).padStart(2, '0')}-&#36;{(i * 7919) % 997}&#96;,
      title: &#96;Section &#36;{i + 1} capacity and latency estimation&#96;,
      summary: &#96;Back-of-the-envelope check #&#36;{i + 1} with hardware measurements.&#96;,
      tags: ['qps', 'storage', 'latency', 'ram'],
    })),
  };
  const payloadBytes = Buffer.byteLength(JSON.stringify(payloadObj));
  let jsonSink = 0;
  const rJson = measureBatch(&#96;CPU: JSON stringify+parse (~&#36;{(payloadBytes / 1024).toFixed(1)} KB)&#96;, 10, 50, 200, () =&gt; {
    for (let i = 0; i &lt; 200; i++) {
      const s = JSON.stringify(payloadObj);
      const o = JSON.parse(s);
      jsonSink += o.sections.length;
    }
  });

  <span class="tok-comment">// 3. CPU: gzipSync ~64 KB realistic diverse JSON payload (bookings list)</span>
  const diverseBookings = Array.from({ length: 340 }, (_, i) =&gt; ({
    id: &#96;bk_&#36;{(100000 + i * 37).toString(36)}_&#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(16)}&#96;,
    student: &#96;SE&#36;{180000 + ((i * 73) % 9999)}&#96;,
    room: &#96;LAB-&#36;{['ALPHA', 'BETA', 'GAMMA', 'DELTA'][i % 4]}-&#36;{(i % 25) + 1}&#96;,
    slot: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T&#36;{String(7 + (i % 10)).padStart(2, '0')}:00:00Z&#96;,
    equipment: [&#96;OSC-&#36;{(i * 13) % 99}&#96;, &#96;KIT-ESP32-&#36;{(i * 29) % 199}&#96;],
    note: &#96;Lab session &#36;{i + 1} group &#36;{(i % 18) + 1} checksum &#36;{((i * 1103515245 + 12345) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  const raw64k = Buffer.from(JSON.stringify(diverseBookings));
  let gzipRatio = 0;
  const rGzip = measureBatch(&#96;CPU: gzipSync &#36;{(raw64k.length / 1024).toFixed(0)} KB diverse JSON&#96;, 5, 40, 5, () =&gt; {
    for (let i = 0; i &lt; 5; i++) {
      const z = zlib.gzipSync(raw64k, { level: 6 });
      gzipRatio = z.length / raw64k.length;
    }
  });

  <span class="tok-comment">// Prepare SQLite database with 50,000 booking rows</span>
  const db = new DatabaseSync(dbPath);
  db.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA fullfsync = ON;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_id INTEGER NOT NULL,
      room_code TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      note TEXT NOT NULL
    );
  &#96;);
  const insertStmt = db.prepare(
    'INSERT INTO bookings (id, student_id, room_code, slot_key, note) VALUES (?, ?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 50_000; i++) {
    insertStmt.run(
      i,
      1000 + (i % 5000),
      &#96;LAB-&#36;{(i % 40) + 1}&#96;,
      &#96;2026-12-02T0&#36;{(i % 8) + 1}:00&#96;,
      'Dat phong thuc hanh mang va co so du lieu nhom 4 sinh vien'
    );
  }
  db.exec('COMMIT');

  <span class="tok-comment">// 4. SQLite PK lookup (warm page cache)</span>
  const selectPk = db.prepare('SELECT id, student_id, room_code, slot_key FROM bookings WHERE id = ?');
  let sqlSink = 0;
  const rSqlPk = measureBatch('SQLite: SELECT by PRIMARY KEY (50k rows)', 10, 60, 200, () =&gt; {
    for (let i = 0; i &lt; 200; i++) {
      const row = selectPk.get(((i * 97) % 50_000) + 1);
      sqlSink += row.student_id;
    }
  });

  <span class="tok-comment">// 5. SQLite single durable INSERT (1 fullfsync per row)</span>
  let nextId = 60_000;
  const rSqlSingleWrite = measureBatch('SQLite: 1 INSERT durable (fullfsync=ON)', 2, 15, 1, () =&gt; {
    nextId++;
    insertStmt.run(nextId, 2026, 'LAB-09', '2026-12-03T07:00', 'Ghi le 1 dong ep flush xuong dia that');
  });

  <span class="tok-comment">// 6. SQLite batched 100 INSERTs in 1 transaction (amortized per row)</span>
  const rSqlBatchWrite = measureBatch('SQLite: batch 100 INSERT / 1 tx (per row)', 2, 15, 100, () =&gt; {
    db.exec('BEGIN');
    for (let i = 0; i &lt; 100; i++) {
      nextId++;
      insertStmt.run(nextId, 2026, 'LAB-09', '2026-12-03T08:00', 'Ghi gop lo 100 dong trong 1 giao dich');
    }
    db.exec('COMMIT');
  });
  db.close();

  <span class="tok-comment">// 7. Sequential read 16 MB from disk file (warm OS page cache)</span>
  const buf16m = Buffer.alloc(16 * 1024 * 1024, 0x61);
  fs.writeFileSync(seqReadPath, buf16m);
  let readBytesTotal = 0;
  const rSeqRead = measureBatch('Disk/OS cache: readFileSync 16 MB', 2, 20, 1, () =&gt; {
    const b = fs.readFileSync(seqReadPath);
    readBytesTotal += b.length;
  });

  <span class="tok-comment">// 8. Sequential write 4 MB + fsyncSync</span>
  const buf4m = Buffer.alloc(4 * 1024 * 1024, 0x62);
  const rSeqWrite = measureBatch('Disk: write 4 MB + fsyncSync', 1, 12, 1, () =&gt; {
    const fd = fs.openSync(seqWritePath, 'w');
    fs.writeSync(fd, buf4m);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
  });

  const rows = [rRam, rJson, rGzip, rSqlPk, rSqlSingleWrite, rSqlBatchWrite, rSeqRead, rSeqWrite];
  console.log(
    'Thao tac'.padEnd(46) +
      'p50'.padStart(11) +
      'p95'.padStart(11) +
      'p99'.padStart(11) +
      '~ops/s (1 nhan)'.padStart(18)
  );
  console.log('-'.repeat(97));
  for (const r of rows) {
    console.log(
      r.name.padEnd(46) +
        formatDuration(r.p50).padStart(11) +
        formatDuration(r.p95).padStart(11) +
        formatDuration(r.p99).padStart(11) +
        r.opsPerSec.toLocaleString('en-US').padStart(18)
    );
  }

  const readMBs = (16 / (rSeqRead.p50 / 1000)).toFixed(0);
  const writeMBs = (4 / (rSeqWrite.p50 / 1000)).toFixed(0);
  const batchSpeedup = (rSqlSingleWrite.p50 / rSqlBatchWrite.p50).toFixed(1);
  console.log('');
  console.log(&#96;Ti le nen gzip &#36;{(raw64k.length / 1024).toFixed(1)} KB JSON da dang: &#36;{(gzipRatio * 100).toFixed(1)}% kich thuoc goc&#96;);
  console.log(&#96;Gop lo 100 INSERT trong 1 tx nhanh hon ghi le (moi dong): ~&#36;{batchSpeedup}x&#96;);
  console.log(&#96;Bang thong doc 16 MB (OS page cache): ~&#36;{readMBs} MB/s | ghi 4 MB + fsync: ~&#36;{writeMBs} MB/s&#96;);
  console.log(&#96;(Kiem tinh: ramSink=&#36;{ramSink &gt; 0}, jsonSink=&#36;{jsonSink &gt; 0}, sqlSink=&#36;{sqlSink &gt; 0}, readMB=&#36;{readBytesTotal / (1024 * 1024)})&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your laptop and your VPS will produce different numbers, which is the whole point of measuring):</p>

<div class="out">=== DO PHAN CUNG &amp; LUU TRU THUC TE (1 lan chay) ===
Moi truong: darwin arm64 | Node v26.8.1 | 10 CPU logical

Thao tac                                              p50        p95        p99   ~ops/s (1 nhan)
-------------------------------------------------------------------------------------------------
RAM: Map.get (100k keys)                         298.0 ns   357.0 ns   432.2 ns         3,355,212
CPU: JSON stringify+parse (~4.6 KB)               12.6 us    13.2 us    13.3 us            79,297
CPU: gzipSync 62 KB diverse JSON                 522.0 us   562.1 us   572.6 us             1,916
SQLite: SELECT by PRIMARY KEY (50k rows)           2.1 us     2.3 us     2.7 us           486,667
SQLite: 1 INSERT durable (fullfsync=ON)           4.35 ms    8.16 ms    8.16 ms               230
SQLite: batch 100 INSERT / 1 tx (per row)         45.0 us    52.0 us    52.0 us            22,243
Disk/OS cache: readFileSync 16 MB                 2.92 ms    6.72 ms    6.93 ms               343
Disk: write 4 MB + fsyncSync                      8.20 ms    9.18 ms    9.18 ms               122

Ti le nen gzip 61.9 KB JSON da dang: 18.7% kich thuoc goc
Gop lo 100 INSERT trong 1 tx nhanh hon ghi le (moi dong): ~96.7x
Bang thong doc 16 MB (OS page cache): ~5485 MB/s | ghi 4 MB + fsync: ~488 MB/s
(Kiem tinh: ramSink=true, jsonSink=true, sqlSink=true, readMB=352)</div>

<p>Look closely at the four orders of magnitude that jump right off the screen from one 2-second run:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nanoseconds (~298 ns)</span><span class="lz-v"><strong>RAM lookup (<code>Map.get</code>):</strong> ~3.36M ops/s on one core. In-memory caches and hash tables are virtually free compared to I/O.</span></div>
  <div class="lz-layer"><span class="lz-k">Single-digit &micro;s (~2–13 &micro;s)</span><span class="lz-v"><strong>Warm PK lookup &amp; small JSON:</strong> reading an indexed row already in page cache (~2.1 &micro;s) or parsing a 4.6 KB JSON payload (~12.6 &micro;s) sustains 79k–487k ops/s per core.</span></div>
  <div class="lz-layer"><span class="lz-k">Hundreds of &micro;s (~45–522 &micro;s)</span><span class="lz-v"><strong>Batched writes &amp; gzip compression:</strong> compressing a 62 KB diverse JSON payload takes ~522 &micro;s (~1,916 req/s on 1 core) and shrinks it to 18.7% size — a classic CPU-vs-bandwidth trade-off.</span></div>
  <div class="lz-layer"><span class="lz-k">Milliseconds (~4.4–8.2 ms)</span><span class="lz-v"><strong>Durable disk flush (<code>fullfsync</code>):</strong> flushing a single committed <code>INSERT</code> to real storage costs <strong>4.35 ms</strong> (~230 writes/s) — roughly <strong>15,000&times; slower than RAM</strong>. Batching 100 inserts into 1 transaction amortizes that single flush down to 45.0 &micro;s/row (~96.7&times; faster).</span></div>
</div>

<p>That single comparison between <strong>230 durable writes/s</strong> (1 row per commit) and <strong>22,243 rows/s</strong> (100 rows per commit) immediately drives real system design: if 2,500 IoT sensors push readings every 15 seconds (~167 writes/s on average, higher during reconnect bursts), writing each sensor packet as an isolated durable transaction will saturate disk syncs fast — whereas buffering 100 events in memory or a queue and flushing in batches gives you two orders of magnitude of headroom. (We will build that ingestion pipeline in <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>.)</p>

<p>When you SSH into a real Linux VPS (such as your 6 GB VPS running Docker), run the quick 30-second probe below from inside your <strong>persistent data partition</strong> (not <code>/tmp</code>, which modern systemd Linux distros such as Debian 13+, recent Ubuntu, Fedora, and RHEL mount as RAM-backed <code>tmpfs</code> — where <code>oflag=direct</code> fails with <code>Invalid argument</code> and disk benchmarks accidentally measure RAM) to capture real disk sync, Redis loopback, and external network RTT (illustrative Linux VPS commands — not executed in this lesson because the authoring machine is macOS without a target VPS; the equivalent storage and CPU measurements ran in Demo 1 above):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on your own Linux VPS inside the persistent data partition (test in off-peak hours)</span>
<span class="tok-comment"># 1. Re-run the Node.js hardware benchmark pointing BENCH_DIR at your real data disk (not /tmp)</span>
BENCH_DIR=/var/tmp node 01-do-phan-cung-thuc.mjs

<span class="tok-comment"># 2. Sequential write with real fdatasync on the persistent disk (use "; rm -f" so cleanup always runs)</span>
dd if=/dev/zero of=./vps-bench.bin bs=1M count=64 conv=fdatasync oflag=direct; rm -f ./vps-bench.bin

<span class="tok-comment"># 3. Local Redis loopback throughput (if redis-tools is installed)</span>
redis-benchmark -h 127.0.0.1 -p 6379 -t get,set -n 50000 -q

<span class="tok-comment"># 4. Measure cumulative timing milestones from t=0 (DNS, TCP, TLS, TTFB, total) to an upstream dependency</span>
<span class="tok-comment"># Note: curl time_* values are cumulative from t=0, NOT per-hop durations!</span>
<span class="tok-comment"># Individual hop durations: TCP = tcp_done - dns_done | TLS = tls_done - tcp_done | Server wait = ttfb - tls_done</span>
curl -s -o /dev/null -w "dns_done=%{time_namelookup}s tcp_done=%{time_connect}s tls_done=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s&#92;n" https://example.com/</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting an OS-cached write benchmark and forgetting the "noisy neighbor" on a cheap VPS.</strong> Look at Demo 1's output: <code>readFileSync 16 MB</code> clocked ~5,485 MB/s only because the 16 MB file sat warm in the operating system's RAM page cache — not because the SSD reads at 5.5 GB/s. Similarly, if you test SQLite on macOS with only <code>PRAGMA synchronous = FULL</code> and without <code>PRAGMA fullfsync = ON</code>, the drive cache can make single inserts appear ~100&times; faster than real power-loss-safe commits, and benchmarking inside <code>/tmp</code> on a Linux VPS backed by <code>tmpfs</code> measures RAM instead of SSD. On a shared cloud VPS, another tenant's backup job can also spike your disk <code>fsync</code> p99 from 3 ms to 40 ms without a single line of your code changing. Always measure on the real persistent volume with explicit sync flags and record p99, never just a warm average.</p></div>

<h3>2. From DAU to average QPS, peak-hour QPS, and flash spikes</h3>

<p>Every traffic estimate starts with a business metric — usually <strong>DAU (Daily Active Users)</strong> — and translates it into engineering units that map directly to CPU cores, connection pools, and network cards. Never stop at the 24-hour average; walk all five steps in sequence:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">DAU &amp; action split</span><span class="lz-d">Separate reads, app writes, and machine/IoT writes. Read/write ratios (e.g., 9:1 or 100:1) dictate caching vs DB write limits.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Average QPS (&divide; 86,400)</span><span class="lz-d">1 day = 86,400 seconds (often rounded to 100,000 for quick mental math). Gives the baseline load floor.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Peak-hour QPS (&times;3 to &times;8)</span><span class="lz-d">Humans sleep at 03:00 and cluster into work/study hours. Multiply human traffic by a peak factor — NOT steady 24/7 IoT sensors.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Flash spike (burst window)</span><span class="lz-d">Scheduled openings (07:00 lab registration, ticket drops) pack thousands of writes into 10–60 seconds. Size locks and queues for this.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Bandwidth (Mbps) &amp; ceiling</span><span class="lz-d">Multiply peak QPS by compressed payload size &times; 8 bits. Compare against your Demo 1 measured ops/s and NIC/egress limits.</span></div>
</div>

<p>Notice two subtle rules that separate a production estimate from a naive textbook calculation:</p>
<ul>
  <li><strong>Separate human traffic from steady background/machine traffic.</strong> In LabFlow, students browse and book mostly between 07:00 and 22:00 (so human traffic spikes &times;5 to &times;8 above the 24-hour average), whereas 500 lab IoT sensors push temperature/power telemetry every 15 seconds around the clock (~33.3 writes/s steadily). Multiplying IoT traffic by &times;5 would wildly overestimate steady ingestion, while forgetting to add it would hide the dominant write workload!</li>
  <li><strong>Peak-hour QPS is NOT your worst spike.</strong> Daily peak hour smooths traffic over 3,600 seconds. A synchronized event — such as 1,500 students hitting refresh and "Book Lab" during the first 10 seconds after slots open at 07:00 — creates a short, intense surge (+300 req/s from the booking wave alone, including <strong>150 booking writes/s</strong> hammering a handful of popular room rows, pushing total traffic to <strong>347.8 req/s</strong> on top of baseline + IoT — more than 3&times; the 105.7 req/s daily peak hour). Two famous public launch failures illustrate this gap: when <strong>HealthCare.gov</strong> launched on October 1, 2013, and during <strong>Ticketmaster's</strong> Taylor Swift tour presale on November 15, 2022, the systems were not broken by a quiet 24-hour average — they collapsed under massive, synchronized burst demand that overwhelmed downstream bottlenecks and queuing layers.</li>
</ul>

<p>Keep a compact <strong>power-of-2 &amp; rounding cheat sheet</strong> handy so you can sanity-check any script output in your head during a design review:</p>

<table>
  <thead>
    <tr><th>Quantity</th><th>Exact value</th><th>Quick mental shortcut</th><th>Where you use it immediately</th></tr>
  </thead>
  <tbody>
    <tr><td>Seconds in 1 day</td><td><code>86,400 s</code></td><td><code>~10&#8309; s</code> (100,000 s is ~15.7% larger than 86,400 s &rarr; dividing by <code>10&#8309;</code> <strong>underestimates QPS by ~14%</strong>; real load is ~16% higher)</td><td><code>10M req/day &divide; 10&#8309; &approx; 100 QPS</code> (exact: 115.7 QPS)</td></tr>
    <tr><td>Seconds in 1 month (30d)</td><td><code>2,592,000 s</code></td><td><code>~2.6 &times; 10&#8310; s</code></td><td>Converting average QPS to monthly request bills</td></tr>
    <tr><td>Seconds in 1 year</td><td><code>31,536,000 s</code></td><td><code>~3.15 &times; 10&#8311; s</code></td><td>Annual log/event counts from steady QPS</td></tr>
    <tr><td>Binary storage steps</td><td><code>1 KB = 1,024 B</code> &middot; <code>1 GB = 2&#179;&#8304; B</code></td><td><code>10&#179; / 10&#8310; / 10&#8313; / 10&#185;&#178;</code> (KB / MB / GB / TB)</td><td><code>1M rows &times; 1 KB &approx; 1 GB</code>; <code>1B rows &times; 1 KB &approx; 1 TB</code></td></tr>
    <tr><td>Bits vs Bytes (network)</td><td><code>1 Byte = 8 bits</code></td><td><code>1 MB/s = 8 Mbps</code> (network cards rate in bits/s!)</td><td>Forgetting <code>&times; 8</code> underestimates network bandwidth by 8&times;</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — dividing daily requests by 86,400 and declaring "only 1.4 writes/sec, a tiny VPS is fine."</strong> In our LabFlow 10-university scenario below, average app write QPS is just <code>1.4 req/s</code> — easily hidden behind coffee-break noise. Yet peak-hour app writes reach <code>7.2 req/s</code>, IoT adds <code>33.3 writes/s</code> continuously, and the 07:00 registration burst hits <code>150.0 booking writes/s</code> (<code>347.8 req/s</code> total including reads + baseline/IoT) targeting the exact same room slots. Worse, mixing up <strong>MB/s</strong> (bytes) with <strong>Mbps</strong> (bits) makes your network estimate 8&times; too small. Always write three rows in every design doc: <em>Average QPS</em>, <em>Peak-Hour QPS</em>, and <em>Flash-Spike QPS</em>, with explicit units.</p></div>

<h3>3. 5-year storage projection: why "rows &times; column bytes" is always 2&times; to 3&times; too small</h3>

<p>The most common storage mistake in student projects and early-career design docs is multiplying <code>total_rows &times; raw_column_bytes</code> for Year 1 and multiplying by 5. In real production systems, that formula misses <strong>five compounding multipliers</strong>:</p>
<ol>
  <li><strong>Compound growth (not linear &times;5):</strong> If your user base grows 40% per year, Year 5 alone generates <code>1.4&#8308; = 3.84&times;</code> as much data as Year 1. Total 5-year storage is <code>1 + 1.4 + 1.96 + 2.74 + 3.84 = 10.95&times;</code> Year 1 — more than <strong>double</strong> a naive <code>5 &times; Year 1</code> guess!</li>
  <li><strong>B-tree indexes:</strong> Every secondary index duplicates key columns plus pointers across B-tree pages (which typically stay 60–80% full after page splits). Three ordinary indexes can almost double a table's disk footprint on their own.</li>
  <li><strong>MVCC dead tuples, free pages, and bloat:</strong> In PostgreSQL (and after <code>UPDATE</code>/<code>DELETE</code> churn in SQLite before <code>VACUUM</code>), old row versions and empty pages keep occupying disk space (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL — 14.3 VACUUM, autovacuum and bloat</a>).</li>
  <li><strong>WAL (Write-Ahead Log) and backups:</strong> To survive crashes and support point-in-time recovery, PostgreSQL keeps WAL segments alongside base backups (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL — 15.2 WAL and PITR</a>). Keeping even two backup copies triples total storage consumption across primary + backup tiers.</li>
  <li><strong>Non-DB disk consumers sharing the same volume:</strong> Application logs, Docker image layers, and build caches live on the same VPS disk unless explicitly separated.</li>
</ol>

<div class="note-ct"><p><strong>Real incident from <code>cuongthai.com</code> (August 18, 2026 — disk exhaustion on a shared VPS):</strong> During a Next.js build on the single 6 GB VPS, deployment crashed mid-flight with <code>no space left on device</code> as free disk space collapsed to <strong>1.8 GB</strong>. Docker build cache had previously ballooned to <strong>7.6 GB</strong> on the very same disk hosting PostgreSQL! The fix was architectural, not just running <code>rm -rf</code>: move Docker builds to a home workstation (12 cores / 31 GB RAM) so the VPS only pulls finished images, store media on Cloudflare R2 instead of local disk, and add a weekly GitHub Actions disk-cleanup cron. For diagnosing Linux disk and inode exhaustion, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS — 8.4 ENOSPC</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS for Developers — 2.4 Full disk and slow I/O</a>.</p></div>

<p>Do not take the <code>2&times;–3&times;</code> overhead factor on faith — <strong>measure it right now</strong> on 50,000 real booking rows in <code>node:sqlite</code>. Copy and save the full script below as <code>03-kiem-sai-so-bo-nho-dia.mjs</code> (or run <code>chay/sysd-1-1-uoc-luong/03-kiem-sai-so-bo-nho-dia.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/03-kiem-sai-so-bo-nho-dia.mjs</span>
<span class="tok-comment">// Empirical proof on node:sqlite:</span>
<span class="tok-comment">// Why summing raw column bytes underestimates physical disk usage by 2-3x</span>
<span class="tok-comment">// once B-tree indexes and UPDATE/DELETE page splits + free pages (bloat) are included.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const ROWS = 50_000;
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-1-1-disk-'));

function fileBytes(p) {
  let total = 0;
  for (const suffix of ['', '-wal', '-shm']) {
    const f = p + suffix;
    if (fs.existsSync(f)) total += fs.statSync(f).size;
  }
  return total;
}

function kb(bytes) {
  return &#96;&#36;{(bytes / 1024).toFixed(1)} KB&#96;;
}

function mb(bytes) {
  return &#96;&#36;{(bytes / (1024 * 1024)).toFixed(2)} MB&#96;;
}

function calcLiveLogicalBytes(db) {
  return db
    .prepare(
      &#96;SELECT SUM(
         16 +
         LENGTH(CAST(room_code AS BLOB)) +
         LENGTH(CAST(slot_start AS BLOB)) +
         LENGTH(CAST(status AS BLOB)) +
         LENGTH(CAST(created_at AS BLOB)) +
         LENGTH(CAST(note AS BLOB))
       ) AS bytes FROM bookings&#96;
    )
    .get().bytes;
}

function seedRows(db) {
  db.exec(&#96;
    PRAGMA journal_mode = DELETE;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_id INTEGER NOT NULL,
      room_code TEXT NOT NULL,
      slot_start TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      note TEXT NOT NULL
    );
  &#96;);
  const ins = db.prepare(
    'INSERT INTO bookings (id, student_id, room_code, slot_start, status, created_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  for (let i = 1; i &lt;= ROWS; i++) {
    const studentId = 10_000 + (i % 8_000);
    const roomCode = &#96;FPT-LAB-&#36;{String((i % 60) + 1).padStart(2, '0')}&#96;;
    const slotStart = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T&#36;{String(7 + (i % 10)).padStart(2, '0')}:00:00Z&#96;;
    const status = i % 10 === 0 ? 'CANCELLED' : 'CONFIRMED';
    const createdAt = &#96;2026-11-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:15:30Z&#96;;
    const note = &#96;Dat phong thuc hanh mon SDN302 nhom &#36;{(i % 15) + 1} - thiet bi oscilloscope va bo kit IoT&#96;;
    ins.run(i, studentId, roomCode, slotStart, status, createdAt, note);
  }
  db.exec('COMMIT');
  return calcLiveLogicalBytes(db);
}

try {
  console.log(&#96;=== KIEM CHUNG HE SO PHINH DIA THAT (&#36;{ROWS.toLocaleString('en-US')} dong node:sqlite) ===&#96;);

  <span class="tok-comment">// Case A: Base table only (no secondary indexes)</span>
  const pathA = path.join(tmpDir, 'a-table-only.sqlite');
  const dbA = new DatabaseSync(pathA);
  const logicalBytes = seedRows(dbA);
  const pagesA = dbA.prepare('PRAGMA page_count').get().page_count;
  const pageSize = dbA.prepare('PRAGMA page_size').get().page_size;
  dbA.close();
  const sizeA = fileBytes(pathA);

  <span class="tok-comment">// Case B: Add 3 typical B-tree indexes for a booking app</span>
  const pathB = path.join(tmpDir, 'b-with-indexes.sqlite');
  const dbB = new DatabaseSync(pathB);
  seedRows(dbB);
  dbB.exec(&#96;
    CREATE INDEX idx_bookings_student ON bookings(student_id, created_at);
    CREATE INDEX idx_bookings_room_slot ON bookings(room_code, slot_start);
    CREATE INDEX idx_bookings_status_created ON bookings(status, created_at);
  &#96;);
  const pagesB = dbB.prepare('PRAGMA page_count').get().page_count;
  dbB.close();
  const sizeB = fileBytes(pathB);

  <span class="tok-comment">// Case C: Same 3 indexes + UPDATE longer note (+34 B on 50% rows) + DELETE 30% rows</span>
  const pathC = path.join(tmpDir, 'c-churn-bloat.sqlite');
  const dbC = new DatabaseSync(pathC);
  seedRows(dbC);
  dbC.exec(&#96;
    CREATE INDEX idx_bookings_student ON bookings(student_id, created_at);
    CREATE INDEX idx_bookings_room_slot ON bookings(room_code, slot_start);
    CREATE INDEX idx_bookings_status_created ON bookings(status, created_at);
  &#96;);
  dbC.exec('BEGIN');
  dbC.exec("UPDATE bookings SET status = 'COMPLETED', note = note || ' [da xac nhan tra thiet bi day du]' WHERE id % 2 = 0");
  dbC.exec('COMMIT');
  const sizeAfterUpdate = fileBytes(pathC);

  dbC.exec('BEGIN');
  dbC.exec('DELETE FROM bookings WHERE id % 10 IN (1, 2, 3)');
  dbC.exec('COMMIT');
  const liveRowsC = dbC.prepare('SELECT COUNT(*) AS c FROM bookings').get().c;
  const liveLogicalBytesC = calcLiveLogicalBytes(dbC);
  const freePagesC = dbC.prepare('PRAGMA freelist_count').get().freelist_count;
  const sizeCBeforeVacuum = fileBytes(pathC);

  dbC.exec('VACUUM');
  const freePagesAfter = dbC.prepare('PRAGMA freelist_count').get().freelist_count;
  dbC.close();
  const sizeCAfterVacuum = fileBytes(pathC);

  const avgLogicalPerRow = (logicalBytes / ROWS).toFixed(1);
  console.log(&#96;Kich thuoc logic ban dau (50k dong): &#36;{mb(logicalBytes)} (~&#36;{avgLogicalPerRow} B/dong) | page_size=&#36;{pageSize} B&#96;);
  console.log(&#96;Kich thuoc logic song sau UPDATE+DELETE (&#36;{liveRowsC} dong): &#36;{mb(liveLogicalBytesC)} (~&#36;{(liveLogicalBytesC / liveRowsC).toFixed(1)} B/dong)&#96;);
  console.log('');
  console.log('Trang thai tep SQLite'.padEnd(46) + 'Kich thuoc'.padStart(12) + 'He so / song'.padStart(15) + '  Ghi chu');
  console.log('-'.repeat(108));
  console.log(
    'A) Chi bang goc (khong index phu)'.padEnd(46) +
      mb(sizeA).padStart(12) +
      &#96;x&#36;{(sizeA / logicalBytes).toFixed(2)}&#96;.padStart(15) +
      &#96;  &#36;{pagesA} trang (50000 dong song)&#96;
  );
  console.log(
    'B) Bang + 3 B-tree index pho bien'.padEnd(46) +
      mb(sizeB).padStart(12) +
      &#96;x&#36;{(sizeB / logicalBytes).toFixed(2)}&#96;.padStart(15) +
      &#96;  &#36;{pagesB} trang (rieng 3 index = +&#36;{kb(sizeB - sizeA)})&#96;
  );
  console.log(
    'C1) Sau UPDATE 50% + DELETE 30% (chua VACUUM)'.padEnd(46) +
      mb(sizeCBeforeVacuum).padStart(12) +
      &#96;x&#36;{(sizeCBeforeVacuum / liveLogicalBytesC).toFixed(2)}&#96;.padStart(15) +
      &#96;  con &#36;{liveRowsC} dong song, &#36;{freePagesC} trang trong&#96;
  );
  console.log(
    'C2) Sau VACUUM (don trang trong)'.padEnd(46) +
      mb(sizeCAfterVacuum).padStart(12) +
      &#96;x&#36;{(sizeCAfterVacuum / liveLogicalBytesC).toFixed(2)}&#96;.padStart(15) +
      &#96;  con &#36;{liveRowsC} dong song, &#36;{freePagesAfter} trang trong&#96;
  );
  console.log('');
  console.log(
    &#96;Ket luan: 3 index lam tep phinh tu &#36;{mb(sizeA)} -&gt; &#36;{mb(sizeB)} (x&#36;{(sizeB / sizeA).toFixed(2)} so voi bang goc).&#96;
  );
  console.log(
    &#96;UPDATE mo rong dong lam tach trang tu &#36;{mb(sizeB)} -&gt; &#36;{mb(sizeAfterUpdate)}; DELETE 30% KHONG tra dia (&#36;{mb(sizeCBeforeVacuum)}, x&#36;{(sizeCBeforeVacuum / liveLogicalBytesC).toFixed(2)} logic song) cho toi khi VACUUM (&#36;{mb(sizeCAfterVacuum)}, x&#36;{(sizeCAfterVacuum / liveLogicalBytesC).toFixed(2)}).&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== KIEM CHUNG HE SO PHINH DIA THAT (50,000 dong node:sqlite) ===
Kich thuoc logic ban dau (50k dong): 7.17 MB (~150.4 B/dong) | page_size=4096 B
Kich thuoc logic song sau UPDATE+DELETE (35000 dong): 5.67 MB (~169.9 B/dong)

Trang thai tep SQLite                           Kich thuoc   He so / song  Ghi chu
------------------------------------------------------------------------------------------------------------
A) Chi bang goc (khong index phu)                  7.49 MB          x1.04  1918 trang (50000 dong song)
B) Bang + 3 B-tree index pho bien                 12.76 MB          x1.78  3266 trang (rieng 3 index = +5392.0 KB)
C1) Sau UPDATE 50% + DELETE 30% (chua VACUUM)     14.28 MB          x2.52  con 35000 dong song, 150 trang trong
C2) Sau VACUUM (don trang trong)                   9.64 MB          x1.70  con 35000 dong song, 0 trang trong

Ket luan: 3 index lam tep phinh tu 7.49 MB -&gt; 12.76 MB (x1.70 so voi bang goc).
UPDATE mo rong dong lam tach trang tu 12.76 MB -&gt; 14.28 MB; DELETE 30% KHONG tra dia (14.28 MB, x2.52 logic song) cho toi khi VACUUM (9.64 MB, x1.70).</div>

<p>Pause and trace rows <strong>B &rarr; C1 &rarr; C2</strong> carefully: first, adding 3 ordinary B-tree indexes expanded the file from 7.49 MB to <strong>12.76 MB</strong> (<code>1.78&times;</code> logical data). Next, the <code>UPDATE</code> appended 34 bytes to <code>note</code> on half the rows, forcing B-tree page splits that grew the file from 12.76 MB up to <strong>14.28 MB</strong> (and lifted the real logical size of the 35,000 surviving rows from ~5.02 MB to <strong>5.67 MB</strong>). Finally, <code>DELETE</code> removed 30% of rows and freed 150 internal pages, yet returned <em>zero bytes</em> to the OS — leaving the file stuck at <strong>14.28 MB</strong> (<strong>2.52&times;</strong> the 5.67 MB surviving logical data) until plain <code>VACUUM</code> rebuilt it down to <strong>9.64 MB</strong> (<strong>1.70&times;</strong>, right in line with state B's <code>1.78&times;</code>). On PostgreSQL, where every row also carries a 23-byte tuple header plus alignment padding and MVCC keeps dead versions around until autovacuum cleans them, multiplying naive logical bytes by <strong><code>3.0&times;</code></strong> (including indexes, bloat, and WAL headroom) is a disciplined, evidence-backed engineering default.</p>

<p>To keep 5-year storage affordable and fast, never dump every byte into the same hot transactional database. Split data into three temperature tiers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Hot Transactional DB</span><span class="lz-v"><strong>PostgreSQL (SSD):</strong> bookings, users, loans, ledgers. Needs ACID constraints and fast indexes. Apply <strong>~3&times; physical overhead</strong> + plan RAM so the hot working set (often ~20% rule-of-thumb) fits in memory.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Warm Time-Series / Logs</span><span class="lz-v"><strong>Time-series table/DB with TTL (e.g., 90 days hot):</strong> IoT sensor readings and audit logs. Partition by month/week; drop or archive expired partitions to cold storage automatically instead of running giant <code>DELETE</code>s.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Cold / Object Storage</span><span class="lz-v"><strong>Cloudflare R2 / S3:</strong> lab manuals (PDF), equipment photos, videos, archived IoT Parquet dumps, and DB backups. Cheap per GB, virtually unlimited capacity, and zero egress fees on R2 (see <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress</a>).</span></div>
</div>

<h3>4. Full executable estimator: LabFlow at 10 universities vs 50 universities + sensitivity analysis</h3>

<p>Good engineers never do capacity math on scratch paper that gets thrown away. Commit an executable script in your repo so anyone reviewing your Design Doc can change one assumption via environment variables and verify whether the architecture still holds. Copy and save the full script below as <code>02-uoc-luong-qps-va-5-nam.mjs</code> (or run <code>chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</code>). Notice two modeling details that keep the units honest: (1) monthly media uploads are multiplied by <strong>MAU</strong> (<code>MAU_MULT = 2.5&times; DAU</code>, because students do not log in all 7 days/week) rather than conflating DAU with MAU, and (2) the 07:00 flash spike uses a tight 10-second opening window, adds baseline + steady IoT traffic into the total, and scales with YoY growth:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</span>
<span class="tok-comment">// Estimator converting DAU -&gt; QPS (average, peak hour, 07:00 flash spike),</span>
<span class="tok-comment">// network bandwidth, and 5-year compound storage with index/WAL overhead + backups.</span>
<span class="tok-comment">// Override any assumption via environment variables:</span>
<span class="tok-comment">//   SCENARIO="LabFlow 50 truong (cao tai)" DAU=120000 GROWTH_YOY=0.5 PEAK_MULTIPLIER=8 BURST_USERS=6000 BURST_WINDOW_SEC=10 IOT_DEVICES=2500 node chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</span>

const cfg = {
  scenarioName: process.env.SCENARIO ?? 'LabFlow 10 truong (mac dinh)',
  dauYear1: Number(process.env.DAU ?? 25_000),
  mauToDauRatio: Number(process.env.MAU_MULT ?? 2.5), <span class="tok-comment">// students do not log in all 7 days/week =&gt; MAU ~ 2.5x DAU</span>
  growthYoY: Number(process.env.GROWTH_YOY ?? 0.4), <span class="tok-comment">// +40%/year compound growth</span>
  readsPerUserDay: Number(process.env.READS_PER_USER ?? 45),
  writesPerUserDay: Number(process.env.WRITES_PER_USER ?? 5),
  peakMultiplier: Number(process.env.PEAK_MULTIPLIER ?? 5), <span class="tok-comment">// human peak-hour multiplier</span>
  burstUsersYear1: Number(process.env.BURST_USERS ?? 1_500), <span class="tok-comment">// 07:00 opening wave users (scales YoY)</span>
  burstActionsPerUser: Number(process.env.BURST_ACTIONS ?? 2), <span class="tok-comment">// 1 GET slots + 1 POST booking</span>
  burstWindowSec: Number(process.env.BURST_WINDOW_SEC ?? 10), <span class="tok-comment">// 10s stampede window right at 07:00</span>
  avgReadResponseKb: Number(process.env.READ_KB ?? 8), <span class="tok-comment">// compressed JSON response</span>
  avgWritePayloadKb: Number(process.env.WRITE_KB ?? 2),
  <span class="tok-comment">// Structured transactional data (primary DB)</span>
  rowLogicalBytes: Number(process.env.ROW_BYTES ?? 420),
  dbOverheadFactor: Number(process.env.DB_OVERHEAD_FACTOR ?? 3.0), <span class="tok-comment">// indexes + MVCC/bloat + WAL + free pages</span>
  <span class="tok-comment">// IoT telemetry (time-series)</span>
  iotDevicesYear1: Number(process.env.IOT_DEVICES ?? 500),
  iotIntervalSec: Number(process.env.IOT_INTERVAL_SEC ?? 15),
  iotEventBytes: Number(process.env.IOT_EVENT_BYTES ?? 180),
  iotHotRetentionDays: Number(process.env.IOT_HOT_DAYS ?? 90),
  <span class="tok-comment">// Media (lab PDFs + equipment photos) -&gt; based on MAU -&gt; Object Storage (R2)</span>
  mediaUploadsPerMauMonth: Number(process.env.MEDIA_PER_USER_MONTH ?? 2),
  avgMediaMb: Number(process.env.AVG_MEDIA_MB ?? 2.5),
  <span class="tok-comment">// Backup copies for hot DB</span>
  backupCopies: Number(process.env.BACKUP_COPIES ?? 2), <span class="tok-comment">// 1 live copy + 2 backups (or 1 replica + 1 snapshot)</span>
};

const SEC_PER_DAY = 86_400;
const DAYS_PER_YEAR = 365;
const BYTES_PER_GB = 1024 ** 3;

function calcTraffic(dau, devices, burstUsers) {
  const dailyReads = dau * cfg.readsPerUserDay;
  const dailyWrites = dau * cfg.writesPerUserDay;
  const iotWritesDay = devices * (SEC_PER_DAY / cfg.iotIntervalSec);

  const avgReadQps = dailyReads / SEC_PER_DAY;
  const avgWriteQps = dailyWrites / SEC_PER_DAY;
  const avgIotQps = iotWritesDay / SEC_PER_DAY;
  const avgTotalQps = avgReadQps + avgWriteQps + avgIotQps;

  const peakReadQps = avgReadQps * cfg.peakMultiplier;
  const peakWriteQps = avgWriteQps * cfg.peakMultiplier;
  const peakTotalQps = peakReadQps + peakWriteQps + avgIotQps;

  const burstWaveWriteQps = (burstUsers * 1) / cfg.burstWindowSec;
  const burstWaveTotalQps = (burstUsers * cfg.burstActionsPerUser) / cfg.burstWindowSec;
  const burstTotalQps = burstWaveTotalQps + avgTotalQps; <span class="tok-comment">// 07:00 wave added on top of baseline + IoT</span>

  const peakEgressMbps = (peakReadQps * cfg.avgReadResponseKb * 1024 * 8) / 1_000_000;
  const peakIngressMbps = ((peakWriteQps * cfg.avgWritePayloadKb * 1024 + avgIotQps * cfg.iotEventBytes) * 8) / 1_000_000;

  return {
    dailyReads,
    dailyWrites,
    iotWritesDay,
    avgReadQps,
    avgWriteQps,
    avgIotQps,
    avgTotalQps,
    peakReadQps,
    peakWriteQps,
    peakTotalQps,
    burstWaveWriteQps,
    burstWaveTotalQps,
    burstTotalQps,
    peakEgressMbps,
    peakIngressMbps,
  };
}

const mauYear1 = Math.round(cfg.dauYear1 * cfg.mauToDauRatio);
console.log(&#96;=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: &#36;{cfg.scenarioName} ===&#96;);
console.log(
  &#96;Gia dinh Nam 1: DAU=&#36;{cfg.dauYear1.toLocaleString('en-US')} | MAU=&#36;{mauYear1.toLocaleString('en-US')} (x&#36;{cfg.mauToDauRatio}) | Tang truong=&#36;{(cfg.growthYoY * 100).toFixed(0)}%/nam | Doc/Ghi=&#36;{cfg.readsPerUserDay}/&#36;{cfg.writesPerUserDay} moi DAU/ngay&#96;
);
console.log(
  &#96;Dinh ngay: x&#36;{cfg.peakMultiplier} | Cu soc 07:00: &#36;{cfg.burstUsersYear1.toLocaleString('en-US')} user trong &#36;{cfg.burstWindowSec}s (tang theo nam) | IoT Nam 1: &#36;{cfg.iotDevicesYear1} thiet bi (moi &#36;{cfg.iotIntervalSec}s)&#96;
);
console.log(
  &#96;He so phinh DB (index+MVCC+WAL): x&#36;{cfg.dbOverheadFactor.toFixed(1)} | Giu IoT nong: &#36;{cfg.iotHotRetentionDays} ngay | Media: &#36;{cfg.mediaUploadsPerMauMonth} tep x &#36;{cfg.avgMediaMb} MB/MAU/thang | Backup DB: &#36;{cfg.backupCopies}&#96;
);
console.log('');

const y1 = calcTraffic(cfg.dauYear1, cfg.iotDevicesYear1, cfg.burstUsersYear1);
console.log('--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---');
console.log(&#96;QPS trung binh : Doc=&#36;{y1.avgReadQps.toFixed(1)} | Ghi app=&#36;{y1.avgWriteQps.toFixed(1)} | Ghi IoT=&#36;{y1.avgIotQps.toFixed(1)} | Tong=&#36;{y1.avgTotalQps.toFixed(1)} req/s&#96;);
console.log(&#96;QPS gio cao diem: Doc=&#36;{y1.peakReadQps.toFixed(1)} | Ghi app=&#36;{y1.peakWriteQps.toFixed(1)} | Ghi IoT=&#36;{y1.avgIotQps.toFixed(1)} | Tong=&#36;{y1.peakTotalQps.toFixed(1)} req/s&#96;);
console.log(
  &#96;Cu soc 07:00   : Song dat phong=+&#36;{y1.burstWaveTotalQps.toFixed(1)} (ghi=&#36;{y1.burstWaveWriteQps.toFixed(1)}) + nen/IoT=&#36;{y1.avgTotalQps.toFixed(1)} =&gt; Tong=&#36;{y1.burstTotalQps.toFixed(1)} req/s&#96;
);
console.log(&#96;Bang thong dinh: Ra (egress)=&#36;{y1.peakEgressMbps.toFixed(2)} Mbps | Vao (ingress)=&#36;{y1.peakIngressMbps.toFixed(2)} Mbps&#96;);
console.log('');

console.log('--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---');
console.log(
  'Nam'.padEnd(5) +
    'DAU'.padStart(9) +
    'Peak QPS'.padStart(10) +
    'Soc 07:00'.padStart(11) +
    'DB logic(GB)'.padStart(14) +
    'DB thuc(GB)'.padStart(13) +
    'IoT 5n(GB)'.padStart(12) +
    'Media R2(GB)'.padStart(14)
);
console.log('-'.repeat(88));

let cumDbLogicalGb = 0;
let cumIotGb = 0;
let cumMediaGb = 0;
let year5Traffic = null;
let year5IotHotGb = 0;

for (let year = 1; year &lt;= 5; year++) {
  const factor = (1 + cfg.growthYoY) ** (year - 1);
  const dau = Math.round(cfg.dauYear1 * factor);
  const mau = Math.round(dau * cfg.mauToDauRatio);
  const devices = Math.round(cfg.iotDevicesYear1 * factor);
  const burstUsers = Math.round(cfg.burstUsersYear1 * factor);
  const tr = calcTraffic(dau, devices, burstUsers);
  if (year === 5) year5Traffic = tr;

  const dbLogicalYearGb = (tr.dailyWrites * DAYS_PER_YEAR * cfg.rowLogicalBytes) / BYTES_PER_GB;
  const iotYearGb = (tr.iotWritesDay * DAYS_PER_YEAR * cfg.iotEventBytes * 2.0) / BYTES_PER_GB; <span class="tok-comment">// x2 time-series index overhead</span>
  const mediaYearGb = (mau * cfg.mediaUploadsPerMauMonth * 12 * cfg.avgMediaMb) / 1024;

  cumDbLogicalGb += dbLogicalYearGb;
  cumIotGb += iotYearGb;
  cumMediaGb += mediaYearGb;

  const dbPhysicalGb = cumDbLogicalGb * cfg.dbOverheadFactor;
  if (year === 5) {
    year5IotHotGb = (tr.iotWritesDay * cfg.iotHotRetentionDays * cfg.iotEventBytes * 2.0) / BYTES_PER_GB;
  }

  console.log(
    &#96;Y&#36;{year}&#96;.padEnd(5) +
      dau.toLocaleString('en-US').padStart(9) +
      tr.peakTotalQps.toFixed(1).padStart(10) +
      tr.burstTotalQps.toFixed(1).padStart(11) +
      cumDbLogicalGb.toFixed(1).padStart(14) +
      dbPhysicalGb.toFixed(1).padStart(13) +
      cumIotGb.toFixed(1).padStart(12) +
      cumMediaGb.toFixed(1).padStart(14)
  );
}

const totalDb5yPhysicalGb = cumDbLogicalGb * cfg.dbOverheadFactor;
const totalDbWithBackupGb = totalDb5yPhysicalGb * (1 + cfg.backupCopies);
const hotRamEstimateGb = totalDb5yPhysicalGb * 0.2; <span class="tok-comment">// 20% working-set heuristic</span>

console.log('');
console.log('--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---');
console.log(&#96;DB chinh (5 nam): logic=&#36;{cumDbLogicalGb.toFixed(1)} GB -&gt; vat ly (x&#36;{cfg.dbOverheadFactor.toFixed(1)})=&#36;{totalDb5yPhysicalGb.toFixed(1)} GB | Gom &#36;{cfg.backupCopies} ban backup=&#36;{totalDbWithBackupGb.toFixed(1)} GB&#96;);
console.log(&#96;Working set 20% DB chinh (Nam 5): ~&#36;{hotRamEstimateGb.toFixed(1)} GB RAM -&gt; &#36;{hotRamEstimateGb &gt; 4 ? 'VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)' : 'Van vua trong VPS 6 GB RAM'}&#96;);
console.log(&#96;IoT 5 nam neu giu tat ca tren DB nong: &#36;{cumIotGb.toFixed(1)} GB -&gt; Tach TTL &#36;{cfg.iotHotRetentionDays} ngay nong (&#36;{year5IotHotGb.toFixed(1)} GB) + day lanh len R2 (&#36;{(cumIotGb - year5IotHotGb).toFixed(1)} GB)&#96;);
console.log(&#96;Media 5 nam (PDF/anh, tinh theo MAU): &#36;{cumMediaGb.toFixed(1)} GB (&#36;{(cumMediaGb / 1024).toFixed(2)} TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS&#96;);
console.log(&#96;Nam 5 Peak QPS=&#36;{year5Traffic.peakTotalQps.toFixed(1)} req/s | Cu soc 07:00=&#36;{year5Traffic.burstTotalQps.toFixed(1)} req/s | Egress dinh=&#36;{year5Traffic.peakEgressMbps.toFixed(2)} Mbps&#96;);
console.log('');

<span class="tok-comment">// 4. Assumption sensitivity analysis (Optimistic / Base / Worst)</span>
console.log('--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---');
const sensitivity = [
  { label: 'Lac quan (-30% DAU, peak x3, overhead x2.0)', dauMult: 0.7, peakMult: 3, ov: 2.0 },
  { label: 'Co so    (gia dinh hien tai)', dauMult: 1.0, peakMult: cfg.peakMultiplier, ov: cfg.dbOverheadFactor },
  { label: 'Xau nhat (x2 DAU, peak x10, overhead x4.0)', dauMult: 2.0, peakMult: 10, ov: 4.0 },
];
for (const s of sensitivity) {
  const dauY5 = Math.round(cfg.dauYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const devY5 = Math.round(cfg.iotDevicesYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const burstY5 = Math.round(cfg.burstUsersYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const tr = calcTraffic(dauY5, devY5, burstY5);
  const peakQps = (tr.avgReadQps + tr.avgWriteQps) * s.peakMult + tr.avgIotQps;
  const db5yGb = cumDbLogicalGb * s.dauMult * s.ov;
  console.log(
    &#96;&#36;{s.label.padEnd(46)} | Y5 DAU=&#36;{dauY5.toLocaleString('en-US').padStart(9)} | Peak=&#36;{peakQps.toFixed(0).padStart(6)} req/s | DB=&#36;{db5yGb.toFixed(0).padStart(5)} GB&#96;
  );
}</code></pre>

<p>Real output for <strong>Scenario 1 (LabFlow 10 universities, 25,000 DAU, MAU 62,500, +40%/year)</strong>:</p>

<div class="out">=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: LabFlow 10 truong (mac dinh) ===
Gia dinh Nam 1: DAU=25,000 | MAU=62,500 (x2.5) | Tang truong=40%/nam | Doc/Ghi=45/5 moi DAU/ngay
Dinh ngay: x5 | Cu soc 07:00: 1,500 user trong 10s (tang theo nam) | IoT Nam 1: 500 thiet bi (moi 15s)
He so phinh DB (index+MVCC+WAL): x3.0 | Giu IoT nong: 90 ngay | Media: 2 tep x 2.5 MB/MAU/thang | Backup DB: 2

--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---
QPS trung binh : Doc=13.0 | Ghi app=1.4 | Ghi IoT=33.3 | Tong=47.8 req/s
QPS gio cao diem: Doc=65.1 | Ghi app=7.2 | Ghi IoT=33.3 | Tong=105.7 req/s
Cu soc 07:00   : Song dat phong=+300.0 (ghi=150.0) + nen/IoT=47.8 =&gt; Tong=347.8 req/s
Bang thong dinh: Ra (egress)=4.27 Mbps | Vao (ingress)=0.17 Mbps

--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---
Nam        DAU  Peak QPS  Soc 07:00  DB logic(GB)  DB thuc(GB)  IoT 5n(GB)  Media R2(GB)
----------------------------------------------------------------------------------------
Y1      25,000     105.7      347.8          17.8         53.5       352.4        3662.1
Y2      35,000     147.9      486.9          42.8        128.5       845.9        8789.1
Y3      49,000     207.1      681.7          77.8        233.4      1536.6       15966.8
Y4      68,600     290.0      954.4         126.8        380.3      2503.7       26015.6
Y5      96,040     406.0     1336.0         195.3        586.0      3857.8       40084.0

--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---
DB chinh (5 nam): logic=195.3 GB -&gt; vat ly (x3.0)=586.0 GB | Gom 2 ban backup=1758.1 GB
Working set 20% DB chinh (Nam 5): ~117.2 GB RAM -&gt; VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)
IoT 5 nam neu giu tat ca tren DB nong: 3857.8 GB -&gt; Tach TTL 90 ngay nong (333.9 GB) + day lanh len R2 (3523.9 GB)
Media 5 nam (PDF/anh, tinh theo MAU): 40084.0 GB (39.14 TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS
Nam 5 Peak QPS=406.0 req/s | Cu soc 07:00=1336.0 req/s | Egress dinh=16.39 Mbps

--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---
Lac quan (-30% DAU, peak x3, overhead x2.0)    | Y5 DAU=   67,228 | Peak=   206 req/s | DB=  273 GB
Co so    (gia dinh hien tai)                   | Y5 DAU=   96,040 | Peak=   406 req/s | DB=  586 GB
Xau nhat (x2 DAU, peak x10, overhead x4.0)     | Y5 DAU=  192,080 | Peak=  1368 req/s | DB= 1563 GB</div>

<p>Now change the environment variables to stress-test <strong>Scenario 2 (LabFlow 50 universities, 120,000 DAU, MAU 300,000, +50%/year, 2,500 IoT sensors)</strong> — the exact target scale of our Capstone in <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Lesson 13.1</a>:</p>

<div class="out">=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: LabFlow 50 truong (cao tai) ===
Gia dinh Nam 1: DAU=120,000 | MAU=300,000 (x2.5) | Tang truong=50%/nam | Doc/Ghi=45/5 moi DAU/ngay
Dinh ngay: x8 | Cu soc 07:00: 6,000 user trong 10s (tang theo nam) | IoT Nam 1: 2500 thiet bi (moi 15s)
He so phinh DB (index+MVCC+WAL): x3.0 | Giu IoT nong: 90 ngay | Media: 2 tep x 2.5 MB/MAU/thang | Backup DB: 2

--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---
QPS trung binh : Doc=62.5 | Ghi app=6.9 | Ghi IoT=166.7 | Tong=236.1 req/s
QPS gio cao diem: Doc=500.0 | Ghi app=55.6 | Ghi IoT=166.7 | Tong=722.2 req/s
Cu soc 07:00   : Song dat phong=+1200.0 (ghi=600.0) + nen/IoT=236.1 =&gt; Tong=1436.1 req/s
Bang thong dinh: Ra (egress)=32.77 Mbps | Vao (ingress)=1.15 Mbps

--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---
Nam        DAU  Peak QPS  Soc 07:00  DB logic(GB)  DB thuc(GB)  IoT 5n(GB)  Media R2(GB)
----------------------------------------------------------------------------------------
Y1     120,000     722.2     1436.1          85.7        257.0      1762.2       17578.1
Y2     180,000    1083.3     2154.2         214.2        642.5      4405.5       43945.3
Y3     270,000    1625.0     3231.3         406.9       1220.7      8370.5       83496.1
Y4     405,000    2437.5     4846.9         696.0       2088.0     14318.3      142822.3
Y5     607,500    3656.2     7270.3        1129.7       3389.0     23239.3      231811.5

--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---
DB chinh (5 nam): logic=1129.7 GB -&gt; vat ly (x3.0)=3389.0 GB | Gom 2 ban backup=10167.1 GB
Working set 20% DB chinh (Nam 5): ~677.8 GB RAM -&gt; VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)
IoT 5 nam neu giu tat ca tren DB nong: 23239.3 GB -&gt; Tach TTL 90 ngay nong (2199.7 GB) + day lanh len R2 (21039.6 GB)
Media 5 nam (PDF/anh, tinh theo MAU): 231811.5 GB (226.38 TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS
Nam 5 Peak QPS=3656.2 req/s | Cu soc 07:00=7270.3 req/s | Egress dinh=165.89 Mbps

--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---
Lac quan (-30% DAU, peak x3, overhead x2.0)    | Y5 DAU=  425,250 | Peak=  1329 req/s | DB= 1582 GB
Co so    (gia dinh hien tai)                   | Y5 DAU=  607,500 | Peak=  3656 req/s | DB= 3389 GB
Xau nhat (x2 DAU, peak x10, overhead x4.0)     | Y5 DAU=1,215,000 | Peak=  8719 req/s | DB= 9037 GB</div>

<p>Read those numbers like a system architect — every architectural trade-off now has concrete proof behind it:</p>

<table>
  <thead>
    <tr><th>Finding from the estimator</th><th>Decision &amp; trade-off (Gain / Cost / When to change)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Year 1 of 10-uni:</strong> Peak 105.7 req/s, 07:00 burst 347.8 req/s (150 booking writes/s), DB 53.5 GB, egress 4.27 Mbps</td>
      <td><strong>Start simple on 1 dedicated DB + 1–2 app nodes</strong> (or 1 beefy VPS if early), with connection pooling and row-level locking/queuing sized for the 07:00 wave. <em>Gain:</em> minimal ops cost. <em>Cost:</em> single point of failure. <em>Revisit trigger:</em> split DB and add read replica before Year 2 when DB crosses ~100 GB or p99 climbs (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chapter 2</a>).</td>
    </tr>
    <tr>
      <td><strong>IoT telemetry:</strong> 3.8 TB (10-uni) to 23.2 TB (50-uni) over 5 years</td>
      <td><strong>Never store raw IoT rows forever in the booking PostgreSQL DB.</strong> <em>Gain:</em> keeping only 90 days hot shrinks hot IoT storage by ~90% and protects booking indexes from cache eviction. <em>Cost:</em> extra archival job + separate time-series/cold query path (covered in <a href="/courses/data-engineering">Data Engineering</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Media (PDF/photos, based on MAU = 2.5&times; DAU):</strong> 39.14 TB (10-uni) to 226.38 TB (50-uni)</td>
      <td><strong>Object Storage (R2/S3) + presigned uploads is mandatory from Day 1.</strong> Storing even Year 1 media (3.66 TB in 10-uni, 17.58 TB in 50-uni) on a VPS disk is impossible and blows up backups. <em>Cost:</em> presigned URL flow + orphan-file cleanup job.</td>
    </tr>
    <tr>
      <td><strong>50-uni sensitivity range:</strong> Year 5 DB spans <code>1.58 TB</code> (optimistic) to <code>9.04 TB</code> (worst case); Peak QPS spans <code>1,329</code> to <code>8,719 req/s</code></td>
      <td><strong>Do not over-buy for 9 TB on Day 1, and do not hard-code single-node assumptions either.</strong> Design stateless app servers and time-partitioned tables now, then trigger vertical/horizontal upgrades only when real metrics cross 60–70% utilization.</td>
    </tr>
  </tbody>
</table>

<p>Before putting any estimate into a Design Doc, pass it through this 4-step verification loop:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lock explicit assumptions</div><div class="lz-nsub">Write down DAU, read/write ratio, payload KB, peak multiplier, growth rate, and retention days at the top of the doc so reviewers challenge inputs, not arithmetic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run 3-case sensitivity (Optimistic / Base / Worst)</div><div class="lz-nsub">Never present one magic number. Show whether your design survives a 2&times; DAU surprise or a 10&times; spike — and where it breaks first.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cross-check against measured hardware</div><div class="lz-nsub">Compare peak QPS and write rate against your own Demo 1 numbers (e.g., durable single-insert ceiling vs batched writes, gzip CPU budget).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Attach a Revisit Trigger</div><div class="lz-nsub">Pair every capacity choice with a concrete alarm (e.g., "re-evaluate sharding or read replicas when DB exceeds 200 GB or write QPS &gt; 300/s").</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting backup multiplier, growth compounding, and the 20% working-set heuristic's limits.</strong> Even if your Year 5 database is "only" 586 GB, keeping two full backup copies plus WAL archives pushes total storage to <strong>1,758 GB</strong>. And remember: the "20% working set in RAM" line in Demo 2 is a <em>starting heuristic</em> (borrowed from the 80/20 rule where recent records get most reads), NOT a law of physics. An analytics dashboard that scans all 5 years of data has a ~100% working set, while a semester-scoped lab app might only touch the latest 3 months (~5–10% of 5-year rows). Always verify working set against real cache-hit metrics in PostgreSQL (<code>pg_statio_user_tables</code>).</p></div>

<h3>5. What if…? And the attacker's angle on bad estimates</h3>

<p>Capacity estimates do not only fail because of organic growth — they also fail under unexpected edge cases and deliberate abuse:</p>
<ul>
  <li><strong>What if a single university imports 20,000 historical PDFs on launch weekend?</strong> Your steady monthly media average assumes gradual uploads, yet an initial data migration creates a one-time spike in upload bandwidth, antivirus scanning, and storage. Always separate <em>steady-state growth</em> from <em>day-one backfill</em>.</li>
  <li><strong>What if a retry bug multiplies traffic 10&times; during a partial slowdown?</strong> If mobile clients retry every 2 seconds without exponential backoff + jitter while the DB slows down, your 100 QPS peak instantly turns into 1,000 QPS of retry storm. (You will measure queueing collapse in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>.)</li>
  <li><strong>Attacker angle 1 — Storage Exhaustion (Upload &amp; Log Flooding):</strong> Your 5-year estimate assumed 2 uploads/MAU/month at 2.5 MB each (with MAU = 2.5&times; DAU). If an attacker writes a script that uploads 100 MB files in a loop or triggers 500-byte error stack traces at 500 req/s, they can fill a VPS disk in hours — crashing PostgreSQL with <code>ENOSPC</code> just like an uncleaned Docker cache. <strong>Defense:</strong> enforce strict per-user upload quotas and max file size at the edge/presigned-URL generator, store media off-VPS on R2 with lifecycle rules, and cap + rotate application logs (<code>logrotate</code> / Docker <code>max-size</code> &amp; <code>max-file</code>).</li>
  <li><strong>Attacker angle 2 — Asymmetric Cost / Query Amplification:</strong> One tiny 200-byte HTTP request that triggers a 62 KB uncached gzipped JSON response or an unindexed full-table scan turns cheap attacker bandwidth into 100&times; server CPU and egress cost. <strong>Defense:</strong> paginate with strict max <code>limit</code>, index every filterable column, cache hot public responses at Cloudflare/Redis, and enforce per-IP + per-account rate limits (built in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>).</li>
</ul>

<h3>6. How companies do capacity estimation in practice</h3>

<ul>
  <li><strong>Assumptions table at the top of every Design Doc:</strong> Senior engineers write a 10-line "Scale &amp; Assumptions" table (DAU, peak factor, read:write ratio, retention, growth rate) and link the spreadsheet or Node/Python script in Git. Reviewers check the assumptions first — because an order-of-magnitude error in assumptions invalidates every diagram below it.</li>
  <li><strong>Quarterly Capacity Planning &amp; pre-event readiness reviews:</strong> Before major traffic events (university registration week, Black Friday, product launches), teams compare last quarter's real telemetry (actual peak QPS, actual disk growth GB/day, real p99) against their estimator script, update the ratios, and run a load test in staging (you will learn structured load testing in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
  <li><strong>Two-digit precision rule:</strong> Real teams round estimates to 1–2 significant digits (write <code>~600 GB</code>, not <code>586.042 GB</code>) and focus on <strong>order-of-magnitude thresholds</strong>: does it fit in 10 GB RAM or 1 TB? Does it need 100 QPS or 100,000 QPS? Precision beyond two digits creates false confidence when DAU itself can easily be off by &plusmn;50%.</li>
  <li><strong>Measure before buying bigger iron:</strong> Whenever an estimate hits a cliff (like our Year 2 DB crossing 100 GB or IoT writes hitting single-fsync ceilings), teams run a quick micro-benchmark on real staging hardware (like Demo 1 and Demo 3) before asking finance for bigger instances — which leads directly into cost modeling in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "Our app has 50,000 registered users and 10,000 DAU, averaging 20 requests per user per day. What is the QPS, and is one Node.js server enough?"</strong>
    <br><em>Model answer:</em> Daily requests = <code>10,000 &times; 20 = 200,000/day</code>. Dividing by <code>86,400 s</code> gives <code>~2.3 req/s</code> average. Assuming a <code>&times;5</code> daily peak gives <code>~12 req/s</code> — easily handled by one Node.js + PostgreSQL server <em>unless</em> there is a synchronized flash spike or an expensive endpoint (like password hashing or unindexed search).
    <br><em>Follow-up "why":</em> "Why did you use DAU instead of 50,000 registered users, and what extra question would you ask before guaranteeing one server is enough?" (Expect: inactive accounts sit on disk without generating QPS; I would ask about read/write ratio, flash-spike windows like 07:00 registration, and heaviest endpoint CPU/disk cost.)
    <br><em>Common mistake:</em> Using 50,000 total accounts, stopping at the 2.3 req/s average, or claiming "one server handles 10,000 QPS" without asking what each request actually does.</li>

  <li><strong>[1–2 years] "A table adds 1 million booking rows per day, each row is ~200 bytes of columns. How much disk do you provision for 5 years?"</strong>
    <br><em>Model answer:</em> Raw logical data is <code>1M &times; 200 B &times; 365 &times; 5 &approx; 365 GB</code> assuming flat volume. However, we must account for (1) yearly growth (compound, not flat), (2) B-tree indexes + MVCC/bloat + WAL (typically <code>&times;2.5 to &times;3</code>, bringing flat volume alone to <code>~1 TB</code>), and (3) backups/replicas plus 30% free-space headroom so disks never hit 100% <code>ENOSPC</code>. I would also ask if rows older than 1 year can be archived to cold object storage.
    <br><em>Follow-up "why":</em> "Why does deleting 30% of old rows in PostgreSQL or SQLite not immediately shrink the file on disk?" (Expect: <code>DELETE</code> marks tuples dead/free inside existing pages for reuse rather than shrinking the file immediately — and separate the two engines carefully! In <strong>SQLite</strong>, there is no <code>VACUUM FULL</code> command or built-in partitioning: plain <code>VACUUM</code> rebuilds the file and returns space to the OS, as Demo 3 proved shrinking 14.28 MB to 9.64 MB, or you can configure <code>PRAGMA auto_vacuum = FULL</code>. In <strong>PostgreSQL</strong>, plain <code>VACUUM</code> only reclaims trailing empty pages at the very end of a heap file; in production prefer <code>DROP</code>ping expired time partitions or online compaction via <code>pg_repack</code>, and only mention <code>VACUUM FULL</code> with the warning that it takes an <code>ACCESS EXCLUSIVE</code> lock blocking all reads and writes and needs up to ~2&times; temporary disk space.)
    <br><em>Common mistake:</em> Answering "365 GB, so a 400 GB SSD is enough" — a guaranteed outage within 18 months — or running <code>VACUUM FULL</code> on a live production PostgreSQL table during business hours.</li>

  <li><strong>[1–2 years] "Your Node.js benchmark shows 230 durable single-row inserts/sec on disk, yet we need to ingest 2,000 IoT sensor events/sec. Do we need 10 database servers?"</strong>
    <br><em>Model answer:</em> No — the bottleneck is <strong>one <code>fsync</code> per row</strong>, not raw disk bandwidth. As measured in our benchmark, batching 100 inserts into a single transaction amortizes the flush and lifts throughput by nearly 100&times; (~96.7&times;) on the very same disk. Putting a buffer/queue in front of a batching worker (or using a time-series engine designed for batched ingestion) handles 2,000 events/sec on a single node — trading a few hundred milliseconds of durability window for 100&times; write throughput.
    <br><em>Follow-up "why":</em> "What do you lose when you batch 100 sensor readings in RAM before committing?" (Expect: if the ingestion worker crashes mid-batch, up to 100 unacknowledged events must be redelivered from the queue or re-sent by devices; acceptable for telemetry, unacceptable for bank transfers.)
    <br><em>Common mistake:</em> Immediately proposing sharding across 10 PostgreSQL clusters without checking whether batching solves the single-fsync bottleneck.</li>

  <li><strong>[3+ years] "Your 5-year capacity estimate could easily be wrong by 3&times; in either direction. How do you make architecture decisions today without wasting money or painting yourself into a corner?"</strong>
    <br><em>Model answer:</em> Separate <strong>two-way doors</strong> (easily changed later: vertical RAM/CPU upgrades, adding a read replica, tuning cache TTL) from <strong>one-way doors</strong> (painful to retrofit: storing media on local VPS disk instead of object storage, mixing unbounded IoT telemetry into transactional tables, lacking tenant keys or time partitioning). Run a 3-case sensitivity analysis (Optimistic/Base/Worst), provision hardware for the next 6–12 months of Base load with headroom, implement the clean separation boundaries now, and tie scale-up steps to concrete Revisit Triggers monitored in production.
    <br><em>Follow-up "why":</em> "How do you validate that your estimator script stays accurate six months after launch?" (Expect: compare actual monthly disk growth GB/day, real peak-to-average ratio, and actual bytes/row from <code>pg_total_relation_size</code> against the script's assumptions and update the model.)
    <br><em>Common mistake:</em> Either over-engineering Day 1 for the 5-year worst case (burning budget and team velocity) or refusing to estimate at all with "we will just auto-scale on cloud."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Benchmark your own machine:</strong> copy and save Demo 1 as <code>01-do-phan-cung-thuc.mjs</code> (or run <code>node chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</code> if you have the repo) on your laptop — and on your VPS using <code>BENCH_DIR=/var/tmp</code> so you test the real disk rather than RAM <code>tmpfs</code>. Record your machine's <code>p50</code> and <code>p99</code> for <code>Map.get</code>, <code>gzipSync</code>, <code>1 INSERT durable</code>, and <code>batch 100 INSERT</code>. Compare your batch speedup ratio against the ~96.7&times; measured on the authoring machine.</li>
    <li><strong>Run the disk-overhead proof:</strong> save and execute Demo 3 (<code>03-kiem-sai-so-bo-nho-dia.mjs</code>) and verify how much the 3 B-tree indexes and the <code>UPDATE + DELETE</code> churn expand the file relative to the 7.17 MB initial / 5.67 MB surviving logical data size.</li>
    <li><strong>Estimate your own capstone project:</strong> save and run Demo 2 (<code>02-uoc-luong-qps-va-5-nam.mjs</code>) with custom environment variables matching your chosen course project (set <code>SCENARIO</code>, <code>DAU</code>, <code>MAU_MULT</code>, <code>GROWTH_YOY</code>, <code>PEAK_MULTIPLIER</code>, <code>BURST_USERS</code>, <code>BURST_WINDOW_SEC</code>, and <code>DB_OVERHEAD_FACTOR</code>). For example, test <code>DAU=40000 MAU_MULT=2.5 GROWTH_YOY=0.35 PEAK_MULTIPLIER=6 BURST_USERS=2000 BURST_WINDOW_SEC=10 DB_OVERHEAD_FACTOR=3.0</code>.</li>
    <li><strong>Write one Revisit Trigger:</strong> based on your Year 1 vs Year 5 output, write down in 3 sentences: (a) what hardware suffices for Year 1, (b) which tier overflows first, and (c) the exact metric threshold that will trigger your next upgrade.</li>
  </ol>
  <p><strong>Done when:</strong> you have real stdout tables from all three scripts on your own machine, your custom scenario prints both Year 1 and Year 5 numbers (including 07:00 flash-spike QPS and MAU-based media) plus the 3-case sensitivity table, and you can state why your hot DB working set fits (or overflows) a 6 GB VPS.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-envelope estimation</span><span class="v">Order-of-magnitude calculation of traffic, storage, and bandwidth anchored to explicit assumptions and real measurements.</span></div>
  <div class="kv"><span class="k">DAU (Daily Active Users)</span><span class="v">Unique users who interact with the system in a day — the primary driver of traffic, unlike dormant registered accounts.</span></div>
  <div class="kv"><span class="k">QPS (Queries Per Second)</span><span class="v">Number of requests or database operations processed per second; always split into average, peak-hour, and flash-spike QPS.</span></div>
  <div class="kv"><span class="k">Flash spike (burst load)</span><span class="v">A short, synchronized surge of traffic (e.g., 07:00 slot opening) much sharper than the 1-hour daily peak.</span></div>
  <div class="kv"><span class="k">fsync / fullfsync</span><span class="v">OS call forcing buffered writes onto physical non-volatile storage so committed data survives power loss.</span></div>
  <div class="kv"><span class="k">Working set</span><span class="v">The active portion of data and indexes accessed frequently enough that it should stay hot in RAM to avoid slow disk reads.</span></div>
  <div class="kv"><span class="k">Physical overhead factor</span><span class="v">Ratio of actual on-disk database size (indexes, tuple headers, MVCC bloat, free pages, WAL) to raw logical column bytes (typically 2&times;–3&times;+).</span></div>
  <div class="kv"><span class="k">Sensitivity analysis</span><span class="v">Re-running an estimator under Optimistic, Base, and Worst-case assumptions to see where an architecture breaks first.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Measure your own hardware instead of memorizing decade-old latency tables: Demo 1 showed RAM lookup at <code>298 ns</code> vs durable single-row disk commit at <code>4.35 ms</code> (~15,000&times; slower), while batching 100 inserts into one transaction lifted write throughput ~96.7&times;.</li>
  <li>Always compute three QPS numbers from DAU — <strong>Average</strong> (&divide; 86,400), <strong>Peak-hour</strong> (&times;3–&times;8 on human traffic, not steady IoT), and <strong>Flash spike</strong> (short synchronized burst added on top of baseline + IoT) — and never forget <code>&times; 8</code> when converting MB/s to Mbps.</li>
  <li>Raw column math underestimates disk usage badly: Demo 3 proved on 50,000 SQLite rows that 3 B-tree indexes plus <code>UPDATE</code> page splits and <code>DELETE</code> churn leave the file stuck at <strong>2.52&times;</strong> the surviving logical bytes (<code>14.28 MB</code> vs <code>5.67 MB</code>) until plain <code>VACUUM</code> compacts it to <code>9.64 MB</code> (<code>1.70&times;</code>).</li>
  <li>Five-year storage must include compound growth (40%/year = 10.95&times; Year 1, not 5&times;), ~3&times; DB physical overhead, backup copies, and separation into Hot DB, Warm Time-Series (TTL), and Cold Object Storage (R2/S3).</li>
  <li>Keep estimators as executable scripts in Git, run Optimistic/Base/Worst sensitivity checks, and guard against storage exhaustion and query amplification with quotas, log caps, and rate limits.</li>
  <li>Next step: feed these QPS and latency numbers into Little's Law in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a> to find your exact first bottleneck (starting with PostgreSQL connection pools).</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Latency Numbers &amp; Power-of-Two Table</span><span class="lc-sub">Classic reference sheet for orders of magnitude and quick power-of-two capacity shortcuts — compare it directly against your own Demo 1 measurements.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Capacity Planning &amp; Demand Forecasting</span><span class="lc-sub">How Google pairs organic demand forecasts with real production measurements, load testing, and headroom margins.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Load, Retries &amp; Resource Limits</span><span class="lc-sub">Deep engineering articles on why retry storms, bursts, and unbounded resource growth break naive average-load estimates.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Disk Usage, MVCC &amp; WAL</span><span class="lc-sub">Exact reference for page layout, tuple headers, B-tree indexes, WAL retention, and <code>pg_total_relation_size</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs — perf_hooks, zlib &amp; node:sqlite</span><span class="lc-sub">Reference for <code>performance.now()</code>, synchronous/asynchronous compression, and built-in <code>DatabaseSync</code> used in Demos 1 and 3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Ước lượng &amp; Năng lực hệ thống</span>
<h2>Ước lượng nhanh (back-of-the-envelope) gắn chặt với số đo thật trên máy của bạn</h2>
<p class="lead">Ước lượng nhanh (back-of-the-envelope estimation — tính nhẩm quy mô hệ thống trên mặt sau phong bì) không phải là học thuộc một bảng độ trễ cũ kỹ từ mười năm trước trên mạng rồi nhân bừa vài con số lên bảng trắng. Việc thật của nó là tự đo phần cứng trên chính máy hoặc VPS (Virtual Private Server — máy chủ ảo riêng) của mình, đổi con số kinh doanh DAU (Daily Active Users — số người dùng hoạt động mỗi ngày) thành QPS (Queries Per Second — số truy vấn/yêu cầu mỗi giây) trung bình, giờ cao điểm và cú sốc đột biến, rồi dự phóng dung lượng lưu trữ 5 năm có tính đủ hệ số phình vật lý (chỉ mục, phiên bản dòng cũ/phình trang, nhật ký ghi trước và bản sao lưu) để mọi quyết định kiến trúc đứng trên số liệu thật thay vì đoán mò.</p>

<p>Hãy tưởng tượng bạn mở một căng-tin trong trường đại học: hôm nay bán 100 suất cơm trưa, và 5 năm nữa dự kiến bán 10.000 suất/ngày. Bạn sẽ không mua bếp, tủ lạnh và quầy thu ngân bằng cách đọc bài blog của một nhà hàng bên Mỹ. Trước hết, bạn <strong>bấm giờ ngay trên bếp và máy tính tiền của chính mình</strong> (múc một khay mất mấy giây, quét mã thanh toán một bạn mất mấy giây). Thứ hai, bạn phải tách rõ <strong>mức trung bình cả ngày 24 giờ</strong> với <strong>giờ cao điểm ăn trưa 12:00</strong> và <strong>cú sốc 07:00 sáng thứ Hai</strong> khi năm giảng đường cùng ùa ra một lúc. Thứ ba, khi thuê kho chứa đồ cho 5 năm tới, không ai lấy thể tích một thùng hàng nhân với 10.000 rồi thuê đúng chừng đó mét khối — vì còn kệ, lối đi, hàng dự phòng, và khoảng trống không dùng hết làm kho thực tế to gấp 2–3 lần tổng thể tích thùng hàng. Ước lượng năng lực hệ thống phần mềm đi đúng ba bước đó.</p>

<div class="callout ok"><p><strong>Vị trí bài này trong mạch khoá học:</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1</a> bạn đã dựng sẵn khung bảng tính ước lượng ban đầu, và ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a> bạn đã khoá phạm vi chức năng, chân dung người dùng và mục tiêu SLO (Service Level Objective — mục tiêu mức dịch vụ). Chương 1 cung cấp bộ máy định lượng đứng sau mọi quyết định kiến trúc từ Chương 2 tới Chương 13: bài 1.1 xử lý <strong>số đo phần cứng thật, DAU &rarr; QPS và dung lượng 5 năm</strong>; <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a> ghép các con số này vào Định luật Little để chỉ ra nút thắt đầu tiên; và <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a> quy đổi toàn bộ sang hoá đơn tiền USD hằng tháng.</p></div>

<h3>1. Bảng độ trễ &amp; thông lượng: tự đo trên VPS của mình, đừng chép blog cũ</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design — 8.1 Ngân sách độ trễ</a>: bạn đã biết một lời gọi API chia nhỏ thành các chặng mạng và server ra sao, vì sao phân vị (percentile: p50/p95/p99) trung thực hơn số trung bình, và cách gắn header <code>Server-Timing</code> để đo từng bước. Bài này không giảng lại các ý đó mà đi sâu hơn vào <strong>cách đo trung thực trần phần cứng CPU/RAM/đĩa của chính máy mình</strong> (gồm ghi bền <code>fsync</code> lẻ so với gộp lô và bẫy bộ đệm trang của hệ điều hành) rồi quy đổi trực tiếp ra ngưỡng chịu tải của cả hệ thống.</p></div>

<p>Rất nhiều bài viết vẫn trích bảng kinh điển "Những con số mọi lập trình viên cần biết" từ thập niên 2010 (bộ đệm L1, đầu đọc đĩa cơ HDD, đường truyền giữa các trung tâm dữ liệu). <em>Tỉ lệ bậc độ lớn</em> của nó vẫn đúng — RAM nhanh hơn SSD hàng nghìn tới hàng chục nghìn lần, và SSD nhanh hơn mạng xuyên châu lục — nhưng con số tuyệt đối đã đổi hoàn toàn: ổ NVMe SSD hiện đại khác xa đĩa quay HDD, ổ đĩa ảo hoá trên VPS giá rẻ phải chia sẻ I/O (nhập/xuất đĩa) với "hàng xóm" cùng máy chủ vật lý, còn tốc độ xử lý JSON hay nén <code>gzip</code> của Node.js phụ thuộc mạnh vào dòng CPU và cấu trúc dữ liệu thật của bạn. Tệ hơn nữa, một đoạn benchmark (đo hiệu năng) viết ẩu rất dễ tự lừa mình khi đo trúng bộ đệm RAM của hệ điều hành (OS page cache) thay vì ổ đĩa thật (để nắm sâu quy tắc đo trung thực như làm nóng JIT (Just-In-Time — biên dịch tức thời), phân vị và lỗi <em>coordinated omission</em> (lỗi máy đo chờ request chậm nên làm đẹp giả phân vị), xem thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems for Developers — 15.6 Đo hiệu năng trung thực</a>).</p>

<p>Thay vì đoán mò, hãy chạy một script Node.js không cần cài thêm bất kỳ gói npm nào trên máy cá nhân <strong>và</strong> chạy lại y hệt trên VPS thật để có "tờ phao phần cứng" của đúng chiếc máy đang phục vụ người dùng. Chép và lưu toàn bộ đoạn mã dưới đây thành tệp <code>01-do-phan-cung-thuc.mjs</code> (hoặc chạy <code>chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</code> nếu bạn đã clone kho mã; chạy thẳng không cần cờ từ Node 22.13+ / 23.4+ vì <code>node:sqlite</code> đã mở sẵn; trên bản Node 22 cũ hơn thì thêm cờ <code>--experimental-sqlite</code>). Lưu ý script ghi tệp tạm vào <code>process.env.BENCH_DIR ?? process.cwd()</code> thay cho <code>os.tmpdir()</code>, vì nhiều bản Linux gắn <code>/tmp</code> lên RAM (<code>tmpfs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</span>
<span class="tok-comment">// Đo tốc độ thật của RAM, CPU (JSON, gzip), SQLite (đọc index, ghi durable lẻ, ghi gộp lô)</span>
<span class="tok-comment">// và đĩa tuần tự ngay trên máy hiện tại (không cần gói npm ngoài).</span>
<span class="tok-comment">// Chạy lại đúng lệnh này trên VPS của bạn để có bảng số đo của chính phần cứng đó.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function formatDuration(ms) {
  if (ms &lt; 0.001) return &#96;&#36;{(ms * 1e6).toFixed(1)} ns&#96;;
  if (ms &lt; 1) return &#96;&#36;{(ms * 1e3).toFixed(1)} us&#96;;
  return &#96;&#36;{ms.toFixed(2)} ms&#96;;
}

function measureBatch(name, warmup, runs, opsPerRun, fn) {
  for (let i = 0; i &lt; warmup; i++) fn();
  const samples = [];
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    fn();
    const dt = (performance.now() - t0) / opsPerRun;
    samples.push(dt);
  }
  samples.sort((a, b) =&gt; a - b);
  const p50 = percentile(samples, 50);
  const p95 = percentile(samples, 95);
  const p99 = percentile(samples, 99);
  const opsPerSec = p50 &gt; 0 ? Math.round(1000 / p50) : 0;
  return { name, p50, p95, p99, opsPerSec };
}

<span class="tok-comment">// Ghi tam vao BENCH_DIR hoac thu muc hien tai de do dung phan vung dia ben</span>
<span class="tok-comment">// (tranh os.tmpdir() / /tmp vi nhieu ban Linux mount tmpfs tren RAM)</span>
const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-1-bench-'));
const dbPath = path.join(tmpDir, 'bench.sqlite');
const seqReadPath = path.join(tmpDir, 'seq-16mb.bin');
const seqWritePath = path.join(tmpDir, 'seq-4mb.bin');

try {
  console.log('=== DO PHAN CUNG &amp; LUU TRU THUC TE (1 lan chay) ===');
  console.log(&#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version} | &#36;{os.cpus().length} CPU logical&#96;);
  console.log('');

  <span class="tok-comment">// 1. RAM Map lookup (100,000 keys)</span>
  const ramMap = new Map();
  for (let i = 0; i &lt; 100_000; i++) {
    ramMap.set(&#96;room:&#36;{i}&#96;, { id: i, capacity: 40, building: 'Beta' });
  }
  let ramSink = 0;
  const rRam = measureBatch('RAM: Map.get (100k keys)', 5, 40, 20_000, () =&gt; {
    for (let i = 0; i &lt; 20_000; i++) {
      ramSink += ramMap.get(&#96;room:&#36;{(i * 17) % 100_000}&#96;).capacity;
    }
  });

  <span class="tok-comment">// 2. CPU: JSON stringify + parse (~4.7 KB response)</span>
  const payloadObj = {
    lessonId: 'sysd-1-1-uoc-luong',
    course: 'system-design',
    sections: Array.from({ length: 24 }, (_, i) =&gt; ({
      id: i + 1,
      code: &#96;SEC-&#36;{String(i + 1).padStart(2, '0')}-&#36;{(i * 7919) % 997}&#96;,
      title: &#96;Section &#36;{i + 1} capacity and latency estimation&#96;,
      summary: &#96;Back-of-the-envelope check #&#36;{i + 1} with hardware measurements.&#96;,
      tags: ['qps', 'storage', 'latency', 'ram'],
    })),
  };
  const payloadBytes = Buffer.byteLength(JSON.stringify(payloadObj));
  let jsonSink = 0;
  const rJson = measureBatch(&#96;CPU: JSON stringify+parse (~&#36;{(payloadBytes / 1024).toFixed(1)} KB)&#96;, 10, 50, 200, () =&gt; {
    for (let i = 0; i &lt; 200; i++) {
      const s = JSON.stringify(payloadObj);
      const o = JSON.parse(s);
      jsonSink += o.sections.length;
    }
  });

  <span class="tok-comment">// 3. CPU: gzipSync ~64 KB realistic diverse JSON payload (bookings list)</span>
  const diverseBookings = Array.from({ length: 340 }, (_, i) =&gt; ({
    id: &#96;bk_&#36;{(100000 + i * 37).toString(36)}_&#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(16)}&#96;,
    student: &#96;SE&#36;{180000 + ((i * 73) % 9999)}&#96;,
    room: &#96;LAB-&#36;{['ALPHA', 'BETA', 'GAMMA', 'DELTA'][i % 4]}-&#36;{(i % 25) + 1}&#96;,
    slot: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T&#36;{String(7 + (i % 10)).padStart(2, '0')}:00:00Z&#96;,
    equipment: [&#96;OSC-&#36;{(i * 13) % 99}&#96;, &#96;KIT-ESP32-&#36;{(i * 29) % 199}&#96;],
    note: &#96;Lab session &#36;{i + 1} group &#36;{(i % 18) + 1} checksum &#36;{((i * 1103515245 + 12345) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  const raw64k = Buffer.from(JSON.stringify(diverseBookings));
  let gzipRatio = 0;
  const rGzip = measureBatch(&#96;CPU: gzipSync &#36;{(raw64k.length / 1024).toFixed(0)} KB diverse JSON&#96;, 5, 40, 5, () =&gt; {
    for (let i = 0; i &lt; 5; i++) {
      const z = zlib.gzipSync(raw64k, { level: 6 });
      gzipRatio = z.length / raw64k.length;
    }
  });

  <span class="tok-comment">// Prepare SQLite database with 50,000 booking rows</span>
  const db = new DatabaseSync(dbPath);
  db.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA fullfsync = ON;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_id INTEGER NOT NULL,
      room_code TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      note TEXT NOT NULL
    );
  &#96;);
  const insertStmt = db.prepare(
    'INSERT INTO bookings (id, student_id, room_code, slot_key, note) VALUES (?, ?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 50_000; i++) {
    insertStmt.run(
      i,
      1000 + (i % 5000),
      &#96;LAB-&#36;{(i % 40) + 1}&#96;,
      &#96;2026-12-02T0&#36;{(i % 8) + 1}:00&#96;,
      'Dat phong thuc hanh mang va co so du lieu nhom 4 sinh vien'
    );
  }
  db.exec('COMMIT');

  <span class="tok-comment">// 4. SQLite PK lookup (warm page cache)</span>
  const selectPk = db.prepare('SELECT id, student_id, room_code, slot_key FROM bookings WHERE id = ?');
  let sqlSink = 0;
  const rSqlPk = measureBatch('SQLite: SELECT by PRIMARY KEY (50k rows)', 10, 60, 200, () =&gt; {
    for (let i = 0; i &lt; 200; i++) {
      const row = selectPk.get(((i * 97) % 50_000) + 1);
      sqlSink += row.student_id;
    }
  });

  <span class="tok-comment">// 5. SQLite single durable INSERT (1 fullfsync per row)</span>
  let nextId = 60_000;
  const rSqlSingleWrite = measureBatch('SQLite: 1 INSERT durable (fullfsync=ON)', 2, 15, 1, () =&gt; {
    nextId++;
    insertStmt.run(nextId, 2026, 'LAB-09', '2026-12-03T07:00', 'Ghi le 1 dong ep flush xuong dia that');
  });

  <span class="tok-comment">// 6. SQLite batched 100 INSERTs in 1 transaction (amortized per row)</span>
  const rSqlBatchWrite = measureBatch('SQLite: batch 100 INSERT / 1 tx (per row)', 2, 15, 100, () =&gt; {
    db.exec('BEGIN');
    for (let i = 0; i &lt; 100; i++) {
      nextId++;
      insertStmt.run(nextId, 2026, 'LAB-09', '2026-12-03T08:00', 'Ghi gop lo 100 dong trong 1 giao dich');
    }
    db.exec('COMMIT');
  });
  db.close();

  <span class="tok-comment">// 7. Sequential read 16 MB from disk file (warm OS page cache)</span>
  const buf16m = Buffer.alloc(16 * 1024 * 1024, 0x61);
  fs.writeFileSync(seqReadPath, buf16m);
  let readBytesTotal = 0;
  const rSeqRead = measureBatch('Disk/OS cache: readFileSync 16 MB', 2, 20, 1, () =&gt; {
    const b = fs.readFileSync(seqReadPath);
    readBytesTotal += b.length;
  });

  <span class="tok-comment">// 8. Sequential write 4 MB + fsyncSync</span>
  const buf4m = Buffer.alloc(4 * 1024 * 1024, 0x62);
  const rSeqWrite = measureBatch('Disk: write 4 MB + fsyncSync', 1, 12, 1, () =&gt; {
    const fd = fs.openSync(seqWritePath, 'w');
    fs.writeSync(fd, buf4m);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
  });

  const rows = [rRam, rJson, rGzip, rSqlPk, rSqlSingleWrite, rSqlBatchWrite, rSeqRead, rSeqWrite];
  console.log(
    'Thao tac'.padEnd(46) +
      'p50'.padStart(11) +
      'p95'.padStart(11) +
      'p99'.padStart(11) +
      '~ops/s (1 nhan)'.padStart(18)
  );
  console.log('-'.repeat(97));
  for (const r of rows) {
    console.log(
      r.name.padEnd(46) +
        formatDuration(r.p50).padStart(11) +
        formatDuration(r.p95).padStart(11) +
        formatDuration(r.p99).padStart(11) +
        r.opsPerSec.toLocaleString('en-US').padStart(18)
    );
  }

  const readMBs = (16 / (rSeqRead.p50 / 1000)).toFixed(0);
  const writeMBs = (4 / (rSeqWrite.p50 / 1000)).toFixed(0);
  const batchSpeedup = (rSqlSingleWrite.p50 / rSqlBatchWrite.p50).toFixed(1);
  console.log('');
  console.log(&#96;Ti le nen gzip &#36;{(raw64k.length / 1024).toFixed(1)} KB JSON da dang: &#36;{(gzipRatio * 100).toFixed(1)}% kich thuoc goc&#96;);
  console.log(&#96;Gop lo 100 INSERT trong 1 tx nhanh hon ghi le (moi dong): ~&#36;{batchSpeedup}x&#96;);
  console.log(&#96;Bang thong doc 16 MB (OS page cache): ~&#36;{readMBs} MB/s | ghi 4 MB + fsync: ~&#36;{writeMBs} MB/s&#96;);
  console.log(&#96;(Kiem tinh: ramSink=&#36;{ramSink &gt; 0}, jsonSink=&#36;{jsonSink &gt; 0}, sqlSink=&#36;{sqlSink &gt; 0}, readMB=&#36;{readBytesTotal / (1024 * 1024)})&#96;);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn và VPS của bạn sẽ ra con số khác, và đó chính là lý do bạn phải tự chạy):</p>

<div class="out">=== DO PHAN CUNG &amp; LUU TRU THUC TE (1 lan chay) ===
Moi truong: darwin arm64 | Node v26.8.1 | 10 CPU logical

Thao tac                                              p50        p95        p99   ~ops/s (1 nhan)
-------------------------------------------------------------------------------------------------
RAM: Map.get (100k keys)                         298.0 ns   357.0 ns   432.2 ns         3,355,212
CPU: JSON stringify+parse (~4.6 KB)               12.6 us    13.2 us    13.3 us            79,297
CPU: gzipSync 62 KB diverse JSON                 522.0 us   562.1 us   572.6 us             1,916
SQLite: SELECT by PRIMARY KEY (50k rows)           2.1 us     2.3 us     2.7 us           486,667
SQLite: 1 INSERT durable (fullfsync=ON)           4.35 ms    8.16 ms    8.16 ms               230
SQLite: batch 100 INSERT / 1 tx (per row)         45.0 us    52.0 us    52.0 us            22,243
Disk/OS cache: readFileSync 16 MB                 2.92 ms    6.72 ms    6.93 ms               343
Disk: write 4 MB + fsyncSync                      8.20 ms    9.18 ms    9.18 ms               122

Ti le nen gzip 61.9 KB JSON da dang: 18.7% kich thuoc goc
Gop lo 100 INSERT trong 1 tx nhanh hon ghi le (moi dong): ~96.7x
Bang thong doc 16 MB (OS page cache): ~5485 MB/s | ghi 4 MB + fsync: ~488 MB/s
(Kiem tinh: ramSink=true, jsonSink=true, sqlSink=true, readMB=352)</div>

<p>Chỉ trong 2 giây chạy thật, bốn bậc độ lớn hiện ra ngay trước mắt:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nano giây (~298 ns)</span><span class="lz-v"><strong>Tra <code>Map.get</code> trong RAM:</strong> ~3,36 triệu lượt/giây trên 1 nhân. Cache trong RAM và bảng băm gần như miễn phí so với mọi thao tác I/O đĩa hay mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">Vài micro giây (~2–13 &micro;s)</span><span class="lz-v"><strong>Đọc khoá chính ấm &amp; xử lý JSON nhỏ:</strong> truy vấn theo <code>PRIMARY KEY</code> đã nằm trong bộ đệm trang (~2,1 &micro;s) hay mã hoá/giải mã gói JSON 4,6 KB (~12,6 &micro;s) đạt 79.000–487.000 lượt/giây trên 1 nhân.</span></div>
  <div class="lz-layer"><span class="lz-k">Vài trăm &micro;s (~45–522 &micro;s)</span><span class="lz-v"><strong>Ghi gộp lô &amp; nén <code>gzip</code>:</strong> nén gói JSON 62 KB đa dạng tốn ~522 &micro;s (~1.916 req/s trên 1 nhân) và thu gọn còn 18,7% dung lượng gốc — đánh đổi kinh điển giữa CPU và băng thông mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">Mili giây (~4,4–8,2 ms)</span><span class="lz-v"><strong>Ép xả đĩa bền (<code>fullfsync</code>):</strong> ghi bền 1 dòng <code>INSERT</code> lẻ xuống ổ cứng tốn <strong>4,35 ms</strong> (~230 lượt ghi/giây) — <strong>chậm hơn tra RAM khoảng 15.000 lần</strong>. Gộp 100 dòng vào 1 giao dịch chia đều một lần xả đĩa xuống còn 45,0 &micro;s/dòng (nhanh gấp ~96,7 lần).</span></div>
</div>

<p>Chỉ riêng phép so sánh giữa <strong>230 lượt ghi bền/giây</strong> (1 dòng/giao dịch) với <strong>22.243 dòng/giây</strong> (gộp 100 dòng/giao dịch) đã quyết định thẳng kiến trúc: nếu 2.500 cảm biến IoT đẩy dữ liệu mỗi 15 giây (~167 lượt ghi/giây đều đặn, chưa kể lúc mạng chập chờn rồi gửi bù cùng lúc), ghi lẻ từng gói một kèm xả đĩa sẽ chạm trần đĩa ngay lập tức — trong khi gom đệm 100 bản ghi vào hàng đợi rồi ghi theo lô mở ra biên an toàn gấp trăm lần. (Ta sẽ dựng đường ống thu nhận IoT này ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>.)</p>

<p>Khi SSH vào VPS Linux thật của bạn (như VPS 6 GB đang chạy Docker của <code>cuongthai.com</code>), hãy đứng trong đúng <strong>phân vùng đĩa bền chứa dữ liệu</strong> (tránh <code>/tmp</code> vì nhiều bản Linux dùng systemd như Debian 13+, Ubuntu mới, Fedora, RHEL gắn <code>/tmp</code> lên RAM <code>tmpfs</code> — chạy <code>oflag=direct</code> sẽ báo lỗi <code>Invalid argument</code>, còn script đo sẽ đo nhầm RAM thay vì SSD thật) và chạy thêm 4 lệnh 30 giây dưới đây để lấy số đo xả đĩa <code>fdatasync</code>, vòng lặp Redis cục bộ và các mốc mạng ra ngoài gồm TTFB (Time To First Byte — thời gian tới byte đầu tiên) (đoạn này chạy trên VPS Linux thật của bạn, không chạy trong bài vì máy soạn là macOS không kết nối VPS; phần đo CPU và đĩa tương đương đã chạy thật ở Demo 1 phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên VPS Linux thật, trong đúng phân vùng đĩa bền chứa dữ liệu (đo lúc thấp điểm)</span>
<span class="tok-comment"># 1. Chạy lại script Node.js đo phần cứng với BENCH_DIR trỏ vào đĩa bền (không dùng /tmp)</span>
BENCH_DIR=/var/tmp node 01-do-phan-cung-thuc.mjs

<span class="tok-comment"># 2. Đo ghi tuần tự có xả đĩa fdatasync trên phân vùng hiện tại (dùng "; rm -f" để luôn xoá tệp tạm)</span>
dd if=/dev/zero of=./vps-bench.bin bs=1M count=64 conv=fdatasync oflag=direct; rm -f ./vps-bench.bin

<span class="tok-comment"># 3. Đo thông lượng Redis qua loopback cục bộ (nếu đã cài redis-tools)</span>
redis-benchmark -h 127.0.0.1 -p 6379 -t get,set -n 50000 -q

<span class="tok-comment"># 4. Đo các mốc thời gian tích luỹ từ t=0 (DNS, TCP, TLS, TTFB, tổng) tới dịch vụ ngoài (R2 / thanh toán)</span>
<span class="tok-comment"># Lưu ý: mọi biến time_* của curl là mốc tích luỹ từ lúc bắt đầu (t=0), KHÔNG phải thời lượng từng chặng!</span>
<span class="tok-comment"># Thời lượng từng chặng riêng: TCP = tcp_done - dns_done | TLS = tls_done - tcp_done | Chờ server = ttfb - tls_done</span>
curl -s -o /dev/null -w "dns_done=%{time_namelookup}s tcp_done=%{time_connect}s tls_done=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s&#92;n" https://example.com/</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin mù quáng vào phép đo "ăn gian" từ OS page cache và quên "hàng xóm ồn ào" trên VPS giá rẻ.</strong> Nhìn lại kết quả Demo 1: dòng <code>readFileSync 16 MB</code> đạt tới ~5.485 MB/s không phải vì ổ SSD đọc nhanh 5,5 GB/s, mà vì tệp 16 MB đó đang nằm sẵn trong bộ đệm RAM (page cache) của hệ điều hành! Tương tự, nếu đo SQLite trên macOS mà chỉ bật <code>PRAGMA synchronous = FULL</code> mà quên <code>PRAGMA fullfsync = ON</code>, bộ đệm của ổ cứng sẽ làm lệnh ghi lẻ trông nhanh gấp ~100 lần so với lệnh ghi an toàn khi mất điện thật; còn đo trong <code>/tmp</code> trên VPS Linux dùng <code>tmpfs</code> lại đo nhầm RAM thay vì SSD. Trên VPS cloud dùng chung, chỉ cần "hàng xóm" cùng máy chủ vật lý chạy sao lưu đĩa là <code>fsync</code> p99 của bạn có thể vọt từ 3 ms lên 40 ms dù bạn chẳng sửa dòng code nào. Luôn đo trên đúng phân vùng đĩa bền kèm cờ xả đĩa rõ ràng và ghi lại p99 thay vì chỉ nhìn số trung bình ấm.</p></div>

<h3>2. Từ DAU sang QPS trung bình, QPS giờ cao điểm và cú sốc đột biến</h3>

<p>Mọi bảng ước lượng tải đều xuất phát từ một chỉ số kinh doanh — phổ biến nhất là <strong>DAU (Daily Active Users — người dùng hoạt động trong ngày)</strong> — rồi dịch sang các đơn vị kỹ thuật khớp thẳng với nhân CPU, pool kết nối và card mạng. Đừng bao giờ dừng lại ở số trung bình 24 giờ; hãy đi đủ 5 bước tuần tự sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">DAU &amp; tách Đọc / Ghi</span><span class="lz-d">Tách riêng lượt đọc, lượt ghi người dùng và lượt ghi máy/IoT. Tỉ lệ đọc:ghi (ví dụ 9:1 hay 100:1) quyết định có cần cache hay phân tải ghi không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">QPS trung bình (&divide; 86.400)</span><span class="lz-d">1 ngày có 86.400 giây (tính nhẩm hay làm tròn 100.000). Cho ra mức tải nền thấp nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">QPS giờ cao điểm (&times;3 đến &times;8)</span><span class="lz-d">Người dùng ngủ lúc 03:00 sáng và dồn vào khung giờ học/làm. Nhân hệ số đỉnh cho tải người dùng — KHÔNG nhân cho cảm biến IoT gửi đều 24/7.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cú sốc sự kiện (Flash spike)</span><span class="lz-d">Giờ mở đăng ký 07:00 hoặc mở bán vé dồn hàng nghìn lượt ghi vào 10–60 giây. Phải tính khoá dòng và hàng đợi theo mốc này.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Băng thông (Mbps) &amp; đối chiếu trần</span><span class="lz-d">Lấy QPS đỉnh &times; kích thước payload đã nén &times; 8 bit. So trực tiếp với trần ops/s vừa đo ở Demo 1 và giới hạn băng thông.</span></div>
</div>

<p>Có hai quy tắc rất hay bị bỏ sót tạo nên khác biệt giữa bảng ước lượng thực chiến và bài làm sách giáo khoa:</p>
<ul>
  <li><strong>Tách lưu lượng con người với lưu lượng máy/nền chạy đều 24/7.</strong> Trong LabFlow, sinh viên xem lịch và đặt phòng chủ yếu từ 07:00 tới 22:00 (nên giờ cao điểm gấp &times;5–&times;8 trung bình ngày), còn 500 cảm biến IoT trong phòng lab vẫn gửi nhiệt độ/điện áp đều đặn mỗi 15 giây suốt ngày đêm (~33,3 lượt ghi/giây không đổi). Nếu nhân IoT với &times;5, bạn sẽ tính dư oan tải nền; ngược lại, nếu quên cộng IoT, bạn sẽ bỏ sót luồng ghi lớn nhất toàn hệ thống!</li>
  <li><strong>QPS giờ cao điểm CHƯA phải mức đỉnh nguy hiểm nhất.</strong> Giờ cao điểm vẫn dàn đều tải trong 3.600 giây. Một sự kiện đồng loạt — như 1.500 sinh viên cùng tải lại lịch và bấm "Đặt phòng lab" trong đúng 10 giây đầu lúc 07:00 sáng — tạo ra cú sốc dữ dội (riêng sóng đặt phòng cộng thêm +300 req/s, trong đó <strong>150 lượt ghi đặt phòng/giây</strong> dồn vào đúng vài phòng lab đẹp nhất, đẩy tổng tải lên <strong>347,8 req/s</strong> khi cộng tải nền + IoT — gấp hơn 3 lần mức giờ cao điểm 105,7 req/s). Hai sự cố ra mắt nổi tiếng minh chứng rõ khoảng cách này: khi <strong>HealthCare.gov</strong> ra mắt ngày 1/10/2013 và trong đợt mở bán trước vé tour Taylor Swift của <strong>Ticketmaster</strong> ngày 15/11/2022, hệ thống không hề sập vì mức trung bình cả ngày — chúng quá tải vì sóng truy cập đồng loạt dồn vào cùng một cửa sổ thời gian ngắn, đánh sập các tầng phụ thuộc và hàng đợi phía sau.</li>
</ul>

<p>Giữ gọn bảng <strong>luỹ thừa của 2 &amp; quy tắc làm tròn nhẩm</strong> này để kiểm tra ngược mọi output của script ngay trong đầu khi ngồi họp review thiết kế:</p>

<table>
  <thead>
    <tr><th>Đại lượng</th><th>Giá trị chính xác</th><th>Mẹo tính nhẩm nhanh</th><th>Chỗ dùng ngay lập tức</th></tr>
  </thead>
  <tbody>
    <tr><td>Số giây trong 1 ngày</td><td><code>86.400 giây</code></td><td><code>~10&#8309; giây</code> (100.000 giây lớn hơn 86.400 giây khoảng 15,7% &rarr; chia nhẩm cho <code>10&#8309;</code> làm <strong>QPS tính ra thấp hơn thực tế ~14%</strong>, tải thật cao hơn ~16%)</td><td><code>10 triệu req/ngày &divide; 10&#8309; &approx; 100 QPS</code> (chính xác: 115,7 QPS)</td></tr>
    <tr><td>Số giây trong 1 tháng (30 ngày)</td><td><code>2.592.000 giây</code></td><td><code>~2,6 &times; 10&#8310; giây</code></td><td>Quy đổi QPS trung bình sang số lượt gọi tính tiền theo tháng</td></tr>
    <tr><td>Số giây trong 1 năm</td><td><code>31.536.000 giây</code></td><td><code>~3,15 &times; 10&#8311; giây</code></td><td>Tính tổng số bản ghi log/sự kiện 1 năm từ QPS ổn định</td></tr>
    <tr><td>Bậc dung lượng nhị phân</td><td><code>1 KB = 1.024 B</code> &middot; <code>1 GB = 2&#179;&#8304; B</code></td><td><code>10&#179; / 10&#8310; / 10&#8313; / 10&#185;&#178;</code> (KB / MB / GB / TB)</td><td><code>1 triệu dòng &times; 1 KB &approx; 1 GB</code>; <code>1 tỉ dòng &times; 1 KB &approx; 1 TB</code></td></tr>
    <tr><td>Bit và Byte (băng thông mạng)</td><td><code>1 Byte = 8 bit</code></td><td><code>1 MB/s = 8 Mbps</code> (card mạng luôn ghi theo bit/giây!)</td><td>Quên nhân <code>&times; 8</code> làm ước lượng băng thông hụt hẳn 8 lần</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy tổng lượt ngày chia 86.400 rồi kết luận "có 1,4 lượt ghi/giây thôi, VPS nhỏ xíu dư sức".</strong> Ở kịch bản LabFlow 10 trường phía dưới, QPS ghi ứng dụng trung bình đúng là chỉ <code>1,4 req/s</code> — trông vô hại tuyệt đối. Nhưng giờ cao điểm lên <code>7,2 req/s</code>, cảm biến IoT cộng thêm <code>33,3 lượt ghi/giây</code> liên tục, và cú sốc 07:00 dồn <code>150,0 lượt đặt phòng/giây</code> (tổng <code>347,8 req/s</code> khi cộng đọc + tải nền/IoT) tranh nhau đúng vài khung giờ phòng lab. Chưa hết, nhầm lẫn giữa <strong>MB/s</strong> (byte) và <strong>Mbps</strong> (bit) còn làm bạn tính thiếu băng thông gấp 8 lần. Mọi tài liệu thiết kế phải luôn có đủ ba dòng: <em>QPS trung bình</em>, <em>QPS giờ cao điểm</em> và <em>QPS cú sốc</em>, kèm đơn vị rõ ràng.</p></div>

<h3>3. Dự phóng dung lượng 5 năm: vì sao "số dòng &times; kích thước cột" luôn hụt 2–3 lần</h3>

<p>Sai lầm phổ biến nhất trong đồ án sinh viên lẫn design doc của kỹ sư mới đi làm là tính <code>tổng_dòng &times; byte_các_cột</code> cho Năm 1 rồi nhân 5. Ở hệ thống chạy thật, phép tính ngây thơ đó bỏ quên tới <strong>năm hệ số cộng dồn</strong>:</p>
<ol>
  <li><strong>Tăng trưởng kép (compound growth — không phải nhân 5 tuyến tính):</strong> Nếu lượng người dùng tăng 40%/năm, riêng Năm 5 đã sinh lượng dữ liệu gấp <code>1,4&#8308; = 3,84 lần</code> Năm 1. Tổng dữ liệu tích luỹ 5 năm là <code>1 + 1,4 + 1,96 + 2,74 + 3,84 = 10,95 lần</code> Năm 1 — hơn <strong>gấp đôi</strong> con số nhân 5 ngây thơ!</li>
  <li><strong>Chỉ mục B-tree (B-tree index):</strong> Mỗi chỉ mục phụ nhân bản các cột khoá kèm con trỏ lên các trang cây B-tree (thường chỉ lấp đầy 60–80% sau khi tách trang). Chỉ ba chỉ mục bình thường đã có thể làm kích thước tệp CSDL gần như tăng gấp đôi.</li>
  <li><strong>MVCC (Multi-Version Concurrency Control — kiểm soát đồng thời đa phiên bản), dòng chết (dead tuple), trang trống và bloat (phình dữ liệu):</strong> Trong PostgreSQL (và cả SQLite sau nhiều lệnh <code>UPDATE</code>/<code>DELETE</code> chưa chạy <code>VACUUM</code>), các phiên bản dòng cũ và trang trống vẫn chiếm dung lượng đĩa thật (xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL — 14.3 VACUUM, autovacuum và bloat</a>).</li>
  <li><strong>WAL (Write-Ahead Log — nhật ký ghi trước) và bản sao lưu (backup):</strong> Để sống sót qua mất điện và hỗ trợ khôi phục theo thời điểm (PITR), PostgreSQL giữ thêm các đoạn WAL và bản sao lưu gốc (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL — 15.2 WAL và khôi phục theo thời điểm</a>). Chỉ cần giữ 2 bản sao lưu là tổng dung lượng lưu trữ đã gấp ba lần bản chạy chính.</li>
  <li><strong>Các "kẻ ăn đĩa" nằm ngoài CSDL nhưng dùng chung phân vùng:</strong> Log ứng dụng, lớp ảnh Docker (image layers) và cache build đều ăn chung ổ đĩa VPS nếu bạn không tách ra từ đầu.</li>
</ol>

<div class="note-ct"><p><strong>Sự cố thật của <code>cuongthai.com</code> (18/08/2026 — đầy đĩa ngay trên VPS dùng chung):</strong> Trong một lần deploy, quá trình build Next.js trên VPS 6 GB chết giữa chừng với lỗi <code>no space left on device</code> (<code>ENOSPC</code> — lỗi hết dung lượng đĩa) khi dung lượng trống tụt chỉ còn <strong>1,8 GB</strong>. Trước đó, cache build của Docker từng âm thầm phình tới <strong>7,6 GB</strong> trên chính ổ đĩa đang chứa PostgreSQL! Cách sửa mang tính kiến trúc chứ không chỉ xoá tay bằng <code>rm -rf</code>: chuyển toàn bộ việc build ảnh Docker về máy ở nhà (12 nhân / 31 GB RAM) để VPS chỉ kéo ảnh về chạy, đẩy ảnh/video lên Cloudflare R2 thay vì đĩa VPS, và gắn job GitHub Actions cron dọn đĩa định kỳ hằng tuần. Để nắm kỹ cách xử lý đầy đĩa và cạn inode (chỉ mục quản lý tệp trên đĩa) trên Linux, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS — 8.4 ENOSPC</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS for Developers — 2.4 Đầy đĩa và I/O chậm</a>.</p></div>

<p>Đừng tin hệ số phình <code>2&times;–3&times;</code> theo lời kể — <strong>hãy tự đo tận mắt</strong> trên 50.000 dòng đặt phòng thật trong <code>node:sqlite</code>. Chép và lưu toàn bộ đoạn mã dưới đây thành tệp <code>03-kiem-sai-so-bo-nho-dia.mjs</code> (hoặc chạy <code>chay/sysd-1-1-uoc-luong/03-kiem-sai-so-bo-nho-dia.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/03-kiem-sai-so-bo-nho-dia.mjs</span>
<span class="tok-comment">// Chung minh bang so do that tren node:sqlite:</span>
<span class="tok-comment">// Tai sao "tinh dung luong bang cach cong byte cac cot" luon thieu 2-3x so voi dia vat ly</span>
<span class="tok-comment">// khi them chi muc (B-tree index) va khi UPDATE/DELETE tao tach trang + trang trong (bloat).</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const ROWS = 50_000;
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-1-1-disk-'));

function fileBytes(p) {
  let total = 0;
  for (const suffix of ['', '-wal', '-shm']) {
    const f = p + suffix;
    if (fs.existsSync(f)) total += fs.statSync(f).size;
  }
  return total;
}

function kb(bytes) {
  return &#96;&#36;{(bytes / 1024).toFixed(1)} KB&#96;;
}

function mb(bytes) {
  return &#96;&#36;{(bytes / (1024 * 1024)).toFixed(2)} MB&#96;;
}

function calcLiveLogicalBytes(db) {
  return db
    .prepare(
      &#96;SELECT SUM(
         16 +
         LENGTH(CAST(room_code AS BLOB)) +
         LENGTH(CAST(slot_start AS BLOB)) +
         LENGTH(CAST(status AS BLOB)) +
         LENGTH(CAST(created_at AS BLOB)) +
         LENGTH(CAST(note AS BLOB))
       ) AS bytes FROM bookings&#96;
    )
    .get().bytes;
}

function seedRows(db) {
  db.exec(&#96;
    PRAGMA journal_mode = DELETE;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      student_id INTEGER NOT NULL,
      room_code TEXT NOT NULL,
      slot_start TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      note TEXT NOT NULL
    );
  &#96;);
  const ins = db.prepare(
    'INSERT INTO bookings (id, student_id, room_code, slot_start, status, created_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  for (let i = 1; i &lt;= ROWS; i++) {
    const studentId = 10_000 + (i % 8_000);
    const roomCode = &#96;FPT-LAB-&#36;{String((i % 60) + 1).padStart(2, '0')}&#96;;
    const slotStart = &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T&#36;{String(7 + (i % 10)).padStart(2, '0')}:00:00Z&#96;;
    const status = i % 10 === 0 ? 'CANCELLED' : 'CONFIRMED';
    const createdAt = &#96;2026-11-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:15:30Z&#96;;
    const note = &#96;Dat phong thuc hanh mon SDN302 nhom &#36;{(i % 15) + 1} - thiet bi oscilloscope va bo kit IoT&#96;;
    ins.run(i, studentId, roomCode, slotStart, status, createdAt, note);
  }
  db.exec('COMMIT');
  return calcLiveLogicalBytes(db);
}

try {
  console.log(&#96;=== KIEM CHUNG HE SO PHINH DIA THAT (&#36;{ROWS.toLocaleString('en-US')} dong node:sqlite) ===&#96;);

  <span class="tok-comment">// Case A: Bang goc khong co chi muc phu</span>
  const pathA = path.join(tmpDir, 'a-table-only.sqlite');
  const dbA = new DatabaseSync(pathA);
  const logicalBytes = seedRows(dbA);
  const pagesA = dbA.prepare('PRAGMA page_count').get().page_count;
  const pageSize = dbA.prepare('PRAGMA page_size').get().page_size;
  dbA.close();
  const sizeA = fileBytes(pathA);

  <span class="tok-comment">// Case B: Them 3 B-tree index pho bien trong app dat phong</span>
  const pathB = path.join(tmpDir, 'b-with-indexes.sqlite');
  const dbB = new DatabaseSync(pathB);
  seedRows(dbB);
  dbB.exec(&#96;
    CREATE INDEX idx_bookings_student ON bookings(student_id, created_at);
    CREATE INDEX idx_bookings_room_slot ON bookings(room_code, slot_start);
    CREATE INDEX idx_bookings_status_created ON bookings(status, created_at);
  &#96;);
  const pagesB = dbB.prepare('PRAGMA page_count').get().page_count;
  dbB.close();
  const sizeB = fileBytes(pathB);

  <span class="tok-comment">// Case C: Co 3 index + UPDATE ghi chu dai hon (+34 B cho 50% dong) + DELETE 30% dong cu</span>
  const pathC = path.join(tmpDir, 'c-churn-bloat.sqlite');
  const dbC = new DatabaseSync(pathC);
  seedRows(dbC);
  dbC.exec(&#96;
    CREATE INDEX idx_bookings_student ON bookings(student_id, created_at);
    CREATE INDEX idx_bookings_room_slot ON bookings(room_code, slot_start);
    CREATE INDEX idx_bookings_status_created ON bookings(status, created_at);
  &#96;);
  dbC.exec('BEGIN');
  dbC.exec("UPDATE bookings SET status = 'COMPLETED', note = note || ' [da xac nhan tra thiet bi day du]' WHERE id % 2 = 0");
  dbC.exec('COMMIT');
  const sizeAfterUpdate = fileBytes(pathC);

  dbC.exec('BEGIN');
  dbC.exec('DELETE FROM bookings WHERE id % 10 IN (1, 2, 3)');
  dbC.exec('COMMIT');
  const liveRowsC = dbC.prepare('SELECT COUNT(*) AS c FROM bookings').get().c;
  const liveLogicalBytesC = calcLiveLogicalBytes(dbC);
  const freePagesC = dbC.prepare('PRAGMA freelist_count').get().freelist_count;
  const sizeCBeforeVacuum = fileBytes(pathC);

  dbC.exec('VACUUM');
  const freePagesAfter = dbC.prepare('PRAGMA freelist_count').get().freelist_count;
  dbC.close();
  const sizeCAfterVacuum = fileBytes(pathC);

  const avgLogicalPerRow = (logicalBytes / ROWS).toFixed(1);
  console.log(&#96;Kich thuoc logic ban dau (50k dong): &#36;{mb(logicalBytes)} (~&#36;{avgLogicalPerRow} B/dong) | page_size=&#36;{pageSize} B&#96;);
  console.log(&#96;Kich thuoc logic song sau UPDATE+DELETE (&#36;{liveRowsC} dong): &#36;{mb(liveLogicalBytesC)} (~&#36;{(liveLogicalBytesC / liveRowsC).toFixed(1)} B/dong)&#96;);
  console.log('');
  console.log('Trang thai tep SQLite'.padEnd(46) + 'Kich thuoc'.padStart(12) + 'He so / song'.padStart(15) + '  Ghi chu');
  console.log('-'.repeat(108));
  console.log(
    'A) Chi bang goc (khong index phu)'.padEnd(46) +
      mb(sizeA).padStart(12) +
      &#96;x&#36;{(sizeA / logicalBytes).toFixed(2)}&#96;.padStart(15) +
      &#96;  &#36;{pagesA} trang (50000 dong song)&#96;
  );
  console.log(
    'B) Bang + 3 B-tree index pho bien'.padEnd(46) +
      mb(sizeB).padStart(12) +
      &#96;x&#36;{(sizeB / logicalBytes).toFixed(2)}&#96;.padStart(15) +
      &#96;  &#36;{pagesB} trang (rieng 3 index = +&#36;{kb(sizeB - sizeA)})&#96;
  );
  console.log(
    'C1) Sau UPDATE 50% + DELETE 30% (chua VACUUM)'.padEnd(46) +
      mb(sizeCBeforeVacuum).padStart(12) +
      &#96;x&#36;{(sizeCBeforeVacuum / liveLogicalBytesC).toFixed(2)}&#96;.padStart(15) +
      &#96;  con &#36;{liveRowsC} dong song, &#36;{freePagesC} trang trong&#96;
  );
  console.log(
    'C2) Sau VACUUM (don trang trong)'.padEnd(46) +
      mb(sizeCAfterVacuum).padStart(12) +
      &#96;x&#36;{(sizeCAfterVacuum / liveLogicalBytesC).toFixed(2)}&#96;.padStart(15) +
      &#96;  con &#36;{liveRowsC} dong song, &#36;{freePagesAfter} trang trong&#96;
  );
  console.log('');
  console.log(
    &#96;Ket luan: 3 index lam tep phinh tu &#36;{mb(sizeA)} -&gt; &#36;{mb(sizeB)} (x&#36;{(sizeB / sizeA).toFixed(2)} so voi bang goc).&#96;
  );
  console.log(
    &#96;UPDATE mo rong dong lam tach trang tu &#36;{mb(sizeB)} -&gt; &#36;{mb(sizeAfterUpdate)}; DELETE 30% KHONG tra dia (&#36;{mb(sizeCBeforeVacuum)}, x&#36;{(sizeCBeforeVacuum / liveLogicalBytesC).toFixed(2)} logic song) cho toi khi VACUUM (&#36;{mb(sizeCAfterVacuum)}, x&#36;{(sizeCAfterVacuum / liveLogicalBytesC).toFixed(2)}).&#96;
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== KIEM CHUNG HE SO PHINH DIA THAT (50,000 dong node:sqlite) ===
Kich thuoc logic ban dau (50k dong): 7.17 MB (~150.4 B/dong) | page_size=4096 B
Kich thuoc logic song sau UPDATE+DELETE (35000 dong): 5.67 MB (~169.9 B/dong)

Trang thai tep SQLite                           Kich thuoc   He so / song  Ghi chu
------------------------------------------------------------------------------------------------------------
A) Chi bang goc (khong index phu)                  7.49 MB          x1.04  1918 trang (50000 dong song)
B) Bang + 3 B-tree index pho bien                 12.76 MB          x1.78  3266 trang (rieng 3 index = +5392.0 KB)
C1) Sau UPDATE 50% + DELETE 30% (chua VACUUM)     14.28 MB          x2.52  con 35000 dong song, 150 trang trong
C2) Sau VACUUM (don trang trong)                   9.64 MB          x1.70  con 35000 dong song, 0 trang trong

Ket luan: 3 index lam tep phinh tu 7.49 MB -&gt; 12.76 MB (x1.70 so voi bang goc).
UPDATE mo rong dong lam tach trang tu 12.76 MB -&gt; 14.28 MB; DELETE 30% KHONG tra dia (14.28 MB, x2.52 logic song) cho toi khi VACUUM (9.64 MB, x1.70).</div>

<p>Hãy theo dõi kỹ mạch <strong>B &rarr; C1 &rarr; C2</strong>: đầu tiên, thêm 3 chỉ mục B-tree thông thường đã kéo tệp từ 7,49 MB lên <strong>12,76 MB</strong> (<code>1,78&times;</code> dữ liệu logic). Tiếp đó, bước <code>UPDATE</code> nối thêm 34 byte vào cột <code>note</code> trên 50% số dòng làm tách trang B-tree, đẩy kích thước tệp từ 12,76 MB phình lên <strong>14,28 MB</strong> (đồng thời nâng dung lượng logic thật của 35.000 dòng sống từ ~5,02 MB lên <strong>5,67 MB</strong>). Cuối cùng, bước <code>DELETE</code> xoá 30% số dòng tạo ra 150 trang trống trong tệp nhưng <em>không trả một byte nào về hệ điều hành</em> — khiến tệp kẹt cứng ở <strong>14,28 MB</strong> (<strong>2,52&times;</strong> dung lượng logic sống 5,67 MB) cho tới khi chạy <code>VACUUM</code> dựng lại tệp xuống <strong>9,64 MB</strong> (<strong>1,70&times;</strong>, khớp sát với mức <code>1,78&times;</code> ở trạng thái B). Sang PostgreSQL, nơi mỗi dòng còn mang thêm 23 byte tiêu đề tuple (tuple header), căn lề bộ nhớ và các phiên bản MVCC chờ autovacuum dọn, việc nhân dung lượng cột logic với <strong><code>3,0&times;</code></strong> (gồm chỉ mục, bloat và biên WAL) là một mức mặc định kỹ thuật có bằng chứng thực nghiệm rõ ràng.</p>

<p>Để lưu trữ 5 năm vừa rẻ vừa nhanh, tuyệt đối không đổ tất cả mọi byte vào chung một cơ sở dữ liệu giao dịch nóng. Hãy tách dữ liệu theo <strong>ba tầng nhiệt độ</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · DB giao dịch nóng</span><span class="lz-v"><strong>PostgreSQL trên SSD:</strong> đặt phòng, người dùng, mượn thiết bị, sổ cái. Cần ràng buộc ACID và chỉ mục nhanh. Áp <strong>hệ số phình vật lý ~3&times;</strong> + dự tính RAM sao cho tập dữ liệu nóng (working set — thường tham khảo quy tắc 20%) nằm gọn trong RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chuỗi thời gian / Log ấm</span><span class="lz-v"><strong>Bảng phân vùng theo thời gian có TTL (Time-To-Live — hạn sống, ví dụ 90 ngày nóng):</strong> số liệu cảm biến IoT và log kiểm toán. Chia phân vùng theo tuần/tháng; hết hạn thì đẩy lưu trữ lạnh rồi <code>DROP</code> phân vùng thay vì chạy lệnh <code>DELETE</code> khổng lồ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Kho lạnh / Object Storage</span><span class="lz-v"><strong>Cloudflare R2 / AWS S3:</strong> tài liệu hướng dẫn lab (PDF), ảnh chụp thiết bị, video, bản nén IoT cũ và bản sao lưu DB. Giá trên mỗi GB rất rẻ, mở rộng gần như không giới hạn, và R2 không tính phí băng thông ra (egress — xem <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress</a>).</span></div>
</div>

<h3>4. Bộ tính ước lượng chạy thật: LabFlow 10 trường so với 50 trường + phân tích độ nhạy</h3>

<p>Kỹ sư thiết kế hệ thống không bao giờ tính dung lượng trên giấy nháp rồi vứt đi. Hãy commit một script chạy được ngay trong kho Git để bất kỳ ai review Design Doc đều có thể đổi một biến môi trường và kiểm chứng ngay xem kiến trúc có còn đứng vững hay không. Chép và lưu toàn bộ đoạn mã dưới đây thành tệp <code>02-uoc-luong-qps-va-5-nam.mjs</code> (hoặc chạy <code>chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</code>). Chú ý hai chi tiết giúp đơn vị tính không bị sai lệch: (1) tần suất tải tệp media theo tháng được nhân trên <strong>MAU (Monthly Active Users — người dùng hoạt động/tháng, lấy <code>MAU_MULT = 2,5&times; DAU</code></strong> vì sinh viên không vào hệ thống đủ 7 ngày/tuần) thay vì đánh đồng DAU = MAU, và (2) cú sốc 07:00 tính trên cửa sổ dồn thực tế 10 giây, cộng đủ tải nền + IoT vào tổng, đồng thời tăng trưởng đều qua các năm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</span>
<span class="tok-comment">// Bo tinh uoc luong DAU -&gt; QPS (trung binh, gio cao diem, cu soc mo dang ky),</span>
<span class="tok-comment">// bang thong mang va dung luong luu tru 5 nam co tang truong kep + chi muc/WAL + backup.</span>
<span class="tok-comment">// Thu doi gia dinh qua bien moi truong:</span>
<span class="tok-comment">//   SCENARIO="LabFlow 50 truong (cao tai)" DAU=120000 GROWTH_YOY=0.5 PEAK_MULTIPLIER=8 BURST_USERS=6000 BURST_WINDOW_SEC=10 IOT_DEVICES=2500 node chay/sysd-1-1-uoc-luong/02-uoc-luong-qps-va-5-nam.mjs</span>

const cfg = {
  scenarioName: process.env.SCENARIO ?? 'LabFlow 10 truong (mac dinh)',
  dauYear1: Number(process.env.DAU ?? 25_000),
  mauToDauRatio: Number(process.env.MAU_MULT ?? 2.5), <span class="tok-comment">// sinh vien khong vao du 7 ngay/tuan =&gt; MAU ~ 2.5x DAU</span>
  growthYoY: Number(process.env.GROWTH_YOY ?? 0.4), <span class="tok-comment">// +40%/nam</span>
  readsPerUserDay: Number(process.env.READS_PER_USER ?? 45),
  writesPerUserDay: Number(process.env.WRITES_PER_USER ?? 5),
  peakMultiplier: Number(process.env.PEAK_MULTIPLIER ?? 5), <span class="tok-comment">// gio cao diem gap X lan TB</span>
  burstUsersYear1: Number(process.env.BURST_USERS ?? 1_500), <span class="tok-comment">// cu soc 07:00 mo slot (tang theo Nam)</span>
  burstActionsPerUser: Number(process.env.BURST_ACTIONS ?? 2), <span class="tok-comment">// 1 xem slot + 1 POST dat phong</span>
  burstWindowSec: Number(process.env.BURST_WINDOW_SEC ?? 10), <span class="tok-comment">// cua so don 10s luc mo cong 07:00</span>
  avgReadResponseKb: Number(process.env.READ_KB ?? 8), <span class="tok-comment">// JSON sau nen</span>
  avgWritePayloadKb: Number(process.env.WRITE_KB ?? 2),
  <span class="tok-comment">// Du lieu co cau truc (DB chinh)</span>
  rowLogicalBytes: Number(process.env.ROW_BYTES ?? 420),
  dbOverheadFactor: Number(process.env.DB_OVERHEAD_FACTOR ?? 3.0), <span class="tok-comment">// index + MVCC/bloat + WAL + trang trong</span>
  <span class="tok-comment">// Du lieu cam bien IoT (chuoi thoi gian)</span>
  iotDevicesYear1: Number(process.env.IOT_DEVICES ?? 500),
  iotIntervalSec: Number(process.env.IOT_INTERVAL_SEC ?? 15),
  iotEventBytes: Number(process.env.IOT_EVENT_BYTES ?? 180),
  iotHotRetentionDays: Number(process.env.IOT_HOT_DAYS ?? 90),
  <span class="tok-comment">// Media (PDF huong dan + anh thiet bi hong) -&gt; tinh tren MAU -&gt; Object Storage (R2)</span>
  mediaUploadsPerMauMonth: Number(process.env.MEDIA_PER_USER_MONTH ?? 2),
  avgMediaMb: Number(process.env.AVG_MEDIA_MB ?? 2.5),
  <span class="tok-comment">// Backup retention cho DB nong</span>
  backupCopies: Number(process.env.BACKUP_COPIES ?? 2), <span class="tok-comment">// 1 ban live + 2 ban sao luu (hoac 1 replica + 1 snapshot)</span>
};

const SEC_PER_DAY = 86_400;
const DAYS_PER_YEAR = 365;
const BYTES_PER_GB = 1024 ** 3;

function calcTraffic(dau, devices, burstUsers) {
  const dailyReads = dau * cfg.readsPerUserDay;
  const dailyWrites = dau * cfg.writesPerUserDay;
  const iotWritesDay = devices * (SEC_PER_DAY / cfg.iotIntervalSec);

  const avgReadQps = dailyReads / SEC_PER_DAY;
  const avgWriteQps = dailyWrites / SEC_PER_DAY;
  const avgIotQps = iotWritesDay / SEC_PER_DAY;
  const avgTotalQps = avgReadQps + avgWriteQps + avgIotQps;

  const peakReadQps = avgReadQps * cfg.peakMultiplier;
  const peakWriteQps = avgWriteQps * cfg.peakMultiplier;
  const peakTotalQps = peakReadQps + peakWriteQps + avgIotQps;

  const burstWaveWriteQps = (burstUsers * 1) / cfg.burstWindowSec;
  const burstWaveTotalQps = (burstUsers * cfg.burstActionsPerUser) / cfg.burstWindowSec;
  const burstTotalQps = burstWaveTotalQps + avgTotalQps; <span class="tok-comment">// song 07:00 cong them len tai nen + IoT</span>

  const peakEgressMbps = (peakReadQps * cfg.avgReadResponseKb * 1024 * 8) / 1_000_000;
  const peakIngressMbps = ((peakWriteQps * cfg.avgWritePayloadKb * 1024 + avgIotQps * cfg.iotEventBytes) * 8) / 1_000_000;

  return {
    dailyReads,
    dailyWrites,
    iotWritesDay,
    avgReadQps,
    avgWriteQps,
    avgIotQps,
    avgTotalQps,
    peakReadQps,
    peakWriteQps,
    peakTotalQps,
    burstWaveWriteQps,
    burstWaveTotalQps,
    burstTotalQps,
    peakEgressMbps,
    peakIngressMbps,
  };
}

const mauYear1 = Math.round(cfg.dauYear1 * cfg.mauToDauRatio);
console.log(&#96;=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: &#36;{cfg.scenarioName} ===&#96;);
console.log(
  &#96;Gia dinh Nam 1: DAU=&#36;{cfg.dauYear1.toLocaleString('en-US')} | MAU=&#36;{mauYear1.toLocaleString('en-US')} (x&#36;{cfg.mauToDauRatio}) | Tang truong=&#36;{(cfg.growthYoY * 100).toFixed(0)}%/nam | Doc/Ghi=&#36;{cfg.readsPerUserDay}/&#36;{cfg.writesPerUserDay} moi DAU/ngay&#96;
);
console.log(
  &#96;Dinh ngay: x&#36;{cfg.peakMultiplier} | Cu soc 07:00: &#36;{cfg.burstUsersYear1.toLocaleString('en-US')} user trong &#36;{cfg.burstWindowSec}s (tang theo nam) | IoT Nam 1: &#36;{cfg.iotDevicesYear1} thiet bi (moi &#36;{cfg.iotIntervalSec}s)&#96;
);
console.log(
  &#96;He so phinh DB (index+MVCC+WAL): x&#36;{cfg.dbOverheadFactor.toFixed(1)} | Giu IoT nong: &#36;{cfg.iotHotRetentionDays} ngay | Media: &#36;{cfg.mediaUploadsPerMauMonth} tep x &#36;{cfg.avgMediaMb} MB/MAU/thang | Backup DB: &#36;{cfg.backupCopies}&#96;
);
console.log('');

const y1 = calcTraffic(cfg.dauYear1, cfg.iotDevicesYear1, cfg.burstUsersYear1);
console.log('--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---');
console.log(&#96;QPS trung binh : Doc=&#36;{y1.avgReadQps.toFixed(1)} | Ghi app=&#36;{y1.avgWriteQps.toFixed(1)} | Ghi IoT=&#36;{y1.avgIotQps.toFixed(1)} | Tong=&#36;{y1.avgTotalQps.toFixed(1)} req/s&#96;);
console.log(&#96;QPS gio cao diem: Doc=&#36;{y1.peakReadQps.toFixed(1)} | Ghi app=&#36;{y1.peakWriteQps.toFixed(1)} | Ghi IoT=&#36;{y1.avgIotQps.toFixed(1)} | Tong=&#36;{y1.peakTotalQps.toFixed(1)} req/s&#96;);
console.log(
  &#96;Cu soc 07:00   : Song dat phong=+&#36;{y1.burstWaveTotalQps.toFixed(1)} (ghi=&#36;{y1.burstWaveWriteQps.toFixed(1)}) + nen/IoT=&#36;{y1.avgTotalQps.toFixed(1)} =&gt; Tong=&#36;{y1.burstTotalQps.toFixed(1)} req/s&#96;
);
console.log(&#96;Bang thong dinh: Ra (egress)=&#36;{y1.peakEgressMbps.toFixed(2)} Mbps | Vao (ingress)=&#36;{y1.peakIngressMbps.toFixed(2)} Mbps&#96;);
console.log('');

console.log('--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---');
console.log(
  'Nam'.padEnd(5) +
    'DAU'.padStart(9) +
    'Peak QPS'.padStart(10) +
    'Soc 07:00'.padStart(11) +
    'DB logic(GB)'.padStart(14) +
    'DB thuc(GB)'.padStart(13) +
    'IoT 5n(GB)'.padStart(12) +
    'Media R2(GB)'.padStart(14)
);
console.log('-'.repeat(88));

let cumDbLogicalGb = 0;
let cumIotGb = 0;
let cumMediaGb = 0;
let year5Traffic = null;
let year5IotHotGb = 0;

for (let year = 1; year &lt;= 5; year++) {
  const factor = (1 + cfg.growthYoY) ** (year - 1);
  const dau = Math.round(cfg.dauYear1 * factor);
  const mau = Math.round(dau * cfg.mauToDauRatio);
  const devices = Math.round(cfg.iotDevicesYear1 * factor);
  const burstUsers = Math.round(cfg.burstUsersYear1 * factor);
  const tr = calcTraffic(dau, devices, burstUsers);
  if (year === 5) year5Traffic = tr;

  const dbLogicalYearGb = (tr.dailyWrites * DAYS_PER_YEAR * cfg.rowLogicalBytes) / BYTES_PER_GB;
  const iotYearGb = (tr.iotWritesDay * DAYS_PER_YEAR * cfg.iotEventBytes * 2.0) / BYTES_PER_GB; <span class="tok-comment">// x2 index/tsdb</span>
  const mediaYearGb = (mau * cfg.mediaUploadsPerMauMonth * 12 * cfg.avgMediaMb) / 1024;

  cumDbLogicalGb += dbLogicalYearGb;
  cumIotGb += iotYearGb;
  cumMediaGb += mediaYearGb;

  const dbPhysicalGb = cumDbLogicalGb * cfg.dbOverheadFactor;
  if (year === 5) {
    year5IotHotGb = (tr.iotWritesDay * cfg.iotHotRetentionDays * cfg.iotEventBytes * 2.0) / BYTES_PER_GB;
  }

  console.log(
    &#96;Y&#36;{year}&#96;.padEnd(5) +
      dau.toLocaleString('en-US').padStart(9) +
      tr.peakTotalQps.toFixed(1).padStart(10) +
      tr.burstTotalQps.toFixed(1).padStart(11) +
      cumDbLogicalGb.toFixed(1).padStart(14) +
      dbPhysicalGb.toFixed(1).padStart(13) +
      cumIotGb.toFixed(1).padStart(12) +
      cumMediaGb.toFixed(1).padStart(14)
  );
}

const totalDb5yPhysicalGb = cumDbLogicalGb * cfg.dbOverheadFactor;
const totalDbWithBackupGb = totalDb5yPhysicalGb * (1 + cfg.backupCopies);
const hotRamEstimateGb = totalDb5yPhysicalGb * 0.2; <span class="tok-comment">// 20% working set tham khao</span>

console.log('');
console.log('--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---');
console.log(&#96;DB chinh (5 nam): logic=&#36;{cumDbLogicalGb.toFixed(1)} GB -&gt; vat ly (x&#36;{cfg.dbOverheadFactor.toFixed(1)})=&#36;{totalDb5yPhysicalGb.toFixed(1)} GB | Gom &#36;{cfg.backupCopies} ban backup=&#36;{totalDbWithBackupGb.toFixed(1)} GB&#96;);
console.log(&#96;Working set 20% DB chinh (Nam 5): ~&#36;{hotRamEstimateGb.toFixed(1)} GB RAM -&gt; &#36;{hotRamEstimateGb &gt; 4 ? 'VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)' : 'Van vua trong VPS 6 GB RAM'}&#96;);
console.log(&#96;IoT 5 nam neu giu tat ca tren DB nong: &#36;{cumIotGb.toFixed(1)} GB -&gt; Tach TTL &#36;{cfg.iotHotRetentionDays} ngay nong (&#36;{year5IotHotGb.toFixed(1)} GB) + day lanh len R2 (&#36;{(cumIotGb - year5IotHotGb).toFixed(1)} GB)&#96;);
console.log(&#96;Media 5 nam (PDF/anh, tinh theo MAU): &#36;{cumMediaGb.toFixed(1)} GB (&#36;{(cumMediaGb / 1024).toFixed(2)} TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS&#96;);
console.log(&#96;Nam 5 Peak QPS=&#36;{year5Traffic.peakTotalQps.toFixed(1)} req/s | Cu soc 07:00=&#36;{year5Traffic.burstTotalQps.toFixed(1)} req/s | Egress dinh=&#36;{year5Traffic.peakEgressMbps.toFixed(2)} Mbps&#96;);
console.log('');

<span class="tok-comment">// 4. Phan tich do nhay gia dinh (3 kich ban: Lac quan / Co so / Xau nhat)</span>
console.log('--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---');
const sensitivity = [
  { label: 'Lac quan (-30% DAU, peak x3, overhead x2.0)', dauMult: 0.7, peakMult: 3, ov: 2.0 },
  { label: 'Co so    (gia dinh hien tai)', dauMult: 1.0, peakMult: cfg.peakMultiplier, ov: cfg.dbOverheadFactor },
  { label: 'Xau nhat (x2 DAU, peak x10, overhead x4.0)', dauMult: 2.0, peakMult: 10, ov: 4.0 },
];
for (const s of sensitivity) {
  const dauY5 = Math.round(cfg.dauYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const devY5 = Math.round(cfg.iotDevicesYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const burstY5 = Math.round(cfg.burstUsersYear1 * s.dauMult * (1 + cfg.growthYoY) ** 4);
  const tr = calcTraffic(dauY5, devY5, burstY5);
  const peakQps = (tr.avgReadQps + tr.avgWriteQps) * s.peakMult + tr.avgIotQps;
  const db5yGb = cumDbLogicalGb * s.dauMult * s.ov;
  console.log(
    &#96;&#36;{s.label.padEnd(46)} | Y5 DAU=&#36;{dauY5.toLocaleString('en-US').padStart(9)} | Peak=&#36;{peakQps.toFixed(0).padStart(6)} req/s | DB=&#36;{db5yGb.toFixed(0).padStart(5)} GB&#96;
  );
}</code></pre>

<p>Kết quả chạy thật cho <strong>Kịch bản 1 (LabFlow 10 trường đại học, 25.000 DAU, MAU 62.500, tăng trưởng +40%/năm)</strong>:</p>

<div class="out">=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: LabFlow 10 truong (mac dinh) ===
Gia dinh Nam 1: DAU=25,000 | MAU=62,500 (x2.5) | Tang truong=40%/nam | Doc/Ghi=45/5 moi DAU/ngay
Dinh ngay: x5 | Cu soc 07:00: 1,500 user trong 10s (tang theo nam) | IoT Nam 1: 500 thiet bi (moi 15s)
He so phinh DB (index+MVCC+WAL): x3.0 | Giu IoT nong: 90 ngay | Media: 2 tep x 2.5 MB/MAU/thang | Backup DB: 2

--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---
QPS trung binh : Doc=13.0 | Ghi app=1.4 | Ghi IoT=33.3 | Tong=47.8 req/s
QPS gio cao diem: Doc=65.1 | Ghi app=7.2 | Ghi IoT=33.3 | Tong=105.7 req/s
Cu soc 07:00   : Song dat phong=+300.0 (ghi=150.0) + nen/IoT=47.8 =&gt; Tong=347.8 req/s
Bang thong dinh: Ra (egress)=4.27 Mbps | Vao (ingress)=0.17 Mbps

--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---
Nam        DAU  Peak QPS  Soc 07:00  DB logic(GB)  DB thuc(GB)  IoT 5n(GB)  Media R2(GB)
----------------------------------------------------------------------------------------
Y1      25,000     105.7      347.8          17.8         53.5       352.4        3662.1
Y2      35,000     147.9      486.9          42.8        128.5       845.9        8789.1
Y3      49,000     207.1      681.7          77.8        233.4      1536.6       15966.8
Y4      68,600     290.0      954.4         126.8        380.3      2503.7       26015.6
Y5      96,040     406.0     1336.0         195.3        586.0      3857.8       40084.0

--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---
DB chinh (5 nam): logic=195.3 GB -&gt; vat ly (x3.0)=586.0 GB | Gom 2 ban backup=1758.1 GB
Working set 20% DB chinh (Nam 5): ~117.2 GB RAM -&gt; VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)
IoT 5 nam neu giu tat ca tren DB nong: 3857.8 GB -&gt; Tach TTL 90 ngay nong (333.9 GB) + day lanh len R2 (3523.9 GB)
Media 5 nam (PDF/anh, tinh theo MAU): 40084.0 GB (39.14 TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS
Nam 5 Peak QPS=406.0 req/s | Cu soc 07:00=1336.0 req/s | Egress dinh=16.39 Mbps

--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---
Lac quan (-30% DAU, peak x3, overhead x2.0)    | Y5 DAU=   67,228 | Peak=   206 req/s | DB=  273 GB
Co so    (gia dinh hien tai)                   | Y5 DAU=   96,040 | Peak=   406 req/s | DB=  586 GB
Xau nhat (x2 DAU, peak x10, overhead x4.0)     | Y5 DAU=  192,080 | Peak=  1368 req/s | DB= 1563 GB</div>

<p>Giờ đổi biến môi trường để kiểm thử áp lực ở <strong>Kịch bản 2 (LabFlow 50 trường, 120.000 DAU, MAU 300.000, tăng trưởng +50%/năm, 2.500 cảm biến IoT)</strong> — đúng quy mô dự án cuối khoá ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Bài 13.1</a>:</p>

<div class="out">=== UOC LUONG QPS &amp; DUNG LUONG 5 NAM: LabFlow 50 truong (cao tai) ===
Gia dinh Nam 1: DAU=120,000 | MAU=300,000 (x2.5) | Tang truong=50%/nam | Doc/Ghi=45/5 moi DAU/ngay
Dinh ngay: x8 | Cu soc 07:00: 6,000 user trong 10s (tang theo nam) | IoT Nam 1: 2500 thiet bi (moi 15s)
He so phinh DB (index+MVCC+WAL): x3.0 | Giu IoT nong: 90 ngay | Media: 2 tep x 2.5 MB/MAU/thang | Backup DB: 2

--- 1) LUU LUONG &amp; BANG THONG NAM 1 ---
QPS trung binh : Doc=62.5 | Ghi app=6.9 | Ghi IoT=166.7 | Tong=236.1 req/s
QPS gio cao diem: Doc=500.0 | Ghi app=55.6 | Ghi IoT=166.7 | Tong=722.2 req/s
Cu soc 07:00   : Song dat phong=+1200.0 (ghi=600.0) + nen/IoT=236.1 =&gt; Tong=1436.1 req/s
Bang thong dinh: Ra (egress)=32.77 Mbps | Vao (ingress)=1.15 Mbps

--- 2) TANG TRUONG DUNG LUONG 5 NAM (TACH TANG NONG / LANH) ---
Nam        DAU  Peak QPS  Soc 07:00  DB logic(GB)  DB thuc(GB)  IoT 5n(GB)  Media R2(GB)
----------------------------------------------------------------------------------------
Y1     120,000     722.2     1436.1          85.7        257.0      1762.2       17578.1
Y2     180,000    1083.3     2154.2         214.2        642.5      4405.5       43945.3
Y3     270,000    1625.0     3231.3         406.9       1220.7      8370.5       83496.1
Y4     405,000    2437.5     4846.9         696.0       2088.0     14318.3      142822.3
Y5     607,500    3656.2     7270.3        1129.7       3389.0     23239.3      231811.5

--- 3) QUYET DINH KIEN TRUC RUT RA TU CON SO 5 NAM ---
DB chinh (5 nam): logic=1129.7 GB -&gt; vat ly (x3.0)=3389.0 GB | Gom 2 ban backup=10167.1 GB
Working set 20% DB chinh (Nam 5): ~677.8 GB RAM -&gt; VUOT VPS 6 GB RAM (can tach DB / nang RAM truoc Nam 5)
IoT 5 nam neu giu tat ca tren DB nong: 23239.3 GB -&gt; Tach TTL 90 ngay nong (2199.7 GB) + day lanh len R2 (21039.6 GB)
Media 5 nam (PDF/anh, tinh theo MAU): 231811.5 GB (226.38 TB) -&gt; BAT BUOC Object Storage (R2/S3), KHONG luu dia VPS
Nam 5 Peak QPS=3656.2 req/s | Cu soc 07:00=7270.3 req/s | Egress dinh=165.89 Mbps

--- 4) PHAN TICH DO NHAY GIA DINH (NAM 5) ---
Lac quan (-30% DAU, peak x3, overhead x2.0)    | Y5 DAU=  425,250 | Peak=  1329 req/s | DB= 1582 GB
Co so    (gia dinh hien tai)                   | Y5 DAU=  607,500 | Peak=  3656 req/s | DB= 3389 GB
Xau nhat (x2 DAU, peak x10, overhead x4.0)     | Y5 DAU=1,215,000 | Peak=  8719 req/s | DB= 9037 GB</div>

<p>Đọc những con số trên bằng đôi mắt của người thiết kế hệ thống — từng đánh đổi kiến trúc giờ đã có chứng cứ định lượng rõ ràng:</p>

<table>
  <thead>
    <tr><th>Phát hiện từ bộ ước lượng</th><th>Quyết định &amp; đánh đổi (Được gì / Mất gì / Khi nào đổi ý)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Năm 1 của 10 trường:</strong> Đỉnh 105,7 req/s, cú sốc 07:00 đạt 347,8 req/s (150 ghi đặt phòng/s), DB 53,5 GB, băng thông ra 4,27 Mbps</td>
      <td><strong>Khởi đầu gọn bằng 1 DB riêng + 1–2 nút app</strong> (hoặc 1 VPS đủ lớn giai đoạn đầu), kèm pool kết nối và khoá dòng/hàng đợi chịu nổi sóng 07:00. <em>Được:</em> chi phí vận hành thấp, triển khai nhanh. <em>Mất:</em> còn điểm hỏng đơn. <em>Mốc đổi ý (Revisit trigger):</em> tách DB và thêm bản sao đọc trước Năm 2 khi DB chạm ~100 GB hoặc p99 tăng (học chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chương 2</a>).</td>
    </tr>
    <tr>
      <td><strong>Dữ liệu IoT:</strong> 3,8 TB (10 trường) tới 23,2 TB (50 trường) trong 5 năm</td>
      <td><strong>Tuyệt đối không giữ dữ liệu IoT thô vĩnh viễn trong DB đặt phòng PostgreSQL.</strong> <em>Được:</em> giữ nóng 90 ngày giảm ~90% dung lượng DB nóng và không đẩy chỉ mục đặt phòng khỏi RAM. <em>Mất:</em> thêm job nén/chuyển lạnh và luồng truy vấn riêng (sẽ học sâu ở <a href="/courses/data-engineering">Data Engineering</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Media (PDF/ảnh, tính trên MAU = 2,5&times; DAU):</strong> 39,14 TB (10 trường) tới 226,38 TB (50 trường)</td>
      <td><strong>Lưu trữ đối tượng (R2/S3) + upload qua presigned URL là bắt buộc ngay từ ngày đầu.</strong> Riêng Năm 1 đã 3,66 TB (10 trường) và 17,58 TB (50 trường) — không VPS nào chứa nổi và sẽ làm vỡ toàn bộ kế hoạch sao lưu. <em>Mất:</em> phải làm luồng presigned URL + job dọn tệp mồ côi.</td>
    </tr>
    <tr>
      <td><strong>Biên độ nhạy 50 trường:</strong> DB Năm 5 dao động từ <code>1,58 TB</code> (lạc quan) tới <code>9,04 TB</code> (xấu nhất); Peak QPS từ <code>1.329</code> tới <code>8.719 req/s</code></td>
      <td><strong>Không mua sẵn hạ tầng 9 TB từ ngày đầu, nhưng cũng không viết code khoá chết vào 1 máy.</strong> Thiết kế app không trạng thái (stateless) và bảng chia phân vùng thời gian ngay từ đầu, rồi chỉ nâng máy/mở rộng ngang khi chỉ số thật chạm 60–70% ngưỡng.</td>
    </tr>
  </tbody>
</table>

<p>Trước khi đưa bất kỳ bảng ước lượng nào vào Design Doc, hãy cho nó đi qua vòng kiểm định 4 bước sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoá chặt giả định đầu vào</div><div class="lz-nsub">Ghi rõ DAU, tỉ lệ đọc/ghi, kích thước payload KB, hệ số đỉnh, tốc độ tăng trưởng và thời hạn giữ dữ liệu ngay đầu tài liệu để người review tranh luận trên giả định chứ không cãi nhau về phép nhân.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy độ nhạy 3 kịch bản (Lạc quan / Cơ sở / Xấu nhất)</div><div class="lz-nsub">Đừng bao giờ đưa ra đúng một con số thần thánh. Chỉ rõ thiết kế có trụ nổi khi DAU gấp đôi hay sóng truy cập gấp 10 hay không — và chỗ nào vỡ đầu tiên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu ngược với số đo phần cứng thật</div><div class="lz-nsub">So QPS đỉnh và tốc độ ghi với bảng số tự đo ở Demo 1 (ví dụ trần ghi bền lẻ so với gộp lô, trần CPU khi nén gzip).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gắn mốc xem xét lại (Revisit Trigger)</div><div class="lz-nsub">Mọi lựa chọn hạ tầng đều đi kèm một ngưỡng báo động cụ thể (ví dụ: "xem xét thêm bản sao đọc hoặc sharding khi DB vượt 200 GB hoặc ghi vượt 300 req/s").</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên nhân số bản backup, quên tăng trưởng kép và hiểu nhầm quy tắc "working set 20%".</strong> Ngay cả khi DB Năm 5 "chỉ" 586 GB, giữ 2 bản sao lưu đầy đủ kèm WAL đã nâng tổng dung lượng cần trả tiền lên <strong>1.758 GB</strong>. Ngoài ra, dòng "Working set 20% DB chính" trong Demo 2 chỉ là <em>quy tắc ngón tay cái mở đầu</em> (mượn từ nguyên lý 80/20 khi dữ liệu gần đây được đọc nhiều nhất), KHÔNG phải định luật vật lý. Một trang thống kê quét toàn bộ lịch sử 5 năm có working set gần 100%, trong khi app đặt phòng theo học kỳ chỉ nóng trong 3 tháng gần nhất (~5–10% dữ liệu 5 năm). Hãy luôn kiểm chứng lại bằng tỉ lệ trúng cache thật trên PostgreSQL (<code>pg_statio_user_tables</code>).</p></div>

<h3>5. Nếu… thì sao? Và góc kẻ xấu đánh vào sai số ước lượng</h3>

<p>Bảng ước lượng không chỉ sai vì tăng trưởng tự nhiên — nó còn vỡ trước các tình huống biên và đòn tấn công nhắm thẳng vào giả định của bạn:</p>
<ul>
  <li><strong>Nếu một trường đại học nhập hàng loạt 20.000 tệp PDF tài liệu cũ ngay cuối tuần khai trương thì sao?</strong> Mức tải lên trung bình theo tháng giả định sinh viên nộp rải rác, còn đợt nhập dữ liệu ban đầu (backfill / migration) tạo ra cú sốc băng thông tải lên, quét virus và lưu trữ chỉ trong 48 giờ. Luôn tách <em>tăng trưởng đều hằng tháng</em> khỏi <em>đợt đổ dữ liệu ngày đầu</em>.</li>
  <li><strong>Nếu lỗi retry (thử lại) phía app điện thoại làm lưu lượng tăng gấp 10 lần đúng lúc DB hơi chậm thì sao?</strong> Khi app tự gọi lại mỗi 2 giây mà không có giãn cách tăng dần (exponential backoff) + nhiễu ngẫu nhiên (jitter), đỉnh 100 QPS lập tức biến thành bão retry 1.000 QPS đánh gục hoàn toàn server. (Bạn sẽ đo tận mắt hiện tượng vỡ hàng đợi này ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>.)</li>
  <li><strong>Góc kẻ xấu 1 — Tấn công làm cạn đĩa (Storage Exhaustion / Upload &amp; Log Flooding):</strong> Bảng 5 năm của bạn giả định mỗi MAU (với MAU = 2,5&times; DAU) tải lên 2 tệp 2,5 MB/tháng. Kẻ xấu chỉ cần viết script tải liên tục tệp 100 MB hoặc gửi request gây lỗi để backend in hàng nghìn dòng stack trace log mỗi giây — chỉ vài tiếng là đĩa VPS đầy cứng và kéo chết PostgreSQL bằng lỗi <code>ENOSPC</code> chẳng khác gì quên dọn cache Docker. <strong>Cách phòng:</strong> siết hạn mức tải lên theo tài khoản và trần kích thước tệp ngay lúc cấp presigned URL, lưu mọi media ngoài VPS (trên R2 kèm luật tự xoá rác), và giới hạn + xoay vòng log (<code>logrotate</code> hoặc cấu hình <code>max-size</code> &amp; <code>max-file</code> trong Docker).</li>
  <li><strong>Góc kẻ xấu 2 — Khuếch đại chi phí / truy vấn bất đối xứng (Query Amplification):</strong> Một request HTTP chỉ nặng 200 byte nhưng ép server chạy truy vấn quét toàn bảng hoặc nén gói JSON 62 KB không cache sẽ biến băng thông rẻ bèo của kẻ tấn công thành tải CPU và chi phí băng thông gấp 100 lần phía bạn. <strong>Cách phòng:</strong> ép trần phân trang <code>limit</code> chặt, đánh chỉ mục đủ các cột lọc, cache các phản hồi công khai nóng ở Cloudflare/Redis, và chặn tốc độ theo IP + tài khoản (xây ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Bảng giả định đặt ngay đầu Design Doc:</strong> Kỹ sư cấp cao luôn đặt một bảng "Quy mô &amp; Giả định" (Scale &amp; Assumptions) khoảng 10 dòng (DAU, hệ số đỉnh, tỉ lệ đọc:ghi, thời hạn giữ dữ liệu, tốc độ tăng trưởng) kèm link tới bảng tính hoặc script ước lượng lưu trong Git. Người review luôn soi bảng này trước tiên — vì sai 1 bậc độ lớn ở đầu vào sẽ làm sai hết toàn bộ sơ đồ phía dưới.</li>
  <li><strong>Lập kế hoạch năng lực hằng quý (Capacity Planning) và rà soát trước sự kiện lớn:</strong> Trước tuần đăng ký tín chỉ, Black Friday hay ngày ra mắt sản phẩm, đội vận hành đối chiếu số liệu thật quý trước (QPS đỉnh thật, tốc độ phình đĩa GB/ngày thật, p99 thật) với script ước lượng, hiệu chỉnh lại các hệ số rồi mới chạy thử tải trên môi trường staging (bạn sẽ học quy trình thử tải bài bản ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
  <li><strong>Quy tắc làm tròn 1–2 chữ số có nghĩa:</strong> Ở công ty người ta viết <code>~600 GB</code> chứ không viết <code>586,042 GB</code>, và tập trung vào <strong>ngưỡng bậc độ lớn</strong>: tập nóng cần 10 GB RAM hay 1 TB RAM? Hệ cần chịu 100 QPS hay 100.000 QPS? Ghi 3–4 chữ số lẻ chỉ tạo ảo giác chính xác trong khi bản thân dự báo DAU đã có thể sai lệch &plusmn;50%.</li>
  <li><strong>Đo thật trước khi xin tiền nâng máy:</strong> Mỗi khi bảng ước lượng chạm một "vách đá" (như DB chạm 100 GB hoặc ghi IoT chạm trần <code>fsync</code> lẻ), đội kỹ thuật chạy một phép đo nhỏ trên máy staging thật (y hệt Demo 1 và Demo 3) trước khi trình bảng chi phí xin ngân sách — bước này nối thẳng sang mô hình chi phí ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] "App có 50.000 tài khoản đăng ký, 10.000 DAU, trung bình mỗi người gọi 20 request/ngày. Tính QPS và cho biết 1 server Node.js có gánh nổi không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Tổng lượt/ngày = <code>10.000 &times; 20 = 200.000 req/ngày</code>. Chia <code>86.400 giây</code> được <code>~2,3 req/s</code> trung bình. Nhân hệ số giờ cao điểm <code>&times;5</code> được <code>~12 req/s</code> — một máy chủ Node.js + PostgreSQL gánh rất nhẹ, <em>trừ khi</em> có cú sốc đồng loạt (như mở đăng ký cùng phút) hoặc endpoint cực nặng (băm mật khẩu, tìm kiếm quét toàn bảng).
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bạn tính từ 10.000 DAU thay vì 50.000 tài khoản, và bạn cần hỏi thêm gì trước khi khẳng định 1 máy là đủ?" (Kỳ vọng: tài khoản ngủ yên trên đĩa không tạo QPS; cần hỏi thêm tỉ lệ đọc/ghi, có cú sốc theo giờ không, và endpoint nặng nhất tốn bao nhiêu ms CPU/đĩa.)
    <br><em>Lỗi hay gặp:</em> Lấy 50.000 tài khoản nhân lên, dừng ở 2,3 req/s trung bình, hoặc phán bừa "1 máy chịu được 10.000 QPS" mà không hỏi request làm việc gì.</li>

  <li><strong>[1–2 năm] "Một bảng đặt phòng sinh thêm 1 triệu dòng/ngày, mỗi dòng cộng các cột khoảng 200 byte. Bạn cấp bao nhiêu dung lượng đĩa cho 5 năm?"</strong>
    <br><em>Câu trả lời mẫu:</em> Dữ liệu logic thuần nếu không tăng trưởng là <code>1 triệu &times; 200 B &times; 365 &times; 5 &approx; 365 GB</code>. Nhưng thực tế phải cộng thêm: (1) tăng trưởng kép hằng năm, (2) chỉ mục B-tree + MVCC/bloat + WAL (thường nhân <code>&times;2,5–&times;3</code>, riêng mức đứng yên đã lên <code>~1 TB</code>), và (3) bản sao lưu/replica cộng 30% khoảng trống an toàn để đĩa không bao giờ chạm 100% <code>ENOSPC</code>. Đồng thời nên hỏi xem dữ liệu quá 1 năm có đẩy sang kho lạnh (R2/S3) được không.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao xoá bớt 30% dòng cũ trong PostgreSQL hay SQLite mà dung lượng tệp trên đĩa lại không giảm ngay?" (Kỳ vọng: <code>DELETE</code> chỉ đánh dấu dòng chết/trang trống bên trong tệp để dùng lại — và phải tách rạch ròi hai hệ! Với <strong>SQLite</strong>, không có lệnh <code>VACUUM FULL</code> cũng không có phân vùng dựng sẵn: chính lệnh <code>VACUUM</code> thường dựng lại tệp để trả đĩa về hệ điều hành, như Demo 3 vừa thu tệp từ 14,28 MB về 9,64 MB, hoặc cấu hình <code>PRAGMA auto_vacuum = FULL</code>. Với <strong>PostgreSQL</strong>, <code>VACUUM</code> thường chỉ cắt trả được các trang trống nằm ở đúng phần cuối tệp heap; trên production ưu tiên <code>DROP</code> phân vùng cũ hoặc nén trực tuyến bằng <code>pg_repack</code>, và chỉ nhắc tới <code>VACUUM FULL</code> kèm cảnh báo nó khoá cứng toàn bảng bằng <code>ACCESS EXCLUSIVE</code> làm ngừng cả đọc lẫn ghi, đồng thời cần tới ~2&times; dung lượng đĩa tạm.)
    <br><em>Lỗi hay gặp:</em> Trả lời "365 GB, mua ổ 400 GB là dư" — chắc chắn sập đầy đĩa chỉ sau hơn 1 năm chạy thật — hoặc chạy <code>VACUUM FULL</code> thẳng trên bảng PostgreSQL đang có khách truy cập giờ hành chính.</li>

  <li><strong>[1–2 năm] "Đo trên máy chỉ ghi bền lẻ được 230 dòng/giây xuống đĩa, mà hệ thống cần nhận 2.000 sự kiện cảm biến IoT/giây. Có cần mua 10 máy chủ CSDL không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Không — nút thắt nằm ở việc <strong>gọi <code>fsync</code> cho từng dòng lẻ</strong>, chứ không phải băng thông đĩa cạn. Như Demo 1 đã đo thật, gộp 100 lệnh chèn vào một giao dịch chia đều chi phí xả đĩa và tăng thông lượng gần 100 lần (~96,7 lần) trên cùng một ổ cứng. Đặt hàng đợi đệm trước worker ghi theo lô (hoặc dùng CSDL chuỗi thời gian tối ưu ghi lô) xử lý gọn 2.000 sự kiện/giây trên một nút — đánh đổi vài trăm mili-giây cửa sổ mất dữ liệu nếu worker sập giữa lô để đổi lấy tốc độ ghi gấp trăm lần.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Khi gom 100 bản ghi trong RAM rồi mới commit, bạn đánh đổi rủi ro gì?" (Kỳ vọng: nếu tiến trình chết trước khi commit, tối đa 100 bản ghi chưa ack phải được hàng đợi phát lại hoặc cảm biến gửi lại; hoàn toàn chấp nhận được cho số liệu cảm biến, nhưng không dùng cho giao dịch trừ tiền ngân hàng.)
    <br><em>Lỗi hay gặp:</em> Đòi chia mảnh (shard) sang 10 cụm PostgreSQL ngay lập tức mà không kiểm tra xem gộp lô (batching) có giải quyết tận gốc nút thắt <code>fsync</code> không.</li>

  <li><strong>[3+ năm] "Ước lượng 5 năm hoàn toàn có thể sai lệch gấp 3 lần lên hoặc xuống. Làm sao bạn ra quyết định kiến trúc hôm nay mà vừa không lãng phí tiền, vừa không tự nhốt mình vào ngõ cụt?"</strong>
    <br><em>Câu trả lời mẫu:</em> Tách <strong>quyết định hai chiều (two-way door)</strong> dễ đổi sau này (nâng RAM/CPU, thêm bản sao đọc, chỉnh TTL cache) khỏi <strong>quyết định một chiều (one-way door)</strong> rất đau khi sửa muộn (lưu media trên đĩa VPS thay vì R2/S3, trộn telemetry vô hạn vào bảng giao dịch, thiếu khoá tenant hoặc phân vùng thời gian). Chạy phân tích độ nhạy 3 kịch bản (Lạc quan/Cơ sở/Xấu nhất), mua máy vừa đủ cho 6–12 tháng tới kèm biên an toàn, dựng sẵn ranh giới tách tầng sạch từ ngày đầu, và gắn các bước mở rộng vào Revisit Trigger đo được trên production.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Sau 6 tháng chạy thật, bạn làm gì để biết script ước lượng của mình còn đúng không?" (Kỳ vọng: đối chiếu tốc độ phình đĩa GB/ngày thật, tỉ lệ đỉnh/trung bình thật và kích thước byte/dòng thật qua <code>pg_total_relation_size</code> với giả định trong script rồi cập nhật lại mô hình.)
    <br><em>Lỗi hay gặp:</em> Hoặc mua hạ tầng cho kịch bản xấu nhất Năm 5 ngay từ ngày đầu (đốt sạch tiền và làm chậm đội), hoặc từ chối ước lượng với câu "lên cloud thì cứ bật auto-scale".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tự đo phần cứng máy của bạn:</strong> chép và lưu Demo 1 ở trên thành <code>01-do-phan-cung-thuc.mjs</code> (hoặc chạy <code>node chay/sysd-1-1-uoc-luong/01-do-phan-cung-thuc.mjs</code> nếu bạn đã clone kho mã) trên máy cá nhân — và trên VPS kèm <code>BENCH_DIR=/var/tmp</code> để đo đúng đĩa bền thay vì <code>tmpfs</code> trên RAM. Ghi lại <code>p50</code> và <code>p99</code> của <code>Map.get</code>, <code>gzipSync</code>, <code>1 INSERT durable</code> và <code>batch 100 INSERT</code>. So sánh hệ số tăng tốc khi gộp lô trên máy bạn với con số ~96,7&times; đo trên máy soạn.</li>
    <li><strong>Chạy kiểm chứng hệ số phình đĩa:</strong> lưu và chạy Demo 3 (<code>03-kiem-sai-so-bo-nho-dia.mjs</code>) rồi kiểm tra xem 3 chỉ mục B-tree cùng thao tác <code>UPDATE + DELETE</code> đã làm tệp SQLite phình lên bao nhiêu lần so với 7,17 MB dữ liệu logic ban đầu và 5,67 MB dữ liệu sống sau cập nhật.</li>
    <li><strong>Ước lượng cho chính đề tài dự án cuối khoá của bạn:</strong> lưu và chạy Demo 2 (<code>02-uoc-luong-qps-va-5-nam.mjs</code>) với các biến môi trường khớp bài toán bạn đã chọn ở Mục 0 (tuỳ chỉnh <code>SCENARIO</code>, <code>DAU</code>, <code>MAU_MULT</code>, <code>GROWTH_YOY</code>, <code>PEAK_MULTIPLIER</code>, <code>BURST_USERS</code>, <code>BURST_WINDOW_SEC</code> và <code>DB_OVERHEAD_FACTOR</code>). Ví dụ thử chạy với <code>DAU=40000 MAU_MULT=2.5 GROWTH_YOY=0.35 PEAK_MULTIPLIER=6 BURST_USERS=2000 BURST_WINDOW_SEC=10 DB_OVERHEAD_FACTOR=3.0</code>.</li>
    <li><strong>Viết 1 mốc Revisit Trigger:</strong> từ kết quả Năm 1 và Năm 5 vừa in ra, viết 3 câu chốt: (a) Năm 1 chạy trên cấu hình máy nào là đủ, (b) tầng dữ liệu nào chạm trần đầu tiên, và (c) ngưỡng chỉ số thật nào sẽ kích hoạt bước nâng cấp tiếp theo.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn có đủ bảng output chạy thật của cả ba tệp trên máy mình, kịch bản tuỳ chỉnh in ra đủ bảng tăng trưởng Năm 1–Năm 5 (gồm cả cú sốc 07:00 và media tính theo MAU) cùng bảng độ nhạy 3 kịch bản, và bạn giải thích được vì sao working set DB nóng của đề tài mình vừa (hoặc vượt) một VPS 6 GB RAM.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-envelope estimation (ước lượng nhanh)</span><span class="v">Tính nhẩm quy mô lưu lượng, dung lượng và băng thông theo bậc độ lớn dựa trên giả định rõ ràng và số đo thật.</span></div>
  <div class="kv"><span class="k">DAU (Daily Active Users — người dùng hoạt động/ngày)</span><span class="v">Số người dùng duy nhất tương tác với hệ thống trong một ngày — gốc để tính tải thật, khác với tổng tài khoản đăng ký.</span></div>
  <div class="kv"><span class="k">QPS (Queries Per Second — truy vấn mỗi giây)</span><span class="v">Số request hoặc thao tác CSDL xử lý mỗi giây; luôn tách thành trung bình, giờ cao điểm và cú sốc đột biến.</span></div>
  <div class="kv"><span class="k">Flash spike (cú sốc đột biến)</span><span class="v">Sóng truy cập đồng loạt trong cửa sổ ngắn (ví dụ 07:00 mở đăng ký), gắt hơn nhiều so với đỉnh trung bình cả 1 giờ.</span></div>
  <div class="kv"><span class="k">fsync / fullfsync (ép xả xuống đĩa thật)</span><span class="v">Lời gọi hệ điều hành buộc dữ liệu từ bộ đệm RAM xả hẳn xuống bộ nhớ không bay hơi để không mất khi cúp điện.</span></div>
  <div class="kv"><span class="k">Working set (tập dữ liệu nóng)</span><span class="v">Phần dữ liệu và chỉ mục đang được truy cập thường xuyên cần giữ nằm gọn trong RAM để tránh đọc đĩa chậm.</span></div>
  <div class="kv"><span class="k">Physical overhead factor (hệ số phình vật lý)</span><span class="v">Tỉ lệ giữa dung lượng CSDL thật trên đĩa (chỉ mục, tiêu đề dòng, bloat MVCC, trang trống, WAL) với dung lượng cột logic (thường 2&times;–3&times;+).</span></div>
  <div class="kv"><span class="k">Sensitivity analysis (phân tích độ nhạy)</span><span class="v">Chạy lại bộ ước lượng ở ba mức Lạc quan, Cơ sở và Xấu nhất để biết thiết kế gãy trước ở chỗ nào khi giả định sai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tự đo phần cứng của chính mình thay vì học thuộc bảng độ trễ cũ: Demo 1 đo thật tra RAM <code>298 ns</code> so với ghi bền lẻ xuống đĩa <code>4,35 ms</code> (chậm hơn ~15.000 lần), còn gộp lô 100 lệnh chèn trong 1 giao dịch tăng tốc ~96,7 lần.</li>
  <li>Luôn tính đủ ba mức QPS từ DAU — <strong>Trung bình</strong> (&divide; 86.400), <strong>Giờ cao điểm</strong> (&times;3–&times;8 trên tải người dùng, không nhân IoT đều 24/7) và <strong>Cú sốc đột biến</strong> (cộng thêm lên tải nền + IoT) — và đừng quên nhân <code>&times; 8</code> khi đổi MB/s sang Mbps.</li>
  <li>Cộng kích thước cột ngây thơ luôn hụt đĩa nghiêm trọng: Demo 3 chứng minh trên 50.000 dòng SQLite rằng 3 chỉ mục B-tree cùng bước <code>UPDATE</code> tách trang và <code>DELETE</code> 30% khiến tệp kẹt ở <strong>2,52 lần</strong> dữ liệu sống (<code>14,28 MB</code> so với <code>5,67 MB</code>) cho tới khi chạy <code>VACUUM</code> thường thu về <code>9,64 MB</code> (<code>1,70&times;</code>).</li>
  <li>Dự phóng 5 năm bắt buộc tính tăng trưởng kép (+40%/năm = 10,95&times; Năm 1 chứ không phải 5&times;), hệ số phình DB ~3&times;, các bản sao lưu, và tách thành 3 tầng: DB nóng, Chuỗi thời gian ấm (TTL) và Kho đối tượng lạnh (R2/S3).</li>
  <li>Lưu bộ ước lượng dạng script chạy được trong Git, chạy kiểm tra độ nhạy Lạc quan/Cơ sở/Xấu nhất, và chặn đòn làm cạn đĩa hay khuếch đại truy vấn bằng hạn mức tải lên, giới hạn log và rate limit.</li>
  <li>Bước kế tiếp: đưa các con số QPS và độ trễ vừa tính vào Định luật Little ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a> để tìm chính xác nút thắt đầu tiên (bắt đầu từ pool kết nối PostgreSQL).</li>
</ul>

<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Bảng độ trễ &amp; Luỹ thừa của 2</span><span class="lc-sub">Tài liệu tham khảo kinh điển về bậc độ lớn độ trễ và bảng tính nhẩm luỹ thừa của 2 — hãy đặt cạnh bảng số đo Demo 1 của chính bạn để so sánh.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Lập kế hoạch năng lực &amp; Dự báo tải</span><span class="lc-sub">Cách Google kết hợp dự báo tăng trưởng tự nhiên với số đo production thật, thử tải và biên dự phòng an toàn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Tải đột biến, Retry &amp; Giới hạn tài nguyên</span><span class="lc-sub">Chuỗi bài kỹ thuật sâu giải thích vì sao bão retry, cú sốc tải và dữ liệu không giới hạn đánh sập các phép tính trung bình ngây thơ.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Dung lượng đĩa, MVCC &amp; WAL</span><span class="lc-sub">Nguồn tra cứu chuẩn xác về cấu trúc trang, tiêu đề tuple, chỉ mục B-tree, lưu trữ WAL và hàm đo <code>pg_total_relation_size</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js — perf_hooks, zlib &amp; node:sqlite</span><span class="lc-sub">Tham chiếu chính thức cho <code>performance.now()</code>, nén dữ liệu và <code>DatabaseSync</code> dựng sẵn dùng trong Demo 1 và Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Finding the bottleneck: CPU, memory, disk, network, connections|||1.2 — Tìm nút thắt: CPU, bộ nhớ, đĩa, mạng, kết nối",
      slug: "sysd-1-2-nut-that",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng Định luật Little để tính trần thông lượng và điểm gãy hàng đợi, nhận diện dấu vân tay của 5 loại nút thắt (CPU, bộ nhớ, đĩa, mạng, kết nối) và đo thực tế một endpoint trước khi sửa.",
      content: `
${G01_2}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Bottlenecks &amp; Queuing</span>
<h2>Finding the real bottleneck: Little's Law, connection pools, and measuring an endpoint</h2>
<p class="lead">When a backend suddenly crawls under load, guessing "let's double the VPS CPU" or "let's bump the database connection pool to 100" usually wastes money — and often makes p99 latency worse. This lesson gives you a repeatable method anchored to numbers: Little's Law (<code>L = &lambda; &times; W</code>) to predict the exact saturation cliff, why the PostgreSQL connection pool is almost always your first bottleneck, how to recognize the five resource fingerprints (CPU, memory, disk, network, connections), and how to profile a real endpoint before changing a single line of code.</p>

<p>Picture a busy campus coffee kiosk with <strong>two espresso machines</strong>, ten tables, a huge stockroom of beans, and a wide doorway. Every latte takes 30 seconds to pull, so the kiosk can serve at most <code>4 lattes/minute</code>. If students arrive at 5 per minute, the line stretches out the door — even though eight tables are empty, the stockroom is full, and the cashier is barely breaking a sweat. Hiring three more cashiers or buying bigger tables does nothing because the <strong>bottleneck (nút thắt)</strong> is the two espresso machines. Worse, if you cram six baristas behind the same two machines, they bump elbows and output actually drops. Every backend system obeys the exact same physics: <strong>only one resource limits throughput at a time</strong>, and optimizing anything else buys you almost nothing.</p>

<div class="callout ok"><p><strong>Where we are in Chapter 1:</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> you measured raw hardware ceilings and turned DAU into average, peak, and 07:00 flash-spike QPS. This lesson takes those QPS numbers and answers: <em>which layer breaks first when traffic climbs, and how do we prove it with measurements?</em> Next, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a> turns these sizing choices into monthly USD budgets.</p></div>

<h3>1. Little's Law and the hockey-stick cliff: why 90% utilization is not "just a bit slower" than 50%</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Measuring your API</a>: you already ran <code>autocannon</code> against a single server, avoided the 429 false-fast trap, saw how <code>scryptSync</code> blocks the Node.js event loop, and used Little's Law as a quick two-line sanity check. In this lesson we go much deeper: we use Little's Law as a <strong>system design capacity equation</strong>, simulate the queuing cliff as utilization approaches 100%, compare all five hardware/software bottlenecks side by side, and prove why the database connection pool starves unrelated endpoints long before CPU hits 50%.</p></div>

<p>In 1961, John D. C. Little proved a deceptively simple law that holds for <strong>any stable system in steady state</strong> — whether it is a bank teller queue, a Node.js server, a PostgreSQL connection pool, or a Kafka consumer group — regardless of arrival pattern or scheduling order:</p>

<div class="callout ok"><p><strong>Little's Law:</strong> <code>L = &lambda; &times; W</code><br>
&bull; <strong>L (concurrency / in-flight work):</strong> average number of requests currently inside the system (actively being processed <em>plus</em> waiting in queue).<br>
&bull; <strong>&lambda; (arrival / throughput rate):</strong> average requests entering (and leaving, in steady state) per second (req/s).<br>
&bull; <strong>W (response time / latency):</strong> average total time a request spends inside the system in seconds (<code>W_queue + W_service</code>).</p></div>

<p>Why is this one-line formula the most practical equation in system design? Because you can rearrange it in three ways to catch hidden cliffs before you ever write production code:</p>
<ul>
  <li><strong>Ceiling check (<code>&lambda;_max = C / W_service</code>):</strong> If a layer has <code>C = 10</code> parallel slots (for example, 10 PostgreSQL connections) and each query takes <code>W_service = 25 ms (0.025 s)</code> on average, its <strong>long-run average throughput ceiling</strong> is <code>10 / 0.025 = 400 req/s</code>. Over a finite measurement window, random variance in service times can nudge observed throughput a few requests above or below 400, yet average throughput can never sustainably climb past <code>400 req/s</code> — even if your VPS has 16 idle CPU cores and 64 GB of free RAM.</li>
  <li><strong>Latency explosion near saturation:</strong> Real user traffic never arrives like a metronome; requests cluster in mini-bursts. When average utilization <code>&rho; = &lambda; / &lambda;_max</code> stays below ~70%, mini-bursts drain quickly and <code>W_queue</code> stays near zero. Once <code>&rho;</code> passes ~80–85%, bursts collide before the previous burst finishes, so queues compound non-linearly — forming the famous <strong>hockey-stick curve</strong>.</li>
  <li><strong>Load-test sanity check:</strong> In a closed load test with <code>32</code> concurrent workers, if average response time is <code>6.57 ms</code>, throughput MUST be close to <code>32 / 0.00657 &approx; 4,874 req/s</code>. If your tool reports <code>500 req/s</code>, either the load generator itself is stalled or errors/rate-limits are distorting the run.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Zone 1 · 0–50%</span><span class="lz-t">Idle headroom</span><span class="lz-d"><code>W_queue &approx; 0</code>. Latency equals pure service time. Plenty of buffer for traffic bursts and deploys.</span></div>
  <div class="lz-step"><span class="lz-k">Zone 2 · 50–75%</span><span class="lz-t">Healthy operating band</span><span class="lz-d">Throughput scales linearly with load. Small micro-queues form during bursts and drain within milliseconds.</span></div>
  <div class="lz-step"><span class="lz-k">Zone 3 · 75–85%</span><span class="lz-t">Knee of the curve</span><span class="lz-d">Wait time begins matching service time. Tail latency (p99) visibly bends upward — time to scale or optimize.</span></div>
  <div class="lz-step"><span class="lz-k">Zone 4 · 90–99%</span><span class="lz-t">Queue explosion</span><span class="lz-d">Adding just 5% more traffic multiplies wait time 3&times;–10&times;. In-flight work <code>L</code> shoots up while throughput barely moves.</span></div>
  <div class="lz-step"><span class="lz-k">Zone 5 · &ge; 100%</span><span class="lz-t">Unstable collapse</span><span class="lz-d">Arrival rate exceeds service ceiling. Queue grows without bound until pool/HTTP timeouts fire and retries amplify the outage.</span></div>
</div>

<p>Do not take the curve on faith — run it yourself. The zero-dependency script below (<code>01-dinh-luat-little-va-diem-gay.mjs</code>, runs directly on Node 22+) simulates a <strong>Poisson arrival stream</strong> (meaning users click independently at random moments — just like students walking into a coffee shop, sometimes three in one second, sometimes a brief pause) hitting a 10-slot connection pool whose query times follow an <strong>exponential distribution</strong> with arithmetic mean <code>25 ms</code> (most queries finish quickly while a small tail runs much longer, pulling the median <code>p50</code> down to <code>25 &times; ln 2 &approx; 17.3 ms</code>; long-run ceiling = <code>400 req/s</code>) and a <code>2000 ms</code> pool timeout. Notice that it computes <code>L_tichphan</code> independently by integrating the exact number of in-system requests across the 120-second window, counts <code>ok_rps</code> strictly for requests completing inside <code>[0, 120 s]</code>, and prints the arithmetic mean residence time <code>W_tb</code> right alongside <code>p50</code> so you can verify <code>L = &lambda; &times; W</code> with a calculator:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</span>
<span class="tok-comment">// Discrete-event simulation verifying Little's Law (L = lambda * W),</span>
<span class="tok-comment">// the hockey-stick saturation cliff as utilization approaches 100%,</span>
<span class="tok-comment">// and connection pool starvation when 10% of requests hold a connection too long.</span>
<span class="tok-comment">// Runs on Node 22+ with zero external npm packages.</span>

function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function expSample(rng, mean) {
  const u = Math.max(1e-12, 1 - rng());
  return -Math.log(u) * mean;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function simulatePool({
  arrivalRateRps,
  poolSize,
  durationSec,
  acquireTimeoutMs,
  serviceSampler,
  seed = 20261202,
}) {
  const rng = mulberry32(seed);
  const durationMs = durationSec * 1000;
  const meanInterarrivalMs = 1000 / arrivalRateRps;

  const arrivals = [];
  let t = 0;
  while (true) {
    t += expSample(rng, meanInterarrivalMs);
    if (t &gt;= durationMs) break;
    arrivals.push(t);
  }

  const slotFreeAt = new Float64Array(poolSize);
  const timelineEvents = [];
  const waitTimes = [];
  const totalTimes = [];
  const fastTotalTimes = [];
  let completedInWindow = 0;
  let timedOut = 0;
  let totalBusyMs = 0;
  let departedCount = 0;
  let departedTotalMs = 0;

  for (let i = 0; i &lt; arrivals.length; i++) {
    const arr = arrivals[i];
    let earliestIdx = 0;
    let earliestTime = slotFreeAt[0];
    for (let s = 1; s &lt; poolSize; s++) {
      if (slotFreeAt[s] &lt; earliestTime) {
        earliestTime = slotFreeAt[s];
        earliestIdx = s;
      }
    }

    const start = Math.max(arr, earliestTime);
    const waitMs = start - arr;

    timelineEvents.push({ time: arr, delta: +1 });

    if (waitMs &gt; acquireTimeoutMs) {
      timedOut++;
      const leaveTime = arr + acquireTimeoutMs;
      if (leaveTime &lt;= durationMs) {
        timelineEvents.push({ time: leaveTime, delta: -1 });
        departedCount++;
        departedTotalMs += acquireTimeoutMs;
      }
      continue;
    }

    const { serviceMs, kind } = serviceSampler(rng);
    const end = start + serviceMs;
    slotFreeAt[earliestIdx] = end;

    const totalMs = waitMs + serviceMs;
    const busyOverlap = Math.max(0, Math.min(end, durationMs) - Math.min(start, durationMs));
    totalBusyMs += busyOverlap;

    if (end &lt;= durationMs) {
      timelineEvents.push({ time: end, delta: -1 });
      completedInWindow++;
      departedCount++;
      departedTotalMs += totalMs;
    }
    waitTimes.push(waitMs);
    totalTimes.push(totalMs);
    if (kind === 'fast') fastTotalTimes.push(totalMs);
  }

  <span class="tok-comment">// Independent time-averaged L(t) across [0, durationMs]</span>
  timelineEvents.sort((a, b) =&gt; a.time - b.time || a.delta - b.delta);
  let curInSystem = 0;
  let lastT = 0;
  let areaInWindow = 0;
  for (const ev of timelineEvents) {
    if (ev.time &gt; durationMs) break;
    areaInWindow += curInSystem * (ev.time - lastT);
    curInSystem += ev.delta;
    lastT = ev.time;
  }
  areaInWindow += curInSystem * (durationMs - lastT);
  const L_timeAvg = areaInWindow / durationMs;

  <span class="tok-comment">// Independent Little's Law calculation from departed throughput * mean residence time</span>
  const lambdaOut = departedCount / durationSec;
  const avgDepartedMs = departedCount &gt; 0 ? departedTotalMs / departedCount : 0;
  const L_little = lambdaOut * (avgDepartedMs / 1000);

  waitTimes.sort((a, b) =&gt; a - b);
  totalTimes.sort((a, b) =&gt; a - b);
  fastTotalTimes.sort((a, b) =&gt; a - b);

  const avgWaitMs =
    waitTimes.length &gt; 0
      ? waitTimes.reduce((acc, x) =&gt; acc + x, 0) / waitTimes.length
      : 0;

  return {
    arrivals: arrivals.length,
    completed: completedInWindow,
    timedOut,
    timeoutPct: arrivals.length &gt; 0 ? (timedOut / arrivals.length) * 100 : 0,
    okRps: completedInWindow / durationSec,
    utilizationPct: Math.min(100, (totalBusyMs / (poolSize * durationMs)) * 100),
    avgWaitMs,
    avgTotalMs: avgDepartedMs,
    p50Ms: percentile(totalTimes, 50),
    p99Ms: percentile(totalTimes, 99),
    fastP50Ms: percentile(fastTotalTimes, 50),
    fastP99Ms: percentile(fastTotalTimes, 99),
    L_timeAvg,
    L_little,
    backlogEnd: curInSystem,
  };
}

const POOL_SIZE = Number(process.env.POOL_SIZE ?? 10);
const BASE_SERVICE_MS = Number(process.env.SERVICE_MS ?? 25);
const TIMEOUT_MS = Number(process.env.POOL_TIMEOUT_MS ?? 2000);
const DURATION_SEC = Number(process.env.DURATION_SEC ?? 120);
const maxCapacityRps = POOL_SIZE / (BASE_SERVICE_MS / 1000);

console.log('=== DEMO 1: DINH LUAT LITTLE (L = lambda * W) VA DIEM GAY DUONG CONG ===');
console.log(
  &#96;Cau hinh: poolSize=&#36;{POOL_SIZE} ket noi | service_tb=&#36;{BASE_SERVICE_MS} ms (phan phoi mu) | pool_timeout=&#36;{TIMEOUT_MS} ms | cua so=&#36;{DURATION_SEC}s&#96;,
);
console.log(
  &#96;Tran thong luong ly thuyet (C / W_service) = &#36;{POOL_SIZE} / &#36;{(BASE_SERVICE_MS / 1000).toFixed(3)}s = &#36;{maxCapacityRps.toFixed(0)} req/s&#96;,
);
console.log('');
console.log('--- PHAN A: QUET TOC DO DEN (lambda) DE THAY DIEM GAY ---');
console.log(
  'lambda_in | util%  | ok_rps | wait_tb  |   W_tb   |   p50    |   p99    | timeout% | L_tichphan | L=lam*W',
);
console.log(
  '----------+--------+--------+----------+----------+----------+----------+----------+------------+--------',
);

const rates = [100, 200, 300, 340, 370, 390, 410, 460];
for (const rate of rates) {
  const r = simulatePool({
    arrivalRateRps: rate,
    poolSize: POOL_SIZE,
    durationSec: DURATION_SEC,
    acquireTimeoutMs: TIMEOUT_MS,
    serviceSampler: (rng) =&gt; ({ serviceMs: expSample(rng, BASE_SERVICE_MS), kind: 'fast' }),
    seed: 1000 + rate,
  });
  console.log(
    &#96;&#36;{String(rate).padStart(5)} /s  | &#36;{r.utilizationPct.toFixed(1).padStart(5)}% | &#36;{r.okRps.toFixed(1).padStart(6)} | &#36;{r.avgWaitMs.toFixed(1).padStart(6)}ms | &#36;{r.avgTotalMs.toFixed(1).padStart(6)}ms | &#36;{r.p50Ms.toFixed(1).padStart(6)}ms | &#36;{r.p99Ms.toFixed(1).padStart(6)}ms | &#36;{r.timeoutPct.toFixed(1).padStart(7)}% | &#36;{r.L_timeAvg.toFixed(2).padStart(10)} | &#36;{r.L_little.toFixed(2).padStart(7)}&#96;,
  );
}

console.log('');
console.log('--- PHAN B: HIEU UNG CHET DOI POOL (10% REQUEST GIU KET NOI LAU) ---');
console.log('90% request la GET /api/rooms nhanh (5 ms); 10% la POST cham hoac goi HTTP trong transaction.');
console.log('Tong tai chi 180 req/s (thap hon nhieu tran 400 req/s cua Phan A).');
console.log('');
console.log(
  'Kich ban (slow hold)         | util%  | ok_rps | fast_p50 | fast_p99 | timeout% | L_tichphan',
);
console.log(
  '-----------------------------+--------+--------+----------+----------+----------+-----------',
);

const starvationCases = [
  { label: '100% nhanh (5ms), khong hold', slowShare: 0, slowMs: 5 },
  { label: '10% query cham (120ms)', slowShare: 0.1, slowMs: 120 },
  { label: '10% giu tx goi HTTP (400ms)', slowShare: 0.1, slowMs: 400 },
  { label: '10% giu tx goi HTTP (800ms)', slowShare: 0.1, slowMs: 800 },
];

for (let i = 0; i &lt; starvationCases.length; i++) {
  const c = starvationCases[i];
  const r = simulatePool({
    arrivalRateRps: 180,
    poolSize: POOL_SIZE,
    durationSec: DURATION_SEC,
    acquireTimeoutMs: TIMEOUT_MS,
    serviceSampler: (rng) =&gt; {
      if (rng() &lt; c.slowShare) {
        return { serviceMs: expSample(rng, c.slowMs), kind: 'slow' };
      }
      return { serviceMs: expSample(rng, 5), kind: 'fast' };
    },
    seed: 5000 + i,
  });
  console.log(
    &#96;&#36;{c.label.padEnd(28)} | &#36;{r.utilizationPct.toFixed(1).padStart(5)}% | &#36;{r.okRps.toFixed(1).padStart(6)} | &#36;{r.fastP50Ms.toFixed(1).padStart(6)}ms | &#36;{r.fastP99Ms.toFixed(1).padStart(6)}ms | &#36;{r.timeoutPct.toFixed(1).padStart(7)}% | &#36;{r.L_timeAvg.toFixed(2).padStart(10)}&#96;,
  );
}</code></pre>

<p>Real output of Part A on the authoring machine (macOS arm64, Node v26.8.1 — deterministic for the same seed):</p>
<div class="out">=== DEMO 1: DINH LUAT LITTLE (L = lambda * W) VA DIEM GAY DUONG CONG ===
Cau hinh: poolSize=10 ket noi | service_tb=25 ms (phan phoi mu) | pool_timeout=2000 ms | cua so=120s
Tran thong luong ly thuyet (C / W_service) = 10 / 0.025s = 400 req/s

--- PHAN A: QUET TOC DO DEN (lambda) DE THAY DIEM GAY ---
lambda_in | util%  | ok_rps | wait_tb  |   W_tb   |   p50    |   p99    | timeout% | L_tichphan | L=lam*W
----------+--------+--------+----------+----------+----------+----------+----------+------------+--------
  100 /s  |  25.2% |  100.7 |    0.0ms |   25.0ms |   17.3ms |  115.4ms |     0.0% |       2.52 |    2.52
  200 /s  |  50.5% |  201.1 |    0.2ms |   25.3ms |   17.6ms |  118.9ms |     0.0% |       5.08 |    5.08
  300 /s  |  74.9% |  300.0 |    3.3ms |   28.2ms |   20.8ms |  120.8ms |     0.0% |       8.47 |    8.47
  340 /s  |  84.9% |  338.4 |    7.8ms |   32.9ms |   25.8ms |  128.5ms |     0.0% |      11.13 |   11.13
  370 /s  |  93.3% |  370.8 |   25.6ms |   50.8ms |   41.5ms |  174.8ms |     0.0% |      18.83 |   18.83
  390 /s  |  97.8% |  390.3 |   78.5ms |  103.5ms |   82.4ms |  451.0ms |     0.0% |      40.42 |   40.40
  410 /s  | 100.0% |  395.9 | 1522.2ms | 1549.6ms | 1938.5ms | 2072.1ms |     1.9% |     631.68 |  625.40
  460 /s  | 100.0% |  399.5 | 1847.3ms | 1885.4ms | 2001.5ms | 2100.8ms |    11.9% |     862.09 |  854.32</div>

<p>Read those eight lines slowly — they explain almost every production meltdown you will ever see:</p>
<ol>
  <li><strong>From 100 to 300 req/s (25% &rarr; 75% utilization):</strong> average wait time barely budges (<code>0.0 ms &rarr; 3.3 ms</code>) and <code>p99</code> stays completely flat around <code>115–121 ms</code>. A junior engineer looking at 75% utilization thinks "we still have 25% room left!" Notice also why <code>100 /s</code> has <code>wait_tb = 0.0 ms</code> and <code>W_tb = 25.0 ms</code> while <code>p50 = 17.3 ms</code>: for a right-skewed exponential distribution, half of all queries finish below <code>25 &times; ln 2 &approx; 17.3 ms</code> while a long tail pulls the arithmetic mean up to <code>25.0 ms</code>.</li>
  <li><strong>From 340 to 390 req/s (85% &rarr; 98% utilization) — and why Little's Law demands <code>W_tb</code>, NEVER <code>p50</code>/<code>p99</code>:</strong> adding just <code>15%</code> more traffic makes average wait time jump <strong>10&times;</strong> (<code>7.8 ms &rarr; 78.5 ms</code>), <code>p99</code> triples (<code>128.5 ms &rarr; 451.0 ms</code>), and in-flight work <code>L</code> balloons from <code>11.1</code> to <code>40.4</code> requests — 10 active and ~30 stuck waiting. Check the math at <code>390 /s</code>: <code>L = &lambda; &times; W</code> strictly requires the <strong>arithmetic mean <code>W_tb</code></strong> (<code>390.3 &times; 0.1035 s = 40.40</code>, matching <code>L_tichphan = 40.42</code>). Plugging median <code>p50 = 82.4 ms</code> instead would wrongly give <code>390.3 &times; 0.0824 = 32.16 &ne; 40.40</code>!</li>
  <li><strong>Crossing the 400 req/s long-run ceiling (<code>410 /s</code> and <code>460 /s</code>):</strong> successful throughput slams into the <code>400 req/s</code> wall (<code>395.9 &rarr; 399.5 req/s</code>), median latency <code>p50</code> pins straight against the <code>2000 ms</code> timeout cliff (<code>1938.5–2001.5 ms</code>), and timeouts erupt (<code>1.9% &rarr; 11.9%</code>). Distinguish carefully between two cases: <em>without</em> a timeout, arrival rate above <code>400 req/s</code> causes the queue to grow without bound (truly unstable); <em>with</em> <code>pool_timeout = 2000 ms</code>, wait time is capped at ~2 seconds so the queue stops growing after ~2 seconds and pins <code>L</code> near <code>&lambda; &times; 2 s</code> (around <code>854–862</code> at <code>460 /s</code>, trading unbounded growth for <code>11.9%</code> errors). The tiny remaining gap between <code>L_tichphan</code> (<code>862.09</code>) and <code>L = &lambda; &times; W</code> (<code>854.32</code>) is purely a <strong>window-boundary truncation effect at <code>t = 120 s</code></strong>: <code>L_tichphan</code> includes requests still sitting inside the pool at <code>t = 120 s</code>, whereas <code>L = &lambda; &times; W</code> only averages requests that already departed before <code>t = 120 s</code>.</li>
</ol>

<h3>2. Why the PostgreSQL connection pool is almost always your FIRST bottleneck</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Pools in the app and in front of the app</a>: you already learned the sizing starting formula <code>pool_size &approx; (CPU cores &times; 2) + effective_disks</code>, why <code>12 processes &times; 10 = 120 &gt; max_connections = 100</code> fails, and PgBouncer's three modes (including what <code>transaction</code> mode breaks with Prisma prepared statements). Here we focus on the <strong>system design dynamics</strong>: why a 10-connection pool chokes your API while CPU is idle, how slow transactions trigger pool starvation across unrelated endpoints, and how Node.js/Prisma compares to Spring Boot/HikariCP.</p></div>

<p>Look at a typical single-VPS stack like <code>cuongthai.com</code> (or LabFlow on a 4-core VPS): Node.js + Express + Prisma talking to PostgreSQL on the same box (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL — 14.1 What one connection costs</a> for the per-backend OS process cost). PostgreSQL ships with <code>max_connections = 100</code> by default, and a healthy app pool on a 4-core box is intentionally small — usually around <strong>8–12 connections</strong> — because too many concurrent PostgreSQL backends thrash CPU context switches and lock tables.</p>

<p>Now plug <code>C = 10</code> into Little's Law. That single number <code>10</code> is a hard gate sitting in front of your entire database. If your average query takes <code>5 ms</code>, 10 connections comfortably serve <code>10 / 0.005 = 2,000 req/s</code>. But what happens when <strong>just 10% of traffic</strong> holds a database connection for <code>400 ms</code> or <code>800 ms</code> — for example, a missing index scan, or a developer accidentally calling an external payment/LLM HTTP API <em>inside</em> <code>prisma.$transaction(...)</code>? Look at Part B of Demo 1's real output at a modest total load of only <code>180 req/s</code>:</p>

<div class="out">--- PHAN B: HIEU UNG CHET DOI POOL (10% REQUEST GIU KET NOI LAU) ---
90% request la GET /api/rooms nhanh (5 ms); 10% la POST cham hoac goi HTTP trong transaction.
Tong tai chi 180 req/s (thap hon nhieu tran 400 req/s cua Phan A).

Kich ban (slow hold)         | util%  | ok_rps | fast_p50 | fast_p99 | timeout% | L_tichphan
-----------------------------+--------+--------+----------+----------+----------+-----------
100% nhanh (5ms), khong hold |   9.0% |  181.4 |    3.5ms |   22.7ms |     0.0% |       0.90
10% query cham (120ms)       |  29.3% |  178.5 |    3.5ms |   22.6ms |     0.0% |       2.93
10% giu tx goi HTTP (400ms)  |  79.6% |  178.7 |    8.5ms |  917.6ms |     0.0% |      22.73
10% giu tx goi HTTP (800ms)  |  99.8% |  119.8 | 1921.0ms | 2008.4ms |    30.9% |     339.52</div>

<p>Read the last two rows with care — this is called <strong>connection pool starvation (chết đói pool kết nối)</strong>. Nobody touched <code>GET /api/rooms</code> (it still only needs <code>5 ms</code> of DB work!). Yet when 10% of requests (<code>18 req/s</code>) hold a connection for <code>400 ms</code>, Little's Law tells us those slow requests alone occupy <code>18 &times; 0.4 = 7.2</code> out of 10 pool slots continuously! When the external API slows to <code>800 ms</code>, those 18 slow requests demand <code>18 &times; 0.8 = 14.4</code> slots — more than the entire pool of 10! Result: the 90% healthy <code>GET /api/rooms</code> requests see <code>p50</code> skyrocket from <code>3.5 ms</code> to <code>1921 ms</code>, and <strong>30.9% of all traffic times out</strong> — while both Node.js CPU and PostgreSQL CPU sit almost idle because the connections are just waiting on an external HTTP socket!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">10% POST opens TX</span><span class="lz-d"><code>POST /api/bookings/pay</code> borrows a DB slot and calls an external payment or LLM API inside the transaction.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Slots freeze idle</span><span class="lz-d">PostgreSQL shows <code>idle in transaction</code>. DB CPU is low, yet 8–10 of 10 pool slots are locked up waiting on network.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fast reads pile up</span><span class="lz-d">Healthy 5 ms <code>GET /api/rooms</code> requests cannot acquire a slot and queue in Node.js memory.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pool timeout cascade</span><span class="lz-d"><code>pool_timeout</code> triggers HTTP 503 / Prisma <code>P2024</code> (connection pool timeout error code) across the whole app; client retries double the queue.</span></div>
</div>

<p><strong>Node.js (Prisma) vs Spring Boot (HikariCP + Tomcat):</strong> If you are also practicing Spring Boot for interviews or LabFlow, recognize that the exact same bottleneck wears a Java uniform. Spring Boot's embedded Tomcat defaults to up to <code>200</code> HTTP worker threads, while HikariCP defaults to <code>10</code> database connections (<code>spring.datasource.hikari.maximum-pool-size</code>). When 10 slow <code>@Transactional</code> methods hold all 10 HikariCP connections, up to 190 Tomcat threads block waiting for a connection — until HikariCP throws <code>SQLTransientConnectionException: Connection is not available, request timed out</code> and Tomcat's thread pool fills up too! Both stacks share the exact same fix: <strong>never perform external network I/O inside a database transaction</strong>, and always bound wait times with explicit timeouts:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Prisma (TypeScript) &amp; Spring Boot pattern (not executed here — requires live PostgreSQL)</span>
<span class="tok-comment">// Same pool-starvation physics already measured in Demo 1 Part B and Demo 3.</span>

<span class="tok-comment">// BAD: holds a scarce PostgreSQL pool slot during a 400–800 ms external HTTP call!</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { roomId, studentId, status: 'PENDING' } });
  const res = await fetch('https://payment-gateway.example/charge', { method: 'POST', body });
  const data = await res.json();
  await tx.booking.update({ where: { id: booking.id }, data: { status: 'CONFIRMED', ref: data.id } });
});

<span class="tok-comment">// GOOD: two short DB calls (~3 ms each); pool slot is FREE while external HTTP runs</span>
const booking = await prisma.booking.create({
  data: { roomId, studentId, status: 'PENDING' }, <span class="tok-comment">// DB holds slot ~3 ms, then releases</span>
});
try {
  const res = await fetch('https://payment-gateway.example/charge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': booking.id },
    body,
    signal: AbortSignal.timeout(5_000), <span class="tok-comment">// throws TimeoutError on timeout; always bound external I/O</span>
  });
  if (res.ok) {
    const data = await res.json();
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'CONFIRMED', ref: data.id }, <span class="tok-comment">// DB holds slot ~3 ms, then releases</span>
    });
  } else if (res.status &gt;= 400 &amp;&amp; res.status &lt; 500) {
    <span class="tok-comment">// Explicit 4xx rejection from gateway -&gt; safe to mark FAILED</span>
    await prisma.booking.update({ where: { id: booking.id }, data: { status: 'FAILED' } });
  }
  <span class="tok-comment">// On 5xx: keep PENDING — gateway may still have charged; reconcile via webhook/worker</span>
} catch (err) {
  <span class="tok-comment">// Network error or AbortSignal timeout: DO NOT mark FAILED! Keep PENDING for webhook/reconciliation.</span>
  logger.warn({ bookingId: booking.id, err }, 'payment status uncertain; awaiting reconciliation');
}

<span class="tok-comment">// Prisma DATABASE_URL (only real Prisma URI params; pool_timeout is in SECONDS):</span>
<span class="tok-comment">// postgresql://app:pw@db:5432/labflow?connection_limit=10&amp;pool_timeout=5</span>
<span class="tok-comment">// Set PostgreSQL timeouts on the DB role (Prisma &amp; libpq do NOT accept ?statement_timeout=...):</span>
<span class="tok-comment">//   ALTER ROLE app SET statement_timeout = '3s';</span>
<span class="tok-comment">//   ALTER ROLE app SET idle_in_transaction_session_timeout = '15s';</span>
<span class="tok-comment">// (Direct connections without PgBouncer transaction mode can also pass ?options=-c%20statement_timeout%3D3000.)</span>
<span class="tok-comment">// In Spring Boot: keep @Transactional off methods that call RestClient/WebClient;</span>
<span class="tok-comment">// set spring.datasource.hikari.maximum-pool-size=10 and connection-timeout=5000 (ms).</span></code></pre>

<p><strong>Notice the atomicity trade-off when splitting a payment transaction:</strong> releasing the DB connection before calling the payment gateway protects your pool from starvation, but you no longer have a single all-or-nothing database transaction across the external API. If <code>AbortSignal.timeout(5_000)</code> fires or the network drops <em>after</em> the gateway already charged the card, blindly updating the row to <code>FAILED</code> would lose the customer's money! That is why the <code>GOOD</code> pattern sends <code>Idempotency-Key: booking.id</code>, only marks <code>FAILED</code> on an explicit <code>4xx</code> rejection, and leaves ambiguous timeouts/network errors in <code>PENDING</code> so a webhook or background reconciliation worker settles the final state (we design this full payment state machine and reconciliation loop in <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Pool is timing out, let's raise <code>connection_limit</code> from 10 to 80!"</strong> When your pool saturates because queries are slow (missing index, full table scan), raising <code>connection_limit</code> merely moves the queue from your Node.js app straight into PostgreSQL's CPU scheduler and lock manager. On a 4-core VPS, 80 active backends fighting over 4 cores multiply context switching and page contention, making p99 <strong>worse</strong> — and if you run 2 app containers, <code>2 &times; 80 = 160</code> crashes PostgreSQL's default <code>max_connections = 100</code>. You will see this exact degradation illustrated in Demo 3 (V1 vs V2). Fix query duration <code>W</code> first; only change <code>C</code> when DB CPU and I/O have proven headroom.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>idle_in_transaction_session_timeout</code>.</strong> Even without external HTTP calls, a bug that starts <code>BEGIN</code> and forgets <code>COMMIT/ROLLBACK</code> on an early return or uncaught exception leaks a connection in <code>idle in transaction</code> state — starving the pool, holding its locks and, once it has written data, blocking PostgreSQL <code>VACUUM</code>. Always set <code>idle_in_transaction_session_timeout</code> (e.g., <code>15s</code>) and <code>statement_timeout</code> (e.g., <code>5s</code>) on the application database role so no single bug can freeze the entire database.</p></div>

<h3>3. The five bottleneck map: CPU, memory, disk, network, and connections</h3>

<p>A connection pool is often bottleneck #1, but it is not the only one. When an endpoint is slow, the root cause almost always sits in one of <strong>five bounded resources</strong>. Experienced SREs diagnose them systematically using Brendan Gregg's <strong>USE Method</strong> — checking <strong>U</strong>tilization (how busy), <strong>S</strong>aturation (how long the wait queue is), and <strong>E</strong>rrors for each resource — paired with the <strong>RED Method</strong> (<strong>R</strong>ate, <strong>E</strong>rrors, <strong>D</strong>uration) at the API boundary (for deep Linux internals on USE/RED, see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-5-use-red">OS for Developers — 15.1 USE, RED and the first 60 seconds</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash — 14.2 Performance via the USE method</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Network &amp; Proxy</span><span class="lz-v">NIC bandwidth (Mbps), TCP sockets/ephemeral ports, TLS handshakes, reverse proxy timeouts (nginx, Cloudflare 524 ~100–125 s), over-fetched payloads.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Connection Pools</span><span class="lz-v">PostgreSQL pool slots (<code>connection_limit</code> / HikariCP), Redis connections, HTTP keep-alive sockets to downstream APIs. Fails first even when CPU &lt; 20%.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CPU &amp; Event Loop</span><span class="lz-v">Single-threaded Node.js JS loop (JSON, sync gzip, regex, sorting), libuv threadpool (4 threads), or PostgreSQL CPU scanning unindexed rows.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Memory &amp; GC</span><span class="lz-v">V8 heap / JVM heap growth, Garbage Collection stop-the-world pauses, Linux page cache eviction, container OOM kill (<code>exit 137</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Disk I/O &amp; Space</span><span class="lz-v">Durable <code>fsync</code>/WAL flush ceiling (IOPS), random disk reads when DB working set exceeds RAM, or 100% disk full (<code>ENOSPC</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Resource</th>
      <th>Fingerprint (What metrics scream)</th>
      <th>Classic cause in Node.js / VPS stack</th>
      <th>First fix (cheapest, highest leverage)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>CPU</strong></td>
      <td><code>cpu/1core &approx; 100%</code>, high <code>monitorEventLoopDelay</code> p99, high Linux run-queue (load avg &gt; cores).</td>
      <td>Sync compression (<code>gzipSync</code> lv9), huge <code>JSON.stringify</code>, N+1 loops in JS, unindexed DB seq scan.</td>
      <td>Move heavy sync work off the hot path/event loop, lower gzip level or offload to nginx/Cloudflare, add DB indexes, then scale workers.</td>
    </tr>
    <tr>
      <td><strong>Memory</strong></td>
      <td>Monotonically rising <code>heapUsed</code> / RSS, GC pause spikes, swap thrashing, container killed with <code>exit 137</code>.</td>
      <td>Unbounded in-memory cache (no LRU/TTL), loading 50k rows into JS before paginating, running Docker builds on the production VPS.</td>
      <td>Use SQL <code>LIMIT</code>/cursor pagination, bound every cache (max entries + TTL) or move to Redis, offload builds off VPS, stream large files.</td>
    </tr>
    <tr>
      <td><strong>Disk I/O</strong></td>
      <td>High wall-clock latency while CPU is <strong>low</strong> (high <code>%iowait</code>), <code>iostat</code> queue depth &gt; 1, or <code>no space left on device</code>.</td>
      <td>Unbatched durable writes (1 <code>fsync</code> per row), DB working set spilled out of RAM, unrotated logs/Docker cache filling disk.</td>
      <td>Batch writes in one transaction/queue, add indexes to cut scanned pages, put media on R2/S3, automate log rotation and disk cleanup.</td>
    </tr>
    <tr>
      <td><strong>Network</strong></td>
      <td>App CPU &amp; DB look healthy, yet client TTFB/download is slow; egress approaches NIC Mbps; proxy <code>524</code>/<code>504</code> timeouts.</td>
      <td>Over-fetching <code>SELECT *</code> returning 150 KB JSON when UI needs 1.5 KB, no gzip/Brotli, missing HTTP keep-alive, long sync AI requests.</td>
      <td>Project only needed columns + paginate, enable compression at edge/nginx, reuse TCP connections (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">netdev-4-5</a>), stream or queue long jobs.</td>
    </tr>
    <tr>
      <td><strong>Connections</strong></td>
      <td>Low CPU, flat RAM, fast individual DB queries, yet <code>poolWaitMs</code> dominates p99 and <code>pool_timeout</code> / <code>too many clients</code> fires.</td>
      <td>External HTTP inside DB transaction, slow query holding slot, too many app instances exceeding <code>max_connections</code>.</td>
      <td>Release DB connections before external I/O, index slow queries, cap <code>instances &times; pool &lt; max_connections</code>, add PgBouncer in transaction mode.</td>
    </tr>
  </tbody>
</table>

<p>Let's actually <strong>see</strong> those five fingerprints on real hardware. Demo 2 (<code>02-nam-nut-that-do-that.mjs</code>) runs five isolated workloads inside one Node.js process and measures five signals simultaneously: wall-clock time (<code>wall_ms</code>), real CPU time (<code>process.cpuUsage()</code>), single-core CPU saturation (<code>cpu/1c</code>), event-loop stall (<code>monitorEventLoopDelay</code> p99), and heap retention (<code>+heapMB</code>). Notice that the Disk I/O test writes to <code>BENCH_DIR ?? process.cwd()</code> using async <code>fh.datasync()</code> so it flushes to the real persistent disk via libuv without blocking the JS thread:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/02-nam-nut-that-do-that.mjs</span>
<span class="tok-comment">// Measures all 5 bottleneck classes on the same Node.js process to compare their metric fingerprints.</span>
<span class="tok-comment">// Uses monitorEventLoopDelay, process.cpuUsage, process.memoryUsage, and real fs.promises.datasync.</span>

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

const nextTickTurn = () =&gt; new Promise((resolve) =&gt; setImmediate(resolve));

async function profileWorkload(name, fn) {
  await new Promise((r) =&gt; setTimeout(r, 20));
  const h = monitorEventLoopDelay({ resolution: 5 });
  h.enable();
  const cpu0 = process.cpuUsage();
  const mem0 = process.memoryUsage();
  const t0 = performance.now();

  const detail = await fn();

  const wallMs = performance.now() - t0;
  const cpu = process.cpuUsage(cpu0);
  const mem1 = process.memoryUsage();
  h.disable();

  const cpuTotalMs = (cpu.user + cpu.system) / 1000;
  const cpuPctOf1Core = wallMs &gt; 0 ? (cpuTotalMs / wallMs) * 100 : 0;
  const elP99Ms = h.percentile(99) / 1e6;
  const heapDeltaMb = (mem1.heapUsed - mem0.heapUsed) / (1024 * 1024);

  return { name, wallMs, cpuTotalMs, cpuPctOf1Core, elP99Ms, heapDeltaMb, detail };
}

class AsyncPool {
  constructor(maxSize, timeoutMs = 1500) {
    this.maxSize = maxSize;
    this.timeoutMs = timeoutMs;
    this.inUse = 0;
    this.queue = [];
  }
  acquire() {
    if (this.inUse &lt; this.maxSize) {
      this.inUse++;
      return Promise.resolve({ waitMs: 0 });
    }
    const t0 = performance.now();
    return new Promise((resolve, reject) =&gt; {
      const waiter = { resolve, reject, t0, timer: null };
      waiter.timer = setTimeout(() =&gt; {
        const idx = this.queue.indexOf(waiter);
        if (idx &gt;= 0) this.queue.splice(idx, 1);
        reject(new Error('POOL_TIMEOUT'));
      }, this.timeoutMs);
      this.queue.push(waiter);
    });
  }
  release() {
    if (this.queue.length &gt; 0) {
      const waiter = this.queue.shift();
      clearTimeout(waiter.timer);
      waiter.resolve({ waitMs: performance.now() - waiter.t0 });
    } else {
      this.inUse--;
    }
  }
}

const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-2-five-'));
const walPath = path.join(tmpDir, 'durable-log.bin');

try {
  console.log('=== DEMO 2: DAU VAN TAY CHI SO CUA 5 LOAI NUT THAT (1 LAN CHAY) ===');
  console.log(
    &#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version} | &#36;{os.cpus().length} CPU logical&#96;,
  );
  console.log('');

  const bigRows = Array.from({ length: 700 }, (_, i) =&gt; ({
    id: &#96;bk_&#36;{100000 + i}&#96;,
    roomCode: &#96;LAB-&#36;{['ALPHA', 'BETA', 'GAMMA', 'DELTA'][i % 4]}-&#36;{(i % 20) + 1}&#96;,
    studentId: &#96;SE&#36;{180000 + (i % 5000)}&#96;,
    date: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}&#96;,
    status: i % 5 === 0 ? 'CONFIRMED' : 'PENDING',
    notes: &#96;Lab session detail #&#36;{i} equipment checkout checklist and instructor comments &#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  const bigJsonBuf = Buffer.from(JSON.stringify(bigRows));
  const slimRows = bigRows.slice(0, 20).map((r) =&gt; ({
    id: r.id,
    roomCode: r.roomCode,
    date: r.date,
    status: r.status,
  }));
  const slimJsonBuf = Buffer.from(JSON.stringify(slimRows));
  <span class="tok-comment">// Pre-compute compressed sizes outside profileWorkload so CPU does not pollute the Network row</span>
  const gzBig = zlib.gzipSync(bigJsonBuf, { level: 6 });
  const gzSlim = zlib.gzipSync(slimJsonBuf, { level: 6 });
  const rawMbpsAt200 = (bigJsonBuf.length * 8 * 200) / 1e6;
  const gzBigMbpsAt200 = (gzBig.length * 8 * 200) / 1e6;
  const gzSlimMbpsAt200 = (gzSlim.length * 8 * 200) / 1e6;
  const nicMbps = 100;
  const drainMsPerResp = ((bigJsonBuf.length * 8) / (nicMbps * 1e6)) * 1000;

  <span class="tok-comment">// 1. CPU-bound: sync gzip level 9 blocking the event loop across 15 turns</span>
  const rCpu = await profileWorkload('1. CPU-bound (gzipSync lv9)', async () =&gt; {
    let bytes = 0;
    for (let i = 0; i &lt; 15; i++) {
      for (let k = 0; k &lt; 8; k++) {
        bytes += zlib.gzipSync(bigJsonBuf, { level: 9 }).length;
      }
      await nextTickTurn();
    }
    return &#96;15 handler chan EL, nen &#36;{(bigJsonBuf.length / 1024).toFixed(0)}KB -&gt; &#36;{(bytes / 120 / 1024).toFixed(1)}KB&#96;;
  });

  <span class="tok-comment">// 3. Disk I/O-bound: 60 async durable 4 KB writes + datasync via libuv</span>
  const rDisk = await profileWorkload('3. Disk I/O (60x write+datasync)', async () =&gt; {
    const fh = await fsp.open(walPath, 'w');
    const chunk = Buffer.alloc(4096, 0x41);
    try {
      for (let i = 0; i &lt; 60; i++) {
        await fh.write(chunk, 0, chunk.length, i * 4096);
        await fh.datasync();
      }
    } finally {
      await fh.close();
    }
    return '60 lan xa dia that (bat dong bo qua libuv)';
  });
  rDisk.detail = &#96;60 lan xa dia that (TB &#36;{(rDisk.wallMs / 60).toFixed(2)} ms/lan)&#96;;

  <span class="tok-comment">// 4. Network/Payload-bound: async egress drain wait for 20 over-fetched 137 KB payloads on a 100 Mbps NIC</span>
  const rNet = await profileWorkload('4. Network/Payload (over-fetch)', async () =&gt; {
    for (let i = 0; i &lt; 20; i++) {
      JSON.stringify(slimRows);
      await new Promise((r) =&gt; setTimeout(r, drainMsPerResp));
    }
    return &#96;200 req/s: raw=&#36;{rawMbpsAt200.toFixed(1)}Mbps | gzFull=&#36;{gzBigMbpsAt200.toFixed(1)}Mbps | gzSlim20=&#36;{gzSlimMbpsAt200.toFixed(2)}Mbps&#96;;
  });

  <span class="tok-comment">// 5. Connection pool-bound: 60 concurrent requests sharing 6 slots, 25 ms I/O wait each</span>
  const rPool = await profileWorkload('5. Connection pool (60 req / pool 6)', async () =&gt; {
    const pool = new AsyncPool(6, 2000);
    const waits = [];
    const totals = [];
    await Promise.all(
      Array.from({ length: 60 }, async () =&gt; {
        const tReq = performance.now();
        const { waitMs } = await pool.acquire();
        try {
          await new Promise((res) =&gt; setTimeout(res, 25));
        } finally {
          pool.release();
        }
        waits.push(waitMs);
        totals.push(performance.now() - tReq);
      }),
    );
    waits.sort((a, b) =&gt; a - b);
    totals.sort((a, b) =&gt; a - b);
    return &#96;wait_p99=&#36;{percentile(waits, 99).toFixed(1)}ms | total_p99=&#36;{percentile(totals, 99).toFixed(1)}ms (query chi 25ms)&#96;;
  });

  <span class="tok-comment">// 2. Memory-bound (run last so GC does not perturb other measurements)</span>
  const leakyCache = [];
  const rMem = await profileWorkload('2. Memory-bound (cache vo han)', async () =&gt; {
    for (let i = 0; i &lt; 20; i++) {
      for (let k = 0; k &lt; 20; k++) {
        leakyCache.push(bigRows.map((x) =&gt; ({ ...x, tag: &#96;req-&#36;{i}-&#36;{k}&#96; })));
      }
      await nextTickTurn();
    }
    return &#96;giu &#36;{leakyCache.length} ban sao (~&#36;{leakyCache.length * bigRows.length} object) trong heap&#96;;
  });

  const rows = [rCpu, rMem, rDisk, rNet, rPool];
  console.log(
    'Loai nut that                        | wall_ms | cpu_ms | cpu/1c | EL_p99  | +heapMB | Ghi chu do duoc',
  );
  console.log(
    '-------------------------------------+---------+--------+--------+---------+---------+---------------------------------------------------------',
  );
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.name.padEnd(36)} | &#36;{r.wallMs.toFixed(1).padStart(7)} | &#36;{r.cpuTotalMs.toFixed(1).padStart(6)} | &#36;{r.cpuPctOf1Core.toFixed(0).padStart(5)}% | &#36;{r.elP99Ms.toFixed(1).padStart(5)}ms | &#36;{r.heapDeltaMb.toFixed(1).padStart(7)} | &#36;{r.detail}&#96;,
    );
  }
  console.log('');
  console.log('Cach doc dau van tay:');
  console.log('- CPU-bound:     cpu/1c ~100% + EL_p99 tang vot -&gt; luong chinh dang ban tinh toan.');
  console.log('- Memory-bound:  +heapMB tang manh (khong giam) + GC gay tre EL -&gt; ro ri hoac nap thua RAM.');
  console.log('- Disk I/O:      wall_ms cao nhung cpu/1c thap + EL_p99 thap -&gt; tien trinh dang cho dia xa du lieu.');
  console.log('- Network:       CPU/DB ranh nhung raw payload 200 req/s vuot 100 Mbps NIC -&gt; can giam cot + nen.');
  console.log('- Pool ket noi:  cpu/1c ~0%, +heapMB ~0, query chi 25ms nhung total_p99 &gt;200ms vi cho suat pool.');
  if (leakyCache.length === -1) console.log('unreachable');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — absolute millisecond timings will differ on your laptop or VPS, but the <em>fingerprints</em> stay identical):</p>
<div class="out">=== DEMO 2: DAU VAN TAY CHI SO CUA 5 LOAI NUT THAT (1 LAN CHAY) ===
Moi truong: darwin arm64 | Node v26.8.1 | 10 CPU logical

Loai nut that                        | wall_ms | cpu_ms | cpu/1c | EL_p99  | +heapMB | Ghi chu do duoc
-------------------------------------+---------+--------+--------+---------+---------+---------------------------------------------------------
1. CPU-bound (gzipSync lv9)          |   287.7 |  283.5 |    99% |  21.7ms |     0.5 | 15 handler chan EL, nen 137KB -&gt; 11.4KB
2. Memory-bound (cache vo han)       |    42.6 |  109.4 |   257% |   6.6ms |    38.4 | giu 400 ban sao (~280000 object) trong heap
3. Disk I/O (60x write+datasync)     |   328.4 |   20.1 |     6% |   6.4ms |     0.3 | 60 lan xa dia that (TB 5.47 ms/lan)
4. Network/Payload (over-fetch)      |   233.3 |    2.7 |     1% |   6.4ms |     0.1 | 200 req/s: raw=225.1Mbps | gzFull=19.7Mbps | gzSlim20=0.49Mbps
5. Connection pool (60 req / pool 6) |   257.4 |    2.6 |     1% |   6.4ms |     0.2 | wait_p99=231.7ms | total_p99=257.0ms (query chi 25ms)

Cach doc dau van tay:
- CPU-bound:     cpu/1c ~100% + EL_p99 tang vot -&gt; luong chinh dang ban tinh toan.
- Memory-bound:  +heapMB tang manh (khong giam) + GC gay tre EL -&gt; ro ri hoac nap thua RAM.
- Disk I/O:      wall_ms cao nhung cpu/1c thap + EL_p99 thap -&gt; tien trinh dang cho dia xa du lieu.
- Network:       CPU/DB ranh nhung raw payload 200 req/s vuot 100 Mbps NIC -&gt; can giam cot + nen.
- Pool ket noi:  cpu/1c ~0%, +heapMB ~0, query chi 25ms nhung total_p99 &gt;200ms vi cho suat pool.</div>

<p>Compare rows 1, 3, 4, and 5 — that contrast alone will save you hours during your first on-call or OJT shift. All four took roughly <code>233–328 ms</code> of wall-clock time, so from the outside a user just says "the API feels slow." Yet inside the machine they look completely different: <strong>CPU-bound</strong> burned <code>99%</code> of a core and stalled the event loop by <code>21.7 ms</code>; <strong>Disk I/O</strong> used only <code>6%</code> CPU while sleeping <code>5.47 ms</code> per <code>datasync</code>; <strong>Network/Payload</strong> (simulating async 100 Mbps NIC egress drain while pre-computing real compressed payload sizes) used only <code>1%</code> CPU and <code>0.1 MB</code> heap, yet <code>200 req/s</code> of raw 137 KB JSON demands <code>225.1 Mbps</code> — saturating a 100 Mbps port — whereas projecting 20 slim rows + gzip drops it <strong>460&times;</strong> to <code>0.49 Mbps</code>; and <strong>Connection pool</strong> used just <code>1%</code> CPU and <code>0.2 MB</code> heap while <code>231.7 ms</code> out of <code>257.0 ms</code> went purely into waiting for one of 6 slots! Meanwhile, look at row 2: V8's concurrent garbage collector even spun up background helper threads (<code>257%</code> CPU across cores) while <code>+38.4 MB</code> stayed pinned in the heap.</p>

<div class="note-ct"><p><strong>Real bottlenecks hit on <code>cuongthai.com</code> (single 6 GB RAM VPS):</strong> these five categories are not abstract theory — this exact site ran into four of them in production:<br>
&bull; <strong>Memory (<code>exit 137</code>):</strong> building Docker images directly on the 6 GB VPS triggered Linux's OOM killer during parallel builds (for the exact cgroup/OOM mechanics, see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS for Developers — 8.4 The exit 137 incident</a>). Fix: build images on the 12-core / 31 GB home machine; the VPS only pulls and swaps containers.<br>
&bull; <strong>Disk (18/08/2026):</strong> a deploy crashed mid-flight with <code>no space left on device</code> (VPS disk dropped to 1.8 GB during a Next.js build, after Docker build cache had previously swelled to 7.6 GB on the same disk hosting PostgreSQL). Fix: off-VPS builds + automated weekly disk-cleanup cron.<br>
&bull; <strong>Network / Proxy timeout:</strong> Cloudflare cuts HTTP requests exceeding roughly <code>100–125 seconds</code> with error <code>524</code>, so long AI generation jobs cannot hold an open HTTP request — they must stream or run asynchronously.<br>
&bull; <strong>Contention misdiagnosis:</strong> an <code>Upstream stream ended without a terminal response event</code> error was nearly logged as a "broken AI model," until re-checking revealed another benchmark running simultaneously on the same gateway. When measured quietly, the model passed cleanly.</p></div>

<p>Large companies hit the exact same five walls at bigger scale: when <strong>HealthCare.gov</strong> launched on October 1, 2013, unmeasured bottlenecks across sessions, backend dependencies, and database capacity collided at once and left the site nearly unusable; during <strong>Ticketmaster's</strong> Taylor Swift tour presale on November 15, 2022, burst demand overwhelmed queuing and inventory paths; and according to <strong>Discord's</strong> official engineering blog (2017 &rarr; 2023), a major driver behind migrating trillions of messages from Cassandra (JVM) to ScyllaDB (C++) was <strong>memory/Garbage Collection pauses</strong> and hot-partition contention creating unpredictable latency spikes.</p>

<p>When you SSH into a live Linux VPS + PostgreSQL server to check all five resources in 60 seconds, run this checklist (illustrative commands — not executed in this lesson because the authoring environment is macOS without a live Linux VPS/PostgreSQL; the equivalent resource signatures were measured in Demo 2 and Demo 3):</p>

<pre><code class="language-bash"><span class="tok-comment"># Linux VPS 60-second USE checklist (run on your real Linux VPS, not in this sandbox)</span>
vmstat 1 5              <span class="tok-comment"># r (CPU run queue), us/sy/wa (CPU vs disk I/O wait), si/so (swap thrashing)</span>
free -h                 <span class="tok-comment"># available RAM and Linux page cache headroom</span>
iostat -xz 1 5          <span class="tok-comment"># await (disk ms), aqu-sz (disk queue), %util</span>
df -h &amp;&amp; df -i          <span class="tok-comment"># disk space &amp; inode exhaustion before ENOSPC hits PostgreSQL</span>
ss -s                   <span class="tok-comment"># TCP socket counts (ESTABLISHED, TIME-WAIT)</span>

<span class="tok-comment"># PostgreSQL: strip Prisma query params (?connection_limit=... / ?schema=...) or use &#36;DIRECT_URL</span>
<span class="tok-comment"># because psql/libpq rejects Prisma-only query parameters with &quot;invalid URI query parameter&quot;</span>
psql &quot;&#36;{DATABASE_URL%%&#92;?*}&quot; -c &quot;
  SELECT state, wait_event_type, wait_event, count(*)
  FROM pg_stat_activity
  GROUP BY 1, 2, 3
  ORDER BY 4 DESC;
&quot;
<span class="tok-comment"># PostgreSQL: inspect the real execution plan and buffer reads of a slow query</span>
psql &quot;&#36;{DATABASE_URL%%&#92;?*}&quot; -c &quot;
  EXPLAIN (ANALYZE, BUFFERS)
  SELECT id, slot_hour, student_code, status
  FROM bookings WHERE room_id = 'LAB-1' AND slot_date = '2026-12-01'
  ORDER BY slot_hour ASC LIMIT 20;
&quot;</code></pre>

<h3>4. Measuring a real endpoint end to end: find the bottleneck, fix ONLY that, then watch the next one appear</h3>

<p>Never optimize from intuition. Follow the five-step <strong>Bottleneck Hunt Loop</strong> every single time — whether you are debugging a slow SWP391 project route or an OJT ticket at FPT Software (for deep Node.js flame-graph profiling of a single route, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-2-nut-that-that-su">Node.js — 16.2 Where the time really goes</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Record a repeatable baseline</div><div class="lz-nsub">Measure <code>req/s</code>, <code>p50</code>, <code>p99</code>, error rate, and payload size under a fixed concurrency and dataset size — never trust a single manual curl.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Split total latency into stages</div><div class="lz-nsub">Instrument <code>poolWaitMs</code>, <code>dbQueryMs</code>, and <code>serializeMs</code> separately. If you only measure total duration, you are flying blind.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pinpoint the ONE dominant stage</div><div class="lz-nsub">If <code>poolWaitMs</code> is 90% of latency, check <em>why</em> slots stay occupied (slow SQL or external I/O) before touching <code>pool_size</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Change ONE thing and re-measure</div><div class="lz-nsub">Apply one fix (e.g., composite index + <code>LIMIT 20</code>), re-run the exact same benchmark, and verify both throughput and p99 improved.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Stop once SLO + headroom are met</div><div class="lz-nsub">Fixing bottleneck #1 always exposes bottleneck #2. Stop optimizing when your p99 and capacity clear your SLO with 2&times;–3&times; headroom.</div></div></div>
</div>

<p>Let's run that exact five-step loop on a real LabFlow endpoint — <code>GET /api/bookings/search?roomId=...&amp;date=...</code> — backed by a real <strong>40,000-row SQLite database</strong> (<code>node:sqlite</code>, no npm packages required; works out of the box on Node 22.13+ / 23.4+; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>) and an async connection pool. Because SQLite runs synchronously in-process rather than spawning separate PostgreSQL OS backends, Demo 3 combines real SQLite queries with an explicit 4-core backend-contention delay model (<code>contentionFactor</code>) when active connections exceed 4 cores, and times the full DB step with <code>performance.now()</code> plus <code>monitorEventLoopDelay</code> so no hidden event-loop wait disappears. We test four versions on the exact same machine and dataset:</p>
<ul>
  <li><strong>V1 (Baseline):</strong> no index on <code>(room_id, slot_date)</code>, fetches all matching rows with a bulky <code>notes</code> column, holds the pool slot while serializing JSON, <code>pool = 8</code>.</li>
  <li><strong>V2 (The naive guess):</strong> leaves the slow SQL untouched and blindly raises <code>pool = 32</code> (combining real SQLite full scans with the simulated 4-core contention factor).</li>
  <li><strong>V3 (Targeted fix):</strong> keeps <code>pool = 8</code>, adds a composite index <code>(room_id, slot_date, slot_hour)</code>, projects only 4 UI columns with <code>LIMIT 20</code>, and releases the pool slot <em>before</em> <code>JSON.stringify</code>.</li>
  <li><strong>V4 (Bottleneck #2 appears):</strong> keeps the fast indexed DB from V3, then someone attaches a 75 KB recommendation block compressed with synchronous <code>gzipSync({ level: 9 })</code> on the main thread!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/03-do-endpoint-that-va-sua.mjs</span>
<span class="tok-comment">// Profiles GET /api/bookings/search on 40,000 real SQLite rows across 4 versions (V1 -&gt; V4),</span>
<span class="tok-comment">// timing poolWaitMs, full dbQueryMs (with performance.now), serializeMs, and el_p99.</span>
<span class="tok-comment">// Node 22.13+ / 23.4+ (Node 22.5-22.12: add --experimental-sqlite).</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function avg(arr) {
  return arr.length ? arr.reduce((s, x) =&gt; s + x, 0) / arr.length : 0;
}

class ConnectionPool {
  constructor(size, timeoutMs) {
    this.size = size;
    this.timeoutMs = timeoutMs;
    this.inUse = 0;
    this.waiters = [];
  }
  acquire() {
    if (this.inUse &lt; this.size) {
      this.inUse++;
      return Promise.resolve({ waitMs: 0 });
    }
    const t0 = performance.now();
    return new Promise((resolve, reject) =&gt; {
      const w = { resolve, reject, t0, timer: null };
      w.timer = setTimeout(() =&gt; {
        const i = this.waiters.indexOf(w);
        if (i &gt;= 0) this.waiters.splice(i, 1);
        reject(new Error('503_POOL_TIMEOUT'));
      }, this.timeoutMs);
      this.waiters.push(w);
    });
  }
  release() {
    if (this.waiters.length &gt; 0) {
      const w = this.waiters.shift();
      clearTimeout(w.timer);
      w.resolve({ waitMs: performance.now() - w.t0 });
    } else {
      this.inUse--;
    }
  }
}

function runDbStep(stmt, params, activeConnections, effectiveCores) {
  const t0 = performance.now();
  const rows = stmt.all(...params);
  const realQueryMs = performance.now() - t0;
  <span class="tok-comment">// Simulate 1 ms local DB RTT + PostgreSQL backend CPU/lock contention when active connections &gt; cores</span>
  const contentionFactor =
    activeConnections &gt; effectiveCores
      ? 1 + (activeConnections - effectiveCores) * 0.14
      : 1;
  const extraWaitMs = 1.0 + realQueryMs * (contentionFactor - 1);
  return { rows, realQueryMs, extraWaitMs };
}

async function runLoadDriver({
  label,
  concurrency,
  totalRequests,
  poolSize,
  poolTimeoutMs,
  effectiveCores,
  handler,
}) {
  const pool = new ConnectionPool(poolSize, poolTimeoutMs);
  const metrics = { poolWait: [], dbQuery: [], serialize: [], total: [], bytes: 0, ok: 0, err503: 0 };
  let issued = 0;
  const elHist = monitorEventLoopDelay({ resolution: 5 });
  elHist.enable();
  const tStart = performance.now();

  async function worker() {
    while (true) {
      const reqId = issued++;
      if (reqId &gt;= totalRequests) break;
      const roomId = &#96;LAB-&#36;{(reqId % 25) + 1}&#96;;
      const slotDate = &#96;2026-12-&#36;{String((reqId % 20) + 1).padStart(2, '0')}&#96;;
      const tReq = performance.now();
      try {
        const res = await handler({ roomId, slotDate, pool, effectiveCores });
        metrics.ok++;
        metrics.poolWait.push(res.poolWaitMs);
        metrics.dbQuery.push(res.dbQueryMs);
        metrics.serialize.push(res.serializeMs);
        metrics.total.push(performance.now() - tReq);
        metrics.bytes += res.payloadBytes;
      } catch (e) {
        if (e.message === '503_POOL_TIMEOUT') metrics.err503++;
        else throw e;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  const elapsedSec = (performance.now() - tStart) / 1000;
  elHist.disable();
  const elP99 = elHist.percentile(99) / 1e6;
  for (const k of ['poolWait', 'dbQuery', 'serialize', 'total']) metrics[k].sort((a, b) =&gt; a - b);

  return {
    label,
    ok: metrics.ok,
    err503: metrics.err503,
    rps: metrics.ok / elapsedSec,
    avgWait: avg(metrics.poolWait),
    avgDb: avg(metrics.dbQuery),
    avgSer: avg(metrics.serialize),
    elP99,
    avgTotal: avg(metrics.total),
    p50: percentile(metrics.total, 50),
    p99: percentile(metrics.total, 99),
    avgKb: metrics.ok ? metrics.bytes / metrics.ok / 1024 : 0,
  };
}

const ROW_COUNT = Number(process.env.ROW_COUNT ?? 40_000);
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 32);
const TOTAL_REQS = Number(process.env.TOTAL_REQS ?? 240);
const POOL_TIMEOUT = Number(process.env.POOL_TIMEOUT_MS ?? 400);
const EFFECTIVE_CORES = Number(process.env.EFFECTIVE_CORES ?? 4);

const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-2-endpoint-'));
const dbPath = path.join(tmpDir, 'labflow.sqlite');

try {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
  db.exec(&#96;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id TEXT NOT NULL,
      slot_date TEXT NOT NULL,
      slot_hour INTEGER NOT NULL,
      student_code TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT NOT NULL
    );
  &#96;);

  const insert = db.prepare(
    'INSERT INTO bookings (room_id, slot_date, slot_hour, student_code, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const longPad = 'equipment-checklist-oscilloscope-esp32-lab-safety-approved-'.repeat(4);

  db.exec('BEGIN');
  for (let i = 0; i &lt; ROW_COUNT; i++) {
    const roomId = &#96;LAB-&#36;{(i % 25) + 1}&#96;;
    const slotDate = &#96;2026-12-&#36;{String((i % 20) + 1).padStart(2, '0')}&#96;;
    const slotHour = 7 + (i % 10);
    const student = &#96;SE&#36;{180000 + (i % 6000)}&#96;;
    const status = i % 6 === 0 ? 'CANCELLED' : 'CONFIRMED';
    insert.run(roomId, slotDate, slotHour, student, status, &#96;&#36;{longPad}row-&#36;{i}&#96;);
  }
  db.exec('COMMIT');

  const stmtFullScan = db.prepare(
    'SELECT id, room_id, slot_date, slot_hour, student_code, status, notes FROM bookings WHERE room_id = ? AND slot_date = ? ORDER BY slot_hour ASC',
  );

  async function handlerSlow({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    try {
      const tDb = performance.now();
      const { rows, extraWaitMs } = runDbStep(
        stmtFullScan,
        [roomId, slotDate],
        pool.inUse,
        effectiveCores,
      );
      await new Promise((r) =&gt; setTimeout(r, extraWaitMs));
      const dbQueryMs = performance.now() - tDb;
      const tSer = performance.now();
      const body = JSON.stringify({ roomId, slotDate, total: rows.length, items: rows });
      const serializeMs = performance.now() - tSer;
      return {
        poolWaitMs: waitMs,
        dbQueryMs,
        serializeMs,
        payloadBytes: Buffer.byteLength(body),
      };
    } finally {
      pool.release();
    }
  }

  console.log('=== DEMO 3: DO ENDPOINT GET /api/bookings/search TRUOC VA SAU KHI SUA ===');
  console.log(
    &#96;Du lieu: &#36;{ROW_COUNT.toLocaleString('en-US')} dong SQLite | dong thoi=&#36;{CONCURRENCY} | tong=&#36;{TOTAL_REQS} req | pool_timeout=&#36;{POOL_TIMEOUT}ms | gia lap VPS &#36;{EFFECTIVE_CORES} nhan&#96;,
  );
  console.log(&#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version}&#96;);
  console.log('');

  const rV1 = await runLoadDriver({
    label: 'V1: Khong index, SELECT *, pool=8',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerSlow,
  });

  const rV2 = await runLoadDriver({
    label: 'V2: Doan mo tang pool=32 (chua sua SQL)',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 32,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerSlow,
  });

  db.exec('CREATE INDEX idx_bookings_room_date_hour ON bookings (room_id, slot_date, slot_hour);');

  const stmtIndexedSlim = db.prepare(
    'SELECT id, slot_hour, student_code, status FROM bookings WHERE room_id = ? AND slot_date = ? ORDER BY slot_hour ASC LIMIT 20',
  );

  async function handlerFixed({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    let rows;
    let dbQueryMs;
    try {
      const tDb = performance.now();
      const step = runDbStep(stmtIndexedSlim, [roomId, slotDate], pool.inUse, effectiveCores);
      await new Promise((r) =&gt; setTimeout(r, step.extraWaitMs));
      rows = step.rows;
      dbQueryMs = performance.now() - tDb;
    } finally {
      pool.release();
    }
    const tSer = performance.now();
    const body = JSON.stringify({ roomId, slotDate, items: rows });
    const serializeMs = performance.now() - tSer;
    return {
      poolWaitMs: waitMs,
      dbQueryMs,
      serializeMs,
      payloadBytes: Buffer.byteLength(body),
    };
  }

  const rV3 = await runLoadDriver({
    label: 'V3: Index ghep + LIMIT 20 + pool=8',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerFixed,
  });

  const extraReport = Array.from({ length: 700 }, (_, i) =&gt; ({
    slot: i,
    room: &#96;LAB-&#36;{(i % 25) + 1}&#96;,
    hint: &#96;recommendation-schedule-conflict-analysis-&#36;{i}-&#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  async function handlerNextBottleneck({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    let rows;
    let dbQueryMs;
    try {
      const tDb = performance.now();
      const step = runDbStep(stmtIndexedSlim, [roomId, slotDate], pool.inUse, effectiveCores);
      await new Promise((r) =&gt; setTimeout(r, step.extraWaitMs));
      rows = step.rows;
      dbQueryMs = performance.now() - tDb;
    } finally {
      pool.release();
    }
    const tSer = performance.now();
    const raw = JSON.stringify({ roomId, slotDate, items: rows, extra: extraReport });
    const gz = zlib.gzipSync(Buffer.from(raw), { level: 9 });
    const serializeMs = performance.now() - tSer;
    return {
      poolWaitMs: waitMs,
      dbQueryMs,
      serializeMs,
      payloadBytes: gz.length,
    };
  }

  const rV4 = await runLoadDriver({
    label: 'V4: DB nhanh + nen gzipSync lv9 (75KB)',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerNextBottleneck,
  });

  const all = [rV1, rV2, rV3, rV4];
  console.log(
    'Phien ban                               |  ok/503 | req/s  | wait_tb |  db_tb  | ser_tb | el_p99  |   p50   |   p99   | payload',
  );
  console.log(
    '----------------------------------------+---------+--------+---------+---------+--------+---------+---------+---------+--------',
  );
  for (const r of all) {
    console.log(
      &#96;&#36;{r.label.padEnd(39)} | &#36;{String(r.ok).padStart(3)}/&#36;{String(r.err503).padEnd(3)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{r.avgWait.toFixed(1).padStart(5)}ms | &#36;{r.avgDb.toFixed(1).padStart(5)}ms | &#36;{r.avgSer.toFixed(2).padStart(4)}ms | &#36;{r.elP99.toFixed(1).padStart(5)}ms | &#36;{r.p50.toFixed(1).padStart(5)}ms | &#36;{r.p99.toFixed(1).padStart(5)}ms | &#36;{r.avgKb.toFixed(1).padStart(5)}KB&#96;,
    );
  }
  console.log('');
  console.log('Kiem chung Dinh luat Little tren V3 (mo hinh dong, c = ' + CONCURRENCY + '):');
  const expectedRpsV3 = CONCURRENCY / (rV3.avgTotal / 1000);
  console.log(&#96;- Thoi gian tron ven trung binh W_total = &#36;{rV3.avgTotal.toFixed(2)} ms&#96;);
  console.log(
    &#96;- Thong luong uoc tinh theo Little (c / W_total) = &#36;{expectedRpsV3.toFixed(1)} req/s vs do duoc = &#36;{rV3.rps.toFixed(1)} req/s&#96;,
  );
  console.log(
    &#96;- He so tang toc V1 -&gt; V3: &#36;{(rV3.rps / Math.max(0.1, rV1.rps)).toFixed(1)}x req/s, payload giam tu &#36;{rV1.avgKb.toFixed(1)}KB -&gt; &#36;{rV3.avgKb.toFixed(1)}KB&#96;,
  );
  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — your machine will give different raw req/s, while the relative jumps across V1 &rarr; V4 hold):</p>
<div class="out">=== DEMO 3: DO ENDPOINT GET /api/bookings/search TRUOC VA SAU KHI SUA ===
Du lieu: 40,000 dong SQLite | dong thoi=32 | tong=240 req | pool_timeout=400ms | gia lap VPS 4 nhan
Moi truong: darwin arm64 | Node v26.8.1

Phien ban                               |  ok/503 | req/s  | wait_tb |  db_tb  | ser_tb | el_p99  |   p50   |   p99   | payload
----------------------------------------+---------+--------+---------+---------+--------+---------+---------+---------+--------
V1: Khong index, SELECT *, pool=8       | 240/0   |  176.2 | 123.2ms |  44.5ms | 0.28ms |  71.6ms | 175.6ms | 229.6ms | 146.1KB
V2: Doan mo tang pool=32 (chua sua SQL) | 240/0   |  181.8 |   0.0ms | 161.6ms | 0.28ms | 162.1ms | 176.8ms | 339.9ms | 146.1KB
V3: Index ghep + LIMIT 20 + pool=8      | 240/0   | 4542.3 |   4.8ms |   1.7ms | 0.01ms |   7.2ms |   6.5ms |  10.1ms |   1.5KB
V4: DB nhanh + nen gzipSync lv9 (75KB)  | 240/0   |  827.7 |  25.6ms |   8.4ms | 1.15ms |  10.7ms |  38.0ms |  42.0ms |   7.8KB

Kiem chung Dinh luat Little tren V3 (mo hinh dong, c = 32):
- Thoi gian tron ven trung binh W_total = 6.57 ms
- Thong luong uoc tinh theo Little (c / W_total) = 4873.5 req/s vs do duoc = 4542.3 req/s
- He so tang toc V1 -&gt; V3: 25.8x req/s, payload giam tu 146.1KB -&gt; 1.5KB</div>

<p>Four lessons jump right off that output table:</p>
<ol>
  <li><strong>V1 &rarr; V2 illustrates why blind pool expansion backfires:</strong> raising <code>pool_size</code> from 8 to 32 erased <code>wait_tb</code> (<code>123.2 ms &rarr; 0.0 ms</code>), which looks great if you only graph pool wait! Yet throughput barely moved (<code>176.2 &rarr; 181.8 req/s</code>), wall-clock <code>db_tb</code> jumped 3.6&times; (<code>44.5 &rarr; 161.6 ms</code> — now adding up cleanly with <code>wait_tb + ser_tb</code> to match <code>p50 = 176.8 ms</code>), and <strong><code>p99</code> got 48% worse</strong> (<code>229.6 &rarr; 339.9 ms</code>). Be transparent about how Demo 3 works: V2 combines real synchronous SQLite full scans with the simulated 4-core contention factor (<code>contentionFactor</code>) rather than spawning 32 PostgreSQL OS processes, modeling the exact degradation you see on a real 4-core PostgreSQL server when active backends outnumber CPUs.</li>
  <li><strong>V1 &rarr; V3 proves fixing the real root cause multiplies capacity without buying hardware:</strong> keeping the tiny <code>pool = 8</code>, one composite index + <code>LIMIT 20</code> + column projection jumped throughput <strong>25.8&times;</strong> (<code>176.2 &rarr; 4,542.3 req/s</code>), cut <code>p99</code> <strong>22.7&times;</strong> (<code>229.6 &rarr; 10.1 ms</code>), and shrank wire payload <strong>97&times;</strong> (<code>146.1 KB &rarr; 1.5 KB</code>).</li>
  <li><strong>V3 &rarr; V4 exposes bottleneck #2 — and shows how a CPU stall disguises itself as high <code>wait_tb</code>:</strong> once SQL is fast, adding synchronous <code>gzipSync</code> level 9 on a 75 KB recommendation block (<code>ser_tb</code> jumps 115&times; from <code>0.01 ms</code> to <code>1.15 ms</code> on the main thread) slices throughput <strong>5.5&times;</strong> down to <code>827.7 req/s</code> and pushes <code>p99</code> up to <code>42.0 ms</code>. Look closely at <code>wait_tb</code> in V4: it shoots from <code>4.8 ms</code> to <code>25.6 ms</code> (22&times; larger than <code>ser_tb = 1.15 ms</code>!) and <code>db_tb</code> rises from <code>1.7 ms</code> to <code>8.4 ms</code> even though the SQL query did not change at all! Why? Because synchronous <code>gzipSync</code> blocks Node.js's single event loop (<code>el_p99</code> rises <code>7.2 &rarr; 10.7 ms</code>), which delays the timers finishing the DB step and delays <code>pool.release()</code>. If you applied Step 3 blindly and only stared at <code>wait_tb</code> without cross-checking <code>ser_tb</code>, <code>el_p99</code>, and <code>cpu/1c</code> (Section 3), you would misdiagnose a Node.js CPU bottleneck as a database pool problem!</li>
  <li><strong>Little's Law closes the loop:</strong> on V3 with <code>32</code> closed workers and <code>W_total = 6.57 ms</code>, <code>32 / 0.00657 = 4,873.5 req/s</code> — closely matching the measured <code>4,542.3 req/s</code> (the small gap comes from the start/drain tail across 240 total requests).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring with a closed-loop generator and believing the p99 (coordinated omission), or running overlapping benchmarks.</strong> A closed-loop driver like Demo 3 waits for one response before sending the next request from each worker. When the server pauses for 500 ms, the closed driver politely pauses too — hiding the pile-up of real users who keep clicking! In real production load tests, use an <strong>open-model arrival-rate scenario</strong> (such as <code>constant-arrival-rate</code> in Grafana k6; you will practice full load-testing methodology in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), and always verify that no cron job, backup, or second benchmark is running on the same box during your test (remember the <code>cuongthai.com</code> AI gateway lesson above).</p></div>

<h3>5. What if…? And how attackers target your cheapest bottleneck</h3>

<p><strong>What if traffic spikes 5&times; for 30 seconds at 07:00?</strong> If you run at 75% utilization on normal days, a 5&times; burst pushes you past 100%, queues grow unboundedly, and client retries turn a 30-second spike into a 10-minute outage (we cover degradation and shedding in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>). <strong>What if you add a read replica?</strong> That relieves PostgreSQL read CPU and read connections, but does nothing if your bottleneck is Node.js synchronous JSON/gzip CPU or write <code>fsync</code> IOPS.</p>

<p><strong>The attacker's view (asymmetric resource exhaustion):</strong> An attacker does not need a massive botnet to take down a single VPS — they only need to find your <em>smallest</em> bounded resource (you will study full traffic defense in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>):</p>
<ul>
  <li><strong>Connection pool exhaustion (asymmetric DB DoS):</strong> One cheap HTTP request hitting an unindexed search endpoint with wildcard <code>ILIKE '%...%'</code> or huge <code>OFFSET 100000</code> ties up a PostgreSQL slot for 2 seconds. Ten requests per second from a single laptop can starve a 10-connection pool and knock out login and checkout for every real user. <em>Defense:</em> <code>statement_timeout</code> on the DB role, mandatory pagination caps (<code>LIMIT &le; 50</code>), cursor pagination, and per-IP/per-user rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>).</li>
  <li><strong>Slowloris / slow-client socket hold:</strong> Opening hundreds of HTTP connections and trickling one header byte every 10 seconds holds worker threads or sockets open with almost zero bandwidth. <em>Defense:</em> terminate client TLS/HTTP at Cloudflare + nginx with strict header/body read timeouts (<code>client_header_timeout</code>, <code>client_body_timeout</code>) and Node.js <code>headersTimeout</code> / <code>requestTimeout</code>.</li>
  <li><strong>Memory &amp; CPU bombs:</strong> Sending a 50 MB JSON body, deeply nested JSON, or a crafted input triggering catastrophic regex backtracking (ReDoS) stalls the single Node.js event loop or triggers OOM <code>exit 137</code>. <em>Defense:</em> cap request body size (<code>express.json({ limit: '100kb' })</code>), validate inputs with strict schemas, use bounded LRU caches (never plain <code>Map</code>/arrays), and reject unbounded query parameters at the API edge.</li>
</ul>

<h3>6. How companies do this in practice</h3>

<ul>
  <li><strong>Dashboard the saturation signals, not just averages:</strong> Every production service monitors p50/p95/p99 latency (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability — 4.2 Averages lie</a>), plus saturation metrics for each of the 5 resources: Node.js event-loop delay p99, container memory vs limit, DB active connections vs <code>max_connections</code>, PgBouncer <code>cl_waiting</code>, disk free % and I/O await, and NIC throughput.</li>
  <li><strong>Operate below the knee (50–65% peak utilization target):</strong> Teams rarely plan to run stateful databases at 90% utilization at peak. Keeping peak utilization around 50–65% absorbs sudden bursts, protects p99 from the hockey-stick cliff, and leaves room to survive losing one node during failover.</li>
  <li><strong>Load-test with open arrival rates before big launches:</strong> Before registration day or a marketing push, engineers run a staging load test (k6 / Locust) sweeping arrival rate upward until p99 breaks SLO, pinpoint the exact resource that saturated first, and record that breakpoint number right inside the Design Doc.</li>
  <li><strong>Prove the bottleneck before requesting budget:</strong> Asking a manager for "a 3&times; larger RDS instance" without a flame graph, <code>EXPLAIN (ANALYZE, BUFFERS)</code>, or pool-wait breakdown usually gets rejected in design review. Bringing a V1 &rarr; V3 before/after table (like Demo 3) either saves the company thousands of dollars per year or makes the hardware upgrade approval immediate — which connects straight to cost modeling in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>.</li>
</ul>

<h3>7. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "Your API has a database connection pool of 10 connections and each query takes 50 ms on average. What is the maximum throughput, and what happens if 250 req/s arrive?"</strong>
    <br><em>Model answer:</em> By Little's Law (<code>&lambda;_max = C / W</code>), 10 connections at <code>0.05 s</code> each cap throughput at <code>10 / 0.05 = 200 req/s</code>. At <code>250 req/s</code>, arrival rate exceeds service capacity, so requests queue indefinitely until <code>pool_timeout</code> triggers 503 errors and client retries worsen the backlog.
    <br><em>Follow-up "why":</em> "Will latency stay at 50 ms all the way up to 195 req/s?" (Expected: No — because real arrivals burst randomly, queuing time explodes non-linearly past ~75–85% utilization, forming the hockey-stick curve.)
    <br><em>Common mistake:</em> Saying "200 req/s means 199 req/s still runs at 50 ms" or ignoring queuing time completely.</li>

  <li><strong>[1–2 years] "Production p99 jumped from 30 ms to 2 seconds and errors mention pool timeouts, yet both Node.js CPU and PostgreSQL CPU are under 20%. Where do you look first?"</strong>
    <br><em>Model answer:</em> Low CPU + high pool wait is the textbook fingerprint of <strong>connection pool starvation</strong> or lock waiting. First inspect <code>pg_stat_activity</code> grouped by <code>state</code> and <code>wait_event</code>: check for <code>idle in transaction</code> (an external HTTP call or forgotten commit inside a transaction) and lock contention (<code>wait_event_type = 'Lock'</code>). Do <em>not</em> blindly increase <code>pool_size</code> before identifying what is holding connections open.
    <br><em>Follow-up "why":</em> "Why did a slow payment endpoint break an unrelated fast <code>GET /api/rooms</code> endpoint?" (Expected: Both share the same finite connection pool; if 10% slow holds occupy 8–10 slots, fast queries queue behind them.)
    <br><em>Common mistake:</em> Immediately scaling up Node.js containers — which opens <em>more</em> pools and crashes PostgreSQL's <code>max_connections</code> limit!</li>

  <li><strong>[1–2 years · Node.js / Spring Boot] "A query takes 15 ms and your pool of 8 is timing out under load. A teammate proposes raising the pool to 64 on your 4-core PostgreSQL server. Do you agree?"</strong>
    <br><em>Model answer:</em> No. On 4 cores, 64 active PostgreSQL backends cause severe context-switching and lock/buffer contention, lowering throughput and worsening p99 (as Demo 3 V1 &rarr; V2 illustrated). First check <code>EXPLAIN (ANALYZE, BUFFERS)</code> to cut query time from 15 ms to &lt;1 ms via indexing, column projection, or caching; if many stateless app pods genuinely need multiplexing, put PgBouncer in <code>transaction</code> mode in front of a small server pool rather than raising direct connections.
    <br><em>Follow-up "why":</em> "What is the relationship between Tomcat's 200 threads and HikariCP's 10 connections in Spring Boot?" (Expected: Up to 190 Tomcat threads can pile up waiting on HikariCP; keeping transactions short and external I/O outside <code>@Transactional</code> prevents pool exhaustion from cascading into HTTP thread exhaustion.)
    <br><em>Common mistake:</em> Treating <code>pool_size</code> as a magic multiplier ("8&times; bigger pool = 8&times; higher QPS").</li>

  <li><strong>[3+ years] "After indexing the slow query, throughput jumped 20&times;, and now you are preparing for a 10&times; launch spike next month. How do you find the next bottleneck safely?"</strong>
    <br><em>Model answer:</em> Run an open-model arrival-rate load test on production-like staging data while collecting RED metrics (per-stage latency breakdown) and USE metrics across all 5 resources (CPU/event loop, heap/GC, disk IOPS/space, NIC/proxy, connection pools). Sweep arrival rate past target peak until the next resource crosses ~75–80% utilization (for instance, sync compression CPU or disk WAL flush). Fix only if the breakpoint is below peak target &times; safety margin, add timeouts/rate limits/load shedding for anything beyond capacity, and document the measured ceiling in the Design Doc.
    <br><em>Follow-up "why":</em> "Why use an open arrival-rate load test instead of a fixed number of virtual users?" (Expected: Closed-loop virtual users pause whenever the server slows down — coordinated omission — hiding real-world queue explosions.)
    <br><em>Common mistake:</em> Tuning micro-optimizations blindly without measuring whether the system already exceeds peak SLO with margin.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify Little's Law and move the cliff:</strong> run <code>node chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</code> with defaults (<code>POOL_SIZE=10 SERVICE_MS=25</code>), then re-run with <code>SERVICE_MS=10 node chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</code>. Observe how cutting query time from <code>25 ms</code> to <code>10 ms</code> pushes the theoretical ceiling from <code>400 req/s</code> to <code>1,000 req/s</code> without adding a single connection.</li>
    <li><strong>Compare the 5 fingerprints on your own hardware:</strong> run <code>node chay/sysd-1-2-nut-that/02-nam-nut-that-do-that.mjs</code> (on a Linux VPS, pass <code>BENCH_DIR=/var/tmp</code> so <code>datasync</code> hits the real persistent disk). Record your own <code>cpu/1c</code>, <code>EL_p99</code>, and <code>+heapMB</code> for CPU-bound vs Disk I/O vs Connection pool.</li>
    <li><strong>Trigger real 503 pool timeouts in Demo 3:</strong> run <code>CONCURRENCY=64 POOL_TIMEOUT_MS=120 node chay/sysd-1-2-nut-that/03-do-endpoint-that-va-sua.mjs</code> (on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>). Compare how many <code>503</code> errors V1 suffers vs V3, and verify whether V2 (<code>pool=32</code>) still has worse <code>p99</code> than V1 on your machine.</li>
    <li><strong>Apply to your capstone project:</strong> pick the hottest read/write endpoint in your chosen capstone system (from Section 0), list its expected peak QPS (from Lesson 1.1), calculate the maximum allowed query time <code>W_max = C_eff / &lambda;_peak = (0.7 &times; C) / &lambda;_peak</code> for a 10-connection pool kept under 70% utilization (so <code>C_eff = 7</code>), and write down which of the 5 resources you expect to hit first.</li>
  </ol>
  <p><strong>Done when:</strong> you have real output tables from all three scripts on your machine, you triggered non-zero <code>503</code> errors on V1 while V3 stays at <code>0</code> errors in step 3, and you computed <code>W_max</code> for your capstone's hottest endpoint.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Little's Law (<code>L = &lambda; &times; W</code>)</span><span class="v">In any stable steady-state system, average in-flight work equals arrival rate times average total time in system.</span></div>
  <div class="kv"><span class="k">Bottleneck</span><span class="v">The single bounded resource (CPU, memory, disk, network, or connections) that caps total system throughput at a given moment.</span></div>
  <div class="kv"><span class="k">Knee of the curve</span><span class="v">The utilization zone (often ~75–85%) where queuing delay stops growing gently and shoots up non-linearly.</span></div>
  <div class="kv"><span class="k">Connection pool starvation</span><span class="v">A failure mode where a small share of slow queries or external calls holds all pool slots, timing out unrelated fast endpoints.</span></div>
  <div class="kv"><span class="k">USE Method</span><span class="v">Brendan Gregg's infrastructure diagnostic checklist: inspect Utilization, Saturation (queue), and Errors for every hardware/OS resource.</span></div>
  <div class="kv"><span class="k">RED Method</span><span class="v">Service-level health signals measured at the API boundary: Rate (req/s), Errors, and Duration (latency percentiles).</span></div>
  <div class="kv"><span class="k">Event loop delay</span><span class="v">How late Node.js's single JavaScript thread executes scheduled timers/callbacks because synchronous work blocked it.</span></div>
  <div class="kv"><span class="k">Coordinated omission</span><span class="v">A measurement bias in closed-loop load tests where the client slows down alongside a stalled server, hiding real tail latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Little's Law (<code>L = &lambda; &times; W</code>, always using arithmetic mean <code>W_tb</code>, never <code>p50</code>/<code>p99</code>) turns capacity into math: 10 pool slots at <code>25 ms</code> set a long-run ceiling of <code>400 req/s</code>; Demo 1 showed that pushing utilization from 85% to 98% multiplies wait time <strong>10&times;</strong> before timeouts cap the queue at the cost of errors.</li>
  <li>The PostgreSQL connection pool is almost always your first bottleneck — and Demo 1 Part B showed how just 10% of requests holding a transaction during an 800 ms external HTTP call pushes unrelated 5 ms endpoints to <code>1921 ms</code> p50 and <code>30.9%</code> timeouts while CPU sits idle.</li>
  <li>Every bottleneck leaves a distinct fingerprint (Demo 2): CPU pegs <code>cpu/1c &approx; 99–100%</code> + event-loop delay; Memory leaks <code>+heapMB</code> + GC spikes; Disk I/O has high wall time with <code>~6%</code> CPU; Network has <code>~1%</code> CPU while raw over-fetching saturates a 100 Mbps NIC; Connection pools stall with <code>~1%</code> CPU and huge <code>wait_p99</code>.</li>
  <li>Never guess and raise <code>pool_size</code>: Demo 3 (combining real SQLite scans with a 4-core contention model) illustrated that bumping <code>pool = 8 &rarr; 32</code> without fixing a full table scan left throughput flat (<code>176.2 &rarr; 181.8 req/s</code>) and made <code>p99</code> 48% worse (<code>229.6 &rarr; 339.9 ms</code>), whereas one composite index + <code>LIMIT 20</code> boosted throughput <strong>25.8&times;</strong> on the same 8 connections.</li>
  <li>Fixing bottleneck #1 always uncovers bottleneck #2 (Demo 3 V4: sync <code>gzipSync</code> lv9 cut throughput 5.5&times; and even disguised itself as high <code>wait_tb</code> by blocking the event loop); stop optimizing once you clear your SLO with comfortable headroom.</li>
  <li>Next step: in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>, you will translate these measured resource limits into real monthly USD cost models across VPS, cloud, R2 vs S3, and LLM calls.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring, Load &amp; Handling Overload</span><span class="lc-sub">Official SRE chapters on the four golden signals (latency, traffic, errors, saturation) and surviving traffic above capacity.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Timeouts, Retries &amp; Backoff with Jitter</span><span class="lc-sub">Deep engineering articles explaining how missing timeouts and unbounded retries turn brief bottlenecks into prolonged cascading outages.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Monitoring Activity, EXPLAIN &amp; Timeouts</span><span class="lc-sub">Authoritative reference for <code>pg_stat_activity</code>, <code>max_connections</code>, <code>statement_timeout</code>, <code>idle_in_transaction_session_timeout</code>, and <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs — perf_hooks, process &amp; node:sqlite</span><span class="lc-sub">Reference for <code>monitorEventLoopDelay()</code>, <code>process.cpuUsage()</code>, <code>process.memoryUsage()</code>, and <code>DatabaseSync</code> used in Demos 2 and 3.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Docs — Open vs Closed Arrival-Rate Load Testing</span><span class="lc-sub">Official guide to <code>constant-arrival-rate</code> executors so your staging load tests avoid coordinated omission.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Nút thắt &amp; Hàng đợi</span>
<h2>Tìm đúng nút thắt: Định luật Little, pool kết nối và đo một endpoint thật</h2>
<p class="lead">Khi backend bỗng chậm rì dưới tải, đoán mò kiểu "nâng gấp đôi CPU VPS" hay "tăng pool kết nối cơ sở dữ liệu lên 100" thường vừa tốn tiền vừa làm độ trễ p99 tệ hơn. Bài này trang bị cho bạn quy trình tìm nút thắt bằng con số: dùng Định luật Little (<code>L = &lambda; &times; W</code>) để đoán đúng vách đá bão hoà, hiểu vì sao pool kết nối PostgreSQL gần như luôn là nút thắt đầu tiên, đọc ra "dấu vân tay" của cả 5 tài nguyên (CPU, bộ nhớ, đĩa, mạng, kết nối), và đo thực tế một endpoint trước khi sửa đúng một chỗ.</p>

<p>Hãy tưởng tượng một quầy cà phê sinh viên giờ ra chơi có <strong>2 máy pha espresso</strong>, 10 bộ bàn ghế, kho hạt đầy ắp và cửa ra vào rộng thênh thang. Mỗi ly latte mất 30 giây pha, nên cả quầy chỉ xuất được tối đa <code>4 ly/phút</code>. Khi sinh viên kéo tới 5 người/phút, hàng người lập tức kéo dài ra tận cửa — dù 8 cái bàn vẫn trống, kho hạt còn đầy và thu ngân gần như rảnh tay. Thuê thêm 3 thu ngân hay mua thêm bàn đều vô ích vì <strong>nút thắt (bottleneck)</strong> nằm ở đúng 2 máy pha. Tệ hơn, nếu bạn nhét 6 nhân viên đứng chen chúc sau cùng 2 máy pha đó, họ va khuỷu tay vào nhau và sản lượng còn tụt xuống. Mọi hệ thống backend đều tuân đúng quy luật vật lý ấy: <strong>tại một thời điểm chỉ có một tài nguyên giới hạn thông lượng</strong>, tối ưu mọi thứ còn lại gần như không mua thêm được gì.</p>

<div class="callout ok"><p><strong>Mạch Chương 1:</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> bạn đã tự đo trần phần cứng và đổi DAU thành QPS trung bình, giờ cao điểm và cú sốc 07:00. Bài này lấy đúng các con số QPS đó để trả lời: <em>khi lưu lượng tăng lên, tầng nào gãy trước tiên và làm sao chứng minh bằng số đo?</em> Tiếp theo, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a> sẽ quy đổi các quyết định cỡ máy này thành hoá đơn USD hằng tháng.</p></div>

<h3>1. Định luật Little và đường cong điểm gãy: vì sao 90% tải không chỉ "chậm hơn một chút" so với 50%</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Đo API của bạn</a>: bạn đã chạy <code>autocannon</code> trên một máy chủ, tránh bẫy 429 "nhanh giả", thấy <code>scryptSync</code> chặn event loop của Node.js ra sao và dùng Định luật Little làm phép kiểm nhanh hai dòng. Bài này đi sâu hơn hẳn: ta dùng Định luật Little như <strong>phương trình năng lực trong thiết kế hệ thống</strong>, mô phỏng vách đá hàng đợi khi mức sử dụng tiến sát 100%, đối chiếu dấu vân tay của cả 5 loại nút thắt và chứng minh vì sao pool kết nối CSDL bóp nghẹt mọi endpoint từ trước khi CPU chạm 50%.</p></div>

<p>Năm 1961, John D. C. Little chứng minh một định luật tưởng như quá đơn giản nhưng đúng với <strong>mọi hệ thống ổn định ở trạng thái dừng (steady state)</strong> — từ quầy thu ngân, máy chủ Node.js, pool kết nối PostgreSQL tới nhóm consumer Kafka — bất kể quy luật đến hay thứ tự phục vụ:</p>

<div class="callout ok"><p><strong>Định luật Little (Little's Law):</strong> <code>L = &lambda; &times; W</code><br>
&bull; <strong>L (độ đồng thời / việc đang trong hệ — concurrency):</strong> số request trung bình đang nằm trong hệ thống tại một thời điểm (gồm cả đang xử lý <em>lẫn</em> đang xếp hàng chờ).<br>
&bull; <strong>&lambda; (tốc độ đến / thông lượng — throughput):</strong> số request trung bình đi vào (và đi ra, khi hệ ổn định) mỗi giây (req/s).<br>
&bull; <strong>W (thời gian lưu trong hệ / độ trễ — latency):</strong> tổng thời gian trung bình một request ở lại hệ thống tính bằng giây (<code>W_chờ + W_xử_lý</code>).</p></div>

<p>Vì sao công thức một dòng này là vũ khí thực dụng nhất khi thiết kế hệ thống? Vì chỉ cần đảo vế theo 3 cách, bạn bắt được ngay các điểm gãy ẩn trước khi viết dòng code production nào:</p>
<ul>
  <li><strong>Tính trần thông lượng (<code>&lambda;_max = C / W_xử_lý</code>):</strong> Nếu một tầng có <code>C = 10</code> suất chạy song song (ví dụ 10 kết nối PostgreSQL) và mỗi truy vấn tốn trung bình <code>W_xử_lý = 25 ms (0,025 giây)</code>, <strong>trần thông lượng trung bình dài hạn</strong> là <code>10 / 0,025 = 400 req/s</code>. Trong một cửa sổ đo ngắn, dao động ngẫu nhiên của thời gian xử lý có thể làm số đo nhích nhẹ trên hoặc dưới 400 vài request, nhưng thông lượng trung bình không bao giờ duy trì bền vững vượt <code>400 req/s</code> — dù VPS có 16 nhân CPU rảnh và 64 GB RAM trống.</li>
  <li><strong>Bùng nổ độ trễ gần ngưỡng bão hoà (saturation):</strong> Lưu lượng người dùng thật không bao giờ đều tăm tắp như máy đánh nhịp; request luôn ập tới thành từng cụm nhỏ (burst). Khi mức sử dụng (utilization) <code>&rho; = &lambda; / &lambda;_max</code> còn dưới ~70%, cụm nhỏ được xả nhanh nên <code>W_chờ</code> gần bằng 0. Vừa vượt ~80–85%, cụm mới ập tới khi cụm cũ chưa xả xong khiến hàng đợi cộng dồn phi tuyến — tạo thành <strong>đường cong gậy khúc côn cầu (hockey-stick curve)</strong> khét tiếng.</li>
  <li><strong>Kiểm tra bài test tải có nói dối không:</strong> Trong bài test tải kín với <code>32</code> luồng gửi song song, nếu tổng thời gian trung bình là <code>6,57 ms</code> thì thông lượng BẮT BUỘC phải xấp xỉ <code>32 / 0,00657 &approx; 4.874 req/s</code>. Nếu công cụ chỉ báo <code>500 req/s</code>, hoặc chính máy phát tải đang nghẽn, hoặc lỗi/rate limit đang bóp méo phép đo.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Vùng 1 · 0–50%</span><span class="lz-t">Dư dả biên an toàn</span><span class="lz-d"><code>W_chờ &approx; 0</code>. Độ trễ gần bằng đúng thời gian xử lý thuần. Còn nhiều dư địa cho sóng tải và deploy.</span></div>
  <div class="lz-step"><span class="lz-k">Vùng 2 · 50–75%</span><span class="lz-t">Vùng vận hành khoẻ</span><span class="lz-d">Thông lượng tăng tuyến tính theo tải. Hàng đợi nhỏ chỉ xuất hiện thoáng qua lúc có cụm request rồi xả sạch trong vài mili-giây.</span></div>
  <div class="lz-step"><span class="lz-k">Vùng 3 · 75–85%</span><span class="lz-t">Điểm gãy đường cong</span><span class="lz-d">Thời gian chờ bắt đầu ngang thời gian xử lý. Độ trễ đuôi (p99) bẻ cong lên rõ rệt — mốc cần tối ưu hoặc nâng tải.</span></div>
  <div class="lz-step"><span class="lz-k">Vùng 4 · 90–99%</span><span class="lz-t">Hàng đợi phình nổ</span><span class="lz-d">Chỉ thêm 5% lưu lượng cũng làm thời gian chờ nhân 3&times;–10&times;. Số việc trong hệ <code>L</code> vọt lên trong khi thông lượng gần như đứng im.</span></div>
  <div class="lz-step"><span class="lz-k">Vùng 5 · &ge; 100%</span><span class="lz-t">Sập mất ổn định</span><span class="lz-d">Tốc độ đến vượt trần phục vụ. Hàng đợi phình vô hạn tới khi timeout nổ hàng loạt và lượt gửi lại (retry) đổ dầu vào lửa.</span></div>
</div>

<p>Đừng chỉ tin lý thuyết — hãy tự chạy để nhìn thấy đường cong gãy ngay trước mắt. Script không cần cài gói ngoài dưới đây (<code>01-dinh-luat-little-va-diem-gay.mjs</code>, chạy thẳng trên Node 22+) mô phỏng một <strong>dòng đến Poisson</strong> (người dùng bấm độc lập vào những thời điểm ngẫu nhiên — y như sinh viên bước vào quán cà phê, lúc 3 người tới cùng một giây, lúc lại vắng vài giây) đổ vào pool 10 kết nối có thời gian truy vấn theo <strong>phân phối mũ</strong> với trung bình cộng <code>25 ms</code> (phần lớn truy vấn xong nhanh hơn mức trung bình còn một đuôi nhỏ chạy rất lâu, kéo trung vị <code>p50</code> xuống <code>25 &times; ln 2 &approx; 17,3 ms</code>; trần dài hạn = <code>400 req/s</code>) và giới hạn chờ <code>pool_timeout = 2000 ms</code>. Lưu ý script đo <code>L_tichphan</code> độc lập bằng tích phân đúng số request đang ở trong hệ suốt cửa sổ 120 giây, chỉ tính <code>ok_rps</code> cho request hoàn tất trong <code>[0, 120s]</code>, và in sẵn cột trung bình cộng <code>W_tb</code> ngay cạnh <code>p50</code> để bạn tự nhân kiểm chứng <code>L = &lambda; &times; W</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</span>
<span class="tok-comment">// Mo phong su kien roi rac kiem chung Dinh luat Little (L = lambda * W),</span>
<span class="tok-comment">// duong cong bao hoa "gay khuc con cau" khi tai tien gan 100%,</span>
<span class="tok-comment">// va hieu ung chet doi pool khi 10% request giu ket noi lau.</span>
<span class="tok-comment">// Chay tren Node 22+ khong can cai goi npm ngoai.</span>

function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function expSample(rng, mean) {
  const u = Math.max(1e-12, 1 - rng());
  return -Math.log(u) * mean;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function simulatePool({
  arrivalRateRps,
  poolSize,
  durationSec,
  acquireTimeoutMs,
  serviceSampler,
  seed = 20261202,
}) {
  const rng = mulberry32(seed);
  const durationMs = durationSec * 1000;
  const meanInterarrivalMs = 1000 / arrivalRateRps;

  const arrivals = [];
  let t = 0;
  while (true) {
    t += expSample(rng, meanInterarrivalMs);
    if (t &gt;= durationMs) break;
    arrivals.push(t);
  }

  const slotFreeAt = new Float64Array(poolSize);
  const timelineEvents = [];
  const waitTimes = [];
  const totalTimes = [];
  const fastTotalTimes = [];
  let completedInWindow = 0;
  let timedOut = 0;
  let totalBusyMs = 0;
  let departedCount = 0;
  let departedTotalMs = 0;

  for (let i = 0; i &lt; arrivals.length; i++) {
    const arr = arrivals[i];
    let earliestIdx = 0;
    let earliestTime = slotFreeAt[0];
    for (let s = 1; s &lt; poolSize; s++) {
      if (slotFreeAt[s] &lt; earliestTime) {
        earliestTime = slotFreeAt[s];
        earliestIdx = s;
      }
    }

    const start = Math.max(arr, earliestTime);
    const waitMs = start - arr;

    timelineEvents.push({ time: arr, delta: +1 });

    if (waitMs &gt; acquireTimeoutMs) {
      timedOut++;
      const leaveTime = arr + acquireTimeoutMs;
      if (leaveTime &lt;= durationMs) {
        timelineEvents.push({ time: leaveTime, delta: -1 });
        departedCount++;
        departedTotalMs += acquireTimeoutMs;
      }
      continue;
    }

    const { serviceMs, kind } = serviceSampler(rng);
    const end = start + serviceMs;
    slotFreeAt[earliestIdx] = end;

    const totalMs = waitMs + serviceMs;
    const busyOverlap = Math.max(0, Math.min(end, durationMs) - Math.min(start, durationMs));
    totalBusyMs += busyOverlap;

    if (end &lt;= durationMs) {
      timelineEvents.push({ time: end, delta: -1 });
      completedInWindow++;
      departedCount++;
      departedTotalMs += totalMs;
    }
    waitTimes.push(waitMs);
    totalTimes.push(totalMs);
    if (kind === 'fast') fastTotalTimes.push(totalMs);
  }

  <span class="tok-comment">// Do L_tichphan doc lap bang tich phan so request trong he tren [0, durationMs]</span>
  timelineEvents.sort((a, b) =&gt; a.time - b.time || a.delta - b.delta);
  let curInSystem = 0;
  let lastT = 0;
  let areaInWindow = 0;
  for (const ev of timelineEvents) {
    if (ev.time &gt; durationMs) break;
    areaInWindow += curInSystem * (ev.time - lastT);
    curInSystem += ev.delta;
    lastT = ev.time;
  }
  areaInWindow += curInSystem * (durationMs - lastT);
  const L_timeAvg = areaInWindow / durationMs;

  <span class="tok-comment">// Tinh L = lambda * W doc lap tu nhom request da roi khoi he</span>
  const lambdaOut = departedCount / durationSec;
  const avgDepartedMs = departedCount &gt; 0 ? departedTotalMs / departedCount : 0;
  const L_little = lambdaOut * (avgDepartedMs / 1000);

  waitTimes.sort((a, b) =&gt; a - b);
  totalTimes.sort((a, b) =&gt; a - b);
  fastTotalTimes.sort((a, b) =&gt; a - b);

  const avgWaitMs =
    waitTimes.length &gt; 0
      ? waitTimes.reduce((acc, x) =&gt; acc + x, 0) / waitTimes.length
      : 0;

  return {
    arrivals: arrivals.length,
    completed: completedInWindow,
    timedOut,
    timeoutPct: arrivals.length &gt; 0 ? (timedOut / arrivals.length) * 100 : 0,
    okRps: completedInWindow / durationSec,
    utilizationPct: Math.min(100, (totalBusyMs / (poolSize * durationMs)) * 100),
    avgWaitMs,
    avgTotalMs: avgDepartedMs,
    p50Ms: percentile(totalTimes, 50),
    p99Ms: percentile(totalTimes, 99),
    fastP50Ms: percentile(fastTotalTimes, 50),
    fastP99Ms: percentile(fastTotalTimes, 99),
    L_timeAvg,
    L_little,
    backlogEnd: curInSystem,
  };
}

const POOL_SIZE = Number(process.env.POOL_SIZE ?? 10);
const BASE_SERVICE_MS = Number(process.env.SERVICE_MS ?? 25);
const TIMEOUT_MS = Number(process.env.POOL_TIMEOUT_MS ?? 2000);
const DURATION_SEC = Number(process.env.DURATION_SEC ?? 120);
const maxCapacityRps = POOL_SIZE / (BASE_SERVICE_MS / 1000);

console.log('=== DEMO 1: DINH LUAT LITTLE (L = lambda * W) VA DIEM GAY DUONG CONG ===');
console.log(
  &#96;Cau hinh: poolSize=&#36;{POOL_SIZE} ket noi | service_tb=&#36;{BASE_SERVICE_MS} ms (phan phoi mu) | pool_timeout=&#36;{TIMEOUT_MS} ms | cua so=&#36;{DURATION_SEC}s&#96;,
);
console.log(
  &#96;Tran thong luong ly thuyet (C / W_service) = &#36;{POOL_SIZE} / &#36;{(BASE_SERVICE_MS / 1000).toFixed(3)}s = &#36;{maxCapacityRps.toFixed(0)} req/s&#96;,
);
console.log('');
console.log('--- PHAN A: QUET TOC DO DEN (lambda) DE THAY DIEM GAY ---');
console.log(
  'lambda_in | util%  | ok_rps | wait_tb  |   W_tb   |   p50    |   p99    | timeout% | L_tichphan | L=lam*W',
);
console.log(
  '----------+--------+--------+----------+----------+----------+----------+----------+------------+--------',
);

const rates = [100, 200, 300, 340, 370, 390, 410, 460];
for (const rate of rates) {
  const r = simulatePool({
    arrivalRateRps: rate,
    poolSize: POOL_SIZE,
    durationSec: DURATION_SEC,
    acquireTimeoutMs: TIMEOUT_MS,
    serviceSampler: (rng) =&gt; ({ serviceMs: expSample(rng, BASE_SERVICE_MS), kind: 'fast' }),
    seed: 1000 + rate,
  });
  console.log(
    &#96;&#36;{String(rate).padStart(5)} /s  | &#36;{r.utilizationPct.toFixed(1).padStart(5)}% | &#36;{r.okRps.toFixed(1).padStart(6)} | &#36;{r.avgWaitMs.toFixed(1).padStart(6)}ms | &#36;{r.avgTotalMs.toFixed(1).padStart(6)}ms | &#36;{r.p50Ms.toFixed(1).padStart(6)}ms | &#36;{r.p99Ms.toFixed(1).padStart(6)}ms | &#36;{r.timeoutPct.toFixed(1).padStart(7)}% | &#36;{r.L_timeAvg.toFixed(2).padStart(10)} | &#36;{r.L_little.toFixed(2).padStart(7)}&#96;,
  );
}

console.log('');
console.log('--- PHAN B: HIEU UNG CHET DOI POOL (10% REQUEST GIU KET NOI LAU) ---');
console.log('90% request la GET /api/rooms nhanh (5 ms); 10% la POST cham hoac goi HTTP trong transaction.');
console.log('Tong tai chi 180 req/s (thap hon nhieu tran 400 req/s cua Phan A).');
console.log('');
console.log(
  'Kich ban (slow hold)         | util%  | ok_rps | fast_p50 | fast_p99 | timeout% | L_tichphan',
);
console.log(
  '-----------------------------+--------+--------+----------+----------+----------+-----------',
);

const starvationCases = [
  { label: '100% nhanh (5ms), khong hold', slowShare: 0, slowMs: 5 },
  { label: '10% query cham (120ms)', slowShare: 0.1, slowMs: 120 },
  { label: '10% giu tx goi HTTP (400ms)', slowShare: 0.1, slowMs: 400 },
  { label: '10% giu tx goi HTTP (800ms)', slowShare: 0.1, slowMs: 800 },
];

for (let i = 0; i &lt; starvationCases.length; i++) {
  const c = starvationCases[i];
  const r = simulatePool({
    arrivalRateRps: 180,
    poolSize: POOL_SIZE,
    durationSec: DURATION_SEC,
    acquireTimeoutMs: TIMEOUT_MS,
    serviceSampler: (rng) =&gt; {
      if (rng() &lt; c.slowShare) {
        return { serviceMs: expSample(rng, c.slowMs), kind: 'slow' };
      }
      return { serviceMs: expSample(rng, 5), kind: 'fast' };
    },
    seed: 5000 + i,
  });
  console.log(
    &#96;&#36;{c.label.padEnd(28)} | &#36;{r.utilizationPct.toFixed(1).padStart(5)}% | &#36;{r.okRps.toFixed(1).padStart(6)} | &#36;{r.fastP50Ms.toFixed(1).padStart(6)}ms | &#36;{r.fastP99Ms.toFixed(1).padStart(6)}ms | &#36;{r.timeoutPct.toFixed(1).padStart(7)}% | &#36;{r.L_timeAvg.toFixed(2).padStart(10)}&#96;,
  );
}</code></pre>

<p>Kết quả chạy thật Phần A trên máy soạn (macOS arm64, Node v26.8.1 — kết quả cố định theo seed):</p>
<div class="out">=== DEMO 1: DINH LUAT LITTLE (L = lambda * W) VA DIEM GAY DUONG CONG ===
Cau hinh: poolSize=10 ket noi | service_tb=25 ms (phan phoi mu) | pool_timeout=2000 ms | cua so=120s
Tran thong luong ly thuyet (C / W_service) = 10 / 0.025s = 400 req/s

--- PHAN A: QUET TOC DO DEN (lambda) DE THAY DIEM GAY ---
lambda_in | util%  | ok_rps | wait_tb  |   W_tb   |   p50    |   p99    | timeout% | L_tichphan | L=lam*W
----------+--------+--------+----------+----------+----------+----------+----------+------------+--------
  100 /s  |  25.2% |  100.7 |    0.0ms |   25.0ms |   17.3ms |  115.4ms |     0.0% |       2.52 |    2.52
  200 /s  |  50.5% |  201.1 |    0.2ms |   25.3ms |   17.6ms |  118.9ms |     0.0% |       5.08 |    5.08
  300 /s  |  74.9% |  300.0 |    3.3ms |   28.2ms |   20.8ms |  120.8ms |     0.0% |       8.47 |    8.47
  340 /s  |  84.9% |  338.4 |    7.8ms |   32.9ms |   25.8ms |  128.5ms |     0.0% |      11.13 |   11.13
  370 /s  |  93.3% |  370.8 |   25.6ms |   50.8ms |   41.5ms |  174.8ms |     0.0% |      18.83 |   18.83
  390 /s  |  97.8% |  390.3 |   78.5ms |  103.5ms |   82.4ms |  451.0ms |     0.0% |      40.42 |   40.40
  410 /s  | 100.0% |  395.9 | 1522.2ms | 1549.6ms | 1938.5ms | 2072.1ms |     1.9% |     631.68 |  625.40
  460 /s  | 100.0% |  399.5 | 1847.3ms | 1885.4ms | 2001.5ms | 2100.8ms |    11.9% |     862.09 |  854.32</div>

<p>Đọc chậm 8 dòng số trên — chúng giải thích gần như mọi vụ sập giờ cao điểm bạn sẽ gặp khi đi làm:</p>
<ol>
  <li><strong>Từ 100 lên 300 req/s (25% &rarr; 75% tải):</strong> thời gian chờ trung bình gần như không nhúc nhích (<code>0,0 ms &rarr; 3,3 ms</code>) và <code>p99</code> nằm phẳng quanh <code>115–121 ms</code>. Kỹ sư mới thấy tải 75% sẽ tưởng "vẫn còn dư hẳn 25% nữa mới lo!" Cũng hãy để ý ở <code>100 /s</code> vì sao <code>wait_tb = 0,0 ms</code> và <code>W_tb = 25,0 ms</code> nhưng <code>p50</code> lại chỉ có <code>17,3 ms</code>: với phân phối mũ lệch phải, một nửa số truy vấn xong nhanh hơn <code>25 &times; ln 2 &approx; 17,3 ms</code> còn đuôi dài kéo trung bình cộng lên <code>25,0 ms</code>.</li>
  <li><strong>Từ 340 lên 390 req/s (85% &rarr; 98% tải) — và vì sao Định luật Little bắt buộc dùng <code>W_tb</code>, KHÔNG dùng <code>p50</code>/<code>p99</code>:</strong> chỉ tăng thêm <code>15%</code> lưu lượng nhưng thời gian chờ trung bình tăng vọt <strong>10 lần</strong> (<code>7,8 ms &rarr; 78,5 ms</code>), <code>p99</code> tăng hơn 3 lần (<code>128,5 ms &rarr; 451,0 ms</code>), và số việc tồn trong hệ <code>L</code> phình từ <code>11,1</code> lên <code>40,4</code> request — 10 suất đang chạy và ~30 request phải xếp hàng. Thử nhân ở dòng <code>390 /s</code>: <code>L = &lambda; &times; W</code> bắt buộc dùng <strong>trung bình cộng <code>W_tb</code></strong> (<code>390,3 &times; 0,1035 s = 40,40</code>, khớp sát <code>L_tichphan = 40,42</code>). Nếu thay nhầm trung vị <code>p50 = 82,4 ms</code> vào sẽ ra <code>390,3 &times; 0,0824 = 32,16 &ne; 40,40</code>!</li>
  <li><strong>Vượt trần trung bình dài hạn 400 req/s (<code>410 /s</code> và <code>460 /s</code>):</strong> thông lượng thành công đụng tường ở <code>395,9 &rarr; 399,5 req/s</code>, độ trễ trung vị <code>p50</code> lao thẳng vào vách timeout <code>2000 ms</code> (<code>1938,5–2001,5 ms</code>), và lỗi timeout bùng phát (<code>1,9% &rarr; 11,9%</code>). Hãy phân biệt rõ hai cơ chế: <em>không có timeout</em> thì tốc độ đến vượt <code>400 req/s</code> sẽ làm hàng đợi phình vô hạn và mất ổn định thật sự; còn <em>có <code>pool_timeout = 2000 ms</code></em> thì thời gian chờ bị chặn trần ở ~2 giây nên hàng đợi dừng phình ngay từ giây thứ 2 và ghim <code>L</code> quanh <code>&lambda; &times; 2 s</code> (quanh <code>854–862</code> ở <code>460 /s</code>, đổi lấy <code>11,9%</code> lỗi timeout). Chênh lệch nhỏ giữa hai cột cuối (<code>862,09</code> so với <code>854,32</code>) đơn thuần là <strong>sai số cắt biên tại mốc <code>t = 120 s</code></strong>: <code>L_tichphan</code> tính cả nhóm request vẫn đang nằm trong hệ lúc đồng hồ dừng ở <code>120 s</code>, còn <code>L = &lambda; &times; W</code> chỉ tính nhóm đã rời hệ trước mốc <code>120 s</code>.</li>
</ol>

<h3>2. Pool kết nối PostgreSQL — vì sao nó gần như luôn là nút thắt ĐẦU TIÊN</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL — 14.2 Pool trong app và đứng trước app</a>: bạn đã biết công thức khởi điểm <code>pool_size &approx; (số nhân CPU &times; 2) + số đĩa hiệu dụng</code>, phép nhân <code>12 tiến trình &times; 10 = 120 &gt; max_connections = 100</code> và 3 chế độ của PgBouncer (kèm lỗi prepared statement của Prisma ở chế độ <code>transaction</code>). Ở đây ta đi sâu vào <strong>cơ chế hệ thống</strong>: vì sao pool 10 kết nối bóp nghẹt API dù CPU còn rảnh, giao dịch chậm gây chết đói pool sang các endpoint vô tội ra sao, và so sánh Node.js/Prisma với Spring Boot/HikariCP.</p></div>

<p>Hãy nhìn đúng kiến trúc 1 VPS như <code>cuongthai.com</code> (hoặc LabFlow trên VPS 4 nhân): Node.js + Express + Prisma gọi PostgreSQL trên cùng máy (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL — 14.1 Một kết nối tốn những gì</a> để biết chi phí RAM và tiến trình hệ điều hành của từng kết nối). PostgreSQL đặt mặc định <code>max_connections = 100</code>, và cỡ pool hợp lý trên máy 4 nhân cố tình để rất nhỏ — thường chỉ <strong>8–12 kết nối</strong> — vì mở quá nhiều backend PostgreSQL chạy song song sẽ làm CPU tốn thời gian chuyển ngữ cảnh (context switch) và tranh chấp khoá.</p>

<p>Giờ lắp <code>C = 10</code> vào Định luật Little. Con số <code>10</code> bé xíu đó là cánh cổng hẹp nhất đứng trước toàn bộ dữ liệu của bạn. Nếu mỗi truy vấn tốn <code>5 ms</code>, 10 kết nối thoải mái gánh <code>10 / 0,005 = 2.000 req/s</code>. Nhưng chuyện gì xảy ra khi <strong>chỉ 10% lưu lượng</strong> giữ kết nối trong <code>400 ms</code> hoặc <code>800 ms</code> — ví dụ một truy vấn thiếu chỉ mục quét toàn bảng, hoặc một lập trình viên lỡ gọi API thanh toán/LLM bên ngoài <em>bên trong</em> <code>prisma.$transaction(...)</code>? Nhìn Phần B output chạy thật của Demo 1 khi tổng tải chỉ có <code>180 req/s</code>:</p>

<div class="out">--- PHAN B: HIEU UNG CHET DOI POOL (10% REQUEST GIU KET NOI LAU) ---
90% request la GET /api/rooms nhanh (5 ms); 10% la POST cham hoac goi HTTP trong transaction.
Tong tai chi 180 req/s (thap hon nhieu tran 400 req/s cua Phan A).

Kich ban (slow hold)         | util%  | ok_rps | fast_p50 | fast_p99 | timeout% | L_tichphan
-----------------------------+--------+--------+----------+----------+----------+-----------
100% nhanh (5ms), khong hold |   9.0% |  181.4 |    3.5ms |   22.7ms |     0.0% |       0.90
10% query cham (120ms)       |  29.3% |  178.5 |    3.5ms |   22.6ms |     0.0% |       2.93
10% giu tx goi HTTP (400ms)  |  79.6% |  178.7 |    8.5ms |  917.6ms |     0.0% |      22.73
10% giu tx goi HTTP (800ms)  |  99.8% |  119.8 | 1921.0ms | 2008.4ms |    30.9% |     339.52</div>

<p>Đọc kỹ hai dòng cuối — đây là hiện tượng <strong>chết đói pool kết nối (connection pool starvation)</strong>. Không ai động vào <code>GET /api/rooms</code> (nó vẫn chỉ tốn <code>5 ms</code> CSDL!). Thế nhưng khi 10% request (<code>18 req/s</code>) ôm kết nối mất <code>400 ms</code>, Định luật Little chỉ ra chỉ riêng nhóm chậm đó đã chiếm cứng <code>18 &times; 0,4 = 7,2</code> trên 10 suất kết nối liên tục! Khi API bên ngoài chậm lên <code>800 ms</code>, 18 request/giây đó đòi tới <code>18 &times; 0,8 = 14,4</code> suất — vượt quá cả cái pool 10 suất! Hệ quả: 90% lượt xem danh sách phòng <code>GET /api/rooms</code> vô tội có <code>p50</code> vọt từ <code>3,5 ms</code> lên <code>1921 ms</code>, và <strong>30,9% toàn bộ request chết timeout</strong> — trong khi CPU của cả Node.js lẫn PostgreSQL đều gần như rảnh rỗi vì kết nối chỉ đang ngồi chờ socket HTTP bên ngoài!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">10% POST mở TX</span><span class="lz-d"><code>POST /api/bookings/pay</code> mượn 1 suất DB rồi gọi API thanh toán hoặc LLM bên ngoài ngay trong giao dịch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Suất pool nằm chờ</span><span class="lz-d">PostgreSQL báo trạng thái <code>idle in transaction</code>. CPU DB thấp lè tè nhưng 8–10/10 suất pool đã bị khoá cứng chờ mạng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lượt đọc xếp hàng</span><span class="lz-d">Các lượt <code>GET /api/rooms</code> 5 ms khoẻ mạnh không xin được suất pool và xếp hàng dài trong RAM Node.js.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sập dây chuyền 503</span><span class="lz-d"><code>pool_timeout</code> nổ lỗi HTTP 503 / <code>P2024</code> (mã lỗi hết giờ chờ pool của Prisma) trên toàn app; client tự gửi lại (retry) làm hàng đợi phình gấp đôi.</span></div>
</div>

<p><strong>Liên hệ Node.js (Prisma) &harr; Spring Boot (HikariCP + Tomcat):</strong> Nếu bạn đang học thêm Spring Boot cho LabFlow hay phỏng vấn Java backend, hãy nhớ đúng cơ chế này cũng y hệt bên Java. Tomcat nhúng trong Spring Boot mặc định mở tối đa <code>200</code> luồng HTTP (worker thread), trong khi pool kết nối HikariCP mặc định chỉ có <code>10</code> kết nối CSDL (<code>spring.datasource.hikari.maximum-pool-size</code>). Khi 10 hàm <code>@Transactional</code> chậm ôm sạch 10 kết nối HikariCP, tới 190 luồng Tomcat bị kẹt đứng chờ kết nối — cho tới khi HikariCP ném <code>SQLTransientConnectionException: Connection is not available, request timed out</code> và cả pool luồng HTTP cũng nghẹt cứng! Cả hai hệ sinh thái đều dùng chung đúng một cách sửa: <strong>tuyệt đối không gọi I/O mạng bên ngoài trong giao dịch CSDL</strong>, và luôn đặt giới hạn thời gian chờ rõ ràng:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoa Prisma (TypeScript) &amp; Spring Boot (doan nay khong chay trong bai — can PostgreSQL that;</span>
<span class="tok-comment">// hanh vi chet doi pool tuong duong da chay do o Demo 1 Phan B va Demo 3).</span>

<span class="tok-comment">// SAI: om suat pool PostgreSQL hiem hoi suot luc goi HTTP ben ngoai mat 400–800 ms!</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { roomId, studentId, status: 'PENDING' } });
  const res = await fetch('https://payment-gateway.example/charge', { method: 'POST', body });
  const data = await res.json();
  await tx.booking.update({ where: { id: booking.id }, data: { status: 'CONFIRMED', ref: data.id } });
});

<span class="tok-comment">// DUNG: tach thanh 2 thao tac DB ngan (~3 ms/lan); suat pool duoc TRA LAI trong luc goi HTTP</span>
const booking = await prisma.booking.create({
  data: { roomId, studentId, status: 'PENDING' }, <span class="tok-comment">// giu ket noi ~3 ms roi tra ngay</span>
});
try {
  const res = await fetch('https://payment-gateway.example/charge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': booking.id },
    body,
    signal: AbortSignal.timeout(5_000), <span class="tok-comment">// het gio se nem TimeoutError; luon chot timeout goi ngoai</span>
  });
  if (res.ok) {
    const data = await res.json();
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'CONFIRMED', ref: data.id }, <span class="tok-comment">// giu ket noi ~3 ms roi tra ngay</span>
    });
  } else if (res.status &gt;= 400 &amp;&amp; res.status &lt; 500) {
    <span class="tok-comment">// Cong thanh toan tu choi ro rang (4xx) -&gt; an toan de danh dau FAILED</span>
    await prisma.booking.update({ where: { id: booking.id }, data: { status: 'FAILED' } });
  }
  <span class="tok-comment">// Gap 5xx: GIU NGUYEN PENDING — cong co the da tru tien; doi soat qua webhook/worker nen</span>
} catch (err) {
  <span class="tok-comment">// Loi mang hoac AbortSignal timeout: KHONG danh dau FAILED! Giu PENDING de doi soat.</span>
  logger.warn({ bookingId: booking.id, err }, 'chua ro ket qua thanh toan; cho webhook/worker doi soat');
}

<span class="tok-comment">// DATABASE_URL cua Prisma (chi dung tham so co that; pool_timeout tinh bang GIAY):</span>
<span class="tok-comment">// postgresql://app:pw@db:5432/labflow?connection_limit=10&amp;pool_timeout=5</span>
<span class="tok-comment">// Dat timeout PostgreSQL tren role (Prisma &amp; libpq KHONG co query param ?statement_timeout=...):</span>
<span class="tok-comment">//   ALTER ROLE app SET statement_timeout = '3s';</span>
<span class="tok-comment">//   ALTER ROLE app SET idle_in_transaction_session_timeout = '15s';</span>
<span class="tok-comment">// (Neu ket noi truc tiep khong qua PgBouncer transaction mode, co the dung ?options=-c%20statement_timeout%3D3000.)</span>
<span class="tok-comment">// Ben Spring Boot: tach loi goi RestClient/WebClient khoi ham @Transactional;</span>
<span class="tok-comment">// dat spring.datasource.hikari.maximum-pool-size=10 va connection-timeout=5000 (ms).</span></code></pre>

<p><strong>Đừng bỏ qua đánh đổi tính nguyên tử (atomicity) khi tách giao dịch thanh toán:</strong> trả kết nối CSDL trước khi gọi cổng thanh toán giúp cứu sống pool kết nối, nhưng bạn không còn một giao dịch "được ăn cả, ngã về không" bao trùm cả API ngoài nữa. Nếu <code>AbortSignal.timeout(5_000)</code> nổ hoặc đứt mạng <em>sau khi</em> cổng đã trừ tiền mà bạn vội cập nhật đơn thành <code>FAILED</code>, khách sẽ bị mất tiền oan! Vì thế nhánh <code>DUNG</code> luôn gửi kèm <code>Idempotency-Key: booking.id</code>, chỉ chuyển sang <code>FAILED</code> khi cổng trả lỗi <code>4xx</code> rõ ràng, và giữ nguyên <code>PENDING</code> khi timeout/lỗi mạng để webhook hoặc worker đối soát nền chốt trạng thái cuối (ta thiết kế trọn vẹn máy trạng thái và đối soát thanh toán ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pool đang timeout, tăng <code>connection_limit</code> từ 10 lên 80 cho rộng!"</strong> Khi pool nghẽn vì truy vấn chậm (thiếu chỉ mục, quét toàn bảng), tăng <code>connection_limit</code> chỉ dời hàng đợi từ app Node.js thẳng vào bộ lập lịch CPU và trình quản lý khoá của PostgreSQL. Trên VPS 4 nhân, 80 tiến trình backend giành nhau 4 nhân làm tăng mạnh chuyển ngữ cảnh và tranh chấp trang dữ liệu, khiến p99 <strong>tệ hơn nữa</strong> — chưa kể nếu chạy 2 container backend thì <code>2 &times; 80 = 160</code> đập vỡ trần mặc định <code>max_connections = 100</code> của PostgreSQL. Bạn sẽ thấy đúng hiện tượng suy giảm này được minh hoạ ở Demo 3 (V1 so với V2). Hãy giảm thời gian truy vấn <code>W</code> trước; chỉ nâng <code>C</code> khi CPU và đĩa của CSDL đã đo thấy còn dư địa.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đặt <code>idle_in_transaction_session_timeout</code>.</strong> Ngay cả khi không gọi HTTP bên ngoài, chỉ cần một lỗi code mở <code>BEGIN</code> rồi quên <code>COMMIT/ROLLBACK</code> ở nhánh <code>return</code> sớm hay ngoại lệ chưa bắt sẽ làm rò rỉ kết nối ở trạng thái <code>idle in transaction</code> — làm chết đói pool, giữ khoá, và khi đã ghi dữ liệu thì chặn luôn <code>VACUUM</code> của PostgreSQL. Luôn cấu hình <code>idle_in_transaction_session_timeout</code> (ví dụ <code>15s</code>) và <code>statement_timeout</code> (ví dụ <code>5s</code>) ngay trên role ứng dụng để một lỗi code không thể làm treo cả cơ sở dữ liệu.</p></div>

<h3>3. Bản đồ 5 loại nút thắt: CPU, bộ nhớ, đĩa, mạng và kết nối</h3>

<p>Pool kết nối thường là nút thắt số 1, nhưng không phải duy nhất. Khi một endpoint chậm, nguyên nhân gốc gần như luôn rơi vào một trong <strong>5 tài nguyên hữu hạn</strong>. Kỹ sư vận hành (SRE) chẩn đoán có bài bản theo <strong>phương pháp USE</strong> của Brendan Gregg — kiểm tra đủ 3 thứ: <strong>U</strong>tilization (mức sử dụng), <strong>S</strong>aturation (độ bão hoà / hàng đợi) và <strong>E</strong>rrors (lỗi) cho từng tài nguyên — kết hợp <strong>phương pháp RED</strong> (<strong>R</strong>ate — tốc độ request, <strong>E</strong>rrors — tỉ lệ lỗi, <strong>D</strong>uration — phân vị độ trễ) ở mặt tiền API (xem sâu lệnh nhân Linux ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-5-use-red">OS for Developers — 15.1 USE, RED và 60 giây đầu</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash — 14.2 Hiệu năng theo phương pháp USE</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Mạng &amp; Proxy</span><span class="lz-v">Băng thông card mạng NIC (Mbps), socket TCP/cổng tạm, bắt tay TLS, timeout của proxy (nginx, Cloudflare cắt lỗi 524 sau ~100–125 giây), payload trả thừa.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Pool kết nối</span><span class="lz-v">Suất pool PostgreSQL (<code>connection_limit</code> / HikariCP), kết nối Redis, socket HTTP keep-alive tới API hạ nguồn. Thường gãy đầu tiên ngay cả khi CPU &lt; 20%.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CPU &amp; Event Loop</span><span class="lz-v">Luồng JS đơn của Node.js (JSON lớn, nén đồng bộ, regex, sắp xếp), threadpool libuv (4 luồng), hoặc CPU PostgreSQL quét bảng không chỉ mục.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bộ nhớ &amp; GC</span><span class="lz-v">Heap V8 / JVM phình dần, nhịp dừng dọn rác Garbage Collection (GC), Linux page cache bị đẩy ra đĩa, container bị giết OOM (<code>exit 137</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Đĩa I/O &amp; Dung lượng</span><span class="lz-v">Trần xả đĩa bền <code>fsync</code>/WAL (IOPS), đọc đĩa ngẫu nhiên khi tập dữ liệu nóng vượt RAM, hoặc đầy 100% ổ đĩa (<code>ENOSPC</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tài nguyên</th>
      <th>Dấu vân tay (Chỉ số nào đang kêu cứu)</th>
      <th>Thủ phạm kinh điển trên stack Node.js / VPS</th>
      <th>Cách sửa đầu tiên (rẻ nhất, hiệu quả nhất)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>CPU</strong></td>
      <td><code>cpu/1core &approx; 100%</code>, <code>monitorEventLoopDelay</code> p99 cao, hàng chờ chạy Linux (load avg &gt; số nhân).</td>
      <td>Nén đồng bộ (<code>gzipSync</code> mức 9), <code>JSON.stringify</code> khổng lồ, vòng lặp N+1 trong JS, truy vấn DB quét toàn bảng.</td>
      <td>Đẩy việc tính nặng khỏi event loop, hạ mức nén hoặc để nginx/Cloudflare nén, thêm chỉ mục DB rồi mới tăng số worker.</td>
    </tr>
    <tr>
      <td><strong>Bộ nhớ (Memory)</strong></td>
      <td><code>heapUsed</code> / RSS tăng đều không giảm, gai độ trễ do GC, đẩy sang swap liên tục, container chết <code>exit 137</code>.</td>
      <td>Cache trong RAM không giới hạn (thiếu LRU/TTL), nạp 50.000 dòng vào JS mới phân trang, chạy build Docker ngay trên VPS production.</td>
      <td>Phân trang bằng SQL <code>LIMIT</code>/cursor, chốt trần mọi cache (số mục + TTL) hoặc đẩy sang Redis, tách build khỏi VPS, stream tệp lớn.</td>
    </tr>
    <tr>
      <td><strong>Đĩa (Disk I/O)</strong></td>
      <td>Tổng thời gian chờ (wall time) rất cao nhưng CPU lại <strong>thấp</strong> (<code>%iowait</code> cao), hàng chờ <code>iostat</code> &gt; 1, hoặc lỗi <code>no space left on device</code>.</td>
      <td>Ghi bền lẻ tẻ (1 lần <code>fsync</code> cho mỗi dòng), tập nóng DB tràn khỏi RAM, log không xoay vòng / cache Docker làm đầy đĩa.</td>
      <td>Gộp lô (batch) ghi trong một giao dịch/hàng đợi, thêm chỉ mục giảm trang đọc, đưa ảnh/video lên R2/S3, bật dọn log và đĩa tự động.</td>
    </tr>
    <tr>
      <td><strong>Mạng (Network)</strong></td>
      <td>CPU và DB đều khoẻ, nhưng client nhận chậm; băng thông ra sát trần Mbps của NIC; proxy báo lỗi <code>524</code>/<code>504</code>.</td>
      <td>Lấy thừa dữ liệu (over-fetching) <code>SELECT *</code> trả 150 KB JSON trong khi giao diện cần 1,5 KB, không bật gzip/Brotli, thiếu HTTP keep-alive, giữ request AI chạy quá lâu.</td>
      <td>Chỉ lấy đúng cột cần hiển thị + phân trang, bật nén ở edge/nginx, tái sử dụng kết nối TCP (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">netdev-4-5</a>), stream hoặc đưa việc lâu ra hàng đợi nền.</td>
    </tr>
    <tr>
      <td><strong>Kết nối (Connections)</strong></td>
      <td>CPU thấp, RAM phẳng, từng câu SQL chạy nhanh, nhưng <code>poolWaitMs</code> chiếm gần hết p99 và nổ lỗi <code>pool_timeout</code> / <code>too many clients</code>.</td>
      <td>Gọi HTTP ngoài trong giao dịch DB, câu SQL chậm chiếm suất lâu, nhân nhiều bản app vượt trần <code>max_connections</code>.</td>
      <td>Trả kết nối DB trước khi gọi mạng ngoài, đánh chỉ mục câu chậm, giữ <code>số_tiến_trình &times; pool &lt; max_connections</code>, dùng PgBouncer chế độ transaction.</td>
    </tr>
  </tbody>
</table>

<p>Hãy <strong>nhìn tận mắt</strong> 5 dấu vân tay đó trên phần cứng thật. Demo 2 (<code>02-nam-nut-that-do-that.mjs</code>) chạy 5 bài tải độc lập trong cùng một tiến trình Node.js và đo đồng thời 5 tín hiệu: thời gian thực tế trôi qua (<code>wall_ms</code>), thời gian CPU thật (<code>process.cpuUsage()</code>), tỉ lệ bão hoà trên 1 nhân (<code>cpu/1c</code>), độ trễ nghẽn event loop (<code>monitorEventLoopDelay</code> p99) và lượng RAM heap giữ lại (<code>+heapMB</code>). Lưu ý bài Disk I/O ghi vào <code>BENCH_DIR ?? process.cwd()</code> bằng <code>fh.datasync()</code> bất đồng bộ để xả xuống đĩa bền qua threadpool libuv mà không chặn luồng JS:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/02-nam-nut-that-do-that.mjs</span>
<span class="tok-comment">// Do thuc te 5 dang nut that (CPU, Bo nho/GC, Dia I/O, Mang/Payload, Pool ket noi)</span>
<span class="tok-comment">// tren cung mot tien trinh Node.js de so sanh "dau van tay chi so" cua tung loai.</span>

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

const nextTickTurn = () =&gt; new Promise((resolve) =&gt; setImmediate(resolve));

async function profileWorkload(name, fn) {
  await new Promise((r) =&gt; setTimeout(r, 20));
  const h = monitorEventLoopDelay({ resolution: 5 });
  h.enable();
  const cpu0 = process.cpuUsage();
  const mem0 = process.memoryUsage();
  const t0 = performance.now();

  const detail = await fn();

  const wallMs = performance.now() - t0;
  const cpu = process.cpuUsage(cpu0);
  const mem1 = process.memoryUsage();
  h.disable();

  const cpuTotalMs = (cpu.user + cpu.system) / 1000;
  const cpuPctOf1Core = wallMs &gt; 0 ? (cpuTotalMs / wallMs) * 100 : 0;
  const elP99Ms = h.percentile(99) / 1e6;
  const heapDeltaMb = (mem1.heapUsed - mem0.heapUsed) / (1024 * 1024);

  return { name, wallMs, cpuTotalMs, cpuPctOf1Core, elP99Ms, heapDeltaMb, detail };
}

class AsyncPool {
  constructor(maxSize, timeoutMs = 1500) {
    this.maxSize = maxSize;
    this.timeoutMs = timeoutMs;
    this.inUse = 0;
    this.queue = [];
  }
  acquire() {
    if (this.inUse &lt; this.maxSize) {
      this.inUse++;
      return Promise.resolve({ waitMs: 0 });
    }
    const t0 = performance.now();
    return new Promise((resolve, reject) =&gt; {
      const waiter = { resolve, reject, t0, timer: null };
      waiter.timer = setTimeout(() =&gt; {
        const idx = this.queue.indexOf(waiter);
        if (idx &gt;= 0) this.queue.splice(idx, 1);
        reject(new Error('POOL_TIMEOUT'));
      }, this.timeoutMs);
      this.queue.push(waiter);
    });
  }
  release() {
    if (this.queue.length &gt; 0) {
      const waiter = this.queue.shift();
      clearTimeout(waiter.timer);
      waiter.resolve({ waitMs: performance.now() - waiter.t0 });
    } else {
      this.inUse--;
    }
  }
}

const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-2-five-'));
const walPath = path.join(tmpDir, 'durable-log.bin');

try {
  console.log('=== DEMO 2: DAU VAN TAY CHI SO CUA 5 LOAI NUT THAT (1 LAN CHAY) ===');
  console.log(
    &#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version} | &#36;{os.cpus().length} CPU logical&#96;,
  );
  console.log('');

  const bigRows = Array.from({ length: 700 }, (_, i) =&gt; ({
    id: &#96;bk_&#36;{100000 + i}&#96;,
    roomCode: &#96;LAB-&#36;{['ALPHA', 'BETA', 'GAMMA', 'DELTA'][i % 4]}-&#36;{(i % 20) + 1}&#96;,
    studentId: &#96;SE&#36;{180000 + (i % 5000)}&#96;,
    date: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}&#96;,
    status: i % 5 === 0 ? 'CONFIRMED' : 'PENDING',
    notes: &#96;Lab session detail #&#36;{i} equipment checkout checklist and instructor comments &#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  const bigJsonBuf = Buffer.from(JSON.stringify(bigRows));
  const slimRows = bigRows.slice(0, 20).map((r) =&gt; ({
    id: r.id,
    roomCode: r.roomCode,
    date: r.date,
    status: r.status,
  }));
  const slimJsonBuf = Buffer.from(JSON.stringify(slimRows));
  <span class="tok-comment">// Tinh truoc kich thuoc payload nen ben ngoai profileWorkload de khong lam nhieu chi so CPU cua bai do Mang</span>
  const gzBig = zlib.gzipSync(bigJsonBuf, { level: 6 });
  const gzSlim = zlib.gzipSync(slimJsonBuf, { level: 6 });
  const rawMbpsAt200 = (bigJsonBuf.length * 8 * 200) / 1e6;
  const gzBigMbpsAt200 = (gzBig.length * 8 * 200) / 1e6;
  const gzSlimMbpsAt200 = (gzSlim.length * 8 * 200) / 1e6;
  const nicMbps = 100;
  const drainMsPerResp = ((bigJsonBuf.length * 8) / (nicMbps * 1e6)) * 1000;

  <span class="tok-comment">// 1. CPU-bound: 15 handler nen gzipSync muc 9 chan event loop</span>
  const rCpu = await profileWorkload('1. CPU-bound (gzipSync lv9)', async () =&gt; {
    let bytes = 0;
    for (let i = 0; i &lt; 15; i++) {
      for (let k = 0; k &lt; 8; k++) {
        bytes += zlib.gzipSync(bigJsonBuf, { level: 9 }).length;
      }
      await nextTickTurn();
    }
    return &#96;15 handler chan EL, nen &#36;{(bigJsonBuf.length / 1024).toFixed(0)}KB -&gt; &#36;{(bytes / 120 / 1024).toFixed(1)}KB&#96;;
  });

  <span class="tok-comment">// 3. Disk I/O: 60 lan ghi 4 KB + datasync bat dong bo qua threadpool libuv</span>
  const rDisk = await profileWorkload('3. Disk I/O (60x write+datasync)', async () =&gt; {
    const fh = await fsp.open(walPath, 'w');
    const chunk = Buffer.alloc(4096, 0x41);
    try {
      for (let i = 0; i &lt; 60; i++) {
        await fh.write(chunk, 0, chunk.length, i * 4096);
        await fh.datasync();
      }
    } finally {
      await fh.close();
    }
    return '60 lan xa dia that (bat dong bo qua libuv)';
  });
  rDisk.detail = &#96;60 lan xa dia that (TB &#36;{(rDisk.wallMs / 60).toFixed(2)} ms/lan)&#96;;

  <span class="tok-comment">// 4. Network/Payload: mo phong cho xa 20 payload 137 KB bat dong bo qua NIC 100 Mbps (CPU ranh)</span>
  const rNet = await profileWorkload('4. Network/Payload (over-fetch)', async () =&gt; {
    for (let i = 0; i &lt; 20; i++) {
      JSON.stringify(slimRows);
      await new Promise((r) =&gt; setTimeout(r, drainMsPerResp));
    }
    return &#96;200 req/s: raw=&#36;{rawMbpsAt200.toFixed(1)}Mbps | gzFull=&#36;{gzBigMbpsAt200.toFixed(1)}Mbps | gzSlim20=&#36;{gzSlimMbpsAt200.toFixed(2)}Mbps&#96;;
  });

  <span class="tok-comment">// 5. Pool ket noi: 60 request dong thoi di qua pool 6 suat, moi query cho I/O 25 ms</span>
  const rPool = await profileWorkload('5. Connection pool (60 req / pool 6)', async () =&gt; {
    const pool = new AsyncPool(6, 2000);
    const waits = [];
    const totals = [];
    await Promise.all(
      Array.from({ length: 60 }, async () =&gt; {
        const tReq = performance.now();
        const { waitMs } = await pool.acquire();
        try {
          await new Promise((res) =&gt; setTimeout(res, 25));
        } finally {
          pool.release();
        }
        waits.push(waitMs);
        totals.push(performance.now() - tReq);
      }),
    );
    waits.sort((a, b) =&gt; a - b);
    totals.sort((a, b) =&gt; a - b);
    return &#96;wait_p99=&#36;{percentile(waits, 99).toFixed(1)}ms | total_p99=&#36;{percentile(totals, 99).toFixed(1)}ms (query chi 25ms)&#96;;
  });

  <span class="tok-comment">// 2. Memory-bound: chay cuoi cung de tranh GC nhieu phep do khac</span>
  const leakyCache = [];
  const rMem = await profileWorkload('2. Memory-bound (cache vo han)', async () =&gt; {
    for (let i = 0; i &lt; 20; i++) {
      for (let k = 0; k &lt; 20; k++) {
        leakyCache.push(bigRows.map((x) =&gt; ({ ...x, tag: &#96;req-&#36;{i}-&#36;{k}&#96; })));
      }
      await nextTickTurn();
    }
    return &#96;giu &#36;{leakyCache.length} ban sao (~&#36;{leakyCache.length * bigRows.length} object) trong heap&#96;;
  });

  const rows = [rCpu, rMem, rDisk, rNet, rPool];
  console.log(
    'Loai nut that                        | wall_ms | cpu_ms | cpu/1c | EL_p99  | +heapMB | Ghi chu do duoc',
  );
  console.log(
    '-------------------------------------+---------+--------+--------+---------+---------+---------------------------------------------------------',
  );
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.name.padEnd(36)} | &#36;{r.wallMs.toFixed(1).padStart(7)} | &#36;{r.cpuTotalMs.toFixed(1).padStart(6)} | &#36;{r.cpuPctOf1Core.toFixed(0).padStart(5)}% | &#36;{r.elP99Ms.toFixed(1).padStart(5)}ms | &#36;{r.heapDeltaMb.toFixed(1).padStart(7)} | &#36;{r.detail}&#96;,
    );
  }
  console.log('');
  console.log('Cach doc dau van tay:');
  console.log('- CPU-bound:     cpu/1c ~100% + EL_p99 tang vot -&gt; luong chinh dang ban tinh toan.');
  console.log('- Memory-bound:  +heapMB tang manh (khong giam) + GC gay tre EL -&gt; ro ri hoac nap thua RAM.');
  console.log('- Disk I/O:      wall_ms cao nhung cpu/1c thap + EL_p99 thap -&gt; tien trinh dang cho dia xa du lieu.');
  console.log('- Network:       CPU/DB ranh nhung raw payload 200 req/s vuot 100 Mbps NIC -&gt; can giam cot + nen.');
  console.log('- Pool ket noi:  cpu/1c ~0%, +heapMB ~0, query chi 25ms nhung total_p99 &gt;200ms vi cho suat pool.');
  if (leakyCache.length === -1) console.log('unreachable');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả một lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — con số mili-giây trên máy bạn và VPS sẽ khác, nhưng <em>dấu vân tay</em> giữa 5 dòng giữ nguyên):</p>
<div class="out">=== DEMO 2: DAU VAN TAY CHI SO CUA 5 LOAI NUT THAT (1 LAN CHAY) ===
Moi truong: darwin arm64 | Node v26.8.1 | 10 CPU logical

Loai nut that                        | wall_ms | cpu_ms | cpu/1c | EL_p99  | +heapMB | Ghi chu do duoc
-------------------------------------+---------+--------+--------+---------+---------+---------------------------------------------------------
1. CPU-bound (gzipSync lv9)          |   287.7 |  283.5 |    99% |  21.7ms |     0.5 | 15 handler chan EL, nen 137KB -&gt; 11.4KB
2. Memory-bound (cache vo han)       |    42.6 |  109.4 |   257% |   6.6ms |    38.4 | giu 400 ban sao (~280000 object) trong heap
3. Disk I/O (60x write+datasync)     |   328.4 |   20.1 |     6% |   6.4ms |     0.3 | 60 lan xa dia that (TB 5.47 ms/lan)
4. Network/Payload (over-fetch)      |   233.3 |    2.7 |     1% |   6.4ms |     0.1 | 200 req/s: raw=225.1Mbps | gzFull=19.7Mbps | gzSlim20=0.49Mbps
5. Connection pool (60 req / pool 6) |   257.4 |    2.6 |     1% |   6.4ms |     0.2 | wait_p99=231.7ms | total_p99=257.0ms (query chi 25ms)

Cach doc dau van tay:
- CPU-bound:     cpu/1c ~100% + EL_p99 tang vot -&gt; luong chinh dang ban tinh toan.
- Memory-bound:  +heapMB tang manh (khong giam) + GC gay tre EL -&gt; ro ri hoac nap thua RAM.
- Disk I/O:      wall_ms cao nhung cpu/1c thap + EL_p99 thap -&gt; tien trinh dang cho dia xa du lieu.
- Network:       CPU/DB ranh nhung raw payload 200 req/s vuot 100 Mbps NIC -&gt; can giam cot + nen.
- Pool ket noi:  cpu/1c ~0%, +heapMB ~0, query chi 25ms nhung total_p99 &gt;200ms vi cho suat pool.</div>

<p>Hãy đặt 4 dòng 1, 3, 4 và 5 cạnh nhau — chỉ riêng sự tương phản này sẽ cứu bạn hàng giờ trong kỳ OJT hay lần trực sự cố đầu tiên. Cả bốn đều mất khoảng <code>233–328 ms</code> thời gian thực, nên nhìn từ ngoài người dùng chỉ kêu "API chậm". Nhưng nhìn vào bên trong máy thì khác nhau một trời một vực: <strong>CPU-bound</strong> đốt trọn <code>99%</code> một nhân và kéo nghẽn event loop lên <code>21,7 ms</code>; <strong>Disk I/O</strong> chỉ ăn <code>6%</code> CPU vì tiến trình ngủ chờ <code>5,47 ms</code> mỗi lần <code>datasync</code>; <strong>Network/Payload</strong> (tính sẵn kích thước nén thực ở ngoài và mô phỏng chờ xả bất đồng bộ qua NIC 100 Mbps) chỉ tốn đúng <code>1%</code> CPU và <code>0,1 MB</code> heap nhưng <code>200 req/s</code> trả 137 KB JSON thô đòi <code>225,1 Mbps</code> — làm nghẽn cứng cổng 100 Mbps — trong khi cắt gọn còn 20 dòng + gzip giảm <strong>460 lần</strong> xuống chỉ còn <code>0,49 Mbps</code>; còn <strong>Pool kết nối</strong> cũng chỉ ăn <code>1%</code> CPU và <code>0,2 MB</code> heap nhưng hết <code>231,7 ms</code> trên tổng <code>257,0 ms</code> là ngồi chờ 1 trong 6 suất pool! Ở dòng 2, bộ dọn rác (GC) song song của V8 phải gọi thêm luồng phụ (<code>257%</code> CPU trên nhiều nhân) trong khi <code>+38,4 MB</code> vẫn ghim chặt trong heap.</p>

<div class="note-ct"><p><strong>Sự cố nút thắt THẬT đã xảy ra trên chính <code>cuongthai.com</code> (1 VPS 6 GB RAM):</strong> 5 nhóm trên không phải lý thuyết sách vở — trang này đã đụng 4 trong 5 loại ngay trên production:<br>
&bull; <strong>Bộ nhớ (<code>exit 137</code>):</strong> build ảnh Docker trực tiếp trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (OOM killer) khi build song song (xem cơ chế cgroup/OOM đo thật ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS for Developers — 8.4 Sự cố exit 137</a>). Cách sửa: build ảnh ở máy nhà (12 nhân / 31 GB), VPS chỉ kéo ảnh về và tráo container.<br>
&bull; <strong>Đĩa (18/08/2026):</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB khi build Next.js, sau khi cache build Docker từng phình 7,6 GB trên chính ổ đĩa chứa PostgreSQL). Cách sửa: bỏ build trên VPS + đặt cron GitHub Actions dọn đĩa hằng tuần.<br>
&bull; <strong>Mạng / Timeout proxy:</strong> Cloudflare tự cắt request HTTP chạy quá khoảng <code>100–125 giây</code> với lỗi <code>524</code>, nên việc AI chạy lâu không thể giữ một request chờ — buộc phải chuyển sang stream hoặc chạy nền.<br>
&bull; <strong>Bẫy chẩn đoán nhầm vì tranh chấp tải:</strong> lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi oan là "model AI hỏng", trước khi kiểm lại mới phát hiện lúc đó có phép đo khác chạy chồng trên cùng cổng. Đo lại lúc vắng thì chạy bình thường.</p></div>

<p>Các hệ thống lớn cũng đụng đúng 5 bức tường này ở quy mô lớn hơn: khi <strong>HealthCare.gov</strong> ra mắt ngày 1/10/2013, nhiều nút thắt chưa được đo trước từ phiên đăng nhập, dịch vụ hậu trường tới CSDL cùng lúc bão hoà khiến trang gần như không dùng được; đợt mở bán trước vé tour Taylor Swift của <strong>Ticketmaster</strong> ngày 15/11/2022 quá tải toàn bộ luồng xếp hàng và giữ vé; còn theo blog kỹ thuật chính thức của <strong>Discord</strong> (2017 &rarr; 2023), một động lực lớn buộc họ rời Cassandra (chạy trên JVM) sang ScyllaDB (C++) khi lưu hàng nghìn tỉ tin nhắn chính là các nhịp dừng <strong>Garbage Collection (bộ nhớ/GC)</strong> và phân vùng nóng làm độ trễ đuôi giật mạnh.</p>

<p>Khi SSH vào VPS Linux + PostgreSQL thật để soi đủ 5 tài nguyên trong 60 giây đầu, hãy chạy bộ lệnh kiểm tra sau (đoạn lệnh minh hoạ — không chạy trong bài vì máy soạn là macOS không có VPS Linux/PostgreSQL đích; dấu vân tay tương đương đã chạy đo ở Demo 2 và Demo 3):</p>

<pre><code class="language-bash"><span class="tok-comment"># Bo lenh USE 60 giay tren VPS Linux that (khong chay trong sandbox bai nay)</span>
vmstat 1 5              <span class="tok-comment"># r (hang cho CPU), us/sy/wa (CPU vs cho dia I/O), si/so (swap)</span>
free -h                 <span class="tok-comment"># RAM con trong va page cache cua Linux</span>
iostat -xz 1 5          <span class="tok-comment"># await (ms cho dia), aqu-sz (hang doi dia), %util</span>
df -h &amp;&amp; df -i          <span class="tok-comment"># dung luong dia &amp; inode truoc khi ENOSPC ha guc PostgreSQL</span>
ss -s                   <span class="tok-comment"># so luong socket TCP (ESTABLISHED, TIME-WAIT)</span>

<span class="tok-comment"># PostgreSQL: cat bo query param rieng cua Prisma (?connection_limit=... / ?schema=...) hoac dung &#36;DIRECT_URL</span>
<span class="tok-comment"># vi psql/libpq se bao loi &quot;invalid URI query parameter&quot; neu URL chua tham so cua Prisma</span>
psql &quot;&#36;{DATABASE_URL%%&#92;?*}&quot; -c &quot;
  SELECT state, wait_event_type, wait_event, count(*)
  FROM pg_stat_activity
  GROUP BY 1, 2, 3
  ORDER BY 4 DESC;
&quot;
<span class="tok-comment"># PostgreSQL: soi ke hoach thuc thi that va so trang doc cua cau SQL cham</span>
psql &quot;&#36;{DATABASE_URL%%&#92;?*}&quot; -c &quot;
  EXPLAIN (ANALYZE, BUFFERS)
  SELECT id, slot_hour, student_code, status
  FROM bookings WHERE room_id = 'LAB-1' AND slot_date = '2026-12-01'
  ORDER BY slot_hour ASC LIMIT 20;
&quot;</code></pre>

<h3>4. Đo một endpoint thật từ đầu đến cuối — tìm đúng nút thắt rồi mới sửa</h3>

<p>Đừng bao giờ tối ưu theo cảm tính. Hãy đi đúng 5 bước của <strong>Vòng săn nút thắt (Bottleneck Hunt Loop)</strong> — dù bạn đang sửa route chậm trong đồ án SWP391 hay làm ticket OJT ở FPT Software (muốn soi flame graph tới từng dòng code Node.js, đọc thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-2-nut-that-that-su">Node.js — 16.2 Thời gian thật sự nằm ở đâu</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghi mốc nền lặp lại được (baseline)</div><div class="lz-nsub">Đo <code>req/s</code>, <code>p50</code>, <code>p99</code>, tỉ lệ lỗi và kích thước payload với mức đồng thời và cỡ dữ liệu cố định — đừng tin một lần bấm curl bằng tay.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chẻ nhỏ tổng độ trễ theo từng chặng</div><div class="lz-nsub">Đo riêng <code>poolWaitMs</code>, <code>dbQueryMs</code> và <code>serializeMs</code>. Chỉ nhìn tổng thời gian thì bạn đang bay mù.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ mặt ĐÚNG chặng chiếm tỉ trọng lớn nhất</div><div class="lz-nsub">Nếu <code>poolWaitMs</code> chiếm 90% độ trễ, phải hỏi <em>vì sao</em> suất pool bị giữ lâu (SQL chậm hay gọi HTTP ngoài) trước khi đụng vào <code>pool_size</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sửa ĐÚNG MỘT thứ rồi đo lại</div><div class="lz-nsub">Áp một thay đổi (ví dụ thêm chỉ mục ghép + <code>LIMIT 20</code>), chạy lại đúng kịch bản đó và xác nhận cả thông lượng lẫn p99 đều tốt hơn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dừng lại khi đã vượt SLO có biên an toàn</div><div class="lz-nsub">Sửa xong nút thắt #1 luôn lộ ra nút thắt #2. Hãy dừng tối ưu khi p99 và trần QPS đã vượt SLO của bạn gấp 2&times;–3&times;.</div></div></div>
</div>

<p>Ta hãy chạy đúng 5 bước đó lên một endpoint thật của LabFlow — <code>GET /api/bookings/search?roomId=...&amp;date=...</code> — gắn với cơ sở dữ liệu <strong>SQLite 40.000 dòng thật</strong> (<code>node:sqlite</code>, không cần cài gói npm; chạy không cần cờ từ Node 22.13 / 23.4; với Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>) qua một pool kết nối bất đồng bộ. Vì SQLite chạy đồng bộ trong cùng tiến trình chứ không sinh nhiều tiến trình OS như PostgreSQL, Demo 3 kết hợp truy vấn SQLite thật với một hệ số mô phỏng tranh chấp 4 nhân (<code>contentionFactor</code>) khi số kết nối vượt 4 nhân, đồng thời bấm giờ trọn bước DB bằng <code>performance.now()</code> kèm <code>monitorEventLoopDelay</code> để không bỏ lọt độ trễ chờ event loop. Ta đo 4 phiên bản trên cùng máy, cùng dữ liệu:</p>
<ul>
  <li><strong>V1 (Mốc nền — lỗi thật hay gặp):</strong> thiếu chỉ mục trên <code>(room_id, slot_date)</code>, lấy hết mọi dòng khớp kèm cột <code>notes</code> dài, giữ suất pool suốt lúc <code>JSON.stringify</code>, <code>pool = 8</code>.</li>
  <li><strong>V2 (Đoán mò):</strong> giữ nguyên câu SQL chậm, chỉ tăng mù <code>pool = 32</code> (kết hợp quét SQLite thật với hệ số mô phỏng tranh chấp 4 nhân).</li>
  <li><strong>V3 (Sửa trúng gốc):</strong> giữ nguyên <code>pool = 8</code>, thêm chỉ mục ghép <code>(room_id, slot_date, slot_hour)</code>, chỉ lấy 4 cột giao diện cần kèm <code>LIMIT 20</code>, và trả suất pool <em>trước khi</em> đóng gói JSON.</li>
  <li><strong>V4 (Nút thắt #2 lộ diện):</strong> giữ nguyên DB nhanh như V3, rồi ai đó gắn thêm khối gợi ý 75 KB nén đồng bộ bằng <code>gzipSync({ level: 9 })</code> ngay trên luồng chính!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-2-nut-that/03-do-endpoint-that-va-sua.mjs</span>
<span class="tok-comment">// Do endpoint GET /api/bookings/search tren 40.000 dong SQLite that qua 4 phien ban (V1 -&gt; V4),</span>
<span class="tok-comment">// bam gio tron poolWaitMs, dbQueryMs (bang performance.now), serializeMs va el_p99.</span>
<span class="tok-comment">// Node 22.13+ / 23.4+ (Node 22.5-22.12 them co --experimental-sqlite).</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { performance, monitorEventLoopDelay } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

function avg(arr) {
  return arr.length ? arr.reduce((s, x) =&gt; s + x, 0) / arr.length : 0;
}

class ConnectionPool {
  constructor(size, timeoutMs) {
    this.size = size;
    this.timeoutMs = timeoutMs;
    this.inUse = 0;
    this.waiters = [];
  }
  acquire() {
    if (this.inUse &lt; this.size) {
      this.inUse++;
      return Promise.resolve({ waitMs: 0 });
    }
    const t0 = performance.now();
    return new Promise((resolve, reject) =&gt; {
      const w = { resolve, reject, t0, timer: null };
      w.timer = setTimeout(() =&gt; {
        const i = this.waiters.indexOf(w);
        if (i &gt;= 0) this.waiters.splice(i, 1);
        reject(new Error('503_POOL_TIMEOUT'));
      }, this.timeoutMs);
      this.waiters.push(w);
    });
  }
  release() {
    if (this.waiters.length &gt; 0) {
      const w = this.waiters.shift();
      clearTimeout(w.timer);
      w.resolve({ waitMs: performance.now() - w.t0 });
    } else {
      this.inUse--;
    }
  }
}

function runDbStep(stmt, params, activeConnections, effectiveCores) {
  const t0 = performance.now();
  const rows = stmt.all(...params);
  const realQueryMs = performance.now() - t0;
  <span class="tok-comment">// Mo phong 1 ms RTT noi bo + tranh chap CPU/khoa backend Postgres khi activeConnections &gt; so nhan</span>
  const contentionFactor =
    activeConnections &gt; effectiveCores
      ? 1 + (activeConnections - effectiveCores) * 0.14
      : 1;
  const extraWaitMs = 1.0 + realQueryMs * (contentionFactor - 1);
  return { rows, realQueryMs, extraWaitMs };
}

async function runLoadDriver({
  label,
  concurrency,
  totalRequests,
  poolSize,
  poolTimeoutMs,
  effectiveCores,
  handler,
}) {
  const pool = new ConnectionPool(poolSize, poolTimeoutMs);
  const metrics = { poolWait: [], dbQuery: [], serialize: [], total: [], bytes: 0, ok: 0, err503: 0 };
  let issued = 0;
  const elHist = monitorEventLoopDelay({ resolution: 5 });
  elHist.enable();
  const tStart = performance.now();

  async function worker() {
    while (true) {
      const reqId = issued++;
      if (reqId &gt;= totalRequests) break;
      const roomId = &#96;LAB-&#36;{(reqId % 25) + 1}&#96;;
      const slotDate = &#96;2026-12-&#36;{String((reqId % 20) + 1).padStart(2, '0')}&#96;;
      const tReq = performance.now();
      try {
        const res = await handler({ roomId, slotDate, pool, effectiveCores });
        metrics.ok++;
        metrics.poolWait.push(res.poolWaitMs);
        metrics.dbQuery.push(res.dbQueryMs);
        metrics.serialize.push(res.serializeMs);
        metrics.total.push(performance.now() - tReq);
        metrics.bytes += res.payloadBytes;
      } catch (e) {
        if (e.message === '503_POOL_TIMEOUT') metrics.err503++;
        else throw e;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () =&gt; worker()));
  const elapsedSec = (performance.now() - tStart) / 1000;
  elHist.disable();
  const elP99 = elHist.percentile(99) / 1e6;
  for (const k of ['poolWait', 'dbQuery', 'serialize', 'total']) metrics[k].sort((a, b) =&gt; a - b);

  return {
    label,
    ok: metrics.ok,
    err503: metrics.err503,
    rps: metrics.ok / elapsedSec,
    avgWait: avg(metrics.poolWait),
    avgDb: avg(metrics.dbQuery),
    avgSer: avg(metrics.serialize),
    elP99,
    avgTotal: avg(metrics.total),
    p50: percentile(metrics.total, 50),
    p99: percentile(metrics.total, 99),
    avgKb: metrics.ok ? metrics.bytes / metrics.ok / 1024 : 0,
  };
}

const ROW_COUNT = Number(process.env.ROW_COUNT ?? 40_000);
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 32);
const TOTAL_REQS = Number(process.env.TOTAL_REQS ?? 240);
const POOL_TIMEOUT = Number(process.env.POOL_TIMEOUT_MS ?? 400);
const EFFECTIVE_CORES = Number(process.env.EFFECTIVE_CORES ?? 4);

const benchBase = process.env.BENCH_DIR ?? process.cwd();
const tmpDir = fs.mkdtempSync(path.join(benchBase, '.sysd-1-2-endpoint-'));
const dbPath = path.join(tmpDir, 'labflow.sqlite');

try {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
  db.exec(&#96;
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id TEXT NOT NULL,
      slot_date TEXT NOT NULL,
      slot_hour INTEGER NOT NULL,
      student_code TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT NOT NULL
    );
  &#96;);

  const insert = db.prepare(
    'INSERT INTO bookings (room_id, slot_date, slot_hour, student_code, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const longPad = 'equipment-checklist-oscilloscope-esp32-lab-safety-approved-'.repeat(4);

  db.exec('BEGIN');
  for (let i = 0; i &lt; ROW_COUNT; i++) {
    const roomId = &#96;LAB-&#36;{(i % 25) + 1}&#96;;
    const slotDate = &#96;2026-12-&#36;{String((i % 20) + 1).padStart(2, '0')}&#96;;
    const slotHour = 7 + (i % 10);
    const student = &#96;SE&#36;{180000 + (i % 6000)}&#96;;
    const status = i % 6 === 0 ? 'CANCELLED' : 'CONFIRMED';
    insert.run(roomId, slotDate, slotHour, student, status, &#96;&#36;{longPad}row-&#36;{i}&#96;);
  }
  db.exec('COMMIT');

  const stmtFullScan = db.prepare(
    'SELECT id, room_id, slot_date, slot_hour, student_code, status, notes FROM bookings WHERE room_id = ? AND slot_date = ? ORDER BY slot_hour ASC',
  );

  async function handlerSlow({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    try {
      const tDb = performance.now();
      const { rows, extraWaitMs } = runDbStep(
        stmtFullScan,
        [roomId, slotDate],
        pool.inUse,
        effectiveCores,
      );
      await new Promise((r) =&gt; setTimeout(r, extraWaitMs));
      const dbQueryMs = performance.now() - tDb;
      const tSer = performance.now();
      const body = JSON.stringify({ roomId, slotDate, total: rows.length, items: rows });
      const serializeMs = performance.now() - tSer;
      return {
        poolWaitMs: waitMs,
        dbQueryMs,
        serializeMs,
        payloadBytes: Buffer.byteLength(body),
      };
    } finally {
      pool.release();
    }
  }

  console.log('=== DEMO 3: DO ENDPOINT GET /api/bookings/search TRUOC VA SAU KHI SUA ===');
  console.log(
    &#96;Du lieu: &#36;{ROW_COUNT.toLocaleString('en-US')} dong SQLite | dong thoi=&#36;{CONCURRENCY} | tong=&#36;{TOTAL_REQS} req | pool_timeout=&#36;{POOL_TIMEOUT}ms | gia lap VPS &#36;{EFFECTIVE_CORES} nhan&#96;,
  );
  console.log(&#96;Moi truong: &#36;{os.platform()} &#36;{os.arch()} | Node &#36;{process.version}&#96;);
  console.log('');

  const rV1 = await runLoadDriver({
    label: 'V1: Khong index, SELECT *, pool=8',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerSlow,
  });

  const rV2 = await runLoadDriver({
    label: 'V2: Doan mo tang pool=32 (chua sua SQL)',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 32,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerSlow,
  });

  db.exec('CREATE INDEX idx_bookings_room_date_hour ON bookings (room_id, slot_date, slot_hour);');

  const stmtIndexedSlim = db.prepare(
    'SELECT id, slot_hour, student_code, status FROM bookings WHERE room_id = ? AND slot_date = ? ORDER BY slot_hour ASC LIMIT 20',
  );

  async function handlerFixed({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    let rows;
    let dbQueryMs;
    try {
      const tDb = performance.now();
      const step = runDbStep(stmtIndexedSlim, [roomId, slotDate], pool.inUse, effectiveCores);
      await new Promise((r) =&gt; setTimeout(r, step.extraWaitMs));
      rows = step.rows;
      dbQueryMs = performance.now() - tDb;
    } finally {
      pool.release();
    }
    const tSer = performance.now();
    const body = JSON.stringify({ roomId, slotDate, items: rows });
    const serializeMs = performance.now() - tSer;
    return {
      poolWaitMs: waitMs,
      dbQueryMs,
      serializeMs,
      payloadBytes: Buffer.byteLength(body),
    };
  }

  const rV3 = await runLoadDriver({
    label: 'V3: Index ghep + LIMIT 20 + pool=8',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerFixed,
  });

  const extraReport = Array.from({ length: 700 }, (_, i) =&gt; ({
    slot: i,
    room: &#96;LAB-&#36;{(i % 25) + 1}&#96;,
    hint: &#96;recommendation-schedule-conflict-analysis-&#36;{i}-&#36;{((i * 2654435761) &gt;&gt;&gt; 0).toString(36)}&#96;,
  }));
  async function handlerNextBottleneck({ roomId, slotDate, pool, effectiveCores }) {
    const { waitMs } = await pool.acquire();
    let rows;
    let dbQueryMs;
    try {
      const tDb = performance.now();
      const step = runDbStep(stmtIndexedSlim, [roomId, slotDate], pool.inUse, effectiveCores);
      await new Promise((r) =&gt; setTimeout(r, step.extraWaitMs));
      rows = step.rows;
      dbQueryMs = performance.now() - tDb;
    } finally {
      pool.release();
    }
    const tSer = performance.now();
    const raw = JSON.stringify({ roomId, slotDate, items: rows, extra: extraReport });
    const gz = zlib.gzipSync(Buffer.from(raw), { level: 9 });
    const serializeMs = performance.now() - tSer;
    return {
      poolWaitMs: waitMs,
      dbQueryMs,
      serializeMs,
      payloadBytes: gz.length,
    };
  }

  const rV4 = await runLoadDriver({
    label: 'V4: DB nhanh + nen gzipSync lv9 (75KB)',
    concurrency: CONCURRENCY,
    totalRequests: TOTAL_REQS,
    poolSize: 8,
    poolTimeoutMs: POOL_TIMEOUT,
    effectiveCores: EFFECTIVE_CORES,
    handler: handlerNextBottleneck,
  });

  const all = [rV1, rV2, rV3, rV4];
  console.log(
    'Phien ban                               |  ok/503 | req/s  | wait_tb |  db_tb  | ser_tb | el_p99  |   p50   |   p99   | payload',
  );
  console.log(
    '----------------------------------------+---------+--------+---------+---------+--------+---------+---------+---------+--------',
  );
  for (const r of all) {
    console.log(
      &#96;&#36;{r.label.padEnd(39)} | &#36;{String(r.ok).padStart(3)}/&#36;{String(r.err503).padEnd(3)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{r.avgWait.toFixed(1).padStart(5)}ms | &#36;{r.avgDb.toFixed(1).padStart(5)}ms | &#36;{r.avgSer.toFixed(2).padStart(4)}ms | &#36;{r.elP99.toFixed(1).padStart(5)}ms | &#36;{r.p50.toFixed(1).padStart(5)}ms | &#36;{r.p99.toFixed(1).padStart(5)}ms | &#36;{r.avgKb.toFixed(1).padStart(5)}KB&#96;,
    );
  }
  console.log('');
  console.log('Kiem chung Dinh luat Little tren V3 (mo hinh dong, c = ' + CONCURRENCY + '):');
  const expectedRpsV3 = CONCURRENCY / (rV3.avgTotal / 1000);
  console.log(&#96;- Thoi gian tron ven trung binh W_total = &#36;{rV3.avgTotal.toFixed(2)} ms&#96;);
  console.log(
    &#96;- Thong luong uoc tinh theo Little (c / W_total) = &#36;{expectedRpsV3.toFixed(1)} req/s vs do duoc = &#36;{rV3.rps.toFixed(1)} req/s&#96;,
  );
  console.log(
    &#96;- He so tang toc V1 -&gt; V3: &#36;{(rV3.rps / Math.max(0.1, rV1.rps)).toFixed(1)}x req/s, payload giam tu &#36;{rV1.avgKb.toFixed(1)}KB -&gt; &#36;{rV3.avgKb.toFixed(1)}KB&#96;,
  );
  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả một lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — số req/s tuyệt đối trên máy bạn sẽ khác, nhưng mức chênh lệch giữa V1 &rarr; V4 vẫn giữ nguyên quy luật):</p>
<div class="out">=== DEMO 3: DO ENDPOINT GET /api/bookings/search TRUOC VA SAU KHI SUA ===
Du lieu: 40,000 dong SQLite | dong thoi=32 | tong=240 req | pool_timeout=400ms | gia lap VPS 4 nhan
Moi truong: darwin arm64 | Node v26.8.1

Phien ban                               |  ok/503 | req/s  | wait_tb |  db_tb  | ser_tb | el_p99  |   p50   |   p99   | payload
----------------------------------------+---------+--------+---------+---------+--------+---------+---------+---------+--------
V1: Khong index, SELECT *, pool=8       | 240/0   |  176.2 | 123.2ms |  44.5ms | 0.28ms |  71.6ms | 175.6ms | 229.6ms | 146.1KB
V2: Doan mo tang pool=32 (chua sua SQL) | 240/0   |  181.8 |   0.0ms | 161.6ms | 0.28ms | 162.1ms | 176.8ms | 339.9ms | 146.1KB
V3: Index ghep + LIMIT 20 + pool=8      | 240/0   | 4542.3 |   4.8ms |   1.7ms | 0.01ms |   7.2ms |   6.5ms |  10.1ms |   1.5KB
V4: DB nhanh + nen gzipSync lv9 (75KB)  | 240/0   |  827.7 |  25.6ms |   8.4ms | 1.15ms |  10.7ms |  38.0ms |  42.0ms |   7.8KB

Kiem chung Dinh luat Little tren V3 (mo hinh dong, c = 32):
- Thoi gian tron ven trung binh W_total = 6.57 ms
- Thong luong uoc tinh theo Little (c / W_total) = 4873.5 req/s vs do duoc = 4542.3 req/s
- He so tang toc V1 -&gt; V3: 25.8x req/s, payload giam tu 146.1KB -&gt; 1.5KB</div>

<p>Bốn bài học thực chiến bật thẳng ra từ bảng số đo đó:</p>
<ol>
  <li><strong>V1 &rarr; V2 minh hoạ vì sao đoán mò còn làm hệ tệ hơn:</strong> nâng <code>pool_size</code> từ 8 lên 32 xoá sạch <code>wait_tb</code> (<code>123,2 ms &rarr; 0,0 ms</code>) — trông rất đẹp nếu bạn chỉ nhìn mỗi biểu đồ chờ pool! Nhưng thông lượng tổng gần như đứng im (<code>176,2 &rarr; 181,8 req/s</code>), thời gian thực <code>db_tb</code> tăng 3,6 lần (<code>44,5 &rarr; 161,6 ms</code> — cộng với <code>wait_tb + ser_tb</code> khớp sát <code>p50 = 176,8 ms</code>), còn <strong><code>p99</code> xấu thêm 48%</strong> (<code>229,6 &rarr; 339,9 ms</code>). Nói rõ bản chất phép đo: V2 kết hợp truy vấn quét toàn bảng SQLite đồng bộ thật với hệ số mô phỏng tranh chấp 4 nhân (<code>contentionFactor</code>) chứ không mở 32 tiến trình OS PostgreSQL, nhằm mô phỏng đúng cơ chế suy giảm xảy ra trên máy PostgreSQL 4 nhân thật khi số backend vượt số nhân CPU.</li>
  <li><strong>V1 &rarr; V3 chứng minh sửa đúng gốc nhân gấp nhiều lần năng lực mà không tốn đồng tiền máy nào:</strong> giữ nguyên cái pool nhỏ <code>pool = 8</code>, chỉ thêm một chỉ mục ghép + <code>LIMIT 20</code> + cắt cột thừa đã đẩy thông lượng tăng <strong>25,8 lần</strong> (<code>176,2 &rarr; 4.542,3 req/s</code>), giảm <code>p99</code> <strong>22,7 lần</strong> (<code>229,6 &rarr; 10,1 ms</code>) và thu nhỏ dữ liệu qua mạng <strong>97 lần</strong> (<code>146,1 KB &rarr; 1,5 KB</code>).</li>
  <li><strong>V3 &rarr; V4 lộ nút thắt #2 — và chỉ rõ cách nghẽn CPU event loop "đội lốt" <code>wait_tb</code> cao:</strong> khi SQL đã rất nhanh, việc gắn thêm nén đồng bộ <code>gzipSync</code> mức 9 cho khối gợi ý 75 KB (<code>ser_tb</code> tăng 115 lần từ <code>0,01 ms</code> lên <code>1,15 ms</code> trên luồng chính) lập tức chém thông lượng <strong>5,5 lần</strong> xuống còn <code>827,7 req/s</code> và đẩy <code>p99</code> lên <code>42,0 ms</code>. Hãy nhìn kỹ cột <code>wait_tb</code> của V4: nó vọt từ <code>4,8 ms</code> lên <code>25,6 ms</code> (gấp 22 lần <code>ser_tb = 1,15 ms</code>!) và <code>db_tb</code> tăng từ <code>1,7 ms</code> lên <code>8,4 ms</code> dù câu SQL giống hệt V3! Tại sao? Vì <code>gzipSync</code> chặn luồng event loop duy nhất của Node.js (<code>el_p99</code> tăng từ <code>7,2 &rarr; 10,7 ms</code>), làm trễ cả timer kết thúc bước DB lẫn lời gọi trả suất <code>pool.release()</code>. Nếu bạn áp Bước 3 một cách máy móc chỉ nhìn vào <code>wait_tb</code> mà quên đối chiếu <code>ser_tb</code>, <code>el_p99</code> và <code>cpu/1c</code> (Mục 3), bạn sẽ chẩn đoán nhầm một nút thắt CPU của Node.js thành lỗi pool CSDL!</li>
  <li><strong>Định luật Little khoá vòng kiểm chứng:</strong> ở V3 với <code>32</code> worker kín và <code>W_total = 6,57 ms</code>, công thức cho <code>32 / 0,00657 = 4.873,5 req/s</code> — rất sát con số đo thật <code>4.542,3 req/s</code> (độ lệch nhỏ do phần khởi động/xả cuối của tổng 240 request).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo bằng bộ tạo tải kín rồi tin sái cổ vào p99 (coordinated omission — bỏ sót phối hợp), hoặc đo khi có tiến trình khác chạy chồng.</strong> Bộ phát tải kín như Demo 3 chờ xong một phản hồi mới gửi request kế tiếp từ mỗi worker. Khi server đứng hình 500 ms, worker cũng "lịch sự" đứng đợi theo — che giấu hoàn toàn cảnh hàng trăm người dùng thật ngoài đời vẫn bấm liên tục! Trên môi trường staging thật, hãy dùng <strong>mô hình tải mở theo tốc độ đến</strong> (như <code>constant-arrival-rate</code> trong Grafana k6; bạn sẽ thực hành trọn vẹn ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), và luôn kiểm tra xem có cron, backup hay bài benchmark nào khác đang chạy chồng trên cùng máy không (nhớ bài học cổng AI của <code>cuongthai.com</code> ở mục 3).</p></div>

<h3>5. Nếu… thì sao? Và góc kẻ xấu đánh sập nút thắt rẻ nhất</h3>

<p><strong>Nếu 07:00 sáng lưu lượng vọt gấp 5 lần trong 30 giây thì sao?</strong> Nếu ngày thường bạn đã chạy ở 75% tải, cú tăng 5&times; đẩy hệ vượt xa 100%, hàng đợi phình vô hạn và lượt gửi lại (retry) biến cú sốc 30 giây thành sự cố kéo dài 10 phút (ta học cách xả tải có chủ đích ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>). <strong>Nếu bạn thêm một bản sao đọc (read replica) thì sao?</strong> Nó giải cứu CPU đọc và kết nối đọc của PostgreSQL, nhưng hoàn toàn vô tác dụng nếu nút thắt của bạn đang nằm ở CPU nén JSON/gzip của Node.js hoặc trần <code>fsync</code> ghi của đĩa.</p>

<p><strong>Góc kẻ xấu (tấn công cạn kiệt tài nguyên bất đối xứng — asymmetric resource exhaustion):</strong> Kẻ xấu không cần mạng botnet khổng lồ để đánh sập một VPS — họ chỉ cần tìm ra tài nguyên <em>hẹp nhất</em> của bạn (bạn sẽ học phòng thủ lưu lượng bài bản ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>):</p>
<ul>
  <li><strong>Đánh cạn pool kết nối (DoS CSDL chi phí cực rẻ):</strong> Chỉ một request HTTP rẻ tiền gọi vào endpoint tìm kiếm thiếu chỉ mục kiểu <code>ILIKE '%...%'</code> hoặc <code>OFFSET 100000</code> đủ khoá một suất PostgreSQL suốt 2 giây. Chỉ 10 request/giây từ một chiếc laptop là đủ làm chết đói pool 10 kết nối và làm tê liệt cả đăng nhập lẫn thanh toán của mọi người dùng thật. <em>Cách phòng:</em> đặt <code>statement_timeout</code> trên role DB, ép trần phân trang (<code>LIMIT &le; 50</code>), chuyển sang phân trang con trỏ (cursor), và gắn rate limit theo IP/tài khoản (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>).</li>
  <li><strong>Slowloris / giữ socket bằng client siêu chậm:</strong> Mở hàng trăm kết nối HTTP rồi nhỏ giọt 1 byte header mỗi 10 giây sẽ ôm cứng luồng worker hoặc socket mà gần như không tốn băng thông. <em>Cách phòng:</em> chấm dứt TLS/HTTP ngay ở Cloudflare + nginx với timeout đọc header/body gắt (<code>client_header_timeout</code>, <code>client_body_timeout</code>) cùng <code>headersTimeout</code> / <code>requestTimeout</code> của Node.js.</li>
  <li><strong>Bom bộ nhớ &amp; bom CPU:</strong> Gửi thân JSON 50 MB, JSON lồng sâu, hoặc chuỗi gài bẫy regex quay lui (ReDoS) sẽ làm đơ luồng event loop duy nhất của Node.js hoặc kích hoạt OOM <code>exit 137</code>. <em>Cách phòng:</em> chặn kích thước body (<code>express.json({ limit: '100kb' })</code>), kiểm tra dữ liệu đầu vào bằng schema chặt, mọi cache trong RAM phải có trần kiểu LRU (không dùng <code>Map</code>/mảng vô hạn), và chặn tham số truy vấn vô giới hạn ngay ở cửa vào API.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Theo dõi tín hiệu bão hoà trên dashboard, không chỉ nhìn trung bình:</strong> Mọi dịch vụ production đều vẽ p50/p95/p99 (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability — 4.2 Trung bình là lời nói dối</a>) song song với chỉ số bão hoà của cả 5 tài nguyên: độ trễ event loop p99 của Node.js, RAM container so với trần, số kết nối DB đang dùng so với <code>max_connections</code>, <code>cl_waiting</code> của PgBouncer, % trống ổ đĩa cùng <code>await</code> I/O, và băng thông NIC.</li>
  <li><strong>Vận hành dưới điểm gãy (mục tiêu 50–65% tải đỉnh):</strong> Đội vận hành hiếm khi để CSDL chạy 90% tải vào giờ cao điểm. Giữ mức tải đỉnh quanh 50–65% giúp hấp thụ cú sốc bất ngờ, giữ p99 tránh xa vách đá khúc côn cầu và chừa chỗ sống sót nếu một máy chủ ngã khi chuyển dự phòng (failover).</li>
  <li><strong>Thử tải mở (open arrival-rate) trước ngày ra mắt lớn:</strong> Trước tuần đăng ký tín chỉ hoặc chiến dịch quảng bá, kỹ sư chạy thử tải trên staging (k6 / Locust) tăng dần tốc độ đến cho tới khi p99 phá vỡ SLO, ghi rõ tài nguyên nào bão hoà đầu tiên và chốt con số điểm gãy đó ngay trong tài liệu thiết kế (Design Doc).</li>
  <li><strong>Chứng minh nút thắt trước khi xin ngân sách nâng máy:</strong> Xin sếp "nâng gói RDS gấp 3 lần" mà không có flame graph, <code>EXPLAIN (ANALYZE, BUFFERS)</code> hay bảng chẻ chặng chờ pool gần như chắc chắn bị trả về ở buổi review thiết kế. Mang theo bảng đo trước/sau V1 &rarr; V3 (như Demo 3) hoặc giúp công ty tiết kiệm hàng nghìn USD mỗi năm, hoặc khiến đề xuất nâng phần cứng được duyệt ngay lập tức — nối thẳng sang bài toán chi phí ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] "API của bạn có pool 10 kết nối CSDL và mỗi truy vấn tốn trung bình 50 ms. Thông lượng tối đa là bao nhiêu, và chuyện gì xảy ra nếu có 250 req/s đổ vào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Theo Định luật Little (<code>&lambda;_max = C / W</code>), 10 kết nối với <code>0,05 giây</code>/truy vấn cho trần lý thuyết <code>10 / 0,05 = 200 req/s</code>. Khi <code>250 req/s</code> đổ vào, tốc độ đến vượt trần phục vụ nên hàng đợi phình vô hạn tới khi <code>pool_timeout</code> nổ lỗi 503 và lượt retry của client làm hàng đợi nặng thêm.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Độ trễ có giữ nguyên 50 ms cho tới tận 195 req/s không?" (Kỳ vọng: Không — vì request thật đến thành từng cụm ngẫu nhiên, thời gian chờ bùng nổ phi tuyến khi vượt ~75–85% tải theo đường cong gậy khúc côn cầu.)
    <br><em>Lỗi hay gặp:</em> Trả lời "trần 200 req/s nghĩa là 199 req/s vẫn chạy 50 ms" hoặc quên hoàn toàn thời gian xếp hàng <code>W_chờ</code>.</li>

  <li><strong>[1–2 năm] "Trên production p99 nhảy từ 30 ms lên 2 giây kèm lỗi timeout pool, nhưng cả CPU Node.js lẫn CPU PostgreSQL đều dưới 20%. Bạn kiểm tra chỗ nào trước?"</strong>
    <br><em>Câu trả lời mẫu:</em> CPU thấp nhưng thời gian chờ pool vọt cao là dấu vân tay kinh điển của <strong>chết đói pool kết nối</strong> hoặc chờ khoá (lock). Trước hết soi <code>pg_stat_activity</code> gom nhóm theo <code>state</code> và <code>wait_event</code>: tìm trạng thái <code>idle in transaction</code> (gọi HTTP ngoài hoặc quên commit trong giao dịch) và tranh chấp khoá (<code>wait_event_type = 'Lock'</code>). Tuyệt đối <em>không</em> tăng mù <code>pool_size</code> trước khi biết ai đang ôm kết nối.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao một endpoint thanh toán chậm lại kéo chết một endpoint <code>GET /api/rooms</code> vốn chẳng liên quan?" (Kỳ vọng: Cả hai dùng chung một pool hữu hạn; chỉ 10% request giữ kết nối lâu đã chiếm hết 8–10 suất khiến request nhanh phải xếp hàng sau chúng.)
    <br><em>Lỗi hay gặp:</em> Vội vàng nhân thêm container Node.js — làm mở <em>thêm</em> nhiều pool nữa và đánh sập trần <code>max_connections</code> của PostgreSQL!</li>

  <li><strong>[1–2 năm · Node.js / Spring Boot] "Một câu query tốn 15 ms và pool 8 suất đang timeout dưới tải. Đồng đội đề xuất nâng pool lên 64 trên máy PostgreSQL 4 nhân. Bạn có đồng ý không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Không. Trên 4 nhân, 64 backend PostgreSQL hoạt động đồng thời gây chuyển ngữ cảnh nặng và tranh chấp khoá/bộ đệm, làm thông lượng đứng yên hoặc tụt còn p99 tệ hơn hẳn (như đã minh hoạ ở Demo 3 V1 &rarr; V2). Hãy soi <code>EXPLAIN (ANALYZE, BUFFERS)</code> để kéo câu query từ 15 ms xuống &lt;1 ms bằng chỉ mục, cắt cột thừa hoặc cache; nếu thực sự có nhiều pod app cần ghép kênh thì đặt PgBouncer ở chế độ <code>transaction</code> phía trước một pool máy chủ nhỏ thay vì tăng kết nối trực tiếp.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Trong Spring Boot, 200 luồng Tomcat và 10 kết nối HikariCP tương tác với nhau thế nào?" (Kỳ vọng: Tới 190 luồng Tomcat có thể xếp hàng chờ HikariCP; giữ giao dịch ngắn và đưa gọi mạng ra ngoài <code>@Transactional</code> giúp ngăn chết đói pool lan thành nghẹt luồng HTTP.)
    <br><em>Lỗi hay gặp:</em> Coi <code>pool_size</code> là hệ số nhân thần kỳ ("pool to gấp 8 lần = QPS tăng 8 lần").</li>

  <li><strong>[3+ năm] "Sau khi đánh chỉ mục câu SQL chậm, thông lượng đã tăng 20 lần, và tháng sau công ty chuẩn bị đợt ra mắt tải gấp 10 lần. Bạn tìm nút thắt kế tiếp bằng cách nào cho an toàn?"</strong>
    <br><em>Câu trả lời mẫu:</em> Chạy bài test tải mô hình mở (arrival-rate) trên dữ liệu staging giống production, thu đồng thời chỉ số RED (chẻ độ trễ theo từng chặng) và USE trên đủ 5 tài nguyên (CPU/event loop, heap/GC, đĩa IOPS/dung lượng, NIC/proxy, pool kết nối). Quét tốc độ đến vượt mức đỉnh dự kiến cho tới khi tài nguyên kế tiếp chạm ~75–80% (ví dụ CPU nén đồng bộ hay xả đĩa WAL). Chỉ tối ưu nếu điểm gãy thấp hơn đỉnh mục tiêu &times; biên an toàn, gắn sẵn timeout/rate limit/xả tải cho phần vượt trần, và ghi lại con số đo được vào Design Doc.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải dùng mô hình tải mở theo tốc độ đến thay vì cố định số người dùng ảo (VU)?" (Kỳ vọng: Người dùng ảo chạy vòng kín sẽ chậm theo khi server khựng — lỗi coordinated omission — che mất hiện tượng hàng đợi phình nổ ngoài đời thật.)
    <br><em>Lỗi hay gặp:</em> Lao vào tối ưu vặt hàng loạt nơi mà không đo xem hệ thống hiện tại đã vượt SLO có biên an toàn hay chưa.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng Định luật Little và dời điểm gãy:</strong> chạy <code>node chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</code> với mặc định (<code>POOL_SIZE=10 SERVICE_MS=25</code>), sau đó chạy lại với <code>SERVICE_MS=10 node chay/sysd-1-2-nut-that/01-dinh-luat-little-va-diem-gay.mjs</code>. Quan sát xem chỉ bằng cách rút thời gian truy vấn từ <code>25 ms</code> xuống <code>10 ms</code>, trần thông lượng lý thuyết vọt từ <code>400 req/s</code> lên <code>1.000 req/s</code> mà không cần thêm một kết nối nào.</li>
    <li><strong>Đối chiếu 5 dấu vân tay trên chính máy bạn:</strong> chạy <code>node chay/sysd-1-2-nut-that/02-nam-nut-that-do-that.mjs</code> (nếu chạy trên VPS Linux, thêm <code>BENCH_DIR=/var/tmp</code> để <code>datasync</code> xả xuống đĩa bền thật). Ghi lại <code>cpu/1c</code>, <code>EL_p99</code> và <code>+heapMB</code> của CPU-bound, Disk I/O và Connection pool trên máy bạn.</li>
    <li><strong>Kích hoạt lỗi 503 timeout pool thật ở Demo 3:</strong> chạy <code>CONCURRENCY=64 POOL_TIMEOUT_MS=120 node chay/sysd-1-2-nut-that/03-do-endpoint-that-va-sua.mjs</code> (nếu dùng Node 22.5–22.12, thêm cờ <code>--experimental-sqlite</code> ngay sau <code>node</code>). So sánh số lỗi <code>503</code> của V1 với V3, và kiểm chứng xem V2 (<code>pool=32</code>) trên máy bạn có tiếp tục cho <code>p99</code> xấu hơn V1 không.</li>
    <li><strong>Áp vào đề tài dự án cuối khoá của bạn:</strong> chọn endpoint đọc/ghi nóng nhất trong hệ thống bạn đã đăng ký ở Mục 0, lấy QPS đỉnh đã tính ở Bài 1.1, tính thời gian truy vấn tối đa cho phép <code>W_max = C_hiệu_dụng / &lambda;_đỉnh = (0,7 &times; C) / &lambda;_đỉnh</code> với pool 10 kết nối giữ dưới 70% tải (tức <code>C_hiệu_dụng = 7</code>), và ghi ra tài nguyên nào trong 5 loại bạn dự đoán sẽ chạm trần đầu tiên.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn có đủ 3 bảng output chạy thật trên máy mình, tạo được lỗi <code>503 &gt; 0</code> trên V1 trong khi V3 giữ <code>0</code> lỗi ở bước 3, và tính xong <code>W_max</code> cho endpoint nóng nhất của đề tài dự án cuối khoá.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Little's Law (Định luật Little: <code>L = &lambda; &times; W</code>)</span><span class="v">Trong mọi hệ ổn định ở trạng thái dừng, số việc trung bình trong hệ bằng tốc độ đến nhân thời gian lưu trung bình.</span></div>
  <div class="kv"><span class="k">Bottleneck (nút thắt)</span><span class="v">Tài nguyên hữu hạn duy nhất (CPU, bộ nhớ, đĩa, mạng hoặc kết nối) đang giới hạn thông lượng toàn hệ tại thời điểm đó.</span></div>
  <div class="kv"><span class="k">Knee of the curve (điểm gãy đường cong)</span><span class="v">Vùng mức sử dụng (thường ~75–85%) nơi độ trễ chờ ngừng tăng êm và bắt đầu vọt lên phi tuyến.</span></div>
  <div class="kv"><span class="k">Connection pool starvation (chết đói pool kết nối)</span><span class="v">Tình trạng một nhóm nhỏ truy vấn chậm hoặc gọi mạng trong giao dịch chiếm hết suất pool, làm các endpoint nhanh vô tội bị timeout.</span></div>
  <div class="kv"><span class="k">USE Method (phương pháp USE)</span><span class="v">Khung chẩn đoán hạ tầng của Brendan Gregg: kiểm tra Utilization (mức dùng), Saturation (bão hoà/hàng chờ) và Errors (lỗi) cho từng tài nguyên.</span></div>
  <div class="kv"><span class="k">RED Method (phương pháp RED)</span><span class="v">Bộ ba chỉ số sức khoẻ ở mặt tiền dịch vụ: Rate (lưu lượng req/s), Errors (lỗi) và Duration (phân vị độ trễ).</span></div>
  <div class="kv"><span class="k">Event loop delay (độ trễ vòng lặp sự kiện)</span><span class="v">Khoảng thời gian luồng JavaScript đơn của Node.js bị trễ hẹn thực thi callback do có tác vụ đồng bộ chặn phía trước.</span></div>
  <div class="kv"><span class="k">Coordinated omission (bỏ sót phối hợp)</span><span class="v">Sai số đo trong bài test tải vòng kín khi máy phát tải chậm lại theo server bị khựng, làm ẩn mất độ trễ đuôi thực tế.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Định luật Little (<code>L = &lambda; &times; W</code>, bắt buộc dùng trung bình cộng <code>W_tb</code> chứ không dùng <code>p50</code>/<code>p99</code>) biến bài toán tải thành phép tính chính xác: 10 kết nối với <code>25 ms</code>/truy vấn cho trần trung bình dài hạn <code>400 req/s</code>; Demo 1 cho thấy đẩy tải từ 85% lên 98% làm thời gian chờ nhân <strong>10 lần</strong> trước khi timeout chặn hàng đợi đổi lấy lỗi.</li>
  <li>Pool kết nối PostgreSQL gần như luôn là nút thắt đầu tiên — Demo 1 Phần B cho thấy chỉ 10% request ôm giao dịch gọi HTTP 800 ms đủ kéo endpoint nhanh 5 ms vô tội lên <code>1921 ms</code> p50 và <code>30,9%</code> timeout dù CPU còn rảnh.</li>
  <li>Mỗi trong 5 nút thắt để lại một dấu vân tay riêng (Demo 2): CPU ăn <code>99–100%</code> nhân + nghẽn event loop; Bộ nhớ giữ <code>+heapMB</code> + GC; Đĩa I/O chờ lâu nhưng CPU chỉ <code>~6%</code>; Mạng chỉ ăn <code>~1%</code> CPU trong khi payload thừa bão hoà cổng 100 Mbps; Pool kết nối ăn <code>~1%</code> CPU nhưng <code>wait_p99</code> chiếm gần hết độ trễ.</li>
  <li>Đừng đoán mò rồi tăng <code>pool_size</code>: Demo 3 (kết hợp quét SQLite thật với hệ số mô phỏng tranh chấp 4 nhân) minh hoạ nâng <code>pool = 8 &rarr; 32</code> mà chưa sửa quét toàn bảng giữ thông lượng gần như đứng im (<code>176,2 &rarr; 181,8 req/s</code>) còn <code>p99</code> tệ thêm 48% (<code>229,6 &rarr; 339,9 ms</code>), trong khi chỉ một chỉ mục ghép + <code>LIMIT 20</code> nhân thông lượng lên <strong>25,8 lần</strong> trên đúng 8 kết nối.</li>
  <li>Sửa xong nút thắt #1 luôn lộ ra nút thắt #2 (Demo 3 V4: nén <code>gzipSync</code> mức 9 chém thông lượng 5,5 lần và còn đội lốt <code>wait_tb</code> cao do chặn event loop); hãy dừng tối ưu khi hệ vượt SLO có biên an toàn.</li>
  <li>Bước kế tiếp: ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>, bạn sẽ quy đổi các giới hạn tài nguyên vừa đo thành mô hình chi phí USD hằng tháng giữa VPS, cloud, R2 vs S3 và lời gọi LLM.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Giám sát, Bốn tín hiệu vàng &amp; Xử lý quá tải</span><span class="lc-sub">Tài liệu SRE chính thức của Google về bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) và cách sống sót khi tải vượt trần.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Timeout, Retry &amp; Backoff có Jitter</span><span class="lc-sub">Chuỗi bài kỹ thuật sâu giải thích cách thiếu timeout và retry vô tội vạ biến một nút thắt ngắn thành sự cố sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Giám sát hoạt động, EXPLAIN &amp; Timeout</span><span class="lc-sub">Nguồn tra cứu chuẩn cho <code>pg_stat_activity</code>, <code>max_connections</code>, <code>statement_timeout</code>, <code>idle_in_transaction_session_timeout</code> và <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js — perf_hooks, process &amp; node:sqlite</span><span class="lc-sub">Tham chiếu chính thức cho <code>monitorEventLoopDelay()</code>, <code>process.cpuUsage()</code>, <code>process.memoryUsage()</code> và <code>DatabaseSync</code> dùng trong Demo 2 và Demo 3.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6 — Thử tải mở vs đóng</span><span class="lc-sub">Hướng dẫn sử dụng executor <code>constant-arrival-rate</code> để tránh lỗi bỏ sót phối hợp (coordinated omission) khi thử tải staging.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Cost modelling: VPS vs cloud vs managed services|||1.3 — Mô hình chi phí: VPS, cloud và dịch vụ managed",
      slug: "sysd-1-3-chi-phi",
      type: "LESSON",
      isFreePreview: true,
      description: "Lập mô hình chi phí hệ thống từ tiền máy, lưu trữ, băng thông ra (egress), R2 so với S3, chi phí LLM theo lượt và bảng chi phí trên 1.000 người dùng.",
      content: `
${G01_3}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Cost Modelling &amp; Unit Economics</span>
<h2>Cost modelling: why egress and LLM loops eat your bill long before CPU does</h2>
<p class="lead">An architecture that handles 100,000 users smoothly but costs $8,000/month when the product earns $3,000/month is still a failed design. This lesson turns your traffic and storage estimates into a full monthly cost model: the five layers of a real bill (compute, storage, egress, LLM calls, and engineering ops time), why VPS vs cloud vs managed services flip winners when you include Total Cost of Ownership (TCO), how egress and LLM agent loops quietly multiply invoices, and how to build a per-1,000-user unit-economics table plus four-layer budget guards you can run on your own machine.</p>

<p>Think about feeding a team every day. You have three choices: <strong>cooking at home (a single VPS)</strong>, <strong>renting a commercial kitchen and paying by the minute for gas, water, and dishwashing (cloud IaaS)</strong>, or <strong>ordering ready-made meals delivered to your desk (managed services)</strong>. Cooking at home has the lowest grocery receipt by far — as long as your own time is cheap and you only cook for ten people. Renting a commercial kitchen looks expensive on the bill, especially if you forget the "water drainage fee" (network egress) and "hallway toll" (NAT Gateway). Ordering ready-made meals costs more per plate than raw groceries, yet for a busy company of twenty engineers it saves dozens of hours of shopping and midnight plumbing repairs. Good system design never asks "is VPS better than AWS?" in the abstract; it puts <strong>every line item — including human time — into one spreadsheet</strong> and checks where the curves cross.</p>

<div class="callout ok"><p><strong>Where we are in Chapter 1:</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> you turned DAU into peak QPS and 5-year storage; in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a> you used Little's Law to find which resource saturates first. This lesson attaches a <strong>USD price tag</strong> to those sizing choices — compute, storage, egress, and LLM calls — before <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a> balances reliability (SLOs) against cost.</p></div>

<h3>1. The five layers of a real bill — and why VPS, cloud, and managed services flip winners</h3>

<p>Most beginners estimate infrastructure cost by opening a pricing page, picking a server size ("4 vCPU, 8 GB RAM = $24/month"), and stopping there. In production, raw compute is rarely the surprise that ruins your budget. Every real system generates <strong>five distinct cost layers</strong>, four on your credit card and one on your team's calendar:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Compute</span><span class="lz-v">Virtual machines, containers, or serverless execution (vCPU + RAM). Easy to predict on a fixed VPS; scales up and down on cloud, with discounts from <strong>Reserved / Savings Plans</strong> (1–3 year commitments cutting 24/7 baseline load by ~30%–60%) or <strong>Spot</strong> instances (spare cloud capacity ~60%–90% cheaper, reclaimable on short notice — stateless interruptible workers only).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Storage &amp; Backups</span><span class="lz-v">Block SSD volumes for databases, WAL/snapshots, automated backups, and object storage (images, PDFs, videos). Remember from Lesson 1.1: physical disk + indexes + backups easily runs 3&times;–9&times; logical rows.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Network Egress</span><span class="lz-v">Outbound bytes leaving the provider to the Internet, plus hidden cloud network tolls (NAT Gateway hourly + per-GB processing, Cross-AZ data transfer, public IPv4). Often zero or bundled on VPS; the #1 shock on cloud.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · External APIs &amp; LLM</span><span class="lz-v">Per-token AI calls (input, output, hidden reasoning tokens), transactional email, SMS OTP, payment fees, and log/observability ingestion. Pure variable cost that grows linearly — or quadratically in agent loops.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Hidden Ops (TCO)</span><span class="lz-v">Engineer hours spent patching Linux, tuning PostgreSQL failover, rotating certificates, waking up at 3 AM for full disks, and running restores. Invisible to a student; huge on a company payroll.</span></div>
</div>

<p>Once you see all five layers, the real trade-off between <strong>VPS (Virtual Private Server)</strong>, <strong>Cloud IaaS (Infrastructure as a Service — e.g., raw EC2/VPC on AWS, first launched in 2006 with S3 and EC2)</strong>, and <strong>Managed Services (e.g., RDS, ElastiCache, Cloudflare R2, managed container platforms)</strong> becomes crystal clear. You can read deeper platform comparisons in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy to VPS — 14.3 Choosing VPS, PaaS, serverless, or Kubernetes</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud Fundamentals (AWS) — 0.2 Cloud vs your VPS</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-5-gia">4.5 Compute pricing: On-Demand, Spot, Savings Plans, Graviton</a>; here we focus on how to <strong>model the entire system bill mathematically</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Single / Clustered VPS</th>
      <th>Cloud IaaS (raw VMs + VPC)</th>
      <th>Managed Cloud + Edge (Hybrid)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Pricing structure</strong></td>
      <td>Bundled flat monthly fee (CPU + RAM + SSD + generous bandwidth quota included).</td>
      <td>Unbundled per hour + per GB (compute, EBS disk, snapshot, NAT Gateway, cross-AZ, egress).</td>
      <td>Premium over raw compute to bundle patching, automated backups, and Multi-AZ failover.</td>
    </tr>
    <tr>
      <td><strong>Predictability</strong></td>
      <td>Very high — fixed monthly bill; traffic spikes slow the box down instead of multiplying your invoice.</td>
      <td>Low without guardrails — traffic spikes, retry storms, or NAT loops directly expand the bill.</td>
      <td>Medium — predictable for DB/compute, safe for media if paired with zero-egress R2 + CDN.</td>
    </tr>
    <tr>
      <td><strong>Elasticity (10&times; spike)</strong></td>
      <td>Slow — manual upgrade or provisioning extra boxes ahead of time.</td>
      <td>Fast — Auto Scaling Groups scale out/in within minutes.</td>
      <td>Fast — container autoscaling + managed read replicas.</td>
    </tr>
    <tr>
      <td><strong>Engineer ops time</strong></td>
      <td>Low for 1 box; climbs sharply once you self-manage HA failover, replicas, and 24/7 on-call.</td>
      <td>Highest — you still configure OS, networking, VPC routing, and DB failover yourself.</td>
      <td>Lowest — provider handles OS patches, point-in-time recovery (PITR), and Multi-AZ failover.</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Student projects, solo builders, steady-load apps up to tens of thousands of users.</td>
      <td>Specialized workloads needing custom networking, Spot fleets, or strict compliance.</td>
      <td>Growing product teams where engineer time costs far more than managed DB markup.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Real architecture decision on cuongthai.com:</strong> the entire site runs on <strong>one 6 GB RAM VPS</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose with Next.js, Express/TypeScript, PostgreSQL, and Redis) paired with <strong>Cloudflare R2</strong> for media. Crucially, Docker images are <strong>built on a home machine (12 cores / 31 GB RAM)</strong> and pushed to a registry; the VPS only pulls the image and swaps containers. That single architectural choice avoided upgrading the VPS to a much pricier tier just to survive parallel build RAM spikes (OOM <code>exit 137</code>) and a <code>7.6 GB</code> Docker build cache sitting on the same disk as PostgreSQL. That is cost engineering in real life: split the bursty build workload off the 24/7 production box instead of paying for idle RAM all month.</p></div>

<h3>2. Network egress &amp; R2 vs S3 at system-architecture scale</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage (Cloudflare R2) — 2.1 Zero egress: R2 pricing</a>: you already compared S3 vs R2 unit rates (S3 charges <code>$0.09/GB</code> egress after 100 GB free and <code>$0.023/GB-month</code> storage; R2 charges <code>$0</code> egress and <code>$0.015/GB-month</code> storage after 10 GB free), saw Class A vs Class B request pricing, and learned the three valid reasons to stay on S3 (ecosystem lock-in, regional compliance, and advanced S3-only features). In this lesson we zoom out to the <strong>whole-system egress picture</strong>: how egress shows up in three different places on a cloud bill, how CDN cache hit rate changes your origin costs, and how egress interacts with compute and LLM spending across 1k to 1M users.</p></div>

<p>If you only check object storage pricing, you will miss two other outbound-traffic leaks that frequently surprise teams migrating from a VPS to a public cloud:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Leak 1 · Origin Egress</span><span class="lz-t">Direct S3 / Cloud VM to Internet</span><span class="lz-d">Serving lab videos, PDFs, or large JSON payloads straight from S3 or an EC2 box bills every gigabyte sent out (~$0.09/GB on standard cloud tiers).</span></div>
  <div class="lz-step"><span class="lz-k">Leak 2 · Cloud Internal Tolls</span><span class="lz-t">NAT Gateway &amp; Cross-AZ</span><span class="lz-d">Private subnets calling external APIs (like LLM gateways or Stripe) through a NAT Gateway pay both an hourly fee and a per-GB processing fee. App-to-DB chatter across Availability Zones also bills per GB.</span></div>
  <div class="lz-step"><span class="lz-k">Fix 1 · CDN Hit Rate</span><span class="lz-t">Cache at the Edge</span><span class="lz-d">Proper <code>Cache-Control</code> headers let a CDN serve 85%–95% of reads from edge POPs, slashing both origin egress and R2 Class B operations.</span></div>
  <div class="lz-step"><span class="lz-k">Fix 2 · Zero-Egress Origin</span><span class="lz-t">Cloudflare R2 + CDN</span><span class="lz-d">Putting public immutable media on R2 removes the per-GB egress cliff completely — even when cache misses happen on long-tail course videos.</span></div>
</div>

<p>Notice how <strong>Cache Hit Rate</strong> and <strong>Zero Egress</strong> behave differently depending on which CDN sits in front of S3. Suppose LabFlow serves <code>10,000 GB/month</code> of lab guides and short instructional videos at 100,000 MAU:</p>
<ul>
  <li><strong>Direct S3 (no CDN):</strong> you pay egress on virtually all <code>10,000 GB</code> (~<code>$891/month</code> after 100 GB free).</li>
  <li><strong>S3 + AWS CloudFront:</strong> transfers from S3 &rarr; CloudFront cost <code>$0/GB</code> (so there is no origin-miss S3 egress fee), <em>but</em> CloudFront still bills tiered US/Europe viewer egress (<code>$0.085</code> &rarr; <code>$0.080</code> &rarr; <code>$0.060/GB</code> after 1 TB free) on <strong>100% of bytes delivered to viewers</strong> regardless of hit or miss — ~<code>$765/month</code> at 10 TB, or <code>~$7,000/month</code> at 100 TB (<code>~$6,965–$7,132/month</code> before request fees: only modestly cheaper than raw S3's <code>~$7,812/month</code>, and nowhere near R2's <code>$0</code> egress).</li>
  <li><strong>S3 + Cloudflare CDN (zero viewer bandwidth fee):</strong> an 85% cache hit rate means only <code>1,500 GB</code> pulls from S3 at <code>$0.09/GB</code> — better, <em>yet</em> (a) proxying heavy video/non-HTML media through standard Cloudflare CDN without storing it on Cloudflare R2 or Stream risks violating Cloudflare's standard CDN terms, and (b) if a broken deploy ships <code>Cache-Control: no-store</code> and drops hit rate from 85% to 0% over a weekend, your <strong>daily S3 egress burn rate explodes 6.7&times;</strong> (pushing the 30-day bill up ~1.4&times; if caught after 2 days, or exploding <strong>~7&times; across the full month</strong> if undetected).</li>
  <li><strong>Cloudflare R2 + Cloudflare CDN:</strong> an 85% cache hit rate eliminates 85% of Class B read operations, R2 is built for media behind Cloudflare, <em>and</em> even a 0% cache hit accident still costs <strong>$0 in egress</strong>. (For <em>private</em> files delivered via short-lived presigned URLs directly from the R2 API endpoint — which bypass CDN edge caching — R2 still charges <code>$0</code> egress.)</li>
</ul>
<p>(We will design full adaptive HLS/DASH streaming costs in <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Lesson 11.3</a>, and logging/observability byte costs are measured in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability — 1.4 How much one log line really costs</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — comparing VPS vs Cloud by CPU/RAM alone and forgetting NAT Gateway, Cross-AZ, and Egress.</strong> A single managed NAT Gateway left running 24/7 in a cloud VPC costs roughly $30–$35/month in idle hourly fees <em>before a single byte flows through it</em> — more than an entire 6 GB VPS! Add per-GB NAT processing when private-subnet servers call external APIs or hit S3 without a Gateway VPC Endpoint, plus direct S3 egress for media, and networking alone can exceed your database and app servers combined. Always model network paths explicitly: use a <strong>free Gateway VPC Endpoint</strong> for S3/DynamoDB (note: VPC Endpoints only connect to AWS/PrivateLink services, not arbitrary public Internet APIs; for IPv6 external APIs, an <strong>Egress-Only Internet Gateway</strong> is free) and move heavy public media to R2 + CDN.</p></div>

<h3>3. Unit economics: per-1,000-user cost table from 1k to 1M MAU</h3>

<p>To compare architectures honestly, never look at a single traffic snapshot. A system that looks cheap at 1,000 users can bleed cash at 100,000 users, and a system that looks overpriced at 1,000 users can become cheaper once you count engineer hours. The right metric in system design is <strong>unit cost: USD per 1,000 Monthly Active Users (<code>$/1k MAU/month</code>)</strong>, split into two parts:</p>
<ul>
  <li><strong>Fixed / step-function costs (compute, base DB, base monitoring):</strong> shrink per 1,000 users as you grow (<strong>economies of scale</strong> — dividing the same server rent across more users).</li>
  <li><strong>Variable costs (S3 egress, LLM tokens, SMS/email per action):</strong> stay stubbornly flat per 1,000 users no matter how big you get — creating a <strong>variable cost floor</strong>. If that floor exceeds your revenue per 1,000 users, growth accelerates bankruptcy!</li>
</ul>

<p>Run the zero-dependency modelling script below (<code>01-mo-hinh-chi-phi-3-phuong-an.mjs</code>, Node 22+) for our ongoing <strong>LabFlow AI</strong> project across four scale tiers (<code>1k</code>, <code>10k</code>, <code>100k</code>, <code>1M</code> MAU). Every unit price is declared transparently as a <strong>reference assumption</strong> at the top — change any environment variable to match your own provider quotes and re-run:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/01-mo-hinh-chi-phi-3-phuong-an.mjs</span>
<span class="tok-comment">// Monthly infrastructure cost (USD), unit cost per 1,000 MAU, and Total Cost of Ownership (TCO)</span>
<span class="tok-comment">// comparing three architectures for LabFlow AI:</span>
<span class="tok-comment">//   A: VPS + Cloudflare R2 + Task-based LLM Routing (cuongthai.com style)</span>
<span class="tok-comment">//   B: Cloud IaaS + AWS S3 + Single Premium LLM for every task (common trap)</span>
<span class="tok-comment">//   C: Managed Cloud (HA Multi-AZ) + R2/CDN + Task-based LLM Routing</span>
<span class="tok-comment">// Runs on Node 22+ with zero external npm packages.</span>
<span class="tok-comment">// Try overriding assumptions via env vars:</span>
<span class="tok-comment">//   ENG_RATE_USD_HR=50 LLM_TURNS_PER_MAU=15 EGRESS_GB_PER_1K=150 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</span>

const ASSUMPTIONS = {
  <span class="tok-comment">// Reference unit prices (not fixed quotes — replace with live provider pricing when budgeting)</span>
  <span class="tok-comment">// S3 &amp; R2 rates match the published figures verified in lesson os-2-1-egress (14/11/2026)</span>
  s3StoragePerGb: 0.023,
  s3GetPerMillion: 0.4,
  s3FreeEgressGb: 100,
  r2StoragePerGb: 0.015,
  r2FreeStorageGb: 10,
  r2ClassBPerMillion: 0.36,
  r2FreeClassBMillion: 10,

  <span class="tok-comment">// LabFlow AI usage assumptions per 1,000 MAU / month</span>
  storageGbPer1kMau: Number(process.env.STORAGE_GB_PER_1K ?? 5),          <span class="tok-comment">// 5 GB lab images/docs/videos / 1k MAU</span>
  egressGbPer1kMau: Number(process.env.EGRESS_GB_PER_1K ?? 100),          <span class="tok-comment">// 100 GB user-downloaded docs + videos / 1k MAU</span>
  <span class="tok-comment">// Backend outbound traffic in private subnets crossing NAT Gateway (external APIs + S3 pulls when S3 Gateway Endpoint is missing)</span>
  natBackendGbPer1kMau: Number(process.env.NAT_GB_PER_1K ?? 25),
  cdnCacheHitRate: Number(process.env.CDN_HIT_RATE ?? 0.85),              <span class="tok-comment">// 85% CDN cache hit rate in Options A/C</span>
  llmTurnsPerMauPerMonth: Number(process.env.LLM_TURNS_PER_MAU ?? 4),     <span class="tok-comment">// average 4 AI turns / MAU / month</span>
  avgInputTokensPerTurn: 1800,
  avgOutputTokensPerTurn: 450,

  <span class="tok-comment">// Reference LLM pricing (USD / 1M tokens — swap with your gateway's live rates)</span>
  premiumLlmInPer1M: 3.0,
  premiumLlmOutPer1M: 15.0,
  routedCheapShare: 0.75,   <span class="tok-comment">// 75% background/simple tasks -&gt; cheap model</span>
  cheapLlmInPer1M: 0.25,
  cheapLlmOutPer1M: 1.0,

  <span class="tok-comment">// Fully-loaded engineer hourly cost (USD/hr) for company TCO comparison</span>
  engRateCompanyUsdHr: Number(process.env.ENG_RATE_USD_HR ?? 45),
  <span class="tok-comment">// Cloud NAT Gateway data processing fee for Option B (USD/GB)</span>
  cloudNatPerGb: 0.045,
};

<span class="tok-comment">// Reference infrastructure tiers (USD/month) and monthly ops hours (hrs/month)</span>
function tierInfra(mau) {
  if (mau &lt;= 1_000) {
    return {
      vps: { compute: 12, dbCache: 0, opsHrs: 4, note: '1 VPS 6GB RAM (all-in-one)' },
      cloudB: { compute: 48, dbCache: 65, natFixed: 33, obs: 15, opsHrs: 8, note: 'EC2 + RDS + NAT' },
      managedC: { compute: 42, dbCache: 85, obs: 20, opsHrs: 2, note: 'Managed app + Managed PG/Redis' },
    };
  }
  if (mau &lt;= 10_000) {
    return {
      vps: { compute: 36, dbCache: 28, opsHrs: 12, note: '1 App VPS + 1 DB VPS + backup' },
      cloudB: { compute: 145, dbCache: 195, natFixed: 33, obs: 45, opsHrs: 14, note: '2 EC2 + ALB + RDS + ElastiCache + NAT' },
      managedC: { compute: 125, dbCache: 220, obs: 50, opsHrs: 4, note: 'Auto-scale app + Managed PG HA + Redis' },
    };
  }
  if (mau &lt;= 100_000) {
    return {
      vps: { compute: 240, dbCache: 280, opsHrs: 48, note: '4 App VPS + PG Primary/Replica + LB tu van hanh' },
      cloudB: { compute: 620, dbCache: 860, natFixed: 66, obs: 180, opsHrs: 32, note: 'Auto-scale EC2 + RDS Multi-AZ + Replica + NAT' },
      managedC: { compute: 580, dbCache: 920, obs: 190, opsHrs: 12, note: 'Managed Containers + Managed PG HA/Replica + Redis' },
    };
  }
  return {
    vps: { compute: 1450, dbCache: 1900, opsHrs: 180, note: 'Nhieu cum VPS + HAProxy + Patroni + truc 24/7 tu lo' },
    cloudB: { compute: 3600, dbCache: 4800, natFixed: 132, obs: 750, opsHrs: 70, note: 'Cum EC2 lon + RDS lon + ElastiCache + NAT' },
    managedC: { compute: 3400, dbCache: 5100, obs: 800, opsHrs: 32, note: 'Managed Multi-AZ + Read Replicas + CDN Edge' },
  };
}

function calcLlmCost(mau, useRouting) {
  const totalTurns = mau * ASSUMPTIONS.llmTurnsPerMauPerMonth;
  const totalInM = (totalTurns * ASSUMPTIONS.avgInputTokensPerTurn) / 1_000_000;
  const totalOutM = (totalTurns * ASSUMPTIONS.avgOutputTokensPerTurn) / 1_000_000;
  if (!useRouting) {
    return totalInM * ASSUMPTIONS.premiumLlmInPer1M + totalOutM * ASSUMPTIONS.premiumLlmOutPer1M;
  }
  const s = ASSUMPTIONS.routedCheapShare;
  const cheapCost =
    totalInM * s * ASSUMPTIONS.cheapLlmInPer1M + totalOutM * s * ASSUMPTIONS.cheapLlmOutPer1M;
  const premCost =
    totalInM * (1 - s) * ASSUMPTIONS.premiumLlmInPer1M +
    totalOutM * (1 - s) * ASSUMPTIONS.premiumLlmOutPer1M;
  return cheapCost + premCost;
}

function calcS3Cost(storageGb, egressGb) {
  const storage = storageGb * ASSUMPTIONS.s3StoragePerGb;
  <span class="tok-comment">// Assume avg 500 KB per read object =&gt; 2,000 GET/GB; S3 charges $0.40/million GETs</span>
  const getsMillion = (egressGb * 2000) / 1_000_000;
  const ops = getsMillion * ASSUMPTIONS.s3GetPerMillion;
  <span class="tok-comment">// AWS S3 tiered egress (us-east-1, matching AWS Price List API in os-2-1-egress):</span>
  <span class="tok-comment">// First 100 GB free; next 10 TB $0.09/GB; next 40 TB $0.085/GB; next 100 TB $0.07/GB; over 150 TB $0.05/GB</span>
  let rem = Math.max(0, egressGb - ASSUMPTIONS.s3FreeEgressGb);
  const egressTiers = [
    [10 * 1024, 0.09],
    [40 * 1024, 0.085],
    [100 * 1024, 0.07],
    [Infinity, 0.05],
  ];
  let egress = 0;
  for (const [cap, rate] of egressTiers) {
    const used = Math.min(rem, cap);
    egress += used * rate;
    rem -= used;
    if (rem &lt;= 0) break;
  }
  return { storage: storage + ops, egress };
}

function calcR2Cost(storageGb, egressGb, cdnHitRate) {
  const billableStorage = Math.max(0, storageGb - ASSUMPTIONS.r2FreeStorageGb);
  const storage = billableStorage * ASSUMPTIONS.r2StoragePerGb;
  <span class="tok-comment">// Assume avg 500 KB per read object =&gt; 2,000 GET/GB; CDN cache hits never reach R2</span>
  const originGetsMillion = ((egressGb * (1 - cdnHitRate)) * 2000) / 1_000_000;
  const billableGetsM = Math.max(0, originGetsMillion - ASSUMPTIONS.r2FreeClassBMillion);
  const ops = billableGetsM * ASSUMPTIONS.r2ClassBPerMillion;
  return { storage: storage + ops, egress: 0 };
}

function computeAll(mau) {
  const t = tierInfra(mau);
  const k = mau / 1_000;
  const storageGb = k * ASSUMPTIONS.storageGbPer1kMau;
  const egressGb = k * ASSUMPTIONS.egressGbPer1kMau;
  const natBackendGb = k * ASSUMPTIONS.natBackendGbPer1kMau;

  <span class="tok-comment">// Option A: VPS + R2 + Model Routing</span>
  const r2A = calcR2Cost(storageGb, egressGb, ASSUMPTIONS.cdnCacheHitRate);
  const llmA = calcLlmCost(mau, true);
  const obsA = mau &lt;= 10_000 ? 0 : mau &lt;= 100_000 ? 40 : 250;
  const coreA = t.vps.compute + t.vps.dbCache + r2A.storage + r2A.egress + obsA;
  const infraA = coreA + llmA;
  const tcoA = infraA + t.vps.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  <span class="tok-comment">// Option B: Cloud IaaS + S3 (no CDN optimization) + single premium LLM</span>
  <span class="tok-comment">// Note: user media downloads exit S3 via Internet Gateway (billed as S3 egress);</span>
  <span class="tok-comment">// natTrafficCost models private-subnet backend traffic (external APIs or S3 without a free S3 Gateway Endpoint)</span>
  const s3B = calcS3Cost(storageGb, egressGb);
  const natTrafficCost = natBackendGb * ASSUMPTIONS.cloudNatPerGb;
  const egressB = s3B.egress + t.cloudB.natFixed + natTrafficCost;
  const llmB = calcLlmCost(mau, false);
  const coreB = t.cloudB.compute + t.cloudB.dbCache + s3B.storage + egressB + t.cloudB.obs;
  const infraB = coreB + llmB;
  const tcoB = infraB + t.cloudB.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  <span class="tok-comment">// Option C: Managed Cloud + R2/CDN + Model Routing</span>
  const r2C = calcR2Cost(storageGb, egressGb, ASSUMPTIONS.cdnCacheHitRate);
  const llmC = calcLlmCost(mau, true);
  const apiEgressC = Math.max(0, egressGb * 0.06 - 100) * 0.08;
  const coreC = t.managedC.compute + t.managedC.dbCache + r2C.storage + apiEgressC + t.managedC.obs;
  const infraC = coreC + llmC;
  const tcoC = infraC + t.managedC.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  return {
    mau,
    storageGb,
    egressGb,
    A: {
      compute: t.vps.compute, db: t.vps.dbCache, storage: r2A.storage, egress: r2A.egress,
      llm: llmA, obs: obsA, core: coreA, infra: infraA,
      corePer1k: coreA / k, per1k: infraA / k, opsHrs: t.vps.opsHrs, tco: tcoA,
    },
    B: {
      compute: t.cloudB.compute, db: t.cloudB.dbCache, storage: s3B.storage, egress: egressB,
      llm: llmB, obs: t.cloudB.obs, core: coreB, infra: infraB,
      corePer1k: coreB / k, per1k: infraB / k, opsHrs: t.cloudB.opsHrs, tco: tcoB,
    },
    C: {
      compute: t.managedC.compute, db: t.managedC.dbCache, storage: r2C.storage, egress: apiEgressC,
      llm: llmC, obs: t.managedC.obs, core: coreC, infra: infraC,
      corePer1k: coreC / k, per1k: infraC / k, opsHrs: t.managedC.opsHrs, tco: tcoC,
    },
  };
}

const fmtUsd = (n) =&gt; &#96;$&#36;{n.toFixed(2).padStart(9)}&#96;;

console.log('=== DEMO 1: MO HINH CHI PHI LABFLOW AI (VPS vs CLOUD+S3 vs MANAGED+R2) ===');
console.log(&#96;Gia dinh: &#36;{ASSUMPTIONS.storageGbPer1kMau} GB luu/1k MAU | &#36;{ASSUMPTIONS.egressGbPer1kMau} GB egress/1k MAU | &#36;{ASSUMPTIONS.natBackendGbPer1kMau} GB NAT/1k MAU | &#36;{ASSUMPTIONS.llmTurnsPerMauPerMonth} luot LLM/MAU/thang&#96;);
console.log(&#96;LLM: 1 model dat ($&#36;{ASSUMPTIONS.premiumLlmInPer1M}/$&#36;{ASSUMPTIONS.premiumLlmOutPer1M} per 1M) vs dinh tuyen &#36;{(ASSUMPTIONS.routedCheapShare * 100).toFixed(0)}% model re ($&#36;{ASSUMPTIONS.cheapLlmInPer1M}/$&#36;{ASSUMPTIONS.cheapLlmOutPer1M})&#96;);
console.log(&#96;Gio cong ky su (TCO cong ty): $&#36;{ASSUMPTIONS.engRateCompanyUsdHr}/gio | Luu y: don gia tham chieu, thay bang bang gia that cua ban.&#96;);
console.log('');

const tiers = [1_000, 10_000, 100_000, 1_000_000];
const rows = tiers.map(computeAll);

console.log('1) TONG HOA DON HA TANG ($/thang) VA DON GIA TREN 1.000 MAU ($/1k MAU):');
console.log('MAU        | PA A (VPS+R2+Route) | $/1k MAU  | PA B (Cloud+S3+1LLM) | $/1k MAU  | PA C (Managed+R2)   | $/1k MAU  | Ty le B/A');
console.log('-----------+---------------------+-----------+----------------------+-----------+---------------------+-----------+----------');
for (const r of rows) {
  const ratio = r.B.infra / r.A.infra;
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.infra).padStart(19)} | &#36;{fmtUsd(r.A.per1k).padStart(9)} | &#36;{fmtUsd(r.B.infra).padStart(20)} | &#36;{fmtUsd(r.B.per1k).padStart(9)} | &#36;{fmtUsd(r.C.infra).padStart(19)} | &#36;{fmtUsd(r.C.per1k).padStart(9)} | &#36;{(ratio.toFixed(1) + 'x').padStart(9)}&#96;,
  );
}

console.log('');
console.log('2) HIEU UNG LOI THE QUY MO (KHONG LLM) vs SAN BIEN DOI (CO LLM) - $/1.000 MAU/THANG:');
console.log('MAU        | PA A khong LLM | PA A co LLM | PA B khong LLM | PA B co LLM | PA C khong LLM | PA C co LLM');
console.log('-----------+----------------+-------------+----------------+-------------+----------------+------------');
for (const r of rows) {
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.corePer1k).padStart(14)} | &#36;{fmtUsd(r.A.per1k).padStart(11)} | &#36;{fmtUsd(r.B.corePer1k).padStart(14)} | &#36;{fmtUsd(r.B.per1k).padStart(11)} | &#36;{fmtUsd(r.C.corePer1k).padStart(14)} | &#36;{fmtUsd(r.C.per1k).padStart(11)}&#96;,
  );
}

console.log('');
console.log('3) PHAN RA CO CAU CHI PHI O MOC 100.000 MAU (luu 500 GB, egress 10.000 GB, 400k luot LLM/thang):');
const r100k = rows[2];
console.log('Hang muc         | PA A (VPS+R2)  | PA B (Cloud+S3) | PA C (Managed+R2)');
console.log('-----------------+----------------+-----------------+------------------');
for (const [label, key] of [
  ['Compute (may)', 'compute'],
  ['DB + Cache', 'db'],
  ['Storage + Ops', 'storage'],
  ['Egress + NAT', 'egress'],
  ['LLM API', 'llm'],
  ['Log/Monitoring', 'obs'],
  ['TONG HA TANG', 'infra'],
]) {
  console.log(
    &#96;&#36;{label.padEnd(16)} | &#36;{fmtUsd(r100k.A[key]).padStart(14)} | &#36;{fmtUsd(r100k.B[key]).padStart(15)} | &#36;{fmtUsd(r100k.C[key]).padStart(17)}&#96;,
  );
}

console.log('');
console.log(&#96;4) TONG CHI PHI SO HUU (TCO = HA TANG + GIO VAN HANH x $&#36;{ASSUMPTIONS.engRateCompanyUsdHr}/h):&#96;);
console.log('MAU        | PA A (Infra + Ops)   | PA C (Infra + Ops)   | Chenh lech (C - A) | Ket luan (goc cong ty)');
console.log('-----------+----------------------+----------------------+--------------------+-----------------------');
for (const r of rows) {
  const diff = r.C.tco - r.A.tco;
  const verdict = diff &gt; 0 ? 'VPS (A) re hon TCO' : 'Managed (C) re hon TCO';
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.tco)} (&#36;{String(r.A.opsHrs).padStart(3)}h) | &#36;{fmtUsd(r.C.tco)} (&#36;{String(r.C.opsHrs).padStart(3)}h) | &#36;{(diff &gt;= 0 ? '+' : '-') + '$' + Math.abs(diff).toFixed(2).padStart(14)} | &#36;{verdict}&#96;,
  );
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — deterministic arithmetic from the declared assumptions above):</p>
<div class="out">=== DEMO 1: MO HINH CHI PHI LABFLOW AI (VPS vs CLOUD+S3 vs MANAGED+R2) ===
Gia dinh: 5 GB luu/1k MAU | 100 GB egress/1k MAU | 25 GB NAT/1k MAU | 4 luot LLM/MAU/thang
LLM: 1 model dat ($3/$15 per 1M) vs dinh tuyen 75% model re ($0.25/$1)
Gio cong ky su (TCO cong ty): $45/gio | Luu y: don gia tham chieu, thay bang bang gia that cua ban.

1) TONG HOA DON HA TANG ($/thang) VA DON GIA TREN 1.000 MAU ($/1k MAU):
MAU        | PA A (VPS+R2+Route) | $/1k MAU  | PA B (Cloud+S3+1LLM) | $/1k MAU  | PA C (Managed+R2)   | $/1k MAU  | Ty le B/A
-----------+---------------------+-----------+----------------------+-----------+---------------------+-----------+----------
      1000 |          $    26.85 | $    26.85 |           $   210.92 | $   210.92 |          $   161.85 | $   161.85 |      7.9x
     10000 |          $   213.10 | $    21.31 |           $   998.20 | $    99.82 |          $   544.10 | $    54.41 |      4.7x
    100000 |          $  2052.35 | $    20.52 |           $  7609.00 | $    76.09 |          $  3222.35 | $    32.22 |      3.7x
   1000000 |          $ 18532.05 | $    18.53 |           $ 67014.20 | $    67.01 |          $ 24704.05 | $    24.70 |      3.6x

2) HIEU UNG LOI THE QUY MO (KHONG LLM) vs SAN BIEN DOI (CO LLM) - $/1.000 MAU/THANG:
MAU        | PA A khong LLM | PA A co LLM | PA B khong LLM | PA B co LLM | PA C khong LLM | PA C co LLM
-----------+----------------+-------------+----------------+-------------+----------------+------------
      1000 |     $    12.00 |  $    26.85 |     $   162.32 |  $   210.92 |     $   147.00 |  $   161.85
     10000 |     $     6.46 |  $    21.31 |     $    51.22 |  $    99.82 |     $    39.56 |  $    54.41
    100000 |     $     5.67 |  $    20.52 |     $    27.49 |  $    76.09 |     $    17.37 |  $    32.22
   1000000 |     $     3.68 |  $    18.53 |     $    18.41 |  $    67.01 |     $     9.85 |  $    24.70

3) PHAN RA CO CAU CHI PHI O MOC 100.000 MAU (luu 500 GB, egress 10.000 GB, 400k luot LLM/thang):
Hang muc         | PA A (VPS+R2)  | PA B (Cloud+S3) | PA C (Managed+R2)
-----------------+----------------+-----------------+------------------
Compute (may)    |     $   240.00 |      $   620.00 |        $   580.00
DB + Cache       |     $   280.00 |      $   860.00 |        $   920.00
Storage + Ops    |     $     7.35 |      $    19.50 |        $     7.35
Egress + NAT     |     $     0.00 |      $  1069.50 |        $    40.00
LLM API          |     $  1485.00 |      $  4860.00 |        $  1485.00
Log/Monitoring   |     $    40.00 |      $   180.00 |        $   190.00
TONG HA TANG     |     $  2052.35 |      $  7609.00 |        $  3222.35

4) TONG CHI PHI SO HUU (TCO = HA TANG + GIO VAN HANH x $45/h):
MAU        | PA A (Infra + Ops)   | PA C (Infra + Ops)   | Chenh lech (C - A) | Ket luan (goc cong ty)
-----------+----------------------+----------------------+--------------------+-----------------------
      1000 | $   206.85 (  4h) | $   251.85 (  2h) | +$         45.00 | VPS (A) re hon TCO
     10000 | $   753.10 ( 12h) | $   724.10 (  4h) | -$         29.00 | Managed (C) re hon TCO
    100000 | $  4212.35 ( 48h) | $  3762.35 ( 12h) | -$        450.00 | Managed (C) re hon TCO
   1000000 | $ 26632.05 (180h) | $ 26144.05 ( 32h) | -$        488.00 | Managed (C) re hon TCO</div>

<p>Read all four tables carefully — every number tells a story that separates senior engineers from slide-deck architects:</p>
<ol>
  <li><strong>At 1,000 MAU, VPS beats Cloud + S3 by 7.9&times; ($26.85 vs $210.92):</strong> For a university capstone (SWP391) or early solo SaaS, putting everything on one 6 GB VPS + R2 keeps your monthly bill under the price of a few meals. Spinning up RDS + NAT Gateway + ElastiCache for 1,000 students wastes nearly $184/month on idle plumbing.</li>
  <li><strong>Table 2 reveals the two opposing physics of unit economics:</strong> Without LLM, Option C drops <strong>14.9&times;</strong> in unit cost as you scale (<code>$147.00 &rarr; $9.85 / 1k MAU</code>) thanks to economies of scale, while Option B stalls at <code>$18.41 / 1k MAU</code> even after AWS tiered egress discounts above 10 TB because S3 egress + private-subnet NAT traffic refuse to disappear. Now look at the "with LLM" column: even at 1,000,000 MAU, Option A hits a hard variable floor of <code>$18.53 / 1k MAU</code> (of which <code>$14.85</code> is LLM), and Option B is trapped at <code>$67.01 / 1k MAU</code>!</li>
  <li><strong>Table 3 exposes the real culprits at 100,000 MAU:</strong> Everyone argues about whether app servers cost $240 or $580, yet in Option B <strong>LLM API ($4,860) and Egress + NAT ($1,069.50) eat ~78% of the entire $7,609 bill</strong> (and S3 <code>Storage + Ops</code> reaches <code>$19.50</code> once you include <code>$0.40/million</code> GET requests). Note also that user media downloads leave S3 via the Internet Gateway while <code>natTrafficCost</code> captures private-subnet backend traffic calling external APIs or pulling from S3 when a free S3 Gateway Endpoint is missing. Fixing those two architectural lines (R2 + task-based LLM routing) saves <code>$4,404.50/month</code> — far more than any micro-optimization on EC2 sizing.</li>
  <li><strong>Table 4 shows the TCO flip:</strong> On pure infrastructure invoices, self-managed VPS clusters (Option A) stay cheaper than Managed Cloud (Option C) at every tier. Add realistic company engineering hours at <code>$45/hr</code> (managing replication, failover, patching, backup drills), and <strong>Managed Cloud flips cheaper starting around 10,000–100,000 MAU</strong> (saving $450/month in TCO at 100k MAU while giving you Multi-AZ failover). Conversely, if you are a student or solo founder valuing your own ops hours near $0 cash out of pocket, Option A stays dramatically cheaper.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">0 – 5,000 MAU (Capstone / MVP)</div><div class="lz-nsub">1 VPS (4–6 GB) + Docker Compose + Cloudflare DNS/CDN + R2. Fixed bill ~$15–$35/mo. Build Docker images locally or in CI, never on the live VPS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">5,000 – 30,000 MAU (Growing product)</div><div class="lz-nsub">Split DB onto its own box or Managed PostgreSQL (automated PITR backups), keep R2 + CDN, enforce task-based LLM routing and daily budget caps.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">30,000 – 250,000 MAU (Revenue + SLA)</div><div class="lz-nsub">Managed Cloud DB (Multi-AZ + read replica) + stateless app instances behind LB + R2 zero-egress origin. TCO beats self-managed HA clusters once engineers are on payroll.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">250,000+ MAU (Scale &amp; FinOps)</div><div class="lz-nsub">Reserved / Savings Plans (1–3 yr commitment, ~30%–60% off baseline compute), prompt caching (reusing unchanged prompt prefixes at ~75%–90% off input cost) + small specialized models, tiered log retention, and monthly unit-cost reviews per feature.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — optimizing for the wrong side of the TCO curve.</strong> Two opposite mistakes happen every week: (1) a student or two-person startup builds an AWS Multi-AZ + Kubernetes + NAT Gateway stack for 500 users and burns $300/month before earning $1; (2) a funded team of 15 engineers insists on self-managing PostgreSQL clusters with <strong>Patroni</strong> (an open-source orchestrator that automates PostgreSQL primary/replica failover) on cheap VPS boxes to "save $600/month", then loses 50 engineer-hours/month to failover bugs and midnight outages — costing the company over $2,200/month in hidden payroll and lost feature velocity. Always check whether <strong>cash bill</strong> or <strong>engineer time</strong> is your scarcer resource today. (For moving cleanly between providers without data loss, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy to VPS — 14.4 Cost and switching providers safely</a>.)</p></div>

<h3>4. LLM cost per turn — and why list prices lie inside agent loops</h3>

<p>In Table 3 above, LLM API calls became the single largest expense even at a modest <code>4 turns/MAU/month</code>. Why do AI features blow through budgets faster than almost any traditional backend feature? Because LLM pricing hides <strong>four non-obvious multipliers</strong> that never appear in a naive "price per 1M tokens" comparison (you will explore prompt engineering and agent evaluation in depth in <a href="/courses/llm-apps">Building AI Apps with LLMs</a> and <a href="/courses/ai-agents">AI Agents &amp; LLM Evaluation</a>):</p>

<ol>
  <li><strong>Output tokens cost 3&times;–5&times; more than input tokens — and hidden <code>reasoning_tokens</code> bill as output:</strong> Reasoning-capable models think internally before printing the final answer. Users only see 300 words on screen, yet your invoice pays for both the visible answer <em>and</em> hundreds or thousands of hidden reasoning tokens.</li>
  <li><strong>Quadratic growth <code>O(k&sup2;)</code> in multi-turn chat &amp; agent tool loops:</strong> LLM APIs are stateless. Turn 1 sends the system prompt + user question. Turn 2 resends the system prompt + Turn 1 + tool output + Turn 2. By Turn 6 of an agent loop reading database rows or docs, you have paid to re-read early messages five times over.</li>
  <li><strong>List price per single turn does NOT predict agent-loop price:</strong> Measured directly on the real LLM gateway powering <code>cuongthai.com</code>, a model with a <em>cheaper</em> single-turn list price actually ended up <strong>multiple times more expensive</strong> inside a tool-calling loop because the gateway wrapped thousands of hidden tokens around every iteration. Worse, one model (since removed) <strong>ignored <code>max_tokens</code></strong> and returned outputs dozens of times longer than requested — silently breaking every cost cap!</li>
  <li><strong>Unattended background jobs bleed money in your sleep:</strong> A daily morning digest or auto-classifier cron job left enabled by default runs every single day whether users read it or not. On <code>cuongthai.com</code>, a single forgotten environment variable once caused a background AI job to generate posts and incur charges every morning — leading to a strict production rule: <strong>all background AI jobs default to OFF</strong>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Guard 1 · Routing</span><span class="lz-t">Model by TASK, not module</span><span class="lz-d">Map each job type via env vars: cheap model for summaries/background tasks, stronger model only where humans read every word.</span></div>
  <div class="lz-step"><span class="lz-k">Guard 2 · User Cap</span><span class="lz-t">Per-user daily token ceiling</span><span class="lz-d">Hard-code a safe default ceiling even if the env var is omitted, plus per-minute/day question rate limits (counting user questions, not tool loops).</span></div>
  <div class="lz-step"><span class="lz-k">Guard 3 · Two-Tier Cap</span><span class="lz-t">Soft cap &amp; Hard cap (USD/day)</span><span class="lz-d">Hitting the <strong>soft cap</strong> shuts off background jobs immediately while keeping live user chat alive; hitting the <strong>hard cap</strong> halts all AI calls to protect the wallet.</span></div>
  <div class="lz-step"><span class="lz-k">Guard 4 · Reconciliation</span><span class="lz-t">Ledger = estimate, not truth</span><span class="lz-d">Treat your internal DB cost ledger as an anomaly alarm; reconcile against the real provider invoice and test every new model in a real tool loop before rollout.</span></div>
</div>

<p>Before running the simulation, make sure two core LLM cost-control mechanisms are crystal clear (since the dedicated AI courses are still being written):</p>
<ul>
  <li><strong>Prompt caching (KV-cache prefix reuse — NOT Redis response caching):</strong> Redis caches a whole <em>answer</em> for an identical question; by contrast, an LLM gateway's <strong>prompt cache</strong> saves the precomputed internal computation state (KV-cache) of an <strong>exact, unchanged prefix from the very start of the prompt</strong> (system instructions, tool schemas, background docs), discounting repeated prefix input tokens by <strong>~75%–90%</strong>. If a single token near the start shifts, everything after it misses cache 100%.</li>
  <li><strong>Sliding window vs periodic context compaction:</strong> A <em>sliding window</em> drops the oldest turn on every step so history stays bounded, whereas <em>periodic context compaction</em> keeps the prefix untouched and summarizes older turns only once every <em>N</em> steps. Because prompt caching demands an exact prefix from token 0, dropping Turn 1 on every step invalidates the history cache on every subsequent turn (leaving only <code>systemTokens</code> cached), while periodic compaction preserves history cache hits between compaction points!</li>
</ul>

<p>See every single one of those multipliers and caching mechanics in real numbers. Run <code>02-mo-phong-chi-phi-llm-va-chot.mjs</code> (Node 22+, zero dependencies) to compare six agent-loop designs across 1,000 sessions, plus a 30-day incident simulation combining a forgotten morning cron job and a 4,000-request spam burst:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/02-mo-phong-chi-phi-llm-va-chot.mjs</span>
<span class="tok-comment">// Part A: Simulates quadratic O(k^2) token growth across 6-step LabFlow agent loops,</span>
<span class="tok-comment">// hidden reasoning_tokens, the cheaper-list-price paradox (hidden wrapper tokens),</span>
<span class="tok-comment">// ignored max_tokens, and exact-prefix prompt caching (sliding window vs periodic compaction).</span>
<span class="tok-comment">// Part B: 30-day incident simulation (forgotten background cron + Day-14 spam attack)</span>
<span class="tok-comment">// comparing an unguarded system vs a 4-layer guarded system (cuongthai.com pattern).</span>
<span class="tok-comment">// Runs on Node 22+ with zero external npm packages.</span>

const PRICING = {
  <span class="tok-comment">// Reference pricing in USD / 1M tokens</span>
  premium: { name: 'Model chuan (chat/code)', inPer1M: 3.0, cachedInPer1M: 0.3, outPer1M: 15.0 },
  midClean: { name: 'Model tam trung sach', inPer1M: 1.0, cachedInPer1M: 0.1, outPer1M: 4.0 },
  <span class="tok-comment">// Cheaper list price than midClean ($0.60/$2.40 vs $1.00/$4.00) but gateway wraps hidden tokens each tool turn</span>
  trickyCheap: { name: 'Model le re (nhung boc/vo tran)', inPer1M: 0.6, cachedInPer1M: 0.6, outPer1M: 2.4 },
  cheap: { name: 'Model re (tom tat/rut trich)', inPer1M: 0.25, cachedInPer1M: 0.03, outPer1M: 1.0 },
};

function calcTokensCost(model, { freshIn, cachedIn = 0, out, reasoning = 0 }) {
  <span class="tok-comment">// Reasoning tokens bill as output tokens even though users never see them on screen</span>
  return (
    (freshIn / 1_000_000) * model.inPer1M +
    (cachedIn / 1_000_000) * model.cachedInPer1M +
    ((out + reasoning) / 1_000_000) * model.outPer1M
  );
}

<span class="tok-comment">// Real prompt caching (KV-cache) only hits on the EXACT unchanged prefix starting from token 0</span>
function sharedPrefixTokens(prevBlocks, currBlocks) {
  let matched = 0;
  const len = Math.min(prevBlocks.length, currBlocks.length);
  for (let idx = 0; idx &lt; len; idx++) {
    if (prevBlocks[idx].id !== currBlocks[idx].id || prevBlocks[idx].tokens !== currBlocks[idx].tokens) {
      break;
    }
    matched += currBlocks[idx].tokens;
  }
  return matched;
}

<span class="tok-comment">// Simulates a k-turn agent session: each turn resends history + tool outputs</span>
<span class="tok-comment">// - slidingWindowTurns: drops oldest turns every step -&gt; once old turns drop, only systemTokens hits cache</span>
<span class="tok-comment">// - compactEvery: preserves prefix and compacts history periodically every N turns -&gt; caches history between compactions</span>
function simulateSession({
  turns,
  systemTokens,
  userTokensPerTurn,
  toolPayloadPerTurn,
  visibleOutPerTurn,
  reasoningOutPerTurn = 0,
  hiddenWrapperPerTurn = 0,
  slidingWindowTurns = Infinity,
  compactEvery = Infinity,
  summaryTokens = 400,
  usePromptCache = false,
  model,
}) {
  let history = [];
  let prevPromptBlocks = [];
  let totalIn = 0;
  let totalCachedIn = 0;
  let totalOut = 0;
  let totalReasoning = 0;
  let totalCost = 0;

  for (let i = 1; i &lt;= turns; i++) {
    if (compactEvery !== Infinity &amp;&amp; history.length &gt;= compactEvery) {
      history = [{ id: &#96;sum_&#36;{i}&#96;, blocks: [{ id: &#96;sum_&#36;{i}&#96;, tokens: summaryTokens }] }];
    }
    const activeHistory =
      slidingWindowTurns === Infinity ? history : history.slice(-slidingWindowTurns);

    const currPromptBlocks = [
      { id: 'system', tokens: systemTokens },
      ...activeHistory.flatMap((h) =&gt; h.blocks),
      { id: &#96;user_&#36;{i}&#96;, tokens: userTokensPerTurn },
    ];
    if (hiddenWrapperPerTurn &gt; 0) {
      currPromptBlocks.push({ id: &#96;wrap_&#36;{i}&#96;, tokens: hiddenWrapperPerTurn });
    }

    const totalPromptIn = currPromptBlocks.reduce((s, b) =&gt; s + b.tokens, 0);
    const cachedIn = usePromptCache ? sharedPrefixTokens(prevPromptBlocks, currPromptBlocks) : 0;
    const freshIn = totalPromptIn - cachedIn;

    const cost = calcTokensCost(model, {
      freshIn,
      cachedIn,
      out: visibleOutPerTurn,
      reasoning: reasoningOutPerTurn,
    });

    totalIn += totalPromptIn;
    totalCachedIn += cachedIn;
    totalOut += visibleOutPerTurn;
    totalReasoning += reasoningOutPerTurn;
    totalCost += cost;

    prevPromptBlocks = currPromptBlocks;
    <span class="tok-comment">// Turn i's visibleOut + toolPayload enter the input prompt for the FIRST time at turn i+1 (cannot be cached yet at i+1)</span>
    history.push({
      id: &#96;turn_&#36;{i}&#96;,
      blocks: [
        { id: &#96;user_&#36;{i}&#96;, tokens: userTokensPerTurn },
        { id: &#96;reply_tool_&#36;{i}&#96;, tokens: visibleOutPerTurn + toolPayloadPerTurn },
      ],
    });
  }

  return { totalIn, totalCachedIn, totalOut, totalReasoning, totalCost };
}

console.log('=== DEMO 2: CHI PHI LLM THEO LUOT, VONG LAP AGENT VA CHOT NGAN SACH ===');
console.log('');
console.log('PHAN A: 1.000 PHIEN AGENT LABFLOW (MOI PHIEN 6 VONG GOI TOOL)');
console.log('Kich ban                                           | Tong In (Cached) | Out+Reason | Gia 1 phien | Gia 1.000 phien');
console.log('---------------------------------------------------+------------------+------------+-------------+----------------');

const scenarios = [
  {
    label: '1. Model chuan ($3/$15), full lich su, ko cache',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, reasoningOutPerTurn: 0, model: PRICING.premium,
    }),
  },
  {
    label: '2. Model chuan + reasoning_tokens an (900/vong)',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, reasoningOutPerTurn: 900, model: PRICING.premium,
    }),
  },
  {
    label: '3. Model tam trung sach ($1/$4), khong boc an',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, hiddenWrapperPerTurn: 0, model: PRICING.midClean,
    }),
  },
  {
    label: '4. Model le re hon ($0.6/$2.4) NHUNG boc 8k tok/v',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, hiddenWrapperPerTurn: 8000, model: PRICING.trickyCheap,
    }),
  },
  {
    label: '5. Model le re NHUNG phot lo max_tokens (8x out)',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 2560, hiddenWrapperPerTurn: 1200, model: PRICING.trickyCheap,
    }),
  },
  {
    label: '6. Toi uu: 5 vong re (nen 3v+cache) + 1 chuan',
    res: (() =&gt; {
      <span class="tok-comment">// Keep prefix intact and compact every 3 turns so KV-cache hits history between compaction points</span>
      const mid = simulateSession({
        turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
        visibleOutPerTurn: 220, compactEvery: 3, summaryTokens: 400, usePromptCache: true, model: PRICING.cheap,
      });
      const finalTurn = simulateSession({
        turns: 1, systemTokens: 1200, userTokensPerTurn: 900, toolPayloadPerTurn: 0,
        visibleOutPerTurn: 350, usePromptCache: false, model: PRICING.premium,
      });
      return {
        totalIn: mid.totalIn + finalTurn.totalIn,
        totalCachedIn: mid.totalCachedIn + finalTurn.totalCachedIn,
        totalOut: mid.totalOut + finalTurn.totalOut,
        totalReasoning: 0,
        totalCost: mid.totalCost + finalTurn.totalCost,
      };
    })(),
  },
];

for (const s of scenarios) {
  const outAll = s.res.totalOut + s.res.totalReasoning;
  const inCol = &#96;&#36;{s.res.totalIn} (&#36;{s.res.totalCachedIn})&#96;;
  console.log(
    &#96;&#36;{s.label.padEnd(50)} | &#36;{inCol.padStart(16)} | &#36;{String(outAll).padStart(10)} | $&#36;{s.res.totalCost.toFixed(4).padStart(10)} | $&#36;{(s.res.totalCost * 1000).toFixed(2).padStart(14)}&#96;,
  );
}

<span class="tok-comment">// Direct KV-cache comparison: per-turn sliding window (slidingWindowTurns=2) busts history cache from turn 4 onward</span>
const slidingOnly = simulateSession({
  turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
  visibleOutPerTurn: 220, slidingWindowTurns: 2, usePromptCache: true, model: PRICING.cheap,
});
const compactPeriodic = simulateSession({
  turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
  visibleOutPerTurn: 220, compactEvery: 3, summaryTokens: 400, usePromptCache: true, model: PRICING.cheap,
});

const paradoxRatio = scenarios[3].res.totalCost / scenarios[2].res.totalCost;
const runawayRatio = scenarios[4].res.totalCost / scenarios[2].res.totalCost;
const savingRatio = scenarios[1].res.totalCost / scenarios[5].res.totalCost;
console.log(&#96;=&gt; Nghich ly: Model gia le re hon 40% (#4) lai DAT hon &#36;{paradoxRatio.toFixed(2)}x (#3) vi boc 8k tok an/vong; phot lo max_tokens (#5) dat hon &#36;{runawayRatio.toFixed(2)}x.&#96;);
console.log(&#96;=&gt; Toi uu dinh tuyen + nen dinh ky + prompt cache (#6) re hon &#36;{savingRatio.toFixed(1)}x so voi model suy luan full lich su (#2).&#96;);
console.log(&#96;=&gt; Luu y KV-cache (5 vong re): cua so truot 2 vong cache &#36;{slidingOnly.totalCachedIn}/&#36;{slidingOnly.totalIn} tok ($&#36;{(slidingOnly.totalCost * 1000).toFixed(2)}/1k phien) vs nen dinh ky 3 vong cache &#36;{compactPeriodic.totalCachedIn}/&#36;{compactPeriodic.totalIn} tok ($&#36;{(compactPeriodic.totalCost * 1000).toFixed(2)}/1k phien).&#96;);

<span class="tok-comment">// Part B: 30-day simulation with two realistic incidents:</span>
<span class="tok-comment">//  - Forgotten background morning digest cron ($12/day)</span>
<span class="tok-comment">//  - Day 14: 1 account scripted to spam 4,000 queries ($0.025/req = $100/day)</span>
<span class="tok-comment">//  - Day 20: admin temporarily enables background cron when daily spend is already $8 -&gt; $15 soft cap cuts background job on that 1 day</span>
console.log('');
console.log('PHAN B: MO PHONG 30 NGAY CO SU CO (CRON NEN QUEN TAT + NGAY 14 BI SPAM 4.000 CAU)');
const DAILY_NORMAL_USER_COST = 8.0;
const DAILY_FORGOTTEN_CRON_COST = 12.0;
const DAY14_SPAM_REQUESTS = 4000;
const SPAM_COST_PER_REQ = 0.025;

<span class="tok-comment">// 4-layer budget guard config (cuongthai.com pattern)</span>
const SOFT_DAILY_CAP = 15.0;
const HARD_DAILY_CAP = 25.0;
const USER_DAILY_CAP_USD = 0.50;
const CRON_DEFAULT_ENABLED = false;

let noGuardTotal = 0;
let guardedTotal = 0;
let guardedBlockedSpamReqs = 0;
let guardedSoftTriggeredDays = 0;

for (let day = 1; day &lt;= 30; day++) {
  const spamCost = day === 14 ? DAY14_SPAM_REQUESTS * SPAM_COST_PER_REQ : 0;
  noGuardTotal += DAILY_NORMAL_USER_COST + DAILY_FORGOTTEN_CRON_COST + spamCost;

  let dayCost = DAILY_NORMAL_USER_COST;
  if (day === 14) {
    const allowedSpamReqs = Math.floor(USER_DAILY_CAP_USD / SPAM_COST_PER_REQ);
    guardedBlockedSpamReqs = DAY14_SPAM_REQUESTS - allowedSpamReqs;
    dayCost += allowedSpamReqs * SPAM_COST_PER_REQ;
  }
  const cronOnToday = CRON_DEFAULT_ENABLED || day === 20;
  if (cronOnToday) {
    if (dayCost + DAILY_FORGOTTEN_CRON_COST &gt; SOFT_DAILY_CAP) {
      dayCost += Math.max(0, SOFT_DAILY_CAP - dayCost);
      guardedSoftTriggeredDays++;
    } else {
      dayCost += DAILY_FORGOTTEN_CRON_COST;
    }
  }
  dayCost = Math.min(dayCost, HARD_DAILY_CAP);
  guardedTotal += dayCost;
}

console.log(&#96;- He KHONG co chot chi phi (30 ngay): $&#36;{noGuardTotal.toFixed(2)} (trong do $360.00 cron quen tat + $100.00 spam ngay 14)&#96;);
console.log(&#96;- He CO chot 4 lop (30 ngay):         $&#36;{guardedTotal.toFixed(2)} (chan &#36;{guardedBlockedSpamReqs}/&#36;{DAY14_SPAM_REQUESTS} req spam; nguong mem cat viec nen &#36;{guardedSoftTriggeredDays} ngay)&#96;);
console.log(&#96;- Tien tranh that thoat trong thang:  $&#36;{(noGuardTotal - guardedTotal).toFixed(2)} (giam &#36;{((1 - guardedTotal / noGuardTotal) * 100).toFixed(1)}%)&#96;);</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 2: CHI PHI LLM THEO LUOT, VONG LAP AGENT VA CHOT NGAN SACH ===

PHAN A: 1.000 PHIEN AGENT LABFLOW (MOI PHIEN 6 VONG GOI TOOL)
Kich ban                                           | Tong In (Cached) | Out+Reason | Gia 1 phien | Gia 1.000 phien
---------------------------------------------------+------------------+------------+-------------+----------------
1. Model chuan ($3/$15), full lich su, ko cache    |        30030 (0) |       1920 | $    0.1189 | $        118.89
2. Model chuan + reasoning_tokens an (900/vong)    |        30030 (0) |       7320 | $    0.1999 | $        199.89
3. Model tam trung sach ($1/$4), khong boc an      |        30030 (0) |       1920 | $    0.0377 | $         37.71
4. Model le re hon ($0.6/$2.4) NHUNG boc 8k tok/v  |        78030 (0) |       1920 | $    0.0514 | $         51.43
5. Model le re NHUNG phot lo max_tokens (8x out)   |        70830 (0) |      15360 | $    0.0794 | $         79.36
6. Toi uu: 5 vong re (nen 3v+cache) + 1 chuan      |     15200 (7090) |       1450 | $    0.0144 | $         14.37
=&gt; Nghich ly: Model gia le re hon 40% (#4) lai DAT hon 1.36x (#3) vi boc 8k tok an/vong; phot lo max_tokens (#5) dat hon 2.10x.
=&gt; Toi uu dinh tuyen + nen dinh ky + prompt cache (#6) re hon 13.9x so voi model suy luan full lich su (#2).
=&gt; Luu y KV-cache (5 vong re): cua so truot 2 vong cache 6510/16350 tok ($3.76/1k phien) vs nen dinh ky 3 vong cache 7090/13100 tok ($2.82/1k phien).

PHAN B: MO PHONG 30 NGAY CO SU CO (CRON NEN QUEN TAT + NGAY 14 BI SPAM 4.000 CAU)
- He KHONG co chot chi phi (30 ngay): $700.00 (trong do $360.00 cron quen tat + $100.00 spam ngay 14)
- He CO chot 4 lop (30 ngay):         $247.50 (chan 3980/4000 req spam; nguong mem cat viec nen 1 ngay)
- Tien tranh that thoat trong thang:  $452.50 (giam 64.6%)</div>

<p>Look at Scenario #3 vs #4 and #5: a model whose published list price is <strong>40% cheaper</strong> (<code>$0.60/$2.40</code> vs <code>$1.00/$4.00</code>) ended up <strong>1.36&times; more expensive</strong> once the gateway wrapped 8,000 hidden tokens per tool call — and <strong>2.10&times; more expensive</strong> if it ignored <code>max_tokens</code>! Meanwhile, routing the 5 intermediate tool-extraction steps to a cheap model with <strong>periodic compaction every 3 turns + exact-prefix prompt caching</strong>, and reserving the strong model for the final user-facing answer dropped 1,000 sessions from <code>$199.89</code> to <code>$14.37</code> — a <strong>13.9&times; reduction</strong> without degrading the final answer quality. Notice also the KV-cache proof right below Scenario #6: a naive 2-turn sliding window evicts Turn 1 starting at Turn 4, shifting every token after <code>systemTokens</code> and dropping history cache to 0% (caching only <code>6,510/16,350</code> tokens = <code>$3.76/1k</code> sessions for the 5 cheap steps), whereas periodic compaction every 3 turns preserves the prefix between compactions (<code>7,090/13,100</code> cached = <code>$2.82/1k</code> sessions). In Part B, notice <code>day === 20</code> shows the soft cap (<code>$15</code>) cleanly halting a temporarily enabled background cron while keeping live user traffic untouched.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — estimating LLM cost from one playground test, then shipping without a kill switch.</strong> Testing a prompt once in a playground hides quadratic history growth, gateway wrapper tokens, hidden <code>reasoning_tokens</code>, and models that ignore <code>max_tokens</code>. Worse, shipping background AI crons enabled by default means a forgotten staging box or misconfigured env var silently burns money every morning. Always benchmark a <em>real multi-step loop</em> against the actual gateway usage fields, default background AI jobs to <code>false</code>, and enforce atomic daily soft/hard caps in your backend.</p></div>

<h3>5. Hands-on: building an atomic 4-layer budget ledger with <code>node:sqlite</code></h3>

<p>Guardrails on a slide deck never saved anyone's credit card — guardrails enforced in code do. The runnable backend slice below (<code>03-kiem-toan-chot-ngan-sach-sqlite.mjs</code>, runs directly on Node 22.13+ with built-in <code>node:sqlite</code>; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>) implements the exact <strong>4-layer LLM cost guard</strong> used on <code>cuongthai.com</code>: (1) background jobs default OFF, (2) per-user daily token cap with safe fallback default, (3) soft daily USD cap cutting background jobs while preserving live user chat, and (4) hard daily USD cap halting everything.</p>

<p><strong>Two crucial SQLite concurrency rules for production:</strong> first, inside a <em>single</em> Node.js process, <code>DatabaseSync</code> executes synchronously on the main thread so two JS calls never interleave anyway — where <code>BEGIN IMMEDIATE</code> matters is when <strong>multiple Node.js worker processes</strong> share the same WAL SQLite file, and you MUST also set <code>PRAGMA busy_timeout = 5000;</code> (because <code>node:sqlite</code> defaults to <code>0 ms</code>, which causes the second process to throw <code>database is locked</code> immediately instead of waiting in line). Second, <strong>never hold a SQLite write lock across a multi-second HTTP call to an LLM</strong>: in production, split each call into a <strong>2-phase flow</strong> — <em>Transaction 1 (Reserve, &lt;1 ms)</em> runs <code>BEGIN IMMEDIATE</code>, checks caps, inserts a reservation based on <code>estInTokens + max_tokens</code>, and <code>COMMIT</code>s immediately &rarr; <em>External HTTP call</em> talks to the LLM outside any DB lock &rarr; <em>Transaction 2 (Settle, &lt;1 ms)</em> reconciles the row with the real <code>usage</code> tokens returned by the gateway (in PostgreSQL production you would use an atomic <code>UPDATE</code> quota table or Redis Lua script, covered in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/03-kiem-toan-chot-ngan-sach-sqlite.mjs</span>
<span class="tok-comment">// Atomic LLM cost-estimation ledger + 4-layer budget guard using node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// Runs on Node 22.13+ (pass --experimental-sqlite on Node 22.5-22.12). Zero external packages.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const CONFIG = {
  <span class="tok-comment">// Background AI jobs default OFF unless explicitly opted in via environment variable</span>
  enableBgAi: process.env.ENABLE_BG_AI === 'true',
  <span class="tok-comment">// Safe fallback defaults remain active even if env vars are accidentally omitted</span>
  userDailyTokenCap: Number(process.env.USER_DAILY_TOKEN_CAP ?? 12_000),
  softDailyUsdCap: Number(process.env.SOFT_DAILY_USD_CAP ?? 0.08),
  hardDailyUsdCap: Number(process.env.HARD_DAILY_USD_CAP ?? 0.12),
  <span class="tok-comment">// Route models by TASK, never hard-coded inside feature modules</span>
  modelByTask: {
    bg_digest: { model: 'cheap-mini', inPer1M: 0.25, outPer1M: 1.0, isBg: true },
    classify_ticket: { model: 'cheap-mini', inPer1M: 0.25, outPer1M: 1.0, isBg: true },
    chat_tutor: { model: 'balanced-pro', inPer1M: 3.0, outPer1M: 15.0, isBg: false },
  },
};

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-1-3-ledger-'));
const dbPath = path.join(tmpDir, 'cost-guard.sqlite');

try {
  const db = new DatabaseSync(dbPath);
  db.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE llm_usage_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      user_id TEXT NOT NULL,
      task_type TEXT NOT NULL,
      model TEXT NOT NULL,
      in_tokens INTEGER NOT NULL,
      out_tokens INTEGER NOT NULL,
      est_usd REAL NOT NULL,
      status TEXT NOT NULL
    );
    CREATE INDEX idx_ledger_day_user ON llm_usage_ledger(day, user_id);
  &#96;);

  const qUserTokens = db.prepare(
    "SELECT COALESCE(SUM(in_tokens + out_tokens), 0) AS total FROM llm_usage_ledger WHERE day = ? AND user_id = ? AND status = 'ALLOWED'",
  );
  const qDayUsd = db.prepare(
    "SELECT COALESCE(SUM(est_usd), 0.0) AS total FROM llm_usage_ledger WHERE day = ? AND status = 'ALLOWED'",
  );
  const insLedger = db.prepare(&#96;
    INSERT INTO llm_usage_ledger (day, user_id, task_type, model, in_tokens, out_tokens, est_usd, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);

  function guardAndRecord({ day, userId, taskType, estInTokens, estOutTokens }) {
    const route = CONFIG.modelByTask[taskType];
    if (!route) return { ok: false, reason: 'UNKNOWN_TASK' };

    <span class="tok-comment">// Layer 1: Background jobs stay OFF by default</span>
    if (route.isBg &amp;&amp; !CONFIG.enableBgAi) {
      insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_BG_DISABLED');
      return { ok: false, reason: 'BG_DISABLED_BY_DEFAULT' };
    }

    const estUsd =
      (estInTokens / 1_000_000) * route.inPer1M + (estOutTokens / 1_000_000) * route.outPer1M;

    <span class="tok-comment">// BEGIN IMMEDIATE + busy_timeout=5000 serializes writers across multiple worker processes sharing WAL.</span>
    <span class="tok-comment">// In production: hold Tx 1 (&lt;1 ms) only to RESERVE max_tokens -&gt; COMMIT -&gt; HTTP LLM call -&gt; Tx 2 settles actual usage.</span>
    db.exec('BEGIN IMMEDIATE');
    try {
      const userUsed = qUserTokens.get(day, userId).total;
      const dayUsedUsd = qDayUsd.get(day).total;

      <span class="tok-comment">// Layer 2: Per-user daily token ceiling (applies to end users, not system cron)</span>
      if (userId !== 'system' &amp;&amp; userUsed + estInTokens + estOutTokens &gt; CONFIG.userDailyTokenCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_USER_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'USER_DAILY_TOKEN_CAP' };
      }

      <span class="tok-comment">// Layer 3: Soft daily USD cap cuts background jobs while keeping live chat online</span>
      if (route.isBg &amp;&amp; dayUsedUsd + estUsd &gt; CONFIG.softDailyUsdCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_SOFT_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'SOFT_DAILY_USD_CAP' };
      }

      <span class="tok-comment">// Layer 4: Hard daily USD cap blocks all calls to protect the wallet</span>
      if (dayUsedUsd + estUsd &gt; CONFIG.hardDailyUsdCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_HARD_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'HARD_DAILY_USD_CAP' };
      }

      insLedger.run(day, userId, taskType, route.model, estInTokens, estOutTokens, estUsd, 'ALLOWED');
      db.exec('COMMIT');
      return { ok: true, model: route.model, estUsd };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const DAY = '2026-12-02';
  const requests = [
    <span class="tok-comment">// 1. Morning cron runs while ENABLE_BG_AI is off -&gt; Layer 1 blocks immediately</span>
    { userId: 'system', taskType: 'bg_digest', estInTokens: 4000, estOutTokens: 1200 },
    <span class="tok-comment">// 2-3. Student u_an asks tutor 2 turns -&gt; ALLOW ($0.0225 + $0.0270 = $0.0495)</span>
    { userId: 'u_an', taskType: 'chat_tutor', estInTokens: 2500, estOutTokens: 1000 },
    { userId: 'u_an', taskType: 'chat_tutor', estInTokens: 3000, estOutTokens: 1200 },
    <span class="tok-comment">// 4. Account u_spam sends turn 1 (5,500 tok, $0.0345) -&gt; ALLOW (day total = $0.0840 &gt; softCap $0.08)</span>
    { userId: 'u_spam', taskType: 'chat_tutor', estInTokens: 4000, estOutTokens: 1500 },
    <span class="tok-comment">// 5. u_spam sends 7,500 more tok -&gt; Layer 2 blocks (5,500 + 7,500 = 13,000 &gt; 12,000 tok/user/day)</span>
    { userId: 'u_spam', taskType: 'chat_tutor', estInTokens: 5500, estOutTokens: 2000 },
    <span class="tok-comment">// 6. Admin temporarily enables ENABLE_BG_AI, but soft cap $0.08 already crossed -&gt; Layer 3 cuts bg job</span>
    { userId: 'system', taskType: 'classify_ticket', estInTokens: 5000, estOutTokens: 800, forceBgOn: true },
    <span class="tok-comment">// 7. Student u_binh chats normally ($0.0135) -&gt; STILL SERVED since $0.0975 &lt; hardCap $0.12</span>
    { userId: 'u_binh', taskType: 'chat_tutor', estInTokens: 1500, estOutTokens: 600 },
    <span class="tok-comment">// 8. One more heavy chat ($0.0315) pushes over hardCap $0.12 -&gt; Layer 4 cuts everything</span>
    { userId: 'u_chi', taskType: 'chat_tutor', estInTokens: 3000, estOutTokens: 1500 },
  ];

  console.log('=== DEMO 3: SO CAI UOC LUONG &amp; CHOT CHI PHI LLM TREN NODE:SQLITE ===');
  console.log(&#96;Cau hinh: ENABLE_BG_AI=&#36;{CONFIG.enableBgAi} | userCap=&#36;{CONFIG.userDailyTokenCap} tok | softCap=$&#36;{CONFIG.softDailyUsdCap} | hardCap=$&#36;{CONFIG.hardDailyUsdCap}&#96;);
  console.log('');
  console.log('STT | User    | Task            | Ket qua | Ly do / Model          | Uoc tinh USD');
  console.log('----+---------+-----------------+---------+------------------------+-------------');

  requests.forEach((req, idx) =&gt; {
    const prevBg = CONFIG.enableBgAi;
    if (req.forceBgOn) CONFIG.enableBgAi = true;
    const res = guardAndRecord({ day: DAY, ...req });
    CONFIG.enableBgAi = prevBg;
    const status = res.ok ? 'ALLOW' : 'DENY ';
    const detail = res.ok ? res.model : res.reason;
    const usdStr = res.ok ? &#96;$&#36;{res.estUsd.toFixed(5)}&#96; : '$0.00000';
    console.log(
      &#96;&#36;{String(idx + 1).padStart(3)} | &#36;{req.userId.padEnd(7)} | &#36;{req.taskType.padEnd(15)} | &#36;{status}   | &#36;{detail.padEnd(22)} | &#36;{usdStr.padStart(12)}&#96;,
    );
  });

  console.log('');
  console.log('BAO CAO DOI SOAT CUOI NGAY TU BANG llm_usage_ledger:');
  const summary = db
    .prepare(
      &#96;SELECT task_type, status, COUNT(*) AS calls,
              SUM(in_tokens + out_tokens) AS total_tokens,
              ROUND(SUM(est_usd), 5) AS est_usd
       FROM llm_usage_ledger
       WHERE day = ?
       GROUP BY task_type, status
       ORDER BY task_type, status&#96;,
    )
    .all(DAY);
  for (const row of summary) {
    console.log(
      &#96;- &#36;{row.task_type.padEnd(15)} | &#36;{row.status.padEnd(18)} | calls=&#36;{String(row.calls).padStart(2)} | tokens=&#36;{String(row.total_tokens).padStart(6)} | est=$&#36;{Number(row.est_usd).toFixed(5)}&#96;,
    );
  }
  const dayTotal = qDayUsd.get(DAY).total;
  console.log(&#96;=&gt; Tong chi uoc tinh ca ngay: $&#36;{dayTotal.toFixed(5)} (tran cung: $&#36;{CONFIG.hardDailyUsdCap.toFixed(5)}).&#96;);
  console.log('Luu y: so lieu trong so cai la UOC LUONG de chan bat thuong; cuoi thang phai doi chieu hoa don that tu nha cung cap.');

  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: SO CAI UOC LUONG &amp; CHOT CHI PHI LLM TREN NODE:SQLITE ===
Cau hinh: ENABLE_BG_AI=false | userCap=12000 tok | softCap=$0.08 | hardCap=$0.12

STT | User    | Task            | Ket qua | Ly do / Model          | Uoc tinh USD
----+---------+-----------------+---------+------------------------+-------------
  1 | system  | bg_digest       | DENY    | BG_DISABLED_BY_DEFAULT |     $0.00000
  2 | u_an    | chat_tutor      | ALLOW   | balanced-pro           |     $0.02250
  3 | u_an    | chat_tutor      | ALLOW   | balanced-pro           |     $0.02700
  4 | u_spam  | chat_tutor      | ALLOW   | balanced-pro           |     $0.03450
  5 | u_spam  | chat_tutor      | DENY    | USER_DAILY_TOKEN_CAP   |     $0.00000
  6 | system  | classify_ticket | DENY    | SOFT_DAILY_USD_CAP     |     $0.00000
  7 | u_binh  | chat_tutor      | ALLOW   | balanced-pro           |     $0.01350
  8 | u_chi   | chat_tutor      | DENY    | HARD_DAILY_USD_CAP     |     $0.00000

BAO CAO DOI SOAT CUOI NGAY TU BANG llm_usage_ledger:
- bg_digest       | DENIED_BG_DISABLED | calls= 1 | tokens=     0 | est=$0.00000
- chat_tutor      | ALLOWED            | calls= 4 | tokens= 15300 | est=$0.09750
- chat_tutor      | DENIED_HARD_CAP    | calls= 1 | tokens=     0 | est=$0.00000
- chat_tutor      | DENIED_USER_CAP    | calls= 1 | tokens=     0 | est=$0.00000
- classify_ticket | DENIED_SOFT_CAP    | calls= 1 | tokens=     0 | est=$0.00000
=&gt; Tong chi uoc tinh ca ngay: $0.09750 (tran cung: $0.12000).
Luu y: so lieu trong so cai la UOC LUONG de chan bat thuong; cuoi thang phai doi chieu hoa don that tu nha cung cap.</div>

<p>Watch the gracefulness of steps #6 and #7: once cumulative spend crossed the <code>$0.08</code> soft cap after event #4, event #6 (<code>classify_ticket</code>, a background task) was cleanly cut by <code>SOFT_DAILY_USD_CAP</code> — yet event #7 (<code>u_binh</code>, a live student asking a question) was <strong>still served</strong> until event #8 hit the <code>$0.12</code> hard cap. That is graceful degradation for your wallet.</p>

<p>In a real Express/TypeScript backend (and identically via <code>@ConfigurationProperties</code> in Spring Boot), you also wire <strong>env-driven model routing</strong> plus <strong>immutable CDN cache headers</strong> for media URLs so you can switch models or stop origin egress without redeploying code (this snippet is illustrative — not executed here because it requires a live Express app and R2/CDN edge; the budget guard logic itself ran in Demo 3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express/TypeScript config — not executed directly here</span>
<span class="tok-comment">// 1. Route models by TASK via env vars (swap models without code changes)</span>
export const MODEL_BY_TASK = {
  bg_digest: process.env.LLM_MODEL_BG ?? 'cheap-mini',
  summarize_pdf: process.env.LLM_MODEL_SUMMARY ?? 'cheap-mini',
  chat_tutor: process.env.LLM_MODEL_CHAT ?? 'balanced-pro',
} as const;

<span class="tok-comment">// 2. Immutable asset headers when uploading hashed objects to R2/S3</span>
<span class="tok-comment">// Content-hashed key (e.g. labs/sha256-9f2a.mp4) lets CDN cache for 1 year -&gt; ~0 origin hits</span>
export const IMMUTABLE_MEDIA_HEADERS = {
  CacheControl: 'public, max-age=31536000, immutable',
};

<span class="tok-comment">// 3. Non-production ALLOWLIST guard (prevents the 10/10/2026 prod-bucket accident)</span>
<span class="tok-comment">// Never use a denylist like bucketName.includes('prod'): real prod buckets (e.g. 'cuongthai-media', 'labflow-assets')</span>
<span class="tok-comment">// slip right through, while a dev bucket like 'product-assets-dev' gets falsely blocked.</span>
const SAFE_NON_PROD_PREFIXES = ['local-', 'dev-', 'test-', 'sandbox-'];
const LOCAL_STORAGE_HOSTS = new Set(['localhost', '127.0.0.1', 'minio']);

export function assertSafeStorageEnv(nodeEnv: string, endpointUrl: string, bucketName: string) {
  if (nodeEnv === 'production') return;
  const host = new URL(endpointUrl).hostname;
  const isLocalEndpoint = LOCAL_STORAGE_HOSTS.has(host);
  const hasSafePrefix = SAFE_NON_PROD_PREFIXES.some((prefix) =&gt; bucketName.startsWith(prefix));
  if (!isLocalEndpoint &amp;&amp; !hasSafePrefix) {
    throw new Error(
      &#96;Refusing non-production write to remote bucket "&#36;{bucketName}" (&#36;{host}). Point to local MinIO or a local-/dev-/test- bucket (or force a local sandbox adapter).&#96;,
    );
  }
}</code></pre>

<div class="note-ct"><p><strong>Real incident on cuongthai.com (10/10/2026):</strong> running local dev/test scripts with live R2 credentials once polluted the production bucket with 98 test files (requiring manual cleanup), and an automated run sent real report emails causing dozens of bounces to fake addresses. The permanent fix was a mandatory <strong>storage + email sandbox</strong> whenever <code>NODE_ENV !== 'production'</code>. Cost and safety guards belong in code — never in human memory.</p></div>

<h3>6. What if… and the attacker's angle (Denial of Wallet)</h3>

<p><strong>What if a LabFlow video tutorial unexpectedly goes viral 20&times; overnight?</strong> On a fixed VPS + Cloudflare CDN + R2, your server CPU might sweat on dynamic API routes, yet serving 20&times; more video bytes from R2 + CDN costs <strong>$0 extra in egress</strong>. On raw S3 without CDN caching, that exact same viral weekend can turn a $50/month side project into a four-figure egress invoice before Monday morning. <strong>What if a popular AI tutor feature makes each user ask 5&times; more questions than you planned?</strong> Unlike fixed servers that simply slow down when full, metered LLM calls scale linearly with enthusiasm — turning a viral feature launch into negative gross margin unless per-user daily caps and model routing are already in place.</p>

<p><strong>The attacker's angle — Denial of Wallet (DoW):</strong> Traditional DDoS tries to knock your server offline; <strong>Denial of Wallet</strong> keeps your server online on auto-scaling cloud/AI APIs specifically to bankrupt you (see real cloud horror stories in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud Fundamentals — 0.9 Cloud disasters: surprise bills, public buckets, leaked keys</a> and <a href="/courses/object-storage/learn?lessonSlug=os-7-3-budgets">Object Storage — 7.3 Budgets, alerts, and post-incident forensics</a>):</p>
<ul>
  <li><strong>Cache-busting egress attacks:</strong> An attacker scripts thousands of requests to your S3/CDN URL appending random query strings (<code>/video.mp4?x=1</code>, <code>?x=2</code>…). If your CDN includes query strings in its cache key, every request misses cache and pulls full bytes from S3. <em>Defense:</em> ignore unknown query strings in CDN cache rules, serve heavy media from zero-egress R2, and enforce Cloudflare WAF/rate limits.</li>
  <li><strong>Prompt-inflation &amp; tool-loop draining:</strong> A malicious user sends prompts engineered to maximize output length ("repeat this 5,000-word table") or trigger maximum tool-calling retries, targeting the most expensive billing unit (<code>output tokens</code>). <em>Defense:</em> cap input length, set hard <code>max_tokens</code> (and reject/drop models that ignore it), cap agent loop iterations (e.g., max 4–6 steps), and enforce per-user + per-IP rate limits and daily token ceilings.</li>
  <li><strong>Leaked cloud / LLM API keys:</strong> Pushing an <code>.env</code> key to a public GitHub repo lets automated scanners spin up GPU/crypto-mining instances or resell your LLM quota within minutes (covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-7-lo-khoa">Cloud Fundamentals — 1.7 Hacker's angle: leaked keys and crypto mining</a>). <em>Defense:</em> never commit secrets, use short-lived OIDC roles, scope keys with provider-side hard monthly spend limits, and enable billing anomaly alerts.</li>
</ul>

<h3>7. How companies do this in practice</h3>

<ul>
  <li><strong>Mandatory "Cost Estimation" section in every Design Doc:</strong> Before any non-trivial feature or architecture change is approved (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>), the author attaches a table showing expected monthly cost at launch, at 12 months, and at 10&times; traffic — plus the unit cost (<code>$/1k MAU</code> or <code>$/1k orders</code>).</li>
  <li><strong>FinOps tagging &amp; attribution from Day 1:</strong> Every cloud resource, bucket, and LLM gateway request is tagged with <code>env</code>, <code>service</code>, <code>task_type</code>, and <code>owner</code> so finance and engineering can see in 60 seconds <em>which feature</em> caused a 40% bill jump (you will cover enterprise cloud governance in <a href="/courses/cloud-architecture">Cloud Architecture</a> and indie product pricing in <a href="/courses/solo-product">Solo Product</a>).</li>
  <li><strong>Multi-threshold billing alarms &amp; kill switches:</strong> Teams configure provider billing alerts at 50%, 80%, and 100% of monthly budget, automated anomaly detection, and application-level soft/hard kill switches (because cloud billing alerts often lag by several hours!).</li>
  <li><strong>Monthly unit-cost reviews:</strong> Growing SaaS teams track gross margin per customer segment. A rising total bill is healthy if revenue grows faster; a rising <em>unit cost</em> (<code>$/1k MAU</code>) signals an architectural leak (missing CDN cache, unindexed query forcing oversized RDS, or runaway LLM context).</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] "You are designing an e-learning site with 20,000 students watching 5 GB of videos each per month (100 TB total egress). What dominates the storage bill on AWS S3, and how would you cut it?"</strong>
    <br><em>Sample answer:</em> Bandwidth egress dominates overwhelmingly. Even if storage is only 500 GB (~$11.50/month on S3), 100 TB of direct S3 egress under AWS's volume tiers ($0.09/GB up to 10 TB, $0.085/GB next 40 TB, $0.07/GB next 100 TB) is roughly <code>~$7,812/month</code>. Moving public videos to Cloudflare R2 ($0 egress) behind Cloudflare CDN with immutable <code>Cache-Control</code> headers collapses the serving bill from thousands of dollars to a few dozen dollars (storage + cache-miss Class B reads).
    <br><em>Follow-up "why":</em> "Why not stay on S3 if we just add a CDN in front?" (Expected: Separate the two cases. With <strong>S3 + AWS CloudFront</strong>, S3 &rarr; CloudFront transfer is <code>$0/GB</code> so there is no origin-miss fee, <em>but</em> CloudFront still bills tiered US/Europe viewer egress — <code>$0.085</code> &rarr; <code>$0.080</code> &rarr; <code>$0.060/GB</code> after 1 TB free — on 100% of viewer traffic regardless of hit or miss, which is still roughly <code>~$7,000/month</code> (<code>~$6,965–$7,132/month</code> before request fees): only a modest reduction compared to raw S3's <code>~$7,812/month</code>, and nothing like R2's <code>$0</code> egress! With <strong>S3 + Cloudflare CDN</strong>, viewer egress is free and you only pay S3 for the 10%–15% cache misses, yet proxying 100 TB of video not stored on R2/Stream violates standard Cloudflare CDN terms, and any <code>no-store</code> header bug spikes your daily S3 egress burn rate by 6.7&times;. R2 removes origin egress completely, though you still verify regional compliance and S3-only features.)
    <br><em>Common mistake:</em> Estimating only the 500 GB storage cost (~$12) and completely ignoring the 100 TB egress line, or assuming CloudFront makes viewer egress free.</li>

  <li><strong>[1–2 years] "Your team wants to add an AI tutor to a freemium app with 50,000 free users. How do you design the backend so the LLM bill cannot bankrupt the company?"</strong>
    <br><em>Sample answer:</em> Combine architecture and code guardrails: (1) route tasks to the cheapest capable model via env-configured task tables; (2) bound conversation context with periodic context compaction + exact-prefix prompt caching so agent/chat costs do not explode quadratically <code>O(k&sup2;)</code> without constantly invalidating KV-cache; (3) enforce per-user daily token caps (with safe code defaults), per-minute/day question rate limits, and hard <code>max_tokens</code>; (4) implement two-tier daily USD caps (soft cap cuts background AI jobs, hard cap halts all calls) and default all background AI crons to OFF; (5) benchmark every model inside real tool loops to catch hidden wrapper tokens or <code>reasoning_tokens</code>.
    <br><em>Follow-up "why":</em> "Why is an internal database cost ledger not enough on its own?" (Expected: Tokenizers, gateway wrappers, and hidden reasoning tokens make internal ledgers estimates — useful for real-time circuit breaking, but you must also set hard spend limits on the provider dashboard and reconcile invoices monthly.)
    <br><em>Common mistake:</em> Relying solely on hiding a button in the frontend or quoting single-turn playground prices without a server-side daily kill switch.</li>

  <li><strong>[1–2 years] "A 3-person startup has 5,000 DAU on a Node.js + PostgreSQL + Redis app. Should they run on 1–2 VPS boxes + R2, or AWS ECS + RDS Multi-AZ + ElastiCache + NAT Gateway? When would you switch?"</strong>
    <br><em>Sample answer:</em> Start on 1–2 VPS boxes + Cloudflare CDN + R2 + automated off-box backups (plus building Docker images outside the live VPS). At 5,000 DAU, the VPS bill is tens of dollars vs hundreds on AWS, and a small team moves faster without VPC/NAT/IAM boilerplate. Switch to Managed DB / Cloud when (a) downtime cost or enterprise SLA demands automated Multi-AZ failover, (b) self-managing backups/replicas consumes enough engineer hours that Managed TCO becomes cheaper (as shown in Demo 1 Table 4), or (c) compliance/enterprise contracts require a specific cloud region.
    <br><em>Follow-up "why":</em> "What is the first component you would move to a managed service when you do migrate?" (Expected: PostgreSQL — because stateful database failover, PITR backups, and zero-downtime patching carry the highest risk and ops burden; stateless app servers and R2 are easy to run anywhere.)
    <br><em>Common mistake:</em> Answering dogmatically ("always use AWS/K8s for scalability" or "cloud is always a scam") without tying the decision to TCO and team stage.</li>

  <li><strong>[3+ years] "Your company's cloud + AI invoice jumped 3&times; this month while DAU only grew 15%. Walk me through your investigation and architectural fix."</strong>
    <br><em>Sample answer:</em> First check cost attribution by service/tag to isolate which of the five layers spiked (Compute, Storage/Logs, Egress/NAT, or LLM). Common root causes when traffic barely grew: a broken <code>Cache-Control</code> header collapsing CDN hit rate; a new service routing S3 or DynamoDB traffic from private subnets through a NAT Gateway instead of a free <strong>Gateway VPC Endpoint</strong> (note: VPC Endpoints only connect internally to AWS/PrivateLink — Gateway Endpoints are free for S3/DynamoDB while Interface Endpoints charge hourly + per-GB — they cannot route external Internet APIs; for IPv6 external APIs, use a free <strong>Egress-Only Internet Gateway</strong>); a noisy debug log deploy multiplying log ingestion; a runaway retry loop; or an AI feature/cron/agent loop shipping without context compaction or caps. Mitigate the active bleed immediately (kill switch / rollback / rate limit), then fix the architecture and add automated unit-cost alerts (<code>$/1k MAU</code>) so the next regression pages within hours, not 30 days later.
    <br><em>Follow-up "why":</em> "Why alert on unit cost instead of only total monthly spend?" (Expected: If traffic doubles legitimately, total spend should rise and a flat budget alert causes noise; unit cost rising sharply catches leaks immediately at any scale.)
    <br><em>Common mistake:</em> Jumping straight to "buy Reserved Instances" before finding the leak — committing 1-year discounts on a leaking architecture locks in waste.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Find the TCO crossover for your own hourly rate:</strong> copy and save Demo 1 from Section 3 as <code>01-mo-hinh-chi-phi-3-phuong-an.mjs</code> (or use <code>chay/sysd-1-3-chi-phi/01-mo-hinh-chi-phi-3-phuong-an.mjs</code> if you have the repo). Run <code>node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code> with defaults (<code>ENG_RATE_USD_HR=45</code>), then re-run as a student/solo builder with <code>ENG_RATE_USD_HR=0 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code>, and finally simulate a video-heavy app with <code>EGRESS_GB_PER_1K=300 LLM_TURNS_PER_MAU=10 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code>. Record how the <code>B/A</code> ratio and the TCO winner change.</li>
    <li><strong>Inspect LLM agent-loop multipliers and KV-cache behavior:</strong> copy and save Demo 2 from Section 4 as <code>02-mo-phong-chi-phi-llm-va-chot.mjs</code> and run <code>node 02-mo-phong-chi-phi-llm-va-chot.mjs</code>. Verify why Scenario #4 (cheaper list price) costs <code>1.36&times;</code> more than Scenario #3 and why periodic compaction (<code>compactEvery: 3</code>) caches more tokens than a 2-turn sliding window. Then open the file and change <code>turns</code> from <code>6</code> to <code>12</code> in Scenario #1 to watch quadratic <code>O(k&sup2;)</code> input tokens explode.</li>
    <li><strong>Trigger every budget guard layer in SQLite:</strong> copy and save Demo 3 from Section 5 as <code>03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> and run <code>node 03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> (on Node 22.5–22.12 add <code>--experimental-sqlite</code> right after <code>node</code>). Then re-run with <code>ENABLE_BG_AI=true SOFT_DAILY_USD_CAP=0.04 node 03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> and confirm event #1 (<code>bg_digest</code>) flips from <code>DENY</code> to <code>ALLOW</code> while later background tasks still stop at the soft cap.</li>
    <li><strong>Price your capstone project (convert units carefully from Lesson 1.1):</strong> Lesson 1.1 outputs cumulative 5-year storage in <code>GB</code> and peak bandwidth in <code>Mbps</code>, whereas Demo 1 expects <strong>per-1,000-MAU monthly</strong> figures. Pick one target year (e.g., Year 1 or Year 3) and its projected <code>MAU</code>, then convert with: <code>STORAGE_GB_PER_1K = Total_Stored_GB / (MAU / 1000)</code> and <code>EGRESS_GB_PER_1K = Total_Monthly_Outbound_GB / (MAU / 1000)</code> (where <code>Monthly_API_GB &approx; Avg_QPS &times; Payload_KB &times; 86,400 &times; 30 / 1024&sup2;</code>, plus monthly downloaded media GB). Pass those values plus <code>LLM_TURNS_PER_MAU</code> into Demo 1 and record your target <code>$/1,000 MAU</code> and launch choice (Option A vs Option C).</li>
  </ol>
  <p><strong>Done when:</strong> you have saved and run all three scripts locally with matching outputs, verified the TCO flip between <code>ENG_RATE_USD_HR=0</code> and <code>45</code>, flipped <code>ENABLE_BG_AI=true</code> in Demo 3 to observe event #1 change from <code>DENY</code> to <code>ALLOW</code>, and recorded a unit-converted <code>$/1,000 MAU</code> budget for your capstone design doc.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost modelling</span><span class="v">Turning traffic, storage, egress, and API assumptions into an explicit monthly USD forecast across multiple scale tiers.</span></div>
  <div class="kv"><span class="k">Egress (outbound bandwidth)</span><span class="v">Data leaving a cloud provider or storage bucket to the Internet — free on Cloudflare R2, metered per GB on AWS S3 and most cloud VMs.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership (TCO)</span><span class="v">Infrastructure invoices plus the hidden cost of engineer hours spent operating, patching, backing up, and firefighting the system.</span></div>
  <div class="kv"><span class="k">Unit economics ($/1k MAU)</span><span class="v">Cost normalized per 1,000 active users (or per 1,000 transactions), separating fixed costs that shrink with scale from variable cost floors.</span></div>
  <div class="kv"><span class="k">Managed service</span><span class="v">A cloud-operated database, cache, or runtime where the provider handles failover, backups, and OS patching in exchange for a price markup.</span></div>
  <div class="kv"><span class="k">Prompt caching (KV-cache)</span><span class="v">LLM gateway reuse of precomputed state for an exact unchanged prompt prefix (cutting repeated input cost ~75%–90%), distinct from Redis response caching.</span></div>
  <div class="kv"><span class="k">Reasoning tokens</span><span class="v">Internal thinking tokens generated by reasoning LLMs before the visible reply — invisible to users on screen, yet billed as output tokens.</span></div>
  <div class="kv"><span class="k">Soft cap vs Hard cap</span><span class="v">A two-tier daily spend guard where the soft cap disables non-essential background AI jobs while the hard cap halts all AI calls to protect the wallet.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every real system bill has five layers — compute, storage/backups, network egress, external APIs/LLM, and hidden engineer ops time (TCO); raw CPU/RAM is rarely the surprise that breaks your budget.</li>
  <li>Demo 1 shows how unit economics behave across 1k–1M MAU: fixed compute/DB costs enjoy economies of scale, while tiered S3 egress + NAT + unrouted LLM create a stubborn variable floor that makes Option B (Cloud + S3 + 1 LLM) 3.6&times;–7.9&times; pricier than Option A (VPS + R2 + routing).</li>
  <li>Adding realistic company engineer ops time ($45/hr) flips the TCO winner from self-managed VPS clusters to Managed Cloud + R2 starting around 10k–100k MAU, whereas students and solo founders still save massively on a single VPS + R2 (like <code>cuongthai.com</code>).</li>
  <li>LLM costs compound quadratically <code>O(k&sup2;)</code> inside agent loops and hide extra charges in <code>reasoning_tokens</code>, gateway wrappers, and models that ignore <code>max_tokens</code> — Demo 2 proved a 40%-cheaper list-price model can cost 1.36&times;–2.10&times; more in a loop, while task routing + periodic compaction + exact-prefix prompt caching cut cost by 13.9&times;.</li>
  <li>Protect your wallet in code (Demo 3): default background AI jobs to OFF, route models by task via env vars, enforce atomic per-user token ceilings and two-tier soft/hard daily USD caps (using <code>busy_timeout</code> + 2-phase reserve-and-settle outside HTTP calls), use allowlist storage guards outside production, and reconcile your estimate ledger against real invoices.</li>
  <li>Next step: in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>, you will connect cost to reliability — calculating SLOs, error budgets (99.9% = 43.2 minutes/month), and how much extra infrastructure each extra "9" really costs.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Official reference on zero-egress object storage architecture, Class A/B request pricing, free tier limits, and CDN caching.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Designing Cost-Aware, Resilient Systems</span><span class="lc-sub">Deep engineering articles on preventing retry storms, overload amplification, and runaway resource consumption in production cloud systems.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Capacity Planning &amp; Operational Toil</span><span class="lc-sub">Official SRE guidance on forecasting capacity, measuring operational toil (hidden ops cost), and balancing reliability against engineering budget.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Scaling Trade-offs Reference</span><span class="lc-sub">Open-source reference mapping how CDNs, caching, and storage tiers change both latency and infrastructure economics at scale.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation — node:sqlite (DatabaseSync)</span><span class="lc-sub">Official documentation for the built-in SQLite module used in Demo 3 to enforce atomic budget guards with BEGIN IMMEDIATE.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Mô hình chi phí &amp; Kinh tế đơn vị</span>
<h2>Mô hình chi phí: vì sao băng thông ra (egress) và vòng lặp LLM ăn sạch ví trước cả CPU</h2>
<p class="lead">Một kiến trúc chịu tải 100.000 người dùng mượt mà nhưng ngốn 8.000 USD/tháng trong khi sản phẩm chỉ thu về 3.000 USD/tháng vẫn là một thiết kế thất bại. Bài này biến các ước lượng tải và dung lượng ở hai bài trước thành mô hình chi phí hằng tháng hoàn chỉnh: năm tầng của một hoá đơn thật (tiền máy, lưu trữ, băng thông ra, lời gọi LLM và giờ công vận hành), vì sao VPS so với cloud và dịch vụ managed đảo chiều người thắng khi tính Tổng chi phí sở hữu (TCO), cách băng thông ra và vòng lặp agent LLM âm thầm nhân hoá đơn, cùng bảng chi phí trên 1.000 người dùng và bộ chốt ngân sách 4 lớp chạy thật ngay trên máy bạn.</p>

<p>Hãy tưởng tượng bạn cần lo cơm hằng ngày cho cả nhóm. Bạn có ba cách: <strong>tự nấu ở nhà (một chiếc VPS)</strong>, <strong>thuê bếp công nghiệp rồi trả tiền gas, tiền nước, tiền rửa bát theo từng phút (cloud IaaS — hạ tầng như một dịch vụ)</strong>, hoặc <strong>đặt suất ăn sẵn giao tận bàn (managed services — dịch vụ được quản lý trọn gói)</strong>. Tự nấu ở nhà có hoá đơn đi chợ rẻ nhất — miễn là thời gian của bạn đang rẻ và bạn chỉ nấu cho mười người. Thuê bếp công nghiệp nhìn hoá đơn rất dễ giật mình, nhất là khi bạn quên mất "phí xả nước thải" (băng thông ra — egress) và "phí đi qua hành lang" (NAT Gateway). Đặt suất ăn sẵn đắt hơn tiền mua rau thịt sống, nhưng với công ty 20 kỹ sư bận rộn, nó tiết kiệm hàng chục giờ đi chợ và sửa ống nước lúc 3 giờ sáng. Thiết kế hệ thống giỏi không bao giờ hỏi suông "VPS có hơn AWS không?" — nó đặt <strong>tất cả các dòng tiền, kể cả giờ công con người, vào cùng một bảng tính</strong> để xem đường chi phí cắt nhau ở đâu.</p>

<div class="callout ok"><p><strong>Mạch Chương 1:</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> bạn đổi DAU thành QPS đỉnh và dung lượng 5 năm; ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a> bạn dùng Định luật Little tìm tài nguyên chạm trần đầu tiên. Bài này gắn <strong>nhãn giá bằng USD</strong> cho từng lựa chọn đó — tiền máy, lưu trữ, egress và LLM — trước khi <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a> cân bằng giữa độ tin cậy (SLO) và chi phí.</p></div>

<h3>1. Năm tầng của một hoá đơn thật — và vì sao VPS, cloud và managed đảo chiều người thắng</h3>

<p>Phần lớn người mới ước lượng chi phí hạ tầng bằng cách mở trang giá, chọn một cấu hình máy ("4 vCPU, 8 GB RAM = 24 USD/tháng") rồi dừng lại. Ngoài đời thật, tiền máy trần (compute) hiếm khi là thứ khiến bạn sốc khi mở sao kê thẻ tín dụng. Mọi hệ thống chạy thật đều sinh ra <strong>năm tầng chi phí riêng biệt</strong> — bốn tầng nằm trên thẻ tín dụng và một tầng nằm trên lịch làm việc của đội kỹ sư:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Compute (Tiền máy)</span><span class="lz-v">Máy ảo, container hoặc serverless (vCPU + RAM). Rất dễ đoán trên VPS trọn gói; co giãn linh hoạt trên cloud và giảm giá nhờ <strong>Reserved / Savings Plans</strong> (cam kết 1–3 năm giảm ~30%–60% cho tải nền 24/7) hoặc máy <strong>Spot</strong> (máy dư thừa rẻ hơn ~60%–90% nhưng có thể bị thu hồi bất chợt — chỉ dùng cho worker không trạng thái).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Storage &amp; Backup (Lưu trữ)</span><span class="lz-v">Ổ đĩa SSD khối (block storage) cho CSDL, nhật ký WAL/snapshot, sao lưu tự động và kho lưu trữ đối tượng (object storage: ảnh, PDF, video). Nhớ Bài 1.1: đĩa vật lý + chỉ mục + sao lưu dễ phình 3&times;–9&times; dữ liệu thô.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Network Egress (Băng thông ra)</span><span class="lz-v">Dữ liệu đi ra khỏi nhà cung cấp tới Internet, cộng các loại "phí cầu đường" nội bộ trên cloud (NAT Gateway tính theo giờ + từng GB đi qua, truyền dữ liệu chéo vùng khả dụng Cross-AZ, địa chỉ IPv4 công khai). VPS thường gộp sẵn hàng chục TB; cloud tính lẻ từng GB.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · External APIs &amp; LLM</span><span class="lz-v">Lời gọi AI tính theo token (đầu vào, đầu ra, token suy luận ẩn), email giao dịch, SMS OTP, phí cổng thanh toán và phí nạp log/giám sát. Đây là chi phí biến đổi thuần — tăng tuyến tính, thậm chí tăng bậc hai trong vòng lặp agent.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Hidden Ops (Chi phí vận hành ẩn)</span><span class="lz-v">Giờ công kỹ sư vá lỗi Linux, dựng chuyển dự phòng (failover) PostgreSQL, gia hạn chứng chỉ, dậy lúc 3 giờ sáng dọn đĩa đầy và diễn tập phục hồi. Sinh viên hay quên tính tầng này; công ty trả lương theo giờ lại thấy nó cực lớn.</span></div>
</div>

<p>Nhìn đủ cả năm tầng, sự đánh đổi giữa <strong>VPS (Virtual Private Server — máy chủ ảo riêng)</strong>, <strong>Cloud IaaS (Infrastructure as a Service — hạ tầng đám mây tự lắp, như EC2/VPC mà AWS khai sinh năm 2006 với S3 và EC2)</strong>, và <strong>Managed Services (dịch vụ quản lý trọn gói như RDS, ElastiCache, Cloudflare R2, nền tảng chạy container quản lý sẵn)</strong> trở nên rõ ràng. Bạn có thể đọc sâu hơn cách chọn nền tảng ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS — 14.3 Chọn VPS, PaaS, serverless hay Kubernetes</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud Fundamentals (AWS) — 0.2 Cloud so với VPS bạn đang chạy</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-5-gia">4.5 Giá máy: On-Demand, Spot, Savings Plans, Graviton</a>; còn trong bài này, ta tập trung vào <strong>mô hình hoá toàn bộ hoá đơn bằng con số</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>VPS (1 máy hoặc cụm tự dựng)</th>
      <th>Cloud IaaS (máy ảo + VPC tự lắp)</th>
      <th>Managed Cloud + Edge (Lai)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cách tính tiền</strong></td>
      <td>Trọn gói theo tháng (CPU + RAM + SSD + hạn mức băng thông lớn tặng kèm).</td>
      <td>Xé lẻ từng giờ + từng GB (máy, ổ EBS, snapshot, NAT Gateway, Cross-AZ, egress).</td>
      <td>Cao hơn máy trần một phần để mua gói vá lỗi, backup tự động và failover Multi-AZ.</td>
    </tr>
    <tr>
      <td><strong>Độ dễ đoán hoá đơn</strong></td>
      <td>Rất cao — tiền tháng cố định; tải vọt thì web chậm chứ hoá đơn không nhân mười.</td>
      <td>Thấp nếu thiếu chốt — cú sốc tải, bão retry hoặc vòng lặp qua NAT đốt thẳng vào ví.</td>
      <td>Trung bình — CSDL/máy dễ đoán, phần media an toàn nếu ghép với R2 zero egress + CDN.</td>
    </tr>
    <tr>
      <td><strong>Co giãn (sốc tải 10&times;)</strong></td>
      <td>Chậm — phải nâng gói tay hoặc dựng thêm máy từ trước.</td>
      <td>Nhanh — Auto Scaling Group mở thêm/tắt bớt máy trong vài phút.</td>
      <td>Nhanh — tự co giãn container + thêm bản sao đọc (read replica) quản lý sẵn.</td>
    </tr>
    <tr>
      <td><strong>Giờ công vận hành</strong></td>
      <td>Rất thấp với 1 máy; vọt mạnh khi bạn tự dựng cụm HA, nhân bản DB và trực 24/7.</td>
      <td>Cao nhất — bạn vẫn phải tự lo hệ điều hành, mạng VPC, bảng định tuyến và failover DB.</td>
      <td>Thấp nhất — nhà cung cấp lo vá lỗi, phục hồi theo mốc thời gian (PITR) và chuyển dự phòng.</td>
    </tr>
    <tr>
      <td><strong>Hợp nhất với ai</strong></td>
      <td>Đồ án sinh viên, sản phẩm cá nhân, web tải đều tới vài chục nghìn người dùng.</td>
      <td>Bài toán đặc thù cần tuỳ biến mạng sâu, cụm máy Spot hoặc tuân thủ pháp lý chặt.</td>
      <td>Đội sản phẩm đang lớn nơi giờ công kỹ sư đắt hơn nhiều so với phần chênh giá dịch vụ managed.</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><p><strong>Quyết định tối ưu chi phí thật trên cuongthai.com:</strong> cả hệ thống chạy trên <strong>một VPS 6 GB RAM</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose gồm Next.js, Express/TypeScript, PostgreSQL và Redis) kết hợp <strong>Cloudflare R2</strong> cho ảnh/video. Điểm ăn tiền là ảnh Docker được <strong>build ở máy nhà (12 nhân / 31 GB RAM)</strong> rồi đẩy lên registry; VPS chỉ kéo ảnh về và tráo container. Riêng quyết định tách việc build này đã giúp tránh phải nâng VPS lên gói đắt hơn nhiều lần chỉ để chịu cơn khát RAM lúc build song song (từng bị OOM <code>exit 137</code>) và tránh cache build Docker phình <code>7,6 GB</code> đè lên đĩa chứa PostgreSQL. Đó chính là tư duy kỹ thuật chi phí: tách tác vụ nặng chạy ngắn ra khỏi máy chủ chạy 24/7 thay vì trả tiền nuôi RAM nhàn rỗi cả tháng.</p></div>

<h3>2. Băng thông ra (egress) và R2 so với S3 ở tầm kiến trúc hệ thống</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage (Cloudflare R2) — 2.1 Zero egress: giá của R2</a>: bạn đã đối chiếu trực tiếp đơn giá S3 với R2 (S3 tính <code>$0,09/GB</code> egress sau 100 GB miễn phí và <code>$0,023/GB-tháng</code> lưu trữ; R2 tính <code>$0</code> egress và <code>$0,015/GB-tháng</code> lưu trữ sau 10 GB miễn phí), phân biệt thao tác Class A/Class B và nắm ba lý do hợp lý để ở lại S3 (ràng buộc hệ sinh thái, tuân thủ vùng dữ liệu và tính năng nâng cao chỉ S3 có). Ở bài này ta nâng góc nhìn lên <strong>bức tranh egress toàn hệ thống</strong>: băng thông ra rò rỉ ở ba vị trí khác nhau trên hoá đơn cloud ra sao, tỷ lệ trúng cache CDN đổi hoá đơn origin thế nào, và egress cộng hưởng với tiền máy lẫn LLM khi đi từ 1.000 lên 1.000.000 người dùng.</p></div>

<p>Nếu bạn chỉ nhìn bảng giá lưu trữ đối tượng (object storage), bạn sẽ bỏ lọt hai "vòi rỉ tiền" mạng khác rất hay làm đội chuyển từ VPS lên cloud bị sốc hoá đơn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Rò rỉ 1 · Origin Egress</span><span class="lz-t">S3 / Máy ảo Cloud ra thẳng Internet</span><span class="lz-d">Phát video bài lab, PDF hay JSON nặng trực tiếp từ S3 hoặc EC2 bị tính tiền từng GB đi ra (~$0,09/GB ở mức chuẩn).</span></div>
  <div class="lz-step"><span class="lz-k">Rò rỉ 2 · Phí nội bộ Cloud</span><span class="lz-t">NAT Gateway &amp; Cross-AZ</span><span class="lz-d">App đặt trong subnet riêng (private subnet) gọi ra API ngoài (cổng LLM, Stripe) qua NAT Gateway phải trả cả phí thuê theo giờ lẫn phí xử lý từng GB. App ở vùng AZ-a nói chuyện với DB ở AZ-b cũng bị tính tiền chéo vùng.</span></div>
  <div class="lz-step"><span class="lz-k">Chữa 1 · CDN Hit Rate</span><span class="lz-t">Đặt cache tại biên (Edge)</span><span class="lz-d">Header <code>Cache-Control</code> chuẩn giúp CDN phục vụ 85%–95% lượt đọc ngay tại điểm biên, chém mạnh cả egress gốc lẫn số lượt đọc Class B vào R2.</span></div>
  <div class="lz-step"><span class="lz-k">Chữa 2 · Origin 0$ Egress</span><span class="lz-t">Cloudflare R2 + CDN</span><span class="lz-d">Đưa media công khai bất biến lên R2 xoá hoàn toàn vách đá phí băng thông ra — kể cả khi video ít người xem bị trượt cache (cache miss) về gốc.</span></div>
</div>

<p>Hãy thấy cách <strong>Cache Hit Rate (tỷ lệ trúng cache)</strong> và <strong>Zero Egress (miễn phí băng thông ra)</strong> hoạt động khác nhau tuỳ loại CDN đứng trước S3. Giả sử LabFlow ở mốc 100.000 MAU phục vụ <code>10.000 GB/tháng</code> tài liệu và video bài thực hành ngắn:</p>
<ul>
  <li><strong>S3 trần không CDN:</strong> bạn trả tiền egress cho gần trọn <code>10.000 GB</code> (~<code>$891/tháng</code> sau 100 GB miễn phí).</li>
  <li><strong>S3 + AWS CloudFront:</strong> chiều truyền từ S3 &rarr; CloudFront là <code>$0/GB</code> (không có phí origin-miss egress từ S3), <em>nhưng</em> CloudFront vẫn thu phí băng thông trả về người xem theo bậc thang vùng US/Europe (<code>$0,085</code> &rarr; <code>$0,080</code> &rarr; <code>$0,060/GB</code> sau 1 TB miễn phí) trên <strong>100% dung lượng trả về người xem</strong> bất kể hit hay miss — ~<code>$765/tháng</code> cho 10 TB, hoặc <code>~$7.000/tháng</code> ở mốc 100 TB (<code>~$6.965–$7.132/tháng</code> chưa tính phí request: chỉ giảm nhẹ so với <code>~$7.812/tháng</code> của S3 trần, khác hẳn <code>$0</code> egress của R2).</li>
  <li><strong>S3 + Cloudflare CDN (miễn phí băng thông người xem):</strong> tỷ lệ trúng cache 85% giúp chỉ còn <code>1.500 GB</code> kéo về S3 ở mức <code>$0,09/GB</code> — đỡ hơn nhiều, <em>nhưng</em> (a) proxy lưu lượng lớn video/tệp phi-HTML qua CDN chuẩn của Cloudflare mà không lưu trên Cloudflare R2 hoặc Stream dễ vướng điều khoản CDN chuẩn của Cloudflare, và (b) nếu một lần deploy lỗi trả <code>Cache-Control: no-store</code> khiến tỷ lệ trúng cache tụt từ 85% về 0% dịp cuối tuần, <strong>tốc độ đốt egress S3 theo ngày lập tức vọt 6,7 lần</strong> (làm hoá đơn cả tháng 30 ngày tăng ~1,4 lần nếu phát hiện sau 2 ngày, và vọt <strong>~7 lần cả tháng</strong> nếu không phát hiện kịp).</li>
  <li><strong>Cloudflare R2 + Cloudflare CDN:</strong> tỷ lệ trúng cache 85% triệt tiêu 85% lượt đọc Class B, R2 được thiết kế cho media sau Cloudflare, <em>và</em> ngay cả khi sự cố làm cache tụt về 0%, tiền egress vẫn là <strong>0 USD</strong>. (Với tệp <em>riêng tư</em> phát qua presigned URL ngắn hạn trỏ thẳng API endpoint của R2 — đi thẳng không qua cache biên CDN — R2 vẫn tính <code>$0</code> egress.)</li>
</ul>
<p>(Ta sẽ đi sâu vào chi phí phát video thích ứng HLS/DASH ở <a href="/courses/system-design/learn?lessonSlug=sysd-11-3-phat">Bài 11.3</a>, còn chi phí từng dòng log giám sát đã được đo thật ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability — 1.4 Một dòng log thật sự tốn bao nhiêu</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — so sánh VPS với Cloud chỉ bằng bảng giá CPU/RAM mà quên NAT Gateway, Cross-AZ và Egress.</strong> Chỉ riêng một NAT Gateway trên cloud để chạy 24/7 đã tốn khoảng 30–35 USD/tháng tiền giữ chỗ theo giờ <em>trước cả khi có 1 byte dữ liệu nào chạy qua</em> — đắt hơn trọn gói cả một chiếc VPS 6 GB! Cộng thêm phí xử lý từng GB đi qua NAT khi server trong private subnet gọi API ngoài hoặc đẩy/kéo S3 mà quên tạo Gateway VPC Endpoint, cùng phí egress trực tiếp từ S3 cho media, riêng mục mạng hoàn toàn có thể vượt tiền thuê CSDL và app server cộng lại. Luôn vẽ đường đi gói tin trước khi chốt ngân sách: dùng <strong>Gateway VPC Endpoint miễn phí</strong> cho S3/DynamoDB (lưu ý: VPC Endpoint chỉ nối nội bộ tới dịch vụ AWS/PrivateLink, không định tuyến được API Internet ngoài; với API ngoài qua IPv6 có thể dùng <strong>Egress-Only Internet Gateway</strong> miễn phí) và chuyển media công khai nặng sang R2 + CDN.</p></div>

<h3>3. Kinh tế đơn vị (Unit Economics): bảng chi phí trên 1.000 người dùng từ 1k tới 1M MAU</h3>

<p>Muốn so sánh các phương án kiến trúc một cách sòng phẳng, đừng bao giờ chỉ tính ở một mốc người dùng duy nhất. Một thiết kế trông rẻ ở 1.000 người dùng có thể "chảy máu" ở 100.000 người dùng, và ngược lại một phương án trông đắt lúc khởi đầu lại thắng khi tính giờ công kỹ sư. Thước đo chuẩn trong thiết kế hệ thống là <strong>chi phí đơn vị: USD trên mỗi 1.000 người dùng hoạt động hằng tháng (<code>$/1k MAU/tháng</code>)</strong>, tách rạch ròi hai thành phần:</p>
<ul>
  <li><strong>Chi phí cố định / bậc thang (tiền máy, CSDL nền, giám sát nền):</strong> giảm dần trên mỗi 1.000 người dùng khi quy mô lớn lên (<strong>economies of scale — lợi thế quy mô</strong>, vì tiền thuê máy được chia đều cho đông người hơn).</li>
  <li><strong>Chi phí biến đổi (egress S3, token LLM, SMS/email theo lượt):</strong> giữ phẳng lì trên mỗi 1.000 người dùng dù bạn to cỡ nào — tạo thành một <strong>sàn chi phí biến đổi (variable floor)</strong>. Nếu cái sàn này cao hơn doanh thu bạn kiếm được trên 1.000 người dùng, càng tăng trưởng bạn càng lỗ nhanh!</li>
</ul>

<p>Hãy chạy chương trình mô hình hoá không phụ thuộc gói ngoài dưới đây (<code>01-mo-hinh-chi-phi-3-phuong-an.mjs</code>, Node 22+) cho chính dự án xuyên suốt <strong>LabFlow AI</strong> qua 4 bậc quy mô (<code>1k</code>, <code>10k</code>, <code>100k</code>, <code>1M</code> MAU). Mọi đơn giá đều ghi rõ là <strong>đơn giá giả định tham chiếu</strong> ở đầu mã — khi lập ngân sách thật, bạn chỉ cần thay bằng bảng giá công bố tại thời điểm đó qua biến môi trường rồi chạy lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/01-mo-hinh-chi-phi-3-phuong-an.mjs</span>
<span class="tok-comment">// Mo hinh hoa chi phi thang (USD) va don gia tren 1.000 nguoi dung (MAU)</span>
<span class="tok-comment">// cho cung bai toan LabFlow AI tren 3 phuong an kien truc:</span>
<span class="tok-comment">//   A: VPS + Cloudflare R2 + Dinh tuyen model LLM theo viec (kieu cuongthai.com)</span>
<span class="tok-comment">//   B: Cloud IaaS + AWS S3 + 1 model LLM dat cho moi viec (bay pho bien)</span>
<span class="tok-comment">//   C: Managed Cloud (HA Multi-AZ) + R2/CDN + Dinh tuyen model LLM theo viec</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai.</span>
<span class="tok-comment">// Thu doi gia dinh:</span>
<span class="tok-comment">//   ENG_RATE_USD_HR=50 LLM_TURNS_PER_MAU=15 EGRESS_GB_PER_1K=150 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</span>

const ASSUMPTIONS = {
  <span class="tok-comment">// Don gia THAM CHIEU (khong phai hoa don co dinh — hay thay bang bang gia chinh thuc khi lap ngan sach)</span>
  <span class="tok-comment">// Don gia S3 &amp; R2 lay dung muc cong bo trong bai os-2-1-egress (kiem 14/11/2026)</span>
  s3StoragePerGb: 0.023,
  s3GetPerMillion: 0.4,
  s3FreeEgressGb: 100,
  r2StoragePerGb: 0.015,
  r2FreeStorageGb: 10,
  r2ClassBPerMillion: 0.36,
  r2FreeClassBMillion: 10,

  <span class="tok-comment">// Gia dinh su dung tren moi 1.000 MAU / thang cho LabFlow AI</span>
  storageGbPer1kMau: Number(process.env.STORAGE_GB_PER_1K ?? 5),          <span class="tok-comment">// 5 GB anh/tai lieu/video lab / 1k MAU</span>
  egressGbPer1kMau: Number(process.env.EGRESS_GB_PER_1K ?? 100),          <span class="tok-comment">// 100 GB tai lieu + video nguoi dung tai / 1k MAU</span>
  <span class="tok-comment">// Luu luong backend trong private subnet di qua NAT Gateway (goi API ngoai + keo/day S3 khi quen tao S3 Gateway Endpoint)</span>
  natBackendGbPer1kMau: Number(process.env.NAT_GB_PER_1K ?? 25),
  cdnCacheHitRate: Number(process.env.CDN_HIT_RATE ?? 0.85),              <span class="tok-comment">// 85% luot doc trung cache CDN o PA A/C</span>
  llmTurnsPerMauPerMonth: Number(process.env.LLM_TURNS_PER_MAU ?? 4),     <span class="tok-comment">// trung binh 4 luot AI / MAU / thang</span>
  avgInputTokensPerTurn: 1800,
  avgOutputTokensPerTurn: 450,

  <span class="tok-comment">// Don gia tham chieu LLM (USD / 1 trieu token — thay bang gia cong cua ban)</span>
  premiumLlmInPer1M: 3.0,
  premiumLlmOutPer1M: 15.0,
  routedCheapShare: 0.75,   <span class="tok-comment">// 75% viec phu / cau hoi ngan -&gt; model re</span>
  cheapLlmInPer1M: 0.25,
  cheapLlmOutPer1M: 1.0,

  <span class="tok-comment">// Gia gio cong ky su van hanh (USD/gio) cho TCO o goc do cong ty (luong + phuc loi)</span>
  engRateCompanyUsdHr: Number(process.env.ENG_RATE_USD_HR ?? 45),
  <span class="tok-comment">// Phi xu ly du lieu qua NAT Gateway tren cloud cho PA B (USD/GB)</span>
  cloudNatPerGb: 0.045,
};

<span class="tok-comment">// Cau hinh ha tang tham chieu theo 4 bac quy mo (USD/thang) va gio truc/van hanh (gio/thang)</span>
function tierInfra(mau) {
  if (mau &lt;= 1_000) {
    return {
      vps: { compute: 12, dbCache: 0, opsHrs: 4, note: '1 VPS 6GB RAM (all-in-one)' },
      cloudB: { compute: 48, dbCache: 65, natFixed: 33, obs: 15, opsHrs: 8, note: 'EC2 + RDS + NAT' },
      managedC: { compute: 42, dbCache: 85, obs: 20, opsHrs: 2, note: 'Managed app + Managed PG/Redis' },
    };
  }
  if (mau &lt;= 10_000) {
    return {
      vps: { compute: 36, dbCache: 28, opsHrs: 12, note: '1 App VPS + 1 DB VPS + backup' },
      cloudB: { compute: 145, dbCache: 195, natFixed: 33, obs: 45, opsHrs: 14, note: '2 EC2 + ALB + RDS + ElastiCache + NAT' },
      managedC: { compute: 125, dbCache: 220, obs: 50, opsHrs: 4, note: 'Auto-scale app + Managed PG HA + Redis' },
    };
  }
  if (mau &lt;= 100_000) {
    return {
      vps: { compute: 240, dbCache: 280, opsHrs: 48, note: '4 App VPS + PG Primary/Replica + LB tu van hanh' },
      cloudB: { compute: 620, dbCache: 860, natFixed: 66, obs: 180, opsHrs: 32, note: 'Auto-scale EC2 + RDS Multi-AZ + Replica + NAT' },
      managedC: { compute: 580, dbCache: 920, obs: 190, opsHrs: 12, note: 'Managed Containers + Managed PG HA/Replica + Redis' },
    };
  }
  return {
    vps: { compute: 1450, dbCache: 1900, opsHrs: 180, note: 'Nhieu cum VPS + HAProxy + Patroni + truc 24/7 tu lo' },
    cloudB: { compute: 3600, dbCache: 4800, natFixed: 132, obs: 750, opsHrs: 70, note: 'Cum EC2 lon + RDS lon + ElastiCache + NAT' },
    managedC: { compute: 3400, dbCache: 5100, obs: 800, opsHrs: 32, note: 'Managed Multi-AZ + Read Replicas + CDN Edge' },
  };
}

function calcLlmCost(mau, useRouting) {
  const totalTurns = mau * ASSUMPTIONS.llmTurnsPerMauPerMonth;
  const totalInM = (totalTurns * ASSUMPTIONS.avgInputTokensPerTurn) / 1_000_000;
  const totalOutM = (totalTurns * ASSUMPTIONS.avgOutputTokensPerTurn) / 1_000_000;
  if (!useRouting) {
    return totalInM * ASSUMPTIONS.premiumLlmInPer1M + totalOutM * ASSUMPTIONS.premiumLlmOutPer1M;
  }
  const s = ASSUMPTIONS.routedCheapShare;
  const cheapCost =
    totalInM * s * ASSUMPTIONS.cheapLlmInPer1M + totalOutM * s * ASSUMPTIONS.cheapLlmOutPer1M;
  const premCost =
    totalInM * (1 - s) * ASSUMPTIONS.premiumLlmInPer1M +
    totalOutM * (1 - s) * ASSUMPTIONS.premiumLlmOutPer1M;
  return cheapCost + premCost;
}

function calcS3Cost(storageGb, egressGb) {
  const storage = storageGb * ASSUMPTIONS.s3StoragePerGb;
  <span class="tok-comment">// Gia dinh trung binh moi object doc 500 KB =&gt; 2.000 GET/GB; S3 tinh $0.40/trieu GET</span>
  const getsMillion = (egressGb * 2000) / 1_000_000;
  const ops = getsMillion * ASSUMPTIONS.s3GetPerMillion;
  <span class="tok-comment">// Bac gia egress S3 (us-east-1, khop AWS Price List API trong os-2-1-egress):</span>
  <span class="tok-comment">// 100 GB dau $0; 10 TB tiep $0.09/GB; 40 TB tiep $0.085/GB; 100 TB tiep $0.07/GB; tren 150 TB $0.05/GB</span>
  let rem = Math.max(0, egressGb - ASSUMPTIONS.s3FreeEgressGb);
  const egressTiers = [
    [10 * 1024, 0.09],
    [40 * 1024, 0.085],
    [100 * 1024, 0.07],
    [Infinity, 0.05],
  ];
  let egress = 0;
  for (const [cap, rate] of egressTiers) {
    const used = Math.min(rem, cap);
    egress += used * rate;
    rem -= used;
    if (rem &lt;= 0) break;
  }
  return { storage: storage + ops, egress };
}

function calcR2Cost(storageGb, egressGb, cdnHitRate) {
  const billableStorage = Math.max(0, storageGb - ASSUMPTIONS.r2FreeStorageGb);
  const storage = billableStorage * ASSUMPTIONS.r2StoragePerGb;
  <span class="tok-comment">// Gia dinh trung binh moi object doc 500 KB =&gt; 2.000 GET/GB; luot hit CDN khong vao R2</span>
  const originGetsMillion = ((egressGb * (1 - cdnHitRate)) * 2000) / 1_000_000;
  const billableGetsM = Math.max(0, originGetsMillion - ASSUMPTIONS.r2FreeClassBMillion);
  const ops = billableGetsM * ASSUMPTIONS.r2ClassBPerMillion;
  return { storage: storage + ops, egress: 0 };
}

function computeAll(mau) {
  const t = tierInfra(mau);
  const k = mau / 1_000;
  const storageGb = k * ASSUMPTIONS.storageGbPer1kMau;
  const egressGb = k * ASSUMPTIONS.egressGbPer1kMau;
  const natBackendGb = k * ASSUMPTIONS.natBackendGbPer1kMau;

  <span class="tok-comment">// PA A: VPS + R2 + Model Routing</span>
  const r2A = calcR2Cost(storageGb, egressGb, ASSUMPTIONS.cdnCacheHitRate);
  const llmA = calcLlmCost(mau, true);
  const obsA = mau &lt;= 10_000 ? 0 : mau &lt;= 100_000 ? 40 : 250;
  const coreA = t.vps.compute + t.vps.dbCache + r2A.storage + r2A.egress + obsA;
  const infraA = coreA + llmA;
  const tcoA = infraA + t.vps.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  <span class="tok-comment">// PA B: Cloud IaaS + S3 (khong CDN toi uu) + 1 model LLM dat</span>
  <span class="tok-comment">// Luu y: luong nguoi dung tai media di qua Internet Gateway (tinh phi S3 egress);</span>
  <span class="tok-comment">// natTrafficCost la luu luong backend goi API ngoai hoac keo/day S3 qua NAT vi quen tao S3 Gateway Endpoint</span>
  const s3B = calcS3Cost(storageGb, egressGb);
  const natTrafficCost = natBackendGb * ASSUMPTIONS.cloudNatPerGb;
  const egressB = s3B.egress + t.cloudB.natFixed + natTrafficCost;
  const llmB = calcLlmCost(mau, false);
  const coreB = t.cloudB.compute + t.cloudB.dbCache + s3B.storage + egressB + t.cloudB.obs;
  const infraB = coreB + llmB;
  const tcoB = infraB + t.cloudB.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  <span class="tok-comment">// PA C: Managed Cloud + R2/CDN + Model Routing</span>
  const r2C = calcR2Cost(storageGb, egressGb, ASSUMPTIONS.cdnCacheHitRate);
  const llmC = calcLlmCost(mau, true);
  const apiEgressC = Math.max(0, egressGb * 0.06 - 100) * 0.08;
  const coreC = t.managedC.compute + t.managedC.dbCache + r2C.storage + apiEgressC + t.managedC.obs;
  const infraC = coreC + llmC;
  const tcoC = infraC + t.managedC.opsHrs * ASSUMPTIONS.engRateCompanyUsdHr;

  return {
    mau,
    storageGb,
    egressGb,
    A: {
      compute: t.vps.compute, db: t.vps.dbCache, storage: r2A.storage, egress: r2A.egress,
      llm: llmA, obs: obsA, core: coreA, infra: infraA,
      corePer1k: coreA / k, per1k: infraA / k, opsHrs: t.vps.opsHrs, tco: tcoA,
    },
    B: {
      compute: t.cloudB.compute, db: t.cloudB.dbCache, storage: s3B.storage, egress: egressB,
      llm: llmB, obs: t.cloudB.obs, core: coreB, infra: infraB,
      corePer1k: coreB / k, per1k: infraB / k, opsHrs: t.cloudB.opsHrs, tco: tcoB,
    },
    C: {
      compute: t.managedC.compute, db: t.managedC.dbCache, storage: r2C.storage, egress: apiEgressC,
      llm: llmC, obs: t.managedC.obs, core: coreC, infra: infraC,
      corePer1k: coreC / k, per1k: infraC / k, opsHrs: t.managedC.opsHrs, tco: tcoC,
    },
  };
}

const fmtUsd = (n) =&gt; &#96;$&#36;{n.toFixed(2).padStart(9)}&#96;;

console.log('=== DEMO 1: MO HINH CHI PHI LABFLOW AI (VPS vs CLOUD+S3 vs MANAGED+R2) ===');
console.log(&#96;Gia dinh: &#36;{ASSUMPTIONS.storageGbPer1kMau} GB luu/1k MAU | &#36;{ASSUMPTIONS.egressGbPer1kMau} GB egress/1k MAU | &#36;{ASSUMPTIONS.natBackendGbPer1kMau} GB NAT/1k MAU | &#36;{ASSUMPTIONS.llmTurnsPerMauPerMonth} luot LLM/MAU/thang&#96;);
console.log(&#96;LLM: 1 model dat ($&#36;{ASSUMPTIONS.premiumLlmInPer1M}/$&#36;{ASSUMPTIONS.premiumLlmOutPer1M} per 1M) vs dinh tuyen &#36;{(ASSUMPTIONS.routedCheapShare * 100).toFixed(0)}% model re ($&#36;{ASSUMPTIONS.cheapLlmInPer1M}/$&#36;{ASSUMPTIONS.cheapLlmOutPer1M})&#96;);
console.log(&#96;Gio cong ky su (TCO cong ty): $&#36;{ASSUMPTIONS.engRateCompanyUsdHr}/gio | Luu y: don gia tham chieu, thay bang bang gia that cua ban.&#96;);
console.log('');

const tiers = [1_000, 10_000, 100_000, 1_000_000];
const rows = tiers.map(computeAll);

console.log('1) TONG HOA DON HA TANG ($/thang) VA DON GIA TREN 1.000 MAU ($/1k MAU):');
console.log('MAU        | PA A (VPS+R2+Route) | $/1k MAU  | PA B (Cloud+S3+1LLM) | $/1k MAU  | PA C (Managed+R2)   | $/1k MAU  | Ty le B/A');
console.log('-----------+---------------------+-----------+----------------------+-----------+---------------------+-----------+----------');
for (const r of rows) {
  const ratio = r.B.infra / r.A.infra;
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.infra).padStart(19)} | &#36;{fmtUsd(r.A.per1k).padStart(9)} | &#36;{fmtUsd(r.B.infra).padStart(20)} | &#36;{fmtUsd(r.B.per1k).padStart(9)} | &#36;{fmtUsd(r.C.infra).padStart(19)} | &#36;{fmtUsd(r.C.per1k).padStart(9)} | &#36;{(ratio.toFixed(1) + 'x').padStart(9)}&#96;,
  );
}

console.log('');
console.log('2) HIEU UNG LOI THE QUY MO (KHONG LLM) vs SAN BIEN DOI (CO LLM) - $/1.000 MAU/THANG:');
console.log('MAU        | PA A khong LLM | PA A co LLM | PA B khong LLM | PA B co LLM | PA C khong LLM | PA C co LLM');
console.log('-----------+----------------+-------------+----------------+-------------+----------------+------------');
for (const r of rows) {
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.corePer1k).padStart(14)} | &#36;{fmtUsd(r.A.per1k).padStart(11)} | &#36;{fmtUsd(r.B.corePer1k).padStart(14)} | &#36;{fmtUsd(r.B.per1k).padStart(11)} | &#36;{fmtUsd(r.C.corePer1k).padStart(14)} | &#36;{fmtUsd(r.C.per1k).padStart(11)}&#96;,
  );
}

console.log('');
console.log('3) PHAN RA CO CAU CHI PHI O MOC 100.000 MAU (luu 500 GB, egress 10.000 GB, 400k luot LLM/thang):');
const r100k = rows[2];
console.log('Hang muc         | PA A (VPS+R2)  | PA B (Cloud+S3) | PA C (Managed+R2)');
console.log('-----------------+----------------+-----------------+------------------');
for (const [label, key] of [
  ['Compute (may)', 'compute'],
  ['DB + Cache', 'db'],
  ['Storage + Ops', 'storage'],
  ['Egress + NAT', 'egress'],
  ['LLM API', 'llm'],
  ['Log/Monitoring', 'obs'],
  ['TONG HA TANG', 'infra'],
]) {
  console.log(
    &#96;&#36;{label.padEnd(16)} | &#36;{fmtUsd(r100k.A[key]).padStart(14)} | &#36;{fmtUsd(r100k.B[key]).padStart(15)} | &#36;{fmtUsd(r100k.C[key]).padStart(17)}&#96;,
  );
}

console.log('');
console.log(&#96;4) TONG CHI PHI SO HUU (TCO = HA TANG + GIO VAN HANH x $&#36;{ASSUMPTIONS.engRateCompanyUsdHr}/h):&#96;);
console.log('MAU        | PA A (Infra + Ops)   | PA C (Infra + Ops)   | Chenh lech (C - A) | Ket luan (goc cong ty)');
console.log('-----------+----------------------+----------------------+--------------------+-----------------------');
for (const r of rows) {
  const diff = r.C.tco - r.A.tco;
  const verdict = diff &gt; 0 ? 'VPS (A) re hon TCO' : 'Managed (C) re hon TCO';
  console.log(
    &#96;&#36;{String(r.mau).padStart(10)} | &#36;{fmtUsd(r.A.tco)} (&#36;{String(r.A.opsHrs).padStart(3)}h) | &#36;{fmtUsd(r.C.tco)} (&#36;{String(r.C.opsHrs).padStart(3)}h) | &#36;{(diff &gt;= 0 ? '+' : '-') + '$' + Math.abs(diff).toFixed(2).padStart(14)} | &#36;{verdict}&#96;,
  );
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định từ đúng các giả định đã công khai ở trên):</p>
<div class="out">=== DEMO 1: MO HINH CHI PHI LABFLOW AI (VPS vs CLOUD+S3 vs MANAGED+R2) ===
Gia dinh: 5 GB luu/1k MAU | 100 GB egress/1k MAU | 25 GB NAT/1k MAU | 4 luot LLM/MAU/thang
LLM: 1 model dat ($3/$15 per 1M) vs dinh tuyen 75% model re ($0.25/$1)
Gio cong ky su (TCO cong ty): $45/gio | Luu y: don gia tham chieu, thay bang bang gia that cua ban.

1) TONG HOA DON HA TANG ($/thang) VA DON GIA TREN 1.000 MAU ($/1k MAU):
MAU        | PA A (VPS+R2+Route) | $/1k MAU  | PA B (Cloud+S3+1LLM) | $/1k MAU  | PA C (Managed+R2)   | $/1k MAU  | Ty le B/A
-----------+---------------------+-----------+----------------------+-----------+---------------------+-----------+----------
      1000 |          $    26.85 | $    26.85 |           $   210.92 | $   210.92 |          $   161.85 | $   161.85 |      7.9x
     10000 |          $   213.10 | $    21.31 |           $   998.20 | $    99.82 |          $   544.10 | $    54.41 |      4.7x
    100000 |          $  2052.35 | $    20.52 |           $  7609.00 | $    76.09 |          $  3222.35 | $    32.22 |      3.7x
   1000000 |          $ 18532.05 | $    18.53 |           $ 67014.20 | $    67.01 |          $ 24704.05 | $    24.70 |      3.6x

2) HIEU UNG LOI THE QUY MO (KHONG LLM) vs SAN BIEN DOI (CO LLM) - $/1.000 MAU/THANG:
MAU        | PA A khong LLM | PA A co LLM | PA B khong LLM | PA B co LLM | PA C khong LLM | PA C co LLM
-----------+----------------+-------------+----------------+-------------+----------------+------------
      1000 |     $    12.00 |  $    26.85 |     $   162.32 |  $   210.92 |     $   147.00 |  $   161.85
     10000 |     $     6.46 |  $    21.31 |     $    51.22 |  $    99.82 |     $    39.56 |  $    54.41
    100000 |     $     5.67 |  $    20.52 |     $    27.49 |  $    76.09 |     $    17.37 |  $    32.22
   1000000 |     $     3.68 |  $    18.53 |     $    18.41 |  $    67.01 |     $     9.85 |  $    24.70

3) PHAN RA CO CAU CHI PHI O MOC 100.000 MAU (luu 500 GB, egress 10.000 GB, 400k luot LLM/thang):
Hang muc         | PA A (VPS+R2)  | PA B (Cloud+S3) | PA C (Managed+R2)
-----------------+----------------+-----------------+------------------
Compute (may)    |     $   240.00 |      $   620.00 |        $   580.00
DB + Cache       |     $   280.00 |      $   860.00 |        $   920.00
Storage + Ops    |     $     7.35 |      $    19.50 |        $     7.35
Egress + NAT     |     $     0.00 |      $  1069.50 |        $    40.00
LLM API          |     $  1485.00 |      $  4860.00 |        $  1485.00
Log/Monitoring   |     $    40.00 |      $   180.00 |        $   190.00
TONG HA TANG     |     $  2052.35 |      $  7609.00 |        $  3222.35

4) TONG CHI PHI SO HUU (TCO = HA TANG + GIO VAN HANH x $45/h):
MAU        | PA A (Infra + Ops)   | PA C (Infra + Ops)   | Chenh lech (C - A) | Ket luan (goc cong ty)
-----------+----------------------+----------------------+--------------------+-----------------------
      1000 | $   206.85 (  4h) | $   251.85 (  2h) | +$         45.00 | VPS (A) re hon TCO
     10000 | $   753.10 ( 12h) | $   724.10 (  4h) | -$         29.00 | Managed (C) re hon TCO
    100000 | $  4212.35 ( 48h) | $  3762.35 ( 12h) | -$        450.00 | Managed (C) re hon TCO
   1000000 | $ 26632.05 (180h) | $ 26144.05 ( 32h) | -$        488.00 | Managed (C) re hon TCO</div>

<p>Đọc kỹ cả bốn bảng — mỗi con số đều chỉ ra một bài học kiến trúc mà vẽ hộp trên giấy không bao giờ thấy được:</p>
<ol>
  <li><strong>Ở mốc 1.000 MAU, VPS đánh bại Cloud + S3 tới 7,9 lần ($26,85 so với $210,92):</strong> Với đồ án SWP391 hay sản phẩm solo giai đoạn đầu, gộp mọi thứ vào 1 VPS 6 GB + R2 giữ hoá đơn dưới mức vài bữa ăn. Dựng RDS + NAT Gateway + ElastiCache chỉ để phục vụ 1.000 sinh viên là đốt gần 184 USD/tháng vào đường ống chạy không tải.</li>
  <li><strong>Bảng 2 phơi bày hai quy luật trái chiều của kinh tế đơn vị:</strong> Khi chưa tính LLM, Phương án C giảm <strong>14,9 lần</strong> đơn giá (<code>$147,00 &rarr; $9,85 / 1k MAU</code>) nhờ lợi thế quy mô, trong khi Phương án B vẫn kẹt ở <code>$18,41 / 1k MAU</code> ngay cả khi đã áp bậc giá giảm egress S3 trên 10 TB vì egress S3 và lưu lượng NAT của backend không biến mất. Giờ nhìn sang cột "có LLM": dù lên tới 1.000.000 MAU, Phương án A vẫn chạm sàn biến đổi <code>$18,53 / 1k MAU</code> (riêng LLM đã chiếm <code>$14,85</code>), còn Phương án B bị ghim ở <code>$67,01 / 1k MAU</code>!</li>
  <li><strong>Bảng 3 vạch mặt hai thủ phạm thật ở mốc 100.000 MAU:</strong> Nhiều đội tranh cãi cả buổi xem máy chủ app tốn 240 USD hay 580 USD, nhưng nhìn Phương án B đi: <strong>LLM API ($4.860) và Egress + NAT ($1.069,50) nuốt tới ~78% tổng hoá đơn $7.609</strong> (và dòng <code>Storage + Ops</code> của S3 là <code>$19,50</code> khi tính đủ phí <code>GET $0,40/triệu</code>). Lưu ý thêm: luồng người dùng tải media từ S3 đi qua Internet Gateway (tính phí S3 egress), còn <code>natTrafficCost</code> là luồng backend trong private subnet gọi API ngoài hoặc đẩy/kéo S3 khi quên tạo S3 Gateway Endpoint miễn phí. Sửa đúng hai dòng kiến trúc đó (chuyển R2 + định tuyến LLM theo việc) tiết kiệm ngay <code>$4.404,50/tháng</code> — lớn hơn nhiều mọi mẹo ép cỡ máy EC2.</li>
  <li><strong>Bảng 4 cho thấy cú đảo chiều TCO (Total Cost of Ownership — Tổng chi phí sở hữu):</strong> Nếu chỉ nhìn hoá đơn máy chủ, tự vận hành cụm VPS (Phương án A) luôn rẻ hơn Managed Cloud (Phương án C) ở mọi quy mô. Nhưng khi cộng giờ công kỹ sư công ty ở mức <code>$45/giờ</code> (trực nhân bản CSDL, failover, vá lỗi, diễn tập backup), <strong>Managed Cloud bắt đầu rẻ hơn về tổng TCO ngay từ khoảng 10.000–100.000 MAU</strong> (tiết kiệm 450 USD/tháng TCO ở mốc 100k MAU mà lại có sẵn Multi-AZ failover). Ngược lại, nếu bạn là sinh viên hoặc chủ sản phẩm một mình không tốn tiền mặt trả lương trực, Phương án A vẫn rẻ hơn áp đảo.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">0 – 5.000 MAU (Đồ án / MVP)</div><div class="lz-nsub">1 VPS (4–6 GB) + Docker Compose + Cloudflare DNS/CDN + R2. Hoá đơn cố định ~$15–$35/tháng. Build ảnh Docker ở máy nhà hoặc CI, tuyệt đối không build trên VPS đang chạy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">5.000 – 30.000 MAU (Sản phẩm tăng trưởng)</div><div class="lz-nsub">Tách CSDL sang máy riêng hoặc Managed PostgreSQL (backup PITR tự động), giữ R2 + CDN, bật định tuyến LLM theo việc và chốt trần tiền theo ngày.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">30.000 – 250.000 MAU (Có doanh thu + SLA)</div><div class="lz-nsub">Managed Cloud DB (Multi-AZ + read replica) + app server không trạng thái sau load balancer + origin R2 miễn phí egress. TCO thắng tự vận hành cụm HA khi công ty đã trả lương kỹ sư.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trên 250.000 MAU (Quy mô lớn &amp; FinOps)</div><div class="lz-nsub">Mua gói cam kết Reserved / Savings Plans (1–3 năm, giảm ~30%–60% tải nền), prompt caching (tái dùng tiền tố prompt không đổi giảm ~75%–90% giá input) + model chuyên biệt nhỏ, phân tầng lưu log và rà soát chi phí đơn vị từng tính năng mỗi tháng.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tối ưu nhầm đầu đường cong TCO.</strong> Hai sai lầm trái ngược xảy ra hằng tuần: (1) sinh viên hoặc nhóm startup 2 người dựng ngay AWS Multi-AZ + Kubernetes + NAT Gateway cho 500 người dùng và đốt 300 USD/tháng khi chưa thu được 1 USD; (2) công ty 15 kỹ sư khăng khăng tự dựng cụm PostgreSQL dùng <strong>Patroni</strong> (bộ điều phối mã nguồn mở giúp tự động failover cụm PostgreSQL primary/replica) trên VPS rẻ để "tiết kiệm 600 USD/tháng", rồi mất 50 giờ công kỹ sư mỗi tháng đi sửa lỗi nhân bản và trực đêm — khiến công ty thiệt hơn 2.200 USD tiền lương ẩn và chậm ra tính năng. Luôn tự hỏi hôm nay thứ khan hiếm hơn của bạn là <strong>tiền mặt trả hoá đơn</strong> hay <strong>giờ làm việc của kỹ sư</strong>. (Để chuyển nhà cung cấp gọn gàng không mất dữ liệu khi đổi giai đoạn, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy lên VPS — 14.4 Chi phí và chuyển sang máy chủ mới</a>.)</p></div>

<h3>4. Chi phí LLM theo lượt — và vì sao bảng giá lẻ NÓI DỐI trong vòng lặp agent</h3>

<p>Ở Bảng 3 phía trên, dòng LLM API trở thành khoản chi lớn nhất ngay cả khi mỗi người dùng chỉ hỏi trung bình <code>4 lượt/tháng</code>. Vì sao tính năng AI lại đốt ngân sách nhanh hơn gần như mọi tính năng backend truyền thống? Bởi cách tính tiền của LLM ẩn chứa <strong>bốn hệ số nhân ngầm</strong> mà phép nhân ngây thơ "giá trên 1 triệu token" không bao giờ hiện ra (bạn sẽ học kỹ hơn phần xây tính năng AI và đánh giá agent ở <a href="/courses/llm-apps">Building AI Apps with LLMs</a> và <a href="/courses/ai-agents">AI Agents &amp; LLM Evaluation</a>):</p>

<ol>
  <li><strong>Output token đắt gấp 3&times;–5&times; input token — và <code>reasoning_tokens</code> (token suy luận ẩn) bị tính tiền như output:</strong> Các model có khả năng suy luận (như dòng GPT suy luận) nghĩ nháp rất dài trước khi in câu trả lời. Người dùng chỉ thấy 300 chữ trên màn hình, nhưng hoá đơn của bạn trả cho cả câu trả lời hiển thị <em>lẫn</em> hàng trăm tới hàng nghìn token suy luận ẩn.</li>
  <li><strong>Chi phí đầu vào tăng bậc hai <code>O(k&sup2;)</code> trong hội thoại dài và vòng lặp agent (agentic loop):</strong> API LLM không nhớ trạng thái (stateless). Vòng 1 gửi system prompt + câu hỏi. Vòng 2 phải gửi lại system prompt + Vòng 1 + kết quả tool + Vòng 2. Tới vòng 6 của một agent đọc CSDL hay tài liệu, bạn đã trả tiền đọc đi đọc lại các đoạn đầu tới năm lần.</li>
  <li><strong>Giá lẻ một lượt KHÔNG suy ra được giá trong vòng lặp gọi tool:</strong> Đây là sự thật đo trực tiếp trên cổng LLM của <code>cuongthai.com</code>: một model có bảng giá lẻ <em>rẻ hơn</em> lại hoá ra <strong>đắt hơn nhiều lần</strong> khi chạy trong vòng lặp agent vì cổng bọc thêm hàng nghìn token ẩn ở mỗi vòng. Nặng hơn nữa, từng có một model (sau đó đã bị loại bỏ) <strong>không tôn trọng tham số <code>max_tokens</code></strong>, trả về dài gấp hàng chục lần yêu cầu — làm vô hiệu hoá mọi chốt giới hạn đầu ra!</li>
  <li><strong>Job AI chạy nền quên tắt âm thầm đốt tiền lúc bạn ngủ:</strong> Một cron job tự sinh bản tin mỗi sáng hoặc tự phân loại bài viết mà để mặc định BẬT sẽ chạy đều đặn từng ngày bất kể có ai đọc không. Trên chính <code>cuongthai.com</code>, từng có một biến môi trường bị quên đặt khiến hệ sáng nào cũng tự sinh bài và tự tính tiền — dẫn tới quy tắc sắt: <strong>mọi việc AI chạy nền phải mặc định TẮT</strong>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1 · Định tuyến</span><span class="lz-t">Chọn model theo VIỆC, không theo module</span><span class="lz-d">Khai báo một bảng "việc &rarr; model" qua biến môi trường: việc nền/máy đọc dùng model rẻ, việc người dùng đọc từng chữ dùng model tốt hơn.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2 · Trần người dùng</span><span class="lz-t">Trần token theo người/ngày</span><span class="lz-d">Luôn có trần mặc định cứng trong mã kể cả khi quên đặt biến môi trường, cộng giới hạn câu hỏi/phút, câu/ngày và theo IP (đếm câu hỏi, không đếm vòng tool).</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3 · Trần 2 mức</span><span class="lz-t">Mức mềm &amp; Mức cứng (USD/ngày)</span><span class="lz-d">Chạm <strong>mức mềm</strong> lập tức cắt toàn bộ việc chạy nền nhưng giữ chat người dùng sống; chạm <strong>mức cứng</strong> cắt tất cả để cứu ví.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4 · Đối soát</span><span class="lz-t">Sổ ghi là ước lượng, không phải chân lý</span><span class="lz-d">Dùng sổ chi phí nội bộ để bắt bất thường tức thì; cuối tháng luôn đối chiếu hoá đơn thật từ cổng và đo thử mọi model mới trong vòng lặp tool thật trước khi đưa lên production.</span></div>
</div>

<p>Trước khi chạy mô phỏng, hãy phân biệt thật rõ hai cơ chế kiểm soát chi phí LLM cốt lõi (do hai khoá AI chuyên sâu vẫn đang soạn):</p>
<ul>
  <li><strong>Prompt caching (tái dùng KV-cache theo tiền tố — KHÔNG phải cache câu trả lời trong Redis):</strong> Redis lưu sẵn <em>câu trả lời</em> cho một câu hỏi y hệt; còn <strong>prompt caching</strong> của cổng LLM lưu sẵn trạng thái tính toán nội bộ (KV-cache) cho <strong>phần đầu prompt khớp chính xác từng token từ đầu chuỗi</strong> (như system prompt, danh sách tool, tài liệu nền không đổi), giảm <strong>~75%–90%</strong> giá input phần trùng. Chỉ cần một token ở gần đầu chuỗi bị dịch vị trí, toàn bộ đoạn sau đó trượt cache 100%.</li>
  <li><strong>Cửa sổ trượt (sliding window) so với nén ngữ cảnh định kỳ (periodic compaction):</strong> <em>Cửa sổ trượt</em> cắt bỏ lượt cũ nhất ở mỗi vòng để lịch sử không phình vô hạn, còn <em>nén ngữ cảnh định kỳ</em> giữ nguyên phần đầu lịch sử và chỉ tóm tắt gom gọn sau mỗi <em>N</em> vòng. Vì prompt caching đòi khớp tiền tố chính xác từ token 0, nếu bạn trượt bỏ lượt 1 ở mỗi vòng thì toàn bộ lịch sử phía sau <code>systemTokens</code> trượt cache hoàn toàn (chỉ còn <code>systemTokens</code> trúng cache); trong khi nén định kỳ sau mỗi <em>N</em> vòng giữ được tỷ lệ trúng cache cả lịch sử giữa các mốc nén!</li>
</ul>

<p>Đừng nghe suông — hãy nhìn tận mắt cả bốn hệ số nhân và cơ chế KV-cache bằng con số thật. Chạy <code>02-mo-phong-chi-phi-llm-va-chot.mjs</code> (Node 22+, không gói ngoài) để so sánh 6 kịch bản vòng lặp agent trên 1.000 phiên, cộng mô phỏng 30 ngày có sự cố kép (cron bản tin sáng quên tắt + ngày 14 bị 1 tài khoản spam 4.000 câu):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/02-mo-phong-chi-phi-llm-va-chot.mjs</span>
<span class="tok-comment">// Mo phong chi phi LLM theo luot:</span>
<span class="tok-comment">//   Phan A: Chi phi hoi thoai &amp; vong lap agent tang bac hai O(k^2) + reasoning_tokens an</span>
<span class="tok-comment">//           + nghich ly model gia le re hon nhung lai dat hon trong vong lap agent</span>
<span class="tok-comment">//           + co che prompt caching khop tien to chinh xac (sliding window vs nen dinh ky)</span>
<span class="tok-comment">//   Phan B: So sanh 30 ngay khi co su co (cron ban tin sang quen tat + 1 tai khoan spam vong lap)</span>
<span class="tok-comment">//           giua he KHONG chot chi phi vs he CO chot 4 lop nhu cuongthai.com</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai.</span>

const PRICING = {
  <span class="tok-comment">// Don gia tham chieu USD / 1 trieu token</span>
  premium: { name: 'Model chuan (chat/code)', inPer1M: 3.0, cachedInPer1M: 0.3, outPer1M: 15.0 },
  midClean: { name: 'Model tam trung sach', inPer1M: 1.0, cachedInPer1M: 0.1, outPer1M: 4.0 },
  <span class="tok-comment">// Gia le RE hon midClean (0.60/2.40 vs 1.00/4.00) nhung cong boc them token an moi vong goi tool</span>
  trickyCheap: { name: 'Model le re (nhung boc/vo tran)', inPer1M: 0.6, cachedInPer1M: 0.6, outPer1M: 2.4 },
  cheap: { name: 'Model re (tom tat/rut trich)', inPer1M: 0.25, cachedInPer1M: 0.03, outPer1M: 1.0 },
};

function calcTokensCost(model, { freshIn, cachedIn = 0, out, reasoning = 0 }) {
  <span class="tok-comment">// Reasoning tokens tinh tien nhu output tokens du nguoi dung khong thay tren giao dien</span>
  return (
    (freshIn / 1_000_000) * model.inPer1M +
    (cachedIn / 1_000_000) * model.cachedInPer1M +
    ((out + reasoning) / 1_000_000) * model.outPer1M
  );
}

<span class="tok-comment">// KV-cache prompt chi trung tren dung phan TIEN TO KHONG DOI tinh tu dau chuoi prompt</span>
function sharedPrefixTokens(prevBlocks, currBlocks) {
  let matched = 0;
  const len = Math.min(prevBlocks.length, currBlocks.length);
  for (let idx = 0; idx &lt; len; idx++) {
    if (prevBlocks[idx].id !== currBlocks[idx].id || prevBlocks[idx].tokens !== currBlocks[idx].tokens) {
      break;
    }
    matched += currBlocks[idx].tokens;
  }
  return matched;
}

<span class="tok-comment">// Mo phong 1 phien agent k vong lap: moi vong gui lai lich su + ket qua tool</span>
<span class="tok-comment">// - slidingWindowTurns: truot cua so moi vong -&gt; tu luc bo luot cu, chi con systemTokens trung cache</span>
<span class="tok-comment">// - compactEvery: giu nguyen tien to va chi nen lich su dinh ky sau moi N vong -&gt; giu cache lich su giua cac moc nen</span>
function simulateSession({
  turns,
  systemTokens,
  userTokensPerTurn,
  toolPayloadPerTurn,
  visibleOutPerTurn,
  reasoningOutPerTurn = 0,
  hiddenWrapperPerTurn = 0,
  slidingWindowTurns = Infinity,
  compactEvery = Infinity,
  summaryTokens = 400,
  usePromptCache = false,
  model,
}) {
  let history = [];
  let prevPromptBlocks = [];
  let totalIn = 0;
  let totalCachedIn = 0;
  let totalOut = 0;
  let totalReasoning = 0;
  let totalCost = 0;

  for (let i = 1; i &lt;= turns; i++) {
    if (compactEvery !== Infinity &amp;&amp; history.length &gt;= compactEvery) {
      history = [{ id: &#96;sum_&#36;{i}&#96;, blocks: [{ id: &#96;sum_&#36;{i}&#96;, tokens: summaryTokens }] }];
    }
    const activeHistory =
      slidingWindowTurns === Infinity ? history : history.slice(-slidingWindowTurns);

    const currPromptBlocks = [
      { id: 'system', tokens: systemTokens },
      ...activeHistory.flatMap((h) =&gt; h.blocks),
      { id: &#96;user_&#36;{i}&#96;, tokens: userTokensPerTurn },
    ];
    if (hiddenWrapperPerTurn &gt; 0) {
      currPromptBlocks.push({ id: &#96;wrap_&#36;{i}&#96;, tokens: hiddenWrapperPerTurn });
    }

    const totalPromptIn = currPromptBlocks.reduce((s, b) =&gt; s + b.tokens, 0);
    const cachedIn = usePromptCache ? sharedPrefixTokens(prevPromptBlocks, currPromptBlocks) : 0;
    const freshIn = totalPromptIn - cachedIn;

    const cost = calcTokensCost(model, {
      freshIn,
      cachedIn,
      out: visibleOutPerTurn,
      reasoning: reasoningOutPerTurn,
    });

    totalIn += totalPromptIn;
    totalCachedIn += cachedIn;
    totalOut += visibleOutPerTurn;
    totalReasoning += reasoningOutPerTurn;
    totalCost += cost;

    prevPromptBlocks = currPromptBlocks;
    <span class="tok-comment">// Phan visibleOut + toolPayload cua vong i chi bat dau xuat hien trong input tu vong i+1 (chua the nam trong cache o vong i+1)</span>
    history.push({
      id: &#96;turn_&#36;{i}&#96;,
      blocks: [
        { id: &#96;user_&#36;{i}&#96;, tokens: userTokensPerTurn },
        { id: &#96;reply_tool_&#36;{i}&#96;, tokens: visibleOutPerTurn + toolPayloadPerTurn },
      ],
    });
  }

  return { totalIn, totalCachedIn, totalOut, totalReasoning, totalCost };
}

console.log('=== DEMO 2: CHI PHI LLM THEO LUOT, VONG LAP AGENT VA CHOT NGAN SACH ===');
console.log('');
console.log('PHAN A: 1.000 PHIEN AGENT LABFLOW (MOI PHIEN 6 VONG GOI TOOL)');
console.log('Kich ban                                           | Tong In (Cached) | Out+Reason | Gia 1 phien | Gia 1.000 phien');
console.log('---------------------------------------------------+------------------+------------+-------------+----------------');

const scenarios = [
  {
    label: '1. Model chuan ($3/$15), full lich su, ko cache',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, reasoningOutPerTurn: 0, model: PRICING.premium,
    }),
  },
  {
    label: '2. Model chuan + reasoning_tokens an (900/vong)',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, reasoningOutPerTurn: 900, model: PRICING.premium,
    }),
  },
  {
    label: '3. Model tam trung sach ($1/$4), khong boc an',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, hiddenWrapperPerTurn: 0, model: PRICING.midClean,
    }),
  },
  {
    label: '4. Model le re hon ($0.6/$2.4) NHUNG boc 8k tok/v',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 320, hiddenWrapperPerTurn: 8000, model: PRICING.trickyCheap,
    }),
  },
  {
    label: '5. Model le re NHUNG phot lo max_tokens (8x out)',
    res: simulateSession({
      turns: 6, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
      visibleOutPerTurn: 2560, hiddenWrapperPerTurn: 1200, model: PRICING.trickyCheap,
    }),
  },
  {
    label: '6. Toi uu: 5 vong re (nen 3v+cache) + 1 chuan',
    res: (() =&gt; {
      <span class="tok-comment">// Giu nguyen tien to va nen dinh ky sau moi 3 vong de KV-cache trung ca lich su giua cac moc nen</span>
      const mid = simulateSession({
        turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
        visibleOutPerTurn: 220, compactEvery: 3, summaryTokens: 400, usePromptCache: true, model: PRICING.cheap,
      });
      const finalTurn = simulateSession({
        turns: 1, systemTokens: 1200, userTokensPerTurn: 900, toolPayloadPerTurn: 0,
        visibleOutPerTurn: 350, usePromptCache: false, model: PRICING.premium,
      });
      return {
        totalIn: mid.totalIn + finalTurn.totalIn,
        totalCachedIn: mid.totalCachedIn + finalTurn.totalCachedIn,
        totalOut: mid.totalOut + finalTurn.totalOut,
        totalReasoning: 0,
        totalCost: mid.totalCost + finalTurn.totalCost,
      };
    })(),
  },
];

for (const s of scenarios) {
  const outAll = s.res.totalOut + s.res.totalReasoning;
  const inCol = &#96;&#36;{s.res.totalIn} (&#36;{s.res.totalCachedIn})&#96;;
  console.log(
    &#96;&#36;{s.label.padEnd(50)} | &#36;{inCol.padStart(16)} | &#36;{String(outAll).padStart(10)} | $&#36;{s.res.totalCost.toFixed(4).padStart(10)} | $&#36;{(s.res.totalCost * 1000).toFixed(2).padStart(14)}&#96;,
  );
}

<span class="tok-comment">// Kiem chung rieng: truot cua so moi vong (slidingWindowTurns=2) lam truot cache lich su tu vong 4 tro di</span>
const slidingOnly = simulateSession({
  turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
  visibleOutPerTurn: 220, slidingWindowTurns: 2, usePromptCache: true, model: PRICING.cheap,
});
const compactPeriodic = simulateSession({
  turns: 5, systemTokens: 1200, userTokensPerTurn: 180, toolPayloadPerTurn: 950,
  visibleOutPerTurn: 220, compactEvery: 3, summaryTokens: 400, usePromptCache: true, model: PRICING.cheap,
});

const paradoxRatio = scenarios[3].res.totalCost / scenarios[2].res.totalCost;
const runawayRatio = scenarios[4].res.totalCost / scenarios[2].res.totalCost;
const savingRatio = scenarios[1].res.totalCost / scenarios[5].res.totalCost;
console.log(&#96;=&gt; Nghich ly: Model gia le re hon 40% (#4) lai DAT hon &#36;{paradoxRatio.toFixed(2)}x (#3) vi boc 8k tok an/vong; phot lo max_tokens (#5) dat hon &#36;{runawayRatio.toFixed(2)}x.&#96;);
console.log(&#96;=&gt; Toi uu dinh tuyen + nen dinh ky + prompt cache (#6) re hon &#36;{savingRatio.toFixed(1)}x so voi model suy luan full lich su (#2).&#96;);
console.log(&#96;=&gt; Luu y KV-cache (5 vong re): cua so truot 2 vong cache &#36;{slidingOnly.totalCachedIn}/&#36;{slidingOnly.totalIn} tok ($&#36;{(slidingOnly.totalCost * 1000).toFixed(2)}/1k phien) vs nen dinh ky 3 vong cache &#36;{compactPeriodic.totalCachedIn}/&#36;{compactPeriodic.totalIn} tok ($&#36;{(compactPeriodic.totalCost * 1000).toFixed(2)}/1k phien).&#96;);

<span class="tok-comment">// Phan B: Mo phong 30 ngay co 2 su co that thuong gap:</span>
<span class="tok-comment">//  - Quen tat cron ban tin sang chay nen ($12/ngay)</span>
<span class="tok-comment">//  - Ngay thu 14: 1 tai khoan bi script spam 4.000 cau hoi ($0.025/cau = $100/ngay)</span>
<span class="tok-comment">//  - Ngay thu 20: gia lap quan tri vien bat tam cron nen khi tong ngay da cao -&gt; muc mem $15 cat dung 1 ngay nay</span>
console.log('');
console.log('PHAN B: MO PHONG 30 NGAY CO SU CO (CRON NEN QUEN TAT + NGAY 14 BI SPAM 4.000 CAU)');
const DAILY_NORMAL_USER_COST = 8.0;
const DAILY_FORGOTTEN_CRON_COST = 12.0;
const DAY14_SPAM_REQUESTS = 4000;
const SPAM_COST_PER_REQ = 0.025;

<span class="tok-comment">// Cau hinh chot 4 lop nhu cuongthai.com</span>
const SOFT_DAILY_CAP = 15.0;
const HARD_DAILY_CAP = 25.0;
const USER_DAILY_CAP_USD = 0.50;
const CRON_DEFAULT_ENABLED = false;

let noGuardTotal = 0;
let guardedTotal = 0;
let guardedBlockedSpamReqs = 0;
let guardedSoftTriggeredDays = 0;

for (let day = 1; day &lt;= 30; day++) {
  const spamCost = day === 14 ? DAY14_SPAM_REQUESTS * SPAM_COST_PER_REQ : 0;
  noGuardTotal += DAILY_NORMAL_USER_COST + DAILY_FORGOTTEN_CRON_COST + spamCost;

  let dayCost = DAILY_NORMAL_USER_COST;
  if (day === 14) {
    const allowedSpamReqs = Math.floor(USER_DAILY_CAP_USD / SPAM_COST_PER_REQ);
    guardedBlockedSpamReqs = DAY14_SPAM_REQUESTS - allowedSpamReqs;
    dayCost += allowedSpamReqs * SPAM_COST_PER_REQ;
  }
  const cronOnToday = CRON_DEFAULT_ENABLED || day === 20;
  if (cronOnToday) {
    if (dayCost + DAILY_FORGOTTEN_CRON_COST &gt; SOFT_DAILY_CAP) {
      dayCost += Math.max(0, SOFT_DAILY_CAP - dayCost);
      guardedSoftTriggeredDays++;
    } else {
      dayCost += DAILY_FORGOTTEN_CRON_COST;
    }
  }
  dayCost = Math.min(dayCost, HARD_DAILY_CAP);
  guardedTotal += dayCost;
}

console.log(&#96;- He KHONG co chot chi phi (30 ngay): $&#36;{noGuardTotal.toFixed(2)} (trong do $360.00 cron quen tat + $100.00 spam ngay 14)&#96;);
console.log(&#96;- He CO chot 4 lop (30 ngay):         $&#36;{guardedTotal.toFixed(2)} (chan &#36;{guardedBlockedSpamReqs}/&#36;{DAY14_SPAM_REQUESTS} req spam; nguong mem cat viec nen &#36;{guardedSoftTriggeredDays} ngay)&#96;);
console.log(&#96;- Tien tranh that thoat trong thang:  $&#36;{(noGuardTotal - guardedTotal).toFixed(2)} (giam &#36;{((1 - guardedTotal / noGuardTotal) * 100).toFixed(1)}%)&#96;);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 2: CHI PHI LLM THEO LUOT, VONG LAP AGENT VA CHOT NGAN SACH ===

PHAN A: 1.000 PHIEN AGENT LABFLOW (MOI PHIEN 6 VONG GOI TOOL)
Kich ban                                           | Tong In (Cached) | Out+Reason | Gia 1 phien | Gia 1.000 phien
---------------------------------------------------+------------------+------------+-------------+----------------
1. Model chuan ($3/$15), full lich su, ko cache    |        30030 (0) |       1920 | $    0.1189 | $        118.89
2. Model chuan + reasoning_tokens an (900/vong)    |        30030 (0) |       7320 | $    0.1999 | $        199.89
3. Model tam trung sach ($1/$4), khong boc an      |        30030 (0) |       1920 | $    0.0377 | $         37.71
4. Model le re hon ($0.6/$2.4) NHUNG boc 8k tok/v  |        78030 (0) |       1920 | $    0.0514 | $         51.43
5. Model le re NHUNG phot lo max_tokens (8x out)   |        70830 (0) |      15360 | $    0.0794 | $         79.36
6. Toi uu: 5 vong re (nen 3v+cache) + 1 chuan      |     15200 (7090) |       1450 | $    0.0144 | $         14.37
=&gt; Nghich ly: Model gia le re hon 40% (#4) lai DAT hon 1.36x (#3) vi boc 8k tok an/vong; phot lo max_tokens (#5) dat hon 2.10x.
=&gt; Toi uu dinh tuyen + nen dinh ky + prompt cache (#6) re hon 13.9x so voi model suy luan full lich su (#2).
=&gt; Luu y KV-cache (5 vong re): cua so truot 2 vong cache 6510/16350 tok ($3.76/1k phien) vs nen dinh ky 3 vong cache 7090/13100 tok ($2.82/1k phien).

PHAN B: MO PHONG 30 NGAY CO SU CO (CRON NEN QUEN TAT + NGAY 14 BI SPAM 4.000 CAU)
- He KHONG co chot chi phi (30 ngay): $700.00 (trong do $360.00 cron quen tat + $100.00 spam ngay 14)
- He CO chot 4 lop (30 ngay):         $247.50 (chan 3980/4000 req spam; nguong mem cat viec nen 1 ngay)
- Tien tranh that thoat trong thang:  $452.50 (giam 64.6%)</div>

<p>Hãy soi kỹ Kịch bản #3 so với #4 và #5: một model có bảng giá lẻ <strong>rẻ hơn 40%</strong> (<code>$0,60/$2,40</code> so với <code>$1,00/$4,00</code>) cuối cùng lại <strong>đắt hơn 1,36 lần</strong> khi cổng bọc thêm 8.000 token ẩn mỗi vòng gọi tool — và <strong>đắt hơn 2,10 lần</strong> nếu nó phớt lờ <code>max_tokens</code>! Trong khi đó, định tuyến 5 vòng trung gian (đọc kết quả tool, rút trích) sang model rẻ với <strong>nén ngữ cảnh định kỳ mỗi 3 vòng + prompt caching khớp tiền tố chính xác</strong>, rồi dùng model chuẩn cho duy nhất vòng trả lời cuối cho người dùng đã kéo 1.000 phiên từ <code>$199,89</code> xuống <code>$14,37</code> — <strong>rẻ hơn 13,9 lần</strong> mà câu trả lời cuối vẫn sắc nét. Để ý thêm dòng đối chiếu KV-cache ngay dưới Kịch bản #6: cửa sổ trượt 2 vòng loại bỏ lượt 1 từ vòng 4 trở đi khiến toàn bộ lịch sử trượt cache 100% (chỉ cache được <code>6.510/16.350</code> token = <code>$3,76/1k</code> phiên cho 5 vòng rẻ), còn nén định kỳ 3 vòng giữ được tiền tố giữa các mốc nén (<code>7.090/13.100</code> token cache = <code>$2,82/1k</code> phiên). Ở Phần B, dòng <code>day === 20</code> cho thấy ngưỡng mềm <code>$15</code> cắt gọn cron nền khi quản trị bật tạm mà không ảnh hưởng lưu lượng người dùng thật.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ước lượng chi phí LLM bằng một lần gõ thử trên playground, rồi đưa lên production mà không có cầu dao ngắt.</strong> Thử 1 lượt trên playground che giấu hoàn toàn tốc độ phình lịch sử bậc hai, token bọc thêm của cổng, <code>reasoning_tokens</code> ẩn và các model phớt lờ <code>max_tokens</code>. Tệ hơn, để job AI chạy nền mặc định BẬT nghĩa là chỉ một biến môi trường quên chỉnh trên server test cũng âm thầm đốt tiền mỗi sáng. Luôn đo thử trên <em>vòng lặp nhiều bước thật</em> đọc đúng trường <code>usage</code> trả về, để việc AI chạy nền mặc định là <code>false</code>, và ép trần mềm/cứng nguyên tử ngay trong backend.</p></div>

<h3>5. Tự tay dựng thử: bộ ghi sổ ước lượng và chốt ngân sách 4 lớp bằng <code>node:sqlite</code></h3>

<p>Chốt ngân sách vẽ trên slide chưa từng cứu được chiếc thẻ tín dụng nào — chỉ chốt ngân sách ép trong mã mới làm được. Đoạn lát cắt backend chạy thật dưới đây (<code>03-kiem-toan-chot-ngan-sach-sqlite.mjs</code>, chạy thẳng trên Node 22.13+ nhờ mô-đun có sẵn <code>node:sqlite</code>; nếu dùng Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>) cài đặt đúng <strong>bộ chốt chi phí LLM 4 lớp</strong> kiểu <code>cuongthai.com</code>: (1) việc chạy nền mặc định TẮT, (2) trần token theo người/ngày có mặc định an toàn, (3) mức mềm cắt riêng việc nền để giữ chat người dùng sống, và (4) mức cứng cắt toàn bộ.</p>

<p><strong>Hai nguyên tắc đồng thời (concurrency) bắt buộc khi dùng SQLite ở production:</strong> thứ nhất, trong <em>một</em> tiến trình Node.js duy nhất, <code>DatabaseSync</code> vốn chạy đồng bộ chặn luồng chính nên hai lệnh JS không xen kẽ nhau — chỗ <code>BEGIN IMMEDIATE</code> thật sự phát huy tác dụng là khi <strong>nhiều tiến trình worker</strong> cùng mở chung tệp SQLite WAL, và khi đó bạn BẮT BUỘC đặt thêm <code>PRAGMA busy_timeout = 5000;</code> (vì mặc định của <code>node:sqlite</code> là <code>0 ms</code>, khiến tiến trình thứ hai văng lỗi <code>database is locked</code> ngay lập tức thay vì xếp hàng chờ). Thứ hai, <strong>tuyệt đối không giữ khoá ghi SQLite trong lúc chờ HTTP LLM vài giây</strong>: ở production, luôn tách thành <strong>quy trình 2 pha</strong> — <em>Giao dịch 1 (Giữ chỗ, &lt;1 ms)</em> chạy <code>BEGIN IMMEDIATE</code>, kiểm tra trần, ghi dòng giữ chỗ theo <code>estInTokens + max_tokens</code> rồi <code>COMMIT</code> ngay lập tức &rarr; <em>Gọi HTTP LLM ngoài khoá DB</em> &rarr; <em>Giao dịch 2 (Quyết toán, &lt;1 ms)</em> cập nhật lại theo trường <code>usage</code> thật mà cổng trả về (lên PostgreSQL production, bạn sẽ dùng bảng hạn mức <code>UPDATE</code> nguyên tử hoặc script Redis Lua, sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-3-chi-phi/03-kiem-toan-chot-ngan-sach-sqlite.mjs</span>
<span class="tok-comment">// Dung thu bo ghi so uoc luong chi phi LLM + chot 2 muc (mem/cung) + tran user/ngay</span>
<span class="tok-comment">// + cong tac mac dinh TAT cho viec chay nen bang node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// Chay tren Node 22.13+ (Node 22.5-22.12 them co --experimental-sqlite), zero npm packages.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const CONFIG = {
  <span class="tok-comment">// Mac dinh TAT viec AI chay nen neu khong bat ro rang bang bien moi truong</span>
  enableBgAi: process.env.ENABLE_BG_AI === 'true',
  <span class="tok-comment">// Tran luon co gia tri mac dinh an toan ke ca khi quen dat bien moi truong</span>
  userDailyTokenCap: Number(process.env.USER_DAILY_TOKEN_CAP ?? 12_000),
  softDailyUsdCap: Number(process.env.SOFT_DAILY_USD_CAP ?? 0.08),
  hardDailyUsdCap: Number(process.env.HARD_DAILY_USD_CAP ?? 0.12),
  <span class="tok-comment">// Bang dinh tuyen model theo VIEC (khong theo module)</span>
  modelByTask: {
    bg_digest: { model: 'cheap-mini', inPer1M: 0.25, outPer1M: 1.0, isBg: true },
    classify_ticket: { model: 'cheap-mini', inPer1M: 0.25, outPer1M: 1.0, isBg: true },
    chat_tutor: { model: 'balanced-pro', inPer1M: 3.0, outPer1M: 15.0, isBg: false },
  },
};

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysd-1-3-ledger-'));
const dbPath = path.join(tmpDir, 'cost-guard.sqlite');

try {
  const db = new DatabaseSync(dbPath);
  db.exec(&#96;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE llm_usage_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      user_id TEXT NOT NULL,
      task_type TEXT NOT NULL,
      model TEXT NOT NULL,
      in_tokens INTEGER NOT NULL,
      out_tokens INTEGER NOT NULL,
      est_usd REAL NOT NULL,
      status TEXT NOT NULL
    );
    CREATE INDEX idx_ledger_day_user ON llm_usage_ledger(day, user_id);
  &#96;);

  const qUserTokens = db.prepare(
    "SELECT COALESCE(SUM(in_tokens + out_tokens), 0) AS total FROM llm_usage_ledger WHERE day = ? AND user_id = ? AND status = 'ALLOWED'",
  );
  const qDayUsd = db.prepare(
    "SELECT COALESCE(SUM(est_usd), 0.0) AS total FROM llm_usage_ledger WHERE day = ? AND status = 'ALLOWED'",
  );
  const insLedger = db.prepare(&#96;
    INSERT INTO llm_usage_ledger (day, user_id, task_type, model, in_tokens, out_tokens, est_usd, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);

  function guardAndRecord({ day, userId, taskType, estInTokens, estOutTokens }) {
    const route = CONFIG.modelByTask[taskType];
    if (!route) return { ok: false, reason: 'UNKNOWN_TASK' };

    <span class="tok-comment">// Lop 1: Viec chay nen mac dinh TAT</span>
    if (route.isBg &amp;&amp; !CONFIG.enableBgAi) {
      insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_BG_DISABLED');
      return { ok: false, reason: 'BG_DISABLED_BY_DEFAULT' };
    }

    const estUsd =
      (estInTokens / 1_000_000) * route.inPer1M + (estOutTokens / 1_000_000) * route.outPer1M;

    <span class="tok-comment">// BEGIN IMMEDIATE + busy_timeout=5000: xep hang tuan tu khi nhieu tien trinh cung mo tep WAL.</span>
    <span class="tok-comment">// Trong production: chi giu giao dich &lt;1ms de GIU CHO (theo max_tokens) -&gt; COMMIT -&gt; goi HTTP LLM -&gt; Giao dich 2 quyet toan theo usage that.</span>
    db.exec('BEGIN IMMEDIATE');
    try {
      const userUsed = qUserTokens.get(day, userId).total;
      const dayUsedUsd = qDayUsd.get(day).total;

      <span class="tok-comment">// Lop 2: Tran token theo nguoi/ngay (ap cho nguoi dung, khong ap cho system cron)</span>
      if (userId !== 'system' &amp;&amp; userUsed + estInTokens + estOutTokens &gt; CONFIG.userDailyTokenCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_USER_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'USER_DAILY_TOKEN_CAP' };
      }

      <span class="tok-comment">// Lop 3: Muc mem -&gt; cat rieng viec chay nen, giu chat nguoi dung song</span>
      if (route.isBg &amp;&amp; dayUsedUsd + estUsd &gt; CONFIG.softDailyUsdCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_SOFT_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'SOFT_DAILY_USD_CAP' };
      }

      <span class="tok-comment">// Lop 4: Muc cung -&gt; cat toan bo de bao ve vi</span>
      if (dayUsedUsd + estUsd &gt; CONFIG.hardDailyUsdCap) {
        insLedger.run(day, userId, taskType, route.model, 0, 0, 0, 'DENIED_HARD_CAP');
        db.exec('COMMIT');
        return { ok: false, reason: 'HARD_DAILY_USD_CAP' };
      }

      insLedger.run(day, userId, taskType, route.model, estInTokens, estOutTokens, estUsd, 'ALLOWED');
      db.exec('COMMIT');
      return { ok: true, model: route.model, estUsd };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const DAY = '2026-12-02';
  const requests = [
    <span class="tok-comment">// 1. Cron sang thu chay khi chua bat ENABLE_BG_AI -&gt; Lop 1 chan ngay</span>
    { userId: 'system', taskType: 'bg_digest', estInTokens: 4000, estOutTokens: 1200 },
    <span class="tok-comment">// 2-3. Sinh vien u_an hoi bai (chat_tutor) 2 luot -&gt; ALLOW ($0.0225 + $0.0270 = $0.0495)</span>
    { userId: 'u_an', taskType: 'chat_tutor', estInTokens: 2500, estOutTokens: 1000 },
    { userId: 'u_an', taskType: 'chat_tutor', estInTokens: 3000, estOutTokens: 1200 },
    <span class="tok-comment">// 4. Tai khoan u_spam gui luot 1 (5.500 tok, $0.0345) -&gt; ALLOW (tong ngay = $0.0840 &gt; softCap $0.08)</span>
    { userId: 'u_spam', taskType: 'chat_tutor', estInTokens: 4000, estOutTokens: 1500 },
    <span class="tok-comment">// 5. u_spam gui tiep 7.500 tok -&gt; Lop 2 chan (5.500 + 7.500 = 13.000 &gt; 12.000 tok/nguoi/ngay)</span>
    { userId: 'u_spam', taskType: 'chat_tutor', estInTokens: 5500, estOutTokens: 2000 },
    <span class="tok-comment">// 6. Quan tri bat tam ENABLE_BG_AI trong ngay nhung da vuot muc mem $0.08 -&gt; Lop 3 cat viec nen</span>
    { userId: 'system', taskType: 'classify_ticket', estInTokens: 5000, estOutTokens: 800, forceBgOn: true },
    <span class="tok-comment">// 7. Sinh vien u_binh chat binh thuong ($0.0135) -&gt; VAN DUOC PHUC VU vi tong $0.0975 &lt; hardCap $0.12</span>
    { userId: 'u_binh', taskType: 'chat_tutor', estInTokens: 1500, estOutTokens: 600 },
    <span class="tok-comment">// 8. Them 1 luot chat nang ($0.0315) lam vuot muc cung $0.12 -&gt; Lop 4 cat toan bo</span>
    { userId: 'u_chi', taskType: 'chat_tutor', estInTokens: 3000, estOutTokens: 1500 },
  ];

  console.log('=== DEMO 3: SO CAI UOC LUONG &amp; CHOT CHI PHI LLM TREN NODE:SQLITE ===');
  console.log(&#96;Cau hinh: ENABLE_BG_AI=&#36;{CONFIG.enableBgAi} | userCap=&#36;{CONFIG.userDailyTokenCap} tok | softCap=$&#36;{CONFIG.softDailyUsdCap} | hardCap=$&#36;{CONFIG.hardDailyUsdCap}&#96;);
  console.log('');
  console.log('STT | User    | Task            | Ket qua | Ly do / Model          | Uoc tinh USD');
  console.log('----+---------+-----------------+---------+------------------------+-------------');

  requests.forEach((req, idx) =&gt; {
    const prevBg = CONFIG.enableBgAi;
    if (req.forceBgOn) CONFIG.enableBgAi = true;
    const res = guardAndRecord({ day: DAY, ...req });
    CONFIG.enableBgAi = prevBg;
    const status = res.ok ? 'ALLOW' : 'DENY ';
    const detail = res.ok ? res.model : res.reason;
    const usdStr = res.ok ? &#96;$&#36;{res.estUsd.toFixed(5)}&#96; : '$0.00000';
    console.log(
      &#96;&#36;{String(idx + 1).padStart(3)} | &#36;{req.userId.padEnd(7)} | &#36;{req.taskType.padEnd(15)} | &#36;{status}   | &#36;{detail.padEnd(22)} | &#36;{usdStr.padStart(12)}&#96;,
    );
  });

  console.log('');
  console.log('BAO CAO DOI SOAT CUOI NGAY TU BANG llm_usage_ledger:');
  const summary = db
    .prepare(
      &#96;SELECT task_type, status, COUNT(*) AS calls,
              SUM(in_tokens + out_tokens) AS total_tokens,
              ROUND(SUM(est_usd), 5) AS est_usd
       FROM llm_usage_ledger
       WHERE day = ?
       GROUP BY task_type, status
       ORDER BY task_type, status&#96;,
    )
    .all(DAY);
  for (const row of summary) {
    console.log(
      &#96;- &#36;{row.task_type.padEnd(15)} | &#36;{row.status.padEnd(18)} | calls=&#36;{String(row.calls).padStart(2)} | tokens=&#36;{String(row.total_tokens).padStart(6)} | est=$&#36;{Number(row.est_usd).toFixed(5)}&#96;,
    );
  }
  const dayTotal = qDayUsd.get(DAY).total;
  console.log(&#96;=&gt; Tong chi uoc tinh ca ngay: $&#36;{dayTotal.toFixed(5)} (tran cung: $&#36;{CONFIG.hardDailyUsdCap.toFixed(5)}).&#96;);
  console.log('Luu y: so lieu trong so cai la UOC LUONG de chan bat thuong; cuoi thang phai doi chieu hoa don that tu nha cung cap.');

  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== DEMO 3: SO CAI UOC LUONG &amp; CHOT CHI PHI LLM TREN NODE:SQLITE ===
Cau hinh: ENABLE_BG_AI=false | userCap=12000 tok | softCap=$0.08 | hardCap=$0.12

STT | User    | Task            | Ket qua | Ly do / Model          | Uoc tinh USD
----+---------+-----------------+---------+------------------------+-------------
  1 | system  | bg_digest       | DENY    | BG_DISABLED_BY_DEFAULT |     $0.00000
  2 | u_an    | chat_tutor      | ALLOW   | balanced-pro           |     $0.02250
  3 | u_an    | chat_tutor      | ALLOW   | balanced-pro           |     $0.02700
  4 | u_spam  | chat_tutor      | ALLOW   | balanced-pro           |     $0.03450
  5 | u_spam  | chat_tutor      | DENY    | USER_DAILY_TOKEN_CAP   |     $0.00000
  6 | system  | classify_ticket | DENY    | SOFT_DAILY_USD_CAP     |     $0.00000
  7 | u_binh  | chat_tutor      | ALLOW   | balanced-pro           |     $0.01350
  8 | u_chi   | chat_tutor      | DENY    | HARD_DAILY_USD_CAP     |     $0.00000

BAO CAO DOI SOAT CUOI NGAY TU BANG llm_usage_ledger:
- bg_digest       | DENIED_BG_DISABLED | calls= 1 | tokens=     0 | est=$0.00000
- chat_tutor      | ALLOWED            | calls= 4 | tokens= 15300 | est=$0.09750
- chat_tutor      | DENIED_HARD_CAP    | calls= 1 | tokens=     0 | est=$0.00000
- chat_tutor      | DENIED_USER_CAP    | calls= 1 | tokens=     0 | est=$0.00000
- classify_ticket | DENIED_SOFT_CAP    | calls= 1 | tokens=     0 | est=$0.00000
=&gt; Tong chi uoc tinh ca ngay: $0.09750 (tran cung: $0.12000).
Luu y: so lieu trong so cai la UOC LUONG de chan bat thuong; cuoi thang phai doi chieu hoa don that tu nha cung cap.</div>

<p>Hãy để ý độ tinh tế của bước #6 và #7: ngay khi tổng chi trong ngày vượt mức mềm <code>$0,08</code> sau lượt #4, sự kiện #6 (<code>classify_ticket</code> — việc chạy nền) lập tức bị cắt gọn bởi <code>SOFT_DAILY_USD_CAP</code> — nhưng sự kiện #7 (<code>u_binh</code> — sinh viên thật đang hỏi bài) <strong>vẫn được phục vụ bình thường</strong> cho tới khi lượt #8 chạm mức cứng <code>$0,12</code>. Đó chính là suy giảm có chủ đích (graceful degradation) dành cho chiếc ví.</p>

<p>Trong một backend Express/TypeScript thật (và tương tự bằng <code>@ConfigurationProperties</code> bên Spring Boot), bạn gắn thêm <strong>bảng định tuyến model qua biến môi trường</strong> cùng <strong>header cache CDN bất biến</strong> cho tệp tải lên R2/S3 để đổi model hoặc chặn egress origin mà không cần sửa mã (đoạn này chỉ minh hoạ, không chạy trong bài vì cần ứng dụng Express + R2/CDN thật; phần logic chốt ngân sách tương đương đã chạy thật ở Demo 3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Cau hinh minh hoa Express/TypeScript — khong chay truc tiep trong bai</span>
<span class="tok-comment">// 1. Dinh tuyen model theo VIEC qua bien moi truong (doi model khong can sua ma)</span>
export const MODEL_BY_TASK = {
  bg_digest: process.env.LLM_MODEL_BG ?? 'cheap-mini',
  summarize_pdf: process.env.LLM_MODEL_SUMMARY ?? 'cheap-mini',
  chat_tutor: process.env.LLM_MODEL_CHAT ?? 'balanced-pro',
} as const;

<span class="tok-comment">// 2. Header cache bat bien khi upload tep da bam noi dung len R2/S3</span>
<span class="tok-comment">// Khoa theo ham bam (vd labs/sha256-9f2a.mp4) giup CDN luu 1 nam -&gt; gan nhu 0 luot ve goc</span>
export const IMMUTABLE_MEDIA_HEADERS = {
  CacheControl: 'public, max-age=31536000, immutable',
};

<span class="tok-comment">// 3. Chot ALLOWLIST ngoai production (ngan su co 10/10/2026 cham bucket production)</span>
<span class="tok-comment">// KHONG dung denylist kieu bucketName.includes('prod'): bucket prod that (vd 'cuongthai-media', 'labflow-assets')</span>
<span class="tok-comment">// se lot qua binh thuong, con bucket dev kieu 'product-assets-dev' lai bi chan nham.</span>
const SAFE_NON_PROD_PREFIXES = ['local-', 'dev-', 'test-', 'sandbox-'];
const LOCAL_STORAGE_HOSTS = new Set(['localhost', '127.0.0.1', 'minio']);

export function assertSafeStorageEnv(nodeEnv: string, endpointUrl: string, bucketName: string) {
  if (nodeEnv === 'production') return;
  const host = new URL(endpointUrl).hostname;
  const isLocalEndpoint = LOCAL_STORAGE_HOSTS.has(host);
  const hasSafePrefix = SAFE_NON_PROD_PREFIXES.some((prefix) =&gt; bucketName.startsWith(prefix));
  if (!isLocalEndpoint &amp;&amp; !hasSafePrefix) {
    throw new Error(
      &#96;Tu choi ghi ngoai production vao bucket tu xa "&#36;{bucketName}" (&#36;{host}). Hay tro ve MinIO cuc bo hoac bucket bat dau bang local-/dev-/test- (hoac ep dung adapter sandbox cuc bo).&#96;,
    );
  }
}</code></pre>

<div class="note-ct"><p><strong>Sự cố thật trên cuongthai.com (10/10/2026):</strong> chạy test/dev ở máy cá nhân với khoá R2 thật từng đẩy 98 tệp rác lên bucket production (phải dọn tay), và một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa dứt điểm là cơ chế <strong>hộp cát (sandbox) lưu trữ + email</strong> tự bật mỗi khi không phải production. Chốt an toàn và chốt chi phí phải nằm trong mã — không bao giờ dựa vào trí nhớ con người.</p></div>

<h3>6. Nếu… thì sao? Và góc kẻ xấu (Denial of Wallet — Tấn công đốt ví)</h3>

<p><strong>Nếu một video hướng dẫn bài lab trên LabFlow bất ngờ lan truyền (viral) gấp 20 lần chỉ trong một đêm thì sao?</strong> Trên mô hình VPS cố định + Cloudflare CDN + R2, CPU máy chủ có thể phải gồng thêm cho các route API động, nhưng việc phát lượng video gấp 20 lần qua R2 + CDN tốn thêm <strong>0 USD tiền egress</strong>. Ngược lại, trên S3 trần không có CDN cache chuẩn, đúng một cuối tuần viral đó có thể biến dự án cá nhân 50 USD/tháng thành hoá đơn hàng nghìn USD ngay sáng thứ Hai. <strong>Nếu tính năng trợ lý AI quá hay khiến mỗi sinh viên hỏi gấp 5 lần giả định thì sao?</strong> Khác với máy chủ cố định chỉ chậm lại khi đầy tải, lời gọi LLM tính tiền theo từng token sẽ nhân chi phí lên đúng 5 lần — biến cú ra mắt thành công thành biên lợi nhuận âm nếu bạn chưa gắn sẵn trần token/người/ngày và định tuyến model.</p>

<p><strong>Góc kẻ xấu — Denial of Wallet (DoW — Tấn công đốt ví):</strong> Tấn công DDoS cổ điển nhắm làm sập máy chủ; còn <strong>Denial of Wallet</strong> lại cố tình giữ máy chủ cloud tự co giãn và API AI của bạn <em>sống khoẻ</em> để đốt sạch tài khoản ngân hàng (xem thêm các sự cố cloud thật ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud Fundamentals — 0.9 Thảm hoạ cloud: hoá đơn bất ngờ, bucket công khai, lộ khoá</a> và <a href="/courses/object-storage/learn?lessonSlug=os-7-3-budgets">Object Storage — 7.3 Budget, alert và điều tra sau sự cố</a>):</p>
<ul>
  <li><strong>Phá cache để bào tiền egress (cache-busting attack):</strong> Kẻ xấu chạy script tải cùng một video S3/CDN hàng nghìn lần nhưng gắn tham số ngẫu nhiên ở đuôi (<code>/video.mp4?x=1</code>, <code>?x=2</code>…). Nếu CDN đưa query string vào khoá cache, mọi request đều trượt cache và kéo toàn bộ file từ S3. <em>Cách phòng:</em> cấu hình CDN bỏ qua query string lạ trong cache key, chuyển media nặng sang R2 miễn phí egress, và bật WAF/rate limit ở Cloudflare.</li>
  <li><strong>Bơm prompt phình đầu ra &amp; vắt kiệt vòng lặp tool:</strong> Kẻ xấu gửi câu hỏi gài bẫy buộc AI sinh văn bản dài tối đa ("lặp lại bảng 5.000 từ này") hoặc ép agent chạy hết vòng lặp tool — đánh thẳng vào đơn vị đắt tiền nhất là <code>output tokens</code>. <em>Cách phòng:</em> giới hạn độ dài input, đặt cứng <code>max_tokens</code> (và loại bỏ model nào không tuân thủ), giới hạn số vòng lặp agent (ví dụ tối đa 4–6 bước), cùng rate limit theo tài khoản/IP và trần token theo ngày.</li>
  <li><strong>Lộ khoá API cloud / LLM:</strong> Đẩy nhầm tệp <code>.env</code> lên kho GitHub công khai khiến bot quét tự động lấy khoá trong vài phút để dựng máy đào tiền ảo hoặc bán lại hạn mức LLM của bạn (xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-7-lo-khoa">Cloud Fundamentals — 1.7 Góc hacker: khoá lộ, đào coin và CloudTrail</a>). <em>Cách phòng:</em> tuyệt đối không commit bí mật, dùng OIDC tạm thời, đặt trần chi tiêu cứng theo tháng ngay trên bảng điều khiển nhà cung cấp và bật cảnh báo bất thường hoá đơn.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Mục "Ước lượng chi phí (Cost Estimation)" bắt buộc trong Design Doc:</strong> Trước khi bất kỳ tính năng hay kiến trúc lớn nào được duyệt (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>), tác giả phải kèm bảng dự phóng chi phí tháng lúc ra mắt, sau 12 tháng và khi tải gấp 10 lần — kèm chi phí đơn vị (<code>$/1k MAU</code> hoặc <code>$/1k đơn hàng</code>).</li>
  <li><strong>Gắn thẻ FinOps (Financial Operations — vận hành tài chính cloud) từ ngày đầu:</strong> Mọi tài nguyên cloud, bucket và request qua cổng LLM đều gắn thẻ <code>env</code>, <code>service</code>, <code>task_type</code> và <code>owner</code> để trong 60 giây biết ngay <em>tính năng nào</em> làm hoá đơn tháng này tăng 40% (bạn sẽ học quản trị cloud quy mô doanh nghiệp ở <a href="/courses/cloud-architecture">Cloud Architecture</a> và định giá sản phẩm độc lập ở <a href="/courses/solo-product">Solo Product</a>).</li>
  <li><strong>Cảnh báo hoá đơn nhiều ngưỡng &amp; cầu dao ứng dụng:</strong> Các đội đặt cảnh báo thanh toán ở 50%, 80%, 100% ngân sách tháng, bật phát hiện bất thường tự động, đồng thời vẫn duy trì cầu dao mềm/cứng ngay trong backend (vì cảnh báo hoá đơn của nhà cung cấp cloud thường trễ vài giờ!).</li>
  <li><strong>Rà soát chi phí đơn vị hằng tháng:</strong> Công ty SaaS theo dõi biên lợi nhuận gộp theo từng phân khúc khách hàng. Tổng hoá đơn tăng là dấu hiệu tốt nếu doanh thu tăng nhanh hơn; nhưng <em>chi phí đơn vị</em> (<code>$/1k MAU</code>) nhảy vọt luôn báo hiệu một vết rò kiến trúc (hỏng header CDN, thiếu chỉ mục bắt nâng RDS quá cỡ, hoặc prompt AI phình ngữ cảnh).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] "Bạn thiết kế web học trực tuyến có 20.000 sinh viên, mỗi bạn xem 5 GB video/tháng (tổng 100 TB egress). Dòng nào chiếm phần lớn hoá đơn nếu lưu trên AWS S3, và bạn giảm bằng cách nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Phí băng thông ra (egress) áp đảo hoàn toàn. Dù kho video chỉ 500 GB (~$11,50/tháng trên S3), 100 TB egress trực tiếp từ S3 theo bậc thang giá AWS ($0,09/GB cho 10 TB đầu, $0,085/GB cho 40 TB tiếp, $0,07/GB cho 100 TB tiếp) đã khoảng <code>~$7.812/tháng</code>. Chuyển video công khai sang Cloudflare R2 ($0 egress) đứng sau Cloudflare CDN với header <code>Cache-Control</code> bất biến kéo hoá đơn phát video từ hàng nghìn USD xuống chỉ vài chục USD (tiền lưu trữ + lượt đọc Class B khi trượt cache).
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Sao không giữ nguyên S3 rồi chỉ gắn thêm CDN phía trước?" (Kỳ vọng: Tách rõ hai trường hợp. Với <strong>S3 + AWS CloudFront</strong>, chiều S3 &rarr; CloudFront là <code>$0/GB</code> nên không tốn phí origin-miss egress, <em>nhưng</em> CloudFront vẫn thu theo bậc thang vùng US/Europe — <code>$0,085</code> &rarr; <code>$0,080</code> &rarr; <code>$0,060/GB</code> sau 1 TB miễn phí — trên 100% lưu lượng trả về người xem bất kể trúng hay trượt cache, tức vẫn khoảng <code>~$7.000/tháng</code> (<code>~$6.965–$7.132/tháng</code> chưa tính phí request): chỉ giảm nhẹ so với <code>~$7.812/tháng</code> của S3 trần, khác hẳn <code>$0</code> egress của R2! Với <strong>S3 + Cloudflare CDN</strong>, băng thông người xem miễn phí và chỉ trả S3 cho 10%–15% trượt cache, nhưng proxy 100 TB video không lưu trên R2/Stream vướng điều khoản CDN chuẩn của Cloudflare, và chỉ một lỗi header <code>no-store</code> làm tốc độ đốt egress S3 theo ngày vọt 6,7 lần. R2 xoá hẳn egress gốc, dù vẫn cần kiểm tra yêu cầu tuân thủ vùng dữ liệu và tính năng đặc thù S3.)
    <br><em>Lỗi hay gặp:</em> Chỉ tính tiền lưu trữ 500 GB (~$12) mà quên béng dòng 100 TB băng thông ra, hoặc tưởng gắn CloudFront là miễn phí băng thông người xem.</li>

  <li><strong>[1–2 năm] "Đội bạn muốn thêm trợ lý AI vào một ứng dụng freemium có 50.000 người dùng miễn phí. Bạn thiết kế backend thế nào để hoá đơn LLM không thể làm công ty phá sản?"</strong>
    <br><em>Câu trả lời mẫu:</em> Kết hợp kiến trúc và chốt trong mã: (1) định tuyến model theo việc qua biến môi trường (việc phụ dùng model rẻ); (2) nén ngữ cảnh định kỳ kèm prompt caching khớp tiền tố chính xác để chi phí không nổ bậc hai <code>O(k&sup2;)</code> mà không liên tục làm hỏng KV-cache; (3) ép trần token/người/ngày (có mặc định an toàn trong code), rate limit câu hỏi/phút/ngày và <code>max_tokens</code> cứng; (4) dựng chốt tiền theo ngày 2 mức (mức mềm cắt việc nền, mức cứng cắt hết) và để mọi cron AI mặc định TẮT; (5) đo thử model trong vòng lặp tool thật để phát hiện token bọc ẩn hoặc <code>reasoning_tokens</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao sổ ghi chi phí trong CSDL nội bộ chưa đủ để yên tâm 100%?" (Kỳ vọng: Do khác biệt bộ đếm token, token bọc thêm ở cổng và token suy luận ẩn nên sổ nội bộ chỉ là ước lượng để cắt cầu dao tức thì — vẫn phải đặt hạn mức chi cứng ngay trên cổng nhà cung cấp và đối chiếu hoá đơn hằng tháng.)
    <br><em>Lỗi hay gặp:</em> Chỉ ẩn nút AI trên giao diện frontend hoặc nhân giá thử 1 lượt trên playground mà không có cầu dao ngắt theo ngày ở server.</li>

  <li><strong>[1–2 năm] "Một startup 3 người có 5.000 DAU dùng Node.js + PostgreSQL + Redis. Nên chạy trên 1–2 VPS + R2 hay dựng AWS ECS + RDS Multi-AZ + ElastiCache + NAT Gateway? Khi nào thì đổi ý?"</strong>
    <br><em>Câu trả lời mẫu:</em> Khởi đầu bằng 1–2 VPS + Cloudflare CDN + R2 + sao lưu tự động ra ngoài máy (và build ảnh Docker ngoài VPS). Ở 5.000 DAU, hoá đơn VPS chỉ vài chục USD so với hàng trăm USD trên AWS, đội nhỏ đi nhanh hơn hẳn vì không tốn công cấu hình VPC/NAT/IAM. Đổi sang Managed DB / Cloud khi: (a) chi phí downtime hoặc hợp đồng SLA đòi hỏi Multi-AZ failover tự động, (b) công kỹ sư tự trực nhân bản/backup lớn tới mức TCO của Managed rẻ hơn (như Bảng 4 Demo 1), hoặc (c) khách hàng doanh nghiệp yêu cầu vùng dữ liệu cloud cụ thể.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Khi chuyển sang managed, thành phần ĐẦU TIÊN bạn nên tách là gì?" (Kỳ vọng: PostgreSQL — vì CSDL có trạng thái mang rủi ro failover, backup PITR và vá lỗi cao nhất; còn app server không trạng thái và R2 rất dễ chạy ở bất cứ đâu.)
    <br><em>Lỗi hay gặp:</em> Trả lời cực đoan ("phải dùng AWS/K8s mới chuẩn scale" hoặc "cloud lúc nào cũng phí tiền") mà không gắn với TCO và giai đoạn của đội ngũ.</li>

  <li><strong>[3+ năm] "Hoá đơn cloud + AI tháng này nhảy vọt gấp 3 lần trong khi DAU chỉ tăng 15%. Bạn điều tra và sửa kiến trúc theo quy trình nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Đầu tiên mở bảng phân bổ chi phí theo thẻ dịch vụ/môi trường để khoanh đúng 1 trong 5 tầng đang vọt (Compute, Storage/Log, Egress/NAT hay LLM). Các nguyên nhân gốc hay gặp khi tải người dùng hầu như không đổi: hỏng header <code>Cache-Control</code> làm sập tỷ lệ trúng cache CDN; dịch vụ mới đẩy lưu lượng S3 hoặc DynamoDB từ private subnet qua NAT Gateway thay vì dùng <strong>Gateway VPC Endpoint</strong> miễn phí (lưu ý: AWS VPC Endpoint chỉ nối nội bộ tới dịch vụ AWS/PrivateLink — Gateway Endpoint miễn phí cho S3/DynamoDB, còn Interface Endpoint tính phí theo giờ + GB — và không định tuyến được API Internet ngoài; với API ngoài qua IPv6 có thể dùng <strong>Egress-Only Internet Gateway</strong> miễn phí); deploy quên tắt debug log làm phình chi phí nạp log; bão retry; hoặc tính năng/cron/agent AI mới không nén lịch sử hay thiếu chốt trần. Cắt chảy máu ngay lập tức (bật cầu dao / rollback / rate limit), sau đó sửa kiến trúc gốc và gắn cảnh báo theo chi phí đơn vị (<code>$/1k MAU</code>) để lần sau báo động trong vài giờ thay vì đợi 30 ngày nhận hoá đơn.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao nên đặt cảnh báo theo chi phí đơn vị thay vì chỉ đặt theo tổng tiền tháng?" (Kỳ vọng: Nếu lượng người dùng thật tăng gấp đôi, tổng tiền tăng là hợp lý và cảnh báo tổng dễ gây nhiễu; còn chi phí đơn vị tăng vọt phát hiện ngay vết rò ở bất kỳ quy mô nào.)
    <br><em>Lỗi hay gặp:</em> Vội đề xuất "mua gói Reserved Instance giảm giá" trước khi tìm ra lỗ hổng — cam kết 1 năm cho một kiến trúc đang rò rỉ chỉ khoá chặt sự lãng phí.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tìm điểm đảo chiều TCO cho chính mức giờ công của bạn:</strong> chép toàn bộ mã Demo 1 ở Mục 3 và lưu thành tệp <code>01-mo-hinh-chi-phi-3-phuong-an.mjs</code> (hoặc dùng trực tiếp <code>chay/sysd-1-3-chi-phi/01-mo-hinh-chi-phi-3-phuong-an.mjs</code> nếu đã tải repo). Chạy <code>node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code> với mặc định (<code>ENG_RATE_USD_HR=45</code>), rồi chạy lại ở góc nhìn sinh viên/solo với <code>ENG_RATE_USD_HR=0 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code>, và cuối cùng thử một ứng dụng nặng video + AI với <code>EGRESS_GB_PER_1K=300 LLM_TURNS_PER_MAU=10 node 01-mo-hinh-chi-phi-3-phuong-an.mjs</code>. Ghi lại tỷ lệ <code>B/A</code> và xem người thắng TCO thay đổi ra sao.</li>
    <li><strong>Kiểm chứng các hệ số nhân chi phí vòng lặp LLM và cơ chế KV-cache:</strong> chép và lưu Demo 2 ở Mục 4 thành <code>02-mo-phong-chi-phi-llm-va-chot.mjs</code> rồi chạy <code>node 02-mo-phong-chi-phi-llm-va-chot.mjs</code>. Đối chiếu vì sao Kịch bản #4 (giá lẻ rẻ hơn) lại đắt hơn <code>1,36&times;</code> Kịch bản #3 và vì sao nén định kỳ (<code>compactEvery: 3</code>) trúng cache nhiều hơn cửa sổ trượt 2 vòng; sau đó mở tệp sửa <code>turns</code> ở Kịch bản #1 từ <code>6</code> lên <code>12</code> để thấy tổng token đầu vào tăng bậc hai <code>O(k&sup2;)</code> bùng nổ thế nào.</li>
    <li><strong>Kích hoạt đủ cả 4 lớp chốt ngân sách trong SQLite:</strong> chép và lưu Demo 3 ở Mục 5 thành <code>03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> rồi chạy <code>node 03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> (nếu dùng Node 22.5–22.12, thêm cờ <code>--experimental-sqlite</code> ngay sau <code>node</code>). Sau đó chạy lại với <code>ENABLE_BG_AI=true SOFT_DAILY_USD_CAP=0.04 node 03-kiem-toan-chot-ngan-sach-sqlite.mjs</code> và xác nhận lượt #1 (<code>bg_digest</code>) đã chuyển từ <code>DENY</code> sang <code>ALLOW</code> trong khi việc nền phía sau vẫn bị mức mềm chặn gọn.</li>
    <li><strong>Lập bảng chi phí cho đề tài dự án cuối khoá của bạn (quy đổi đúng đơn vị từ Bài 1.1):</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> xuất ra tổng <code>GB</code> lưu trữ tích luỹ 5 năm và băng thông đỉnh theo <code>Mbps</code>, còn Demo 1 nhận đơn vị <strong>GB/tháng trên 1.000 MAU</strong>. Hãy chọn một mốc năm cụ thể (vd Năm 1 hoặc Năm 3) với số <code>MAU</code> dự kiến và quy đổi theo công thức: <code>STORAGE_GB_PER_1K = Tổng_GB_lưu_trữ / (MAU / 1000)</code> và <code>EGRESS_GB_PER_1K = Tổng_GB_ra_trong_tháng / (MAU / 1000)</code> (với <code>GB_API_tháng &approx; QPS_TB &times; payload_KB &times; 86.400 &times; 30 / 1024&sup2;</code>, cộng thêm dung lượng media tải trong tháng). Truyền các số đã quy đổi cùng <code>LLM_TURNS_PER_MAU</code> vào Demo 1 rồi ghi lại mục tiêu <code>$/1.000 MAU</code> và lựa chọn khởi đầu (Phương án A hay C) cho Design Doc của bạn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã lưu và chạy thật cả 3 script ra output khớp bài, thấy rõ cú đảo chiều TCO giữa <code>ENG_RATE_USD_HR=0</code> và <code>45</code>, bật được <code>ENABLE_BG_AI=true</code> ở Demo 3 để lượt #1 đổi sang <code>ALLOW</code>, và ghi ra con số ngân sách <code>$/1.000 MAU</code> đã quy đổi đúng đơn vị cho đề tài dự án cuối khoá.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost modelling (mô hình hoá chi phí)</span><span class="v">Biến giả định về lưu lượng, lưu trữ, băng thông ra và API thành bảng dự phóng USD hằng tháng qua nhiều bậc quy mô.</span></div>
  <div class="kv"><span class="k">Egress (băng thông ra)</span><span class="v">Dữ liệu đi ra khỏi nhà cung cấp cloud hoặc bucket lưu trữ tới Internet — miễn phí trên Cloudflare R2, tính theo GB trên AWS S3 và hầu hết máy ảo cloud.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership — TCO (tổng chi phí sở hữu)</span><span class="v">Hoá đơn hạ tầng cộng thêm chi phí ẩn của giờ công kỹ sư bỏ ra để vận hành, vá lỗi, sao lưu và trực sự cố.</span></div>
  <div class="kv"><span class="k">Unit economics (kinh tế đơn vị — $/1k MAU)</span><span class="v">Chi phí quy về mỗi 1.000 người dùng hoạt động (hoặc 1.000 giao dịch), tách rạch ròi phần cố định giảm theo quy mô với sàn chi phí biến đổi.</span></div>
  <div class="kv"><span class="k">Managed service (dịch vụ quản lý trọn gói)</span><span class="v">CSDL, cache hay nền tảng chạy ứng dụng do nhà cung cấp tự lo failover, sao lưu và vá lỗi đổi lấy mức giá cao hơn máy trần.</span></div>
  <div class="kv"><span class="k">Prompt caching (tái dùng KV-cache tiền tố)</span><span class="v">Cổng LLM lưu sẵn trạng thái tính toán của phần đầu prompt khớp chính xác (giảm ~75%–90% giá input phần trùng), khác hoàn toàn cache câu trả lời trong Redis.</span></div>
  <div class="kv"><span class="k">Reasoning tokens (token suy luận ẩn)</span><span class="v">Các token nháp nội bộ model suy luận sinh ra trước câu trả lời hiển thị — người dùng không thấy nhưng hoá đơn vẫn tính như output token.</span></div>
  <div class="kv"><span class="k">Soft cap / Hard cap (trần mềm / trần cứng)</span><span class="v">Cơ chế chốt tiền ngày hai mức: mức mềm tắt các job AI chạy nền còn mức cứng dừng toàn bộ lời gọi AI để bảo vệ ví.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi hoá đơn hệ thống thật gồm 5 tầng — tiền máy, lưu trữ/sao lưu, băng thông ra (egress), API ngoài/LLM và giờ công vận hành ẩn (TCO); tiền CPU/RAM trần hiếm khi là nguyên nhân làm vỡ ngân sách.</li>
  <li>Demo 1 cho thấy quy luật kinh tế đơn vị từ 1k tới 1M MAU: chi phí cố định hưởng lợi thế quy mô, còn egress S3 theo bậc + NAT + 1 model LLM đắt tạo sàn biến đổi khiến Phương án B (Cloud + S3 + 1 LLM) đắt gấp 3,6&times;–7,9&times; Phương án A (VPS + R2 + định tuyến).</li>
  <li>Khi tính thêm giờ công kỹ sư công ty ($45/giờ), tổng TCO đảo chiều nghiêng về Managed Cloud + R2 ngay từ mốc 10k–100k MAU, trong khi sinh viên và sản phẩm solo vẫn tiết kiệm áp đảo với một VPS + R2 (như <code>cuongthai.com</code>).</li>
  <li>Chi phí LLM tăng bậc hai <code>O(k&sup2;)</code> trong vòng lặp agent và ẩn thêm tiền ở <code>reasoning_tokens</code>, token bọc của cổng và model phớt lờ <code>max_tokens</code> — Demo 2 chứng minh model giá lẻ rẻ hơn 40% vẫn có thể đắt hơn 1,36&times;–2,10&times;, còn định tuyến theo việc + nén định kỳ + prompt caching khớp tiền tố giảm chi phí tới 13,9&times;.</li>
  <li>Bảo vệ ví bằng mã (Demo 3): mặc định TẮT việc AI chạy nền, định tuyến model theo việc qua biến môi trường, ép trần token/người/ngày và trần tiền ngày 2 mức (mềm/cứng) nguyên tử (kèm <code>busy_timeout</code> và quy trình giữ chỗ/quyết toán 2 pha ngoài lệnh gọi HTTP), dùng chốt allowlist cho bucket ngoài production, và luôn đối chiếu sổ ước lượng với hoá đơn thật.</li>
  <li>Bước kế tiếp: ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>, bạn sẽ nối bài toán chi phí với độ tin cậy — tính SLO, ngân sách lỗi (99,9% = 43,2 phút/tháng) và cái giá hạ tầng thật sự của mỗi "số 9" tăng thêm.</li>
</ul>

<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Nguồn tra cứu chính thức về kiến trúc lưu trữ đối tượng không tính phí egress, bảng giá thao tác Class A/B, hạn mức miễn phí và cache CDN.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Thiết kế hệ thống bền vững &amp; tiết kiệm tài nguyên</span><span class="lc-sub">Chuỗi bài kỹ thuật sâu về chống bão retry, chống khuếch đại quá tải và kiểm soát tài nguyên đám mây ở quy mô production.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Hoạch định năng lực &amp; Chi phí vận hành thủ công (Toil)</span><span class="lc-sub">Hướng dẫn SRE chính thức về dự phóng hạ tầng, đo lường công vận hành thủ công (toil — tầng chi phí ẩn TCO) và cân bằng độ tin cậy với ngân sách.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Đánh đổi kiến trúc khi mở rộng</span><span class="lc-sub">Tài liệu mã nguồn mở tổng hợp cách CDN, cache và phân tầng lưu trữ thay đổi đồng thời cả độ trễ lẫn kinh tế hạ tầng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js — node:sqlite (DatabaseSync)</span><span class="lc-sub">Tài liệu chuẩn cho mô-đun SQLite tích hợp sẵn dùng trong Demo 3 để dựng sổ ước lượng chi phí và khoá ghi nguyên tử BEGIN IMMEDIATE.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — SLOs, error budgets and designing for failure|||1.4 — SLO, ngân sách lỗi và thiết kế cho hỏng hóc",
      slug: "sysd-1-4-slo-budget",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính ngân sách lỗi (99,9% = 43,2 phút/tháng), tốc độ đốt (burn rate), nhân xác suất phụ thuộc nối tiếp/song song/shared fate, cầu dao ngắt mạch, vách ngăn bulkhead, suy giảm theo tầng và bàn giao sang ứng phó sự cố.",
      content: `
${G01_4}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Reliability, Error Budgets &amp; Failure Architecture</span>
<h2>SLOs, error budgets, and designing for failure: why 100% is the wrong target and how systems stay standing when dependencies die</h2>
<p class="lead">Every server reboots, every third-party API times out, and every team eventually ships a broken container. A reliable system is not one that magically never breaks — it is one that budgets how much failure is acceptable, refuses to let one broken dependency take down everything else, and degrades cleanly instead of collapsing into a retry storm. In this lesson you will master the math of "nines" and burn rates, compute serial vs parallel availability <em>with</em> hidden shared fate, simulate retry storms vs circuit breakers, build a working bulkhead and error-budget ledger in <code>node:sqlite</code>, and connect system design directly to incident response.</p>

<p>Imagine running a busy hospital emergency department — or building a modern ocean ship. No naval architect designs a hull assuming it will <em>never</em> hit a rock. Instead, they divide the hull into watertight <strong>bulkheads</strong> so a puncture in one compartment cannot sink the whole ship, install <strong>circuit breakers</strong> so a short circuit in the kitchen does not cut power to navigation, keep a <strong>backup generator</strong> ready, and have a clear rule: if power drops, shut off cabin air-conditioning first so the engine and radar stay alive. Good system design applies the exact same mindset to software: <strong>assume every component will fail, measure how fast you are burning your allowed downtime, and decide in advance what survives first.</strong></p>

<div class="callout ok"><p><strong>Where we are in Chapter 1:</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> you turned DAU into QPS and 5-year storage; in <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a> you used Little's Law to find your first bottleneck; in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a> you priced compute, egress, and LLM loops per 1,000 users. This final theory lesson of Chapter 1 connects <strong>reliability (SLOs)</strong> to <strong>cost and architecture</strong> — right before you apply all four lessons together in <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>.</p></div>

<h3>1. The math of "nines", burn rates, and error budget policy</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API &amp; System Design — 8.5 Availability in the contract (1/2)</a>: you already learned the core trio <strong>SLI</strong> (what you measure), <strong>SLO</strong> (the target over a window), and <strong>SLA</strong> (the business contract with penalties), saw the basic 30-day table (<code>99.9%</code> = <code>43.2 minutes</code>, <code>99.99%</code> = <code>4.3 minutes</code>), measured an external synthetic probe, and built <code>limitInflight(8)</code> load shedding returning <code>503 + Retry-After</code>. Here we go far deeper at the <strong>system-architecture level</strong>: the infrastructure cost cliff of each extra nine, error budget policies that govern releases, multi-window, multi-burn-rate alerting, and hidden correlated failures.</p></div>

<p>Google's <em>Site Reliability Engineering</em> book (2016) states a principle that surprises nearly every junior engineer: <strong>100% reliability is almost always the wrong target.</strong> Why? Two hard reasons. First, your users sit behind Wi-Fi, 4G, home routers, and phone batteries that are nowhere near 99.999% reliable — spending ten times more money to move your API from <code>99.95%</code> to <code>99.999%</code> is invisible to a student on a flaky campus Wi-Fi network. Second, every extra "nine" cuts your error budget by <strong>10&times;</strong> while multiplying architecture complexity, hardware cost (which you modelled in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>), and release friction.</p>

<p>Even more importantly, an SLO without an <strong>Error Budget Policy</strong> is just a vanity number on a wiki page. The error budget (<code>100% - SLO</code>) is the shared currency between <strong>Product</strong> (who wants to ship features fast) and <strong>Engineering / SRE</strong> (who wants to keep production stable). As long as budget remains, the team is <em>encouraged</em> to ship, run experiments, and deploy. The moment incidents burn the budget to zero, the policy — agreed by both sides <em>before</em> any outage happened — automatically shifts priorities:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Budget &gt; 50%</span><span class="lz-t">Normal Velocity</span><span class="lz-d">Ship features freely, run planned migrations, and deploy on normal cadence. Reliability is well inside target.</span></div>
  <div class="lz-step"><span class="lz-k">Budget 20%–50%</span><span class="lz-t">Caution &amp; Canary</span><span class="lz-d">Require stricter code review, smaller canary rollouts, and mandatory rollback verification before merging risky changes.</span></div>
  <div class="lz-step"><span class="lz-k">Budget 1%–20%</span><span class="lz-t">High Risk Gate</span><span class="lz-d">Defer non-urgent infra changes and large refactors; prioritize fixing the top error contributor burning the budget.</span></div>
  <div class="lz-step"><span class="lz-k">Budget &le; 0%</span><span class="lz-t">Feature Freeze</span><span class="lz-d">Stop shipping new product features. Only P0 security patches, bug fixes, and reliability work (tests, smoke gates, circuit breakers) may deploy until rolling budget recovers.</span></div>
</div>

<p>Waiting until day 30 to notice that you blew your error budget is useless. On the other hand, paging someone at 3 AM every time a single 30-second probe fails causes alert fatigue. The industry-standard solution (from Google's <em>SRE Workbook</em>, Chapter 5) is <strong>Multi-Window, Multi-Burn-Rate Alerting</strong>. The core formula is simple:</p>
<p><code>burn_rate = observed_error_rate / (1 - SLO)</code></p>
<p>Notice why the standard uses <em>both</em> multiple burn-rate tiers <em>and</em> paired windows. Checking four tiers (<code>14.4&times;</code>, <code>6&times;</code>, <code>3&times;</code>, <code>1&times;</code>) on a single window each is only <em>Multi-Burn-Rate</em>: if you evaluate only a single <code>1h</code> window, a 5-minute 100% outage produces a 1-hour average error rate of <code>5 / 60 = 8.33%</code> (a burn rate of <code>83.3&times; &gt; 14.4&times;</code> for a <code>99.9%</code> SLO), which will keep firing a SEV1 page for <strong>55 more minutes</strong> <em>after</em> the system has already recovered! To make alerts stop within minutes once errors disappear, Google SRE combines each long window with a short window (typically <code>short = 1/12 long</code>) using <code>AND</code> — the alert fires only when <strong>both</strong> windows simultaneously exceed the burn-rate threshold:</p>
<ul>
  <li><strong>14.4&times; burn rate on <code>1h AND 5m</code></strong> (1.44% error rate for a <code>99.9%</code> SLO): empties a 30-day tank in <code>720 / 14.4 = 50 hours</code> (~2.1 days) and burns <code>2%</code> of the month in 1 hour &rarr; <strong>page immediately (SEV1/SEV2)</strong>; auto-clears within ~5 minutes of recovery.</li>
  <li><strong>6&times; burn rate on <code>6h AND 30m</code></strong> (0.60% error rate): empties the tank in <code>30 / 6 = 5 days</code> and burns <code>5%</code> of the month in 6 hours &rarr; <strong>page on-call (SEV2)</strong>.</li>
  <li><strong>3&times; burn rate on <code>24h AND 2h</code></strong> (0.30% error rate): empties the tank in <code>10 days</code> and burns <code>10%</code> of the month in 24 hours &rarr; <strong>urgent ticket</strong> (handle same day).</li>
  <li><strong>1&times; burn rate on <code>72h AND 6h</code></strong> (0.10% error rate): right on the 30-day limit, burning <code>10%</code> over 3 days &rarr; <strong>normal ticket</strong> for the next sprint.</li>
</ul>
<p>(You can dive into configuring real Prometheus burn-rate alert rules in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring — 9.3 SLOs, error budgets, and burn rates</a>.)</p>

<div class="note-ct"><p><strong>Real numbers from cuongthai.com's production outages:</strong> on <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl base while the Prisma engine expected glibc) passed build, push, and container swap — and then entered an infinite crash loop, leaving the API returning <strong>502 for roughly 7 minutes</strong>. Plug <code>7 minutes</code> into your SLO math: against a realistic <code>99.9%</code> target (<code>43.2 min/30 days</code>), that single mistake burned <strong>16.2% of the entire month's budget</strong> — survivable, leaving room for recovery and immediately motivating a pre-push container startup check. Against an unrealistic <code>99.99%</code> target (<code>4.32 min/30 days</code>), that single 7-minute deploy burned <strong>162% of the month's budget</strong> in one shot! Earlier, on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, racing push-to-deploy jobs caused 500 schema mismatches and competing backend container recreations that killed processes with <code>Exited (137)</code> (<code>SIGKILL</code>) and left orphaned containers behind — fixed not by buying bigger servers, but by removing deploy-on-push and enforcing one sequential manual deploy script.</p></div>

<p><strong>Important bridge — time-based vs. request-based error budgets:</strong> translating <code>99.9%</code> into <code>43.2 minutes/30 days</code> (and treating 7 minutes as <code>16.2%</code>) is a <em>time-based</em> conversion that matches request-based accounting only when traffic is evenly spread across every hour. With a <strong>request-based SLI</strong> (<code>good_requests / valid_requests</code>), a <code>99.9%</code> SLO budgets at most <code>0.1%</code> of total monthly requests — so timing changes everything. On LabFlow, a 7-minute outage right at <strong>07:00 AM</strong> when students rush to book lab slots burns <em>dozens of times more</em> error budget than the exact same 7-minute outage at <strong>03:00 AM</strong> when traffic is nearly zero.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring "server ping uptime" instead of request-based SLI, or copying "99.99%" from a slide deck.</strong> During the 18/08/2026 incident on cuongthai.com, the VPS itself was 100% online, SSH worked, and nginx answered — yet real users hit 502 on API routes for ~7 minutes. Always define your SLI from the user's perspective (<code>good_requests / valid_requests</code>, where "good" means non-5xx <em>and</em> faster than your latency threshold). And never write <code>99.99%</code> in a design doc unless you also budget for Multi-AZ failover, automated canary rollbacks, and 24/7 on-call rotation.</p></div>

<h3>2. Dependency math: serial multiplication, parallel redundancy, and the hidden trap of Shared Fate</h3>

<p>In <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">Lesson 8.5 of API Design</a>, you saw a single serial product of four components. Now let us turn that into a complete architectural tool — because real systems combine <strong>serial paths</strong>, <strong>parallel redundancy</strong>, and a hidden killer that textbooks often skip: <strong>Correlated Failure (Shared Fate)</strong>.</p>

<p>Use an everyday analogy. String 6 cheap holiday light bulbs in <strong>series</strong>: if <em>any single bulb</em> burns out, the entire string goes dark. Put 2 generators in <strong>parallel</strong>: the room stays lit as long as at least one works. Now here is the trap: what if both "backup" generators plug into the <strong>same corridor breaker</strong>, or both draw fuel from the <strong>same contaminated tank</strong>? On paper they look parallel; in reality they share one single point of failure — <strong>Shared Fate</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Topology</th>
      <th>Formula</th>
      <th>Quick Example (99.9% components)</th>
      <th>System Design Meaning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Serial (Hard Sync Dependency)</strong></td>
      <td><code>A_total = A_1 &times; A_2 &times; &hellip; &times; A_n</code></td>
      <td>5 serial deps at 99.9% &rarr; <code>0.999^5 = 99.501%</code> (<code>3.6 hrs/mo</code> down)</td>
      <td>Every synchronous RPC/HTTP call on the hot path lowers your ceiling. You can <em>never</em> be more reliable than your weakest hard dependency.</td>
    </tr>
    <tr>
      <td><strong>Ideal Parallel (Independent)</strong></td>
      <td><code>A_par = 1 - (1 - A)^k</code></td>
      <td>2 truly independent 99.9% nodes &rarr; <code>1 - 0.001^2 = 99.9999%</code> (<code>2.6 sec/mo</code>)</td>
      <td>Works <em>only</em> for independent random faults (a single disk dying, one process crashing). Almost never achieved in pure form.</td>
    </tr>
    <tr>
      <td><strong>Real Parallel (With Shared Fate)</strong></td>
      <td><code>A_real = A_shared &times; (1 - (1 - A_indep)^k)</code></td>
      <td>Shared deploy/VPS <code>99.95%</code> &times; 2 independent procs &rarr; capped at <strong>&le; 99.95%</strong></td>
      <td>Two containers on the <strong>same VPS</strong> (shared OS/disk), or two regions receiving the <strong>same bad migration</strong> simultaneously, still fail together!</td>
    </tr>
  </tbody>
</table>

<p>To raise reliability <em>without</em> spending a fortune on Multi-Region clusters, senior engineers first <strong>cut unnecessary hard dependencies off the critical path</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Critical Path (Hard Sync — Keep as Short as Possible)</div><div class="lz-nsub">Only what is strictly required to answer the user truthfully right now: Edge &rarr; App &rarr; Primary DB (e.g., booking a lab slot in LabFlow).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Soft Sync Dependencies (Make Fail-Open or Fallback)</div><div class="lz-nsub">Redis cache, recommendation widgets, or feature flags: if Redis dies, fall back to PostgreSQL (slower, still 200 OK) rather than crashing the endpoint with 500.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Async Side Effects (Push to Outbox / Queue)</div><div class="lz-nsub">Confirmation emails, PDF receipts, analytics events, and Slack/push alerts leave the HTTP request path completely — if the email provider is down for 2 hours, booking SLO stays 100%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Shared Fate Audit (Kill Hidden Common Causes)</div><div class="lz-nsub">Separate failure domains: don't put primary + replica on the same VPS disk; don't deploy bad images to 100% of nodes at once (use smoke-tests + canary); don't put 2 LLM fallbacks behind the same broken API key.</div></div></div>
</div>

<h4>Demo 1 — Run the real SLO, Burn Rate &amp; Shared-Fate Dependency Calculator</h4>
<p>Run <code>chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code> on Node 22+ (zero npm packages). It computes the 30-day/365-day budget table against cuongthai.com's 7-minute 502 benchmark, prints the multi-window burn rate table, and evaluates 4 architectures for <strong>LabFlow AI</strong> — proving mathematically how <strong>Shared Fate</strong> breaks naive parallel math and how cutting soft dependencies cuts expected downtime by <strong>6.5&times;</strong> on the exact same single VPS:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</span>
<span class="tok-comment">// Models SLO budgets, Multi-Window Burn Rates, and Serial vs Parallel vs Shared-Fate dependency graphs.</span>
<span class="tok-comment">// Runs on Node 22+ with zero external packages. Override assumptions via env vars:</span>
<span class="tok-comment">//   SLO_TARGET=99.95 INCIDENT_MIN=7 SHARED_DEPLOY_AVAIL=0.9998 LLM_PROVIDERS=3 node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</span>

const DAYS_30_MIN = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes</span>
const DAYS_365_MIN = 365 * 24 * 60; <span class="tok-comment">// 525,600 minutes</span>

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const INCIDENT_MIN = Number(process.env.INCIDENT_MIN ?? 7); <span class="tok-comment">// 7-min 502 benchmark (cuongthai.com 18/08/2026)</span>
const SHARED_DEPLOY_AVAIL = Number(process.env.SHARED_DEPLOY_AVAIL ?? 0.9995);
const VPS_HOST_AVAIL = Number(process.env.VPS_HOST_AVAIL ?? 0.9995);
const LLM_PROVIDERS = Math.max(1, Math.min(4, Number(process.env.LLM_PROVIDERS ?? 2)));

function fmtMin(m) {
  if (m &gt;= 60) return &#96;&#36;{m.toFixed(1)} phut (&#36;{(m / 60).toFixed(2)} gio)&#96;;
  if (m &gt;= 1) return &#96;&#36;{m.toFixed(2)} phut&#96;;
  return &#96;&#36;{(m * 60).toFixed(1)} giay&#96;;
}

<span class="tok-comment">// Real parallel availability accounting for correlated failures (Shared Fate):</span>
function parallelWithSharedFate(aShared, aIndep, k) {
  return aShared * (1 - Math.pow(1 - aIndep, k));
}

<span class="tok-comment">// Scenario 1: Naive 6-component synchronous chain on 1 VPS</span>
const A_edge = 0.9999, A_appProc = 0.9998, A_pgSingle = 0.9995, A_pgMultiAz = 0.9998;
const A_redis = 0.9990, A_llmOne = 0.9950, A_email = 0.9980;
const s1_appOnVps = VPS_HOST_AVAIL * SHARED_DEPLOY_AVAIL * A_appProc;
const s1_total = A_edge * s1_appOnVps * A_pgSingle * A_redis * A_llmOne * A_email;

<span class="tok-comment">// Scenario 2: Keep 1 VPS, cut soft deps (Email -&gt; Queue, Redis -&gt; Fail-Open, split AI) + smoke-test</span>
const A_deploySafe = Math.max(SHARED_DEPLOY_AVAIL, 0.9998);
const s2_appOnVps = VPS_HOST_AVAIL * A_deploySafe * A_appProc;
const s2_bookingPath = A_edge * s2_appOnVps * A_pgSingle;

<span class="tok-comment">// Scenario 3a (paper illusion) vs 3b (real 2 containers on SAME VPS) — same end-to-end path (Edge x App x PG)</span>
const s3_naive2Apps = 1 - Math.pow(1 - s2_appOnVps, 2);
const s3_bookingNaive2Apps = A_edge * s3_naive2Apps * A_pgSingle;
const s3_real2AppsSameVps = parallelWithSharedFate(VPS_HOST_AVAIL * A_deploySafe, A_appProc, 2);
const s3_bookingReal2Apps = A_edge * s3_real2AppsSameVps * A_pgSingle;

<span class="tok-comment">// Scenario 3c: AI path on 1 VPS with k-gateway failover chain</span>
const s3_aiPath = A_edge * s2_appOnVps * parallelWithSharedFate(0.9998, A_llmOne, LLM_PROVIDERS);

<span class="tok-comment">// Scenario 4: True Multi-AZ (2 AZs + Canary deploy + Managed PostgreSQL Multi-AZ)</span>
const s4_appMultiAz = parallelWithSharedFate(0.9999, VPS_HOST_AVAIL * A_appProc, 2);
const s4_bookingPath = A_edge * s4_appMultiAz * A_pgMultiAz;</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation, your machine will print the exact same numbers with default env vars):</p>

<div class="out">=== PHAN A: BANG NGAN SACH LOI (30 NGAY = 43.200 PHUT) &amp; QUY DOI SU CO ===
Moc su co tham chieu: 7 phut/vu (nhu vu nham Dockerfile 502 ~7 phut tren cuongthai.com)

SLO (%)   | Loi / 30 ngay          | Loi / 365 ngay         |   So vu 7p | Kien truc toi thieu tuong ung
--------------------------------------------------------------------------------------------------------------------
99.0%     | 432.0 phut (7.20 gio)  | 5256.0 phut (87.60 gio) |      61.71 | 1 VPS, deploy tay, khong smoke-test
99.5%     | 216.0 phut (3.60 gio)  | 2628.0 phut (43.80 gio) |      30.86 | 1 VPS + backup + giam sat co ban
99.9%     | 43.20 phut             | 525.6 phut (8.76 gio)  |       6.17 | 1 VPS ky luat (build ngoai + smoke-test + rollback) / 2 app
99.95%    | 21.60 phut             | 262.8 phut (4.38 gio)  |       3.09 | 2+ app sau LB + Managed DB Multi-AZ + canary deploy
99.99%    | 4.32 phut              | 52.56 phut             |       0.62 | Multi-AZ tu dong failover + khong diem hong don + on-call 24/7
99.999%   | 25.9 giay              | 5.26 phut              |       0.06 | Active-Active Multi-Region / Cell-based (chi phi rat cao)

=== PHAN B: MULTI-WINDOW, MULTI-BURN-RATE ALERTING CHO SLO 99.9% ===
Ngan sach 30 ngay = 43.20 phut (ti le loi cho phep trung binh = 0.1000%)
Canh bao chi bat khi CA HAI cua so dai VA ngan (short = 1/12 long) cung vuot nguong (AND).

Cap cua so (AND)   | Long / Short | Burn Rate | Ti le loi | % NS dot |    Can sau | Hanh dong
----------------------------------------------------------------------------------------------------------------------
Nhanh (1h + 5m)    | 1h &amp; 5m      |     14.4x |    1.440% |     2.0% |   2.1 ngay | PAGE NGAY (goi truc ca, SEV1/SEV2)
Trung (6h + 30m)   | 6h &amp; 30m     |      6.0x |    0.600% |     5.0% |   5.0 ngay | PAGE NGAY (su co dai dang, SEV2)
Ngay  (24h + 2h)   | 24h &amp; 2h     |      3.0x |    0.300% |    10.0% |  10.0 ngay | TICKET GAP (xu ly trong ngay)
Cham  (72h + 6h)   | 72h &amp; 6h     |      1.0x |    0.100% |    10.0% |  30.0 ngay | TICKET (uu tien sprint toi)

=== PHAN C: DO THI PHU THUOC — NOI TIEP vs SONG SONG vs SHARED FATE (LABFLOW AI) ===
Gia dinh do san sang tung thanh phan doc lap (tham chieu):
  Cloudflare Edge = 99.99% | 1 VPS Host (OS/dia/RAM) = 99.95% | App process = 99.98%
  Shared Bad Deploy = 99.95% | PostgreSQL engine don = 99.95% | PostgreSQL Multi-AZ = 99.98%
  Redis don = 99.90% | 1 Cong AI LLM = 99.50% | Cong Email = 99.80%

Kich ban kien truc (do san sang dau-cuoi)               |   San sang | Hong / 30 ngay       | Dat 99.9%?
--------------------------------------------------------------------------------------------------------
1. Chuoi dong bo ngay tho (6 thanh phan noi tiep)       |   99.0233% | 422.0 phut (7.03 gio) | TRUOT
   -&gt; Email + Redis + AI nam cung duong nong dat phong
2. Cat phu thuoc (1 VPS, 1 App): Dat phong (Tier 0)     |   99.8501% | 64.8 phut (1.08 gio) | TRUOT
   -&gt; Email -&gt; Queue, Redis -&gt; Fail-Open, AI tach rieng ($0 may them)
3a. Ao tuong: 2 App bo Shared Fate (Edge x App x PG)    |   99.9399% | 25.95 phut           | DAT
   -&gt; CHI TREN GIAY: tinh 2 App doc lap 100% tren cung duong dau-cuoi
3b. Thuc te: 2 App CUNG 1 VPS (Edge x App x PG)         |   99.8701% | 56.14 phut           | TRUOT
   -&gt; Shared Fate (1 VPS + bad deploy) + 1 PG don chan tran -&gt; van TRUOT
3c. Cat phu thuoc (1 VPS): Duong AI (2 cong du phong)   |   99.8776% | 52.90 phut           | TRUOT
   -&gt; Failover 2 cong doc lap (co shared gateway bug 99.98%)
4. Multi-AZ thuc su (2 AZ + Canary + PG Multi-AZ)       |   99.9600% | 17.30 phut           | DAT
   -&gt; Vuot SLO 99.9% thoai mai — doi lai tang chi phi ha tang

Ket luan: Chi bang viec CAT phu thuoc mem (Kich ban 1 -&gt; 2) tren CUNG 1 VPS,
thoi gian hong du kien giam 6.5x (tiet kiem 357.2 phut/thang) ma chua can mua them may!</div>

<p>Look closely at two huge architectural revelations in that output (where every row is measured apples-to-apples end-to-end):</p>
<ol>
  <li><strong>Cutting soft dependencies beats throwing hardware at a bad graph — and Shared Fate flips PASS into FAIL:</strong> moving from Scenario 1 to Scenario 2 cuts expected downtime <strong>6.5&times;</strong> (<code>422.0 min &rarr; 64.8 min/month</code>) for <strong>$0 extra infrastructure</strong>. Now compare Scenario 3a vs 3b on the exact same end-to-end path (<code>Edge &times; App &times; PG</code>): on paper, treating 2 App containers as 100% independent tricks you into believing you hit <code>99.9399%</code> (<code>25.95 min</code>, <strong>PASS</strong>), yet in reality running 2 containers on the <em>same</em> VPS still shares the VPS host, bad deploys, and a single PostgreSQL primary — barely moving downtime from <code>64.8</code> to <code>56.14 min</code> (<code>99.8701%</code>, <strong>FAIL</strong>)!</li>
  <li><strong>Single-VPS honesty vs Multi-AZ cost:</strong> even after cutting every soft dependency on a single VPS (Scenario 2: <code>99.8501%</code> = <code>64.8 min</code>; Scenario 3b with 2 containers: <code>99.8701%</code> = <code>56.14 min</code>), if your single VPS host and single PostgreSQL engine each have a <code>99.95%</code> assumption, you hit a mathematical ceiling slightly below <code>99.9%</code>. Crossing reliably into <code>99.95%+</code> (Scenario 4: <code>17.30 min</code>) requires <strong>true failure-domain separation</strong> (2 Availability Zones + Canary deploy + Managed Multi-AZ DB) — which immediately explains why Option C cost more in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>. Reliability is never free; you choose the exact spot on the cost-vs-nines curve!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — quoting <code>1 - (1 - A)^2</code> in a design review without checking Shared Fate.</strong> Running two Express containers behind nginx on the same 6 GB VPS does <em>not</em> protect you from <code>no space left on device</code> (like cuongthai.com's 18/08/2026 disk drop to 1.8 GB), a kernel panic, an expired TLS certificate, or a broken database migration that locks the <code>bookings</code> table. Always list the <strong>shared failure domains</strong> right beside your redundancy formula.</p></div>

<h3>3. Designing for failure: the five architectural defenses</h3>

<p>Once your dependency graph is as short as possible, the remaining calls <em>will</em> still slow down or fail. Without explicit failure architecture, one slow downstream service triggers a <strong>cascading failure</strong>: threads/connections pile up (Little's Law from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>), callers retry aggressively, load multiplies 9&times;–27&times;, and the entire platform collapses — even <em>after</em> the original bug is fixed! Stack these five defenses in order:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Defense 1 · Bounded Timeouts &amp; Deadlines</span><span class="lz-v">Every outbound call has an explicit timeout (e.g., <code>AbortSignal.timeout(2000)</code>) and propagates remaining deadline downstream. Remember cuongthai.com's real rule: <strong>Cloudflare cuts requests exceeding ~100–125 s with error 524</strong> — waiting forever in Express is never an option.</span></div>
  <div class="lz-layer"><span class="lz-k">Defense 2 · Retry Budget + Full Jitter</span><span class="lz-v">Never let every tier retry 2&times; blindly (1 original + 2 retries = 3 attempts per tier; across 3 synchronous tiers that multiplies into <code>(1 + 2)^3 = 3^3 = 27&times;</code> traffic amplification — and 3 retries per tier explodes to <code>4^3 = 64&times;</code>!). Retry <strong>only at one layer</strong>, only for idempotent/safe calls, with exponential backoff + <strong>Full Jitter</strong> (see <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), capped by a <strong>Retry Budget</strong> (e.g., retries &le; 10% of total requests).</span></div>
  <div class="lz-layer"><span class="lz-k">Defense 3 · Circuit Breaker</span><span class="lz-v">Stop hammering a dead or auth-broken dependency. Trip <code>OPEN</code> fast, route straight to fallback or fast error, and send a single <code>HALF_OPEN</code> probe after cooldown to test recovery.</span></div>
  <div class="lz-layer"><span class="lz-k">Defense 4 · Bulkhead Isolation</span><span class="lz-v">Partition concurrency limits, DB pools, and worker queues by criticality tier so a hung AI/export feature can never starve core login or booking traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">Defense 5 · Fail-Open vs Fail-Closed &amp; Tiered Shedding</span><span class="lz-v">Pre-decide per component whether failure bypasses safely (<strong>Fail-Open</strong>: cache, recommendations) or blocks strictly (<strong>Fail-Closed</strong>: auth, payments, seat booking), plus dynamic kill switches for Tier 2 features.</span></div>
</div>

<p>Zoom in on the <strong>Circuit Breaker state machine</strong> — one of the highest-leverage patterns in all of system design:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. CLOSED</span><span class="lz-t">Normal Traffic Flows</span><span class="lz-d">Requests call the upstream dependency while tracking rolling error rate or consecutive infrastructure failures (5xx, timeouts, upstream 401/403 — never client 400/404!).</span></div>
  <div class="lz-step"><span class="lz-k">2. OPEN</span><span class="lz-t">Fail Fast / Failover</span><span class="lz-d">Threshold exceeded &rarr; breaker trips OPEN for a cooldown window (e.g., 10 s–10 min). Zero traffic hits the sick upstream; requests immediately route to Secondary Provider or fallback.</span></div>
  <div class="lz-step"><span class="lz-k">3. HALF-OPEN</span><span class="lz-t">Single Canary Probe</span><span class="lz-d">Cooldown expires &rarr; allow just 1 (or a tiny sample of) probe request(s) through. Success &rarr; back to <code>CLOSED</code>; failure &rarr; immediately snap back to <code>OPEN</code> for another cooldown.</span></div>
</div>

<div class="note-ct"><p><strong>Real circuit breaker &amp; failover chain running on cuongthai.com:</strong> all LLM calls route through a single gateway with an automatic <strong>3-gateway failover chain (Gateway 1 &rarr; Gateway 2 &rarr; Gateway 3)</strong> inside the same request so learners never see an error when one upstream stalls. When a gateway returns an authentication error (<code>401/403</code>), a circuit breaker puts that gateway to sleep for <strong>10 minutes</strong> and sends a lightweight probe every <strong>30 seconds</strong>; the moment the gateway answers cleanly again, traffic automatically shifts back. Notice also another hard-earned real lesson from cuongthai.com: an error <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a "broken model" before logs revealed it was caused by <strong>load overlap</strong> from another concurrent benchmark — always check overlapping traffic before blaming a dependency!</p></div>

<p>And before you write a single fallback, lock down the <strong>Fail-Open vs Fail-Closed</strong> rule for every dependency in your system:</p>

<table>
  <thead>
    <tr>
      <th>Component / Dependency</th>
      <th>Failure Mode</th>
      <th>Why?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Redis response cache</strong> (lab catalog)</td>
      <td><strong>Fail-Open</strong> (bypass to PostgreSQL)</td>
      <td>Slightly higher DB latency is far better than blocking all readers (guard DB with rate/concurrency limits).</td>
    </tr>
    <tr>
      <td><strong>AI helper / Similar-course recommendations</strong></td>
      <td><strong>Fail-Open / Degrade</strong> (hide widget or static FAQ)</td>
      <td>Non-critical Tier 2 feature; users can still read lessons and book labs normally.</td>
    </tr>
    <tr>
      <td><strong>Authentication / RBAC / Permission check</strong></td>
      <td><strong>Fail-Closed</strong> (reject with <code>503</code>)</td>
      <td>Failing open hands attackers admin access the moment your auth store hiccups!</td>
    </tr>
    <tr>
      <td><strong>Payment ledger &amp; Lab/Ticket booking lock</strong></td>
      <td><strong>Fail-Closed</strong> (reject with <code>503</code>, keep idempotency)</td>
      <td>Guessing "sure, go ahead" causes double-booking or lost money (covered deeply in <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Distributed rate limiter</strong> (Redis down)</td>
      <td><strong>Depends on route</strong> (Fail-Open for public reads; local in-memory fallback / Fail-Closed for login OTP)</td>
      <td>Public pages stay usable; sensitive brute-force targets fall back to a local per-node limiter (see <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Lesson 5.3</a>).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 — Simulate a Retry Storm vs Retry Budget + Circuit Breaker + Failover Chain</h4>
<p>Run <code>chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code> (Node 22+, deterministic fixed-seed PRNG). Over 60 seconds at <code>100 req/s</code> (6,000 user requests), Primary Provider dies completely for 15 seconds (<code>t=15s..30s</code>) and recovers at <code>t=30s</code> with a recovery capacity ceiling of <code>180 req/s</code>. Compare Scenario A (naive 2-hop retries: 1 original + 2 retries at Edge &times; 1 original + 2 retries at Service A = <code>9&times;</code> amplification) against Scenario B (10% Retry Budget + Circuit Breaker + Secondary Provider + Static Fallback):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs (core excerpt)</span>
<span class="tok-comment">// Scenario A: 2 layers each retry RETRY_PER_HOP times -&gt; (1 + R)^2 = 9x amplification during outage!</span>
<span class="tok-comment">// Scenario B: Retry Budget &lt;= 10% + Circuit Breaker (CLOSED -&gt; OPEN -&gt; HALF_OPEN) + Failover Chain.</span>
<span class="tok-comment">// Try overriding: RETRY_PER_HOP=3 OUTAGE_SEC=20 CB_OPEN_SEC=5 node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</span>

if (cbState === 'OPEN' &amp;&amp; t &gt;= openUntilSec) {
  cbState = 'HALF_OPEN';
  transitions.push(&#96;t=&#36;{String(t).padStart(2)}s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)&#96;);
}
<span class="tok-comment">// In CLOSED state: allow at most 1 retry only while inside the 10% Retry Budget;</span>
<span class="tok-comment">// after CB_FAIL_THRESHOLD (5) consecutive errors -&gt; trip OPEN for CB_OPEN_SEC (10s).</span>
<span class="tok-comment">// In OPEN state: skip Primary completely (0 calls!) and route to Secondary -&gt; Static Fallback.</span></code></pre>

<p>Real output from running <code>02-bao-thu-lai-va-cau-dao.mjs</code> (macOS arm64, Node v26.8.1 — deterministic seed):</p>

<div class="out">=== MO PHONG BAO THU LAI (RETRY STORM) vs CAU DAO NGAT MACH (CIRCUIT BREAKER) ===
Tai: 100 req/s trong 60s (6000 request) | Primary chet hoan toan tu t=15s den t=30s (15s)

--- A. Khong phong thu (Retry 2 tang, khong CB) ---
  Nguoi dung thay OK     : 3975 / 6000 (66.25%)
  Nguoi dung thay LOI 5xx: 2025 (SLI kha dung = 66.25%)
  Call do xuong Primary  : 22800 tong | 13500 luc chet (9.000x so voi tai goc)
  Dinh call/s vao Primary: 900 req/s (nguong song lai = 180 req/s)
  Do tre phia nguoi dung : p50 = 72 ms | p99 = 2790 ms
  Thoi diem Primary on   : t=36s (tre 6s sau khi ha luu het su co)

--- B. Retry Budget 10% + Circuit Breaker + Fallback ---
  Nguoi dung thay OK     : 5944 / 6000 (99.07%)
    (Primary: 4000 | Secondary Failover: 1944 | Static Fallback: 56)
  Nguoi dung thay LOI 5xx: 0 (SLI kha dung = 100.00%)
  Call do xuong Primary  : 4011 tong | 11 luc chet (0.007x so voi tai goc)
  Dinh call/s vao Primary: 100 req/s (nguong song lai = 180 req/s)
  Do tre phia nguoi dung : p50 = 69 ms | p99 = 104 ms
  Thoi diem Primary on   : t=35s (tre 5s sau khi ha luu het su co)

=== NHAT KY CHUYEN TRANG THAI CAU DAO (KICH BAN B) ===
  t=15s: CLOSED -&gt; OPEN (sau 5 loi lien tiep; nghi 10s den t=25s)
  t=25s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)
  t=25s: HALF_OPEN -&gt; OPEN (probe that bai; tiep tuc nghi den t=35s)
  t=35s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)
  t=35s: HALF_OPEN -&gt; CLOSED (probe thanh cong! Mo lai luu luong)

So sanh chot: Cau dao giam 1227x luong request ban vao Primary dang chet (13500 -&gt; 11 call),
cat p99 tu 2790 ms xuong 104 ms va dua loi 5xx phia nguoi dung tu 2025 ve 0.</div>

<p>Read those numbers like a systems engineer:</p>
<ul>
  <li><strong>9&times; Retry Storm &amp; Metastable Lag (Scenario A):</strong> during 15 seconds of outage, 1,500 user requests turned into <strong>13,500 calls</strong> slamming the dead Primary at <code>900 req/s</code>. Worse, even <em>after</em> Primary came back online at <code>t=30s</code>, the accumulated retry wave exceeded its <code>180 req/s</code> recovery ceiling, keeping users seeing 5xx errors until <code>t=36s</code> (6 extra seconds of self-inflicted outage — a classic <strong>metastable failure</strong>) and inflating user <code>p99</code> to <code>2,790 ms</code>!</li>
  <li><strong>1,227&times; Traffic Reduction &amp; Zero 5xx (Scenario B):</strong> after 5 consecutive errors (plus 5 retries inside the 10% budget = 10 calls at <code>t=15s</code>) and 1 failed <code>HALF_OPEN</code> probe at <code>t=25s</code>, the breaker sent only <strong>11 total calls</strong> into the dead Primary across all 15 seconds. User <code>p99</code> stayed at <code>104 ms</code>, and 1,944 requests succeeded via Secondary Failover plus 56 via Static Fallback. Notice also the honest trade-off of <code>CB_OPEN_SEC=10</code>: Primary came back at <code>t=30s</code>, yet traffic stayed on Secondary until the scheduled <code>HALF_OPEN</code> probe at <code>t=35s</code> — tuning cooldown trades slightly more probe traffic for faster primary return.</li>
</ul>

<h3>4. Architectural graceful degradation: service tiers, bulkheads, and automated kill switches</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API &amp; System Design — 8.6 Availability in the contract (2/2)</a>: at the HTTP contract level you already implemented <code>withLastGood</code> returning stale cached lab lists with <code>Age</code> and <code>LabFlow-Degraded: stale-data</code>, <code>503 DEPENDENCY_DOWN</code> for writes, separated <code>/health</code> (liveness) from <code>/ready</code> (readiness), and wrote a contract-aware client respecting <code>Retry-After</code> and total screen time budget. Here we step up to the <strong>product-wide architecture level</strong>: classifying services into criticality tiers, isolating them with bulkheads, and wiring an error-budget ledger to automated kill switches.</p></div>

<p>When a big event hits (enrollment morning at 07:00, a viral post, or a partial cloud outage), you should never let an optional feature compete on equal footing with revenue or core workflows. Classify every feature in <strong>LabFlow AI</strong> into three tiers <em>before</em> writing code:</p>

<table>
  <thead>
    <tr>
      <th>Tier</th>
      <th>LabFlow AI Features</th>
      <th>Target SLO</th>
      <th>Bulkhead &amp; Degradation Rule Under Stress</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tier 0 · Survival Core</strong></td>
      <td>Login/Auth, View Lab Schedule, Create/Cancel Lab Booking</td>
      <td><code>99.9%</code> (43.2 min/mo)</td>
      <td>Dedicated DB pool &amp; concurrency bulkhead. Never shed unless machine is dying. Writes fail-closed (<code>503</code>); catalog reads may serve stale cache.</td>
    </tr>
    <tr>
      <td><strong>Tier 1 · Important</strong></td>
      <td>Device Checkout History, IoT Live Sensor Dashboard, File Downloads (R2)</td>
      <td><code>99.5%</code> (3.6 hrs/mo)</td>
      <td>Separate concurrency cap. Under high DB load, increase cache TTL or pause live polling refresh from 5 s to 60 s.</td>
    </tr>
    <tr>
      <td><strong>Tier 2 · Optional / Heavy</strong></td>
      <td>AI Study Assistant, Similar-Lab Recommendations, Morning Auto-Digest, Heavy CSV/PDF Reports</td>
      <td><code>99.0%</code> (7.2 hrs/mo)</td>
      <td>Strict small bulkhead + <strong>Dynamic Kill Switch</strong>. First to degrade to static FAQ / cheaper model / "Temporarily paused" whenever Tier 0 burn rate spikes or daily AI spend cap hits soft limit (just like cuongthai.com's two-tier daily AI budget guard!).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Build a real Bulkhead + Failover Chain + SQLite Error-Budget Ledger</h4>
<p>Run <code>chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</code> using Node's built-in <code>node:sqlite</code> (Node 22.13+ runs directly without flags; Node 22.5–22.12 add <code>--experimental-sqlite</code>). It persists every event in <code>slo_events</code>, tracks upstream breaker state in <code>circuit_state</code>, enforces two independent bulkheads (<code>TIER0_CORE</code> vs <code>TIER2_AI</code>), runs a <code>gateway_1 &rarr; gateway_2 &rarr; static_fallback</code> chain (tripping a 600-second cooldown on <code>401</code> just like cuongthai.com), and atomically flips <code>FEATURE_FREEZE</code> + <code>tier2_kill_switch = 1</code> inside a <code>BEGIN IMMEDIATE</code> transaction the instant Tier 0 exhausts its error budget:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs (core excerpt)</span>
<span class="tok-comment">// Override budget cap: BUDGET_ALLOWED_ERRORS=6 node chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Two isolated bulkhead compartments: Tier 2 AI flood cannot starve Tier 0 bookings</span>
const bulkheads = {
  TIER0_CORE: { limit: 6, inflight: 0, rejected: 0 },
  TIER2_AI: { limit: 2, inflight: 0, rejected: 0 },
};

<span class="tok-comment">// Atomic SQLite Error Budget Ledger: auto-trips FEATURE_FREEZE + Tier-2 Kill Switch when Tier 0 budget hits 0</span>
function recordAndEvaluate(tsSec, tier, route, httpStatus, ok, degraded, providerUsed, latencyMs) {
  db.exec('BEGIN IMMEDIATE');
  try {
    insertEvent.run(tsSec, tier, route, httpStatus, ok ? 1 : 0, degraded ? 1 : 0, providerUsed, latencyMs);
    if (tier === 'TIER0_CORE' &amp;&amp; !ok) {
      const p = getPolicy.get();
      const used = p.budget_used_errors + 1;
      const nextPolicy = used &gt;= p.budget_allowed_errors ? 'FEATURE_FREEZE'
        : ((p.budget_allowed_errors - used) / p.budget_allowed_errors &lt;= 0.5 ? 'CAUTION' : 'NORMAL');
      const nextKillSwitch = used &gt;= p.budget_allowed_errors ? 1 : p.tier2_kill_switch;
      updatePolicy.run(nextPolicy, nextKillSwitch, used, tsSec);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">=== MO PHONG BO DIEU PHOI DO TIN CAY TREN NODE:SQLITE (LABFLOW AI) ===

[Pha 1 - t=10s] Van hanh binh thuong:
  Booking #1: Dat phong thanh cong (18 ms)
  AI #1     : Phuc vu qua ai_gateway_1

[Pha 2 - t=20s] Cong AI 1 tra 401 -&gt; cau dao mo 600s, tu failover sang Cong AI 2:
  AI #2     : Phuc vu qua ai_gateway_2
  AI #3     : Phuc vu qua ai_gateway_2 (da bo qua gw1, khong ton luot goi)
  AI #4     : Ca 2 cong hong -&gt; tra huong dan tinh (degraded=true)

[Pha 3 - t=40s] Vach ngan Bulkhead (2 luot AI cham chiem kin khoang Tier 2):
  AI #5 (luc khoang Tier 2 day): Khoang Tier 2 day -&gt; tu choi nhanh, khong anh huong Tier 0
  Booking #2 (Tier 0 song song): Dat phong thanh cong (18 ms)
  Booking #3 (Tier 0 song song): Dat phong thanh cong (18 ms)

[Pha 4 - t=100s] Su co bad deploy dot ngan sach loi Tier 0 (cho phep toi da 4 loi):
  Trang thai chinh sach SQLite: policy=FEATURE_FREEZE | tier2_kill_switch=1 | loi=4/4
  AI #6 (sau khi Kill Switch bat): Kill Switch dang bat -&gt; tra FAQ tinh ngay

[Pha 5 - t=630s] Sau rollback &amp; het 600s nghi cau dao: tat Kill Switch, do Half-Open cong AI 1:
  AI #7 (t=630s): ai_gateway_1 do Half-Open THANH CONG -&gt; dong cau dao lai

=== BAO CAO KIEM TOAN TRUY VAN TU SQLITE ===
  TIER0_CORE  | tong=7 | ok=3 (42.9%) | degraded=0 | avg=10.6 ms
  TIER2_AI    | tong=7 | ok=6 (85.7%) | degraded=3 | avg=267.3 ms

Trang thai cau dao cuoi cung (bang circuit_state):
  ai_gateway_1  | state=CLOSED    | open_until=   0s | reason=probe_recovered
  ai_gateway_2  | state=OPEN      | open_until=  90s | reason=http_503</div>

<p>In a real Node.js / Express + TypeScript backend, you wire that exact failover chain and kill switch as a thin wrapper around outbound calls (note: the TypeScript snippet below is illustrative and does not run standalone here because it needs live Express routes and gateway credentials; the equivalent circuit breaker, bulkhead, and SQLite error-budget ledger ran live in Demos 2 and 3 above). In Spring Boot, teams implement the same circuit-breaker and bulkhead boundaries declaratively around service clients (e.g., via Resilience4j):</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/resilience/gateway-chain.ts (illustrative TypeScript — requires Express + real gateway keys)</span>
export type GatewayConfig = { id: string; url: string; apiKey: string; timeoutMs: number };
type BreakerState = { failures: number; openUntil: number; probing: boolean };

const breakers = new Map&lt;string, BreakerState&gt;();

export async function callLlmWithFailover(
  chain: GatewayConfig[],
  prompt: string,
  opts: { tier2KillSwitch: boolean; staticFallback: string; totalBudgetMs?: number; failThreshold?: number }
): Promise&lt;{ text: string; provider: string; degraded: boolean }&gt; {
  if (opts.tier2KillSwitch) {
    return { text: opts.staticFallback, provider: 'kill_switch', degraded: true };
  }
  const deadlineAt = Date.now() + (opts.totalBudgetMs ?? 20_000);
  const failThreshold = opts.failThreshold ?? 5;

  for (const gw of chain) {
    const now = Date.now();
    const remainingMs = deadlineAt - now;
    if (remainingMs &lt;= 0) break; <span class="tok-comment">// Total request deadline exhausted (Defense 1)</span>

    let st = breakers.get(gw.id);
    if (!st) {
      st = { failures: 0, openUntil: 0, probing: false };
      breakers.set(gw.id, st);
    }
    if (st.openUntil &gt; now || st.probing) continue; <span class="tok-comment">// OPEN or another HALF_OPEN probe in flight -&gt; skip</span>

    const isProbe = st.openUntil &gt; 0;
    if (isProbe) st.probing = true; <span class="tok-comment">// Lock HALF_OPEN so only 1 probe enters fetch</span>

    try {
      const res = await fetch(gw.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{gw.apiKey}&#96; },
        body: JSON.stringify({ prompt }),
        signal: AbortSignal.timeout(Math.min(gw.timeoutMs, remainingMs)), <span class="tok-comment">// Never exceed remaining total deadline</span>
      });
      if (res.ok) {
        const data = (await res.json()) as { text: string };
        st.failures = 0;
        st.openUntil = 0;
        return { text: data.text, provider: gw.id, degraded: false };
      }
      <span class="tok-comment">// System key 401/403 -&gt; open 10 min immediately; 5xx/429 -&gt; open after &gt;= N errors (or failed probe); NEVER client 400/422!</span>
      if (res.status === 401 || res.status === 403) {
        st.failures = failThreshold;
        st.openUntil = Date.now() + 10 * 60_000;
      } else if (res.status &gt;= 500 || res.status === 429) {
        st.failures += 1;
        if (isProbe || st.failures &gt;= failThreshold) st.openUntil = Date.now() + 60_000;
      }
    } catch {
      st.failures += 1;
      if (isProbe || st.failures &gt;= failThreshold) st.openUntil = Date.now() + 60_000; <span class="tok-comment">// Timeout or network error</span>
    } finally {
      if (isProbe) st.probing = false;
    }
  }
  return { text: opts.staticFallback, provider: 'static_fallback', degraded: true };
}</code></pre>

<h3>5. When the error budget runs out: handing off to Incident Response</h3>

<p>System design minimizes <strong>blast radius</strong> (how much breaks at once) and delays collapse, yet no design eliminates incidents completely. The moment a burn-rate alert fires — like 14.4&times; over 1 hour or an API 502 spike right after deploy — you cross the bridge from <strong>System Design</strong> into <strong>Incident Response (SRE On-call)</strong>. The two disciplines form one closed feedback loop:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Detect</span><span class="lz-t">Burn-Rate Alert Fires</span><span class="lz-d">External probe or multi-window burn-rate alert detects SLO violation within minutes (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Mitigate</span><span class="lz-t">Stop the Bleeding First</span><span class="lz-d">Declare severity (SEV1–SEV4), flip Tier-2 Kill Switch, or roll back to the last known-good image (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a>) — restore users <em>before</em> debugging root cause.</span></div>
  <div class="lz-step"><span class="lz-k">3. Verify</span><span class="lz-t">Smoke-Test &amp; Recovery</span><span class="lz-d">Confirm critical routes return 200 (not 404/502, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy VPS 7.4</a>) and error burn rate drops back to 0.</span></div>
  <div class="lz-step"><span class="lz-k">4. Learn</span><span class="lz-t">Blameless Postmortem</span><span class="lz-d">Write down timeline, root cause, and <strong>structural guardrails</strong> — never blame a human for making a mistake the system allowed (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Observability 11.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">5. Harden</span><span class="lz-t">Feed Back Into Architecture</span><span class="lz-d">Every real outage on cuongthai.com became a permanent automated gate: smoke-test after 02/07, sequential deploy script after 03/07, pre-push image check + weekly disk cleanup after 18/08, and R2/email sandbox after 10/10.</span></div>
</div>

<div class="callout warn"><p><strong>Deep dive into on-call &amp; incident management:</strong> you will study the complete operational playbook — severity matrices (SEV1–SEV4), on-call rotations, executable runbooks, incident commander roles, status pages, bleeding-control feature flags, and blameless postmortems — in the dedicated <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> course (for example, severity classification in <a href="/courses/incident-response/learn?lessonSlug=ir-1-3-phan-muc">1.3 Severity matrix</a>, runbooks in <a href="/courses/incident-response/learn?lessonSlug=ir-3-1-khac-nhau">3.1 Runbook vs playbook</a>, and incident mitigation in <a href="/courses/incident-response/learn?lessonSlug=ir-6-2-cam-mau">6.2 Stopping the bleeding</a>). You can also read real postmortem analyses of this site right now in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability — 11.3 Reading four real incidents</a> and test real backup restores in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS — 10.4 The only proof is a restore</a>.</p></div>

<h3>6. What if…? And the attacker's view (weaponizing fallbacks &amp; error budgets)</h3>

<p>Before shipping any resilience mechanism, test it against three "what if" scenarios and three attacker angles:</p>

<ul>
  <li><strong>What if all three "backup" LLM gateways secretly resell the exact same upstream provider?</strong> Your failover chain becomes theater: when that single upstream goes down, Gateways 1, 2, and 3 fail at the exact same second (<strong>hidden Shared Fate</strong>). Verify independent upstream providers and always keep a local non-AI fallback (cached FAQ or deterministic template).</li>
  <li><strong>What if your fallback path has never been tested in production for 8 months?</strong> The Amazon Builders' Library warns explicitly about <em>untested fallback paths</em>: when an outage finally happens, the fallback code hits a renamed database column, runs out of memory because it suddenly takes 100% of traffic instead of 0%, or turns out to be slower than the primary! Exercise fallbacks regularly via small canary tests or staging Game Days.</li>
  <li><strong>What if a major launch has no graceful degradation or admission control at all?</strong> History gives famous reminders: when <strong>HealthCare.gov</strong> launched on 1 October 2013 and when <strong>Ticketmaster</strong> opened the Taylor Swift presale on 15 November 2022, massive demand slammed systems that lacked effective load isolation and degradation paths, causing severe user-facing collapse across core flows.</li>
</ul>

<p>Now put on the <strong>attacker's hat</strong> — because poorly configured resilience patterns can be turned into weapons against you:</p>

<ol>
  <li><strong>Circuit-Breaker Poisoning (Self-DoS):</strong> if your circuit breaker counts <em>client</em> errors (<code>400 Bad Request</code>, <code>404 Not Found</code>, <code>422 Validation Error</code>) or triggers on just 3 failures, an attacker sends 5 malformed requests and intentionally trips your circuit breaker <code>OPEN</code> — shutting off the feature for every legitimate user! <strong>Defense:</strong> count <em>only</em> server/network faults (<code>5xx</code>, timeouts, connection resets, and server-owned upstream key <code>401/403</code>) over a statistically meaningful minimum sample size (e.g., &ge; 20 requests in a 10-second window with &ge; 50% error rate, or a dedicated auth-key probe).</li>
  <li><strong>Retry Amplification Attack:</strong> an attacker slows down one expensive endpoint (or triggers brief packet loss) hoping your frontend and internal microservices retry 3&times;–5&times; in lockstep, turning a tiny attack into a massive self-inflicted DDoS. <strong>Defense:</strong> enforce a strict <strong>Retry Budget (&le; 10%)</strong>, add <strong>Full Jitter</strong>, and allow retries at <em>only one layer</em>.</li>
  <li><strong>Abusing Fail-Open Security Controls:</strong> if an engineer accidentally configures a permissions check, brute-force login rate limiter, or fraud/quota check as <strong>Fail-Open</strong> when Redis is unreachable, an attacker simply floods or crashes Redis to bypass security completely! <strong>Defense:</strong> ironclad rule — authentication, authorization, payment integrity, and anti-abuse gates are <strong>Fail-Closed</strong> (or fail over to an in-memory local rate limiter), never silent pass-through.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting that a <code>/health</code> (liveness) probe checking PostgreSQL turns a DB hiccup into a full restart storm.</strong> Even if you already saw liveness vs readiness in API Design, it bears repeating in failure architecture: if Docker or Kubernetes restarts all your backend containers every time PostgreSQL slows down, you wipe out in-memory caches, lose stale-data fallback, and slam PostgreSQL with a thundering herd of reconnects when it tries to recover (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability — 8.2 When a liveness probe restarts a healthy service</a>).</p></div>

<h3>7. How companies actually do this</h3>

<p>In real engineering organizations (and in the design docs you will write in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>), SLOs and failure architecture are concrete documents reviewed before code merges:</p>
<ul>
  <li><strong>Signed Error Budget Policy:</strong> Engineering Lead and Product Manager agree on a 1-page YAML/Markdown policy before launch (like the template below). When budget hits zero, nobody argues emotionally — both sides already signed the freeze rule.</li>
  <li><strong>Dependency &amp; Blast-Radius Table in every Design Doc:</strong> every new feature must list every dependency it calls, whether it is Hard or Soft, its timeout, retry policy, circuit-breaker behavior, and Fail-Open/Fail-Closed mode.</li>
  <li><strong>Game Days &amp; Controlled Fault Injection:</strong> once a quarter on staging (or small canary slices), teams intentionally kill Redis, drop an upstream API key, or add 500 ms DB latency to verify that bulkheads, fallbacks, and burn-rate alerts actually work.</li>
  <li><strong>Cell-Based Blast-Radius Containment:</strong> at very large scale (covered in <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5</a>), companies like AWS isolate independent customer groups into <em>cells</em> — essentially a bulkhead at the entire cluster level so a bug in Cell 1 cannot hurt Cells 2–20.</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># docs/slo-policy/labflow-error-budget-policy.yaml (illustrative policy template — not executed)</span>
service: labflow-core-api
owner_team: backend-platform
rolling_window_days: 30

slos:
  - name: tier0-booking-availability
    tier: TIER0_CORE
    sli: "count(http_status &lt; 500 AND latency_ms &lt;= 500) / count(valid_requests)"
    target_pct: 99.9              <span class="tok-comment"># 43.2 min error budget / 30 days</span>
    burn_rate_alerts:             <span class="tok-comment"># Fires only when BOTH window AND short_window exceed burn_rate</span>
      - { window: "1h",  short_window: "5m",  burn_rate: 14.4, action: "PAGE_SEV1" }
      - { window: "6h",  short_window: "30m", burn_rate: 6.0,  action: "PAGE_SEV2" }
      - { window: "24h", short_window: "2h",  burn_rate: 3.0,  action: "TICKET_URGENT" }
      - { window: "72h", short_window: "6h",  burn_rate: 1.0,  action: "TICKET" }

policy_gates:
  remaining_gt_50_pct: "Normal feature releases allowed"
  remaining_20_to_50_pct: "Require canary rollout + mandatory smoke-test gate"
  remaining_le_0_pct: "FEATURE_FREEZE + enable tier2_kill_switch until rolling budget &gt; 10% and postmortem complete"

dependencies:
  - { name: postgresql-primary, type: HARD_SYNC, timeout_ms: 2000, mode: FAIL_CLOSED }
  - { name: redis-cache,        type: SOFT_SYNC, timeout_ms: 150,  mode: FAIL_OPEN }
  - { name: email-provider,     type: ASYNC_QUEUE, timeout_ms: 5000, mode: RETRY_IN_OUTBOX }
  - { name: llm-gateway-chain,  type: TIER2_OPTIONAL, timeout_ms: 15000, mode: CIRCUIT_BREAKER_PLUS_STATIC_FALLBACK }</code></pre>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher — "Your booking endpoint synchronously calls 3 microservices, each with a 99.9% SLO. Does your endpoint achieve 99.9%? How do you improve it?"</strong>
    <ul>
      <li><em>Model answer:</em> No. Serial dependencies multiply: <code>0.999 &times; 0.999 &times; 0.999 = 99.70%</code> (about 2.16 hours of downtime per 30 days instead of 43.2 minutes). To improve it without overspending, first move non-critical calls (email, analytics, notifications) off the synchronous path into an async queue, make cache/optional reads fail-open, and only add redundancy to the minimal critical path that truly remains.</li>
      <li><em>Follow-up "why?":</em> "What if one of those 3 services is Payment — can you just make Payment async too?" (Explain that you can decouple the <em>HTTP wait</em> using a pending state + webhook/idempotency key, so the user gets an honest "processing" state instead of a hanging socket, while still keeping payment integrity fail-closed.)</li>
      <li><em>Common mistake:</em> Saying "my SLO is the average of the 3 services (99.9%)" or immediately jumping to "add Kubernetes multi-region!" before cutting unnecessary sync dependencies.</li>
    </ul>
  </li>
  <li><strong>Junior &rarr; Mid (1–2 years) — "Why does running 2 Docker containers of the same Express app NOT raise availability from 99.9% to 99.9999%?"</strong>
    <ul>
      <li><em>Model answer:</em> The textbook parallel formula <code>1 - (1 - A)^2</code> assumes 100% independent failures. In reality, both containers share failure domains (<strong>Shared Fate</strong>): the same VPS hardware/disk, the same PostgreSQL primary, the same DNS/edge proxy, and the same simultaneous deploy (a bad Dockerfile or broken migration kills both containers at the exact same second). True redundancy requires separate failure domains (different hosts/AZs) <em>and</em> staggered rollouts (canary + smoke-test).</li>
      <li><em>Follow-up "why?":</em> "How does a bad migration still break a Multi-AZ setup?" (Because Multi-AZ protects against hardware/power failure, not logical corruption or table-locking DDL — that requires backward-compatible expand-contract migrations and tested backups.)</li>
      <li><em>Common mistake:</em> Treating "2 containers = High Availability" without mentioning single VPS, single DB, or simultaneous bad deploys.</li>
    </ul>
  </li>
  <li><strong>Junior &rarr; Mid (1–2 years) — "A third-party AI or payment API suddenly slows down from 200 ms to 15 seconds. What happens to the rest of your backend if you have no bulkhead or circuit breaker?"</strong>
    <ul>
      <li><em>Model answer:</em> By Little's Law (<code>L = &lambda; &times; W</code>), a 75&times; latency jump causes in-flight requests to pile up 75&times;, saturating sockets, DB connection pools, and event-loop/thread workers. Unbounded retries across layers multiply traffic further (a retry storm), dragging down completely unrelated Tier 0 endpoints like login and catalog reads. The fix is bounded timeouts, a Retry Budget (&le; 10%), a Circuit Breaker to fail fast/failover, and a Bulkhead capping concurrency for that external integration.</li>
      <li><em>Follow-up "why?":</em> "What errors should trip the circuit breaker — should HTTP 400 trip it?" (Never! Only server/network faults like 5xx/timeouts or system-key 401/403; otherwise a client bug or attacker poisons the breaker for everyone.)</li>
      <li><em>Common mistake:</em> Saying "just increase the timeout to 60 seconds and retry 5 times" — which makes the cascading collapse dramatically worse!</li>
    </ul>
  </li>
  <li><strong>Mid &rarr; Senior (3+ years) — "Your service burned 100% of its monthly error budget by day 15, yet the Product Manager insists on launching a risky feature for Friday's marketing campaign. How do you handle this?"</strong>
    <ul>
      <li><em>Model answer:</em> First, rely on the pre-agreed <strong>Error Budget Policy</strong> rather than personal opinion: explain concretely what the remaining risk is (e.g., breaching a customer SLA or turning the marketing spike into a public outage). Second, offer engineering options instead of a flat "no": split the launch behind a <strong>feature flag / Tier-2 kill switch</strong>, isolate it behind a <strong>bulkhead</strong> with zero shared DB writes to Tier 0, ship to a 5% canary with a tested 2-minute rollback, or ask leadership to formally sign off on a temporary SLO exception while scheduling immediate reliability debt paydown right after.</li>
      <li><em>Follow-up "why?":</em> "If leadership overrides the freeze every single month, what does that tell you about your SLO?" (Either the SLO is set unrealistically tight for the business's actual tolerance — e.g., 99.99% when users only need 99.9% — or the organization lacks executive buy-in for SRE practices.)</li>
      <li><em>Common mistake:</em> Either folding immediately without stating risk/guardrails, or acting like a rigid gatekeeper ("policy says NO, end of story") without proposing safe risk-bounded alternatives.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code>, then re-run with <code>SLO_TARGET=99.95 SHARED_DEPLOY_AVAIL=0.9999 LLM_PROVIDERS=3 node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code>. Note how many minutes/month Scenario 3c (AI path) saves when adding a 3rd independent gateway, and whether Scenario 4 still passes <code>99.95%</code>.</li>
    <li>Run <code>node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code> and observe the <code>9.000x</code> retry storm. Now test <code>RETRY_PER_HOP=3 CB_OPEN_SEC=5 node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code>: how many calls slam the dead Primary in Scenario A (<code>16&times;</code>!), and how much faster does Primary recover in Scenario B when <code>CB_OPEN_SEC</code> drops from <code>10</code> to <code>5</code>?</li>
    <li>Run <code>node chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</code> (Node 22.13+; add <code>--experimental-sqlite</code> on Node 22.5–22.12). Re-run with <code>BUDGET_ALLOWED_ERRORS=6</code> and inspect why Phase 4 enters <code>CAUTION</code> instead of tripping <code>FEATURE_FREEZE</code> and <code>tier2_kill_switch</code>.</li>
    <li>Open your own project (or LabFlow AI) and write a 10-line dependency table classifying 4 real endpoints into <code>TIER0_CORE</code> / <code>TIER1</code> / <code>TIER2</code>, stating for each dependency whether it is <code>HARD_SYNC</code>, <code>SOFT_SYNC</code>, or <code>ASYNC_QUEUE</code> and <code>FAIL_OPEN</code> vs <code>FAIL_CLOSED</code>.</li>
  </ol>
  <p><strong>Done when:</strong> you have real output numbers from all three scripts showing how cutting soft dependencies beats adding a second container on the same VPS, how a circuit breaker collapses retry-storm traffic by &gt;1,000&times;, and a written Tier 0/1/2 + Fail-Open/Closed table for your own project ready for <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error Budget Policy</span><span class="v">A pre-agreed rulebook turning remaining error budget (<code>100% - SLO</code>) into concrete release actions, up to a feature freeze when budget hits zero.</span></div>
  <div class="kv"><span class="k">Burn Rate</span><span class="v">How fast a service consumes its error budget relative to the SLO window (<code>observed_error_rate / (1 - SLO)</code>); 14.4&times; burns 2% of a 30-day budget in 1 hour.</span></div>
  <div class="kv"><span class="k">Correlated Failure (Shared Fate)</span><span class="v">When seemingly redundant components fail simultaneously due to a shared host, database, network, bad deploy, or upstream provider.</span></div>
  <div class="kv"><span class="k">Circuit Breaker</span><span class="v">A 3-state protector (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN</code>) that stops calling a broken upstream so traffic fails fast/fails over and the upstream can recover.</span></div>
  <div class="kv"><span class="k">Bulkhead</span><span class="v">Isolating concurrency slots, connection pools, or worker queues per tier so an overload in one feature cannot starve critical workflows.</span></div>
  <div class="kv"><span class="k">Retry Storm &amp; Retry Budget</span><span class="v">Multi-layer retries amplifying load into a self-inflicted DDoS — prevented by capping retries (e.g., &le;10% of total traffic) plus Full Jitter.</span></div>
  <div class="kv"><span class="k">Fail-Open vs Fail-Closed</span><span class="v">Whether a broken dependency degrades/bypasses safely (cache, recommendations) or strictly rejects operations (auth, payments, booking locks).</span></div>
  <div class="kv"><span class="k">Blameless Postmortem</span><span class="v">An incident review focused on fixing missing architectural/process guardrails rather than blaming the individual who triggered the outage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Every extra nine costs 10&times; more discipline and infrastructure:</strong> <code>99.9%</code> allows <code>43.2 min/30 days</code> (~6 incidents of 7 minutes like cuongthai.com's 18/08/2026 bad Dockerfile); <code>99.99%</code> allows only <code>4.32 min</code> — one 7-minute deploy mistake blows 162% of the month.</li>
  <li><strong>Error budgets govern shipping, and burn rates govern paging:</strong> pair a pre-signed Error Budget Policy (Normal &rarr; Caution &rarr; Feature Freeze) with Multi-Window, Multi-Burn-Rate alerts combining long + short windows via <code>AND</code> (<code>14.4&times;</code> on <code>1h + 5m</code> pages immediately; <code>1&times;</code> on <code>72h + 6h</code> opens a ticket).</li>
  <li><strong>Serial dependencies multiply and Shared Fate breaks naive parallel math:</strong> cutting soft dependencies (Email &rarr; Queue, Redis &rarr; Fail-Open, AI split) slashed LabFlow's expected downtime <strong>6.5&times;</strong> on the same single VPS, whereas running 2 containers on 1 VPS barely helped.</li>
  <li><strong>Stack five defenses to stop cascading collapse:</strong> bounded timeouts, single-layer Retry Budget (&le;10%) + Full Jitter, Circuit Breaker (which cut calls into a dead Primary <strong>1,227&times;</strong> and dropped <code>p99</code> from <code>2,790 ms</code> to <code>104 ms</code>), Bulkhead isolation, and Fail-Open/Fail-Closed classification.</li>
  <li><strong>Degrade by product tier, not just HTTP status:</strong> isolate Tier 0 bookings from Tier 2 AI/reports with dedicated bulkheads, failover chains, and automated kill switches backed by a durable error-budget ledger.</li>
  <li><strong>Close the loop with Incident Response:</strong> when budget burns fast, mitigate first (kill switch / rollback), then turn every postmortem into a permanent architectural gate — next, you will combine all four lessons of Chapter 1 in <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a> before scaling from one VPS to a million users in <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chapter 2</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk, SLOs &amp; Handling Overload</span><span class="lc-sub">The authoritative free reference behind error budgets, why 100% is the wrong target, cascading failures, and blameless postmortems.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Timeouts, Retries, Backoff with Jitter &amp; Avoiding Fallback Traps</span><span class="lc-sub">Deep production essays by AWS principal engineers on stopping retry storms, testing fallbacks, and protecting systems under overload.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">See how bulkheads and failure-domain isolation scale all the way up to full multi-cell architectures at massive companies.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Availability in Numbers &amp; Fail-over Patterns</span><span class="lc-sub">Handy quick reference for availability nines, serial vs parallel formulas, and active-passive vs active-active redundancy.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation — AbortSignal.timeout &amp; node:sqlite</span><span class="lc-sub">Official docs for bounded fetch timeouts and the built-in SQLite engine used to run our error-budget ledger in Demo 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Độ tin cậy, Ngân sách lỗi &amp; Kiến trúc chịu hỏng</span>
<h2>SLO, ngân sách lỗi và thiết kế cho hỏng hóc: vì sao 100% là mục tiêu sai và hệ thống trụ vững thế nào khi phụ thuộc chết</h2>
<p class="lead">Máy chủ nào rồi cũng có lúc khởi động lại, API bên thứ ba nào rồi cũng có lúc timeout, và đội kỹ sư nào rồi cũng có ngày đẩy nhầm một container lỗi. Một hệ thống đáng tin cậy không phải là hệ thống kỳ diệu "không bao giờ hỏng" — mà là hệ thống tính sẵn ngân sách được phép hỏng bao nhiêu, không để một mắt xích chết kéo sập toàn bộ phần còn lại, và chủ động suy giảm êm ái thay vì rơi vào bão thử lại. Trong bài này bạn sẽ nắm vững toán học "số 9" và tốc độ đốt ngân sách (burn rate), tính độ sẵn sàng nối tiếp so với song song <em>có xét tới lỗi chung số phận</em> (shared fate), mô phỏng bão thử lại đấu với cầu dao ngắt mạch, tự tay dựng bộ vách ngăn kèm sổ cái ngân sách lỗi bằng <code>node:sqlite</code>, và nối thiết kế hệ thống thẳng sang ứng phó sự cố.</p>

<p>Hãy tưởng tượng bạn đang vận hành khoa cấp cứu bệnh viện — hoặc đóng một con tàu vượt đại dương hiện đại. Không kiến trúc sư đóng tàu nào thiết kế vỏ tàu với niềm tin ngây thơ rằng "tàu sẽ <em>không bao giờ</em> va đá ngầm". Thay vào đó, họ chia thân tàu thành nhiều khoang có <strong>vách ngăn chống nước (bulkhead)</strong> để thủng một khoang không làm chìm cả con tàu, lắp <strong>cầu dao ngắt mạch (circuit breaker)</strong> để chập điện nhà bếp không cắt điện buồng lái, chuẩn bị <strong>máy phát dự phòng (failover)</strong>, và đặt sẵn luật: nếu tụt điện thì tắt điều hoà cabin trước để giữ điện cho động cơ và ra-đa. Thiết kế hệ thống phần mềm giỏi dùng đúng tư duy đó: <strong>mặc định mọi thành phần rồi sẽ hỏng, đo xem mình đang đốt thời gian hỏng cho phép nhanh cỡ nào, và chốt trước thứ gì bắt buộc phải sống sót đầu tiên.</strong></p>

<div class="callout ok"><p><strong>Mạch Chương 1 tới đây:</strong> ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> bạn đổi DAU ra QPS và dung lượng 5 năm; ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a> bạn dùng Định luật Little tìm nút thắt đầu tiên; ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a> bạn tính hoá đơn tiền máy, băng thông ra (egress) và vòng lặp LLM trên 1.000 người dùng. Bài lý thuyết cuối Chương 1 này gắn <strong>độ tin cậy (SLO)</strong> vào <strong>chi phí và kiến trúc</strong> — ngay trước khi bạn gom cả bốn bài vào <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>.</p></div>

<h3>1. Toán học của "số 9", tốc độ đốt ngân sách (Burn Rate) và chính sách ngân sách lỗi</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API &amp; System Design — 8.5 Tính sẵn sàng trong hợp đồng (1/2)</a>: bạn đã biết bộ ba <strong>SLI</strong> (chỉ số đo thật), <strong>SLO</strong> (mục tiêu cần đạt trong một khung thời gian) và <strong>SLA</strong> (hợp đồng có phạt/hoàn tiền), đã thấy bảng quy đổi 30 ngày (<code>99,9%</code> = <code>43,2 phút</code>, <code>99,99%</code> = <code>4,3 phút</code>), đã đo bằng probe giả lập từ ngoài và đã dùng <code>limitInflight(8)</code> để bỏ bớt tải trả <code>503 + Retry-After</code>. Ở bài này ta đi sâu hơn hẳn ở <strong>tầm kiến trúc hệ thống</strong>: vách đá chi phí của từng "số 9", chính sách ngân sách lỗi chi phối nhịp phát hành, cảnh báo đa cửa sổ – đa tốc độ đốt, và cái bẫy lỗi chung số phận.</p></div>

<p>Cuốn sách kinh điển <em>Site Reliability Engineering</em> của Google (xuất bản 2016, đọc miễn phí trên <code>sre.google</code>) nêu một nguyên tắc khiến gần như mọi lập trình viên mới ra trường đều bất ngờ: <strong>độ tin cậy 100% hầu như luôn là mục tiêu sai.</strong> Vì sao? Có hai lý do rất thực tế. Thứ nhất, người dùng của bạn đang ngồi sau mạng Wi-Fi trường, 4G, bộ phát ở phòng trọ và điện thoại có thể sập nguồn — bản thân đường truyền phía họ vốn không hề đạt 99,999%, nên việc bạn chi gấp mười lần tiền hạ tầng để kéo API từ <code>99,95%</code> lên <code>99,999%</code> là thứ người dùng gần như không cảm nhận được. Thứ hai, mỗi "số 9" thêm vào cắt ngân sách lỗi đi <strong>10 lần</strong> trong khi đẩy độ phức tạp kiến trúc, chi phí máy chủ (bạn vừa tính ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>) và chi phí vận hành lên theo cấp số nhân.</p>

<p>Quan trọng hơn nữa: một con số SLO mà không đi kèm <strong>Error Budget Policy (Chính sách ngân sách lỗi)</strong> thì chỉ là khẩu hiệu treo tường. Ngân sách lỗi (<code>100% - SLO</code>) chính là "đồng tiền chung" để hai phe luôn mâu thuẫn trong công ty nói chuyện với nhau bằng số liệu: đội <strong>Product</strong> (muốn ra tính năng thật nhanh) và đội <strong>Backend / SRE</strong> (muốn hệ thống ổn định, ít sự cố). Khi ngân sách còn nhiều, cả đội <em>được khuyến khích</em> đẩy tính năng mới và thử nghiệm. Ngay khi sự cố đốt sạch ngân sách về 0, bản chính sách đã ký <em>trước khi có sự cố</em> sẽ tự động chuyển ưu tiên:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Còn &gt; 50%</span><span class="lz-t">Nhịp phát hành bình thường</span><span class="lz-d">Thoải mái đẩy tính năng mới, chạy migration theo kế hoạch và deploy đúng lịch. Độ ổn định đang rất an toàn.</span></div>
  <div class="lz-step"><span class="lz-k">Còn 20%–50%</span><span class="lz-t">Thận trọng &amp; Canary</span><span class="lz-d">Siết chặt review code, triển khai nhỏ giọt (canary rollout — mở cho một tỉ lệ nhỏ người dùng trước) và kiểm kỹ kịch bản lùi bản trước khi gộp nhánh rủi ro.</span></div>
  <div class="lz-step"><span class="lz-k">Còn 1%–20%</span><span class="lz-t">Cổng rủi ro cao</span><span class="lz-d">Hoãn các thay đổi hạ tầng và refactor lớn chưa gấp; dồn sức xử lý nguyên nhân gây lỗi lớn nhất đang đốt ngân sách.</span></div>
  <div class="lz-step"><span class="lz-k">Còn &le; 0%</span><span class="lz-t">Đóng băng tính năng (Feature Freeze)</span><span class="lz-d">Tạm dừng ra tính năng sản phẩm mới. Chỉ cho phép đẩy bản vá bảo mật khẩn (P0), sửa lỗi và các hạng mục gia cố độ tin cậy (smoke-test, cầu dao, tách phụ thuộc) cho tới khi ngân sách trượt hồi phục.</span></div>
</div>

<p>Đợi tới ngày thứ 30 mới phát hiện mình đã trượt SLO thì quá muộn. Ngược lại, cứ hễ một lượt kiểm tra 30 giây báo lỗi lại gọi điện dựng người trực dậy lúc 3 giờ sáng thì cả đội kiệt sức vì báo động giả (alert fatigue). Giải pháp chuẩn trong ngành (từ Google <em>SRE Workbook</em>, Chương 5) là <strong>Multi-Window, Multi-Burn-Rate Alerting (Cảnh báo đa cửa sổ – đa tốc độ đốt)</strong>. Công thức cốt lõi cực gọn:</p>
<p><code>burn_rate (tốc độ đốt) = tỉ_lệ_lỗi_đo_được / (1 - SLO)</code></p>
<p>Hãy hiểu rõ vì sao chuẩn SRE kết hợp <em>cả hai</em> yếu tố: đa tốc độ đốt và cặp cửa sổ dài + ngắn. Nếu chỉ đặt 4 mức (<code>14,4&times;</code>, <code>6&times;</code>, <code>3&times;</code>, <code>1&times;</code>) với mỗi mức một cửa sổ đơn thì đó mới là <em>Multi-Burn-Rate</em>: thử tính với một cửa sổ <code>1h</code> đơn lẻ, chỉ cần hệ thống sập 100% trong 5 phút thì tỉ lệ lỗi trung bình 1 giờ là <code>5 / 60 = 8,33%</code> (tốc độ đốt <code>83,3&times; &gt; 14,4&times;</code> với SLO <code>99,9%</code>), khiến báo động SEV1 vẫn tiếp tục reo thêm <strong>55 phút nữa</strong> <em>sau khi</em> hệ thống đã hồi phục! Để cảnh báo tắt ngay sau vài phút khi hết lỗi, chuẩn SRE ghép mỗi cửa sổ dài với một cửa sổ ngắn (thường <code>short = 1/12 long</code>) bằng phép <code>AND</code> — cảnh báo chỉ kích hoạt khi <strong>cả hai</strong> cửa sổ cùng lúc vượt ngưỡng:</p>
<ul>
  <li><strong>Tốc độ đốt 14,4&times; trên cặp <code>1h AND 5m</code></strong> (tỉ lệ lỗi 1,44% với SLO <code>99,9%</code>): đốt sạch bình xăng 30 ngày sau <code>720 / 14,4 = 50 giờ</code> (~2,1 ngày), tiêu tốn <code>2%</code> ngân sách cả tháng trong 1 giờ &rarr; <strong>gọi dậy ngay lập tức (SEV1/SEV2)</strong> và tự tắt chỉ sau ~5 phút khi hệ thống ổn lại.</li>
  <li><strong>Tốc độ đốt 6&times; trên cặp <code>6h AND 30m</code></strong> (tỉ lệ lỗi 0,60%): cạn bình sau <code>30 / 6 = 5 ngày</code>, đốt <code>5%</code> ngân sách trong 6 giờ &rarr; <strong>gọi người trực (SEV2)</strong>.</li>
  <li><strong>Tốc độ đốt 3&times; trên cặp <code>24h AND 2h</code></strong> (tỉ lệ lỗi 0,30%): cạn bình sau <code>10 ngày</code>, đốt <code>10%</code> ngân sách trong 24 giờ &rarr; <strong>mở ticket gấp</strong> xử lý trong ngày.</li>
  <li><strong>Tốc độ đốt 1&times; trên cặp <code>72h AND 6h</code></strong> (tỉ lệ lỗi 0,10%): sát đúng hạn mức 30 ngày, đốt <code>10%</code> sau 3 ngày &rarr; <strong>mở ticket thường</strong> đưa vào sprint tới.</li>
</ul>
<p>(Bạn có thể đọc thêm cách cài đặt quy tắc cảnh báo tốc độ đốt thực tế trong Prometheus ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring — 9.3 SLO, ngân sách lỗi, tốc độ đốt</a>.)</p>

<div class="note-ct"><p><strong>Con số thật từ sự cố production của cuongthai.com:</strong> ngày <strong>18/08/2026</strong>, một lần dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc) đã build xanh, đẩy xanh, tráo container xanh — rồi backend khởi động lại vô tận, khiến <strong>API chết 502 khoảng 7 phút</strong>. Thay <code>7 phút</code> vào công thức SLO: với mục tiêu thực tế <code>99,9%</code> (<code>43,2 phút/30 ngày</code>), đúng một lần nhầm Dockerfile đó đã đốt <strong>16,2% ngân sách cả tháng</strong> — đủ cảnh tỉnh để thêm ngay chốt kiểm khởi động ảnh trước khi đẩy, nhưng vẫn còn dư địa hồi phục. Còn nếu bạn tiện tay hứa <code>99,99%</code> (<code>4,32 phút/30 ngày</code>), thì chỉ một cú 7 phút đó đã đốt <strong>162% ngân sách</strong> — âm luôn cả tháng! Trước đó, ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy-khi-push đua nhau chạy gây lỗi 500 lệch schema và đua nhau tạo lại container backend làm tiến trình bị giết <code>Exited (137)</code> (<code>SIGKILL</code>) kèm sinh container mồ côi — cách chữa không phải mua VPS đắt hơn, mà là bỏ deploy tự động khi push và gom về một script chạy tuần tự duy nhất.</p></div>

<p><strong>Cầu nối quan trọng — ngân sách theo thời gian so với ngân sách theo request:</strong> con số quy đổi <code>99,9% = 43,2 phút/30 ngày</code> (và phép chia <code>7 / 43,2 = 16,2%</code> ở trên) là quy đổi theo thời gian, chỉ tương đương với đo theo request khi lưu lượng rải đều mọi giờ trong ngày. Với <strong>SLI tính theo tỉ lệ request hợp lệ</strong> (<code>request_tốt / tổng_request_hợp_lệ</code>), ngân sách <code>99,9%</code> cho phép tối đa <code>0,1%</code> tổng request cả tháng — nên thời điểm sập tạo khác biệt rất lớn. Trên LabFlow, 7 phút sập đúng <strong>07:00 sáng</strong> lúc sinh viên đổ vào đăng ký phòng lab sẽ đốt ngân sách lỗi nặng gấp <em>hàng chục lần</em> so với cũng 7 phút sập đó lúc <strong>03:00 sáng</strong> khi gần như không có ai truy cập.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo SLO bằng "máy chủ còn ping được" (uptime) thay vì tỉ lệ request người dùng thành công, hoặc tiện tay chép "99,99%" vào tài liệu.</strong> Trong vụ 18/08/2026 của cuongthai.com, bản thân VPS vẫn sống 100%, SSH vẫn vào được, nginx vẫn mở cổng — nhưng người dùng thật nhận lỗi 502 suốt ~7 phút. Hãy luôn định nghĩa SLI từ góc nhìn người dùng (<code>request_tốt / tổng_request_hợp_lệ</code>, trong đó "tốt" là không lỗi 5xx <em>và</em> nhanh hơn ngưỡng độ trễ cam kết). Và đừng bao giờ ghi <code>99,99%</code> trong design doc nếu bạn không sẵn sàng trả tiền cho Multi-AZ tự chuyển dự phòng, canary rollback tự động và trực on-call 24/7.</p></div>

<h3>2. Toán học phụ thuộc: nhân nối tiếp, dự phòng song song và cái bẫy chết người "Shared Fate"</h3>

<p>Ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">Bài 8.5 của khoá API Design</a>, bạn đã gặp một phép nhân nối tiếp 4 thành phần. Giờ ta nâng nó thành công cụ thiết kế hoàn chỉnh — vì hệ thống thật luôn kết hợp giữa <strong>phụ thuộc nối tiếp (serial)</strong>, <strong>dự phòng song song (parallel)</strong>, và một kẻ phá game thầm lặng mà sách tóm tắt hay bỏ quên: <strong>Correlated Failure / Shared Fate (Hỏng tương quan / Cùng chung số phận)</strong>.</p>

<p>Hãy hình dung bằng ví dụ đời thường. Mắc 6 bóng đèn nháy <strong>nối tiếp</strong>: chỉ cần <em>một bóng</em> cháy là cả dây tắt ngấm. Đặt 2 máy phát điện <strong>song song</strong>: chỉ cần ít nhất một máy chạy là nhà vẫn sáng. Nhưng bẫy nằm ở đây: chuyện gì xảy ra nếu cả 2 máy phát điện dự phòng đó đều đấu chung vào <strong>một cầu dao tổng ở hành lang</strong>, hoặc cùng hút dầu từ <strong>một bồn nhiên liệu bị lẫn nước</strong>? Trên giấy nhìn giống song song, nhưng ngoài đời chúng chết cùng một giây — đó chính là <strong>Shared Fate (cùng chung số phận)</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Cấu trúc phụ thuộc</th>
      <th>Công thức</th>
      <th>Ví dụ nhanh (thành phần 99,9%)</th>
      <th>Ý nghĩa khi thiết kế hệ thống</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nối tiếp (Phụ thuộc cứng đồng bộ)</strong></td>
      <td><code>A_total = A_1 &times; A_2 &times; &hellip; &times; A_n</code></td>
      <td>5 thành phần 99,9% nối tiếp &rarr; <code>0,999^5 = 99,501%</code> (hỏng <code>3,6 giờ/tháng</code>)</td>
      <td>Mỗi lời gọi RPC/HTTP đồng bộ thêm vào đường nóng đều kéo trần độ sẵn sàng xuống. Bạn <em>không bao giờ</em> bền hơn mắt xích yếu nhất trên đường đồng bộ.</td>
    </tr>
    <tr>
      <td><strong>Song song lý tưởng (Độc lập 100%)</strong></td>
      <td><code>A_par = 1 - (1 - A)^k</code></td>
      <td>2 nút độc lập thật 99,9% &rarr; <code>1 - 0,001^2 = 99,9999%</code> (<code>2,6 giây/tháng</code>)</td>
      <td>Chỉ đúng với lỗi ngẫu nhiên độc lập (1 ổ cứng hỏng, 1 tiến trình crash). Hiếm khi đạt nguyên vẹn ngoài đời thật.</td>
    </tr>
    <tr>
      <td><strong>Song song thực tế (Có Shared Fate)</strong></td>
      <td><code>A_real = A_shared &times; (1 - (1 - A_indep)^k)</code></td>
      <td>Phần chung VPS/deploy <code>99,95%</code> &times; 2 tiến trình độc lập &rarr; bị ghim <strong>&le; 99,95%</strong></td>
      <td>Hai container chạy trên <strong>cùng 1 VPS</strong> (chung OS/đĩa), hoặc hai vùng cùng nhận <strong>một bản migration lỗi</strong> cùng lúc, vẫn chết chung!</td>
    </tr>
  </tbody>
</table>

<p>Để tăng độ sẵn sàng <em>mà chưa cần đốt tiền</em> dựng cụm đa vùng (Multi-Region), việc đầu tiên kỹ sư nhiều kinh nghiệm làm là <strong>cắt bớt phụ thuộc cứng ra khỏi đường nóng (critical path)</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đường nóng (Critical Path — Đồng bộ cứng, giữ càng ngắn càng tốt)</div><div class="lz-nsub">Chỉ giữ thứ bắt buộc phải có ngay lúc này để trả lời trung thực cho người dùng: Edge &rarr; App &rarr; CSDL chính (ví dụ: đặt một ca phòng lab trên LabFlow).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phụ thuộc đồng bộ mềm (Soft Sync — Cho phép Fail-Open hoặc lùi cấp)</div><div class="lz-nsub">Cache Redis, hộp gợi ý bài học, hay cờ tính năng: nếu Redis sập thì rẽ sang đọc PostgreSQL (chậm hơn chút nhưng vẫn trả 200 OK) thay vì làm cả API báo 500.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tác vụ phụ bất đồng bộ (Async Side Effects — Đẩy ra Outbox / Hàng đợi)</div><div class="lz-nsub">Gửi email xác nhận, xuất biên lai PDF, ghi thống kê lượt xem, bắn thông báo đẩy rời hoàn toàn khỏi luồng HTTP — cổng email chết 2 tiếng thì SLO đặt phòng vẫn đạt 100%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm toán Shared Fate (Triệt tiêu điểm chết chung ẩn)</div><div class="lz-nsub">Tách miền lỗi (failure domain): không đặt CSDL chính và bản sao trên cùng một ổ đĩa VPS; không đẩy ảnh mới đè 100% máy chủ cùng lúc (dùng smoke-test + canary); không mắc 2 cổng AI dự phòng vào cùng một khoá API dễ hết hạn.</div></div></div>
</div>

<h4>Demo 1 — Tự chạy bộ tính SLO, Burn Rate &amp; Đồ thị phụ thuộc có Shared Fate</h4>
<p>Chạy tệp <code>chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code> bằng Node 22+ (không cần cài gói npm nào). Script tính bảng ngân sách 30 ngày/năm đối chiếu trực tiếp với vụ 502 ~7 phút của cuongthai.com, in bảng tốc độ đốt đa cửa sổ, và so sánh 4 kiến trúc cho dự án xuyên suốt <strong>LabFlow AI</strong> — chứng minh bằng con số vì sao <strong>Shared Fate</strong> đập tan công thức song song trên giấy và cách cắt phụ thuộc mềm giảm thời gian hỏng tới <strong>6,5 lần</strong> ngay trên cùng một VPS:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</span>
<span class="tok-comment">// Mô hình hoá toán học SLO, tốc độ đốt ngân sách (Burn Rate), và đồ thị phụ thuộc có Shared Fate.</span>
<span class="tok-comment">// Chạy trên Node 22+ không cần gói npm ngoài. Thử đổi giả định qua biến môi trường:</span>
<span class="tok-comment">//   SLO_TARGET=99.95 INCIDENT_MIN=7 SHARED_DEPLOY_AVAIL=0.9998 LLM_PROVIDERS=3 node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</span>

const DAYS_30_MIN = 30 * 24 * 60; <span class="tok-comment">// 43.200 phút</span>
const DAYS_365_MIN = 365 * 24 * 60; <span class="tok-comment">// 525.600 phút</span>

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const INCIDENT_MIN = Number(process.env.INCIDENT_MIN ?? 7); <span class="tok-comment">// mốc vụ 502 ~7 phút (cuongthai.com 18/08/2026)</span>
const SHARED_DEPLOY_AVAIL = Number(process.env.SHARED_DEPLOY_AVAIL ?? 0.9995);
const VPS_HOST_AVAIL = Number(process.env.VPS_HOST_AVAIL ?? 0.9995);
const LLM_PROVIDERS = Math.max(1, Math.min(4, Number(process.env.LLM_PROVIDERS ?? 2)));

function fmtMin(m) {
  if (m &gt;= 60) return &#96;&#36;{m.toFixed(1)} phut (&#36;{(m / 60).toFixed(2)} gio)&#96;;
  if (m &gt;= 1) return &#96;&#36;{m.toFixed(2)} phut&#96;;
  return &#96;&#36;{(m * 60).toFixed(1)} giay&#96;;
}

<span class="tok-comment">// Độ sẵn sàng song song thực tế có tính tới lỗi chung số phận (Shared Fate):</span>
function parallelWithSharedFate(aShared, aIndep, k) {
  return aShared * (1 - Math.pow(1 - aIndep, k));
}

<span class="tok-comment">// Kịch bản 1: Chuỗi đồng bộ ngây thơ 6 thành phần trên 1 VPS</span>
const A_edge = 0.9999, A_appProc = 0.9998, A_pgSingle = 0.9995, A_pgMultiAz = 0.9998;
const A_redis = 0.9990, A_llmOne = 0.9950, A_email = 0.9980;
const s1_appOnVps = VPS_HOST_AVAIL * SHARED_DEPLOY_AVAIL * A_appProc;
const s1_total = A_edge * s1_appOnVps * A_pgSingle * A_redis * A_llmOne * A_email;

<span class="tok-comment">// Kịch bản 2: Giữ 1 VPS, cắt phụ thuộc mềm (Email -&gt; Queue, Redis -&gt; Fail-Open, tách AI) + smoke-test</span>
const A_deploySafe = Math.max(SHARED_DEPLOY_AVAIL, 0.9998);
const s2_appOnVps = VPS_HOST_AVAIL * A_deploySafe * A_appProc;
const s2_bookingPath = A_edge * s2_appOnVps * A_pgSingle;

<span class="tok-comment">// Kịch bản 3a (ảo tưởng trên giấy) vs 3b (thực tế: 2 container CÙNG 1 VPS) — cùng đường đầu-cuối (Edge x App x PG)</span>
const s3_naive2Apps = 1 - Math.pow(1 - s2_appOnVps, 2);
const s3_bookingNaive2Apps = A_edge * s3_naive2Apps * A_pgSingle;
const s3_real2AppsSameVps = parallelWithSharedFate(VPS_HOST_AVAIL * A_deploySafe, A_appProc, 2);
const s3_bookingReal2Apps = A_edge * s3_real2AppsSameVps * A_pgSingle;

<span class="tok-comment">// Kịch bản 3c: Đường AI trên 1 VPS với chuỗi dự phòng k cổng LLM</span>
const s3_aiPath = A_edge * s2_appOnVps * parallelWithSharedFate(0.9998, A_llmOne, LLM_PROVIDERS);

<span class="tok-comment">// Kịch bản 4: Multi-AZ thực sự (2 AZ + Canary deploy + Managed PostgreSQL Multi-AZ)</span>
const s4_appMultiAz = parallelWithSharedFate(0.9999, VPS_HOST_AVAIL * A_appProc, 2);
const s4_bookingPath = A_edge * s4_appMultiAz * A_pgMultiAz;</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, máy bạn sẽ in đúng từng chữ số với giá trị mặc định):</p>

<div class="out">=== PHAN A: BANG NGAN SACH LOI (30 NGAY = 43.200 PHUT) &amp; QUY DOI SU CO ===
Moc su co tham chieu: 7 phut/vu (nhu vu nham Dockerfile 502 ~7 phut tren cuongthai.com)

SLO (%)   | Loi / 30 ngay          | Loi / 365 ngay         |   So vu 7p | Kien truc toi thieu tuong ung
--------------------------------------------------------------------------------------------------------------------
99.0%     | 432.0 phut (7.20 gio)  | 5256.0 phut (87.60 gio) |      61.71 | 1 VPS, deploy tay, khong smoke-test
99.5%     | 216.0 phut (3.60 gio)  | 2628.0 phut (43.80 gio) |      30.86 | 1 VPS + backup + giam sat co ban
99.9%     | 43.20 phut             | 525.6 phut (8.76 gio)  |       6.17 | 1 VPS ky luat (build ngoai + smoke-test + rollback) / 2 app
99.95%    | 21.60 phut             | 262.8 phut (4.38 gio)  |       3.09 | 2+ app sau LB + Managed DB Multi-AZ + canary deploy
99.99%    | 4.32 phut              | 52.56 phut             |       0.62 | Multi-AZ tu dong failover + khong diem hong don + on-call 24/7
99.999%   | 25.9 giay              | 5.26 phut              |       0.06 | Active-Active Multi-Region / Cell-based (chi phi rat cao)

=== PHAN B: MULTI-WINDOW, MULTI-BURN-RATE ALERTING CHO SLO 99.9% ===
Ngan sach 30 ngay = 43.20 phut (ti le loi cho phep trung binh = 0.1000%)
Canh bao chi bat khi CA HAI cua so dai VA ngan (short = 1/12 long) cung vuot nguong (AND).

Cap cua so (AND)   | Long / Short | Burn Rate | Ti le loi | % NS dot |    Can sau | Hanh dong
----------------------------------------------------------------------------------------------------------------------
Nhanh (1h + 5m)    | 1h &amp; 5m      |     14.4x |    1.440% |     2.0% |   2.1 ngay | PAGE NGAY (goi truc ca, SEV1/SEV2)
Trung (6h + 30m)   | 6h &amp; 30m     |      6.0x |    0.600% |     5.0% |   5.0 ngay | PAGE NGAY (su co dai dang, SEV2)
Ngay  (24h + 2h)   | 24h &amp; 2h     |      3.0x |    0.300% |    10.0% |  10.0 ngay | TICKET GAP (xu ly trong ngay)
Cham  (72h + 6h)   | 72h &amp; 6h     |      1.0x |    0.100% |    10.0% |  30.0 ngay | TICKET (uu tien sprint toi)

=== PHAN C: DO THI PHU THUOC — NOI TIEP vs SONG SONG vs SHARED FATE (LABFLOW AI) ===
Gia dinh do san sang tung thanh phan doc lap (tham chieu):
  Cloudflare Edge = 99.99% | 1 VPS Host (OS/dia/RAM) = 99.95% | App process = 99.98%
  Shared Bad Deploy = 99.95% | PostgreSQL engine don = 99.95% | PostgreSQL Multi-AZ = 99.98%
  Redis don = 99.90% | 1 Cong AI LLM = 99.50% | Cong Email = 99.80%

Kich ban kien truc (do san sang dau-cuoi)               |   San sang | Hong / 30 ngay       | Dat 99.9%?
--------------------------------------------------------------------------------------------------------
1. Chuoi dong bo ngay tho (6 thanh phan noi tiep)       |   99.0233% | 422.0 phut (7.03 gio) | TRUOT
   -&gt; Email + Redis + AI nam cung duong nong dat phong
2. Cat phu thuoc (1 VPS, 1 App): Dat phong (Tier 0)     |   99.8501% | 64.8 phut (1.08 gio) | TRUOT
   -&gt; Email -&gt; Queue, Redis -&gt; Fail-Open, AI tach rieng ($0 may them)
3a. Ao tuong: 2 App bo Shared Fate (Edge x App x PG)    |   99.9399% | 25.95 phut           | DAT
   -&gt; CHI TREN GIAY: tinh 2 App doc lap 100% tren cung duong dau-cuoi
3b. Thuc te: 2 App CUNG 1 VPS (Edge x App x PG)         |   99.8701% | 56.14 phut           | TRUOT
   -&gt; Shared Fate (1 VPS + bad deploy) + 1 PG don chan tran -&gt; van TRUOT
3c. Cat phu thuoc (1 VPS): Duong AI (2 cong du phong)   |   99.8776% | 52.90 phut           | TRUOT
   -&gt; Failover 2 cong doc lap (co shared gateway bug 99.98%)
4. Multi-AZ thuc su (2 AZ + Canary + PG Multi-AZ)       |   99.9600% | 17.30 phut           | DAT
   -&gt; Vuot SLO 99.9% thoai mai — doi lai tang chi phi ha tang

Ket luan: Chi bang viec CAT phu thuoc mem (Kich ban 1 -&gt; 2) tren CUNG 1 VPS,
thoi gian hong du kien giam 6.5x (tiet kiem 357.2 phut/thang) ma chua can mua them may!</div>

<p>Hãy đọc kỹ hai bài học kiến trúc đắt giá từ bảng kết quả trên (nơi mọi dòng đều đo cùng mặt bằng độ sẵn sàng đầu-cuối):</p>
<ol>
  <li><strong>Cắt phụ thuộc mềm hiệu quả hơn hẳn việc ném thêm máy vào một đồ thị xấu — và Shared Fate biến ĐẠT trên giấy thành TRƯỢT ngoài đời:</strong> từ Kịch bản 1 sang Kịch bản 2, thời gian hỏng dự kiến giảm <strong>6,5 lần</strong> (<code>422,0 phút &rarr; 64,8 phút/tháng</code>) với <strong>$0 tiền máy chủ mua thêm</strong>. Giờ hãy đối chiếu Kịch bản 3a với 3b trên đúng cùng một đường đầu-cuối (<code>Edge &times; App &times; PG</code>): trên giấy, nếu ngây thơ coi 2 container App độc lập 100% bạn tưởng mình đạt <code>99,9399%</code> (<code>25,95 phút</code>, <strong>ĐẠT</strong>), nhưng ngoài đời bật 2 container trên <em>cùng một VPS</em> vẫn dính Shared Fate (chung VPS + bản deploy) và 1 PostgreSQL đơn — chỉ nhích nhẹ từ <code>64,8</code> xuống <code>56,14 phút</code> (<code>99,8701%</code>, <strong>TRƯỢT</strong>)!</li>
  <li><strong>Trung thực với trần 1 VPS vs cái giá của Multi-AZ:</strong> ngay cả khi đã cắt sạch phụ thuộc mềm trên 1 VPS (Kịch bản 2: <code>99,8501%</code> = <code>64,8 phút</code>; Kịch bản 3b có 2 container: <code>99,8701%</code> = <code>56,14 phút</code>), nếu bản thân 1 máy VPS và 1 engine PostgreSQL đơn mỗi thứ có giả định <code>99,95%</code>, bạn vẫn đụng một trần toán học hơi thấp hơn <code>99,9%</code>. Để vượt hẳn lên <code>99,95%+</code> (Kịch bản 4: <code>17,30 phút</code>), bạn buộc phải <strong>tách miền lỗi thật sự</strong> (2 Availability Zones + Canary deploy + Managed DB Multi-AZ) — và đây chính là lý do Phương án C ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a> có giá thuê cao hơn. Độ tin cậy không bao giờ miễn phí; việc của người thiết kế là chọn đúng điểm cân bằng giữa chi phí và số 9!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoe công thức <code>1 - (1 - A)^2</code> trong buổi review thiết kế mà quên kiểm Shared Fate.</strong> Chạy 2 container Express sau nginx trên cùng một VPS 6 GB <em>không hề</em> bảo vệ bạn khỏi lỗi đầy đĩa <code>no space left on device</code> (như lần đĩa VPS cuongthai.com tụt còn 1,8 GB ngày 18/08/2026), treo nhân hệ điều hành, chứng chỉ TLS hết hạn, hay một câu migration khoá cứng bảng <code>bookings</code>. Luôn liệt kê các <strong>miền lỗi dùng chung</strong> ngay bên cạnh công thức dự phòng.</p></div>

<h3>3. Thiết kế cho hỏng hóc (Design for Failure): năm lớp phòng thủ cốt lõi</h3>

<p>Khi đồ thị phụ thuộc đã ngắn hết mức có thể, các lời gọi còn lại <em>vẫn sẽ</em> có ngày chậm đi hoặc chết hẳn. Nếu không có kiến trúc chặn lỗi, chỉ một dịch vụ hạ lưu chậm đi là đủ kích hoạt <strong>sụp đổ dây chuyền (cascading failure)</strong>: yêu cầu chờ dồn ứ (Định luật Little ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>), các tầng phía trên thi nhau thử lại làm tải nhân lên 9&times;–27&times;, và cả hệ thống tê liệt — thậm chí <em>ngay cả sau khi</em> lỗi gốc đã được sửa! Hãy xếp chồng 5 lớp phòng thủ sau theo thứ tự:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Timeout có giới hạn &amp; Truyền thời hạn (Deadline)</span><span class="lz-v">Mọi lời gọi ra ngoài phải có timeout rõ ràng (vd <code>AbortSignal.timeout(2000)</code>) và truyền phần thời gian còn lại xuống tầng dưới. Nhớ bài học thật của cuongthai.com: <strong>Cloudflare cắt request quá ~100–125 giây bằng lỗi 524</strong> — giữ kết nối chờ vô hạn trong Express không bao giờ là phương án sống sót.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Retry Budget (Ngân sách thử lại) + Full Jitter</span><span class="lz-v">Tuyệt đối không để mọi tầng đều retry 2 lần mù quáng (1 gốc + 2 retry = 3 lượt mỗi tầng; qua 3 tầng đồng bộ tải bị nhân thành <code>(1 + 2)^3 = 3^3 = 27&times;</code> — còn nếu retry 3 lần mỗi tầng thì vọt lên <code>4^3 = 64&times;</code>!). Chỉ thử lại ở <strong>một tầng duy nhất</strong>, chỉ cho thao tác an toàn/có idempotency key, có lùi dần theo hàm mũ + <strong>Full Jitter</strong> (trộn ngẫu nhiên thời gian chờ, xem <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), và bị chặn trần bởi <strong>Retry Budget</strong> (tổng lượt retry &le; 10% tổng request).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Circuit Breaker (Cầu dao ngắt mạch)</span><span class="lz-v">Ngừng dội request vào một phụ thuộc đang chết hoặc hỏng xác thực. Bật trạng thái <code>OPEN</code> thật nhanh, rẽ thẳng sang cổng dự phòng hoặc fallback, rồi sau thời gian nghỉ mới gửi 1 lượt dò <code>HALF_OPEN</code> kiểm tra hồi phục.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Bulkhead (Vách ngăn tài nguyên)</span><span class="lz-v">Chia riêng giới hạn đồng thời, pool kết nối CSDL và hàng đợi worker theo mức độ sống còn để một tính năng AI/xuất báo cáo bị treo không bao giờ làm chết đói luồng đăng nhập hay đặt phòng cốt lõi.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 5 · Fail-Open vs Fail-Closed &amp; Cắt theo tầng</span><span class="lz-v">Chốt trước cho từng thành phần: hỏng thì cho đi vòng an toàn (<strong>Fail-Open</strong>: cache, gợi ý) hay chặn cứng để bảo vệ đúng đắn (<strong>Fail-Closed</strong>: đăng nhập, thanh toán, giữ chỗ phòng lab), kết hợp công tắc tắt nhanh (kill switch) cho các tính năng Tier 2.</span></div>
</div>

<p>Phóng to <strong>máy trạng thái của Cầu dao ngắt mạch (Circuit Breaker)</strong> — một trong những mẫu thiết kế mang lại hiệu quả cao nhất trong toàn ngành backend:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. CLOSED (Đóng mạch)</span><span class="lz-t">Lưu lượng đi bình thường</span><span class="lz-d">Request gọi tới dịch vụ hạ lưu đồng thời đếm tỉ lệ lỗi hoặc số lỗi hạ tầng liên tiếp (5xx, timeout, lỗi 401/403 từ khoá hệ thống — tuyệt đối không đếm lỗi 400/404 của người dùng!).</span></div>
  <div class="lz-step"><span class="lz-k">2. OPEN (Mở mạch / Ngắt)</span><span class="lz-t">Từ chối nhanh / Chuyển dự phòng</span><span class="lz-d">Vượt ngưỡng &rarr; cầu dao ngắt mạch trong một khoảng nghỉ (vd 10 giây tới 10 phút). Không một request nào bắn xuống hạ lưu đang ốm; hệ thống rẽ ngay sang Cổng dự phòng hoặc trả kết quả suy giảm.</span></div>
  <div class="lz-step"><span class="lz-k">3. HALF-OPEN (Nửa mở)</span><span class="lz-t">Gửi đúng 1 lượt dò (Probe)</span><span class="lz-d">Hết thời gian nghỉ &rarr; thả đúng 1 (hoặc vài) request dò sang hạ lưu. Thành công &rarr; đóng mạch về <code>CLOSED</code>; vẫn lỗi &rarr; bật lại <code>OPEN</code> ngay cho một chu kỳ nghỉ mới.</span></div>
</div>

<div class="note-ct"><p><strong>Cầu dao và chuỗi dự phòng đang chạy thật trên cuongthai.com:</strong> mọi lời gọi LLM đi qua một cổng chung kèm <strong>chuỗi dự phòng 3 cổng (Cổng 1 &rarr; Cổng 2 &rarr; Cổng 3)</strong> ngay trong cùng một lượt gọi để người học không thấy lỗi khi một đầu gặp trục trặc. Nếu một cổng trả lỗi xác thực (<code>401/403</code>), cầu dao tự cho cổng đó <strong>nghỉ 10 phút</strong> và cứ mỗi <strong>30 giây</strong> gửi một yêu cầu dò nhẹ; cổng sống lại thì lưu lượng tự quay về. Cũng nhớ thêm một bài học thực chiến nữa từ cuongthai.com: lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho "model hỏng", hoá ra là lỗi do <strong>tải chạy chồng</strong> với một phép đo khác — luôn kiểm tra xem có gì đang chạy chồng không trước khi kết tội dịch vụ hạ lưu!</p></div>

<p>Và trước khi viết bất kỳ đường lùi nào, hãy chốt bảng quy tắc <strong>Fail-Open (hỏng vẫn mở cửa cho qua) so với Fail-Closed (hỏng thì đóng cửa chặn lại)</strong> cho từng thành phần:</p>

<table>
  <thead>
    <tr>
      <th>Thành phần / Phụ thuộc</th>
      <th>Chế độ khi hỏng</th>
      <th>Vì sao?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cache Redis</strong> (danh sách phòng lab)</td>
      <td><strong>Fail-Open</strong> (đi vòng sang PostgreSQL)</td>
      <td>Đọc CSDL chậm thêm vài chục mili-giây vẫn tốt hơn chặn trắng toàn bộ người xem (nhớ kèm giới hạn đồng thời bảo vệ CSDL).</td>
    </tr>
    <tr>
      <td><strong>Trợ lý AI / Gợi ý khoá học tương tự</strong></td>
      <td><strong>Fail-Open / Degrade</strong> (ẩn hộp gợi ý hoặc trả FAQ tĩnh)</td>
      <td>Tính năng phụ trợ Tier 2; người học vẫn đọc bài và đặt phòng lab bình thường.</td>
    </tr>
    <tr>
      <td><strong>Xác thực (Auth) / Kiểm tra quyền (RBAC)</strong></td>
      <td><strong>Fail-Closed</strong> (từ chối bằng <code>503</code>)</td>
      <td>Để Fail-Open ở đây nghĩa là hễ kho phiên trục trặc thì ai cũng thành admin!</td>
    </tr>
    <tr>
      <td><strong>Sổ cái thanh toán &amp; Khoá đặt phòng/vé</strong></td>
      <td><strong>Fail-Closed</strong> (trả <code>503</code>, giữ idempotency key)</td>
      <td>Đoán bừa "cho đặt đại đi" sẽ gây đặt trùng ghế (double-booking) hoặc mất tiền (sẽ thiết kế sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Rate limiter phân tán</strong> (khi Redis chết)</td>
      <td><strong>Tuỳ đường dẫn</strong> (Fail-Open cho trang đọc công khai; fallback đếm cục bộ trong RAM / Fail-Closed cho đăng nhập OTP)</td>
      <td>Trang công khai vẫn sống; các điểm nóng dễ bị dò mật khẩu chuyển sang bộ đếm cục bộ từng máy (xem <a href="/courses/system-design/learn?lessonSlug=sysd-5-3-phan-tan">Bài 5.3</a>).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 — Mô phỏng Bão thử lại (Retry Storm) đấu với Retry Budget + Cầu dao ngắt mạch + Chuỗi dự phòng</h4>
<p>Chạy <code>chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code> (Node 22+, bộ sinh số giả ngẫu nhiên cố định hạt giống để kết quả tái lập 100%). Trong 60 giây với tải đều <code>100 req/s</code> (6.000 lượt gọi người dùng), dịch vụ gốc Primary chết hoàn toàn suốt 15 giây (<code>t=15s..30s</code>) rồi hồi phục lúc <code>t=30s</code> với ngưỡng chịu tải hồi phục <code>180 req/s</code>. So sánh Kịch bản A (retry ngây thơ ở cả 2 tầng: 1 gốc + 2 retry ở Edge &times; 1 gốc + 2 retry ở Service A = khuếch đại <code>9&times;</code>) với Kịch bản B (Retry Budget 10% + Circuit Breaker + Secondary Provider + Static Fallback):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs (trích phần lõi)</span>
<span class="tok-comment">// Kịch bản A: 2 tầng mỗi tầng retry RETRY_PER_HOP lần -&gt; khuếch đại (1 + R)^2 = 9x khi hạ lưu chết!</span>
<span class="tok-comment">// Kịch bản B: Retry Budget &lt;= 10% + Cầu dao (CLOSED -&gt; OPEN -&gt; HALF_OPEN) + Chuỗi dự phòng.</span>
<span class="tok-comment">// Thử đổi tham số: RETRY_PER_HOP=3 OUTAGE_SEC=20 CB_OPEN_SEC=5 node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</span>

if (cbState === 'OPEN' &amp;&amp; t &gt;= openUntilSec) {
  cbState = 'HALF_OPEN';
  transitions.push(&#96;t=&#36;{String(t).padStart(2)}s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)&#96;);
}
<span class="tok-comment">// Ở trạng thái CLOSED: chỉ cho phép tối đa 1 lượt retry nếu còn trong Retry Budget 10%;</span>
<span class="tok-comment">// sau CB_FAIL_THRESHOLD (5) lỗi liên tiếp -&gt; mở cầu dao OPEN trong CB_OPEN_SEC (10s).</span>
<span class="tok-comment">// Ở trạng thái OPEN: bỏ qua Primary hoàn toàn (0 call!) và chuyển sang Secondary -&gt; Static Fallback.</span></code></pre>

<p>Kết quả chạy thật từ <code>02-bao-thu-lai-va-cau-dao.mjs</code> trên máy soạn (macOS arm64, Node v26.8.1 — hạt giống cố định):</p>

<div class="out">=== MO PHONG BAO THU LAI (RETRY STORM) vs CAU DAO NGAT MACH (CIRCUIT BREAKER) ===
Tai: 100 req/s trong 60s (6000 request) | Primary chet hoan toan tu t=15s den t=30s (15s)

--- A. Khong phong thu (Retry 2 tang, khong CB) ---
  Nguoi dung thay OK     : 3975 / 6000 (66.25%)
  Nguoi dung thay LOI 5xx: 2025 (SLI kha dung = 66.25%)
  Call do xuong Primary  : 22800 tong | 13500 luc chet (9.000x so voi tai goc)
  Dinh call/s vao Primary: 900 req/s (nguong song lai = 180 req/s)
  Do tre phia nguoi dung : p50 = 72 ms | p99 = 2790 ms
  Thoi diem Primary on   : t=36s (tre 6s sau khi ha luu het su co)

--- B. Retry Budget 10% + Circuit Breaker + Fallback ---
  Nguoi dung thay OK     : 5944 / 6000 (99.07%)
    (Primary: 4000 | Secondary Failover: 1944 | Static Fallback: 56)
  Nguoi dung thay LOI 5xx: 0 (SLI kha dung = 100.00%)
  Call do xuong Primary  : 4011 tong | 11 luc chet (0.007x so voi tai goc)
  Dinh call/s vao Primary: 100 req/s (nguong song lai = 180 req/s)
  Do tre phia nguoi dung : p50 = 69 ms | p99 = 104 ms
  Thoi diem Primary on   : t=35s (tre 5s sau khi ha luu het su co)

=== NHAT KY CHUYEN TRANG THAI CAU DAO (KICH BAN B) ===
  t=15s: CLOSED -&gt; OPEN (sau 5 loi lien tiep; nghi 10s den t=25s)
  t=25s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)
  t=25s: HALF_OPEN -&gt; OPEN (probe that bai; tiep tuc nghi den t=35s)
  t=35s: OPEN -&gt; HALF_OPEN (gui 1 request do Primary)
  t=35s: HALF_OPEN -&gt; CLOSED (probe thanh cong! Mo lai luu luong)

So sanh chot: Cau dao giam 1227x luong request ban vao Primary dang chet (13500 -&gt; 11 call),
cat p99 tu 2790 ms xuong 104 ms va dua loi 5xx phia nguoi dung tu 2025 ve 0.</div>

<p>Hãy đọc các con số trên bằng con mắt người thiết kế hệ thống:</p>
<ul>
  <li><strong>Bão thử lại 9&times; và Trễ hồi phục (Kịch bản A):</strong> trong 15 giây sự cố, 1.500 lượt người dùng đã bị khuếch đại thành <strong>13.500 cuộc gọi</strong> giã thẳng vào Primary đang chết ở đỉnh <code>900 req/s</code>. Nguy hiểm hơn: ngay cả <em>sau khi</em> Primary đã sống lại lúc <code>t=30s</code>, làn sóng retry tồn đọng vẫn vượt ngưỡng <code>180 req/s</code> khiến Primary tiếp tục nghẽn đến tận <code>t=36s</code> (thêm 6 giây tự làm sập chính mình — hiện tượng <strong>metastable failure / hỏng tự duy trì</strong>) và kéo <code>p99</code> phía người dùng vọt lên <code>2.790 ms</code>!</li>
  <li><strong>Giảm 1.227&times; lưu lượng bắn vào máy chết và 0 lỗi 5xx (Kịch bản B):</strong> sau 5 lỗi liên tiếp (cộng 5 lượt retry nằm gọn trong ngân sách 10% = 10 cuộc gọi ở <code>t=15s</code>) và 1 lượt dò <code>HALF_OPEN</code> thất bại ở <code>t=25s</code>, cầu dao chỉ gửi đúng <strong>11 cuộc gọi</strong> xuống Primary suốt 15 giây sự cố. Độ trễ <code>p99</code> giữ ở <code>104 ms</code>, 1.944 lượt được Secondary gánh mượt và 56 lượt rơi về Static Fallback. Hãy để ý luôn đánh đổi trung thực của <code>CB_OPEN_SEC=10</code>: Primary sống lại lúc <code>t=30s</code>, nhưng lưu lượng vẫn ở lại Secondary tới lượt dò <code>HALF_OPEN</code> kế tiếp ở <code>t=35s</code> — rút ngắn thời gian nghỉ sẽ quay về Primary sớm hơn, đổi lại gửi nhiều lượt dò hơn khi hạ lưu đang chết.</li>
</ul>

<h3>4. Suy giảm có chủ đích ở tầm kiến trúc: phân tầng dịch vụ, vách ngăn và công tắc cắt tự động</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API &amp; System Design — 8.6 Tính sẵn sàng trong hợp đồng (2/2)</a>: ở tầng hợp đồng HTTP bạn đã tự viết <code>withLastGood</code> trả bản cũ kèm header <code>Age</code> và <code>LabFlow-Degraded: stale-data</code>, trả <code>503 DEPENDENCY_DOWN</code> cho thao tác ghi, tách rạch ròi <code>/health</code> (liveness) với <code>/ready</code> (readiness), và viết client tuân theo <code>Retry-After</code> trong ngân sách thời gian màn hình. Ở đây ta nâng lên <strong>tầm kiến trúc toàn sản phẩm</strong>: phân tầng mức sống còn (Tier 0/1/2), cô lập tài nguyên bằng vách ngăn (Bulkhead), và nối sổ cái ngân sách lỗi vào công tắc tắt tính năng tự động.</p></div>

<p>Khi đỉnh tải ập tới (07:00 sáng mở đăng ký phòng lab, một bài viết viral, hay sự cố một phần hạ tầng), bạn tuyệt đối không để một tính năng phụ trợ tranh chấp RAM/CPU/kết nối CSDL ngang hàng với luồng sống còn. Hãy phân mọi tính năng của <strong>LabFlow AI</strong> vào ba tầng ngay từ khâu thiết kế:</p>

<table>
  <thead>
    <tr>
      <th>Tầng ưu tiên</th>
      <th>Tính năng của LabFlow AI</th>
      <th>SLO mục tiêu</th>
      <th>Vách ngăn &amp; Luật suy giảm khi căng thẳng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tier 0 · Sống còn</strong></td>
      <td>Đăng nhập/Xác thực, Xem lịch phòng lab, Tạo/Huỷ lượt đặt phòng</td>
      <td><code>99,9%</code> (43,2 phút/tháng)</td>
      <td>Pool CSDL và khoang đồng thời (bulkhead) riêng. Không bao giờ cắt trừ khi máy sắp sập. Thao tác ghi Fail-Closed (<code>503</code>); danh mục đọc có thể trả bản cache cũ.</td>
    </tr>
    <tr>
      <td><strong>Tier 1 · Quan trọng</strong></td>
      <td>Lịch sử mượn thiết bị, Bảng cảm biến IoT thời gian thực, Tải tài liệu từ R2</td>
      <td><code>99,5%</code> (3,6 giờ/tháng)</td>
      <td>Trần đồng thời tách riêng. Khi CSDL chịu tải cao, kéo dài TTL cache hoặc giãn nhịp làm mới cảm biến từ 5 giây lên 60 giây.</td>
    </tr>
    <tr>
      <td><strong>Tier 2 · Phụ trợ / Nặng</strong></td>
      <td>Trợ lý AI giải đáp, Gợi ý phòng học tương tự, Bản tin sáng tự sinh, Xuất báo cáo CSV/PDF nặng</td>
      <td><code>99,0%</code> (7,2 giờ/tháng)</td>
      <td>Khoang Bulkhead nhỏ + <strong>Kill Switch (Công tắc cắt nhanh)</strong>. Là nhóm đầu tiên hạ cấp về FAQ tĩnh / model rẻ hơn / tạm dừng khi tốc độ đốt ngân sách Tier 0 tăng vọt hoặc tiền AI ngày chạm mức mềm (giống hệt chốt chi phí AI hai mức của cuongthai.com!).</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 — Tự tay dựng Vách ngăn + Chuỗi dự phòng + Sổ cái ngân sách lỗi bằng node:sqlite</h4>
<p>Chạy <code>chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</code> bằng <code>node:sqlite</code> tích hợp sẵn (Node 22.13+ chạy thẳng không cần cờ; bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Script ghi mọi sự kiện vào bảng <code>slo_events</code>, lưu trạng thái cầu dao trong <code>circuit_state</code>, giữ hai khoang vách ngăn độc lập (<code>TIER0_CORE</code> và <code>TIER2_AI</code>), chạy chuỗi dự phòng <code>ai_gateway_1 &rarr; ai_gateway_2 &rarr; static_fallback</code> (gặp <code>401</code> cho nghỉ 600 giây giống cuongthai.com), và tự động bật <code>FEATURE_FREEZE</code> + <code>tier2_kill_switch = 1</code> nguyên tử bên trong giao dịch <code>BEGIN IMMEDIATE</code> ngay khi Tier 0 đốt hết ngân sách lỗi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs (trích phần lõi)</span>
<span class="tok-comment">// Thử đổi ngưỡng ngân sách: BUDGET_ALLOWED_ERRORS=6 node chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Hai khoang vách ngăn tách biệt: lũ request AI ở Tier 2 không thể làm chết đói đặt phòng Tier 0</span>
const bulkheads = {
  TIER0_CORE: { limit: 6, inflight: 0, rejected: 0 },
  TIER2_AI: { limit: 2, inflight: 0, rejected: 0 },
};

<span class="tok-comment">// Sổ cái ngân sách lỗi nguyên tử trong SQLite: tự bật FEATURE_FREEZE + Kill Switch Tier 2 khi cạn ngân sách Tier 0</span>
function recordAndEvaluate(tsSec, tier, route, httpStatus, ok, degraded, providerUsed, latencyMs) {
  db.exec('BEGIN IMMEDIATE');
  try {
    insertEvent.run(tsSec, tier, route, httpStatus, ok ? 1 : 0, degraded ? 1 : 0, providerUsed, latencyMs);
    if (tier === 'TIER0_CORE' &amp;&amp; !ok) {
      const p = getPolicy.get();
      const used = p.budget_used_errors + 1;
      const nextPolicy = used &gt;= p.budget_allowed_errors ? 'FEATURE_FREEZE'
        : ((p.budget_allowed_errors - used) / p.budget_allowed_errors &lt;= 0.5 ? 'CAUTION' : 'NORMAL');
      const nextKillSwitch = used &gt;= p.budget_allowed_errors ? 1 : p.tier2_kill_switch;
      updatePolicy.run(nextPolicy, nextKillSwitch, used, tsSec);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">=== MO PHONG BO DIEU PHOI DO TIN CAY TREN NODE:SQLITE (LABFLOW AI) ===

[Pha 1 - t=10s] Van hanh binh thuong:
  Booking #1: Dat phong thanh cong (18 ms)
  AI #1     : Phuc vu qua ai_gateway_1

[Pha 2 - t=20s] Cong AI 1 tra 401 -&gt; cau dao mo 600s, tu failover sang Cong AI 2:
  AI #2     : Phuc vu qua ai_gateway_2
  AI #3     : Phuc vu qua ai_gateway_2 (da bo qua gw1, khong ton luot goi)
  AI #4     : Ca 2 cong hong -&gt; tra huong dan tinh (degraded=true)

[Pha 3 - t=40s] Vach ngan Bulkhead (2 luot AI cham chiem kin khoang Tier 2):
  AI #5 (luc khoang Tier 2 day): Khoang Tier 2 day -&gt; tu choi nhanh, khong anh huong Tier 0
  Booking #2 (Tier 0 song song): Dat phong thanh cong (18 ms)
  Booking #3 (Tier 0 song song): Dat phong thanh cong (18 ms)

[Pha 4 - t=100s] Su co bad deploy dot ngan sach loi Tier 0 (cho phep toi da 4 loi):
  Trang thai chinh sach SQLite: policy=FEATURE_FREEZE | tier2_kill_switch=1 | loi=4/4
  AI #6 (sau khi Kill Switch bat): Kill Switch dang bat -&gt; tra FAQ tinh ngay

[Pha 5 - t=630s] Sau rollback &amp; het 600s nghi cau dao: tat Kill Switch, do Half-Open cong AI 1:
  AI #7 (t=630s): ai_gateway_1 do Half-Open THANH CONG -&gt; dong cau dao lai

=== BAO CAO KIEM TOAN TRUY VAN TU SQLITE ===
  TIER0_CORE  | tong=7 | ok=3 (42.9%) | degraded=0 | avg=10.6 ms
  TIER2_AI    | tong=7 | ok=6 (85.7%) | degraded=3 | avg=267.3 ms

Trang thai cau dao cuoi cung (bang circuit_state):
  ai_gateway_1  | state=CLOSED    | open_until=   0s | reason=probe_recovered
  ai_gateway_2  | state=OPEN      | open_until=  90s | reason=http_503</div>

<p>Khi đưa vào dự án Node.js / Express + TypeScript thật, bạn bọc đúng chuỗi dự phòng và công tắc cắt đó thành một hàm mỏng quanh mọi lời gọi ra ngoài (đoạn mã TypeScript dưới đây không chạy trực tiếp trong bài vì cần ứng dụng Express và khoá cổng thật; hành vi cầu dao, vách ngăn và sổ cái ngân sách lỗi tương đương đã chạy thật ở Demo 2 và Demo 3 phía trên). Nếu bạn làm thêm với Spring Boot, các đội Java triển khai đúng ranh giới cầu dao và vách ngăn này quanh service client theo kiểu khai báo (ví dụ qua thư viện Resilience4j):</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/resilience/gateway-chain.ts (mã TypeScript minh hoạ — cần Express + khoá cổng thật)</span>
export type GatewayConfig = { id: string; url: string; apiKey: string; timeoutMs: number };
type BreakerState = { failures: number; openUntil: number; probing: boolean };

const breakers = new Map&lt;string, BreakerState&gt;();

export async function callLlmWithFailover(
  chain: GatewayConfig[],
  prompt: string,
  opts: { tier2KillSwitch: boolean; staticFallback: string; totalBudgetMs?: number; failThreshold?: number }
): Promise&lt;{ text: string; provider: string; degraded: boolean }&gt; {
  if (opts.tier2KillSwitch) {
    return { text: opts.staticFallback, provider: 'kill_switch', degraded: true };
  }
  const deadlineAt = Date.now() + (opts.totalBudgetMs ?? 20_000);
  const failThreshold = opts.failThreshold ?? 5;

  for (const gw of chain) {
    const now = Date.now();
    const remainingMs = deadlineAt - now;
    if (remainingMs &lt;= 0) break; <span class="tok-comment">// Cạn thời hạn tổng của request (Lớp 1)</span>

    let st = breakers.get(gw.id);
    if (!st) {
      st = { failures: 0, openUntil: 0, probing: false };
      breakers.set(gw.id, st);
    }
    if (st.openUntil &gt; now || st.probing) continue; <span class="tok-comment">// Đang OPEN hoặc đã có 1 probe HALF_OPEN đang chạy -&gt; bỏ qua</span>

    const isProbe = st.openUntil &gt; 0;
    if (isProbe) st.probing = true; <span class="tok-comment">// Khoá HALF_OPEN để chỉ đúng 1 request dò đi vào fetch</span>

    try {
      const res = await fetch(gw.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{gw.apiKey}&#96; },
        body: JSON.stringify({ prompt }),
        signal: AbortSignal.timeout(Math.min(gw.timeoutMs, remainingMs)), <span class="tok-comment">// Không vượt quá thời hạn tổng còn lại</span>
      });
      if (res.ok) {
        const data = (await res.json()) as { text: string };
        st.failures = 0;
        st.openUntil = 0;
        return { text: data.text, provider: gw.id, degraded: false };
      }
      <span class="tok-comment">// Khoá hệ thống 401/403 -&gt; mở ngay 10 phút; 5xx/429 -&gt; mở sau &gt;= N lỗi liên tiếp (hoặc probe hỏng); KHÔNG mở với 400/422!</span>
      if (res.status === 401 || res.status === 403) {
        st.failures = failThreshold;
        st.openUntil = Date.now() + 10 * 60_000;
      } else if (res.status &gt;= 500 || res.status === 429) {
        st.failures += 1;
        if (isProbe || st.failures &gt;= failThreshold) st.openUntil = Date.now() + 60_000;
      }
    } catch {
      st.failures += 1;
      if (isProbe || st.failures &gt;= failThreshold) st.openUntil = Date.now() + 60_000; <span class="tok-comment">// Timeout hoặc lỗi mạng</span>
    } finally {
      if (isProbe) st.probing = false;
    }
  }
  return { text: opts.staticFallback, provider: 'static_fallback', degraded: true };
}</code></pre>

<h3>5. Khi ngân sách lỗi cạn: bàn giao sang Ứng phó sự cố (Incident Response)</h3>

<p>Thiết kế hệ thống giỏi giúp thu nhỏ <strong>bán kính ảnh hưởng (blast radius)</strong> và ngăn sụp đổ dây chuyền, nhưng không bản thiết kế nào xoá sổ được 100% sự cố. Ngay khoảnh khắc cảnh báo tốc độ đốt kêu vang — như 14,4&times; trong 1 giờ hay lỗi 502 bùng phát ngay sau deploy — bạn bước qua cây cầu từ <strong>System Design</strong> sang <strong>Incident Response (Ứng phó sự cố &amp; trực on-call)</strong>. Hai mảng này khép thành một vòng tròn cải tiến liên tục:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Phát hiện</span><span class="lz-t">Cảnh báo tốc độ đốt bật</span><span class="lz-d">Bộ dò từ ngoài hoặc cảnh báo burn rate đa cửa sổ phát hiện cháy ngân sách chỉ sau vài phút (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Cầm máu</span><span class="lz-t">Khôi phục người dùng trước</span><span class="lz-d">Phân mức nghiêm trọng (SEV1–SEV4), gạt Kill Switch Tier 2 hoặc lùi ngay về ảnh chạy tốt gần nhất (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a>) — cầm máu <em>trước khi</em> đào sâu nguyên nhân gốc.</span></div>
  <div class="lz-step"><span class="lz-k">3. Xác nhận</span><span class="lz-t">Kiểm khói &amp; Hồi phục</span><span class="lz-d">Xác minh các route cốt lõi trả 200 (không còn 404/502, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy VPS 7.4</a>) và tốc độ đốt lỗi rơi về 0.</span></div>
  <div class="lz-step"><span class="lz-k">4. Học bài học</span><span class="lz-t">Mổ xẻ không đổ lỗi (Blameless Postmortem)</span><span class="lz-d">Ghi lại dòng thời gian, nguyên nhân gốc và <strong>rào chắn cấu trúc còn thiếu</strong> — không đổ tội cho cá nhân đã vô tình bấm nhầm nút mà hệ thống cho phép (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Observability 11.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">5. Gia cố</span><span class="lz-t">Đưa ngược vào Kiến trúc</span><span class="lz-d">Mọi sự cố thật của cuongthai.com đều biến thành chốt chặn tự động: smoke-test chặn 404 sau 02/07, script deploy tuần tự sau 03/07, chốt kiểm ảnh trước khi đẩy + job dọn đĩa hằng tuần sau 18/08, và hộp cát R2/email sau 10/10.</span></div>
</div>

<div class="callout warn"><p><strong>Học chuyên sâu về trực ca và ứng phó sự cố:</strong> bạn sẽ học trọn bộ quy trình vận hành sự cố bài bản — ma trận phân mức SEV1–SEV4, thiết kế lịch trực on-call, viết runbook chạy được, các vai trò trong phòng chiến sự, trang trạng thái, cầm máu bằng feature flag và mổ xẻ không đổ lỗi — ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (ví dụ: phân mức ở <a href="/courses/incident-response/learn?lessonSlug=ir-1-3-phan-muc">1.3 Ma trận SEV1–SEV4</a>, runbook ở <a href="/courses/incident-response/learn?lessonSlug=ir-3-1-khac-nhau">3.1 Runbook và playbook</a>, và kỹ thuật cầm máu ở <a href="/courses/incident-response/learn?lessonSlug=ir-6-2-cam-mau">6.2 Cầm máu</a>). Ngay bây giờ bạn cũng có thể đọc bốn sự cố thật của chính web này trong <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability — 11.3 Đọc bốn sự cố THẬT</a> và kiểm chứng sao lưu phục hồi thật trong <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS — 10.4 Bằng chứng DUY NHẤT là một cú phục hồi</a>.</p></div>

<h3>6. Nếu… thì sao? Và góc kẻ xấu (Lợi dụng đường lùi và đốt ngân sách lỗi)</h3>

<p>Trước khi đưa bất kỳ cơ chế chịu hỏng nào lên production, hãy tự hỏi ba câu "nếu… thì sao" và soi qua góc nhìn kẻ xấu:</p>

<ul>
  <li><strong>Nếu cả 3 cổng AI "dự phòng" thật ra đều đi thuê lại từ cùng một nhà cung cấp gốc phía sau?</strong> Chuỗi dự phòng lúc đó chỉ còn là cảm giác an toàn giả: hễ nhà cung cấp gốc trục trặc là Cổng 1, 2, 3 cùng chết một lượt (<strong>Shared Fate ẩn</strong>). Hãy xác minh nguồn cung độc lập thật sự và luôn giữ một đường lùi cục bộ không cần AI (FAQ tĩnh hoặc mẫu có sẵn).</li>
  <li><strong>Nếu đường lùi (fallback) của bạn suốt 8 tháng chưa từng chạy thử một lần nào?</strong> Tài liệu <em>Amazon Builders' Library</em> cảnh báo rất rõ về <em>bẫy đường lùi chưa được kiểm thử</em>: tới ngày sự cố thật xảy ra, code fallback chạm vào một cột CSDL đã đổi tên từ 4 tháng trước, hoặc bất ngờ gánh 100% lưu lượng nên tràn RAM, thậm chí chậm hơn cả đường chính! Hãy tập dượt fallback định kỳ trên staging hoặc qua bài kiểm nhỏ.</li>
  <li><strong>Nếu một ngày ra mắt lớn hoàn toàn không có suy giảm có chủ đích hay kiểm soát lượt vào?</strong> Lịch sử có những bài học đắt giá: khi <strong>HealthCare.gov</strong> ra mắt ngày 1/10/2013 và khi <strong>Ticketmaster</strong> mở bán trước vé tour Taylor Swift ngày 15/11/2022, lượng truy cập khổng lồ đã đè bẹp hệ thống thiếu cô lập tải và thiếu đường lùi mượt, dẫn tới tê liệt diện rộng ngay ở các luồng chính.</li>
</ul>

<p>Giờ hãy đội chiếc mũ <strong>kẻ xấu (attacker)</strong> — vì các cơ chế chịu hỏng cấu hình ẩu có thể bị quay ngược lại làm vũ khí tấn công chính bạn:</p>

<ol>
  <li><strong>Đầu độc Cầu dao (Circuit-Breaker Poisoning / Tự DoS mình):</strong> nếu cầu dao của bạn đếm nhầm lỗi <em>từ phía client</em> (<code>400 Bad Request</code>, <code>404 Not Found</code>, <code>422 Validation Error</code>) hoặc đặt ngưỡng quá nhạy kiểu "3 lỗi là ngắt 10 phút", kẻ xấu chỉ cần gửi 5 request sai định dạng là tự tay tắt luôn tính năng đó cho toàn bộ người dùng thật! <strong>Cách phòng:</strong> chỉ tính lỗi hạ tầng/mạng (<code>5xx</code>, timeout, đứt kết nối, và <code>401/403</code> của khoá hệ thống phía upstream) trên một cỡ mẫu đủ ý nghĩa (vd &ge; 20 request trong cửa sổ 10 giây với tỉ lệ lỗi &ge; 50%, hoặc probe riêng kiểm tra khoá).</li>
  <li><strong>Khuếch đại bão thử lại (Retry Amplification Attack):</strong> kẻ xấu cố tình làm chậm một endpoint nặng (hoặc gây mất gói ngắn) để kích frontend và các tầng backend của bạn đồng loạt retry 3&times;–5&times; cùng nhịp, biến một đòn đánh nhỏ thành cú tự DDoS khổng lồ. <strong>Cách phòng:</strong> áp trần <strong>Retry Budget (&le; 10%)</strong>, thêm <strong>Full Jitter</strong>, và chỉ retry ở <em>một tầng duy nhất</em>.</li>
  <li><strong>Lợi dụng cơ chế Fail-Open ở lớp bảo mật:</strong> nếu kỹ sư lỡ cấu hình kiểm tra phân quyền, giới hạn chống dò mật khẩu đăng nhập, hay kiểm tra hạn mức ví theo kiểu <strong>Fail-Open</strong> khi Redis mất kết nối, kẻ tấn công chỉ cần đánh sập Redis để đi thẳng qua cửa không cần kiểm soát! <strong>Cách phòng:</strong> nguyên tắc bất di bất dịch — xác thực, phân quyền, toàn vẹn thanh toán và chặn lạm dụng nhạy cảm luôn <strong>Fail-Closed</strong> (hoặc lùi về bộ giới hạn cục bộ trong RAM), không bao giờ mở cửa thả trôi.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên rằng một lượt thăm dò <code>/health</code> (liveness) có kiểm tra PostgreSQL sẽ biến một cú giật CSDL thành bão khởi động lại.</strong> Dù bạn đã thấy liveness vs readiness ở khoá API Design, trong kiến trúc chịu hỏng vẫn phải nhấn mạnh lại: nếu Docker hoặc Kubernetes khởi động lại toàn bộ container backend mỗi khi PostgreSQL chậm vài giây, bạn tự tay xoá sạch cache trong RAM, mất luôn đường lùi dữ liệu cũ, và dội một cơn sóng kết nối lại vào đúng lúc PostgreSQL đang cố hồi phục (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability — 8.2 Lượt thăm dò liveness khởi động lại một dịch vụ khoẻ mạnh</a>).</p></div>

<h3>7. Ở công ty làm thế nào</h3>

<p>Trong các công ty phần mềm thực tế (và trong tài liệu thiết kế bạn sẽ viết ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>), SLO và kiến trúc chịu hỏng không nằm trong đầu một cá nhân mà là tài liệu cụ thể được duyệt trước khi code lên production:</p>
<ul>
  <li><strong>Chính sách Ngân sách lỗi có chữ ký hai bên:</strong> Tech Lead và Product Manager thống nhất một bản chính sách 1 trang (như mẫu YAML bên dưới) trước ngày ra mắt. Lúc ngân sách về 0, không ai tranh cãi cảm tính — cứ theo luật đã ký mà làm.</li>
  <li><strong>Bảng Phụ thuộc &amp; Bán kính ảnh hưởng (Dependency &amp; Blast-Radius Table) trong mọi Design Doc:</strong> mỗi tính năng mới bắt buộc liệt kê mọi phụ thuộc gọi tới, đánh dấu Cứng hay Mềm, timeout bao nhiêu ms, retry thế nào, cầu dao mở ra sao và chế độ Fail-Open/Fail-Closed.</li>
  <li><strong>Ngày tập trận (Game Day) &amp; Tiêm lỗi có kiểm soát:</strong> mỗi quý trên môi trường staging (hoặc lát cắt canary nhỏ), đội kỹ thuật chủ động tắt Redis, rút khoá API cổng 1, hoặc thêm trễ 500 ms vào CSDL để kiểm chứng vách ngăn, fallback và cảnh báo burn rate chạy đúng như trên giấy.</li>
  <li><strong>Khoanh vùng bán kính ảnh hưởng bằng kiến trúc Cell:</strong> ở quy mô rất lớn (sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5</a>), những hãng như AWS cô lập từng nhóm khách hàng vào các <em>cell</em> độc lập — bản chất là một vách ngăn Bulkhead ở tầm toàn cụm để lỗi ở Cell 1 không bao giờ lan sang Cell 2–20.</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># docs/slo-policy/labflow-error-budget-policy.yaml (mẫu chính sách minh hoạ — không chạy trực tiếp)</span>
service: labflow-core-api
owner_team: backend-platform
rolling_window_days: 30

slos:
  - name: tier0-booking-availability
    tier: TIER0_CORE
    sli: "count(http_status &lt; 500 AND latency_ms &lt;= 500) / count(valid_requests)"
    target_pct: 99.9              <span class="tok-comment"># 43,2 phút ngân sách lỗi / 30 ngày</span>
    burn_rate_alerts:             <span class="tok-comment"># Chỉ báo động khi CẢ HAI window VÀ short_window vượt burn_rate</span>
      - { window: "1h",  short_window: "5m",  burn_rate: 14.4, action: "PAGE_SEV1" }
      - { window: "6h",  short_window: "30m", burn_rate: 6.0,  action: "PAGE_SEV2" }
      - { window: "24h", short_window: "2h",  burn_rate: 3.0,  action: "TICKET_URGENT" }
      - { window: "72h", short_window: "6h",  burn_rate: 1.0,  action: "TICKET" }

policy_gates:
  remaining_gt_50_pct: "Cho phép phát hành tính năng bình thường"
  remaining_20_to_50_pct: "Bắt buộc canary rollout + cửa kiểm smoke-test"
  remaining_le_0_pct: "FEATURE_FREEZE + bật tier2_kill_switch tới khi ngân sách trượt &gt; 10% và xong postmortem"

dependencies:
  - { name: postgresql-primary, type: HARD_SYNC, timeout_ms: 2000, mode: FAIL_CLOSED }
  - { name: redis-cache,        type: SOFT_SYNC, timeout_ms: 150,  mode: FAIL_OPEN }
  - { name: email-provider,     type: ASYNC_QUEUE, timeout_ms: 5000, mode: RETRY_IN_OUTBOX }
  - { name: llm-gateway-chain,  type: TIER2_OPTIONAL, timeout_ms: 15000, mode: CIRCUIT_BREAKER_PLUS_STATIC_FALLBACK }</code></pre>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Intern / Fresher — "Endpoint đặt phòng của em gọi đồng bộ 3 dịch vụ khác, mỗi dịch vụ đều có SLO 99,9%. Vậy endpoint của em có đạt 99,9% không? Em cải thiện bằng cách nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không. Phụ thuộc đồng bộ nối tiếp nhân xác suất với nhau: <code>0,999 &times; 0,999 &times; 0,999 = 99,70%</code> (~2,16 giờ hỏng mỗi 30 ngày thay vì 43,2 phút). Để cải thiện mà không tốn tiền máy vô ích, trước hết cần đẩy các việc không bắt buộc (gửi email, thống kê, thông báo) sang hàng đợi bất đồng bộ, biến cache/phụ trợ sang Fail-Open, và chỉ đầu tư dự phòng cho đường nóng tối giản còn lại.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu một trong 3 dịch vụ đó là Thanh toán thì em có đẩy sang bất đồng bộ được không?" (Giải thích: có thể tách <em>lúc chờ HTTP</em> bằng trạng thái <code>pending</code> + webhook + idempotency key để người dùng nhận phản hồi trung thực "đang xử lý" thay vì treo socket, nhưng về tính đúng đắn tiền bạc vẫn phải giữ chế độ Fail-Closed.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "SLO là trung bình cộng 3 dịch vụ = 99,9%" hoặc vội hô "dựng Kubernetes Multi-Region!" mà chưa chịu cắt phụ thuộc đồng bộ thừa.</li>
    </ul>
  </li>
  <li><strong>Junior &rarr; Mid (1–2 năm) — "Vì sao chạy 2 container Docker của cùng một app Express KHÔNG biến độ sẵn sàng từ 99,9% thành 99,9999%?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Công thức song song <code>1 - (1 - A)^2</code> giả định hai bản hỏng hoàn toàn độc lập. Ngoài đời, hai container đó dính nhiều <strong>miền lỗi chung (Shared Fate)</strong>: chung phần cứng/đĩa của cùng một VPS, chung một PostgreSQL Primary, chung DNS/proxy, và chung một lượt deploy đồng loạt (một Dockerfile lỗi hay câu migration khoá bảng sẽ giết cả hai container trong đúng một giây). Dự phòng thật đòi hỏi tách miền lỗi (khác máy/khác AZ) <em>và</em> triển khai cuốn chiếu/canary kèm smoke-test.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Tại sao một bản migration lỗi vẫn đánh sập được cả cụm Multi-AZ?" (Vì Multi-AZ chỉ chống hỏng phần cứng/mất điện ở một trung tâm dữ liệu, không chống lỗi logic hay câu lệnh DDL khoá bảng — việc đó cần migration tương thích ngược expand-contract và bản sao lưu đã phục hồi thử.)</li>
      <li><em>Lỗi hay gặp:</em> Đánh đồng "2 container = High Availability" mà quên mất 1 VPS, 1 CSDL hay deploy lỗi đồng loạt.</li>
    </ul>
  </li>
  <li><strong>Junior &rarr; Mid (1–2 năm) — "API AI hoặc cổng thanh toán bên thứ ba bỗng chậm từ 200 ms lên 15 giây. Điều gì xảy ra với phần còn lại của backend nếu không có Bulkhead và Circuit Breaker?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Theo Định luật Little (<code>L = &lambda; &times; W</code>), độ trễ tăng 75 lần làm số request đang treo tăng vọt 75 lần, lấp kín socket, pool kết nối CSDL và luồng xử lý. Nếu nhiều tầng cùng retry không kiểm soát thì sinh bão thử lại, kéo chết cả những endpoint Tier 0 hoàn toàn không liên quan như đăng nhập hay xem lịch. Cách chặn là đặt timeout có hạn, áp Retry Budget (&le; 10%), lắp Circuit Breaker để ngắt nhanh/failover, và dựng Bulkhead giới hạn số lượt đồng thời riêng cho tích hợp ngoài đó.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Lỗi HTTP 400 có nên làm mở cầu dao không?" (Tuyệt đối không! Chỉ tính lỗi hạ tầng/mạng 5xx, timeout hoặc 401/403 từ khoá hệ thống; nếu tính 400 thì lỗi phía client hoặc kẻ xấu sẽ đầu độc cầu dao tắt dịch vụ của mọi người.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "em tăng timeout lên 60 giây và cho retry 5 lần" — cách làm khiến hệ thống sập dây chuyền nhanh và nặng hơn gấp nhiều lần!</li>
    </ul>
  </li>
  <li><strong>Mid &rarr; Senior (3+ năm) — "Mới ngày 15 của tháng mà dịch vụ đã đốt sạch 100% ngân sách lỗi, nhưng Product Manager vẫn cần ra gấp một tính năng mới cho chiến dịch marketing chiều thứ Sáu. Bạn xử lý ra sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước hết dựa trên <strong>Error Budget Policy</strong> đã thống nhất trước thay vì tranh cãi cá nhân: trình bày rõ rủi ro cụ thể bằng con số (nguy cơ vi phạm SLA hoặc biến đợt tăng tải marketing thành sự cố công khai). Thứ hai, đưa ra giải pháp kỹ thuật giảm rủi ro thay vì chỉ nói "không": bọc tính năng sau <strong>feature flag / Kill Switch Tier 2</strong>, cô lập qua <strong>Bulkhead</strong> không ghi chung bảng nóng của Tier 0, mở canary 5% kèm kế hoạch rollback dưới 2 phút đã chạy thử, hoặc đề nghị cấp quản lý ký ngoại lệ SLO rõ ràng kèm cam kết dành tuần kế tiếp trả nợ độ tin cậy.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu tháng nào lãnh đạo cũng bỏ qua luật đóng băng thì điều đó nói lên điều gì về SLO hiện tại?" (Hoặc SLO đang đặt quá chặt so với nhu cầu thật của kinh doanh — vd đặt 99,99% khi khách chỉ cần 99,9% — hoặc tổ chức chưa thật sự cam kết văn hoá SRE.)</li>
      <li><em>Lỗi hay gặp:</em> Hoặc gật đầu deploy bừa không có rào chắn, hoặc tỏ thái độ cứng nhắc ("luật cấm rồi, nghỉ") mà không đề xuất phương án khoanh vùng rủi ro.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code>, sau đó chạy lại với <code>SLO_TARGET=99.95 SHARED_DEPLOY_AVAIL=0.9999 LLM_PROVIDERS=3 node chay/sysd-1-4-slo-budget/01-toan-hoc-slo-va-phu-thuoc.mjs</code>. Ghi lại Kịch bản 3c (đường AI) tiết kiệm thêm bao nhiêu phút/tháng khi có 3 cổng dự phòng độc lập, và Kịch bản 4 có còn đạt <code>99,95%</code> không.</li>
    <li>Chạy <code>node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code> để nhìn tận mắt bão thử lại <code>9,000x</code>. Giờ thử <code>RETRY_PER_HOP=3 CB_OPEN_SEC=5 node chay/sysd-1-4-slo-budget/02-bao-thu-lai-va-cau-dao.mjs</code>: có bao nhiêu cuộc gọi dội xuống Primary đang chết ở Kịch bản A (<code>16&times;</code>!), và ở Kịch bản B Primary quay lại phục vụ sớm hơn mấy giây khi <code>CB_OPEN_SEC</code> giảm từ <code>10</code> xuống <code>5</code>?</li>
    <li>Chạy <code>node chay/sysd-1-4-slo-budget/03-vach-ngan-va-suy-giam-sqlite.mjs</code> (Node 22.13+; nếu dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code>). Chạy lại với <code>BUDGET_ALLOWED_ERRORS=6</code> và quan sát vì sao Pha 4 chỉ chuyển sang <code>CAUTION</code> chứ chưa bật <code>FEATURE_FREEZE</code> và <code>tier2_kill_switch</code>.</li>
    <li>Mở dự án của chính bạn (hoặc LabFlow AI) và lập một bảng phụ thuộc 10 dòng phân loại 4 endpoint thật vào <code>TIER0_CORE</code> / <code>TIER1</code> / <code>TIER2</code>, ghi rõ mỗi phụ thuộc là <code>HARD_SYNC</code>, <code>SOFT_SYNC</code> hay <code>ASYNC_QUEUE</code> và chế độ <code>FAIL_OPEN</code> hay <code>FAIL_CLOSED</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn có output chạy thật từ cả 3 script chứng minh được vì sao cắt phụ thuộc mềm vượt trội việc thêm container trên cùng VPS, cách cầu dao giảm tải bắn vào máy chết hơn 1.000 lần, và có bảng phân tầng Tier 0/1/2 + Fail-Open/Closed viết tay sẵn sàng mang sang <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error Budget Policy (Chính sách ngân sách lỗi)</span><span class="v">Bản thoả thuận ký trước biến phần ngân sách lỗi còn lại (<code>100% - SLO</code>) thành hành động phát hành cụ thể, tới mức đóng băng tính năng khi ngân sách về 0.</span></div>
  <div class="kv"><span class="k">Burn Rate (Tốc độ đốt ngân sách)</span><span class="v">Tốc độ tiêu thụ ngân sách lỗi so với khung SLO (<code>tỉ_lệ_lỗi / (1 - SLO)</code>); mức 14,4&times; đốt 2% ngân sách 30 ngày chỉ trong 1 giờ.</span></div>
  <div class="kv"><span class="k">Correlated Failure / Shared Fate (Lỗi chung số phận)</span><span class="v">Tình trạng nhiều bản tưởng như dự phòng song song lại chết cùng một giây vì dùng chung VPS, CSDL, mạng, bản deploy lỗi hoặc nhà cung cấp gốc.</span></div>
  <div class="kv"><span class="k">Circuit Breaker (Cầu dao ngắt mạch)</span><span class="v">Cơ chế 3 trạng thái (<code>CLOSED &rarr; OPEN &rarr; HALF_OPEN</code>) ngắt gọi sang hạ lưu đang hỏng để chuyển dự phòng nhanh và cho hạ lưu có thời gian hồi phục.</span></div>
  <div class="kv"><span class="k">Bulkhead (Vách ngăn tài nguyên)</span><span class="v">Cô lập giới hạn đồng thời, pool kết nối hoặc hàng đợi theo tầng ưu tiên để một tính năng quá tải không làm chết đói luồng sống còn.</span></div>
  <div class="kv"><span class="k">Retry Storm &amp; Retry Budget (Bão &amp; Ngân sách thử lại)</span><span class="v">Thử lại chồng chéo qua nhiều tầng khuếch đại tải thành tự DDoS — chặn bằng cách giới hạn tổng lượt thử lại (&le;10% lưu lượng) kèm Full Jitter.</span></div>
  <div class="kv"><span class="k">Fail-Open vs Fail-Closed (Hỏng mở cửa vs Hỏng đóng cửa)</span><span class="v">Quyết định khi một phụ thuộc chết thì cho đi vòng suy giảm an toàn (cache, gợi ý) hay chặn cứng để giữ đúng đắn (xác thực, thanh toán, giữ chỗ).</span></div>
  <div class="kv"><span class="k">Blameless Postmortem (Mổ xẻ sự cố không đổ lỗi)</span><span class="v">Quy trình phân tích sau sự cố tập trung vá lỗ hổng kiến trúc/quy trình thay vì quy trách nhiệm cá nhân người vô tình gây ra.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Mỗi "số 9" thêm vào đòi hỏi gấp 10 lần kỷ luật và hạ tầng:</strong> <code>99,9%</code> cho phép <code>43,2 phút/30 ngày</code> (~6 vụ 7 phút như sự cố nhầm Dockerfile 18/08/2026 của cuongthai.com); <code>99,99%</code> chỉ còn <code>4,32 phút</code> — một cú nhầm 7 phút là âm 162% ngân sách cả tháng.</li>
  <li><strong>Ngân sách lỗi điều khiển nhịp ship, tốc độ đốt điều khiển cảnh báo:</strong> kết hợp Error Budget Policy ký trước (Bình thường &rarr; Thận trọng &rarr; Đóng băng tính năng) với cảnh báo đa cửa sổ – đa tốc độ đốt ghép cửa sổ dài + ngắn bằng <code>AND</code> (<code>14,4&times;</code> trên <code>1h + 5m</code> gọi dậy ngay; <code>1&times;</code> trên <code>72h + 6h</code> mở ticket).</li>
  <li><strong>Phụ thuộc nối tiếp nhân xác suất và Shared Fate phá vỡ ảo tưởng song song:</strong> cắt phụ thuộc mềm (Email &rarr; Queue, Redis &rarr; Fail-Open, tách AI) giảm thời gian hỏng dự kiến của LabFlow <strong>6,5 lần</strong> ngay trên cùng một VPS, trong khi bật 2 container trên 1 VPS hầu như không giúp ích.</li>
  <li><strong>Xếp 5 lớp phòng thủ để chặn sập dây chuyền:</strong> timeout có hạn, Retry Budget một tầng (&le;10%) + Full Jitter, Circuit Breaker (giảm <strong>1.227 lần</strong> request dội vào Primary đang chết và kéo <code>p99</code> từ <code>2.790 ms</code> xuống <code>104 ms</code>), Bulkhead cô lập khoang, và phân loại Fail-Open/Fail-Closed.</li>
  <li><strong>Suy giảm theo tầng sản phẩm chứ không chỉ ở mã HTTP:</strong> tách Tier 0 đặt phòng khỏi Tier 2 AI/báo cáo bằng vách ngăn riêng, chuỗi dự phòng và công tắc cắt tự động nối với sổ cái ngân sách lỗi lưu bền.</li>
  <li><strong>Khép vòng với Ứng phó sự cố (Incident Response):</strong> khi ngân sách cháy nhanh, cầm máu trước (Kill Switch / rollback), rồi biến mọi postmortem thành chốt chặn kiến trúc vĩnh viễn — tiếp theo bạn sẽ gom trọn cả bốn bài Chương 1 vào <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">Lab 1</a> trước khi bắt đầu hành trình mở rộng từ một VPS lên một triệu người dùng ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chương 2</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk, SLOs &amp; Handling Overload</span><span class="lc-sub">Tài liệu gốc miễn phí của Google về ngân sách lỗi, vì sao 100% là mục tiêu sai, sập dây chuyền và postmortem không đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library — Timeouts, Retries, Backoff with Jitter &amp; Fallback</span><span class="lc-sub">Chuỗi bài kỹ thuật thực chiến từ các kiến trúc sư trưởng AWS về chặn bão thử lại, bẫy fallback chưa kiểm thử và bảo vệ hệ thống khi quá tải.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Reducing the Scope of Impact with Cell-Based Architecture</span><span class="lc-sub">Xem cách tư duy vách ngăn (Bulkhead) và cô lập miền lỗi mở rộng tới kiến trúc Cell ở các hệ thống siêu lớn.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer — Availability in Numbers &amp; Fail-over Patterns</span><span class="lc-sub">Bảng tra cứu nhanh độ sẵn sàng theo số 9, công thức nối tiếp/song song và các mô hình dự phòng active-passive/active-active.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation — AbortSignal.timeout &amp; node:sqlite</span><span class="lc-sub">Tài liệu chính thức cho hàm cắt timeout chuẩn trên fetch và engine SQLite tích hợp dùng để dựng sổ cái ngân sách lỗi ở Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Capacity, Cost & SLO Audit (DormShuttle) & 🛠 Milestone 1|||1.5 — 🧪 Lab 1: Kiểm toán Năng lực, Chi phí & SLO (DormShuttle) & 🛠 Mốc dự án 1",
      slug: "sysd-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 1 qua bài lab thực chiến kiểm toán hệ thống xe buýt nội khu DormShuttle (ước lượng sóng 06:55 và 5 năm, Định luật Little + đo SQLite 30.000 dòng, mô hình chi phí TCO + chốt AI 4 lớp, toán học Shared Fate + Bulkhead/Circuit Breaker) và hoàn thành Mốc dự án 1.",
      content: `
${G01_5}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Lab &amp; Project Milestone 1</span>
<h2>Lab 1 &amp; Milestone 1: Audit capacity, bottlenecks, TCO cost, and SLOs before scaling</h2>
<p class="lead">Numbers on slides feel easy until a real morning rush crushes your database pool, an S3 egress bill blows past your compute budget, or a hidden shared-fate dependency wipes out your monthly error budget in seven minutes. In this lab you audit a flawed campus shuttle platform (<strong>DormShuttle</strong>), repair four Chapter 1 defects in runnable Node.js + SQLite code, and ship <strong>Project Milestone 1</strong> for your own course-long topic.</p>

<div class="callout ok"><p><strong>Synthesis of Chapter 1:</strong> This lab combines every method from <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1 (Measured estimation &amp; 5-year storage)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2 (Little's Law &amp; the 5 bottleneck types)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3 (VPS vs cloud vs managed TCO &amp; LLM guardrails)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4 (SLOs, Shared Fate &amp; Design for Failure)</a>. If you already studied foundational latency, load testing, connection pooling, zero-egress storage, or SLO contracts in <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API Design 8.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">8.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">8.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">8.6</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>, or <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, this lab pushes all four dimensions together into one end-to-end architectural decision. The sample scenario (<strong>DormShuttle</strong>) is deliberately <em>not</em> one of the five suggested course topics and differs from UniPrint in <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> so it teaches the moves without handing you the answers for your own Milestone 1.</p></div>

<h3>1. Real-world brief &amp; Lab 1 assignment: Save DormShuttle before semester launch</h3>
<p>Think of Chapter 1 like planning a campus canteen before opening week: knowing the <em>daily average</em> of bowls sold does not save you when 4,500 hungry students arrive in the exact same 15-second rush at 06:55, your cashier stalls 380 ms per ticket calling an external phone line, and your food bill hides a surprise delivery surcharge. Imagine your team is about to sign off on the infrastructure budget and launch plan for <strong>DormShuttle — a campus and tech-park shuttle booking, live bus GPS tracking, and AI route-assistant platform</strong> serving 12 dormitories:</p>
<ul>
  <li><strong>Users, GPS IoT &amp; morning surge:</strong> <code>30,000 DAU</code> (<code>75,000 MAU</code> at <code>2.5×</code>), averaging 12 reads (timetable/ticket views) and 2 writes (book/cancel) per student per day, with a <code>6×</code> rush-hour multiplier. Separately, <code>200 buses</code> send GPS pings every <code>5 seconds</code> around the clock (<code>40 writes/s</code>). Every morning at <code>06:55</code>, <code>4,500 students</code> (<code>15%</code> of DAU) tap "Book 07:15 bus" inside a <strong>15-second window</strong>. Traffic and fleet size are projected to grow <strong>+40%/year</strong> over 5 years.</li>
  <li><strong>Storage &amp; media profile:</strong> Each booking row is ~<code>280 bytes</code> logical; each GPS row is ~<code>140 bytes</code> logical; optimized API responses average <code>4 KB</code>. Dashcam clips and route-guide videos generate an assumed <code>140 GB/month</code> of outbound egress per <code>1,000 MAU</code>.</li>
  <li><strong>Database pool &amp; hot endpoint:</strong> The backend runs a <code>10-connection</code> PostgreSQL pool. Right now, <code>POST /api/rides/book</code> calls an external map/ETA HTTP service (<code>380 ms</code>) <em>inside</em> the database transaction (plus <code>20 ms</code> booking SQL), while lightweight baseline queries (indexed reads + single-row GPS inserts) average <code>5 ms</code> SQL. Meanwhile, <code>GET /api/schedules/search</code> scans 30,000 rows without an index, fetches a long <code>driver_note</code> column with no <code>LIMIT</code>, and runs synchronous <code>gzipSync(level: 9)</code> on the Node.js event loop.</li>
  <li><strong>Cost &amp; AI assistant:</strong> Students average 2 AI route-helper sessions/MAU/month (5 tool-calling turns each). A teammate priced only a single <code>$48/month</code> VPS and ignored S3 egress, hidden <code>reasoning_tokens</code>, engineering ops hours (<code>$45/h</code>), and daily AI spend caps.</li>
  <li><strong>SLO wish list &amp; fragile dependency chain:</strong> Management asked for <code>99.99%</code> availability (<code>4.32 min/month</code>), while the booking path synchronously chains 7 runtime components: Edge (<code>99.99%</code>) → VPS Host (<code>99.95%</code>) → App (<code>99.95%</code>) → Single PostgreSQL (<code>99.95%</code>) → External Map API (<code>99.5%</code>) → AI Helper (<code>99.5%</code>) → SMS Gateway (<code>99.8%</code>), plus single-VPS manual deploy risk (<code>99.95%</code>). To "fix reliability", a junior developer proposed running 2 App containers on the <em>same</em> single VPS and averaged the 7 component percentages to claim <code>99.81%</code> (<code>99.8057%</code>)!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (1.1)</span><span class="lz-t">Surge QPS &amp; 5-year disk</span><span class="lz-d">Separate human traffic, 24/7 GPS IoT, and the 06:55 15s burst; apply +40%/yr compound growth, ×3 physical bloat, +2 backups, and 30-day hot GPS vs R2 cold archive.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (1.2)</span><span class="lz-t">Little's Law &amp; SQLite fix</span><span class="lz-d">Prove pool collapse (<code>λ_max = C / W</code>) when holding 380 ms HTTP inside a DB transaction, then optimize the 30,000-row SQLite endpoint with a composite index + <code>LIMIT 20</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (1.3)</span><span class="lz-t">TCO model &amp; 4-layer AI cap</span><span class="lz-d">Compare 3 options (VPS+R2 vs Cloud+S3+1LLM vs Managed+R2) by <code>$/1k MAU</code> and engineer-hour TCO, and build an atomic SQLite 4-layer AI budget ledger.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (1.4)</span><span class="lz-t">Shared Fate &amp; Failure drills</span><span class="lz-d">Compute serial &amp; Shared Fate math for 5 topologies, then run a real SQLite Bulkhead + Circuit Breaker + Error Budget <code>FEATURE_FREEZE</code> drill.</span></div>
</div>

<p><strong>Your 5 numbered deliverables for Lab 1:</strong></p>
<ol>
  <li><strong>Fix Gate 1 (Capacity &amp; 5-year storage):</strong> Compute human average QPS (<code>÷ 86,400</code>), separate 24/7 GPS IoT QPS (<code>200 / 5 = 40 req/s</code>), rush-hour baseline (<code>×6 + IoT</code>), the 06:55 surge (<code>4,500 / 15 = +300 req/s</code>), peak egress bandwidth in <code>Mbps</code> (<code>× 8 bits</code>), 5-year compound totals (<code>+40%/yr</code>), physical DB size (<code>×3</code> for indexes/MVCC/WAL) plus 2 full backups, and hot 30-day GPS storage inside PostgreSQL vs cold 5-year archive on R2.</li>
  <li><strong>Fix Gate 2 (Multi-workload Little's Law &amp; real endpoint measurement):</strong> Prove mathematically that keeping the <code>380 ms</code> map call inside a 10-connection DB transaction caps booking throughput at <code>25.0 req/s</code> (<code>17.5 req/s</code> at 70% safety) — needing <code>L_total = λ_book × W_book + λ_base × W_base = 120.0 + 0.35 = 120.3</code> connections during the 06:55 rush (with baseline reads + GPS at <code>W_base = 5 ms</code>). Show how moving the map call outside the transaction (keeping <code>W_book = 20 ms</code> unchanged) raises the booking ceiling 20× to <code>500.0 req/s</code> and drops total pool occupancy to <code>L_total = 6.00 + 0.35 = 6.35</code> connections (<code>&lt;= 7.0</code> at 70% safety). Then fix the 30,000-row <code>node:sqlite</code> endpoint using <code>CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)</code>, slim column selection, <code>LIMIT 20</code>, and removing synchronous <code>gzipSync(level: 9)</code> — verify with <code>EXPLAIN QUERY PLAN</code>.</li>
  <li><strong>Fix Gate 3 (5-layer cost, TCO &amp; 4-layer AI guard):</strong> Compare three illustrative plans at <code>75k MAU</code> (PA A: VPS + R2 + AI task routing; PA B: Cloud VM + S3 + 1 large LLM; PA C: Managed DB/Redis + R2 + AI task routing) on both raw infrastructure (<code>$/1k MAU</code>) and TCO including ops engineering hours (<code>$45/h</code>). Build a daily-scoped atomic SQLite ledger (<code>day TEXT NOT NULL</code>, <code>WHERE day = ?</code>, <code>PRAGMA busy_timeout = 5000</code> + <code>BEGIN IMMEDIATE</code>, following the 2-phase reserve-then-settle rule) enforcing all 4 layers: background AI OFF by default, per-user daily token cap, soft daily USD cap (cuts background jobs only), and hard daily USD cap.</li>
  <li><strong>Fix Gate 4 (SLO math, Shared Fate &amp; resilience drill):</strong> Replace the broken average formula with exact serial and Shared Fate math across 5 topologies (serial 7-component chain + single-VPS deploy → soft-dependency cut on 1 VPS → naive 2-App illusion → realistic 2-App on 1 VPS with Shared Fate → Multi-AZ + canary deploy) against a negotiated <code>99.9%</code> SLO (<code>43.20 min/30d</code>). Run a 4-phase SQLite drill enforcing bulkheads on both Tier 0 and Tier 2, Circuit Breaker opening on any non-200 response (<code>401/403 → 600s</code>, <code>5xx/timeout → 60s</code>, including failed <code>HALF_OPEN</code> probes) with failover to <code>AI_GW2</code>, and automatic <code>FEATURE_FREEZE + tier2_kill_switch</code> when Tier 0 burns its error budget.</li>
  <li><strong>Stress-test scale-up (4× DAU &amp; fleet):</strong> Re-run your reference script with <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45</code> to find the exact numerical threshold where a 10-connection single-database pool breaches 70% safety and triggers Chapter 2 scaling.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — averaging availability percentages or trusting daily-average QPS.</strong> Two fatal junior mistakes live right inside the starter script: (1) Looking at <code>4.86 req/s</code> average human QPS and sizing a tiny server when the real 06:55 rush + GPS IoT hits <strong><code>369.2 req/s</code> (76× higher!)</strong> — the exact failure pattern behind real-world synchronized launches like HealthCare.gov (Oct 1, 2013) and Ticketmaster's Taylor Swift presale overload (Nov 15, 2022). (2) Taking the arithmetic mean of the 7 runtime components (<code>99.8057%</code> ≈ <code>99.81%</code>) instead of multiplying them (<code>98.65%</code> = <code>584.71 min/month</code> of downtime — and <strong><code>98.60%</code> = <code>606.02 min/month</code></strong> once single-VPS manual deploy risk <code>99.95%</code> is included). In serial systems, reliability <em>always multiplies downward</em>.</p></div>

<h3>2. Starter code (real run) — watch all 4 Chapter 1 blind spots slip past</h3>
<p>Save the starter script below as <code>chay/sysd-1-5-lab/01-khung-bat-dau.mjs</code> and run it on Node 22.13+ or 23.4+ (if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code>). All reference cost rates, component availabilities, the 7 AI guard test events, and the 4 drill phases are already packed inside <code>brief</code> so you can focus purely on writing the formulas, SQL index, atomic ledger, and state machine without opening the solution to copy hidden constants. Notice how the script finishes cleanly with exit code 0 while approving a design that would crash at 06:55 on launch day:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-5-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Starter code (INTENTIONALLY CONTAINS 4 CHAPTER-1 DEFECTS) for DormShuttle Lab.</span>
<span class="tok-comment">// Run with: node chay/sysd-1-5-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Requires: Node 22.13+ (or 23.4+) for built-in node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// (Node 22.5-22.12 add flag: node --experimental-sqlite chay/sysd-1-5-lab/01-khung-bat-dau.mjs)</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';

<span class="tok-comment">// --- DORMSHUTTLE BRIEF (ALL ASSUMPTIONS &amp; SAMPLE DATA INCLUDED SO YOU CAN FIX ALL 4 TODOS) ---</span>
const brief = {
  <span class="tok-comment">// Gate 1 (Lesson 1.1): Traffic &amp; 5-year storage</span>
  dau: 30000,                  <span class="tok-comment">// 30,000 daily active students</span>
  mau: 75000,                  <span class="tok-comment">// 75,000 MAU (2.5x DAU)</span>
  readsPerUserDay: 12,         <span class="tok-comment">// 12 timetable/ticket views per student/day</span>
  writesPerUserDay: 2,         <span class="tok-comment">// 2 book/cancel writes per student/day</span>
  peakFactor: 6,               <span class="tok-comment">// Rush hour = 6x daily average</span>
  rushUsersInWindow: 4500,     <span class="tok-comment">// 4,500 students (15% DAU) tap book for 07:15 bus</span>
  rushWindowSec: 15,           <span class="tok-comment">// inside a 15-second window (06:55-06:55:15)</span>
  busCount: 200,               <span class="tok-comment">// 200 buses sending GPS 24/7</span>
  gpsIntervalSec: 5,           <span class="tok-comment">// 1 GPS row every 5s (40 req/s)</span>
  annualGrowthRate: 0.40,      <span class="tok-comment">// +40%/year over 5 years</span>
  avgRespKb: 4,                <span class="tok-comment">// 4 KB average response (after optimization)</span>
  gpsBytesPerRow: 140,         <span class="tok-comment">// logical size per GPS row</span>
  bookingBytesPerRow: 280,     <span class="tok-comment">// logical size per booking row</span>
  physicalMult: 3,             <span class="tok-comment">// x3 logical -&gt; physical (index + MVCC/bloat + WAL)</span>
  backupCopies: 2,             <span class="tok-comment">// +2 full backups</span>
  hotGpsDays: 30,              <span class="tok-comment">// 30-day hot GPS in PostgreSQL; older to R2</span>

  <span class="tok-comment">// Gate 2 (Lesson 1.2): Multi-workload Little's Law &amp; DB pool</span>
  dbPoolSize: 10,              <span class="tok-comment">// PostgreSQL connection pool</span>
  dbQuerySec: 0.02,            <span class="tok-comment">// 20 ms booking SQL transaction</span>
  baseDbQuerySec: 0.005,       <span class="tok-comment">// 5 ms baseline query (indexed read + single GPS insert)</span>
  extMapCallInsideTxSec: 0.38, <span class="tok-comment">// 380 ms external map HTTP call HELD INSIDE DB tx!</span>
  poolSafeUtil: 0.70,          <span class="tok-comment">// 70% safe pool ceiling (&lt;= 7.0 connections)</span>

  <span class="tok-comment">// Gate 3 (Lesson 1.3): Illustrative unit prices for 3 TCO plans &amp; 4-layer AI guard</span>
  videoEgressGbPer1kMau: 140,  <span class="tok-comment">// 140 GB/month dashcam + guide video egress / 1k MAU</span>
  storageGbPer1kMau: 12,       <span class="tok-comment">// monthly storage = max(200, kMau * 12) GB</span>
  minStorageGb: 200,
  aiSessionsPerMauMonth: 2,    <span class="tok-comment">// 2 AI helper sessions/MAU/month (5 tool turns)</span>
  hourlyEngUsd: 45,            <span class="tok-comment">// $45/h engineer ops rate</span>
  costAssumptions: {
    scaleNodeMauStep: 100000,  <span class="tok-comment">// scaleNodes = max(1, ceil(mau / 100000))</span>
    r2FreeStorageGb: 10,
    r2StorageUsdPerGb: 0.015,
    s3StorageUsdPerGb: 0.023,
    s3EgressFreeGb: 100,
    s3EgressTier1Gb: 10 * 1024,
    s3EgressTier1Usd: 0.09,
    s3EgressTier2Usd: 0.085,
    cloudApiEgressUsdPer1kMau: 1.2, <span class="tok-comment">// Cloud API/NAT egress surcharge per 1k MAU</span>
    llmNaiveUsdPer1kSessions: 145,  <span class="tok-comment">// 1 large model + hidden reasoning_tokens</span>
    llmRoutedUsdPer1kSessions: 18,  <span class="tok-comment">// 85% cheap + compaction + cache, 15% flagship</span>
    paA: { computePerNode: 48, opsBaseHrs: 14, opsPerNodeHrs: 8 },   <span class="tok-comment">// VPS + R2 + AI routing</span>
    paB: { computePerNode: 185, opsBaseHrs: 10, opsPerNodeHrs: 4 },  <span class="tok-comment">// Cloud + S3 + 1 large LLM</span>
    paC: { computePerNode: 210, opsBaseHrs: 4, opsPerNodeHrs: 2 },   <span class="tok-comment">// Managed + R2 + AI routing</span>
  },
  aiGuard: {
    day: '2026-12-02',
    bgEnabledDefault: 0,
    userDailyTokenCap: 12000,
    softDailyUsd: 0.10,
    hardDailyUsd: 0.16,
    sampleEvents: [
      { userId: 'cron_report', kind: 'background', tokens: 6000, estUsd: 0.04 },
      { userId: 'sv_an', kind: 'interactive', tokens: 9000, estUsd: 0.06 },
      { userId: 'sv_an', kind: 'interactive', tokens: 5000, estUsd: 0.03 },
      { userId: 'sv_binh', kind: 'interactive', tokens: 8000, estUsd: 0.05 },
      { userId: 'cron_report', kind: 'background', tokens: 4000, estUsd: 0.02, allowBgFlag: true },
      { userId: 'sv_chi', kind: 'interactive', tokens: 5000, estUsd: 0.03 },
      { userId: 'sv_dung', kind: 'interactive', tokens: 6000, estUsd: 0.04 },
    ],
  },

  <span class="tok-comment">// Gate 4 (Lesson 1.4): SLO, reference availability &amp; 4-phase drill</span>
  sloTargetPct: 99.99,         <span class="tok-comment">// Management wants four nines (4.32 min/month)</span>
  sloNegotiatedPct: 99.9,      <span class="tok-comment">// Negotiated realistic SLO (43.20 min/30d)</span>
  avail: {
    edge: 0.9999,
    vpsHost: 0.9995,
    appProc: 0.9995,
    pgSingle: 0.9995,
    pgMultiAz: 0.9999,
    badDeploySingle: 0.9995,
    badDeployCanary: 0.9998,
    extMap: 0.995,
    extAi: 0.995,
    extSms: 0.998,
  },
  resilienceDrill: {
    budgetErrors: 3,
    tier0Max: 8,
    tier2Max: 3,
    authCooldownSec: 600,      <span class="tok-comment">// 401/403: 10-min cooldown (cuongthai.com lesson)</span>
    err5xxCooldownSec: 60,     <span class="tok-comment">// 5xx/timeout: 60s cooldown</span>
    <span class="tok-comment">// Standard 4-phase drill:</span>
    <span class="tok-comment">// Phase 1 (t=10s): handleTier2Ai(10, 401, 200) -&gt; open CB 600s, failover to AI_GW2</span>
    <span class="tok-comment">// Phase 2 (t=20s): set Tier2 inFlight=3 -&gt; handleTier2Ai(20, 200, 200) SHED, handleTier0Booking(true) still 201</span>
    <span class="tok-comment">// Phase 3 (t=30..32s): 3x handleTier0Booking(false) -&gt; FEATURE_FREEZE + kill switch -&gt; t=35s Tier2 DEGRADED</span>
    <span class="tok-comment">// Phase 4 (t=620s): reset policy NORMAL, kill_switch=0 -&gt; handleTier2Ai(620, 200, 200) probes HALF_OPEN -&gt; CLOSED</span>
  },
};

<span class="tok-comment">// BUG 1 (Lesson 1.1): Uses 24h average only, omits 06:55 surge, x3 physical bloat, and 5-year growth</span>
function uocLuongChuaSua(b) {
  const userReqDay = b.dau * (b.readsPerUserDay + b.writesPerUserDay);
  const avgQps = userReqDay / 86400;
  <span class="tok-comment">// TODO (Fix Gate 1):</span>
  <span class="tok-comment">// - Separate rush-hour baseline (user avg * peakFactor) + 24/7 GPS IoT (busCount / gpsIntervalSec)</span>
  <span class="tok-comment">// - Add 06:55 surge (rushUsersInWindow / rushWindowSec) and compute peak bandwidth (avgRespKb * 8 / 1024)</span>
  <span class="tok-comment">// - Project 5-year compound growth (+40%/yr), x3 physical bloat (index+MVCC+WAL), +2 backups</span>
  <span class="tok-comment">// - Split 30-day hot GPS (hotGpsDays) in PostgreSQL from 5-year cold archive on R2</span>
  const gpsYear1Gb = ((b.busCount / b.gpsIntervalSec) * 86400 * 365 * b.gpsBytesPerRow) / (1024 ** 3);
  return {
    avgQps: Number(avgQps.toFixed(2)),
    surgeQps: null,
    gps5YearPhysicalGb: Number((gpsYear1Gb * 5).toFixed(1)),
    verdict: 'NHIN CO VE NHE (BO QUEN SONG 06:55 &amp; PHINH DIA x3)',
  };
}

<span class="tok-comment">// BUG 2 (Lesson 1.2): Skips multi-workload Little's Law; SQLite endpoint lacks index, LIMIT &amp; blocks on gzipSync lv9</span>
function kiemNutThatChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 2):</span>
  <span class="tok-comment">// - Compute booking ceiling via Little's Law: maxRps = dbPoolSize / (dbQuerySec + extMapCallInsideTxSec)</span>
  <span class="tok-comment">// - Compute multi-workload pool occupancy at 06:55: L_total = lambda_book * W_book + lambda_base * W_base</span>
  <span class="tok-comment">//   before and after moving map HTTP (380 ms) outside DB tx (keep W_book = dbQuerySec = 0.02s, W_base = baseDbQuerySec = 0.005s)</span>
  <span class="tok-comment">// - Optimize 30,000-row schedules table: add composite index (route_code, departure_bucket, status),</span>
  <span class="tok-comment">//   select only needed columns + LIMIT 20, and remove blocking gzipSync level 9</span>
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_code TEXT NOT NULL,
      departure_bucket TEXT NOT NULL,
      status TEXT NOT NULL,
      seats_left INTEGER NOT NULL,
      driver_note TEXT NOT NULL
    );
  &#96;);

  db.exec('BEGIN');
  const ins = db.prepare(
    'INSERT INTO schedules (route_code, departure_bucket, status, seats_left, driver_note) VALUES (?, ?, ?, ?, ?)'
  );
  const routes = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'];
  const buckets = ['06:45', '07:00', '07:15', '07:30', '08:00', '17:15'];
  const hubs = ['KTX-DomA', 'KTX-DomB', 'KTX-DomF', 'Cong-Chinh', 'Khu-CNC', 'Toa-Alpha', 'Toa-Beta'];
  for (let i = 0; i &lt; 30000; i++) {
    const route = routes[i % routes.length];
    const bucket = buckets[Math.floor(i / routes.length) % buckets.length];
    const status = Math.floor(i / 60) % 5 === 0 ? 'FULL' : 'OPEN';
    const plate = &#96;29B-&#36;{String(10000 + ((i * 73) % 89999))}&#96;;
    const note = &#96;Xe &#36;{plate} tuyen &#36;{route} don tai &#36;{hubs[i % hubs.length]} -&gt; &#36;{hubs[(i + 3) % hubs.length]}, ma kiem dinh KD-&#36;{(i * 97) % 99991}, tai xe TX-&#36;{(i * 31) % 4099}, nhien lieu &#36;{50 + (i % 49)}%, hanh trinh #&#36;{i} ghi nhan khong su co an toan.&#96;;
    ins.run(route, bucket, status, i % 40, note);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// Slow query: full table scan, no LIMIT, fetches bulky driver_note + blocking gzipSync level 9</span>
  const slowStmt = db.prepare(
    "SELECT id, route_code, departure_bucket, status, seats_left, driver_note FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN'"
  );
  const runs = 30;
  const latMs = [];
  let payloadBytes = 0;
  let rowCount = 0;
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    const rows = slowStmt.all(routes[i % routes.length], '07:15');
    rowCount = rows.length;
    const gz = gzipSync(JSON.stringify(rows), { level: 9 });
    payloadBytes = gz.length;
    latMs.push(performance.now() - t0);
  }
  latMs.sort((a, b) =&gt; a - b);
  const p99Ms = latMs[Math.min(latMs.length - 1, Math.ceil(0.99 * latMs.length) - 1)];
  const avgMs = latMs.reduce((s, x) =&gt; s + x, 0) / latMs.length;
  db.close();

  return {
    poolMaxRpsWithExtCall: null,
    rowsReturned: rowCount,
    endpointAvgMs: Number(avgMs.toFixed(2)),
    endpointP99Ms: Number(p99Ms.toFixed(2)),
    estSingleCoreRps: Number((1000 / avgMs).toFixed(1)),
    payloadKb: Number((payloadBytes / 1024).toFixed(1)),
  };
}

<span class="tok-comment">// BUG 3 (Lesson 1.3): Counts VPS rent only; ignores S3 egress, hidden LLM tokens, TCO &amp; AI guardrails</span>
function tinhChiPhiChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 3):</span>
  <span class="tok-comment">// - Use b.costAssumptions to price all 5 layers (Compute, Storage, Egress S3 vs R2, LLM agent, Ops TCO)</span>
  <span class="tok-comment">// - Compare 3 options (PA A, PA B, PA C) in $/1,000 MAU and TCO</span>
  <span class="tok-comment">// - Build an atomic 4-layer AI budget guard on SQLite (with day column + WHERE day = ?) and run b.aiGuard.sampleEvents</span>
  const vpsOnlyUsd = b.costAssumptions.paA.computePerNode;
  return {
    monthlyUsdPer1kMau: Number(((vpsOnlyUsd / b.mau) * 1000).toFixed(2)),
    egressS3Usd: null,
    aiGuardBlocked: 0,
    verdict: 'NGUY HIEM (QUEN EGRESS, LLM &amp; TCO)',
  };
}

<span class="tok-comment">// BUG 4 (Lesson 1.4): Wrongly averages availability; ignores serial multiplication, Shared Fate &amp; Bulkheads</span>
function kiemSloChuaSua(b) {
  <span class="tok-comment">// TODO (Fix Gate 4):</span>
  <span class="tok-comment">// - Multiply serial 7-component chain (Edge * VPS * App * PG * Map * AI * SMS) * badDeploySingle</span>
  <span class="tok-comment">// - Model soft-dependency cuts + realistic Shared Fate (2 Apps on 1 VPS) vs Multi-AZ against b.sloNegotiatedPct</span>
  <span class="tok-comment">// - Run SQLite Bulkhead (both Tier 0 &amp; Tier 2) + Circuit Breaker (401/403=600s, 5xx=60s) + Error Budget Ledger drill</span>
  const a = b.avail;
  const components = [a.edge, a.vpsHost, a.appProc, a.pgSingle, a.extMap, a.extAi, a.extSms];
  const wrongAverage = components.reduce((s, x) =&gt; s + x, 0) / components.length;
  return {
    claimedAvailabilityPct: Number((wrongAverage * 100).toFixed(4)),
    downtime30dMin: null,
    sharedFateChecked: false,
    verdict: 'AO TUONG 99.8% (TINH TRUNG BINH SAI TOAN HOC)',
  };
}

console.log('=== DORMSHUTTLE LAB 1 — CHAY MA KHOI DAU (CHUA SUA 4 LOI) ===');
console.log('1. Uoc luong (1.1):', JSON.stringify(uocLuongChuaSua(brief)));
console.log('2. Nut that (1.2): ', JSON.stringify(kiemNutThatChuaSua(brief)));
console.log('3. Chi phi (1.3):  ', JSON.stringify(tinhChiPhiChuaSua(brief)));
console.log('4. SLO (1.4):      ', JSON.stringify(kiemSloChuaSua(brief)));
console.log('Ket luan: Ca 4 cua deu lot loi nghiem trong — hay sua 4 ham TODO!');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; your millisecond measurements will differ slightly):</p>
<div class="out">=== DORMSHUTTLE LAB 1 — CHAY MA KHOI DAU (CHUA SUA 4 LOI) ===
1. Uoc luong (1.1): {"avgQps":4.86,"surgeQps":null,"gps5YearPhysicalGb":822.4,"verdict":"NHIN CO VE NHE (BO QUEN SONG 06:55 &amp; PHINH DIA x3)"}
2. Nut that (1.2):  {"poolMaxRpsWithExtCall":null,"rowsReturned":400,"endpointAvgMs":2.91,"endpointP99Ms":3.29,"estSingleCoreRps":343.6,"payloadKb":8.7}
3. Chi phi (1.3):   {"monthlyUsdPer1kMau":0.64,"egressS3Usd":null,"aiGuardBlocked":0,"verdict":"NGUY HIEM (QUEN EGRESS, LLM &amp; TCO)"}
4. SLO (1.4):       {"claimedAvailabilityPct":99.8057,"downtime30dMin":null,"sharedFateChecked":false,"verdict":"AO TUONG 99.8% (TINH TRUNG BINH SAI TOAN HOC)"}
Ket luan: Ca 4 cua deu lot loi nghiem trong — hay sua 4 ham TODO!</div>

<p>Every single line above hides a production trap: <code>avgQps: 4.86</code> hides a 369 req/s morning wave; <code>rowsReturned: 400</code> with blocking <code>gzipSync(level: 9)</code> caps one Node.js core at just ~<code>344 req/s</code> before you even add HTTP or TLS overhead; <code>$0.64/1k MAU</code> forgets a multi-thousand-dollar egress and LLM bill; and <code>99.8057%</code> is pure arithmetic fiction.</p>

<h3>3. Three-tier hints (try first before opening the next tier)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your own workspace and repair the four <code>TODO</code> functions yourself. Only move to the next hint tier when you hit a real wall:</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Engineering direction:</strong></p>
<ul>
  <li><strong>Gate 1 (1.1):</strong> Never multiply 24/7 machine traffic (bus GPS pings) by the human rush-hour multiplier — keep GPS steady and add the 15-second 06:55 booking burst on top of the rush-hour baseline. For 5-year disk planning, sum the geometric growth series <code>(1 + g)^0 + ... + (1 + g)^4</code>, multiply by <code>×3</code> for index/MVCC/WAL bloat, and separate 30-day hot GPS data (PostgreSQL) from 5-year cold archives (R2).</li>
  <li><strong>Gate 2 (1.2):</strong> Plug <code>C = 10</code> and <code>W = 0.40 s</code> into Little's Law (<code>λ_max = C / W</code>) and keep a <code>70%</code> utilization ceiling so queues do not explode on the hockey-stick curve. For the SQLite endpoint, stop transferring columns the mobile list screen never shows, cap rows with <code>LIMIT 20</code>, index the exact filter columns, and keep blocking <code>gzipSync(level: 9)</code> off the Node.js event loop (let nginx/Cloudflare compress asynchronously).</li>
  <li><strong>Gate 3 (1.3):</strong> Always price two totals side by side: <strong>raw cloud/VPS bill</strong> vs <strong>TCO = Infra + Ops Hours × Engineer Hourly Rate</strong>. A cheap VPS that steals 22 hours/month of manual patching and failover drills can cost <em>more</em> in TCO than Managed DB/Redis + R2!</li>
  <li><strong>Gate 4 (1.4):</strong> Convert the serial chain into a product (<code>∏ A_i</code>). Remember <strong>Shared Fate</strong>: two App containers on the <em>same</em> VPS still share one host kernel, one single PostgreSQL database, and one bad deploy!</li>
</ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact formulas &amp; SQL patterns:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> <code>sumGrowthFactor = 1 + 1.4 + 1.4^2 + 1.4^3 + 1.4^4 = 10.95</code>; <code>surgeTotalQps = userAvgQps * 6 + 40 + (4500 / 15)</code>; <code>bandwidthMbps = (surgeTotalQps * 4 KB * 8) / 1024</code>; <code>hot30dPhysGb = (gpsY1LogicGb * 1.4^4) * (30 / 365) * 3</code>.</li>
  <li><strong>Gate 2 (Multi-workload Little's Law):</strong> Stack both concurrent DB workloads: <code>L_total = λ_book × W_book + λ_base × W_base</code>, where baseline reads + GPS occupy <code>L_base = 69.2 × 0.005 = 0.35</code> connections. Before fix (<code>W_book = 0.02 + 0.38 = 0.40 s</code>): booking ceiling <code>λ_max = 10 / 0.40 = 25.0 req/s</code> (70% safe = <code>17.5 req/s</code>), total <code>L_total = 300 × 0.40 + 0.35 = 120.3</code> connections (pool collapse!). After moving map HTTP out of the DB tx (keeping <code>W_book = 0.02 s</code> unchanged): booking ceiling jumps 20× to <code>500.0 req/s</code> (70% safe = <code>350.0 req/s</code>), total <code>L_total = 300 × 0.02 + 0.35 = 6.35</code> connections (<code>&lt;= 7.0</code> safe 70% threshold). Composite index: <code>CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)</code>.</li>
  <li><strong>Gate 3:</strong> Read every unit price, <code>scaleNodes</code>, <code>opsHours</code> formula, and the 7 test events from <code>brief.costAssumptions</code> &amp; <code>brief.aiGuard</code>. S3 tiered egress (illustrative): first 100 GB free, next 10,240 GB at <code>$0.09/GB</code>, above that at <code>$0.085/GB</code> (plus <code>kMau * 1.2</code> Cloud API/NAT egress); R2 egress = <code>$0</code>. In SQLite, include a <code>day TEXT NOT NULL</code> column + <code>WHERE day = ?</code>, set <code>PRAGMA busy_timeout = 5000</code>, and wrap all 4 budget checks + ledger insert inside <code>BEGIN IMMEDIATE ... COMMIT</code>.</li>
  <li><strong>Gate 4:</strong> Always include <code>badDeploySingle (0.9995)</code> consistently on single-VPS topologies: serial 7-component chain <code>s1 = edge * vpsHost * appProc * pgSingle * badDeploySingle * extMap * extAi * extSms</code> (<code>98.5972%</code> / <code>606.02 min</code>); 2 Apps on 1 VPS with Shared Fate: <code>A = edge * vpsHost * (1 - (1 - appProc)^2) * pgSingle * badDeploySingle</code>; Multi-AZ + canary deploy: <code>A = edge * (1 - (1 - vpsHost * appProc)^2) * pgMultiAz * badDeployCanary</code> (measured against <code>brief.sloNegotiatedPct = 99.9%</code>).</li>
</ul></div>

<div class="callout danger"><p><strong>Hint Tier 3 — State machine &amp; SQLite skeleton (almost the solution):</strong></p>
<ul>
  <li><strong>4-layer AI budget order inside <code>BEGIN IMMEDIATE</code> (scoped by <code>WHERE day = ?</code>):</strong> (1) If <code>kind === 'background' &amp;&amp; bg_enabled === 0</code> → <code>BG_DISABLED_BY_DEFAULT</code>; (2) If <code>kind === 'interactive'</code> and user daily tokens + new tokens &gt; <code>user_daily_token_cap</code> → <code>USER_DAILY_TOKEN_CAP</code>; (3) If total daily spend + new spend &gt; <code>hard_daily_usd</code> → <code>HARD_DAILY_USD_CAP</code>; (4) If <code>kind === 'background'</code> and total daily spend + new spend &gt; <code>soft_daily_usd</code> → <code>SOFT_DAILY_USD_CAP</code> (leaving live interactive students running between soft and hard caps!). <em>Production 2-phase rule:</em> keep <code>BEGIN IMMEDIATE</code> under <code>1 ms</code> to reserve budget → <code>COMMIT</code> → call the LLM HTTP API <em>outside</em> the transaction → settle actual token usage in a second short transaction.</li>
  <li><strong>Resilience drill state:</strong> Track <code>bulkhead = { TIER0_BOOKING: { max: 8, inFlight: 0 }, TIER2_AI: { max: 3, inFlight: 0 } }</code> and <code>cbAi1 = { state: 'CLOSED', openUntilSec: 0 }</code>. Enforce <code>inFlight &gt;= max</code> and <code>inFlight++</code> / <code>finally { inFlight-- }</code> in <strong>both</strong> <code>handleTier2Ai</code> and <code>handleTier0Booking</code>. In <code>handleTier2Ai</code>, whenever <code>gw1Status !== 200</code> (including <code>5xx</code>/timeout or a failed <code>HALF_OPEN</code> probe so it never gets stuck in <code>HALF_OPEN</code>), flip <code>cbAi1.state = 'OPEN'</code> with <code>openUntilSec = nowSec + ((gw1Status === 401 || gw1Status === 403) ? 600 : 60)</code> (10-minute auth cooldown from <code>cuongthai.com</code>, 60s for 5xx/timeout) and fail over to <code>AI_GW2</code>. In SQLite <code>budget_state</code>, increment <code>used_errors</code> on every Tier 0 502; when <code>used_errors &gt;= budget_errors</code>, atomically set <code>policy = 'FEATURE_FREEZE'</code> and <code>tier2_kill_switch = 1</code>.</li>
</ul></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Before (Serial)</span><span class="lz-t">7-hop synchronous chain</span><span class="lz-d">Edge → VPS → App → PG → Map (99.5%) → AI (99.5%) → SMS (99.8%) + deploy (99.95%) = <strong>98.60%</strong> (606 min down/mo).</span></div>
  <div class="lz-step"><span class="lz-k">Cut Soft Deps</span><span class="lz-t">Tier 0 / Tier 1 / Tier 2</span><span class="lz-d">Booking (Tier 0) uses local cached ETA table; SMS confirmation runs async (Tier 1); AI helper degrades gracefully (Tier 2).</span></div>
  <div class="lz-step"><span class="lz-k">Avoid Shared Fate</span><span class="lz-t">Split host &amp; DB fault domains</span><span class="lz-d">Moving from 2 Apps on 1 VPS (69.1 min down) to Multi-AZ + Managed PG + Canary deploy drops downtime to <strong>17.3 min</strong> (99.96%).</span></div>
  <div class="lz-step"><span class="lz-k">Runtime Guards</span><span class="lz-t">Bulkhead + CB + Budget</span><span class="lz-d">Isolated Tier 0/Tier 2 slots, auth/5xx circuit breaker (600s/60s) with failover, and automatic <code>FEATURE_FREEZE</code> kill-switch when Tier 0 burns budget.</span></div>
</div>

<h3>4. Grading rubric for Lab 1 (10 points total)</h3>
<p>Grade your work strictly (passing bar: <strong>8.0 / 10</strong> with zero critical calculation or concurrency flaws):</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Full-credit standard</th><th>Heavy deduction (-1 to -2 pts)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Surge QPS &amp; 5-year disk (1.1)</strong></td><td>2.0</td><td>Separates human rush, 24/7 GPS IoT, and 06:55 15s burst; calculates Mbps, 5-year compound growth (<code>10.95×</code>), ×3 physical bloat + 2 backups, and hot 30-day GPS vs cold R2.</td><td>Uses 24h average QPS, multiplies IoT by human peak factor, or omits ×3 physical bloat and backup storage.</td></tr>
    <tr><td><strong>2. Little's Law &amp; SQLite endpoint (1.2)</strong></td><td>2.5</td><td>Proves multi-workload pool collapse at <code>25 req/s</code> (<code>L = 120.3</code>) and fix at <code>500 req/s</code> (<code>L = 6.35 &lt;= 7.0</code>); adds composite index + slim columns + <code>LIMIT 20</code> + drops <code>gzipSync lv9</code> with <code>EXPLAIN QUERY PLAN</code> proof.</td><td>Blindly raises <code>pool_size</code> instead of removing the 380 ms external call, ignores baseline DB load, or skips real before/after measurement.</td></tr>
    <tr><td><strong>3. TCO cost &amp; 4-layer AI guard (1.3)</strong></td><td>2.5</td><td>Compares all 3 plans on infra <code>$/1k MAU</code> and engineer-hour TCO (showing PA C beating PA A on TCO); enforces all 4 daily-scoped (<code>WHERE day = ?</code>) AI guard layers atomically in SQLite (<code>BEGIN IMMEDIATE</code>).</td><td>Ignores S3 egress, engineer TCO, omits daily scoping (<code>day</code>), or lets background AI jobs run when default-off or past the soft cap.</td></tr>
    <tr><td><strong>4. SLO, Shared Fate &amp; resilience (1.4)</strong></td><td>2.0</td><td>Correctly computes all 5 topologies including 7-component serial (+ deploy) and Shared Fate on 1 VPS vs Multi-AZ; runs 4-phase Bulkhead (Tier 0 &amp; Tier 2) + Circuit Breaker (600s/60s) + <code>FEATURE_FREEZE</code> drill cleanly.</td><td>Averages availability percentages, ignores Shared Fate for 2 Apps on 1 VPS, leaves <code>HALF_OPEN</code> stuck on 5xx, or allows Tier 2 spikes to starve Tier 0.</td></tr>
    <tr><td><strong>5. Scale-up sensitivity check</strong></td><td>1.0</td><td>Re-runs with <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50</code> via env vars and identifies exact Chapter 2 upgrade triggers (<code>L = 25.38</code> exceeding 70% of <code>C = 10</code>, 26 TB 5-year GPS).</td><td>Hardcodes assumptions inside formulas so scenarios cannot be re-evaluated cleanly.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking the cheapest raw VPS bill while ignoring TCO and hidden LLM multipliers.</strong> At <code>75,000 MAU</code>, PA A (VPS + R2) looks <code>$162/month</code> cheaper than PA C (Managed + R2) on the infrastructure invoice (<code>$2,761</code> vs <code>$2,923</code>). Once you price 22 hours vs 6 hours of monthly database patching, backup verification, and on-call failover at <code>$45/h</code>, PA C wins TCO by <strong><code>$558/month</code></strong> (<code>$3,193</code> vs <code>$3,751</code>)! Meanwhile, PA B (Cloud + S3 + 1 large LLM with hidden <code>reasoning_tokens</code>) explodes to <strong><code>$23,611/month</code></strong> — over <strong>7× higher</strong> — proving that egress and unrouted AI loops dwarf compute rent.</p></div>

<div class="callout warn"><p><strong>What if…? &amp; Attacker's angle across Chapter 1:</strong> (1) <em>What if a campus festival doubles dashcam/guide video views overnight?</em> On R2 (PA A/C), doubling egress from 10.5 TB to 21 TB adds <code>$0</code> in egress fees; on S3 (PA B), it immediately triggers another ~<code>$900/month</code> surprise bill. (2) <em>What if a bad deploy breaks Prisma on launch morning (just like the real 18/08/2026 Alpine/musl vs glibc 502 outage on <code>cuongthai.com</code> that lasted ~7 minutes)?</em> On a <code>99.99%</code> SLO (<code>4.32 min/month</code>), one single 7-minute mistake burns <strong>162%</strong> of the entire month's budget; on a negotiated <code>99.9%</code> SLO (<code>43.20 min</code>), it burns <code>16.2%</code> and leaves room for recovery. (3) <em>Attacker's angle — Pool Starvation, Denial of Wallet &amp; Circuit-Breaker Poisoning:</em> An attacker can flood slow map-dependent routes to pin all 10 DB connections (Slowloris/pool starvation), spam cache-busting query strings (<code>?v=random</code>) against S3 video URLs or craft long prompts to trigger multi-turn AI tool loops (Denial of Wallet), or send deliberately malformed tokens to trip a shared auth circuit breaker and cause self-DoS. Defenses: keep external HTTP calls outside DB transactions, enforce immutable cache keys + R2 zero-egress + 4-layer AI caps, and separate user 4xx errors from provider 5xx/401/403 errors inside your circuit breaker.</p></div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Save and run the complete reference audit script <code>chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>. Every major assumption is configurable via environment variables (<code>DAU</code>, <code>BUS_COUNT</code>, <code>GROWTH_RATE</code>, <code>HOURLY_ENG_USD</code>, <code>SLO_TARGET</code>). Note that all cloud, VPS, S3, and LLM dollar rates in Gate 3 and component availability figures in Gate 4 are <strong>illustrative reference assumptions</strong> for modelling cost and reliability structure — always plug your real vendor quotes and SLA sheets when using this for a real company:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Reference solution for Chapter 1 Lab — DormShuttle Campus &amp; Tech-Park Shuttle Platform.</span>
<span class="tok-comment">// Default run: node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Scale-up stress test via env vars:</span>
<span class="tok-comment">//   DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Requires: Node 22.13+ (or 23.4+) for built-in node:sqlite. (Node 22.5-22.12 add --experimental-sqlite)</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';

const MINUTES_30D = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes</span>

const cfg = {
  dau: Number(process.env.DAU ?? 30000),
  mauMult: Number(process.env.MAU_MULT ?? 2.5),
  readsPerUserDay: 12,
  writesPerUserDay: 2,
  peakFactor: Number(process.env.PEAK_FACTOR ?? 6),
  rushRatioOfDau: 0.15,        <span class="tok-comment">// 15% of DAU book inside 15s (30k -&gt; 4,500 students)</span>
  rushWindowSec: 15,
  busCount: Number(process.env.BUS_COUNT ?? 200),
  gpsIntervalSec: 5,           <span class="tok-comment">// 200 buses / 5s = 40 writes/s 24/7</span>
  annualGrowthRate: Number(process.env.GROWTH_RATE ?? 0.40),
  avgRespKb: 4,                <span class="tok-comment">// 4 KB average response after optimization</span>
  gpsBytesPerRow: 140,
  bookingBytesPerRow: 280,
  physicalMult: 3,             <span class="tok-comment">// x3 logical -&gt; physical (indexes + MVCC/bloat + WAL)</span>
  backupCopies: 2,             <span class="tok-comment">// +2 full backups</span>
  hotGpsDays: 30,
  videoEgressGbPer1kMau: 140,  <span class="tok-comment">// 140 GB/month video egress / 1k MAU (assumed)</span>
  hourlyEngUsd: Number(process.env.HOURLY_ENG_USD ?? 45),
  dbPoolSize: 10,
  dbQuerySec: 0.02,            <span class="tok-comment">// 20 ms booking SQL tx (unchanged after moving map HTTP out)</span>
  baseDbQuerySec: 0.005,       <span class="tok-comment">// 5 ms baseline query (indexed read + single GPS insert)</span>
  extMapCallSec: 0.38,         <span class="tok-comment">// 380 ms external map HTTP call</span>
  poolSafeUtil: 0.70,          <span class="tok-comment">// 70% safe pool threshold (&lt;= 7.0 connections)</span>
  aiGuardDay: '2026-12-02',
  sloTargetPct: Number(process.env.SLO_TARGET ?? 99.9),
};
cfg.mau = Math.round(cfg.dau * cfg.mauMult);

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// GATE 1 (Lesson 1.1): AVG / PEAK / SURGE QPS &amp; 5-YEAR STORAGE PROJECTION</span>
<span class="tok-comment">// ============================================================================</span>
function runGate1Estimation(c) {
  const userReadsDay = c.dau * c.readsPerUserDay;
  const userWritesDay = c.dau * c.writesPerUserDay;
  const userAvgReadQps = userReadsDay / 86400;
  const userAvgWriteQps = userWritesDay / 86400;
  const userAvgQps = userAvgReadQps + userAvgWriteQps;

  <span class="tok-comment">// Keep 24/7 GPS IoT separate from human peak multiplier</span>
  const gpsQps = c.busCount / c.gpsIntervalSec;
  const peakBaseQps = userAvgQps * c.peakFactor + gpsQps;

  <span class="tok-comment">// 06:55 surge: 15% of DAU within 15s stacked on top of rush-hour baseline</span>
  const rushUsers = Math.round(c.dau * c.rushRatioOfDau);
  const rushBurstQps = rushUsers / c.rushWindowSec;
  const surgeTotalQps = peakBaseQps + rushBurstQps;
  const surgeBandwidthMbps = (surgeTotalQps * c.avgRespKb * 8) / 1024;

  <span class="tok-comment">// 5-year compound projection (Years 1..5, assuming fleet grows with campuses)</span>
  let sumGrowthFactor = 0;
  for (let y = 0; y &lt; 5; y++) sumGrowthFactor += (1 + c.annualGrowthRate) ** y;
  const y5Mult = (1 + c.annualGrowthRate) ** 4;
  const y5Dau = Math.round(c.dau * y5Mult);
  const y5SurgeQps = surgeTotalQps * y5Mult;

  const bookingY1LogicGb = (userWritesDay * 365 * c.bookingBytesPerRow) / (1024 ** 3);
  const booking5yLogicGb = bookingY1LogicGb * sumGrowthFactor;
  const booking5yPhysGb = booking5yLogicGb * c.physicalMult;
  const booking5yWithBackupsGb = booking5yPhysGb * (1 + c.backupCopies);

  const gpsY1LogicGb = (gpsQps * 86400 * 365 * c.gpsBytesPerRow) / (1024 ** 3);
  const gps5yLogicGb = gpsY1LogicGb * sumGrowthFactor;
  const gps5yPhysGb = gps5yLogicGb * c.physicalMult;
  <span class="tok-comment">// 30-day hot GPS window (Year-5 scale) stays in PostgreSQL; older data archives to R2</span>
  const gpsHot30dPhysGb = (gpsY1LogicGb * y5Mult * (c.hotGpsDays / 365)) * c.physicalMult;

  return {
    userAvgQps,
    gpsQps,
    peakBaseQps,
    rushUsers,
    rushBurstQps,
    surgeTotalQps,
    surgeBandwidthMbps,
    sumGrowthFactor,
    y5Dau,
    y5SurgeQps,
    booking5yLogicGb,
    booking5yPhysGb,
    booking5yWithBackupsGb,
    gps5yLogicGb,
    gps5yPhysGb,
    gpsHot30dPhysGb,
  };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// GATE 2 (Lesson 1.2): MULTI-WORKLOAD LITTLE'S LAW &amp; 30,000-ROW SQLITE BENCHMARK</span>
<span class="tok-comment">// ============================================================================</span>
function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

function runGate2Bottleneck(c, gate1) {
  const safeMaxConns = c.dbPoolSize * c.poolSafeUtil; <span class="tok-comment">// 7.0 connections (70% safety)</span>
  const baseConns = gate1.peakBaseQps * c.baseDbQuerySec; <span class="tok-comment">// L_base = lambda_base * W_base</span>

  const txSlowSec = c.dbQuerySec + c.extMapCallSec; <span class="tok-comment">// 0.40s</span>
  const poolMaxSlowRps = c.dbPoolSize / txSlowSec;  <span class="tok-comment">// 25.0 req/s (booking path alone)</span>
  const safeSlowRps = poolMaxSlowRps * c.poolSafeUtil; <span class="tok-comment">// 17.5 req/s</span>
  <span class="tok-comment">// Multi-workload Little's Law: L_total = lambda_book * W_book + lambda_base * W_base</span>
  const neededConnsSlow = gate1.rushBurstQps * txSlowSec + baseConns;

  <span class="tok-comment">// After moving map HTTP out of tx, keep W_book = 0.02s (20 ms) unchanged</span>
  const poolMaxFixedRps = c.dbPoolSize / c.dbQuerySec; <span class="tok-comment">// 500.0 req/s (booking path alone)</span>
  const safeFixedRps = poolMaxFixedRps * c.poolSafeUtil; <span class="tok-comment">// 350.0 req/s</span>
  const bookConnsFixed = gate1.rushBurstQps * c.dbQuerySec;
  const neededConnsFixed = bookConnsFixed + baseConns;
  const fixedVerdict = neededConnsFixed &lt;= safeMaxConns
    ? 'DAT'
    : 'VUOT NGUONG AN TOAN 70% -&gt; CAN MO RONG (CHUONG 2)';

  <span class="tok-comment">// Real benchmark on 30,000 SQLite rows (even Cartesian distribution: 500 rows/pair, 400 OPEN)</span>
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_code TEXT NOT NULL,
      departure_bucket TEXT NOT NULL,
      status TEXT NOT NULL,
      seats_left INTEGER NOT NULL,
      driver_note TEXT NOT NULL
    );
  &#96;);

  db.exec('BEGIN');
  const ins = db.prepare(
    'INSERT INTO schedules (route_code, departure_bucket, status, seats_left, driver_note) VALUES (?, ?, ?, ?, ?)'
  );
  const routes = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'];
  const buckets = ['06:45', '07:00', '07:15', '07:30', '08:00', '17:15'];
  const hubs = ['KTX-DomA', 'KTX-DomB', 'KTX-DomF', 'Cong-Chinh', 'Khu-CNC', 'Toa-Alpha', 'Toa-Beta'];
  for (let i = 0; i &lt; 30000; i++) {
    const route = routes[i % routes.length];
    const bucket = buckets[Math.floor(i / routes.length) % buckets.length];
    const status = Math.floor(i / 60) % 5 === 0 ? 'FULL' : 'OPEN';
    const plate = &#96;29B-&#36;{String(10000 + ((i * 73) % 89999))}&#96;;
    const note = &#96;Xe &#36;{plate} tuyen &#36;{route} don tai &#36;{hubs[i % hubs.length]} -&gt; &#36;{hubs[(i + 3) % hubs.length]}, ma kiem dinh KD-&#36;{(i * 97) % 99991}, tai xe TX-&#36;{(i * 31) % 4099}, nhien lieu &#36;{50 + (i % 49)}%, hanh trinh #&#36;{i} ghi nhan khong su co an toan.&#96;;
    ins.run(route, bucket, status, i % 40, note);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// V1: Full table scan + bulky note + no LIMIT + blocking gzipSync level 9</span>
  const stmtV1 = db.prepare(
    "SELECT id, route_code, departure_bucket, status, seats_left, driver_note FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN'"
  );
  stmtV1.all('R01', '07:15'); <span class="tok-comment">// warmup</span>
  const v1Lat = [];
  let v1RawBytes = 0;
  let v1GzBytes = 0;
  let v1Rows = 0;
  for (let i = 0; i &lt; 30; i++) {
    const t0 = performance.now();
    const rows = stmtV1.all(routes[i % routes.length], '07:15');
    v1Rows = rows.length;
    const json = JSON.stringify(rows);
    v1RawBytes = Buffer.byteLength(json);
    const gz = gzipSync(json, { level: 9 });
    v1GzBytes = gz.length;
    v1Lat.push(performance.now() - t0);
  }
  v1Lat.sort((a, b) =&gt; a - b);
  const v1Avg = v1Lat.reduce((s, x) =&gt; s + x, 0) / v1Lat.length;

  <span class="tok-comment">// V2: Composite index + slim columns + LIMIT 20 + no blocking gzipSync lv9</span>
  db.exec('CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)');
  const stmtV2 = db.prepare(
    "SELECT id, route_code, departure_bucket, seats_left FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN' LIMIT 20"
  );
  stmtV2.all('R01', '07:15'); <span class="tok-comment">// warmup</span>
  const v2Lat = [];
  let v2Bytes = 0;
  let v2Rows = 0;
  for (let i = 0; i &lt; 200; i++) {
    const t0 = performance.now();
    const rows = stmtV2.all(routes[i % routes.length], '07:15');
    v2Rows = rows.length;
    const json = JSON.stringify(rows);
    v2Bytes = Buffer.byteLength(json);
    v2Lat.push(performance.now() - t0);
  }
  v2Lat.sort((a, b) =&gt; a - b);
  const v2Avg = v2Lat.reduce((s, x) =&gt; s + x, 0) / v2Lat.length;

  const planV2 = db
    .prepare("EXPLAIN QUERY PLAN SELECT id, route_code, departure_bucket, seats_left FROM schedules WHERE route_code = 'R01' AND departure_bucket = '07:15' AND status = 'OPEN' LIMIT 20")
    .all()
    .map((r) =&gt; r.detail)
    .join(' | ');

  db.close();

  return {
    safeMaxConns,
    baseConns,
    poolMaxSlowRps,
    safeSlowRps,
    neededConnsSlow,
    poolMaxFixedRps,
    safeFixedRps,
    bookConnsFixed,
    neededConnsFixed,
    fixedVerdict,
    v1: { rows: v1Rows, avgMs: v1Avg, p50Ms: percentile(v1Lat, 50), p99Ms: percentile(v1Lat, 99), rps1c: 1000 / v1Avg, rawKb: v1RawBytes / 1024, gzKb: v1GzBytes / 1024 },
    v2: { rows: v2Rows, avgMs: v2Avg, p50Ms: percentile(v2Lat, 50), p99Ms: percentile(v2Lat, 99), rps1c: 1000 / v2Avg, rawKb: v2Bytes / 1024 },
    speedup: v1Avg / v2Avg,
    rawPayloadReduction: v1RawBytes / v2Bytes,
    wirePayloadReduction: v1GzBytes / v2Bytes,
    planV2,
  };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// GATE 3 (Lesson 1.3): 3-PLAN TCO MODEL &amp; ATOMIC 4-LAYER AI GUARD ON SQLITE</span>
<span class="tok-comment">// ============================================================================</span>
function calcS3EgressUsd(totalGb) {
  <span class="tok-comment">// Illustrative tiered S3 egress pricing (first 100 GB free)</span>
  const billable = Math.max(0, totalGb - 100);
  const tier1 = Math.min(billable, 10 * 1024);
  const tier2 = Math.max(0, billable - 10 * 1024);
  return tier1 * 0.09 + tier2 * 0.085;
}

function runGate3CostAndGuard(c) {
  const kMau = c.mau / 1000;
  const egressGbMonth = kMau * c.videoEgressGbPer1kMau;
  const storageGbMonth = Math.max(200, kMau * 12);
  const aiSessionsMonth = c.mau * 2; <span class="tok-comment">// 2 AI route-helper sessions/MAU/month</span>

  <span class="tok-comment">// Illustrative 5-turn agent cost per 1,000 sessions:</span>
  <span class="tok-comment">// - 1 large model + hidden reasoning_tokens + uncompressed context: $145 / 1k sessions</span>
  <span class="tok-comment">// - Task-routed (85% small + compaction + prompt cache, 15% flagship): $18 / 1k sessions</span>
  const aiNaiveUsd = (aiSessionsMonth / 1000) * 145;
  const aiRoutedUsd = (aiSessionsMonth / 1000) * 18;

  const scaleNodes = Math.max(1, Math.ceil(c.mau / 100000));

  const paA = {
    name: 'PA A: VPS + R2 + Dinh tuyen AI',
    compute: 48 * scaleNodes,
    storage: Math.max(0, storageGbMonth - 10) * 0.015,
    egress: 0,
    llm: aiRoutedUsd,
    opsHours: 14 + scaleNodes * 8,
  };

  const paB = {
    name: 'PA B: Cloud + S3 + 1 LLM lon',
    compute: 185 * scaleNodes,
    storage: storageGbMonth * 0.023,
    egress: calcS3EgressUsd(egressGbMonth) + kMau * 1.2,
    llm: aiNaiveUsd,
    opsHours: 10 + scaleNodes * 4,
  };

  const paC = {
    name: 'PA C: Managed + R2 + Dinh tuyen AI',
    compute: 210 * scaleNodes,
    storage: Math.max(0, storageGbMonth - 10) * 0.015,
    egress: 0,
    llm: aiRoutedUsd,
    opsHours: 4 + scaleNodes * 2,
  };

  const plans = [paA, paB, paC].map((p) =&gt; {
    const infraUsd = p.compute + p.storage + p.egress + p.llm;
    const opsUsd = p.opsHours * c.hourlyEngUsd;
    const tcoUsd = infraUsd + opsUsd;
    return {
      ...p,
      infraUsd,
      infraPer1kMau: infraUsd / kMau,
      opsUsd,
      tcoUsd,
      tcoPer1kMau: tcoUsd / kMau,
    };
  });

  <span class="tok-comment">// Real atomic 4-layer AI budget ledger on node:sqlite (daily-scoped via day column)</span>
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(&#96;
    CREATE TABLE ai_caps (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      bg_enabled INTEGER NOT NULL DEFAULT 0,
      user_daily_token_cap INTEGER NOT NULL,
      soft_daily_usd REAL NOT NULL,
      hard_daily_usd REAL NOT NULL
    );
    CREATE TABLE ai_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('interactive', 'background')),
      tokens INTEGER NOT NULL,
      est_usd REAL NOT NULL,
      decision TEXT NOT NULL
    );
    CREATE INDEX idx_ai_ledger_day_user ON ai_ledger(day, user_id);
    INSERT INTO ai_caps (id, bg_enabled, user_daily_token_cap, soft_daily_usd, hard_daily_usd)
    VALUES (1, 0, 12000, 0.10, 0.16);
  &#96;);

  function requestAiCall({ day = c.aiGuardDay, userId, kind, tokens, estUsd, allowBgFlag = false }) {
    <span class="tok-comment">// Production 2-phase pattern: hold tx &lt; 1 ms to RESERVE (by max_tokens) -&gt; COMMIT</span>
    <span class="tok-comment">// -&gt; call LLM HTTP OUTSIDE tx -&gt; Tx 2 settles actual usage (same pattern as Lesson 1.3).</span>
    db.exec('BEGIN IMMEDIATE');
    try {
      const caps = db.prepare('SELECT * FROM ai_caps WHERE id = 1').get();
      if (allowBgFlag &amp;&amp; caps.bg_enabled === 0) {
        db.prepare('UPDATE ai_caps SET bg_enabled = 1 WHERE id = 1').run();
      }
      const curCaps = db.prepare('SELECT * FROM ai_caps WHERE id = 1').get();
      const totalUsd = db
        .prepare("SELECT COALESCE(SUM(est_usd), 0) AS s FROM ai_ledger WHERE day = ? AND decision = 'ALLOW'")
        .get(day).s;
      const userTok = db
        .prepare("SELECT COALESCE(SUM(tokens), 0) AS t FROM ai_ledger WHERE day = ? AND user_id = ? AND decision = 'ALLOW'")
        .get(day, userId).t;

      let decision = 'ALLOW';
      let reason = 'OK';
      if (kind === 'background' &amp;&amp; curCaps.bg_enabled === 0) {
        decision = 'BLOCK';
        reason = 'BG_DISABLED_BY_DEFAULT';
      } else if (kind === 'interactive' &amp;&amp; userTok + tokens &gt; curCaps.user_daily_token_cap) {
        decision = 'BLOCK';
        reason = 'USER_DAILY_TOKEN_CAP';
      } else if (totalUsd + estUsd &gt; curCaps.hard_daily_usd) {
        decision = 'BLOCK';
        reason = 'HARD_DAILY_USD_CAP';
      } else if (kind === 'background' &amp;&amp; totalUsd + estUsd &gt; curCaps.soft_daily_usd) {
        decision = 'BLOCK';
        reason = 'SOFT_DAILY_USD_CAP';
      }

      db.prepare('INSERT INTO ai_ledger (day, user_id, kind, tokens, est_usd, decision) VALUES (?, ?, ?, ?, ?, ?)')
        .run(day, userId, kind, tokens, decision === 'ALLOW' ? estUsd : 0, decision);
      db.exec('COMMIT');
      return { day, userId, kind, tokens, estUsd, decision, reason };
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  const events = [
    requestAiCall({ userId: 'cron_report', kind: 'background', tokens: 6000, estUsd: 0.04 }),
    requestAiCall({ userId: 'sv_an', kind: 'interactive', tokens: 9000, estUsd: 0.06 }),
    requestAiCall({ userId: 'sv_an', kind: 'interactive', tokens: 5000, estUsd: 0.03 }),
    requestAiCall({ userId: 'sv_binh', kind: 'interactive', tokens: 8000, estUsd: 0.05 }),
    requestAiCall({ userId: 'cron_report', kind: 'background', tokens: 4000, estUsd: 0.02, allowBgFlag: true }),
    requestAiCall({ userId: 'sv_chi', kind: 'interactive', tokens: 5000, estUsd: 0.03 }),
    requestAiCall({ userId: 'sv_dung', kind: 'interactive', tokens: 6000, estUsd: 0.04 }),
  ];

  const totalSpentUsd = db
    .prepare("SELECT COALESCE(SUM(est_usd), 0) AS s FROM ai_ledger WHERE day = ? AND decision = 'ALLOW'")
    .get(c.aiGuardDay).s;
  db.close();

  return { egressGbMonth, plans, events, totalSpentUsd };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// GATE 4 (Lesson 1.4): SLO MATH, SHARED FATE &amp; BULKHEAD / CB / BUDGET DRILL</span>
<span class="tok-comment">// ============================================================================</span>
function toDownMin(avail) {
  return MINUTES_30D * (1 - avail);
}

function runGate4SloAndResilience(c) {
  const targetDownMin = MINUTES_30D * (1 - c.sloTargetPct / 100);

  <span class="tok-comment">// Illustrative component availability assumptions</span>
  const edge = 0.9999;
  const vpsHost = 0.9995;
  const appProc = 0.9995;
  const pgSingle = 0.9995;
  const pgMultiAz = 0.9999;
  const badDeploySingle = 0.9995;
  const badDeployCanary = 0.9998;
  const extMap = 0.995;
  const extAi = 0.995;
  const extSms = 0.998;

  <span class="tok-comment">// 1. Original 7-component synchronous chain (+ single-VPS deploy risk, consistent with Scenario 2)</span>
  const s1Serial = edge * vpsHost * appProc * pgSingle * badDeploySingle * extMap * extAi * extSms;
  <span class="tok-comment">// 2. Cut soft dependencies (local ETA cache, async AI/SMS) on 1 VPS</span>
  const s2CutSoft1Vps = edge * vpsHost * appProc * pgSingle * badDeploySingle;
  <span class="tok-comment">// 3a. Naive 2-App illusion ignoring Shared Fate (WRONG)</span>
  const s3aIllusion2App = edge * (1 - (1 - appProc) ** 2) * pgSingle;
  <span class="tok-comment">// 3b. Realistic 2 Apps on the SAME VPS (Shared Fate: host + PG + bad deploy)</span>
  const s3bSharedFate1Vps = edge * vpsHost * (1 - (1 - appProc) ** 2) * pgSingle * badDeploySingle;
  <span class="tok-comment">// 4. Multi-AZ (2 independent AZ nodes + Managed Multi-AZ PG + canary deploy)</span>
  const s4MultiAz = edge * (1 - (1 - vpsHost * appProc) ** 2) * pgMultiAz * badDeployCanary;

  const topologies = [
    { label: '1. Chuoi goc 7 thanh phan dong bo (+ deploy)', avail: s1Serial },
    { label: '2. Cat phu thuoc mem (1 App tren 1 VPS)', avail: s2CutSoft1Vps },
    { label: '3a. Ao tuong 2 App (BO QUEN Shared Fate)', avail: s3aIllusion2App },
    { label: '3b. Thuc te 2 App CUNG 1 VPS (Shared Fate)', avail: s3bSharedFate1Vps },
    { label: '4. Multi-AZ + PG Multi-AZ + Canary deploy', avail: s4MultiAz },
  ].map((t) =&gt; ({
    ...t,
    pct: t.avail * 100,
    downMin: toDownMin(t.avail),
    pass: t.avail * 100 &gt;= c.sloTargetPct,
  }));

  <span class="tok-comment">// Real SQLite Bulkhead + Circuit Breaker + Error Budget Ledger drill</span>
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(&#96;
    CREATE TABLE budget_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      budget_errors INTEGER NOT NULL,
      used_errors INTEGER NOT NULL DEFAULT 0,
      policy TEXT NOT NULL DEFAULT 'NORMAL',
      tier2_kill_switch INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE req_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tier TEXT NOT NULL,
      outcome TEXT NOT NULL,
      detail TEXT NOT NULL
    );
    INSERT INTO budget_state (id, budget_errors) VALUES (1, 3);
  &#96;);

  const bulkhead = { TIER0_BOOKING: { max: 8, inFlight: 0 }, TIER2_AI: { max: 3, inFlight: 0 } };
  const cbAi1 = { state: 'CLOSED', openUntilSec: 0 };
  const trace = [];

  function handleTier2Ai(nowSec, gw1Status, gw2Status) {
    const st = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
    if (st.tier2_kill_switch === 1) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'DEGRADED', 'KILL_SWITCH_ACTIVE')").run();
      return 'DEGRADED (KILL_SWITCH_ACTIVE)';
    }
    if (bulkhead.TIER2_AI.inFlight &gt;= bulkhead.TIER2_AI.max) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'SHED', 'BULKHEAD_FULL')").run();
      return 'SHED (BULKHEAD_FULL 3/3)';
    }
    bulkhead.TIER2_AI.inFlight++;
    try {
      if (cbAi1.state === 'OPEN' &amp;&amp; nowSec &gt;= cbAi1.openUntilSec) {
        cbAi1.state = 'HALF_OPEN';
      }
      if (cbAi1.state !== 'OPEN') {
        if (gw1Status === 200) {
          cbAi1.state = 'CLOSED';
          db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'OK', 'AI_GW1')").run();
          return 'OK via AI_GW1 (CB=CLOSED)';
        }
        <span class="tok-comment">// Any non-200 (including 5xx/timeout or failed HALF_OPEN probe) trips back to OPEN:</span>
        <span class="tok-comment">// 401/403 cools down 600s (cuongthai.com pattern); 5xx/timeout cools down 60s (Lesson 1.4).</span>
        const cooldown = gw1Status === 401 || gw1Status === 403 ? 600 : 60;
        cbAi1.state = 'OPEN';
        cbAi1.openUntilSec = nowSec + cooldown;
      }
      if (gw2Status === 200) {
        db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'OK', 'FAILOVER_AI_GW2')").run();
        return &#96;OK via FAILOVER_AI_GW2 (GW1_CB=&#36;{cbAi1.state})&#96;;
      }
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'DEGRADED', 'STATIC_TIMETABLE')").run();
      return 'DEGRADED (STATIC_TIMETABLE)';
    } finally {
      bulkhead.TIER2_AI.inFlight--;
    }
  }

  function handleTier0Booking(ok) {
    if (bulkhead.TIER0_BOOKING.inFlight &gt;= bulkhead.TIER0_BOOKING.max) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'SHED', 'BULKHEAD_FULL')").run();
      return &#96;HTTP 503 SHED (TIER0_BULKHEAD_FULL &#36;{bulkhead.TIER0_BOOKING.max}/&#36;{bulkhead.TIER0_BOOKING.max})&#96;;
    }
    bulkhead.TIER0_BOOKING.inFlight++;
    try {
      db.exec('BEGIN IMMEDIATE');
      try {
        if (ok) {
          db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'OK', 'BOOKED')").run();
          db.exec('COMMIT');
          return 'HTTP 201 BOOKED';
        }
        db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'ERR_502', 'UPSTREAM_FAIL')").run();
        db.prepare('UPDATE budget_state SET used_errors = used_errors + 1 WHERE id = 1').run();
        const st = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
        if (st.used_errors &gt;= st.budget_errors) {
          db.prepare("UPDATE budget_state SET policy = 'FEATURE_FREEZE', tier2_kill_switch = 1 WHERE id = 1").run();
        }
        const after = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
        db.exec('COMMIT');
        return &#96;HTTP 502 (budget=&#36;{after.used_errors}/&#36;{after.budget_errors}, policy=&#36;{after.policy}, killT2=&#36;{after.tier2_kill_switch})&#96;;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    } finally {
      bulkhead.TIER0_BOOKING.inFlight--;
    }
  }

  trace.push('Pha 1 (t=10s, AI_GW1=401): ' + handleTier2Ai(10, 401, 200));
  bulkhead.TIER2_AI.inFlight = 3;
  trace.push('Pha 2a (t=20s, Tier2 3/3): ' + handleTier2Ai(20, 200, 200));
  trace.push('Pha 2b (t=20s, Tier0 dat ve): ' + handleTier0Booking(true));
  bulkhead.TIER2_AI.inFlight = 0;
  trace.push('Pha 3a (t=30s, Tier0 502 #1): ' + handleTier0Booking(false));
  trace.push('Pha 3b (t=31s, Tier0 502 #2): ' + handleTier0Booking(false));
  trace.push('Pha 3c (t=32s, Tier0 502 #3): ' + handleTier0Booking(false));
  trace.push('Pha 3d (t=35s, Tier2 sau kill switch): ' + handleTier2Ai(35, 200, 200));
  db.prepare("UPDATE budget_state SET policy = 'NORMAL', tier2_kill_switch = 0 WHERE id = 1").run();
  trace.push('Pha 4 (t=620s, probe HALF_OPEN AI_GW1=200): ' + handleTier2Ai(620, 200, 200));

  const summaryRows = db
    .prepare('SELECT tier, outcome, COUNT(*) AS n FROM req_log GROUP BY tier, outcome ORDER BY tier, outcome')
    .all();
  db.close();

  return { targetDownMin, topologies, trace, summaryRows };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// PRINT FULL REPORT</span>
<span class="tok-comment">// ============================================================================</span>
const g1 = runGate1Estimation(cfg);
const g2 = runGate2Bottleneck(cfg, g1);
const g3 = runGate3CostAndGuard(cfg);
const g4 = runGate4SloAndResilience(cfg);

console.log('=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===');
console.log(&#96;Gia dinh: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | MAU=&#36;{cfg.mau.toLocaleString('en-US')} | Xe=&#36;{cfg.busCount} | Tang truong=+&#36;{Math.round(cfg.annualGrowthRate * 100)}%/nam | Gio cong=$&#36;{cfg.hourlyEngUsd}/h | SLO=&#36;{cfg.sloTargetPct}%&#96;);

console.log('&#92;n[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)');
console.log(&#96;  QPS nguoi dung TB=&#36;{g1.userAvgQps.toFixed(2)} | GPS IoT 24/7=&#36;{g1.gpsQps.toFixed(1)} req/s&#96;);
console.log(&#96;  QPS nen cao diem (x&#36;{cfg.peakFactor} + IoT)=&#36;{g1.peakBaseQps.toFixed(1)} | Song 06:55 (&#36;{g1.rushUsers} SV / &#36;{cfg.rushWindowSec}s)=+&#36;{g1.rushBurstQps.toFixed(1)} req/s&#96;);
console.log(&#96;  =&gt; Tong QPS cu soc Nam 1 = &#36;{g1.surgeTotalQps.toFixed(1)} req/s | Bang thong dinh = &#36;{g1.surgeBandwidthMbps.toFixed(2)} Mbps&#96;);
console.log(&#96;  =&gt; Du phong Nam 5 (he so cong don 5 nam=&#36;{g1.sumGrowthFactor.toFixed(2)}x): DAU=&#36;{g1.y5Dau.toLocaleString('en-US')} | Tong QPS cu soc=&#36;{g1.y5SurgeQps.toFixed(1)} req/s&#96;);
console.log(&#96;  =&gt; Dat ve 5 nam: logic=&#36;{g1.booking5yLogicGb.toFixed(1)} GB -&gt; vat ly (x3)=&#36;{g1.booking5yPhysGb.toFixed(1)} GB -&gt; kem 2 backup=&#36;{g1.booking5yWithBackupsGb.toFixed(1)} GB&#96;);
console.log(&#96;  =&gt; GPS 5 nam: logic=&#36;{g1.gps5yLogicGb.toFixed(1)} GB -&gt; vat ly (x3)=&#36;{g1.gps5yPhysGb.toFixed(1)} GB | Kho nong 30d (Nam 5) trong PG=&#36;{g1.gpsHot30dPhysGb.toFixed(1)} GB (phan cu sang R2)&#96;);

console.log('&#92;n[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)');
console.log(&#96;  Pool DB (C=&#36;{cfg.dbPoolSize}, an toan 70%&lt;=&#36;{g2.safeMaxConns.toFixed(1)} ket noi; tai nen W_base=5ms chiem L_base=&#36;{g2.baseConns.toFixed(2)}):&#96;);
console.log(&#96;  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=&#36;{g2.poolMaxSlowRps.toFixed(1)} req/s (70%=&#36;{g2.safeSlowRps.toFixed(1)}) | Tong L=&#36;{g2.neededConnsSlow.toFixed(1)} ket noi -&gt; VO POOL!&#96;);
console.log(&#96;  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=&#36;{g2.poolMaxFixedRps.toFixed(1)} req/s (70%=&#36;{g2.safeFixedRps.toFixed(1)}) | Tong L=&#36;{g2.neededConnsFixed.toFixed(2)} (&#36;{g2.bookConnsFixed.toFixed(2)}+&#36;{g2.baseConns.toFixed(2)}) -&gt; &#36;{g2.fixedVerdict}&#96;);
console.log(&#96;  SQLite V1 (&#36;{g2.v1.rows} dong, khong index + gzipSync lv9): avg=&#36;{g2.v1.avgMs.toFixed(2)}ms | p50=&#36;{g2.v1.p50Ms.toFixed(2)}ms | p99=&#36;{g2.v1.p99Ms.toFixed(2)}ms | ~&#36;{g2.v1.rps1c.toFixed(1)} req/s/1c | raw=&#36;{g2.v1.rawKb.toFixed(1)} KB (gz=&#36;{g2.v1.gzKb.toFixed(1)} KB)&#96;);
console.log(&#96;  SQLite V2 (&#36;{g2.v2.rows} dong, index ghep + LIMIT 20)      : avg=&#36;{g2.v2.avgMs.toFixed(3)}ms | p50=&#36;{g2.v2.p50Ms.toFixed(3)}ms | p99=&#36;{g2.v2.p99Ms.toFixed(3)}ms | ~&#36;{g2.v2.rps1c.toFixed(0)} req/s/1c | raw=&#36;{g2.v2.rawKb.toFixed(2)} KB&#96;);
console.log(&#96;  =&gt; Tang toc &#36;{g2.speedup.toFixed(1)}x | Giam payload tho &#36;{g2.rawPayloadReduction.toFixed(1)}x (wire &#36;{g2.wirePayloadReduction.toFixed(1)}x) | Plan V2: &#36;{g2.planV2}&#96;);

console.log('&#92;n[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)');
console.log(&#96;  Luu luong video/anh ra (egress): &#36;{g3.egressGbMonth.toFixed(0)} GB/thang&#96;);
for (const p of g3.plans) {
  console.log(
    &#96;  - &#36;{p.name.padEnd(34)} | Ha tang=$&#36;{p.infraUsd.toFixed(0).padStart(5)} ($&#36;{p.infraPer1kMau.toFixed(2)}/1kMAU) | Ops(&#36;{p.opsHours}h)=$&#36;{p.opsUsd.toFixed(0).padStart(4)} | TCO=$&#36;{p.tcoUsd.toFixed(0).padStart(5)} ($&#36;{p.tcoPer1kMau.toFixed(2)}/1kMAU)&#96;
  );
}
console.log(&#96;  Chot ngan sach AI 4 lop (SQLite BEGIN IMMEDIATE, day=&#36;{cfg.aiGuardDay}, soft=$0.10, hard=$0.16, cap=12k tok/nguoi):&#96;);
for (const ev of g3.events) {
  console.log(&#96;    [&#36;{ev.decision.padEnd(5)}] &#36;{ev.userId.padEnd(11)} (&#36;{ev.kind.padEnd(11)}, &#36;{String(ev.tokens).padStart(4)} tok, $&#36;{ev.estUsd.toFixed(2)}) -&gt; &#36;{ev.reason}&#96;);
}
console.log(&#96;  =&gt; Tong chi AI thuc te da duyet trong ngay &#36;{cfg.aiGuardDay}: $&#36;{g3.totalSpentUsd.toFixed(2)} (khong vuot tran cung $0.16)&#96;);

console.log('&#92;n[4] TOAN HOC SLO, SHARED FATE &amp; PHONG THU HONG HOC (BAI 1.4)');
console.log(&#96;  Muc tieu SLO=&#36;{cfg.sloTargetPct}% =&gt; Ngan sach chet 30 ngay = &#36;{g4.targetDownMin.toFixed(2)} phut&#96;);
for (const t of g4.topologies) {
  console.log(&#96;  - &#36;{t.label.padEnd(46)} | &#36;{t.pct.toFixed(4)}% | &#36;{t.downMin.toFixed(2).padStart(6)} phut/30d | &#36;{t.pass ? 'DAT' : 'TRUOT'}&#96;);
}
console.log('  Dien tap Bulkhead + Circuit Breaker + Error Budget Ledger (SQLite):');
for (const line of g4.trace) console.log(&#96;    &#36;{line}&#96;);
console.log('  Tong hop bang req_log SQLite:', JSON.stringify(g4.summaryRows));</code></pre>

<p>Real output of the reference solution measured on the authoring machine (macOS arm64, Node v26.8.1 — one run; SQLite millisecond figures vary slightly by CPU):</p>
<div class="out">=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===
Gia dinh: DAU=30,000 | MAU=75,000 | Xe=200 | Tang truong=+40%/nam | Gio cong=$45/h | SLO=99.9%

[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)
  QPS nguoi dung TB=4.86 | GPS IoT 24/7=40.0 req/s
  QPS nen cao diem (x6 + IoT)=69.2 | Song 06:55 (4500 SV / 15s)=+300.0 req/s
  =&gt; Tong QPS cu soc Nam 1 = 369.2 req/s | Bang thong dinh = 11.54 Mbps
  =&gt; Du phong Nam 5 (he so cong don 5 nam=10.95x): DAU=115,248 | Tong QPS cu soc=1418.2 req/s
  =&gt; Dat ve 5 nam: logic=62.5 GB -&gt; vat ly (x3)=187.5 GB -&gt; kem 2 backup=562.6 GB
  =&gt; GPS 5 nam: logic=1800.3 GB -&gt; vat ly (x3)=5400.8 GB | Kho nong 30d (Nam 5) trong PG=155.8 GB (phan cu sang R2)

[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)
  Pool DB (C=10, an toan 70%&lt;=7.0 ket noi; tai nen W_base=5ms chiem L_base=0.35):
  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=25.0 req/s (70%=17.5) | Tong L=120.3 ket noi -&gt; VO POOL!
  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=500.0 req/s (70%=350.0) | Tong L=6.35 (6.00+0.35) -&gt; DAT
  SQLite V1 (400 dong, khong index + gzipSync lv9): avg=2.91ms | p50=2.83ms | p99=3.44ms | ~343.2 req/s/1c | raw=102.3 KB (gz=8.7 KB)
  SQLite V2 (20 dong, index ghep + LIMIT 20)      : avg=0.018ms | p50=0.017ms | p99=0.031ms | ~56987 req/s/1c | raw=1.42 KB
  =&gt; Tang toc 166.0x | Giam payload tho 71.9x (wire 6.1x) | Plan V2: SEARCH schedules USING INDEX idx_sched_route_bucket_status (route_code=? AND departure_bucket=? AND status=?)

[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)
  Luu luong video/anh ra (egress): 10500 GB/thang
  - PA A: VPS + R2 + Dinh tuyen AI     | Ha tang=$ 2761 ($36.82/1kMAU) | Ops(22h)=$ 990 | TCO=$ 3751 ($50.02/1kMAU)
  - PA B: Cloud + S3 + 1 LLM lon       | Ha tang=$22981 ($306.41/1kMAU) | Ops(14h)=$ 630 | TCO=$23611 ($314.81/1kMAU)
  - PA C: Managed + R2 + Dinh tuyen AI | Ha tang=$ 2923 ($38.98/1kMAU) | Ops(6h)=$ 270 | TCO=$ 3193 ($42.58/1kMAU)
  Chot ngan sach AI 4 lop (SQLite BEGIN IMMEDIATE, day=2026-12-02, soft=$0.10, hard=$0.16, cap=12k tok/nguoi):
    [BLOCK] cron_report (background , 6000 tok, $0.04) -&gt; BG_DISABLED_BY_DEFAULT
    [ALLOW] sv_an       (interactive, 9000 tok, $0.06) -&gt; OK
    [BLOCK] sv_an       (interactive, 5000 tok, $0.03) -&gt; USER_DAILY_TOKEN_CAP
    [ALLOW] sv_binh     (interactive, 8000 tok, $0.05) -&gt; OK
    [BLOCK] cron_report (background , 4000 tok, $0.02) -&gt; SOFT_DAILY_USD_CAP
    [ALLOW] sv_chi      (interactive, 5000 tok, $0.03) -&gt; OK
    [BLOCK] sv_dung     (interactive, 6000 tok, $0.04) -&gt; HARD_DAILY_USD_CAP
  =&gt; Tong chi AI thuc te da duyet trong ngay 2026-12-02: $0.14 (khong vuot tran cung $0.16)

[4] TOAN HOC SLO, SHARED FATE &amp; PHONG THU HONG HOC (BAI 1.4)
  Muc tieu SLO=99.9% =&gt; Ngan sach chet 30 ngay = 43.20 phut
  - 1. Chuoi goc 7 thanh phan dong bo (+ deploy)   | 98.5972% | 606.02 phut/30d | TRUOT
  - 2. Cat phu thuoc mem (1 App tren 1 VPS)        | 99.7902% |  90.65 phut/30d | TRUOT
  - 3a. Ao tuong 2 App (BO QUEN Shared Fate)       | 99.9400% |  25.93 phut/30d | DAT
  - 3b. Thuc te 2 App CUNG 1 VPS (Shared Fate)     | 99.8401% |  69.09 phut/30d | TRUOT
  - 4. Multi-AZ + PG Multi-AZ + Canary deploy      | 99.9599% |  17.32 phut/30d | DAT
  Dien tap Bulkhead + Circuit Breaker + Error Budget Ledger (SQLite):
    Pha 1 (t=10s, AI_GW1=401): OK via FAILOVER_AI_GW2 (GW1_CB=OPEN)
    Pha 2a (t=20s, Tier2 3/3): SHED (BULKHEAD_FULL 3/3)
    Pha 2b (t=20s, Tier0 dat ve): HTTP 201 BOOKED
    Pha 3a (t=30s, Tier0 502 #1): HTTP 502 (budget=1/3, policy=NORMAL, killT2=0)
    Pha 3b (t=31s, Tier0 502 #2): HTTP 502 (budget=2/3, policy=NORMAL, killT2=0)
    Pha 3c (t=32s, Tier0 502 #3): HTTP 502 (budget=3/3, policy=FEATURE_FREEZE, killT2=1)
    Pha 3d (t=35s, Tier2 sau kill switch): DEGRADED (KILL_SWITCH_ACTIVE)
    Pha 4 (t=620s, probe HALF_OPEN AI_GW1=200): OK via AI_GW1 (CB=CLOSED)
  Tong hop bang req_log SQLite: [{"tier":"TIER0_BOOKING","outcome":"ERR_502","n":3},{"tier":"TIER0_BOOKING","outcome":"OK","n":1},{"tier":"TIER2_AI","outcome":"DEGRADED","n":1},{"tier":"TIER2_AI","outcome":"OK","n":2},{"tier":"TIER2_AI","outcome":"SHED","n":1}]</div>

<p>Now run the 4× scale-up stress test (<code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>) and read what flips from green to red:</p>
<div class="out">=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===
Gia dinh: DAU=120,000 | MAU=300,000 | Xe=800 | Tang truong=+50%/nam | Gio cong=$45/h | SLO=99.9%

[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)
  QPS nguoi dung TB=19.44 | GPS IoT 24/7=160.0 req/s
  QPS nen cao diem (x6 + IoT)=276.7 | Song 06:55 (18000 SV / 15s)=+1200.0 req/s
  =&gt; Tong QPS cu soc Nam 1 = 1476.7 req/s | Bang thong dinh = 46.15 Mbps
  =&gt; Du phong Nam 5 (he so cong don 5 nam=13.19x): DAU=607,500 | Tong QPS cu soc=7475.6 req/s
  =&gt; Dat ve 5 nam: logic=301.2 GB -&gt; vat ly (x3)=903.7 GB -&gt; kem 2 backup=2711.2 GB
  =&gt; GPS 5 nam: logic=8676.0 GB -&gt; vat ly (x3)=26027.9 GB | Kho nong 30d (Nam 5) trong PG=821.2 GB (phan cu sang R2)

[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)
  Pool DB (C=10, an toan 70%&lt;=7.0 ket noi; tai nen W_base=5ms chiem L_base=1.38):
  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=25.0 req/s (70%=17.5) | Tong L=481.4 ket noi -&gt; VO POOL!
  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=500.0 req/s (70%=350.0) | Tong L=25.38 (24.00+1.38) -&gt; VUOT NGUONG AN TOAN 70% -&gt; CAN MO RONG (CHUONG 2)
…
[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)
  Luu luong video/anh ra (egress): 42000 GB/thang
  - PA A: VPS + R2 + Dinh tuyen AI     | Ha tang=$10998 ($36.66/1kMAU) | Ops(38h)=$1710 | TCO=$12708 ($42.36/1kMAU)
  - PA B: Cloud + S3 + 1 LLM lon       | Ha tang=$91611 ($305.37/1kMAU) | Ops(22h)=$ 990 | TCO=$92601 ($308.67/1kMAU)
  - PA C: Managed + R2 + Dinh tuyen AI | Ha tang=$11484 ($38.28/1kMAU) | Ops(10h)=$ 450 | TCO=$11934 ($39.78/1kMAU)</div>

<p>Read that output like a senior architect: at <code>30k DAU</code>, moving the external map call out of the SQL transaction (keeping <code>W_book = 20 ms</code>) + adding the composite index keeps a <code>10-connection</code> pool safely below 70% even with baseline reads and GPS stacked on top (<code>L_total = 6.00 + 0.35 = 6.35 &lt;= 7.0</code>). At <code>120k DAU</code>, the 06:55 wave hits <code>1,200 req/s</code> plus <code>276.7 req/s</code> baseline and demands <code>L_total = 24.00 + 1.38 = 25.38</code> connections — breaching the 70% safety threshold and handing you an exact, math-backed trigger to enter Chapter 2 (read replicas, Redis caching, queues, and stateless horizontal scaling). Also note a critical PostgreSQL porting difference: <code>BEGIN IMMEDIATE</code> and <code>PRAGMA busy_timeout</code> are SQLite-specific; on PostgreSQL's default <code>READ COMMITTED</code> isolation level, a bare <code>SELECT SUM(...) FROM ai_ledger</code> followed by <code>INSERT</code> acquires <em>no row lock</em> (suffering from write skew under concurrency, and PostgreSQL forbids <code>FOR UPDATE</code> on aggregate functions like <code>SUM</code>). On PostgreSQL, wrap your check in <code>BEGIN</code> + <code>SET LOCAL lock_timeout = '5s'</code> and either lock a parent row first (<code>SELECT ... FROM ai_caps WHERE id = 1 FOR UPDATE</code>) or execute an atomic conditional <code>UPDATE</code> on a daily counter table instead of a bare <code>SELECT SUM</code> over the ledger (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>).</p>

<h3>🚀 Stretch challenges (for going further)</h3>
<ul>
  <li><strong>Challenge 1 — Multi-Window Burn Rate alert engine:</strong> Add a function to <code>02-loi-giai-tham-khao.mjs</code> implementing Google SRE's 4 multi-window burn-rate pairs from <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a> (<code>1h+5m @ 14.4×</code>, <code>6h+30m @ 6×</code>, <code>24h+2h @ 3×</code>, <code>72h+6h @ 1×</code>; see also <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>). Feed it a 5-minute 100% outage followed by 10 healthy minutes and verify why the <code>AND</code> short-window gate stops false paging immediately after recovery.</li>
  <li><strong>Challenge 2 — TCO crossover finder (<code>HOURLY_ENG_USD</code> sweep):</strong> Loop <code>hourlyEngUsd</code> from <code>$0/h</code> (unpaid student side project) to <code>$60/h</code> (company team) in steps of <code>$5</code> and print the exact hourly rate where PA C (Managed + R2) overtakes PA A (VPS + R2) on TCO at 75k MAU.</li>
  <li><strong>Challenge 3 — Real disk bloat check (<code>fsync</code> vs batch + <code>VACUUM</code>):</strong> Replicate the disk test from <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> on a temporary SQLite file in your working directory (avoiding <code>/tmp</code> tmpfs) for 20,000 GPS rows: delete 50% of old rows, measure file size before and after <code>VACUUM</code>, and link your finding to the real 18/08/2026 disk-full incident on <code>cuongthai.com</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
</ul>

<h3>🛠 Project Milestone 1: Capacity, bottleneck, TCO, and SLO dossier for your course topic</h3>
<p>Now extend the <code>my-system-design-portfolio/</code> Git repository you tagged <code>milestone-0</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> with Chapter 1's four-gate engineering dossier for <strong>your own registered topic from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/01-capacity-cost-slo.md</span><span class="lz-v">Complete Chapter 1 dossier: measured local/VPS latency table, avg/peak/surge QPS + 5-year ×3 physical &amp; backup storage, Little's Law pool budget, 3-plan TCO table (<code>$/1k MAU</code>), serial + Shared Fate availability table, and 4-zone Error Budget Policy + Tier 0/1/2 map.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/01-chapter1-audit.mjs</span><span class="lz-v">Runnable Node.js + SQLite script tailored to your topic (supports env-var stress overrides) proving before/after endpoint optimization on &gt;=20,000 rows, 4-layer cost/AI cap, and Bulkhead/Circuit Breaker/Error Budget drill.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/01-chapter1-audit.txt</span><span class="lz-v">Unedited real stdout captured from running your script on both baseline and 3×–4× scale-up scenarios.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/002-chapter1-slo-cost-budget.md</span><span class="lz-v">One-page ADR locking your Stage-1 SLO target, chosen hosting tier by TCO, and exact numerical revisit triggers that launch Chapter 2 upgrades.</span></div>
</div>

<p><strong>What Milestone 1 means for each registered course topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Burst &amp; 5-year disk hot spot (1.1)</th><th>First DB pool / endpoint bottleneck (1.2)</th><th>Cost &amp; SLO/Shared Fate choice (1.3–1.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>07:00 lab booking surge + 24/7 IoT sensor rows (hot 90d PG vs cold R2)</td><td>External AI/notification call outside booking tx; composite index on <code>(campus_id, lab_id, slot_start)</code></td><td>R2 for lab videos + 4-layer AI assistant cap; Tier 0 Booking vs Tier 2 AI; 99.9% Multi-AZ trigger</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Course launch enrollment wave + HLS lecture video egress</td><td>Enrollment + payment webhook outside DB lock; indexed lesson progress query</td><td>R2 zero-egress vs S3 (huge savings) + AI tutor cap; Tier 0 Video/Login vs Tier 2 AI Quiz Helper</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Flash-sale ticket opening (10–15s spike) + audit log 5-year growth</td><td>Payment gateway call outside seat-hold tx; indexed seat availability query</td><td>Managed DB TCO vs VPS ops risk; Tier 0 Checkout vs Tier 2 Recommendations; strict 99.9%+ SLO</td></tr>
    <tr><td><strong>4. Food delivery &amp; table booking</strong></td><td>11:45 lunch &amp; 18:30 dinner surges + courier GPS ping table</td><td>Map/routing API outside order tx; indexed restaurant-menu &amp; active-order query</td><td>Hot 30d courier GPS vs R2 archive + SMS/map API cap; Tier 0 Place Order vs Tier 2 Promo Feed</td></tr>
    <tr><td><strong>5. URL shortener &amp; multi-user file share</strong></td><td>Viral link redirect spike + large file egress bandwidth</td><td>Malware-scan HTTP outside link-create tx; indexed short-code lookup</td><td>R2 zero-egress (essential for file share) + lifecycle expiry; Tier 0 Redirect vs Tier 2 Click Analytics</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Identify your sharpest 15s burst + largest growing table over 5 years</td><td>Move your slowest external I/O out of DB tx + index your heaviest list endpoint</td><td>Price 3 hosting plans with engineer TCO + cut at least 2 soft dependencies from Tier 0</td></tr>
  </tbody>
</table>

<p>Add these files right alongside your <code>milestone-0</code> artifacts in <code>my-system-design-portfolio/</code> <em>(documentation tree template — fill in your own topic's numbers, do not copy DormShuttle)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                    # Update milestone table with Milestone 1 status
  docs/
    00-overview.md                             # From Milestone 0
    01-capacity-cost-slo.md                    # NEW: 1.1 Est/5y · 1.2 Little/Endpoint · 1.3 TCO/AI · 1.4 SLO/Shared Fate
    diagrams/
      c4-container.mmd                         # Update if cutting soft deps changed Tier 0/1/2 boundaries
    12-adrs/
      001-stage1-single-vps-r2.md              # From Milestone 0
      002-chapter1-slo-cost-budget.md          # NEW: SLO target, TCO hosting choice &amp; Chapter 2 revisit triggers
  prototypes/
    00-chapter0-audit.mjs                      # From Milestone 0
    01-chapter1-audit.mjs                      # NEW: Runnable 4-gate Chapter 1 audit script
    01-chapter1-audit.txt                      # NEW: Real output (baseline + scale-up stress run)</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — copy-pasting blog latency numbers or claiming <code>99.9%</code> on 1 VPS without Shared Fate math.</strong> Reviewers spot fake capacity docs in ten seconds: if your <code>docs/01-capacity-cost-slo.md</code> promises <code>99.9%</code> availability on a single VPS with a single PostgreSQL container and manual SSH deploys, your own Shared Fate formula proves you will miss it (~90 minutes/month down vs 43.2 minutes allowed). Either negotiate an honest <code>99.5%</code> Stage-1 SLO on 1 VPS with a clear revisit trigger, or budget Multi-AZ explicitly in your TCO sheet.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Measure &amp; project 5-year numbers</div><div class="lz-nsub">Compute avg/peak/burst QPS, Mbps, ×3 physical DB size + 2 backups, and hot vs cold storage for your topic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Verify Little's Law &amp; SQLite endpoint</div><div class="lz-nsub">Prove DB pool safety at 70% ceiling and benchmark your hottest list query before/after indexing on &gt;=20,000 rows.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Model 3-plan TCO &amp; 4-layer caps</div><div class="lz-nsub">Compare VPS+R2 vs Cloud+S3 vs Managed+R2 with engineer ops hours and prove your 4-layer AI/API spend cap in SQLite.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run Shared Fate &amp; Failure drill</div><div class="lz-nsub">Cut soft dependencies off Tier 0, verify Shared Fate math, and capture Bulkhead/Circuit Breaker/<code>FEATURE_FREEZE</code> output.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Write ADR-002 &amp; tag <code>milestone-1</code></div><div class="lz-nsub">Commit all files + <code>.txt</code> evidence and run <code>git tag milestone-1</code> before moving into Chapter 2.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 1):</strong></p>
<ul>
  <li>Your repo contains <code>docs/01-capacity-cost-slo.md</code>, <code>docs/12-adrs/002-chapter1-slo-cost-budget.md</code>, and <code>prototypes/01-chapter1-audit.mjs</code> + <code>.txt</code>.</li>
  <li>Your script runs cleanly on Node 22.13+ (or with <code>--experimental-sqlite</code> on 22.5–22.12), shows &gt;10× query speedup with <code>EXPLAIN QUERY PLAN</code> using an index, blocks all 4 AI/API cost guard layers, and demonstrates Shared Fate + Bulkhead + <code>FEATURE_FREEZE</code>.</li>
  <li>Every number in <code>docs/01-capacity-cost-slo.md</code> matches your captured <code>.txt</code> output, and <code>git tag milestone-1</code> is created.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>Inside mature engineering organizations, Lab 1 and Milestone 1 mirror a real <strong>Production Readiness &amp; Capacity Review (PRR)</strong> combined with a <strong>FinOps Sign-off</strong>. Before finance approves a cloud budget or SRE agrees to carry a pager for a new service, the owning backend engineer presents four proofs: (1) a parameterized load &amp; 5-year storage model (not a static spreadsheet nobody can re-run), (2) a Little's Law connection-pool budget backed by a real query plan and load test (you will practice full k6 load testing in the upcoming <em>Performance &amp; Load Testing</em> course), (3) unit economics (<code>$/1,000 MAU</code> + TCO) with automated hard caps against runaway egress or LLM loops, and (4) a dependency graph separating Tier 0 from Tier 2 with an explicit Error Budget Policy handed off to on-call teams (you will study formal incident command and runbooks in the upcoming <em>Incident Response</em> course, and you can already read real postmortems in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability 11.3</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">11.4</a>, plus rollback drills in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a>). Next, lock in Chapter 1 with <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">Lesson 1.6 — Chapter 1 Quiz</a>, then begin <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1 — Stage 1: Everything on one VPS</a> (and track your overall progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run the flawed starter script <code>node chay/sysd-1-5-lab/01-khung-bat-dau.mjs</code> and list all four hidden defects in its output (<code>avgQps: 4.86</code> without surge, <code>rowsReturned: 400</code> with blocking gzip, <code>$0.64/1k MAU</code> missing egress/LLM/TCO, and the wrong <code>99.8057%</code> average of the 7 runtime components).</li>
  <li>Copy it to your own file, fix the four <code>TODO</code> functions using the assumptions already packed in <code>brief</code> plus the 3-tier hints, and compare your numbers against <code>node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Run the 4× scale-up stress test: <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code> and observe where multi-workload Little's Law flips the 10-connection pool past the 70% threshold (<code>L_total = 25.38</code>) and where 5-year GPS storage reaches <code>26,027.9 GB</code>.</li>
  <li>Adapt the script into <code>my-system-design-portfolio/prototypes/01-chapter1-audit.mjs</code> for your registered Milestone 1 topic, capture <code>01-chapter1-audit.txt</code>, finish <code>docs/01-capacity-cost-slo.md</code> + <code>docs/12-adrs/002-chapter1-slo-cost-budget.md</code>, and tag <code>milestone-1</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> exposes the 4 blind spots (including <code>99.8057%</code>); your fixed script (or <code>02-loi-giai-tham-khao.mjs</code>) outputs <code>369.2 req/s</code> surge, multi-workload pool <code>L_total = 120.3 → 6.35</code> connections, <code>USING INDEX idx_sched_route_bucket_status</code>, PA C winning TCO at <code>$3,193</code>, daily-scoped <code>$0.14</code> capped AI spend, 7-component serial (+ deploy) <code>98.5972% TRUOT</code> vs Multi-AZ <code>99.9599% DAT</code> vs Shared Fate <code>99.8401% TRUOT</code>, and <code>FEATURE_FREEZE</code> triggered on the 3rd Tier 0 error — plus your <code>milestone-1</code> commit is tagged.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Synchronized surge (Burst QPS)</span><span class="v">A short, simultaneous wave of users clicking at the exact same second (e.g., 06:55 bus booking), stacked on top of rush-hour and 24/7 IoT baseline load.</span></div>
  <div class="kv"><span class="k">Physical storage amplification</span><span class="v">The ~3× gap between raw logical row bytes and real database disk usage caused by B-tree indexes, MVCC dead tuples/bloat, and WAL logs (before counting backups).</span></div>
  <div class="kv"><span class="k">Little's Law pool ceiling</span><span class="v">Maximum throughput <code>λ_max = C / W</code> of a connection pool of size <code>C</code> with mean transaction time <code>W</code> (and multi-workload sum <code>L_total = Σ λ_i × W_i</code>); teams size to ≤70% to avoid hockey-stick queue collapse.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership (TCO)</span><span class="v">True monthly system cost combining infrastructure invoices (compute, storage, egress, LLM) with engineering hours spent on ops, patching, backups, and on-call work.</span></div>
  <div class="kv"><span class="k">Shared Fate</span><span class="v">A single hidden point of failure (same VPS host, same single DB, or same bad deploy) that knocks out "redundant" replicas at the exact same time.</span></div>
  <div class="kv"><span class="k">Bulkhead</span><span class="v">Isolating concurrency slots or pools per service tier so a stalled Tier 2 feature (such as AI help) cannot starve Tier 0 core bookings.</span></div>
  <div class="kv"><span class="k">Error Budget Policy</span><span class="v">Pre-agreed engineering rules tied to remaining SLO budget — automatically triggering <code>FEATURE_FREEZE</code> and non-critical kill-switches when budget hits zero.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always stack <strong>human rush + 24/7 IoT + short synchronized bursts</strong> and multiply 5-year logical rows by <strong>×3 physical bloat + backups</strong>; separating 30-day hot GPS data (<code>155.8 GB</code>) from 5-year cold archives on R2 keeps PostgreSQL healthy.</li>
  <li>Apply <strong>multi-workload Little's Law (<code>L_total = λ_book × W_book + λ_base × W_base</code>)</strong> before tuning servers: moving a 380 ms external map call out of a 10-connection DB transaction boosts booking capacity 20× (<code>25 → 500 req/s</code>, dropping total occupancy from <code>120.3</code> to <code>6.35 &lt;= 7.0</code>), and a composite index + <code>LIMIT 20</code> + dropping blocking <code>gzipSync(level: 9)</code> speeds up SQLite reads by <code>~166×</code>.</li>
  <li>Judge infrastructure by <strong>TCO (Infra + Engineer Ops Hours)</strong> and unit economics (<code>$/1,000 MAU</code>): R2 zero-egress + task-routed AI + 4-layer atomic SQLite caps prevent a 7× bill explosion, and Managed services beat raw VPS on TCO once ops time is priced honestly.</li>
  <li>Never average availability percentages: multiply serial dependencies, account for <strong>Shared Fate</strong> (2 Apps on 1 VPS still fail <code>99.9%</code>), cut soft dependencies off Tier 0, and enforce Bulkheads, Circuit Breakers, and automatic <code>FEATURE_FREEZE</code>.</li>
  <li>Milestone 1 upgrades your <code>my-system-design-portfolio/</code> repo with a verified Chapter 1 dossier, runnable audit script, and ADR-002 tagged <code>milestone-1</code>.</li>
  <li>Next up: test your Chapter 1 judgment in <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">Lesson 1.6 (Quiz)</a>, then enter <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chapter 2 (Lesson 2.1)</a> to evolve from one VPS to one million users step by step.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Google SRE Book</span><span class="lc-sub">Free official reference for SLIs, SLOs, error budget policies, and designing systems for partial failure.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders' Library</span><span class="lc-sub">Production engineering articles on timeouts, retries with backoff/jitter, overload shedding, and avoiding shared-fate outages.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official reference for zero-egress object storage and lifecycle archiving used in DormShuttle's cost and 5-year GPS design.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative docs for composite B-tree indexes, EXPLAIN plans, connection limits, and MVCC/VACUUM storage behavior.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:sqlite</code> (<code>DatabaseSync</code>), <code>node:perf_hooks</code>, and <code>node:zlib</code> used in Lab 1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Lab &amp; Mốc dự án 1</span>
<h2>Lab 1 &amp; Mốc dự án 1: Kiểm toán năng lực, nút thắt, chi phí TCO và SLO trước khi mở rộng</h2>
<p class="lead">Những con số trên trang đọc sẽ rất nhanh trôi qua cho tới khi một cơn sóng buổi sáng đánh sập pool kết nối CSDL, hoá đơn băng thông ra (egress) S3 vượt xa tiền thuê máy chủ, hay một phụ thuộc chung số phận (Shared Fate) quét sạch ngân sách lỗi cả tháng chỉ trong 7 phút. Trong bài lab này, bạn sẽ kiểm toán bản thiết kế đầy lỗ hổng của một nền tảng xe buýt nội khu (<strong>DormShuttle</strong>), tự sửa 4 lỗi lớn tổng hợp toàn Chương 1 bằng mã Node.js + SQLite chạy thật, rồi hoàn thiện <strong>Mốc dự án 1</strong> cho chính đề tài xuyên khoá của bạn.</p>

<div class="callout ok"><p><strong>Tổng hợp toàn bộ Chương 1:</strong> Bài lab này nối liền cả bốn bài bạn vừa học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1 (Ước lượng bằng số đo thật &amp; dung lượng 5 năm)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2 (Định luật Little &amp; 5 loại nút thắt)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3 (Mô hình chi phí VPS/cloud/managed &amp; chốt LLM)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4 (SLO, Shared Fate &amp; Thiết kế cho hỏng hóc)</a>. Nếu bạn đã học phần nền về độ trễ, test tải, pool kết nối, lưu trữ không tính egress hay hợp đồng SLO ở <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API Design 8.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">8.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">8.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">8.6</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a> hay <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, bài lab này gộp cả bốn chiều kích thành MỘT quyết định kiến trúc xuyên suốt. Đề tài mẫu (<strong>DormShuttle</strong>) cố ý <em>không</em> nằm trong 5 đề tài gợi ý cuối khoá và khác hoàn toàn UniPrint ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> để bạn luyện đủ nước đi mà không bị lộ sẵn đáp án cho Mốc dự án 1 của riêng mình.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 1: Cứu nền tảng DormShuttle trước tuần khai giảng</h3>
<p>Hãy hình dung Chương 1 giống như lập kế hoạch vận hành một nhà ăn ký túc xá trước tuần khai giảng: biết số suất bán <em>trung bình cả ngày</em> chẳng giúp ích gì nếu đúng 06:55 sáng có 4.500 sinh viên ùa vào đặt suất trong vỏn vẹn 15 giây, cô thu ngân lại cứ bấm một đơn là dừng 380 ms để gọi điện hỏi bên ngoài, còn hoá đơn nguyên liệu thì giấu khoản phí giao hàng đắt gấp mấy lần tiền thuê mặt bằng. Giả sử đội bạn sắp trình duyệt ngân sách hạ tầng và kế hoạch ra mắt cho <strong>DormShuttle — Nền tảng đặt chỗ xe buýt nội khu, theo dõi GPS xe trực tiếp và trợ lý AI tra tuyến</strong> phục vụ 12 ký túc xá và khu công nghệ cao:</p>
<ul>
  <li><strong>Người dùng, GPS IoT &amp; cơn sóng sáng 06:55:</strong> <code>30.000 DAU</code> (<em>Daily Active Users</em> — người dùng hoạt động hằng ngày, tương ứng <code>75.000 MAU</code> — người dùng hằng tháng với hệ số <code>2,5×</code>), trung bình 12 lượt đọc (xem lịch/vé) và 2 lượt ghi (đặt/huỷ chuyến) mỗi sinh viên/ngày, giờ cao điểm gấp <code>6×</code> trung bình ngày. Độc lập với người dùng, <code>200 xe buýt</code> gửi toạ độ GPS mỗi <code>5 giây</code> liên tục 24/7 (<code>40 lượt ghi/giây</code>). Đúng <code>06:55</code> mỗi sáng, <code>4.500 sinh viên</code> (<code>15%</code> DAU) cùng bấm "Đặt chuyến 07:15" trong cửa sổ <strong>15 giây</strong>. Lưu lượng và đội xe dự kiến tăng trưởng kép <strong>+40%/năm</strong> suốt 5 năm.</li>
  <li><strong>Dữ liệu &amp; băng thông media:</strong> Mỗi dòng đặt vé nặng ~<code>280 byte</code> logic; mỗi dòng GPS nặng ~<code>140 byte</code> logic; phản hồi API sau tối ưu trung bình <code>4 KB</code>. Video camera hành trình và clip hướng dẫn bắt xe tạo lưu lượng tải ra (egress) giả định <code>140 GB/tháng</code> trên mỗi <code>1.000 MAU</code>.</li>
  <li><strong>Pool CSDL &amp; endpoint nóng:</strong> Backend đang cấu hình pool kết nối PostgreSQL <code>10 kết nối</code>. Hiện tại, <code>POST /api/rides/book</code> gọi HTTP đồng bộ sang dịch vụ bản đồ/tính giờ đến (ETA) bên ngoài (<code>380 ms</code>) <em>ngay bên trong giao dịch CSDL</em> (cộng <code>20 ms</code> SQL đặt vé), trong khi các truy vấn nền nhẹ (đọc lịch có chỉ mục + ghi từng dòng GPS) trung bình <code>5 ms</code> SQL. Đồng thời, <code>GET /api/schedules/search</code> quét toàn bộ bảng 30.000 dòng không chỉ mục, kéo cả cột <code>driver_note</code> dài không <code>LIMIT</code>, rồi chạy nén đồng bộ <code>gzipSync(level: 9)</code> làm tắc vòng lặp sự kiện (event loop) của Node.js.</li>
  <li><strong>Chi phí &amp; trợ lý AI:</strong> Sinh viên trung bình dùng 2 phiên trợ lý AI tra tuyến/MAU/tháng (mỗi phiên 5 vòng gọi công cụ — tool calling). Một thành viên chỉ tính mỗi tiền thuê 1 VPS <code>$48/tháng</code>, bỏ quên egress S3, token suy luận ẩn (<code>reasoning_tokens</code>), giờ công kỹ sư vận hành (<code>$45/giờ</code>) và các lớp chốt chi tiêu AI theo ngày.</li>
  <li><strong>Ước muốn SLO &amp; chuỗi phụ thuộc dễ gãy:</strong> Quản lý đòi độ sẵn sàng <code>SLO = 99,99%</code> (<code>4,32 phút chết/tháng</code>), nhưng luồng đặt vé lại nối tiếp đồng bộ 7 thành phần khi chạy: Edge (<code>99,99%</code>) → Máy chủ VPS (<code>99,95%</code>) → App (<code>99,95%</code>) → PostgreSQL đơn (<code>99,95%</code>) → API Bản đồ ngoài (<code>99,5%</code>) → Trợ lý AI (<code>99,5%</code>) → Cổng SMS (<code>99,8%</code>), cộng thêm rủi ro deploy tay trên 1 VPS (<code>99,95%</code>). Để "tăng độ tin cậy", một bạn lập trình viên đề xuất chạy 2 container App trên <em>cùng một VPS</em> rồi lấy trung bình cộng 7 thành phần đó để tuyên bố đạt <code>99,81%</code> (<code>99,8057%</code>)!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 (1.1)</span><span class="lz-t">QPS cú sốc &amp; đĩa 5 năm</span><span class="lz-d">Tách tải người dùng, GPS IoT 24/7 và sóng 15 giây lúc 06:55; tính tăng trưởng kép +40%/năm, phình đĩa vật lý ×3, +2 bản sao lưu và kho GPS nóng 30 ngày so với kho lạnh R2.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 (1.2)</span><span class="lz-t">Định luật Little &amp; sửa SQLite</span><span class="lz-d">Chứng minh vỡ pool (<code>λ_max = C / W</code>) khi ôm HTTP 380 ms trong giao dịch DB, rồi tối ưu endpoint SQLite 30.000 dòng bằng chỉ mục ghép + <code>LIMIT 20</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 (1.3)</span><span class="lz-t">Mô hình TCO &amp; chốt AI 4 lớp</span><span class="lz-d">So sánh 3 phương án (VPS+R2 vs Cloud+S3+1LLM vs Managed+R2) theo <code>$/1k MAU</code> và tổng chi phí sở hữu (TCO) có giờ công, rồi dựng sổ cái chốt AI 4 lớp nguyên tử trên SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 (1.4)</span><span class="lz-t">Shared Fate &amp; diễn tập sự cố</span><span class="lz-d">Tính toán nối tiếp &amp; Shared Fate cho 5 cấu hình, rồi chạy thật diễn tập Vách ngăn (Bulkhead) + Cầu dao (Circuit Breaker) + Sổ cái ngân sách lỗi tự bật <code>FEATURE_FREEZE</code>.</span></div>
</div>

<p><strong>5 yêu cầu đánh số bạn cần hoàn thành trong Lab 1:</strong></p>
<ol>
  <li><strong>Sửa Cửa 1 (Ước lượng &amp; dung lượng 5 năm):</strong> Tính QPS (<em>Queries Per Second</em> — số yêu cầu/giây) trung bình người dùng (<code>÷ 86.400</code>), tách riêng GPS IoT 24/7 (<code>200 / 5 = 40 req/s</code>), QPS nền giờ cao điểm (<code>×6 + IoT</code>), cú sốc 06:55 (<code>4.500 / 15 = +300 req/s</code>), băng thông đỉnh theo <code>Mbps</code> (<code>× 8 bit</code>), tổng dung lượng 5 năm có tăng trưởng kép (<code>+40%/năm</code>), kích thước đĩa vật lý (<code>×3</code> do chỉ mục/MVCC/WAL) cộng 2 bản sao lưu đầy đủ, và tách kho GPS nóng 30 ngày trong PostgreSQL với kho lạnh 5 năm trên Cloudflare R2.</li>
  <li><strong>Sửa Cửa 2 (Định luật Little đa luồng tải &amp; đo endpoint thật):</strong> Chứng minh bằng công thức rằng giữ lệnh gọi bản đồ <code>380 ms</code> trong giao dịch pool 10 kết nối bóp nghẹt trần luồng đặt vé xuống còn <code>25,0 req/s</code> (ngưỡng an toàn 70% chỉ <code>17,5 req/s</code>) — cần tổng cộng <code>L_total = λ_book × W_book + λ_base × W_base = 120,0 + 0,35 = 120,3</code> kết nối trong sóng 06:55 (khi tải nền đọc + GPS chiếm <code>W_base = 5 ms</code>). Chứng minh khi tách lệnh bản đồ ra ngoài giao dịch (giữ nguyên <code>W_book = 20 ms</code>), trần đặt vé nhảy vọt 20× lên <code>500,0 req/s</code> và tổng chiếm dụng pool tụt xuống <code>L_total = 6,00 + 0,35 = 6,35</code> kết nối (<code>&lt;= 7,0</code> ở ngưỡng an toàn 70%). Sau đó tối ưu endpoint <code>node:sqlite</code> 30.000 dòng bằng <code>CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)</code>, chỉ chọn cột cần dùng, <code>LIMIT 20</code>, và bỏ <code>gzipSync(level: 9)</code> — kiểm chứng bằng <code>EXPLAIN QUERY PLAN</code>.</li>
  <li><strong>Sửa Cửa 3 (Chi phí 5 tầng, TCO &amp; chốt AI 4 lớp):</strong> So sánh 3 phương án giả định ở <code>75k MAU</code> (PA A: VPS + R2 + Định tuyến AI theo việc; PA B: Cloud VM + S3 + 1 LLM lớn; PA C: Managed DB/Redis + R2 + Định tuyến AI) trên cả tiền hạ tầng (<code>$/1k MAU</code>) lẫn TCO (<em>Total Cost of Ownership</em> — tổng chi phí sở hữu tính cả giờ công vận hành <code>$45/giờ</code>). Dựng sổ cái SQLite nguyên tử lọc theo ngày (<code>day TEXT NOT NULL</code>, <code>WHERE day = ?</code>, <code>PRAGMA busy_timeout = 5000</code> + <code>BEGIN IMMEDIATE</code>, theo đúng nguyên tắc 2 pha giữ chỗ rồi quyết toán) ép đủ 4 lớp: tắt job AI nền mặc định, trần token/người/ngày, trần USD mềm (chỉ cắt việc nền), và trần USD cứng.</li>
  <li><strong>Sửa Cửa 4 (Toán học SLO, Shared Fate &amp; diễn tập hỏng hóc):</strong> Thay công thức trung bình sai bằng phép nhân nối tiếp và công thức Shared Fate cho 5 cấu hình (chuỗi 7 thành phần đồng bộ + deploy trên 1 VPS → cắt phụ thuộc mềm trên 1 VPS → ảo tưởng 2 App → thực tế 2 App trên CÙNG 1 VPS dính Shared Fate → Multi-AZ + triển khai canary) so với SLO thương lượng <code>99,9%</code> (<code>43,20 phút/30 ngày</code>). Chạy diễn tập 4 pha trên SQLite ép vách ngăn (Bulkhead) ở cả Tier 0 lẫn Tier 2, Cầu dao bật <code>OPEN</code> với mọi lỗi khác 200 (<code>401/403 → 600s</code>, <code>5xx/timeout → 60s</code>, kể cả lượt dò <code>HALF_OPEN</code> thất bại) kèm failover sang <code>AI_GW2</code>, và tự kích hoạt <code>FEATURE_FREEZE + tier2_kill_switch</code> khi Tier 0 cạn ngân sách lỗi.</li>
  <li><strong>Thử tải kịch bản mở rộng (4× DAU &amp; đội xe):</strong> Chạy lại script lời giải với <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45</code> để chỉ ra đúng ngưỡng toán học mà pool 10 kết nối trên 1 CSDL vượt ngưỡng an toàn 70% và buộc phải sang Chương 2 để mở rộng kiến trúc.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy trung bình cộng độ sẵn sàng hoặc tin vào QPS trung bình 24 giờ.</strong> Hai lỗi chí mạng của người mới nằm ngay trong mã khởi đầu: (1) Thấy QPS người dùng trung bình chỉ <code>4,86 req/s</code> rồi thuê máy thật nhỏ, trong khi sóng 06:55 + GPS IoT vọt lên <strong><code>369,2 req/s</code> (gấp 76 lần!)</strong> — chính là khuôn mẫu sập của những lần ra mắt đồng loạt ngoài đời thật như HealthCare.gov (1/10/2013) hay đợt mở bán trước vé tour Taylor Swift của Ticketmaster (15/11/2022). (2) Lấy trung bình cộng 7 thành phần khi chạy (<code>99,8057%</code> ≈ <code>99,81%</code>) thay vì nhân xác suất (<code>98,65%</code> = <code>584,71 phút chết/tháng</code> — và <strong><code>98,60%</code> = <code>606,02 phút/tháng</code></strong> khi tính nhất quán thêm rủi ro deploy tay <code>99,95%</code> trên 1 VPS). Trong chuỗi nối tiếp, độ sẵn sàng <em>luôn nhân xuống thấp hơn mắt xích yếu nhất</em>.</p></div>

<h3>2. Mã khởi đầu (chạy thật) — nhìn cả 4 điểm mù Chương 1 lọt qua êm ru</h3>
<p>Lưu đoạn mã khởi đầu dưới đây vào <code>chay/sysd-1-5-lab/01-khung-bat-dau.mjs</code> rồi chạy trên Node 22.13+ hoặc 23.4+ (nếu máy bạn dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code>). Toàn bộ đơn giá tham chiếu, độ sẵn sàng từng thành phần, mảng 7 sự kiện test chốt AI và kịch bản diễn tập 4 pha đều đã được đặt sẵn trong đối tượng <code>brief</code> để bạn tập trung viết công thức, chỉ mục SQL, giao dịch nguyên tử và máy trạng thái mà không phải mở lời giải để chép số ẩn. Để ý cách kịch bản kết thúc êm ru không báo lỗi cú pháp nào, trong khi đang ký duyệt một kiến trúc chắc chắn sập lúc 06:55 sáng khai giảng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-5-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Ma khoi dau (CO Y CHUA 4 LOI TONG HOP CHUONG 1) cho bai lab DormShuttle.</span>
<span class="tok-comment">// Chay bang: node chay/sysd-1-5-lab/01-khung-bat-dau.mjs</span>
<span class="tok-comment">// Yeu cau: Node 22.13+ (hoac 23.4+) ho tro san node:sqlite (DatabaseSync).</span>
<span class="tok-comment">// (Node 22.5-22.12 them co: node --experimental-sqlite chay/sysd-1-5-lab/01-khung-bat-dau.mjs)</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';

<span class="tok-comment">// --- DE BAI DORM-SHUTTLE (DU THAM SO GIA DINH DE TU SUA 4 HAM TODO MA KHONG CAN MO LOI GIAI) ---</span>
const brief = {
  <span class="tok-comment">// Cua 1 (Bai 1.1): Tai &amp; dung luong 5 nam</span>
  dau: 30000,                  <span class="tok-comment">// 30.000 sinh vien hoat dong/ngay</span>
  mau: 75000,                  <span class="tok-comment">// 75.000 MAU (2.5x DAU)</span>
  readsPerUserDay: 12,         <span class="tok-comment">// 12 luot xem lich/ve moi sinh vien/ngay</span>
  writesPerUserDay: 2,         <span class="tok-comment">// 2 luot dat/huy chuyen moi sinh vien/ngay</span>
  peakFactor: 6,               <span class="tok-comment">// Gio cao diem gap 6x trung binh ngay</span>
  rushUsersInWindow: 4500,     <span class="tok-comment">// 4.500 sinh vien (15% DAU) cung bam dat chuyen 07:15</span>
  rushWindowSec: 15,           <span class="tok-comment">// trong cua so 15 giay (06:55-06:55:15)</span>
  busCount: 200,               <span class="tok-comment">// 200 xe buyt gui GPS 24/7</span>
  gpsIntervalSec: 5,           <span class="tok-comment">// moi 5 giay gui 1 ban ghi GPS (40 req/s)</span>
  annualGrowthRate: 0.40,      <span class="tok-comment">// +40%/nam trong 5 nam</span>
  avgRespKb: 4,                <span class="tok-comment">// 4 KB trung binh/request (sau toi uu)</span>
  gpsBytesPerRow: 140,         <span class="tok-comment">// kich thuoc logic 1 ban ghi GPS</span>
  bookingBytesPerRow: 280,     <span class="tok-comment">// kich thuoc logic 1 ban ghi dat ve</span>
  physicalMult: 3,             <span class="tok-comment">// x3 logic -&gt; vat ly (index + MVCC/bloat + WAL)</span>
  backupCopies: 2,             <span class="tok-comment">// +2 ban sao luu day du</span>
  hotGpsDays: 30,              <span class="tok-comment">// kho GPS nong 30 ngay trong PostgreSQL, cu hon sang R2</span>

  <span class="tok-comment">// Cua 2 (Bai 1.2): Dinh luat Little (da luong tai) &amp; pool DB</span>
  dbPoolSize: 10,              <span class="tok-comment">// pool ket noi PostgreSQL</span>
  dbQuerySec: 0.02,            <span class="tok-comment">// 20 ms giao dich SQL dat ve (booking tx)</span>
  baseDbQuerySec: 0.005,       <span class="tok-comment">// 5 ms truy van nen (doc co chi muc + ghi 1 dong GPS)</span>
  extMapCallInsideTxSec: 0.38, <span class="tok-comment">// 380 ms goi HTTP ban do NAM TRONG giao dich DB!</span>
  poolSafeUtil: 0.70,          <span class="tok-comment">// nguong an toan 70% pool (&lt;= 7.0 ket noi)</span>

  <span class="tok-comment">// Cua 3 (Bai 1.3): Don gia gia dinh tham chieu cho 3 phuong an TCO &amp; 4 lop chot AI</span>
  videoEgressGbPer1kMau: 140,  <span class="tok-comment">// 140 GB/thang video camera + huong dan / 1k MAU</span>
  storageGbPer1kMau: 12,       <span class="tok-comment">// dung luong luu tru = max(200, kMau * 12) GB</span>
  minStorageGb: 200,
  aiSessionsPerMauMonth: 2,    <span class="tok-comment">// 2 phien tro ly AI/MAU/thang (5 vong goi tool)</span>
  hourlyEngUsd: 45,            <span class="tok-comment">// $45/gio cong ky su van hanh</span>
  costAssumptions: {
    scaleNodeMauStep: 100000,  <span class="tok-comment">// scaleNodes = max(1, ceil(mau / 100000))</span>
    r2FreeStorageGb: 10,
    r2StorageUsdPerGb: 0.015,
    s3StorageUsdPerGb: 0.023,
    s3EgressFreeGb: 100,
    s3EgressTier1Gb: 10 * 1024,
    s3EgressTier1Usd: 0.09,
    s3EgressTier2Usd: 0.085,
    cloudApiEgressUsdPer1kMau: 1.2, <span class="tok-comment">// phu phi egress API/NAT Cloud tren moi 1k MAU</span>
    llmNaiveUsdPer1kSessions: 145,  <span class="tok-comment">// 1 model lon + reasoning_tokens an + khong nen</span>
    llmRoutedUsdPer1kSessions: 18,  <span class="tok-comment">// dinh tuyen 85% re + nen + cache, 15% chuan</span>
    paA: { computePerNode: 48, opsBaseHrs: 14, opsPerNodeHrs: 8 },   <span class="tok-comment">// VPS + R2 + Dinh tuyen AI</span>
    paB: { computePerNode: 185, opsBaseHrs: 10, opsPerNodeHrs: 4 },  <span class="tok-comment">// Cloud + S3 + 1 LLM lon</span>
    paC: { computePerNode: 210, opsBaseHrs: 4, opsPerNodeHrs: 2 },   <span class="tok-comment">// Managed + R2 + Dinh tuyen AI</span>
  },
  aiGuard: {
    day: '2026-12-02',
    bgEnabledDefault: 0,
    userDailyTokenCap: 12000,
    softDailyUsd: 0.10,
    hardDailyUsd: 0.16,
    sampleEvents: [
      { userId: 'cron_report', kind: 'background', tokens: 6000, estUsd: 0.04 },
      { userId: 'sv_an', kind: 'interactive', tokens: 9000, estUsd: 0.06 },
      { userId: 'sv_an', kind: 'interactive', tokens: 5000, estUsd: 0.03 },
      { userId: 'sv_binh', kind: 'interactive', tokens: 8000, estUsd: 0.05 },
      { userId: 'cron_report', kind: 'background', tokens: 4000, estUsd: 0.02, allowBgFlag: true },
      { userId: 'sv_chi', kind: 'interactive', tokens: 5000, estUsd: 0.03 },
      { userId: 'sv_dung', kind: 'interactive', tokens: 6000, estUsd: 0.04 },
    ],
  },

  <span class="tok-comment">// Cua 4 (Bai 1.4): SLO, do san sang tham chieu &amp; kich ban dien tap 4 pha</span>
  sloTargetPct: 99.99,         <span class="tok-comment">// Quan ly doi bon so 9 (4.32 phut/thang)</span>
  sloNegotiatedPct: 99.9,      <span class="tok-comment">// Muc SLO thuong luong thuc te (43.20 phut/30 ngay)</span>
  avail: {
    edge: 0.9999,
    vpsHost: 0.9995,
    appProc: 0.9995,
    pgSingle: 0.9995,
    pgMultiAz: 0.9999,
    badDeploySingle: 0.9995,
    badDeployCanary: 0.9998,
    extMap: 0.995,
    extAi: 0.995,
    extSms: 0.998,
  },
  resilienceDrill: {
    budgetErrors: 3,
    tier0Max: 8,
    tier2Max: 3,
    authCooldownSec: 600,      <span class="tok-comment">// 401/403 nghi 10 phut (bai hoc cuongthai.com)</span>
    err5xxCooldownSec: 60,     <span class="tok-comment">// 5xx/timeout nghi 60 giay</span>
    <span class="tok-comment">// 4 pha dien tap chuan:</span>
    <span class="tok-comment">// Pha 1 (t=10s): handleTier2Ai(10, 401, 200) -&gt; mo CB 600s, failover sang AI_GW2</span>
    <span class="tok-comment">// Pha 2 (t=20s): dat Tier2 inFlight=3 -&gt; handleTier2Ai(20, 200, 200) bi SHED, handleTier0Booking(true) van 201</span>
    <span class="tok-comment">// Pha 3 (t=30..32s): 3 lan handleTier0Booking(false) -&gt; bat FEATURE_FREEZE + kill switch -&gt; t=35s Tier2 DEGRADED</span>
    <span class="tok-comment">// Pha 4 (t=620s): reset policy NORMAL, kill_switch=0 -&gt; handleTier2Ai(620, 200, 200) do HALF_OPEN -&gt; CLOSED</span>
  },
};

<span class="tok-comment">// LOI 1 (Bai 1.1): Chi lay QPS trung binh 24h, quen song 06:55, quen he so phinh dia x3 va tang truong 5 nam</span>
function uocLuongChuaSua(b) {
  const userReqDay = b.dau * (b.readsPerUserDay + b.writesPerUserDay);
  const avgQps = userReqDay / 86400;
  <span class="tok-comment">// TODO (Sua Cua 1):</span>
  <span class="tok-comment">// - Tach QPS nen gio cao diem (user avg * peakFactor) + GPS IoT 24/7 (busCount / gpsIntervalSec)</span>
  <span class="tok-comment">// - Cong them cu soc 06:55 (rushUsersInWindow / rushWindowSec) va tinh bang thong dinh (avgRespKb * 8 / 1024)</span>
  <span class="tok-comment">// - Tinh dung luong 5 nam co tang truong kep (+40%/nam), he so phinh vat ly x3 (index+MVCC+WAL) va +2 ban sao luu</span>
  <span class="tok-comment">// - Tach kho GPS nong 30 ngay (hotGpsDays) trong PostgreSQL so voi kho lanh 5 nam tren R2</span>
  const gpsYear1Gb = ((b.busCount / b.gpsIntervalSec) * 86400 * 365 * b.gpsBytesPerRow) / (1024 ** 3);
  return {
    avgQps: Number(avgQps.toFixed(2)),
    surgeQps: null,
    gps5YearPhysicalGb: Number((gpsYear1Gb * 5).toFixed(1)),
    verdict: 'NHIN CO VE NHE (BO QUEN SONG 06:55 &amp; PHINH DIA x3)',
  };
}

<span class="tok-comment">// LOI 2 (Bai 1.2): Khong tinh tran Little da luong tai cho pool DB va endpoint SQLite thieu chi muc + gzipSync lv9</span>
function kiemNutThatChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 2):</span>
  <span class="tok-comment">// - Tinh tran pool dat ve theo Dinh luat Little: maxRps = dbPoolSize / (dbQuerySec + extMapCallInsideTxSec)</span>
  <span class="tok-comment">// - Tinh tong ket noi chiem dung da luong tai luc 06:55: L_total = lambda_book * W_book + lambda_base * W_base</span>
  <span class="tok-comment">//   truoc va sau khi tach HTTP ban do (380 ms) ra ngoai giao dich DB (giu W_book = dbQuerySec = 0.02s, W_base = baseDbQuerySec = 0.005s)</span>
  <span class="tok-comment">// - Toi uu bang schedules 30.000 dong trong SQLite: them chi muc ghep (route_code, departure_bucket, status),</span>
  <span class="tok-comment">//   chi chon dung cot can thiet + LIMIT 20, va bo gzipSync level 9 chan event loop</span>
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_code TEXT NOT NULL,
      departure_bucket TEXT NOT NULL,
      status TEXT NOT NULL,
      seats_left INTEGER NOT NULL,
      driver_note TEXT NOT NULL
    );
  &#96;);

  db.exec('BEGIN');
  const ins = db.prepare(
    'INSERT INTO schedules (route_code, departure_bucket, status, seats_left, driver_note) VALUES (?, ?, ?, ?, ?)'
  );
  const routes = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'];
  const buckets = ['06:45', '07:00', '07:15', '07:30', '08:00', '17:15'];
  const hubs = ['KTX-DomA', 'KTX-DomB', 'KTX-DomF', 'Cong-Chinh', 'Khu-CNC', 'Toa-Alpha', 'Toa-Beta'];
  for (let i = 0; i &lt; 30000; i++) {
    const route = routes[i % routes.length];
    const bucket = buckets[Math.floor(i / routes.length) % buckets.length];
    const status = Math.floor(i / 60) % 5 === 0 ? 'FULL' : 'OPEN';
    const plate = &#96;29B-&#36;{String(10000 + ((i * 73) % 89999))}&#96;;
    const note = &#96;Xe &#36;{plate} tuyen &#36;{route} don tai &#36;{hubs[i % hubs.length]} -&gt; &#36;{hubs[(i + 3) % hubs.length]}, ma kiem dinh KD-&#36;{(i * 97) % 99991}, tai xe TX-&#36;{(i * 31) % 4099}, nhien lieu &#36;{50 + (i % 49)}%, hanh trinh #&#36;{i} ghi nhan khong su co an toan.&#96;;
    ins.run(route, bucket, status, i % 40, note);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// Truy van cham: khong index, khong LIMIT, lay ca cot driver_note dai + nen gzipSync level 9</span>
  const slowStmt = db.prepare(
    "SELECT id, route_code, departure_bucket, status, seats_left, driver_note FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN'"
  );
  const runs = 30;
  const latMs = [];
  let payloadBytes = 0;
  let rowCount = 0;
  for (let i = 0; i &lt; runs; i++) {
    const t0 = performance.now();
    const rows = slowStmt.all(routes[i % routes.length], '07:15');
    rowCount = rows.length;
    const gz = gzipSync(JSON.stringify(rows), { level: 9 });
    payloadBytes = gz.length;
    latMs.push(performance.now() - t0);
  }
  latMs.sort((a, b) =&gt; a - b);
  const p99Ms = latMs[Math.min(latMs.length - 1, Math.ceil(0.99 * latMs.length) - 1)];
  const avgMs = latMs.reduce((s, x) =&gt; s + x, 0) / latMs.length;
  db.close();

  return {
    poolMaxRpsWithExtCall: null,
    rowsReturned: rowCount,
    endpointAvgMs: Number(avgMs.toFixed(2)),
    endpointP99Ms: Number(p99Ms.toFixed(2)),
    estSingleCoreRps: Number((1000 / avgMs).toFixed(1)),
    payloadKb: Number((payloadBytes / 1024).toFixed(1)),
  };
}

<span class="tok-comment">// LOI 3 (Bai 1.3): Chi tinh tien may ao, bo quen egress S3, reasoning_tokens an va khong co chot ngan sach AI</span>
function tinhChiPhiChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 3):</span>
  <span class="tok-comment">// - Dung b.costAssumptions tinh du 5 tang (Compute, Storage, Egress S3 vs R2, LLM agent, TCO gio cong)</span>
  <span class="tok-comment">// - So sanh 3 phuong an (PA A, PA B, PA C) theo $/1.000 MAU va TCO</span>
  <span class="tok-comment">// - Dung chot ngan sach 4 lop nguyen tu tren SQLite (co cot day + WHERE day = ?) va chay qua b.aiGuard.sampleEvents</span>
  const vpsOnlyUsd = b.costAssumptions.paA.computePerNode;
  return {
    monthlyUsdPer1kMau: Number(((vpsOnlyUsd / b.mau) * 1000).toFixed(2)),
    egressS3Usd: null,
    aiGuardBlocked: 0,
    verdict: 'NGUY HIEM (QUEN EGRESS, LLM &amp; TCO)',
  };
}

<span class="tok-comment">// LOI 4 (Bai 1.4): Cong/trung binh do san sang sai, quen nhan noi tiep &amp; Shared Fate, khong co Bulkhead/Circuit Breaker</span>
function kiemSloChuaSua(b) {
  <span class="tok-comment">// TODO (Sua Cua 4):</span>
  <span class="tok-comment">// - Nhan xac suat chuoi 7 thanh phan dong bo (Edge * VPS * App * PG * Map * AI * SMS) * badDeploySingle</span>
  <span class="tok-comment">// - Tinh lai khi cat phu thuoc mem + tinh dung Shared Fate cho 2 App tren CUNG 1 VPS vs Multi-AZ (so voi b.sloNegotiatedPct)</span>
  <span class="tok-comment">// - Dung Bulkhead (ca Tier 0 &amp; Tier 2) + Circuit Breaker (401/403=600s, 5xx=60s) + So cai Error Budget tren SQLite</span>
  const a = b.avail;
  const components = [a.edge, a.vpsHost, a.appProc, a.pgSingle, a.extMap, a.extAi, a.extSms];
  const wrongAverage = components.reduce((s, x) =&gt; s + x, 0) / components.length;
  return {
    claimedAvailabilityPct: Number((wrongAverage * 100).toFixed(4)),
    downtime30dMin: null,
    sharedFateChecked: false,
    verdict: 'AO TUONG 99.8% (TINH TRUNG BINH SAI TOAN HOC)',
  };
}

console.log('=== DORMSHUTTLE LAB 1 — CHAY MA KHOI DAU (CHUA SUA 4 LOI) ===');
console.log('1. Uoc luong (1.1):', JSON.stringify(uocLuongChuaSua(brief)));
console.log('2. Nut that (1.2): ', JSON.stringify(kiemNutThatChuaSua(brief)));
console.log('3. Chi phi (1.3):  ', JSON.stringify(tinhChiPhiChuaSua(brief)));
console.log('4. SLO (1.4):      ', JSON.stringify(kiemSloChuaSua(brief)));
console.log('Ket luan: Ca 4 cua deu lot loi nghiem trong — hay sua 4 ham TODO!');</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây trên máy bạn sẽ khác nhẹ):</p>
<div class="out">=== DORMSHUTTLE LAB 1 — CHAY MA KHOI DAU (CHUA SUA 4 LOI) ===
1. Uoc luong (1.1): {"avgQps":4.86,"surgeQps":null,"gps5YearPhysicalGb":822.4,"verdict":"NHIN CO VE NHE (BO QUEN SONG 06:55 &amp; PHINH DIA x3)"}
2. Nut that (1.2):  {"poolMaxRpsWithExtCall":null,"rowsReturned":400,"endpointAvgMs":2.91,"endpointP99Ms":3.29,"estSingleCoreRps":343.6,"payloadKb":8.7}
3. Chi phi (1.3):   {"monthlyUsdPer1kMau":0.64,"egressS3Usd":null,"aiGuardBlocked":0,"verdict":"NGUY HIEM (QUEN EGRESS, LLM &amp; TCO)"}
4. SLO (1.4):       {"claimedAvailabilityPct":99.8057,"downtime30dMin":null,"sharedFateChecked":false,"verdict":"AO TUONG 99.8% (TINH TRUNG BINH SAI TOAN HOC)"}
Ket luan: Ca 4 cua deu lot loi nghiem trong — hay sua 4 ham TODO!</div>

<p>Từng dòng output phía trên đều là một quả bom hẹn giờ: <code>avgQps: 4.86</code> che giấu cơn sóng 369 req/s lúc 06:55; <code>rowsReturned: 400</code> kèm <code>gzipSync(level: 9)</code> chặn vòng lặp sự kiện kéo năng lực 1 nhân Node.js xuống chỉ còn ~<code>344 req/s</code> ngay cả khi chưa tính HTTP hay TLS; <code>$0,64/1k MAU</code> bỏ quên hoá đơn egress và LLM nhiều nghìn USD; còn <code>99,8057%</code> chỉ là con số trung bình cộng sai toán học của 7 thành phần.</p>

<h3>3. Gợi ý theo 3 bậc (tự làm trước rồi mới đọc bậc kế tiếp)</h3>
<p>Chép <code>01-khung-bat-dau.mjs</code> sang tệp riêng của bạn và tự sửa 4 hàm <code>TODO</code>. Chỉ đọc bậc gợi ý tiếp theo khi bạn thật sự kẹt:</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng tư duy kỹ thuật:</strong></p>
<ul>
  <li><strong>Cửa 1 (1.1):</strong> Tuyệt đối không nhân lưu lượng máy gửi đều 24/7 (GPS xe buýt) với hệ số giờ cao điểm của con người — giữ GPS đều, rồi <em>cộng thêm</em> cú sốc đặt vé 15 giây lúc 06:55 lên trên tải nền cao điểm. Với đĩa 5 năm, cộng chuỗi tăng trưởng kép <code>(1 + g)^0 + ... + (1 + g)^4</code>, nhân <code>×3</code> cho phình đĩa vật lý (chỉ mục + MVCC/bloat + WAL), và tách kho GPS nóng 30 ngày (PostgreSQL) với kho lạnh 5 năm (R2).</li>
  <li><strong>Cửa 2 (1.2):</strong> Thay <code>C = 10</code> và <code>W = 0,40 s</code> vào Định luật Little (<code>λ_max = C / W</code>) và chừa ngưỡng an toàn <code>70%</code> để hàng đợi không nổ theo đường cong gậy khúc côn cầu. Ở endpoint SQLite, đừng kéo cột ghi chú dài mà màn hình danh sách không hiện, chốt <code>LIMIT 20</code>, đánh đúng chỉ mục ghép cho mệnh đề <code>WHERE</code>, và đẩy nén gzip ra khỏi event loop Node.js (để nginx/Cloudflare nén bất đồng bộ).</li>
  <li><strong>Cửa 3 (1.3):</strong> Luôn đặt hai con số cạnh nhau: <strong>hoá đơn hạ tầng thô</strong> và <strong>TCO = Hạ tầng + Giờ công vận hành × Đơn giá giờ công kỹ sư</strong>. Một VPS rẻ tiền nhưng ngốn 22 giờ/tháng vá lỗi, kiểm sao lưu và xử lý sập tay có thể <em>đắt hơn</em> Managed DB/Redis + R2!</li>
  <li><strong>Cửa 4 (1.4):</strong> Chuyển chuỗi nối tiếp thành phép nhân (<code>∏ A_i</code>). Luôn nhớ <strong>Shared Fate (Chung số phận)</strong>: 2 container App chạy trên <em>cùng một VPS</em> vẫn dùng chung 1 nhân hệ điều hành VPS, 1 PostgreSQL đơn và 1 lần deploy lỗi!</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức &amp; mẫu SQL chính xác:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> <code>sumGrowthFactor = 1 + 1,4 + 1,4^2 + 1,4^3 + 1,4^4 = 10,95</code>; <code>surgeTotalQps = userAvgQps * 6 + 40 + (4500 / 15)</code>; <code>bandwidthMbps = (surgeTotalQps * 4 KB * 8) / 1024</code>; <code>hot30dPhysGb = (gpsY1LogicGb * 1,4^4) * (30 / 365) * 3</code>.</li>
  <li><strong>Cửa 2 (Định luật Little đa luồng tải):</strong> Cộng dồn cả hai luồng tải chạy song song trên cùng pool: <code>L_total = λ_book × W_book + λ_base × W_base</code>, trong đó tải nền đọc + GPS chiếm <code>L_base = 69,2 × 0,005 = 0,35</code> kết nối. Trước khi sửa (<code>W_book = 0,02 + 0,38 = 0,40 s</code>): trần đặt vé <code>λ_max = 10 / 0,40 = 25,0 req/s</code> (an toàn 70% = <code>17,5 req/s</code>), tổng <code>L_total = 300 × 0,40 + 0,35 = 120,3</code> kết nối (vỡ pool!). Sau khi tách gọi bản đồ ra ngoài giao dịch DB (giữ nguyên <code>W_book = 0,02 s</code>): trần đặt vé tăng 20× lên <code>500,0 req/s</code> (an toàn 70% = <code>350,0 req/s</code>), tổng <code>L_total = 300 × 0,02 + 0,35 = 6,35</code> kết nối (<code>&lt;= 7,0</code> ở ngưỡng an toàn 70%). Chỉ mục ghép: <code>CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)</code>.</li>
  <li><strong>Cửa 3:</strong> Đọc toàn bộ đơn giá, <code>scaleNodes</code>, công thức <code>opsHours</code> và 7 sự kiện test từ <code>brief.costAssumptions</code> &amp; <code>brief.aiGuard</code>. Egress S3 bậc thang (giả định tham chiếu): 100 GB đầu miễn phí, 10.240 GB tiếp theo <code>$0,09/GB</code>, phần trên nữa <code>$0,085/GB</code> (cộng phụ phí egress API/NAT Cloud <code>kMau * 1,2</code>); R2 egress = <code>$0</code>. Trên SQLite, thêm cột <code>day TEXT NOT NULL</code> + <code>WHERE day = ?</code>, đặt <code>PRAGMA busy_timeout = 5000</code> và bọc trọn 4 chốt + lệnh ghi sổ vào <code>BEGIN IMMEDIATE ... COMMIT</code>.</li>
  <li><strong>Cửa 4:</strong> Nhân nhất quán hệ số <code>badDeploySingle (0,9995)</code> cho mọi cấu hình trên 1 VPS: chuỗi 7 thành phần đồng bộ <code>s1 = edge * vpsHost * appProc * pgSingle * badDeploySingle * extMap * extAi * extSms</code> (<code>98,5972%</code> / <code>606,02 phút</code>); 2 App trên 1 VPS dính Shared Fate: <code>A = edge * vpsHost * (1 - (1 - appProc)^2) * pgSingle * badDeploySingle</code>; Multi-AZ + deploy canary: <code>A = edge * (1 - (1 - vpsHost * appProc)^2) * pgMultiAz * badDeployCanary</code> (đối chiếu với <code>brief.sloNegotiatedPct = 99,9%</code>).</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Khung máy trạng thái &amp; SQLite (gần sát lời giải):</strong></p>
<ul>
  <li><strong>Thứ tự chốt AI 4 lớp trong <code>BEGIN IMMEDIATE</code> (lọc theo ngày bằng <code>WHERE day = ?</code>):</strong> (1) Nếu <code>kind === 'background' &amp;&amp; bg_enabled === 0</code> → <code>BG_DISABLED_BY_DEFAULT</code>; (2) Nếu <code>kind === 'interactive'</code> và tổng token trong ngày của người dùng + lượt mới &gt; <code>user_daily_token_cap</code> → <code>USER_DAILY_TOKEN_CAP</code>; (3) Nếu tổng USD trong ngày + lượt mới &gt; <code>hard_daily_usd</code> → <code>HARD_DAILY_USD_CAP</code>; (4) Nếu <code>kind === 'background'</code> và tổng USD trong ngày + lượt mới &gt; <code>soft_daily_usd</code> → <code>SOFT_DAILY_USD_CAP</code> (giữ sinh viên hỏi trực tiếp sống giữa mức mềm và mức cứng!). <em>Nguyên tắc 2 pha ở production:</em> chỉ giữ giao dịch <code>BEGIN IMMEDIATE</code> dưới <code>1 ms</code> để giữ chỗ → <code>COMMIT</code> → gọi HTTP LLM <em>bên ngoài</em> giao dịch → quyết toán số token thật ở giao dịch ngắn thứ 2.</li>
  <li><strong>Trạng thái diễn tập hỏng hóc:</strong> Theo dõi <code>bulkhead = { TIER0_BOOKING: { max: 8, inFlight: 0 }, TIER2_AI: { max: 3, inFlight: 0 } }</code> và <code>cbAi1 = { state: 'CLOSED', openUntilSec: 0 }</code>. Ép kiểm tra <code>inFlight &gt;= max</code> cùng <code>inFlight++</code> / <code>finally { inFlight-- }</code> cho <strong>cả hai</strong> <code>handleTier2Ai</code> và <code>handleTier0Booking</code>. Trong <code>handleTier2Ai</code>, bất cứ khi nào <code>gw1Status !== 200</code> (kể cả lỗi <code>5xx</code>/timeout hay lượt dò <code>HALF_OPEN</code> thất bại để không bị kẹt vĩnh viễn ở <code>HALF_OPEN</code>), đặt <code>cbAi1.state = 'OPEN'</code> với <code>openUntilSec = nowSec + ((gw1Status === 401 || gw1Status === 403) ? 600 : 60)</code> (nghỉ 10 phút cho 401/403 như <code>cuongthai.com</code>, 60 giây cho 5xx/timeout) rồi tự chuyển cổng dự phòng <code>AI_GW2</code>. Trong bảng SQLite <code>budget_state</code>, mỗi lỗi 502 ở Tier 0 tăng <code>used_errors</code> lên 1; khi <code>used_errors &gt;= budget_errors</code>, cập nhật nguyên tử <code>policy = 'FEATURE_FREEZE'</code> và <code>tier2_kill_switch = 1</code>.</li>
</ul></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trước (Nối tiếp)</span><span class="lz-t">Chuỗi đồng bộ 7 thành phần</span><span class="lz-d">Edge → VPS → App → PG → Bản đồ (99,5%) → AI (99,5%) → SMS (99,8%) + deploy (99,95%) = <strong>98,60%</strong> (chết 606 phút/tháng).</span></div>
  <div class="lz-step"><span class="lz-k">Cắt phụ thuộc mềm</span><span class="lz-t">Phân tầng Tier 0 / 1 / 2</span><span class="lz-d">Đặt vé (Tier 0) dùng bảng ETA cache cục bộ; SMS xác nhận đẩy bất đồng bộ (Tier 1); Trợ lý AI suy giảm có chủ đích (Tier 2).</span></div>
  <div class="lz-step"><span class="lz-k">Gỡ Shared Fate</span><span class="lz-t">Tách miền hỏng máy &amp; DB</span><span class="lz-d">Chuyển từ 2 App trên 1 VPS (chết 69,1 phút) lên Multi-AZ + Managed PG + Canary deploy kéo downtime xuống <strong>17,3 phút</strong> (99,96%).</span></div>
  <div class="lz-step"><span class="lz-k">Lá chắn lúc chạy</span><span class="lz-t">Bulkhead + CB + Budget</span><span class="lz-d">Khoang Tier 0/Tier 2 tách biệt, cầu dao lỗi xác thực/5xx nghỉ 600s/60s có failover, và công tắc <code>FEATURE_FREEZE</code> tự động khi Tier 0 cạn ngân sách.</span></div>
</div>

<h3>4. Thang chấm Lab 1 (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm bài của bạn thật nghiêm khắc (mức đạt: <strong>8,0 / 10</strong> và không mắc lỗi tính toán hay đồng thời nghiêm trọng):</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Chuẩn điểm tối đa</th><th>Trừ điểm nặng (-1 tới -2 điểm)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. QPS cú sốc &amp; đĩa 5 năm (1.1)</strong></td><td>2,0</td><td>Tách rõ tải người dùng, GPS IoT 24/7 và sóng 15 giây 06:55; tính đủ Mbps, tăng trưởng kép 5 năm (<code>10,95×</code>), phình vật lý ×3 + 2 backup, và kho GPS nóng 30 ngày vs kho lạnh R2.</td><td>Chỉ dùng QPS TB 24h, nhân IoT với hệ số giờ cao điểm người dùng, hoặc quên phình đĩa ×3 và dung lượng sao lưu.</td></tr>
    <tr><td><strong>2. Định luật Little &amp; SQLite (1.2)</strong></td><td>2,5</td><td>Chứng minh vỡ pool đa luồng tải ở <code>25 req/s</code> (<code>L = 120,3</code>) và cứu sống lên <code>500 req/s</code> (<code>L = 6,35 &lt;= 7,0</code>); tạo chỉ mục ghép + chọn gọn cột + <code>LIMIT 20</code> + bỏ <code>gzipSync lv9</code> kèm bằng chứng <code>EXPLAIN QUERY PLAN</code>.</td><td>Tăng mù <code>pool_size</code> thay vì tách lệnh HTTP 380 ms, bỏ quên tải nền trên DB, hoặc không đo thực tế trước/sau tối ưu.</td></tr>
    <tr><td><strong>3. Chi phí TCO &amp; chốt AI 4 lớp (1.3)</strong></td><td>2,5</td><td>So sánh đủ 3 phương án theo <code>$/1k MAU</code> hạ tầng và TCO có giờ công (chỉ ra PA C thắng PA A về TCO); ép đủ 4 chốt ngân sách AI lọc theo ngày (<code>WHERE day = ?</code>) nguyên tử trên SQLite (<code>BEGIN IMMEDIATE</code>).</td><td>Quên egress S3, quên giờ công TCO, quên lọc theo cột <code>day</code>, hoặc để job AI chạy nền lọt qua lúc mặc định tắt / quá trần mềm.</td></tr>
    <tr><td><strong>4. SLO, Shared Fate &amp; diễn tập (1.4)</strong></td><td>2,0</td><td>Tính đúng cả 5 cấu hình gồm chuỗi 7 thành phần (+ deploy) và Shared Fate 2 App trên 1 VPS vs Multi-AZ; chạy mượt diễn tập 4 pha Bulkhead (Tier 0 &amp; Tier 2) + Circuit Breaker (600s/60s) + <code>FEATURE_FREEZE</code>.</td><td>Lấy trung bình cộng độ sẵn sàng, bỏ quên Shared Fate trên 1 VPS, để <code>HALF_OPEN</code> kẹt khi gặp 5xx, hoặc để Tier 2 bóp nghẹt Tier 0.</td></tr>
    <tr><td><strong>5. Thử độ nhạy mở rộng 4×</strong></td><td>1,0</td><td>Chạy lại bằng biến môi trường <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50</code> và chỉ ra đúng ngưỡng kích hoạt Chương 2 (<code>L = 25,38</code> vượt 70% của <code>C = 10</code>, GPS 5 năm 26 TB).</td><td>Ghi cứng giả định trong công thức khiến không chạy lại kịch bản tăng trưởng được.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn hoá đơn VPS rẻ nhất mà quên TCO giờ công và hệ số nhân ngầm của LLM.</strong> Ở quy mô <code>75.000 MAU</code>, PA A (VPS + R2) nhìn có vẻ rẻ hơn PA C (Managed + R2) đúng <code>$162/tháng</code> trên hoá đơn máy chủ (<code>$2.761</code> so với <code>$2.923</code>). Nhưng chỉ cần tính đúng 22 giờ so với 6 giờ mỗi tháng kỹ sư phải vá DB, kiểm bản sao lưu và trực sự cố ở mức <code>$45/giờ</code>, PA C lập tức rẻ hơn về TCO tới <strong><code>$558/tháng</code></strong> (<code>$3.193</code> so với <code>$3.751</code>)! Trong khi đó, PA B (Cloud + S3 + 1 LLM lớn dính <code>reasoning_tokens</code> ẩn) vọt lên <strong><code>$23.611/tháng</code></strong> — đắt hơn <strong>7 lần</strong> — chứng minh egress và vòng lặp AI không định tuyến nuốt chửng tiền thuê máy chủ.</p></div>

<div class="callout warn"><p><strong>Nếu… thì sao? &amp; Góc kẻ xấu xuyên suốt Chương 1:</strong> (1) <em>Nếu tuần lễ hội trường làm lượt xem video hướng dẫn/camera tăng gấp đôi chỉ sau một đêm?</em> Trên R2 (PA A/C), egress từ 10,5 TB lên 21 TB tốn thêm đúng <code>$0</code>; trên S3 (PA B), bạn nhận ngay cú sốc thêm ~<code>$900/tháng</code>. (2) <em>Nếu một lần deploy nhầm làm hỏng Prisma đúng sáng khai giảng (y hệt sự cố thật 18/08/2026 nhầm Dockerfile Alpine/musl vs glibc khiến API <code>cuongthai.com</code> chết 502 khoảng 7 phút)?</em> Với SLO <code>99,99%</code> (<code>4,32 phút/tháng</code>), một lỗi 7 phút đốt <strong>162%</strong> ngân sách cả tháng; với SLO thương lượng <code>99,9%</code> (<code>43,20 phút</code>), nó chỉ đốt <code>16,2%</code> và đội còn đường lùi để vá. (3) <em>Góc kẻ xấu — Làm chết đói Pool, Tấn công đốt ví (Denial of Wallet) &amp; Đầu độc Cầu dao (Circuit-Breaker Poisoning):</em> Kẻ xấu có thể bắn ngập các route chậm gọi bản đồ để ghim cứng cả 10 kết nối DB; chèn chuỗi truy vấn ngẫu nhiên (<code>?v=random</code>) phá cache CDN để rút cạn tiền egress S3 hoặc gửi prompt dài kích hoạt vòng lặp agent đốt tiền LLM; hoặc cố tình gửi token sai để đánh sập cầu dao xác thực dùng chung (gây tự DoS). Cách phòng: đẩy mọi HTTP bên ngoài ra khỏi giao dịch DB, chuẩn hoá khoá cache + R2 zero-egress + chốt AI 4 lớp, và tách bạch lỗi 4xx từ người dùng với lỗi 5xx/401/403 từ nhà cung cấp trong cầu dao.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu và chạy trọn vẹn kịch bản lời giải <code>chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>. Mọi giả định lớn đều đổi được bằng biến môi trường (<code>DAU</code>, <code>BUS_COUNT</code>, <code>GROWTH_RATE</code>, <code>HOURLY_ENG_USD</code>, <code>SLO_TARGET</code>). Lưu ý rằng các đơn giá VPS, Cloud, S3, LLM ở Cửa 3 và độ sẵn sàng thành phần ở Cửa 4 đều là <strong>mức giả định tham chiếu</strong> nhằm mô hình hoá cấu trúc chi phí và độ tin cậy — khi làm ở công ty, luôn thay bằng báo giá và cam kết SLA thực tế của nhà cung cấp:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Loi giai tham khao Lab Chuong 1 — DormShuttle Campus &amp; Tech-Park Shuttle Platform.</span>
<span class="tok-comment">// Chay mac dinh: node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Thu kich ban mo rong bang bien moi truong:</span>
<span class="tok-comment">//   DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</span>
<span class="tok-comment">// Yeu cau: Node 22.13+ (hoac 23.4+) ho tro san node:sqlite. (Node 22.5-22.12 them --experimental-sqlite)</span>

import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';

const MINUTES_30D = 30 * 24 * 60; <span class="tok-comment">// 43.200 phut</span>

const cfg = {
  dau: Number(process.env.DAU ?? 30000),
  mauMult: Number(process.env.MAU_MULT ?? 2.5),
  readsPerUserDay: 12,
  writesPerUserDay: 2,
  peakFactor: Number(process.env.PEAK_FACTOR ?? 6),
  rushRatioOfDau: 0.15,        <span class="tok-comment">// 15% DAU bam dat chuyen trong cua so 15 giay (30k -&gt; 4.500 nguoi)</span>
  rushWindowSec: 15,
  busCount: Number(process.env.BUS_COUNT ?? 200),
  gpsIntervalSec: 5,           <span class="tok-comment">// 200 xe / 5s = 40 ghi/giay lien tuc 24/7</span>
  annualGrowthRate: Number(process.env.GROWTH_RATE ?? 0.40),
  avgRespKb: 4,                <span class="tok-comment">// 4 KB trung binh/request (sau toi uu)</span>
  gpsBytesPerRow: 140,
  bookingBytesPerRow: 280,
  physicalMult: 3,             <span class="tok-comment">// x3 logic -&gt; vat ly (index + MVCC/bloat + WAL)</span>
  backupCopies: 2,             <span class="tok-comment">// +2 ban sao luu day du</span>
  hotGpsDays: 30,
  videoEgressGbPer1kMau: 140,  <span class="tok-comment">// 140 GB/thang video camera + huong dan / 1k MAU (gia dinh)</span>
  hourlyEngUsd: Number(process.env.HOURLY_ENG_USD ?? 45),
  dbPoolSize: 10,
  dbQuerySec: 0.02,            <span class="tok-comment">// 20 ms giao dich SQL dat ve (giu nguyen khi tach HTTP ban do)</span>
  baseDbQuerySec: 0.005,       <span class="tok-comment">// 5 ms truy van nen (doc co chi muc + ghi 1 dong GPS)</span>
  extMapCallSec: 0.38,         <span class="tok-comment">// 380 ms goi HTTP ban do ben ngoai</span>
  poolSafeUtil: 0.70,          <span class="tok-comment">// nguong an toan 70% pool (&lt;= 7.0 ket noi)</span>
  aiGuardDay: '2026-12-02',
  sloTargetPct: Number(process.env.SLO_TARGET ?? 99.9),
};
cfg.mau = Math.round(cfg.dau * cfg.mauMult);

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// CUA 1 (Bai 1.1): UOC LUONG QPS TRUNG BINH / CAO DIEM / CU SOC &amp; DUNG LUONG 5 NAM</span>
<span class="tok-comment">// ============================================================================</span>
function runGate1Estimation(c) {
  const userReadsDay = c.dau * c.readsPerUserDay;
  const userWritesDay = c.dau * c.writesPerUserDay;
  const userAvgReadQps = userReadsDay / 86400;
  const userAvgWriteQps = userWritesDay / 86400;
  const userAvgQps = userAvgReadQps + userAvgWriteQps;

  <span class="tok-comment">// Tach rieng GPS IoT 24/7 (khong nhan peakFactor nguoi dung)</span>
  const gpsQps = c.busCount / c.gpsIntervalSec;
  const peakBaseQps = userAvgQps * c.peakFactor + gpsQps;

  <span class="tok-comment">// Cu soc 06:55: 15% DAU bam dat trong 15 giay, cong them len tai nen cao diem</span>
  const rushUsers = Math.round(c.dau * c.rushRatioOfDau);
  const rushBurstQps = rushUsers / c.rushWindowSec;
  const surgeTotalQps = peakBaseQps + rushBurstQps;
  const surgeBandwidthMbps = (surgeTotalQps * c.avgRespKb * 8) / 1024;

  <span class="tok-comment">// Du phong 5 nam co tang truong kep (Nam 1..5, doi xe tang cung toc do mo rong truong)</span>
  let sumGrowthFactor = 0;
  for (let y = 0; y &lt; 5; y++) sumGrowthFactor += (1 + c.annualGrowthRate) ** y;
  const y5Mult = (1 + c.annualGrowthRate) ** 4;
  const y5Dau = Math.round(c.dau * y5Mult);
  const y5SurgeQps = surgeTotalQps * y5Mult;

  const bookingY1LogicGb = (userWritesDay * 365 * c.bookingBytesPerRow) / (1024 ** 3);
  const booking5yLogicGb = bookingY1LogicGb * sumGrowthFactor;
  const booking5yPhysGb = booking5yLogicGb * c.physicalMult;
  const booking5yWithBackupsGb = booking5yPhysGb * (1 + c.backupCopies);

  const gpsY1LogicGb = (gpsQps * 86400 * 365 * c.gpsBytesPerRow) / (1024 ** 3);
  const gps5yLogicGb = gpsY1LogicGb * sumGrowthFactor;
  const gps5yPhysGb = gps5yLogicGb * c.physicalMult;
  <span class="tok-comment">// Kho nong 30 ngay (tinh theo quy mo Nam 5) nam trong PostgreSQL, phan cu day len R2 lanh</span>
  const gpsHot30dPhysGb = (gpsY1LogicGb * y5Mult * (c.hotGpsDays / 365)) * c.physicalMult;

  return {
    userAvgQps,
    gpsQps,
    peakBaseQps,
    rushUsers,
    rushBurstQps,
    surgeTotalQps,
    surgeBandwidthMbps,
    sumGrowthFactor,
    y5Dau,
    y5SurgeQps,
    booking5yLogicGb,
    booking5yPhysGb,
    booking5yWithBackupsGb,
    gps5yLogicGb,
    gps5yPhysGb,
    gpsHot30dPhysGb,
  };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// CUA 2 (Bai 1.2): DINH LUAT LITTLE DA LUONG TAI CHO POOL DB &amp; DO ENDPOINT SQLITE 30.000 DONG</span>
<span class="tok-comment">// ============================================================================</span>
function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

function runGate2Bottleneck(c, gate1) {
  const safeMaxConns = c.dbPoolSize * c.poolSafeUtil; <span class="tok-comment">// 7.0 ket noi (nguong an toan 70%)</span>
  const baseConns = gate1.peakBaseQps * c.baseDbQuerySec; <span class="tok-comment">// L_base = lambda_base * W_base</span>

  const txSlowSec = c.dbQuerySec + c.extMapCallSec; <span class="tok-comment">// 0.40s</span>
  const poolMaxSlowRps = c.dbPoolSize / txSlowSec;  <span class="tok-comment">// 25.0 req/s (rieng luong dat ve)</span>
  const safeSlowRps = poolMaxSlowRps * c.poolSafeUtil; <span class="tok-comment">// 17.5 req/s</span>
  <span class="tok-comment">// Dinh luat Little da luong tai: L_total = lambda_book * W_book + lambda_base * W_base</span>
  const neededConnsSlow = gate1.rushBurstQps * txSlowSec + baseConns;

  <span class="tok-comment">// Sau khi tach HTTP ban do ra ngoai giao dich, giu nguyen W_book = 0.02s (20 ms)</span>
  const poolMaxFixedRps = c.dbPoolSize / c.dbQuerySec; <span class="tok-comment">// 500.0 req/s (rieng luong dat ve)</span>
  const safeFixedRps = poolMaxFixedRps * c.poolSafeUtil; <span class="tok-comment">// 350.0 req/s</span>
  const bookConnsFixed = gate1.rushBurstQps * c.dbQuerySec;
  const neededConnsFixed = bookConnsFixed + baseConns;
  const fixedVerdict = neededConnsFixed &lt;= safeMaxConns
    ? 'DAT'
    : 'VUOT NGUONG AN TOAN 70% -&gt; CAN MO RONG (CHUONG 2)';

  <span class="tok-comment">// Do that tren 30.000 dong node:sqlite (phan bo De-cac deu nhau moi cap route x bucket = 500 dong, 400 OPEN)</span>
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_code TEXT NOT NULL,
      departure_bucket TEXT NOT NULL,
      status TEXT NOT NULL,
      seats_left INTEGER NOT NULL,
      driver_note TEXT NOT NULL
    );
  &#96;);

  db.exec('BEGIN');
  const ins = db.prepare(
    'INSERT INTO schedules (route_code, departure_bucket, status, seats_left, driver_note) VALUES (?, ?, ?, ?, ?)'
  );
  const routes = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10'];
  const buckets = ['06:45', '07:00', '07:15', '07:30', '08:00', '17:15'];
  const hubs = ['KTX-DomA', 'KTX-DomB', 'KTX-DomF', 'Cong-Chinh', 'Khu-CNC', 'Toa-Alpha', 'Toa-Beta'];
  for (let i = 0; i &lt; 30000; i++) {
    const route = routes[i % routes.length];
    const bucket = buckets[Math.floor(i / routes.length) % buckets.length];
    const status = Math.floor(i / 60) % 5 === 0 ? 'FULL' : 'OPEN';
    const plate = &#96;29B-&#36;{String(10000 + ((i * 73) % 89999))}&#96;;
    const note = &#96;Xe &#36;{plate} tuyen &#36;{route} don tai &#36;{hubs[i % hubs.length]} -&gt; &#36;{hubs[(i + 3) % hubs.length]}, ma kiem dinh KD-&#36;{(i * 97) % 99991}, tai xe TX-&#36;{(i * 31) % 4099}, nhien lieu &#36;{50 + (i % 49)}%, hanh trinh #&#36;{i} ghi nhan khong su co an toan.&#96;;
    ins.run(route, bucket, status, i % 40, note);
  }
  db.exec('COMMIT');

  <span class="tok-comment">// V1: Quet toan bang + cot nang + khong LIMIT + gzipSync level 9</span>
  const stmtV1 = db.prepare(
    "SELECT id, route_code, departure_bucket, status, seats_left, driver_note FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN'"
  );
  stmtV1.all('R01', '07:15'); <span class="tok-comment">// lam nong</span>
  const v1Lat = [];
  let v1RawBytes = 0;
  let v1GzBytes = 0;
  let v1Rows = 0;
  for (let i = 0; i &lt; 30; i++) {
    const t0 = performance.now();
    const rows = stmtV1.all(routes[i % routes.length], '07:15');
    v1Rows = rows.length;
    const json = JSON.stringify(rows);
    v1RawBytes = Buffer.byteLength(json);
    const gz = gzipSync(json, { level: 9 });
    v1GzBytes = gz.length;
    v1Lat.push(performance.now() - t0);
  }
  v1Lat.sort((a, b) =&gt; a - b);
  const v1Avg = v1Lat.reduce((s, x) =&gt; s + x, 0) / v1Lat.length;

  <span class="tok-comment">// V2: Them chi muc ghep + chon dung cot + LIMIT 20 + bo gzipSync lv9</span>
  db.exec('CREATE INDEX idx_sched_route_bucket_status ON schedules (route_code, departure_bucket, status)');
  const stmtV2 = db.prepare(
    "SELECT id, route_code, departure_bucket, seats_left FROM schedules WHERE route_code = ? AND departure_bucket = ? AND status = 'OPEN' LIMIT 20"
  );
  stmtV2.all('R01', '07:15'); <span class="tok-comment">// lam nong</span>
  const v2Lat = [];
  let v2Bytes = 0;
  let v2Rows = 0;
  for (let i = 0; i &lt; 200; i++) {
    const t0 = performance.now();
    const rows = stmtV2.all(routes[i % routes.length], '07:15');
    v2Rows = rows.length;
    const json = JSON.stringify(rows);
    v2Bytes = Buffer.byteLength(json);
    v2Lat.push(performance.now() - t0);
  }
  v2Lat.sort((a, b) =&gt; a - b);
  const v2Avg = v2Lat.reduce((s, x) =&gt; s + x, 0) / v2Lat.length;

  const planV2 = db
    .prepare("EXPLAIN QUERY PLAN SELECT id, route_code, departure_bucket, seats_left FROM schedules WHERE route_code = 'R01' AND departure_bucket = '07:15' AND status = 'OPEN' LIMIT 20")
    .all()
    .map((r) =&gt; r.detail)
    .join(' | ');

  db.close();

  return {
    safeMaxConns,
    baseConns,
    poolMaxSlowRps,
    safeSlowRps,
    neededConnsSlow,
    poolMaxFixedRps,
    safeFixedRps,
    bookConnsFixed,
    neededConnsFixed,
    fixedVerdict,
    v1: { rows: v1Rows, avgMs: v1Avg, p50Ms: percentile(v1Lat, 50), p99Ms: percentile(v1Lat, 99), rps1c: 1000 / v1Avg, rawKb: v1RawBytes / 1024, gzKb: v1GzBytes / 1024 },
    v2: { rows: v2Rows, avgMs: v2Avg, p50Ms: percentile(v2Lat, 50), p99Ms: percentile(v2Lat, 99), rps1c: 1000 / v2Avg, rawKb: v2Bytes / 1024 },
    speedup: v1Avg / v2Avg,
    rawPayloadReduction: v1RawBytes / v2Bytes,
    wirePayloadReduction: v1GzBytes / v2Bytes,
    planV2,
  };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// CUA 3 (Bai 1.3): MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP SQLITE</span>
<span class="tok-comment">// ============================================================================</span>
function calcS3EgressUsd(totalGb) {
  <span class="tok-comment">// Don gia gia dinh tham chieu theo bac S3 (100 GB dau mien phi)</span>
  const billable = Math.max(0, totalGb - 100);
  const tier1 = Math.min(billable, 10 * 1024);
  const tier2 = Math.max(0, billable - 10 * 1024);
  return tier1 * 0.09 + tier2 * 0.085;
}

function runGate3CostAndGuard(c) {
  const kMau = c.mau / 1000;
  const egressGbMonth = kMau * c.videoEgressGbPer1kMau;
  const storageGbMonth = Math.max(200, kMau * 12);
  const aiSessionsMonth = c.mau * 2; <span class="tok-comment">// trung binh 2 phien tro ly AI/MAU/thang</span>

  <span class="tok-comment">// Gia dinh tham chieu chi phi AI 1.000 phien (5 vong goi tool):</span>
  <span class="tok-comment">// - 1 model lon + reasoning_tokens an + khong nen: $145 / 1.000 phien</span>
  <span class="tok-comment">// - Dinh tuyen model (85% re + nen + prompt cache, 15% chuan): $18 / 1.000 phien</span>
  const aiNaiveUsd = (aiSessionsMonth / 1000) * 145;
  const aiRoutedUsd = (aiSessionsMonth / 1000) * 18;

  const scaleNodes = Math.max(1, Math.ceil(c.mau / 100000));

  const paA = {
    name: 'PA A: VPS + R2 + Dinh tuyen AI',
    compute: 48 * scaleNodes,
    storage: Math.max(0, storageGbMonth - 10) * 0.015,
    egress: 0,
    llm: aiRoutedUsd,
    opsHours: 14 + scaleNodes * 8,
  };

  const paB = {
    name: 'PA B: Cloud + S3 + 1 LLM lon',
    compute: 185 * scaleNodes,
    storage: storageGbMonth * 0.023,
    egress: calcS3EgressUsd(egressGbMonth) + kMau * 1.2,
    llm: aiNaiveUsd,
    opsHours: 10 + scaleNodes * 4,
  };

  const paC = {
    name: 'PA C: Managed + R2 + Dinh tuyen AI',
    compute: 210 * scaleNodes,
    storage: Math.max(0, storageGbMonth - 10) * 0.015,
    egress: 0,
    llm: aiRoutedUsd,
    opsHours: 4 + scaleNodes * 2,
  };

  const plans = [paA, paB, paC].map((p) =&gt; {
    const infraUsd = p.compute + p.storage + p.egress + p.llm;
    const opsUsd = p.opsHours * c.hourlyEngUsd;
    const tcoUsd = infraUsd + opsUsd;
    return {
      ...p,
      infraUsd,
      infraPer1kMau: infraUsd / kMau,
      opsUsd,
      tcoUsd,
      tcoPer1kMau: tcoUsd / kMau,
    };
  });

  <span class="tok-comment">// Dung that So cai chot ngan sach AI 4 lop nguyen tu tren node:sqlite (co cot day theo ngay)</span>
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(&#96;
    CREATE TABLE ai_caps (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      bg_enabled INTEGER NOT NULL DEFAULT 0,
      user_daily_token_cap INTEGER NOT NULL,
      soft_daily_usd REAL NOT NULL,
      hard_daily_usd REAL NOT NULL
    );
    CREATE TABLE ai_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('interactive', 'background')),
      tokens INTEGER NOT NULL,
      est_usd REAL NOT NULL,
      decision TEXT NOT NULL
    );
    CREATE INDEX idx_ai_ledger_day_user ON ai_ledger(day, user_id);
    INSERT INTO ai_caps (id, bg_enabled, user_daily_token_cap, soft_daily_usd, hard_daily_usd)
    VALUES (1, 0, 12000, 0.10, 0.16);
  &#96;);

  function requestAiCall({ day = c.aiGuardDay, userId, kind, tokens, estUsd, allowBgFlag = false }) {
    <span class="tok-comment">// Trong production: chi giu giao dich &lt; 1 ms de GIU CHO (theo max_tokens) -&gt; COMMIT</span>
    <span class="tok-comment">// -&gt; goi HTTP LLM NGOAI giao dich -&gt; Giao dich 2 quyet toan theo usage that (nhu Bai 1.3).</span>
    db.exec('BEGIN IMMEDIATE');
    try {
      const caps = db.prepare('SELECT * FROM ai_caps WHERE id = 1').get();
      if (allowBgFlag &amp;&amp; caps.bg_enabled === 0) {
        db.prepare('UPDATE ai_caps SET bg_enabled = 1 WHERE id = 1').run();
      }
      const curCaps = db.prepare('SELECT * FROM ai_caps WHERE id = 1').get();
      const totalUsd = db
        .prepare("SELECT COALESCE(SUM(est_usd), 0) AS s FROM ai_ledger WHERE day = ? AND decision = 'ALLOW'")
        .get(day).s;
      const userTok = db
        .prepare("SELECT COALESCE(SUM(tokens), 0) AS t FROM ai_ledger WHERE day = ? AND user_id = ? AND decision = 'ALLOW'")
        .get(day, userId).t;

      let decision = 'ALLOW';
      let reason = 'OK';
      if (kind === 'background' &amp;&amp; curCaps.bg_enabled === 0) {
        decision = 'BLOCK';
        reason = 'BG_DISABLED_BY_DEFAULT';
      } else if (kind === 'interactive' &amp;&amp; userTok + tokens &gt; curCaps.user_daily_token_cap) {
        decision = 'BLOCK';
        reason = 'USER_DAILY_TOKEN_CAP';
      } else if (totalUsd + estUsd &gt; curCaps.hard_daily_usd) {
        decision = 'BLOCK';
        reason = 'HARD_DAILY_USD_CAP';
      } else if (kind === 'background' &amp;&amp; totalUsd + estUsd &gt; curCaps.soft_daily_usd) {
        decision = 'BLOCK';
        reason = 'SOFT_DAILY_USD_CAP';
      }

      db.prepare('INSERT INTO ai_ledger (day, user_id, kind, tokens, est_usd, decision) VALUES (?, ?, ?, ?, ?, ?)')
        .run(day, userId, kind, tokens, decision === 'ALLOW' ? estUsd : 0, decision);
      db.exec('COMMIT');
      return { day, userId, kind, tokens, estUsd, decision, reason };
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  const events = [
    requestAiCall({ userId: 'cron_report', kind: 'background', tokens: 6000, estUsd: 0.04 }),
    requestAiCall({ userId: 'sv_an', kind: 'interactive', tokens: 9000, estUsd: 0.06 }),
    requestAiCall({ userId: 'sv_an', kind: 'interactive', tokens: 5000, estUsd: 0.03 }),
    requestAiCall({ userId: 'sv_binh', kind: 'interactive', tokens: 8000, estUsd: 0.05 }),
    requestAiCall({ userId: 'cron_report', kind: 'background', tokens: 4000, estUsd: 0.02, allowBgFlag: true }),
    requestAiCall({ userId: 'sv_chi', kind: 'interactive', tokens: 5000, estUsd: 0.03 }),
    requestAiCall({ userId: 'sv_dung', kind: 'interactive', tokens: 6000, estUsd: 0.04 }),
  ];

  const totalSpentUsd = db
    .prepare("SELECT COALESCE(SUM(est_usd), 0) AS s FROM ai_ledger WHERE day = ? AND decision = 'ALLOW'")
    .get(c.aiGuardDay).s;
  db.close();

  return { egressGbMonth, plans, events, totalSpentUsd };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// CUA 4 (Bai 1.4): TOAN HOC SLO, SHARED FATE &amp; BULKHEAD + CIRCUIT BREAKER + BUDGET LEDGER</span>
<span class="tok-comment">// ============================================================================</span>
function toDownMin(avail) {
  return MINUTES_30D * (1 - avail);
}

function runGate4SloAndResilience(c) {
  const targetDownMin = MINUTES_30D * (1 - c.sloTargetPct / 100);

  <span class="tok-comment">// Tham so tham chieu gia dinh (da ghi ro trong bai &amp; brief)</span>
  const edge = 0.9999;
  const vpsHost = 0.9995;
  const appProc = 0.9995;
  const pgSingle = 0.9995;
  const pgMultiAz = 0.9999;
  const badDeploySingle = 0.9995;
  const badDeployCanary = 0.9998;
  const extMap = 0.995;
  const extAi = 0.995;
  const extSms = 0.998;

  <span class="tok-comment">// 1. Chuoi goc 7 thanh phan dong bo (+ rui ro deploy tren 1 VPS, nhat quan voi Kich ban 2)</span>
  const s1Serial = edge * vpsHost * appProc * pgSingle * badDeploySingle * extMap * extAi * extSms;
  <span class="tok-comment">// 2. Cat phu thuoc mem (Map cache, AI/SMS async) tren 1 VPS (1 App + 1 PG + deploy)</span>
  const s2CutSoft1Vps = edge * vpsHost * appProc * pgSingle * badDeploySingle;
  <span class="tok-comment">// 3a. Ao tuong 2 App doc lap BO QUEN Shared Fate (sai)</span>
  const s3aIllusion2App = edge * (1 - (1 - appProc) ** 2) * pgSingle;
  <span class="tok-comment">// 3b. Thuc te 2 App tren CUNG 1 VPS dinh Shared Fate (VPS host + bad deploy + PG don)</span>
  const s3bSharedFate1Vps = edge * vpsHost * (1 - (1 - appProc) ** 2) * pgSingle * badDeploySingle;
  <span class="tok-comment">// 4. Multi-AZ (2 App o 2 AZ doc lap + PG Multi-AZ + Canary/Smoke-test deploy)</span>
  const s4MultiAz = edge * (1 - (1 - vpsHost * appProc) ** 2) * pgMultiAz * badDeployCanary;

  const topologies = [
    { label: '1. Chuoi goc 7 thanh phan dong bo (+ deploy)', avail: s1Serial },
    { label: '2. Cat phu thuoc mem (1 App tren 1 VPS)', avail: s2CutSoft1Vps },
    { label: '3a. Ao tuong 2 App (BO QUEN Shared Fate)', avail: s3aIllusion2App },
    { label: '3b. Thuc te 2 App CUNG 1 VPS (Shared Fate)', avail: s3bSharedFate1Vps },
    { label: '4. Multi-AZ + PG Multi-AZ + Canary deploy', avail: s4MultiAz },
  ].map((t) =&gt; ({
    ...t,
    pct: t.avail * 100,
    downMin: toDownMin(t.avail),
    pass: t.avail * 100 &gt;= c.sloTargetPct,
  }));

  <span class="tok-comment">// Dung that Bulkhead + Circuit Breaker + So cai Error Budget tren SQLite</span>
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(&#96;
    CREATE TABLE budget_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      budget_errors INTEGER NOT NULL,
      used_errors INTEGER NOT NULL DEFAULT 0,
      policy TEXT NOT NULL DEFAULT 'NORMAL',
      tier2_kill_switch INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE req_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tier TEXT NOT NULL,
      outcome TEXT NOT NULL,
      detail TEXT NOT NULL
    );
    INSERT INTO budget_state (id, budget_errors) VALUES (1, 3);
  &#96;);

  const bulkhead = { TIER0_BOOKING: { max: 8, inFlight: 0 }, TIER2_AI: { max: 3, inFlight: 0 } };
  const cbAi1 = { state: 'CLOSED', openUntilSec: 0 };
  const trace = [];

  function handleTier2Ai(nowSec, gw1Status, gw2Status) {
    const st = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
    if (st.tier2_kill_switch === 1) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'DEGRADED', 'KILL_SWITCH_ACTIVE')").run();
      return 'DEGRADED (KILL_SWITCH_ACTIVE)';
    }
    if (bulkhead.TIER2_AI.inFlight &gt;= bulkhead.TIER2_AI.max) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'SHED', 'BULKHEAD_FULL')").run();
      return 'SHED (BULKHEAD_FULL 3/3)';
    }
    bulkhead.TIER2_AI.inFlight++;
    try {
      if (cbAi1.state === 'OPEN' &amp;&amp; nowSec &gt;= cbAi1.openUntilSec) {
        cbAi1.state = 'HALF_OPEN';
      }
      if (cbAi1.state !== 'OPEN') {
        if (gw1Status === 200) {
          cbAi1.state = 'CLOSED';
          db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'OK', 'AI_GW1')").run();
          return 'OK via AI_GW1 (CB=CLOSED)';
        }
        <span class="tok-comment">// Moi loi != 200 (ke ca 5xx/timeout hay luot do HALF_OPEN that bai) deu bat lai OPEN:</span>
        <span class="tok-comment">// 401/403 nghi 600s (bai hoc cuongthai.com); loi 5xx/timeout nghi 60s (dung mau Bai 1.4).</span>
        const cooldown = gw1Status === 401 || gw1Status === 403 ? 600 : 60;
        cbAi1.state = 'OPEN';
        cbAi1.openUntilSec = nowSec + cooldown;
      }
      if (gw2Status === 200) {
        db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'OK', 'FAILOVER_AI_GW2')").run();
        return &#96;OK via FAILOVER_AI_GW2 (GW1_CB=&#36;{cbAi1.state})&#96;;
      }
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER2_AI', 'DEGRADED', 'STATIC_TIMETABLE')").run();
      return 'DEGRADED (STATIC_TIMETABLE)';
    } finally {
      bulkhead.TIER2_AI.inFlight--;
    }
  }

  function handleTier0Booking(ok) {
    if (bulkhead.TIER0_BOOKING.inFlight &gt;= bulkhead.TIER0_BOOKING.max) {
      db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'SHED', 'BULKHEAD_FULL')").run();
      return &#96;HTTP 503 SHED (TIER0_BULKHEAD_FULL &#36;{bulkhead.TIER0_BOOKING.max}/&#36;{bulkhead.TIER0_BOOKING.max})&#96;;
    }
    bulkhead.TIER0_BOOKING.inFlight++;
    try {
      db.exec('BEGIN IMMEDIATE');
      try {
        if (ok) {
          db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'OK', 'BOOKED')").run();
          db.exec('COMMIT');
          return 'HTTP 201 BOOKED';
        }
        db.prepare("INSERT INTO req_log (tier, outcome, detail) VALUES ('TIER0_BOOKING', 'ERR_502', 'UPSTREAM_FAIL')").run();
        db.prepare('UPDATE budget_state SET used_errors = used_errors + 1 WHERE id = 1').run();
        const st = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
        if (st.used_errors &gt;= st.budget_errors) {
          db.prepare("UPDATE budget_state SET policy = 'FEATURE_FREEZE', tier2_kill_switch = 1 WHERE id = 1").run();
        }
        const after = db.prepare('SELECT * FROM budget_state WHERE id = 1').get();
        db.exec('COMMIT');
        return &#96;HTTP 502 (budget=&#36;{after.used_errors}/&#36;{after.budget_errors}, policy=&#36;{after.policy}, killT2=&#36;{after.tier2_kill_switch})&#96;;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    } finally {
      bulkhead.TIER0_BOOKING.inFlight--;
    }
  }

  trace.push('Pha 1 (t=10s, AI_GW1=401): ' + handleTier2Ai(10, 401, 200));
  bulkhead.TIER2_AI.inFlight = 3;
  trace.push('Pha 2a (t=20s, Tier2 3/3): ' + handleTier2Ai(20, 200, 200));
  trace.push('Pha 2b (t=20s, Tier0 dat ve): ' + handleTier0Booking(true));
  bulkhead.TIER2_AI.inFlight = 0;
  trace.push('Pha 3a (t=30s, Tier0 502 #1): ' + handleTier0Booking(false));
  trace.push('Pha 3b (t=31s, Tier0 502 #2): ' + handleTier0Booking(false));
  trace.push('Pha 3c (t=32s, Tier0 502 #3): ' + handleTier0Booking(false));
  trace.push('Pha 3d (t=35s, Tier2 sau kill switch): ' + handleTier2Ai(35, 200, 200));
  db.prepare("UPDATE budget_state SET policy = 'NORMAL', tier2_kill_switch = 0 WHERE id = 1").run();
  trace.push('Pha 4 (t=620s, probe HALF_OPEN AI_GW1=200): ' + handleTier2Ai(620, 200, 200));

  const summaryRows = db
    .prepare('SELECT tier, outcome, COUNT(*) AS n FROM req_log GROUP BY tier, outcome ORDER BY tier, outcome')
    .all();
  db.close();

  return { targetDownMin, topologies, trace, summaryRows };
}

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// IN BAO CAO DAY DU</span>
<span class="tok-comment">// ============================================================================</span>
const g1 = runGate1Estimation(cfg);
const g2 = runGate2Bottleneck(cfg, g1);
const g3 = runGate3CostAndGuard(cfg);
const g4 = runGate4SloAndResilience(cfg);

console.log('=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===');
console.log(&#96;Gia dinh: DAU=&#36;{cfg.dau.toLocaleString('en-US')} | MAU=&#36;{cfg.mau.toLocaleString('en-US')} | Xe=&#36;{cfg.busCount} | Tang truong=+&#36;{Math.round(cfg.annualGrowthRate * 100)}%/nam | Gio cong=$&#36;{cfg.hourlyEngUsd}/h | SLO=&#36;{cfg.sloTargetPct}%&#96;);

console.log('&#92;n[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)');
console.log(&#96;  QPS nguoi dung TB=&#36;{g1.userAvgQps.toFixed(2)} | GPS IoT 24/7=&#36;{g1.gpsQps.toFixed(1)} req/s&#96;);
console.log(&#96;  QPS nen cao diem (x&#36;{cfg.peakFactor} + IoT)=&#36;{g1.peakBaseQps.toFixed(1)} | Song 06:55 (&#36;{g1.rushUsers} SV / &#36;{cfg.rushWindowSec}s)=+&#36;{g1.rushBurstQps.toFixed(1)} req/s&#96;);
console.log(&#96;  =&gt; Tong QPS cu soc Nam 1 = &#36;{g1.surgeTotalQps.toFixed(1)} req/s | Bang thong dinh = &#36;{g1.surgeBandwidthMbps.toFixed(2)} Mbps&#96;);
console.log(&#96;  =&gt; Du phong Nam 5 (he so cong don 5 nam=&#36;{g1.sumGrowthFactor.toFixed(2)}x): DAU=&#36;{g1.y5Dau.toLocaleString('en-US')} | Tong QPS cu soc=&#36;{g1.y5SurgeQps.toFixed(1)} req/s&#96;);
console.log(&#96;  =&gt; Dat ve 5 nam: logic=&#36;{g1.booking5yLogicGb.toFixed(1)} GB -&gt; vat ly (x3)=&#36;{g1.booking5yPhysGb.toFixed(1)} GB -&gt; kem 2 backup=&#36;{g1.booking5yWithBackupsGb.toFixed(1)} GB&#96;);
console.log(&#96;  =&gt; GPS 5 nam: logic=&#36;{g1.gps5yLogicGb.toFixed(1)} GB -&gt; vat ly (x3)=&#36;{g1.gps5yPhysGb.toFixed(1)} GB | Kho nong 30d (Nam 5) trong PG=&#36;{g1.gpsHot30dPhysGb.toFixed(1)} GB (phan cu sang R2)&#96;);

console.log('&#92;n[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)');
console.log(&#96;  Pool DB (C=&#36;{cfg.dbPoolSize}, an toan 70%&lt;=&#36;{g2.safeMaxConns.toFixed(1)} ket noi; tai nen W_base=5ms chiem L_base=&#36;{g2.baseConns.toFixed(2)}):&#96;);
console.log(&#96;  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=&#36;{g2.poolMaxSlowRps.toFixed(1)} req/s (70%=&#36;{g2.safeSlowRps.toFixed(1)}) | Tong L=&#36;{g2.neededConnsSlow.toFixed(1)} ket noi -&gt; VO POOL!&#96;);
console.log(&#96;  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=&#36;{g2.poolMaxFixedRps.toFixed(1)} req/s (70%=&#36;{g2.safeFixedRps.toFixed(1)}) | Tong L=&#36;{g2.neededConnsFixed.toFixed(2)} (&#36;{g2.bookConnsFixed.toFixed(2)}+&#36;{g2.baseConns.toFixed(2)}) -&gt; &#36;{g2.fixedVerdict}&#96;);
console.log(&#96;  SQLite V1 (&#36;{g2.v1.rows} dong, khong index + gzipSync lv9): avg=&#36;{g2.v1.avgMs.toFixed(2)}ms | p50=&#36;{g2.v1.p50Ms.toFixed(2)}ms | p99=&#36;{g2.v1.p99Ms.toFixed(2)}ms | ~&#36;{g2.v1.rps1c.toFixed(1)} req/s/1c | raw=&#36;{g2.v1.rawKb.toFixed(1)} KB (gz=&#36;{g2.v1.gzKb.toFixed(1)} KB)&#96;);
console.log(&#96;  SQLite V2 (&#36;{g2.v2.rows} dong, index ghep + LIMIT 20)      : avg=&#36;{g2.v2.avgMs.toFixed(3)}ms | p50=&#36;{g2.v2.p50Ms.toFixed(3)}ms | p99=&#36;{g2.v2.p99Ms.toFixed(3)}ms | ~&#36;{g2.v2.rps1c.toFixed(0)} req/s/1c | raw=&#36;{g2.v2.rawKb.toFixed(2)} KB&#96;);
console.log(&#96;  =&gt; Tang toc &#36;{g2.speedup.toFixed(1)}x | Giam payload tho &#36;{g2.rawPayloadReduction.toFixed(1)}x (wire &#36;{g2.wirePayloadReduction.toFixed(1)}x) | Plan V2: &#36;{g2.planV2}&#96;);

console.log('&#92;n[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)');
console.log(&#96;  Luu luong video/anh ra (egress): &#36;{g3.egressGbMonth.toFixed(0)} GB/thang&#96;);
for (const p of g3.plans) {
  console.log(
    &#96;  - &#36;{p.name.padEnd(34)} | Ha tang=$&#36;{p.infraUsd.toFixed(0).padStart(5)} ($&#36;{p.infraPer1kMau.toFixed(2)}/1kMAU) | Ops(&#36;{p.opsHours}h)=$&#36;{p.opsUsd.toFixed(0).padStart(4)} | TCO=$&#36;{p.tcoUsd.toFixed(0).padStart(5)} ($&#36;{p.tcoPer1kMau.toFixed(2)}/1kMAU)&#96;
  );
}
console.log(&#96;  Chot ngan sach AI 4 lop (SQLite BEGIN IMMEDIATE, day=&#36;{cfg.aiGuardDay}, soft=$0.10, hard=$0.16, cap=12k tok/nguoi):&#96;);
for (const ev of g3.events) {
  console.log(&#96;    [&#36;{ev.decision.padEnd(5)}] &#36;{ev.userId.padEnd(11)} (&#36;{ev.kind.padEnd(11)}, &#36;{String(ev.tokens).padStart(4)} tok, $&#36;{ev.estUsd.toFixed(2)}) -&gt; &#36;{ev.reason}&#96;);
}
console.log(&#96;  =&gt; Tong chi AI thuc te da duyet trong ngay &#36;{cfg.aiGuardDay}: $&#36;{g3.totalSpentUsd.toFixed(2)} (khong vuot tran cung $0.16)&#96;);

console.log('&#92;n[4] TOAN HOC SLO, SHARED FATE &amp; PHONG THU HONG HOC (BAI 1.4)');
console.log(&#96;  Muc tieu SLO=&#36;{cfg.sloTargetPct}% =&gt; Ngan sach chet 30 ngay = &#36;{g4.targetDownMin.toFixed(2)} phut&#96;);
for (const t of g4.topologies) {
  console.log(&#96;  - &#36;{t.label.padEnd(46)} | &#36;{t.pct.toFixed(4)}% | &#36;{t.downMin.toFixed(2).padStart(6)} phut/30d | &#36;{t.pass ? 'DAT' : 'TRUOT'}&#96;);
}
console.log('  Dien tap Bulkhead + Circuit Breaker + Error Budget Ledger (SQLite):');
for (const line of g4.trace) console.log(&#96;    &#36;{line}&#96;);
console.log('  Tong hop bang req_log SQLite:', JSON.stringify(g4.summaryRows));</code></pre>

<p>Output chạy thật của lời giải tham khảo đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây SQLite sẽ khác nhẹ theo CPU máy bạn):</p>
<div class="out">=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===
Gia dinh: DAU=30,000 | MAU=75,000 | Xe=200 | Tang truong=+40%/nam | Gio cong=$45/h | SLO=99.9%

[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)
  QPS nguoi dung TB=4.86 | GPS IoT 24/7=40.0 req/s
  QPS nen cao diem (x6 + IoT)=69.2 | Song 06:55 (4500 SV / 15s)=+300.0 req/s
  =&gt; Tong QPS cu soc Nam 1 = 369.2 req/s | Bang thong dinh = 11.54 Mbps
  =&gt; Du phong Nam 5 (he so cong don 5 nam=10.95x): DAU=115,248 | Tong QPS cu soc=1418.2 req/s
  =&gt; Dat ve 5 nam: logic=62.5 GB -&gt; vat ly (x3)=187.5 GB -&gt; kem 2 backup=562.6 GB
  =&gt; GPS 5 nam: logic=1800.3 GB -&gt; vat ly (x3)=5400.8 GB | Kho nong 30d (Nam 5) trong PG=155.8 GB (phan cu sang R2)

[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)
  Pool DB (C=10, an toan 70%&lt;=7.0 ket noi; tai nen W_base=5ms chiem L_base=0.35):
  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=25.0 req/s (70%=17.5) | Tong L=120.3 ket noi -&gt; VO POOL!
  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=500.0 req/s (70%=350.0) | Tong L=6.35 (6.00+0.35) -&gt; DAT
  SQLite V1 (400 dong, khong index + gzipSync lv9): avg=2.91ms | p50=2.83ms | p99=3.44ms | ~343.2 req/s/1c | raw=102.3 KB (gz=8.7 KB)
  SQLite V2 (20 dong, index ghep + LIMIT 20)      : avg=0.018ms | p50=0.017ms | p99=0.031ms | ~56987 req/s/1c | raw=1.42 KB
  =&gt; Tang toc 166.0x | Giam payload tho 71.9x (wire 6.1x) | Plan V2: SEARCH schedules USING INDEX idx_sched_route_bucket_status (route_code=? AND departure_bucket=? AND status=?)

[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)
  Luu luong video/anh ra (egress): 10500 GB/thang
  - PA A: VPS + R2 + Dinh tuyen AI     | Ha tang=$ 2761 ($36.82/1kMAU) | Ops(22h)=$ 990 | TCO=$ 3751 ($50.02/1kMAU)
  - PA B: Cloud + S3 + 1 LLM lon       | Ha tang=$22981 ($306.41/1kMAU) | Ops(14h)=$ 630 | TCO=$23611 ($314.81/1kMAU)
  - PA C: Managed + R2 + Dinh tuyen AI | Ha tang=$ 2923 ($38.98/1kMAU) | Ops(6h)=$ 270 | TCO=$ 3193 ($42.58/1kMAU)
  Chot ngan sach AI 4 lop (SQLite BEGIN IMMEDIATE, day=2026-12-02, soft=$0.10, hard=$0.16, cap=12k tok/nguoi):
    [BLOCK] cron_report (background , 6000 tok, $0.04) -&gt; BG_DISABLED_BY_DEFAULT
    [ALLOW] sv_an       (interactive, 9000 tok, $0.06) -&gt; OK
    [BLOCK] sv_an       (interactive, 5000 tok, $0.03) -&gt; USER_DAILY_TOKEN_CAP
    [ALLOW] sv_binh     (interactive, 8000 tok, $0.05) -&gt; OK
    [BLOCK] cron_report (background , 4000 tok, $0.02) -&gt; SOFT_DAILY_USD_CAP
    [ALLOW] sv_chi      (interactive, 5000 tok, $0.03) -&gt; OK
    [BLOCK] sv_dung     (interactive, 6000 tok, $0.04) -&gt; HARD_DAILY_USD_CAP
  =&gt; Tong chi AI thuc te da duyet trong ngay 2026-12-02: $0.14 (khong vuot tran cung $0.16)

[4] TOAN HOC SLO, SHARED FATE &amp; PHONG THU HONG HOC (BAI 1.4)
  Muc tieu SLO=99.9% =&gt; Ngan sach chet 30 ngay = 43.20 phut
  - 1. Chuoi goc 7 thanh phan dong bo (+ deploy)   | 98.5972% | 606.02 phut/30d | TRUOT
  - 2. Cat phu thuoc mem (1 App tren 1 VPS)        | 99.7902% |  90.65 phut/30d | TRUOT
  - 3a. Ao tuong 2 App (BO QUEN Shared Fate)       | 99.9400% |  25.93 phut/30d | DAT
  - 3b. Thuc te 2 App CUNG 1 VPS (Shared Fate)     | 99.8401% |  69.09 phut/30d | TRUOT
  - 4. Multi-AZ + PG Multi-AZ + Canary deploy      | 99.9599% |  17.32 phut/30d | DAT
  Dien tap Bulkhead + Circuit Breaker + Error Budget Ledger (SQLite):
    Pha 1 (t=10s, AI_GW1=401): OK via FAILOVER_AI_GW2 (GW1_CB=OPEN)
    Pha 2a (t=20s, Tier2 3/3): SHED (BULKHEAD_FULL 3/3)
    Pha 2b (t=20s, Tier0 dat ve): HTTP 201 BOOKED
    Pha 3a (t=30s, Tier0 502 #1): HTTP 502 (budget=1/3, policy=NORMAL, killT2=0)
    Pha 3b (t=31s, Tier0 502 #2): HTTP 502 (budget=2/3, policy=NORMAL, killT2=0)
    Pha 3c (t=32s, Tier0 502 #3): HTTP 502 (budget=3/3, policy=FEATURE_FREEZE, killT2=1)
    Pha 3d (t=35s, Tier2 sau kill switch): DEGRADED (KILL_SWITCH_ACTIVE)
    Pha 4 (t=620s, probe HALF_OPEN AI_GW1=200): OK via AI_GW1 (CB=CLOSED)
  Tong hop bang req_log SQLite: [{"tier":"TIER0_BOOKING","outcome":"ERR_502","n":3},{"tier":"TIER0_BOOKING","outcome":"OK","n":1},{"tier":"TIER2_AI","outcome":"DEGRADED","n":1},{"tier":"TIER2_AI","outcome":"OK","n":2},{"tier":"TIER2_AI","outcome":"SHED","n":1}]</div>

<p>Giờ hãy chạy kịch bản mở rộng gấp 4 lần (<code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>) và xem dòng nào bật từ xanh sang đỏ:</p>
<div class="out">=== LOI GIAI LAB CHUONG 1 — DORMSHUTTLE CAMPUS SHUTTLE ===
Gia dinh: DAU=120,000 | MAU=300,000 | Xe=800 | Tang truong=+50%/nam | Gio cong=$45/h | SLO=99.9%

[1] UOC LUONG TAI &amp; DUNG LUONG 5 NAM (BAI 1.1)
  QPS nguoi dung TB=19.44 | GPS IoT 24/7=160.0 req/s
  QPS nen cao diem (x6 + IoT)=276.7 | Song 06:55 (18000 SV / 15s)=+1200.0 req/s
  =&gt; Tong QPS cu soc Nam 1 = 1476.7 req/s | Bang thong dinh = 46.15 Mbps
  =&gt; Du phong Nam 5 (he so cong don 5 nam=13.19x): DAU=607,500 | Tong QPS cu soc=7475.6 req/s
  =&gt; Dat ve 5 nam: logic=301.2 GB -&gt; vat ly (x3)=903.7 GB -&gt; kem 2 backup=2711.2 GB
  =&gt; GPS 5 nam: logic=8676.0 GB -&gt; vat ly (x3)=26027.9 GB | Kho nong 30d (Nam 5) trong PG=821.2 GB (phan cu sang R2)

[2] DINH LUAT LITTLE DA LUONG TAI &amp; DO ENDPOINT SQLITE 30.000 DONG (BAI 1.2)
  Pool DB (C=10, an toan 70%&lt;=7.0 ket noi; tai nen W_base=5ms chiem L_base=1.38):
  - GIU HTTP ban do 380ms trong tx (W_book=0.40s): tran dat ve=25.0 req/s (70%=17.5) | Tong L=481.4 ket noi -&gt; VO POOL!
  - TACH HTTP ban do (giu W_book=0.02s):           tran dat ve=500.0 req/s (70%=350.0) | Tong L=25.38 (24.00+1.38) -&gt; VUOT NGUONG AN TOAN 70% -&gt; CAN MO RONG (CHUONG 2)
…
[3] MO HINH CHI PHI 3 PHUONG AN + TCO &amp; CHOT AI 4 LOP (BAI 1.3 - DON GIA GIA DINH)
  Luu luong video/anh ra (egress): 42000 GB/thang
  - PA A: VPS + R2 + Dinh tuyen AI     | Ha tang=$10998 ($36.66/1kMAU) | Ops(38h)=$1710 | TCO=$12708 ($42.36/1kMAU)
  - PA B: Cloud + S3 + 1 LLM lon       | Ha tang=$91611 ($305.37/1kMAU) | Ops(22h)=$ 990 | TCO=$92601 ($308.67/1kMAU)
  - PA C: Managed + R2 + Dinh tuyen AI | Ha tang=$11484 ($38.28/1kMAU) | Ops(10h)=$ 450 | TCO=$11934 ($39.78/1kMAU)</div>

<p>Hãy đọc kết quả như một kỹ sư cấp cao: ở <code>30k DAU</code>, chỉ cần tách gọi bản đồ ra khỏi giao dịch SQL (giữ nguyên <code>W_book = 20 ms</code>) và thêm chỉ mục ghép là pool <code>10 kết nối</code> vẫn nằm gọn dưới ngưỡng an toàn 70% ngay cả khi cộng thêm tải nền đọc và GPS (<code>L_total = 6,00 + 0,35 = 6,35 &lt;= 7,0</code>). Nhưng ở <code>120k DAU</code>, sóng 06:55 vọt lên <code>1.200 req/s</code> cộng thêm <code>276,7 req/s</code> tải nền khiến nhu cầu pool lên tới <code>L_total = 24,00 + 1,38 = 25,38</code> kết nối — chạm vỡ ngưỡng an toàn 70%, cho bạn bằng chứng toán học rõ ràng để bước sang Chương 2 (bản sao đọc, cache Redis, hàng đợi và mở rộng ngang). Lưu ý thêm một khác biệt cực kỳ quan trọng khi chuyển mã SQLite này lên PostgreSQL: <code>BEGIN IMMEDIATE</code> và <code>PRAGMA busy_timeout</code> là cú pháp riêng của SQLite; ở mức cô lập mặc định <code>READ COMMITTED</code> trên PostgreSQL, mẫu <code>SELECT SUM(...) FROM ai_ledger</code> + <code>INSERT</code> như trên <em>không giữ khoá</em> (dính lỗi write skew khi nhiều request vào cùng lúc, đồng thời PostgreSQL cấm dùng <code>FOR UPDATE</code> trên hàm gộp như <code>SUM</code>). Vì vậy trên PostgreSQL, hãy dùng <code>BEGIN</code> + <code>SET LOCAL lock_timeout = '5s'</code> và khoá dòng cha trước (<code>SELECT ... FROM ai_caps WHERE id = 1 FOR UPDATE</code>) hoặc chạy lệnh <code>UPDATE</code> có điều kiện trên bảng bộ đếm theo ngày thay vì <code>SELECT SUM</code> trần trên sổ cái (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>).</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Bộ cảnh báo tốc độ đốt đa cửa sổ (Multi-Window Burn Rate):</strong> Thêm một hàm vào <code>02-loi-giai-tham-khao.mjs</code> cài đủ 4 cặp cửa sổ của Google SRE từ <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a> (<code>1h+5m @ 14,4×</code>, <code>6h+30m @ 6×</code>, <code>24h+2h @ 3×</code>, <code>72h+6h @ 1×</code>; xem thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>). Cho chạy qua một sự cố chết 100% trong 5 phút rồi khoẻ lại 10 phút và chứng minh vì sao cổng <code>AND</code> của cửa sổ ngắn dập tắt báo động giả ngay lập tức.</li>
  <li><strong>Thử thách 2 — Tìm điểm đảo chiều TCO (quét biến <code>HOURLY_ENG_USD</code>):</strong> Cho vòng lặp quét <code>hourlyEngUsd</code> từ <code>$0/giờ</code> (đồ án sinh viên tự làm không tính lương) tới <code>$60/giờ</code> (đội ở công ty) theo bước <code>$5</code> rồi in ra đúng mức lương giờ mà PA C (Managed + R2) vượt mặt PA A (VPS + R2) về TCO ở 75k MAU.</li>
  <li><strong>Thử thách 3 — Đo thật phình đĩa GPS &amp; <code>VACUUM</code>:</strong> Lặp lại phép đo đĩa ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> trên một tệp SQLite tạm đặt trong thư mục làm việc (tránh <code>/tmp</code> dùng tmpfs) với 20.000 dòng GPS: xoá 50% dòng cũ, đo cỡ tệp trước và sau <code>VACUUM</code>, rồi nối kết quả với sự cố đầy đĩa ngày 18/08/2026 của <code>cuongthai.com</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
</ul>

<h3>🛠 Mốc dự án 1: Hồ sơ năng lực, nút thắt, chi phí TCO và SLO cho đề tài xuyên khoá</h3>
<p>Bây giờ hãy mở rộng kho Git <code>my-system-design-portfolio/</code> mà bạn đã gắn thẻ <code>milestone-0</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-3-lab">Lab 0</a> bằng bộ hồ sơ 4 cửa của Chương 1 cho <strong>chính đề tài bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/01-capacity-cost-slo.md</span><span class="lz-v">Hồ sơ Chương 1 đầy đủ: bảng độ trễ phần cứng tự đo trên máy/VPS, QPS TB/cao điểm/cú sốc + đĩa 5 năm ×3 vật lý &amp; backup, ngân sách pool theo Định luật Little, bảng TCO 3 phương án (<code>$/1k MAU</code>), bảng độ sẵn sàng nối tiếp + Shared Fate, và chính sách Error Budget 4 vùng + phân tầng Tier 0/1/2.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/01-chapter1-audit.mjs</span><span class="lz-v">Script Node.js + SQLite chạy thật viết riêng cho đề tài của bạn (đổi được giả định qua biến môi trường), chứng minh tối ưu truy vấn trên &gt;=20.000 dòng, chốt chi phí/AI 4 lớp và diễn tập Bulkhead/Circuit Breaker/Error Budget.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/01-chapter1-audit.txt</span><span class="lz-v">Output chạy thật nguyên văn cho cả kịch bản gốc lẫn kịch bản tăng trưởng 3×–4×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/002-chapter1-slo-cost-budget.md</span><span class="lz-v">Tài liệu ADR (<em>Architecture Decision Record</em> — bản ghi quyết định kiến trúc) 1 trang chốt mục tiêu SLO Giai đoạn 1, lựa chọn hạ tầng theo TCO, và các ngưỡng số liệu chính xác kích hoạt nâng cấp ở Chương 2.</span></div>
</div>

<p><strong>Mốc dự án 1 nghĩa là gì với từng đề tài đã đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký (từ Bài 0.8)</th><th>Cú sốc tải &amp; điểm nóng đĩa 5 năm (1.1)</th><th>Nút thắt pool DB / endpoint đầu tiên (1.2)</th><th>Lựa chọn chi phí &amp; SLO/Shared Fate (1.3–1.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Sóng đặt phòng lab 07:00 + cảm biến IoT 24/7 (nóng 90 ngày PG vs lạnh R2)</td><td>Tách gọi AI/thông báo khỏi giao dịch đặt phòng; chỉ mục ghép <code>(campus_id, lab_id, slot_start)</code></td><td>R2 cho video bài lab + chốt trợ lý AI 4 lớp; Tier 0 Đặt phòng vs Tier 2 AI; ngưỡng lên Multi-AZ 99,9%</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Sóng ghi danh khoá mới + băng thông phát video HLS bài giảng</td><td>Tách webhook thanh toán khỏi khoá ghi danh; chỉ mục truy vấn tiến độ học</td><td>R2 không tính egress vs S3 (tiết kiệm lớn) + chốt AI gia sư; Tier 0 Video/Đăng nhập vs Tier 2 AI Quiz</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>Cú sốc mở bán vé (10–15 giây) + bảng nhật ký kiểm toán 5 năm</td><td>Tách cổng thanh toán khỏi giao dịch giữ ghế; chỉ mục tra cứu ghế trống</td><td>TCO Managed DB so với rủi ro trực VPS; Tier 0 Thanh toán vs Tier 2 Gợi ý; SLO chặt &gt;=99,9%</td></tr>
    <tr><td><strong>4. Đặt đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Sóng 11:45 trưa &amp; 18:30 tối + bảng GPS tài xế giao hàng</td><td>Tách API bản đồ/định tuyến khỏi giao dịch đặt đơn; chỉ mục menu &amp; đơn đang giao</td><td>GPS tài xế nóng 30 ngày vs kho lạnh R2 + chốt API bản đồ/SMS; Tier 0 Đặt đơn vs Tier 2 Feed khuyến mãi</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người</strong></td><td>Cú sốc link lan truyền (viral) + băng thông egress tải file nặng</td><td>Tách gọi HTTP quét mã độc khỏi giao dịch tạo link; chỉ mục tra cứu mã ngắn</td><td>R2 zero-egress (sống còn cho chia sẻ file) + vòng đời xoá tự động; Tier 0 Redirect vs Tier 2 Thống kê click</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Xác định cú sốc 15 giây gắt nhất + bảng phình nhanh nhất sau 5 năm</td><td>Đẩy lời gọi I/O chậm nhất ra khỏi giao dịch DB + đánh chỉ mục endpoint danh sách nặng nhất</td><td>Tính TCO 3 phương án có giờ công + cắt tối thiểu 2 phụ thuộc mềm khỏi Tier 0</td></tr>
  </tbody>
</table>

<p>Thêm các tệp mới ngay cạnh phần <code>milestone-0</code> trong <code>my-system-design-portfolio/</code> <em>(mẫu cây thư mục tài liệu — điền số liệu của chính đề tài bạn, không chép DormShuttle)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                    # Cap nhat bang moc du an voi trang thai Moc 1
  docs/
    00-overview.md                             # Tu Moc 0
    01-capacity-cost-slo.md                    # MOI: 1.1 Uoc luong/5y · 1.2 Little/Endpoint · 1.3 TCO/AI · 1.4 SLO/Shared Fate
    diagrams/
      c4-container.mmd                         # Cap nhat neu viec cat phu thuoc mem doi ranh gioi Tier 0/1/2
    12-adrs/
      001-stage1-single-vps-r2.md              # Tu Moc 0
      002-chapter1-slo-cost-budget.md          # MOI: Chot SLO, ha tang theo TCO &amp; nguong sang Chuong 2
  prototypes/
    00-chapter0-audit.mjs                      # Tu Moc 0
    01-chapter1-audit.mjs                      # MOI: Script kiem toan 4 cua Chuong 1 chay that
    01-chapter1-audit.txt                      # MOI: Output that (kich ban goc + kich ban mo rong)</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép số độ trễ từ blog nước ngoài hoặc hứa <code>99,9%</code> trên 1 VPS mà không tính Shared Fate.</strong> Người review nhận ra ngay tài liệu viết đối phó trong mười giây: nếu <code>docs/01-capacity-cost-slo.md</code> của bạn cam kết <code>99,9%</code> trên một VPS đơn với một container PostgreSQL và deploy tay bằng SSH, chính công thức Shared Fate của bạn chứng minh bạn sẽ trượt (~90 phút chết/tháng so với 43,2 phút cho phép). Hãy hoặc thương lượng thẳng thắn mức <code>99,5%</code> cho Giai đoạn 1 trên 1 VPS kèm ngưỡng nâng cấp rõ ràng, hoặc đưa thẳng chi phí Multi-AZ vào bảng TCO.</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đo &amp; dự phóng số liệu 5 năm</div><div class="lz-nsub">Tính QPS TB/cao điểm/cú sốc, Mbps, cỡ DB vật lý ×3 + 2 bản sao lưu, và phân tầng kho nóng/lạnh cho đề tài của bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm Little &amp; đo endpoint SQLite</div><div class="lz-nsub">Chứng minh pool DB dưới ngưỡng an toàn 70% và đo truy vấn danh sách nặng nhất trước/sau đánh chỉ mục trên &gt;=20.000 dòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lập bảng TCO 3 phương án &amp; chốt 4 lớp</div><div class="lz-nsub">So sánh VPS+R2 vs Cloud+S3 vs Managed+R2 có giờ công kỹ sư và chứng minh chốt chi tiêu AI/API 4 lớp bằng SQLite.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy toán Shared Fate &amp; diễn tập sự cố</div><div class="lz-nsub">Cắt phụ thuộc mềm khỏi Tier 0, tính Shared Fate và lưu output diễn tập Bulkhead/Circuit Breaker/<code>FEATURE_FREEZE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Viết ADR-002 &amp; gắn tag <code>milestone-1</code></div><div class="lz-nsub">Commit đủ tài liệu + tệp <code>.txt</code> bằng chứng và chạy <code>git tag milestone-1</code> trước khi bước vào Chương 2.</div></div></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 1):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/01-capacity-cost-slo.md</code>, <code>docs/12-adrs/002-chapter1-slo-cost-budget.md</code> và <code>prototypes/01-chapter1-audit.mjs</code> + <code>.txt</code>.</li>
  <li>Script chạy sạch trên Node 22.13+ (hoặc thêm <code>--experimental-sqlite</code> với 22.5–22.12), cho thấy tốc độ truy vấn tăng &gt;10× với <code>EXPLAIN QUERY PLAN</code> đi qua chỉ mục, chặn đủ 4 lớp chốt chi tiêu AI/API, và diễn tập rõ Shared Fate + Bulkhead + <code>FEATURE_FREEZE</code>.</li>
  <li>Mọi con số trong <code>docs/01-capacity-cost-slo.md</code> khớp hoàn toàn với tệp <code>.txt</code>, và đã tạo <code>git tag milestone-1</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các công ty công nghệ có quy trình bài bản, những gì bạn vừa làm trong Lab 1 và Mốc dự án 1 chính là buổi <strong>Production Readiness &amp; Capacity Review (PRR — Rà soát sẵn sàng lên production &amp; năng lực chịu tải)</strong> đi kèm <strong>FinOps Sign-off (Duyệt ngân sách vận hành đám mây)</strong>. Trước khi bộ phận tài chính duyệt tiền cloud hay đội SRE (<em>Site Reliability Engineering</em> — kỹ sư độ tin cậy hệ thống) đồng ý cầm máy trực on-call cho một dịch vụ mới, kỹ sư backend phụ trách phải trình đủ 4 bằng chứng: (1) mô hình tải và dung lượng 5 năm tham số hoá chạy lại được bằng mã (không phải bảng tính chết), (2) ngân sách pool kết nối theo Định luật Little kèm kế hoạch truy vấn và báo cáo test tải (bạn sẽ học test tải bài bản bằng k6 ở khoá <em>Performance &amp; Load Testing</em> sắp tới), (3) kinh tế đơn vị (<code>$/1.000 MAU</code> + TCO) kèm chốt cứng chặn hoá đơn egress/LLM chạy lố, và (4) sơ đồ phụ thuộc tách Tier 0 khỏi Tier 2 cùng chính sách ngân sách lỗi bàn giao sang quy trình trực sự cố (bạn sẽ học kỹ quy trình chỉ huy sự cố và runbook ở khoá <em>Incident Response</em> sắp tới, và ngay lúc này đã có thể đọc 4 sự cố thật cùng cách viết postmortem ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability 11.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">11.4</a> và luyện lùi bản chạy được ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a>). Bước tiếp theo: chốt chắc phản xạ Chương 1 bằng <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">Bài 1.6 — Kiểm tra Chương 1</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1 — Giai đoạn 1: Mọi thứ trên một VPS</a> (và theo dõi toàn bộ lộ trình tại <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy tệp khởi đầu chứa lỗi <code>node chay/sysd-1-5-lab/01-khung-bat-dau.mjs</code> và ghi lại đủ 4 điểm mù trong output (<code>avgQps: 4.86</code> thiếu sóng 06:55, <code>rowsReturned: 400</code> kèm gzip đồng bộ, <code>$0.64/1k MAU</code> thiếu egress/LLM/TCO, và trung bình cộng <code>99.8057%</code> sai toán học của 7 thành phần).</li>
  <li>Chép sang tệp riêng, tự sửa 4 hàm <code>TODO</code> dựa trên toàn bộ giả định đã đặt sẵn trong <code>brief</code> cùng gợi ý 3 bậc rồi đối chiếu số liệu với <code>node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li>Chạy kịch bản mở rộng gấp 4 lần: <code>DAU=120000 BUS_COUNT=800 GROWTH_RATE=0.50 HOURLY_ENG_USD=45 node chay/sysd-1-5-lab/02-loi-giai-tham-khao.mjs</code> và quan sát chỗ Định luật Little đa luồng tải đẩy pool 10 kết nối vượt ngưỡng an toàn 70% (<code>L_total = 25.38</code>) cùng dung lượng GPS 5 năm vọt lên <code>26.027,9 GB</code>.</li>
  <li>Chuyển đổi script thành <code>my-system-design-portfolio/prototypes/01-chapter1-audit.mjs</code> cho đề tài Mốc dự án 1 của bạn, lưu output vào <code>01-chapter1-audit.txt</code>, hoàn thiện <code>docs/01-capacity-cost-slo.md</code> + <code>docs/12-adrs/002-chapter1-slo-cost-budget.md</code> và gắn thẻ <code>milestone-1</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> lộ rõ 4 điểm mù (gồm <code>99.8057%</code>); script bạn sửa (hoặc <code>02-loi-giai-tham-khao.mjs</code>) in đúng cú sốc <code>369.2 req/s</code>, pool đa luồng tải <code>L_total = 120.3 → 6.35</code> kết nối, <code>USING INDEX idx_sched_route_bucket_status</code>, PA C thắng TCO ở <code>$3193</code>, chi tiêu AI theo ngày chốt <code>$0.14</code>, chuỗi 7 thành phần (+ deploy) <code>98.5972% TRUOT</code> so với Multi-AZ <code>99.9599% DAT</code> và Shared Fate <code>99.8401% TRUOT</code>, và <code>FEATURE_FREEZE</code> bật ngay ở lỗi 502 thứ 3 của Tier 0 — kèm commit gắn tag <code>milestone-1</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Synchronized surge (Cú sốc tải đồng loạt)</span><span class="v">Làn sóng người dùng bấm cùng một thời điểm ngắn (vd 06:55 đặt xe), phải cộng dồn lên nền giờ cao điểm và tải IoT 24/7 thay vì chia trung bình cả ngày.</span></div>
  <div class="kv"><span class="k">Physical storage amplification (Hệ số phình đĩa vật lý)</span><span class="v">Mức chênh ~3× giữa dung lượng dòng logic và dung lượng đĩa thật do chỉ mục B-tree, phiên bản dòng cũ MVCC/bloat và nhật ký WAL (chưa tính sao lưu).</span></div>
  <div class="kv"><span class="k">Little's Law pool ceiling (Trần pool theo Định luật Little)</span><span class="v">Thông lượng tối đa <code>λ_max = C / W</code> của pool có <code>C</code> kết nối với thời gian giao dịch trung bình <code>W</code> (và tổng đa luồng tải <code>L_total = Σ λ_i × W_i</code>); luôn giữ tải ≤70% để tránh nổ hàng đợi.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership — TCO (Tổng chi phí sở hữu)</span><span class="v">Tổng tiền thật mỗi tháng gồm hoá đơn hạ tầng (máy chủ, đĩa, egress, LLM) cộng với chi phí giờ công kỹ sư vận hành, vá lỗi, sao lưu và trực sự cố.</span></div>
  <div class="kv"><span class="k">Shared Fate (Chung số phận)</span><span class="v">Một điểm hỏng đơn ẩn (cùng máy chủ VPS, cùng 1 CSDL đơn hoặc cùng 1 lần deploy lỗi) kéo sập đồng thời các bản sao vốn tưởng là dự phòng độc lập.</span></div>
  <div class="kv"><span class="k">Bulkhead (Vách ngăn cô lập)</span><span class="v">Chia hạn mức kết nối/luồng riêng cho từng tầng dịch vụ để sự cố ở Tier 2 (như trợ lý AI chậm) không bao giờ làm chết đói luồng cốt lõi Tier 0.</span></div>
  <div class="kv"><span class="k">Error Budget Policy (Chính sách ngân sách lỗi)</span><span class="v">Bộ quy tắc hành động gắn với phần ngân sách SLO còn lại — tự kích hoạt <code>FEATURE_FREEZE</code> và tắt tính năng phụ khi ngân sách tụt về 0.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn cộng dồn <strong>tải cao điểm người dùng + IoT 24/7 + cú sốc đồng loạt</strong> và nhân dữ liệu logic 5 năm với <strong>×3 phình đĩa vật lý + bản sao lưu</strong>; tách kho GPS nóng 30 ngày (<code>155,8 GB</code>) khỏi kho lạnh 5 năm trên R2 giúp PostgreSQL không bị ngạt đĩa.</li>
  <li>Áp <strong>Định luật Little đa luồng tải (<code>L_total = λ_book × W_book + λ_base × W_base</code>)</strong> trước khi tăng cấu hình: tách lệnh HTTP bản đồ 380 ms khỏi giao dịch DB 10 kết nối nâng trần đặt vé gấp 20× (<code>25 → 500 req/s</code>, kéo tổng chiếm dụng từ <code>120,3</code> xuống <code>6,35 &lt;= 7,0</code>), còn chỉ mục ghép + <code>LIMIT 20</code> + bỏ <code>gzipSync(level: 9)</code> tăng tốc đọc SQLite lên <code>~166×</code>.</li>
  <li>Chọn hạ tầng bằng <strong>TCO (Hạ tầng + Giờ công vận hành)</strong> và kinh tế đơn vị (<code>$/1.000 MAU</code>): R2 không egress + định tuyến AI + chốt 4 lớp SQLite chặn cú nổ hoá đơn gấp 7×, và Managed thắng VPS thuần về TCO khi tính đủ giờ công kỹ sư.</li>
  <li>Tuyệt đối không lấy trung bình cộng độ sẵn sàng: phải nhân chuỗi nối tiếp, tính đủ <strong>Shared Fate</strong> (2 App trên cùng 1 VPS vẫn trượt <code>99,9%</code>), cắt phụ thuộc mềm khỏi Tier 0, và dựng sẵn Bulkhead, Circuit Breaker cùng <code>FEATURE_FREEZE</code> tự động.</li>
  <li>Mốc dự án 1 nâng cấp kho <code>my-system-design-portfolio/</code> của bạn thêm hồ sơ Chương 1 có số đo thật, script kiểm toán chạy được và ADR-002 gắn thẻ <code>milestone-1</code>.</li>
  <li>Bước kế tiếp: kiểm tra phản xạ Chương 1 ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">Bài 1.6 (Quiz)</a>, rồi bước vào <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chương 2 (Bài 2.1)</a> để nâng cấp hệ thống từ một VPS lên một triệu người dùng theo từng bước có con số.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Site Reliability Engineering — Google SRE Book</span><span class="lc-sub">Sách chính thức miễn phí của Google về SLI, SLO, chính sách ngân sách lỗi và thiết kế chịu lỗi một phần.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">The Amazon Builders' Library</span><span class="lc-sub">Tài liệu thực chiến về timeout, retry có backoff/jitter, xả tải khi quá tải và tránh sự cố chung số phận (Shared Fate).</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Tài liệu chính thức về lưu trữ đối tượng không phí egress và vòng đời lưu trữ lạnh dùng trong mô hình chi phí và GPS 5 năm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu gốc về chỉ mục ghép B-tree, kế hoạch truy vấn EXPLAIN, giới hạn kết nối và phình đĩa MVCC/VACUUM.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Tài liệu API chuẩn cho <code>node:sqlite</code> (<code>DatabaseSync</code>), <code>node:perf_hooks</code> và <code>node:zlib</code> dùng trong Lab 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "sysd-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: đo phần cứng và dung lượng 5 năm, Định luật Little và 5 loại nút thắt, kinh tế đơn vị TCO và chốt chi phí LLM, toán học SLO/Shared Fate và ứng phó sập dây chuyền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Chapter 1 Quiz</span>
<h2>Verify your Chapter 1 instincts: numbers, bottlenecks, cost, and SLOs</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 1 — from real hardware benchmarks and 5-year storage compounding to Little's Law, connection pool starvation, 5-resource fingerprints, S3 vs R2 unit economics and TCO, LLM agent loop guardrails, Shared Fate availability math, and cascading-failure defenses. You have 12 minutes; reason from the numbers and traces instead of guessing from definitions.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 Estimation &amp; measurements</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2 Bottlenecks &amp; Little's Law</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3 Cost modelling &amp; LLM guards</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4 SLOs &amp; design for failure</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">1.5 Lab 1</a>). If you miss a question, read the explanation closely — each trap mirrors a real production failure you need to catch before scaling from one VPS to a million users in <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chapter 2</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can measure real hardware latency without falling for OS page cache or <code>/tmp</code> (<code>tmpfs</code>), and explain why batching ~100 writes in one transaction solves a single-row <code>fsync</code> bottleneck without buying 8 database servers.</li>
  <li>I can estimate 5-year storage with compound annual growth, physical overhead (~2.5&times;&ndash;3&times; for B-tree indexes, MVCC bloat, and WAL), multiple backups, and hot/warm/cold storage tiers instead of multiplying Year 1 logical size by 5.</li>
  <li>I can apply Little's Law (<code>L = &lambda; &times; W</code>) across mixed workloads to spot connection pool starvation (such as slow HTTP calls inside a DB transaction), and distinguish the 5 bottleneck fingerprints — including when a blocked Node.js event loop disguises itself as high DB pool wait time.</li>
  <li>I can break down a 5-layer monthly bill, explain why variable S3 egress, NAT Gateway, and unrouted LLM calls dominate unit cost (<code>$/1k MAU</code>), and calculate when engineer ops hours flip Total Cost of Ownership (TCO) from raw VPS to Managed Cloud + R2.</li>
  <li>I can spot why a cheaper-on-paper LLM model can cost more inside multi-turn agent tool loops (hidden wrapper tokens, <code>reasoning_tokens</code>, ignoring <code>max_tokens</code>), preserve exact-prefix KV prompt caching via periodic compaction, and enforce 4-layer atomic budget guardrails with background AI off by default.</li>
  <li>I can multiply serial availability correctly (never averaging), expose <strong>Shared Fate</strong> on two containers sharing one VPS or one DB, cut soft synchronous dependencies first, and combine one-hop Retry Budgets, Circuit Breakers (without poisoning on HTTP 400), Bulkheads, proper readiness vs liveness probes, and <code>FEATURE_FREEZE</code> error-budget policies.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four reflexes that cause the most wrong answers in Chapter 1.</strong> First, seeing high DB pool wait time and blindly raising <code>connection_limit</code> from 10 to 80 — when the true cause is either an HTTP call held inside a transaction, a missing index, or synchronous CPU work like <code>gzipSync</code> blocking the Node.js event loop. Second, comparing infrastructure bills while ignoring S3 egress tiers, hidden LLM tool-loop tokens, or engineer operations hours (TCO). Third, averaging component availability percentages or claiming <code>1 - (1 - A)&sup2;</code> for two containers sitting on the exact same VPS and database (forgetting Shared Fate). Fourth, wiring a Circuit Breaker to trip on client HTTP <code>400</code> errors or wiring a Kubernetes/orchestrator <code>/health</code> liveness probe to PostgreSQL — turning small client or DB hiccups into a self-inflicted outage.</p></div>

<h3>Chapter 1 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1.1 · Estimate</span><span class="lz-t">Measure, QPS &amp; 5-year disk</span><span class="lz-d">Benchmark real durable disk vs RAM, split Avg / Peak / Flash-Spike QPS (+ IoT 24/7), and budget 5-year storage with compound growth, 3&times; physical bloat, backups, and hot/cold tiers.</span></div>
  <div class="lz-step"><span class="lz-k">1.2 · Bottlenecks</span><span class="lz-t">Little's Law &amp; 5 fingerprints</span><span class="lz-d">Stay below the 75&ndash;85% hockey-stick knee, keep HTTP outside DB transactions, read USE/RED fingerprints across CPU/Memory/Disk/Network/Pool, and fix SQL before blaming pool size.</span></div>
  <div class="lz-step"><span class="lz-k">1.3 · Cost &amp; TCO</span><span class="lz-t">5 layers, R2 &amp; LLM guards</span><span class="lz-d">Track <code>$/1k MAU</code> and engineer TCO, eliminate S3 egress with R2 + CDN, tame <code>O(k&sup2;)</code> agent loops with task routing + periodic compaction + KV prompt caching, and enforce 4-layer budget caps in code.</span></div>
  <div class="lz-step"><span class="lz-k">1.4 · Reliability</span><span class="lz-t">SLOs, Shared Fate &amp; defenses</span><span class="lz-d">Convert nines to minutes (99.9% = 43.2 min), multiply serial links, uncover Shared Fate, cut soft sync dependencies first, and stack Retry Budgets, Circuit Breakers, Bulkheads, and Error Budget Policies.</span></div>
  <div class="lz-step"><span class="lz-k">1.5 · Lab 1 &rarr; 2.1</span><span class="lz-t">Full audit &amp; Milestone 1</span><span class="lz-d">Unite all four disciplines on DormShuttle and your portfolio Milestone 1, complete this quiz, then step into Chapter 2 to scale step by step from a single VPS to a million users.</span></div>
</div>

<h3>Review references</h3>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE) Book</span><span class="lc-sub">Official free reference on SLOs, error budgets, burn-rate alerting, overload shedding, and blameless postmortems.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering articles on timeouts, retry storms, backoff with jitter, bulkheads, and surviving sudden traffic spikes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Reference architecture and pricing model for zero-egress object storage paired with CDN caching.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative guide to connection limits, <code>pg_stat_activity</code>, timeouts, MVCC/VACUUM, and <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra Chương 1</span>
<h2>Kiểm tra phản xạ Chương 1: con số, nút thắt, chi phí và SLO</h2>
<p class="lead">Tám câu hỏi tình huống thực tế phủ trọn toàn bộ Chương 1 — từ đo phần cứng thật và dự phóng đĩa 5 năm, Định luật Little, chết đói pool kết nối, dấu vân tay 5 loại nút thắt, kinh tế đơn vị S3 so với R2 và TCO (tổng chi phí sở hữu), chốt chi phí vòng lặp LLM (mô hình ngôn ngữ lớn), toán học độ sẵn sàng có Shared Fate (lỗi chung số phận) tới phòng thủ chống sập dây chuyền. Thời gian làm bài 12 phút; hãy suy luận từ con số và dấu vết đo đạc thay vì đoán mò theo định nghĩa.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự các bài trong Chương 1 (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">1.1 Ước lượng &amp; đo thật</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2 Tìm nút thắt &amp; Định luật Little</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3 Mô hình chi phí &amp; chốt LLM</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4 SLO &amp; thiết kế cho hỏng hóc</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-1-5-lab">1.5 Lab 1</a>). Nếu sai câu nào, hãy đọc kỹ lời giải — mỗi bẫy đều phản ánh đúng một sự cố production thật bạn cần tránh trước khi mở rộng từ một VPS lên một triệu người dùng ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Chương 2</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi tự đo được độ trễ phần cứng thật mà không dính bẫy bộ đệm trang hệ điều hành (OS page cache) hay <code>/tmp</code> (<code>tmpfs</code> nằm trên RAM), và giải thích được vì sao gộp lô ~100 lệnh ghi vào 1 giao dịch giải quyết nút thắt <code>fsync</code> (ép xả xuống đĩa thật) mà không cần mua 8 máy chủ CSDL.</li>
  <li>Tôi dự phóng được dung lượng 5 năm có tăng trưởng kép hằng năm, hệ số phình vật lý (~2,5&times;&ndash;3&times; do chỉ mục B-tree, phình dữ liệu MVCC bloat và WAL — nhật ký ghi trước), nhiều bản sao lưu và tách tầng nóng/ấm/lạnh thay vì lấy Năm 1 nhân 5.</li>
  <li>Tôi áp dụng được Định luật Little (<code>L = &lambda; &times; W</code>) cho tải hỗn hợp để bắt lỗi chết đói pool kết nối (connection pool starvation — như gọi HTTP chậm trong giao dịch DB), và phân biệt đúng dấu vân tay 5 nút thắt — kể cả khi nghẽn vòng lặp sự kiện (event loop) của Node.js đội lốt thời gian chờ pool cao.</li>
  <li>Tôi bóc tách được hoá đơn 5 tầng, giải thích vì sao băng thông ra (egress) S3, NAT Gateway và gọi LLM không định tuyến chi phối chi phí đơn vị (<code>$/1k MAU</code> — trên 1.000 người dùng hoạt động hằng tháng), và tính được điểm mà giờ công kỹ sư làm đảo chiều Tổng chi phí sở hữu (TCO) từ VPS trần sang Managed Cloud + R2.</li>
  <li>Tôi nhận ra vì sao một model LLM giá lẻ rẻ hơn lại có thể đắt hơn trong vòng lặp gọi tool nhiều bước (token bọc ẩn, <code>reasoning_tokens</code> — token suy luận ẩn, phớt lờ <code>max_tokens</code>), giữ được prompt caching (tái dùng KV-cache tiền tố chính xác) bằng nén định kỳ, và dựng chốt ngân sách 4 lớp nguyên tử trong mã với job AI nền mặc định TẮT.</li>
  <li>Tôi tính đúng độ sẵn sàng nối tiếp bằng phép nhân (không bao giờ lấy trung bình cộng), vạch trần <strong>Shared Fate</strong> (lỗi chung số phận) ở hai container trên cùng 1 VPS hay cùng 1 DB, biết cắt phụ thuộc đồng bộ mềm trước, và phối hợp Ngân sách thử lại (Retry Budget) một tầng, Cầu dao ngắt mạch (Circuit Breaker — không mở vì lỗi HTTP 400), Vách ngăn (Bulkhead), probe readiness so với liveness đúng chỗ và chính sách <code>FEATURE_FREEZE</code> (đóng băng tính năng).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn phản xạ gây mất điểm nhiều nhất ở Chương 1.</strong> Thứ nhất, thấy thời gian chờ pool DB tăng cao liền vội nâng <code>connection_limit</code> từ 10 lên 80 — trong khi gốc rễ là gọi HTTP trong giao dịch, thiếu chỉ mục, hoặc nén đồng bộ kiểu <code>gzipSync</code> đang chặn vòng lặp sự kiện Node.js. Thứ hai, so sánh hoá đơn máy chủ mà quên bậc thang egress S3, token ẩn trong vòng lặp tool AI hoặc giờ công kỹ sư (TCO). Thứ ba, lấy trung bình cộng độ sẵn sàng các thành phần hoặc khoe công thức <code>1 - (1 - A)&sup2;</code> cho hai container nằm chung một VPS và một CSDL (bỏ quên Shared Fate). Thứ tư, cho Cầu dao ngắt mạch mở khi gặp lỗi HTTP <code>400</code> từ client hoặc gắn kiểm tra PostgreSQL vào <code>/health</code> (liveness probe — thăm dò sống chết) của bộ điều phối container (như Kubernetes/ECS) — tự biến cú giật nhỏ thành sự cố sập dây chuyền.</p></div>

<h3>Ôn nhanh mạch Chương 1</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1.1 · Ước lượng</span><span class="lz-t">Đo thật, QPS &amp; đĩa 5 năm</span><span class="lz-d">Đo đĩa bền so với RAM, tách QPS Trung bình / Cao điểm / Cú sốc (+ IoT 24/7), dự phóng đĩa 5 năm có tăng trưởng kép, hệ số phình 3&times;, sao lưu và tách tầng nóng/lạnh.</span></div>
  <div class="lz-step"><span class="lz-k">1.2 · Nút thắt</span><span class="lz-t">Định luật Little &amp; 5 dấu vân tay</span><span class="lz-d">Giữ tải dưới điểm gãy 75&ndash;85%, tách HTTP khỏi giao dịch DB, đọc dấu vân tay USE/RED của CPU/Bộ nhớ/Đĩa/Mạng/Pool, và sửa SQL trước khi đụng cỡ pool.</span></div>
  <div class="lz-step"><span class="lz-k">1.3 · Chi phí &amp; TCO</span><span class="lz-t">5 tầng, R2 &amp; chốt LLM</span><span class="lz-d">Theo dõi <code>$/1k MAU</code> và TCO giờ công, triệt tiêu egress S3 bằng R2 + CDN, thuần hoá vòng lặp agent <code>O(k&sup2;)</code> bằng định tuyến + nén định kỳ + KV prompt caching, và ép chốt 4 lớp trong mã.</span></div>
  <div class="lz-step"><span class="lz-k">1.4 · Độ tin cậy</span><span class="lz-t">SLO, Shared Fate &amp; phòng thủ</span><span class="lz-d">Đổi số 9 ra phút chết (99,9% = 43,2 phút), nhân xác suất nối tiếp, bắt lỗi Shared Fate, cắt phụ thuộc đồng bộ mềm trước, và xếp lớp Retry Budget, Circuit Breaker, Bulkhead, Error Budget Policy.</span></div>
  <div class="lz-step"><span class="lz-k">1.5 · Lab 1 &rarr; 2.1</span><span class="lz-t">Kiểm toán tổng &amp; Mốc dự án 1</span><span class="lz-d">Hợp nhất cả 4 năng lực trên bài toán DormShuttle và Mốc dự án 1, hoàn thành bài kiểm tra này rồi bước sang Chương 2 nâng hệ thống từng bước từ một VPS lên một triệu người dùng.</span></div>
</div>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google Site Reliability Engineering (SRE)</span><span class="lc-sub">Tài liệu gốc miễn phí của Google về SLO, ngân sách lỗi, cảnh báo theo tốc độ đốt (burn rate), xả tải và postmortem không đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Chuỗi bài kỹ thuật thực chiến về timeout, chống bão thử lại, backoff có jitter, vách ngăn Bulkhead và sống sót qua sóng tải đột biến.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Kiến trúc và mô hình giá lưu trữ đối tượng miễn phí băng thông ra (zero egress) kết hợp lớp cache CDN.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn tra cứu chuẩn về giới hạn kết nối, <code>pg_stat_activity</code>, timeout, MVCC/VACUUM và <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You benchmark database writes on a Linux VPS to see if one node can ingest 1,500 IoT sensor events/second. Run 1 writes inside /tmp (mounted as tmpfs) without durable fsync and prints 45,000 inserts/s. Run 2 moves to a durable SSD mount (/var/tmp) with durable single-row fsync commits and drops to ~230 inserts/s (~4.35 ms/insert). A teammate urges sharding across 8 PostgreSQL servers right away. What is actually happening, and what is the right FIRST architectural fix?|||Bạn đo tốc độ ghi CSDL trên VPS Linux để xem một máy có nhận nổi 1.500 sự kiện cảm biến IoT/giây hay không. Lần 1 chạy trong /tmp (gắn phân vùng tmpfs trên RAM) không bật xả đĩa bền fsync và in ra 45.000 dòng/giây. Lần 2 chuyển sang phân vùng SSD bền (/var/tmp) kèm commit bền từng dòng lẻ fsync thì tụt xuống ~230 dòng/giây (~4,35 ms/dòng). Đồng đội thúc giục chia mảnh (shard) sang 8 máy chủ PostgreSQL ngay lập tức. Chuyện gì đang xảy ra và cách sửa kiến trúc ĐẦU TIÊN nào là đúng?",
            "options": [
              "Run 1 reflects the true SSD speed while Run 2 is distorted by Node.js garbage collection; raising Node.js heap limits lets single-row fsync inserts hit 1,500/s on the exact same disk without batching.|||Lần 1 mới là tốc độ thật của ổ SSD còn Lần 2 bị méo do bộ dọn rác (GC) của Node.js; chỉ cần tăng giới hạn heap của Node.js là ghi bền lẻ từng dòng sẽ đạt 1.500 dòng/giây mà không cần gộp lô.",
              "230 inserts/s proves the SSD bandwidth is physically exhausted; you must shard immediately across 8 PostgreSQL servers and disable WAL durability globally to protect incoming IoT telemetry.|||Con số 230 dòng/giây chứng tỏ băng thông vật lý của ổ SSD đã cạn sạch; bắt buộc phải chia mảnh ngay sang 8 máy chủ PostgreSQL và tắt luôn tính bền WAL trên toàn hệ thống để cứu luồng cảm biến.",
              "Run 1 measured RAM (tmpfs), while Run 2 hit per-row fsync latency (~4.35 ms); batching ~100 events per transaction via a buffer/queue amortizes fsync and lifts throughput ~100x on one disk.|||Lần 1 đo nhầm RAM (tmpfs), còn Lần 2 đụng trần độ trễ fsync từng dòng lẻ (~4,35 ms); gộp lô ~100 sự kiện vào một giao dịch qua bộ đệm/hàng đợi chia đều chi phí fsync giúp tăng tốc ~100 lần trên một ổ.",
              "Single-row fsync is slow only because the table lacks three secondary B-tree indexes; adding composite indexes on sensor_id, room_id, and created_at will cut per-row fsync commit latency below 0.5 ms.|||Ghi bền từng dòng lẻ chậm chỉ vì bảng thiếu ba chỉ mục B-tree phụ; thêm chỉ mục ghép lên sensor_id, room_id và created_at sẽ kéo thời gian commit fsync từng dòng xuống dưới 0,5 ms."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: /tmp on Linux is often tmpfs (RAM), giving fake-fast benchmark numbers; on a real durable disk, calling fsync for every single row costs ~4.35 ms (~230 ops/s). Batching ~100 sensor rows into one transaction amortizes one fsync across 100 inserts (~96.7x faster in Lesson 1.1 Demo 1), easily absorbing 1,500 events/s on one node while trading only a small crash-retry window of uncommitted rows. The most tempting wrong option is B: the SSD bandwidth is nowhere near full (230 tiny rows/s is kilobytes/s) — per-row fsync latency is the bottleneck, not disk bandwidth, and sharding 8 databases prematurely wastes money and complexity.|||C đúng: thư mục /tmp trên Linux thường là tmpfs (nằm trên RAM) nên cho con số nhanh giả; khi chuyển sang đĩa bền thật, gọi fsync cho từng dòng lẻ tốn ~4,35 ms (~230 dòng/giây). Gộp lô ~100 bản ghi cảm biến vào một giao dịch giúp chia đều 1 lần xả đĩa cho 100 dòng (nhanh gấp ~96,7 lần ở Demo 1 Bài 1.1), dư sức gánh 1.500 sự kiện/giây trên một nút mà chỉ đánh đổi một cửa sổ ngắn bản ghi chưa ack nếu worker sập. Phương án dễ chọn nhầm nhất là B: băng thông SSD chưa hề cạn (230 dòng nhỏ/giây chỉ tốn vài chục KB/giây) — nút thắt là độ trễ fsync từng dòng, và vội chia mảnh sang 8 máy chủ CSDL gây lãng phí tiền và độ phức tạp khổng lồ."
          },
          {
            "question": "A junior engineer estimates 5-year PostgreSQL disk needs for an app that generates 40 GB of new raw logical data (sum of columns) in Year 1, with annual write volume growing +40%/year, with 3 B-tree indexes and frequent UPDATE/DELETE churn. They compute '40 GB x 5 = 200 GB', buy one 250 GB VPS disk (also holding Docker images and 2 full backups + WAL), and claim 'deleting 30% old rows frees disk space back to the OS immediately.' Which review note catches EVERY flaw accurately?|||Một kỹ sư mới ước lượng đĩa PostgreSQL 5 năm cho ứng dụng sinh mới 40 GB dữ liệu logic thuần (cộng các cột) trong Năm 1, với lượng ghi mới hằng năm tăng +40%/năm, bảng có 3 chỉ mục B-tree và thường xuyên UPDATE/DELETE. Bạn ấy tính '40 GB x 5 = 200 GB', mua một ổ VPS 250 GB (chứa chung cả ảnh Docker và 2 bản sao lưu đầy đủ + WAL), rồi khẳng định 'xoá bớt 30% dòng cũ là hệ điều hành nhận lại ngay dung lượng trống.' Nhận xét review nào bắt đúng TOÀN BỘ lỗ hổng?",
            "options": [
              "Compound +40%/yr is ~10.95x Year 1 (~438 GB logical), x3 physical bloat (~1.3 TB), plus backups & headroom; plain DELETE/VACUUM rarely shrinks PostgreSQL OS files (beyond trailing empty heap pages; use partitions/pg_repack, tier cold data to R2, isolate Docker).|||Tăng trưởng kép +40%/năm gấp ~10,95x Năm 1 (~438 GB logic), nhân x3 phình vật lý (~1,3 TB), cộng backup & biên trống; DELETE/VACUUM thường không thu nhỏ tệp trả đĩa về OS (ngoài trang trống cuối tệp heap; dùng phân vùng/pg_repack, đẩy dữ liệu lạnh sang R2, tách Docker).",
              "Compound growth adds 40% only once in Year 5 (~216 GB logical), and adding 3 B-tree indexes compresses table pages on disk; only keeping Docker build caches on the same VPS disk needs to be fixed before launch.|||Tăng trưởng kép chỉ cộng thêm 40% đúng một lần vào Năm 5 (~216 GB logic), còn thêm 3 chỉ mục B-tree giúp nén trang dữ liệu trên đĩa; duy nhất chỗ cần sửa trước khi ra mắt là tách cache build Docker khỏi ổ VPS.",
              "40 GB x 5 = 200 GB holds as long as you schedule VACUUM FULL every hour on the live production table during peak hours, because VACUUM FULL reclaims OS disk space online with zero table locks and zero temporary disk space.|||Phép tính 40 GB x 5 = 200 GB vẫn chuẩn miễn là bạn đặt lịch chạy VACUUM FULL hằng giờ trên bảng production giờ cao điểm, vì VACUUM FULL trả đĩa về OS trực tuyến mà không khoá bảng và không cần đĩa tạm.",
              "PostgreSQL automatically compresses full backups + WAL to ~1% of logical size and moves rows older than 90 days into Cloudflare R2 by default, so one 250 GB VPS disk safely covers all 5 years with wide safety headroom.|||PostgreSQL tự nén bản sao lưu + WAL xuống còn ~1% dữ liệu logic và tự đẩy mặc định các dòng quá 90 ngày sang Cloudflare R2, nên một ổ VPS 250 GB dư sức chạy an toàn trọn 5 năm kèm biên dự phòng rộng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: +40%/yr compounded over 5 years sums to 1 + 1.4 + 1.96 + 2.744 + 3.8416 = 10.95x Year 1 (~438 GB logical, not 5x = 200 GB); indexes, tuple headers, MVCC bloat, and WAL multiply physical size by ~2.5-3x (~1.3 TB before 2 full backups and 30% safety headroom). In PostgreSQL, plain DELETE/VACUUM marks space reusable internally and rarely shrinks OS files (beyond truncating completely empty trailing heap pages; use time partitions + DROP or pg_repack), cold data should tier to R2, and sharing the DB disk with Docker builds risks ENOSPC (as on cuongthai.com on 18/08/2026). The most tempting wrong option is C: VACUUM FULL takes an ACCESS EXCLUSIVE lock blocking reads/writes AND requires ~2x temporary disk space.|||A đúng: tăng trưởng kép +40%/năm qua 5 năm cho hệ số 1 + 1,4 + 1,96 + 2,744 + 3,8416 = 10,95x Năm 1 (~438 GB logic, không phải 5x = 200 GB); chỉ mục, tiêu đề dòng, bloat MVCC và WAL nhân dung lượng vật lý thêm ~2,5-3x (~1,3 TB chưa tính 2 bản backup và 30% khoảng trống an toàn). Ở PostgreSQL, DELETE/VACUUM thường chỉ đánh dấu trang dùng lại trong bảng và hiếm khi thu nhỏ tệp trả OS (ngoài việc cắt trả các trang trống hoàn toàn ở cuối tệp heap; cần DROP phân vùng cũ hoặc pg_repack), dữ liệu lạnh nên đẩy sang R2, và để chung cache build Docker dễ sập ENOSPC (như vụ 18/08/2026 trên cuongthai.com). Phương án dễ chọn nhầm nhất là C: VACUUM FULL khoá cứng bảng bằng ACCESS EXCLUSIVE chặn cả đọc/ghi và còn đòi ~2x dung lượng đĩa tạm."
          },
          {
            "question": "A Node.js + Prisma backend shares one PostgreSQL pool of C = 10 connections (pool_timeout = 5s) across 120 req/s total traffic: 90% (108 req/s) are fast GET /api/rooms (W = 5 ms), while 10% (12 req/s) are POST /api/bookings that open a DB transaction and wait on an external HTTP payment/map call inside it (W = 650 ms). Soon GET /api/rooms p99 spikes past 2,000 ms with Prisma P2024 timeouts even though Node.js and PostgreSQL CPU stay below 15%. Why, and what is the right fix?|||Một backend Node.js + Prisma dùng chung một pool PostgreSQL cỡ C = 10 kết nối (pool_timeout = 5s) cho tổng tải 120 req/s: 90% (108 req/s) là GET /api/rooms rất nhanh (W = 5 ms), còn 10% (12 req/s) là POST /api/bookings mở giao dịch DB rồi gọi HTTP sang cổng thanh toán/bản đồ ngay trong giao dịch (W = 650 ms). Chẳng mấy chốc p99 của GET /api/rooms vọt qua 2.000 ms kèm lỗi timeout Prisma P2024 dù CPU của cả Node.js lẫn PostgreSQL dưới 15%. Vì sao, và cách sửa đúng là gì?",
            "options": [
              "Raise connection_limit from 10 to 80 and scale out to 4 Express containers right away, because Little's Law guarantees throughput always scales linearly with pool size regardless of DB core count.|||Tăng ngay connection_limit từ 10 lên 80 và nhân rộng thành 4 container Express, vì Định luật Little đảm bảo thông lượng luôn tăng tuyến tính theo cỡ pool bất kể máy chủ CSDL có bao nhiêu nhân CPU.",
              "This is a network NIC saturation bug on GET /api/rooms; 12 slow requests/second mathematically cannot stall 108 fast requests/second while PostgreSQL CPU remains comfortably under 15%.|||Đây là lỗi bão hoà card mạng NIC ở GET /api/rooms; về mặt toán học 12 request chậm mỗi giây không thể làm nghẽn 108 request nhanh mỗi giây khi CPU PostgreSQL vẫn thoải mái dưới 15%.",
              "Rewrite POST /api/bookings to use synchronous blocking HTTP calls instead of async/await so Node.js finishes each booking request atomically before letting GET /api/rooms acquire a DB slot.|||Viết lại POST /api/bookings dùng gọi HTTP đồng bộ chặn luồng thay cho async/await để Node.js xử lý xong trọn từng lượt đặt chỗ trước khi cho GET /api/rooms mượn suất kết nối DB.",
              "By Little's Law, the 10% slow bookings hold L = 12 x 0.65 = 7.8 slots (total 8.34/10, past the 75-85% knee), starving fast reads; move HTTP outside the DB tx and set idle_in_transaction_session_timeout.|||Theo Định luật Little, 10% đặt chỗ chậm ôm L = 12 x 0,65 = 7,8 suất (tổng 8,34/10, vượt điểm gãy 75-85%) làm chết đói luồng đọc; hãy tách HTTP ra ngoài giao dịch DB và đặt idle_in_transaction_session_timeout."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Little's Law (L = lambda x W) gives L_slow = 12 x 0.65 = 7.80 connections plus L_fast = 108 x 0.005 = 0.54, totaling 8.34 out of 10 slots (83.4% utilization — deep in the hockey-stick queueing cliff). Even though CPU is idle (connections just sit waiting on external HTTP), the finite pool is starved and innocent GET /api/rooms requests hit P2024. Moving HTTP outside the transaction (commit PENDING fast, call HTTP with Idempotency-Key, then update/reconcile) drops W_slow from 650 ms to ~20 ms (L_slow = 0.24). The most tempting wrong option is A: raising pool size to 80 across 4 containers (320 connections) blows past PostgreSQL's default max_connections = 100 and worsens p99 via context-switching contention.|||D đúng: Định luật Little (L = lambda x W) cho L_chậm = 12 x 0,65 = 7,80 kết nối cộng L_nhanh = 108 x 0,005 = 0,54, tổng 8,34 trên 10 suất (83,4% tải — vượt điểm gãy khúc côn cầu). Dù CPU rảnh (kết nối chỉ nằm chờ HTTP ngoài), pool hữu hạn bị chết đói khiến GET /api/rooms vô tội dính P2024. Tách HTTP ra ngoài giao dịch (commit PENDING nhanh, gọi HTTP kèm Idempotency-Key, rồi cập nhật/đối soát) kéo W_chậm từ 650 ms xuống ~20 ms (L_chậm = 0,24). Phương án dễ chọn nhầm nhất là A: nâng pool lên 80 trên 4 container (320 kết nối) đập vỡ trần mặc định max_connections = 100 của PostgreSQL và làm p99 tệ hơn do tranh chấp nhân CPU."
          },
          {
            "question": "After adding a composite index and LIMIT 20 on GET /api/bookings/search (pool = 8) under 32 concurrent requests, throughput jumped to 4,542 req/s (avg pool wait wait_tb = 4.8 ms, avg DB time db_tb = 1.7 ms, avg serialize/compress ser_tb = 0.01 ms, event-loop lag el_p99 = 7.2 ms, p99 = 10.1 ms). A teammate then adds synchronous zlib.gzipSync(body, { level: 9 }) inside the Node.js handler for a 75 KB response block. Throughput collapses 5.5x to 828 req/s, db_tb = 8.4 ms, ser_tb = 1.15 ms, el_p99 rises to 10.7 ms, p99 hits 42 ms, AND wait_tb jumps from 4.8 ms to 25.6 ms even though the SQL query is untouched! Your teammate sees wait_tb = 25.6 ms and wants to double the DB pool. What is the real bottleneck and correct fix?|||Sau khi thêm chỉ mục ghép và LIMIT 20 cho GET /api/bookings/search (pool = 8) dưới 32 request đồng thời, thông lượng vọt lên 4.542 req/s (chờ pool TB wait_tb = 4,8 ms, bước DB TB db_tb = 1,7 ms, đóng gói/nén TB ser_tb = 0,01 ms, trễ event loop el_p99 = 7,2 ms, p99 = 10,1 ms). Đồng đội liền thêm lệnh nén đồng bộ zlib.gzipSync(body, { level: 9 }) ngay trong handler Node.js cho khối dữ liệu 75 KB. Thông lượng lập tức tụt 5,5 lần còn 828 req/s, db_tb = 8,4 ms, ser_tb = 1,15 ms, el_p99 tăng lên 10,7 ms, p99 lên 42 ms, VÀ wait_tb vọt từ 4,8 ms lên 25,6 ms dù câu SQL không hề đổi! Đồng đội thấy wait_tb = 25,6 ms liền đòi tăng gấp đôi cỡ pool DB. Đâu là nút thắt thật và cách sửa đúng?",
            "options": [
              "The composite index degraded under concurrency and caused PostgreSQL row deadlocks; double the DB pool from 8 to 16 and keep gzipSync level 9 so outbound response bandwidth stays tiny.|||Chỉ mục ghép bị suy giảm khi chạy đồng thời gây deadlock dòng trong PostgreSQL; hãy tăng gấp đôi pool DB từ 8 lên 16 và giữ nguyên gzipSync mức 9 để giữ băng thông phản hồi nhỏ nhất.",
              "It is a Node.js CPU/event-loop bottleneck disguised as pool wait: gzipSync blocks the JS thread, delaying pool.release() and timers; offload gzip to nginx/Cloudflare (or async level 4-6) instead.|||Đây là nút thắt CPU/event loop của Node.js đội lốt chờ pool: gzipSync chặn luồng JS làm trễ pool.release() và timer; đẩy nén sang nginx/Cloudflare (hoặc nén bất đồng bộ mức 4-6) thay vì tăng pool.",
              "It is a classic Disk I/O bottleneck triggered by LIMIT 20 writing temporary sort files while compressing; move the database to NVMe RAID and switch the benchmark to a closed virtual-user loop.|||Đây là nút thắt Disk I/O kinh điển do LIMIT 20 ghi tệp sắp xếp tạm lúc nén; hãy chuyển CSDL sang ổ NVMe RAID và đổi bài đo tải sang mô hình vòng kín cố định số người dùng ảo (VU).",
              "Because ser_tb is only 1.15 ms while wait_tb is 25.6 ms, compression cannot explain the slowdown; the bottleneck must be PostgreSQL WAL fsync latency, so add a read replica before changing Node.js.|||Vì ser_tb chỉ 1,15 ms trong khi wait_tb tới 25,6 ms nên bước nén không thể là thủ phạm; nút thắt chắc chắn là độ trễ fsync của WAL PostgreSQL nên cần gắn thêm bản sao đọc (read replica) trước."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: this is the exact V3 -> V4 pattern measured in Lesson 1.2 Demo 3. Even though ser_tb per request is 1.15 ms, running gzipSync level 9 synchronously freezes Node.js's single event-loop thread across 32 concurrent requests, delaying DB completion callbacks (pushing db_tb to 8.4 ms) and pool.release() — which inflates wait_tb to 25.6 ms and makes a Node.js CPU bottleneck masquerade as a DB pool bottleneck! Offloading compression to nginx/Cloudflare (or using async compression at level 4-6 / trimming the 75 KB payload) fixes the root cause. The most tempting wrong option is D: mechanically blaming whichever column has the largest ms (wait_tb = 25.6 ms) without cross-checking el_p99, ser_tb, and CPU usage leads to buying an unnecessary read replica.|||B đúng: đây chính là hiện tượng V3 -> V4 đo thật ở Demo 3 Bài 1.2. Dù ser_tb mỗi lượt chỉ 1,15 ms, chạy gzipSync mức 9 đồng bộ làm đơ luồng event loop duy nhất của Node.js giữa 32 request đồng thời, khiến callback hoàn tất DB (đẩy db_tb lên 8,4 ms) và lệnh pool.release() đều bị xếp hàng trễ — kéo wait_tb vọt lên 25,6 ms và khiến nút thắt CPU Node.js đội lốt lỗi pool DB! Đẩy nén sang nginx/Cloudflare (hoặc nén bất đồng bộ mức 4-6 / cắt gọn payload 75 KB) mới xử lý đúng gốc. Phương án dễ chọn nhầm nhất là D: nhìn máy móc cột nào lớn nhất (wait_tb = 25,6 ms) mà không đối chiếu el_p99, ser_tb và CPU sẽ dẫn tới mua oan read replica."
          },
          {
            "question": "A 4-person startup runs a study video + AI app at 100,000 MAU (~10 TB/month media/video egress). Engineer ops time costs the company $45/hour. They compare three monthly plans:\n- Plan 1 (Self-hosted VPS + R2 + routed AI): $2,050 infra + 36 hrs ops\n- Plan 2 (Cloud IaaS + direct S3 egress + single flagship LLM): $7,610 infra + 10 hrs ops\n- Plan 3 (Managed DB/Cache + R2 + routed AI): $3,220 infra + 6 hrs ops\n\nWhich architectural conclusion is accurate?|||Một startup 4 người vận hành ứng dụng học video + AI ở mức 100.000 MAU (~10 TB/tháng băng thông ra tài liệu/video). Giờ công kỹ sư vận hành tốn của công ty $45/giờ. Nhóm so sánh ba phương án theo tháng:\n- Phương án 1 (Tự vận hành VPS + R2 + định tuyến AI): $2.050 hạ tầng + 36 giờ vận hành\n- Phương án 2 (Cloud IaaS + egress S3 trực tiếp + 1 model LLM cao cấp): $7.610 hạ tầng + 10 giờ vận hành\n- Phương án 3 (Managed DB/Cache + R2 + định tuyến AI): $3.220 hạ tầng + 6 giờ vận hành\n\nKết luận kiến trúc nào là chính xác?",
            "options": [
              "Plan 2 explodes mainly from variable S3 egress + NAT + unrouted LLM; counting engineer ops ($45/h), Plan 3 wins TCO ($3,490 vs Plan 1's $3,670), whereas for a solo student ($0/h cash ops) Plan 1 stays cheaper.|||Phương án 2 nổ hoá đơn chủ yếu do biến đổi egress S3 + NAT + LLM không định tuyến; tính giờ công ($45/h), Phương án 3 thắng TCO ($3.490 vs $3.670 của PA 1), còn với sinh viên solo ($0/h tiền mặt) PA 1 vẫn rẻ hơn.",
              "Plan 1 always has the lowest Total Cost of Ownership at every team size because its raw server invoice ($2,050) is $1,170 cheaper than Plan 3 ($3,220), and engineer ops hours are a sunk cost that never affects TCO.|||Phương án 1 luôn có Tổng chi phí sở hữu (TCO) thấp nhất ở mọi quy mô đội vì hoá đơn máy chủ trần ($2.050) rẻ hơn $1.170 so với Phương án 3 ($3.220), còn giờ công kỹ sư là chi phí chìm không bao giờ tính vào TCO.",
              "Plan 2 is expensive only because Cloud IaaS virtual machines cost 4x more per vCPU than VPS; keeping S3 direct egress and buying a 1-year Reserved Instance for the VMs immediately makes Plan 2 cheaper than Plan 3.|||Phương án 2 đắt chỉ vì máy ảo Cloud IaaS đắt gấp 4 lần VPS theo vCPU; giữ nguyên egress S3 trực tiếp rồi mua gói Reserved Instance 1 năm cho máy ảo sẽ lập tức giúp Phương án 2 rẻ hơn Phương án 3.",
              "Putting AWS CloudFront in front of Plan 2's S3 bucket eliminates 100% of viewer bandwidth fees to $0/month, making Plan 2 identical in egress cost to Cloudflare R2 without changing storage providers.|||Chỉ cần đặt AWS CloudFront phía trước bucket S3 của Phương án 2 là xoá sạch 100% phí băng thông người xem về $0/tháng, khiến chi phí egress của Phương án 2 bằng hệt Cloudflare R2 mà không cần đổi kho lưu trữ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Plan 1 TCO = $2,050 + (36 x $45) = $3,670; Plan 2 TCO = $7,610 + (10 x $45) = $8,060 (blown up by variable S3 egress, NAT/Cross-AZ, and unrouted flagship LLM); Plan 3 TCO = $3,220 + (6 x $45) = $3,490 — winning TCO by $180/mo while freeing 30 engineer hours/month! Yet for a solo student/indie maker paying $0/hr out of pocket (like cuongthai.com), Plan 1's $2,050 cash bill wins over $3,220. The most tempting wrong option is D: S3 -> CloudFront origin transfer is $0, but CloudFront STILL charges tiered viewer bandwidth (after the first 1 TB free) on both cache hits and misses delivered to users (unlike R2's $0 egress).|||A đúng: TCO Phương án 1 = $2.050 + (36 x $45) = $3.670; Phương án 2 = $7.610 + (10 x $45) = $8.060 (bị đội mạnh bởi egress S3, NAT/Cross-AZ và 1 LLM cao cấp không định tuyến); Phương án 3 = $3.220 + (6 x $45) = $3.490 — thắng TCO $180/tháng lại giải phóng 30 giờ kỹ sư/tháng! Ngược lại, với sinh viên làm solo tốn $0/h tiền mặt (như cuongthai.com), hoá đơn tiền mặt $2.050 của PA 1 vẫn thắng $3.220. Phương án dễ chọn nhầm nhất là D: chiều S3 -> CloudFront miễn phí, nhưng CloudFront VẪN thu phí băng thông người xem theo bậc thang sau 1 TB miễn phí đầu trên cả lượt trúng cache (hit) lẫn trượt cache (miss) (khác hẳn $0 egress của R2)."
          },
          {
            "question": "Your team builds a 6-turn AI study agent. On paper, Model Y ($0.60/$2.40 per 1M tokens) looks 40% cheaper than Model X ($1.00/$4.00), so a teammate wants to ship Model Y based on one playground prompt, use a 2-turn sliding window (dropping Turn 1 on every new turn) to maximize prompt caching, leave the morning AI digest cron enabled by default, and keep a SQLite write lock open during the 4-second LLM HTTP call to check the daily budget. Which review feedback fixes ALL FOUR mistakes?|||Nhóm bạn làm trợ lý AI 6 vòng gọi tool. Trên bảng giá lẻ, Model Y ($0,60/$2,40 mỗi 1M token) rẻ hơn 40% so với Model X ($1,00/$4,00), nên đồng đội muốn chốt luôn Model Y từ 1 lượt thử trên playground, dùng cửa sổ trượt 2 vòng (cắt bỏ vòng 1 ở mỗi bước mới) để tối đa prompt caching, bật mặc định cron bản tin AI sáng, và giữ khoá ghi SQLite xuyên suốt 4 giây chờ HTTP LLM để kiểm ngân sách ngày. Phản hồi review nào sửa đúng CẢ BỐN sai lầm?",
            "options": [
              "Playground single-turn pricing reliably predicts 6-turn agent costs, and a 2-turn sliding window maximizes KV prompt-cache hits; passing max_tokens in the request JSON is guaranteed by every provider to cap bills safely.|||Bảng giá 1 lượt trên playground luôn suy ra chuẩn chi phí vòng lặp 6 bước, còn cửa sổ trượt 2 vòng tối đa tỷ lệ trúng KV prompt cache; chỉ cần gửi max_tokens trong JSON là mọi nhà cung cấp sẽ khoá hoá đơn an toàn.",
              "Keep the SQLite BEGIN IMMEDIATE write lock held across the 4-second LLM call so concurrent users never cross the daily cap, leave the morning cron ON by default so reports stay fresh, and ship Model Y without multi-turn tests.|||Giữ khoá BEGIN IMMEDIATE của SQLite suốt 4 giây gọi LLM để người dùng đồng thời không vượt trần ngày, để cron sáng mặc định BẬT cho dữ liệu luôn mới, và chốt Model Y ngay mà không cần đo usage nhiều vòng.",
              "Store full LLM responses in Redis with a 24-hour TTL to replace exact-prefix KV prompt caching, remove the per-user daily token cap so active students are never throttled, and monitor spend solely from the monthly cloud bill.|||Lưu nguyên câu trả lời LLM vào Redis với TTL 24 giờ để thay KV prompt caching tiền tố, bỏ trần token/người/ngày để không ngắt sinh viên chăm học, và chỉ theo dõi chi phí qua hoá đơn cloud cuối tháng.",
              "Measure real 6-turn usage (wrapper/reasoning tokens or ignored max_tokens can make Model Y costlier); use periodic compaction + routing to keep prefix KV-cache; default bg AI OFF; and run 2-phase reserve/settle outside HTTP with 4-layer caps.|||Đo usage thật 6 vòng (token bọc ẩn/reasoning hoặc phớt lờ max_tokens có thể làm Model Y đắt hơn); nén định kỳ + định tuyến để giữ KV-cache tiền tố; tắt mặc định AI nền; và giữ chỗ/quyết toán 2 pha ngoài HTTP kèm chốt 4 lớp."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 1.3 Demo 2 & Demo 3 (and cuongthai.com's real gateway measurements) showed (1) a 40%-cheaper-on-paper model can cost 1.36x-2.10x MORE in tool loops if the gateway wraps 8k hidden tokens/turn or the model ignores max_tokens (plus hidden reasoning_tokens billed as output); (2) a sliding window mutates the prompt beginning every turn and breaks exact-prefix KV prompt caching, whereas periodic compaction (e.g., every 3 turns) preserves cached prefixes; (3) background AI cron must default OFF with 4-layer caps (bg default off, per-user token cap, soft daily USD cap cutting bg jobs, hard daily USD cap stopping all AI); and (4) never hold a DB write lock across a 4s HTTP call — use 2-phase reserve (<1 ms) -> COMMIT -> HTTP -> settle (<1 ms). The most tempting wrong option is A: a sliding window destroys prefix KV-cache hits, and cuongthai.com tested a real model that ignored max_tokens completely.|||D đúng: Demo 2 & Demo 3 Bài 1.3 (cùng đo thật từ cổng AI cuongthai.com) chỉ ra (1) model giá lẻ rẻ hơn 40% vẫn có thể đắt hơn 1,36x-2,10x trong vòng lặp tool nếu cổng bọc 8k token ẩn/vòng hoặc model phớt lờ max_tokens (cộng thêm reasoning_tokens ẩn tính như output); (2) cửa sổ trượt đổi phần đầu prompt mỗi vòng nên phá vỡ KV-cache khớp tiền tố chính xác, còn nén định kỳ (vd mỗi 3 vòng) giữ được phần tiền tố cache; (3) cron AI nền phải mặc định TẮT kèm chốt 4 lớp (tắt mặc định, trần token/người/ngày, mức mềm cắt việc nền, mức cứng cắt tất cả); và (4) không bao giờ giữ khoá ghi DB suốt 4 giây gọi HTTP — phải tách giữ chỗ (<1 ms) -> COMMIT -> gọi HTTP -> quyết toán (<1 ms). Phương án dễ chọn nhầm nhất là A: cửa sổ trượt làm trượt KV-cache tiền tố, và cuongthai.com từng gặp model thật phớt lờ hoàn toàn max_tokens."
          },
          {
            "question": "A designer promises 99.9% monthly availability (43.2 min downtime/30 days) for POST /api/bookings running on ONE 6 GB VPS (99.95% host), with TWO Express Docker containers (99.90% independent process uptime each) on that same VPS, ONE PostgreSQL container on that same VPS (99.95%), manual SSH deploys (99.95% shared bad-deploy risk), plus synchronous calls to an Email API (99.80%) and an AI Hint API (99.50%). They write 'Express = 1 - (1 - 0.999)^2 = 99.9999%, average of the 6 figures = 99.86% ~ 99.9%.' What is wrong, and what is the cheapest FIRST step with the biggest reliability gain?|||Một kỹ sư hứa độ sẵn sàng 99,9%/tháng (43,2 phút chết/30 ngày) cho POST /api/bookings chạy trên MỘT VPS 6 GB (máy chủ 99,95%), gồm HAI container Express (mỗi tiến trình sống độc lập 99,90%) trên đúng VPS đó, MỘT container PostgreSQL trên đúng VPS đó (99,95%), deploy tay bằng SSH (rủi ro deploy lỗi chung 99,95%), cộng gọi đồng bộ sang API Email (99,80%) và API Gợi ý AI (99,50%). Bạn ấy viết 'Express = 1 - (1 - 0,999)^2 = 99,9999%, trung bình 6 con số = 99,86% ~ 99,9%.' Sai ở đâu và bước ĐẦU TIÊN rẻ nhất mang lại mức tăng độ tin cậy lớn nhất là gì?",
            "options": [
              "Add a third Express container on that same 6 GB VPS and raise the Email API timeout from 3s to 30s so fewer requests fail, pushing end-to-end availability cleanly above 99.95% without rewriting the booking flow.|||Thêm container Express thứ ba trên đúng VPS 6 GB đó và nâng timeout gọi API Email từ 3 giây lên 30 giây để giảm lỗi đặt chỗ, đẩy độ sẵn sàng đầu-cuối vượt gọn 99,95% mà không phải sửa luồng đặt phòng.",
              "Serial links multiply (~99.15%, ~366 min/mo), never average, and 2 containers on 1 VPS share fate (same disk/DB/deploy); FIRST ($0 hardware) cut soft sync deps (Email -> queue, AI -> Fail-Open), then budget Multi-AZ if 99.9% is still required.|||Chuỗi nối tiếp phải NHÂN (~99,15%, ~366 phút/tháng), không cộng trung bình, và 2 container trên 1 VPS dính Shared Fate (chung đĩa/DB/deploy); ĐẦU TIÊN ($0 tiền máy) cắt phụ thuộc mềm (Email -> queue, AI -> Fail-Open), rồi mới tính Multi-AZ nếu vẫn cần 99,9%.",
              "Averaging component availability is standard Google SRE practice, and running 2 containers on 1 VPS removes Shared Fate completely; only upgrading to 99.99% (43.2 min/30 days) requires moving the Email call off the hot path.|||Lấy trung bình cộng độ sẵn sàng là chuẩn của Google SRE, và chạy 2 container trên 1 VPS xoá sạch Shared Fate; chỉ khi nâng lên 99,99% (43,2 phút/30 ngày) mới cần tách lời gọi Email khỏi đường nóng.",
              "Keeping synchronous Email and AI calls is safer for data durability; simply upgrading the single VPS from 6 GB to 16 GB RAM and adding a local Redis cache lifts the serial chain from 99.15% to 99.99% without changing code.|||Giữ gọi Email và AI đồng bộ an toàn hơn cho độ bền dữ liệu; chỉ cần nâng VPS đơn từ 6 GB lên 16 GB RAM kèm gắn thêm Redis cục bộ là đẩy chuỗi nối tiếp từ 99,15% lên 99,99% mà không cần sửa code."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: serial dependencies multiply downward below the weakest link (0.9995^3 x (1 - 0.001^2) x 0.9980 x 0.9950 = 99.15%, ~366 min downtime/30 days — over 8x worse than 99.9%!). Putting 2 Express containers on 1 VPS does NOT give 1 - (1 - A)^2 overall because they suffer Shared Fate (one full disk, one bad Dockerfile deploy like cuongthai.com's 7-min 502 outage on 18/08/2026, or one DB restart kills both at once). Cutting soft sync dependencies (Email -> async queue, AI -> Tier 2 Fail-Open fallback) costs $0 in hardware and removes 99.80% and 99.50% from the critical path immediately; only after that do you add Multi-AZ + canary deploy if 99.9% is contractually required. The most tempting wrong option is A: adding a 3rd container on the same VPS still shares fate, and raising the Email timeout to 30s worsens pool starvation via Little's Law!|||B đúng: phụ thuộc nối tiếp luôn nhân xác suất tụt xuống thấp hơn mắt xích yếu nhất (0,9995^3 x (1 - 0,001^2) x 0,9980 x 0,9950 = 99,15%, ~366 phút chết/30 ngày — tệ hơn gấp 8 lần so với 99,9%!). Bật 2 container Express trên 1 VPS KHÔNG cho tổng thể 1 - (1 - A)^2 vì chúng dính Shared Fate (chung đĩa đầy, chung một bản deploy nhầm Dockerfile như vụ chết 502 kéo dài 7 phút ngày 18/08/2026 trên cuongthai.com, hoặc 1 lần restart DB hạ cả hai cùng giây). Cắt phụ thuộc đồng bộ mềm (Email -> hàng đợi bất đồng bộ, AI -> Tier 2 Fail-Open) tốn $0 tiền máy mà xoá ngay 99,80% và 99,50% khỏi đường nóng; xong bước đó mới tính Multi-AZ + canary nếu hợp đồng vẫn đòi 99,9%. Phương án dễ chọn nhầm nhất là A: thêm container thứ 3 trên cùng 1 VPS vẫn dính Shared Fate, còn nâng timeout Email lên 30 giây còn làm chết đói pool nặng hơn theo Định luật Little!"
          },
          {
            "question": "During a Lab 1-style chaos drill on DormShuttle/LabFlow, four failures collide: (1) AI Gateway 1 returns HTTP 401 (expired key); (2) a downstream service returns 503 while Frontend, Gateway, and Backend each retry 2x (no Retry Budget); (3) a teammate proposes tripping the Circuit Breaker (CB) on HTTP 400 too and wiring the Kubernetes/orchestrator /health liveness probe to PostgreSQL SELECT 1; (4) Tier 0 booking 502s exhaust 100% of the monthly error budget. Which combined design handles ALL FOUR safely?|||Trong buổi diễn tập sự cố kiểu Lab 1 trên DormShuttle/LabFlow, bốn lỗi ập tới cùng lúc: (1) Cổng AI 1 trả HTTP 401 (hết hạn khoá); (2) một dịch vụ hạ lưu trả 503 trong khi Frontend, Gateway và Backend mỗi tầng đều retry 2 lần (không có Retry Budget); (3) đồng đội đề xuất cho Cầu dao ngắt mạch (Circuit Breaker — CB) mở luôn khi gặp HTTP 400 và gắn lệnh SELECT 1 PostgreSQL vào /health (liveness probe) của bộ điều phối container (như Kubernetes/ECS); (4) lỗi 502 ở luồng đặt chỗ Tier 0 đốt sạch 100% ngân sách lỗi tháng. Phương án tổng hợp nào xử lý an toàn CẢ BỐN tình huống?",
            "options": [
              "Raise retries to 4x at every hop so 503s recover faster, trip the Circuit Breaker on HTTP 400 to block bad clients, restart containers via /health whenever PostgreSQL lags, and keep shipping new features to offset the bad week.|||Tăng retry lên 4 lần ở mọi tầng để 503 hồi phục nhanh hơn, mở Cầu dao khi gặp HTTP 400 nhằm chặn client xấu, restart container qua /health mỗi khi PostgreSQL chậm, và vẫn ship tính năng mới để gỡ lại tuần xấu.",
              "Switch Auth and Booking to Fail-Open so users never see 502 errors, remove Bulkhead caps so AI and Booking share one large queue, keep DB checks on /health, and alert using a single 1-hour burn-rate window only.|||Chuyển Xác thực và Đặt chỗ sang Fail-Open để khách không thấy 502, gỡ trần Bulkhead để AI và Đặt chỗ chung một hàng đợi lớn, giữ kiểm DB ở /health, và chỉ cảnh báo bằng một cửa sổ burn rate 1 giờ duy nhất.",
              "Open AI CB on 401 (cooldown + single HALF_OPEN probe + failover), never trip CB on client 400; retry at ONE hop with <=10% Retry Budget + Full Jitter (stopping 27x storm); bulkhead Tier 0 vs Tier 2, check DB on /ready not /health, and trigger FEATURE_FREEZE + tier2_kill_switch at 0% budget.|||Mở CB AI khi 401 (nghỉ + 1 lượt dò HALF_OPEN + failover), không mở CB vì 400 client; chỉ retry 1 tầng kèm Retry Budget <=10% + Full Jitter (chặn bão 27x); tách Bulkhead Tier 0 vs Tier 2, kiểm DB ở /ready chứ không /health, và bật FEATURE_FREEZE + tier2_kill_switch khi cạn ngân sách.",
              "Turn off Circuit Breakers and Bulkheads during incidents so traffic flows freely, replace Full Jitter with fixed 1-second retries so clients reconnect in sync, wire /health to PostgreSQL, and treat 0% error budget as an info log only.|||Tắt hết Cầu dao và Bulkhead lúc sự cố để lưu lượng chảy tự do, thay Full Jitter bằng retry cố định đúng 1 giây cho client nối lại đồng loạt, gắn /health vào PostgreSQL, và chỉ ghi log tham khảo khi cạn ngân sách lỗi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Like cuongthai.com's AI gateway, 401/403 auth failure opens the Circuit Breaker (e.g., 10-min cooldown + single HALF_OPEN probe) and fails over to Gateway 2 / static fallback, while NEVER tripping CB on client HTTP 400 (which enables Circuit-Breaker Poisoning / Self-DoS); (2) 3 hops x 2 retries amplifies traffic (1+2)^3 = 27x — retry at ONE hop only with Retry Budget <=10% + Full Jitter; (3) Bulkheads protect Tier 0 Booking from Tier 2 AI, and DB checks belong on /ready (readiness) rather than /health (liveness) so a brief DB blip does not trigger container restart storms; (4) exhausting 100% of the error budget activates FEATURE_FREEZE + tier2_kill_switch per the Error Budget Policy. The most tempting wrong option is B: Auth and Booking must be Fail-Closed (otherwise security/double-booking breaks), removing Bulkheads lets AI starve Booking, and a single 1-hour burn-rate window keeps paging for 55 minutes after a 5-minute incident heals (always pair long + short windows with AND).|||C đúng: (1) Như cổng AI của cuongthai.com, lỗi xác thực 401/403 mở Cầu dao (vd nghỉ 10 phút + đúng 1 lượt dò HALF_OPEN) và failover sang cổng 2 / fallback tĩnh, đồng thời TUYỆT ĐỐI không mở CB vì lỗi HTTP 400 từ client (tránh bị đầu độc cầu dao Self-DoS); (2) 3 tầng mỗi tầng retry 2 lần khuếch đại lưu lượng (1+2)^3 = 27x — chỉ retry ở MỘT tầng kèm Retry Budget <=10% + Full Jitter; (3) Vách ngăn Bulkhead bảo vệ Đặt chỗ Tier 0 khỏi AI Tier 2, và kiểm tra DB phải nằm ở /ready (readiness) chứ không ở /health (liveness) để cú giật DB không gây bão khởi động lại container; (4) cạn 100% ngân sách lỗi kích hoạt FEATURE_FREEZE + tier2_kill_switch theo Error Budget Policy. Phương án dễ chọn nhầm nhất là B: Xác thực và Đặt chỗ bắt buộc phải Fail-Closed (nếu không sẽ vỡ bảo mật/đặt trùng), gỡ Bulkhead để AI làm chết đói Đặt chỗ, còn cảnh báo 1 cửa sổ 1 giờ sẽ báo động dư 55 phút sau sự cố 5 phút (phải ghép cửa sổ dài + ngắn bằng AND)."
          }
        ]
      },
    },
  ],
};
