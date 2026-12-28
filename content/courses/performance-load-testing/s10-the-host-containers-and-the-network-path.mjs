/**
 * performance-load-testing — Chapter 10 — The host, containers and the network path / Chương 10 — Máy chủ, container và đường mạng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — The host, containers and the network path|||Chương 10 — Máy chủ, container và đường mạng",
  description: "Khi code và truy vấn đã ổn mà vẫn chậm: nhìn xuống tầng dưới.",
  lessons: [
    {
      title: "10.1 — Linux performance in 60 seconds: uptime, vmstat, iostat, pidstat, sar|||10.1 — Hiệu năng Linux trong 60 giây: uptime, vmstat, iostat, pidstat, sar",
      slug: "perf-10-1-60-giay",
      type: "LESSON",
      isFreePreview: true,
      description: "Áp dụng bộ kiểm tra 10 lệnh trong 60 giây của Brendan Gregg ngay khi đang chạy load test để đọc đúng load average (R+D) trên Linux, tách nghẽn CPU khỏi iowait/đĩa chậm (đo thật bằng Node.js và PostgreSQL 14 WAL fsync) và bắt hàng xóm ồn ào bằng tư duy pidstat.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 &middot; Lesson 10.1 &middot; The host, containers and the network path</span>
<h2>Sixty seconds on the Linux host tells you whether slow APIs are burning CPU, waiting on disk, thrashing RAM, or fighting a noisy neighbor</h2>
<p class="lead">Suppose your Node.js flame graph (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) shows no hot function, <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>) shows clean indexed queries, and your Redis hit ratio (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>) is healthy &mdash; yet your load test still blows past its <code>p95</code> SLO. It is time to look <strong>one layer down, at the operating system host</strong>. In this lesson, you will apply Brendan Gregg&#39;s 10-command, 60-second Linux checklist <em>live while a load test is running</em>, decode what Linux <strong>load average</strong> really counts, separate genuine <strong>disk I/O wait</strong> from CPU saturation with real measurements on Node.js and PostgreSQL 14, and catch a <strong>noisy neighbor</strong> process stealing CPU from your API.</p>

<h3>1. Why a 60-second host checklist belongs next to every load test</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux &amp; Bash 5.2 &mdash; Looking at a running system: top, load average and memory</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Linux &amp; Bash 12.3 &mdash; Cookbook: it is slow</a> (Chapter 12 server diagnostics), and <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Performance with the USE method</a>: you already know the basic Linux monitoring commands and the USE framework on a standalone machine. Here we do <strong>not</strong> repeat basic shell usage &mdash; we focus on <strong>running the 60-second checklist live during a load test</strong>, interpreting the subtle Linux traps (uninterruptible <code>D</code>-state load average, misleading <code>%iowait</code> and NVMe <code>%util</code>, first-line boot averages), and pairing each host signal with real before/after API and database numbers.</p></div>

<p><strong>Haven&#39;t taken Linux &amp; Bash yet?</strong> When a server slows down under load, randomly opening <code>top</code>, staring at one number, and guessing &quot;maybe we need more RAM&quot; wastes hours. A structured host check inspects the four core hardware resources &mdash; <strong>CPU</strong>, <strong>memory (RAM)</strong>, <strong>disk I/O</strong>, and <strong>network</strong> &mdash; using the <strong>USE method</strong> (<em>Utilization, Saturation, Errors</em>) you saw in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>.</p>

<p>Think of an <strong>emergency room triage nurse</strong>. Before ordering an expensive MRI scan (which is what <code>perf</code> or a full eBPF trace in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a> is), the nurse checks four vital signs in 60 seconds: pulse, blood pressure, oxygen, and temperature. Those four numbers do not cure the patient by themselves, but they immediately rule out three wrong departments and send you straight to the right specialist.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0&ndash;10s</span><span class="lz-t">Trend &amp; Kernel Errors</span><span class="lz-d">Run <code>uptime</code> (is load rising or falling?) and <code>dmesg | tail</code> (did OOM killer, disk errors, or TCP drops fire?).</span></div>
<div class="lz-step"><span class="lz-k">10&ndash;25s</span><span class="lz-t">CPU &amp; Per-Process</span><span class="lz-d">Run <code>vmstat 1</code>, <code>mpstat -P ALL 1</code>, and <code>pidstat 1</code> to separate user CPU, kernel sys time, single-core bottlenecks, and noisy neighbors.</span></div>
<div class="lz-step"><span class="lz-k">25&ndash;45s</span><span class="lz-t">Disk I/O &amp; Memory</span><span class="lz-d">Run <code>iostat -xz 1</code> and <code>free -m</code> to spot high disk <code>await</code>/queue depth, page cache starvation, or active swapping (<code>si</code>/<code>so</code>).</span></div>
<div class="lz-step"><span class="lz-k">45&ndash;60s</span><span class="lz-t">Network &amp; Live Overview</span><span class="lz-d">Run <code>sar -n DEV 1</code>, <code>sar -n TCP,ETCP 1</code>, and <code>top</code> to catch saturated NICs, TCP retransmits, and confirm the full picture.</span></div>
</div>

<h3>2. Brendan Gregg&#39;s 10 commands in 60 seconds &mdash; mapped to what to read under load</h3>

<p>Performance engineer <strong>Brendan Gregg</strong> (creator of the USE method and flame graphs) popularized a 10-command sequence designed to give you a complete first-pass diagnosis of any Linux server in roughly 60 seconds. Below is the exact Linux command sequence you run in a second SSH terminal while your k6 or <code>ab</code> load test is actively hitting staging (requires the <code>sysstat</code> package on Ubuntu/Debian for <code>mpstat</code>, <code>pidstat</code>, <code>iostat</code>, and <code>sar</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Brendan Gregg&#39;s 10 commands (run on a Linux VPS/staging host during a live load test)</span>
<span class="tok-comment"># Note: not executed on this macOS authoring host (requires Linux + sysstat); equivalent live metrics run in Demos 1-3 below.</span>

<span class="tok-comment"># 1. Load trend (1m / 5m / 15m) vs CPU core count (nproc)</span>
uptime &amp;&amp; nproc

<span class="tok-comment"># 2. Recent kernel errors: OOM killer, disk I/O timeouts, conntrack/TCP drops</span>
dmesg -T | tail -n 20

<span class="tok-comment"># 3. System-wide CPU queue (r), blocked I/O (b), swap (si/so), context switches (cs), us/sy/id/wa/st</span>
vmstat 1 5

<span class="tok-comment"># 4. Per-CPU core breakdown: catches single-threaded bottlenecks (e.g. 1 core at 100% on Node.js)</span>
mpstat -P ALL 1 3

<span class="tok-comment"># 5. Per-process CPU &amp; voluntary/involuntary switches: catches noisy neighbors</span>
pidstat -u -w 1 3

<span class="tok-comment"># 6. Extended disk stats: r/s, w/s, rkB/s, wkB/s, await (ms), aqu-sz (queue), %util</span>
iostat -xz 1 3

<span class="tok-comment"># 7. Memory overview: look at &#39;available&#39; and &#39;buff/cache&#39;, NOT &#39;free&#39;</span>
free -m

<span class="tok-comment"># 8. Network interface throughput &amp; saturation (rxkB/s, txkB/s, %ifutil)</span>
sar -n DEV 1 3

<span class="tok-comment"># 9. TCP health: active/passive connections, outgoing segments (oseg/s), and retrans/s (retransmits = congestion/packet loss)</span>
sar -n TCP,ETCP 1 3

<span class="tok-comment"># 10. Live process overview: confirms top CPU/RAM consumers and short-lived process churn</span>
top -b -n 2 -d 1 | head -n 35</code></pre>

<p>You do not need to memorize every column of all 10 commands. You only need to know <strong>which two or three columns matter for USE</strong> (Utilization, Saturation, Errors) and what red flag sends you to the next investigation step:</p>

<table>
<thead>
<tr><th>#</th><th>Command</th><th>Columns to read first</th><th>Red flag during a load test</th><th>Next step / Lesson</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><code>uptime</code></td><td>3 load averages (1m, 5m, 15m)</td><td><code>1m &gt; 5m &gt; 15m</code> (worsening) and <code>1m &gt; nproc</code></td><td>Check #3 (<code>r</code> vs <code>b</code>) to separate CPU vs disk</td></tr>
<tr><td>2</td><td><code>dmesg -T | tail</code></td><td>OOM, ext4/nvme, nf_conntrack</td><td><code>Out of memory: Killed process</code> or TCP table full</td><td>Container/RAM limits (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>)</td></tr>
<tr><td>3</td><td><code>vmstat 1</code></td><td><code>r</code>, <code>b</code>, <code>si</code>/<code>so</code>, <code>us</code>, <code>sy</code>, <code>wa</code>, <code>st</code></td><td><code>r &gt; nproc</code> (CPU queue); <code>b &gt; 0</code> + <code>wa</code> high (disk); <code>si/so &gt; 0</code> (swap); <code>st &gt; 5%</code> (noisy cloud VM host)</td><td>Jump directly to #4/#5 (CPU), #6 (disk), or #7 (RAM)</td></tr>
<tr><td>4</td><td><code>mpstat -P ALL 1</code></td><td><code>%usr</code>, <code>%sys</code>, <code>%iowait</code>, <code>%soft</code> per core</td><td>One core pinned at ~100% while 7 other cores sit idle</td><td>Single-thread bottleneck (Node.js event loop, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) or single-queue NIC IRQ</td></tr>
<tr><td>5</td><td><code>pidstat -u -w 1</code> (add <code>-d</code> for per-PID disk I/O)</td><td><code>%usr</code>, <code>%system</code>, <code>%wait</code>, <code>cswch/s</code>, <code>nvcswch/s</code></td><td>Another PID (cron, build, backup) eating CPU/disk next to your API</td><td>Isolate or offload batch job (Demo 3 below)</td></tr>
<tr><td>6</td><td><code>iostat -xz 1</code></td><td><code>r/s</code>, <code>w/s</code>, <code>await</code>, <code>aqu-sz</code>, <code>%util</code></td><td><code>await</code> climbing (e.g. &gt;10&ndash;20 ms on SSD) + <code>aqu-sz &gt; 1</code></td><td>Run <code>pidstat -d 1</code> to find which PID is writing; batch writes, check PostgreSQL WAL/checkpoints (Demo 2)</td></tr>
<tr><td>7</td><td><code>free -m</code></td><td><code>available</code>, <code>buff/cache</code>, <code>Swap used</code></td><td><code>available</code> near 0 MB; page cache shrunk so DB hits physical disk</td><td>Check memory leak (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>) or container limit (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>)</td></tr>
<tr><td>8</td><td><code>sar -n DEV 1</code></td><td><code>rxkB/s</code>, <code>txkB/s</code>, <code>rxpck/s</code>, <code>txpck/s</code></td><td>Throughput hitting VPS/NIC cap (e.g. 125 MB/s on 1 Gbps link)</td><td>Enable compression, CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>), or tune proxy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>)</td></tr>
<tr><td>9</td><td><code>sar -n TCP,ETCP 1</code></td><td><code>active/s</code>, <code>passive/s</code>, <code>oseg/s</code>, <code>retrans/s</code></td><td>Ratio <code>retrans/s</code> / <code>oseg/s</code> (retransmitted vs outgoing segments per second) exceeding 1&ndash;2%, or huge <code>active/s</code> (no keep-alive)</td><td>Check nginx upstream keep-alive &amp; timeouts (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>)</td></tr>
<tr><td>10</td><td><code>top</code></td><td><code>%CPU</code>, <code>RES</code>, <code>S</code> (state <code>R</code>/<code>D</code>), <code>TIME+</code></td><td>Many processes stuck in <code>D</code> state, or PIDs changing fast (crash-loop)</td><td>Correlate with <code>dmesg</code> and app logs</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Reading the very first line of <code>vmstat 1</code>, <code>iostat -xz 1</code>, or <code>mpstat 1</code>.</strong> On Linux, the first output row of these tools is <strong>NOT</strong> the last 1 second &mdash; it is the <strong>cumulative average since the server booted</strong> (potentially weeks ago!). If your staging VPS has been idle for 10 days and you start a 30-second load test, row 1 of <code>vmstat 1</code> will happily print <code>us=1%, wa=0%, id=99%</code> even while your server is melting right now. Always ignore row 1 and read from row 2 onward.</p></div>

<h3>3. What Linux load average REALLY means (and why <code>R + D</code> fools almost everyone)</h3>

<p>Here is the single biggest surprise when developers move from desktop mental models to Linux production servers. On many classic Unix systems, <strong>load average</strong> only counts tasks that want CPU time (runnable queue). On <strong>Linux</strong>, the kernel intentionally counts <strong>TWO</strong> kinds of tasks in load average:</p>

<ul>
  <li><strong><code>TASK_RUNNING</code> (state <code>R</code> in <code>top</code>, column <code>r</code> in <code>vmstat</code>):</strong> threads actively executing on a CPU core OR waiting in the run queue for a free core.</li>
  <li><strong><code>TASK_UNINTERRUPTIBLE</code> (state <code>D</code> in <code>top</code>, column <code>b</code> in <code>vmstat</code>):</strong> threads sleeping inside the kernel in an uninterruptible wait &mdash; almost always waiting for <strong>disk I/O</strong> (<code>fsync</code>, page read, WAL flush) or network filesystems (NFS).</li>
</ul>

<p>Picture our <strong>pho shop</strong> with <strong>4 cooking stoves</strong> (4 CPU cores). Load average is the average number of customers waiting for their bowl. If you see <code>load average: 12.0</code>, there are 12 orders in progress for 4 stoves &mdash; three times capacity. <em>Why?</em> Either (a) all 4 stoves are roaring at 100% flame and 8 orders are queued behind them (<strong>CPU saturation</strong>: <code>r = 12, b = 0, us = 95%</code>), OR (b) the stoves are barely lit (<code>us = 6%</code>) because all 12 cooks are standing at the back door waiting for the slow delivery van to hand over broth pots (<strong>disk I/O saturation</strong>: <code>r = 0, b = 12, wa = 84%</code>). Both look identical in <code>uptime</code> &mdash; and require <em>opposite</em> fixes!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">uptime</span><span class="lz-v">Prints 3 exponentially damped moving averages: <strong>1 min</strong>, <strong>5 min</strong>, <strong>15 min</strong>. Always divide by <code>nproc</code> (CPU cores) and read the direction: <code>8.4, 3.1, 1.2</code> = spike starting now; <code>1.5, 4.8, 7.2</code> = recovering after a spike.</span></div>
<div class="lz-layer"><span class="lz-k">Linux Load = R + D</span><span class="lz-v">Counts <strong>both</strong> CPU-runnable tasks (<code>R</code> / <code>vmstat r</code>) AND uninterruptible I/O-blocked tasks (<code>D</code> / <code>vmstat b</code>). High load with low CPU% is the signature of disk or storage blocking.</span></div>
<div class="lz-layer"><span class="lz-k">CPU breakdown</span><span class="lz-v"><code>%usr</code> (your app code, JSON, bcrypt) + <code>%sys</code> (kernel syscalls, TCP, file I/O) + <code>%soft</code> (network packet interrupts) + <code>%steal</code> (hypervisor took CPU on a noisy shared VPS) + <code>%iowait</code> (<code>wa</code>: CPU idle while disk I/O is pending) + <code>%idle</code> (<code>id</code>: CPU idle with no pending disk I/O) = 100%. In <code>vmstat</code>, <code>mpstat</code>, and <code>top</code>, <code>id</code> (<code>%idle</code>) and <code>wa</code> (<code>%iowait</code>) are <strong>separate, non-overlapping columns</strong> &mdash; total non-busy CPU time is <code>%idle + %iowait</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Voluntary vs Involuntary cswch</span><span class="lz-v">In <code>pidstat -w 1</code>: high <strong>voluntary</strong> switches (<code>cswch/s</code>) means your process voluntarily gave up CPU to wait on I/O or locks; high <strong>involuntary</strong> switches (<code>nvcswch/s</code>) means the OS forcibly preempted it because too many threads want CPU.</span></div>
</div>

<p>Let us prove the difference between <strong>CPU-bound saturation</strong> and <strong>disk-fsync I/O waiting</strong> live on this machine! Because macOS does not ship Linux <code>vmstat</code>/<code>pidstat</code>, <strong>Demo 1</strong> spawns the HTTP server in its <strong>own child process</strong> (collecting the server process&#39;s <code>process.cpuUsage()</code>, <code>process.resourceUsage()</code> voluntary/involuntary context switches, and <code>monitorEventLoopDelay()</code> over IPC) while the parent process runs an unobstructed <strong>open-model</strong> load generator at a fixed arrival rate of 180 req/s and measures each request&#39;s latency from its scheduled arrival timestamp <code>due</code> (<code>performance.now() - due</code>, avoiding coordinated omission from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). We compare three phases on the exact same HTTP server:</p>
<ol>
  <li><strong>Phase 1 (CPU-bound):</strong> synchronous <code>crypto.pbkdf2Sync</code> saturating a core on the server event loop.</li>
  <li><strong>Phase 2 (Disk I/O BEFORE):</strong> synchronous audit log <code>fs.writeSync</code> + <code>fs.fsyncSync</code> on every request.</li>
  <li><strong>Phase 3 (Disk I/O AFTER):</strong> batching audit lines in memory and flushing asynchronously every 40 ms.</li>
</ol>

<p><em>All numbers below were measured on the authoring machine (macOS arm64, Node 26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/01-cpu-vs-iowait-tai-thuc.mjs (core excerpt)</span>
<span class="tok-comment">// Server runs in a separate child process (spawn --server) so sync CPU/fsync never stalls the load generator</span>
const server = http.createServer((req, res) =&gt; {
  if (req.url === &#39;/api/v1/cpu-heavy&#39;) {
    <span class="tok-comment">// Phase 1: synchronous CPU work saturating 1 core on the server event loop</span>
    crypto.pbkdf2Sync(&#39;labflow-report-key&#39;, &#39;salt-10-1&#39;, 52000, 32, &#39;sha256&#39;);
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;cpu&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
  if (req.url === &#39;/api/v1/disk-fsync&#39;) {
    <span class="tok-comment">// Phase 2 (BEFORE): synchronous write + fsync on every single request (disk I/O wait)</span>
    const line = &#96;&#36;{Date.now()} booking_audit room=A101 user=sv01&#92;n&#96;.repeat(16);
    fs.writeSync(fdSync, line);
    fs.fsyncSync(fdSync);
    fsyncCount++;
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;disk-fsync&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
  if (req.url === &#39;/api/v1/disk-batched&#39;) {
    <span class="tok-comment">// Phase 3 (AFTER): non-blocking in-memory batch flushed asynchronously every 40ms</span>
    const line = &#96;&#36;{Date.now()} booking_audit room=A101 user=sv01&#92;n&#96;.repeat(16);
    batchBuf.push(line);
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;disk-batched&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
});

<span class="tok-comment">// Parent process: open-model generator measuring latency from scheduled timestamp &#96;due&#96;</span>
const serverProc = spawn(process.execPath, [THIS_FILE, &#39;--server&#39;], {
  stdio: [&#39;ignore&#39;, &#39;inherit&#39;, &#39;inherit&#39;, &#39;ipc&#39;],
});
function sendOne(pathname, due) {
  return new Promise((resolve) =&gt; {
    const req = http.request({ host: &#39;127.0.0.1&#39;, port: PORT, path: pathname, method: &#39;GET&#39;, agent }, (res) =&gt; {
      res.resume();
      res.on(&#39;end&#39;, () =&gt; resolve({ ok: res.statusCode === 200, ms: performance.now() - due }));
    });
    req.on(&#39;error&#39;, () =&gt; resolve({ ok: false, ms: performance.now() - due }));
    req.end();
  });
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | CPUs=10
Load model: OPEN MODEL (separate client PID=17012 -&gt; server PID=17017, 180 req/s x 2.0s = 360 reqs/phase, latency from due)

Phase                          | p50(ms) | p95(ms) | p99(ms) | Proc%usr | Proc%sys | EL_p99(ms) | VolCtx | InvolCtx | Fsync/Flush
-------------------------------+---------+---------+---------+----------+----------+------------+--------+----------+------------
1. CPU-bound (pbkdf2Sync)      |   109.9 |   770.1 |  1106.5 |    99.1% |     0.9% |      160.8 |      0 |     1522 | none
2. Disk I/O BEFORE (fsync/req) |     4.8 |    10.8 |    23.4 |     2.5% |     2.3% |       18.9 |   1456 |      869 | fsync=360
3. Disk I/O AFTER (40ms batch) |     0.3 |     0.4 |     1.0 |     1.5% |     0.7% |       11.2 |      0 |     1361 | flush=49

Speedup (BEFORE fsync -&gt; AFTER batch): p95 10.8ms -&gt; 0.4ms (26.9x faster), p99 23.4ms -&gt; 1.0ms
Notice Phase 2 (Disk fsync): Proc%usr=2.5% is LOW while p95=10.8ms is HIGH — waiting on storage flush, NOT burning CPU.</div>

<p>Read the <code>Proc%usr</code> and <code>VolCtx</code> columns of the server process side by side &mdash; they show two completely different diseases:</p>
<ul>
  <li><strong>Phase 1 (CPU-bound):</strong> <code>Proc%usr = 99.1%</code> + <code>Proc%sys = 0.9%</code> (single core pinned at 100%), <code>EL_p99 = 160.8 ms</code>, <code>VolCtx = 0</code> (the server process never voluntarily sleeps; it is forcibly preempted <code>1,522</code> times). Because the separate client keeps firing at 180 req/s and measures from <code>due</code>, the server queue explodes to <code>p50 = 109.9 ms</code>, <code>p95 = 770.1 ms</code>, and <code>p99 = 1,106.5 ms</code>. Here you open a CPU flame graph (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>).</li>
  <li><strong>Phase 2 (Disk I/O BEFORE):</strong> <code>Proc%usr</code> drops to a tiny <strong><code>2.5%</code></strong> (<code>Proc%sys = 2.3%</code>)! Yet <code>p50</code> is <code>4.8 ms</code>, <code>p95</code> is <code>10.8 ms</code>, <code>p99</code> is <code>23.4 ms</code>, and <strong><code>VolCtx</code> jumps from <code>0</code> to <code>1,456</code></strong> &mdash; the Node.js server thread is repeatedly putting itself to sleep waiting on <code>360</code> synchronous storage flushes! On a cheap cloud VPS disk (much slower than a local Apple Silicon NVMe), each <code>fsync</code> takes even longer and stacks up into tens or hundreds of milliseconds of latency while CPU sits nearly idle.</li>
  <li><strong>Phase 3 (Disk I/O AFTER):</strong> Switching to a 40 ms asynchronous batch reduced disk writes from <code>360</code> synchronous flushes to <code>49</code> non-blocking flushes, dropped <code>VolCtx</code> back to <code>0</code>, cut <code>p50</code> by <strong>16.0&times;</strong> (<code>4.8 ms &rarr; 0.3 ms</code>), cut <code>p95</code> by <strong>26.9&times;</strong> (<code>10.8 ms &rarr; 0.4 ms</code>), and cut <code>p99</code> by <strong>23.4&times;</strong> (<code>23.4 ms &rarr; 1.0 ms</code>) &mdash; while keeping server CPU usage tiny (<code>1.5%</code>)!</li>
</ul>

<h3>4. Understanding <code>%iowait</code> and slow disks: why <code>iostat -xz 1</code> and PostgreSQL WAL tell the truth (Demo 2)</h3>

<p>Few Linux metrics are misunderstood as often as <code>%iowait</code> (column <code>wa</code> in <code>vmstat 1</code> and <code>top</code>). Memorize its exact kernel definition: <strong><code>%iowait</code> is the percentage of time a CPU core is IDLE <em>and</em> at least one disk I/O request is currently outstanding.</strong></p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Treating <code>%iowait</code> as a standalone disk-health score.</strong> Because <code>%iowait</code> is part of total non-busy CPU time (reported in its own <code>wa</code> column alongside <code>id</code>), it lies in <strong>both directions</strong>: (1) If your server runs only one single-threaded backup script doing disk reads while CPU has nothing else to do, <code>%iowait</code> can hit <code>80%</code> even on a healthy disk! (2) Conversely, if your Node.js app is burning <code>100%</code> CPU on JSON serialization while PostgreSQL is <em>also</em> dying on a 40 ms disk stall, <code>%iowait</code> will print <strong><code>0%</code></strong> because the CPU is never idle! Always verify disk health directly with <code>iostat -xz 1</code>.</p></div>

<p>When you run <code>iostat -xz 1</code> on Linux, ignore the raw bandwidth hype (<code>rkB/s</code>, <code>wkB/s</code>) at first and read <strong>latency and queue depth</strong>:</p>
<ul>
  <li><strong><code>await</code> (or split into <code>r_await</code> / <code>w_await</code> in newer <code>sysstat</code>):</strong> average total time in <strong>milliseconds</strong> from when an I/O request enters the kernel queue until the disk completes it (queue wait + service time). On a local NVMe SSD, healthy <code>await</code> is often under <code>1&ndash;5 ms</code>; when <code>await</code> climbs to <code>20&ndash;100+ ms</code> under load, requests are queuing at the disk!</li>
  <li><strong><code>aqu-sz</code> (called <code>avgqu-sz</code> in older <code>sysstat</code>):</strong> average number of I/O requests waiting or in flight at the device. Rising <code>aqu-sz</code> alongside rising <code>await</code> is textbook <strong>disk saturation</strong>.</li>
  <li><strong><code>r/s</code> and <code>w/s</code> (IOPS):</strong> read and write operations per second. Cloud block volumes (like AWS gp3 or VPS SSDs) often cap IOPS long before you hit their advertised MB/s ceiling.</li>
  <li><strong><code>%util</code>:</strong> percentage of time the device had <em>at least one</em> I/O in flight.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Panicking at <code>%util = 100%</code> on an NVMe SSD, or trusting low <code>MB/s</code> when <code>fsync</code> is stalling PostgreSQL.</strong> Modern NVMe SSDs process dozens of parallel I/O queues at once: a single steady request keeps <code>%util</code> near <code>100%</code> even while <code>await</code> stays at <code>0.5 ms</code> and the drive has huge spare capacity. Conversely, you can write less than <code>1 MB/s</code> in tiny synchronous <code>fsync</code> commits and bring PostgreSQL to its knees! Think of a delivery van making 400 separate red-light trips carrying one letter each: the cargo bay is 99% empty (<code>0.6 MB/s</code>), yet the driver spends 98% of the shift stuck at traffic lights (<code>await</code>).</p></div>

<p>Let us prove that &quot;tiny MB/s, huge disk saturation&quot; law right now on <strong>real PostgreSQL 14.19</strong> in <strong>Demo 2</strong>! Using <code>cong-cu/pg-tam.mjs</code> (built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), we start PostgreSQL with <code>fsync=on</code>, <code>wal_sync_method=fsync_writethrough</code> (forcing true hardware cache flushes on macOS, matching Linux VPS <code>fdatasync</code> durability), and <code>track_wal_io_timing=on</code> so PostgreSQL&#39;s own <code>pg_stat_wal</code> view measures exact storage <code>wal_sync</code> counts and <code>wal_sync_time</code> in milliseconds during a real <code>pgbench</code> run (closed model, 8 clients, 2 seconds):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/02-pg-fsync-va-disk-iowait.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs built in Lesson 0.3 (perf-0-3-cai-lab)</span>
const pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;fsync=on&#39;,
    &#39;wal_sync_method=fsync_writethrough&#39;,
    &#39;track_io_timing=on&#39;,
    &#39;track_wal_io_timing=on&#39;,
    &#39;shared_buffers=64MB&#39;,
  ],
});
<span class="tok-comment">// Scenario 1 (BEFORE): 1 INSERT row per COMMIT (synchronous_commit=on)</span>
<span class="tok-comment">// Scenario 2 (AFTER):  20 INSERT rows per COMMIT (synchronous_commit=on -&gt; FULL ACID durability kept!)</span>
<span class="tok-comment">// Scenario 3 (ALT):    1 INSERT row per COMMIT (synchronous_commit=off -&gt; non-critical telemetry only)</span>
const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, &#39;8&#39;, &#39;-j&#39;, &#39;2&#39;, &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, scriptPath, &#39;postgres&#39;]);</code></pre>

<div class="out">PostgreSQL 14.19 (Homebrew) | fsync=on | wal_sync_method=fsync_writethrough | track_wal_io_timing=on | pgbench (-c 8 -j 2 -T 2)

Scenario                       | Rows/sec | Txn_lat(ms) | WAL_syncs | WAL_sync_ms | Avg_fsync(ms) | WAL_KB
-------------------------------+----------+-------------+-----------+-------------+---------------+-------
1. BEFORE: 1 row/tx (sync=on)  |      855 |        9.35 |       430 |      1968.5 |          4.58 |   1174
2. AFTER: 20 rows/tx (sync=on) |    14121 |       11.33 |       399 |      1922.4 |          4.82 |  18536
3. ALT: 1 row/tx (sync=off)    |    53327 |        0.15 |        74 |       452.8 |          6.12 |  72575

Batching 20 rows/tx (full ACID durability kept): throughput 16.5x higher (855 -&gt; 14121 rows/s) while keeping fsync=on.
Decoupling flush (synchronous_commit=off, telemetry only): WAL_syncs dropped 430 -&gt; 74, txn latency 9.35ms -&gt; 0.15ms.</div>

<p>Stare at Scenario 1 in that real PostgreSQL 14.19 measurement &mdash; it is worth framing on your wall:</p>
<ol>
  <li><strong>98.4% of wall time stuck waiting on disk at just ~0.58 MB/s!</strong> During the 2,000 ms run, PostgreSQL spent <strong><code>1,968.5 ms</code></strong> waiting for <code>430</code> WAL <code>fsync</code> flushes (<code>Avg_fsync = 4.58 ms</code> each), writing only <code>1,174 KB</code> (~0.58 MB/s) and capping throughput at <code>855 rows/sec</code> with <code>9.35 ms</code> average transaction latency. Notice how Little&#39;s Law (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>) checks out cleanly: <code>8 clients &divide; 0.00935 s &asymp; 855 tx/s</code>!</li>
  <li><strong>Batching 20 rows per transaction (full ACID durability kept):</strong> With <code>fsync=on</code> and <code>synchronous_commit=on</code> completely untouched, batching 20 rows into one commit performed roughly the same number of disk flushes (<code>399</code> vs <code>430</code>, <code>Avg_fsync = 4.82 ms</code>), yet jumped throughput <strong>16.5&times;</strong> (<code>855 &rarr; 14,121 rows/sec</code>)!</li>
  <li><strong>Trade-off check &mdash; <code>synchronous_commit=off</code> vs NEVER touching <code>fsync=off</code>:</strong> Scenario 3 shows what happens when you decouple commit response from immediate WAL flush (<code>WAL_syncs</code> dropped <code>430 &rarr; 74</code>, latency fell <strong>62&times;</strong> from <code>9.35 ms &rarr; 0.15 ms</code>). Only use <code>synchronous_commit=off</code> (preferably per-transaction via <code>SET LOCAL synchronous_commit = off</code>) for non-critical telemetry, view counters, or analytics logs where losing the last fraction of a second on a sudden OS crash is acceptable &mdash; <strong>never</strong> for payments or lab bookings, and <strong>never</strong> disable <code>fsync=off</code> in production (which risks corrupting the entire database on power loss).</li>
</ol>

<h3>5. Catching a noisy neighbor with <code>pidstat</code> mindset: when your API code did NOT change (Demo 3)</h3>

<p>Now suppose you deploy zero code changes to your API, yet during a load test (or at 02:00 AM on production), your API&#39;s <code>p95</code> suddenly triples while its own CPU percentage <em>drops</em>. How is that possible?</p>

<p>Think of sharing a single VPS (like <code>cuongthai.com</code>&#39;s 6 GB RAM server hosting nginx, Next.js, Express, PostgreSQL, and Redis on one machine). When another process on the same host &mdash; a cron backup, a video/image transcoder, an unthrottled Docker build, or an overlapping benchmark &mdash; grabs all CPU cores or disk bandwidth, it becomes a <strong>noisy neighbor</strong> (<em>hàng xóm ồn ào</em>). Your API gets starved of CPU scheduling slices, so its own CPU% actually <em>falls</em> while its latency spikes! Looking only inside your Node.js app metrics will leave you completely blind. Running <code>pidstat 1</code> (or <code>ps</code>) at the host level exposes the culprit in 2 seconds.</p>

<div class="note-ct"><strong>Real lesson from cuongthai.com:</strong> Early on, building Docker images directly on the 6 GB VPS caused parallel builds to get killed by the OS OOM killer (<code>exit 137</code>), and build cache ballooned to <code>7.6 GB</code> on the same disk as PostgreSQL (culminating in a deploy failure on 18/08/2026 when free disk dropped to <code>1.8 GB</code> with <code>no space left on device</code>). Moving Docker builds off the VPS onto a 12-core / 31 GB home machine (so the VPS only pulls and swaps containers) eliminated that noisy-neighbor fight. In a separate incident on cuongthai.com, an <code>Upstream stream ended without a terminal response event</code> error was nearly blamed on an AI model until checking what else was running showed an <strong>overlapping measurement</strong> competing for host resources &mdash; checking the host first always pays off.</div>

<p>Let us reproduce this exact noisy-neighbor effect live in <strong>Demo 3</strong> using <strong>ApacheBench <code>ab</code> 2.3</strong> (<em>note: <code>ab</code> uses a <strong>closed workload model</strong> where 16 workers wait for each response before sending the next &mdash; see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>; here we use it to hold load constant across three controlled host states</em>) while sampling real <code>uptime</code> and per-PID <code>ps</code> (our cross-platform <code>pidstat</code> equivalent):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/03-60s-snapshot-va-noisy-neighbor.mjs (core excerpt)</span>
<span class="tok-comment">// Launches LabFlow API as child process PID_API, then runs ab 2.3 (-k -n 1200 -c 16) across 3 phases:</span>
<span class="tok-comment">// 1. Baseline (clean host) -&gt; 2. BEFORE (+ noisy CPU batch PID) -&gt; 3. AFTER (batch offloaded)</span>
const ab = spawn(&#39;/usr/sbin/ab&#39;, [&#39;-k&#39;, &#39;-n&#39;, &#39;1200&#39;, &#39;-c&#39;, &#39;16&#39;, &#96;http://127.0.0.1:&#36;{PORT}/api/v1/rooms&#96;]);
<span class="tok-comment">// Sample per-PID %CPU and RSS every 250ms (pidstat equivalent via POSIX ps)</span>
const raw = execFileSync(&#39;/bin/ps&#39;, [&#39;-p&#39;, list, &#39;-o&#39;, &#39;pid=,pcpu=,rss=,state=,comm=&#39;], { encoding: &#39;utf8&#39; });</code></pre>

<div class="out">Host: darwin arm64 | CPUs=10 | Load tool: ab 2.3 (CLOSED model, -k -n 1200 -c 16)
API server PID=92569 listening on http://127.0.0.1:19743/api/v1/rooms

Phase                              | RPS    | p50(ms) | p95(ms) | p99(ms) | API_%CPU | Batch_%CPU
-----------------------------------+--------+---------+---------+---------+----------+-----------
1. Baseline (clean host)           | 2778.3 |       6 |       7 |      10 |    74.1% |       0.0%
2. BEFORE (+ noisy batch PID)      | 1964.3 |       6 |      21 |      27 |    61.8% |     547.1%
3. AFTER (batch offloaded)         | 2722.3 |       5 |       8 |      11 |    63.7% |       0.0%

Snapshot uptime (Phase 2 noisy): 2:14  up 6 days, 22:32, 21 users, load averages: 14.40 15.52 16.28
Snapshot ps (Phase 2): API PID=92569 CPU=61.8% RSS=96.7MB | NOISY_BATCH PID=92575 CPU=547.1% RSS=139.2MB
Impact: API code did NOT change, yet p95 jumped 7ms -&gt; 21ms and RPS dropped 2778.3 -&gt; 1964.3; offloading batch restored p95=8ms, RPS=2722.3.</div>

<p>Look closely at three clues in that real output:</p>
<ol>
  <li><strong>Median (<code>p50</code>) barely blinked, while <code>p95</code> tripled!</strong> Between Phase 1 and Phase 2, <code>p50</code> stayed at <code>6 ms</code>, yet <code>p95</code> jumped <strong>3.0&times;</strong> (<code>7 ms &rarr; 21 ms</code>), <code>p99</code> jumped <strong>2.7&times;</strong> (<code>10 ms &rarr; 27 ms</code>), and throughput fell <strong>29.3%</strong> (<code>2,778.3 &rarr; 1,964.3 RPS</code>). That reinforces <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>: host contention hits tail latency first.</li>
  <li><strong><code>API_%CPU</code> actually DROPPED (<code>74.1% &rarr; 61.8%</code>):</strong> Our API was not doing less work &mdash; it was waiting in the OS run queue because <code>NOISY_BATCH PID=92575</code> was consuming <code>547.1%</code> CPU (over 5.4 cores!) on the same machine.</li>
  <li><strong>Reading the 3 <code>uptime</code> numbers like a pro:</strong> Notice <code>load averages: 14.40 15.52 16.28</code> on a 10-core machine. Because <code>1m (14.40) &lt; 5m (15.52) &lt; 15m (16.28)</code>, the machine already had heavy background load that was slowly trending down &mdash; and our 1-second <code>ps</code>/<code>pidstat</code> snapshot caught the active CPU hog immediately. Once <code>NOISY_BATCH</code> was offloaded in Phase 3, <code>p95</code> snapped right back to <code>8 ms</code> and throughput recovered to <code>2,722.3 RPS</code>.</li>
</ol>

<h3>6. Pairing the 60-second capture with k6 (Linux VPS vs macOS laptop)</h3>

<p>During a real load test on a Linux staging host, you should never rely on memory or screenshots of <code>top</code>. Save a synchronized 60-second snapshot into a run folder alongside your k6 JSON/Prometheus results so every latency spike has host evidence right next to it. Below is a clean Linux bash capture script (<em>does not run on this macOS authoring host &mdash; requires Linux + <code>sysstat</code> + <code>k6</code>; equivalent host telemetry and load runs were executed in Demos 1&ndash;3 above</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on the Linux staging host RIGHT BEFORE starting k6 from a separate load-generator machine</span>
RUN_DIR=&quot;perf-run-&#36;(date +%Y%m%d-%H%M%S)&quot;
mkdir -p &quot;&#36;RUN_DIR&quot;

uptime &gt; &quot;&#36;RUN_DIR/01-uptime-before.txt&quot;
nproc &gt;&gt; &quot;&#36;RUN_DIR/01-uptime-before.txt&quot;
dmesg -T | tail -n 50 &gt; &quot;&#36;RUN_DIR/02-dmesg-before.txt&quot;
free -m &gt; &quot;&#36;RUN_DIR/07-free-before.txt&quot;

<span class="tok-comment"># Run 60-second 1s-interval samplers in parallel, then wait for all to finish cleanly</span>
vmstat -t 1 60 &gt; &quot;&#36;RUN_DIR/03-vmstat.txt&quot; &amp;
mpstat -P ALL 1 60 &gt; &quot;&#36;RUN_DIR/04-mpstat.txt&quot; &amp;
pidstat -u -d -w 1 60 &gt; &quot;&#36;RUN_DIR/05-pidstat.txt&quot; &amp;
iostat -xz -t 1 60 &gt; &quot;&#36;RUN_DIR/06-iostat.txt&quot; &amp;
sar -n DEV 1 60 &gt; &quot;&#36;RUN_DIR/08-sar-dev.txt&quot; &amp;
sar -n TCP,ETCP 1 60 &gt; &quot;&#36;RUN_DIR/09-sar-tcp.txt&quot; &amp;
wait

uptime &gt; &quot;&#36;RUN_DIR/10-uptime-after.txt&quot;
dmesg -T | tail -n 50 &gt; &quot;&#36;RUN_DIR/11-dmesg-after.txt&quot;
free -m &gt; &quot;&#36;RUN_DIR/12-free-after.txt&quot;
echo &quot;Saved 60s host bundle in &#36;RUN_DIR&quot;</code></pre>

<p>Since you develop locally on <strong>macOS</strong> and deploy to a <strong>Linux VPS</strong>, keep this quick translation handy so you never get stuck when switching terminals:</p>

<pre><code class="language-bash"><span class="tok-comment"># Quick macOS local equivalents when practicing before SSH-ing into your Linux VPS</span>
<span class="tok-comment"># (Reference commands; Demo 3 already ran /usr/bin/uptime and /bin/ps on macOS above)</span>
uptime                                      <span class="tok-comment"># Same on Linux &amp; macOS (but macOS load tracks CPU runnable, Linux tracks R + D)</span>
vm_stat 1                                   <span class="tok-comment"># macOS page/swap activity (Linux equivalent: vmstat 1 &amp; free -m)</span>
iostat -w 1                                 <span class="tok-comment"># macOS disk KB/t, tps, MB/s (Linux equivalent: iostat -xz 1)</span>
ps -eo pid,pcpu,rss,state,comm -r | head    <span class="tok-comment"># Top CPU processes (Linux equivalent: pidstat -u 1)</span>
netstat -s -p tcp | grep -i retrans         <span class="tok-comment"># Cumulative TCP retransmits (Linux equivalent: sar -n TCP,ETCP 1)</span></code></pre>

<p>Once your 60-second bundle finishes, follow this four-branch map so you never guess what to optimize next:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">High <code>%usr</code> / <code>r &gt; nproc</code> (one or all cores)</div><div class="lz-nsub">Your code or another PID is burning CPU. Check <code>pidstat 1</code> for noisy neighbors first; if it is your app, profile with <code>--cpu-prof</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) or JFR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Lesson 7.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">High <code>b</code> / <code>%iowait</code> + High <code>iostat await</code> &amp; <code>aqu-sz</code></div><div class="lz-nsub">Storage bottleneck. Check <code>pidstat -d 1</code> to see who writes most, inspect PostgreSQL <code>pg_stat_wal</code> / checkpoints / temp disk sorts, and batch synchronous writes (Demo 1 &amp; Demo 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Low <code>free -m</code> <code>available</code> + <code>vmstat si/so &gt; 0</code> or OOM in <code>dmesg</code></div><div class="lz-nsub">Memory pressure or swap thrashing (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3 &mdash; Swap</a>). Hunt heap leaks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>) and review container limits (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">High <code>sar retrans/s</code> / <code>active/s</code> or host looks idle while container p99 spikes</div><div class="lz-nsub">Network/proxy bottleneck (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>) OR container CPU throttling hidden beneath an idle host (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>) or deep kernel stalls (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a>).</div></div></div>
</div>

<h3>7. &quot;What if...&quot;, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three &quot;What if...&quot; drills</h4>
<ul>
  <li><strong>What if <code>uptime</code> prints <code>load average: 18.4, 6.2, 2.1</code> on a 4-vCPU VPS, while <code>vmstat 1</code> shows <code>us=8, sy=3, wa=82, b=14, r=1</code>?</strong> Load is rising fast (<code>18.4 &gt; 6.2 &gt; 2.1</code>), and almost all of it is <strong>uninterruptible disk I/O wait (<code>b=14</code>)</strong>, NOT CPU! Upgrading vCPUs or adding more Express cluster workers will make the disk queue even worse. Inspect <code>iostat -xz 1</code>, <code>pidstat -d 1</code>, and PostgreSQL WAL/checkpoint activity immediately.</li>
  <li><strong>What if <code>vmstat 1</code> shows <code>st=28</code> (28% steal time) on a cheap shared VPS during your load test?</strong> <code>%steal</code> means the cloud hypervisor took physical CPU away from your virtual machine to serve <em>other customers</em> on the same physical server. No code optimization can fix hypervisor steal &mdash; move to a dedicated-CPU tier or a healthier host before trusting benchmark numbers.</li>
  <li><strong>What if the host looks 75% idle (<code>id=75, wa=0</code>, <code>await=0.4 ms</code>, <code>retrans/s=0</code>), yet your Dockerized API&#39;s <code>p99</code> jumps 5&times;?</strong> The host is fine, but your container is hitting its own <strong>cgroup CPU quota</strong> (<code>nr_throttled</code>) or connection pool cap! Host-level <code>vmstat</code> cannot see per-container CPU throttling &mdash; that is the exact subject of <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>.</li>
</ul>

<h4>Real incidents where host-level signals mattered</h4>
<ul>
  <li><strong>GitLab.com (31 January 2017):</strong> Heavy spam load pushed PostgreSQL replication behind and drove engineers into emergency host/database triage under pressure &mdash; during which the primary database directory was accidentally wiped while backups had been failing silently, causing roughly six hours of data loss (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab postmortem</a>). <em>Lesson:</em> Run read-only 60-second diagnostics first to understand saturation calmly before touching state or running recovery commands.</li>
  <li><strong>AWS us-east-1 (7 December 2021):</strong> An automated scaling operation on the main network triggered abnormal behavior across many internal clients, saturating network devices connecting two networks (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS incident summary</a>). <em>Lesson:</em> Never stop your checklist at CPU and RAM &mdash; seconds 45&ndash;60 (<code>sar -n DEV</code> and <code>sar -n TCP,ETCP</code>) exist precisely because network saturation can cripple healthy servers whose CPUs look fine.</li>
  <li><strong>cuongthai.com (18 August 2026):</strong> On a single 6 GB VPS, disk space fell to <code>1.8 GB</code> during a Next.js build and broke deployment with <code>no space left on device</code> (while Docker build cache had previously grown to <code>7.6 GB</code> on the same disk as PostgreSQL). <em>Lesson:</em> Check disk space (<code>df -h</code>, <code>df -i</code> &mdash; see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>) alongside <code>iostat</code>, offload heavy builds off production hosts, and automate weekly disk cleanup.</li>
</ul>

<h4>The attacker&#39;s angle: Disk I/O &amp; TCP exhaustion under &quot;normal&quot; CPU</h4>
<p>Attackers do not need to max out your CPU to take your VPS offline. Two low-bandwidth abuse patterns show up immediately in the 60-second checklist:</p>
<ul>
  <li><strong>Synchronous disk/log amplification:</strong> Flooding an endpoint that writes synchronous logs, triggers unbatched database commits (like Demo 2&#39;s <code>855 rows/s</code> ceiling), or forces large PostgreSQL disk temp-file sorts pushes processes into Linux <code>D</code>-state. Disk <code>await</code> spikes, legitimate requests stall past Cloudflare&#39;s ~100&ndash;125 s timeout (error <code>524</code>), and a naive CPU-only alert (<code>CPU &gt; 80%</code>) never even fires!</li>
  <li><strong>TCP connection / SYN exhaustion:</strong> Opening thousands of half-open or non-keepalive connections spikes <code>sar -n TCP,ETCP</code> (<code>passive/s</code>, <code>retrans/s</code>) and <code>dmesg</code> <code>nf_conntrack: table full</code> drops. (You will study network-layer defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> and peak operations in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.)</li>
</ul>
<p><strong>Practical defenses you can apply today:</strong> enforce per-IP and per-user rate limits (just like <code>cuongthai.com</code> caps AI questions per minute, per day, and per IP), write audit/access logs asynchronously with log rotation, cap nginx request body sizes, monitor disk <code>await</code> + free space + <code>retrans/s</code> (not just CPU%), and remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only ever run load tests against your own <code>127.0.0.1</code> lab or authorized staging environments.</p>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Before every load test:</strong> Teams write a short test plan reviewed by the tech lead (target RPS, SLO pass/fail thresholds such as <code>p95 &lt; 200 ms</code> and <code>errors &lt; 0.5%</code>), announce the staging window in team chat so nobody runs a competing deploy or backup at the same time, and verify host baseline health (<code>uptime</code>, <code>free -m</code>, <code>df -h</code>).</li>
  <li><strong>During the test:</strong> Automated exporters (<code>node_exporter</code> &rarr; Prometheus &rarr; Grafana, which you will pair with k6 annotations from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>) capture the exact same metrics continuously, while on-call engineers still run the 60-second SSH checklist when dashboards lag, sample too coarsely (e.g., 15&ndash;60 s scrape intervals hide 2-second micro-bursts), or break during an incident.</li>
  <li><strong>After the test:</strong> Engineers attach a concise before/after report (API <code>p50/p95/p99</code> + host CPU, disk <code>await</code>, memory <code>available</code>, TCP retransmits) to the PR or ticket, keep a lightweight smoke perf check in CI to catch regressions, and track trendlines across releases.</li>
</ul>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;You SSH into a slow Linux API server and <code>uptime</code> shows <code>load average: 12.5, 4.1, 1.8</code> on a 4-vCPU machine. What does that tell you, and what command do you run next?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> First, load is <strong>rising rapidly</strong> (<code>12.5 &gt; 4.1 &gt; 1.8</code>) and is over 3&times; the 4 CPU cores, meaning severe queuing. Second, on Linux load average counts both runnable CPU tasks (<code>R</code>) and uninterruptible I/O-blocked tasks (<code>D</code>), so I cannot yet tell if it is CPU or disk. Next I run <code>vmstat 1</code> (ignoring row 1) and <code>dmesg -T | tail</code> to see whether <code>r</code> + <code>us/sy</code> is high (CPU) or <code>b</code> + <code>wa</code> is high (disk I/O), and check for OOM kills.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;Why did you say to ignore row 1 of <code>vmstat 1</code>?&quot; &rarr; Because row 1 is the average since system boot, not the current 1-second window.</li>
      <li><em>Common mistake:</em> Answering &quot;load 12.5 on 4 cores means CPU is at 300%, so I will add more CPU cores immediately&quot; &mdash; completely missing Linux <code>D</code>-state disk wait.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 years Backend] &quot;Our staging load test shows <code>p95</code> spiked from 15 ms to 180 ms, yet CPU utilization is only 12% and <code>%iowait</code> is 65%. How do you confirm whether the disk is the bottleneck, and what if <code>iostat</code> shows only 1 MB/s of writes?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> High <code>%iowait</code> is only a clue (it means CPU is idle while disk I/O is pending). I run <code>iostat -xz 1</code> (reading from row 2) and check <code>await</code> (latency in ms), <code>aqu-sz</code> (queue depth), and <code>w/s</code> (IOPS), plus <code>pidstat -d 1</code> to find which process is writing. Even 1 MB/s of writes can saturate storage if the app or PostgreSQL is doing hundreds of tiny synchronous <code>fsync</code> commits per second (high <code>w/s</code> + high <code>await</code>). Fixing it means batching writes/transactions or making non-critical logs asynchronous, then re-measuring before/after.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;Can <code>%iowait</code> ever be 0% when the disk is horribly slow?&quot; &rarr; Yes: if CPU is 100% busy running other work, CPU is never idle, so <code>%iowait</code> reads 0% even while disk <code>await</code> is huge.</li>
      <li><em>Common mistake:</em> Saying &quot;1 MB/s is tiny for an SSD, so the disk cannot be the problem&quot; &mdash; confusing sequential throughput (MB/s) with synchronous <code>fsync</code> latency/IOPS.</li>
    </ul>
  </li>
  <li><strong>[Mid-level Backend / DevOps] &quot;During a load test, your Node.js API&#39;s <code>p95</code> triples while its own <code>%CPU</code> actually drops from 74% to 62%. No code changed. List two host-level reasons why.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> (1) A <strong>noisy neighbor process</strong> on the same VPS (e.g., cron backup, Docker build, or heavy worker) is saturating CPU cores, starving the API in the OS run queue &mdash; caught by <code>pidstat 1</code> and <code>vmstat 1</code> (<code>r &gt; nproc</code>). (2) <strong>Hypervisor CPU steal</strong> (<code>%st</code> in <code>vmstat 1</code>) on a shared cloud VM, or <strong>blocking I/O / downstream stall</strong> (PostgreSQL disk flush or network retransmits in <code>sar -n TCP,ETCP 1</code>) causing the API to sleep more (high voluntary context switches).</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;What if <code>pidstat</code> shows no noisy neighbor and host <code>%id</code> is 75%, yet the Docker container is still throttled?&quot; &rarr; Check container cgroup CPU quota throttling (<code>nr_throttled</code>, covered in Lesson 10.2).</li>
      <li><em>Common mistake:</em> Looking only at APM/Node.js metrics and assuming the load generator broke because CPU% went down.</li>
    </ul>
  </li>
  <li><strong>[3+ years / SRE] &quot;On an NVMe SSD server, <code>iostat -xz 1</code> shows <code>%util = 100%</code> during peak traffic. Should you page the team to upgrade storage immediately?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> No &mdash; <code>%util</code> on Linux only measures the fraction of time <em>at least one</em> I/O request was in flight, which is designed for single-queue spinning disks. Multi-queue NVMe SSDs can show <code>%util = 100%</code> while serving requests in <code>0.5 ms</code> with plenty of headroom. I check <code>r_await</code>/<code>w_await</code>, <code>aqu-sz</code>, and whether API/DB SLOs are actually degrading before declaring disk saturation.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;How do you capture 60-second host evidence during a recurring load test without SSH-ing in manually?&quot; &rarr; Combine high-resolution Prometheus/<code>node_exporter</code> dashboards annotated with k6 test start/end times, plus an automated <code>sysstat</code>/artifact capture script archived per test run for sub-second spike verification.</li>
      <li><em>Common mistake:</em> Setting a noisy alert on <code>disk_util &gt; 90%</code> instead of alerting on SLO latency and disk <code>await</code>/queue saturation.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Reproduce CPU-bound vs Disk-fsync wait:</strong> Run <code>node chay/perf-10-1-60-giay/01-cpu-vs-iowait-tai-thuc.mjs</code> on your machine. Compare <code>Proc%usr</code>, <code>VolCtx</code>, and <code>p95</code> across all three phases. Then edit the batch flush interval in <code>batchFlusher</code> (from <code>40</code> ms to <code>10</code> ms) and re-run to observe how <code>flush</code> count changes while <code>p95</code> stays low.</li>
  <li><strong>Measure real PostgreSQL WAL <code>fsync</code> saturation:</strong> Ensure <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> works on your machine, then run <code>node chay/perf-10-1-60-giay/02-pg-fsync-va-disk-iowait.mjs</code>. Modify <code>generate_series(1, 20)</code> in <code>sqlBatch</code> to <code>generate_series(1, 50)</code> and re-run: record how <code>Rows/sec</code> and <code>WAL_syncs</code> change while keeping <code>fsync=on</code> and <code>synchronous_commit=on</code>.</li>
  <li><strong>Catch the noisy neighbor:</strong> Run <code>node chay/perf-10-1-60-giay/03-60s-snapshot-va-noisy-neighbor.mjs</code>. Verify that <code>p50</code> barely moves while <code>p95</code>/<code>p99</code> spike and <code>API_%CPU</code> drops in Phase 2, then recovers in Phase 3.</li>
  <li><strong>Practice the 60-second checklist on Linux (optional Docker):</strong> If you have Docker Desktop or a Linux VM/VPS, run a throwaway Ubuntu container (or SSH into your own staging host) and execute <code>uptime</code>, <code>vmstat 1 5</code>, <code>iostat -xz 1 3</code>, and <code>free -m</code>, explicitly crossing out row 1 of <code>vmstat</code> and <code>iostat</code>.</li>
</ol>
<p><strong>Done when:</strong> You have your own recorded before/after table from all three scripts showing (a) Phase 2 low <code>Proc%usr</code> + high <code>VolCtx</code> improving &gt;5&times; at <code>p95</code> in Phase 3, (b) PostgreSQL batched commits increasing <code>Rows/sec</code> by &gt;10&times; with <code>fsync=on</code>, and (c) Phase 2 noisy neighbor caught via <code>ps</code> with recovery in Phase 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Load average (Linux)</span><span class="v">1m/5m/15m exponentially damped average of tasks in both CPU-runnable (<code>R</code>) and uninterruptible I/O-sleep (<code>D</code>) states.</span></div>
  <div class="kv"><span class="k">Uninterruptible sleep (<code>D</code> state)</span><span class="v">Kernel wait state (typically disk/WAL <code>fsync</code> or NFS) that inflates Linux load average while CPU sits idle.</span></div>
  <div class="kv"><span class="k"><code>%iowait</code> (<code>wa</code>)</span><span class="v">Percentage of time CPU is idle while at least one disk I/O request is pending &mdash; a clue, never standalone proof.</span></div>
  <div class="kv"><span class="k"><code>await</code> &amp; <code>aqu-sz</code></span><span class="v">Average disk I/O latency (queue + service ms) and average I/O queue depth in <code>iostat -xz 1</code>; true disk saturation signals.</span></div>
  <div class="kv"><span class="k">Voluntary vs involuntary context switch</span><span class="v">Process yielding CPU to wait on I/O/locks (<code>cswch/s</code>) vs OS preempting it due to CPU contention (<code>nvcswch/s</code>).</span></div>
  <div class="kv"><span class="k"><code>%steal</code> (<code>st</code>)</span><span class="v">CPU time your VM wanted to run but the cloud hypervisor gave to another guest on the same physical host.</span></div>
  <div class="kv"><span class="k">Noisy neighbor</span><span class="v">Another process or tenant sharing the same host/VPS that steals CPU, RAM, or disk I/O and spikes your API tail latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>When code profiles and SQL plans look clean yet load-test <code>p95</code> fails SLO, run <strong>Brendan Gregg&#39;s 10-command 60-second checklist</strong> to triage CPU, RAM, disk, and network in one minute.</li>
  <li>Always <strong>ignore row 1</strong> of <code>vmstat 1</code>, <code>mpstat 1</code>, <code>pidstat 1</code>, and <code>iostat -xz 1</code> &mdash; row 1 is the average since boot, not the live load test.</li>
  <li>On Linux, <strong>load average counts <code>R + D</code></strong> (CPU runnable + uninterruptible disk sleep), so high load with low CPU% points to storage waiting, not missing CPU cores.</li>
  <li>Never trust <code>%iowait</code>, raw <code>MB/s</code>, or NVMe <code>%util</code> in isolation: confirm disk saturation with <code>iostat</code> <code>await</code> + <code>aqu-sz</code> and PostgreSQL <code>pg_stat_wal</code> (Demo 2 proved <code>~0.58 MB/s</code> of single-row <code>fsync</code> commits stalled <code>98.4%</code> of wall time, fixed <code>16.5&times;</code> by batching).</li>
  <li>Use <code>pidstat 1</code> (or <code>ps</code>) to catch <strong>noisy neighbors</strong> on shared hosts: a competing batch process can triple your API&#39;s <code>p95</code> while making your API&#39;s own <code>%CPU</code> look lower (Demo 3).</li>
  <li>If the entire host looks healthy and idle while your container&#39;s <code>p99</code> spikes, move straight to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a> to inspect container cgroup CPU throttling and memory limits.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; The USE Method</span><span class="lc-sub">The official reference for Utilization, Saturation, and Errors checklists across Linux CPU, memory, storage, and network tools.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">How service-level golden signals connect to host resource saturation during load tests and production incidents.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation &mdash; pgbench</span><span class="lc-sub">Official guide to running custom SQL transaction benchmarks like Demo 2 to measure WAL fsync and batching impact.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server &mdash; ab (ApacheBench) Manual</span><span class="lc-sub">Reference for quick closed-model HTTP load checks like Demo 3 (flags -k, -n, -c and percentile output).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for os.loadavg(), process.cpuUsage(), process.resourceUsage(), and perf_hooks.monitorEventLoopDelay() used in Demo 1.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 &middot; Bài 10.1 &middot; Máy chủ, container và đường mạng</span>
<h2>Sáu mươi giây trên máy chủ Linux cho bạn biết ngay API chậm là do đốt CPU, chờ đĩa, thiếu RAM hay dính hàng xóm ồn ào</h2>
<p class="lead">Giả sử flame graph Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) không thấy hàm nóng, <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>) toàn truy vấn có chỉ mục gọn gàng, và tỉ lệ trúng Redis (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>) cũng xanh đẹp &mdash; nhưng bài load test vẫn thủng SLO <code>p95</code>. Đã tới lúc bạn nhìn <strong>xuống thêm một tầng: máy chủ hệ điều hành (host)</strong>. Trong bài này, bạn sẽ áp dụng bộ kiểm tra 10 lệnh trong 60 giây của Brendan Gregg <em>ngay trong lúc load test đang chạy</em>, giải mã đúng ý nghĩa <strong>load average (tải trung bình)</strong> trên Linux, tách bạch <strong>iowait / đĩa chậm</strong> với nghẽn CPU bằng số đo thật trên Node.js và PostgreSQL 14, và bắt tại trận một tiến trình <strong>hàng xóm ồn ào (noisy neighbor)</strong> đang rút CPU khỏi API của bạn.</p>

<h3>1. Vì sao bộ kiểm tra máy chủ 60 giây phải đi kèm mọi bài load test</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux &amp; Bash 5.2 &mdash; Nhìn một hệ thống đang chạy: top, tải trung bình và bộ nhớ</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Linux &amp; Bash 12.3 &mdash; Sách công thức: nó chậm</a> (Chương 12 chẩn đoán máy chủ), và <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Hiệu năng theo phương pháp USE</a>: bạn đã biết các lệnh quan sát Linux cơ bản và phương pháp USE trên một máy độc lập. Ở bài này ta <strong>không</strong> giảng lại lệnh shell nhập môn &mdash; ta đi sâu vào việc <strong>chạy danh sách 60 giây trực tiếp khi đang bắn tải (load test)</strong>, bóc trần các bẫy tinh vi của Linux (tải trung bình tính cả trạng thái <code>D</code>, hiểu sai <code>%iowait</code> và <code>%util</code> trên NVMe, bẫy dòng đầu tiên tính từ lúc khởi động máy), và nối từng tín hiệu hệ điều hành với số đo trước/sau thật của API và PostgreSQL.</p></div>

<p><strong>Chưa học khoá Linux &amp; Bash?</strong> Khi máy chủ chậm dưới tải, việc mở bừa <code>top</code>, nhìn một con số rồi đoán mò &quot;chắc thiếu RAM&quot; rất tốn giờ. Một lượt khám máy chủ bài bản luôn quét đúng bốn tài nguyên phần cứng cốt lõi &mdash; <strong>CPU</strong>, <strong>bộ nhớ (RAM)</strong>, <strong>đĩa (disk I/O)</strong> và <strong>mạng (network)</strong> &mdash; theo <strong>phương pháp USE</strong> (<em>Utilization &mdash; mức dùng, Saturation &mdash; bão hoà/hàng đợi, Errors &mdash; lỗi</em>) bạn đã gặp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>.</p>

<p>Hãy liên tưởng tới <strong>y tá phân loại ở phòng cấp cứu (triage)</strong>. Trước khi đẩy bệnh nhân đi chụp MRI đắt tiền (tương đương chạy <code>perf</code> hay eBPF ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>), y tá đo bốn dấu hiệu sinh tồn trong đúng 60 giây: nhịp tim, huyết áp, oxy máu và thân nhiệt. Bốn con số đó tự nó chưa chữa khỏi bệnh, nhưng nó loại ngay ba khoa sai và chỉ thẳng bạn sang đúng bác sĩ chuyên khoa.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0&ndash;10 giây</span><span class="lz-t">Xu hướng &amp; lỗi nhân</span><span class="lz-d">Chạy <code>uptime</code> (tải đang tăng hay hạ?) và <code>dmesg | tail</code> (nhân Linux có vừa giết OOM, báo lỗi đĩa hay rớt gói TCP không?).</span></div>
<div class="lz-step"><span class="lz-k">10&ndash;25 giây</span><span class="lz-t">CPU &amp; từng tiến trình</span><span class="lz-d">Chạy <code>vmstat 1</code>, <code>mpstat -P ALL 1</code> và <code>pidstat 1</code> để tách CPU chạy code (<code>us</code>), CPU nhân (<code>sy</code>), nghẽn 1 lõi và hàng xóm ồn ào.</span></div>
<div class="lz-step"><span class="lz-k">25&ndash;45 giây</span><span class="lz-t">Đĩa I/O &amp; bộ nhớ</span><span class="lz-d">Chạy <code>iostat -xz 1</code> và <code>free -m</code> để bắt độ trễ đĩa <code>await</code>/hàng đợi tăng, cạn page cache hay tráo swap (<code>si</code>/<code>so</code>).</span></div>
<div class="lz-step"><span class="lz-k">45&ndash;60 giây</span><span class="lz-t">Mạng &amp; xác nhận tổng thể</span><span class="lz-d">Chạy <code>sar -n DEV 1</code>, <code>sar -n TCP,ETCP 1</code> và <code>top</code> để phát hiện nghẽn card mạng, gói TCP truyền lại (retransmit) và chốt bức tranh tổng thể.</span></div>
</div>

<h3>2. Danh sách 10 lệnh trong 60 giây của Brendan Gregg &mdash; đọc cột nào khi đang chạy tải</h3>

<p>Kỹ sư hiệu năng <strong>Brendan Gregg</strong> (tác giả phương pháp USE và biểu đồ lửa flame graph) đã phổ biến chuỗi 10 lệnh giúp chẩn đoán vòng một cho mọi máy chủ Linux trong khoảng 60 giây. Dưới đây là đúng 10 lệnh Linux bạn gõ trong một cửa sổ SSH thứ hai ngay lúc k6 hoặc <code>ab</code> đang bắn tải vào máy staging (trên Ubuntu/Debian cần cài sẵn gói <code>sysstat</code> để có <code>mpstat</code>, <code>pidstat</code>, <code>iostat</code> và <code>sar</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 10 lệnh trong 60 giây của Brendan Gregg (chạy trên VPS/staging Linux lúc đang bắn tải)</span>
<span class="tok-comment"># Ghi chú: không chạy trực tiếp trên máy soạn macOS (cần Linux + sysstat); số đo hệ điều hành tương đương đã chạy thật ở Demo 1–3 bên dưới.</span>

<span class="tok-comment"># 1. Xu hướng tải trung bình (1 phút / 5 phút / 15 phút) so với số lõi CPU (nproc)</span>
uptime &amp;&amp; nproc

<span class="tok-comment"># 2. Lỗi mới nhất từ nhân Linux: OOM killer, lỗi đọc/ghi đĩa, đầy bảng kết nối conntrack</span>
dmesg -T | tail -n 20

<span class="tok-comment"># 3. Toàn máy mỗi giây: hàng đợi CPU (r), tiến trình kẹt I/O (b), swap (si/so), chuyển ngữ cảnh (cs), us/sy/id/wa/st</span>
vmstat 1 5

<span class="tok-comment"># 4. Từng lõi CPU riêng lẻ: bắt lỗi 1 lõi chạm 100% trong khi các lõi khác rảnh (rất hay gặp ở Node.js)</span>
mpstat -P ALL 1 3

<span class="tok-comment"># 5. Từng tiến trình (PID): tách %CPU và số lần chuyển ngữ cảnh để bắt hàng xóm ồn ào</span>
pidstat -u -w 1 3

<span class="tok-comment"># 6. Đĩa mở rộng: r/s, w/s, rkB/s, wkB/s, await (ms), aqu-sz (hàng đợi đĩa), %util</span>
iostat -xz 1 3

<span class="tok-comment"># 7. Bộ nhớ RAM tính bằng MB: nhìn cột &#39;available&#39; và &#39;buff/cache&#39;, ĐỪNG nhìn mỗi &#39;free&#39;</span>
free -m

<span class="tok-comment"># 8. Lưu lượng card mạng mỗi giây (rxkB/s, txkB/s, %ifutil)</span>
sar -n DEV 1 3

<span class="tok-comment"># 9. Sức khoẻ TCP: tốc độ mở kết nối active/passive, segment gửi ra (oseg/s) và retrans/s (gói truyền lại = nghẽn/mất gói)</span>
sar -n TCP,ETCP 1 3

<span class="tok-comment"># 10. Tổng quan tiến trình trực tiếp: xác nhận ai đang ăn CPU/RAM nhất và tiến trình có bật/tắt liên tục không</span>
top -b -n 2 -d 1 | head -n 35</code></pre>

<p>Bạn không cần học thuộc từng cột của cả 10 lệnh. Bạn chỉ cần nắm <strong>hai đến ba cột ăn tiền theo trục USE</strong> (Mức dùng &middot; Bão hoà &middot; Lỗi) và biết cờ đỏ nào dẫn bạn sang bước tiếp theo:</p>

<table>
<thead>
<tr><th>STT</th><th>Lệnh</th><th>Cột nhìn đầu tiên</th><th>Cờ đỏ lúc đang load test</th><th>Hướng đi tiếp / Bài liên quan</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><code>uptime</code></td><td>3 số load average (1p, 5p, 15p)</td><td><code>1p &gt; 5p &gt; 15p</code> (đang nặng dần) và <code>1p &gt; nproc</code></td><td>Xem lệnh #3 (<code>r</code> vs <code>b</code>) để tách CPU với đĩa</td></tr>
<tr><td>2</td><td><code>dmesg -T | tail</code></td><td>OOM, ext4/nvme, nf_conntrack</td><td><code>Out of memory: Killed process</code> hoặc đầy bảng TCP</td><td>Giới hạn RAM/container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>)</td></tr>
<tr><td>3</td><td><code>vmstat 1</code></td><td><code>r</code>, <code>b</code>, <code>si</code>/<code>so</code>, <code>us</code>, <code>sy</code>, <code>wa</code>, <code>st</code></td><td><code>r &gt; nproc</code> (nghẽn CPU); <code>b &gt; 0</code> + <code>wa</code> cao (đĩa); <code>si/so &gt; 0</code> (tráo swap); <code>st &gt; 5%</code> (VPS dùng chung bị máy chủ vật lý giành CPU)</td><td>Nhảy thẳng sang #4/#5 (CPU), #6 (đĩa), hoặc #7 (RAM)</td></tr>
<tr><td>4</td><td><code>mpstat -P ALL 1</code></td><td><code>%usr</code>, <code>%sys</code>, <code>%iowait</code>, <code>%soft</code> từng lõi</td><td>Một lõi ghim ~100% còn các lõi khác rảnh</td><td>Nghẽn đơn luồng (event loop Node.js, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) hoặc ngắt mạng dồn 1 lõi</td></tr>
<tr><td>5</td><td><code>pidstat -u -w 1</code> (thêm <code>-d</code> để xem đĩa theo từng PID)</td><td><code>%usr</code>, <code>%system</code>, <code>%wait</code>, <code>cswch/s</code>, <code>nvcswch/s</code></td><td>Một PID khác (cron, build, backup) đốt CPU/đĩa cạnh API</td><td>Tách hoặc đẩy job chạy nền ra máy khác (Demo 3 dưới)</td></tr>
<tr><td>6</td><td><code>iostat -xz 1</code></td><td><code>r/s</code>, <code>w/s</code>, <code>await</code>, <code>aqu-sz</code>, <code>%util</code></td><td><code>await</code> tăng vọt (vd &gt;10&ndash;20 ms trên SSD) + <code>aqu-sz &gt; 1</code></td><td>Chạy thêm <code>pidstat -d 1</code> để tìm PID đang ghi đĩa; gom ghi theo lô, kiểm WAL/checkpoint PostgreSQL (Demo 2)</td></tr>
<tr><td>7</td><td><code>free -m</code></td><td><code>available</code>, <code>buff/cache</code>, <code>Swap used</code></td><td><code>available</code> sát 0 MB; page cache bị ép mỏng làm CSDL phải đọc đĩa thật</td><td>Tìm rò bộ nhớ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>) hoặc trần container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>)</td></tr>
<tr><td>8</td><td><code>sar -n DEV 1</code></td><td><code>rxkB/s</code>, <code>txkB/s</code>, <code>rxpck/s</code>, <code>txpck/s</code></td><td>Lưu lượng chạm trần băng thông card mạng (vd 125 MB/s trên cổng 1 Gbps)</td><td>Bật nén, đẩy ảnh/file qua CDN (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>), chỉnh proxy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>)</td></tr>
<tr><td>9</td><td><code>sar -n TCP,ETCP 1</code></td><td><code>active/s</code>, <code>passive/s</code>, <code>oseg/s</code>, <code>retrans/s</code></td><td>Tỉ lệ <code>retrans/s</code> trên <code>oseg/s</code> (số segment truyền lại trên số segment gửi ra mỗi giây) vượt 1&ndash;2%, hoặc <code>active/s</code> vọt cao (quên bật keep-alive)</td><td>Kiểm keep-alive nginx tới upstream &amp; timeout (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>)</td></tr>
<tr><td>10</td><td><code>top</code></td><td><code>%CPU</code>, <code>RES</code>, <code>S</code> (trạng thái <code>R</code>/<code>D</code>), <code>TIME+</code></td><td>Nhiều tiến trình kẹt ở trạng thái <code>D</code>, hoặc PID đổi liên tục (chết rồi khởi động lại)</td><td>Đối chiếu ngay với <code>dmesg</code> và log ứng dụng</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Đọc ngay dòng đầu tiên của <code>vmstat 1</code>, <code>iostat -xz 1</code> hay <code>mpstat 1</code>.</strong> Trên Linux, dòng kết quả đầu tiên của các lệnh này <strong>KHÔNG PHẢI</strong> là 1 giây vừa qua &mdash; mà là <strong>trung bình cộng dồn kể từ lúc máy chủ khởi động</strong> (có khi cả mấy tuần trước!). Nếu VPS staging nằm rảnh suốt 10 ngày rồi bạn mới bật load test 30 giây, dòng 1 của <code>vmstat 1</code> vẫn vô tư in <code>us=1%, wa=0%, id=99%</code> ngay cả khi máy đang nghẹt thở lúc đó. Luôn bỏ qua dòng 1 và chỉ đọc từ dòng 2 trở đi.</p></div>

<h3>3. Load average (tải trung bình) trên Linux THẬT SỰ đếm cái gì (và vì sao <code>R + D</code> đánh lừa rất nhiều người)</h3>

<p>Đây là cú bất ngờ lớn nhất khi lập trình viên chuyển từ suy nghĩ trên laptop sang vận hành máy chủ Linux thật. Trên nhiều hệ Unix cổ điển, <strong>load average</strong> chỉ đếm các tác vụ đang cần CPU (hàng đợi chạy). Riêng trên <strong>Linux</strong>, nhân hệ điều hành cố tình cộng gộp <strong>HAI</strong> nhóm tác vụ vào load average:</p>

<ul>
  <li><strong><code>TASK_RUNNING</code> (trạng thái <code>R</code> trong <code>top</code>, cột <code>r</code> trong <code>vmstat</code>):</strong> các luồng đang chạy thật trên lõi CPU HOẶC đang xếp hàng chờ tới lượt CPU.</li>
  <li><strong><code>TASK_UNINTERRUPTIBLE</code> (trạng thái <code>D</code> trong <code>top</code>, cột <code>b</code> trong <code>vmstat</code>):</strong> các luồng đang ngủ không thể ngắt bên trong nhân &mdash; gần như luôn luôn là đang chờ <strong>đĩa I/O</strong> (<code>fsync</code>, đọc trang đĩa, xả nhật ký WAL) hoặc ổ đĩa mạng (NFS).</li>
</ul>

<p>Hãy quay lại <strong>quán phở giờ trưa</strong> có <strong>4 bếp nấu</strong> (4 lõi CPU). Load average giống như số đơn hàng đang dang dở của quán. Nếu <code>uptime</code> báo <code>load average: 12.0</code>, nghĩa là có 12 đơn cho 4 bếp &mdash; gấp 3 lần công suất. <em>Nhưng vì sao?</em> Có hai kịch bản hoàn toàn ngược nhau: (a) cả 4 bếp đang bật lửa hết cỡ và 8 đơn xếp hàng chờ bếp (<strong>bão hoà CPU</strong>: <code>r = 12, b = 0, us = 95%</code>), HOẶC (b) cả 4 bếp gần như tắt lửa (<code>us = 6%</code>) vì cả 12 đầu bếp đang đứng chờ ngoài cửa sau xem xe giao nồi nước dùng tới chưa (<strong>bão hoà đĩa I/O</strong>: <code>r = 0, b = 12, wa = 84%</code>). Nhìn mỗi <code>uptime</code> thì hai ca này y hệt nhau &mdash; nhưng cách sửa lại <em>trái ngược hoàn toàn</em>!</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">uptime</span><span class="lz-v">In 3 số trung bình trượt hàm mũ: <strong>1 phút</strong>, <strong>5 phút</strong>, <strong>15 phút</strong>. Luôn chia cho <code>nproc</code> (số lõi CPU) và đọc chiều biến thiên: <code>8.4, 3.1, 1.2</code> = tải đang vọt lên ngay lúc này; <code>1.5, 4.8, 7.2</code> = vừa qua đỉnh, đang hạ nhiệt.</span></div>
<div class="lz-layer"><span class="lz-k">Linux Load = R + D</span><span class="lz-v">Đếm <strong>cả hai</strong>: luồng chạy/chờ CPU (<code>R</code> / <code>vmstat r</code>) VÀ luồng ngủ chờ đĩa không ngắt (<code>D</code> / <code>vmstat b</code>). Load rất cao mà %CPU thấp chính là chữ ký kinh điển của nghẽn đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">Bóc tách %CPU</span><span class="lz-v"><code>%usr</code> (code app, JSON, bcrypt) + <code>%sys</code> (lời gọi nhân, TCP, I/O) + <code>%soft</code> (ngắt gói mạng) + <code>%steal</code> (máy chủ ảo hoá bị máy vật lý giành CPU) + <code>%iowait</code> (<code>wa</code>: CPU rảnh trong lúc có I/O đĩa đang chờ) + <code>%idle</code> (<code>id</code>: CPU rảnh và không có I/O đĩa chờ) = 100%. Trong bảng <code>vmstat</code>, <code>mpstat</code> và <code>top</code>, hai cột <code>id</code> (<code>%idle</code>) và <code>wa</code> (<code>%iowait</code>) <strong>tách biệt, không bao hàm nhau</strong> &mdash; tổng thời gian CPU không bận là <code>%idle + %iowait</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Chuyển ngữ cảnh tự nguyện vs cưỡng bức</span><span class="lz-v">Trong <code>pidstat -w 1</code>: <strong>tự nguyện (<code>cswch/s</code>)</strong> cao nghĩa là tiến trình tự nhường CPU để ngủ chờ đĩa/khoá; <strong>cưỡng bức (<code>nvcswch/s</code>)</strong> cao nghĩa là hệ điều hành phải cắt ngang vì quá nhiều luồng tranh nhau CPU.</span></div>
</div>

<p>Ta hãy chứng minh sống sự khác nhau giữa <strong>nghẽn CPU (CPU-bound)</strong> và <strong>chờ xả đĩa <code>fsync</code> (I/O-bound)</strong> ngay trên máy soạn! Vì macOS không cài sẵn lệnh Linux <code>vmstat</code>/<code>pidstat</code>, <strong>Demo 1</strong> tách máy chủ HTTP sang <strong>tiến trình con riêng</strong> (thu <code>process.cpuUsage()</code>, số lần chuyển ngữ cảnh tự nguyện/cưỡng bức từ <code>process.resourceUsage()</code> và <code>monitorEventLoopDelay()</code> của chính tiến trình server qua IPC), còn tiến trình cha chạy máy phát tải <strong>mô hình mở (open model)</strong> hoàn toàn không bị chặn ở nhịp cố định 180 req/s và đo độ trễ từng request từ đúng mốc lịch gửi <code>due</code> (<code>performance.now() - due</code>, tránh sai lệch coordinated omission ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Ta đo 3 pha trên cùng một máy chủ HTTP:</p>
<ol>
  <li><strong>Pha 1 (CPU-bound):</strong> chạy hàm băm đồng bộ <code>crypto.pbkdf2Sync</code> đốt kín 1 lõi CPU trên event loop của server.</li>
  <li><strong>Pha 2 (Đĩa I/O TRƯỚC khi sửa):</strong> ghi nhật ký kiểm toán đồng bộ <code>fs.writeSync</code> + <code>fs.fsyncSync</code> ở mọi request.</li>
  <li><strong>Pha 3 (Đĩa I/O SAU khi sửa):</strong> gom các dòng nhật ký trong bộ nhớ rồi xả bất đồng bộ mỗi 40 ms.</li>
</ol>

<p><em>Mọi con số dưới đây đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/01-cpu-vs-iowait-tai-thuc.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Server chạy ở tiến trình con riêng (spawn --server) để CPU/fsync đồng bộ không làm treo bộ phát tải</span>
const server = http.createServer((req, res) =&gt; {
  if (req.url === &#39;/api/v1/cpu-heavy&#39;) {
    <span class="tok-comment">// Pha 1: việc tính toán đồng bộ đốt nghẽn 1 lõi trên event loop của server</span>
    crypto.pbkdf2Sync(&#39;labflow-report-key&#39;, &#39;salt-10-1&#39;, 52000, 32, &#39;sha256&#39;);
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;cpu&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
  if (req.url === &#39;/api/v1/disk-fsync&#39;) {
    <span class="tok-comment">// Pha 2 (TRƯỚC): ghi đồng bộ + ép xả xuống đĩa (fsync) trên từng request</span>
    const line = &#96;&#36;{Date.now()} booking_audit room=A101 user=sv01&#92;n&#96;.repeat(16);
    fs.writeSync(fdSync, line);
    fs.fsyncSync(fdSync);
    fsyncCount++;
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;disk-fsync&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
  if (req.url === &#39;/api/v1/disk-batched&#39;) {
    <span class="tok-comment">// Pha 3 (SAU): gom vào bộ đệm RAM, xả bất đồng bộ mỗi 40 ms</span>
    const line = &#96;&#36;{Date.now()} booking_audit room=A101 user=sv01&#92;n&#96;.repeat(16);
    batchBuf.push(line);
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;mode&quot;:&quot;disk-batched&quot;,&quot;ok&quot;:true}&#39;);
    return;
  }
});

<span class="tok-comment">// Tiến trình cha: bộ phát tải mô hình mở đo độ trễ từ mốc lịch &#96;due&#96;</span>
const serverProc = spawn(process.execPath, [THIS_FILE, &#39;--server&#39;], {
  stdio: [&#39;ignore&#39;, &#39;inherit&#39;, &#39;inherit&#39;, &#39;ipc&#39;],
});
function sendOne(pathname, due) {
  return new Promise((resolve) =&gt; {
    const req = http.request({ host: &#39;127.0.0.1&#39;, port: PORT, path: pathname, method: &#39;GET&#39;, agent }, (res) =&gt; {
      res.resume();
      res.on(&#39;end&#39;, () =&gt; resolve({ ok: res.statusCode === 200, ms: performance.now() - due }));
    });
    req.on(&#39;error&#39;, () =&gt; resolve({ ok: false, ms: performance.now() - due }));
    req.end();
  });
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | CPUs=10
Load model: OPEN MODEL (separate client PID=17012 -&gt; server PID=17017, 180 req/s x 2.0s = 360 reqs/phase, latency from due)

Phase                          | p50(ms) | p95(ms) | p99(ms) | Proc%usr | Proc%sys | EL_p99(ms) | VolCtx | InvolCtx | Fsync/Flush
-------------------------------+---------+---------+---------+----------+----------+------------+--------+----------+------------
1. CPU-bound (pbkdf2Sync)      |   109.9 |   770.1 |  1106.5 |    99.1% |     0.9% |      160.8 |      0 |     1522 | none
2. Disk I/O BEFORE (fsync/req) |     4.8 |    10.8 |    23.4 |     2.5% |     2.3% |       18.9 |   1456 |      869 | fsync=360
3. Disk I/O AFTER (40ms batch) |     0.3 |     0.4 |     1.0 |     1.5% |     0.7% |       11.2 |      0 |     1361 | flush=49

Speedup (BEFORE fsync -&gt; AFTER batch): p95 10.8ms -&gt; 0.4ms (26.9x faster), p99 23.4ms -&gt; 1.0ms
Notice Phase 2 (Disk fsync): Proc%usr=2.5% is LOW while p95=10.8ms is HIGH — waiting on storage flush, NOT burning CPU.</div>

<p>Đặt hai cột <code>Proc%usr</code> và <code>VolCtx</code> của tiến trình server cạnh nhau, bạn thấy ngay hai căn bệnh hoàn toàn khác nhau:</p>
<ul>
  <li><strong>Pha 1 (Nghẽn CPU):</strong> <code>Proc%usr = 99,1%</code> + <code>Proc%sys = 0,9%</code> (đốt kín 100% một lõi), <code>EL_p99 = 160,8 ms</code>, <code>VolCtx = 0</code> (tiến trình server chẳng bao giờ tự ngủ, nó chạy miết tới khi bị hệ điều hành cắt ngang <code>1.522</code> lần). Vì tiến trình phát tải chạy tách biệt giữ đúng nhịp 180 req/s và bấm giờ từ <code>due</code>, hàng đợi dồn lên đẩy <code>p50 = 109,9 ms</code>, <code>p95 = 770,1 ms</code> và <code>p99 = 1.106,5 ms</code>. Gặp chữ ký này thì mở CPU flame graph (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>).</li>
  <li><strong>Pha 2 (Đĩa I/O TRƯỚC khi sửa):</strong> <code>Proc%usr</code> tụt xuống chỉ còn <strong><code>2,5%</code></strong> (<code>Proc%sys = 2,3%</code>)! Vậy mà <code>p50 = 4,8 ms</code>, <code>p95 = 10,8 ms</code>, <code>p99 = 23,4 ms</code>, còn <strong><code>VolCtx</code> vọt từ <code>0</code> lên <code>1.456</code></strong> &mdash; luồng Node.js của server liên tục tự ngủ để chờ <code>360</code> cú ép xả đĩa đồng bộ! Trên đĩa SSD cloud giá rẻ của VPS (chậm hơn nhiều so với NVMe gắn thẳng trên Apple Silicon), mỗi cú <code>fsync</code> còn chậm gấp nhiều lần và chồng thành hàng chục hay hàng trăm mili-giây độ trễ trong khi CPU trông như đang rảnh rang.</li>
  <li><strong>Pha 3 (Đĩa I/O SAU khi sửa):</strong> Gom lô xả bất đồng bộ mỗi 40 ms giảm từ <code>360</code> cú <code>fsync</code> đồng bộ xuống <code>49</code> lượt xả không chặn, kéo <code>VolCtx</code> về <code>0</code>, cắt <code>p50</code> nhanh hơn <strong>16,0&times;</strong> (<code>4,8 ms &rarr; 0,3 ms</code>), cắt <code>p95</code> nhanh hơn <strong>26,9&times;</strong> (<code>10,8 ms &rarr; 0,4 ms</code>), và <code>p99</code> nhanh hơn <strong>23,4&times;</strong> (<code>23,4 ms &rarr; 1,0 ms</code>) &mdash; trong khi CPU server vẫn rất thấp (<code>1,5%</code>)!</li>
</ul>

<h3>4. Hiểu đúng <code>%iowait</code> và đĩa chậm: vì sao <code>iostat -xz 1</code> và WAL PostgreSQL mới nói thật (Demo 2)</h3>

<p>Hiếm có chỉ số Linux nào bị hiểu nhầm nhiều như <code>%iowait</code> (cột <code>wa</code> trong <code>vmstat 1</code> và <code>top</code>). Hãy thuộc lòng định nghĩa chính xác từ nhân Linux: <strong><code>%iowait</code> là tỉ lệ thời gian lõi CPU đang RẢNH <em>đồng thời</em> có ít nhất một yêu cầu đọc/ghi đĩa đang chờ hoàn thành.</strong></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Coi <code>%iowait</code> là thước đo sức khoẻ đĩa độc lập.</strong> Vì <code>%iowait</code> là một phần của tổng thời gian CPU không bận (được tách thành cột <code>wa</code> riêng bên cạnh cột <code>id</code>), nó có thể đánh lừa bạn theo <strong>cả hai chiều</strong>: (1) Nếu máy chỉ chạy một script sao lưu đơn luồng đọc đĩa còn CPU chẳng có việc gì khác làm, <code>%iowait</code> có thể vọt lên <code>80%</code> dù cái đĩa hoàn toàn khoẻ! (2) Ngược lại, nếu app Node.js đang đốt <code>100%</code> CPU để xử lý JSON trong lúc PostgreSQL <em>cũng đang</em> ngắc ngoải chờ đĩa 40 ms, <code>%iowait</code> sẽ in <strong><code>0%</code></strong> vì CPU chẳng rảnh giây nào! Luôn kiểm tra đĩa trực tiếp bằng <code>iostat -xz 1</code>.</p></div>

<p>Khi chạy <code>iostat -xz 1</code> trên Linux, đừng vội bị lừa bởi băng thông MB/s (<code>rkB/s</code>, <code>wkB/s</code>) &mdash; hãy nhìn ngay vào <strong>độ trễ và chiều dài hàng đợi</strong>:</p>
<ul>
  <li><strong><code>await</code> (hoặc tách thành <code>r_await</code> / <code>w_await</code> ở bản <code>sysstat</code> mới):</strong> tổng thời gian trung bình tính bằng <strong>mili-giây</strong> từ lúc yêu cầu I/O vào hàng đợi nhân tới khi đĩa làm xong (thời gian chờ hàng + thời gian phục vụ). Trên NVMe nội bộ, <code>await</code> khoẻ thường dưới <code>1&ndash;5 ms</code>; khi <code>await</code> leo lên <code>20&ndash;100+ ms</code> dưới tải, đĩa đã tắc hàng!</li>
  <li><strong><code>aqu-sz</code> (bản <code>sysstat</code> cũ ghi là <code>avgqu-sz</code>):</strong> độ dài trung bình của hàng đợi I/O đang chờ/đang chạy tại thiết bị đĩa. <code>aqu-sz</code> tăng cùng lúc với <code>await</code> tăng chính là <strong>bão hoà đĩa</strong>.</li>
  <li><strong><code>r/s</code> và <code>w/s</code> (IOPS &mdash; số thao tác đọc/ghi mỗi giây):</strong> ổ đĩa cloud (như AWS gp3 hay SSD VPS) thường chạm trần IOPS từ rất lâu trước khi chạm trần MB/s quảng cáo.</li>
  <li><strong><code>%util</code>:</strong> tỉ lệ thời gian thiết bị đĩa có <em>ít nhất một</em> yêu cầu I/O đang chạy.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Hoảng loạn khi thấy <code>%util = 100%</code> trên SSD NVMe, hoặc chủ quan thấy <code>MB/s</code> thấp trong khi <code>fsync</code> đang bóp nghẹt PostgreSQL.</strong> SSD NVMe hiện đại xử lý song song hàng chục hàng đợi I/O cùng lúc: chỉ cần lúc nào cũng có 1 yêu cầu đang chạy là <code>%util</code> đã báo gần <code>100%</code> dù <code>await</code> mới <code>0,5 ms</code> và đĩa còn dư rất nhiều sức. Ngược lại, bạn có thể chỉ ghi chưa tới <code>1 MB/s</code> nhưng toàn giao dịch nhỏ ép <code>fsync</code> liên tục là đủ làm PostgreSQL đứng bánh! Giống như xe tải giao hàng chạy 400 chuyến vượt đèn đỏ mà mỗi chuyến chỉ chở đúng 1 lá thư: thùng xe trống 99% (<code>0,6 MB/s</code>), nhưng tài xế mất 98% ca làm đứng chờ đèn đỏ (<code>await</code>).</p></div>

<p>Hãy chứng minh ngay định luật &quot;MB/s siêu nhỏ mà đĩa vẫn bão hoà 98%&quot; trên <strong>PostgreSQL 14.19 thật</strong> ở <strong>Demo 2</strong>! Dùng <code>cong-cu/pg-tam.mjs</code> (dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), ta bật PostgreSQL với <code>fsync=on</code>, <code>wal_sync_method=fsync_writethrough</code> (ép xả thật xuống phần cứng lưu trữ trên macOS, tương đương hành vi <code>fdatasync</code> bền vững trên VPS Linux), và <code>track_wal_io_timing=on</code> để chính bảng thống kê <code>pg_stat_wal</code> của PostgreSQL đo chính xác số lần <code>wal_sync</code> và tổng thời gian chờ đĩa <code>wal_sync_time</code> (ms) dưới tải thật từ <code>pgbench</code> (mô hình đóng, 8 client, 2 giây):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/02-pg-fsync-va-disk-iowait.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs đã dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
const pg = await batPgTam(PG_PORT, {
  conf: [
    &#39;fsync=on&#39;,
    &#39;wal_sync_method=fsync_writethrough&#39;,
    &#39;track_io_timing=on&#39;,
    &#39;track_wal_io_timing=on&#39;,
    &#39;shared_buffers=64MB&#39;,
  ],
});
<span class="tok-comment">// Kịch bản 1 (TRƯỚC): 1 dòng INSERT mỗi COMMIT (synchronous_commit=on)</span>
<span class="tok-comment">// Kịch bản 2 (SAU):   20 dòng INSERT mỗi COMMIT (synchronous_commit=on -&gt; GIỮ NGUYÊN độ bền ACID!)</span>
<span class="tok-comment">// Kịch bản 3 (PHỤ):   1 dòng INSERT mỗi COMMIT (synchronous_commit=off -&gt; chỉ dùng cho log/telemetry không quan trọng)</span>
const out = pg.chay(&#39;pgbench&#39;, [&#39;-n&#39;, &#39;-c&#39;, &#39;8&#39;, &#39;-j&#39;, &#39;2&#39;, &#39;-T&#39;, &#39;2&#39;, &#39;-f&#39;, scriptPath, &#39;postgres&#39;]);</code></pre>

<div class="out">PostgreSQL 14.19 (Homebrew) | fsync=on | wal_sync_method=fsync_writethrough | track_wal_io_timing=on | pgbench (-c 8 -j 2 -T 2)

Scenario                       | Rows/sec | Txn_lat(ms) | WAL_syncs | WAL_sync_ms | Avg_fsync(ms) | WAL_KB
-------------------------------+----------+-------------+-----------+-------------+---------------+-------
1. BEFORE: 1 row/tx (sync=on)  |      855 |        9.35 |       430 |      1968.5 |          4.58 |   1174
2. AFTER: 20 rows/tx (sync=on) |    14121 |       11.33 |       399 |      1922.4 |          4.82 |  18536
3. ALT: 1 row/tx (sync=off)    |    53327 |        0.15 |        74 |       452.8 |          6.12 |  72575

Batching 20 rows/tx (full ACID durability kept): throughput 16.5x higher (855 -&gt; 14121 rows/s) while keeping fsync=on.
Decoupling flush (synchronous_commit=off, telemetry only): WAL_syncs dropped 430 -&gt; 74, txn latency 9.35ms -&gt; 0.15ms.</div>

<p>Hãy nhìn thật kỹ Kịch bản 1 trong bảng số đo PostgreSQL 14.19 thật đó &mdash; một bài học đáng nhớ cả đời đi làm:</p>
<ol>
  <li><strong>98,4% thời gian chạy bị kẹt chờ đĩa trong khi chỉ ghi ~0,58 MB/s!</strong> Trong 2.000 ms (2 giây) đo, PostgreSQL tốn tới <strong><code>1.968,5 ms</code></strong> chỉ để chờ <code>430</code> cú <code>fsync</code> xả WAL (trung bình <code>Avg_fsync = 4,58 ms</code> mỗi cú), ghi ra tổng cộng có <code>1.174 KB</code> (~0,58 MB/s) và bị ghìm trần ở <code>855 dòng/giây</code> với độ trễ giao dịch trung bình <code>9,35 ms</code>. Thử kiểm định luật Little (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>) khớp từng số lẻ: <code>8 client &divide; 0,00935 giây &asymp; 855 giao dịch/giây</code>!</li>
  <li><strong>Gom 20 dòng vào một giao dịch (giữ nguyên 100% độ bền ACID):</strong> Giữ nguyên <code>fsync=on</code> và <code>synchronous_commit=on</code>, chỉ gom 20 dòng <code>INSERT</code> vào một <code>COMMIT</code>: số cú xả đĩa gần như không đổi (<code>399</code> so với <code>430</code>, <code>Avg_fsync = 4,82 ms</code>), nhưng thông lượng vọt lên gấp <strong>16,5&times;</strong> (<code>855 &rarr; 14.121 dòng/giây</code>)!</li>
  <li><strong>Đánh đổi cần nhớ &mdash; <code>synchronous_commit=off</code> vs TUYỆT ĐỐI KHÔNG tắt <code>fsync=off</code>:</strong> Kịch bản 3 cho thấy khi tách phản hồi commit khỏi cú xả WAL ngay lập tức (<code>WAL_syncs</code> giảm từ <code>430 &rarr; 74</code>, độ trễ tụt <strong>62&times;</strong> từ <code>9,35 ms &rarr; 0,15 ms</code>). Bạn chỉ được dùng <code>synchronous_commit=off</code> (nên bật riêng từng giao dịch bằng <code>SET LOCAL synchronous_commit = off</code>) cho log thống kê, đếm lượt xem hay telemetry nơi chấp nhận mất vài trăm mili-giây dữ liệu cuối nếu máy sập nguồn &mdash; <strong>không bao giờ</strong> dùng cho thanh toán hay đặt phòng lab, và <strong>tuyệt đối không</strong> tắt <code>fsync=off</code> trên production (mất điện có thể hỏng toàn bộ tệp CSDL).</li>
</ol>

<h3>5. Bắt &quot;hàng xóm ồn ào&quot; bằng tư duy <code>pidstat</code>: khi code API không hề sửa một dòng (Demo 3)</h3>

<p>Giờ tưởng tượng bạn không deploy dòng code API nào mới, vậy mà giữa bài load test (hoặc lúc 2 giờ sáng trên production), <code>p95</code> của API đột ngột tăng gấp 3 trong khi <code>%CPU</code> của chính tiến trình API lại <em>giảm đi</em>. Sao lại có chuyện ngược đời như vậy?</p>

<p>Hãy nhớ lại kiến trúc một VPS dùng chung (như chiếc VPS 6 GB RAM của <code>cuongthai.com</code> đang gánh cùng lúc nginx, Next.js, Express, PostgreSQL và Redis). Khi một tiến trình khác trên cùng máy &mdash; như cron backup, job nén ảnh/video, bản build Docker không giới hạn, hay một bài đo chạy chồng &mdash; giành sạch lõi CPU hoặc băng thông đĩa, nó trở thành <strong>hàng xóm ồn ào (noisy neighbor)</strong>. Tiến trình API của bạn bị đói suất chạy CPU trong hàng đợi hệ điều hành, nên <code>%CPU</code> riêng của nó <em>tụt xuống</em> còn độ trễ đuôi lại tăng vọt! Chỉ nhìn số liệu bên trong app Node.js thì bạn hoàn toàn mù tịt. Chạy <code>pidstat 1</code> (hoặc <code>ps</code>) ở tầng máy chủ sẽ chỉ mặt đặt tên thủ phạm trong 2 giây.</p>

<div class="note-ct"><strong>Bài học thật từ cuongthai.com:</strong> Trước đây, việc build ảnh Docker ngay trên chiếc VPS 6 GB từng khiến bản build song song bị nhân Linux giết vì hết RAM (<code>exit 137</code>), và cache build từng phình tới <code>7,6 GB</code> trên chính ổ đĩa chứa PostgreSQL (đỉnh điểm là ngày 18/08/2026 đĩa tụt còn <code>1,8 GB</code> làm chết deploy vì <code>no space left on device</code>). Chuyển việc build ảnh Docker về máy nhà (12 nhân / 31 GB) để VPS chỉ kéo ảnh về và tráo container đã triệt tiêu hoàn toàn cuộc chiến hàng xóm ồn ào đó. Ở một sự cố thật khác trên cuongthai.com, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho model AI &mdash; cho tới khi kiểm tra mới phát hiện có một <strong>phép đo khác đang chạy chồng</strong> giành tài nguyên; kiểm máy chủ trước khi đổ lỗi cho code luôn cứu bạn rất nhiều giờ.</div>

<p>Ta tái hiện chính xác hiện tượng hàng xóm ồn ào này trong <strong>Demo 3</strong> bằng <strong>ApacheBench <code>ab</code> 2.3</strong> (<em>lưu ý: <code>ab</code> chạy <strong>mô hình tải đóng</strong> &mdash; 16 kết nối chờ phản hồi rồi mới gửi tiếp, xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>; ở đây ta giữ nguyên lệnh <code>ab</code> qua 3 trạng thái máy chủ để đối chiếu công bằng</em>) kết hợp chụp <code>uptime</code> thật và <code>ps</code> theo từng PID (tương đương <code>pidstat</code> chạy được cả trên macOS lẫn Linux):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-1-60-giay/03-60s-snapshot-va-noisy-neighbor.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Bật API LabFlow như tiến trình con PID_API, rồi chạy ab 2.3 (-k -n 1200 -c 16) qua 3 pha:</span>
<span class="tok-comment">// 1. Mốc sạch (clean host) -&gt; 2. TRƯỚC (+ PID batch ồn ào) -&gt; 3. SAU (đẩy batch ra khỏi máy)</span>
const ab = spawn(&#39;/usr/sbin/ab&#39;, [&#39;-k&#39;, &#39;-n&#39;, &#39;1200&#39;, &#39;-c&#39;, &#39;16&#39;, &#96;http://127.0.0.1:&#36;{PORT}/api/v1/rooms&#96;]);
<span class="tok-comment">// Lấy mẫu %CPU và RSS từng PID mỗi 250ms (tư duy pidstat qua lệnh ps chuẩn POSIX)</span>
const raw = execFileSync(&#39;/bin/ps&#39;, [&#39;-p&#39;, list, &#39;-o&#39;, &#39;pid=,pcpu=,rss=,state=,comm=&#39;], { encoding: &#39;utf8&#39; });</code></pre>

<div class="out">Host: darwin arm64 | CPUs=10 | Load tool: ab 2.3 (CLOSED model, -k -n 1200 -c 16)
API server PID=92569 listening on http://127.0.0.1:19743/api/v1/rooms

Phase                              | RPS    | p50(ms) | p95(ms) | p99(ms) | API_%CPU | Batch_%CPU
-----------------------------------+--------+---------+---------+---------+----------+-----------
1. Baseline (clean host)           | 2778.3 |       6 |       7 |      10 |    74.1% |       0.0%
2. BEFORE (+ noisy batch PID)      | 1964.3 |       6 |      21 |      27 |    61.8% |     547.1%
3. AFTER (batch offloaded)         | 2722.3 |       5 |       8 |      11 |    63.7% |       0.0%

Snapshot uptime (Phase 2 noisy): 2:14  up 6 days, 22:32, 21 users, load averages: 14.40 15.52 16.28
Snapshot ps (Phase 2): API PID=92569 CPU=61.8% RSS=96.7MB | NOISY_BATCH PID=92575 CPU=547.1% RSS=139.2MB
Impact: API code did NOT change, yet p95 jumped 7ms -&gt; 21ms and RPS dropped 2778.3 -&gt; 1964.3; offloading batch restored p95=8ms, RPS=2722.3.</div>

<p>Đọc kỹ ba manh mối trong bảng đo thật trên:</p>
<ol>
  <li><strong>Trung vị (<code>p50</code>) gần như đứng yên, còn <code>p95</code> tăng gấp 3!</strong> Từ Pha 1 sang Pha 2, <code>p50</code> vẫn nguyên <code>6 ms</code>, nhưng <code>p95</code> vọt <strong>3,0&times;</strong> (<code>7 ms &rarr; 21 ms</code>), <code>p99</code> vọt <strong>2,7&times;</strong> (<code>10 ms &rarr; 27 ms</code>), và thông lượng tụt <strong>29,3%</strong> (<code>2.778,3 &rarr; 1.964,3 RPS</code>). Điều này nhắc lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>: tranh chấp ở tầng máy chủ luôn đánh vào độ trễ đuôi trước.</li>
  <li><strong><code>API_%CPU</code> lại GIẢM (<code>74,1% &rarr; 61,8%</code>):</strong> Không phải API làm ít việc đi &mdash; mà nó đang phải xếp hàng chờ CPU vì <code>NOISY_BATCH PID=92575</code> đốt tới <code>547,1%</code> CPU (hơn 5,4 lõi!) trên cùng máy.</li>
  <li><strong>Đọc 3 số <code>uptime</code> như kỹ sư thật:</strong> Hãy để ý dòng <code>load averages: 14.40 15.52 16.28</code> trên máy 10 lõi. Vì <code>1p (14,40) &lt; 5p (15,52) &lt; 15p (16,28)</code>, máy vốn đã có tải nền nặng và đang hơi hạ nhiệt, còn lệnh chụp <code>ps</code>/<code>pidstat</code> theo từng giây đã bắt sống ngay tiến trình đốt CPU. Vừa tách <code>NOISY_BATCH</code> ra ở Pha 3, <code>p95</code> lập tức hồi về <code>8 ms</code> và thông lượng trở lại <code>2.722,3 RPS</code>.</li>
</ol>

<h3>6. Ghép gói chụp 60 giây với k6 (VPS Linux vs máy Mac cá nhân)</h3>

<p>Khi chạy load test thật trên máy staging Linux, đừng bao giờ chỉ nhìn lướt <code>top</code> rồi nhớ bằng trí nhớ. Hãy lưu trọn một thư mục chụp đồng bộ 60 giây kèm kết quả k6/Prometheus để mọi đỉnh độ trễ đều có bằng chứng máy chủ đi kèm. Dưới đây là script bash gọn dùng trực tiếp trên máy chủ Linux (<em>không chạy trên máy soạn macOS &mdash; cần Linux + <code>sysstat</code> + <code>k6</code>; phép đo tải và chỉ số hệ điều hành tương đương đã chạy thật ở Demo 1&ndash;3 phía trên</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy staging Linux NGAY TRƯỚC khi bấm chạy k6 từ máy phát tải tách riêng</span>
RUN_DIR=&quot;perf-run-&#36;(date +%Y%m%d-%H%M%S)&quot;
mkdir -p &quot;&#36;RUN_DIR&quot;

uptime &gt; &quot;&#36;RUN_DIR/01-uptime-before.txt&quot;
nproc &gt;&gt; &quot;&#36;RUN_DIR/01-uptime-before.txt&quot;
dmesg -T | tail -n 50 &gt; &quot;&#36;RUN_DIR/02-dmesg-before.txt&quot;
free -m &gt; &quot;&#36;RUN_DIR/07-free-before.txt&quot;

<span class="tok-comment"># Chạy song song 6 bộ lấy mẫu mỗi 1 giây trong 60 giây rồi chờ tất cả đóng gọn</span>
vmstat -t 1 60 &gt; &quot;&#36;RUN_DIR/03-vmstat.txt&quot; &amp;
mpstat -P ALL 1 60 &gt; &quot;&#36;RUN_DIR/04-mpstat.txt&quot; &amp;
pidstat -u -d -w 1 60 &gt; &quot;&#36;RUN_DIR/05-pidstat.txt&quot; &amp;
iostat -xz -t 1 60 &gt; &quot;&#36;RUN_DIR/06-iostat.txt&quot; &amp;
sar -n DEV 1 60 &gt; &quot;&#36;RUN_DIR/08-sar-dev.txt&quot; &amp;
sar -n TCP,ETCP 1 60 &gt; &quot;&#36;RUN_DIR/09-sar-tcp.txt&quot; &amp;
wait

uptime &gt; &quot;&#36;RUN_DIR/10-uptime-after.txt&quot;
dmesg -T | tail -n 50 &gt; &quot;&#36;RUN_DIR/11-dmesg-after.txt&quot;
free -m &gt; &quot;&#36;RUN_DIR/12-free-after.txt&quot;
echo &quot;Đã lưu trọn bộ chụp máy chủ 60 giây tại &#36;RUN_DIR&quot;</code></pre>

<p>Vì bạn thường code trên <strong>macOS</strong> nhưng deploy lên <strong>VPS Linux</strong>, hãy lưu bảng quy đổi nhanh sau để không bị khựng khi chuyển qua lại giữa hai terminal:</p>

<pre><code class="language-bash"><span class="tok-comment"># Lệnh tương đương trên macOS khi tập đo ở máy cá nhân trước lúc SSH lên VPS Linux</span>
<span class="tok-comment"># (Lệnh tham khảo; Demo 3 ở trên đã chạy thật /usr/bin/uptime và /bin/ps trên macOS)</span>
uptime                                      <span class="tok-comment"># Có trên cả Linux &amp; macOS (nhưng macOS đo hàng đợi CPU, Linux đo R + D)</span>
vm_stat 1                                   <span class="tok-comment"># Hoạt động trang nhớ/swap trên macOS (Linux: vmstat 1 &amp; free -m)</span>
iostat -w 1                                 <span class="tok-comment"># Đĩa macOS KB/t, tps, MB/s (Linux: iostat -xz 1)</span>
ps -eo pid,pcpu,rss,state,comm -r | head    <span class="tok-comment"># Top tiến trình ăn CPU (Linux: pidstat -u 1)</span>
netstat -s -p tcp | grep -i retrans         <span class="tok-comment"># Tổng gói TCP truyền lại (Linux: sar -n TCP,ETCP 1)</span></code></pre>

<p>Chụp xong 60 giây, bạn đi đúng theo bản đồ bốn nhánh dưới đây để không bao giờ sửa mò:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>%usr</code> cao / <code>r &gt; nproc</code> (1 lõi hoặc mọi lõi)</div><div class="lz-nsub">Code của bạn hoặc PID khác đang đốt CPU. Kiểm <code>pidstat 1</code> tìm hàng xóm ồn ào trước; nếu đúng là app của mình thì đo CPU profile bằng <code>--cpu-prof</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) hoặc JFR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Bài 7.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>b</code> / <code>%iowait</code> cao + <code>iostat await</code> &amp; <code>aqu-sz</code> tăng</div><div class="lz-nsub">Nút thắt ở đĩa. Chạy <code>pidstat -d 1</code> xem ai ghi nhiều nhất, kiểm <code>pg_stat_wal</code> / checkpoint / bảng tạm trên đĩa của PostgreSQL, và gom ghi theo lô (Demo 1 &amp; Demo 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>free -m</code> cột <code>available</code> cạn + <code>vmstat si/so &gt; 0</code> hoặc OOM trong <code>dmesg</code></div><div class="lz-nsub">Áp lực RAM hoặc tráo đĩa swap (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3 &mdash; Swap</a>). Săn rò rỉ bộ nhớ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>) và xem trần bộ nhớ container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>sar retrans/s</code> / <code>active/s</code> cao HOẶC máy chủ rảnh mà p99 container vẫn vọt</div><div class="lz-nsub">Nghẽn mạng/proxy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>), HOẶC container bị bóp CPU theo cgroup mà số liệu máy chủ che mất (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>), hoặc tắc sâu trong nhân (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>).</div></div></div>
</div>

<h3>7. Tình huống &quot;Nếu&hellip; thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu&hellip; thì sao?&quot;</h4>
<ul>
  <li><strong>Nếu <code>uptime</code> in <code>load average: 18.4, 6.2, 2.1</code> trên VPS 4 vCPU, còn <code>vmstat 1</code> báo <code>us=8, sy=3, wa=82, b=14, r=1</code> thì sao?</strong> Tải đang tăng rất gắt (<code>18,4 &gt; 6,2 &gt; 2,1</code>), nhưng hầu hết là <strong>chờ đĩa không ngắt (<code>b=14</code>)</strong>, KHÔNG phải thiếu CPU! Mua thêm vCPU hay bật thêm worker Express lúc này chỉ làm hàng đợi đĩa càng nghẽn nặng hơn. Hãy kiểm ngay <code>iostat -xz 1</code>, <code>pidstat -d 1</code> và WAL/checkpoint của PostgreSQL.</li>
  <li><strong>Nếu <code>vmstat 1</code> báo <code>st=28</code> (28% steal time &mdash; thời gian bị giành CPU) trên VPS giá rẻ lúc chạy load test thì sao?</strong> <code>%steal</code> có nghĩa là lớp ảo hoá của nhà cung cấp đang cắt CPU vật lý khỏi máy ảo của bạn để cấp cho <em>khách hàng khác</em> ở chung máy vật lý. Không cách tối ưu code nào chữa được <code>%steal</code> &mdash; hãy chuyển sang gói CPU riêng (dedicated) hoặc máy chủ khoẻ hơn trước khi tin vào số đo.</li>
  <li><strong>Nếu máy chủ rảnh tới 75% (<code>id=75, wa=0</code>, <code>await=0,4 ms</code>, <code>retrans/s=0</code>), mà <code>p99</code> của API trong Docker vẫn nhảy gấp 5 thì sao?</strong> Máy chủ vật lý hoàn toàn ổn, nhưng container của bạn đang đụng <strong>trần CPU cgroup</strong> (<code>nr_throttled</code>) hoặc cạn connection pool! Lệnh <code>vmstat</code> ở tầng máy chủ không thấy chuyện container bị bóp &mdash; đó chính là chủ đề của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>.</li>
</ul>

<h4>Những sự cố thật khi tín hiệu máy chủ quyết định tốc độ xử lý</h4>
<ul>
  <li><strong>GitLab.com (31/01/2017):</strong> Lượng tải spam lớn làm bản sao PostgreSQL bị trễ nặng, kéo kỹ sư vào vòng xoáy xử lý khẩn cấp dưới áp lực &mdash; trong lúc rối đã xoá nhầm thư mục dữ liệu máy chính trong khi nhiều cơ chế sao lưu bị hỏng âm thầm, dẫn tới mất khoảng sáu giờ dữ liệu (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">bài postmortem của GitLab</a>). <em>Bài học:</em> Luôn chạy chuỗi kiểm tra chỉ-đọc trong 60 giây trước để nắm chắc trạng thái bão hoà một cách bình tĩnh trước khi gõ bất kỳ lệnh can thiệp nào.</li>
  <li><strong>AWS us-east-1 (07/12/2021):</strong> Một hoạt động tự động tăng dung lượng trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, gây nghẽn thiết bị mạng nối giữa hai mạng (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">báo cáo sự cố của AWS</a>). <em>Bài học:</em> Đừng bao giờ bỏ qua 15 giây cuối (<code>sar -n DEV</code> và <code>sar -n TCP,ETCP</code>) &mdash; nghẽn mạng có thể làm tê liệt cả hệ thống dù CPU và RAM trên máy chủ trông rất bình thường.</li>
  <li><strong>cuongthai.com (18/08/2026):</strong> Trên VPS 6 GB dùng chung, dung lượng đĩa tụt còn <code>1,8 GB</code> lúc build Next.js khiến deploy chết với lỗi <code>no space left on device</code> (trước đó cache build từng phình tới <code>7,6 GB</code> trên cùng ổ đĩa với PostgreSQL). <em>Bài học:</em> Luôn kiểm dung lượng và inode đĩa (<code>df -h</code>, <code>df -i</code> &mdash; xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>) đi cùng <code>iostat</code>, tách build nặng ra khỏi máy production và đặt lịch dọn đĩa hằng tuần.</li>
</ul>

<h4>Góc kẻ xấu: làm kẹt đĩa I/O và TCP dưới lớp vỏ &quot;CPU vẫn thấp&quot;</h4>
<p>Kẻ tấn công không cần đốt 100% CPU của bạn để đánh sập VPS. Hai kiểu phá hoại tốn rất ít băng thông nhưng lộ ngay qua bộ kiểm tra 60 giây:</p>
<ul>
  <li><strong>Khuếch đại ghi đĩa / log đồng bộ (Disk I/O Exhaustion):</strong> Bắn liên tục vào một endpoint ghi log đồng bộ, ép từng giao dịch ghi lẻ xuống CSDL (giống trần <code>855 dòng/giây</code> ở Demo 2), hoặc gửi tham số tìm kiếm buộc PostgreSQL phải sắp xếp bằng tệp tạm trên đĩa &mdash; đẩy hàng loạt tiến trình vào trạng thái <code>D</code>. Độ trễ <code>await</code> của đĩa tăng vọt, request của người dùng thật bị treo quá ngưỡng ~100&ndash;125 giây của Cloudflare (lỗi <code>524</code>), trong khi cảnh báo ngây thơ chỉ nhìn <code>CPU &gt; 80%</code> im re!</li>
  <li><strong>Tràn bảng kết nối TCP / SYN Flood:</strong> Mở hàng nghìn kết nối dở dang hoặc không tái sử dụng làm vọt <code>passive/s</code>, <code>retrans/s</code> trong <code>sar -n TCP,ETCP</code> và báo đầy bảng <code>nf_conntrack: table full</code> trong <code>dmesg</code>. (Bạn sẽ học kỹ phòng thủ tầng mạng ở <a href="/courses/ddos-protection">Chống DDoS &amp; Phòng vệ Lưu lượng</a> và vận hành mùa cao điểm ở <a href="/courses/van-hanh-he-thong-lon">Vận hành Hệ thống quy mô Triệu Người dùng</a>.)</li>
</ul>
<p><strong>Cách phòng thủ làm được ngay:</strong> đặt giới hạn tốc độ (rate limit) theo IP và tài khoản (như cách <code>cuongthai.com</code> giới hạn câu hỏi AI theo phút, theo ngày và theo IP), ghi nhật ký bất đồng bộ kèm xoay vòng log (log rotation), chặn kích thước body request ở nginx, cảnh báo cả <code>await</code> đĩa + dung lượng trống + <code>retrans/s</code> thay vì mỗi %CPU, và luôn giữ nguyên tắc pháp lý <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ bắn tải vào lab <code>127.0.0.1</code> hoặc hệ thống của mình/có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Trước khi chạy load test:</strong> Đội lập kế hoạch test ngắn được tech lead duyệt (mức RPS mục tiêu, tiêu chí đạt/không đạt lấy từ SLO như <code>p95 &lt; 200 ms</code>, lỗi <code>&lt; 0,5%</code>), báo trước lịch chạy trên staging để không ai deploy hay chạy cron backup đè lên, và kiểm tra nền máy chủ sạch (<code>uptime</code>, <code>free -m</code>, <code>df -h</code>).</li>
  <li><strong>Trong lúc chạy:</strong> Hệ thống giám sát tự động (<code>node_exporter</code> &rarr; Prometheus &rarr; Grafana, gắn dấu thời gian k6 như <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>) ghi liên tục các chỉ số đó; tuy vậy kỹ sư trực (on-call) vẫn luôn thuộc lòng chuỗi 60 giây qua SSH khi bảng Grafana bị trễ, lấy mẫu thưa (chu kỳ 15&ndash;60 giây dễ bỏ lọt cơn tắc 2 giây), hoặc chính hệ giám sát cũng đang lỗi trong sự cố.</li>
  <li><strong>Sau khi chạy:</strong> Đính kèm báo cáo hiệu năng trước/sau ngắn gọn (<code>p50/p95/p99</code> API + CPU, <code>await</code> đĩa, RAM <code>available</code>, TCP retransmit) vào PR/ticket, giữ bài smoke perf nhẹ trong CI để chặn thoái lui hiệu năng qua mỗi bản phát hành.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Em SSH vào máy chủ API Linux đang chậm và thấy <code>uptime</code> báo <code>load average: 12.5, 4.1, 1.8</code> trên máy 4 vCPU. Con số này nói lên điều gì, và lệnh tiếp theo em gõ là gì?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, tải đang <strong>tăng rất nhanh</strong> (<code>12,5 &gt; 4,1 &gt; 1,8</code>) và đã gấp hơn 3 lần số lõi (4), nghĩa là đang xếp hàng nặng. Thứ hai, trên Linux load average tính cả tiến trình chạy/chờ CPU (<code>R</code>) lẫn tiến trình ngủ chờ đĩa không ngắt (<code>D</code>), nên chưa kết luận được là nghẽn CPU hay nghẽn đĩa. Lệnh tiếp theo em chạy <code>vmstat 1</code> (bỏ dòng đầu) và <code>dmesg -T | tail</code> để xem <code>r</code> + <code>us/sy</code> cao (CPU) hay <code>b</code> + <code>wa</code> cao (đĩa), đồng thời kiểm xem OOM killer có vừa giết tiến trình nào không.</li>
      <li><em>Câu đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao em phải bỏ dòng đầu của <code>vmstat 1</code>?&quot; &rarr; Vì dòng 1 là trung bình cộng dồn từ lúc máy chủ khởi động, không phản ánh giây hiện tại.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;load 12,5 trên 4 lõi nghĩa là CPU đang 300%, cần nâng thêm CPU ngay&quot; &mdash; bỏ quên hoàn toàn trạng thái <code>D</code> chờ đĩa của Linux.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm Backend] &quot;Bài load test trên staging thấy <code>p95</code> nhảy từ 15 ms lên 180 ms, nhưng %CPU chỉ 12% còn <code>%iowait</code> lên 65%. Bạn xác minh đĩa chậm thế nào, và nếu <code>iostat</code> chỉ ghi có 1 MB/s thì sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>%iowait</code> cao chỉ là manh mối (CPU đang rảnh trong lúc có I/O đĩa chờ). Em chạy <code>iostat -xz 1</code> (đọc từ dòng 2) để kiểm <code>await</code> (ms), <code>aqu-sz</code> (hàng đợi đĩa) và <code>w/s</code> (IOPS), cộng thêm <code>pidstat -d 1</code> xem tiến trình nào đang ghi. Chỉ 1 MB/s vẫn dư sức bóp nghẹt đĩa nếu app hoặc PostgreSQL ép hàng trăm cú <code>fsync</code> nhỏ mỗi giây (<code>w/s</code> và <code>await</code> cao). Hướng sửa là gom giao dịch/ghi theo lô hoặc đưa log không quan trọng sang bất đồng bộ, rồi đo lại trước/sau.</li>
      <li><em>Câu đào sâu &quot;vì sao&quot;:</em> &quot;Có khi nào đĩa rất chậm mà <code>%iowait</code> vẫn bằng 0% không?&quot; &rarr; Có: khi CPU đang bận 100% làm việc khác, CPU không hề rảnh nên <code>%iowait</code> báo 0% dù <code>await</code> đĩa đang rất cao.</li>
      <li><em>Lỗi hay gặp:</em> Nói &quot;1 MB/s quá nhỏ so với SSD nên chắc chắn không phải lỗi đĩa&quot; &mdash; nhầm giữa băng thông tuần tự (MB/s) với độ trễ <code>fsync</code>/IOPS.</li>
    </ul>
  </li>
  <li><strong>[Mid-level Backend / DevOps] &quot;Đang load test, <code>p95</code> của API Node.js tăng gấp 3 trong khi <code>%CPU</code> của chính nó lại tụt từ 74% xuống 62%. Code không hề đổi. Nêu hai nguyên nhân ở tầng máy chủ.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> (1) Một <strong>hàng xóm ồn ào</strong> trên cùng VPS (cron backup, build Docker, worker nặng) đang chiếm sạch CPU khiến API phải xếp hàng chờ lịch CPU &mdash; bắt bằng <code>pidstat 1</code> và <code>vmstat 1</code> (<code>r &gt; nproc</code>). (2) Bị máy chủ vật lý giành CPU (<strong><code>%steal</code></strong> trong <code>vmstat 1</code>) trên VPS dùng chung, hoặc nghẽn I/O/tầng dưới (xả đĩa PostgreSQL hay rớt gói TCP trong <code>sar -n TCP,ETCP 1</code>) làm API phải ngủ chờ lâu hơn (tăng chuyển ngữ cảnh tự nguyện).</li>
      <li><em>Câu đào sâu &quot;vì sao&quot;:</em> &quot;Nếu <code>pidstat</code> không thấy hàng xóm nào và <code>%id</code> toàn máy là 75%, mà container Docker vẫn chậm thì kiểm gì?&quot; &rarr; Kiểm chỉ số bị bóp CPU cgroup (<code>nr_throttled</code>) của container (Bài 10.2).</li>
      <li><em>Lỗi hay gặp:</em> Chỉ nhìn bảng điều khiển trong app Node.js rồi tưởng máy phát tải lỗi vì thấy %CPU giảm.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / SRE] &quot;Trên máy chủ dùng ổ NVMe SSD, <code>iostat -xz 1</code> báo <code>%util = 100%</code> vào giờ cao điểm. Bạn có báo động nâng cấp ổ cứng ngay không?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không &mdash; trên Linux, <code>%util</code> chỉ đo tỉ lệ thời gian có <em>ít nhất một</em> yêu cầu I/O đang chạy, vốn sinh ra cho đĩa quay cơ một hàng đợi. Ổ NVMe nhiều hàng đợi song song vẫn hay báo <code>%util = 100%</code> ngay cả khi <code>await</code> chỉ <code>0,5 ms</code> và còn rất nhiều dư địa. Em kiểm tra <code>r_await</code>/<code>w_await</code>, <code>aqu-sz</code> và xem SLO độ trễ của API/CSDL có thật sự suy giảm không rồi mới kết luận bão hoà đĩa.</li>
      <li><em>Câu đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao tự động lưu bằng chứng máy chủ 60 giây trong các bài load test định kỳ mà không phải SSH tay?&quot; &rarr; Kết hợp Prometheus/<code>node_exporter</code> độ phân giải cao gắn nhãn thời gian k6, kèm script tự thu gói <code>sysstat</code> lưu theo mã lượt chạy khi cần soi đỉnh ngắn dưới vài giây.</li>
      <li><em>Lỗi hay gặp:</em> Đặt cảnh báo gây nhiễu trên <code>disk_util &gt; 90%</code> thay vì cảnh báo theo SLO độ trễ và <code>await</code>/hàng đợi đĩa.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tái hiện nghẽn CPU vs chờ xả đĩa <code>fsync</code>:</strong> Chạy <code>node chay/perf-10-1-60-giay/01-cpu-vs-iowait-tai-thuc.mjs</code> trên máy của bạn. Đối chiếu <code>Proc%usr</code>, <code>VolCtx</code> và <code>p95</code> qua 3 pha. Sau đó sửa chu kỳ xả lô trong <code>batchFlusher</code> (từ <code>40</code> ms xuống <code>10</code> ms) rồi chạy lại để quan sát số lần <code>flush</code> đổi thế nào trong khi <code>p95</code> vẫn rất thấp.</li>
  <li><strong>Đo thật bão hoà <code>fsync</code> WAL trên PostgreSQL:</strong> Bảo đảm <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> chạy được trên máy bạn, rồi chạy <code>node chay/perf-10-1-60-giay/02-pg-fsync-va-disk-iowait.mjs</code>. Sửa <code>generate_series(1, 20)</code> trong biến <code>sqlBatch</code> thành <code>generate_series(1, 50)</code> và chạy lại: ghi lại <code>Rows/sec</code> và <code>WAL_syncs</code> thay đổi ra sao trong khi vẫn giữ nguyên <code>fsync=on</code> và <code>synchronous_commit=on</code>.</li>
  <li><strong>Bắt tại trận hàng xóm ồn ào:</strong> Chạy <code>node chay/perf-10-1-60-giay/03-60s-snapshot-va-noisy-neighbor.mjs</code>. Xác nhận ở Pha 2: <code>p50</code> hầu như không đổi nhưng <code>p95</code>/<code>p99</code> nhảy vọt và <code>API_%CPU</code> lại giảm, sau đó hồi phục hoàn toàn ở Pha 3.</li>
  <li><strong>Tập chạy bộ 60 giây trên Linux (tuỳ chọn với Docker):</strong> Nếu máy bạn có Docker Desktop hoặc VPS Linux, mở một container Ubuntu tạm (hoặc SSH vào staging của chính bạn) và chạy thử <code>uptime</code>, <code>vmstat 1 5</code>, <code>iostat -xz 1 3</code>, <code>free -m</code>, tự tay gạch bỏ dòng 1 của <code>vmstat</code> và <code>iostat</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có bảng số đo trước/sau từ chính máy mình của cả 3 script, chứng minh được (a) Pha 2 có <code>Proc%usr</code> thấp + <code>VolCtx</code> cao và giảm <code>p95</code> trên 5&times; ở Pha 3, (b) gom lô PostgreSQL tăng <code>Rows/sec</code> trên 10&times; khi vẫn giữ <code>fsync=on</code>, và (c) Pha 2 bắt được PID hàng xóm ồn ào qua <code>ps</code> rồi hồi phục ở Pha 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Load average (tải trung bình trên Linux)</span><span class="v">Trung bình trượt hàm mũ 1p/5p/15p của cả tiến trình đang chạy/chờ CPU (<code>R</code>) lẫn tiến trình ngủ chờ đĩa không ngắt (<code>D</code>).</span></div>
  <div class="kv"><span class="k">Uninterruptible sleep (trạng thái ngủ không ngắt <code>D</code>)</span><span class="v">Trạng thái chờ trong nhân (thường do <code>fsync</code> đĩa/WAL hoặc NFS) làm load average tăng vọt dù CPU vẫn rảnh.</span></div>
  <div class="kv"><span class="k"><code>%iowait</code> (thời gian CPU rảnh chờ I/O)</span><span class="v">Tỉ lệ thời gian CPU rảnh đồng thời có ít nhất 1 yêu cầu đĩa đang chờ &mdash; chỉ là manh mối, không tự kết luận được đĩa chậm.</span></div>
  <div class="kv"><span class="k"><code>await</code> &amp; <code>aqu-sz</code> (độ trễ &amp; hàng đợi đĩa)</span><span class="v">Thời gian hoàn thành I/O trung bình (ms) và độ dài hàng đợi đĩa trong <code>iostat -xz 1</code>; tín hiệu thật của bão hoà đĩa.</span></div>
  <div class="kv"><span class="k">Context switch tự nguyện vs cưỡng bức</span><span class="v">Tiến trình tự nhường CPU để chờ đĩa/khoá (<code>cswch/s</code>) khác với bị hệ điều hành cắt ngang do tranh CPU (<code>nvcswch/s</code>).</span></div>
  <div class="kv"><span class="k"><code>%steal</code> (thời gian bị giành CPU ảo hoá)</span><span class="v">Thời gian máy ảo muốn chạy nhưng máy chủ vật lý cấp CPU cho khách hàng khác ở cùng máy.</span></div>
  <div class="kv"><span class="k">Noisy neighbor (hàng xóm ồn ào)</span><span class="v">Tiến trình hoặc dịch vụ dùng chung máy chủ/VPS ngốn CPU, RAM hay đĩa khiến độ trễ đuôi của API bạn tăng vọt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Khi profile code và kế hoạch SQL đều ổn mà <code>p95</code> load test vẫn vượt SLO, hãy chạy <strong>danh sách 10 lệnh trong 60 giây của Brendan Gregg</strong> để phân loại nhanh CPU, RAM, đĩa và mạng trong một phút.</li>
  <li>Luôn <strong>bỏ qua dòng 1</strong> của <code>vmstat 1</code>, <code>mpstat 1</code>, <code>pidstat 1</code> và <code>iostat -xz 1</code> &mdash; dòng đầu tiên là trung bình từ lúc khởi động máy, không phải giây đang chạy tải.</li>
  <li>Trên Linux, <strong>load average đếm <code>R + D</code></strong> (chờ CPU + ngủ chờ đĩa không ngắt), nên tải cao đi kèm %CPU thấp là dấu hiệu chờ đĩa chứ không phải thiếu lõi CPU.</li>
  <li>Đừng tin <code>%iowait</code>, băng thông <code>MB/s</code> hay <code>%util</code> NVMe một mình: xác nhận bão hoà đĩa bằng <code>await</code> + <code>aqu-sz</code> của <code>iostat</code> và <code>pg_stat_wal</code> của PostgreSQL (Demo 2 chứng minh chỉ <code>~0,58 MB/s</code> commit lẻ ép <code>fsync</code> đã nghẽn <code>98,4%</code> thời gian, gom lô tăng <code>16,5&times;</code>).</li>
  <li>Dùng <code>pidstat 1</code> (hoặc <code>ps</code>) để bắt <strong>hàng xóm ồn ào</strong> trên máy dùng chung: một tiến trình chạy nền nặng có thể làm <code>p95</code> API tăng gấp 3 trong khi <code>%CPU</code> của chính API lại giảm (Demo 3).</li>
  <li>Nếu toàn bộ máy chủ trông rảnh và khoẻ mà <code>p99</code> container vẫn nhảy vọt, chuyển thẳng sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a> để kiểm tra giới hạn CPU cgroup và bộ nhớ container.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; The USE Method</span><span class="lc-sub">Tài liệu gốc về phương pháp Utilization, Saturation, Errors cùng bảng lệnh Linux cho CPU, RAM, đĩa và mạng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Cách nối bốn tín hiệu vàng ở tầng dịch vụ với bão hoà tài nguyên máy chủ trong load test và vận hành thật.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL &mdash; pgbench</span><span class="lc-sub">Hướng dẫn chạy kịch bản đo giao dịch SQL tuỳ biến như Demo 2 để kiểm tra tác động của WAL fsync và gom lô.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server &mdash; Tài liệu công cụ ab (ApacheBench)</span><span class="lc-sub">Tài liệu các cờ -k, -n, -c và cách đọc bảng phân vị cho phép đo tải mô hình đóng như Demo 3.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tham chiếu os.loadavg(), process.cpuUsage(), process.resourceUsage() và perf_hooks.monitorEventLoopDelay() dùng trong Demo 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Container limits: CPU throttling, memory limits and OOM|||10.2 — Giới hạn container: bị bóp CPU, giới hạn bộ nhớ và OOM",
      slug: "perf-10-2-container",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải mã cgroups v2 (cpu.max, memory.high, memory.max), đo thật cách nr_throttled làm p99 nhảy vọt dù CPU máy rảnh, phân biệt Exit 134 vs OOM Exit 137 vs Exit 137 do tắt chậm, và bóc trần điểm mù của docker stats so với memory.peak và Prometheus/cAdvisor.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 &middot; Lesson 10.2 &middot; The host, containers and the network path</span>
<h2>Container limits decide your tail latency: how CFS CPU throttling spikes p99 on an idle host, what Exit 137 really means, and why docker stats hides spikes</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a>, you checked the Linux host in 60 seconds and saw 80% idle CPU, clean disk latency, and zero TCP retransmits &mdash; yet your Dockerized API still failed its <code>p99</code> SLO under load, or vanished overnight with <code>Exited (137)</code> while <code>docker stats</code> looked calm. That happens because <strong>containers do not see the whole server; they live inside Linux cgroup cages</strong>. In this lesson, you will decode <strong>cgroups v2</strong> CPU quotas, measure how <code>nr_throttled</code> multiplies <code>p99</code> while host CPU sits idle, separate true OOM <code>Exit 137</code> from V8 heap <code>Exit 134</code> and slow-shutdown <code>Exit 137</code> with real OS signals, and expose the blind spots of <code>docker stats</code> versus real cgroup peak and throttling counters.</p>

<h3>1. Why a healthy, idle host can still produce terrible p99 inside a container</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 &mdash; Limits, restart policies and healthchecks</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2 &mdash; Who the OOM killer picks</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Operating Systems 12.2 &mdash; cgroup v2 by hand: memory.max, cpu.max, pids.max and io.max</a>: you already know how to pass <code>--memory</code>/<code>--cpus</code> flags in Docker and how Linux cgroups enforce hard ceilings and trigger the OOM killer. Here we do <strong>not</strong> repeat basic Docker syntax or OOM-score mechanics &mdash; we focus on <strong>how container limits distort latency and failures under a live load test</strong>: measuring <code>nr_throttled</code> tail spikes, separating true OOM from false-alarm <code>Exit 137</code>, and replacing misleading <code>docker stats</code> snapshots with real cgroup and Prometheus metrics.</p></div>

<p><strong>Haven&#39;t taken Docker or Operating Systems yet?</strong> A Docker container is not a separate virtual machine with its own hardware; it is just a regular Linux process (or group of processes) wrapped in two kernel features: <strong>namespaces</strong> (which control what the process can <em>see</em>, like its own process list and filesystem) and <strong>cgroups</strong> (<em>control groups</em>, which control how much CPU, memory, and I/O the process is allowed to <em>use</em>). When you run <code>docker run --cpus=&quot;0.5&quot; --memory=&quot;512m&quot;</code>, Docker simply writes two numbers into the Linux kernel&#39;s cgroup files for that container.</p>

<p>Think of a <strong>shared food-court kitchen with a strict stove-timer meter</strong>. The food court has 10 gas stoves (a 10-core host server), and 9 of them are completely empty (host CPU is 90% idle!). However, your pho stall bought a budget ticket that allows only <strong>50 minutes of total burner time per 100-minute block</strong>. If you have 4 cooks who each turn on a burner at the same time to handle a lunch rush, together they burn <code>4 &times; 12.5 = 50</code> burner-minutes in just <strong>12.5 minutes of wall-clock time</strong>. The meter clicks shut immediately &mdash; and <em>all four cooks stand frozen for the remaining 87.5 minutes</em>, even while 9 stoves right next to them sit unused! Your average flame usage looks modest, yet every unlucky customer who arrived at minute 13 waits nearly a full block. That is <strong>container CPU throttling</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Orchestrator / Compose</span><span class="lz-v">You declare <code>cpus: &quot;0.5&quot;</code> and <code>memory: 512M</code> in <code>docker-compose.yml</code> (or <code>resources.limits</code> in Kubernetes).</span></div>
<div class="lz-layer"><span class="lz-k">Linux cgroups v2</span><span class="lz-v">Docker writes <code>50000 100000</code> into <code>/sys/fs/cgroup/cpu.max</code> and <code>536870912</code> bytes into <code>memory.max</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Kernel Enforcers</span><span class="lz-v"><strong>CFS Bandwidth Control</strong> freezes all threads once CPU quota hits 0 until the next 100 ms tick; <strong>OOM Killer</strong> sends <code>SIGKILL</code> (Exit 137) if memory hits <code>memory.max</code> and cannot be reclaimed.</span></div>
<div class="lz-layer"><span class="lz-k">App Runtime Inside</span><span class="lz-v">Node.js (V8 GC + libuv worker threads) or Spring Boot (JVM GC + Tomcat threads) runs inside that cage &mdash; often unaware of the limit unless configured properly (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Lesson 7.3</a>).</span></div>
</div>

<h3>2. cgroups v2 and CPU quota: how <code>--cpus=&quot;0.5&quot;</code> becomes a 100 ms stop-and-go clock</h3>

<p>When engineers put <code>cpus: &quot;0.5&quot;</code> on an Express or Spring Boot container, most picture a CPU core smoothly slowed down to 50% clock speed. <strong>Linux does not slow down your CPU clock.</strong> Instead, the Linux Completely Fair Scheduler (<strong>CFS</strong>) enforces CPU limits using a <strong>time-sliced quota bucket</strong> (see also <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-4-da-loi">Operating Systems 3.4 &mdash; Multi-core and container CPU limits</a>):</p>

<ul>
  <li><strong>Period (<code>100000</code> &mu;s = 100 ms by default):</strong> Every 100 milliseconds, the kernel refills your container&#39;s CPU bucket.</li>
  <li><strong>Quota (<code>--cpus &times; period</code>):</strong> For <code>--cpus=&quot;0.5&quot;</code>, the bucket holds <strong>50,000 &mu;s (50 ms)</strong> of cumulative CPU time across <em>all</em> threads in the container. On cgroups v2, <code>/sys/fs/cgroup/cpu.max</code> literally reads <code>50000 100000</code> (on older cgroups v1, <code>cpu.cfs_quota_us = 50000</code> and <code>cpu.cfs_period_us = 100000</code>).</li>
  <li><strong>Throttling (the silent freeze):</strong> The moment all threads combined consume <code>50 ms</code> of CPU time inside the current <code>100 ms</code> window, the kernel <strong>pauses every runnable thread in the container</strong> until the 100 ms clock ticks over. That pause increments <code>nr_throttled</code> by 1 and adds the frozen microseconds to <code>throttled_usec</code> in <code>cpu.stat</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 &rarr; 12.5 ms</span><span class="lz-t">Multi-thread burst burns quota</span><span class="lz-d">4 threads (e.g., Node main loop + V8 GC + libuv crypto/zlib, or 4 JVM threads) run in parallel on 4 host cores, consuming <code>4 &times; 12.5 = 50 ms</code> CPU time in 12.5 ms wall time.</span></div>
<div class="lz-step"><span class="lz-k">12.5 ms</span><span class="lz-t">Quota hits 0 &rarr; CFS freeze</span><span class="lz-d">The kernel marks the cgroup throttled (<code>nr_throttled += 1</code>) and removes ALL container threads from the CPU run queue &mdash; even though 9 host cores are idle!</span></div>
<div class="lz-step"><span class="lz-k">12.5 &rarr; 100 ms</span><span class="lz-t">87.5 ms dead stall = p99 spike</span><span class="lz-d">New HTTP requests arriving at 15 ms sit completely frozen in the socket buffer for 85 ms, adding pure waiting latency to <code>p95</code> and <code>p99</code>.</span></div>
<div class="lz-step"><span class="lz-k">100 ms</span><span class="lz-t">New period refills 50 ms</span><span class="lz-d">Threads wake up together, process the queued burst, and immediately risk burning the next 50 ms quota in 12.5 ms again!</span></div>
</div>

<p>Crucially, separate <strong>CPU quota (hard limit)</strong> from <strong>CPU weight / shares (soft guarantee)</strong>:</p>
<table>
<thead>
<tr><th>Setting</th><th>Docker / Compose</th><th>cgroups v2 file</th><th>Behavior when host CPU is 80% idle</th><th>When to use</th></tr>
</thead>
<tbody>
<tr><td><strong>CPU Quota (Hard Limit)</strong></td><td><code>--cpus=&quot;0.5&quot;</code> or <code>limits.cpus</code></td><td><code>cpu.max</code> (<code>50000 100000</code>)</td><td><strong>Still freezes container</strong> after 50 ms/100 ms &mdash; wastes idle host cores and spikes <code>p99</code></td><td>Noisy batch jobs (ffmpeg, builds, scrapers) that must never starve other services</td></tr>
<tr><td><strong>CPU Weight (Soft Priority)</strong></td><td><code>--cpu-shares=512</code></td><td><code>cpu.weight</code> (1&ndash;10000, default 100)</td><td><strong>Zero throttling!</strong> Container freely bursts onto idle cores; priority only applies during real host contention</td><td>Latency-sensitive APIs (Express, Next.js, Spring Boot) on a shared VPS</td></tr>
</tbody>
</table>

<p>On a real Linux host running Docker (cgroup v2, default on Ubuntu 22.04+/24.04+), here are the exact commands to inspect a container&#39;s CPU quota and throttling counters live during a load test (<em>not executed on this macOS authoring host &mdash; requires Linux + Docker; equivalent 100 ms CFS quota behavior and counters run live in Demo 1 below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on a Linux VPS/staging host while k6 or ab is hitting your container</span>
<span class="tok-comment"># 1. Check effective CPU quota &amp; period configured in Docker</span>
docker inspect labflow-api --format &#39;NanoCpus={{.HostConfig.NanoCpus}} CpuQuota={{.HostConfig.CpuQuota}} CpuPeriod={{.HostConfig.CpuPeriod}} CpuShares={{.HostConfig.CpuShares}}&#39;

<span class="tok-comment"># 2. Read live cgroup v2 CPU quota and throttling counters INSIDE the container</span>
docker exec labflow-api cat /sys/fs/cgroup/cpu.max
<span class="tok-comment"># Example output: &quot;50000 100000&quot; (= 0.5 vCPU) or &quot;max 100000&quot; (= no hard CPU limit)</span>

docker exec labflow-api cat /sys/fs/cgroup/cpu.stat
<span class="tok-comment"># Look at three key lines (cgroup v2):</span>
<span class="tok-comment">#   nr_periods      &lt;-- total active 100ms periods elapsed</span>
<span class="tok-comment">#   nr_throttled    &lt;-- how many periods hit the quota wall and froze!</span>
<span class="tok-comment">#   throttled_usec  &lt;-- total microseconds all threads spent frozen waiting for refill</span>
<span class="tok-comment"># Throttled ratio = (delta nr_throttled) / (delta nr_periods) * 100%</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Thinking <code>--cpus=&quot;0.5&quot;</code> slows down one core smoothly, or trusting <code>os.cpus().length</code> inside a container.</strong> Even inside a single-threaded Node.js container, V8 spawns background threads for garbage collection and JIT compilation, and libuv spawns a 4-thread pool (<code>UV_THREADPOOL_SIZE=4</code>) for crypto, zlib, DNS, and file I/O. Worse, <code>os.cpus().length</code> in Node.js still returns the <em>host&#39;s</em> total logical cores (e.g., 12 on a 12-core server), so a naive <code>cluster.fork()</code> loop spawns 12 Node processes inside a <code>0.5 vCPU</code> cage &mdash; causing 12 workers to burn the 50 ms quota in ~4 ms and stay frozen for 96 ms! Always size workers from an explicit env var (e.g., <code>WEB_CONCURRENCY</code>) or container-aware <code>os.availableParallelism()</code> on modern runtimes, and verify <code>nr_throttled</code> under load.</p></div>

<h3>3. How <code>nr_throttled</code> spikes p99 while host CPU is idle (Demo 1)</h3>

<p>Let us prove this with real numbers! Because our authoring host runs macOS arm64 (no Linux kernel cgroupfs), <strong>Demo 1</strong> runs a real <code>node:http</code> API server on <code>127.0.0.1:19735</code> executing real CPU work (<code>crypto.pbkdf2Sync</code>) under an <strong>open-model</strong> bursty load generator (<code>10 waves &times; 8 concurrent requests every 300 ms = 80 requests/phase</code>, modeling a real browser page load firing 8 parallel API calls without coordinated omission from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). Inside the server, <code>CfsQuotaGate</code> measures actual OS CPU time via <code>process.cpuUsage()</code> and enforces the exact Linux 100 ms CFS quota rule, incrementing <code>nr_periods</code>, <code>nr_throttled</code>, and <code>throttled_time</code> while simultaneously recording 1-second polled CPU% (just like <code>docker stats</code>). On Linux Docker, the kernel enforces this exact freeze transparently without any app code.</p>

<p>We test three phases back to back:</p>
<ol>
  <li><strong>Phase 1 (BEFORE):</strong> Tight <code>0.5 vCPU</code> quota (<code>50 ms / 100 ms</code>) with 4-thread bursts (like V8 GC + libuv or a 4-thread JVM pool).</li>
  <li><strong>Phase 2 (AFTER A &mdash; Raise quota, zero code change):</strong> Same traffic and same CPU cost, raising quota to <code>2.0 vCPU</code> (<code>200 ms / 100 ms</code>).</li>
  <li><strong>Phase 3 (AFTER B &mdash; Keep <code>0.5 vCPU</code>, cut per-request CPU &amp; burst):</strong> Same tight <code>0.5 vCPU</code> budget, trimming per-request CPU work and avoiding 4-thread spikes.</li>
</ol>

<p><em>All numbers below were measured on the authoring machine (macOS arm64, Node 26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/01-cfs-quota-throttling-p99.mjs (core excerpt)</span>
<span class="tok-comment">// Models Linux cgroups v2 cpu.max (&lt;quota_us&gt; 100000) on a real node:http server (127.0.0.1:19735)</span>
async runCpuWork(workFn, parallelThreads = 1) {
  this._advancePeriods(performance.now());
  while (this.quotaMs !== null &amp;&amp; this.usedInPeriodMs &gt;= this.quotaMs) {
    if (!this.throttledThisPeriod) {
      this.throttledThisPeriod = true;
      this.nrThrottled += 1;
    }
    const waitMs = Math.max(2, this.periodStart + PERIOD_MS - performance.now());
    this.throttledMs += waitMs;
    await new Promise((r) =&gt; setTimeout(r, waitMs));
    this._advancePeriods(performance.now());
  }
  const cpuBefore = process.cpuUsage();
  workFn(); <span class="tok-comment">// real crypto.pbkdf2Sync work</span>
  const cpuDelta = process.cpuUsage(cpuBefore);
  const accountedCpuMs = ((cpuDelta.user + cpuDelta.system) / 1000) * parallelThreads;
  this.usedInPeriodMs += accountedCpuMs;
  this.totalCpuMs += accountedCpuMs;
  <span class="tok-comment">// If this burst crossed quotaMs mid-period, freeze remaining work until next 100ms tick</span>
  if (this.quotaMs !== null &amp;&amp; this.usedInPeriodMs &gt; this.quotaMs) {
    if (!this.throttledThisPeriod) { this.throttledThisPeriod = true; this.nrThrottled += 1; }
    const waitMs = Math.max(2, this.periodStart + PERIOD_MS - performance.now());
    this.throttledMs += waitMs;
    await new Promise((r) =&gt; setTimeout(r, waitMs));
    this._advancePeriods(performance.now());
  }
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | Host CPUs=10
Load model: OPEN MODEL (10 waves x 8 reqs every 300ms = 80 reqs/phase, CFS period=100ms)

Phase                                  | Quota        | p50(ms) | p95(ms) | p99(ms) | nr_thr/per | Thr%  | AvgCPU(1c) | HostCPU%
---------------------------------------+--------------+---------+---------+---------+------------+-------+------------+---------
1. BEFORE (0.5 vCPU, 4-thread burst)   | 50ms/100ms   |   107.8 |   201.1 |   201.3 |      20/25 | 80.0% |      44.9% |     4.5%
2. AFTER A (raise limit -&gt; 2.0 vCPU)   | 200ms/100ms  |    22.1 |    39.7 |    45.0 |       0/10 |  0.0% |      46.9% |     4.7%
3. AFTER B (0.5 vCPU, trim CPU/burst)  | 50ms/100ms   |     7.7 |    14.9 |    16.2 |       0/10 |  0.0% |       3.4% |     0.3%

1-second polled CPU% (docker stats view) vs real throttled_ms:
  1. BEFORE (0.5 vCPU, 4-thread burst): 1s_polls=[45%, 47%, 38%] | throttled_time=5437ms
  2. AFTER A (raise limit -&gt; 2.0 vCPU): 1s_polls=[52%, 40%, 37%] | throttled_time=0ms
  3. AFTER B (0.5 vCPU, trim CPU/burst): 1s_polls=[4%, 3%, 3%] | throttled_time=0ms

Impact: Raise quota 0.5-&gt;2.0 vCPU cut p99 201.3ms -&gt; 45.0ms (4.5x faster), nr_throttled 20 -&gt; 0.
Impact: Trim burst/CPU inside 0.5 vCPU cut p99 201.3ms -&gt; 16.2ms (12.4x faster), nr_throttled 20 -&gt; 0.</div>

<p>Read Phase 1 and Phase 2 side by side &mdash; this is one of the most eye-opening patterns in backend performance engineering:</p>
<ol>
  <li><strong>The &quot;idle host, terrible p99&quot; illusion:</strong> In Phase 1, the 10-core host is <strong>95.5% idle</strong> (<code>HostCPU% = 4.5%</code>), and even the container&#39;s 1-second <code>docker stats</code> CPU reading stays comfortably below half a core (<code>1s_polls = [45%, 47%, 38%]</code>). Yet <strong>80.0% of active 100 ms periods were throttled</strong> (<code>20/25</code>), piling up <code>5,437 ms</code> of frozen wait time and pushing <code>p99</code> to <strong><code>201.3 ms</code></strong>!</li>
  <li><strong>Raising the CPU quota with zero code change (Phase 2):</strong> Average CPU usage stayed almost identical (<code>44.9% &rarr; 46.9%</code>, <code>1s_polls = [52%, 40%, 37%]</code>), yet removing the throttling wall (<code>nr_throttled: 20 &rarr; 0</code>) slashed <code>p99</code> by <strong>4.5&times;</strong> (<code>201.3 ms &rarr; 45.0 ms</code>) and <code>p50</code> by <strong>4.9&times;</strong> (<code>107.8 ms &rarr; 22.1 ms</code>)!</li>
  <li><strong>When your budget forbids raising CPU limits (Phase 3):</strong> If you are on a tight VPS and must keep <code>0.5 vCPU</code>, optimizing the hot CPU path and avoiding multi-thread bursts dropped <code>nr_throttled</code> to <code>0/10</code> and cut <code>p99</code> by <strong>12.4&times;</strong> (<code>201.3 ms &rarr; 16.2 ms</code>).</li>
</ol>

<h3>4. Memory limits, <code>memory.high</code> vs <code>memory.max</code>, Exit 137 and the OOM killer (Demo 2)</h3>

<p>Unlike CPU (which is <em>compressible</em>: the kernel can pause you for 80 ms and let you keep running), <strong>memory is incompressible</strong> once reclaimed page cache runs out. You already met the basics of OOM killing in <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 &mdash; Limits and exit code 137</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1 &mdash; Exit code 137 and kernel logs</a>. Under a load test, however, memory limits hurt you in <strong>two stages</strong>:</p>

<ul>
  <li><strong>Stage 1 &mdash; Silent slowdown at <code>memory.high</code> (soft throttle / direct reclaim):</strong> On cgroups v2, if a container crosses its soft limit (<code>memory.high</code>) or approaches <code>memory.max</code>, the kernel does not kill it immediately. First, it forces allocating threads into <strong>direct memory reclaim</strong> (scanning and evicting clean file page cache, or swapping if swap is enabled). Your container stays alive, <code>OOMKilled</code> is still <code>false</code>, yet <code>p99</code> jumps violently and <code>memory.pressure</code> (PSI &mdash; Pressure Stall Information) climbs!</li>
  <li><strong>Stage 2 &mdash; Instant silent death at <code>memory.max</code> (OOM Killer &rarr; <code>SIGKILL</code> = Exit 137):</strong> Once anonymous memory (V8 heap, Node <code>Buffer</code>s, JVM heap/Metaspace/thread stacks, child subprocesses) plus non-reclaimable kernel slabs reaches <code>memory.max</code> and reclaim fails, the Linux kernel invokes the cgroup <strong>OOM killer</strong>. It sends <strong><code>SIGKILL</code> (signal 9)</strong> &mdash; a non-catchable signal that terminates the process instantly with no <code>finally</code> block, no graceful log flush, and no heap snapshot. Unix shells encode death by signal <code>N</code> as exit code <code>128 + N</code>, so <code>128 + 9 = 137</code>.</li>
</ul>

<p>Now here is the trap that burns junior and mid-level engineers every single week: <strong><code>Exit 137</code> means &quot;killed by <code>SIGKILL</code>&quot; &mdash; it does NOT automatically mean OOM!</strong> When you run <code>docker stop</code> or <code>docker compose up -d</code> during a deploy, Docker sends <code>SIGTERM</code> (signal 15) and waits <code>stop_grace_period</code> (default <strong>10 seconds</strong>). Watch out for Linux&#39;s <strong>PID 1 signal rule</strong> here: if Node.js runs as PID 1 (<code>CMD [&quot;node&quot;, &quot;server.js&quot;]</code>) <em>without</em> registering a <code>SIGTERM</code> handler, the Linux kernel ignores <code>SIGTERM</code> completely &mdash; so the container does <strong>not</strong> exit <code>143</code>; it hangs for the full 10 seconds until Docker forcefully sends <code>SIGKILL</code>, producing the <em>exact same</em> <strong><code>Exit 137</code></strong> even if memory usage was tiny! (Node only exits <code>143</code> on unhandled <code>SIGTERM</code> when running as non-PID 1, e.g., behind <code>tini</code> / <code>--init</code> or a shell; by contrast, JVM/Spring Boot installs its own <code>SIGTERM</code> handler, runs its shutdown hooks &mdash; including <code>server.shutdown=graceful</code> &mdash; and normally exits <code>143</code> when done, only hitting <code>137</code> if shutdown hangs past <code>stop_grace_period</code>.)</p>

<p>Let us prove all four real OS process lifecycles live in <strong>Demo 2</strong> (<code>chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs</code>, port <code>19741</code>). Watch closely how Scenario A (V8 JS heap limit), Scenario B (off-heap <code>Buffer</code> container OOM), Scenario C (slow shutdown timeout &mdash; NOT OOM!), and Scenario D (fixed graceful shutdown) behave with real POSIX signals on Node 26.8.1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs (core excerpt)</span>
<span class="tok-comment">// Spawns 4 real child HTTP servers on 127.0.0.1:19741 and captures exact POSIX signal + exit code</span>
<span class="tok-comment">// A: --max-old-space-size=64, fills JS objects -&gt; V8 aborts itself with SIGABRT (128+6 = Exit 134)</span>
<span class="tok-comment">// B: --max-old-space-size=64, allocates 24MB native Buffers -&gt; heapUsed stays tiny (~4.5MB), RSS breaches 160MB -&gt; SIGKILL (Exit 137, OOMKilled=true)</span>
<span class="tok-comment">// C: Ignores SIGTERM while request hangs -&gt; supervisor sends SIGKILL after grace timeout -&gt; Exit 137 (OOMKilled=false!)</span>
<span class="tok-comment">// D: Handles SIGTERM with server.close() -&gt; drains cleanly and exits 0</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | CPUs=10
Testing 4 real child-process lifecycles on 127.0.0.1:19741

Scenario                                     | Signal  | Exit | OOMKilled | LastRSS(MB) | LastHeap(MB) | LastExt(MB)
---------------------------------------------+---------+------+-----------+-------------+--------------+------------
A. V8 JS Heap hit (--max-old-space-size=64)  | SIGABRT |  134 | false     |       131.8 |         84.9 |        2.2
B. Native Buffer OOM (RSS &gt;= 160MB cap)      | SIGKILL |  137 | true      |       163.2 |          4.5 |      122.2
C. Slow shutdown &gt; grace period (NOT OOM!)   | SIGKILL |  137 | false     |        41.3 |          4.8 |        2.2
D. AFTER fix: SIGTERM handler + clean drain  | none    |    0 | false     |        41.7 |          4.8 |        2.2

Diagnostic trace observed by parent:
  [A] exit=134 (SIGABRT): FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
  [B] exit=137 (SIGKILL): killed silently by SIGKILL (container RSS limit breached)
  [C] exit=137 (SIGKILL): killed silently by SIGKILL (exceeded stop_grace_period)
  [D] exit=0 (none): graceful exit(0) after draining in-flight HTTP

Key proof: Both [B] (true OOM) and [C] (slow shutdown) produce Exit 137 (128+9 SIGKILL) — ONLY OOMKilled + dmesg separates them.</div>

<p><strong>Why did Scenario A print <code>LastHeap = 84.9 MB</code> when we set <code>--max-old-space-size=64</code>?</strong> The flag is working as intended: <code>--max-old-space-size=64</code> caps only V8&#39;s <em>old-space</em> region, whereas <code>process.memoryUsage().heapUsed</code> (<code>LastHeap</code>) sums old-space together with V8&#39;s <em>new-space</em> (young generation), <em>map/code space</em>, and <em>large-object space</em> &mdash; so total <code>heapUsed</code> naturally climbs to ~85 MB right before V8 aborts with <code>Exit 134</code>.</p>

<p>Look at three huge takeaways straight from that real OS table:</p>
<ol>
  <li><strong>Scenario A vs Scenario B (why <code>--max-old-space-size</code> is necessary but NOT sufficient):</strong> In Scenario A, JS objects hit V8&#39;s 64 MB old-space limit, so V8 aborted cleanly with <strong><code>Exit 134</code> (<code>SIGABRT</code>)</strong> and printed a clear <code>FATAL ERROR</code> message. In Scenario B, we kept the <em>exact same</em> <code>--max-old-space-size=64</code> flag, yet allocating native <code>Buffer</code>s kept <code>LastHeap</code> at a tiny <strong><code>4.5 MB</code></strong> while <code>LastExt</code> surged to <code>122.2 MB</code> and <code>LastRSS</code> crossed <code>160 MB</code> &rarr; <strong><code>Exit 137</code> (<code>SIGKILL</code>)</strong>! Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a> (Node.js) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Lesson 7.3</a> (JVM native memory): always leave headroom inside <code>memory.max</code> for off-heap buffers, native addons (<code>sharp</code>, Prisma engine), thread stacks, and child processes!</li>
  <li><strong>Scenario B vs Scenario C (same Exit 137, completely different root causes):</strong> Both exited with <strong><code>137</code></strong> (<code>SIGKILL</code>). In Scenario C, RAM was a calm <code>41.3 MB</code>, and <code>OOMKilled = false</code>! Never spend three hours hunting a memory leak before running <code>docker inspect</code> and <code>dmesg</code>!</li>
  <li><strong>Scenario D (the clean fix):</strong> Adding a <code>SIGTERM</code> handler that calls <code>server.close()</code> drains active HTTP requests and exits <strong><code>0</code></strong> cleanly during rolling deploys.</li>
</ol>

<div class="note-ct"><strong>Two different <code>Exit 137</code> incidents on cuongthai.com:</strong> Both kinds of <code>Exit 137</code> actually happened on cuongthai.com&#39;s single 6 GB VPS! First, running parallel Docker/Next.js builds directly on the VPS triggered genuine OS <strong>OOM kills (<code>exit 137</code>)</strong>, which is why builds were moved to the 12-core / 31 GB home machine so the VPS only pulls and swaps containers. Second, on <strong>06/07/2026</strong>, two push-triggered deploy workflows raced while recreating the backend container, leaving behind <code>Exited (137)</code> and an orphan container &mdash; a <em>deploy lifecycle</em> kill, not a memory leak &mdash; fixed by disabling deploy-on-push and running a single serialized manual deploy script. Always check <code>OOMKilled</code> and deploy logs before guessing!</div>

<p>Keep this verification table bookmarked whenever a container dies during a load test or deployment:</p>
<table>
<thead>
<tr><th>Exit Code</th><th>Signal</th><th>Likely Cause</th><th>10-second verification on Linux host</th></tr>
</thead>
<tbody>
<tr><td><code>134</code></td><td><code>SIGABRT</code> (6)</td><td>V8 JS heap limit hit (<code>--max-old-space-size</code>) or native C++ abort</td><td><code>docker logs --tail 50 &lt;name&gt;</code> &rarr; shows <code>JavaScript heap out of memory</code></td></tr>
<tr><td><code>137</code></td><td><code>SIGKILL</code> (9)</td><td><strong>Case 1:</strong> Cgroup or host OOM Killer</td><td><code>docker inspect &lt;name&gt; --format &#39;{{.State.OOMKilled}}&#39;</code> prints <code>true</code>; <code>dmesg -T | grep -i -E &#39;oom|killed&#39;</code> shows exact PID + RSS</td></tr>
<tr><td><code>137</code></td><td><code>SIGKILL</code> (9)</td><td><strong>Case 2:</strong> <code>docker stop</code> / deploy timeout (NOT OOM!)</td><td><code>OOMKilled</code> is <code>false</code>, <code>dmesg</code> is clean; check missing <code>SIGTERM</code> handler (Node as PID 1 ignores <code>SIGTERM</code> &rarr; hangs into <code>137</code>) or stuck drain exceeding <code>stop_grace_period</code></td></tr>
<tr><td><code>143</code></td><td><code>SIGTERM</code> (15)</td><td><strong>Node (non-PID 1):</strong> killed immediately by unhandled <code>SIGTERM</code> (behind shell/<code>tini</code>; as PID 1 Node ignores <code>SIGTERM</code> &rarr; <code>137</code>).<br><strong>JVM / Spring Boot:</strong> normal exit after running shutdown hooks (including <code>server.shutdown=graceful</code>).</td><td><code>OOMKilled</code> is <code>false</code>. For Node (non-PID 1): add <code>process.on(&#39;SIGTERM&#39;, ...)</code> to drain in-flight HTTP. For JVM/Spring Boot: <code>143</code> after <code>docker stop</code> is normal &mdash; check logs to confirm graceful drain completed.</td></tr>
<tr><td><code>0</code></td><td>None</td><td>Clean graceful shutdown</td><td>Zero dropped requests during rolling deploy</td></tr>
</tbody>
</table>

<p>Below is a production-ready <code>docker-compose.yml</code> resource block pairing safe container limits with runtime memory awareness and graceful shutdown (<em>illustrative Docker Compose config &mdash; not executed on this macOS authoring host; runtime exit behavior and heap sizing were verified live in Demo 2 above and in Lessons 6.5 / 7.3</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (production-safe resource pattern for a 6 GB VPS like cuongthai.com)</span>
services:
  labflow-api:
    image: ghcr.io/your-org/labflow-api:sha-a1b2c3d
    stop_grace_period: 30s
    environment:
      <span class="tok-comment"># Leave ~35-40% headroom inside 512M for V8 code/semi-space, Buffers, Prisma engine, OS libs (Lesson 6.5)</span>
      NODE_OPTIONS: &quot;--max-old-space-size=320&quot;
      UV_THREADPOOL_SIZE: &quot;4&quot;
      <span class="tok-comment"># For Spring Boot containers instead of Node.js (Lesson 7.3):</span>
      <span class="tok-comment"># JAVA_TOOL_OPTIONS: &quot;-XX:MaxRAMPercentage=65.0 -XX:MaxDirectMemorySize=64m -XX:+ExitOnOutOfMemoryError&quot;</span>
    deploy:
      resources:
        limits:
          <span class="tok-comment"># Give burst headroom (or omit hard CPU limit on dedicated API VPS and use cpu_shares)</span>
          cpus: &quot;2.0&quot;
          memory: 512M
        reservations:
          cpus: &quot;0.5&quot;
          memory: 256M</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Assuming <code>--max-old-space-size=320</code> guarantees zero <code>Exit 137</code> inside a <code>512M</code> container, or blaming OOM for every <code>Exit 137</code>.</strong> As Demo 2 Scenario B proved, native <code>Buffer</code>s, image processing (<code>sharp</code>), TLS buffers, Prisma&#39;s query engine binary, and spawned child processes (<code>ffmpeg</code>, <code>pg_dump</code>) sit <em>outside</em> V8&#39;s old-space limit and still count toward cgroup <code>memory.max</code>. Conversely, forgetting a <code>SIGTERM</code> handler on PID 1 (or having a stuck handler, as Scenario C proved) also produces <code>Exit 137</code> with <code>OOMKilled=false</code>. Always verify <code>docker inspect ... .State.OOMKilled</code> and <code>dmesg</code> first.</p></div>

<h3>5. <code>docker stats</code> vs the real numbers: why terminal dashboards hide spikes (Demo 3)</h3>

<p>During a load test, almost every developer opens a second terminal and types <code>docker stats</code>. It looks clean and live &mdash; and it <strong>systematically hides the exact spikes that break production</strong>. Here are four concrete reasons why <code>docker stats</code> lies during load testing:</p>

<ol>
  <li><strong>Coarse ~1&ndash;2 second polling misses transient spikes:</strong> <code>docker stats</code> samples point-in-time usage roughly once every 1&ndash;2 seconds. A 150 ms burst (a large report export, a batch JSON parse, or a short-lived worker subprocess) can spike container memory by <code>+250 MB</code> and vanish <em>between</em> two terminal refreshes &mdash; until one day two bursts overlap and trigger an &quot;inexplicable&quot; OOM kill while <code>docker stats</code> looked completely flat!</li>
  <li><strong><code>CPU %</code> is NOT &quot;% of your container limit&quot;:</strong> <code>docker stats</code> reports CPU as a percentage of <em>one host core</em> (so a container using 2 cores prints <code>200%</code>). Worse, as Demo 1 proved, a container throttled on <code>80%</code> of its 100 ms periods can print a calm <code>45%</code> in <code>docker stats</code> because 1-second averaging erases 80 ms freezes!</li>
  <li><strong><code>MEM USAGE</code> hides cache and cgroup v1/v2 accounting differences:</strong> On cgroup v2, <code>docker stats</code> computes <code>MEM USAGE = memory.current - inactive_file</code> (subtracting easily reclaimable page cache), while older cgroup v1 tools subtracted total <code>cache</code>. That means active file cache, tmpfs files (<code>/tmp</code> inside a container!), and kernel slab memory can push you toward OOM differently from what you expect &mdash; and <code>docker stats</code> never separates anonymous memory from file cache.</li>
  <li><strong>No high-water mark or event history:</strong> <code>docker stats</code> never displays cgroup v2 <strong><code>memory.peak</code></strong> (the highest memory the container EVER touched since startup), <strong><code>cpu.stat</code> <code>nr_throttled</code></strong>, or <strong><code>memory.events</code> <code>oom_kill</code></strong>.</li>
</ol>

<p>Let us prove the polling blind spot live in <strong>Demo 3</strong> (<code>chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs</code>, port <code>19742</code>). Our LabFlow API spawns short-lived export subprocesses (just like running a report generator, PDF renderer, or <code>pg_dump</code> inside a container, where Linux cgroups account memory across the <em>entire process tree</em>!). We send two short waves of 2 concurrent <code>/export</code> requests timed between 1.5-second <code>docker stats</code> polls, comparing <strong>BEFORE</strong> (materializing <code>96 MB</code> whole buffers per subprocess) vs <strong>AFTER</strong> (streaming in reusable <code>64 KB</code> chunks):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs (core excerpt)</span>
<span class="tok-comment">// Compares coarse 1.5s docker-stats polling vs true container-tree peak (cgroup v2 memory.peak model)</span>
<span class="tok-comment">// BEFORE: each /export subprocess materializes 96MB in RAM (two 48MB Buffers) then exits</span>
<span class="tok-comment">// AFTER:  each /export subprocess streams the exact same 96MB in reusable 64KB chunks</span>
const pollTimer = setInterval(() =&gt; {
  const cur = currentCgroupMB(); <span class="tok-comment">// parent RSS + active child RSS (cgroup tree accounting)</span>
  if (cur &gt; pollMaxCgroupMB) pollMaxCgroupMB = cur;
  pollSamples.push(cur.toFixed(1));
}, 1500);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Workload: 2 waves x 2 concurrent /export subprocesses (96MB each) between 1500ms polls

Mode                           | p50(ms) | p95(ms) | PollMax(1.5s) | TruePeak(memory.peak) | MissedSpike
-------------------------------+---------+---------+---------------+-----------------------+------------
BEFORE (96MB whole-buffer/sub) |    66.2 |    75.6 |       45.7 MB |              311.0 MB |  +265.3 MB
AFTER  (64KB streaming chunks) |    54.9 |    55.8 |       45.6 MB |              117.9 MB |   +72.3 MB

1.5s poll history BEFORE (docker stats view): [41.6, 44.5, 45.7] MB
1.5s poll history AFTER  (docker stats view): [41.5, 44.3, 45.6] MB

Blind spot in BEFORE: 1.5s poll max=45.7 MB vs container-tree peak=311.0 MB (missed +265.3 MB spike!).
After streaming fix: container-tree peak dropped 311.0 MB -&gt; 117.9 MB (2.6x lower peak), p95 75.6ms -&gt; 55.8ms.</div>

<p>Stare at those two numbers in BEFORE &mdash; they explain dozens of &quot;ghost OOM&quot; mysteries:</p>
<ul>
  <li><strong>The 1.5-second <code>docker stats</code> view stayed completely flat:</strong> <code>[41.6, 44.5, 45.7] MB</code>! If you only stared at <code>docker stats</code> during the load test, you would happily size this container to <code>--memory=256m</code> thinking you had <code>5&times;</code> headroom.</li>
  <li><strong>The true container-tree peak hit <code>311.0 MB</code></strong> &mdash; missing a <strong><code>+265.3 MB</code> spike</strong>! In a real <code>256 MB</code> Docker container, that exact burst gets sniped by the OOM killer (<code>Exit 137</code>) on the very first concurrent export wave!</li>
  <li><strong>After switching to 64 KB streaming chunks (AFTER):</strong> Container-tree peak dropped <strong>2.6&times;</strong> (<code>311.0 MB &rarr; 117.9 MB</code>, safely inside a <code>256 MB</code> budget), and <code>p95</code> dropped from <code>75.6 ms &rarr; 55.8 ms</code> at the same time!</li>
</ul>

<p>So what should you trust instead of <code>docker stats</code>? Use direct <strong>cgroup v2 files</strong> during SSH triage, and <strong>cAdvisor + Prometheus</strong> during automated load tests and production monitoring:</p>

<table>
<thead>
<tr><th>Question during load test</th><th>Misleading <code>docker stats</code> column</th><th>True Linux cgroup v2 source</th><th>cAdvisor / Prometheus metric</th></tr>
</thead>
<tbody>
<tr><td>Is CPU being throttled?</td><td><code>CPU %</code> (hides 80 ms freezes in 1s avg)</td><td><code>/sys/fs/cgroup/cpu.stat</code> (<code>nr_throttled</code>, <code>throttled_usec</code>)</td><td><code>rate(container_cpu_cfs_throttled_periods_total[1m]) / rate(container_cpu_cfs_periods_total[1m])</code></td></tr>
<tr><td>How close to OOM am I <em>right now</em>?</td><td><code>MEM USAGE / LIMIT</code> (hides breakdown)</td><td><code>memory.current</code> minus <code>inactive_file</code> in <code>memory.stat</code> (check <code>anon</code> vs <code>file</code>)</td><td><code>container_memory_working_set_bytes / container_spec_memory_limit_bytes</code></td></tr>
<tr><td>Did a brief spike nearly kill us?</td><td>Not shown at all!</td><td><code>/sys/fs/cgroup/memory.peak</code> (high-water mark since start)</td><td><code>container_memory_max_usage_bytes</code></td></tr>
<tr><td>Did soft reclaim or OOM fire?</td><td>Not shown at all!</td><td><code>/sys/fs/cgroup/memory.events</code> (<code>high</code>, <code>max</code>, <code>oom</code>, <code>oom_kill</code>) &amp; <code>memory.pressure</code></td><td><code>increase(container_oom_events_total[15m])</code></td></tr>
</tbody>
</table>

<p>Here are the exact one-liners to read real cgroup v2 files on Linux and the exact PromQL queries to put next to your k6 <code>p99</code> panel in Grafana (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>) (<em>reference commands/PromQL &mdash; not executed on this macOS authoring host, requires Linux cgroups v2 / Prometheus; equivalent peak and throttling tracking ran in Demos 1 and 3 above</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Read true cgroup v2 memory &amp; CPU health inside a Linux container (replaces trusting docker stats)</span>
docker exec labflow-api sh -c &#39;
  echo &quot;=== CPU ===&quot;; cat /sys/fs/cgroup/cpu.max; cat /sys/fs/cgroup/cpu.stat
  echo &quot;=== MEM ===&quot;; echo &quot;max=&#36;(cat /sys/fs/cgroup/memory.max) current=&#36;(cat /sys/fs/cgroup/memory.current) peak=&#36;(cat /sys/fs/cgroup/memory.peak)&quot;
  echo &quot;=== EVENTS ===&quot;; cat /sys/fs/cgroup/memory.events
  echo &quot;=== ANON vs FILE ===&quot;; grep -E &quot;^(anon|file|inactive_file|slab) &quot; /sys/fs/cgroup/memory.stat
&#39;

<span class="tok-comment"># PromQL 1: % of CFS periods throttled (alert/investigate if &gt; 5-10% during p99 spikes)</span>
100 * rate(container_cpu_cfs_throttled_periods_total{name=&quot;labflow-api&quot;}[1m])
    / clamp_min(rate(container_cpu_cfs_periods_total{name=&quot;labflow-api&quot;}[1m]), 1)

<span class="tok-comment"># PromQL 2: Working-set memory ratio vs container hard limit (warn &gt; 80%, critical &gt; 90%)</span>
100 * container_memory_working_set_bytes{name=&quot;labflow-api&quot;}
    / container_spec_memory_limit_bytes{name=&quot;labflow-api&quot;}</code></pre>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Host looks idle (Lesson 10.1), yet API p99 spikes</div><div class="lz-nsub">Immediately check <code>cpu.stat</code> (<code>nr_throttled / nr_periods</code>). If &gt;5&ndash;10%, raise <code>cpu.max</code> (or switch to <code>cpu.weight</code>) or cut multi-thread CPU bursts (Demo 1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Container restarted with Exit 137</div><div class="lz-nsub">Run <code>docker inspect ... .State.OOMKilled</code> + <code>dmesg -T | tail</code>. If <code>false</code>, fix missing <code>SIGTERM</code> drain / deploy race (Demo 2C&rarr;2D), NOT memory!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>OOMKilled=true</code> while <code>docker stats</code> looked low</div><div class="lz-nsub">Read <code>memory.peak</code> and <code>memory.stat</code> (<code>anon</code> vs <code>file</code>), then hunt transient buffers/subprocesses (Demo 3) or heap leaks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No throttling, no OOM, yet container still stalls</div><div class="lz-nsub">Check <code>memory.events</code> (<code>high</code> reclaim stalls) and <code>memory.pressure</code>; if clean, move to kernel tracing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a>) or proxy/network (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Sizing production containers from a quick glance at <code>docker stats</code> during a calm smoke test.</strong> As Demo 3 proved, <code>docker stats</code> polling every 1&ndash;2 seconds can read <code>45.7 MB</code> while a 100 ms concurrent export wave hits <code>311.0 MB</code>. Always read <code>memory.peak</code> after a realistic spike test (and add 30&ndash;50% headroom) before locking in <code>memory.max</code>.</p></div>

<h3>6. &quot;What if...&quot;, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three &quot;What if...&quot; drills</h4>
<ul>
  <li><strong>What if you run a Node.js <code>cluster</code> app (using <code>os.cpus().length</code> on an 8-core host) inside a <code>0.5 vCPU</code> / <code>512 MB</code> container?</strong> You instantly spawn 8 Node workers inside a cage built for half a core and 512 MB: RAM multiplies by 8&times; (~320+ MB idle before a single request!) and all 8 workers race to burn the 50 ms CPU quota in ~6 ms, locking <code>nr_throttled</code> near 100%. Always bind worker count to an explicit env variable sized to the container&#39;s real quota.</li>
  <li><strong>What if you remove <code>memory.max</code> from every container on your 6 GB VPS so &quot;nothing ever gets Exit 137&quot;?</strong> That makes things <em>far worse</em>! One leaking Express endpoint or runaway export will consume all 6 GB of VPS RAM until the <strong>host-level OOM killer</strong> wakes up &mdash; and because the host OOM killer targets whichever process has the highest memory score (<code>oom_score</code>, see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">Operating Systems 8.3</a>), it very often kills <strong>PostgreSQL</strong> instead of your leaking app! Always keep <code>memory.max</code> on app containers so a leak stays inside its own blast radius.</li>
  <li><strong>What if you set <code>memory: 512M</code> and add <code>memswap_limit: 2G</code> (swap) so the container stops OOM-crashing?</strong> Instead of failing fast and restarting cleanly in 2 seconds, the container begins paging active heap to disk swap (<code>si</code>/<code>so &gt; 0</code> in <code>vmstat</code> from Lesson 10.1). API latency explodes from 20 ms to multi-second stalls, backing up nginx and hitting Cloudflare&#39;s ~100&ndash;125 s timeout (error <code>524</code>) for every user!</li>
</ul>

<h4>Real incidents tied to hard resource ceilings</h4>
<ul>
  <li><strong>Cloudflare (18 November 2025):</strong> A ClickHouse permission change caused a Bot Management feature file to return duplicate rows and nearly double in size, crossing a hard pre-allocated 200-feature limit inside the FL2 Rust proxy where an unhandled <code>unwrap()</code> triggered widespread 5xx errors starting at 11:20 UTC (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare outage postmortem</a>). <em>Lesson:</em> Any hard resource ceiling &mdash; whether a pre-allocated buffer cap or a container <code>memory.max</code> &mdash; needs input validation, utilization alerts before the wall, and graceful rejection (like HTTP <code>413</code> / backpressure) rather than sudden crashes.</li>
  <li><strong>cuongthai.com (6 GB VPS builds &amp; 06/07/2026 deploy race):</strong> Building Next.js containers in parallel on the 6 GB VPS triggered genuine OOM <code>exit 137</code> kills (solved by building on a 12-core / 31 GB home machine and only pulling images on the VPS), whereas the 06/07/2026 <code>Exited (137)</code> + orphan container came from two push-triggered deploys racing each other (solved by a single serialized manual deploy script). <em>Lesson:</em> Isolate heavy build workloads from production containers, and always distinguish OOM <code>137</code> from lifecycle <code>137</code>.</li>
</ul>

<h4>The attacker&#39;s angle: Container OOM amplification &amp; CPU-quota starvation</h4>
<p>Small containers with strict limits create two easy targets for low-bandwidth application-layer DoS attacks (you will study network and traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>):</p>
<ul>
  <li><strong>Memory-spike OOM crash-loop:</strong> If an endpoint loads an entire uploaded file, huge JSON body, or 96 MB export into RAM (like Demo 3 BEFORE), an attacker sending just 4&ndash;6 concurrent requests can spike container RSS past <code>memory.max</code>, forcing an instant <code>Exit 137</code> OOM kill and keeping your service stuck in restart loops (<code>502 Bad Gateway</code>) using almost zero bandwidth!</li>
  <li><strong>CPU-quota starvation:</strong> If an unthrottled endpoint runs heavy CPU work (unbounded search/regex, synchronous hashing, large image resize) inside a tight <code>0.5 vCPU</code> container, a handful of malicious requests per second burns the 50 ms quota in the first 15 ms of every 100 ms period &mdash; freezing legitimate users for 85% of wall time while host-level CPU alarms stay silent!</li>
</ul>
<p><strong>Defenses you can apply today:</strong> cap request payload size at both nginx (<code>client_max_body_size</code>) and Express (<code>express.json({ limit: &#39;100kb&#39; })</code>), stream large exports/uploads in fixed chunks (Demo 3 AFTER), bound concurrency on heavy worker pools, rate-limit expensive endpoints per IP and per user (just like <code>cuongthai.com</code> caps AI questions), and remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only ever load-test your own <code>127.0.0.1</code> lab or authorized staging environments.</p>

<h3>How companies do this in practice</h3>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Mirror limits on staging</span><span class="lz-d">Never run load tests on unlimited staging containers while production has <code>0.5 vCPU / 512M</code> limits &mdash; you will miss throttling and OOM until launch day.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Watch cgroup metrics beside k6</span><span class="lz-d">Put Prometheus/cAdvisor <code>nr_throttled</code> %, <code>working_set / limit</code>, and <code>oom_events</code> right next to k6 <code>p95</code>/<code>p99</code> in Grafana (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Right-size CPU vs Memory</span><span class="lz-d">Always set explicit <code>memory.max</code> + matched runtime caps (<code>--max-old-space-size</code> / <code>MaxRAMPercentage</code>) and <code>SIGTERM</code> drain; for latency-sensitive APIs, give generous CPU burst headroom (many Kubernetes SRE teams set CPU <code>requests</code> without tight CPU <code>limits</code> &mdash; you will study this in <a href="/courses/kubernetes">Kubernetes</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Approve &amp; guard regressions</span><span class="lz-d">Attach before/after <code>p99</code>, <code>nr_throttled</code>, and <code>memory.peak</code> tables to PRs and run scheduled staging load tests plus CI smoke perf gates before peak events (studied further in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>).</span></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;A Docker container on staging died with <code>Exited (137)</code>. Does that prove the app has a memory leak? What do you run first?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> No. <code>137</code> equals <code>128 + 9</code>, which only proves the container was terminated by <code>SIGKILL</code>. It can be an OOM kill, <em>or</em> Docker force-killing a container that failed to exit within <code>stop_grace_period</code> (10s) after <code>SIGTERM</code>, or someone running <code>docker kill</code>. First I run <code>docker inspect &lt;container&gt; --format &#39;{{.State.OOMKilled}}&#39;</code> and <code>dmesg -T | grep -i oom</code> to confirm whether OOM actually fired.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;Why did you check <code>dmesg</code> if <code>docker inspect</code> already has <code>OOMKilled</code>?&quot; &rarr; Because if a <em>child subprocess</em> inside the container got OOM-killed while PID 1 survived, or if the host OOM killer acted, <code>dmesg</code> and <code>/sys/fs/cgroup/memory.events</code> record the exact killed PID, RSS, and cgroup event even when <code>OOMKilled</code> can be misleading.</li>
      <li><em>Common mistake:</em> Immediately jumping into heap snapshots without checking <code>OOMKilled</code>, wasting hours on what was actually a missing <code>SIGTERM</code> handler during deploy.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 years Backend] &quot;During a load test, host CPU is 80% idle and <code>docker stats</code> shows <code>45%</code> CPU for our API container, yet <code>p99</code> jumped from 40 ms to 200 ms. What is happening and how do you prove it?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Classic <strong>CFS CPU quota throttling</strong>. Because cgroups enforce CPU limits in 100 ms periods (e.g., <code>50 ms / 100 ms</code> for <code>0.5 vCPU</code>), multi-thread bursts (V8 GC, libuv, JVM threads, or bursty request waves) exhaust the 50 ms quota early in the window and freeze the container for the rest of the 100 ms period &mdash; even while host cores sit idle and 1-second <code>docker stats</code> averages look below 50%. I prove it by reading <code>/sys/fs/cgroup/cpu.stat</code> (<code>nr_throttled / nr_periods</code> and <code>throttled_usec</code>) or cAdvisor&#39;s <code>container_cpu_cfs_throttled_periods_total</code>, then re-measuring after raising the CPU quota or trimming CPU bursts.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;What is the difference between <code>--cpus</code> and <code>--cpu-shares</code>?&quot; &rarr; <code>--cpus</code> sets a hard <code>cpu.max</code> quota that throttles even on an idle host; <code>--cpu-shares</code> sets a soft <code>cpu.weight</code> priority that only limits the container when host CPU is actually contended.</li>
      <li><em>Common mistake:</em> Saying &quot;CPU is only 45%, so CPU cannot be the bottleneck&quot; &mdash; forgetting 1-second averaging and 100 ms CFS windows.</li>
    </ul>
  </li>
  <li><strong>[Mid-level Backend / DevOps] &quot;We set <code>NODE_OPTIONS=--max-old-space-size=256</code> on a Node.js container with <code>--memory=512m</code>, yet it still died with <code>Exit 137</code> (<code>OOMKilled=true</code>) while V8 <code>heapUsed</code> was under 30 MB. How is that possible?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <code>--max-old-space-size</code> only caps V8&#39;s JavaScript old-space heap (hitting it causes <code>Exit 134</code> <code>SIGABRT</code>, not <code>137</code>). Linux cgroup <code>memory.max</code> counts <em>all</em> non-reclaimable memory across the container&#39;s entire process tree: off-heap Node <code>Buffer</code>s / <code>ArrayBuffer</code>s (<code>external</code>), native C++ libraries (<code>sharp</code>, Prisma engine), thread stacks, tmpfs files, and spawned subprocesses (like <code>ffmpeg</code> or export workers). I would inspect <code>process.memoryUsage().external</code> / <code>arrayBuffers</code>, check <code>/sys/fs/cgroup/memory.peak</code> and <code>memory.stat</code>, and replace whole-buffer reads with streaming chunks.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;Why didn&#39;t <code>docker stats</code> show the spike before it died?&quot; &rarr; Because <code>docker stats</code> polls coarsely (~1&ndash;2s) and misses short-lived spikes between ticks, whereas cgroup <code>memory.peak</code> and kernel accounting track every page allocation continuously.</li>
      <li><em>Common mistake:</em> Lowering <code>--max-old-space-size</code> to <code>128 MB</code>, which only increases GC pauses without stopping off-heap <code>Buffer</code> or subprocess OOMs.</li>
    </ul>
  </li>
  <li><strong>[3+ years / SRE] &quot;Should you always set hard CPU limits and hard Memory limits on every production web API container? Walk through the trade-offs.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> <strong>Memory limits: YES, almost always</strong> &mdash; because memory is incompressible, an unbounded container can trigger the host-level OOM killer and take down critical neighbors like PostgreSQL on the same node. Match runtime heap limits (<code>--max-old-space-size</code> / <code>MaxRAMPercentage</code>) with 30&ndash;40% headroom and disable container swap so pods fail fast instead of thrashing. <strong>Hard CPU limits: be careful</strong> &mdash; tight <code>cpu.max</code> limits on multi-threaded, bursty web APIs cause severe CFS throttling <code>p99</code> spikes even on idle nodes. Many SRE teams guarantee baseline CPU via <code>cpu.weight</code> / Kubernetes <code>requests.cpu</code> while setting generous CPU limits (or omitting hard CPU limits on trusted API tiers, keeping strict limits only on noisy batch/untrusted workloads) and alerting on throttled-period ratio.</li>
      <li><em>Follow-up &quot;why&quot; probe:</em> &quot;What risk do you accept if you omit hard CPU limits on API pods?&quot; &rarr; A runaway infinite loop or traffic spike in one API pod could briefly contend with co-located pods on the same node, which you mitigate using proper <code>cpu.weight</code>/<code>requests</code> ratios, horizontal autoscaling, and isolating batch jobs onto separate nodes.</li>
      <li><em>Common mistake:</em> Treating CPU and Memory limits as identical &quot;always set tight limits on both&quot; without distinguishing compressible vs incompressible resources.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Reproduce CFS CPU throttling vs host idle:</strong> Run <code>node chay/perf-10-2-container/01-cfs-quota-throttling-p99.mjs</code> on your machine. Verify that Phase 1 prints low <code>AvgCPU(1c)</code> and <code>HostCPU%</code> yet high <code>nr_thr/per</code> and <code>p99</code>. Then edit <code>quotaMs</code> in Phase 1 from <code>50</code> to <code>100</code> (simulating <code>1.0 vCPU</code>) and change <code>parallelThreads</code> from <code>4</code> to <code>2</code>; re-run and record how <code>nr_throttled</code> and <code>p99</code> respond.</li>
  <li><strong>Compare Exit 134, OOM Exit 137, false-alarm Exit 137, and Exit 0:</strong> Run <code>node chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs</code>. Notice Scenario B (<code>LastHeap</code> tiny, <code>LastExt</code> large &rarr; <code>Exit 137</code>) vs Scenario C (<code>LastRSS</code> tiny, <code>OOMKilled=false</code> &rarr; STILL <code>Exit 137</code>). To make Scenario C exit <code>0</code> cleanly, apply <strong>both</strong> changes together: replace the <code>SIGTERM</code> handler in the <code>slow_shutdown</code> branch with <code>server.close(() =&gt; process.exit(0))</code> <strong>and</strong> raise Scenario C&#39;s <code>stopGraceMs</code> above <code>5000</code> (e.g., <code>6000</code>, because <code>/work</code> takes <code>5000 ms</code> to finish &mdash; doing only one still triggers <code>SIGKILL</code> / <code>Exit 137</code>).</li>
  <li><strong>Catch the <code>docker stats</code> memory blind spot:</strong> Run <code>node chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs</code>. Compare <code>PollMax(1.5s)</code> vs <code>TruePeak(memory.peak)</code> in <code>before_buffer</code> vs <code>after_stream</code>.</li>
  <li><strong>Optional real Docker cgroup v2 check (on your own Mac Docker Desktop / Linux VPS):</strong> Start a disposable container with <code>docker run --rm --cpus=&quot;0.5&quot; --memory=&quot;256m&quot; node:22-alpine node -e &quot;const t=Date.now(); while(Date.now()-t&lt;3000){} console.log(require(&#39;fs&#39;).readFileSync(&#39;/sys/fs/cgroup/cpu.stat&#39;,&#39;utf8&#39;))&quot;</code> and watch <code>nr_throttled</code> climb right in front of your eyes!</li>
</ol>
<p><strong>Done when:</strong> You have recorded your own before/after outputs from all three scripts showing (a) raising <code>quotaMs</code> or reducing <code>parallelThreads</code> eliminating <code>nr_throttled</code> and slashing <code>p99</code> &gt;3&times;, (b) all four real exit codes (<code>134</code>, OOM <code>137</code>, timeout <code>137</code>, and <code>0</code>), and (c) <code>before_buffer</code> exposing a &gt;150 MB blind spot between 1.5s polling and true container-tree peak that <code>after_stream</code> cuts by &gt;2&times;.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">cgroups v2 (Control Groups)</span><span class="v">Linux kernel mechanism that meters and enforces CPU, memory, PID, and I/O limits for every process tree inside a container.</span></div>
  <div class="kv"><span class="k">CFS CPU quota (<code>cpu.max</code>)</span><span class="v">Hard CPU time budget per 100 ms period (e.g., <code>50000 100000</code> for <code>0.5 vCPU</code>); exceeding it freezes all threads until the next tick.</span></div>
  <div class="kv"><span class="k"><code>nr_throttled</code> &amp; <code>throttled_usec</code></span><span class="v">Counters in <code>/sys/fs/cgroup/cpu.stat</code> counting how many 100 ms periods froze and total frozen microseconds &mdash; the true proof of CPU throttling.</span></div>
  <div class="kv"><span class="k">CPU weight / shares (<code>cpu.weight</code>)</span><span class="v">Soft relative CPU priority that never throttles on an idle host and only arbitrates when physical cores are genuinely contended.</span></div>
  <div class="kv"><span class="k"><code>memory.high</code> vs <code>memory.max</code></span><span class="v">Soft cgroup v2 memory threshold (triggers slow direct reclaim) versus hard wall (triggers cgroup OOM Killer).</span></div>
  <div class="kv"><span class="k">Exit 137 (<code>SIGKILL</code>) vs Exit 134 (<code>SIGABRT</code>)</span><span class="v"><code>137</code> = non-catchable <code>SIGKILL</code> (OOM killer <em>or</em> <code>docker stop</code> timeout); <code>134</code> = process/V8 self-abort (e.g., JS heap limit hit).</span></div>
  <div class="kv"><span class="k"><code>memory.peak</code> &amp; working set</span><span class="v">Highest memory usage ever reached by a cgroup (<code>memory.peak</code>) and live non-reclaimable memory (<code>memory.current - inactive_file</code>).</span></div>
  <div class="kv"><span class="k"><code>OOMKilled</code> &amp; <code>memory.events</code></span><span class="v">Docker inspect flag and cgroup v2 event counters (<code>high</code>, <code>oom</code>, <code>oom_kill</code>) that prove whether Exit 137 was truly an OOM event.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Docker resource limits write directly to <strong>Linux cgroups v2</strong> (<code>cpu.max</code>, <code>memory.max</code>): a healthy, 95% idle host can still freeze your container for 80+ ms per 100 ms period once its CPU quota runs dry.</li>
  <li>Multi-threaded runtimes (Node.js V8 GC + libuv, JVM GC + Tomcat) burn a tight <code>0.5 vCPU</code> quota in a fraction of 100 ms, driving <code>nr_throttled</code> up and multiplying <code>p99</code> (Demo 1: <code>201.3 ms &rarr; 45.0 ms</code> just by raising quota, or <code>16.2 ms</code> by trimming CPU bursts).</li>
  <li><strong><code>Exit 137</code> only means <code>SIGKILL</code></strong> &mdash; it can be a true OOM kill (including off-heap Node <code>Buffer</code>s invisible to <code>--max-old-space-size</code>) OR a slow shutdown exceeding <code>stop_grace_period</code> (Demo 2). Always verify with <code>docker inspect ... .State.OOMKilled</code> and <code>dmesg</code>.</li>
  <li><strong><code>docker stats</code> hides production-killing spikes:</strong> coarse 1&ndash;2s polling averages away CFS freezes and missed a <code>+265.3 MB</code> container-tree burst in Demo 3. Trust <code>cpu.stat</code>, <code>memory.peak</code>, <code>memory.events</code>, and cAdvisor/Prometheus metrics instead.</li>
  <li>Always enforce <code>memory.max</code> on app containers (protecting PostgreSQL from host OOM kills) paired with matched runtime heap flags and streaming I/O; use generous CPU burst headroom or <code>cpu.weight</code> on latency-sensitive APIs.</li>
  <li>When neither the host (Lesson 10.1) nor container limits explain a stall, move to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a> to peek inside the kernel with <code>perf</code> and eBPF.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; The USE Method</span><span class="lc-sub">How Utilization, Saturation, and Errors map directly to cgroup CPU throttling (saturation) and OOM kills (errors).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Why saturation metrics (CPU throttling ratio, memory working-set headroom) must sit beside p99 latency on every dashboard.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for process.memoryUsage() (rss/heapUsed/external), process.cpuUsage(), SIGTERM handling, and --max-old-space-size used in Demos 1&ndash;3.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">How to pair open-model arrival-rate load scenarios with cAdvisor/Prometheus container metrics to expose CFS throttling spikes.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog &mdash; 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real-world incident showing why hitting a hard pre-allocated limit without validation or graceful handling turns into an outage.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 &middot; Bài 10.2 &middot; Máy chủ, container và đường mạng</span>
<h2>Giới hạn container quyết định độ trễ đuôi: vì sao bị bóp CPU làm p99 nhảy vọt trên máy rảnh, Exit 137 thật sự nói gì, và vì sao docker stats che mất đỉnh tải</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a>, bạn kiểm tra máy chủ Linux trong 60 giây và thấy CPU còn trống 80%, đĩa êm, mạng không rớt gói &mdash; thế nhưng API chạy trong Docker vẫn thủng SLO <code>p99</code> khi bắn tải, hoặc biến mất lúc nửa đêm với mã <code>Exited (137)</code> trong khi <code>docker stats</code> trông rất bình yên. Lý do là <strong>container không thấy cả máy chủ; nó sống bên trong chiếc lồng cgroup của nhân Linux</strong>. Trong bài này, bạn sẽ giải mã hạn mức CPU của <strong>cgroups v2</strong>, đo thật cách <code>nr_throttled</code> (số chu kỳ bị bóp CPU) làm <code>p99</code> vọt lên dù CPU máy còn trống, phân biệt rạch ròi <code>Exit 137</code> do OOM thật với <code>Exit 134</code> tràn heap V8 và <code>Exit 137</code> giả do tắt chậm bằng tín hiệu hệ điều hành thật, đồng thời bóc trần những điểm mù của <code>docker stats</code> so với số liệu cgroup thật.</p>

<h3>1. Vì sao máy chủ đang rảnh mà p99 bên trong container vẫn nhảy vọt</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 &mdash; Giới hạn, chính sách khởi động lại và healthcheck</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy lên VPS 8.2 &mdash; OOM killer bắt AI</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Hệ điều hành cho lập trình viên 12.2 &mdash; cgroup v2 bằng tay: memory.max, cpu.max, pids.max và io.max</a>: bạn đã biết cách gắn cờ <code>--memory</code>/<code>--cpus</code> trong Docker và cơ chế nhân Linux áp trần tài nguyên, chọn nạn nhân OOM killer. Ở bài này ta <strong>không</strong> giảng lại cú pháp Docker cơ bản hay công thức chấm điểm <code>oom_score</code> &mdash; ta đi sâu vào việc <strong>giới hạn container làm méo độ trễ và gây sập như thế nào khi chạy load test</strong>: đo <code>nr_throttled</code> làm <code>p99</code> nhảy, tách OOM thật khỏi <code>Exit 137</code> báo động giả, và thay thói quen nhìn <code>docker stats</code> bằng số liệu đỉnh cgroup và Prometheus thật.</p></div>

<p><strong>Chưa học khoá Docker hay Hệ điều hành?</strong> Một container Docker không phải là một máy ảo có phần cứng riêng; nó chỉ là một tiến trình (hoặc cây tiến trình) Linux bình thường được bọc trong hai tính năng của nhân (kernel): <strong>namespace</strong> (không gian tên &mdash; quyết định tiến trình <em>nhìn thấy</em> gì, như danh sách PID hay cây thư mục riêng) và <strong>cgroups</strong> (<em>control groups</em> &mdash; nhóm kiểm soát, quyết định tiến trình được <em>tiêu thụ</em> bao nhiêu CPU, RAM và đĩa). Khi bạn chạy <code>docker run --cpus=&quot;0.5&quot; --memory=&quot;512m&quot;</code>, Docker chỉ ghi hai con số vào tệp cgroup của nhân Linux cho container đó.</p>

<p>Hãy liên tưởng tới <strong>một khu bếp ẩm thực dùng chung có đồng hồ đếm gas tự ngắt</strong>. Cả khu bếp có 10 bếp gas (máy chủ 10 lõi CPU), và 9 bếp đang tắt hoàn toàn (CPU máy rảnh 90%!). Nhưng quầy phở của bạn mua gói tiết kiệm chỉ được cấp <strong>50 phút lửa tổng cộng trong mỗi khung 100 phút</strong>. Giờ trưa cao điểm, 4 đầu bếp cùng bật 4 bếp một lúc: chỉ sau đúng <strong>12,5 phút đồng hồ</strong>, 4 đầu bếp đã đốt sạch <code>4 &times; 12,5 = 50</code> phút lửa. Đồng hồ gas lập tức khoá van &mdash; và <em>cả 4 đầu bếp đứng bất động suốt 87,5 phút còn lại</em>, mặc kệ 9 chiếc bếp bên cạnh đang trống trơn! Mức dùng gas trung bình trông rất thấp, nhưng vị khách xui xẻo bước vào phút thứ 13 phải chờ gần trọn một khung giờ. Đó chính là <strong>CPU throttling (bị bóp CPU)</strong> trong container.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Docker Compose / K8s</span><span class="lz-v">Bạn khai báo <code>cpus: &quot;0.5&quot;</code> và <code>memory: 512M</code> trong <code>docker-compose.yml</code> (hoặc <code>resources.limits</code> trên Kubernetes).</span></div>
<div class="lz-layer"><span class="lz-k">Linux cgroups v2</span><span class="lz-v">Docker ghi <code>50000 100000</code> vào <code>/sys/fs/cgroup/cpu.max</code> và <code>536870912</code> byte vào <code>memory.max</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ thực thi của nhân</span><span class="lz-v"><strong>CFS Bandwidth Control</strong> (bộ kiểm soát băng thông bộ lập lịch CFS) đóng băng mọi luồng ngay khi hết hạn mức CPU cho tới chu kỳ 100 ms tiếp theo; <strong>OOM Killer</strong> bắn <code>SIGKILL</code> (Exit 137) nếu RAM chạm <code>memory.max</code> mà không thu hồi được nữa.</span></div>
<div class="lz-layer"><span class="lz-k">Runtime bên trong</span><span class="lz-v">Node.js (V8 GC + luồng libuv) hoặc Spring Boot (JVM GC + luồng Tomcat) chạy trong chiếc lồng đó &mdash; và thường không tự biết giới hạn trừ khi được cấu hình đúng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Bài 7.3</a>).</span></div>
</div>

<h3>2. cgroups v2 và CPU quota: vì sao <code>--cpus=&quot;0.5&quot;</code> biến thành chiếc đồng hồ chạy&ndash;dừng mỗi 100 ms</h3>

<p>Khi đặt <code>cpus: &quot;0.5&quot;</code> cho container Express hay Spring Boot, phần lớn lập trình viên tưởng rằng một lõi CPU sẽ chạy chậm đều lại còn nửa tốc độ. <strong>Nhân Linux KHÔNG hạ xung nhịp CPU của bạn.</strong> Thay vào đó, bộ lập lịch <strong>CFS</strong> (<em>Completely Fair Scheduler</em> &mdash; bộ lập lịch công bằng hoàn toàn) áp giới hạn CPU bằng cơ chế <strong>xô hạn mức theo chu kỳ thời gian (CPU quota &amp; period)</strong> (xem thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-4-da-loi">Hệ điều hành 3.4 &mdash; Đa lõi và giới hạn CPU trong container</a>):</p>

<ul>
  <li><strong>Period (chu kỳ &mdash; mặc định <code>100000</code> &mu;s = 100 ms):</strong> Cứ mỗi 100 mili-giây, nhân Linux nạp đầy lại xô thời gian CPU cho container.</li>
  <li><strong>Quota (hạn mức &mdash; <code>--cpus &times; period</code>):</strong> Với <code>--cpus=&quot;0.5&quot;</code>, chiếc xô chứa đúng <strong>50.000 &mu;s (50 ms)</strong> thời gian CPU cộng dồn của <em>TẤT CẢ</em> các luồng trong container. Trên cgroups v2, tệp <code>/sys/fs/cgroup/cpu.max</code> ghi nguyên văn <code>50000 100000</code> (trên cgroups v1 cũ là hai tệp <code>cpu.cfs_quota_us = 50000</code> và <code>cpu.cfs_period_us = 100000</code>).</li>
  <li><strong>Throttling (bóp/đóng băng âm thầm):</strong> Ngay khoảnh khắc tổng các luồng tiêu hết <code>50 ms</code> CPU trong cửa sổ <code>100 ms</code> hiện tại, nhân Linux <strong>đóng băng toàn bộ luồng đang muốn chạy của container</strong> cho tới khi đồng hồ bước sang mốc 100 ms mới. Mỗi chu kỳ bị đóng băng làm bộ đếm <code>nr_throttled</code> tăng thêm 1 và cộng số micro-giây bị chờ vào <code>throttled_usec</code> trong tệp <code>cpu.stat</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 &rarr; 12,5 ms</span><span class="lz-t">Đợt tăng vọt đa luồng đốt hết quota</span><span class="lz-d">4 luồng (vd luồng chính Node + V8 GC + libuv crypto/zlib, hoặc 4 luồng JVM) chạy song song trên 4 lõi máy chủ, đốt sạch <code>4 &times; 12,5 = 50 ms</code> CPU chỉ trong 12,5 ms thời gian thực.</span></div>
<div class="lz-step"><span class="lz-k">12,5 ms</span><span class="lz-t">Quota về 0 &rarr; CFS đóng băng</span><span class="lz-d">Nhân Linux đánh dấu cgroup bị bóp (<code>nr_throttled += 1</code>) và rút TOÀN BỘ luồng của container khỏi hàng đợi CPU &mdash; bất chấp 9 lõi máy chủ đang rảnh!</span></div>
<div class="lz-step"><span class="lz-k">12,5 &rarr; 100 ms</span><span class="lz-t">Đứng hình 87,5 ms = p99 nhảy vọt</span><span class="lz-d">Request HTTP mới đến lúc 15 ms nằm im hoàn toàn trong bộ đệm socket suốt 85 ms, cộng thẳng thời gian chờ chết vào <code>p95</code> và <code>p99</code>.</span></div>
<div class="lz-step"><span class="lz-k">100 ms</span><span class="lz-t">Chu kỳ mới nạp lại 50 ms</span><span class="lz-d">Các luồng tỉnh dậy cùng lúc, xử lý dồn đống request đang xếp hàng và lại có nguy cơ đốt sạch 50 ms tiếp theo chỉ trong 12,5 ms!</span></div>
</div>

<p>Điều cực kỳ quan trọng là phải phân biệt <strong>CPU quota (trần cứng &mdash; hard limit)</strong> với <strong>CPU weight / shares (trọng số ưu tiên mềm &mdash; soft priority)</strong>:</p>
<table>
<thead>
<tr><th>Cấu hình</th><th>Docker / Compose</th><th>Tệp cgroups v2</th><th>Hành vi khi CPU máy rảnh 80%</th><th>Khi nào nên dùng</th></tr>
</thead>
<tbody>
<tr><td><strong>CPU Quota (Trần cứng)</strong></td><td><code>--cpus=&quot;0.5&quot;</code> hoặc <code>limits.cpus</code></td><td><code>cpu.max</code> (<code>50000 100000</code>)</td><td><strong>Vẫn đóng băng container</strong> sau 50 ms/100 ms &mdash; lãng phí lõi rảnh và làm <code>p99</code> nhảy</td><td>Tác vụ nền ồn ào (ffmpeg, build ảnh, crawler) cần chặn tuyệt đối để không cướp CPU của API</td></tr>
<tr><td><strong>CPU Weight (Ưu tiên mềm)</strong></td><td><code>--cpu-shares=512</code></td><td><code>cpu.weight</code> (1&ndash;10000, mặc định 100)</td><td><strong>Không bị bóp!</strong> Container thoải mái mượn lõi rảnh lúc tải tăng đột ngột; chỉ chia tỉ lệ khi CPU máy thật sự tranh chấp</td><td>API nhạy độ trễ (Express, Next.js, Spring Boot) chạy chung trên một VPS</td></tr>
</tbody>
</table>

<p>Trên máy chủ Linux chạy Docker (cgroups v2, mặc định trên Ubuntu 22.04+/24.04+), đây là các lệnh chuẩn để đọc hạn mức CPU và bộ đếm bị bóp ngay trong lúc bắn tải (<em>đoạn này không chạy trên máy soạn macOS &mdash; cần Linux + Docker; hành vi đóng băng theo chu kỳ 100 ms và các bộ đếm tương đương đã chạy thật ở Demo 1 ngay bên dưới</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên VPS/staging Linux trong lúc k6 hoặc ab đang bắn tải vào container</span>
<span class="tok-comment"># 1. Kiểm tra hạn mức CPU thực tế Docker đang áp</span>
docker inspect labflow-api --format &#39;NanoCpus={{.HostConfig.NanoCpus}} CpuQuota={{.HostConfig.CpuQuota}} CpuPeriod={{.HostConfig.CpuPeriod}} CpuShares={{.HostConfig.CpuShares}}&#39;

<span class="tok-comment"># 2. Đọc hạn mức và bộ đếm bị bóp CPU trực tiếp từ cgroup v2 BÊN TRONG container</span>
docker exec labflow-api cat /sys/fs/cgroup/cpu.max
<span class="tok-comment"># Ví dụ kết quả: &quot;50000 100000&quot; (= 0.5 vCPU) hoặc &quot;max 100000&quot; (= không đặt trần CPU cứng)</span>

docker exec labflow-api cat /sys/fs/cgroup/cpu.stat
<span class="tok-comment"># Nhìn thẳng vào 3 dòng cốt lõi (cgroup v2):</span>
<span class="tok-comment">#   nr_periods      &lt;-- tổng số chu kỳ 100ms có hoạt động</span>
<span class="tok-comment">#   nr_throttled    &lt;-- bao nhiêu chu kỳ chạm trần quota và bị đóng băng!</span>
<span class="tok-comment">#   throttled_usec  &lt;-- tổng số micro-giây toàn bộ luồng bị đóng băng chờ nạp quota</span>
<span class="tok-comment"># Tỉ lệ bị bóp = (delta nr_throttled) / (delta nr_periods) * 100%</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Nghĩ rằng <code>--cpus=&quot;0.5&quot;</code> làm CPU chạy chậm đều lại một nửa, hoặc tin vào <code>os.cpus().length</code> bên trong container.</strong> Ngay cả trong một container Node.js tưởng là đơn luồng, V8 vẫn chạy các luồng nền cho thu gom rác (GC) và biên dịch JIT, còn libuv mở sẵn 4 luồng (<code>UV_THREADPOOL_SIZE=4</code>) cho crypto, nén zlib, DNS và đọc tệp. Tệ hơn nữa, <code>os.cpus().length</code> trong Node.js vẫn trả về <em>tổng số lõi của máy chủ vật lý</em> (vd 12 lõi), nên nếu code gọi <code>cluster.fork()</code> theo <code>os.cpus().length</code> trong một chiếc lồng <code>0.5 vCPU</code>, 12 tiến trình Node sẽ cùng đốt sạch 50 ms quota trong ~4 ms rồi đứng im 96 ms! Luôn đặt số worker qua biến môi trường rõ ràng (như <code>WEB_CONCURRENCY</code>) hoặc dùng <code>os.availableParallelism()</code> trên runtime mới, và kiểm tra <code>nr_throttled</code> dưới tải.</p></div>

<h3>3. <code>nr_throttled</code> làm p99 nhảy vọt dù CPU máy chủ còn trống (Demo 1)</h3>

<p>Hãy chứng minh bằng số đo thật! Vì máy soạn chạy macOS arm64 (không có cgroupfs của nhân Linux), <strong>Demo 1</strong> dựng một server <code>node:http</code> thật trên <code>127.0.0.1:19735</code> chạy tác vụ CPU thật (<code>crypto.pbkdf2Sync</code>) dưới một máy phát tải <strong>mô hình mở (open model)</strong> có nhịp sóng thực tế (<code>10 đợt &times; 8 request song song mỗi 300 ms = 80 request/pha</code>, mô phỏng một lượt tải trang web bắn 8 API song song, tránh lỗi coordinated omission ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Bên trong server, lớp <code>CfsQuotaGate</code> đo thời gian CPU thật bằng <code>process.cpuUsage()</code> và thực thi đúng quy tắc cửa sổ 100 ms của CFS, cộng dồn <code>nr_periods</code>, <code>nr_throttled</code> và <code>throttled_time</code>, đồng thời ghi nhận %CPU lấy mẫu mỗi 1 giây (y hệt góc nhìn <code>docker stats</code>). Trên Docker Linux, nhân hệ điều hành thực hiện đúng cú đóng băng này hoàn toàn tự động mà không cần sửa code ứng dụng.</p>

<p>Ta đo liên tiếp 3 pha:</p>
<ol>
  <li><strong>Pha 1 (TRƯỚC &mdash; BEFORE):</strong> Trần cứng <code>0.5 vCPU</code> (<code>50 ms / 100 ms</code>) kèm đợt bùng phát 4 luồng (kiểu V8 GC + libuv hoặc pool 4 luồng JVM).</li>
  <li><strong>Pha 2 (SAU A &mdash; Nâng quota, KHÔNG sửa một dòng code xử lý):</strong> Giữ nguyên tải và chi phí CPU, chỉ nâng hạn mức lên <code>2.0 vCPU</code> (<code>200 ms / 100 ms</code>).</li>
  <li><strong>Pha 3 (SAU B &mdash; Giữ nguyên <code>0.5 vCPU</code>, cắt CPU mỗi request &amp; dàn phẳng đợt bùng phát):</strong> Giữ nguyên ngân sách <code>0.5 vCPU</code> chật hẹp, nhưng tối ưu code CPU và tránh dồn 4 luồng.</li>
</ol>

<p><em>Toàn bộ số đo dưới đây chạy trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/01-cfs-quota-throttling-p99.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Mô phỏng đúng cgroups v2 cpu.max (&lt;quota_us&gt; 100000) trên server node:http thật (127.0.0.1:19735)</span>
async runCpuWork(workFn, parallelThreads = 1) {
  this._advancePeriods(performance.now());
  while (this.quotaMs !== null &amp;&amp; this.usedInPeriodMs &gt;= this.quotaMs) {
    if (!this.throttledThisPeriod) {
      this.throttledThisPeriod = true;
      this.nrThrottled += 1;
    }
    const waitMs = Math.max(2, this.periodStart + PERIOD_MS - performance.now());
    this.throttledMs += waitMs;
    await new Promise((r) =&gt; setTimeout(r, waitMs));
    this._advancePeriods(performance.now());
  }
  const cpuBefore = process.cpuUsage();
  workFn(); <span class="tok-comment">// tác vụ CPU thật bằng crypto.pbkdf2Sync</span>
  const cpuDelta = process.cpuUsage(cpuBefore);
  const accountedCpuMs = ((cpuDelta.user + cpuDelta.system) / 1000) * parallelThreads;
  this.usedInPeriodMs += accountedCpuMs;
  this.totalCpuMs += accountedCpuMs;
  <span class="tok-comment">// Nếu đợt việc này đẩy container vượt quotaMs giữa chừng, đóng băng tới mốc 100ms kế tiếp</span>
  if (this.quotaMs !== null &amp;&amp; this.usedInPeriodMs &gt; this.quotaMs) {
    if (!this.throttledThisPeriod) { this.throttledThisPeriod = true; this.nrThrottled += 1; }
    const waitMs = Math.max(2, this.periodStart + PERIOD_MS - performance.now());
    this.throttledMs += waitMs;
    await new Promise((r) =&gt; setTimeout(r, waitMs));
    this._advancePeriods(performance.now());
  }
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | Host CPUs=10
Load model: OPEN MODEL (10 waves x 8 reqs every 300ms = 80 reqs/phase, CFS period=100ms)

Phase                                  | Quota        | p50(ms) | p95(ms) | p99(ms) | nr_thr/per | Thr%  | AvgCPU(1c) | HostCPU%
---------------------------------------+--------------+---------+---------+---------+------------+-------+------------+---------
1. BEFORE (0.5 vCPU, 4-thread burst)   | 50ms/100ms   |   107.8 |   201.1 |   201.3 |      20/25 | 80.0% |      44.9% |     4.5%
2. AFTER A (raise limit -&gt; 2.0 vCPU)   | 200ms/100ms  |    22.1 |    39.7 |    45.0 |       0/10 |  0.0% |      46.9% |     4.7%
3. AFTER B (0.5 vCPU, trim CPU/burst)  | 50ms/100ms   |     7.7 |    14.9 |    16.2 |       0/10 |  0.0% |       3.4% |     0.3%

1-second polled CPU% (docker stats view) vs real throttled_ms:
  1. BEFORE (0.5 vCPU, 4-thread burst): 1s_polls=[45%, 47%, 38%] | throttled_time=5437ms
  2. AFTER A (raise limit -&gt; 2.0 vCPU): 1s_polls=[52%, 40%, 37%] | throttled_time=0ms
  3. AFTER B (0.5 vCPU, trim CPU/burst): 1s_polls=[4%, 3%, 3%] | throttled_time=0ms

Impact: Raise quota 0.5-&gt;2.0 vCPU cut p99 201.3ms -&gt; 45.0ms (4.5x faster), nr_throttled 20 -&gt; 0.
Impact: Trim burst/CPU inside 0.5 vCPU cut p99 201.3ms -&gt; 16.2ms (12.4x faster), nr_throttled 20 -&gt; 0.</div>

<p>Đặt Pha 1 và Pha 2 cạnh nhau &mdash; đây là một trong những phát hiện &quot;vỡ oà&quot; nhất của nghề tối ưu hiệu năng backend:</p>
<ol>
  <li><strong>Ảo giác &quot;máy rảnh, p99 vẫn nát&quot;:</strong> Ở Pha 1, máy chủ 10 lõi đang <strong>rảnh tới 95,5%</strong> (<code>HostCPU% = 4,5%</code>), và ngay cả %CPU lấy mẫu 1 giây kiểu <code>docker stats</code> của container cũng chỉ loanh quanh dưới nửa lõi (<code>1s_polls = [45%, 47%, 38%]</code>). Vậy mà có tới <strong>80,0% số chu kỳ 100 ms bị bóp</strong> (<code>20/25</code>), tích luỹ <code>5.437 ms</code> thời gian đứng hình và đẩy <code>p99</code> vọt lên <strong><code>201,3 ms</code></strong>!</li>
  <li><strong>Nâng hạn mức CPU mà không sửa một dòng code (Pha 2):</strong> Mức tiêu thụ CPU trung bình gần như không đổi (<code>44,9% &rarr; 46,9%</code>, <code>1s_polls = [52%, 40%, 37%]</code>), nhưng gỡ bỏ bức tường bị bóp (<code>nr_throttled: 20 &rarr; 0</code>) lập tức kéo <code>p99</code> giảm <strong>4,5&times;</strong> (<code>201,3 ms &rarr; 45,0 ms</code>) và <code>p50</code> giảm <strong>4,9&times;</strong> (<code>107,8 ms &rarr; 22,1 ms</code>)!</li>
  <li><strong>Khi ngân sách không cho tăng CPU (Pha 3):</strong> Nếu VPS chật và bắt buộc giữ nguyên <code>0.5 vCPU</code>, việc tối ưu đoạn code ngốn CPU và tránh bùng phát 4 luồng đã kéo <code>nr_throttled</code> về <code>0/10</code> và hạ <code>p99</code> tới <strong>12,4&times;</strong> (<code>201,3 ms &rarr; 16,2 ms</code>).</li>
</ol>

<h3>4. Giới hạn bộ nhớ, <code>memory.high</code> vs <code>memory.max</code>, Exit 137 và OOM killer (Demo 2)</h3>

<p>Khác với CPU (là tài nguyên <em>nén được</em>: nhân Linux có thể tạm dừng bạn 80 ms rồi cho chạy tiếp), <strong>bộ nhớ (RAM) là tài nguyên không nén được</strong> một khi phần bộ đệm tệp (page cache) sạch đã bị thu hồi hết. Bạn đã làm quen cơ chế OOM ở <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 &mdash; Hạn mức, và mã thoát 137</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy lên VPS 8.1 &mdash; Mã thoát 137, và thứ nhân hệ điều hành ghi lại</a>. Dưới góc nhìn hiệu năng khi bắn tải, giới hạn bộ nhớ đánh vào hệ thống theo <strong>hai nấc</strong>:</p>

<ul>
  <li><strong>Nấc 1 &mdash; Chậm âm thầm ở <code>memory.high</code> (bóp mềm / thu hồi trực tiếp):</strong> Trên cgroups v2, nếu container vượt ngưỡng mềm (<code>memory.high</code>) hoặc áp sát <code>memory.max</code>, nhân Linux chưa giết ngay. Trước tiên, nó ép các luồng đang xin cấp phát RAM rơi vào <strong>direct memory reclaim (thu hồi bộ nhớ trực tiếp)</strong> &mdash; dừng luồng ứng dụng để đi quét và đẩy bớt page cache sạch hoặc đẩy sang swap nếu có. Container vẫn sống, <code>OOMKilled</code> vẫn là <code>false</code>, nhưng <code>p99</code> nhảy dựng và chỉ số <code>memory.pressure</code> (PSI &mdash; áp lực chờ bộ nhớ) tăng vọt!</li>
  <li><strong>Nấc 2 &mdash; Chết tức thì không kịp trăn trối ở <code>memory.max</code> (OOM Killer &rarr; <code>SIGKILL</code> = Exit 137):</strong> Khi tổng bộ nhớ ẩn danh (anonymous memory: heap V8, <code>Buffer</code> của Node, heap/Metaspace/stack luồng JVM, tiến trình con) cộng cấu trúc nhân không thu hồi được chạm <code>memory.max</code>, nhân Linux gọi <strong>cgroup OOM killer</strong>. Nó bắn tín hiệu <strong><code>SIGKILL</code> (tín hiệu số 9)</strong> &mdash; tín hiệu không thể chặn hay bắt, kết liễu tiến trình tức thì: không chạy khối <code>finally</code>, không kịp xả log, không kịp ghi heap snapshot. Shell Unix mã hoá việc chết do tín hiệu <code>N</code> thành mã thoát <code>128 + N</code>, nên <code>128 + 9 = 137</code>.</li>
</ul>

<p>Và đây là cái bẫy khiến hàng loạt kỹ sư junior lẫn mid-level mất hàng tiếng đồng hồ mỗi tuần: <strong><code>Exit 137</code> chỉ có nghĩa là &quot;bị giết bằng <code>SIGKILL</code>&quot; &mdash; KHÔNG tự động đồng nghĩa với OOM!</strong> Khi bạn chạy <code>docker stop</code> hoặc <code>docker compose up -d</code> lúc deploy, Docker gửi tín hiệu <code>SIGTERM</code> (tín hiệu số 15) và chờ trong khoảng <code>stop_grace_period</code> (mặc định <strong>10 giây</strong>). Hãy đặc biệt lưu ý <strong>quy tắc tín hiệu của PID 1 trên Linux</strong>: nếu Node.js chạy làm PID 1 (<code>CMD [&quot;node&quot;, &quot;server.js&quot;]</code>) mà <em>không</em> đăng ký handler <code>SIGTERM</code>, nhân Linux sẽ bỏ qua <code>SIGTERM</code> hoàn toàn &mdash; nên container <strong>không</strong> thoát <code>143</code> mà treo suốt 10 giây rồi bị Docker thẳng tay bắn <code>SIGKILL</code>, tạo ra <em>đúng mã</em> <strong><code>Exit 137</code></strong> dù RAM lúc đó mới dùng vài chục MB! (Node không có handler chỉ thoát <code>143</code> khi không phải PID 1, vd chạy qua <code>tini</code> / <code>--init</code> hoặc shell; ngược lại, JVM/Spring Boot tự đăng ký handler <code>SIGTERM</code>, chạy xong các shutdown hook &mdash; kể cả lúc bật <code>server.shutdown=graceful</code> &mdash; rồi tự thoát với chính mã <code>143</code> như kết quả bình thường, và chỉ dính <code>137</code> nếu shutdown bị treo vượt <code>stop_grace_period</code>.)</p>

<p>Hãy chứng minh cả 4 kịch bản vòng đời tiến trình thật trên hệ điều hành ở <strong>Demo 2</strong> (<code>chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs</code>, cổng <code>19741</code>). Quan sát thật kỹ Kịch bản A (chạm trần heap JS của V8), Kịch bản B (tràn <code>Buffer</code> ngoài heap bị OOM), Kịch bản C (tắt chậm vượt thời gian chờ &mdash; KHÔNG phải OOM!), và Kịch bản D (sau khi sửa, thoát sạch với <code>SIGTERM</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Chạy 4 tiến trình con node:http thật trên 127.0.0.1:19741 và bắt đúng tín hiệu POSIX + mã thoát</span>
<span class="tok-comment">// A: --max-old-space-size=64, cấp phát object JS -&gt; V8 tự hủy bằng SIGABRT (128+6 = Exit 134)</span>
<span class="tok-comment">// B: --max-old-space-size=64, cấp phát Buffer native 24MB -&gt; heapUsed nhỏ xíu (~4,5MB), RSS vượt 160MB -&gt; SIGKILL (Exit 137, OOMKilled=true)</span>
<span class="tok-comment">// C: Phớt lờ SIGTERM khi request đang treo -&gt; bộ quản lý bắn SIGKILL sau grace timeout -&gt; Exit 137 (OOMKilled=false!)</span>
<span class="tok-comment">// D: Bắt SIGTERM gọi server.close() -&gt; xả nốt request đang dở rồi thoát êm Exit 0</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1 | CPUs=10
Testing 4 real child-process lifecycles on 127.0.0.1:19741

Scenario                                     | Signal  | Exit | OOMKilled | LastRSS(MB) | LastHeap(MB) | LastExt(MB)
---------------------------------------------+---------+------+-----------+-------------+--------------+------------
A. V8 JS Heap hit (--max-old-space-size=64)  | SIGABRT |  134 | false     |       131.8 |         84.9 |        2.2
B. Native Buffer OOM (RSS &gt;= 160MB cap)      | SIGKILL |  137 | true      |       163.2 |          4.5 |      122.2
C. Slow shutdown &gt; grace period (NOT OOM!)   | SIGKILL |  137 | false     |        41.3 |          4.8 |        2.2
D. AFTER fix: SIGTERM handler + clean drain  | none    |    0 | false     |        41.7 |          4.8 |        2.2

Diagnostic trace observed by parent:
  [A] exit=134 (SIGABRT): FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
  [B] exit=137 (SIGKILL): killed silently by SIGKILL (container RSS limit breached)
  [C] exit=137 (SIGKILL): killed silently by SIGKILL (exceeded stop_grace_period)
  [D] exit=0 (none): graceful exit(0) after draining in-flight HTTP

Key proof: Both [B] (true OOM) and [C] (slow shutdown) produce Exit 137 (128+9 SIGKILL) — ONLY OOMKilled + dmesg separates them.</div>

<p><strong>Vì sao Kịch bản A đặt <code>--max-old-space-size=64</code> mà cột <code>LastHeap</code> lại in tới <code>84,9 MB</code>?</strong> Cờ giới hạn vẫn ăn bình thường: <code>--max-old-space-size=64</code> chỉ chặn riêng vùng <em>old-space</em> của V8, còn <code>process.memoryUsage().heapUsed</code> (<code>LastHeap</code>) cộng gộp cả <em>new-space</em> (thế hệ trẻ), <em>map/code space</em> và <em>large-object space</em> nên tổng <code>heapUsed</code> hoàn toàn có thể lên tới ~85 MB ngay trước khi V8 tự huỷ với <code>Exit 134</code>.</p>

<p>Nhìn thẳng vào ba bài học sống còn từ bảng chạy thật trên:</p>
<ol>
  <li><strong>Kịch bản A vs Kịch bản B (vì sao <code>--max-old-space-size</code> là điều kiện CẦN nhưng CHƯA ĐỦ):</strong> Ở Kịch bản A, các object JS chạm trần 64 MB của V8 nên V8 tự kết liễu bằng <strong><code>Exit 134</code> (<code>SIGABRT</code>)</strong> và in rõ dòng <code>FATAL ERROR</code>. Sang Kịch bản B, ta giữ nguyên cờ <code>--max-old-space-size=64</code>, nhưng cấp phát <code>Buffer</code> native giữ <code>LastHeap</code> ở mức bé tí <strong><code>4,5 MB</code></strong> trong khi <code>LastExt</code> phình lên <code>122,2 MB</code> đẩy <code>LastRSS</code> vượt trần <code>160 MB</code> &rarr; chết <strong><code>Exit 137</code> (<code>SIGKILL</code>)</strong>! Nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a> (Node.js) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-3-gc">Bài 7.3</a> (bộ nhớ ngoài heap của JVM): luôn chừa khoảng trống trong <code>memory.max</code> cho Buffer ngoài heap, thư viện native (<code>sharp</code>, engine Prisma), stack luồng và tiến trình con!</li>
  <li><strong>Kịch bản B vs Kịch bản C (cùng Exit 137, hai căn bệnh hoàn toàn khác nhau):</strong> Cả hai đều thoát <strong><code>137</code></strong> (<code>SIGKILL</code>). Nhưng ở Kịch bản C, RAM chỉ có <code>41,3 MB</code> và <code>OOMKilled = false</code>! Đừng bao giờ cắm đầu đi tìm rò rỉ bộ nhớ suốt ba tiếng trước khi chạy <code>docker inspect</code> và <code>dmesg</code>!</li>
  <li><strong>Kịch bản D (cách sửa chuẩn):</strong> Gắn bộ lắng nghe <code>SIGTERM</code> gọi <code>server.close()</code> để xử lý nốt request đang dở rồi thoát sạch <strong><code>0</code></strong> khi cập nhật bản mới.</li>
</ol>

<div class="note-ct"><strong>Hai lần gặp <code>Exit 137</code> hoàn toàn khác nhau trên cuongthai.com:</strong> Chính VPS 6 GB RAM của <code>cuongthai.com</code> từng dính đủ cả hai kiểu <code>Exit 137</code>! Lần đầu, build ảnh Docker/Next.js song song ngay trên VPS bị hệ điều hành <strong>OOM killer giết thật (<code>exit 137</code>)</strong>, buộc phải chuyển việc build về máy nhà 12 nhân / 31 GB để VPS chỉ kéo ảnh về và tráo container. Lần thứ hai vào ngày <strong>06/07/2026</strong>, hai quy trình deploy tự động khi push lên <code>main</code> đua nhau tạo lại container backend, để lại container chết <code>Exited (137)</code> + container mồ côi &mdash; đó là lỗi <em>tranh chấp vòng đời deploy</em>, không phải rò rỉ RAM &mdash; và cách sửa là bỏ deploy-khi-push, chỉ dùng một script deploy chạy tay tuần tự. Luôn kiểm tra <code>OOMKilled</code> và nhật ký deploy trước khi kết luận!</div>

<p>Giữ bảng tra cứu 10 giây này mỗi khi container tắt đột ngột lúc chạy load test hoặc deploy:</p>
<table>
<thead>
<tr><th>Mã thoát</th><th>Tín hiệu</th><th>Nguyên nhân thường gặp</th><th>Cách xác minh trong 10 giây trên Linux</th></tr>
</thead>
<tbody>
<tr><td><code>134</code></td><td><code>SIGABRT</code> (6)</td><td>Chạm trần heap JS của V8 (<code>--max-old-space-size</code>) hoặc lỗi abort native C++</td><td><code>docker logs --tail 50 &lt;tên&gt;</code> &rarr; hiện rõ <code>JavaScript heap out of memory</code></td></tr>
<tr><td><code>137</code></td><td><code>SIGKILL</code> (9)</td><td><strong>Trường hợp 1:</strong> Bị cgroup hoặc host OOM Killer giết</td><td><code>docker inspect &lt;tên&gt; --format &#39;{{.State.OOMKilled}}&#39;</code> ra <code>true</code>; <code>dmesg -T | grep -i -E &#39;oom|killed&#39;</code> ghi rõ PID + RSS</td></tr>
<tr><td><code>137</code></td><td><code>SIGKILL</code> (9)</td><td><strong>Trường hợp 2:</strong> <code>docker stop</code> / deploy hết giờ chờ (KHÔNG phải OOM!)</td><td><code>OOMKilled</code> là <code>false</code>, <code>dmesg</code> sạch; kiểm tra thiếu handler <code>SIGTERM</code> (Node chạy PID 1 sẽ bỏ qua <code>SIGTERM</code> &rarr; treo thành <code>137</code>) hoặc request treo vượt <code>stop_grace_period</code></td></tr>
<tr><td><code>143</code></td><td><code>SIGTERM</code> (15)</td><td><strong>Node (không phải PID 1):</strong> chết ngay vì <code>SIGTERM</code> chưa có handler (chạy qua shell/<code>tini</code>; nếu Node là PID 1 thì nhân Linux bỏ qua <code>SIGTERM</code> &rarr; ra <code>137</code>).<br><strong>JVM / Spring Boot:</strong> thoát bình thường sau khi chạy xong shutdown hook (kể cả khi bật <code>server.shutdown=graceful</code>).</td><td><code>OOMKilled</code> là <code>false</code>. Với Node (không phải PID 1): thêm <code>process.on(&#39;SIGTERM&#39;, ...)</code> để xả nốt request. Với JVM/Spring Boot: mã <code>143</code> sau <code>docker stop</code> là bình thường &mdash; xem log để xác nhận đã drain xong.</td></tr>
<tr><td><code>0</code></td><td>Không</td><td>Tắt êm ái (graceful shutdown)</td><td>Không rớt request nào khi tráo container</td></tr>
</tbody>
</table>

<p>Dưới đây là khối cấu hình tài nguyên <code>docker-compose.yml</code> an toàn cho production, ghép khớp giới hạn container với cờ runtime và tắt êm ái (<em>cấu hình minh hoạ &mdash; không chạy Docker trên máy soạn macOS; hành vi mã thoát và định cỡ heap đã chạy kiểm thật ở Demo 2 phía trên và Bài 6.5 / 7.3</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (mẫu đặt giới hạn an toàn cho VPS 6 GB như cuongthai.com)</span>
services:
  labflow-api:
    image: ghcr.io/your-org/labflow-api:sha-a1b2c3d
    stop_grace_period: 30s
    environment:
      <span class="tok-comment"># Chừa ~35-40% khoảng trống trong 512M cho code/semi-space V8, Buffer, engine Prisma, thư viện OS (Bài 6.5)</span>
      NODE_OPTIONS: &quot;--max-old-space-size=320&quot;
      UV_THREADPOOL_SIZE: &quot;4&quot;
      <span class="tok-comment"># Nếu là container Spring Boot thay vì Node.js (Bài 7.3):</span>
      <span class="tok-comment"># JAVA_TOOL_OPTIONS: &quot;-XX:MaxRAMPercentage=65.0 -XX:MaxDirectMemorySize=64m -XX:+ExitOnOutOfMemoryError&quot;</span>
    deploy:
      resources:
        limits:
          <span class="tok-comment"># Cho khoảng thở để bùng phát (hoặc bỏ trần CPU cứng trên VPS API riêng và dùng cpu_shares)</span>
          cpus: &quot;2.0&quot;
          memory: 512M
        reservations:
          cpus: &quot;0.5&quot;
          memory: 256M</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Nghĩ rằng đặt <code>--max-old-space-size=320</code> sẽ đảm bảo không bao giờ bị <code>Exit 137</code> trong container <code>512M</code>, hoặc cứ thấy <code>Exit 137</code> là đổ tại OOM.</strong> Như Demo 2 Kịch bản B đã chứng minh, <code>Buffer</code> native, xử lý ảnh (<code>sharp</code>), bộ đệm TLS, tiến trình engine của Prisma và các tiến trình con (<code>ffmpeg</code>, <code>pg_dump</code>) nằm <em>ngoài</em> trần old-space của V8 nhưng vẫn bị cgroup cộng thẳng vào <code>memory.max</code>. Ngược lại, quên xử lý <code>SIGTERM</code> ở PID 1 (hoặc có handler bị treo như Kịch bản C chứng minh) cũng sinh ra <code>Exit 137</code> với <code>OOMKilled=false</code>. Luôn kiểm <code>docker inspect ... .State.OOMKilled</code> và <code>dmesg</code> đầu tiên.</p></div>

<h3>5. <code>docker stats</code> vs số liệu thật: vì sao bảng lệnh terminal che mất đỉnh tải (Demo 3)</h3>

<p>Khi chạy load test, gần như ai cũng mở một tab terminal thứ hai gõ <code>docker stats</code>. Nhìn nó nhảy số liên tục rất đã mắt &mdash; nhưng nó <strong>che giấu một cách có hệ thống đúng những đỉnh nhọn làm sập production</strong>. Có 4 lý do cụ thể khiến <code>docker stats</code> đánh lừa bạn:</p>

<ol>
  <li><strong>Lấy mẫu thưa (~1&ndash;2 giây/lần) bỏ lọt đỉnh ngắn hạn:</strong> <code>docker stats</code> chỉ chụp ảnh tức thời khoảng 1&ndash;2 giây một lần. Một đợt bùng phát kéo dài 150 ms (xuất báo cáo lớn, phân tích JSON to, hoặc tiến trình con chạy xong rồi tắt) có thể đẩy RAM container vọt thêm <code>+250 MB</code> rồi hạ xuống <em>ngay giữa hai nhịp làm mới</em> &mdash; cho tới ngày hai đợt trùng nhau và bắn chết OOM &quot;từ trên trời rơi xuống&quot; trong khi mắt bạn nhìn <code>docker stats</code> vẫn thấy phẳng lì!</li>
  <li><strong><code>CPU %</code> KHÔNG phải là &quot;% của giới hạn container&quot;:</strong> <code>docker stats</code> tính %CPU trên <em>1 lõi máy chủ</em> (container ăn 2 lõi sẽ in <code>200%</code>). Nguy hiểm hơn, như Demo 1 chứng minh, một container bị bóp tới <code>80%</code> số chu kỳ 100 ms vẫn hiện <code>45%</code> êm ru trên <code>docker stats</code> vì trung bình 1 giây đã xoá sạch các cú đứng hình 80 ms!</li>
  <li><strong><code>MEM USAGE</code> che mất chi tiết bộ đệm tệp và khác biệt cgroup v1/v2:</strong> Trên cgroup v2, <code>docker stats</code> tính <code>MEM USAGE = memory.current - inactive_file</code> (trừ đi page cache dễ thu hồi), còn cgroup v1 cũ trừ cả tổng <code>cache</code>. Kết quả là active file cache, tệp trong <code>tmpfs</code> (như <code>/tmp</code>) và bộ nhớ slab của nhân có thể đẩy container tới sát OOM khác với con số bạn tưởng &mdash; và <code>docker stats</code> không hề tách riêng bộ nhớ ẩn danh (<code>anon</code>) với bộ nhớ tệp (<code>file</code>).</li>
  <li><strong>Không có mốc đỉnh (<code>memory.peak</code>) hay lịch sử sự kiện:</strong> <code>docker stats</code> chỉ cho thấy <em>ngay lúc này</em>, không bao giờ hiện <strong><code>memory.peak</code></strong> (mức RAM cao nhất container từng chạm tới từ lúc bật), <strong><code>nr_throttled</code></strong> hay số lần <strong><code>oom_kill</code></strong>.</li>
</ol>

<p>Hãy chứng minh điểm mù lấy mẫu này bằng số đo thật trong <strong>Demo 3</strong> (<code>chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs</code>, cổng <code>19742</code>). API LabFlow của ta gọi các tiến trình con xuất báo cáo ngắn hạn (giống hệt gọi công cụ tạo PDF, xử lý ảnh hay <code>pg_dump</code> trong container &mdash; nơi cgroup Linux cộng dồn RAM của <em>toàn bộ cây tiến trình</em>!). Ta bắn 2 đợt ngắn gồm 2 request <code>/export</code> song song lọt vào giữa các nhịp lấy mẫu 1,5 giây kiểu <code>docker stats</code>, so sánh <strong>BEFORE</strong> (nạp trọn <code>96 MB</code> Buffer vào RAM mỗi tiến trình con) với <strong>AFTER</strong> (xử lý dạng luồng &mdash; stream &mdash; từng mẩu <code>64 KB</code> dùng lại):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// So sánh lấy mẫu thưa 1,5 giây kiểu docker stats vs đỉnh thật toàn cây tiến trình (mô hình memory.peak của cgroup v2)</span>
<span class="tok-comment">// BEFORE: mỗi tiến trình con /export nạp trọn 96MB vào RAM (2 Buffer 48MB) rồi thoát</span>
<span class="tok-comment">// AFTER:  mỗi tiến trình con /export xử lý đúng 96MB đó theo luồng từng mẩu 64KB</span>
const pollTimer = setInterval(() =&gt; {
  const cur = currentCgroupMB(); <span class="tok-comment">// RSS tiến trình cha + RSS các tiến trình con đang chạy</span>
  if (cur &gt; pollMaxCgroupMB) pollMaxCgroupMB = cur;
  pollSamples.push(cur.toFixed(1));
}, 1500);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Workload: 2 waves x 2 concurrent /export subprocesses (96MB each) between 1500ms polls

Mode                           | p50(ms) | p95(ms) | PollMax(1.5s) | TruePeak(memory.peak) | MissedSpike
-------------------------------+---------+---------+---------------+-----------------------+------------
BEFORE (96MB whole-buffer/sub) |    66.2 |    75.6 |       45.7 MB |              311.0 MB |  +265.3 MB
AFTER  (64KB streaming chunks) |    54.9 |    55.8 |       45.6 MB |              117.9 MB |   +72.3 MB

1.5s poll history BEFORE (docker stats view): [41.6, 44.5, 45.7] MB
1.5s poll history AFTER  (docker stats view): [41.5, 44.3, 45.6] MB

Blind spot in BEFORE: 1.5s poll max=45.7 MB vs container-tree peak=311.0 MB (missed +265.3 MB spike!).
After streaming fix: container-tree peak dropped 311.0 MB -&gt; 117.9 MB (2.6x lower peak), p95 75.6ms -&gt; 55.8ms.</div>

<p>Nhìn kỹ hai con số ở hàng BEFORE &mdash; chúng giải thích hàng chục vụ &quot;OOM ma&quot; ngoài đời thật:</p>
<ul>
  <li><strong>Góc nhìn <code>docker stats</code> mỗi 1,5 giây phẳng lì hoàn toàn:</strong> <code>[41.6, 44.5, 45.7] MB</code>! Nếu chỉ nhìn <code>docker stats</code> khi test, bạn sẽ tự tin đặt <code>--memory=256m</code> và đinh ninh mình dư RAM gấp 5 lần.</li>
  <li><strong>Đỉnh thật toàn cây tiến trình chạm tới <code>311,0 MB</code></strong> &mdash; bỏ lọt trọn một đỉnh nhọn <strong><code>+265,3 MB</code></strong>! Trong container Docker <code>256 MB</code> ngoài đời, đúng đợt xuất báo cáo song song đó sẽ bị OOM killer bắn chết ngay lập tức (<code>Exit 137</code>)!</li>
  <li><strong>Sau khi đổi sang xử lý theo luồng từng mẩu 64 KB (AFTER):</strong> Đỉnh bộ nhớ toàn cây giảm <strong>2,6&times;</strong> (<code>311,0 MB &rarr; 117,9 MB</code>, nằm gọn dưới trần <code>256 MB</code>), đồng thời <code>p95</code> cũng giảm từ <code>75,6 ms &rarr; 55,8 ms</code>!</li>
</ul>

<p>Vậy thay vì tin <code>docker stats</code>, ta đọc gì? Đọc thẳng <strong>tệp cgroup v2</strong> khi SSH kiểm tra nhanh, và dùng <strong>cAdvisor + Prometheus</strong> cho load test tự động và production:</p>

<table>
<thead>
<tr><th>Câu hỏi khi chạy load test</th><th>Cột dễ gây hiểu nhầm ở <code>docker stats</code></th><th>Nguồn cgroup v2 thật trên Linux</th><th>Chỉ số cAdvisor / Prometheus</th></tr>
</thead>
<tbody>
<tr><td>Container có đang bị bóp CPU không?</td><td><code>CPU %</code> (xoá mất cú đóng băng 80 ms trong trung bình 1s)</td><td><code>/sys/fs/cgroup/cpu.stat</code> (<code>nr_throttled</code>, <code>throttled_usec</code>)</td><td><code>rate(container_cpu_cfs_throttled_periods_total[1m]) / rate(container_cpu_cfs_periods_total[1m])</code></td></tr>
<tr><td>Hiện tại đang cách OOM bao xa?</td><td><code>MEM USAGE / LIMIT</code> (không tách thành phần)</td><td><code>memory.current</code> trừ <code>inactive_file</code> trong <code>memory.stat</code> (xem <code>anon</code> vs <code>file</code>)</td><td><code>container_memory_working_set_bytes / container_spec_memory_limit_bytes</code></td></tr>
<tr><td>Có đỉnh ngắn nào suýt làm chết không?</td><td>Không hiển thị!</td><td><code>/sys/fs/cgroup/memory.peak</code> (mức cao nhất từ lúc bật)</td><td><code>container_memory_max_usage_bytes</code></td></tr>
<tr><td>Đã bị bóp mềm hay OOM bao nhiêu lần?</td><td>Không hiển thị!</td><td><code>/sys/fs/cgroup/memory.events</code> (<code>high</code>, <code>max</code>, <code>oom</code>, <code>oom_kill</code>) &amp; <code>memory.pressure</code></td><td><code>increase(container_oom_events_total[15m])</code></td></tr>
</tbody>
</table>

<p>Dưới đây là lệnh đọc thẳng tệp cgroup v2 trên Linux và 2 câu truy vấn PromQL đặt ngay cạnh biểu đồ <code>p99</code> của k6 trên Grafana (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>) (<em>lệnh/PromQL tham chiếu &mdash; không chạy trên máy soạn macOS, cần Linux cgroups v2 / Prometheus; cơ chế theo dõi đỉnh và bộ đếm bị bóp tương đương đã chạy thật ở Demo 1 và Demo 3 phía trên</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Đọc sức khoẻ CPU &amp; RAM thật từ cgroup v2 bên trong container Linux (thay vì tin docker stats)</span>
docker exec labflow-api sh -c &#39;
  echo &quot;=== CPU ===&quot;; cat /sys/fs/cgroup/cpu.max; cat /sys/fs/cgroup/cpu.stat
  echo &quot;=== MEM ===&quot;; echo &quot;max=&#36;(cat /sys/fs/cgroup/memory.max) current=&#36;(cat /sys/fs/cgroup/memory.current) peak=&#36;(cat /sys/fs/cgroup/memory.peak)&quot;
  echo &quot;=== EVENTS ===&quot;; cat /sys/fs/cgroup/memory.events
  echo &quot;=== ANON vs FILE ===&quot;; grep -E &quot;^(anon|file|inactive_file|slab) &quot; /sys/fs/cgroup/memory.stat
&#39;

<span class="tok-comment"># PromQL 1: % chu kỳ CFS bị bóp CPU (điều tra ngay nếu &gt; 5-10% trùng lúc p99 nhảy)</span>
100 * rate(container_cpu_cfs_throttled_periods_total{name=&quot;labflow-api&quot;}[1m])
    / clamp_min(rate(container_cpu_cfs_periods_total{name=&quot;labflow-api&quot;}[1m]), 1)

<span class="tok-comment"># PromQL 2: Tỉ lệ working-set memory so với trần cứng container (cảnh báo &gt; 80%, khẩn cấp &gt; 90%)</span>
100 * container_memory_working_set_bytes{name=&quot;labflow-api&quot;}
    / container_spec_memory_limit_bytes{name=&quot;labflow-api&quot;}</code></pre>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ rảnh (Bài 10.1), nhưng p99 của API nhảy</div><div class="lz-nsub">Đọc ngay <code>cpu.stat</code> (<code>nr_throttled / nr_periods</code>). Nếu &gt;5&ndash;10%, nâng <code>cpu.max</code> (hoặc đổi sang <code>cpu.weight</code>) hoặc cắt đợt bùng phát CPU đa luồng (Demo 1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Container khởi động lại với Exit 137</div><div class="lz-nsub">Chạy <code>docker inspect ... .State.OOMKilled</code> + <code>dmesg -T | tail</code>. Nếu <code>false</code>, sửa thiếu handler <code>SIGTERM</code> / đua deploy (Demo 2C&rarr;2D), KHÔNG đi tìm rò rỉ RAM!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>OOMKilled=true</code> dù <code>docker stats</code> trông thấp</div><div class="lz-nsub">Đọc <code>memory.peak</code> và <code>memory.stat</code> (<code>anon</code> vs <code>file</code>), rồi săn Buffer/tiến trình con đột biến (Demo 3) hoặc rò rỉ heap (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Không bị bóp CPU, không OOM, nhưng vẫn khựng</div><div class="lz-nsub">Kiểm tra <code>memory.events</code> (bóp mềm <code>high</code>) và <code>memory.pressure</code>; nếu sạch, chuyển sang soi nhân hệ điều hành (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>) hoặc proxy/mạng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chốt dung lượng RAM production chỉ dựa vào một cái liếc <code>docker stats</code> lúc test nhẹ.</strong> Như Demo 3 chứng minh, <code>docker stats</code> làm mới mỗi 1&ndash;2 giây có thể hiện <code>45,7 MB</code> trong khi một đợt xuất báo cáo song song kéo dài 100 ms vọt lên <code>311,0 MB</code>. Luôn đọc <code>memory.peak</code> sau bài spike test thực tế (rồi cộng thêm 30&ndash;50% khoảng thở) trước khi khoá cứng <code>memory.max</code>.</p></div>

<h3>6. Tình huống &quot;Nếu&hellip; thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &quot;Nếu&hellip; thì sao?&quot;</h4>
<ul>
  <li><strong>Nếu bạn chạy ứng dụng Node.js dùng <code>cluster.fork()</code> theo <code>os.cpus().length</code> (trên máy chủ 8 lõi) bên trong container <code>0.5 vCPU</code> / <code>512 MB</code> thì sao?</strong> Bạn lập tức đẻ ra 8 tiến trình Node trong chiếc lồng nửa lõi và 512 MB: RAM nhân 8 lần (~320+ MB ngay lúc rảnh chưa có request!) và cả 8 worker tranh nhau đốt sạch 50 ms CPU quota trong ~6 ms, đẩy <code>nr_throttled</code> sát 100%. Luôn ghim số worker theo biến môi trường khớp với hạn mức thật của container.</li>
  <li><strong>Nếu bạn gỡ bỏ hoàn toàn <code>memory.max</code> trên mọi container của VPS 6 GB để &quot;khỏi bao giờ bị Exit 137&quot; thì sao?</strong> Mọi thứ sẽ <em>tệ hơn gấp nhiều lần</em>! Một endpoint Express rò rỉ hoặc lệnh xuất báo cáo phình RAM sẽ nuốt trọn 6 GB RAM của VPS cho tới khi <strong>OOM killer cấp máy chủ</strong> thức dậy &mdash; và vì nó thường chọn tiến trình đang giữ nhiều RAM nhất (điểm <code>oom_score</code>, xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">Hệ điều hành 8.3</a>), nạn nhân bị giết rất hay lại là <strong>PostgreSQL</strong> thay vì app bị rò rỉ! Luôn đặt <code>memory.max</code> cho container ứng dụng để khoanh vùng bán kính nổ.</li>
  <li><strong>Nếu bạn đặt <code>memory: 512M</code> rồi mở thêm <code>memswap_limit: 2G</code> (swap) để container đỡ chết OOM thì sao?</strong> Thay vì chết nhanh và khởi động lại sạch sẽ trong 2 giây, container sẽ tráo heap đang hoạt động ra đĩa swap (<code>si</code>/<code>so &gt; 0</code> trong <code>vmstat</code> ở Bài 10.1). Độ trễ API vọt từ 20 ms lên nhiều giây, làm nghẽn nginx và kéo toàn bộ người dùng vào lỗi Cloudflare <code>524</code> (~100&ndash;125 giây)!</li>
</ul>

<h4>Sự cố thật gắn với trần tài nguyên cứng</h4>
<ul>
  <li><strong>Cloudflare (18/11/2025):</strong> Thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn sinh tệp &quot;feature file&quot; của Bot Management trả dòng trùng và phình gần gấp đôi, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust, gặp lỗi <code>unwrap()</code> không xử lý) gây lỗi 5xx diện rộng từ 11:20 UTC (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">bài postmortem chính thức của Cloudflare</a>). <em>Bài học:</em> Mọi trần tài nguyên cứng &mdash; từ mảng giới hạn 200 phần tử tới <code>memory.max</code> của container &mdash; đều phải đi kèm kiểm tra kích thước đầu vào, cảnh báo trước khi chạm trần và từ chối êm ái (như HTTP <code>413</code> / backpressure) thay vì sập đột ngột.</li>
  <li><strong>cuongthai.com (VPS 6 GB &amp; sự cố đua deploy 06/07/2026):</strong> Build ảnh Next.js song song trên VPS 6 GB từng bị OOM giết thật (<code>exit 137</code>, giải quyết bằng cách build ở máy nhà 12 nhân / 31 GB rồi VPS chỉ kéo ảnh về), còn vụ <code>Exited (137)</code> + container mồ côi ngày 06/07/2026 lại bắt nguồn từ hai quy trình deploy tự động đua nhau (giải quyết bằng một script deploy tay duy nhất). <em>Bài học:</em> Tách tải build nặng khỏi máy chạy production, và luôn phân biệt <code>137</code> do OOM với <code>137</code> do vòng đời deploy.</li>
</ul>

<h4>Góc kẻ xấu: khuếch đại OOM và làm đói quota CPU của container</h4>
<p>Container nhỏ đặt giới hạn chặt mở ra hai hướng tấn công từ chối dịch vụ (DoS) tầng ứng dụng rất tốn ít băng thông (bạn sẽ học kỹ phòng thủ lưu lượng ở <a href="/courses/ddos-protection">Chống DDoS &amp; Bảo vệ Lưu lượng</a>):</p>
<ul>
  <li><strong>Khuếch đại đỉnh RAM gây vòng lặp OOM:</strong> Nếu một endpoint nạp trọn tệp tải lên, JSON khổng lồ hoặc báo cáo 96 MB vào RAM (như Demo 3 BEFORE), kẻ xấu chỉ cần gửi 4&ndash;6 request đồng thời là đẩy RSS vượt <code>memory.max</code>, ép container chết <code>Exit 137</code> liên tục (trả <code>502 Bad Gateway</code> cho mọi người dùng thật) mà gần như không tốn băng thông!</li>
  <li><strong>Làm đói quota CPU:</strong> Nếu một endpoint không giới hạn tần suất chạy việc nặng CPU (regex phức tạp, băm đồng bộ, resize ảnh lớn) trong container <code>0.5 vCPU</code>, vài request độc hại mỗi giây đã đốt sạch 50 ms quota ngay trong 15 ms đầu của mỗi chu kỳ 100 ms &mdash; đóng băng người dùng thật 85% thời gian trong khi cảnh báo CPU máy chủ vẫn im phăng phắc!</li>
</ul>
<p><strong>Cách phòng cụ thể bạn áp được ngay:</strong> chặn trần kích thước body ở cả nginx (<code>client_max_body_size</code>) và Express (<code>express.json({ limit: &#39;100kb&#39; })</code>), xử lý xuất báo cáo / tải tệp bằng luồng (stream) từng mẩu nhỏ cố định (Demo 3 AFTER), giới hạn số tác vụ nặng chạy song song, áp rate limit theo IP và tài khoản (giống cách <code>cuongthai.com</code> giới hạn câu hỏi AI), và luôn nhớ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ bắn tải vào máy lab <code>127.0.0.1</code> của mình hoặc môi trường staging có cho phép.</p>

<h3>Ở công ty làm thế nào</h3>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giữ giới hạn staging khớp production</span><span class="lz-d">Không bao giờ bắn load test trên staging không đặt giới hạn trong khi production chạy <code>0.5 vCPU / 512M</code> &mdash; bạn sẽ bỏ lọt toàn bộ lỗi bóp CPU và OOM tới tận ngày ra mắt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt chỉ số cgroup cạnh k6</span><span class="lz-d">Đưa tỉ lệ <code>nr_throttled</code>, <code>working_set / limit</code> và <code>oom_events</code> từ Prometheus/cAdvisor lên cùng một bảng Grafana với <code>p95</code>/<code>p99</code> của k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đặt đúng trần RAM vs CPU</span><span class="lz-d">Luôn có <code>memory.max</code> rõ ràng + cờ runtime khớp (<code>--max-old-space-size</code> / <code>MaxRAMPercentage</code>) + tắt êm <code>SIGTERM</code>; với API nhạy độ trễ, cho khoảng thở bùng phát CPU rộng (nhiều đội SRE trên Kubernetes đặt <code>requests.cpu</code> nhưng cân nhắc không siết <code>limits.cpu</code> quá chặt &mdash; bạn sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Duyệt kế hoạch &amp; chốt chống thoái lui</span><span class="lz-d">Kế hoạch load test có tech lead duyệt và báo trước khi chạy staging; báo cáo trước/sau đính kèm bảng <code>p99</code>, <code>nr_throttled</code>, <code>memory.peak</code> vào PR, kèm smoke perf trong CI (và quy trình ngày cao điểm sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống cỡ triệu người dùng</a>).</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Container Docker trên staging vừa chết với mã <code>Exited (137)</code>. Có phải chắc chắn ứng dụng bị rò rỉ bộ nhớ (OOM) không? Bạn gõ lệnh gì đầu tiên?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Chưa chắc. <code>137</code> bằng <code>128 + 9</code>, chỉ khẳng định tiến trình bị kết liễu bởi <code>SIGKILL</code>. Nguyên nhân có thể là OOM killer, <em>nhưng cũng có thể</em> do Docker ép tắt vì ứng dụng không kịp dừng trong <code>stop_grace_period</code> (10 giây) sau <code>SIGTERM</code>, hoặc do ai đó chạy <code>docker kill</code>. Việc đầu tiên em làm là chạy <code>docker inspect &lt;tên&gt; --format &#39;{{.State.OOMKilled}}&#39;</code> và <code>dmesg -T | grep -i oom</code> để xác minh OOM có thật sự xảy ra không.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao đã có <code>OOMKilled</code> trong <code>docker inspect</code> rồi còn phải kiểm <code>dmesg</code>?&quot; &rarr; Vì nếu một <em>tiến trình con</em> trong container bị OOM giết còn PID 1 vẫn sống, hoặc OOM xảy ra ở tầng máy chủ, <code>dmesg</code> và <code>/sys/fs/cgroup/memory.events</code> mới ghi đầy đủ PID, lượng RSS bị giết và sự kiện cgroup.</li>
      <li><em>Lỗi hay gặp:</em> Vội vàng lao vào chụp heap snapshot suốt mấy tiếng mà không kiểm tra <code>OOMKilled</code>, trong khi nguyên nhân thật chỉ là thiếu handler <code>SIGTERM</code> lúc deploy.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm Backend] &quot;Khi bắn load test, CPU máy chủ rảnh 80% và <code>docker stats</code> chỉ hiện <code>45%</code> CPU cho container API, nhưng <code>p99</code> nhảy từ 40 ms lên 200 ms. Chuyện gì đang xảy ra và bạn chứng minh bằng cách nào?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đây là dấu hiệu kinh điển của <strong>CFS CPU quota throttling (bị bóp CPU theo chu kỳ)</strong>. Vì cgroup tính hạn mức theo chu kỳ 100 ms (vd <code>50 ms / 100 ms</code> cho <code>0.5 vCPU</code>), các đợt bùng phát đa luồng (V8 GC, libuv, luồng JVM hoặc sóng request đồng thời) đốt sạch 50 ms quota ngay đầu chu kỳ rồi làm container đứng hình suốt phần còn lại của 100 ms &mdash; dù CPU máy còn trống và trung bình 1 giây của <code>docker stats</code> vẫn dưới 50%. Em chứng minh bằng cách đọc <code>/sys/fs/cgroup/cpu.stat</code> (<code>nr_throttled / nr_periods</code> và <code>throttled_usec</code>) hoặc chỉ số <code>container_cpu_cfs_throttled_periods_total</code> trên Prometheus, sau đó đo lại sau khi nâng quota CPU hoặc tối ưu đợt bùng phát CPU.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;<code>--cpus</code> khác gì <code>--cpu-shares</code>?&quot; &rarr; <code>--cpus</code> là trần cứng <code>cpu.max</code> bóp ngay cả khi máy rảnh; <code>--cpu-shares</code> là trọng số mềm <code>cpu.weight</code> chỉ chia phần khi CPU máy thật sự bị tranh chấp.</li>
      <li><em>Lỗi hay gặp:</em> Phán &quot;CPU mới 45% thì không thể do CPU được&quot; &mdash; quên mất trung bình 1 giây che kín cửa sổ 100 ms của CFS.</li>
    </ul>
  </li>
  <li><strong>[Mid-level Backend / DevOps] &quot;Team đặt <code>NODE_OPTIONS=--max-old-space-size=256</code> cho container Node.js có <code>--memory=512m</code>, thế nhưng nó vẫn chết <code>Exit 137</code> (<code>OOMKilled=true</code>) dù <code>heapUsed</code> của V8 chưa tới 30 MB. Làm sao chuyện đó xảy ra được?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> <code>--max-old-space-size</code> chỉ giới hạn vùng old-space heap JavaScript của V8 (chạm vùng này sẽ ra <code>Exit 134</code> <code>SIGABRT</code> chứ không phải <code>137</code>). Trong khi đó, <code>memory.max</code> của cgroup cộng <em>toàn bộ</em> bộ nhớ không thu hồi được của cả cây tiến trình trong container: <code>Buffer</code> / <code>ArrayBuffer</code> ngoài heap (<code>external</code>), thư viện C++ native (<code>sharp</code>, engine Prisma), stack luồng, tệp trong <code>tmpfs</code> và các tiến trình con (<code>ffmpeg</code>, worker xuất báo cáo). Em sẽ kiểm tra <code>process.memoryUsage().external</code>/<code>arrayBuffers</code>, đọc <code>/sys/fs/cgroup/memory.peak</code> và <code>memory.stat</code>, rồi thay các đoạn đọc trọn tệp/mảng vào RAM bằng xử lý theo luồng (stream).</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao lúc chạy test mở <code>docker stats</code> lại không thấy đỉnh RAM đó?&quot; &rarr; Vì <code>docker stats</code> lấy mẫu thưa (~1&ndash;2 giây/lần), dễ bỏ lọt các đỉnh ngắn hạn giữa hai nhịp làm mới, còn <code>memory.peak</code> của cgroup ghi liên tục ở tầng nhân.</li>
      <li><em>Lỗi hay gặp:</em> Hạ <code>--max-old-space-size</code> xuống <code>128 MB</code> &mdash; chỉ làm tăng cú dừng GC mà không hề chặn được OOM từ Buffer ngoài heap hay tiến trình con.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / SRE] &quot;Trên production, có nên lúc nào cũng đặt chặt cả CPU limit lẫn Memory limit cho mọi container web API không? Phân tích được&ndash;mất.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> <strong>Memory limit: CÓ, gần như bắt buộc</strong> &mdash; vì RAM không nén được, một container không trần có thể kéo OOM killer cấp máy chủ giết nhầm dịch vụ sống còn như PostgreSQL nằm cùng máy. Đặt <code>memory.max</code> khớp với cờ runtime (chừa 30&ndash;40% khoảng thở) và tắt swap cho container để lỗi nhanh thay vì khựng toàn hệ thống. <strong>Hard CPU limit: phải cẩn thận</strong> &mdash; đặt <code>cpu.max</code> quá chặt cho API web đa luồng hay bùng phát sẽ làm <code>p99</code> nhảy mạnh do CFS throttling ngay cả khi nút máy còn dư CPU. Nhiều đội SRE đảm bảo mức CPU nền bằng <code>cpu.weight</code> / Kubernetes <code>requests.cpu</code>, cho trần CPU đủ rộng (hoặc bỏ hard CPU limit với tầng API tin cậy và chỉ siết trần cứng cho batch job ồn ào), đồng thời gắn cảnh báo theo tỉ lệ <code>nr_throttled</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu bỏ hard CPU limit cho pod API thì phải chấp nhận rủi ro gì và giảm nhẹ thế nào?&quot; &rarr; Một vòng lặp vô hạn hoặc đợt tăng đột biến ở một pod có thể tranh chấp CPU tạm thời với pod cùng máy; ta giảm nhẹ bằng tỉ lệ <code>cpu.weight</code>/<code>requests</code> hợp lý, tự động mở rộng ngang (autoscale) và tách batch job sang nút riêng.</li>
      <li><em>Lỗi hay gặp:</em> Đánh đồng CPU và RAM rồi áp công thức &quot;siết chặt cả hai&quot; mà không phân biệt tài nguyên nén được và không nén được.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tái hiện bị bóp CPU khi máy đang rảnh:</strong> Chạy <code>node chay/perf-10-2-container/01-cfs-quota-throttling-p99.mjs</code> trên máy bạn. Kiểm chứng Pha 1 có <code>AvgCPU(1c)</code> và <code>HostCPU%</code> rất thấp nhưng <code>nr_thr/per</code> và <code>p99</code> lại vọt cao. Sau đó sửa <code>quotaMs</code> của Pha 1 từ <code>50</code> thành <code>100</code> (mô phỏng <code>1.0 vCPU</code>) và đổi <code>parallelThreads</code> từ <code>4</code> xuống <code>2</code>; chạy lại và ghi nhận <code>nr_throttled</code> cùng <code>p99</code> thay đổi ra sao.</li>
  <li><strong>So 4 mã thoát thật (134, OOM 137, tắt chậm 137 và 0):</strong> Chạy <code>node chay/perf-10-2-container/02-exit-137-vs-134-vs-143.mjs</code>. Quan sát Kịch bản B (<code>LastHeap</code> rất nhỏ nhưng <code>LastExt</code> lớn &rarr; <code>Exit 137</code>) vs Kịch bản C (<code>LastRSS</code> nhỏ, <code>OOMKilled=false</code> &rarr; VẪN ra <code>Exit 137</code>). Để Kịch bản C thoát sạch mã <code>0</code>, hãy làm <strong>đồng thời cả hai</strong> bước: thay handler <code>SIGTERM</code> ở nhánh <code>slow_shutdown</code> bằng <code>server.close(() =&gt; process.exit(0))</code> <strong>và</strong> tăng <code>stopGraceMs</code> của Kịch bản C lên lớn hơn <code>5000</code> (vd <code>6000</code>, vì request <code>/work</code> mất <code>5000 ms</code> mới xong &mdash; chỉ làm một trong hai vẫn dính <code>SIGKILL</code> / <code>Exit 137</code>).</li>
  <li><strong>Bắt điểm mù bộ nhớ của <code>docker stats</code>:</strong> Chạy <code>node chay/perf-10-2-container/03-stats-polling-vs-real-spikes.mjs</code>. So <code>PollMax(1.5s)</code> với <code>TruePeak(memory.peak)</code> giữa hai chế độ <code>before_buffer</code> và <code>after_stream</code>.</li>
  <li><strong>Tự kiểm cgroup v2 thật với Docker (tuỳ chọn trên Docker Desktop máy bạn / VPS Linux):</strong> Chạy một container dùng xong xoá: <code>docker run --rm --cpus=&quot;0.5&quot; --memory=&quot;256m&quot; node:22-alpine node -e &quot;const t=Date.now(); while(Date.now()-t&lt;3000){} console.log(require(&#39;fs&#39;).readFileSync(&#39;/sys/fs/cgroup/cpu.stat&#39;,&#39;utf8&#39;))&quot;</code> và nhìn tận mắt <code>nr_throttled</code> nhảy số!</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có bảng kết quả chạy thật trên máy mình từ cả 3 script, cho thấy (a) nâng <code>quotaMs</code> hoặc giảm <code>parallelThreads</code> đưa <code>nr_throttled</code> về 0 và hạ <code>p99</code> &gt;3&times;, (b) đủ 4 mã thoát thật (<code>134</code>, OOM <code>137</code>, timeout <code>137</code> và <code>0</code>), và (c) <code>before_buffer</code> lộ khoảng mù &gt;150 MB giữa lấy mẫu 1,5 giây và đỉnh thật toàn cây tiến trình mà <code>after_stream</code> kéo giảm &gt;2&times;.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">cgroups v2 (nhóm kiểm soát tài nguyên)</span><span class="v">Cơ chế nhân Linux đo đếm và áp trần CPU, bộ nhớ, số tiến trình và đĩa cho toàn bộ cây tiến trình trong container.</span></div>
  <div class="kv"><span class="k">CFS CPU quota (hạn mức CPU theo chu kỳ <code>cpu.max</code>)</span><span class="v">Ngân sách thời gian CPU cứng trong mỗi chu kỳ 100 ms (vd <code>50000 100000</code> cho <code>0.5 vCPU</code>); tiêu hết là toàn bộ luồng bị đóng băng chờ chu kỳ mới.</span></div>
  <div class="kv"><span class="k"><code>nr_throttled</code> &amp; <code>throttled_usec</code> (số lần &amp; thời gian bị bóp CPU)</span><span class="v">Hai bộ đếm trong <code>/sys/fs/cgroup/cpu.stat</code> ghi lại số chu kỳ 100 ms bị đóng băng và tổng micro-giây phải chờ &mdash; bằng chứng thật của CPU throttling.</span></div>
  <div class="kv"><span class="k">CPU weight / shares (trọng số CPU mềm <code>cpu.weight</code>)</span><span class="v">Độ ưu tiên CPU tương đối, không bao giờ bóp khi máy đang rảnh mà chỉ chia phần khi CPU vật lý thật sự tranh chấp.</span></div>
  <div class="kv"><span class="k"><code>memory.high</code> vs <code>memory.max</code> (ngưỡng mềm vs trần cứng bộ nhớ)</span><span class="v"><code>memory.high</code> kích hoạt thu hồi bộ nhớ làm chậm tiến trình; <code>memory.max</code> là bức tường cứng gọi OOM Killer bắn <code>SIGKILL</code>.</span></div>
  <div class="kv"><span class="k">Exit 137 (<code>SIGKILL</code>) vs Exit 134 (<code>SIGABRT</code>)</span><span class="v"><code>137</code> = bị kết liễu bằng <code>SIGKILL</code> (OOM killer <em>hoặc</em> hết giờ chờ <code>docker stop</code>); <code>134</code> = tiến trình/V8 tự huỷ (vd chạm trần heap JS).</span></div>
  <div class="kv"><span class="k"><code>memory.peak</code> &amp; working set (đỉnh bộ nhớ &amp; tập đang dùng)</span><span class="v">Mức RAM cao nhất container từng chạm từ lúc bật (<code>memory.peak</code>) và phần RAM đang dùng không dễ thu hồi (<code>memory.current - inactive_file</code>).</span></div>
  <div class="kv"><span class="k"><code>OOMKilled</code> &amp; <code>memory.events</code> (cờ &amp; bộ đếm sự kiện OOM)</span><span class="v">Cờ trong <code>docker inspect</code> và bộ đếm sự kiện của cgroup v2 (<code>high</code>, <code>oom</code>, <code>oom_kill</code>) xác minh <code>Exit 137</code> có phải OOM thật hay không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giới hạn Docker ghi thẳng vào <strong>Linux cgroups v2</strong> (<code>cpu.max</code>, <code>memory.max</code>): một máy chủ rảnh 95% vẫn có thể đóng băng container hơn 80 ms mỗi chu kỳ 100 ms khi hạn mức CPU chạm đáy.</li>
  <li>Runtime đa luồng (Node.js V8 GC + libuv, JVM GC + Tomcat) đốt sạch hạn mức <code>0.5 vCPU</code> chỉ trong một phần nhỏ của 100 ms, đẩy <code>nr_throttled</code> lên và làm <code>p99</code> nhảy vọt (Demo 1: <code>201,3 ms &rarr; 45,0 ms</code> chỉ bằng cách nâng quota, hoặc <code>16,2 ms</code> khi tối ưu đợt bùng phát CPU).</li>
  <li><strong><code>Exit 137</code> chỉ có nghĩa là <code>SIGKILL</code></strong> &mdash; có thể là OOM thật (kể cả <code>Buffer</code> ngoài heap mà <code>--max-old-space-size</code> không thấy) HOẶC do tắt chậm vượt <code>stop_grace_period</code> (Demo 2). Luôn kiểm <code>docker inspect ... .State.OOMKilled</code> và <code>dmesg</code>.</li>
  <li><strong><code>docker stats</code> che mất những đỉnh gây sập production:</strong> lấy mẫu thưa 1&ndash;2 giây xoá sạch các cú đóng băng CFS và bỏ lọt đỉnh <code>+265,3 MB</code> trong Demo 3. Hãy tin <code>cpu.stat</code>, <code>memory.peak</code>, <code>memory.events</code> và Prometheus/cAdvisor.</li>
  <li>Luôn đặt <code>memory.max</code> cho container ứng dụng (bảo vệ PostgreSQL khỏi bị host OOM killer giết nhầm) đi kèm cờ heap runtime khớp và xử lý dạng stream; còn với CPU của API nhạy độ trễ, hãy cho khoảng thở bùng phát đủ rộng hoặc dùng <code>cpu.weight</code>.</li>
  <li>Khi cả máy chủ (Bài 10.1) lẫn giới hạn container đều sạch mà ứng dụng vẫn khựng, hãy đi tiếp sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a> để soi sâu vào nhân Linux bằng <code>perf</code> và eBPF.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; Phương pháp USE (The USE Method)</span><span class="lc-sub">Cách ánh xạ Utilization, Saturation và Errors thẳng sang bị bóp CPU cgroup (saturation) và OOM kill (errors).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Vì sao chỉ số bão hoà (tỉ lệ bị bóp CPU, khoảng trống working-set bộ nhớ) phải luôn nằm cạnh độ trễ p99 trên mọi bảng giám sát.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức API Node.js</span><span class="lc-sub">Tài liệu chuẩn cho process.memoryUsage() (rss/heapUsed/external), process.cpuUsage(), xử lý SIGTERM và --max-old-space-size dùng trong Demo 1&ndash;3.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Cách ghép kịch bản tải mô hình mở (arrival-rate) với chỉ số container cAdvisor/Prometheus để phơi bày đỉnh bị bóp CPU.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare &mdash; Postmortem sự cố 18/11/2025</span><span class="lc-sub">Sự cố thực tế cho thấy hậu quả khi dữ liệu vượt trần tài nguyên cấp phát cứng mà thiếu kiểm soát và cơ chế từ chối êm ái.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — perf, eBPF and bpftrace at a glance|||10.3 — perf, eBPF và bpftrace nhìn nhanh",
      slug: "perf-10-3-perf-ebpf",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng perf vẽ flame graph toàn hệ thống (cả kernel lẫn app), hiểu cách eBPF/bcc/bpftrace quan sát máy chủ Linux không sửa code, đo tác động bão syscall và tiến trình sống ngắn, và giữ nguyên tắc quyền root an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 &middot; Lesson 10.3 &middot; The host, containers and the network path</span>
<h2>When in-app profilers go blind to the kernel and neighbor processes: using perf, eBPF, bcc and bpftrace to see across the whole Linux host without touching app code</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a> you triaged the host in 60 seconds, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a> you unmasked container CPU throttling and OOM limits. Yet sometimes your Node.js CPU profile (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a>) or JVM profile (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Lesson 7.2</a>) shows a flat wall of opaque runtime frames while kernel CPU (<code>%sys</code>) spikes or tail latency jumps for mysterious reasons. This lesson introduces the Linux host-wide microscope: <strong><code>perf</code></strong> for whole-system CPU flame graphs across user-space and kernel-space, <strong>eBPF</strong> for safe zero-code observation inside the kernel, ready-made <strong><code>bcc</code></strong> tools and <strong><code>bpftrace</code></strong> one-liners &mdash; plus the strict <code>root</code> / capability boundaries you must never cross carelessly.</p>

<h3>1. Why in-app profilers are not enough: the user-space vs kernel-space boundary</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Linux &amp; Bash 0.2 &mdash; Kernel, shell, terminal</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Performance with the USE method</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Operating Systems 15.2 &mdash; perf and flame graphs</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">Operating Systems 15.5 &mdash; Practical eBPF: bpftrace and BCC</a>: those lessons teach OS internals and kernel tracing foundations. Here we do <strong>not</strong> repeat shell basics or write C kernel programs &mdash; we focus on <strong>when and how a performance engineer reaches for <code>perf</code>, <code>bcc</code>, and <code>bpftrace</code> during a live load test</strong>, what blind spots they expose beneath your Node.js or Spring Boot runtime, and how to stay safe with root privileges.</p></div>

<p><strong>New to operating-system boundaries?</strong> Every Linux server splits execution into two layers. <strong>User-space</strong> is where your application processes live (Node.js, Spring Boot, nginx, PostgreSQL). They cannot touch disks, network cards, or other processes directly; whenever your code reads a file, opens a TCP socket, or spawns a child process, it makes a <strong>system call (syscall)</strong> &mdash; crossing a protected gate into <strong>kernel-space</strong>, where the Linux kernel executes the real hardware work and enforces security and cgroup rules.</p>

<p>Think of a <strong>busy pho restaurant at noon inside a shared food court</strong>. Your Node.js profiler (<code>--cpu-prof</code>) is a security camera mounted <em>inside your own pho kitchen</em>: it clearly shows whether a cook is slicing beef slowly or ladling broth clumsily. However, that camera goes completely blind the moment a waiter steps out into the <em>shared loading dock and hallway</em> (the Linux kernel). If the hallway is jammed with delivery carts (thousands of tiny syscalls or TCP retransmits), or if the stall next door (nginx, PostgreSQL, or a runaway backup job) is spawning hundreds of tiny delivery runs per second, your kitchen camera only shows your waiter standing at the door waiting. To see both the kitchen and the hallway on one screen, you need a <strong>building-wide ceiling camera</strong>: <code>perf</code> and <code>eBPF</code>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">App Profilers</span><span class="lz-v"><code>node --cpu-prof</code>, V8 Inspector, JDK Flight Recorder. High clarity inside JS/Java methods; blind to kernel internals and neighbor processes.</span></div>
<div class="lz-layer"><span class="lz-k">Linux <code>perf</code></span><span class="lz-v">Hardware PMU + timer sampling across <em>every</em> CPU core, process, native library, and kernel function simultaneously &rarr; whole-system flame graph.</span></div>
<div class="lz-layer"><span class="lz-k">eBPF / bcc / bpftrace</span><span class="lz-v">Event-driven miniature programs verified and JIT-compiled inside the kernel &rarr; trace syscalls, disk I/O, TCP retransmits, short-lived processes, and off-CPU waits with zero app code edits.</span></div>
<div class="lz-layer"><span class="lz-k">Linux Kernel &amp; Hardware</span><span class="lz-v">Scheduler (CFS), VFS/ext4, TCP/IP stack, NVMe/SSD drivers, CPU cores, and cgroups v2.</span></div>
</div>

<h3>2. <code>perf record</code>, <code>perf report</code> and whole-system flame graphs (Demo 1)</h3>

<p><strong><code>perf</code></strong> is Linux&#39;s built-in profiler, shipped alongside the kernel itself. Instead of instrumenting every function call (which would crush throughput), <code>perf</code> uses <strong>statistical sampling</strong>: at a fixed frequency &mdash; commonly <code>99 Hz</code> (99 times per second per CPU core) &mdash; the kernel briefly interrupts each active core and records the full call stack from the top kernel function all the way down into user-space. Why <code>99</code> instead of <code>100</code>? To avoid <em>lockstep sampling</em>: many OS timers and app intervals tick on exact 10 ms or 100 ms boundaries, so sampling at 99 Hz prevents accidentally catching only the same periodic tick over and over.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Record while load runs</span><span class="lz-d">Run <code>perf record -F 99 -a -g -- sleep 30</code> on the target Linux host while k6 hits staging. Writes raw samples to <code>perf.data</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Quick triage with report</span><span class="lz-d">Open <code>perf report --stdio</code> to see the top self-time symbols immediately (e.g., <code>entry_SYSCALL_64</code>, <code>vfs_read</code>, <code>tcp_sendmsg</code>, or app code).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Collapse stacks</span><span class="lz-d">Pipe <code>perf script</code> through Brendan Gregg&#39;s <code>stackcollapse-perf.pl</code> to merge identical call paths into <code>.folded</code> lines.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Render system flame graph</span><span class="lz-d">Pipe into <code>flamegraph.pl &gt; system-flame.svg</code>. One SVG now shows nginx, Node.js, PostgreSQL, and Linux kernel functions side by side by CPU width.</span></div>
</div>

<p>On a real Linux VPS or staging server, the full 30-second capture pipeline looks like this (<em>not executed in this lesson &mdash; requires a Linux kernel with <code>perf</code> and root/<code>CAP_PERFMON</code>; the equivalent user-vs-kernel CPU split and syscall-storm fix run live in Demo 1 right below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on a Linux host (Ubuntu/Debian: sudo apt install linux-tools-common linux-tools-$(uname -r))</span>
<span class="tok-comment"># 1. Sample all CPUs (-a) at 99 Hz (-F 99) with call graphs (-g) for 30s during a load test</span>
sudo perf record -F 99 -a -g -- sleep 30

<span class="tok-comment"># 2. Quick terminal summary sorted by overhead (no GUI needed over SSH)</span>
sudo perf report --stdio --no-children | head -n 35

<span class="tok-comment"># 3. Export a whole-system Flame Graph SVG (using Brendan Gregg&#39;s FlameGraph repo)</span>
sudo perf script | ./stackcollapse-perf.pl | ./flamegraph.pl --title &quot;Staging Host Under Load&quot; &gt; system-flame.svg

<span class="tok-comment"># Tip for Node.js &amp; JVM symbols inside a whole-system perf flame graph:</span>
<span class="tok-comment">#   Node.js: start with &#96;node --perf-basic-prof server.mjs&#96; (writes /tmp/perf-&lt;pid&gt;.map)</span>
<span class="tok-comment">#   Java:    add &#96;-XX:+PreserveFramePointer&#96; (or use async-profiler from Lesson 7.2 for JVM-only)</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Running <code>perf record</code> at huge frequencies or without symbols, filling your VPS disk with useless hex addresses.</strong> Two mistakes hit beginners immediately: (1) Passing <code>-F 10000</code> or forgetting <code>-- sleep 30</code> lets <code>perf.data</code> grow into gigabytes within minutes &mdash; fatal on a small VPS (remember cuongthai.com&#39;s 18/08/2026 disk crash at 1.8 GB free). Keep <code>-F 99</code> and always bound the duration with <code>-- sleep 30</code>. (2) Profiling Node.js or Java without symbol maps (<code>--perf-basic-prof</code>) or frame pointers leaves huge blocks labeled <code>[unknown]</code> or raw hex addresses like <code>0x7f8a1c...</code>. If you only need JS or Java symbols, start with <code>node --cpu-prof</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) or <code>async-profiler</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Lesson 7.2</a>); escalate to <code>perf</code> when kernel time (<code>%sys</code>) or multiple processes dominate.</p></div>

<p><strong>Demo 1 &mdash; Seeing the user-space blind spot and fixing a kernel syscall storm (real measurement):</strong> To make the difference between an app-only profiler and a system-level view concrete on any OS, <code>chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs</code> runs a real <code>node:http</code> LabFlow endpoint (<code>GET /api/logs/export</code> on <code>127.0.0.1:19743</code>) under an <strong>open-model</strong> load generator (<code>120 req/s &times; 2.0s = 240 reqs/phase</code>). In <strong>BEFORE</strong>, the route opens a 128 KB diagnostic log and reads it in tiny <code>64-byte</code> synchronous chunks &mdash; firing over 2,000 syscalls per request. We simultaneously attach V8&#39;s built-in CPU profiler (<code>inspector</code>) and measure OS <code>user</code> vs <code>system (kernel)</code> CPU via <code>process.cpuUsage()</code>. In <strong>AFTER</strong>, we apply the fix that a whole-system <code>perf</code> flame graph points straight to: read in <code>64 KB</code> blocks with a 1-second memory buffer.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs (core excerpt)</span>
function readAuditLogBefore() {
  <span class="tok-comment">// Anti-pattern: open + 2,048 tiny 64-byte read() syscalls + fstat + close on EVERY request</span>
  const fd = fs.openSync(FIXTURE_PATH, &#39;r&#39;);
  syscallEstimate += 1;
  try {
    const stat = fs.fstatSync(fd);
    syscallEstimate += 1;
    let total = 0, checksum = 0;
    while (total &lt; stat.size) {
      const n = fs.readSync(fd, tinyScratch, 0, tinyScratch.length, total); <span class="tok-comment">// 64 bytes each!</span>
      syscallEstimate += 1;
      if (n &lt;= 0) break;
      checksum = (checksum + tinyScratch[0] + n) &amp; 0xffff;
      total += n;
    }
    return { bytes: total, checksum, mode: &#39;before-64B-syscalls&#39; };
  } finally {
    fs.closeSync(fd);
    syscallEstimate += 1;
  }
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: OPEN MODEL (120 req/s x 2.0s = 240 reqs/phase) on http://127.0.0.1:19743/api/logs/export

Phase                           | p50(ms) | p95(ms) | p99(ms) | Syscalls/req | UserCPU(ms) | SysCPU(ms) | Kernel%
--------------------------------+---------+---------+---------+--------------+-------------+------------+--------
BEFORE (64B fs.readSync/req)    |    1.64 |    2.15 |    2.69 |       2051.0 |       249.8 |      245.5 |   49.6%
AFTER  (64KB + 1s buffer)       |    0.33 |    0.52 |    0.67 |          0.0 |        93.5 |       57.9 |   38.2%

What V8 --cpu-prof (user-space only) sees:
  BEFORE top V8 frames: read=70.7%, post=5.8%, writeUtf8String=3.7%, (anonymous)=3.2%
  AFTER  top V8 frames: post=84.3%, nextTick=4.3%, Readable.read=4.3%, _addHeaderLine=4.2%

Result: p95 improved 4.1x (2.15ms -&gt; 0.52ms) | Kernel SysCPU dropped 4.2x (245.5ms -&gt; 57.9ms) | Syscalls 492240 -&gt; 10</div>

<p>Read those numbers like a detective. In <strong>BEFORE</strong>, V8&#39;s user-space profiler only tells you <code>read=70.7%</code> &mdash; a single opaque box at the JavaScript boundary. Meanwhile, <strong>49.6% of the process&#39;s entire CPU time (<code>245.5 ms</code>) was burned inside the OS kernel</strong> crossing the user/kernel gate <code>492,240</code> times in two seconds! On a real Linux host, <code>perf record -a -g</code> would crack that opaque box wide open, displaying a wide plateau of kernel frames (<code>entry_SYSCALL_64 &rarr; ksys_read &rarr; vfs_read &rarr; copy_to_user</code>). Once we collapse tiny syscalls into <code>64 KB</code> chunked reads + a 1-second buffer in <strong>AFTER</strong>, total syscalls plunge from <code>492,240</code> to <code>10</code>, kernel <code>SysCPU</code> drops <strong>4.2&times;</strong> (<code>245.5 ms &rarr; 57.9 ms</code>), and <code>p95</code> drops <strong>4.1&times;</strong> (<code>2.15 ms &rarr; 0.52 ms</code>).</p>

<h3>3. eBPF: observing without editing code, and why it beats <code>strace</code> by an order of magnitude (Demo 2)</h3>

<p><code>perf</code> samples periodically &mdash; great for hot CPU loops, but sampling can miss rare events (like a 12 ms disk stall that happens once every 25 requests, or a child process that lives for 3 ms). That is where <strong>eBPF</strong> (<em>Extended Berkeley Packet Filter</em>) shines. Originally created in the 1990s to filter network packets, modern Linux eBPF evolved into a general-purpose, sandboxed in-kernel runtime. It lets you attach tiny observation programs directly to kernel hooks (<code>tracepoints</code>, <code>kprobes</code>) or user-space function hooks (<code>uprobes</code>) <strong>without modifying a single line of application code, without restarting your container, and without loading risky custom kernel modules (<code>.ko</code>) that could crash the host</strong>.</p>

<p>How can running code inside the Linux kernel be safe? Because every eBPF program passes through a strict four-stage gate before it ever executes:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Author</span><span class="lz-t">Tool generates BPF bytecode</span><span class="lz-d">You run a ready-made <code>bcc</code>/<code>libbpf</code> tool or a <code>bpftrace</code> one-liner; it compiles into compact eBPF instructions.</span></div>
<div class="lz-step"><span class="lz-k">2. Verify</span><span class="lz-t">In-kernel Verifier rejects bugs</span><span class="lz-d">The Linux kernel statically proves the program terminates (no infinite loops), never reads out-of-bounds memory, and cannot panic the kernel.</span></div>
<div class="lz-step"><span class="lz-k">3. JIT &amp; Attach</span><span class="lz-t">Native machine speed on hooks</span><span class="lz-d">The kernel JIT-compiles the bytecode into native x86/ARM instructions and attaches it to events like <code>sched_process_exec</code> or <code>block_rq_complete</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Aggregate</span><span class="lz-t">Summarize inside eBPF Maps</span><span class="lz-d">Instead of streaming every raw event to disk, the probe updates tiny counters or log2 histograms in kernel memory, printing only the summary.</span></div>
</div>

<p>That 4th stage &mdash; <strong>in-kernel aggregation inside eBPF Maps</strong> &mdash; is the secret behind eBPF&#39;s low production overhead compared to older tracers like <code>strace</code> (covered in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-2-strace-ltrace">Operating Systems 11.3 &mdash; strace and ltrace</a>):</p>

<table>
<thead>
<tr><th>Tool</th><th>How it hooks</th><th>Production overhead</th><th>Best used for</th></tr>
</thead>
<tbody>
<tr><td><strong><code>strace</code></strong></td><td>Uses <code>ptrace</code>: pauses the target process <em>twice</em> per syscall (entry + exit) and copies data to user-space</td><td><strong>Very high</strong> (can slow syscall-heavy apps by many times &mdash; dangerous on live traffic!)</td><td>Debugging a single failing command or dev container locally</td></tr>
<tr><td><strong><code>perf</code></strong></td><td>Periodic CPU / hardware-counter sampling (e.g., 99 Hz)</td><td><strong>Low</strong> (usually a few percent CPU at 99 Hz)</td><td>Finding where CPU time goes across all processes &amp; kernel (flame graphs)</td></tr>
<tr><td><strong>eBPF (<code>bcc</code> / <code>bpftrace</code>)</strong></td><td>Event-driven hooks inside kernel; aggregates histograms/counters in eBPF Maps</td><td><strong>Low to moderate</strong> when aggregated in-kernel (high if you <code>printf()</code> hot events!)</td><td>Latency distributions (disk, TCP, scheduler), short-lived processes, off-CPU waits, zero-code tracing</td></tr>
</tbody>
</table>

<p><strong>Demo 2 &mdash; Zero-code observation and the observer effect (real measurement):</strong> Let us prove both ideas &mdash; observing with <em>zero edits to the route handler</em>, and why per-event tracing destroys latency while in-memory log2 histograms cost almost nothing. In <code>chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs</code> (port <code>127.0.0.1:19744</code>, open-model <code>200 req/s &times; 1.5s = 300 reqs/phase</code>), our LabFlow room-availability handler stays <strong>100% untouched across all 3 phases</strong> (with every 25th request hitting a 12 ms tail hiccup). We attach an external observer via Node.js&#39;s built-in <code>node:diagnostics_channel</code> (the Node runtime parallel to zero-code hooks):</p>
<ol>
  <li><strong>Phase 1 (Baseline):</strong> No observer attached.</li>
  <li><strong>Phase 2 (BEFORE &mdash; <code>strace</code> / naive <code>printf</code> style):</strong> External observer synchronously writes and flushes a trace line on <em>every single event</em>.</li>
  <li><strong>Phase 3 (AFTER &mdash; eBPF Map / <code>bpftrace hist()</code> style):</strong> External observer only increments a power-of-two bucket in memory (<code>Log2Histogram</code>) and prints the ASCII histogram at the end.</li>
</ol>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs (core excerpt)</span>
<span class="tok-comment">// Phase 3: Zero edits to the HTTP handler! Subscribe externally &amp; aggregate in a log2 histogram</span>
const reqStartCh = dc.channel(&#39;http.server.request.start&#39;);
const resFinishCh = dc.channel(&#39;http.server.response.finish&#39;);

const hist = new Log2Histogram();
const startTimes3 = new WeakMap();
const onStart3 = ({ request }) =&gt; startTimes3.set(request, performance.now());
const onFinish3 = ({ request }) =&gt; {
  const t = startTimes3.get(request);
  if (t !== undefined) hist.recordUs((performance.now() - t) * 1000);
};
reqStartCh.subscribe(onStart3);
resFinishCh.subscribe(onFinish3);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: OPEN MODEL (200 req/s x 1.5s = 300 reqs/phase) | Handler code UNCHANGED in all 3 phases

Mode                               | p50(ms) | p95(ms) | p99(ms) | Achieved RPS | TotalCPU(ms)
-----------------------------------+---------+---------+---------+--------------+-------------
1. Baseline (no observer)          |    0.30 |    0.98 |   13.17 |        198.7 |        124.5
2. BEFORE (per-event sync trace)   |    5.46 |   21.90 |   25.93 |        198.0 |        143.4
3. AFTER  (in-memory log2 hist)    |    0.34 |    1.09 |   13.34 |        199.0 |        114.1

Zero-code probe output from Phase 3 (bpftrace hist() / bcc biolatency format, server-side duration):
@http_duration_us (n=300):
           [8, 15] us |    1 | @
          [16, 31] us |   42 | @@@@@@@
          [32, 63] us |  196 | @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
         [64, 127] us |   45 | @@@@@@@
        [128, 255] us |    3 | @
        [256, 511] us |    1 | @
     [8192, 16383] us |   12 | @@

Observer effect: per-event sync trace inflated p50 17.9x &amp; p95 22.4x | in-memory log2 histogram kept p50 within 0.04ms of baseline while catching all 300 events (including the 12ms bimodal tail).</div>

<p>Look at that contrast! Naive per-event tracing (Phase 2) inflated <code>p50</code> by <strong>17.9&times;</strong> (<code>0.30 &rarr; 5.46 ms</code>) and <code>p95</code> by <strong>22.4&times;</strong> (<code>0.98 &rarr; 21.90 ms</code>) &mdash; completely distorting the very latency you were trying to measure! Meanwhile, aggregating in a power-of-two histogram (Phase 3) kept <code>p50</code> within <code>0.04 ms</code> of baseline while still revealing the exact <strong>bimodal distribution</strong>: 288 fast requests in <code>8&ndash;511 &mu;s</code> and a sharp second island of <strong>12 slow requests in <code>[8192, 16383] &mu;s</code> (8&ndash;16 ms)</strong>. That ASCII bar chart is the exact visual format printed by Linux <code>biolatency</code> and <code>bpftrace</code> <code>hist()</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Calling <code>printf()</code> inside a <code>bpftrace</code> probe on a hot kernel event (like <code>read</code>, <code>write</code>, or <code>sched_switch</code>).</strong> People hear &ldquo;eBPF is fast&rdquo; and assume any <code>bpftrace</code> command is safe on production. Not true! If you attach <code>printf()</code> to a hook firing 200,000 times/second, you force the kernel to stream 200,000 text events per second across the ring buffer to user-space &mdash; recreating the exact observer effect from Phase 2, dropping events, and burning CPU. Always aggregate inside kernel maps first using <code>count()</code>, <code>hist()</code>, or <code>stats()</code>, and filter by <code>pid == ...</code> or <code>comm == &quot;node&quot;</code> whenever possible.</p></div>

<h3>4. Ready-made <code>bcc</code> tools and <code>bpftrace</code> one-liners (Demo 3)</h3>

<p>You do <strong>not</strong> need to write raw eBPF C code to get value on day one. The Linux ecosystem gives you two practical tiers:</p>
<ul>
  <li><strong><code>bcc</code> (BPF Compiler Collection) / <code>libbpf-tools</code>:</strong> Dozens of battle-tested, single-purpose CLI utilities maintained by the IO Visor project (with Brendan Gregg as a major contributor). On Ubuntu/Debian, installing <code>bpfcc-tools</code> puts commands like <code>execsnoop-bpfcc</code> and <code>biolatency-bpfcc</code> directly in your terminal; newer CO-RE (<em>Compile Once &ndash; Run Everywhere</em>) builds under <code>libbpf-tools</code> run with even smaller RAM and zero runtime LLVM compilation.</li>
  <li><strong><code>bpftrace</code>:</strong> A high-level tracing language inspired by <code>awk</code> and <code>DTrace</code>. When no ready-made <code>bcc</code> tool answers your exact question, a 1-to-3-line <code>bpftrace</code> command fills the gap in seconds.</li>
</ul>

<p>Here are the <strong>7 ready-made <code>bcc</code> tools</strong> every backend/performance engineer should keep in a cheat sheet for Linux load tests:</p>

<table>
<thead>
<tr><th><code>bcc</code> tool (Ubuntu: <code>*-bpfcc</code>)</th><th>What it hooks in Linux</th><th>Bottleneck it catches under load</th><th>Blind spot it fixes</th></tr>
</thead>
<tbody>
<tr><td><strong><code>execsnoop</code></strong></td><td><code>sched_process_exec</code> / <code>execve</code></td><td>Short-lived child process storms (e.g., app spawning CLI/shell tools per request)</td><td><code>top</code> and <code>ps</code> poll every 1s and miss processes living 3&ndash;5 ms</td></tr>
<tr><td><strong><code>biolatency</code></strong></td><td>Block disk I/O issue &rarr; complete</td><td>Bimodal disk I/O tail latency (fast cache hits vs slow 20 ms disk flushes)</td><td><code>iostat</code> only prints averages (<code>await</code>), hiding tail spikes</td></tr>
<tr><td><strong><code>opensnoop</code></strong></td><td><code>openat</code> syscall</td><td>Apps re-opening config, certs, or templates on every HTTP request</td><td>Invisible in HTTP logs; quietly inflates <code>%sys</code> CPU</td></tr>
<tr><td><strong><code>tcpconnect</code> / <code>tcpaccept</code></strong></td><td>Kernel TCP connect/accept paths</td><td>Missing HTTP/DB keep-alive causing thousands of new TCP handshakes/sec</td><td>Connects host view directly to proxy tuning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>)</td></tr>
<tr><td><strong><code>tcpretrans</code></strong></td><td><code>tcp:tcp_retransmit_skb</code></td><td>Packet loss, overloaded NIC queues, or flaky upstream links causing 200 ms+ retries</td><td><code>netstat</code> only shows cumulative counters, not which IP/port/PID retransmitted</td></tr>
<tr><td><strong><code>runqlat</code></strong></td><td>Scheduler wakeup &rarr; on-CPU</td><td>Threads waiting in the CPU run queue due to host overload or cgroup throttling</td><td>Proves CPU saturation latency in microseconds alongside <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a></td></tr>
<tr><td><strong><code>offcputime</code></strong></td><td>Scheduler context switches</td><td>Where threads spend time <em>sleeping</em> (locks, disk wait, network wait)</td><td>On-CPU flame graphs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a>) only see running CPU, never blocked waits</td></tr>
</tbody>
</table>

<p>On a Linux staging server, these exact <code>bcc</code> commands and <code>bpftrace</code> one-liners give answers in 10&ndash;30 seconds (<em>not executed in this lesson &mdash; requires Linux with <code>bpfcc-tools</code>/<code>bpftrace</code> and root/<code>CAP_BPF</code>; the short-lived process storm caught by <code>execsnoop</code> runs live in Demo 3 below</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># --- Ready-made bcc tools (Ubuntu/Debian package: bpfcc-tools) ---</span>
<span class="tok-comment"># 1. Catch every newly spawned process (even those living 3 ms!)</span>
sudo execsnoop-bpfcc -T

<span class="tok-comment"># 2. Disk I/O latency histogram in milliseconds, printed every 10s (3 intervals)</span>
sudo biolatency-bpfcc -m 10 3

<span class="tok-comment"># 3. Catch TCP retransmissions live (with source/dest IP and TCP state)</span>
sudo tcpretrans-bpfcc

<span class="tok-comment"># 4. Measure CPU scheduler run-queue wait latency histogram</span>
sudo runqlat-bpfcc 10 3

<span class="tok-comment"># --- bpftrace one-liners (custom ad-hoc questions, always aggregate in maps!) ---</span>
<span class="tok-comment"># 5. Top syscall counts by process name over 10 seconds</span>
sudo bpftrace -e &#39;tracepoint:raw_syscalls:sys_enter { @[comm] = count(); } interval:s:10 { exit(); }&#39;

<span class="tok-comment"># 6. Histogram of read() syscall latency (in nanoseconds) for Node.js processes</span>
sudo bpftrace -e &#39;tracepoint:syscalls:sys_enter_read /comm == &quot;node&quot;/ { @start[tid] = nsecs; } tracepoint:syscalls:sys_exit_read /@start[tid]/ { @read_ns = hist(nsecs - @start[tid]); delete(@start[tid]); } interval:s:10 { exit(); }&#39;

<span class="tok-comment"># 7. Catch every execve call (one-liner mini-execsnoop)</span>
sudo bpftrace -e &#39;tracepoint:syscalls:sys_enter_execve { printf(&quot;%s (pid=%d) -&gt; %s&#92;n&quot;, comm, pid, str(args-&gt;filename)); }&#39;</code></pre>

<p><strong>Demo 3 &mdash; Catching a short-lived process storm (the classic <code>execsnoop</code> win, real measurement):</strong> One of the most common hidden bottlenecks in real Express and Spring Boot backends happens when a developer shells out via <code>child_process.execFile</code> / <code>ProcessBuilder</code> on every HTTP request (calling a tiny CLI helper for hashing, date formatting, git metadata, or file checks). Each child process lives only <code>3&ndash;5 ms</code> and exits. When you watch <code>top</code> or poll <code>ps</code>, those ghosts vanish between refreshes &mdash; yet your <code>p95</code> explodes from <code>fork + exec</code> overhead.</p>

<p>In <code>chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs</code> (port <code>127.0.0.1:19745</code>, closed-model concurrency 8, 600 requests/phase on <code>/api/certificates/verify</code>), we run a real <code>/bin/ps</code> poller every 100 ms alongside an <code>execsnoop</code>-style event hook. In <strong>BEFORE</strong>, each request spawns a real tiny OS binary (<code>/usr/bin/true</code>). In <strong>AFTER</strong>, we replace the external spawn with pure in-process <code>node:crypto</code> SHA-256.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs (core excerpt)</span>
if (mode === &#39;before&#39;) {
  <span class="tok-comment">// Anti-pattern: spawning a tiny OS process per request (lives ~3-5ms then exits)</span>
  trackedExecFile(HELPER_BIN, [], (err) =&gt; {
    const digest = crypto.createHash(&#39;sha256&#39;).update(token).digest(&#39;hex&#39;).slice(0, 12);
    const body = JSON.stringify({ ok: !err, digest, mode: &#39;before-spawn&#39; });
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
    res.end(body);
  });
  return;
}
<span class="tok-comment">// AFTER: pure in-process crypto, zero fork/exec syscalls</span>
const digest = crypto.createHash(&#39;sha256&#39;).update(token).digest(&#39;hex&#39;).slice(0, 12);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=8, 600 reqs/phase) on http://127.0.0.1:19745/api/certificates/verify

Phase                         | p50(ms) | p95(ms) | p99(ms) |    RPS | ps_seen | execsnoop_caught
------------------------------+---------+---------+---------+--------+---------+-----------------
BEFORE (spawn /usr/bin/true)  |    4.32 |   37.09 |   40.76 | 1248.8 |    0/4p |              600
AFTER  (in-process crypto)    |    0.40 |    0.63 |    2.84 | 17207.1 |    0/0p |                0

Sample execsnoop-style events captured in BEFORE (avg child lifetime=3.80ms):
  PCOMM            PID     PPID    LIFE(ms)  ARGV
  true             98702   98700       3.83  /usr/bin/true
  true             98704   98700       4.15  /usr/bin/true
  true             98703   98700       5.20  /usr/bin/true
  true             98705   98700       3.89  /usr/bin/true

Result: removing short-lived spawns improved p95 59.3x (37.09ms -&gt; 0.63ms) and boosted RPS 13.8x (1248.8 -&gt; 17207.1 req/s).</div>

<p>Look at the <code>ps_seen</code> vs <code>execsnoop_caught</code> columns: across 4 periodic <code>ps</code> snapshots (even at an aggressive 100 ms interval!), <strong><code>ps</code> saw ZERO child processes (<code>0/4p</code>)</strong> because each <code>/usr/bin/true</code> lived an average of just <code>3.80 ms</code>. Meanwhile, the event-driven <code>execsnoop</code> pattern caught <strong>all 600/600 spawns</strong> with exact <code>PID</code>, <code>PPID</code>, lifetime, and command line. Eliminating that single per-request spawn cut <code>p95</code> by <strong>59.3&times;</strong> (<code>37.09 ms &rarr; 0.63 ms</code>) and boosted throughput by <strong>13.8&times;</strong> (<code>1,248.8 &rarr; 17,207.1 req/s</code>)!</p>

<h3>5. Your own machines only, root privileges required &mdash; and strict safety boundaries</h3>

<p>Both <code>perf</code> and <code>eBPF</code> look straight into the shared Linux kernel. That power comes with hard operational and legal rules:</p>
<ul>
  <li><strong>Only on hosts you own or have explicit written authorization to inspect:</strong> Just like load testing (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>), never attempt kernel tracing on shared hosting, someone else&#39;s server, or a production node without change approval.</li>
  <li><strong>Requires <code>root</code> or granular Linux capabilities:</strong> On modern Linux kernels (5.8+), <code>perf</code> needs <code>root</code> or <code>CAP_PERFMON</code> (controlled by <code>sysctl kernel.perf_event_paranoid</code>), while <code>eBPF</code> needs <code>root</code> or <code>CAP_BPF</code> + <code>CAP_PERFMON</code> + <code>CAP_SYS_RESOURCE</code> (older kernels require <code>CAP_SYS_ADMIN</code>, nearly equivalent to full root).</li>
  <li><strong>Containers share ONE host kernel:</strong> Giving a Docker container <code>--privileged</code> or <code>CAP_BPF</code> does <em>not</em> restrict tracing to that container &mdash; it lets that container inspect syscalls, filenames, and memory of <strong>every other container on the same VPS</strong> (including PostgreSQL and Redis!). Therefore, <strong>run <code>perf</code>/<code>bcc</code>/<code>bpftrace</code> from the Linux host itself</strong> (filtering by target PID or cgroup), and keep application containers unprivileged.</li>
</ul>

<p>Commands to verify kernel security defaults on a Linux VPS before tracing (<em>not executed on this macOS host &mdash; Linux only</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Check current Linux kernel guardrails for perf and eBPF</span>
sysctl kernel.perf_event_paranoid kernel.unprivileged_bpf_disabled
<span class="tok-comment"># Safe production defaults on Ubuntu:</span>
<span class="tok-comment">#   kernel.perf_event_paranoid = 2 (or 4)  -&gt; blocks non-root kernel profiling</span>
<span class="tok-comment">#   kernel.unprivileged_bpf_disabled = 1   -&gt; blocks non-root eBPF loading</span>

<span class="tok-comment"># Inspect currently loaded eBPF programs on the host (audit check)</span>
sudo bpftool prog show

<span class="tok-comment"># If you MUST run an ephemeral diagnostic sidecar container on staging,</span>
<span class="tok-comment"># prefer minimal capabilities over --privileged, and remove it immediately when done:</span>
docker run --rm -it --pid=host --cap-add=BPF --cap-add=PERFMON --cap-add=SYS_RESOURCE &#92;
  -v /sys/kernel/debug:/sys/kernel/debug:ro ubuntu:24.04 bash</code></pre>

<div class="note-ct"><strong>Real-world tie-in &mdash; <code>cuongthai.com</code> (6 GB RAM VPS):</strong> On cuongthai.com&#39;s single 6 GB VPS running Cloudflare &rarr; nginx &rarr; Docker Compose (Next.js + Express + PostgreSQL + Redis), you must <em>never</em> install heavy LLVM/Clang toolchains or kernel headers inside app containers, nor leave <code>privileged: true</code> in <code>docker-compose.yml</code>. Remember the 18/08/2026 disk drop to 1.8 GB and earlier OOM <code>exit 137</code> crashes during heavy builds on that VPS: classic <code>bcc</code> tools compile C code via LLVM on startup and can eat hundreds of megabytes of RAM in seconds! On a tight VPS, prefer lightweight pre-compiled <strong>CO-RE <code>libbpf-tools</code></strong> directly on the host for short 15&ndash;30 second captures &mdash; they read kernel BTF (BPF Type Format &mdash; the kernel&#39;s built-in type metadata describing its memory layouts), so they adapt to the running kernel without <code>kernel-headers</code> or runtime LLVM &mdash; or reproduce the load on a staging box first.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Running classic <code>bcc</code> (LLVM-compiled) on a 6 GB VPS near its memory ceiling, or forgetting to remove <code>privileged: true</code> from <code>docker-compose.yml</code>.</strong> Two real-world footguns: (1) Classic <code>bcc</code> scripts invoke Clang/LLVM at launch to compile eBPF code against kernel headers &mdash; spiking RAM by hundreds of MB on a tight VPS and risking an OOM kill (<code>Exit 137</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>) on PostgreSQL or Express! Check free memory first (<code>free -m</code>) and prefer CO-RE <code>libbpf-tools</code>. (2) Adding <code>privileged: true</code> to an app container &ldquo;just to run <code>perf</code> for 5 minutes&rdquo; and committing it to Git hands full host-escape power to any future app vulnerability.</p></div>

<h3>6. &ldquo;What if&hellip;?&rdquo; scenarios, real outages, and the attacker&#39;s angle</h3>

<h4>Three &ldquo;What if&hellip;?&rdquo; scenarios you will meet</h4>
<ol>
  <li><strong>What if <code>perf record</code> on your Node.js/Java container shows mostly <code>[unknown]</code> hex addresses?</strong> You are missing runtime symbol maps or frame pointers. For Node.js, launch staging with <code>node --perf-basic-prof</code> (and clean up <code>/tmp/perf-*.map</code> afterward); for Java, pass <code>-XX:+PreserveFramePointer</code> or switch directly to <code>async-profiler</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Lesson 7.2</a>), which resolves JVM frames cleanly without manual map files.</li>
  <li><strong>What if running <code>bpftrace</code> inside a Docker container fails with <code>Operation not permitted</code>?</strong> That is Docker&#39;s default defense working as intended: Docker drops <code>CAP_BPF</code>/<code>CAP_PERFMON</code> and its default seccomp profile blocks the <code>bpf()</code> syscall. Do <em>not</em> weaken your app container&#39;s security; SSH onto the Linux host and run <code>bpftrace</code> from the host filtered by your container&#39;s PID or cgroup path.</li>
  <li><strong>What if you want to practice <code>perf</code> and <code>bpftrace</code> on your Mac laptop at home?</strong> macOS uses the XNU/Darwin kernel, not Linux, so neither Linux <code>perf</code> nor Linux eBPF runs natively on macOS (macOS has Instruments <code>Time Profiler</code> instead, and <code>dtrace</code> is locked down by SIP). Run a small local Linux VM (Docker Desktop Linux VM, Lima, OrbStack, or UTM Ubuntu) so you can safely practice <code>perf</code> and <code>bpftrace</code> with <code>root</code> inside a disposable Linux kernel.</li>
</ol>

<h4>Real public outages &amp; lessons</h4>
<ul>
  <li><strong>AWS us-east-1 (07/12/2021)</strong> (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">official AWS summary</a>): An automated capacity-scaling activity on the main network triggered unexpected behavior from a large number of internal clients, saturating network devices between two networks. <em>Lesson:</em> When latency or failures stem from network/kernel contention across many processes rather than one slow function in your app, single-process profilers miss the picture &mdash; host-level metrics and tracers (<code>tcpretrans</code>, <code>runqlat</code>, and proxy/network checks in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>) are essential.</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official postmortem</a>): A ClickHouse permission change caused duplicate rows in a Bot Management feature file, pushing it past a preallocated 200-feature limit in the FL2 Rust proxy and causing widespread 5xx errors &mdash; which engineers <em>initially suspected was a massive DDoS attack</em>. <em>Lesson:</em> Never guess under pressure. System-level and runtime diagnostics quickly separate internal resource/config failures from external traffic floods.</li>
  <li><strong>Discord (06/03/2023)</strong> (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">official engineering blog</a>): Migrating 177 Cassandra nodes to 72 ScyllaDB nodes and adding Rust data services with request coalescing cut historical-message read <code>p99</code> from <code>40&ndash;125 ms</code> to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> to <code>5 ms</code> &mdash; showing what happens when teams measure deep into system/storage contention instead of guessing at app code alone.</li>
</ul>

<h4>The attacker&#39;s angle (and how to defend)</h4>
<ul>
  <li><strong>eBPF as a stealth rootkit:</strong> Because eBPF attaches inside the kernel, an attacker who gains <code>root</code> or compromises a <code>--privileged</code> / <code>CAP_BPF</code> container can load malicious eBPF programs to hide crypto-miners from <code>ps</code>/<code>ls</code> (by altering <code>getdents64</code> output) or attach <code>uprobes</code> to OpenSSL&#39;s <code>SSL_write</code>/<code>SSL_read</code> to steal plaintext HTTP tokens before TLS encryption!</li>
  <li><strong>Leaking secrets in traces:</strong> Tools like <code>execsnoop</code> print full command-line arguments (<code>ARGV</code>). If your app or cron job carelessly passes a database password or API key as a CLI flag (<code>curl -H &quot;Authorization: Bearer ...&quot;</code>), any host trace or shared screenshot leaks live credentials.</li>
  <li><strong>Defenses you can apply right now:</strong> Keep <code>kernel.unprivileged_bpf_disabled=1</code> and <code>kernel.perf_event_paranoid &gt;= 2</code>; never grant <code>--privileged</code>, <code>CAP_BPF</code>, or <code>CAP_PERFMON</code> to app containers; pass secrets via environment variables or mounted secret files rather than CLI flags; audit active programs with <code>sudo bpftool prog show</code>; and sanitize any <code>perf.data</code> or flame graph before uploading to a ticket. You will study defensive eBPF enforcement (Tetragon and Tracee) in depth in <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-9-3-tetragon">Cloud &amp; Container Security 9.3</a> and traffic defense in <a href="/courses/ddos-protection">DDoS Protection</a>.</li>
</ul>

<h3>How companies actually do this</h3>

<p>In real backend and SRE teams, nobody SSHes straight onto a live production box to improvise complex <code>bpftrace</code> scripts as their first step. Teams follow a disciplined escalation ladder:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Escalate only after cheaper tools run out</div><div class="lz-nsub">Start with dashboards, the 60-second checklist (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1</a>), container cgroup counters (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2</a>), and in-app profilers (Ch6/Ch7). Reach for <code>perf</code>/eBPF when <code>%sys</code> is high, multiple processes interact, or waits happen outside app code.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Time-bounded, approved runs on staging or one canary</div><div class="lz-nsub">Open a ticket, notify on-call, and run bounded captures (<code>-- sleep 30</code>, <code>-F 99</code>, or <code>interval:s:10 { exit(); }</code>) using pre-reviewed CO-RE <code>libbpf-tools</code> rather than ad-hoc <code>printf</code> scripts.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attach before/after proof against the SLO</div><div class="lz-nsub">Save the flame graph SVG or <code>biolatency</code>/<code>execsnoop</code> summary in the PR or performance report alongside <code>p95</code>/<code>p99</code> and CPU numbers before and after the fix.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Automate with continuous eBPF profiling</div><div class="lz-nsub">Rather than manual root SSH sessions, mature teams run continuous low-overhead eBPF profilers (such as Grafana Pyroscope or Parca, previewed in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>) across fleets &mdash; and will learn Kubernetes DaemonSet deployment in <a href="/courses/kubernetes">Kubernetes</a>.</div></div></div>
</div>

<table>
<thead>
<tr><th>Symptom during load test</th><th>First tool to reach for</th><th>Why</th></tr>
</thead>
<tbody>
<tr><td>High <code>%usr</code> CPU inside Node.js or Java</td><td><code>node --cpu-prof</code> (6.2) or <code>async-profiler</code> (7.2)</td><td>No root needed; clean JS/Java function names immediately</td></tr>
<tr><td>High <code>%sys</code> CPU or multi-process contention (nginx + app + DB)</td><td><code>sudo perf record -F 99 -a -g -- sleep 30</code></td><td>Whole-system flame graph shows kernel + all processes together</td></tr>
<tr><td>High latency but low CPU (sleeping/waiting)</td><td><code>offcputime</code>, <code>biolatency</code>, <code>tcpretrans</code></td><td>On-CPU profilers only see running code; eBPF captures waits &amp; tail I/O</td></tr>
<tr><td>Mysterious <code>%sys</code> spikes, nothing weird in <code>top</code></td><td><code>execsnoop</code>, <code>opensnoop</code></td><td>Catches short-lived child spawns and hidden per-request file opens</td></tr>
</tbody>
</table>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] What is the difference between <code>node --cpu-prof</code> (or Java JFR) and Linux <code>perf</code>? When do you need <code>perf</code>?</strong>
    <ul>
      <li><em>Model answer:</em> <code>node --cpu-prof</code> and JFR profile only inside a single runtime&#39;s user-space, giving clean JS/Java stack frames without root. Linux <code>perf</code> samples across all CPU cores, all processes, native C/C++ libraries, and the Linux kernel at once. You need <code>perf</code> when <code>%sys</code> (kernel CPU) is high, when native code or syscalls dominate, or when nginx, the app, and PostgreSQL compete on the same host.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why do people pass <code>-F 99</code> instead of <code>-F 100</code> or <code>-F 10000</code>? (To avoid lockstep alignment with 10/100 ms OS timers, and to keep CPU overhead and <code>perf.data</code> file size small.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;<code>perf</code> is always better so replace app profilers with <code>perf</code>&rdquo; &mdash; ignoring that <code>perf</code> requires root/<code>CAP_PERFMON</code> and often needs extra symbol maps for JIT languages.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 years] Why do engineers avoid <code>strace -f</code> on busy production servers and prefer eBPF tools like <code>bcc</code> or <code>bpftrace</code>?</strong>
    <ul>
      <li><em>Model answer:</em> <code>strace</code> relies on <code>ptrace</code>, which stops the target process twice on every single syscall and copies data to user-space, creating huge observer-effect slowdown. eBPF runs verified JIT-compiled bytecode directly inside the kernel and aggregates counters/histograms in kernel maps, sending only compact summaries to user-space with much lower overhead.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Can a <code>bpftrace</code> command still hurt production latency? (Yes! Calling <code>printf()</code> on a high-frequency syscall/scheduler hook streams floods of events to user-space; always aggregate with <code>hist()</code> or <code>count()</code> and filter by PID/comm.)</li>
      <li><em>Common mistake:</em> Claiming &ldquo;eBPF has literally zero overhead in all cases&rdquo; &mdash; every probe costs some CPU cycles; safety depends on hook frequency and in-kernel aggregation.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 years] During a load test, <code>%sys</code> jumps and <code>p95</code> spikes 10&times;, yet watching <code>top</code> shows no unfamiliar process besides your Node API. How do you investigate?</strong>
    <ul>
      <li><em>Model answer:</em> Because <code>top</code> polls every ~1 second, it misses short-lived processes living 3&ndash;5 ms and high-frequency file/socket syscalls. I would run <code>execsnoop</code> to check for a per-request child-process spawn storm, <code>opensnoop</code> to check for repeated file opens, and a 10-second <code>bpftrace</code> syscall count by <code>comm</code> (or <code>perf record -F 99 -a -g</code>) to see which kernel path is burning <code>%sys</code>.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why is spawning a tiny helper binary per HTTP request so expensive even if the binary does almost nothing? (<code>fork</code>/<code>posix_spawn</code> + <code>execve</code> allocates page tables, loads ELF binaries, sets up file descriptors, and switches contexts &mdash; costing several milliseconds per request, as measured in Demo 3.)</li>
      <li><em>Common mistake:</em> Immediately guessing &ldquo;it must be garbage collection&rdquo; or &ldquo;add more CPU cores&rdquo; without measuring syscalls or child spawns.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ years] People say eBPF is safe thanks to the kernel Verifier. Then why is granting <code>CAP_BPF</code> or <code>--privileged</code> to an application container a severe security risk?</strong>
    <ul>
      <li><em>Model answer:</em> The Verifier prevents kernel crashes and out-of-bounds memory corruption, <em>not</em> unauthorized observation across tenants. All containers on a host share one Linux kernel; a compromised app with <code>CAP_BPF</code>/<code>CAP_PERFMON</code> can attach probes to read syscalls, command-line secrets, or TLS plaintext from <em>other</em> containers on the same node, or tamper with kernel visibility. Therefore, eBPF tracing must stay on the host or in strictly locked-down, audited observability DaemonSets.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> On a small 6 GB production VPS, why prefer CO-RE <code>libbpf-tools</code> over classic <code>bcc</code>? (Classic <code>bcc</code> runs Clang/LLVM at startup and needs kernel headers, spiking RAM and risking OOM kills; CO-RE ships pre-compiled bytecode that adapts via kernel BTF type metadata with minimal memory.)</li>
      <li><em>Common mistake:</em> Confusing &ldquo;kernel memory safety (Verifier)&rdquo; with &ldquo;container isolation security.&rdquo;</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run Demo 1 (<code>node chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs</code>). Record your <code>BEFORE</code> vs <code>AFTER</code> <code>SysCPU(ms)</code>, <code>Kernel%</code>, and <code>p95(ms)</code>. Then edit <code>tinyScratch</code> from <code>64</code> bytes to <code>4096</code> bytes, re-run, and observe how reducing syscalls per request changes <code>SysCPU(ms)</code> even before adding the 1-second buffer in <code>readAuditLogAfter</code>.</li>
  <li>Run Demo 2 (<code>node chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs</code>). Verify that the HTTP handler code never changes between Phase 1, 2, and 3, yet Phase 2&#39;s per-event sync trace inflates <code>p50</code> and <code>p95</code> dramatically while Phase 3&#39;s <code>Log2Histogram</code> on <code>reqStartCh</code> / <code>resFinishCh</code> stays close to baseline and still reveals the <code>[8192, 16383] us</code> island.</li>
  <li>Run Demo 3 (<code>node chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs</code>). Compare <code>ps_seen</code> (from <code>startPsPoller</code>) against <code>execsnoop_caught</code> (from <code>trackedExecFile</code> spawning <code>HELPER_BIN</code>). Record your <code>p95</code> and <code>RPS</code> speedup factor.</li>
  <li>Write a 5-line runbook note for your LabFlow / capstone project listing: (a) which symptom makes you switch from <code>node --cpu-prof</code> to <code>perf</code>, (b) 2 <code>bcc</code> tools you would run on Linux staging, and (c) why your <code>docker-compose.yml</code> must never include <code>privileged: true</code>.</li>
</ol>
<p><strong>Done when:</strong> All 3 demo scripts exit with code 0 on <code>127.0.0.1</code>, you have your own measured before/after table for Demo 1 (<code>64B</code> vs <code>4096B</code> vs <code>64KB + buffer</code>), Demo 2 shows the bimodal <code>@http_duration_us</code> histogram with near-zero observer overhead, and Demo 3 confirms <code>execsnoop_caught = 600</code> while <code>ps_seen</code> misses nearly all short-lived processes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">User-space vs Kernel-space</span><span class="v">The separation between unprivileged app memory (Node.js, Java) and the privileged Linux kernel that controls CPU, disk, and network hardware.</span></div>
<div class="kv"><span class="k">System call (syscall)</span><span class="v">The controlled gate an application crosses to ask the kernel to perform I/O, networking, or process creation (e.g., <code>read</code>, <code>openat</code>, <code>execve</code>).</span></div>
<div class="kv"><span class="k">Linux <code>perf</code></span><span class="v">Kernel-integrated sampling profiler using hardware PMU counters and timers to build whole-system CPU flame graphs.</span></div>
<div class="kv"><span class="k">eBPF &amp; Verifier</span><span class="v">In-kernel sandboxed bytecode runtime whose static Verifier guarantees programs terminate and access memory safely before JIT execution.</span></div>
<div class="kv"><span class="k"><code>bcc</code> &amp; CO-RE <code>libbpf-tools</code></span><span class="v">Collections of ready-made eBPF observability tools (<code>execsnoop</code>, <code>biolatency</code>, <code>tcpretrans</code>, <code>runqlat</code>, <code>offcputime</code>); CO-RE avoids heavy runtime LLVM compilation.</span></div>
<div class="kv"><span class="k"><code>bpftrace</code></span><span class="v">High-level tracing language for concise ad-hoc eBPF one-liners and in-kernel histograms (<code>hist()</code>) on Linux.</span></div>
<div class="kv"><span class="k">Observer effect</span><span class="v">When a heavy profiler or per-event tracer (like <code>strace -f</code> or unaggregated <code>printf</code>) slows down the very system you are measuring.</span></div>
<div class="kv"><span class="k"><code>CAP_BPF</code> / <code>CAP_PERFMON</code></span><span class="v">Granular Linux capabilities required for eBPF and <code>perf</code> (Linux 5.8+); powerful enough to see across containers on the same host.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>In-app profilers (<code>node --cpu-prof</code>, JFR) see inside one runtime&#39;s user-space; escalate to Linux <code>perf</code> and <code>eBPF</code> when <code>%sys</code> is high, processes compete on one host, or latency hides in kernel/I/O waits.</li>
  <li><code>perf record -F 99 -a -g -- sleep 30</code> produces whole-system flame graphs showing app code, native libraries, and kernel syscalls side by side &mdash; always bound duration and frequency so <code>perf.data</code> does not fill the disk.</li>
  <li>eBPF attaches zero-code hooks inside the Linux kernel safely via the Verifier + JIT and summarizes data in kernel Maps, avoiding the massive observer-effect penalty of <code>strace</code> or per-event <code>printf()</code> (17.9&times; <code>p50</code> inflation in Demo 2).</li>
  <li>Start with ready-made <code>bcc</code> / CO-RE tools (<code>execsnoop</code>, <code>biolatency</code>, <code>opensnoop</code>, <code>tcpconnect</code>, <code>tcpretrans</code>, <code>runqlat</code>, <code>offcputime</code>) before writing custom <code>bpftrace</code> one-liners; <code>execsnoop</code> catches 3 ms process storms that <code>top</code>/<code>ps</code> miss completely (Demo 3: 59.3&times; <code>p95</code> improvement).</li>
  <li>Use <code>perf</code> and eBPF <strong>only on your own machines</strong> (or authorized staging/canary nodes) with <code>root</code> or <code>CAP_BPF</code>/<code>CAP_PERFMON</code> from the host &mdash; never grant <code>--privileged</code> to application containers, and prefer low-RAM CO-RE tools on small VPSes.</li>
  <li>Next, in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>, we move up to the network and proxy layer (keep-alive, compression, HTTP/2, and timeout chains across Cloudflare &rarr; nginx &rarr; app).</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Flame Graphs &mdash; Brendan Gregg</span><span class="lc-sub">Official guide to generating whole-system CPU and off-CPU flame graphs from Linux perf and eBPF.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The USE Method &mdash; Brendan Gregg</span><span class="lc-sub">Linux performance checklist mapping CPU, disk, and network bottlenecks to perf and bcc tools.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Profiling Node.js Applications &mdash; Node.js Official Docs</span><span class="lc-sub">Know where Node&#39;s built-in V8 profiler stops and when Linux perf is needed underneath.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Monitoring Distributed Systems &mdash; Google SRE Book</span><span class="lc-sub">How host-level saturation signals connect to SLO alerts before you escalate to kernel tracing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing why deep system diagnosis beats guessing when a failure mimics a DDoS attack.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 &middot; Bài 10.3 &middot; Máy chủ, container và đường mạng</span>
<h2>Khi profiler trong app bị mù phần nhân và tiến trình hàng xóm: dùng perf, eBPF, bcc và bpftrace để nhìn xuyên cả máy chủ mà không sửa một dòng code</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a> bạn đã khám nhanh máy chủ Linux trong 60 giây, còn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a> bạn đã bóc trần vụ container bị bóp CPU và dính OOM. Nhưng vẫn có những ca khó chịu: bạn mở profile CPU của Node.js (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a>) hay Java (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Bài 7.2</a>) mà chỉ thấy một mảng mờ nhạt, trong khi CPU phần nhân (<code>%sys</code>) tăng vọt hoặc <code>p99</code> nhảy dựng không rõ nguyên do. Bài này mở ra chiếc kính hiển vi cấp hệ điều hành Linux: <strong><code>perf</code></strong> để vẽ flame graph (biểu đồ ngọn lửa) toàn hệ thống gồm cả app lẫn nhân, <strong>eBPF</strong> để quan sát sâu mà không cần sửa một dòng code, bộ công cụ <strong><code>bcc</code></strong> có sẵn và câu lệnh một dòng <strong><code>bpftrace</code></strong> &mdash; cùng những nguyên tắc quyền <code>root</code> an toàn bắt buộc phải giữ.</p>

<h3>1. Vì sao profiler trong ứng dụng chưa đủ: biên giới user-space và kernel-space</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Linux &amp; Bash 0.2 &mdash; Kernel, shell, terminal</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Hiệu năng theo phương pháp USE</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Operating Systems 15.2 &mdash; perf và flame graph</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">Operating Systems 15.5 &mdash; eBPF thực chiến: bpftrace một dòng và công cụ kiểu BCC</a>: các bài đó đã giới thiệu nền tảng nhân hệ điều hành và cơ chế theo vết tầng OS. Ở bài này ta <strong>không</strong> giảng lại lệnh shell cơ bản hay cách viết mã C cho nhân Linux &mdash; ta tập trung vào <strong>khi nào người làm hiệu năng/backend rút <code>perf</code>, <code>bcc</code>, <code>bpftrace</code> ra giữa lúc load test</strong>, chúng bắt được điểm mù gì dưới tầng Node.js/Spring Boot, và giới hạn an toàn khi đụng tới quyền <code>root</code>.</p></div>

<p><strong>Nếu bạn chưa học sâu về hệ điều hành:</strong> mọi máy chủ Linux đều chia làm hai vùng. <strong>User-space (không gian người dùng)</strong> là nơi ứng dụng của bạn chạy (Node.js, Spring Boot, nginx, PostgreSQL). Code ở đây không được tự ý chạm vào ổ đĩa, card mạng hay tiến trình khác; mỗi lần muốn đọc tệp, mở kết nối TCP hay tạo tiến trình con, ứng dụng phải gọi một <strong>system call / syscall (lời gọi hệ thống)</strong> &mdash; bước qua cánh cổng kiểm soát để vào <strong>kernel-space (không gian nhân)</strong>, nơi nhân Linux trực tiếp điều khiển phần cứng và thi hành luật bảo mật, cgroup.</p>

<p>Hãy hình dung <strong>quán phở giờ trưa nằm trong một khu ẩm thực dùng chung</strong>. Profiler trong Node.js (<code>--cpu-prof</code>) giống chiếc camera gắn <em>bên trong khu bếp phở của riêng bạn</em>: nhìn rất rõ đầu bếp thái thịt chậm hay múc nước dùng lúng túng. Nhưng chiếc camera đó <strong>mù hoàn toàn</strong> ngay khi nhân viên bưng đồ bước ra <em>hành lang và cổng giao hàng chung của cả khu ẩm thực</em> (nhân Linux). Nếu hành lang đang kẹt cứng xe đẩy (hàng trăm nghìn syscall nhỏ lẻ hay gói TCP phải gửi lại), hoặc quán bên cạnh (nginx, PostgreSQL, hay một job backup chạy ngầm) liên tục gọi shipper chạy ra chạy vào mỗi vài mili-giây, camera trong bếp chỉ thấy nhân viên của bạn đứng chờ ở cửa. Muốn nhìn cả bếp lẫn hành lang trên cùng một màn hình, bạn cần <strong>camera trần của cả toà nhà</strong>: <code>perf</code> và <code>eBPF</code>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Profiler trong app</span><span class="lz-v"><code>node --cpu-prof</code>, V8 Inspector, JDK Flight Recorder. Rất rõ tên hàm JS/Java; mù hoàn toàn bên trong nhân Linux và tiến trình hàng xóm.</span></div>
<div class="lz-layer"><span class="lz-k">Linux <code>perf</code></span><span class="lz-v">Lấy mẫu bằng bộ đếm phần cứng PMU + đồng hồ trên <em>mọi</em> lõi CPU, mọi tiến trình, thư viện C/C++ và hàm trong nhân cùng lúc &rarr; flame graph toàn hệ thống.</span></div>
<div class="lz-layer"><span class="lz-k">eBPF / bcc / bpftrace</span><span class="lz-v">Chương trình tí hon được kiểm duyệt và biên dịch ngay trong nhân Linux &rarr; theo dõi syscall, I/O đĩa, gói TCP gửi lại, tiến trình sống ngắn và thời gian ngủ chờ mà không sửa code app.</span></div>
<div class="lz-layer"><span class="lz-k">Nhân Linux &amp; Phần cứng</span><span class="lz-v">Bộ lập lịch (CFS), hệ tệp VFS/ext4, tầng mạng TCP/IP, driver NVMe/SSD, lõi CPU và cgroups v2.</span></div>
</div>

<h3>2. <code>perf record</code>, <code>perf report</code> và flame graph toàn hệ thống (Demo 1)</h3>

<p><strong><code>perf</code></strong> là công cụ profiling (đo phân bổ thời gian chạy) có sẵn của nhân Linux. Thay vì ghi lại mọi lời gọi hàm (sẽ làm chậm máy kinh khủng), <code>perf</code> dùng kỹ thuật <strong>statistical sampling (lấy mẫu thống kê)</strong>: ở một tần số cố định &mdash; phổ biến nhất là <code>99 Hz</code> (99 lần mỗi giây trên mỗi lõi CPU) &mdash; nhân Linux ngắt nhanh lõi đang chạy và chép lại toàn bộ ngăn xếp hàm (call stack) từ hàm trên cùng trong nhân xuống tận hàm ứng dụng. Vì sao chọn <code>99</code> mà không phải <code>100</code>? Để tránh <em>lockstep sampling (lấy mẫu trùng nhịp)</em>: rất nhiều đồng hồ hệ thống và tác vụ định kỳ nổ đúng mốc tròn 10 ms hoặc 100 ms; chọn 99 Hz giúp bạn không vô tình chụp trúng đi chụp trúng lại đúng một hàm định kỳ đó.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi mẫu khi đang có tải</span><span class="lz-d">Chạy <code>perf record -F 99 -a -g -- sleep 30</code> trên máy Linux mục tiêu lúc k6 đang bắn tải. Mẫu thô được ghi vào tệp <code>perf.data</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xem nhanh bằng perf report</span><span class="lz-d">Chạy <code>perf report --stdio</code> qua SSH để thấy ngay các ký hiệu tốn CPU nhất (như <code>entry_SYSCALL_64</code>, <code>vfs_read</code>, <code>tcp_sendmsg</code> hay hàm app).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gộp ngăn xếp giống nhau</span><span class="lz-d">Đẩy <code>perf script</code> qua bộ công cụ <code>stackcollapse-perf.pl</code> của Brendan Gregg để gộp các đường gọi giống hệt nhau thành tệp <code>.folded</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xuất flame graph toàn hệ thống</span><span class="lz-d">Chuyển sang <code>flamegraph.pl &gt; system-flame.svg</code>. Một tệp SVG duy nhất nay hiện nginx, Node.js, PostgreSQL và nhân Linux cạnh nhau theo đúng bề rộng thời gian CPU.</span></div>
</div>

<p>Trên một VPS hoặc máy staging Linux thật, trọn bộ quy trình chụp 30 giây viết như sau (<em>đoạn này không chạy trong bài &mdash; cần nhân Linux có <code>perf</code> và quyền root/<code>CAP_PERFMON</code>; hành vi tách CPU user-space vs kernel-space và sửa lỗi bão syscall tương đương đã chạy thật ở Demo 1 ngay bên dưới</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy chủ Linux (Ubuntu/Debian: sudo apt install linux-tools-common linux-tools-$(uname -r))</span>
<span class="tok-comment"># 1. Lấy mẫu mọi lõi CPU (-a) ở 99 Hz (-F 99) kèm call graph (-g) đúng 30 giây lúc đang load test</span>
sudo perf record -F 99 -a -g -- sleep 30

<span class="tok-comment"># 2. Xem bảng tổng hợp nhanh ngay trên terminal qua SSH</span>
sudo perf report --stdio --no-children | head -n 35

<span class="tok-comment"># 3. Vẽ Flame Graph toàn hệ thống thành tệp SVG (dùng bộ FlameGraph của Brendan Gregg)</span>
sudo perf script | ./stackcollapse-perf.pl | ./flamegraph.pl --title &quot;Staging Host Under Load&quot; &gt; system-flame.svg

<span class="tok-comment"># Mẹo để hiện tên hàm JS/Java trong cùng một flame graph toàn hệ thống:</span>
<span class="tok-comment">#   Node.js: bật thêm &#96;node --perf-basic-prof server.mjs&#96; (tạo tệp ánh xạ /tmp/perf-&lt;pid&gt;.map)</span>
<span class="tok-comment">#   Java:    thêm &#96;-XX:+PreserveFramePointer&#96; (hoặc dùng async-profiler ở Bài 7.2 nếu chỉ soi JVM)</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy <code>perf record</code> ở tần số quá cao hoặc quên ánh xạ tên hàm, làm đầy đĩa VPS chỉ để đổi lấy một đống địa chỉ hex vô nghĩa.</strong> Người mới rất hay dính hai lỗi: (1) Gõ <code>-F 10000</code> hoặc quên giới hạn <code>-- sleep 30</code> khiến tệp <code>perf.data</code> phình hàng GB chỉ trong vài phút &mdash; cực nguy hiểm trên VPS nhỏ (hãy nhớ sự cố đĩa tụt còn 1,8 GB ngày 18/08/2026 của cuongthai.com). Luôn giữ <code>-F 99</code> và chốt thời gian bằng <code>-- sleep 30</code>. (2) Chụp Node.js hay Java mà không bật bản đồ tên hàm (<code>--perf-basic-prof</code>) hoặc frame pointer thì flame graph chỉ hiện các khối <code>[unknown]</code> hoặc địa chỉ <code>0x7f8a1c...</code>. Nếu chỉ cần soi hàm JS/Java, hãy bắt đầu bằng <code>node --cpu-prof</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) hoặc <code>async-profiler</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Bài 7.2</a>); chỉ leo thang lên <code>perf</code> khi thấy <code>%sys</code> cao hoặc nhiều tiến trình đang tranh chấp.</p></div>

<p><strong>Demo 1 &mdash; Nhìn tận mắt điểm mù của profiler trong app và dẹp một cơn bão syscall (đo thật):</strong> Để tái hiện rõ sự khác biệt giữa profiler chỉ nhìn user-space với góc nhìn toàn hệ thống ngay trên máy cá nhân, tệp <code>chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs</code> dựng một route LabFlow thật (<code>GET /api/logs/export</code> trên <code>127.0.0.1:19743</code>) chịu tải theo <strong>mô hình Mở</strong> (<code>120 req/s &times; 2,0 giây = 240 request/pha</code>). Ở bản <strong>BEFORE</strong>, route mở một tệp nhật ký 128 KB rồi đọc từng mẩu nhỏ <code>64 byte</code> đồng bộ &mdash; bắn hơn 2.000 syscall cho mỗi request! Ta đồng thời bật V8 CPU profiler thật (<code>inspector</code>) và đo riêng CPU <code>user</code> vs <code>system (kernel)</code> qua <code>process.cpuUsage()</code>. Ở bản <strong>AFTER</strong>, ta áp đúng cách sửa mà một flame graph <code>perf</code> toàn hệ thống sẽ chỉ thẳng mặt: đọc theo khối lớn <code>64 KB</code> kèm bộ đệm RAM 1 giây.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs (trích đoạn lõi)</span>
function readAuditLogBefore() {
  <span class="tok-comment">// Lỗi phổ biến: mở tệp + 2.048 cú syscall read() 64 byte + fstat + đóng tệp cho MỖI request</span>
  const fd = fs.openSync(FIXTURE_PATH, &#39;r&#39;);
  syscallEstimate += 1;
  try {
    const stat = fs.fstatSync(fd);
    syscallEstimate += 1;
    let total = 0, checksum = 0;
    while (total &lt; stat.size) {
      const n = fs.readSync(fd, tinyScratch, 0, tinyScratch.length, total); <span class="tok-comment">// chỉ 64 byte/lần!</span>
      syscallEstimate += 1;
      if (n &lt;= 0) break;
      checksum = (checksum + tinyScratch[0] + n) &amp; 0xffff;
      total += n;
    }
    return { bytes: total, checksum, mode: &#39;before-64B-syscalls&#39; };
  } finally {
    fs.closeSync(fd);
    syscallEstimate += 1;
  }
}</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: OPEN MODEL (120 req/s x 2.0s = 240 reqs/phase) on http://127.0.0.1:19743/api/logs/export

Phase                           | p50(ms) | p95(ms) | p99(ms) | Syscalls/req | UserCPU(ms) | SysCPU(ms) | Kernel%
--------------------------------+---------+---------+---------+--------------+-------------+------------+--------
BEFORE (64B fs.readSync/req)    |    1.64 |    2.15 |    2.69 |       2051.0 |       249.8 |      245.5 |   49.6%
AFTER  (64KB + 1s buffer)       |    0.33 |    0.52 |    0.67 |          0.0 |        93.5 |       57.9 |   38.2%

What V8 --cpu-prof (user-space only) sees:
  BEFORE top V8 frames: read=70.7%, post=5.8%, writeUtf8String=3.7%, (anonymous)=3.2%
  AFTER  top V8 frames: post=84.3%, nextTick=4.3%, Readable.read=4.3%, _addHeaderLine=4.2%

Result: p95 improved 4.1x (2.15ms -&gt; 0.52ms) | Kernel SysCPU dropped 4.2x (245.5ms -&gt; 57.9ms) | Syscalls 492240 -&gt; 10</div>

<p>Hãy đọc bảng kết quả như một thám tử. Ở <strong>BEFORE</strong>, V8 CPU profiler (chỉ nhìn user-space) chỉ báo vỏn vẹn <code>read=70.7%</code> &mdash; một chiếc hộp đen nằm sát biên giới JavaScript. Trong khi đó, <strong>49,6% tổng thời gian CPU của tiến trình (<code>245,5 ms</code>) đã bị đốt ngay bên trong nhân hệ điều hành</strong> chỉ để vượt qua cổng user&harr;kernel <code>492.240</code> lần trong vòng 2 giây! Trên máy chủ Linux thật, <code>perf record -a -g</code> sẽ mổ bung chiếc hộp đen đó ra thành một cao nguyên rộng đầy tên hàm trong nhân (<code>entry_SYSCALL_64 &rarr; ksys_read &rarr; vfs_read &rarr; copy_to_user</code>). Khi gộp lệnh đọc thành khối <code>64 KB</code> kèm bộ đệm 1 giây ở <strong>AFTER</strong>, tổng số syscall rớt từ <code>492.240</code> xuống còn <code>10</code>, CPU phần nhân <code>SysCPU</code> giảm <strong>4,2&times;</strong> (<code>245,5 ms &rarr; 57,9 ms</code>), và <code>p95</code> giảm <strong>4,1&times;</strong> (<code>2,15 ms &rarr; 0,52 ms</code>).</p>

<h3>3. eBPF: quan sát không cần sửa code, và vì sao nhẹ hơn <code>strace</code> hàng chục lần (Demo 2)</h3>

<p><code>perf</code> lấy mẫu định kỳ &mdash; rất giỏi săn vòng lặp ngốn CPU, nhưng dễ bỏ lọt các sự kiện thưa mà đắt (như một cú khựng ổ đĩa 12 ms cứ 25 request mới dính một lần, hay một tiến trình con chỉ sống 3 ms). Đó là sân chơi của <strong>eBPF</strong> (<em>Extended Berkeley Packet Filter</em> &mdash; bộ lọc gói Berkeley mở rộng). Ra đời từ thập niên 1990 để lọc gói tin mạng, eBPF trên nhân Linux hiện đại đã trở thành một máy ảo nhỏ an toàn chạy ngay bên trong nhân. Nó cho phép bạn gắn những đoạn mã quan sát tí hon vào các điểm móc của nhân (<code>tracepoint</code>, <code>kprobe</code>) hoặc của ứng dụng (<code>uprobe</code>) <strong>mà không cần sửa một dòng code app nào, không phải khởi động lại container, và không phải nạp kernel module (<code>.ko</code>) rủi ro làm sập (kernel panic) cả máy chủ</strong>.</p>

<p>Vì sao chạy mã ngay trong nhân Linux mà lại không làm treo máy? Vì mọi chương trình eBPF phải đi qua 4 cửa kiểm chặt chẽ trước khi được chạy:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Biên dịch</span><span class="lz-t">Sinh mã bytecode eBPF</span><span class="lz-d">Bạn chạy một lệnh <code>bcc</code>/<code>libbpf</code> có sẵn hoặc câu <code>bpftrace</code> một dòng; công cụ dịch nó thành tập lệnh eBPF gọn nhẹ.</span></div>
<div class="lz-step"><span class="lz-k">2. Kiểm duyệt</span><span class="lz-t">Verifier trong nhân chặn lỗi</span><span class="lz-d">Bộ kiểm tĩnh <strong>eBPF Verifier</strong> chứng minh chương trình chắc chắn dừng (không lặp vô hạn), không đọc vượt biên bộ nhớ, không làm sập nhân.</span></div>
<div class="lz-step"><span class="lz-k">3. JIT &amp; Gắn móc</span><span class="lz-t">Chạy tốc độ mã máy native</span><span class="lz-d">Trình biên dịch JIT dịch bytecode thành mã máy x86/ARM rồi gắn lên các sự kiện như <code>sched_process_exec</code> hay <code>block_rq_complete</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Tổng hợp</span><span class="lz-t">Gom ngay trong eBPF Map</span><span class="lz-d">Thay vì đẩy từng sự kiện thô ra đĩa, đầu dò chỉ tăng bộ đếm hoặc cột histogram ngay trong bộ nhớ nhân, rồi mới in bảng tóm tắt ra màn hình.</span></div>
</div>

<p>Chính bước 4 &mdash; <strong>tổng hợp dữ liệu ngay trong nhân bằng eBPF Map</strong> &mdash; tạo nên khác biệt một trời một vực về chi phí quan sát so với công cụ cũ như <code>strace</code> (đã nhắc ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-2-strace-ltrace">Operating Systems 11.3 &mdash; strace và ltrace thực chiến</a>):</p>

<table>
<thead>
<tr><th>Công cụ</th><th>Cơ chế bám sự kiện</th><th>Chi phí trên production</th><th>Hợp nhất cho việc gì</th></tr>
</thead>
<tbody>
<tr><td><strong><code>strace</code></strong></td><td>Dùng <code>ptrace</code>: tạm dừng tiến trình mục tiêu <em>hai lần</em> mỗi syscall (lúc vào + lúc ra) rồi chép dữ liệu sang user-space</td><td><strong>Cực nặng</strong> (có thể làm app nặng syscall chậm đi hàng chục lần &mdash; rất nguy hiểm trên production!)</td><td>Debug một lệnh lỗi hoặc container trên máy dev cá nhân</td></tr>
<tr><td><strong><code>perf</code></strong></td><td>Lấy mẫu CPU / bộ đếm phần cứng định kỳ (vd 99 Hz)</td><td><strong>Thấp</strong> (thường chỉ vài phần trăm CPU ở 99 Hz)</td><td>Tìm xem CPU đang đốt ở đâu trên cả máy chủ &amp; nhân (flame graph)</td></tr>
<tr><td><strong>eBPF (<code>bcc</code> / <code>bpftrace</code>)</strong></td><td>Gắn móc sự kiện ngay trong nhân; gom histogram/bộ đếm trong eBPF Map</td><td><strong>Thấp đến vừa</strong> khi gom trong nhân (nhưng nặng nếu gọi <code>printf()</code> lên sự kiện nóng!)</td><td>Đo phân phối độ trễ (đĩa, TCP, lập lịch), bắt tiến trình sống ngắn, đo thời gian chờ ngoài CPU</td></tr>
</tbody>
</table>

<p><strong>Demo 2 &mdash; Quan sát không sửa code và hiệu ứng người quan sát (đo thật):</strong> Hãy kiểm chứng cả hai điều bằng phép đo thật: vừa gắn đầu dò <em>không đụng tới một dòng code xử lý route</em>, vừa thấy rõ vì sao ghi từng sự kiện thô phá nát độ trễ còn gom histogram lũy thừa 2 trong bộ nhớ gần như không tốn chi phí. Tệp <code>chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs</code> (cổng <code>127.0.0.1:19744</code>, tải Mở <code>200 req/s &times; 1,5 giây = 300 request/pha</code>) chạy một route kiểm tra phòng trống của LabFlow <strong>giữ nguyên 100% không đổi suốt 3 pha</strong> (cứ mỗi 25 request cố ý khựng ~12 ms tạo độ trễ đuôi). Ta gắn bộ quan sát từ bên ngoài qua <code>node:diagnostics_channel</code> có sẵn trong Node.js (ý tưởng tương đương đầu dò không sửa code của eBPF):</p>
<ol>
  <li><strong>Pha 1 (Baseline):</strong> Không gắn đầu dò nào.</li>
  <li><strong>Pha 2 (BEFORE &mdash; kiểu <code>strace</code> / <code>printf</code> từng sự kiện):</strong> Đầu dò ngoài ghi đồng bộ và <code>fsync</code> một dòng log cho <em>mọi</em> request.</li>
  <li><strong>Pha 3 (AFTER &mdash; kiểu eBPF Map / <code>bpftrace hist()</code>):</strong> Đầu dò ngoài chỉ cộng 1 vào đúng ô lũy thừa 2 trong bộ nhớ (<code>Log2Histogram</code>) rồi in biểu đồ chữ khi xong.</li>
</ol>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Pha 3: KHÔNG sửa một dòng code trong HTTP handler! Nghe từ ngoài và gom histogram log2 trong RAM</span>
const reqStartCh = dc.channel(&#39;http.server.request.start&#39;);
const resFinishCh = dc.channel(&#39;http.server.response.finish&#39;);

const hist = new Log2Histogram();
const startTimes3 = new WeakMap();
const onStart3 = ({ request }) =&gt; startTimes3.set(request, performance.now());
const onFinish3 = ({ request }) =&gt; {
  const t = startTimes3.get(request);
  if (t !== undefined) hist.recordUs((performance.now() - t) * 1000);
};
reqStartCh.subscribe(onStart3);
resFinishCh.subscribe(onFinish3);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: OPEN MODEL (200 req/s x 1.5s = 300 reqs/phase) | Handler code UNCHANGED in all 3 phases

Mode                               | p50(ms) | p95(ms) | p99(ms) | Achieved RPS | TotalCPU(ms)
-----------------------------------+---------+---------+---------+--------------+-------------
1. Baseline (no observer)          |    0.30 |    0.98 |   13.17 |        198.7 |        124.5
2. BEFORE (per-event sync trace)   |    5.46 |   21.90 |   25.93 |        198.0 |        143.4
3. AFTER  (in-memory log2 hist)    |    0.34 |    1.09 |   13.34 |        199.0 |        114.1

Zero-code probe output from Phase 3 (bpftrace hist() / bcc biolatency format, server-side duration):
@http_duration_us (n=300):
           [8, 15] us |    1 | @
          [16, 31] us |   42 | @@@@@@@
          [32, 63] us |  196 | @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
         [64, 127] us |   45 | @@@@@@@
        [128, 255] us |    3 | @
        [256, 511] us |    1 | @
     [8192, 16383] us |   12 | @@

Observer effect: per-event sync trace inflated p50 17.9x &amp; p95 22.4x | in-memory log2 histogram kept p50 within 0.04ms of baseline while catching all 300 events (including the 12ms bimodal tail).</div>

<p>Nhìn sự tương phản đó xem! Kiểu theo vết ngây thơ từng sự kiện (Pha 2) thổi phồng <code>p50</code> lên <strong>17,9&times;</strong> (<code>0,30 &rarr; 5,46 ms</code>) và <code>p95</code> lên <strong>22,4&times;</strong> (<code>0,98 &rarr; 21,90 ms</code>) &mdash; bóp méo hoàn toàn chính con số bạn đang đi đo! Ngược lại, gom histogram lũy thừa 2 trong bộ nhớ (Pha 3) giữ <code>p50</code> chỉ chênh <code>0,04 ms</code> so với lúc không đo, mà vẫn phơi bày rõ <strong>phân phối hai đỉnh (bimodal distribution)</strong>: 288 request nhanh nằm trong <code>8&ndash;511 &mu;s</code> và một cụm thứ hai tách hẳn gồm <strong>12 request chậm ở <code>[8192, 16383] &mu;s</code> (8&ndash;16 ms)</strong>. Biểu đồ thanh chữ <code>@</code> kia chính là định dạng quen thuộc của <code>biolatency</code> và hàm <code>hist()</code> trong <code>bpftrace</code> trên Linux.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Gọi <code>printf()</code> trong <code>bpftrace</code> lên một sự kiện nhân cực nóng (như <code>read</code>, <code>write</code> hay <code>sched_switch</code>).</strong> Nhiều người nghe nói &ldquo;eBPF nhẹ lắm&rdquo; nên tưởng câu <code>bpftrace</code> nào cũng an toàn trên production. Sai hoàn toàn! Nếu bạn gắn <code>printf()</code> vào một móc nổ 200.000 lần/giây, nhân Linux phải bơm 200.000 dòng văn bản/giây qua bộ đệm vòng ra user-space &mdash; tái hiện y hệt hiệu ứng người quan sát ở Pha 2, làm rớt sự kiện và đốt CPU. Luật bất di bất dịch: luôn tổng hợp ngay trong map của nhân bằng <code>count()</code>, <code>hist()</code> hoặc <code>stats()</code>, và lọc theo <code>pid == ...</code> hay <code>comm == &quot;node&quot;</code> bất cứ khi nào có thể.</p></div>

<h3>4. Bộ công cụ <code>bcc</code> có sẵn và <code>bpftrace</code> một dòng (Demo 3)</h3>

<p>Bạn <strong>không</strong> cần viết code C cho eBPF mới dùng được nó. Hệ sinh thái Linux cho sẵn hai tầng đồ nghề cực kỳ thực dụng:</p>
<ul>
  <li><strong><code>bcc</code> (BPF Compiler Collection) / <code>libbpf-tools</code>:</strong> Hàng chục tiện ích dòng lệnh đã viết sẵn cho từng bài toán cụ thể (do dự án IO Visor và Brendan Gregg cùng cộng đồng phát triển). Trên Ubuntu/Debian, chỉ cần cài gói <code>bpfcc-tools</code> là có ngay các lệnh như <code>execsnoop-bpfcc</code>, <code>biolatency-bpfcc</code>; thế hệ mới hơn dạng <strong>CO-RE</strong> (<em>Compile Once &ndash; Run Everywhere</em>, gói <code>libbpf-tools</code>) chạy còn tốn ít RAM hơn nhiều vì không cần biên dịch bằng LLVM lúc khởi động.</li>
  <li><strong><code>bpftrace</code>:</strong> Ngôn ngữ viết kịch bản theo vết cấp cao (cú pháp gọn kiểu <code>awk</code> và <code>DTrace</code>). Khi <code>bcc</code> chưa có đúng góc nhìn bạn cần, một câu <code>bpftrace</code> dài 1&ndash;3 dòng giải quyết ngay trong vài giây.</li>
</ul>

<p>Dưới đây là <strong>7 công cụ <code>bcc</code> có sẵn</strong> hữu ích nhất khi bạn chạy load test trên máy chủ Linux:</p>

<table>
<thead>
<tr><th>Công cụ <code>bcc</code> (Ubuntu: <code>*-bpfcc</code>)</th><th>Gắn móc vào đâu</th><th>Bắt nút thắt gì dưới tải</th><th>Bù vào điểm mù của lệnh cũ nào</th></tr>
</thead>
<tbody>
<tr><td><strong><code>execsnoop</code></strong></td><td><code>sched_process_exec</code> / <code>execve</code></td><td>Bão tiến trình con sống ngắn (app gọi CLI/shell ngoài mỗi request)</td><td><code>top</code> và <code>ps</code> quét mỗi ~1 giây nên bỏ lọt tiến trình sống 3&ndash;5 ms</td></tr>
<tr><td><strong><code>biolatency</code></strong></td><td>Yêu cầu I/O đĩa từ lúc gửi &rarr; xong</td><td>Độ trễ đĩa hai đỉnh (trúng cache nhanh vs xả đĩa chậm 20 ms)</td><td><code>iostat</code> chỉ in trung bình (<code>await</code>), giấu mất đuôi trễ</td></tr>
<tr><td><strong><code>opensnoop</code></strong></td><td>Syscall <code>openat</code></td><td>App mở đi mở lại tệp config, chứng chỉ hoặc template ở mỗi request</td><td>Không hiện trong log HTTP; âm thầm đẩy <code>%sys</code> lên cao</td></tr>
<tr><td><strong><code>tcpconnect</code> / <code>tcpaccept</code></strong></td><td>Đường tạo/nhận kết nối TCP</td><td>Thiếu keep-alive làm phát sinh hàng nghìn cú bắt tay TCP mới/giây</td><td>Nối thẳng sang tối ưu keep-alive &amp; proxy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a></td></tr>
<tr><td><strong><code>tcpretrans</code></strong></td><td><code>tcp:tcp_retransmit_skb</code></td><td>Mất gói, đầy hàng đợi card mạng hoặc đường truyền chập chờn gây gửi lại &gt;200 ms</td><td><code>netstat</code> chỉ báo số cộng dồn, không chỉ rõ IP/cổng/PID nào bị gửi lại</td></tr>
<tr><td><strong><code>runqlat</code></strong></td><td>Lúc luồng thức dậy &rarr; lên CPU</td><td>Luồng phải xếp hàng chờ CPU vì máy quá tải hoặc container bị bóp quota</td><td>Chứng minh độ trễ xếp hàng CPU theo micro-giây cạnh <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a></td></tr>
<tr><td><strong><code>offcputime</code></strong></td><td>Chuyển ngữ cảnh bộ lập lịch</td><td>Tiến trình mất thời gian <em>ngủ chờ</em> ở đâu (khoá, chờ đĩa, chờ mạng)</td><td>Flame graph CPU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a>) chỉ thấy lúc chạy CPU, không thấy lúc ngủ chờ</td></tr>
</tbody>
</table>

<p>Trên máy staging Linux, đúng các lệnh <code>bcc</code> và câu <code>bpftrace</code> một dòng dưới đây sẽ cho ra câu trả lời trong 10&ndash;30 giây (<em>đoạn này không chạy trong bài &mdash; cần Linux cài <code>bpfcc-tools</code>/<code>bpftrace</code> và quyền root/<code>CAP_BPF</code>; hiện tượng bão tiến trình sống ngắn mà <code>execsnoop</code> bắt được đã chạy thật ở Demo 3 ngay bên dưới</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># --- Bộ công cụ bcc có sẵn (gói Ubuntu/Debian: bpfcc-tools) ---</span>
<span class="tok-comment"># 1. Bắt mọi tiến trình vừa sinh ra (kể cả sống chỉ 3 ms!)</span>
sudo execsnoop-bpfcc -T

<span class="tok-comment"># 2. Histogram độ trễ I/O đĩa tính theo mili-giây, in mỗi 10 giây (3 đợt)</span>
sudo biolatency-bpfcc -m 10 3

<span class="tok-comment"># 3. Bắt trực tiếp các gói TCP phải gửi lại (kèm IP nguồn/đích và trạng thái TCP)</span>
sudo tcpretrans-bpfcc

<span class="tok-comment"># 4. Histogram thời gian luồng xếp hàng chờ lên lõi CPU</span>
sudo runqlat-bpfcc 10 3

<span class="tok-comment"># --- Câu lệnh bpftrace một dòng (câu hỏi tuỳ biến, luôn gom bằng map!) ---</span>
<span class="tok-comment"># 5. Đếm số lượng syscall theo tên tiến trình trong 10 giây</span>
sudo bpftrace -e &#39;tracepoint:raw_syscalls:sys_enter { @[comm] = count(); } interval:s:10 { exit(); }&#39;

<span class="tok-comment"># 6. Vẽ histogram độ trễ syscall read() (nano-giây) riêng cho tiến trình Node.js</span>
sudo bpftrace -e &#39;tracepoint:syscalls:sys_enter_read /comm == &quot;node&quot;/ { @start[tid] = nsecs; } tracepoint:syscalls:sys_exit_read /@start[tid]/ { @read_ns = hist(nsecs - @start[tid]); delete(@start[tid]); } interval:s:10 { exit(); }&#39;

<span class="tok-comment"># 7. Bắt mọi lệnh execve vừa chạy (phiên bản execsnoop thu gọn trong 1 dòng)</span>
sudo bpftrace -e &#39;tracepoint:syscalls:sys_enter_execve { printf(&quot;%s (pid=%d) -&gt; %s&#92;n&quot;, comm, pid, str(args-&gt;filename)); }&#39;</code></pre>

<p><strong>Demo 3 &mdash; Bắt trọn cơn bão tiến trình sống ngắn (ca kinh điển của <code>execsnoop</code>, đo thật):</strong> Một lỗi hiệu năng rất hay gặp ngoài đời ở cả Express lẫn Spring Boot là lập trình viên vô tình gọi <code>child_process.execFile</code> / <code>ProcessBuilder</code> trong mỗi HTTP request (chẳng hạn gọi lệnh hệ thống nhỏ để băm tệp, kiểm định dạng, lấy ngày hay đọc metadata git). Mỗi tiến trình con chỉ sống <code>3&ndash;5 ms</code> rồi tắt ngóm. Khi bạn mở <code>top</code> hoặc chạy <code>ps</code> định kỳ, những bóng ma đó biến mất giữa hai nhịp làm tươi màn hình &mdash; nhưng <code>p95</code> lại dựng đứng vì chi phí <code>fork + exec</code> của hệ điều hành.</p>

<p>Tệp <code>chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs</code> (cổng <code>127.0.0.1:19745</code>, mô hình Đóng 8 luồng đồng thời, 600 request/pha vào <code>/api/certificates/verify</code>) cho chạy một bộ quét <code>/bin/ps</code> thật mỗi 100 ms song song với đầu dò sự kiện kiểu <code>execsnoop</code>. Ở bản <strong>BEFORE</strong>, mỗi request gọi một tiến trình hệ thống tí hon thật (<code>/usr/bin/true</code>). Ở bản <strong>AFTER</strong>, ta bỏ lời gọi tiến trình ngoài, chuyển sang băm SHA-256 thuần trong tiến trình bằng <code>node:crypto</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs (trích đoạn lõi)</span>
if (mode === &#39;before&#39;) {
  <span class="tok-comment">// Lỗi phổ biến: sinh một tiến trình hệ thống tí hon mỗi request (chỉ sống ~3-5ms rồi tắt)</span>
  trackedExecFile(HELPER_BIN, [], (err) =&gt; {
    const digest = crypto.createHash(&#39;sha256&#39;).update(token).digest(&#39;hex&#39;).slice(0, 12);
    const body = JSON.stringify({ ok: !err, digest, mode: &#39;before-spawn&#39; });
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;content-length&#39;: Buffer.byteLength(body) });
    res.end(body);
  });
  return;
}
<span class="tok-comment">// AFTER: dùng thư viện crypto ngay trong tiến trình, 0 syscall fork/exec</span>
const digest = crypto.createHash(&#39;sha256&#39;).update(token).digest(&#39;hex&#39;).slice(0, 12);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=8, 600 reqs/phase) on http://127.0.0.1:19745/api/certificates/verify

Phase                         | p50(ms) | p95(ms) | p99(ms) |    RPS | ps_seen | execsnoop_caught
------------------------------+---------+---------+---------+--------+---------+-----------------
BEFORE (spawn /usr/bin/true)  |    4.32 |   37.09 |   40.76 | 1248.8 |    0/4p |              600
AFTER  (in-process crypto)    |    0.40 |    0.63 |    2.84 | 17207.1 |    0/0p |                0

Sample execsnoop-style events captured in BEFORE (avg child lifetime=3.80ms):
  PCOMM            PID     PPID    LIFE(ms)  ARGV
  true             98702   98700       3.83  /usr/bin/true
  true             98704   98700       4.15  /usr/bin/true
  true             98703   98700       5.20  /usr/bin/true
  true             98705   98700       3.89  /usr/bin/true

Result: removing short-lived spawns improved p95 59.3x (37.09ms -&gt; 0.63ms) and boosted RPS 13.8x (1248.8 -&gt; 17207.1 req/s).</div>

<p>Nhìn hai cột <code>ps_seen</code> và <code>execsnoop_caught</code>: qua 4 nhịp chụp <code>ps</code> liên tục (dù đã quét dày tới 100 ms/lần!), <strong><code>ps</code> không nhìn thấy MỘT tiến trình con nào (<code>0/4p</code>)</strong> bởi mỗi <code>/usr/bin/true</code> chỉ tồn tại trung bình <code>3,80 ms</code>. Trong khi đó, cơ chế bám sự kiện kiểu <code>execsnoop</code> tóm gọn <strong>đủ 600/600 lần gọi</strong> kèm đúng <code>PID</code>, <code>PPID</code>, thời gian sống và dòng lệnh. Gỡ bỏ đúng cú spawn tiến trình con đó giúp <strong><code>p95</code> nhanh hơn 59,3&times;</strong> (<code>37,09 ms &rarr; 0,63 ms</code>) và thông lượng <strong><code>RPS</code> vọt lên 13,8&times;</strong> (<code>1.248,8 &rarr; 17.207,1 req/s</code>)!</p>

<h3>5. Chỉ dùng trên máy của mình, cần quyền <code>root</code> &mdash; và các ranh giới an toàn bắt buộc</h3>

<p>Cả <code>perf</code> lẫn <code>eBPF</code> đều nhìn thẳng vào nhân Linux dùng chung. Sức mạnh lớn luôn đi kèm kỷ luật vận hành và pháp lý nghiêm ngặt:</p>
<ul>
  <li><strong>Chỉ dùng trên máy của chính bạn hoặc máy có văn bản cho phép:</strong> Giống luật an toàn load test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>), tuyệt đối không chạy theo vết tầng nhân trên máy chủ chia sẻ, máy không thuộc quyền quản trị của bạn, hoặc production khi chưa có phiếu duyệt.</li>
  <li><strong>Cần quyền <code>root</code> hoặc bộ quyền Linux chuyên biệt (capabilities):</strong> Trên nhân Linux hiện đại (từ 5.8 trở lên), <code>perf</code> cần <code>root</code> hoặc <code>CAP_PERFMON</code> (chịu sự quản lý của tham số <code>sysctl kernel.perf_event_paranoid</code>), còn <code>eBPF</code> cần <code>root</code> hoặc tổ hợp <code>CAP_BPF</code> + <code>CAP_PERFMON</code> + <code>CAP_SYS_RESOURCE</code> (nhân cũ hơn đòi <code>CAP_SYS_ADMIN</code>, gần tương đương toàn quyền root).</li>
  <li><strong>Mọi container trên một VPS dùng chung MỘT nhân Linux:</strong> Cấp cờ <code>--privileged</code> hay <code>CAP_BPF</code> cho một container Docker <em>không</em> hề gói gọn tầm nhìn trong container đó &mdash; nó cho phép container đọc syscall, tên tệp và dữ liệu của <strong>mọi container hàng xóm trên cùng máy chủ</strong> (kể cả PostgreSQL và Redis!). Vì vậy, hãy <strong>chạy <code>perf</code>/<code>bcc</code>/<code>bpftrace</code> từ tầng máy chủ Linux (host)</strong> rồi lọc theo PID/cgroup mục tiêu, còn container ứng dụng luôn giữ không có quyền đặc biệt.</li>
</ul>

<p>Các lệnh kiểm tra hàng rào bảo mật nhân trên VPS Linux trước khi theo vết (<em>đoạn này không chạy trên máy soạn macOS &mdash; chỉ chạy trên Linux</em>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Kiểm tra hàng rào mặc định của nhân Linux với perf và eBPF</span>
sysctl kernel.perf_event_paranoid kernel.unprivileged_bpf_disabled
<span class="tok-comment"># Mức an toàn mặc định trên Ubuntu production:</span>
<span class="tok-comment">#   kernel.perf_event_paranoid = 2 (hoặc 4) -&gt; chặn user thường đo sự kiện nhân</span>
<span class="tok-comment">#   kernel.unprivileged_bpf_disabled = 1    -&gt; chặn user thường nạp chương trình eBPF</span>

<span class="tok-comment"># Kiểm toán xem máy chủ hiện đang nạp những chương trình eBPF nào</span>
sudo bpftool prog show

<span class="tok-comment"># Nếu BẮT BUỘC phải bật một container chẩn đoán tạm trên staging,</span>
<span class="tok-comment"># dùng bộ quyền tối thiểu thay vì --privileged và xoá ngay (--rm) khi xong:</span>
docker run --rm -it --pid=host --cap-add=BPF --cap-add=PERFMON --cap-add=SYS_RESOURCE &#92;
  -v /sys/kernel/debug:/sys/kernel/debug:ro ubuntu:24.04 bash</code></pre>

<div class="note-ct"><strong>Liên hệ thật &mdash; <code>cuongthai.com</code> (VPS 6 GB RAM):</strong> Trên VPS 6 GB của cuongthai.com đang chạy Cloudflare &rarr; nginx &rarr; Docker Compose (Next.js + Express + PostgreSQL + Redis), tuyệt đối <em>không</em> cài bộ biên dịch LLVM/Clang hay kernel-headers nặng nề vào ảnh Docker ứng dụng, và không bao giờ thêm <code>privileged: true</code> vào <code>docker-compose.yml</code>. Hãy nhớ sự cố đĩa tụt còn 1,8 GB ngày 18/08/2026 và những lần build song song trên VPS bị OOM giết (<code>exit 137</code>): công cụ <code>bcc</code> bản cổ điển phải gọi LLVM biên dịch mã C ngay lúc chạy nên dễ ngốn hàng trăm MB RAM! Trên VPS nhỏ, hãy ưu tiên gói <strong>CO-RE <code>libbpf-tools</code></strong> biên dịch sẵn chạy ngắn 15&ndash;30 giây ở tầng host &mdash; công cụ này đọc trực tiếp BTF (BPF Type Format &mdash; dữ liệu mô tả cấu trúc bộ nhớ của nhân Linux) nên tự khớp với nhân đang chạy mà không cần <code>kernel-headers</code> hay biên dịch bằng LLVM &mdash; hoặc dựng lại kịch bản trên máy staging trước.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy <code>bcc</code> bản cổ điển (biên dịch bằng LLVM) trên VPS 6 GB đang sát trần RAM, hoặc quên gỡ <code>privileged: true</code> trong <code>docker-compose.yml</code>.</strong> Hai cái bẫy thực chiến rất đau: (1) Tập lệnh <code>bcc</code> cổ điển gọi Clang/LLVM lúc khởi chạy để biên dịch mã eBPF khớp với kernel headers &mdash; làm RAM vọt thêm hàng trăm MB trong vài giây và có thể kéo OOM Killer vào giết chính PostgreSQL hay Express (<code>Exit 137</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>)! Luôn nhìn <code>free -m</code> trước khi chạy và ưu tiên CO-RE <code>libbpf-tools</code>. (2) Thêm <code>privileged: true</code> cho container app &ldquo;để chạy thử <code>perf</code> 5 phút&rdquo; rồi đẩy nhầm lên Git là mở toang cửa thoát container cho bất kỳ lỗ hổng app nào sau này.</p></div>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; hay gặp</h4>
<ol>
  <li><strong>Nếu chạy <code>perf record</code> trên container Node.js/Java mà flame graph toàn <code>[unknown]</code> hoặc địa chỉ hex?</strong> Đó là vì thiếu bản đồ tên hàm runtime hoặc thiếu frame pointer. Với Node.js, hãy chạy bản staging với cờ <code>node --perf-basic-prof</code> (nhớ dọn tệp <code>/tmp/perf-*.map</code> sau khi đo); với Java, thêm <code>-XX:+PreserveFramePointer</code> hoặc dùng luôn <code>async-profiler</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Bài 7.2</a>) để dựng khung JVM gọn sạch.</li>
  <li><strong>Nếu gõ <code>bpftrace</code> trong container Docker mà nhận lỗi <code>Operation not permitted</code>?</strong> Đó là lớp bảo vệ mặc định của Docker đang hoạt động đúng: Docker bỏ sẵn <code>CAP_BPF</code>/<code>CAP_PERFMON</code> và hồ sơ seccomp chặn syscall <code>bpf()</code>. Đừng nới lỏng bảo mật cho container app; hãy SSH lên máy chủ Linux (host) rồi chạy <code>bpftrace</code> từ host, lọc theo PID hoặc cgroup của container.</li>
  <li><strong>Nếu muốn tập gõ <code>perf</code> và <code>bpftrace</code> ngay trên máy Mac ở nhà?</strong> macOS dùng nhân XNU/Darwin chứ không phải nhân Linux nên không chạy trực tiếp Linux <code>perf</code> hay eBPF (macOS có Instruments <code>Time Profiler</code>, còn <code>dtrace</code> bị SIP khoá bớt). Cách học chuẩn nhất là mở một máy ảo Linux nhỏ gọn (VM Linux trong Docker Desktop, Lima, OrbStack hoặc UTM chạy Ubuntu) để thoải mái tập quyền <code>root</code> trong hộp cát vứt đi được.</li>
</ol>

<h4>Sự cố thật có nguồn &amp; bài học rút ra</h4>
<ul>
  <li><strong>AWS us-east-1 (07/12/2021)</strong> (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">bản tin chính thức của AWS</a>): Một hoạt động tự động tăng dung lượng trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm nghẽn thiết bị mạng nối giữa hai mạng. <em>Bài học:</em> Khi nút thắt nằm ở tranh chấp tầng mạng/nhân giữa nhiều tiến trình thay vì một hàm chậm đơn lẻ trong code app, profiler trong ứng dụng sẽ bỏ sót toàn cảnh &mdash; cần công cụ tầng hệ thống (<code>tcpretrans</code>, <code>runqlat</code> và soi proxy/mạng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>).</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">postmortem chính thức</a>): Đổi quyền ClickHouse khiến tệp đặc trưng Bot Management sinh dòng trùng, phình vượt trần cấp phát trước 200 đặc trưng trong proxy lõi FL2 (Rust) và gây lỗi 5xx diện rộng &mdash; <em>ban đầu đội vận hành từng nghi bị DDoS cỡ lớn</em>. <em>Bài học:</em> Lúc sự cố xảy ra, đừng đoán mò theo cảm giác; số liệu tầng hệ thống và runtime giúp tách bạch nhanh lỗi nội bộ với tấn công từ bên ngoài.</li>
  <li><strong>Discord (06/03/2023)</strong> (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">blog kỹ thuật chính thức</a>): Chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB và viết tầng dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing) giúp kéo <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code> &mdash; minh chứng rõ giá trị của việc đo sâu xuống tầng hệ thống và lưu trữ để cắt tranh chấp thật.</li>
</ul>

<h4>Góc kẻ xấu (bảo mật) và cách tự phòng vệ</h4>
<ul>
  <li><strong>Lạm dụng eBPF làm rootkit tàng hình:</strong> Vì eBPF bám thẳng vào nhân, kẻ tấn công nếu chiếm được <code>root</code> hoặc một container có <code>--privileged</code> / <code>CAP_BPF</code> có thể nạp mã eBPF sửa kết quả syscall <code>getdents64</code> để giấu tiến trình đào tiền ảo khỏi <code>ps</code>/<code>ls</code>, hoặc gắn <code>uprobe</code> vào hàm <code>SSL_write</code>/<code>SSL_read</code> của OpenSSL để đọc trộm token HTTP dạng rõ trước khi mã hoá TLS!</li>
  <li><strong>Lộ bí mật qua tệp vết:</strong> Lệnh như <code>execsnoop</code> in trọn đối số dòng lệnh (<code>ARGV</code>). Nếu app hay cron job lỡ truyền mật khẩu CSDL hoặc API key qua tham số lệnh (<code>curl -H &quot;Authorization: Bearer ...&quot;</code>), bản ghi chẩn đoán hay ảnh chụp màn hình gửi lên nhóm chat sẽ làm lộ khoá thật.</li>
  <li><strong>Cách phòng thủ bạn làm được ngay:</strong> Giữ <code>kernel.unprivileged_bpf_disabled=1</code> và <code>kernel.perf_event_paranoid &gt;= 2</code>; tuyệt đối không cấp <code>--privileged</code>, <code>CAP_BPF</code> hay <code>CAP_PERFMON</code> cho container ứng dụng; truyền bí mật bằng biến môi trường hoặc tệp secret gắn chỉ đọc chứ không truyền qua đối số CLI; kiểm tra định kỳ bằng <code>sudo bpftool prog show</code>; và rà sạch thông tin nhạy cảm trước khi đính tệp <code>perf.data</code>/SVG lên ticket. Bạn sẽ học kỹ mảng dùng chính eBPF để phát hiện và chặn xâm nhập (Tetragon, Tracee) ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-9-3-tetragon">Cloud &amp; Container Security 9.3</a> và phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection</a>.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Ở các đội backend và SRE chuyên nghiệp, không ai vừa thấy API chậm đã SSH thẳng vào production gõ kịch bản <code>bpftrace</code> tuỳ hứng. Họ đi theo đúng nấc thang leo thang có kỷ luật:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ leo thang khi công cụ nhẹ hơn chưa giải thích được</div><div class="lz-nsub">Bắt đầu từ dashboard, checklist 60 giây (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1</a>), bộ đếm cgroup container (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2</a>) và profiler trong app (Ch6/Ch7). Chỉ mở <code>perf</code>/eBPF khi <code>%sys</code> cao, nhiều tiến trình đụng nhau hoặc độ trễ nằm ở chờ ngoài CPU.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy có phiếu duyệt, có hẹn giờ dừng trên staging/canary</div><div class="lz-nsub">Mở ticket, báo người trực on-call, chỉ chạy phiên ngắn có chặn thời gian (<code>-- sleep 30</code>, <code>-F 99</code> hoặc <code>interval:s:10 { exit(); }</code>) và ưu tiên gói CO-RE <code>libbpf-tools</code> đã duyệt sẵn thay vì gõ <code>printf</code> bừa bãi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gắn bằng chứng trước&ndash;sau đối chiếu SLO</div><div class="lz-nsub">Đính flame graph SVG hoặc kết quả <code>biolatency</code>/<code>execsnoop</code> vào PR và báo cáo hiệu năng kèm bảng <code>p95</code>/<code>p99</code>, CPU trước và sau khi sửa gửi tech lead duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự động hoá bằng continuous profiling dùng eBPF</div><div class="lz-nsub">Thay vì SSH quyền root bằng tay, các hệ thống lớn chạy profiler liên tục chi phí thấp dựa trên eBPF (như Grafana Pyroscope hay Parca, sẽ tìm hiểu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>) &mdash; và sẽ học cách triển khai dạng DaemonSet ở <a href="/courses/kubernetes">Kubernetes</a>.</div></div></div>
</div>

<table>
<thead>
<tr><th>Triệu chứng lúc load test</th><th>Mở công cụ nào trước</th><th>Lý do</th></tr>
</thead>
<tbody>
<tr><td><code>%usr</code> CPU cao ngay trong tiến trình Node.js hoặc Java</td><td><code>node --cpu-prof</code> (6.2) hoặc <code>async-profiler</code> (7.2)</td><td>Không cần root; hiện tên hàm JS/Java sắc nét ngay lập tức</td></tr>
<tr><td><code>%sys</code> CPU cao hoặc nhiều tiến trình tranh nhau (nginx + app + DB)</td><td><code>sudo perf record -F 99 -a -g -- sleep 30</code></td><td>Flame graph toàn hệ thống ghép cả nhân lẫn mọi tiến trình trên một hình</td></tr>
<tr><td>Độ trễ cao nhưng CPU thấp (tiến trình đang ngủ chờ)</td><td><code>offcputime</code>, <code>biolatency</code>, <code>tcpretrans</code></td><td>Profiler CPU chỉ thấy lúc đang chạy; eBPF bắt trọn chờ đĩa, chờ mạng, chờ khoá</td></tr>
<tr><td><code>%sys</code> giật cục, nhưng mở <code>top</code> chẳng thấy tiến trình lạ</td><td><code>execsnoop</code>, <code>opensnoop</code></td><td>Tóm gọn bão tiến trình sống 3 ms và hành vi mở tệp lặp lại mỗi request</td></tr>
</tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] <code>perf</code> khác gì với <code>node --cpu-prof</code> (hoặc JFR trong Java)? Khi nào bạn cần dùng <code>perf</code>?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> <code>node --cpu-prof</code> và JFR chỉ soi trong không gian người dùng (user-space) của riêng một runtime nên cho tên hàm JS/Java rất sạch mà không cần root. Linux <code>perf</code> lấy mẫu trên toàn bộ lõi CPU, mọi tiến trình, thư viện C/C++ và cả nhân Linux cùng lúc. Ta cần <code>perf</code> khi <code>%sys</code> cao, khi syscall/thư viện native chiếm chủ đạo, hoặc khi nginx, app và PostgreSQL tranh nhau tài nguyên trên cùng máy chủ.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao thường dùng <code>-F 99</code> thay vì <code>-F 100</code> hay <code>-F 10000</code>? (Tránh trùng nhịp với đồng hồ hệ thống mốc tròn 10/100 ms, đồng thời giữ chi phí CPU và dung lượng tệp <code>perf.data</code> gọn an toàn.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Bảo &ldquo;<code>perf</code> xịn hơn nên thay luôn profiler của Node/Java&rdquo; &mdash; quên mất <code>perf</code> đòi quyền root/<code>CAP_PERFMON</code> và cần thêm tệp map tên hàm cho ngôn ngữ JIT.</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 năm] Vì sao trên production người ta rất ngại chạy <code>strace -f</code> mà lại ưu tiên công cụ eBPF như <code>bcc</code> hoặc <code>bpftrace</code>?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> <code>strace</code> dùng <code>ptrace</code>, ép dừng tiến trình mục tiêu hai lần ở mỗi syscall rồi chép dữ liệu sang user-space nên gây chậm nặng (hiệu ứng người quan sát). eBPF chạy mã đã được Verifier kiểm duyệt và biên dịch JIT ngay trong nhân, gom bộ đếm/histogram trong kernel Map rồi mới xuất bản tóm tắt, nên chi phí thấp hơn rất nhiều.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Một câu <code>bpftrace</code> viết ẩu có thể làm chậm production không? (Có! Gọi <code>printf()</code> lên một móc nổ hàng trăm nghìn lần/giây sẽ đẩy lũ sự kiện ra user-space; luôn gom bằng <code>hist()</code>/<code>count()</code> và lọc theo PID/comm.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói &ldquo;eBPF chi phí bằng 0 trong mọi trường hợp&rdquo; &mdash; đầu dò nào cũng tốn chu kỳ CPU; nhẹ hay nặng phụ thuộc tần suất sự kiện và việc có gom trong nhân hay không.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 năm] Giữa buổi load test, <code>%sys</code> tăng vọt và <code>p95</code> nhảy gấp 10 lần, nhưng mở <code>top</code> chỉ thấy mỗi tiến trình Node API của bạn. Bạn điều tra tiếp thế nào?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Vì <code>top</code> lấy mẫu mỗi ~1 giây nên sẽ bỏ lọt các tiến trình con chỉ sống 3&ndash;5 ms và các cơn bão syscall mở/đọc tệp. Em sẽ chạy <code>execsnoop</code> để kiểm tra bão spawn tiến trình con mỗi request, <code>opensnoop</code> để kiểm tra việc mở tệp lặp lại, và một câu <code>bpftrace</code> 10 giây đếm syscall theo <code>comm</code> (hoặc <code>perf record -F 99 -a -g</code>) để chỉ ra nhánh nhân nào đang đốt <code>%sys</code>.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao spawn một tiến trình tí hon mỗi HTTP request lại đắt dù lệnh đó chẳng tính toán gì? (<code>fork</code>/<code>posix_spawn</code> + <code>execve</code> phải tạo bảng trang nhớ, nạp tệp thực thi ELF, thiết lập file descriptor và chuyển ngữ cảnh &mdash; tốn vài mili-giây mỗi request như đã đo ở Demo 3.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đoán ngay &ldquo;chắc do GC&rdquo; hoặc đề xuất &ldquo;nâng thêm CPU&rdquo; khi chưa đo số lượng syscall hay tiến trình con.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] Người ta nói eBPF an toàn nhờ Verifier trong nhân. Vậy tại sao cấp <code>CAP_BPF</code> hay <code>--privileged</code> cho một container ứng dụng lại là lỗ hổng bảo mật nghiêm trọng?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Verifier chỉ đảm bảo chương trình eBPF không làm sập nhân hay truy cập bộ nhớ sai biên, chứ <em>không</em> cách ly quyền quan sát giữa các container. Mọi container trên cùng máy chủ dùng chung một nhân Linux; một app bị chiếm quyền có <code>CAP_BPF</code>/<code>CAP_PERFMON</code> có thể gắn đầu dò đọc syscall, tham số bí mật hoặc dữ liệu HTTP trước khi mã hoá TLS của các container khác trên cùng node. Vì thế eBPF chỉ chạy ở host hoặc trong DaemonSet giám sát tách biệt, được kiểm soát chặt.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Trên VPS 6 GB RAM, vì sao nên ưu tiên CO-RE <code>libbpf-tools</code> thay cho <code>bcc</code> bản cổ điển? (<code>bcc</code> cổ điển gọi Clang/LLVM lúc chạy và cần kernel headers nên dễ gây đỉnh RAM và kích hoạt OOM; CO-RE dùng mã biên dịch sẵn tự khớp qua dữ liệu kiểu BTF của nhân nên nhẹ bộ nhớ.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đánh đồng &ldquo;an toàn bộ nhớ nhân (Verifier)&rdquo; với &ldquo;an toàn cô lập giữa các container.&rdquo;</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy Demo 1 (<code>node chay/perf-10-3-perf-ebpf/01-user-vs-kernel-system-profile.mjs</code>). Ghi lại <code>SysCPU(ms)</code>, <code>Kernel%</code> và <code>p95(ms)</code> của bản <code>BEFORE</code> và <code>AFTER</code>. Sau đó đổi kích thước <code>tinyScratch</code> từ <code>64</code> lên <code>4096</code> byte, chạy lại để thấy rõ chỉ riêng việc giảm số syscall mỗi request trong <code>readAuditLogBefore</code> đã hạ <code>SysCPU(ms)</code> mạnh cỡ nào trước cả khi bật bộ đệm 1 giây ở <code>readAuditLogAfter</code>.</li>
  <li>Chạy Demo 2 (<code>node chay/perf-10-3-perf-ebpf/02-ebpf-style-zero-code-observer.mjs</code>). Kiểm tra xác nhận code handler HTTP không hề đổi giữa 3 pha, nhưng kiểu ghi đồng bộ từng sự kiện ở Pha 2 làm phình <code>p50</code>/<code>p95</code>, còn <code>Log2Histogram</code> gắn lên <code>reqStartCh</code> / <code>resFinishCh</code> ở Pha 3 giữ độ trễ sát Baseline mà vẫn bắt rõ cụm <code>[8192, 16383] us</code>.</li>
  <li>Chạy Demo 3 (<code>node chay/perf-10-3-perf-ebpf/03-execsnoop-pattern-process-storm.mjs</code>). So sánh cột <code>ps_seen</code> (từ <code>startPsPoller</code>) với <code>execsnoop_caught</code> (từ <code>trackedExecFile</code> gọi <code>HELPER_BIN</code>). Ghi lại hệ số tăng tốc <code>p95</code> và <code>RPS</code> trên máy bạn.</li>
  <li>Viết một ghi chú runbook 5 dòng cho dự án LabFlow / đồ án cuối khoá của bạn gồm: (a) triệu chứng nào khiến bạn chuyển từ <code>node --cpu-prof</code> sang <code>perf</code>, (b) 2 công cụ <code>bcc</code> bạn sẽ chạy trên staging Linux, và (c) vì sao tệp <code>docker-compose.yml</code> của dự án tuyệt đối không được có <code>privileged: true</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script chạy thoát mã 0 trên <code>127.0.0.1</code>, bạn có bảng số đo riêng của Demo 1 (<code>64B</code> vs <code>4096B</code> vs <code>64KB + buffer</code>), Demo 2 in ra histogram <code>@http_duration_us</code> hai đỉnh với chi phí đo sát Baseline, và Demo 3 chứng minh <code>execsnoop_caught = 600</code> trong khi <code>ps_seen</code> bỏ lọt gần như toàn bộ tiến trình con sống ngắn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">User-space / Kernel-space (Không gian người dùng / Không gian nhân)</span><span class="v">Hai vùng tách biệt trên Linux: ứng dụng chạy ở user-space, còn nhân Linux điều khiển CPU, đĩa, mạng và cgroups ở kernel-space.</span></div>
<div class="kv"><span class="k">System call / syscall (Lời gọi hệ thống)</span><span class="v">Cổng duy nhất để ứng dụng nhờ nhân Linux thực hiện đọc tệp, mở socket hay tạo tiến trình (vd <code>read</code>, <code>openat</code>, <code>execve</code>).</span></div>
<div class="kv"><span class="k">Linux <code>perf</code> (Công cụ lấy mẫu hiệu năng nhân)</span><span class="v">Profiler tích hợp sẵn trong Linux dùng bộ đếm PMU và đồng hồ để dựng flame graph CPU toàn hệ thống.</span></div>
<div class="kv"><span class="k">eBPF &amp; Verifier (Máy ảo trong nhân &amp; Bộ kiểm duyệt)</span><span class="v">Cơ chế chạy mã bytecode an toàn ngay trong nhân Linux; Verifier kiểm tĩnh trước khi biên dịch JIT để chắc chắn không treo hay làm sập nhân.</span></div>
<div class="kv"><span class="k"><code>bcc</code> &amp; CO-RE <code>libbpf-tools</code> (Bộ công cụ eBPF có sẵn)</span><span class="v">Bộ lệnh có sẵn như <code>execsnoop</code>, <code>biolatency</code>, <code>tcpretrans</code>, <code>runqlat</code>, <code>offcputime</code>; bản CO-RE gọn nhẹ, không cần biên dịch LLVM lúc chạy.</span></div>
<div class="kv"><span class="k"><code>bpftrace</code> (Ngôn ngữ theo vết một dòng)</span><span class="v">Ngôn ngữ cấp cao giống <code>awk</code> giúp viết nhanh câu lệnh eBPF tuỳ biến và vẽ histogram <code>hist()</code> trực tiếp trên Linux.</span></div>
<div class="kv"><span class="k">Observer effect (Hiệu ứng người quan sát)</span><span class="v">Hiện tượng công cụ đo quá nặng (như <code>strace -f</code> hay <code>printf</code> từng sự kiện nóng) tự làm chậm hệ thống và bóp méo kết quả đo.</span></div>
<div class="kv"><span class="k"><code>CAP_BPF</code> / <code>CAP_PERFMON</code> (Quyền nhân tối thiểu)</span><span class="v">Bộ quyền đặc biệt trên Linux 5.8+ để chạy eBPF và <code>perf</code>; đủ mạnh để nhìn xuyên sang các container khác trên cùng máy chủ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Profiler trong ứng dụng (<code>node --cpu-prof</code>, JFR) chỉ thấy bên trong user-space của một tiến trình; hãy leo thang sang <code>perf</code> và <code>eBPF</code> khi <code>%sys</code> cao, nhiều tiến trình tranh nhau trên cùng máy chủ, hoặc độ trễ nằm ở chờ đĩa/mạng ngoài CPU.</li>
  <li><code>perf record -F 99 -a -g -- sleep 30</code> tạo flame graph toàn hệ thống đặt code ứng dụng, thư viện native và hàm nhân Linux cạnh nhau &mdash; luôn giới hạn thời gian và tần số để tệp <code>perf.data</code> không làm đầy đĩa VPS.</li>
  <li>eBPF gắn đầu dò không cần sửa code ngay trong nhân một cách an toàn nhờ Verifier + JIT và tổng hợp dữ liệu bằng Map trong nhân, tránh cái giá đắt của <code>strace</code> hay <code>printf()</code> từng sự kiện (làm phình <code>p50</code> tới 17,9&times; ở Demo 2).</li>
  <li>Ưu tiên các công cụ <code>bcc</code> / CO-RE có sẵn (<code>execsnoop</code>, <code>biolatency</code>, <code>opensnoop</code>, <code>tcpconnect</code>, <code>tcpretrans</code>, <code>runqlat</code>, <code>offcputime</code>) trước khi tự viết <code>bpftrace</code> một dòng; <code>execsnoop</code> tóm gọn bão tiến trình sống 3 ms mà <code>top</code>/<code>ps</code> bỏ lọt hoàn toàn (Demo 3: <code>p95</code> nhanh hơn 59,3&times;).</li>
  <li>Chỉ dùng <code>perf</code> và eBPF <strong>trên máy của chính mình</strong> (hoặc staging/canary được duyệt) với quyền <code>root</code> hoặc <code>CAP_BPF</code>/<code>CAP_PERFMON</code> từ tầng host &mdash; tuyệt đối không cấp <code>--privileged</code> cho container ứng dụng và ưu tiên bản CO-RE nhẹ RAM trên VPS nhỏ.</li>
  <li>Kế tiếp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>, ta nhìn lên tầng mạng và proxy (keep-alive, nén gzip/brotli, HTTP/2 và chuỗi timeout Cloudflare &rarr; nginx &rarr; app).</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Flame Graphs &mdash; Brendan Gregg</span><span class="lc-sub">Tài liệu gốc hướng dẫn tạo flame graph CPU và off-CPU toàn hệ thống từ Linux perf và eBPF.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The USE Method &mdash; Brendan Gregg</span><span class="lc-sub">Danh sách kiểm tra hiệu năng Linux nối triệu chứng CPU, đĩa, mạng sang đúng lệnh perf và bcc.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Profiling Node.js Applications &mdash; Tài liệu chính thức Node.js</span><span class="lc-sub">Hiểu rõ giới hạn của V8 profiler tích hợp sẵn để biết đúng lúc cần chuyển xuống Linux perf.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Monitoring Distributed Systems &mdash; Sách Google SRE</span><span class="lc-sub">Cách đọc tín hiệu bão hoà tầng máy chủ trước khi leo thang sang theo vết trong nhân.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare 18/11/2025 (chính thức)</span><span class="lc-sub">Sự cố thật cho thấy vì sao cần chẩn đoán sâu tầng hệ thống thay vì đoán mò khi lỗi trông giống DDoS.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Network and proxy: keep-alive, compression, HTTP/2, timeouts|||10.4 — Mạng và proxy: keep-alive, nén, HTTP/2, timeout",
      slug: "perf-10-4-mang-nginx",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo thật tác động hiệu năng ở tầng mạng và reverse proxy dưới tải: keep-alive từ nginx tới upstream, cái giá CPU của gzip/brotli, ghép kênh HTTP/2 và thiết kế chuỗi timeout Cloudflare → nginx → app để tránh lỗi 524 và công việc zombie.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 &middot; Lesson 10.4 &middot; The host, containers and the network path</span>
<h2>Your code and SQL are fast, yet users still feel lag and 502/524 storms: tuning keep-alive, compression, HTTP/2 and timeout chains under load</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a> through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a> you learned to read Linux host saturation, container CPU throttling, and kernel syscalls. Now follow a request along the <strong>network and reverse-proxy path</strong> &mdash; from browser to Cloudflare, into nginx, and onward to your Express or Spring Boot container. A single missing keep-alive directive, an overly aggressive Brotli level, HTTP/1.1 connection limits, or an inverted timeout chain can double <code>p95</code>, collapse RPS by hundreds of times, or burn your server on zombie work after the user has already seen a <code>524</code> error.</p>

<h3>1. The network path under load &mdash; and what you already know from Nginx &amp; Networking</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3 &mdash; What a handshake costs, and why reusing connections is everything</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">Nginx 9.4 &mdash; 101 requests, one TCP connection</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3 &mdash; Compression: pay once at build time</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4 &mdash; HTTP/2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 &mdash; Timeouts</a>, and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-1-dung-lab">Networking for Developers Chapter 13</a> (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">13.2 Measuring every hop</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-3-toi-uu">13.3 Optimising keep-alive, cache, compression, CDN</a>): those courses teach how TCP/TLS handshakes, nginx directives, HTTP/2 frames, and HTTP error codes work. Here we do <strong>not</strong> repeat basic proxy setup &mdash; we focus on <strong>measuring every single hop under real concurrent load</strong>, quantifying CPU-versus-bandwidth tradeoffs, catching subtle proxy&ndash;Node.js race conditions, and wiring an airtight timeout chain.</p></div>

<p><strong>Need a quick refresher?</strong> When a student opens LabFlow or <code>cuongthai.com</code>, their request rarely hits Node.js or Spring Boot directly. It crosses a relay race of four independent network hops, and <em>each hop has its own TCP connections, buffers, compression policy, and timeout clock</em>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Browser / App</span><span class="lz-v">Opens HTTPS over WAN (4G/Wi-Fi). Wants HTTP/2 or HTTP/3 multiplexing and compressed responses so limited mobile bandwidth does not stall page rendering.</span></div>
<div class="lz-layer"><span class="lz-k">2. Edge / Cloudflare</span><span class="lz-v">Terminates public TLS close to the user, caches static assets (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>), speaks HTTP/2 or HTTP/3 to browsers, and enforces a strict origin timeout (~100&ndash;125s &rarr; error <code>524</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Reverse Proxy (nginx)</span><span class="lz-v">Receives traffic on your VPS, terminates origin TLS, optionally compresses dynamic JSON, and forwards requests over local loopback/Docker bridge to your app containers.</span></div>
<div class="lz-layer"><span class="lz-k">4. Upstream App &amp; DB</span><span class="lz-v">Express/Next.js or Spring Boot containers talking to PostgreSQL and Redis. Fast SQL means nothing if nginx opens a fresh TCP socket per request or keeps running cancelled work.</span></div>
</div>

<p>Think of a <strong>busy pho restaurant at noon with a delivery counter at the street</strong>. Cloudflare is the front street desk taking orders from riders; nginx is the order-runner carrying tickets from the front desk back to the kitchen; your Express/Spring Boot app is the kitchen. Even if the chefs cook a bowl in 20 seconds, everything collapses if: (1) the runner locks and unlocks the kitchen door from scratch on <em>every single bowl</em> (no upstream keep-alive), (2) the runner insists on vacuum-sealing every takeaway bag with a slow manual pump at maximum suction (over-aggressive dynamic compression), (3) the street counter only lets 6 riders approach at once (HTTP/1.1 connection cap), or (4) the street desk cancels an order after 3 minutes while the runner never tells the kitchen, so chefs keep cooking bowls that go straight into the trash (inverted timeout chain).</p>

<h3>2. Keep-alive from nginx to upstream: the default HTTP/1.0 trap (Demo 1)</h3>

<p>Most developers assume &ldquo;HTTP/1.1 has keep-alive on by default, so nginx already reuses connections to my Node.js backend.&rdquo; <strong>False &mdash; and this is one of the most expensive hidden defaults in web operations.</strong> By default, nginx&#39;s <code>proxy_pass</code> speaks <strong>HTTP/1.0</strong> to upstream servers and sends <code>Connection: close</code>. That means even when browsers and Cloudflare hold long-lived connections to nginx, nginx tears down and recreates a brand-new TCP connection to your Express or Spring Boot container on <em>every single API request</em>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">BEFORE (Default)</span><span class="lz-t">1,200 requests = 1,200 TCP sockets</span><span class="lz-d"><code>proxy_pass</code> uses HTTP/1.0 + <code>Connection: close</code>. Each request pays a 3-way TCP handshake, socket allocation, and leaves a closed socket lingering in <code>TIME_WAIT</code>.</span></div>
<div class="lz-step"><span class="lz-k">Under High RPS</span><span class="lz-t">Ephemeral port exhaustion</span><span class="lz-d">Linux keeps closed client sockets in <code>TIME_WAIT</code> (~60s). At 500&ndash;1,000+ req/s, nginx can exhaust local ephemeral ports (~28,000 default on Linux) and throw <code>Cannot assign requested address</code> (502).</span></div>
<div class="lz-step"><span class="lz-k">AFTER (Pooled)</span><span class="lz-t">1,200 requests = ~11 reused sockets</span><span class="lz-d">Declaring <code>upstream { keepalive 32; }</code> + <code>proxy_http_version 1.1;</code> + <code>proxy_set_header Connection &quot;&quot;;</code> keeps idle sockets warm and ready in milliseconds.</span></div>
<div class="lz-step"><span class="lz-k">Race Guard</span><span class="lz-t">App timeout &gt; Proxy idle timeout</span><span class="lz-d">Set Node.js <code>server.keepAliveTimeout = 65_000</code> higher than nginx&#39;s upstream idle timeout (<code>60s</code>) so nginx never writes onto a socket Node.js just closed.</span></div>
</div>

<p><strong>Demo 1 &mdash; Measuring proxy-to-upstream keep-alive on real sockets (real measurement):</strong> In <code>chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs</code>, we spin up a real two-hop stack on <code>127.0.0.1</code>: a load client (holding keep-alive connections, just like Cloudflare) &rarr; a Node reverse proxy (<code>:19740</code>) &rarr; a LabFlow upstream API (<code>:19741</code>), running a <strong>closed-model</strong> load of <code>concurrency=16</code>, <code>1,200</code> requests per phase. In <strong>BEFORE</strong>, the proxy disables upstream keep-alive (<code>keepAlive: false</code>, reproducing nginx&#39;s HTTP/1.0 default). In <strong>AFTER</strong>, the proxy enables a persistent pool (<code>keepAlive: true, maxSockets: 32</code>).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs (core excerpt)</span>
<span class="tok-comment">// BEFORE: reproduces nginx default (HTTP/1.0 + Connection: close -&gt; new TCP socket every request)</span>
currentUpstreamAgent = new http.Agent({ keepAlive: false });

<span class="tok-comment">// AFTER: reproduces nginx upstream { keepalive 32; } + proxy_http_version 1.1 + Connection &quot;&quot;</span>
currentUpstreamAgent = new http.Agent({ keepAlive: true, maxSockets: 32, keepAliveMsecs: 30_000 });

<span class="tok-comment">// Crucial companion setting on the Node.js upstream server (prevents random 502 race conditions):</span>
upstreamServer.keepAliveTimeout = 65_000; <span class="tok-comment">// &gt; nginx keepalive_timeout (60s)</span>
upstreamServer.headersTimeout = 66_000;   <span class="tok-comment">// &gt; keepAliveTimeout</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=16, 1200 reqs/phase) | Client -&gt; Proxy(:19740) -&gt; Upstream(:19741)

Phase                                  | p50(ms) | p95(ms) | p99(ms) |     RPS | UpstreamTCP | CPU(ms) | Err
---------------------------------------+---------+---------+---------+---------+-------------+---------+----
BEFORE (Connection: close / no pool)   |    4.41 |    7.86 |    9.19 |  3271.6 |        1200 |   471.1 |   0
AFTER  (HTTP/1.1 keepalive pool=32)    |    1.75 |    2.73 |    3.65 |  8691.5 |          11 |   176.2 |   0

Result: Upstream TCP handshakes dropped 109.1x (1200 -&gt; 11) | p95 improved 2.88x (7.86ms -&gt; 2.73ms) | RPS boosted 2.66x (3271.6 -&gt; 8691.5 req/s) | CPU dropped 2.67x.</div>

<p>Even on <code>127.0.0.1</code> loopback (where network latency is near zero and there is no TLS handshake!), enabling upstream keep-alive slashed upstream TCP handshakes by <strong>109.1&times;</strong> (<code>1,200 &rarr; 11</code>), improved <code>p95</code> by <strong>2.88&times;</strong> (<code>7.86 ms &rarr; 2.73 ms</code>), boosted throughput by <strong>2.66&times;</strong> (<code>3,271.6 &rarr; 8,691.5 req/s</code>), and cut total CPU usage by <strong>2.67&times;</strong> (<code>471.1 ms &rarr; 176.2 ms</code>). If your upstream lived on a separate server over internal TLS, the penalty of missing keep-alive would be even steeper (as measured in <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a>).</p>

<p>Here is the exact nginx configuration snippet required in production &mdash; notice all <strong>three</strong> directives are mandatory together (<em>not executed in this lesson &mdash; nginx is not installed on the authoring machine; the identical keep-alive pool mechanics ran live in Demo 1 above</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/labflow.conf — ALL THREE directives are required for upstream keep-alive</span>
upstream labflow_api {
    server 127.0.0.1:4000;
    keepalive 32;              <span class="tok-comment"># 1. Max idle keep-alive sockets per nginx worker process</span>
    keepalive_requests 1000;   <span class="tok-comment"># Recycle socket after 1,000 reqs (default 1000 in modern nginx)</span>
    keepalive_timeout 60s;     <span class="tok-comment"># Close idle upstream socket after 60s (&lt; Node 65s!)</span>
}

server {
    location /api/ {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;            <span class="tok-comment"># 2. Upgrade from default HTTP/1.0!</span>
        proxy_set_header Connection &quot;&quot;;    <span class="tok-comment"># 3. Strip &quot;Connection: close&quot;!</span>
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Enabling upstream keep-alive in nginx while leaving Node.js at its default <code>keepAliveTimeout = 5000</code> ms (5 seconds), causing mysterious sporadic <code>502 Bad Gateway</code> errors.</strong> Node.js&#39;s default <code>server.keepAliveTimeout</code> is <code>5 seconds</code>, whereas nginx&#39;s upstream <code>keepalive_timeout</code> defaults to <code>60 seconds</code>. Suppose an idle socket sits for 4.999 seconds: at the exact millisecond nginx starts writing a new request onto that socket, Node.js hits 5.000 seconds and sends a TCP <code>FIN</code>/<code>RST</code> to close it. Nginx logs <code>upstream prematurely closed connection while reading response header</code> and returns <code>502 Bad Gateway</code> to a perfectly healthy user! <strong>Fix:</strong> Always set the upstream app&#39;s keep-alive timeout <em>strictly higher</em> than the proxy&#39;s idle timeout (e.g., nginx <code>keepalive_timeout 60s;</code> and Node.js <code>server.keepAliveTimeout = 65_000; server.headersTimeout = 66_000;</code>).</p></div>

<h3>3. Compression (<code>gzip</code> and <code>brotli</code>) and the CPU price tag (Demo 2)</h3>

<p>Sending a 56 KB JSON API response raw over Vietnam 4G mobile eats tens of milliseconds of wire transfer time and inflates egress bills. Compressing text responses (HTML, CSS, JS, JSON, SVG) shrinks them by 70&ndash;98% &mdash; as you saw in <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>. Under load testing, however, compression is a <strong>direct CPU-versus-bandwidth trade</strong>: turn the dial too high on <em>dynamic</em> responses and you turn a fast VPS into a space heater that can barely serve 6 requests per second!</p>

<p><strong>Demo 2 &mdash; Measuring <code>none</code>, <code>gzip</code> (1 &amp; 6), <code>brotli</code> (q=4 &amp; q=11), pre-compressed static, and the image trap (real measurement):</strong> In <code>chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs</code> (port <code>127.0.0.1:19742</code>, closed model <code>concurrency=6</code>, <code>800</code> requests per fast mode), the HTTP server runs in its own forked child process so <code>SrvCPU/req</code> measures <strong>server CPU alone</strong> (isolated from the load client). It serves a real <strong>57,487-byte (56.1 KB)</strong> LabFlow catalog JSON payload across 6 compression strategies using Node&#39;s built-in <code>node:zlib</code>, plus an incompressible 57,487-byte binary payload (simulating a JPEG/WebP image). Because <code>127.0.0.1</code> hides real mobile transfer time, the script also computes an explicit back-of-the-envelope total latency estimate on a <strong>10 Mbps (1.25 MB/s) 4G link</strong>: <code>p95_server + (wireBytes / 1.25 MB/s)</code>.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs (core excerpt)</span>
<span class="tok-comment">// Pre-compressed ONCE at build/startup (built-in nginx gzip_static on; or brotli_static on; via ngx_brotli)</span>
const preBrotli11 = zlib.brotliCompressSync(jsonBuf, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
});

<span class="tok-comment">// Inside HTTP handler (per-request dynamic modes vs static pre-compressed):</span>
<span class="tok-comment">// /gzip-1    -&gt; zlib.gzipSync(jsonBuf, { level: 1 })</span>
<span class="tok-comment">// /gzip-6    -&gt; zlib.gzipSync(jsonBuf, { level: 6 })</span>
<span class="tok-comment">// /br-4      -&gt; zlib.brotliCompressSync(jsonBuf, { params: { [BROTLI_PARAM_QUALITY]: 4 } })</span>
<span class="tok-comment">// /br-11     -&gt; zlib.brotliCompressSync(jsonBuf, { params: { [BROTLI_PARAM_QUALITY]: 11 } }) // TRAP!</span>
<span class="tok-comment">// /pre-br-11 -&gt; res.end(preBrotli11)  // zero compression CPU per request!</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Payload: LabFlow JSON catalog = 57487 bytes (56.1 KB) | CLOSED MODEL (concurrency=6, server CPU isolated)

Mode                          | Wire(B) |  Size% | p50(ms) | p95(ms) |     RPS | SrvCPU/req | Est 4G(10Mbps)
------------------------------+---------+--------+---------+---------+---------+------------+---------------
1. None (raw JSON)            |   57487 | 100.0% |    0.33 |    0.90 | 13847.1 |     0.07ms |         44.8ms
2. Dynamic gzip level 1       |    2181 |   3.8% |    0.43 |    1.17 | 10511.9 |     0.12ms |          2.8ms
3. Dynamic gzip level 6       |    1268 |   2.2% |    0.88 |    1.85 |  5602.1 |     0.19ms |          2.8ms
4. Dynamic brotli q=4         |     861 |   1.5% |    0.62 |    1.48 |  7269.3 |     0.16ms |          2.1ms
5. Dynamic brotli q=11 (TRAP) |     730 |   1.3% |  749.91 | 1580.99 |     6.5 |   142.82ms |       1581.5ms
6. Pre-compressed br q=11     |     730 |   1.3% |    0.21 |    0.59 | 19886.0 |     0.03ms |          1.1ms

Incompressible binary trap (57487B JPEG/WebP-like bytes + gzip level 6): 57487B -&gt; 57525B (100.07% = BIGGER + wasted CPU!)
Result: Dynamic brotli q=11 cut RPS 1116.5x vs br q=4 (7269.3 -&gt; 6.5 req/s) for only 131B saved; pre-compressed br q=11 hit 19886.0 req/s at 730B.</div>

<p>Read every row of that table &mdash; five crucial lessons jump right off the screen:</p>
<ol>
  <li><strong>Raw JSON looks great on <code>127.0.0.1</code> (<code>p95 = 0.90 ms</code>) but loses badly on real mobile networks:</strong> pushing <code>57,487 B</code> over a 10 Mbps 4G link adds ~<code>43.9 ms</code> of wire time (total ~<code>44.8 ms</code>).</li>
  <li><strong>Dynamic <code>gzip level 1&ndash;5</code> or <code>brotli q=4</code> is the production sweet spot for JSON APIs:</strong> <code>brotli q=4</code> shrank 57.5 KB down to <strong>861 bytes</strong> (<code>1.5%</code> of original!) and dropped estimated 4G total time from <code>44.8 ms</code> down to <strong><code>2.1 ms</code></strong>. Dynamic compression <em>always</em> adds server CPU cost compared to serving raw bytes &mdash; here <code>SrvCPU/req</code> rose from <code>0.07 ms</code> to <code>0.16 ms</code> (<code>p50</code> <code>0.33 &rarr; 0.62 ms</code>, loopback RPS dropped ~47.5% from <code>13,847.1</code> to <code>7,269.3 req/s</code>) &mdash; yet that tiny server CPU price is negligible next to <code>br q=11</code> (<code>142.82 ms</code>) and wins overwhelmingly once real 4G wire time is included.</li>
  <li><strong>Dynamic <code>brotli q=11</code> is a catastrophic self-DDoS:</strong> trying to squeeze out just <strong>131 extra bytes</strong> (<code>861 B &rarr; 730 B</code>) burned <code>142.82 ms</code> of server CPU per request, exploded <code>p95</code> from <code>1.48 ms</code> to <strong><code>1,580.99 ms</code></strong>, and crushed throughput by <strong>1,116.5&times;</strong> (<code>7,269.3 &rarr; 6.5 req/s</code>)!</li>
  <li><strong>Pre-compressed static assets get the best of both worlds:</strong> compressing JS/CSS bundles ONCE at build time (row 6: <code>730 B</code>, <code>p95 = 0.59 ms</code>, <strong><code>19,886.0 req/s</code></strong>, <code>0.03 ms</code> <code>SrvCPU/req</code>) beats even raw uncompressed serving because there is zero compression CPU per request and the kernel only copies 730 bytes instead of 57 KB!</li>
  <li><strong>Never compress already-compressed formats (JPEG, WebP, PNG, MP4, WOFF2, PDF):</strong> running <code>gzip level 6</code> on <code>57,487 B</code> of high-entropy image bytes produced <strong><code>57,525 B</code> (<code>100.07%</code> &mdash; larger than the original!)</strong> while wasting CPU for nothing.</li>
</ol>

<p>Practical rule for a Cloudflare &rarr; nginx &rarr; Express stack like <code>cuongthai.com</code>: <strong>compress at ONE layer, not two!</strong> If Cloudflare sits in front of your VPS, let Cloudflare compress public responses at the edge (using Brotli/gzip to browsers) and keep nginx&#39;s dynamic compression modest (<code>gzip_comp_level 4</code> or <code>5</code>, <code>gzip_min_length 1024</code>, text MIME types only, and <code>gzip_static on;</code> for build assets). <strong>Important module note:</strong> <code>gzip_static on;</code> ships built into standard nginx packages, whereas <code>brotli_static on;</code> (and dynamic <code>brotli on;</code>) is <em>not</em> included in stock nginx &mdash; pasting it into a default install throws <code>unknown directive &quot;brotli_static&quot;</code>. To use Brotli directly inside nginx you must install or compile the third-party <code>ngx_brotli</code> module; otherwise let Cloudflare serve Brotli at the edge. Also, do <em>not</em> add Express <code>compression()</code> middleware on top of nginx &mdash; compressing inside single-threaded Node.js blocks the event loop (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a>) when nginx or Cloudflare can do it in native C/Rust workers.</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/compression.conf (illustrative — not executed on macOS authoring host)</span>
gzip on;
gzip_vary on;               <span class="tok-comment"># Tell caches (Cloudflare/browser) response varies by Accept-Encoding</span>
gzip_comp_level 5;          <span class="tok-comment"># Sweet spot (4–6); NEVER 9 for dynamic APIs</span>
gzip_min_length 1024;       <span class="tok-comment"># Skip tiny &lt;1 KB payloads (headers + CPU outweigh savings)</span>
gzip_proxied any;           <span class="tok-comment"># Compress even when request arrived via Cloudflare (Via header)</span>
gzip_types application/json text/plain text/css application/javascript image/svg+xml;
<span class="tok-comment"># Notice: NO image/jpeg, image/png, image/webp, video/mp4!</span>
gzip_static on;             <span class="tok-comment"># Built into standard nginx: serves pre-built .gz files at zero CPU</span>
<span class="tok-comment"># Note: brotli_static on; is NOT built into stock nginx — requires installing/compiling ngx_brotli</span>
<span class="tok-comment"># (without ngx_brotli, nginx fails with unknown directive &quot;brotli_static&quot;); or offload Brotli to Cloudflare.</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Double-compressing or turning on Express <code>compression()</code> middleware behind nginx + Cloudflare, plus forgetting <code>gzip_vary on;</code>.</strong> If you turn on <code>compression()</code> inside Node.js while nginx and Cloudflare are already in front, Node&#39;s single-threaded event loop burns CPU compressing JSON instead of serving queries. Worse, if a proxy strips <code>Vary: Accept-Encoding</code>, a shared cache can store a Brotli-compressed body and serve unreadable binary garbage to an older client that only accepts gzip or plain text.</p></div>

<h3>4. HTTP/2 multiplexing vs HTTP/1.1 connection limits &mdash; and where HTTP/2 helps vs hurts (Demo 3)</h3>

<p>In <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4</a> you learned how HTTP/2 replaces plain-text sequential HTTP/1.1 requests with binary frames, <strong>multiplexing</strong> (many concurrent streams sharing one TCP connection), and <strong>HPACK</strong> header compression. Let us measure the exact performance impact on a realistic dashboard page load.</p>

<p>Why does HTTP/1.1 struggle on modern web pages? Browsers cap HTTP/1.1 to <strong>6 concurrent TCP connections per origin</strong> (e.g., <code>cuongthai.com</code>). When a Next.js page needs <strong>24 parallel assets and API widgets</strong> (JS chunks, CSS, icons, initial API calls), only 6 can travel at once &mdash; the remaining 18 sit in the browser&#39;s queue waiting for earlier responses to finish (HTTP/1.1 <strong>application-layer Head-of-Line blocking</strong>). Under HTTP/2, all 24 streams fly in parallel on <strong>a single TCP connection</strong> (paying only 1 TCP + 1 TLS handshake!).</p>

<p><strong>Demo 3 &mdash; HTTP/1.1 (6-socket browser cap) vs HTTP/2 multiplexing (real measurement):</strong> In <code>chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs</code>, we run both a real <code>node:http</code> HTTP/1.1 server (<code>:19743</code>) and a real <code>node:http2</code> HTTP/2 server (<code>:19744</code>, cleartext <code>h2c</code> on <code>127.0.0.1</code>). Here <code>h2c</code> stands for <strong>HTTP/2 cleartext</strong> (unencrypted HTTP/2 over plain TCP), used strictly so this local demo runs on <code>127.0.0.1</code> without generating TLS certificates; real web browsers (Chrome, Firefox, Safari) do <strong>not</strong> support <code>h2c</code> and require HTTPS/TLS (<code>h2</code>, negotiated via TLS ALPN) at Cloudflare or nginx to use HTTP/2. One dashboard load requests <code>24</code> parallel resources, each with <code>25 ms</code> simulated WAN RTT + backend time (comparable to Vietnam &rarr; Singapore VPS latency).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs (core excerpt)</span>
<span class="tok-comment">// BEFORE: HTTP/1.1 browser cap = 6 sockets/origin -&gt; 24 assets queue into 4 waves</span>
const h1Agent = new http.Agent({ keepAlive: true, maxSockets: 6 });
const h1Durations = await Promise.all(
  Array.from({ length: 24 }, (_, i) =&gt; fetchH1(h1Agent, i + 1))
);

<span class="tok-comment">// AFTER: HTTP/2 single TCP connection -&gt; all 24 streams fly concurrently in 1 wave</span>
const h2Client = http2.connect(&#96;http://127.0.0.1:&#36;{H2_PORT}&#96;);
const h2Durations = await Promise.all(
  Array.from({ length: 24 }, (_, i) =&gt; fetchH2(h2Client, i + 1))
);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Workload: 1 dashboard page loading 24 parallel assets (25ms simulated RTT/resource)

Protocol                           | TCP Conns | Total Load(ms) | Slowest Asset(ms) | Waves
-----------------------------------+-----------+----------------+-------------------+------
BEFORE: HTTP/1.1 (cap=6 sockets)   |         6 |          117.8 |             115.0 | ~4
AFTER : HTTP/2 (multiplexed h2c)   |         1 |           38.9 |              38.4 |  1

Result: HTTP/2 loaded all 24 resources 3.03x faster (117.8ms -&gt; 38.9ms) using 1 TCP connection instead of 6.</div>

<p>Look at that difference: HTTP/1.1 forced <code>24</code> parallel assets into <strong>~4 sequential waves</strong> across <strong>6 TCP connections</strong> (<code>117.8 ms</code> total), whereas HTTP/2 delivered all 24 resources in <strong>1 wave</strong> over <strong>1 single TCP connection</strong> &mdash; <strong>3.03&times; faster</strong> (<code>38.9 ms</code>)! On a real mobile connection with 150 ms TLS handshake cost, saving 5 extra handshakes makes the gap even larger.</p>

<p>Now here are the <strong>two engineering nuances</strong> that separate someone who memorised &ldquo;HTTP/2 is faster&rdquo; from a real performance engineer:</p>
<ul>
  <li><strong>TCP-level Head-of-Line blocking still exists in HTTP/2:</strong> Because all 24 HTTP/2 streams share <em>one</em> TCP connection, if <strong>1 single TCP packet is lost</strong> on a flaky 4G subway connection, the OS TCP stack pauses delivery of <em>every</em> stream on that connection until that single packet is retransmitted! That is why <strong>HTTP/3 over QUIC (UDP)</strong> exists (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-3-http3">Networking 7.3</a>) &mdash; Cloudflare lets you enable HTTP/2 and HTTP/3 to browsers with a toggle.</li>
  <li><strong>Use HTTP/2 on the public edge (Browser &harr; Cloudflare/nginx), and keep pooled HTTP/1.1 on internal HTTP hops:</strong> First, be precise about nginx itself: standard nginx&#39;s <code>proxy_pass</code> only supports <code>proxy_http_version 1.0</code> and <code>1.1</code> to HTTP upstreams (setting <code>2.0</code> is a configuration error; upstream HTTP/2 in nginx is only for <code>grpc_pass</code>, or requires another proxy such as Envoy or AWS ALB). Therefore, between nginx and Express/Spring Boot you always keep <code>proxy_http_version 1.1</code> + <code>upstream keepalive</code> (Demo 1). Second, even architecturally when using a proxy or protocol that <em>does</em> support upstream HTTP/2 (like Envoy or gRPC), forcing internal hops to HTTP/2 is usually unnecessary or tricky: server-to-server pools do not hit the browser 6-socket cap, and multiplexing everything over one long-lived HTTP/2 TCP connection causes <strong>connection pinning</strong> &mdash; sticking traffic unevenly onto old backend replicas even after autoscaling unless L7 HTTP/2-aware load balancing is configured!</li>
</ul>

<table>
<thead>
<tr><th>Network Hop</th><th>Recommended Protocol</th><th>Why</th></tr>
</thead>
<tbody>
<tr><td><strong>Browser &harr; Cloudflare / nginx</strong></td><td><strong>HTTP/2 + HTTP/3 (QUIC)</strong></td><td>Eliminates browser 6-socket cap, cuts TLS handshakes to 1, compresses repetitive cookies/headers (HPACK/QPACK), and HTTP/3 survives mobile packet loss.</td></tr>
<tr><td><strong>Cloudflare &harr; Origin nginx</strong></td><td><strong>HTTP/2 or pooled HTTP/1.1</strong></td><td>Long-distance WAN hop benefits from TLS session reuse + persistent edge-to-origin pooling (Cloudflare Origin HTTP/2).</td></tr>
<tr><td><strong>nginx &harr; Local Express / Spring Boot</strong></td><td><strong>HTTP/1.1 + <code>upstream keepalive</code></strong></td><td>Standard nginx <code>proxy_pass</code> only supports HTTP/1.0/1.1 to HTTP upstreams; zero WAN RTT, no browser 6-socket cap, and avoids the <code>connection pinning</code> issue seen with upstream HTTP/2/gRPC during autoscaling.</td></tr>
</tbody>
</table>

<h3>5. Timeout chains: Cloudflare &rarr; nginx &rarr; app &rarr; database (Demo 4)</h3>

<p>Timeouts are not error handling afterthoughts &mdash; under load, <strong>timeouts are your primary circuit breaker against cascading collapse</strong>. In <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a> you saw what <code>502</code>, <code>504</code>, and <code>524</code> mean. Now look at what happens when the timeout clocks across Cloudflare, nginx, your app, and PostgreSQL are set in the <strong>wrong order</strong>.</p>

<p><strong>The Golden Rule of Timeout Nesting:</strong> Every outer layer MUST wait <em>strictly longer</em> than the layer right behind it &mdash; so the innermost layer (the one actually doing the work!) cancels first, frees its DB connection/CPU cleanly, and sends an explicit error back up the chain:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Outer (Cloudflare)</span><span class="lz-t">125s hard cap (524)</span><span class="lz-d">Cloudflare Free/Pro cuts off waiting for an origin HTTP response after 125 seconds by default (<code>cuongthai.com</code> has seen cuts at roughly 100&ndash;125s) and serves error <code>524</code>. Only Enterprise plans can raise it.</span></div>
<div class="lz-step"><span class="lz-k">Proxy (nginx)</span><span class="lz-t"><code>proxy_read_timeout 60s</code></span><span class="lz-d">Must be <strong>shorter</strong> than Cloudflare&#39;s 125s (<code>proxy_connect_timeout 3&ndash;5s</code>, <code>proxy_send_timeout 30s</code>, <code>proxy_read_timeout 60s</code>) so nginx fails cleanly with <code>504</code> before Cloudflare hangs up.</span></div>
<div class="lz-step"><span class="lz-k">App (Express/Spring)</span><span class="lz-t">Request budget 25&ndash;30s</span><span class="lz-d">Must be <strong>shorter</strong> than nginx&#39;s 60s, propagating an <code>AbortController</code> signal so slow work stops instead of turning into a zombie task.</span></div>
<div class="lz-step"><span class="lz-k">Inner (PostgreSQL/API)</span><span class="lz-t"><code>statement_timeout 10&ndash;15s</code></span><span class="lz-d">Must be <strong>shorter</strong> than the app&#39;s budget. Cancels runaway SQL inside PostgreSQL immediately so it does not pin locks or exhaust the connection pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).</span></div>
</div>

<p><strong>Demo 4 &mdash; Inverted timeouts causing <code>524</code> and 100% zombie work vs properly nested timeouts (real measurement):</strong> In <code>chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs</code>, we wire a real 3-hop chain on <code>127.0.0.1</code>: Edge (<code>:19746</code>, Cloudflare-style <code>524</code>) &rarr; Proxy (<code>:19747</code>, nginx-style <code>504</code>) &rarr; App (<code>:19748</code>, slow report endpoint taking <code>650 ms</code>). All clocks are scaled down ~250&times; from production (the simulated edge limit is 100s &rarr; 400ms, a little stricter than Cloudflare&#39;s real 125s default) so the test finishes in 3 seconds, firing <code>16</code> concurrent slow requests:</p>
<ul>
  <li><strong>BEFORE (Inverted chain &mdash; the common bug):</strong> Edge times out at <code>350 ms</code> (returning <code>524</code>), but Proxy waits <code>900 ms</code> and App has <em>no</em> internal budget. Even after Edge already gave up and showed <code>524</code> to all 16 users, Proxy keeps holding the connection open and App happily burns full CPU/DB time to finish all <strong>16 zombie tasks</strong> whose responses are dropped on the floor!</li>
  <li><strong>AFTER (Nested chain + <code>AbortController</code>):</strong> Edge <code>600 ms</code> &gt; Proxy <code>450 ms</code> &gt; App budget <code>250 ms</code>. At <code>250 ms</code>, the app aborts its own slow operation cleanly and replies with a structured JSON <code>504</code>.</li>
</ul>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs (core excerpt)</span>
<span class="tok-comment">// AFTER: App enforces its own strict timeout budget &lt; nginx proxy_read_timeout &lt; Cloudflare 125s</span>
const ac = new AbortController();
const budgetTimer = setTimeout(() =&gt; ac.abort(), cfg.appBudgetMs);
const workTimer = setTimeout(() =&gt; {
  clearTimeout(budgetTimer);
  stats.appCompletedFullWork++;
  if (!res.headersSent) {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;report&quot;:&quot;done&quot;}&#39;);
  }
}, SLOW_WORK_MS);

ac.signal.addEventListener(&#39;abort&#39;, () =&gt; {
  clearTimeout(workTimer); <span class="tok-comment">// Stop downstream DB/LLM work immediately — zero zombies!</span>
  stats.appCancelledCleanly++;
  if (!res.headersSent) {
    res.writeHead(504, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;error&quot;:&quot;app_budget_exceeded&quot;,&quot;hint&quot;:&quot;use async job or streaming&quot;}&#39;);
  }
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Chain: Edge(:19746) -&gt; Proxy(:19747) -&gt; App(:19748) | 16 concurrent slow requests (650ms work)
Timeouts scaled down ~250x from production (e.g., Cloudflare ~100s, nginx 60s, App 30s) so demo finishes in 3s.

Phase                                      | HTTP Codes | ClientWait | AppStarted | Cancelled | ZombieDone
-------------------------------------------+------------+------------+------------+-----------+-----------
BEFORE (Edge 350 &lt; Proxy 900, no App cap)  |     524x16 |      362ms |         16 |         0 |         16
AFTER  (Edge 600 &gt; Proxy 450 &gt; App 250)    |     504x16 |      259ms |         16 |        16 |          0

Result: Properly nested timeouts eliminated Cloudflare-style 524s (16 -&gt; 0), stopped 16 zombie background runs (16 -&gt; 0), and returned a clean JSON 504 in 259ms instead of 362ms.</div>

<p>Look at the <code>ZombieDone</code> column: in <strong>BEFORE</strong>, all <strong>16/16</strong> requests completed full heavy work <em>after</em> the user had already received a <code>524</code> error! In real production, users hit F5 (refresh) after a 524, or mobile SDKs auto-retry &mdash; spawning 16 more zombie jobs on top of the 16 still running, turning a brief hiccup into a full <strong>retry storm</strong> that knocks out even fast <code>/api/health</code> routes. In <strong>AFTER</strong>, nesting <code>Edge &gt; Proxy &gt; App</code> dropped 524s to <strong>0</strong>, eliminated all <strong>16 zombie runs</strong>, and returned a clean JSON <code>504</code> in <code>259 ms</code>.</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/timeouts.conf (illustrative — nested cleanly below Cloudflare&#39;s 125s cap)</span>
<span class="tok-comment"># Standard JSON APIs: fail fast so slow queries cannot pile up workers</span>
location /api/ {
    proxy_pass http://labflow_api;
    proxy_connect_timeout 5s;   <span class="tok-comment"># Max time to open TCP connection to upstream container</span>
    proxy_send_timeout    15s;  <span class="tok-comment"># Max gap between two writes of the request to upstream</span>
    proxy_read_timeout    60s;  <span class="tok-comment"># Max gap between two reads of response from upstream (&lt; CF 125s!)</span>
}

<span class="tok-comment"># Streaming AI / SSE routes: disable buffering so bytes flow before Cloudflare&#39;s idle clock expires</span>
location /api/ai/stream {
    proxy_pass http://labflow_api;
    proxy_http_version 1.1;
    proxy_set_header Connection &quot;&quot;;
    proxy_buffering off;        <span class="tok-comment"># Do NOT hold chunks in nginx RAM until stream finishes!</span>
    proxy_read_timeout 90s;     <span class="tok-comment"># Resets on every streamed chunk/heartbeat sent by the app</span>
}</code></pre>

<div class="note-ct"><strong>Real production lesson &mdash; <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose on a 6 GB VPS), Cloudflare cuts any HTTP request that waits silently past <strong>~100&ndash;125 seconds</strong> with error <strong><code>524</code></strong>. That is why long-running AI tasks on <code>cuongthai.com</code> <em>cannot</em> stay inside a single blocking HTTP request: either they stream tokens immediately (with <code>proxy_buffering off;</code> so Cloudflare sees live bytes arriving and resets its idle timer) or they enqueue a background job and let the client poll/subscribe for status. Also note that <code>proxy_read_timeout</code> in nginx measures the <em>gap between two consecutive read operations</em>, not total wall time &mdash; so a streaming route that sends a heartbeat comment every 10 seconds stays alive safely without raising global API timeouts!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Raising <code>proxy_read_timeout</code> to <code>300s</code> (5 minutes) on every API route &ldquo;to stop seeing 504 errors.&rdquo;</strong> First, if Cloudflare is in front, Cloudflare still kills the connection at 125s with <code>524</code> anyway, so raising nginx to <code>300s</code> only guarantees 175 extra seconds of zombie work! Second, even without Cloudflare, holding sockets and DB connections open for 5 minutes lets a handful of slow requests exhaust your entire nginx worker/connection budget and PostgreSQL pool. Keep normal API timeouts tight (<code>15&ndash;60s</code>), and move genuinely slow work (PDF export, AI generation, bulk reports) to streaming or background queues (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</p></div>

<h3>6. &ldquo;What if&hellip;?&rdquo;, real incidents and the attacker&#39;s angle</h3>

<h4>Three real &ldquo;What if&hellip;?&rdquo; scenarios</h4>
<ol>
  <li><strong>What if you turn on nginx upstream keep-alive, and your load test suddenly shows 0.2% random <code>502 Bad Gateway</code> errors during quiet-to-busy transitions?</strong> Check the keep-alive timeout mismatch immediately! Node.js defaults to <code>5s</code> while nginx defaults to <code>60s</code>. Raise Node.js <code>server.keepAliveTimeout = 65_000</code> and <code>server.headersTimeout = 66_000</code> (or in Spring Boot/Tomcat, configure <code>server.tomcat.keep-alive-timeout</code> above nginx&#39;s upstream <code>keepalive_timeout</code>) and re-run your load test.</li>
  <li><strong>What if you test compression on <code>localhost</code> / staging LAN and your team concludes &ldquo;turning off gzip made RPS higher, so let&#39;s disable compression in production&rdquo;?</strong> You fell for the loopback illusion (Demo 2 row 1 vs row 4)! On 127.0.0.1, bandwidth is virtually infinite, so raw JSON burns slightly less CPU than dynamic gzip level 6. Over Vietnam 4G/Wi-Fi, shipping 56 KB uncompressed instead of 861 B adds ~43 ms per call and hurts Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a>). Always evaluate wire bytes + real mobile bandwidth alongside server RPS.</li>
  <li><strong>What if nginx returns <code>200 OK</code> in access logs while users on Cloudflare see <code>524</code>, or an SSE AI chat waits 40 seconds and then dumps the entire answer in one millisecond?</strong> Two classic proxy issues: (a) <code>200</code> in nginx logs with <code>524</code> at Cloudflare means your app finished <em>after</em> Cloudflare timed out (zombie work, Demo 4); (b) an SSE stream dumping all text at once means nginx still has <code>proxy_buffering on;</code> (the default) or an upstream gateway buffered the stream &mdash; set <code>proxy_buffering off;</code> and <code>X-Accel-Buffering: no</code> on streaming routes.</li>
</ol>

<h4>Real public incidents &amp; lessons learned</h4>
<ul>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official postmortem</a>): A ClickHouse permission change caused Bot Management&#39;s generated feature file to duplicate rows, exceeding a pre-allocated 200-feature limit in Cloudflare&#39;s core Rust proxy (FL2) and causing widespread <code>5xx</code> errors from 11:20 UTC. <em>Lesson:</em> Edge proxies sit on the critical path of every single request &mdash; any misconfiguration or unhandled limit at the proxy layer amplifies instantly across the entire fleet, so proxy changes need staged rollouts and strict validation just like app code.</li>
  <li><strong>AWS us-east-1 (07/12/2021)</strong> (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">official AWS summary</a>): An automated scaling event triggered abnormal client behavior across internal networks, saturating network devices bridging two networks. <em>Lesson:</em> Network congestion and unthrottled client retries compound nonlinearly &mdash; well-tuned keep-alive pools, strict timeouts, and backoff prevent clients from turning network pressure into total outage.</li>
  <li><strong>cuongthai.com (18/08/2026 &amp; ongoing operations):</strong> Beyond the <code>524</code> cap (~100&ndash;125s) that forced AI tasks onto streaming/background paths, a bad Dockerfile build (Alpine/musl with a glibc Prisma engine) caused the backend container to crash-loop behind nginx, producing ~7 minutes of <code>502 Bad Gateway</code> even though the build passed. <em>Lesson:</em> Always pair proxy health checks and post-deploy smoke tests with clean timeout/gateway monitoring so you distinguish a dead upstream (<code>502</code>) from a slow upstream (<code>504</code>/<code>524</code>) in seconds.</li>
</ul>

<h4>The attacker&#39;s angle &amp; how to defend your proxy</h4>
<ul>
  <li><strong>Slowloris &amp; Slow Read attacks:</strong> An attacker opens thousands of HTTP connections to nginx and sends 1 header byte every 15 seconds (never finishing the request) or reads responses 1 byte at a time &mdash; trying to tie up every worker connection without needing big bandwidth. <em>Defense:</em> Keep nginx&#39;s <code>client_header_timeout</code> (e.g., <code>10s</code>), <code>client_body_timeout</code> (<code>15s</code>), <code>send_timeout</code> (<code>15s</code>), and <code>limit_conn</code> tight, and put Cloudflare in front to absorb slow connections at the edge.</li>
  <li><strong>HTTP/2 stream abuse &amp; rapid resets:</strong> Because HTTP/2 multiplexes many streams on one TCP socket, an attacker can open and immediately cancel thousands of streams per second on a single connection to overload proxy/origin CPU. <em>Defense:</em> Keep nginx and Node.js patched (modern nginx caps <code>http2_max_concurrent_streams</code> and rate-limits resets) and keep Cloudflare proxy enabled. You will study edge-to-origin DDoS mitigation in depth in <a href="/courses/ddos-protection">DDoS Protection</a>.</li>
  <li><strong>Compression bombs &amp; BREACH side-channels:</strong> Accepting unbounded compressed request uploads lets a tiny 10 MB gzip bomb expand to gigabytes in RAM; meanwhile, dynamically compressing HTTPS pages that mix secret CSRF tokens with attacker-controlled query text can leak secrets byte by byte (BREACH). <em>Defense:</em> Never blindly decompress unbounded user uploads (set <code>client_max_body_size</code> and decompressed byte caps), and avoid reflecting raw attacker input alongside static secrets inside compressed HTML.</li>
</ul>

<h3>How companies do this in production</h3>

<p>In mature backend and SRE teams, proxy tuning is treated as version-controlled, load-tested infrastructure &mdash; never live trial-and-error edits on a production VPS:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Version-control every nginx &amp; Cloudflare setting</div><div class="lz-nsub">Keep nginx configs in Git, validate syntax with <code>nginx -t</code> in CI, and document the exact timeout ladder (Edge &gt; Proxy &gt; App &gt; DB) in a shared architecture table.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Log upstream timings separately from total time</div><div class="lz-nsub">Add <code>$request_time</code>, <code>$upstream_connect_time</code>, <code>$upstream_header_time</code>, and <code>$upstream_response_time</code> to nginx JSON logs so dashboards instantly separate slow client networks from slow backends or missing keep-alive.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Change ONE knob per load test on staging</div><div class="lz-nsub">Follow the golden rule: turn on upstream keep-alive, measure <code>p95</code>/<code>RPS</code>/<code>TIME_WAIT</code>; then tune compression level, measure CPU &amp; wire bytes; then inject a slow route to verify timeout codes (<code>504</code> vs <code>524</code>) and zero zombie completions.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Guard against regressions &amp; peak-day surprises</div><div class="lz-nsub">Add smoke checks in CI verifying <code>Content-Encoding</code>, <code>Vary: Accept-Encoding</code>, HTTP/2 negotiation, and timeout behavior &mdash; and prepare full peak-day playbooks (which you will study in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> and <a href="/courses/incident-response">Incident Response</a>).</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] In nginx, I added <code>keepalive 32;</code> inside my <code>upstream</code> block, yet <code>ss -tan</code> still shows thousands of <code>TIME_WAIT</code> sockets to my Node.js backend. Why?</strong>
    <ul>
      <li><em>Short model answer:</em> Defining <code>keepalive 32;</code> alone is not enough because nginx defaults to <code>proxy_http_version 1.0</code> and forwards <code>Connection: close</code> to upstreams. You MUST also add <code>proxy_http_version 1.1;</code> and <code>proxy_set_header Connection &quot;&quot;;</code> in the <code>location</code> block so sockets stay open and return to the pool.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why do thousands of <code>TIME_WAIT</code> sockets hurt under high RPS? (They consume ephemeral ports &mdash; ~28,000 by default on Linux &mdash; and burn CPU on 3-way TCP handshakes on every request; once ports run out, nginx fails with <code>502</code>.)</li>
      <li><em>Common mistake:</em> Thinking <code>keepalive_timeout</code> in the <code>http</code> block enables upstream keep-alive (that directive only controls <em>client &rarr; nginx</em> connections, not <em>nginx &rarr; upstream</em>).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 years] Why did enabling upstream keep-alive between nginx and Express suddenly cause sporadic <code>502 Bad Gateway</code> errors, and how do you fix it?</strong>
    <ul>
      <li><em>Short model answer:</em> A keep-alive timeout race condition. Node.js&#39;s default <code>server.keepAliveTimeout</code> is <code>5 seconds</code>, while nginx&#39;s upstream <code>keepalive_timeout</code> defaults to <code>60 seconds</code>. When nginx tries to reuse an idle socket at the exact moment Node.js closes it, nginx gets a reset and returns <code>502</code>. Fix: set Node.js <code>server.keepAliveTimeout = 65_000</code> and <code>server.headersTimeout = 66_000</code> (strictly greater than nginx&#39;s <code>60s</code>).</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why must <code>headersTimeout</code> also be greater than <code>keepAliveTimeout</code> in Node.js? (Node.js recommends <code>headersTimeout &gt; keepAliveTimeout</code> to avoid a secondary timeout race right when headers of the next pipelined/reused request arrive.)</li>
      <li><em>Common mistake:</em> Blaming Express crashes or blindly increasing <code>proxy_read_timeout</code>, which does nothing for an idle-socket close race.</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 years] Should we turn on Brotli quality 11 in nginx for our JSON APIs and JPEG uploads to save bandwidth?</strong>
    <ul>
      <li><em>Short model answer:</em> No on both counts. Dynamic Brotli quality 11 burns massive CPU per request (collapsing RPS by hundreds to over a thousand times for tiny byte savings, as measured in Demo 2). Use dynamic <code>gzip</code> level 4&ndash;6 or <code>brotli</code> quality 4 for text/JSON APIs, reserve Brotli quality 11 strictly for <em>pre-compressed static assets</em> at build time &mdash; using built-in <code>gzip_static on;</code> in stock nginx, or <code>brotli_static on;</code> only if you installed/compiled the third-party <code>ngx_brotli</code> module (otherwise let Cloudflare serve Brotli at the edge) &mdash; and never compress already-compressed binary formats like JPEG/WebP/PNG/MP4 (it wastes CPU and can make them slightly larger).</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> If Cloudflare is already in front of nginx, where should compression happen? (Let Cloudflare compress at the edge for end users, or pre-compress static files; avoid double-compressing in Express middleware.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;highest compression level is always better for performance&rdquo; without checking server CPU cost under load.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ years] Our stack is Cloudflare &rarr; nginx &rarr; Node.js &rarr; PostgreSQL. Users see Cloudflare <code>524</code> errors during peak traffic, and CPU stays pegged at 100% for minutes afterward. Diagnose and fix the timeout design.</strong>
    <ul>
      <li><em>Short model answer:</em> The timeout chain is inverted: Cloudflare cuts off around 125s with <code>524</code>, while nginx/Node/PostgreSQL have longer or missing timeouts and keep running abandoned &ldquo;zombie&rdquo; queries. Retrying users pile new requests onto the zombies, causing a retry storm. Fix: enforce strictly nested timeouts (Cloudflare 125s &gt; nginx <code>proxy_read_timeout</code> 60s &gt; Node request budget 25&ndash;30s with <code>AbortController</code> &gt; PostgreSQL <code>statement_timeout</code> 10&ndash;15s), move legitimate &gt;30s tasks to streaming (<code>proxy_buffering off;</code>) or async background jobs, and add client retry budgets with exponential backoff.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why does nginx &harr; internal HTTP backend stay on pooled HTTP/1.1, and why can upstream HTTP/2 (e.g., via Envoy/ALB or gRPC) hurt autoscaling? (First, standard nginx <code>proxy_pass</code> only supports HTTP/1.0 and 1.1 to HTTP upstreams, not HTTP/2. Second, even with proxies/protocols that support upstream HTTP/2, multiplexing many requests over one long-lived TCP connection can pin traffic unevenly onto existing pods/containers when new replicas spin up, unless you use L7 HTTP/2-aware load balancing.)</li>
      <li><em>Common mistake:</em> Suggesting &ldquo;increase nginx <code>proxy_read_timeout</code> to 300s&rdquo; &mdash; which cannot override Cloudflare&#39;s 125s limit and makes zombie work even worse.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run Demo 1 (<code>node chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs</code>). Record <code>UpstreamTCP</code>, <code>p95(ms)</code>, <code>RPS</code>, and <code>CPU(ms)</code> for BEFORE and AFTER. Then edit <code>maxSockets</code> in <code>01-proxy-upstream-keepalive.mjs</code> from <code>32</code> down to <code>4</code> (smaller than <code>CONCURRENCY = 16</code>) and re-run to see how an undersized upstream pool creates queueing!</li>
  <li>Run Demo 2 (<code>node chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs</code>). Compare row 4 (<code>Dynamic brotli q=4</code>), row 5 (<code>Dynamic brotli q=11 (TRAP)</code>), and row 6 (<code>Pre-compressed br q=11</code>). Note how many extra bytes <code>q=11</code> saved versus how many times RPS dropped on your machine.</li>
  <li>Run Demo 3 (<code>node chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs</code>). Change <code>SERVER_RTT_MS</code> from <code>25</code> to <code>60</code> (simulating a farther VPS region) and re-run: verify that the wall-time gap between HTTP/1.1 (4 waves) and HTTP/2 (1 wave) widens dramatically while TCP connections stay <code>6</code> vs <code>1</code>.</li>
  <li>Run Demo 4 (<code>node chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs</code>) and verify BEFORE produces <code>524x16</code> with <code>ZombieDone = 16</code> while AFTER produces <code>504x16</code> with <code>ZombieDone = 0</code>. Then write a 4-line timeout ladder table for your own capstone/LabFlow API (Cloudflare &rarr; nginx &rarr; Express/Spring &rarr; PostgreSQL <code>statement_timeout</code>) plus which routes need <code>proxy_buffering off;</code> or background jobs.</li>
</ol>
<p><strong>Done when:</strong> All 4 scripts exit with code 0 on <code>127.0.0.1</code>, you have measured the pool-starvation effect (<code>maxSockets: 4</code> vs <code>32</code>) in Demo 1, verified the <code>br q=11</code> CPU cliff in Demo 2, observed the <code>SERVER_RTT_MS = 60</code> gap in Demo 3, and confirmed <code>ZombieDone = 0</code> in Demo 4 alongside a written nested timeout table for your project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Upstream keep-alive</span><span class="v">Reusing persistent TCP sockets between a reverse proxy (nginx) and backend servers using HTTP/1.1 + <code>upstream { keepalive N; }</code> + empty <code>Connection</code> header.</span></div>
<div class="kv"><span class="k"><code>TIME_WAIT</code> &amp; ephemeral ports</span><span class="v">Closed TCP sockets linger ~60s in <code>TIME_WAIT</code>; without upstream keep-alive, high RPS exhausts local ephemeral ports and triggers <code>502</code> errors.</span></div>
<div class="kv"><span class="k">Keep-alive timeout race</span><span class="v">Sporadic <code>502 Bad Gateway</code> caused when the backend (e.g., Node.js 5s default) closes an idle socket at the exact instant nginx (60s default) writes a new request to it.</span></div>
<div class="kv"><span class="k">Dynamic vs pre-compressed (<code>gzip_static</code> / <code>brotli_static</code>)</span><span class="v">Compressing per request burns server CPU (keep gzip 4&ndash;6 / brotli q=4); pre-compressing bundles at build time gives maximum shrinkage at near-zero runtime CPU (<code>gzip_static on;</code> is built into stock nginx, while <code>brotli_static on;</code> requires the <code>ngx_brotli</code> module or offloading Brotli to Cloudflare).</span></div>
<div class="kv"><span class="k">HTTP/2 multiplexing</span><span class="v">Sending many concurrent HTTP request/response streams in parallel over a single TCP connection, removing HTTP/1.1&#39;s 6-connection browser bottleneck.</span></div>
<div class="kv"><span class="k">Head-of-Line (HoL) blocking</span><span class="v">HTTP/1.1 blocks queued requests behind slow responses on the same socket; HTTP/2 fixes app-layer HoL but still suffers TCP-layer HoL on packet loss (solved by HTTP/3/QUIC).</span></div>
<div class="kv"><span class="k">Timeout nesting (Edge &gt; Proxy &gt; App &gt; DB)</span><span class="v">Ordering timeout clocks from longest outside to shortest inside so the innermost layer cancels first and prevents zombie work and retry storms.</span></div>
<div class="kv"><span class="k">Zombie work</span><span class="v">Backend CPU/DB queries that keep running to completion after the edge proxy (e.g., Cloudflare <code>524</code>) has already disconnected the user.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>nginx&#39;s default <code>proxy_pass</code> speaks HTTP/1.0 with <code>Connection: close</code>; always configure all three &mdash; <code>upstream { keepalive N; }</code>, <code>proxy_http_version 1.1;</code>, and <code>proxy_set_header Connection &quot;&quot;;</code> &mdash; and set Node.js <code>server.keepAliveTimeout</code> strictly above nginx&#39;s upstream <code>keepalive_timeout</code> (Demo 1 cut TCP handshakes 109.1&times; and boosted RPS 2.66&times;).</li>
  <li>Compression trades server CPU for mobile wire time: use dynamic <code>gzip</code> level 4&ndash;5 or <code>brotli</code> quality 4 for text/JSON, reserve <code>brotli</code> quality 11 strictly for build-time pre-compression (dynamic <code>q=11</code> cut RPS 1,116.5&times; in Demo 2; note <code>gzip_static on;</code> is built into nginx while <code>brotli_static on;</code> requires <code>ngx_brotli</code>), and never compress JPEG/WebP/PNG/MP4.</li>
  <li>HTTP/2 multiplexing lets a browser fetch dozens of resources over 1 TCP connection in 1 wave instead of 6 sockets in 4 waves (3.03&times; faster page load in Demo 3); enable HTTPS/TLS HTTP/2 (<code>h2</code>) + HTTP/3 at the edge (Cloudflare/nginx), while keeping nginx &harr; local containers on pooled HTTP/1.1 (standard nginx <code>proxy_pass</code> only supports HTTP/1.0/1.1 to HTTP upstreams, and internal pools avoid HTTP/2 connection pinning).</li>
  <li>Always nest timeouts strictly from outside in &mdash; <strong>Cloudflare (125s) &gt; nginx <code>proxy_read_timeout</code> (60s) &gt; App budget (25&ndash;30s + <code>AbortController</code>) &gt; DB <code>statement_timeout</code> (10&ndash;15s)</strong> &mdash; to eliminate <code>524</code> surprises and zombie work (Demo 4: 16 &rarr; 0 zombies).</li>
  <li>Never raise global API timeouts to 300s to hide slow endpoints; move legitimate long tasks (AI generation, big exports) to streaming with <code>proxy_buffering off;</code> or background jobs.</li>
  <li>Next, put everything from Chapter 10 together in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Lab 10 (Lesson 10.5)</a> before moving up to browser-side Core Web Vitals in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chapter 11 (Lesson 11.1)</a>.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Keep-Alive, Compression, HTTP/2 &amp; Headers)</span><span class="lc-sub">Official reference for Connection management, Content-Encoding, Vary, and HTTP/1.1 vs HTTP/2 semantics.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs &mdash; Troubleshooting Error 524 (A Timeout Occurred)</span><span class="lc-sub">Official explanation of Cloudflare&#39;s 125-second origin response timeout and why long tasks must stream or run asynchronously.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API &mdash; http, http2, zlib &amp; AbortController</span><span class="lc-sub">Reference for server.keepAliveTimeout, server.headersTimeout, http.Agent pooling, node:http2, and Brotli/gzip compression options.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">How latency, errors, and saturation signals reveal proxy bottlenecks and cascading timeout failures.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real-world incident showing how edge proxy limits and changes impact every downstream request at scale.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 &middot; Bài 10.4 &middot; Máy chủ, container và đường mạng</span>
<h2>Code và SQL đã nhanh, nhưng người dùng vẫn thấy lag và bão lỗi 502/524: tối ưu keep-alive, nén, HTTP/2 và chuỗi timeout dưới tải</h2>
<p class="lead">Từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a> tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>, bạn đã học cách đọc bão hoà máy chủ Linux, container bị bóp CPU và syscall trong nhân. Giờ ta bám dọc <strong>đường mạng và reverse proxy (máy chủ trung gian ngược)</strong> &mdash; từ trình duyệt qua Cloudflare, vào nginx rồi mới chạm tới container Express hay Spring Boot. Chỉ cần thiếu một dòng keep-alive, chỉnh mức nén Brotli quá tay, dính trần kết nối HTTP/1.1 hay đặt ngược chuỗi timeout là đủ khiến <code>p95</code> tăng gấp đôi, RPS sập hàng trăm lần, hoặc máy chủ còng lưng chạy &ldquo;việc zombie&rdquo; sau khi người dùng đã ăn lỗi <code>524</code>.</p>

<h3>1. Đường mạng dưới tải &mdash; và phần bạn đã học ở khoá Nginx &amp; Networking</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3 &mdash; Cái bắt tay tốn gì, và vì sao tái dùng kết nối mới là tất cả</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">Nginx 9.4 &mdash; 101 request, một kết nối TCP</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3 &mdash; Nén: trả tiền MỘT lần lúc dựng</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4 &mdash; HTTP/2</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 &mdash; Timeout</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-1-dung-lab">Networking for Developers Chương 13</a> (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">13.2 Đo mọi chặng</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-3-toi-uu">13.3 Tối ưu: keep-alive, cache, nén, CDN</a>): các bài đó đã dạy nền tảng chi phí bắt tay TCP/TLS, chỉ thị nginx, khung HTTP/2 và ý nghĩa mã lỗi gateway. Ở đây ta <strong>không</strong> giảng lại cấu hình cơ bản &mdash; ta đi thẳng vào <strong>đo thật từng chặng dưới tải đồng thời</strong>, cân đo cái giá CPU đổi lấy băng thông, bóc trần lỗi chạy đua giữa nginx với Node.js, và thiết kế chuỗi timeout chặt chẽ.</p></div>

<p><strong>Chưa học các khoá kia thì tóm gọn trong 3 câu:</strong> Khi sinh viên mở LabFlow hay <code>cuongthai.com</code>, request hiếm khi đi thẳng vào Express/Spring Boot. Nó chạy tiếp sức qua 4 chặng độc lập, và <em>mỗi chặng đều có tập kết nối TCP riêng, bộ đệm riêng, cách nén riêng và đồng hồ đếm timeout (hết giờ chờ) riêng</em>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Trình duyệt / App</span><span class="lz-v">Mở kết nối HTTPS qua mạng di động/Wi-Fi. Rất cần ghép kênh HTTP/2 hoặc HTTP/3 và phản hồi nén gọn để băng thông di động hẹp không làm khựng trang.</span></div>
<div class="lz-layer"><span class="lz-k">2. Biên mạng / Cloudflare</span><span class="lz-v">Chấm dứt TLS công khai gần người dùng, cache tệp tĩnh (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>), nói chuyện HTTP/2 hoặc HTTP/3 với trình duyệt, và áp trần timeout chờ origin rất cứng (~100&ndash;125 giây &rarr; lỗi <code>524</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Reverse Proxy (nginx)</span><span class="lz-v">Đón lưu lượng trên VPS, giải mã TLS từ biên về máy chủ, có thể nén động JSON, rồi chuyển tiếp qua mạng nội bộ Docker/loopback sang các container ứng dụng.</span></div>
<div class="lz-layer"><span class="lz-k">4. Ứng dụng (Upstream) &amp; CSDL</span><span class="lz-v">Container Express/Next.js hoặc Spring Boot gọi PostgreSQL và Redis. SQL nhanh cỡ mấy cũng vô nghĩa nếu nginx mở kết nối TCP mới tinh ở mỗi request hoặc ứng dụng vẫn cày tiếp việc đã bị cắt.</span></div>
</div>

<p>Hãy liên tưởng tới <strong>quán phở giờ trưa có quầy giao hàng ngoài mặt đường</strong>. Cloudflare là quầy tiếp nhận ngoài đường đón shipper; nginx là nhân viên chạy bàn mang phiếu từ quầy vào bếp; Express/Spring Boot là nhà bếp. Dù đầu bếp nấu xong một bát phở chỉ trong 20 giây, cả quán vẫn tắc cứng nếu: (1) cứ mỗi bát phở nhân viên chạy bàn lại khoá trái cửa bếp rồi mở khoá lại từ đầu (không có keep-alive tới upstream), (2) nhân viên nhất quyết hút chân không từng túi mang về bằng bơm tay lực tối đa mất cả phút (nén động quá tay đốt sạch CPU), (3) quầy ngoài đường chỉ cho tối đa 6 shipper vào cùng lúc (giới hạn 6 kết nối của HTTP/1.1), hoặc (4) quầy ngoài đường huỷ đơn sau 3 phút nhưng không báo vào bếp, nên đầu bếp vẫn hì hục nấu những bát phở xong là đổ thẳng vào thùng rác (đặt ngược chuỗi timeout).</p>

<h3>2. Keep-alive từ nginx tới upstream: cái bẫy mặc định HTTP/1.0 (Demo 1)</h3>

<p>Rất nhiều lập trình viên đinh ninh &ldquo;HTTP/1.1 mặc định bật keep-alive (giữ kết nối sống để tái dùng) rồi, nên nginx chắc chắn tự tái dùng kết nối tới Node.js.&rdquo; <strong>Sai hoàn toàn &mdash; và đây là một trong những cấu hình mặc định đắt đỏ nhất khi vận hành web.</strong> Theo mặc định, chỉ thị <code>proxy_pass</code> của nginx dùng <strong>HTTP/1.0</strong> để nói chuyện với upstream (máy chủ đích phía sau) và gửi kèm header <code>Connection: close</code>. Nghĩa là dù trình duyệt và Cloudflare giữ kết nối dài tới nginx, thì ở đoạn <strong>nginx &rarr; Express/Spring Boot</strong>, nginx lại đóng phăng và bắt tay TCP mới tinh ở <em>MỌI request API</em>!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">TRƯỚC (Mặc định)</span><span class="lz-t">1.200 request = 1.200 socket TCP</span><span class="lz-d"><code>proxy_pass</code> dùng HTTP/1.0 + <code>Connection: close</code>. Mỗi request phải trả phí bắt tay TCP 3 bước, cấp phát socket mới, và để lại một socket nằm chờ ở trạng thái <code>TIME_WAIT</code>.</span></div>
<div class="lz-step"><span class="lz-k">Khi RPS cao</span><span class="lz-t">Cạn cổng tạm (ephemeral port)</span><span class="lz-d">Linux giữ socket phía client vừa đóng trong <code>TIME_WAIT</code> (~60 giây). Ở mức 500&ndash;1.000+ req/s, nginx có thể dùng cạn dải cổng tạm (~28.000 cổng mặc định trên Linux) và bắn lỗi <code>Cannot assign requested address</code> (502).</span></div>
<div class="lz-step"><span class="lz-k">SAU (Có pool)</span><span class="lz-t">1.200 request = ~11 socket tái dùng</span><span class="lz-d">Khai báo đủ <code>upstream { keepalive 32; }</code> + <code>proxy_http_version 1.1;</code> + <code>proxy_set_header Connection &quot;&quot;;</code> giữ sẵn các socket ấm trong pool để gửi tiếp tức thì.</span></div>
<div class="lz-step"><span class="lz-k">Chống lỗi đua</span><span class="lz-t">Timeout app &gt; Timeout rảnh của proxy</span><span class="lz-d">Đặt <code>server.keepAliveTimeout = 65_000</code> trong Node.js lớn hơn <code>keepalive_timeout 60s</code> của nginx để nginx không bao giờ ghi đè lên socket mà Node.js vừa đóng.</span></div>
</div>

<p><strong>Demo 1 &mdash; Đo thật keep-alive giữa proxy và upstream trên socket cục bộ:</strong> Chương trình <code>chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs</code> dựng hệ thống hai chặng thật trên <code>127.0.0.1</code>: máy tạo tải (giữ keep-alive tới proxy, giống Cloudflare) &rarr; reverse proxy Node (<code>:19740</code>) &rarr; API LabFlow phía sau (<code>:19741</code>), chạy tải <strong>mô hình đóng (closed model)</strong> <code>concurrency=16</code>, <code>1.200</code> request mỗi pha. Ở pha <strong>BEFORE</strong>, proxy tắt keep-alive tới upstream (<code>keepAlive: false</code>, tái hiện đúng mặc định HTTP/1.0 của nginx). Ở pha <strong>AFTER</strong>, proxy bật pool tái dùng kết nối (<code>keepAlive: true, maxSockets: 32</code>).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// BEFORE: tái hiện mặc định của nginx (HTTP/1.0 + Connection: close -&gt; mở TCP mới mỗi request)</span>
currentUpstreamAgent = new http.Agent({ keepAlive: false });

<span class="tok-comment">// AFTER: tái hiện nginx upstream { keepalive 32; } + proxy_http_version 1.1 + Connection &quot;&quot;</span>
currentUpstreamAgent = new http.Agent({ keepAlive: true, maxSockets: 32, keepAliveMsecs: 30_000 });

<span class="tok-comment">// Thiết lập đi kèm bắt buộc phía server Node.js (tránh lỗi 502 ngẫu nhiên do chạy đua đóng socket):</span>
upstreamServer.keepAliveTimeout = 65_000; <span class="tok-comment">// Lớn hơn keepalive_timeout của nginx (60s)</span>
upstreamServer.headersTimeout = 66_000;   <span class="tok-comment">// Lớn hơn keepAliveTimeout</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Load model: CLOSED MODEL (concurrency=16, 1200 reqs/phase) | Client -&gt; Proxy(:19740) -&gt; Upstream(:19741)

Phase                                  | p50(ms) | p95(ms) | p99(ms) |     RPS | UpstreamTCP | CPU(ms) | Err
---------------------------------------+---------+---------+---------+---------+-------------+---------+----
BEFORE (Connection: close / no pool)   |    4.41 |    7.86 |    9.19 |  3271.6 |        1200 |   471.1 |   0
AFTER  (HTTP/1.1 keepalive pool=32)    |    1.75 |    2.73 |    3.65 |  8691.5 |          11 |   176.2 |   0

Result: Upstream TCP handshakes dropped 109.1x (1200 -&gt; 11) | p95 improved 2.88x (7.86ms -&gt; 2.73ms) | RPS boosted 2.66x (3271.6 -&gt; 8691.5 req/s) | CPU dropped 2.67x.</div>

<p>Ngay cả trên mạng nội bộ <code>127.0.0.1</code> (độ trễ dây dẫn gần như bằng 0 và chưa hề có bắt tay TLS!), bật keep-alive tới upstream đã cắt số lần bắt tay TCP giảm tới <strong>109,1&times;</strong> (<code>1.200 &rarr; 11</code>), làm <code>p95</code> nhanh hơn <strong>2,88&times;</strong> (<code>7,86 ms &rarr; 2,73 ms</code>), đẩy thông lượng <code>RPS</code> tăng <strong>2,66&times;</strong> (<code>3.271,6 &rarr; 8.691,5 req/s</code>), và giảm tiêu thụ CPU tới <strong>2,67&times;</strong> (<code>471,1 ms &rarr; 176,2 ms</code>). Nếu upstream nằm trên máy khác qua kết nối TLS nội bộ, cái giá của việc quên keep-alive còn nặng hơn rất nhiều (như phép đo ở <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a>).</p>

<p>Đây là cấu hình nginx chuẩn trên production &mdash; lưu ý phải có đủ cả <strong>ba</strong> dòng chỉ thị đi cùng nhau (<em>đoạn này không chạy trong bài vì máy soạn không cài nginx; cơ chế pool keep-alive tương đương đã chạy đo thật ở Demo 1 phía trên</em>):</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/labflow.conf — PHẢI CÓ ĐỦ CẢ 3 CHỈ THỊ mới bật được upstream keep-alive</span>
upstream labflow_api {
    server 127.0.0.1:4000;
    keepalive 32;              <span class="tok-comment"># 1. Số socket rảnh tối đa giữ ấm trên mỗi worker của nginx</span>
    keepalive_requests 1000;   <span class="tok-comment"># Tái tạo socket sau 1.000 request (mặc định nginx mới là 1000)</span>
    keepalive_timeout 60s;     <span class="tok-comment"># Đóng socket upstream rảnh sau 60s (NHỎ HƠN 65s của Node.js!)</span>
}

server {
    location /api/ {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;            <span class="tok-comment"># 2. Nâng từ mặc định HTTP/1.0 lên HTTP/1.1!</span>
        proxy_set_header Connection &quot;&quot;;    <span class="tok-comment"># 3. Xoá chữ &quot;Connection: close&quot;!</span>
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Bật upstream keep-alive trên nginx nhưng để nguyên mặc định <code>keepAliveTimeout = 5000</code> ms (5 giây) của Node.js, gây ra lỗi <code>502 Bad Gateway</code> lác đác cực kỳ khó tìm.</strong> Mặc định <code>server.keepAliveTimeout</code> của Node.js chỉ có <code>5 giây</code>, trong khi <code>keepalive_timeout</code> upstream của nginx mặc định là <code>60 giây</code>. Giả sử một socket nằm rảnh đúng 4,999 giây: đúng mili-giây nginx bắt đầu bơm request mới vào socket đó thì Node.js chạm mốc 5,000 giây và gửi gói TCP <code>FIN</code>/<code>RST</code> đóng kết nối. Nginx ghi log <code>upstream prematurely closed connection while reading response header</code> rồi trả <code>502 Bad Gateway</code> cho người dùng dù app hoàn toàn khoẻ! <strong>Cách sửa:</strong> Luôn đặt timeout giữ kết nối của app <em>lớn hơn hẳn</em> timeout rảnh của proxy (vd nginx <code>keepalive_timeout 60s;</code> còn Node.js đặt <code>server.keepAliveTimeout = 65_000; server.headersTimeout = 66_000;</code>).</p></div>

<h3>3. Nén (<code>gzip</code> và <code>brotli</code>) và cái giá phải trả bằng CPU (Demo 2)</h3>

<p>Gửi nguyên 56 KB JSON thô qua mạng 4G Việt Nam tốn hàng chục mili-giây truyền tải và đốt băng thông ra. Nén phản hồi dạng chữ (HTML, CSS, JS, JSON, SVG) giúp thu nhỏ kích thước tới 70&ndash;98% &mdash; như bạn đã thấy ở <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>. Nhưng dưới góc nhìn load test, nén là một <strong>phép đánh đổi trực tiếp giữa CPU máy chủ và băng thông mạng</strong>: vặn mức nén <em>động (dynamic compression)</em> quá cao có thể biến một VPS đang chạy mượt thành lò sưởi chỉ phục vụ nổi 6 request mỗi giây!</p>

<p><strong>Demo 2 &mdash; Đo thật không nén, <code>gzip</code> (mức 1 &amp; 6), <code>brotli</code> (mức 4 &amp; 11), nén sẵn tĩnh và bẫy nén ảnh:</strong> Trong <code>chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs</code> (cổng <code>127.0.0.1:19742</code>, mô hình đóng <code>concurrency=6</code>, <code>800</code> request cho mỗi chế độ nhanh), server HTTP chạy trong tiến trình con tách riêng để cột <code>SrvCPU/req</code> đo <strong>thuần CPU của server</strong> (không bị trộn với CPU của máy tạo tải). Server phục vụ một danh mục JSON thật của LabFlow nặng <strong>57.487 byte (56,1 KB)</strong> qua 6 chế độ nén bằng module <code>node:zlib</code> có sẵn, cộng thêm phép thử nén một khối dữ liệu nhị phân khó nén 57.487 byte (giả lập ảnh JPEG/WebP đã nén). Vì chạy trên <code>127.0.0.1</code> không lộ thời gian truyền mạng di động, script tính thêm cột ước lượng tổng thời gian trên mạng <strong>4G tốc độ 10 Mbps (1,25 MB/s)</strong> (công thức minh bạch để bạn tự kiểm: <code>p95_server + wireBytes / 1,25 MB/s</code>).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Nén sẵn MỘT lần lúc build/khởi động (nginx chuẩn có sẵn gzip_static on;; brotli_static on; cần ngx_brotli)</span>
const preBrotli11 = zlib.brotliCompressSync(jsonBuf, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
});

<span class="tok-comment">// Trong handler HTTP (so sánh nén động mỗi request vs đọc bản nén sẵn):</span>
<span class="tok-comment">// /gzip-1    -&gt; zlib.gzipSync(jsonBuf, { level: 1 })</span>
<span class="tok-comment">// /gzip-6    -&gt; zlib.gzipSync(jsonBuf, { level: 6 })</span>
<span class="tok-comment">// /br-4      -&gt; zlib.brotliCompressSync(jsonBuf, { params: { [BROTLI_PARAM_QUALITY]: 4 } })</span>
<span class="tok-comment">// /br-11     -&gt; zlib.brotliCompressSync(jsonBuf, { params: { [BROTLI_PARAM_QUALITY]: 11 } }) // BẪY!</span>
<span class="tok-comment">// /pre-br-11 -&gt; res.end(preBrotli11)  // 0 CPU nén ở mỗi request!</span></code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Payload: LabFlow JSON catalog = 57487 bytes (56.1 KB) | CLOSED MODEL (concurrency=6, server CPU isolated)

Mode                          | Wire(B) |  Size% | p50(ms) | p95(ms) |     RPS | SrvCPU/req | Est 4G(10Mbps)
------------------------------+---------+--------+---------+---------+---------+------------+---------------
1. None (raw JSON)            |   57487 | 100.0% |    0.33 |    0.90 | 13847.1 |     0.07ms |         44.8ms
2. Dynamic gzip level 1       |    2181 |   3.8% |    0.43 |    1.17 | 10511.9 |     0.12ms |          2.8ms
3. Dynamic gzip level 6       |    1268 |   2.2% |    0.88 |    1.85 |  5602.1 |     0.19ms |          2.8ms
4. Dynamic brotli q=4         |     861 |   1.5% |    0.62 |    1.48 |  7269.3 |     0.16ms |          2.1ms
5. Dynamic brotli q=11 (TRAP) |     730 |   1.3% |  749.91 | 1580.99 |     6.5 |   142.82ms |       1581.5ms
6. Pre-compressed br q=11     |     730 |   1.3% |    0.21 |    0.59 | 19886.0 |     0.03ms |          1.1ms

Incompressible binary trap (57487B JPEG/WebP-like bytes + gzip level 6): 57487B -&gt; 57525B (100.07% = BIGGER + wasted CPU!)
Result: Dynamic brotli q=11 cut RPS 1116.5x vs br q=4 (7269.3 -&gt; 6.5 req/s) for only 131B saved; pre-compressed br q=11 hit 19886.0 req/s at 730B.</div>

<p>Đọc từng dòng bảng đo trên, 5 bài học thực chiến hiện ra rõ mồn một:</p>
<ol>
  <li><strong>JSON thô nhìn đẹp trên <code>127.0.0.1</code> (<code>p95 = 0,90 ms</code>) nhưng thua nặng trên 4G thật:</strong> đẩy <code>57.487 B</code> qua đường truyền 10 Mbps mất thêm ~<code>43,9 ms</code> truyền dây (tổng ước tính ~<code>44,8 ms</code>).</li>
  <li><strong>Nén động <code>gzip mức 1&ndash;5</code> hoặc <code>brotli mức 4</code> là &ldquo;điểm ngọt&rdquo; cho JSON API:</strong> <code>brotli q=4</code> ép 57,5 KB xuống chỉ còn <strong>861 byte</strong> (<code>1,5%</code> kích thước gốc!) và kéo tổng thời gian ước lượng trên 4G từ <code>44,8 ms</code> xuống <strong><code>2,1 ms</code></strong>. Nén động <em>luôn</em> tốn thêm CPU server so với gửi thô &mdash; ở đây <code>SrvCPU/req</code> tăng từ <code>0,07 ms</code> lên <code>0,16 ms</code> (<code>p50</code> <code>0,33 &rarr; 0,62 ms</code>, RPS trên loopback giảm ~47,5% từ <code>13.847,1</code> xuống <code>7.269,3 req/s</code>) &mdash; nhưng cái giá CPU nhỏ này cực kỳ rẻ so với <code>br q=11</code> (<code>142,82 ms</code>) và thắng áp đảo ngay khi cộng thời gian truyền dây 4G thật.</li>
  <li><strong>Nén động <code>brotli q=11</code> là cú tự bắn vào chân kinh điển:</strong> chỉ để tiết kiệm thêm vỏn vẹn <strong>131 byte</strong> (<code>861 B &rarr; 730 B</code>), máy chủ phải đốt tới <code>142,82 ms</code> CPU server mỗi request, làm <code>p95</code> nổ vọt từ <code>1,48 ms</code> lên <strong><code>1.580,99 ms</code></strong> và đạp thông lượng rơi tự do <strong>1.116,5&times;</strong> (<code>7.269,3 &rarr; 6,5 req/s</code>)!</li>
  <li><strong>Nén sẵn lúc dựng (pre-compressed static) ăn trọn cả hai đầu:</strong> nén bundle JS/CSS MỘT lần khi build (dòng 6: <code>730 B</code>, <code>p95 = 0,59 ms</code>, đạt tới <strong><code>19.886,0 req/s</code></strong>, tốn chỉ <code>0,03 ms</code> <code>SrvCPU/req</code>) còn nhanh hơn cả gửi thô vì không tốn CPU nén lại mỗi request mà nhân hệ điều hành chỉ phải chép 730 byte thay vì 57 KB!</li>
  <li><strong>Tuyệt đối không nén những định dạng đã nén sẵn (JPEG, WebP, PNG, MP4, WOFF2, PDF):</strong> chạy <code>gzip level 6</code> lên <code>57.487 B</code> dữ liệu nhị phân giống ảnh lại ra <strong><code>57.525 B</code> (<code>100,07%</code> &mdash; TO HƠN bản gốc!)</strong> mà còn tốn công CPU vô ích.</li>
</ol>

<p>Nguyên tắc thực tế cho kiến trúc Cloudflare &rarr; nginx &rarr; Express giống <code>cuongthai.com</code>: <strong>chỉ nén ở MỘT tầng, không nén chồng hai tầng!</strong> Khi có Cloudflare phía trước, hãy để Cloudflare nén Brotli/gzip cho người dùng cuối ở biên mạng, còn trên nginx chỉ bật mức nén vừa phải (<code>gzip_comp_level 4</code> hoặc <code>5</code>, <code>gzip_min_length 1024</code>, chỉ MIME dạng chữ, kèm <code>gzip_static on;</code> cho tệp build). <strong>Lưu ý quan trọng về mô-đun nginx:</strong> <code>gzip_static on;</code> có sẵn trong gói nginx chuẩn, còn <code>brotli_static on;</code> (và chỉ thị nén động <code>brotli on;</code>) <em>không</em> đi kèm mặc định &mdash; nếu dán thẳng vào nginx chuẩn sẽ gặp lỗi <code>unknown directive &quot;brotli_static&quot;</code>. Muốn dùng Brotli trực tiếp trên nginx, bạn phải cài/biên dịch thêm mô-đun <code>ngx_brotli</code>; nếu không muốn tự biên dịch, hãy giao phần nén Brotli ở biên cho Cloudflare. Ngoài ra, đừng gắn thêm middleware <code>compression()</code> trong Express khi đã có nginx/Cloudflare &mdash; nén ngay trong vòng lặp đơn luồng của Node.js sẽ chặn event loop (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a>).</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/compression.conf (minh hoạ — không chạy trên máy soạn macOS)</span>
gzip on;
gzip_vary on;               <span class="tok-comment"># Báo tầng cache (Cloudflare/trình duyệt) phản hồi đổi theo Accept-Encoding</span>
gzip_comp_level 5;          <span class="tok-comment"># Điểm ngọt (4–6); KHÔNG ĐẶT 9 cho API động</span>
gzip_min_length 1024;       <span class="tok-comment"># Bỏ qua payload nhỏ &lt;1 KB (tốn CPU + header, không đáng)</span>
gzip_proxied any;           <span class="tok-comment"># Nén cả khi request đi qua Cloudflare (có header Via)</span>
gzip_types application/json text/plain text/css application/javascript image/svg+xml;
<span class="tok-comment"># Lưu ý: KHÔNG liệt kê image/jpeg, image/png, image/webp, video/mp4!</span>
gzip_static on;             <span class="tok-comment"># Có sẵn trong nginx chuẩn: phục vụ tệp .gz đã nén sẵn lúc build với 0 CPU nén</span>
<span class="tok-comment"># Lưu ý: brotli_static on; KHÔNG có sẵn trong nginx gói chuẩn — phải cài/biên dịch thêm ngx_brotli</span>
<span class="tok-comment"># (nếu thiếu sẽ lỗi unknown directive &quot;brotli_static&quot;); hoặc giao việc nén Brotli ở biên cho Cloudflare.</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Nén hai lần bằng middleware <code>compression()</code> trong Express đứng sau nginx + Cloudflare, hoặc quên <code>gzip_vary on;</code>.</strong> Bật <code>compression()</code> trong Node.js khi đã có nginx phía trước khiến luồng đơn của Node vừa phải chạy truy vấn vừa gồng CPU đi nén JSON. Nặng hơn nữa, nếu thiếu header <code>Vary: Accept-Encoding</code>, một tầng cache dùng chung có thể lưu bản nén Brotli rồi trả nguyên khối nhị phân không đọc được cho một client cũ chỉ hiểu gzip hoặc chữ thường.</p></div>

<h3>4. Ghép kênh HTTP/2 vs giới hạn kết nối HTTP/1.1 &mdash; và chỗ nào HTTP/2 giúp, chỗ nào không (Demo 3)</h3>

<p>Ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4</a>, bạn đã biết HTTP/2 thay luồng văn bản tuần tự của HTTP/1.1 bằng các khung nhị phân, <strong>ghép kênh (multiplexing)</strong> nhiều luồng song song trên một kết nối TCP duy nhất và nén header bằng <strong>HPACK</strong>. Giờ hãy đo tận mắt tác động của nó lên tốc độ tải một trang dashboard thật.</p>

<p>Vì sao HTTP/1.1 đuối sức trên web hiện đại? Trình duyệt giới hạn HTTP/1.1 chỉ mở tối đa <strong>6 kết nối TCP đồng thời trên mỗi tên miền gốc (origin)</strong> (vd <code>cuongthai.com</code>). Khi một trang Next.js cần tải <strong>24 tài nguyên và lời gọi API song song</strong> (các mảnh JS, CSS, icon, widget dữ liệu), mỗi đợt chỉ đi được 6 request &mdash; 18 request còn lại phải xếp hàng chờ ở trình duyệt (<strong>nghẽn đầu hàng tầng ứng dụng &mdash; application-layer Head-of-Line blocking</strong>). Với HTTP/2, cả 24 luồng bay đi cùng một lúc trên <strong>đúng 1 kết nối TCP</strong> (chỉ trả phí 1 lần bắt tay TCP + 1 lần bắt tay TLS!).</p>

<p><strong>Demo 3 &mdash; Đo thật HTTP/1.1 (giới hạn 6 socket) vs HTTP/2 ghép kênh:</strong> Chương trình <code>chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs</code> mở đồng thời một server <code>node:http</code> HTTP/1.1 (<code>:19743</code>) và một server <code>node:http2</code> HTTP/2 (<code>:19744</code>, dạng không mã hoá <code>h2c</code> trên <code>127.0.0.1</code>). Ở đây <code>h2c</code> là viết tắt của <strong>HTTP/2 cleartext</strong> (HTTP/2 không mã hoá chạy trên TCP trần), chỉ dùng để chạy demo cục bộ trên <code>127.0.0.1</code> mà không phải tạo chứng chỉ TLS tự ký; các trình duyệt thật (Chrome, Firefox, Safari) <strong>không</strong> hỗ trợ <code>h2c</code>, nên trên production bắt buộc phải bật HTTPS/TLS (<code>h2</code>, thương lượng qua TLS ALPN) tại Cloudflare hoặc nginx mới chạy được HTTP/2. Một lượt tải trang dashboard bắn song song <code>24</code> tài nguyên, mỗi tài nguyên có độ trễ mạng WAN + xử lý giả lập là <code>25 ms</code> (tương đương độ trễ từ Việt Nam tới VPS Singapore).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// BEFORE: HTTP/1.1 bị trần 6 socket/origin của trình duyệt -&gt; 24 tài nguyên bị chia thành 4 đợt</span>
const h1Agent = new http.Agent({ keepAlive: true, maxSockets: 6 });
const h1Durations = await Promise.all(
  Array.from({ length: 24 }, (_, i) =&gt; fetchH1(h1Agent, i + 1))
);

<span class="tok-comment">// AFTER: HTTP/2 dùng 1 kết nối TCP duy nhất -&gt; cả 24 luồng bay song song trong 1 đợt</span>
const h2Client = http2.connect(&#96;http://127.0.0.1:&#36;{H2_PORT}&#96;);
const h2Durations = await Promise.all(
  Array.from({ length: 24 }, (_, i) =&gt; fetchH2(h2Client, i + 1))
);</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Workload: 1 dashboard page loading 24 parallel assets (25ms simulated RTT/resource)

Protocol                           | TCP Conns | Total Load(ms) | Slowest Asset(ms) | Waves
-----------------------------------+-----------+----------------+-------------------+------
BEFORE: HTTP/1.1 (cap=6 sockets)   |         6 |          117.8 |             115.0 | ~4
AFTER : HTTP/2 (multiplexed h2c)   |         1 |           38.9 |              38.4 |  1

Result: HTTP/2 loaded all 24 resources 3.03x faster (117.8ms -&gt; 38.9ms) using 1 TCP connection instead of 6.</div>

<p>Chênh lệch quá rõ ràng: HTTP/1.1 ép <code>24</code> tài nguyên chạy thành <strong>~4 đợt nối đuôi nhau</strong> trên <strong>6 kết nối TCP</strong> (tổng <code>117,8 ms</code>), còn HTTP/2 kéo xong trọn 24 tài nguyên trong <strong>1 đợt duy nhất</strong> trên <strong>1 kết nối TCP</strong> &mdash; nhanh hơn <strong>3,03&times;</strong> (<code>38,9 ms</code>)! Trên mạng di động thật có thêm 150 ms chi phí bắt tay TLS, việc bớt đi 5 cuộc bắt tay làm khoảng cách còn rộng hơn nữa.</p>

<p>Nhưng có <strong>hai sắc thái kỹ thuật quan trọng</strong> giúp bạn vượt xa câu thuộc lòng &ldquo;HTTP/2 lúc nào cũng nhanh hơn&rdquo;:</p>
<ul>
  <li><strong>Nghẽn đầu hàng ở tầng TCP (TCP-level Head-of-Line blocking) vẫn tồn tại ở HTTP/2:</strong> Vì cả 24 luồng HTTP/2 cùng đi chung <em>một</em> kết nối TCP, chỉ cần <strong>1 gói TCP bị rớt</strong> trên mạng 4G chập chờn trong thang máy là ngăn xếp TCP của hệ điều hành sẽ chặn <em>mọi</em> luồng còn lại chờ phát lại đúng gói đó! Đó là lý do <strong>HTTP/3 trên QUIC (UDP)</strong> ra đời (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-3-http3">Networking 7.3</a>) &mdash; trên Cloudflare bạn bật được cả HTTP/2 lẫn HTTP/3 cho trình duyệt chỉ bằng một công tắc.</li>
  <li><strong>Dùng HTTP/2 ở biên công khai (Trình duyệt &harr; Cloudflare/nginx), còn chặng HTTP nội bộ giữ HTTP/1.1 có pool:</strong> Trước hết cần nói chính xác về giới hạn của nginx: chỉ thị <code>proxy_pass</code> trong nginx chuẩn chỉ hỗ trợ <code>proxy_http_version 1.0</code> và <code>1.1</code> tới upstream HTTP (đặt <code>2.0</code> sẽ lỗi cú pháp ngay; HTTP/2 về upstream trong nginx chỉ có ở <code>grpc_pass</code>, hoặc phải dùng proxy khác như Envoy hay AWS ALB). Vì vậy đoạn nginx &harr; Express/Spring Boot luôn giữ <code>proxy_http_version 1.1</code> + <code>upstream keepalive</code> (Demo 1). Thứ hai, xét về mặt kiến trúc, ngay cả khi bạn dùng proxy hoặc giao thức có hỗ trợ HTTP/2 upstream (như Envoy hay gRPC), cũng không nên chuyển chặng nội bộ sang HTTP/2 một cách máy móc: pool máy chủ-tới-máy chủ không bị trần 6 kết nối như trình duyệt, và việc dồn mọi request vào một kết nối HTTP/2 sống dài dễ gây lỗi <strong>dính kết nối (connection pinning)</strong> &mdash; ghim lưu lượng lệch về các container cũ kể cả khi vừa autoscale thêm container mới nếu không có cân bằng tải tầng 7 nhận biết HTTP/2!</li>
</ul>

<table>
<thead>
<tr><th>Chặng mạng</th><th>Giao thức nên dùng</th><th>Lý do</th></tr>
</thead>
<tbody>
<tr><td><strong>Trình duyệt &harr; Cloudflare / nginx</strong></td><td><strong>HTTP/2 + HTTP/3 (QUIC)</strong></td><td>Xoá trần 6 socket của trình duyệt, giảm bắt tay TLS còn 1 lần, nén header lặp (HPACK/QPACK), và HTTP/3 chống rớt gói di động.</td></tr>
<tr><td><strong>Cloudflare &harr; nginx trên VPS</strong></td><td><strong>HTTP/2 hoặc HTTP/1.1 có pool</strong></td><td>Chặng WAN đường dài hưởng lợi lớn từ giữ kết nối ấm và tái dùng phiên TLS từ biên về máy chủ gốc.</td></tr>
<tr><td><strong>nginx &harr; Express / Spring Boot nội bộ</strong></td><td><strong>HTTP/1.1 + <code>upstream keepalive</code></strong></td><td><code>proxy_pass</code> của nginx chuẩn chỉ hỗ trợ HTTP/1.0/1.1 tới upstream HTTP; RTT gần 0, không bị trần 6 socket của trình duyệt và tránh lỗi <code>connection pinning</code> gặp ở HTTP/2/gRPC upstream khi autoscale.</td></tr>
</tbody>
</table>

<h3>5. Timeout dây chuyền: Cloudflare &rarr; nginx &rarr; app &rarr; cơ sở dữ liệu (Demo 4)</h3>

<p>Timeout (giới hạn thời gian chờ) không phải phần phụ viết cho có &mdash; dưới tải cao, <strong>timeout là cầu dao bảo vệ quan trọng nhất chống sập dây chuyền</strong>. Ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a> bạn đã biết phân biệt <code>502</code>, <code>504</code>, <code>524</code>. Giờ hãy xem điều gì xảy ra khi các đồng hồ timeout giữa Cloudflare, nginx, ứng dụng và PostgreSQL bị đặt <strong>ngược thứ tự</strong>.</p>

<p><strong>Luật vàng xếp lồng timeout (Timeout Nesting):</strong> Tầng ngoài cùng BẮT BUỘC phải chờ <em>lâu hơn hẳn</em> tầng đứng ngay sau nó &mdash; để tầng trong cùng (nơi đang đốt CPU và giữ kết nối CSDL!) là nơi huỷ trước, dọn sạch tài nguyên rồi báo lỗi rõ ràng ngược ra ngoài:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngoài cùng (Cloudflare)</span><span class="lz-t">Trần cứng 125s (lỗi 524)</span><span class="lz-d">Cloudflare gói Free/Pro cắt kết nối chờ phản hồi từ origin sau 125 giây theo mặc định (<code>cuongthai.com</code> từng ghi nhận khoảng 100&ndash;125s) và trả lỗi <code>524</code>. Chỉ gói Enterprise mới nâng được trần này.</span></div>
<div class="lz-step"><span class="lz-k">Proxy (nginx)</span><span class="lz-t"><code>proxy_read_timeout 60s</code></span><span class="lz-d">Phải <strong>ngắn hơn</strong> mốc 125s của Cloudflare (<code>proxy_connect_timeout 3&ndash;5s</code>, <code>proxy_send_timeout 30s</code>, <code>proxy_read_timeout 60s</code>) để nginx chủ động ngắt bằng <code>504</code> trước khi Cloudflare dập máy.</span></div>
<div class="lz-step"><span class="lz-k">Ứng dụng (Express/Spring)</span><span class="lz-t">Ngân sách request 25&ndash;30s</span><span class="lz-d">Phải <strong>ngắn hơn</strong> mốc 60s của nginx, truyền tín hiệu <code>AbortController</code> xuống dưới để dừng hẳn tác vụ chậm thay vì tạo ra việc zombie.</span></div>
<div class="lz-step"><span class="lz-k">Trong cùng (PostgreSQL/API)</span><span class="lz-t"><code>statement_timeout 10&ndash;15s</code></span><span class="lz-d">Phải <strong>ngắn hơn</strong> ngân sách của ứng dụng. Tự huỷ câu SQL chạy lạc trong PostgreSQL ngay để không giữ khoá hay làm cạn connection pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).</span></div>
</div>

<p><strong>Demo 4 &mdash; Đặt ngược timeout gây lỗi <code>524</code> + 100% việc zombie vs xếp lồng timeout đúng chuẩn:</strong> Trong <code>chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs</code>, ta dựng chuỗi 3 tầng thật trên <code>127.0.0.1</code>: Biên mạng Edge (<code>:19746</code>, giả lập <code>524</code> của Cloudflare) &rarr; Proxy (<code>:19747</code>, giả lập <code>504</code> của nginx) &rarr; App (<code>:19748</code>, endpoint báo cáo chậm mất <code>650 ms</code>). Mọi mốc giờ được thu nhỏ tỉ lệ ~250&times; so với production (giới hạn biên mô phỏng lấy 100s &rarr; 400ms, chặt hơn một chút so với mặc định thật 125s của Cloudflare) để bài đo chạy xong trong 3 giây, bắn <code>16</code> request chậm đồng thời:</p>
<ul>
  <li><strong>BEFORE (Chuỗi bị đặt ngược &mdash; lỗi rất hay gặp):</strong> Edge cắt ở <code>350 ms</code> (trả <code>524</code>), nhưng Proxy vẫn chờ tới <code>900 ms</code> còn App <em>không có</em> giới hạn thời gian nội bộ. Dù Edge đã cắt và hiện <code>524</code> cho cả 16 người dùng, Proxy vẫn mở nguyên kết nối vào App nên App vẫn cày hết trọn <code>650 ms</code> để hoàn tất <strong>16 tác vụ zombie</strong> mà chẳng ai còn ở đó để nhận kết quả!</li>
  <li><strong>AFTER (Xếp lồng đúng + <code>AbortController</code>):</strong> Edge <code>600 ms</code> &gt; Proxy <code>450 ms</code> &gt; Ngân sách App <code>250 ms</code>. Chạm <code>250 ms</code>, chính App chủ động huỷ tác vụ chậm và trả JSON <code>504</code> gọn sạch.</li>
</ul>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// AFTER: App tự giữ ngân sách thời gian chặt &lt; nginx proxy_read_timeout &lt; Cloudflare 125s</span>
const ac = new AbortController();
const budgetTimer = setTimeout(() =&gt; ac.abort(), cfg.appBudgetMs);
const workTimer = setTimeout(() =&gt; {
  clearTimeout(budgetTimer);
  stats.appCompletedFullWork++;
  if (!res.headersSent) {
    res.writeHead(200, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;report&quot;:&quot;done&quot;}&#39;);
  }
}, SLOW_WORK_MS);

ac.signal.addEventListener(&#39;abort&#39;, () =&gt; {
  clearTimeout(workTimer); <span class="tok-comment">// Dừng ngay truy vấn CSDL/LLM phía sau — 0 việc zombie!</span>
  stats.appCancelledCleanly++;
  if (!res.headersSent) {
    res.writeHead(504, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(&#39;{&quot;error&quot;:&quot;app_budget_exceeded&quot;,&quot;hint&quot;:&quot;use async job or streaming&quot;}&#39;);
  }
});</code></pre>

<div class="out">Host: darwin arm64 | Node v26.8.1
Chain: Edge(:19746) -&gt; Proxy(:19747) -&gt; App(:19748) | 16 concurrent slow requests (650ms work)
Timeouts scaled down ~250x from production (e.g., Cloudflare ~100s, nginx 60s, App 30s) so demo finishes in 3s.

Phase                                      | HTTP Codes | ClientWait | AppStarted | Cancelled | ZombieDone
-------------------------------------------+------------+------------+------------+-----------+-----------
BEFORE (Edge 350 &lt; Proxy 900, no App cap)  |     524x16 |      362ms |         16 |         0 |         16
AFTER  (Edge 600 &gt; Proxy 450 &gt; App 250)    |     504x16 |      259ms |         16 |        16 |          0

Result: Properly nested timeouts eliminated Cloudflare-style 524s (16 -&gt; 0), stopped 16 zombie background runs (16 -&gt; 0), and returned a clean JSON 504 in 259ms instead of 362ms.</div>

<p>Nhìn thẳng vào cột <code>ZombieDone</code>: ở <strong>BEFORE</strong>, toàn bộ <strong>16/16</strong> request vẫn chạy hết phần việc nặng <em>sau khi</em> người dùng đã ăn lỗi <code>524</code>! Ngoài đời thật, thấy lỗi 524 là người dùng lập tức bấm F5 (tải lại) hoặc app di động tự thử lại &mdash; đẻ thêm 16 việc zombie mới đè lên 16 việc cũ, tạo thành <strong>bão thử lại (retry storm)</strong> đánh gục cả những route <code>/api/health</code> vốn rất nhanh. Ở <strong>AFTER</strong>, xếp lồng <code>Edge &gt; Proxy &gt; App</code> kéo số lỗi 524 về <strong>0</strong>, triệt tiêu sạch cả <strong>16 việc zombie</strong>, và trả JSON <code>504</code> rõ ràng chỉ trong <code>259 ms</code>.</p>

<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/timeouts.conf (minh hoạ — xếp lồng gọn dưới trần 125s của Cloudflare)</span>
<span class="tok-comment"># API JSON thông thường: cắt nhanh để truy vấn chậm không dồn ứ worker</span>
location /api/ {
    proxy_pass http://labflow_api;
    proxy_connect_timeout 5s;   <span class="tok-comment"># Thời gian tối đa mở kết nối TCP tới container upstream</span>
    proxy_send_timeout    15s;  <span class="tok-comment"># Khoảng lặng tối đa giữa hai lần ghi request lên upstream</span>
    proxy_read_timeout    60s;  <span class="tok-comment"># Khoảng lặng tối đa giữa hai lần đọc phản hồi (&lt; 125s của CF!)</span>
}

<span class="tok-comment"># Tuyến stream AI / SSE: tắt đệm để dữ liệu chảy ngay trước khi đồng hồ rảnh của Cloudflare hết giờ</span>
location /api/ai/stream {
    proxy_pass http://labflow_api;
    proxy_http_version 1.1;
    proxy_set_header Connection &quot;&quot;;
    proxy_buffering off;        <span class="tok-comment"># KHÔNG gom mảnh dữ liệu trong RAM nginx đợi xong hết mới gửi!</span>
    proxy_read_timeout 90s;     <span class="tok-comment"># Đồng hồ được đặt lại mỗi khi app gửi thêm một mẩu chữ/nhịp tim</span>
}</code></pre>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose trên VPS 6 GB RAM), Cloudflare cắt mọi request HTTP đứng im chờ quá <strong>~100&ndash;125 giây</strong> bằng lỗi <strong><code>524</code></strong>. Đó chính là lý do mọi tác vụ AI chạy lâu trên <code>cuongthai.com</code> <em>không được phép</em> giữ một request HTTP chờ tới khi xong: buộc phải đi theo đường <strong>stream</strong> (tắt <code>proxy_buffering off;</code> để Cloudflare nhận byte đều đặn và đặt lại đồng hồ chờ) hoặc đẩy sang <strong>chạy nền</strong> rồi cho giao diện hỏi thăm tiến độ. Cũng lưu ý thêm: <code>proxy_read_timeout</code> của nginx đo <em>khoảng lặng giữa hai lần đọc kế tiếp</em> chứ không phải tổng thời gian chạy &mdash; nên một tuyến stream gửi nhịp tim mỗi 10 giây vẫn sống khoẻ mà không cần tăng timeout chung của cả hệ thống!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Tăng <code>proxy_read_timeout</code> lên <code>300s</code> (5 phút) cho toàn bộ API &ldquo;cho đỡ thấy lỗi 504.&rdquo;</strong> Thứ nhất, nếu có Cloudflare đứng trước, Cloudflare vẫn cắt phăng ở mốc 125 giây với lỗi <code>524</code>, nên chỉnh nginx lên <code>300s</code> chỉ đảm bảo thêm 175 giây chạy việc zombie vô ích! Thứ hai, kể cả không có Cloudflare, giữ socket và kết nối CSDL treo suốt 5 phút khiến vài chục request chậm là đủ đốt sạch kết nối của nginx và pool PostgreSQL. Hãy giữ timeout API thường thật chặt (<code>15&ndash;60s</code>), còn việc thật sự chạy lâu (xuất PDF, sinh nội dung AI, báo cáo lớn) thì chuyển sang stream hoặc hàng đợi nền (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</p></div>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; hay gặp</h4>
<ol>
  <li><strong>Nếu vừa bật upstream keep-alive trong nginx xong, chạy load test lại thấy 0,2% lỗi <code>502 Bad Gateway</code> nổ lác đác mỗi khi lưu lượng tăng giảm?</strong> Kiểm tra ngay độ lệch timeout giữ kết nối! Node.js mặc định đóng ở <code>5 giây</code> còn nginx giữ <code>60 giây</code>. Tăng <code>server.keepAliveTimeout = 65_000</code> và <code>server.headersTimeout = 66_000</code> trong Node.js (hoặc trong Spring Boot/Tomcat đặt <code>server.tomcat.keep-alive-timeout</code> lớn hơn <code>keepalive_timeout</code> của nginx) rồi đo lại.</li>
  <li><strong>Nếu đo thử trên <code>localhost</code> hoặc mạng LAN staging rồi cả nhóm kết luận &ldquo;tắt gzip thấy RPS cao hơn, vậy lên production tắt nén đi cho nhanh&rdquo;?</strong> Bạn vừa rơi vào ảo giác mạng loopback (Demo 2 dòng 1 vs dòng 4)! Trên <code>127.0.0.1</code> băng thông gần như vô hạn nên gửi JSON thô tốn ít CPU hơn gzip mức 6. Nhưng ra mạng 4G/Wi-Fi thật, gửi 56 KB thô thay vì 861 B làm người dùng chờ thêm ~43 ms mỗi API và kéo tụt Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>). Luôn nhìn song song cả kích thước dây dẫn (wire bytes) lẫn CPU máy chủ.</li>
  <li><strong>Nếu access log của nginx báo <code>200 OK</code> trong khi người dùng qua Cloudflare thấy <code>524</code>, hoặc chat AI dạng SSE đứng im 40 giây rồi bỗng nôn ra cả bài trong 1 mili-giây?</strong> Hai bệnh proxy kinh điển: (a) nginx ghi <code>200</code> mà Cloudflare trả <code>524</code> chứng tỏ app chạy xong <em>sau khi</em> Cloudflare đã cắt (việc zombie, Demo 4); (b) stream SSE dồn cả cục chứng tỏ nginx vẫn để mặc định <code>proxy_buffering on;</code> (hoặc một cổng trung gian đang đệm) &mdash; hãy tắt bằng <code>proxy_buffering off;</code> và header <code>X-Accel-Buffering: no</code> trên tuyến stream.</li>
</ol>

<h4>Sự cố thật có nguồn &amp; bài học rút ra</h4>
<ul>
  <li><strong>Cloudflare (18/11/2025)</strong> (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">postmortem chính thức</a>): Đổi quyền truy cập ClickHouse làm tệp đặc trưng Bot Management sinh dòng trùng, vượt giới hạn cấp phát trước 200 đặc trưng trong proxy lõi FL2 (Rust) và gây lỗi <code>5xx</code> diện rộng từ 11:20 UTC. <em>Bài học:</em> Proxy biên nằm trên đường đi sống còn của 100% request &mdash; mọi sai lệch cấu hình hay giới hạn chưa kiểm ở tầng proxy đều khuếch đại tức thì ra toàn hệ thống, nên phải kiểm thử và triển khai từng bước kỹ chẳng kém gì mã ứng dụng.</li>
  <li><strong>AWS us-east-1 (07/12/2021)</strong> (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">bản tin chính thức của AWS</a>): Một thao tác tự động tăng dung lượng đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm nghẽn thiết bị mạng nối giữa hai mạng. <em>Bài học:</em> Nghẽn mạng và việc client tự thử lại không kiểm soát luôn khuếch đại phi tuyến &mdash; keep-alive hợp lý, timeout chặt và giãn cách thử lại (backoff) ngăn không cho áp lực mạng biến thành sập toàn diện.</li>
  <li><strong><code>cuongthai.com</code> (18/08/2026 &amp; vận hành hằng ngày):</strong> Ngoài trần <code>524</code> (~100&ndash;125s) buộc việc AI phải đi đường stream/chạy nền, một lần dựng nhầm Dockerfile (Alpine/musl kèm engine Prisma bản glibc) làm container backend khởi động lại liên tục sau nginx, khiến API dính <strong><code>502 Bad Gateway</code> khoảng 7 phút</strong> dù bước build báo xanh. <em>Bài học:</em> Kết hợp smoke-test sau deploy với giám sát phân tách rõ mã lỗi để nhìn phát biết ngay upstream chết (<code>502</code>) khác với upstream chậm (<code>504</code>/<code>524</code>).</li>
</ul>

<h4>Góc kẻ xấu (bảo mật) và cách bảo vệ tầng proxy</h4>
<ul>
  <li><strong>Tấn công Slowloris &amp; Slow Read:</strong> Kẻ xấu mở hàng nghìn kết nối HTTP tới nginx rồi nhỏ giọt 1 byte header mỗi 15 giây (không bao giờ gửi xong request) hoặc đọc phản hồi từng byte một &mdash; chiếm cứng toàn bộ worker kết nối của nginx mà chẳng cần nhiều băng thông. <em>Cách phòng:</em> Siết chặt <code>client_header_timeout</code> (vd <code>10s</code>), <code>client_body_timeout</code> (<code>15s</code>), <code>send_timeout</code> (<code>15s</code>) và <code>limit_conn</code> trong nginx, đồng thời đặt Cloudflare phía trước để chặn các kết nối nhỏ giọt ngay ở biên.</li>
  <li><strong>Lạm dụng luồng HTTP/2 &amp; huỷ luồng liên tục (Rapid Reset):</strong> Vì HTTP/2 ghép nhiều luồng trên một kết nối TCP, kẻ xấu có thể mở rồi huỷ ngay hàng nghìn luồng mỗi giây trên cùng một kết nối để làm quá tải CPU của proxy và backend. <em>Cách phòng:</em> Luôn cập nhật nginx và Node.js bản vá mới (nginx hiện đại giới hạn <code>http2_max_concurrent_streams</code> và bóp tốc độ huỷ luồng) và bật proxy Cloudflare. Bạn sẽ học kỹ phòng thủ DDoS tầng mạng và tầng 7 ở <a href="/courses/ddos-protection">DDoS Protection</a>.</li>
  <li><strong>Bom giải nén (compression bomb) &amp; tấn công kênh phụ BREACH:</strong> Cho phép giải nén body người dùng tải lên không giới hạn có thể biến tệp gzip 10 MB thành nhiều GB làm nổ RAM; ngoài ra, nén động trang HTTPS có trộn bí mật (CSRF token) với dữ liệu kẻ xấu kiểm soát trên URL có thể làm rò rỉ bí mật từng byte (BREACH). <em>Cách phòng:</em> Giới hạn <code>client_max_body_size</code> và trần dung lượng sau giải nén, không phản xạ thẳng dữ liệu người dùng nhập cạnh token bí mật trong trang HTML nén.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Ở các đội backend và SRE chuyên nghiệp, cấu hình proxy và mạng được quản lý bằng mã và kiểm chứng bằng load test &mdash; không bao giờ SSH vào production sửa tay mò mẫm:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lưu Git mọi cấu hình nginx và Cloudflare</div><div class="lz-nsub">Đưa tệp cấu hình nginx vào Git, kiểm cú pháp bằng <code>nginx -t</code> trong CI, và ghi thành bảng bậc thang timeout chung (Biên &gt; Proxy &gt; App &gt; CSDL) để cả đội bám theo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghi log tách riêng thời gian upstream và tổng thời gian</div><div class="lz-nsub">Đưa <code>$request_time</code>, <code>$upstream_connect_time</code>, <code>$upstream_header_time</code> và <code>$upstream_response_time</code> vào log JSON của nginx để nhìn biểu đồ là tách ngay mạng người dùng chậm với backend chậm hay thiếu keep-alive.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đổi ĐÚNG MỘT núm vặn cho mỗi lượt load test trên staging</div><div class="lz-nsub">Giữ luật vàng: bật keep-alive upstream rồi đo <code>p95</code>/<code>RPS</code>/<code>TIME_WAIT</code>; chỉnh mức nén rồi đo CPU và byte truyền dây; bơm một route cố tình chậm để kiểm chứng mã lỗi (<code>504</code> thay vì <code>524</code>) và xác nhận 0 việc zombie.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt kiểm tự động và kịch bản ngày cao điểm</div><div class="lz-nsub">Thêm bài kiểm smoke trong CI soát <code>Content-Encoding</code>, <code>Vary: Accept-Encoding</code>, thương lượng HTTP/2 và hành vi timeout &mdash; đồng thời chuẩn bị quy trình trực ngày cao điểm (sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và <a href="/courses/incident-response">Incident Response</a>).</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Em đã thêm dòng <code>keepalive 32;</code> vào khối <code>upstream</code> trong nginx, nhưng chạy <code>ss -tan</code> vẫn thấy hàng nghìn socket <code>TIME_WAIT</code> nối sang backend Node.js. Tại sao?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Chỉ viết <code>keepalive 32;</code> là chưa đủ vì mặc định nginx dùng <code>proxy_http_version 1.0</code> và gửi <code>Connection: close</code> sang upstream. Bắt buộc phải thêm cả <code>proxy_http_version 1.1;</code> và <code>proxy_set_header Connection &quot;&quot;;</code> trong khối <code>location</code> để kết nối được giữ sống và trả về pool.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Hàng nghìn socket <code>TIME_WAIT</code> gây hại gì khi RPS cao? (Chiếm hết dải cổng tạm ~28.000 cổng mặc định trên Linux và tốn CPU bắt tay TCP 3 bước mỗi request; cạn cổng là nginx bắn lỗi <code>502</code>.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng chỉ thị <code>keepalive_timeout</code> ở khối <code>http</code> bật keep-alive cho upstream (chỉ thị đó chỉ điều khiển chặng <em>client &rarr; nginx</em>, không phải chặng <em>nginx &rarr; upstream</em>).</li>
    </ul>
  </li>
  <li><strong>[Junior, 1&ndash;2 năm] Vì sao vừa bật upstream keep-alive giữa nginx và Express xong lại xuất hiện lỗi <code>502 Bad Gateway</code> lác đác ngẫu nhiên, và cách sửa?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Do điều kiện đua về thời gian hết hạn giữ kết nối. Node.js mặc định <code>server.keepAliveTimeout</code> chỉ <code>5 giây</code>, còn nginx mặc định giữ socket upstream <code>60 giây</code>. Đúng lúc nginx bơm request mới vào một socket rảnh thì Node.js tự đóng nó, khiến nginx nhận gói đóng bất ngờ và trả <code>502</code>. Cách sửa: đặt Node.js <code>server.keepAliveTimeout = 65_000</code> và <code>server.headersTimeout = 66_000</code> (lớn hơn hẳn mốc <code>60s</code> của nginx).</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Tại sao trong Node.js lại phải đặt <code>headersTimeout &gt; keepAliveTimeout</code>? (Để tránh thêm một cuộc chạy đua hết giờ phụ ngay khoảnh khắc header của request tiếp theo trên socket tái dùng vừa tới.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho Express bị crash hoặc tăng bừa <code>proxy_read_timeout</code> (không hề chữa được lỗi đóng socket rảnh).</li>
    </ul>
  </li>
  <li><strong>[Mid, 2&ndash;3 năm] Có nên bật nén Brotli mức 11 trong nginx cho toàn bộ API JSON và ảnh JPEG tải lên để tiết kiệm băng thông không?</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Không cho cả hai. Nén động Brotli mức 11 đốt CPU khủng khiếp trên mỗi request (làm sập RPS hàng trăm tới hơn nghìn lần chỉ để bớt vài trăm byte, như Demo 2 đã đo). Với API chữ/JSON động, hãy dùng <code>gzip</code> mức 4&ndash;6 hoặc <code>brotli</code> mức 4; chỉ dành Brotli mức 11 cho <em>tệp tĩnh nén sẵn lúc build</em> &mdash; dùng <code>gzip_static on;</code> có sẵn trong nginx chuẩn, còn <code>brotli_static on;</code> chỉ chạy được khi đã cài/biên dịch thêm mô-đun <code>ngx_brotli</code> (nếu không thì giao nén Brotli ở biên cho Cloudflare); và tuyệt đối không nén các định dạng đã nén sẵn như JPEG/WebP/PNG/MP4 vì vừa tốn CPU vừa có thể làm tệp to hơn.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Khi có Cloudflare đứng trước nginx, nên nén ở đâu? (Để Cloudflare nén ở biên cho người dùng cuối hoặc dùng tệp nén sẵn lúc build; tránh nén chồng lần hai trong middleware Express.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Phán &ldquo;mức nén càng cao hiệu năng càng tốt&rdquo; mà quên kiểm tra cái giá CPU dưới tải đồng thời.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE, 3+ năm] Hệ thống gồm Cloudflare &rarr; nginx &rarr; Node.js &rarr; PostgreSQL. Giờ cao điểm người dùng gặp bão lỗi Cloudflare <code>524</code>, và CPU vẫn ghim 100% suốt nhiều phút sau đó. Hãy chẩn đoán và thiết kế lại chuỗi timeout.</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> Chuỗi timeout đang bị đặt ngược: Cloudflare cắt ở mốc 125s với mã <code>524</code>, còn nginx/Node/PostgreSQL không có timeout chặt hơn nên vẫn chạy tiếp các truy vấn &ldquo;zombie&rdquo;. Người dùng F5 thử lại đè thêm lượt mới lên đống zombie tạo thành bão thử lại. Cách sửa: xếp lồng chặt từ ngoài vào trong (Cloudflare 125s &gt; nginx <code>proxy_read_timeout</code> 60s &gt; ngân sách Node 25&ndash;30s kèm <code>AbortController</code> &gt; PostgreSQL <code>statement_timeout</code> 10&ndash;15s), chuyển tác vụ chạy lâu hợp lệ (&gt;30s) sang stream (<code>proxy_buffering off;</code>) hoặc hàng đợi nền, và đặt giới hạn thử lại kèm backoff ở client.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao chặng nginx &harr; backend HTTP nội bộ luôn giữ HTTP/1.1 có pool, và vì sao HTTP/2 về upstream (vd qua Envoy/ALB hoặc gRPC) có thể gây vấn đề khi autoscale? (Thứ nhất, <code>proxy_pass</code> của nginx chuẩn chỉ hỗ trợ HTTP/1.0 và 1.1 tới upstream HTTP, không hỗ trợ HTTP/2. Thứ hai, ngay cả với proxy/giao thức có hỗ trợ HTTP/2 upstream, việc dồn nhiều request lên một kết nối TCP sống dài dễ gây <code>connection pinning</code> làm lệch tải về các container cũ khi container mới vừa bật, trừ khi dùng bộ cân bằng tầng 7 nhận biết HTTP/2.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất &ldquo;tăng <code>proxy_read_timeout</code> của nginx lên 300s&rdquo; &mdash; không vượt qua được trần 125s của Cloudflare mà còn nuôi việc zombie lâu hơn.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy Demo 1 (<code>node chay/perf-10-4-mang-nginx/01-proxy-upstream-keepalive.mjs</code>). Ghi lại <code>UpstreamTCP</code>, <code>p95(ms)</code>, <code>RPS</code> và <code>CPU(ms)</code> của bản BEFORE và AFTER. Sau đó thử sửa <code>maxSockets</code> trong <code>01-proxy-upstream-keepalive.mjs</code> từ <code>32</code> xuống <code>4</code> (nhỏ hơn <code>CONCURRENCY = 16</code>) rồi chạy lại để tận mắt thấy pool upstream quá nhỏ gây xếp hàng thế nào!</li>
  <li>Chạy Demo 2 (<code>node chay/perf-10-4-mang-nginx/02-compression-cpu-vs-bytes.mjs</code>). So sánh dòng 4 (<code>Dynamic brotli q=4</code>), dòng 5 (<code>Dynamic brotli q=11 (TRAP)</code>) và dòng 6 (<code>Pre-compressed br q=11</code>). Ghi lại số byte tiết kiệm thêm của <code>q=11</code> đổi lấy mức sụt giảm RPS trên máy của bạn.</li>
  <li>Chạy Demo 3 (<code>node chay/perf-10-4-mang-nginx/03-http11-vs-http2-multiplexing.mjs</code>). Đổi <code>SERVER_RTT_MS</code> từ <code>25</code> lên <code>60</code> (giả lập VPS ở vùng xa hơn) rồi chạy lại: kiểm chứng khoảng cách tổng thời gian tải giữa HTTP/1.1 (4 đợt) và HTTP/2 (1 đợt) giãn rộng ra thế nào trong khi số kết nối TCP vẫn là <code>6</code> vs <code>1</code>.</li>
  <li>Chạy Demo 4 (<code>node chay/perf-10-4-mang-nginx/04-timeout-chain-cascade.mjs</code>) và xác nhận BEFORE ra <code>524x16</code> kèm <code>ZombieDone = 16</code> còn AFTER ra <code>504x16</code> kèm <code>ZombieDone = 0</code>. Sau đó viết bảng bậc thang timeout 4 tầng cho chính API LabFlow / đồ án cuối khoá của bạn (Cloudflare &rarr; nginx &rarr; Express/Spring &rarr; PostgreSQL <code>statement_timeout</code>) cùng danh sách các route cần <code>proxy_buffering off;</code> hoặc đẩy sang job nền.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script chạy thoát mã 0 trên <code>127.0.0.1</code>, bạn có số đo riêng khi thử bóp <code>maxSockets: 4</code> vs <code>32</code> ở Demo 1, kiểm chứng được vực thẳm CPU của <code>br q=11</code> ở Demo 2, thấy khoảng cách nới rộng khi <code>SERVER_RTT_MS = 60</code> ở Demo 3, và đạt <code>ZombieDone = 0</code> ở Demo 4 kèm bảng xếp lồng timeout cho dự án của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Upstream keep-alive (Tái dùng kết nối tới máy đích)</span><span class="v">Giữ các socket TCP sống ấm giữa reverse proxy (nginx) và backend bằng bộ ba HTTP/1.1 + <code>upstream { keepalive N; }</code> + xoá header <code>Connection</code>.</span></div>
<div class="kv"><span class="k"><code>TIME_WAIT</code> &amp; Ephemeral ports (Cổng tạm)</span><span class="v">Socket TCP vừa đóng còn nằm chờ ~60 giây trong <code>TIME_WAIT</code>; thiếu keep-alive ở RPS cao làm cạn cổng tạm và gây lỗi <code>502</code>.</span></div>
<div class="kv"><span class="k">Keep-alive timeout race (Đua hết hạn giữ kết nối)</span><span class="v">Lỗi <code>502 Bad Gateway</code> lác đác khi backend (Node.js mặc định 5s) đóng socket rảnh đúng khoảnh khắc nginx (mặc định 60s) vừa bơm request mới lên đó.</span></div>
<div class="kv"><span class="k">Dynamic vs Pre-compressed / <code>gzip_static</code> &amp; <code>brotli_static</code> (Nén động vs Nén sẵn)</span><span class="v">Nén động mỗi request đốt CPU server (chỉ giữ gzip 4&ndash;6 / brotli q=4); nén sẵn lúc build đạt mức nén tối đa mà CPU lúc chạy gần bằng 0 (<code>gzip_static on;</code> có sẵn trong nginx chuẩn, còn <code>brotli_static on;</code> cần cài thêm mô-đun <code>ngx_brotli</code> hoặc giao cho Cloudflare).</span></div>
<div class="kv"><span class="k">HTTP/2 multiplexing (Ghép kênh HTTP/2)</span><span class="v">Gửi nhiều luồng request/response song song trên cùng một kết nối TCP duy nhất, xoá nút thắt 6 kết nối của trình duyệt ở HTTP/1.1.</span></div>
<div class="kv"><span class="k">Head-of-Line (HoL) blocking (Nghẽn đầu hàng)</span><span class="v">HTTP/1.1 làm request đứng sau chờ phản hồi chậm trên cùng socket; HTTP/2 gỡ nghẽn tầng ứng dụng nhưng vẫn chịu nghẽn tầng TCP khi rớt gói (HTTP/3/QUIC giải quyết).</span></div>
<div class="kv"><span class="k">Timeout nesting (Xếp lồng giới hạn thời gian)</span><span class="v">Đặt đồng hồ timeout nhỏ dần từ ngoài vào trong (Cloudflare &gt; nginx &gt; App &gt; DB) để tầng trong cùng huỷ trước và không sinh việc thừa.</span></div>
<div class="kv"><span class="k">Zombie work (Công việc zombie)</span><span class="v">Tác vụ CPU/truy vấn CSDL phía backend vẫn tiếp tục cày tới lúc xong dù proxy biên (vd Cloudflare <code>524</code>) đã ngắt kết nối người dùng từ trước.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mặc định <code>proxy_pass</code> của nginx dùng HTTP/1.0 với <code>Connection: close</code>; luôn cấu hình đủ cả ba &mdash; <code>upstream { keepalive N; }</code>, <code>proxy_http_version 1.1;</code> và <code>proxy_set_header Connection &quot;&quot;;</code> &mdash; đồng thời đặt <code>server.keepAliveTimeout</code> của Node.js lớn hơn <code>keepalive_timeout</code> của nginx (Demo 1 giảm bắt tay TCP 109,1&times; và tăng RPS 2,66&times;).</li>
  <li>Nén là phép đổi CPU lấy thời gian truyền mạng di động: dùng nén động <code>gzip</code> mức 4&ndash;5 hoặc <code>brotli</code> mức 4 cho chữ/JSON, chỉ dành <code>brotli</code> mức 11 cho nén sẵn lúc build (nén động <code>q=11</code> làm sập RPS 1.116,5&times; ở Demo 2; lưu ý <code>gzip_static on;</code> có sẵn trong nginx còn <code>brotli_static on;</code> cần mô-đun <code>ngx_brotli</code>), và tuyệt đối không nén ảnh/video JPEG, WebP, PNG, MP4.</li>
  <li>Ghép kênh HTTP/2 giúp trình duyệt kéo hàng chục tài nguyên trong 1 đợt trên 1 kết nối TCP thay vì 4 đợt trên 6 socket (nhanh hơn 3,03&times; ở Demo 3); bật HTTPS/TLS HTTP/2 (<code>h2</code>) + HTTP/3 ở biên công khai (Cloudflare/nginx), còn đoạn nginx &harr; container nội bộ giữ HTTP/1.1 có pool (<code>proxy_pass</code> nginx chuẩn chỉ dùng HTTP/1.0/1.1 tới upstream HTTP và tránh lỗi dính kết nối HTTP/2).</li>
  <li>Luôn xếp lồng timeout chặt từ ngoài vào trong &mdash; <strong>Cloudflare (125s) &gt; nginx <code>proxy_read_timeout</code> (60s) &gt; ngân sách App (25&ndash;30s + <code>AbortController</code>) &gt; PostgreSQL <code>statement_timeout</code> (10&ndash;15s)</strong> &mdash; để dẹp lỗi <code>524</code> bất ngờ và triệt tiêu công việc zombie (Demo 4: 16 &rarr; 0 zombie).</li>
  <li>Đừng nâng timeout API chung lên 300s để che endpoint chậm; đưa các việc chạy lâu hợp lệ (sinh AI, xuất báo cáo lớn) sang stream với <code>proxy_buffering off;</code> hoặc hàng đợi chạy nền.</li>
  <li>Kế tiếp, hãy gộp trọn kiến thức Chương 10 vào thực chiến ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Lab Chương 10 (Bài 10.5)</a> trước khi bước lên tầng trình duyệt với Core Web Vitals ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chương 11 (Bài 11.1)</a>.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs &mdash; HTTP (Keep-Alive, Nén, HTTP/2 &amp; Header)</span><span class="lc-sub">Tài liệu chuẩn về quản lý kết nối Connection, Content-Encoding, Vary và khác biệt HTTP/1.1 vs HTTP/2.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs &mdash; Xử lý lỗi 524 (A Timeout Occurred)</span><span class="lc-sub">Tài liệu chính thức giải thích trần timeout 125 giây của Cloudflare và lý do tác vụ lâu phải stream hoặc chạy nền.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API &mdash; http, http2, zlib &amp; AbortController</span><span class="lc-sub">Tham chiếu trực tiếp server.keepAliveTimeout, server.headersTimeout, http.Agent, node:http2 và tham số Brotli/gzip.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Cách đọc tín hiệu độ trễ, lỗi và bão hoà để phát hiện nút thắt proxy và sập dây chuyền do timeout.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare 18/11/2025 (chính thức)</span><span class="lc-sub">Sự cố thực tế cho thấy giới hạn và thay đổi ở tầng proxy biên tác động tức thì tới toàn bộ lưu lượng thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — 🧪 Lab 10: Host, Containers, Kernel & Proxy Under Load + 🛠 Project Milestone 10|||10.5 — 🧪 Lab chương 10 + 🛠 Mốc dự án 10",
      slug: "perf-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 10 và Mốc dự án 10: chẩn đoán 5 nút thắt tầng hạ tầng trên LabFlow v10.0 (fsync từng request + hàng xóm ồn ào, CFS nr_throttled + điểm mù docker stats trên export phình RAM, bão read syscall 64B + tiến trình con sống ngắn bị ps bỏ lọt, proxy HTTP/1.0 không keep-alive + nén động Brotli q=11, và timeout dây chuyền đảo ngược gây 524 + việc zombie), tối ưu từng thay đổi cô lập v0 → v5, kiểm chứng HTTP/2 + SIGTERM Exit 0, khoá bộ test CI node:test chặn thoái lui hạ tầng và chốt thẻ milestone-10.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Lab &amp; Project Milestone 10</span>
<h2>Diagnose five host, container, kernel and proxy bottlenecks on LabFlow v10.0, prove each fix step by step on the Golden Rule ladder, lock an infrastructure CI guard, and tag Project Milestone 10</h2>
<p class="lead">This capstone lab brings all four lessons of Chapter 10 together inside a realistic OJT / SWP391 work ticket (<strong>PERF-1005</strong>): when application code, SQL queries and caching are already tuned yet staging still collapses under load, you look <em>down</em> the stack. You will expose five infrastructure-layer bottlenecks on <strong>LabFlow v10.0</strong> (<code>Edge &rarr; Proxy &rarr; Containerized Node App</code>), apply <strong>one isolated fix at a time</strong> from <code>v0 &rarr; v5</code>, verify HTTP/2 multiplexing and graceful <code>SIGTERM</code> shutdown (<code>Exit 0</code> vs <code>Exit 137</code>), pass all eight SLO gates, lock an automated <code>node:test</code> infrastructure hygiene guard in CI, and complete <strong>Project Milestone 10</strong>.</p>

<div class="callout ok"><p><strong>🧭 Synthesizing all of Chapter 10:</strong> This lab connects every skill from Chapter 10 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1 Linux performance in 60 seconds</a> (triaging host disk <code>fsync</code> stalls, voluntary context switches and noisy neighbors), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2 Container limits</a> (catching CFS 100 ms CPU quota throttling <code>nr_throttled</code>, escaping the <code>docker stats</code> polling blind spot on memory spikes, and distinguishing <code>SIGTERM &rarr; Exit 0</code> from grace-timeout <code>SIGKILL &rarr; Exit 137</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">10.3 perf, eBPF and bpftrace</a> (spotting kernel syscall storms, catching short-lived child processes that slip past <code>ps</code> with an <code>execsnoop</code> mindset, and reading zero-code log2 latency histograms via <code>diagnostics_channel</code>), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">10.4 Network and proxy</a> (fixing the default HTTP/1.0 upstream keep-alive trap, eliminating dynamic Brotli <code>q=11</code> CPU burn, benchmarking HTTP/1.1 vs HTTP/2 multiplexing, and nesting <code>Edge &gt; Proxy &gt; App AbortController</code> timeouts to kill HTTP <code>524</code> errors and zombie work).</p></div>

<div class="callout ok"><p>↪ Already covered in foundation courses (review quickly if needed): <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux &amp; Bash 5.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">12.3</a> &amp; <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">14.2</a> (load average, slow-host playbook, USE method), <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a> &amp; <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">11.2</a> (container limits and Exit 137), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">8.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">8.3</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">8.4</a> (OOM killer, swap, full disk), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">OS for Developers 8.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">12.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">15.1</a> &amp; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">15.2</a> (cgroups v2, perf, eBPF), <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">4.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">6.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">6.4</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">9.4</a> (timeouts, pre-compression, keep-alive, HTTP/2), and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">10.4</a> &amp; <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">13.2</a>. This lab skips syntax review and puts every layer together under live load.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>Your OJT team at FPT Software (or your SWP391 capstone team building <strong>LabFlow v10.0</strong>) has already fixed Node.js event-loop blockers (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Milestone 6</a>), JVM thread pools (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Milestone 7</a>), PostgreSQL indexes/N+1/pools (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Milestone 8</a>), and Redis/CDN caching (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Chapter 9</a>). You deploy the full stack — <code>Edge Gateway (Cloudflare-style) &rarr; Reverse Proxy (nginx-style) &rarr; Containerized LabFlow API</code> — onto a single 6 GB VPS (just like <code>cuongthai.com</code>). Yet during the staging rehearsal, throughput stalls near <code>80 RPS</code>, <code>p95</code> jumps above <code>210 ms</code>, slow AI report calls explode with <code>HTTP 524</code> timeouts, memory spikes silently during exports, and deployments leave behind <code>Exit 137</code> kills.</p>
<p>A teammate opens a pull request proposing: <em>&ldquo;Node.js is too slow — let&#39;s rewrite the API in Go, turn on dynamic Brotli level 11 to shrink JSON, raise <code>proxy_read_timeout</code> to 300 seconds so 524 disappears, and set <code>--cpus=&quot;4&quot;</code> on our 2-core VPS!&rdquo;</em></p>
<p>The Tech Lead blocks the PR and assigns ticket <strong>PERF-1005</strong> to you: <em>&ldquo;Rewriting the app will not fix synchronous disk flushes, a tight 0.5 vCPU container quota, 8,000 tiny 64-byte kernel reads, short-lived shell spawns, unpooled HTTP/1.0 proxy sockets, dynamic Brotli q=11 burning CPU, or an inverted timeout chain. Measure all five infrastructure fingerprints on LabFlow v10.0, fix <strong>one layer at a time</strong> from <code>v0 &rarr; v5</code>, verify HTTP/2 multiplexing and graceful <code>SIGTERM</code> shutdown, lock an automated <code>node:test</code> CI guard, pass all eight SLO gates, and tag <code>milestone-10</code>.&rdquo;</em></p>
<p><strong>Environment on your machine:</strong> Node.js 22+ (macOS, Linux, or Windows — zero external npm packages required; note that Stage 2 of <code>03-chapter10-slo-gate-solution.mjs</code>, which tests POSIX <code>SIGTERM</code> handlers, requires macOS, Linux, or WSL2 because native Windows terminates child processes immediately on <code>SIGTERM</code> without running JS signal handlers). Every script in <code>chay/perf-10-5-lab/</code> binds strictly to <code>127.0.0.1</code> within the course port range (<code>19710–19717</code>), cleans up temporary files and sockets in <code>finally</code>, and finishes in a few seconds.</p>
<p>Think of LabFlow v10.0 like a <strong>busy pho restaurant at lunch hour</strong> where the chefs already know the recipes by heart, yet orders still crawl out slowly because five building-level flaws are choking the floor: (1) every time a cashier writes a receipt, they lock the safe and walk to the bank (<code>fsync</code> per request) while a construction crew runs a jackhammer on the same power strip (noisy neighbor); (2) the kitchen shares a gas meter that cuts the flame for 80 ms every 100 ms (CFS <code>nr_throttled</code>), while the manager only glances into the pantry once every few minutes and misses huge bulk deliveries (<code>docker stats</code> blind spot); (3) a clerk opens the storage room 500 times carrying one napkin per trip (64-byte <code>read</code> syscalls) and hires a temp runner for 8 ms per order (short-lived subprocess storm); (4) the front counter hangs up the intercom after every single bowl and re-dials (HTTP/1.0 <code>Connection: close</code>) while vacuum-sealing every takeout box with an industrial machine that takes 100 ms (dynamic Brotli <code>q=11</code>); and (5) customers walk out at 2 minutes (Edge <code>524</code>) while the kitchen keeps cooking the dish for 5 minutes and throws it in the trash (inverted timeout chain creating zombie work).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Edge &amp; Proxy (10.4)</span><span class="lz-v"><code>127.0.0.1:19710 &rarr; 19711</code> — HTTP/1.1 vs HTTP/2, upstream keep-alive pool, pre-compressed Brotli q=4 + <code>Vary</code>, nested timeout chain (<code>Edge &gt; Proxy &gt; App</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Kernel &amp; Syscalls (10.3)</span><span class="lz-v">User vs Kernel CPU split, 64B vs 64KB <code>read</code> syscalls, <code>execsnoop</code>-style subprocess detection, zero-code <code>diagnostics_channel</code> log2 histogram.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Container Limits (10.2)</span><span class="lz-v">CFS 100 ms CPU quota (<code>nr_throttled</code>), buffered vs streamed export RAM peak (<code>docker stats</code> polling blind spot), graceful <code>SIGTERM &rarr; Exit 0</code> vs <code>SIGKILL &rarr; Exit 137</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Host OS &amp; Disk (10.1)</span><span class="lz-v">60-second host triage mindset: synchronous <code>fsync</code> per request &amp; voluntary context switches vs 40 ms batched writes, plus isolating noisy neighbors off the web host.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 0 · Triage</span><span class="lz-t">Expose 5 infra fingerprints</span><span class="lz-d">Run starter <code>01</code> on LabFlow <code>v0</code> (<code>19710 &rarr; 19711 &rarr; 19712</code>) to record <code>fsync</code>, <code>nr_throttled</code>, polling blind spot, <code>read</code> syscalls + <code>node -e &quot;&quot;</code> spawns, 0% TCP reuse, Brotli q=11 wall time, and <code>524</code> + zombies.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1 · Golden Rule</span><span class="lz-t">Isolated ladder <code>v0 &rarr; v5</code></span><span class="lz-d">Toggle one infrastructure layer per step (<code>02</code>): <code>v1</code> host disk/neighbor &rarr; <code>v2</code> container CPU/stream &rarr; <code>v3</code> 64 KB cached read/no spawn &rarr; <code>v4</code> keep-alive + pre-br q=4 &rarr; <code>v5</code> nested timeouts.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Protocols &amp; Signals</span><span class="lz-t">HTTP/2 &amp; SIGTERM check</span><span class="lz-d">Benchmark HTTP/1.1 (6 TCP) vs HTTP/2 (1 TCP) on 18 parallel assets and verify graceful <code>SIGTERM &rarr; Exit 0</code> vs grace-timeout <code>Exit 137</code> (<code>03</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · CI Guard</span><span class="lz-t">Lock 4 infra contracts</span><span class="lz-d">Run <code>04-infra-hygiene.test.mjs</code> with <code>node --test</code> to assert keep-alive reuse + <code>keepAliveTimeout &gt; 60s</code>, 0 spawns, low compression CPU + <code>Vary</code>, and 0 <code>524</code>/zombies.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Milestone 10</span><span class="lz-t">8 SLO gates &amp; Git tag</span><span class="lz-d">Pass 8/8 SLO gates, save <code>m10-perf-report.json</code>, add Linux 60s/cgroup/nginx production configs to <code>docs/m10-infra-report.md</code>, update <code>perf-log.md</code>, and tag <code>milestone-10</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete all <strong>five numbered tasks</strong> before opening the reference solution:</p>
<ol>
  <li><strong>Run the starter audit and separate all five infrastructure fingerprints (10.1–10.4):</strong> Execute <code>node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code> and explain why rewriting the API in Go or raising <code>proxy_read_timeout</code> to 300s would fail. Record all five measured fingerprints on <code>v0</code>: (1) <code>52</code> synchronous <code>fsync</code> calls, <code>198</code> voluntary context switches, and <code>2,801</code> involuntary context switches; (2) CFS <code>0.5 vCPU</code> throttling <code>11/16</code> periods (<code>68.8%</code>, <code>627.4 ms</code> frozen) plus export polling seeing <code>0 MB</code> while true peak hit <code>16.0 MB</code>; (3) <code>8,055</code> <code>read</code> syscalls and <code>15</code> short-lived <code>node -e &quot;&quot;</code> spawns (average lifetime <code>55.41 ms</code>, invisible to <code>1 s</code> <code>ps</code>/<code>top</code> polling); (4) <code>80/80</code> new upstream TCP connections (<code>0.0%</code> reuse), <code>keepAliveTimeout = 5000 ms</code>, and <code>1,274.6 ms</code> spent on dynamic Brotli <code>q=11</code>; and (5) inverted timeouts (<code>Edge 210 ms &lt; Proxy 850 ms &lt; App 5000 ms</code>) generating <code>4</code> HTTP <code>524</code> errors and <code>4</code> completed zombie jobs.</li>
  <li><strong>Execute the Golden Rule isolated ladder <code>v0 &rarr; v5</code> (10.1–10.4):</strong> Toggle exactly one fix per step on <code>LabFlow v10.0</code> using identical closed-model load (<code>c=8</code>, <code>80</code> requests/step): <code>v1</code> batched 40 ms audit log + remove noisy neighbor &rarr; <code>v2</code> <code>2.0 vCPU</code> quota + 64 KB streamed export &rarr; <code>v3</code> 64 KB cached read + in-process crypto (<code>0</code> spawns) &rarr; <code>v4</code> upstream keep-alive pool (<code>keepAliveTimeout=65s</code>) + pre-compressed Brotli <code>q=4</code> &rarr; <code>v5</code> nested timeouts (<code>Edge 500 &gt; Proxy 300 &gt; App AbortController 140 ms</code>). Explain why <code>p99</code> stayed pinned above <code>213 ms</code> throughout <code>v0–v4</code> until <code>v5</code> fixed the inverted timeout chain, and compare the <code>diagnostics_channel</code> log2 histogram before vs after.</li>
  <li><strong>Verify HTTP/2 multiplexing &amp; container graceful shutdown (10.4 &amp; 10.2):</strong> Measure 18 parallel assets (<code>18 ms</code> simulated RTT) over HTTP/1.1 (<code>maxSockets: 6</code>) versus HTTP/2 (<code>1</code> multiplexed TCP connection) and verify why edge traffic benefits from HTTP/2 while internal nginx-to-app links usually stay on pooled HTTP/1.1. Reproduce both container stop paths (on macOS, Linux, or WSL2 so POSIX <code>SIGTERM</code> handlers run): ignoring <code>SIGTERM</code> until grace timeout triggers <code>SIGKILL</code> (<code>Exit 137</code>) versus catching <code>SIGTERM</code> and closing the HTTP server cleanly (<code>Exit 0</code>).</li>
  <li><strong>Pass the 8-gate SLO check &amp; lock an automated CI infrastructure guard (10.1–10.4):</strong> Run <code>03-chapter10-slo-gate-solution.mjs</code> to achieve <code>8/8 PASS</code> and emit <code>m10-perf-report.json</code>. Run <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> (<code>4/4 pass</code>), then verify with <code>BREAK_INFRA=1</code> that all four regression guards turn red immediately.</li>
  <li><strong>Prepare production Linux/Docker/nginx configs &amp; tag Project Milestone 10:</strong> Translate your lab fixes into real VPS artifacts — a 60-second host capture script, hardened <code>docker-compose.yml</code> resource/grace limits plus a Node.js <code>SIGTERM</code> handler, and an <code>nginx.conf</code> block with upstream keep-alive, standard <code>gzip</code> (level 5) + <code>gzip_vary on</code> (enable <code>brotli_static</code> only when nginx has the external <code>ngx_brotli</code> module), and nested timeouts (separate regular <code>/api/</code> from SSE (Server-Sent Events — one-way server-to-browser streaming over HTTP) <code>/api/ai/stream</code>) — commit <code>docs/m10-infra-report.md</code> and <code>perf-log.md</code>, and tag <code>milestone-10</code>.</li>
</ol>

<div class="callout danger"><p><strong>Safety &amp; legal reminder (mandatory):</strong> Every runnable script in this lab binds strictly to <code>127.0.0.1</code> on ports <code>19710–19717</code> (inside this course&#39;s reserved range), includes an automatic safety exit timer, and removes all temporary files and sockets in <code>finally</code>. Never run load tests, <code>perf</code>/eBPF probes, or timeout stress tests against third-party servers or production hosts without explicit written approval (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real on <code>127.0.0.1:19710–19712</code>)</h3>
<p>The starter script <code>chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code> imports the shared 3-tier stack <code>chay/perf-10-5-lab/labflow-v10-stack.mjs</code>, starts <code>Edge (19710) &rarr; Proxy (19711) &rarr; App (19712)</code> with all five bottlenecks active (<code>v0</code>), attaches zero-code <code>diagnostics_channel</code> subscribers (<code>CH_REQ</code> and <code>CH_SPAWN</code>), runs an 8-worker closed-model load (<code>80</code> requests), and prints all five infrastructure fingerprints:</p>

<pre><code class="language-javascript">// chay/perf-10-5-lab/01-chapter10-triage-starter.mjs (core excerpt — full file in chay/perf-10-5-lab/)
const reqSamples = [];
const spawnDurations = [];
CH_REQ.subscribe((msg) =&gt; reqSamples.push(msg.durMs));
CH_SPAWN.subscribe((msg) =&gt; spawnDurations.push(msg.durMs));

const stack = await startLabFlowV10Stack({
  edgePort: 19710, proxyPort: 19711, appPort: 19712,
  fixDiskAndNeighbor: false, fixContainerLimits: false,
  fixKernelAndSpawn: false, fixProxyKeepAliveAndComp: false,
  fixTimeoutChain: false,
});

// Periodic polling simulator (misses sub-second export RAM spikes like docker stats)
const pollTimer = setInterval(() =&gt; {
  pollAllocSamples.push(Number(stack.counters.exportCurAllocMB.toFixed(1)));
}, 500);

const res = await runMixedInfraLoad({
  edgePort: stack.edgePort, concurrency: 8, requestsPerWorker: 10, includeSlowReport: true,
});
// Prints: RPS/p50/p95/p99, fsync+vol/involCtx, CFS nr_throttled+PollMax vs TruePeak,
// readSyscalls+execsnoop spawns, upstreamNewTCP+Brotli q11, HTTP 524+Zombies, log2 histogram</code></pre>

<p>Run the starter script on your machine:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node 26.8.1, single run — your exact millisecond numbers will differ):</p>
<div class="out">=== LABFLOW v10.0 TRIAGE STARTER (v0 — ALL 5 INFRASTRUCTURE BOTTLENECKS) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model load (c=8, 80 reqs)

[Overall v0 Baseline — Edge -&gt; Proxy -&gt; App on 127.0.0.1:19710-&gt;19711-&gt;19712]
RPS=79.8 | p50=60.5ms | p95=212.3ms | p99=235.2ms | statuses={"200":76,"524":4}
Route p95: audit=108.7ms | catalog=235.2ms | export=195.5ms | report=222.2ms

[Fingerprint 1 — 10.1 Host Disk fsync &amp; Context Switches]
fsyncCalls=52 | volCtxSwitches=198 | involCtxSwitches=2801

[Fingerprint 2 — 10.2 Container CFS Throttling &amp; docker stats Blind Spot]
vCPU=0.5 | nr_throttled=11/16 (68.8%) | throttled_time=627.4ms
Export alloc: PollMax(500ms)=0MB (polls=[0,0]) vs TruePeak=16.0MB

[Fingerprint 3 — 10.3 Kernel Syscalls &amp; Short-Lived Subprocess Storm (execsnoop)]
readSyscalls=8055 | UserCPU=1573.9ms | SysCPU=164.9ms (Kernel=9.5%)
execsnoop_hook_caught=15 short-lived node -e "" spawns (avg_life=55.41ms -&gt; missed by 1s ps/top polling)

[Fingerprint 4 — 10.4a Proxy Upstream Keep-Alive Trap &amp; Dynamic Brotli q=11]
proxyReqs=80 | upstreamNewTCP=80 (reuse=0.0%) | compWall=1274.6ms | keepAliveTimeout=5000ms

[Fingerprint 5 — 10.4b Inverted Timeout Chain (Edge &lt; Proxy) &amp; Zombie Work]
Timeouts: Edge=210ms &lt; Proxy=850ms &lt; App=5000ms
HTTP_524=4 | HTTP_504=0 | ZombieWorkCompleted=4 | AbortedCleanly=0

[Zero-Code diagnostics_channel Latency Histogram (eBPF bpftrace hist() style)]
  [  4,   8) ms |   40 | @@@@@@@@@@@@@@@@@@@@@@@@
  [  8,  16) ms |    2 | @
  [ 16,  32) ms |    9 | @@@@@
  [ 32,  64) ms |   15 | @@@@@@@@@
  [ 64, 128) ms |   10 | @@@@@@
  [256, 512) ms |    4 | @@</div>

<p>Read those five blocks carefully: not a single database query ran, yet the stack limped at <code>79.8 RPS</code> with <code>p95 = 212.3 ms</code> and <code>4</code> HTTP <code>524</code> failures. Also pay close attention to Fingerprint 1: while <code>volCtxSwitches=198</code> comes from the process voluntarily yielding CPU to wait on synchronous disk <code>fsync</code> I/O, the very high <code>involCtxSwitches=2801</code> (involuntary context switches) signals that the OS kernel forcibly preempted our process off the CPU because of heavy CPU contention from the noisy-neighbor workload. Notice how every single tool blind spot from Chapter 10 showed up simultaneously: periodic polling saw <code>[0,0] MB</code> while real export allocations peaked at <code>16.0 MB</code>; <code>15</code> child processes lived only <code>55.41 ms</code> on average (invisible to <code>1 s</code> <code>ps</code>/<code>top</code> polling); the proxy opened <code>80</code> fresh TCP connections for <code>80</code> requests; dynamic Brotli <code>q=11</code> burned <code>1,274.6 ms</code> of compression wall time; and all <code>4</code> timed-out reports kept running to completion as zombie work after Edge had already dropped the user.</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Try fixing <code>labflow-v10-stack.mjs</code> layer by layer first. Only read Tier 1 when stuck, then Tier 2, then Tier 3.</p>

<div class="callout warn">
  <p><strong>Tier 1 — Direction of diagnosis (which layer owns which symptom):</strong></p>
  <ul>
    <li>High <code>fsyncCalls</code> + high voluntary context switches (I/O wait) and surging involuntary context switches (<code>involCtxSwitches</code> from noisy-neighbor CPU preemption) belong to <strong>Host Disk I/O &amp; CPU Contention (10.1)</strong>; never sync the log file on every HTTP request unless you are writing a database WAL.</li>
    <li><code>nr_throttled &gt; 0</code> and <code>PollMax=0MB vs TruePeak=16MB</code> belong to <strong>Container Limits (10.2)</strong>; read <code>cpu.stat</code> and <code>memory.peak</code> rather than trusting <code>docker stats</code>, and stream large exports instead of allocating whole buffers.</li>
    <li><code>8,055 readSyscalls</code> and <code>15 node -e &quot;&quot;</code> spawns belong to <strong>Kernel &amp; Subprocess Overhead (10.3)</strong>; buffer file reads in 64 KB chunks with TTL caching and replace shell/CLI helpers with in-process APIs.</li>
    <li><code>upstreamNewTCP == proxyReqs</code>, <code>compWall=1274.6ms</code>, and <code>HTTP_524=4 / Zombie=4</code> belong to <strong>Proxy &amp; Timeout Chain (10.4)</strong>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Tier 2 — Exact levers to change one at a time:</strong></p>
  <ul>
    <li><strong><code>v1</code> (10.1):</strong> Append audit lines to an in-memory buffer and flush every <code>40 ms</code>; move batch/build CPU jobs off the web host.</li>
    <li><strong><code>v2</code> (10.2):</strong> Raise the container CPU quota from <code>0.5</code> to <code>2.0 vCPU</code> (or remove multi-thread burst oversubscription) so <code>nr_throttled = 0</code>; stream <code>/api/export/bundle</code> in <code>64 KB</code> chunks (and pipe through Proxy and Edge without buffering).</li>
    <li><strong><code>v3</code> (10.3):</strong> Replace 64-byte <code>fs.readSync</code> loops with a 64 KB buffered read + 1-second TTL cache, and remove <code>execFile(process.execPath, [&#39;-e&#39;, &#39;&#39;])</code> in favor of in-process <code>node:crypto</code>.</li>
    <li><strong><code>v4</code> (10.4a):</strong> Enable <code>http.Agent({ keepAlive: true, maxSockets: 32 })</code> on the proxy with <code>Connection: keep-alive</code>, set <code>appServer.keepAliveTimeout = 65_000</code> and <code>headersTimeout = 66_000</code>, and serve pre-compressed Brotli <code>q=4</code> with <code>Vary: Accept-Encoding</code>.</li>
    <li><strong><code>v5</code> (10.4b):</strong> Enforce strict nesting <code>Edge (500 ms) &gt; Proxy (300 ms) &gt; App AbortController (140 ms)</code> and propagate <code>clientReq.on(&#39;close&#39;)</code> to destroy upstream sockets.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Tier 3 — Near-solution checklist for the CI guard &amp; production configs:</strong></p>
  <ul>
    <li>In <code>04-infra-hygiene.test.mjs</code>, test each contract in isolation by toggling only the targeted flag with <code>!breakInfra</code> so a single regression causes a laser-focused red test.</li>
    <li>In production <code>nginx.conf</code>, remember all three upstream directives together: <code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code>, and <code>proxy_set_header Connection &quot;&quot;;</code> — omitting any one silently reverts to HTTP/1.0 <code>Connection: close</code>.</li>
    <li>In production <code>docker-compose.yml</code>, pair <code>deploy.resources.limits</code> (<code>cpus</code> and <code>memory</code> — Compose v2&#39;s standard equivalent of legacy <code>mem_limit</code>) with <code>stop_grace_period: 25s</code> and a Node.js <code>SIGTERM</code> handler that calls <code>server.close()</code> before exiting with code <code>0</code>.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting <code>docker stats</code>, <code>ps</code>, or raising <code>proxy_read_timeout</code> to 300s hides the real failure instead of fixing it.</strong> Because <code>docker stats</code> samples every 1–2 seconds and <code>ps</code> only sees processes alive at the instant you run it, both miss sub-second <code>16 MB</code> export spikes and <code>55 ms</code> child-process storms completely (returning <code>0 MB</code> and <code>0</code> processes!). Meanwhile, raising nginx <code>proxy_read_timeout</code> above Cloudflare&#39;s 125 s limit guarantees <code>HTTP 524</code> errors and zombie backend work. Always measure with cgroup cumulative counters (<code>cpu.stat</code>, <code>memory.peak</code>), event-driven hooks (<code>execsnoop</code>/<code>diagnostics_channel</code>), and strictly nested timeouts (<code>Edge &gt; Proxy &gt; App &gt; DB</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Enabling nginx upstream keep-alive while leaving Node.js at its default <code>keepAliveTimeout = 5000 ms</code> creates mysterious intermittent <code>502 Bad Gateway</code> errors.</strong> Nginx defaults to keeping idle upstream sockets open for 60 seconds, while Node.js closes idle sockets after 5 seconds. Whenever nginx reuses a socket right as Node sends a TCP <code>FIN</code>, the request fails with <code>502</code>. Always set <code>server.keepAliveTimeout = 65_000</code> and <code>server.headersTimeout = 66_000</code> (strictly greater than nginx&#39;s <code>keepalive_timeout</code>), and verify it automatically in CI (Test 1 of <code>04-infra-hygiene.test.mjs</code>).</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full score</th><th>Evidence required</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Five-layer starter triage (10.1–10.4)</td><td>2.0 pts</td><td>Run <code>01</code> cleanly and document all 5 fingerprints (<code>fsync</code>, <code>nr_throttled</code> + polling blind spot, <code>readSyscalls</code> + <code>execsnoop</code> spawns, <code>0%</code> TCP reuse + Brotli q=11, <code>524</code> + zombies).</td></tr>
    <tr><td>2. Golden Rule isolated ladder <code>v0 &rarr; v5</code></td><td>2.5 pts</td><td>Run <code>02</code> with one layer fixed per step, explain why <code>p99</code> stays pinned until <code>v5</code>, and compare <code>v0</code> vs <code>v5</code> log2 latency histograms.</td></tr>
    <tr><td>3. HTTP/2 multiplexing &amp; graceful <code>SIGTERM</code></td><td>1.5 pts</td><td>Run <code>03</code> Stages 1–2 showing HTTP/2 speedup over HTTP/1.1 (1 TCP vs 6 TCP) and clean <code>Exit 0</code> vs grace-timeout <code>Exit 137</code>.</td></tr>
    <tr><td>4. 8-gate SLO pass &amp; CI infrastructure guard</td><td>2.0 pts</td><td>Achieve <code>8/8 PASS</code> in <code>03</code> (<code>m10-perf-report.json</code>), pass <code>4/4</code> in <code>04-infra-hygiene.test.mjs</code>, and prove <code>BREAK_INFRA=1</code> catches all 4 regressions.</td></tr>
    <tr><td>5. Project Milestone 10 deliverables</td><td>2.0 pts</td><td>Commit production Linux/Docker/nginx configs + <code>docs/m10-infra-report.md</code> + updated <code>perf-log.md</code> + Git tag <code>milestone-10</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>

<h4>Part 1 — Golden Rule isolated ladder <code>v0 &rarr; v5</code> (<code>02-chapter10-golden-ladder-solution.mjs</code>)</h4>
<p>We run the exact same closed-model workload (<code>c=8</code>, <code>80</code> requests per version) across six versions, toggling strictly one infrastructure layer at each step so no improvement is guesswork:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/02-chapter10-golden-ladder-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node 26.8.1, single run):</p>
<div class="out">=== LABFLOW v10.0 GOLDEN RULE LADDER (v0 -&gt; v5, ONE CHANGE AT A TIME) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model (c=8, 80 reqs/step)

Ver | RPS    | p50(ms) | p95(ms) | p99(ms) | Throt | UpTCP | Spawns | PeakMB | 524 | Zombie | Change
----+--------+---------+---------+---------+-------+-------+--------+--------+-----+--------+----------------------------------------------------
v0  |     79 |    71.8 |   212.9 |   241.3 |    17 |    80 |     15 |     16 |   5 |      4 | Baseline (all 5 infra bottlenecks)
v1  |  111.1 |    22.5 |   210.5 |   217.2 |     7 |    80 |     15 |     16 |   5 |      4 | +Fix10.1 Batched audit log + remove noisy neighbor
v2  |  131.1 |    15.8 |   178.2 |   216.3 |     0 |    80 |     15 |    0.1 |   4 |      4 | +Fix10.2 Right-size 2.0 vCPU + stream 64KB export
v3  |  141.1 |      14 |   161.5 |   214.5 |     0 |    80 |      0 |    0.2 |   4 |      4 | +Fix10.3 64KB cached read + remove node -e "" spawn
v4  |  238.9 |    11.5 |    78.4 |   213.7 |     0 |     8 |      0 |    0.2 |   4 |      4 | +Fix10.4a Upstream keep-alive pool + pre-br q=4
v5  |  297.9 |     7.2 |    90.1 |   150.4 |     0 |     8 |      0 |    0.2 |   0 |      0 | +Fix10.4b Nested timeout chain (Edge&gt;Proxy&gt;App Abort)

[Before v0 -&gt; After v5 Delta Summary]
RPS: 79 -&gt; 297.9 (3.8x) | p50: 71.8ms -&gt; 7.2ms | p95: 212.9ms -&gt; 90.1ms
fsyncCalls: 52 -&gt; 0 | readSyscalls: 8055 -&gt; 1 | compWall: 1344.5ms -&gt; 0ms
UpstreamTCP: 80 -&gt; 8 | ExportPeakRAM: 16MB -&gt; 0.2MB | 524: 5 -&gt; 0 | Zombies: 4 -&gt; 0

[v5 App-Layer Zero-Code Latency Histogram (diagnostics_channel)]
  [  0,   1) ms |   67 | @@@@@@@@@@@@@@@@@@@@@@@@
  [  4,   8) ms |    1 | @
  [  8,  16) ms |    1 | @
  [ 16,  32) ms |    2 | @
  [ 32,  64) ms |    5 | @@
  [128, 256) ms |    4 | @</div>

<p>Look at the story each single-layer change tells:</p>
<ul>
  <li><strong><code>v0 &rarr; v1</code> (10.1 Host Disk + Noisy Neighbor):</strong> Eliminating 52 synchronous <code>fsync</code> calls and moving the noisy-neighbor CPU work off the host slashed median latency <code>p50</code> by <strong>3.2&times;</strong> (<code>71.8 &rarr; 22.5 ms</code>) and lifted RPS by <code>+41%</code> (<code>79.0 &rarr; 111.1</code>), yet <code>p95</code> barely moved (<code>210.5 ms</code>) because container throttling, child spawns, and dynamic Brotli <code>q=11</code> still dominated the tail.</li>
  <li><strong><code>v1 &rarr; v2</code> (10.2 Container Quota + Streamed Export):</strong> Right-sizing to <code>2.0 vCPU</code> wiped out CFS throttling (<code>7 &rarr; 0</code>) and streaming <code>/api/export/bundle</code> in 64 KB chunks collapsed export memory peak <strong>80&times;</strong> (<code>16.0 &rarr; 0.1–0.2 MB</code>), dropping <code>p95</code> from <code>210.5 &rarr; 178.2 ms</code>.</li>
  <li><strong><code>v2 &rarr; v3</code> (10.3 Kernel Syscalls + Subprocess Storm):</strong> Replacing 64-byte reads with a cached 64 KB read slashed <code>readSyscalls</code> from <code>8,055 &rarr; 1</code> and dropped child spawns from <code>15 &rarr; 0</code>, trimming <code>p95</code> from <code>178.2 &rarr; 161.5 ms</code> — yet overall <code>p95</code> remained high because dynamic Brotli <code>q=11</code> (<code>1,344.5 ms</code> of compression wall time!) was still acting as the Dominant Bottleneck on <code>/api/catalog/manifest</code>.</li>
  <li><strong><code>v3 &rarr; v4</code> (10.4a Proxy Keep-Alive + Pre-compressed Brotli q=4):</strong> Enabling the upstream keep-alive pool cut new upstream TCP handshakes <strong>10&times;</strong> (<code>80 &rarr; 8</code>) and serving pre-compressed Brotli <code>q=4</code> wiped out <code>1,344.5 ms</code> of dynamic compression burn, cutting <code>p95</code> in half (<code>161.5 &rarr; 78.4 ms</code>) and jumping RPS to <code>238.9</code>. Still, <code>p99</code> stayed glued at <code>213.7 ms</code> with <code>4</code> HTTP <code>524</code> errors and <code>4</code> zombie jobs!</li>
  <li><strong><code>v4 &rarr; v5</code> (10.4b Nested Timeout Chain):</strong> Nesting <code>Edge 500 ms &gt; Proxy 300 ms &gt; App AbortController 140 ms</code> freed the four stuck worker slots cleanly with <code>504</code>, eliminated all remaining <code>524</code> errors (<code>5 &rarr; 0</code> from <code>v0</code>) and all zombie work (<code>4 &rarr; 0</code>), dropped <code>p99</code> to <code>150.4 ms</code>, and lifted final RPS to <strong><code>297.9</code> (<code>3.8&times;</code> faster than <code>v0</code>)</strong>. In the zero-code <code>diagnostics_channel</code> histogram, <strong>67 out of 80</strong> app requests now complete inside <code>[0, 1) ms</code>!</li>
</ul>

<h4>Part 2 — HTTP/2 multiplexing, graceful <code>SIGTERM</code> shutdown &amp; 8-gate SLO check (<code>03-chapter10-slo-gate-solution.mjs</code>)</h4>
<p>Next, script <code>03</code> verifies the remaining two Chapter 10 mechanisms — HTTP/1.1 vs HTTP/2 multiplexing on 18 parallel assets and <code>SIGTERM</code> grace-timeout <code>Exit 137</code> vs clean <code>Exit 0</code> (Stage 2 runs on macOS, Linux, or WSL2; native Windows skips POSIX signal trapping with a notice) — and runs the strict 8-gate SLO check on <code>v5</code>:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code></pre>

<div class="out">=== LABFLOW v10.0 PART 2 — HTTP/2, SHUTDOWN LIFECYCLE &amp; 8-GATE SLO VERIFICATION ===
Host: darwin arm64 | Node v26.8.1

[Stage 1 — 10.4 HTTP/1.1 (6 TCP) vs HTTP/2 Multiplexing (1 TCP) on 18 Assets x 18ms RTT]
HTTP/1.1: 74.4ms (6 TCP conns) | HTTP/2: 28.3ms (1 TCP conn) | Speedup=2.63x

[Stage 2 — 10.2 Container Stop Lifecycle (Grace Timeout 150ms -&gt; SIGKILL 137 vs Clean Exit 0)]
BEFORE (ignore-SIGTERM-grace-timeout): posixExit=137 | signal=SIGKILL | elapsed=153.3ms
AFTER  (graceful-SIGTERM): posixExit=0 | signal=none | elapsed=2.3ms

[Stage 3 — Final v5 8-Gate SLO Verification (127.0.0.1:19713-&gt;19714-&gt;19715)]
v5 Summary: RPS=269.6 | p50=11.3ms | p95=111.7ms | audit_p95=37.8ms | catalog_p95=45.3ms | reuse=90% | 504=4 | 524=0
  [PASS] overall_rps &gt;= 150                   actual=269.6
  [PASS] catalog_p95 &lt; 65ms                   actual=45.3
  [PASS] audit_p95 &lt; 50ms (no fsync/req)      actual=37.8
  [PASS] cfs_nr_throttled == 0                actual=0
  [PASS] export_peak_ram &lt; 2.0MB (streamed)   actual=0.19
  [PASS] execsnoop_spawns == 0                actual=0
  [PASS] upstream_tcp_reuse &gt;= 85%            actual=90
  [PASS] http_524 == 0 &amp;&amp; zombies == 0        actual=524=0,z=0

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 10 TAG
Saved report: chay/perf-10-5-lab/m10-perf-report.json</div>

<p>Notice Stage 1 and Stage 2: HTTP/2 fetched all 18 assets in <code>28.3 ms</code> over <strong>1 single TCP connection</strong> (<code>2.63&times;</code> faster than HTTP/1.1&#39;s <code>74.4 ms</code> across 6 sockets — and on the real Internet with TLS handshakes the win is even larger), while Stage 2 proved that <code>Exit 137</code> does <em>not</em> always mean OOM: ignoring <code>SIGTERM</code> past Docker&#39;s grace period also produces <code>SIGKILL (137)</code> with dropped in-flight requests, whereas handling <code>SIGTERM</code> cleanly exits with code <code>0</code> in <code>2.3 ms</code>.</p>

<h4>Part 3 — Automated CI infrastructure hygiene guard (<code>04-infra-hygiene.test.mjs</code>)</h4>
<p>A performance fix that is not guarded in CI will quietly regress three PRs later. Script <code>04</code> locks four automated contracts using Node&#39;s built-in <code>node:test</code> runner:</p>
<pre><code class="language-bash">node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code></pre>

<div class="out">✔ 1. Proxy keeps upstream TCP connections alive and App keepAliveTimeout &gt; Proxy idle (103.231917ms)
✔ 2. Catalog hot path has 0 child-process spawns and bounded read syscalls (17.277625ms)
✔ 3. Compression avoids dynamic Brotli q=11 CPU burn and emits Vary: Accept-Encoding (18.353584ms)
✔ 4. Nested timeout chain (Edge &gt; Proxy &gt; App AbortController) yields 504 with 0 HTTP 524 and 0 zombies (573.469458ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 818.6155</div>

<h4>Part 4 — Production Linux, Docker Compose &amp; nginx reference configs (illustrative — not executed on macOS authoring host)</h4>
<p>The authoring machine runs macOS without Docker daemon, nginx, or Linux <code>sysstat</code>/<code>cgroupfs</code>; the equivalent runtime behavior was measured in Parts 1–3 above. Copy and adapt these four production templates (60-second Linux/cgroup capture, <code>docker-compose.yml</code>, Node.js <code>SIGTERM</code> + keep-alive handler, and <code>nginx.conf</code>) onto your Linux VPS/staging host for Milestone 10:</p>

<pre><code class="language-bash"># 60-second Linux host &amp; cgroup v2 capture script (run on your Linux VPS/staging host under load)
# Illustrative script — requires Linux sysstat/cgroupfs (not executed on the macOS authoring host)
set -euo pipefail
OUT_DIR="m10-capture-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT_DIR"

uptime                          &gt; "$OUT_DIR/01-uptime.txt"
vmstat 1 10                     &gt; "$OUT_DIR/02-vmstat.txt"  &amp;
iostat -xz 1 10                 &gt; "$OUT_DIR/03-iostat.txt"  &amp;
pidstat -u -w 1 10              &gt; "$OUT_DIR/04-pidstat.txt" &amp;
wait

# Inside a cgroup v2 container (or replace path with /sys/fs/cgroup/system.slice/docker-&lt;id&gt;.scope on the host)
cat /sys/fs/cgroup/cpu.stat     &gt; "$OUT_DIR/05-cgroup-cpu-stat.txt"
cat /sys/fs/cgroup/memory.peak  &gt; "$OUT_DIR/06-cgroup-memory-peak.txt"
echo "Saved 60-second host &amp; cgroup bundle to $OUT_DIR"</code></pre>

<pre><code class="language-yaml"># docker-compose.yml (hardened container limits + graceful shutdown for a 6 GB VPS like cuongthai.com)
# Illustrative config — requires Linux Docker Engine; lifecycle behavior verified in 03 Stage 2 above
services:
  api:
    image: registry.example.com/labflow-api:milestone-10
    deploy:                   # Compose v2 standard limits (equivalent to legacy mem_limit / cpus)
      resources:
        limits:
          cpus: "2.0"         # avoid tight 0.5 vCPU CFS quota throttling (nr_throttled)
          memory: 1536M       # leaves safe headroom for PostgreSQL, Redis, nginx and OS page cache
        reservations:
          memory: 512M
    stop_grace_period: 25s    # allow Express server.close() to drain in-flight requests cleanly (Exit 0)
    environment:
      NODE_OPTIONS: "--max-old-space-size=1024"</code></pre>

<pre><code class="language-javascript">// server-shutdown.mjs (Node.js keepAliveTimeout alignment + graceful SIGTERM -&gt; Exit 0)
// Illustrative production snippet (not run as a standalone daemon on macOS; behavior verified in 03 Stage 2 &amp; 04 Test 1)
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
});

// MUST exceed nginx upstream keepalive_timeout (60s) to eliminate intermittent 502 races
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

let shuttingDown = false;
function handleGracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('Received ' + signal + ', draining in-flight HTTP requests...');

  // Force-exit safety timer stays inside Docker stop_grace_period (25s)
  const forceTimer = setTimeout(() =&gt; {
    console.error('Drain timed out after 20s, forcing exit');
    process.exit(1);
  }, 20_000);
  forceTimer.unref();

  server.close(() =&gt; {
    clearTimeout(forceTimer);
    console.log('HTTP server drained cleanly, exiting 0');
    process.exit(0);
  });
}

process.on('SIGTERM', () =&gt; handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () =&gt; handleGracefulShutdown('SIGINT'));
server.listen(4000, '127.0.0.1');</code></pre>

<pre><code class="language-text"># /etc/nginx/conf.d/labflow-v10.conf (upstream keep-alive + standard gzip + nested timeouts)
# Illustrative nginx config — requires nginx on Linux; equivalent proxy behavior verified in 02 &amp; 04 above
upstream labflow_api {
    server 127.0.0.1:4000;
    keepalive 32;                    # reuse upstream TCP sockets
    keepalive_timeout 60s;           # MUST be shorter than Node appServer.keepAliveTimeout (65s)
}

server {
    listen 443 ssl http2;            # HTTP/2 at the edge for client multiplexing
    gzip on;
    gzip_comp_level 5;               # never max level dynamically
    gzip_vary on;                    # emits Vary: Accept-Encoding for CDN caches
    gzip_min_length 1024;
    gzip_types application/json text/plain text/css application/javascript;
    # Add brotli_static on; only when nginx is built with the external ngx_brotli module

    location /api/ {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";   # REQUIRED or nginx falls back to HTTP/1.0 close
        proxy_connect_timeout 5s;
        proxy_read_timeout 45s;           # nested strictly below Cloudflare 125s (avoids 524)
    }

    location /api/ai/stream {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_buffering off;              # stream SSE chunks immediately to user
        proxy_read_timeout 90s;
    }
}</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Watch the CI guard catch all four regressions live:</strong> Run <code>BREAK_INFRA=1 node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code>. Confirm all 4 tests immediately fail with exact diagnostics (<code>40</code> sockets vs <code>&le; 4</code>, <code>12</code> spawns vs <code>0</code>, <code>~590 ms</code> dynamic Brotli q=11 vs <code>&lt; 30 ms</code>, and <code>4</code> HTTP <code>524</code> errors vs <code>0</code>), mirroring a PR check in GitHub Actions.</li>
  <li><strong>Challenge 2 — Measure the real <code>502</code> keep-alive race:</strong> In a temporary copy of <code>labflow-v10-stack.mjs</code>, set <code>appServer.keepAliveTimeout = 20</code> (20 ms) while keeping the proxy agent at <code>keepAlive: true</code> with <code>30_000 ms</code> idle timeout, pause 25 ms between requests, and watch intermittent <code>502 PROXY_BAD_GATEWAY</code> errors appear — reproducing the exact Node-vs-nginx timeout mismatch from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>.</li>
  <li><strong>Challenge 3 — Run the 60-second Linux capture bundle on a Docker Linux container or VPS:</strong> On your own Linux VM/VPS, capture <code>uptime</code>, <code>vmstat 1 10</code>, <code>iostat -xz 1 10</code>, <code>pidstat -u -w 1 10</code>, <code>cat /sys/fs/cgroup/cpu.stat</code>, and <code>cat /sys/fs/cgroup/memory.peak</code> while running a short k6 load test against your own local staging app, and attach the bundle to <code>docs/m10-infra-report.md</code>.</li>
</ul>

<h3>🛠 Project Milestone 10: Host, Container &amp; Proxy Hardening Report + Infrastructure CI Guard</h3>
<p>Now apply all of Chapter 10 to the <strong>course-long project topic</strong> you registered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and carried through Milestones 6–9. Milestone 10 hardens the infrastructure floor beneath your code, database, and cache before moving to Frontend Core Web Vitals (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chapter 11</a>), Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chapter 12</a>), and the final capstone report (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>).</p>

<h4>What Project Milestone 10 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Your chosen topic</th><th>Chapter 10 deliverables for Milestone 10</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Batch audit log I/O &amp; isolate background jobs · set <code>cpus</code>/<code>memory</code>/<code>stop_grace_period</code> + <code>SIGTERM</code> handler · audit syscalls/spawns on export &amp; catalog routes · configure nginx upstream keep-alive, standard <code>gzip</code> level 5 + <code>Vary</code> (and <code>brotli_static</code> only if <code>ngx_brotli</code> is installed), and nested <code>Edge &gt; nginx &gt; Express AbortController</code> timeouts (with <code>proxy_buffering off</code> for AI assistant SSE).</td></tr>
    <tr><td><strong>Mini Flash-Sale E-commerce</strong></td><td>Verify 0 CFS CPU throttling during checkout bursts · keep product-feed compression pre-built or fast level 4–5 · enforce short nested timeouts on payment-gateway calls so slow gateways return fast <code>504</code> instead of piling up zombie orders and Cloudflare <code>524</code>.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Separate PDF ticket/invoice generation from the web container (avoiding <code>execFile</code> Chromium/wkhtmltopdf storms and OOM <code>Exit 137</code>) · stream exports · tune nginx keep-alive pool for sudden registration spikes.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>Capture 60-second host metrics during simultaneous submission waves (watching disk <code>iowait</code> and <code>nr_throttled</code>) · confirm graceful <code>SIGTERM</code> draining so rolling deploys never drop in-flight exam submissions.</td></tr>
    <tr><td><strong>Community Blog &amp; API (cuongthai.com-style)</strong></td><td>Keep Docker image builds off the 6 GB VPS (preventing OOM <code>Exit 137</code> &amp; full disk) · verify nginx upstream keep-alive + <code>keepAliveTimeout=65s</code> on Express · route long AI features through SSE (<code>proxy_buffering off</code>) or background jobs to never hit Cloudflare&#39;s 125 s <code>524</code> cutoff.</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / own API)</strong></td><td>Run a 60-second host/cgroup checklist under load, harden container limits + <code>SIGTERM</code> shutdown, audit nginx/proxy keep-alive, compression, and nested timeouts, add an automated CI infra guard, and tag <code>milestone-10</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit to Git for Project Milestone 10</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m10-infra-report.md</code> — One-page infrastructure audit &amp; before/after table</div><div class="lz-nsub">Includes 60-second host checklist findings, cgroup <code>cpu.stat</code> / <code>memory.peak</code> evidence, upstream TCP reuse &amp; compression benchmark, and your explicit 4-tier timeout budget table (<code>Edge &gt; Proxy &gt; App &gt; DB</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hardened <code>docker-compose.yml</code> + <code>nginx.conf</code> + <code>SIGTERM</code> handler</div><div class="lz-nsub">Right-sized CPU/RAM limits, <code>stop_grace_period</code>, upstream <code>keepalive</code> + <code>keepAliveTimeout = 65_000</code>, sane compression + <code>Vary</code>, and separate SSE vs regular API timeout blocks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated CI guard (<code>04-infra-hygiene.test.mjs</code> pattern) + <code>m10-perf-report.json</code></div><div class="lz-nsub">Runs on every PR to block keep-alive regressions, subprocess spawns on hot paths, dynamic Brotli q=11, and inverted timeout chains.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Updated <code>perf-log.md</code> + Git tag <code>milestone-10</code></div><div class="lz-nsub">Appends the Chapter 10 Golden Rule ladder numbers (with OS, Node version, and load model) and tags <code>milestone-10</code> ready for Chapter 11 and Chapter 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo; &amp; attacker angle for Milestone 10:</strong> (1) <strong>Real <code>cuongthai.com</code> lessons:</strong> On a single 6 GB VPS (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), building Docker images directly on the VPS triggered OS OOM kills (<code>Exit 137</code>) and swelled build cache to <code>7.6 GB</code> on the same disk as PostgreSQL; on <strong>06/07/2026</strong>, racing deploy runs caused backend <code>Exited (137)</code> + orphan containers; on <strong>18/08/2026</strong>, a wrong Dockerfile (Alpine/musl with glibc Prisma engine) caused ~7 minutes of <code>502</code> errors and another deploy crashed with <code>no space left on device</code> (<code>1.8 GB</code> free); and <strong>Cloudflare&#39;s ~100–125 s timeout (<code>524</code>)</strong> forced long AI work onto streaming or background paths. Moving image builds to the home PC (12 cores / 31 GB), adding a weekly disk-cleanup cron, and using one manual deploy script fixed the host contention cleanly. (2) <strong>Verified public incidents:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> suffered global 5xx errors after a ClickHouse permission change doubled a Bot Management feature file past a hard 200-feature limit in its FL2 Rust proxy (initially mistaken for a DDoS attack); <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> saw an automated scaling action trigger abnormal internal client behavior that congested network devices; <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> shows how noisy load and missing operational guardrails escalate into severe outages; and <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta/Facebook (04/10/2021)</a> lost global reachability for ~6 hours when a backbone capacity command accidentally severed network links and withdrew BGP DNS announcements. (3) <strong>&ldquo;What if…?&rdquo; &amp; attacker angle:</strong> What if an attacker sends slow-drip requests to pin proxy sockets (Slowloris / Slow Read), hammers an uncached dynamic-compression or buffered-export endpoint to trigger OOM <code>Exit 137</code> or CFS CPU starvation, or abuses HTTP/2 stream resets (Rapid Reset) at the edge? Defenses you control today: keep Cloudflare proxying &amp; HTTP/2 flood limits at the edge, cap nginx <code>client_body_timeout</code>/<code>client_header_timeout</code>/<code>limit_conn</code>/<code>limit_req</code>, never run dynamic Brotli <code>q=11</code> or unstreamed multi-megabyte exports, enforce strict nested timeouts with <code>AbortController</code>, and never grant containers <code>--privileged</code> or expose unauthenticated host metrics. You will study edge traffic defense and large-scale operations in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/incident-response">Incident Response</a>, and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 10 — Done when:</strong></p><ul><li>All four scripts in <code>chay/perf-10-5-lab/</code> exit with code <code>0</code>: Starter <code>01</code> exposes all 5 infrastructure fingerprints, Golden Ladder <code>02</code> proves <code>v0 &rarr; v5</code> step by step, Part 2 <code>03</code> outputs <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 10 TAG</code> and writes <code>m10-perf-report.json</code>, and <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> passes <code>4/4</code> (and fails <code>4/4</code> under <code>BREAK_INFRA=1</code>).</li><li>Your project repo contains <code>docs/m10-infra-report.md</code>, hardened <code>docker-compose.yml</code> / <code>nginx.conf</code> / <code>SIGTERM</code> handler, an infrastructure CI guard, updated <code>perf-log.md</code>, and Git tag <code>milestone-10</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Mature SRE and platform teams treat host, container, kernel, and proxy configuration as versioned, tested code — never tribal knowledge left on a VPS:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Co-plot load metrics next to host &amp; cgroup metrics</div><div class="lz-nsub">Every staging load test (k6) sits on the same Grafana timeline as <code>node_exporter</code> (CPU/iowait/retransmits) and cAdvisor (<code>container_cpu_cfs_throttled_periods_total</code>, <code>memory_working_set_bytes</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Separate noisy workloads from latency-sensitive web hosts</div><div class="lz-nsub">CI builds, backups, video transcoding, and heavy exports run on isolated workers or separate nodes so they can never steal CPU, disk IOPS, or RAM from user-facing APIs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Enforce nested timeout budgets &amp; graceful drains in templates</div><div class="lz-nsub">Shared Ingress/nginx and service templates guarantee <code>Edge &gt; Proxy &gt; App &gt; DB</code> timeouts, matched <code>keepAliveTimeout</code>, and <code>preStop</code>/<code>SIGTERM</code> draining for zero-downtime deploys.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Escalate from 60s checklist &rarr; cgroup &rarr; eBPF only when needed</div><div class="lz-nsub">On-call engineers run lightweight host/cgroup checks first, then attach read-only CO-RE eBPF tools (<code>execsnoop</code>, <code>biolatency</code>, <code>runqlat</code>) from the host — never installing compilers or giving app pods <code>--privileged</code>.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Infrastructure-layer triage under load separates engineers who only read application logs from engineers who can own production systems across the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, and <a href="/roadmap/docker">Docker</a> roadmaps:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;Our staging API is slow, but PostgreSQL queries take 2 ms and host CPU is only 20%. Where do you look next?&rdquo;</strong><br><em>Model answer:</em> I run a structured 60-second host and container check (Brendan Gregg&#39;s checklist + USE): inspect Linux load average and <code>vmstat</code>/<code>iostat</code> for disk <code>iowait</code>/<code>fsync</code> bottlenecks (10.1), check container <code>cpu.stat</code> for <code>nr_throttled</code> CPU quota throttling even when host CPU is idle (10.2), verify kernel syscall/subprocess overhead (10.3), and inspect nginx upstream keep-alive, compression level, and timeout logs (10.4).<br><em>Follow-up &ldquo;why&rdquo;:</em> Why can <code>p99</code> spike while host CPU is 80% idle? Because a tight container <code>cpu.max</code> (e.g., <code>0.5 vCPU</code>) freezes all threads in the container for the rest of a 100 ms CFS period the moment a multi-thread burst burns 50 ms of CPU.<br><em>Common mistake:</em> Immediately blaming Node.js/Java or proposing a rewrite without checking cgroup throttling, disk I/O, or proxy settings.</li>
  <li><strong>Junior (1–2 years) — &ldquo;A container keeps dying with <code>Exit 137</code>, yet <code>docker stats</code> only showed 40% RAM usage right before the crash. How is that possible?&rdquo;</strong><br><em>Model answer:</em> Two reasons: first, <code>docker stats</code> polls every 1–2 seconds and easily misses sub-second memory spikes (such as an unstreamed export allocating large native Buffers, as our starter showed: <code>PollMax=0 MB</code> vs <code>TruePeak=16 MB</code>) — check cgroup <code>memory.peak</code>, <code>memory.events</code> (<code>oom_kill</code>), and <code>dmesg -T</code>. Second, <code>Exit 137</code> means <code>SIGKILL (128+9)</code>, which is also sent by Docker when a container ignores <code>SIGTERM</code> past <code>stop_grace_period</code> (<code>OOMKilled: false</code> in <code>docker inspect</code>).<br><em>Follow-up &ldquo;why&rdquo;:</em> Why didn&#39;t <code>--max-old-space-size</code> prevent an OOM kill on a Node.js export? Because <code>Buffer</code> allocations live in native off-heap memory (<code>external</code> / RSS), outside V8&#39;s JavaScript heap.<br><em>Common mistake:</em> Assuming every <code>Exit 137</code> is an OOM kill without checking <code>docker inspect --format &#39;{{.State.OOMKilled}}&#39;</code>.</li>
  <li><strong>Mid-level (2–3 years) — &ldquo;After putting nginx in front of our Node.js API, we see high CPU, lots of <code>TIME_WAIT</code> sockets, and occasional <code>502 Bad Gateway</code> errors under load. What happened?&rdquo;</strong><br><em>Model answer:</em> By default, nginx <code>proxy_pass</code> speaks HTTP/1.0 with <code>Connection: close</code>, opening a new upstream TCP handshake for every single request (<code>0%</code> reuse in Lab <code>v0</code>). Fixing it requires all three directives: <code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code>, and <code>proxy_set_header Connection &quot;&quot;;</code>. Then, to eliminate intermittent <code>502</code> races, Node&#39;s <code>server.keepAliveTimeout</code> must be set higher than nginx&#39;s upstream <code>keepalive_timeout</code> (e.g., <code>65 s</code> vs <code>60 s</code>, plus <code>headersTimeout = 66 s</code>).<br><em>Follow-up &ldquo;why&rdquo;:</em> Why do we usually keep HTTP/2 at the edge (Cloudflare/nginx) but stick to pooled HTTP/1.1 between nginx and internal backend containers? HTTP/2 saves browser round trips over high-RTT Internet links, while internally a single persistent HTTP/2 TCP connection can pin all load to one backend replica during autoscaling.<br><em>Common mistake:</em> Adding <code>keepalive 32;</code> in <code>upstream</code> while forgetting <code>proxy_http_version 1.1;</code> and <code>proxy_set_header Connection &quot;&quot;;</code>.</li>
  <li><strong>Senior / SRE (3+ years) — &ldquo;Users report Cloudflare <code>524</code> errors on an AI report route, and the database still gets hammered even after clients give up. How do you fix the timeout chain and inspect hidden kernel bottlenecks safely?&rdquo;</strong><br><em>Model answer:</em> Enforce strict timeout nesting: <code>Cloudflare (125 s) &gt; nginx proxy_read_timeout (e.g., 45–60 s) &gt; App AbortController budget (e.g., 25–30 s) &gt; DB statement_timeout (10–15 s)</code>, and propagate client disconnects so the app aborts work immediately instead of running zombie tasks (<code>v5</code> dropped both <code>524</code> and zombies to <code>0</code>). For genuinely long AI tasks, switch to SSE with <code>proxy_buffering off</code> or an async job queue. If user-space profilers still show a blind spot, run low-overhead kernel tools from the host (<code>perf record -F 99</code> or read-only CO-RE eBPF tools like <code>execsnoop</code>/<code>biolatency</code>) with strict privilege boundaries (never <code>--privileged</code> containers, never <code>printf()</code> on hot kernel hooks).<br><em>Follow-up &ldquo;why&rdquo;:</em> Why is <code>bpftrace hist()</code> (or an in-memory log2 histogram) orders of magnitude safer than <code>strace</code> in production? Because aggregating in kernel maps avoids waking user space and printing on every single syscall, minimizing the observer effect.<br><em>Common mistake:</em> Increasing <code>proxy_read_timeout</code> to 300 seconds — which is wider than Cloudflare&#39;s 125 s edge timeout and guarantees <code>524</code> errors plus zombie pile-ups.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four scripts of Lab 10.5 on your machine (Node 22+, no external installs):</strong> Execute <code>node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code>, <code>node chay/perf-10-5-lab/02-chapter10-golden-ladder-solution.mjs</code>, <code>node chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code>, and <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code>. Confirm every command exits with code <code>0</code> and writes <code>chay/perf-10-5-lab/m10-perf-report.json</code>.</li>
    <li><strong>Prove the CI guard catches regressions live:</strong> Run <code>BREAK_INFRA=1 node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> and confirm all 4 assertions fail with clear diagnostics (40 upstream sockets, 12 spawns, high Brotli q=11 wall time, and 4 HTTP 524s). Re-run without <code>BREAK_INFRA=1</code> to see <code>4/4 pass</code> again.</li>
    <li><strong>Break one SLO gate on purpose:</strong> Temporarily set <code>fixProxyKeepAliveAndComp: false</code> in <code>chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code> Stage 3, run script <code>03</code>, and verify <code>upstream_tcp_reuse &gt;= 85%</code> and <code>catalog_p95 &lt; 65ms</code> flip <code>Final Verdict</code> to <code>FAIL</code>. Restore <code>true</code> and re-run to confirm <code>8/8 PASS</code>.</li>
    <li><strong>Complete Project Milestone 10 &amp; continue:</strong> Commit <code>docs/m10-infra-report.md</code>, hardened <code>docker-compose.yml</code> and <code>nginx.conf</code>, your CI hygiene test, and updated <code>perf-log.md</code>, tag <code>milestone-10</code>, then take <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-6-quiz">Chapter 10 Quiz (10.6)</a> before moving on to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chapter 11 — Frontend performance essentials</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All four commands in <code>chay/perf-10-5-lab/</code> exit <code>0</code>, <code>m10-perf-report.json</code> records <code>&quot;verdict&quot;: &quot;PASS&quot;</code> on 8/8 gates, you verified both <code>BREAK_INFRA=1</code> and toggling <code>fixProxyKeepAliveAndComp: false</code> trigger red failures before restoring green, and your course project repo carries tag <code>milestone-10</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">60-Second Host Checklist</span><span class="v">Brendan Gregg&#39;s rapid sequence (<code>uptime</code>, <code>dmesg</code>, <code>vmstat</code>, <code>mpstat</code>, <code>pidstat</code>, <code>iostat</code>, <code>free</code>, <code>sar</code>, <code>top</code>) to classify host CPU, disk, memory, or network saturation under load.</span></div>
  <div class="kv"><span class="k">CFS Quota Throttling (<code>nr_throttled</code>)</span><span class="v">Linux cgroups freezing a container for the remainder of a 100 ms period once its CPU quota is spent, spiking <code>p99</code> even when the host has idle cores.</span></div>
  <div class="kv"><span class="k">Polling Blind Spot (<code>docker stats</code> vs <code>memory.peak</code>)</span><span class="v">Coarse 1–2 s terminal polling misses sub-second memory allocations and short-lived processes; cgroup high-water marks and event hooks capture them accurately.</span></div>
  <div class="kv"><span class="k"><code>Exit 137</code> (OOM vs Grace Timeout)</span><span class="v">POSIX exit code <code>128 + 9 (SIGKILL)</code>, caused either by the OOM killer hitting <code>memory.max</code> or Docker force-killing a container that ignored <code>SIGTERM</code>.</span></div>
  <div class="kv"><span class="k">Kernel Syscall &amp; Subprocess Storm</span><span class="v">Excessive tiny system calls (e.g., 64-byte reads) or rapid short-lived child spawns that burn kernel CPU and slip past <code>ps</code> unless observed with <code>perf</code> or <code>execsnoop</code>/eBPF.</span></div>
  <div class="kv"><span class="k">Upstream Keep-Alive &amp; <code>502</code> Race</span><span class="v">Reusing TCP sockets between nginx and backend apps via HTTP/1.1 + <code>Connection: &quot;&quot;</code>, with app <code>keepAliveTimeout</code> strictly greater than nginx&#39;s idle timeout.</span></div>
  <div class="kv"><span class="k">Compression CPU Trade-off</span><span class="v">Dynamic max-level compression (Brotli <code>q=11</code>) crushes server RPS for negligible byte savings; use fast dynamic levels (<code>q=4</code>/gzip 5) or pre-compress static assets with <code>Vary: Accept-Encoding</code>.</span></div>
  <div class="kv"><span class="k">Nested Timeout Chain &amp; Zombie Work</span><span class="v">Setting <code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code> timeouts so slow calls fail fast with <code>504</code> and abort work instead of producing Cloudflare <code>524</code> errors and wasted backend execution.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>When code, SQL, and caching are already tuned, bottlenecks hide in the four layers underneath: host disk/noisy neighbors (10.1), container CPU/memory limits (10.2), kernel syscalls/short-lived spawns (10.3), and proxy keep-alive/compression/timeout chains (10.4).</li>
  <li>On LabFlow v10.0, fixing one infrastructure layer at a time along the Golden Rule ladder (<code>v0 &rarr; v5</code>) lifted throughput <strong><code>3.8&times;</code></strong> (<code>79.0 &rarr; 297.9 RPS</code>), cut median latency <strong><code>10.0&times;</code></strong> (<code>71.8 &rarr; 7.2 ms</code>), cut <code>p95</code> from <code>212.9 &rarr; 90.1 ms</code>, wiped out <code>fsync</code> calls (<code>52 &rarr; 0</code>), CFS throttling (<code>17 &rarr; 0</code>), child spawns (<code>15 &rarr; 0</code>), export RAM spikes (<code>16 &rarr; 0.2 MB</code>), upstream TCP handshakes (<code>80 &rarr; 8</code>), HTTP <code>524</code>s (<code>5 &rarr; 0</code>), and zombie jobs (<code>4 &rarr; 0</code>).</li>
  <li>Never trust coarse polling (<code>docker stats</code>, <code>ps</code>) alone during a load test: rely on cgroup cumulative counters (<code>cpu.stat</code>, <code>memory.peak</code>), zero-code histograms (<code>diagnostics_channel</code> / <code>bpftrace hist()</code>), and event-driven process tracing (<code>execsnoop</code>).</li>
  <li>Always verify HTTP/2 at the edge (<code>2.63&times;</code> faster on 18 parallel assets over 1 TCP connection) while keeping pooled HTTP/1.1 internally, and handle <code>SIGTERM</code> cleanly so deploys exit <code>0</code> rather than hitting <code>SIGKILL (137)</code>.</li>
  <li>Enforce strict timeout nesting (<code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code>) and match Node <code>keepAliveTimeout = 65_000</code> above nginx&#39;s 60 s idle timeout to eliminate both <code>524</code> zombie cascades and intermittent <code>502</code> races.</li>
  <li>Lock infrastructure hygiene permanently in CI with automated <code>node:test</code> assertions (<code>04-infra-hygiene.test.mjs</code>), commit your Milestone 10 report and production configs, and tag <code>milestone-10</code>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method &amp; Linux Performance</span><span class="lc-sub">The authoritative host triage framework (Utilization, Saturation, Errors) and 60-second Linux checklist.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs (Whole-System &amp; Kernel)</span><span class="lc-sub">How to capture user-space and kernel stacks together with perf and eBPF when in-app profilers hit a blind spot.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Error 524: A Timeout Occurred</span><span class="lc-sub">Official reference on Cloudflare&#39;s 125-second origin response cutoff and how to prevent 524 cascades.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Keep-Alive, Compression, HTTP/2)</span><span class="lc-sub">Reference for Connection keep-alive, Content-Encoding, Vary headers, and HTTP/2 multiplexing semantics.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — November 18, 2025 Outage Postmortem</span><span class="lc-sub">Real production postmortem showing how a hard proxy resource limit caused global 5xx errors initially mistaken for DDoS.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the December 7, 2021 US-EAST-1 Event</span><span class="lc-sub">Official incident report on how an automated scaling operation triggered internal network congestion across services.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Lab &amp; Mốc dự án 10</span>
<h2>Chẩn đoán năm nút thắt tầng máy chủ, container, nhân hệ điều hành và proxy trên LabFlow v10.0, chứng minh từng bản sửa theo bậc thang Luật vàng, khoá chốt chặn CI hạ tầng và chốt Mốc dự án 10</h2>
<p class="lead">Bài lab tổng hợp này gom trọn bốn bài dạy của Chương 10 vào một phiếu việc thực tế kiểu OJT / SWP391 (<strong>PERF-1005</strong>): khi mã ứng dụng, truy vấn SQL và cache đều đã gọn mà bản staging vẫn sập dưới tải, bạn phải nhìn <em>xuống</em> tầng dưới. Bạn sẽ phơi bày năm nút thắt tầng hạ tầng trên <strong>LabFlow v10.0</strong> (<code>Edge &rarr; Proxy &rarr; Container API Node.js</code>), sửa <strong>từng thay đổi cô lập một</strong> từ <code>v0 &rarr; v5</code>, kiểm chứng ghép kênh HTTP/2 cùng quy trình tắt tử tế <code>SIGTERM</code> (<code>Exit 0</code> vs <code>Exit 137</code>), vượt đủ tám cổng SLO (Service Level Objective — mục tiêu mức dịch vụ), khoá bộ test tự động <code>node:test</code> chống thoái lui hạ tầng trên CI và chốt <strong>Mốc dự án 10</strong>.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 10:</strong> Bài lab nối liền toàn bộ kỹ năng của Chương 10 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">10.1 Hiệu năng Linux trong 60 giây</a> (phân loại nút thắt <code>fsync</code> đĩa đồng bộ, chuyển ngữ cảnh tự nguyện và hàng xóm ồn ào), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2 Giới hạn container</a> (bắt lỗi bóp CPU theo cửa sổ CFS 100 ms <code>nr_throttled</code>, phá điểm mù lấy mẫu của <code>docker stats</code> trên đợt export phình RAM, và phân biệt <code>SIGTERM &rarr; Exit 0</code> với quá hạn dừng <code>SIGKILL &rarr; Exit 137</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">10.3 perf, eBPF và bpftrace</a> (soi bão lời gọi hệ thống <code>read</code> 64 byte, bắt bão tiến trình con sống ngắn bị <code>ps</code> bỏ lọt bằng tư duy <code>execsnoop</code>, và đọc biểu đồ phân bố log2 không sửa code handler qua <code>diagnostics_channel</code>), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">10.4 Mạng và proxy</a> (gỡ bẫy mặc định HTTP/1.0 không keep-alive giữa proxy và upstream, dập bão CPU do nén động Brotli <code>q=11</code>, đo ghép kênh HTTP/1.1 vs HTTP/2, và xếp lồng timeout <code>Edge &gt; Proxy &gt; App AbortController</code> để diệt sạch lỗi <code>524</code> cùng việc zombie).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền (mở xem lại nhanh nếu cần): <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux &amp; Bash 5.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">12.3</a> &amp; <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">14.2</a> (tải trung bình, sách công thức máy chậm, phương pháp USE), <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a> &amp; <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">11.2</a> (giới hạn container và mã 137), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">8.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">8.3</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">8.4</a> (OOM killer, swap, đầy đĩa), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">Hệ điều hành cho lập trình viên 8.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">12.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">15.1</a> &amp; <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">15.2</a> (cgroup v2, perf, eBPF), <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">4.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">6.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">6.4</a> &amp; <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">9.4</a> (timeout, nén sẵn, tái dùng kết nối, HTTP/2), và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">10.4</a> &amp; <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">13.2</a>. Bài lab này không giảng lại cú pháp lẻ mà ghép trọn bốn tầng hạ tầng vào một ca đo tải và tối ưu thực chiến.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Đội <strong>OJT tại FPT Software</strong> (hoặc nhóm đồ án <strong>SWP391</strong> làm <strong>LabFlow v10.0</strong>) đã giải cứu xong vòng lặp sự kiện Node.js ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-7-lab">Mốc dự án 6</a>, thread pool Java ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-6-lab">Mốc dự án 7</a>, truy vấn/pool PostgreSQL ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-6-lab">Mốc dự án 8</a>, và cache Redis/CDN ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Chương 9</a>. Cả đội đưa toàn bộ dây chuyền — <code>Cổng biên Edge (kiểu Cloudflare) &rarr; Reverse Proxy (kiểu nginx) &rarr; Container API LabFlow</code> — lên một VPS 6 GB giống hệt kiến trúc của <code>cuongthai.com</code>. Vậy mà trong buổi tổng duyệt tải trên staging, thông lượng bị ghìm quanh <code>80 RPS</code>, <code>p95</code> vọt quá <code>210 ms</code>, tuyến báo cáo AI nổ lỗi <code>HTTP 524</code>, đợt xuất dữ liệu làm RAM giật đỉnh âm thầm, còn mỗi lần deploy lại rơi ra container chết <code>Exit 137</code>.</p>
<p>Một đồng đội thấy <code>p95</code> cao liền mở PR đề xuất: <em>&ldquo;Node.js chậm quá — viết lại API sang Go đi, bật nén động Brotli mức 11 cho nhẹ JSON, nâng <code>proxy_read_timeout</code> lên 300 giây cho hết lỗi 524, và gắn <code>--cpus=&quot;4&quot;</code> trên VPS 2 nhân cho chạy tẹt ga!&rdquo;</em></p>
<p>Tech Lead chặn PR đó và giao phiếu việc <strong>PERF-1005</strong> cho bạn: <em>&ldquo;Viết lại bằng Go cũng không chữa nổi <code>fsync</code> từng request, hạn mức container <code>0,5 vCPU</code> bị bóp, 8.000 lệnh <code>read</code> 64 byte, tiến trình con sống ngắn, proxy mở lại TCP HTTP/1.0 từng lượt, nén động Brotli mức 11 đốt CPU hay chuỗi timeout đặt ngược. Hãy đo đủ năm dấu vân tay nút thắt hạ tầng trên LabFlow v10.0, sửa <strong>từng tầng một theo Luật vàng</strong> từ <code>v0 &rarr; v5</code>, kiểm chứng ghép kênh HTTP/2 cùng quy trình tắt <code>SIGTERM</code> sạch, khoá bộ test CI <code>node:test</code>, vượt đủ tám cổng SLO rồi gắn thẻ <code>milestone-10</code>.&rdquo;</em></p>
<p><strong>Yêu cầu môi trường trên máy người học:</strong> Node.js 22+ (macOS, Linux hoặc Windows — không cần cài thêm bất kỳ gói npm ngoài nào; riêng Chặng 2 của <code>03-chapter10-slo-gate-solution.mjs</code> kiểm chứng bộ bắt tín hiệu POSIX <code>SIGTERM</code> cần macOS, Linux hoặc WSL2 vì Windows gốc dừng hẳn tiến trình con ngay khi nhận <code>SIGTERM</code> thay vì gọi handler JS). Mọi script trong <code>chay/perf-10-5-lab/</code> chỉ mở cổng cục bộ trên <code>127.0.0.1</code> trong dải riêng của khoá (<code>19710–19717</code>), tự dọn sạch tệp tạm và socket trong <code>finally</code>, và chạy xong trong vài giây.</p>
<p>Hãy hình dung LabFlow v10.0 giống <strong>một quán phở giờ trưa</strong> mà đầu bếp đã thuộc lòng công thức, nồi nước dùng đã chuẩn, nhưng khách vẫn chờ dài cổ vì năm hỏng hóc ở phần mặt bằng và quầy giao hàng: (1) thu ngân cứ in xong mỗi hoá đơn lại khoá két chạy ra ngân hàng gửi giấy (<code>fsync</code> từng request) trong khi đội thợ khoan bê tông cắm chung ổ điện làm sụt áp (hàng xóm ồn ào); (2) khu bếp dùng đồng hồ gas chia suất: hễ 4 bếp bật to quá 50 phút trong mỗi chu kỳ 100 phút thì van tự cắt lửa đứng hình phần còn lại (CFS <code>nr_throttled</code>), còn quản lý cứ mấy phút mới liếc kho một lần nên không bao giờ thấy lúc xe tải đổ hàng đầy ắp kho (điểm mù <code>docker stats</code>); (3) nhân viên chạy vào kho 500 lượt, mỗi lượt chỉ cầm đúng một tờ giấy ăn (<code>read</code> 64 byte) rồi còn gọi thợ ngoài vào bấm dấu mất 8 ms mỗi bát (bão tiến trình con sống ngắn); (4) quầy lễ tân gọi bộ đàm xuống bếp xong là cúp máy dò lại sóng cho bát sau (HTTP/1.0 <code>Connection: close</code>) đồng thời đem hộp phở đi ép chân không bằng máy công nghiệp tốn cả trăm mili-giây (nén động Brotli <code>q=11</code>); và (5) khách ngoài cửa đợi 2 phút đã bỏ đi (Edge <code>524</code>) nhưng bếp không hay biết, vẫn nấu thêm 3 phút nữa rồi đổ bát phở vào thùng rác (chuỗi timeout ngược sinh việc zombie).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Biên &amp; Proxy (10.4)</span><span class="lz-v"><code>127.0.0.1:19710 &rarr; 19711</code> — HTTP/1.1 vs HTTP/2, pool keep-alive tới upstream, nén sẵn Brotli q=4 + <code>Vary</code>, chuỗi timeout lồng nhau (<code>Edge &gt; Proxy &gt; App</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Nhân &amp; Syscall (10.3)</span><span class="lz-v">Tách CPU user vs kernel, <code>read</code> 64B vs 64KB, bắt tiến trình sống ngắn kiểu <code>execsnoop</code>, biểu đồ phân bố log2 không sửa code handler qua <code>diagnostics_channel</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Giới hạn Container (10.2)</span><span class="lz-v">Hạn mức CFS 100 ms (<code>nr_throttled</code>), xuất tệp đệm cả khối vs stream (điểm mù lấy mẫu <code>docker stats</code>), tắt tử tế <code>SIGTERM &rarr; Exit 0</code> vs <code>SIGKILL &rarr; Exit 137</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Máy chủ &amp; Đĩa (10.1)</span><span class="lz-v">Tư duy kiểm tra 60 giây: <code>fsync</code> đồng bộ từng request &amp; chuyển ngữ cảnh tự nguyện vs gom ghi lô 40 ms, kèm tách hàng xóm ồn ào khỏi VPS phục vụ web.</span></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Phân loại</span><span class="lz-t">Phơi bày 5 dấu vân tay hạ tầng</span><span class="lz-d">Chạy script khởi đầu <code>01</code> trên LabFlow <code>v0</code> (<code>19710 &rarr; 19711 &rarr; 19712</code>) để lộ đủ <code>fsync</code>, <code>nr_throttled</code>, điểm mù lấy mẫu RAM, bão <code>read</code> + <code>node -e &quot;&quot;</code>, tái dùng TCP 0%, Brotli q=11 và <code>524</code> + zombie.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · Luật vàng</span><span class="lz-t">Bậc thang cô lập <code>v0 &rarr; v5</code></span><span class="lz-d">Bật đúng một lớp sửa mỗi bước (<code>02</code>): <code>v1</code> đĩa/hàng xóm &rarr; <code>v2</code> hạn mức CPU/stream &rarr; <code>v3</code> đọc đệm 64 KB/bỏ spawn &rarr; <code>v4</code> keep-alive + pre-br q=4 &rarr; <code>v5</code> chuỗi timeout lồng nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Giao thức &amp; Tín hiệu</span><span class="lz-t">Đo HTTP/2 &amp; kiểm <code>SIGTERM</code></span><span class="lz-d">So HTTP/1.1 (6 TCP) vs HTTP/2 (1 TCP) trên 18 tài nguyên song song và kiểm chứng tắt tử tế <code>SIGTERM &rarr; Exit 0</code> vs quá hạn <code>Exit 137</code> (<code>03</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Chốt chặn CI</span><span class="lz-t">Khoá 4 hợp đồng hạ tầng</span><span class="lz-d">Chạy <code>04-infra-hygiene.test.mjs</code> bằng <code>node --test</code> kiểm tái dùng keep-alive + <code>keepAliveTimeout &gt; 60s</code>, 0 spawn, CPU nén thấp + <code>Vary</code>, và 0 lỗi <code>524</code>/zombie.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Mốc 10</span><span class="lz-t">8 cổng SLO &amp; thẻ Git</span><span class="lz-d">Đạt 8/8 cổng SLO, lưu <code>m10-perf-report.json</code>, viết cấu hình Linux/Docker/nginx chuẩn vào <code>docs/m10-infra-report.md</code>, cập nhật <code>perf-log.md</code> và gắn thẻ <code>milestone-10</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Tự tay hoàn thành <strong>năm yêu cầu đánh số</strong> dưới đây trước khi mở lời giải tham khảo:</p>
<ol>
  <li><strong>Chạy kiểm toán khởi đầu và tách đủ năm dấu vân tay hạ tầng (10.1–10.4):</strong> Chạy <code>node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code> và giải thích vì sao viết lại sang Go hay nâng <code>proxy_read_timeout</code> lên 300 giây đều sai hướng. Ghi nhận đủ năm dấu vân tay đo được trên <code>v0</code>: (1) <code>52</code> cú <code>fsync</code> đồng bộ, <code>198</code> lần chuyển ngữ cảnh tự nguyện và <code>2.801</code> lần chuyển ngữ cảnh cưỡng bức; (2) hạn mức CFS <code>0,5 vCPU</code> bóp <code>11/16</code> chu kỳ (<code>68,8%</code>, đứng hình <code>627,4 ms</code>) và bộ lấy mẫu định kỳ báo <code>0 MB</code> trong khi đỉnh thật vọt <code>16,0 MB</code>; (3) <code>8.055</code> lệnh <code>read</code> và <code>15</code> lần gọi tiến trình con <code>node -e &quot;&quot;</code> (tuổi thọ trung bình <code>55,41 ms</code>, lọt khỏi <code>ps</code>/<code>top</code> chu kỳ <code>1 s</code>); (4) <code>80/80</code> kết nối TCP upstream mới (tái dùng <code>0,0%</code>), <code>keepAliveTimeout = 5000 ms</code> và <code>1.274,6 ms</code> thời gian chờ nén động Brotli <code>q=11</code>; và (5) chuỗi timeout đảo ngược (<code>Edge 210 ms &lt; Proxy 850 ms &lt; App 5000 ms</code>) tạo ra <code>4</code> lỗi <code>HTTP 524</code> cùng <code>4</code> tác vụ zombie chạy xong vô ích.</li>
  <li><strong>Thực thi bậc thang Luật vàng cô lập <code>v0 &rarr; v5</code> (10.1–10.4):</strong> Bật đúng một lớp sửa mỗi bước trên <code>LabFlow v10.0</code> dưới cùng bài tải mô hình đóng (<code>c=8</code>, <code>80</code> request/bước): <code>v1</code> gom ghi log 40 ms + tách hàng xóm ồn ào &rarr; <code>v2</code> hạn mức <code>2,0 vCPU</code> + stream export 64 KB &rarr; <code>v3</code> đọc đệm 64 KB có cache + xử lý trong tiến trình (<code>0</code> spawn) &rarr; <code>v4</code> pool keep-alive upstream (<code>keepAliveTimeout=65s</code>) + Brotli <code>q=4</code> nén sẵn &rarr; <code>v5</code> chuỗi timeout lồng nhau (<code>Edge 500 &gt; Proxy 300 &gt; App AbortController 140 ms</code>). Giải thích vì sao <code>p99</code> bị ghim trên <code>213 ms</code> suốt từ <code>v0</code> tới <code>v4</code> cho tới khi <code>v5</code> sửa chuỗi timeout, và so biểu đồ log2 <code>diagnostics_channel</code> trước/sau.</li>
  <li><strong>Kiểm chứng ghép kênh HTTP/2 và quy trình tắt tử tế <code>SIGTERM</code> (10.4 &amp; 10.2):</strong> Đo 18 tài nguyên song song (giả lập độ trễ <code>18 ms</code>) trên HTTP/1.1 (<code>maxSockets: 6</code>) so với HTTP/2 (<code>1</code> kết nối TCP ghép kênh) và giải thích vì sao tầng biên ưu tiên HTTP/2 còn chặng nội bộ nginx &harr; app thường giữ HTTP/1.1 có pool. Tái hiện cả hai kịch bản dừng container (chạy Chặng 2 trên macOS, Linux hoặc WSL2 để bắt được tín hiệu POSIX <code>SIGTERM</code>): phớt lờ <code>SIGTERM</code> quá hạn dừng bị bắn <code>SIGKILL</code> (<code>Exit 137</code>) so với bắt <code>SIGTERM</code> và đóng server sạch (<code>Exit 0</code>).</li>
  <li><strong>Vượt cổng SLO 8 tiêu chí và khoá bộ test CI hạ tầng (10.1–10.4):</strong> Chạy <code>03-chapter10-slo-gate-solution.mjs</code> đạt <code>8/8 PASS</code> và sinh <code>m10-perf-report.json</code>. Chạy <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> (<code>4/4 pass</code>), rồi thử cờ <code>BREAK_INFRA=1</code> để chắc chắn cả bốn chốt chặn đều đỏ lập tức khi lỗi quay lại.</li>
  <li><strong>Hoàn thiện cấu hình production Linux/Docker/nginx và gắn thẻ Mốc dự án 10:</strong> Chuyển các bản sửa từ lab thành tạo tác thật cho VPS — kịch bản chụp 60 giây, tệp <code>docker-compose.yml</code> đủ giới hạn tài nguyên/<code>stop_grace_period</code> kèm đoạn mã Node.js bắt <code>SIGTERM</code>, và tệp <code>nginx.conf</code> chuẩn keep-alive, nén <code>gzip</code> chuẩn (mức 5) + <code>gzip_vary on</code> (chỉ bật thêm <code>brotli_static</code> khi nginx có cài mô-đun ngoài <code>ngx_brotli</code>), chuỗi timeout lồng nhau (tách riêng <code>/api/</code> và tuyến SSE (Server-Sent Events — luồng đẩy sự kiện một chiều từ máy chủ về trình duyệt qua HTTP) <code>/api/ai/stream</code>) — commit <code>docs/m10-infra-report.md</code> cùng <code>perf-log.md</code> và gắn thẻ <code>milestone-10</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc nhở an toàn &amp; pháp lý (bắt buộc):</strong> Toàn bộ script chạy thật trong bài lab này chỉ mở cổng cục bộ trên <code>127.0.0.1</code> từ <code>19710–19717</code> (đúng dải cổng riêng của khoá), có sẵn hẹn giờ tự thoát an toàn và tự xoá tệp tạm/socket trong <code>finally</code>. Tuyệt đối không bắn tải, không chạy <code>perf</code>/eBPF hay thử timeout lên máy chủ của người khác hoặc máy production khi chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật trên <code>127.0.0.1:19710–19712</code>)</h3>
<p>Tệp khởi đầu <code>chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code> nạp ngăn xếp 3 tầng dùng chung <code>chay/perf-10-5-lab/labflow-v10-stack.mjs</code>, bật <code>Edge (19710) &rarr; Proxy (19711) &rarr; App (19712)</code> với đủ năm nút thắt hạ tầng đang mở (<code>v0</code>), gắn bộ nghe <code>diagnostics_channel</code> không sửa code handler (<code>CH_REQ</code> và <code>CH_SPAWN</code>), chạy 8 worker mô hình đóng (<code>80</code> request) rồi in trọn năm dấu vân tay:</p>

<pre><code class="language-javascript">// chay/perf-10-5-lab/01-chapter10-triage-starter.mjs (trích đoạn lõi — tệp đầy đủ ở chay/perf-10-5-lab/)
const reqSamples = [];
const spawnDurations = [];
CH_REQ.subscribe((msg) =&gt; reqSamples.push(msg.durMs));
CH_SPAWN.subscribe((msg) =&gt; spawnDurations.push(msg.durMs));

const stack = await startLabFlowV10Stack({
  edgePort: 19710, proxyPort: 19711, appPort: 19712,
  fixDiskAndNeighbor: false, fixContainerLimits: false,
  fixKernelAndSpawn: false, fixProxyKeepAliveAndComp: false,
  fixTimeoutChain: false,
});

// Bộ lấy mẫu định kỳ (bỏ lọt đỉnh RAM ngắn giống docker stats)
const pollTimer = setInterval(() =&gt; {
  pollAllocSamples.push(Number(stack.counters.exportCurAllocMB.toFixed(1)));
}, 500);

const res = await runMixedInfraLoad({
  edgePort: stack.edgePort, concurrency: 8, requestsPerWorker: 10, includeSlowReport: true,
});
// In ra: RPS/p50/p95/p99, fsync+vol/involCtx, CFS nr_throttled+PollMax vs TruePeak,
// readSyscalls+execsnoop spawns, upstreamNewTCP+Brotli q11, HTTP 524+Zombies, histogram log2</code></pre>

<p>Chạy script khởi đầu trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy — máy bạn sẽ có con số mili-giây khác đôi chút):</p>
<div class="out">=== LABFLOW v10.0 TRIAGE STARTER (v0 — ALL 5 INFRASTRUCTURE BOTTLENECKS) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model load (c=8, 80 reqs)

[Overall v0 Baseline — Edge -&gt; Proxy -&gt; App on 127.0.0.1:19710-&gt;19711-&gt;19712]
RPS=79.8 | p50=60.5ms | p95=212.3ms | p99=235.2ms | statuses={"200":76,"524":4}
Route p95: audit=108.7ms | catalog=235.2ms | export=195.5ms | report=222.2ms

[Fingerprint 1 — 10.1 Host Disk fsync &amp; Context Switches]
fsyncCalls=52 | volCtxSwitches=198 | involCtxSwitches=2801

[Fingerprint 2 — 10.2 Container CFS Throttling &amp; docker stats Blind Spot]
vCPU=0.5 | nr_throttled=11/16 (68.8%) | throttled_time=627.4ms
Export alloc: PollMax(500ms)=0MB (polls=[0,0]) vs TruePeak=16.0MB

[Fingerprint 3 — 10.3 Kernel Syscalls &amp; Short-Lived Subprocess Storm (execsnoop)]
readSyscalls=8055 | UserCPU=1573.9ms | SysCPU=164.9ms (Kernel=9.5%)
execsnoop_hook_caught=15 short-lived node -e "" spawns (avg_life=55.41ms -&gt; missed by 1s ps/top polling)

[Fingerprint 4 — 10.4a Proxy Upstream Keep-Alive Trap &amp; Dynamic Brotli q=11]
proxyReqs=80 | upstreamNewTCP=80 (reuse=0.0%) | compWall=1274.6ms | keepAliveTimeout=5000ms

[Fingerprint 5 — 10.4b Inverted Timeout Chain (Edge &lt; Proxy) &amp; Zombie Work]
Timeouts: Edge=210ms &lt; Proxy=850ms &lt; App=5000ms
HTTP_524=4 | HTTP_504=0 | ZombieWorkCompleted=4 | AbortedCleanly=0

[Zero-Code diagnostics_channel Latency Histogram (eBPF bpftrace hist() style)]
  [  4,   8) ms |   40 | @@@@@@@@@@@@@@@@@@@@@@@@
  [  8,  16) ms |    2 | @
  [ 16,  32) ms |    9 | @@@@@
  [ 32,  64) ms |   15 | @@@@@@@@@
  [ 64, 128) ms |   10 | @@@@@@
  [256, 512) ms |    4 | @@</div>

<p>Hãy đọc kỹ năm khối dấu vân tay trên: không hề có một truy vấn cơ sở dữ liệu nào chạy, vậy mà cả hệ thống lết ở <code>79,8 RPS</code> với <code>p95 = 212,3 ms</code> và <code>4</code> lỗi <code>HTTP 524</code>. Hãy để ý kỹ cả Dấu vân tay 1: trong khi <code>volCtxSwitches=198</code> là số lần tiến trình tự nguyện nhường CPU để chờ ghi đĩa <code>fsync</code>, con số rất cao <code>involCtxSwitches=2801</code> (chuyển ngữ cảnh cưỡng bức) là dấu hiệu tiến trình bị nhân hệ điều hành ép nhường CPU giữa chừng vì tranh chấp CPU gay gắt từ hàng xóm ồn ào. Đáng chú ý nhất là mọi điểm mù công cụ của Chương 10 đều xuất hiện cùng lúc: bộ lấy mẫu định kỳ chỉ thấy <code>[0,0] MB</code> trong khi đỉnh cấp phát export thật chạm <code>16,0 MB</code>; <code>15</code> tiến trình con chỉ sống trung bình <code>55,41 ms</code> (vô hình trước lệnh <code>ps</code>/<code>top</code> chu kỳ <code>1 s</code>); proxy mở mới <code>80</code> kết nối TCP cho đúng <code>80</code> request; nén động Brotli <code>q=11</code> đốt tới <code>1.274,6 ms</code>; và cả <code>4</code> lượt báo cáo bị cắt vẫn chạy hết việc như xác sống sau khi Edge đã ngắt kết nối người dùng.</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Tự thử tháo từng tầng trong <code>labflow-v10-stack.mjs</code> trước. Kẹt mới đọc Bậc 1, rồi Bậc 2, cuối cùng mới xem Bậc 3.</p>

<div class="callout warn">
  <p><strong>Bậc 1 — Hướng khoanh vùng (triệu chứng nào thuộc tầng nào):</strong></p>
  <ul>
    <li><code>fsyncCalls</code> cao + chuyển ngữ cảnh tự nguyện cao (chờ đĩa) kèm chuyển ngữ cảnh cưỡng bức tăng vọt (<code>involCtxSwitches</code> do bị hàng xóm ồn ào tranh CPU) thuộc <strong>Tầng máy chủ &amp; Đĩa (10.1)</strong>; đừng bao giờ gọi <code>fsync</code> cho tệp log thường trên mỗi request HTTP.</li>
    <li><code>nr_throttled &gt; 0</code> và <code>PollMax=0MB vs TruePeak=16MB</code> thuộc <strong>Giới hạn Container (10.2)</strong>; hãy đọc <code>cpu.stat</code> và <code>memory.peak</code> thay vì tin <code>docker stats</code>, và đổi xuất tệp sang stream từng mẩu nhỏ.</li>
    <li><code>8.055 readSyscalls</code> và <code>15</code> lượt gọi <code>node -e &quot;&quot;</code> thuộc <strong>Nhân &amp; Bão tiến trình con (10.3)</strong>; đọc theo khối 64 KB có đệm TTL và thay lệnh ngoài bằng API ngay trong tiến trình.</li>
    <li><code>upstreamNewTCP == proxyReqs</code>, <code>compWall=1274.6ms</code> và <code>HTTP_524=4 / Zombie=4</code> thuộc <strong>Mạng, Proxy &amp; Chuỗi Timeout (10.4)</strong>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Bậc 2 — Đúng đòn bẩy cần đổi ở từng bước cô lập:</strong></p>
  <ul>
    <li><strong><code>v1</code> (10.1):</strong> Gom dòng log kiểm toán vào mảng đệm và xả xuống đĩa mỗi <code>40 ms</code>; đẩy job nền/build tốn CPU ra khỏi máy chủ web.</li>
    <li><strong><code>v2</code> (10.2):</strong> Nâng hạn mức CPU container từ <code>0,5</code> lên <code>2,0 vCPU</code> (hoặc cắt bùng phát đa luồng) để <code>nr_throttled = 0</code>; stream <code>/api/export/bundle</code> từng mẩu <code>64 KB</code> (và <code>pipe</code> thẳng qua Proxy &amp; Edge không đệm nguyên khối).</li>
    <li><strong><code>v3</code> (10.3):</strong> Đổi vòng đọc 64 byte sang đọc 64 KB có cache 1 giây, đồng thời bỏ <code>execFile(process.execPath, [&#39;-e&#39;, &#39;&#39;])</code> chuyển sang <code>node:crypto</code> trong tiến trình.</li>
    <li><strong><code>v4</code> (10.4a):</strong> Bật <code>http.Agent({ keepAlive: true, maxSockets: 32 })</code> trên proxy kèm <code>Connection: keep-alive</code>, đặt <code>appServer.keepAliveTimeout = 65_000</code> và <code>headersTimeout = 66_000</code>, rồi phục vụ bản nén sẵn Brotli <code>q=4</code> kèm <code>Vary: Accept-Encoding</code>.</li>
    <li><strong><code>v5</code> (10.4b):</strong> Xếp lồng chặt <code>Edge (500 ms) &gt; Proxy (300 ms) &gt; App AbortController (140 ms)</code> và nối <code>clientReq.on(&#39;close&#39;)</code> để huỷ ngay yêu cầu upstream.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Bậc 3 — Danh sách gần lời giải cho bộ test CI &amp; cấu hình production:</strong></p>
  <ul>
    <li>Trong <code>04-infra-hygiene.test.mjs</code>, kiểm từng hợp đồng độc lập bằng cách đảo đúng một cờ mục tiêu với <code>!breakInfra</code> để mỗi lỗi thoái lui chỉ điểm chính xác một test đỏ.</li>
    <li>Trong <code>nginx.conf</code> production, bắt buộc có đủ bộ ba: <code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code> và <code>proxy_set_header Connection &quot;&quot;;</code> — thiếu bất kỳ dòng nào nginx sẽ âm thầm quay về HTTP/1.0 <code>Connection: close</code>.</li>
    <li>Trong <code>docker-compose.yml</code> production, ghép <code>deploy.resources.limits</code> (<code>cpus</code> và <code>memory</code> — cú pháp chuẩn Compose v2 tương đương <code>mem_limit</code> cũ) với <code>stop_grace_period: 25s</code> và bộ bắt <code>SIGTERM</code> trong Node.js gọi <code>server.close()</code> rồi thoát bằng mã <code>0</code>.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào <code>docker stats</code>, <code>ps</code> hoặc nâng <code>proxy_read_timeout</code> lên 300 giây chỉ che đi nguyên nhân gốc thay vì chữa nó.</strong> Vì <code>docker stats</code> lấy mẫu thưa mỗi 1–2 giây còn <code>ps</code> chỉ chụp những tiến trình đang sống đúng khoảnh khắc gõ lệnh, cả hai bỏ lọt sạch đợt phình RAM <code>16 MB</code> và bão tiến trình sống <code>55 ms</code> (báo <code>0 MB</code> và <code>0</code> tiến trình!). Trong khi đó, nâng <code>proxy_read_timeout</code> của nginx vượt mốc 125 giây của Cloudflare chắc chắn sinh ra lỗi <code>HTTP 524</code> và tác vụ zombie. Luôn đọc bộ đếm tích luỹ của cgroup (<code>cpu.stat</code>, <code>memory.peak</code>), móc theo sự kiện (<code>execsnoop</code>/<code>diagnostics_channel</code>) và xếp lồng timeout chặt (<code>Edge &gt; Proxy &gt; App &gt; DB</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật upstream keep-alive trên nginx nhưng để nguyên <code>keepAliveTimeout = 5000 ms</code> mặc định của Node.js sẽ sinh ra lỗi <code>502 Bad Gateway</code> chập chờn cực kỳ khó tìm.</strong> Nginx mặc định giữ kết nối rảnh tới upstream suốt 60 giây, trong khi Node.js đóng socket rảnh sau đúng 5 giây. Hễ nginx tái dùng đúng socket ngay khoảnh khắc Node bắn gói TCP <code>FIN</code> là request văng <code>502</code>. Bắt buộc đặt <code>server.keepAliveTimeout = 65_000</code> và <code>server.headersTimeout = 66_000</code> (lớn hơn hẳn <code>keepalive_timeout</code> của nginx), và khoá kiểm tự động trong CI (Test 1 của <code>04-infra-hygiene.test.mjs</code>).</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng cần có</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm toán khởi đầu 5 dấu vân tay (10.1–10.4)</td><td>2,0 điểm</td><td>Chạy sạch <code>01</code> và ghi rõ đủ 5 dấu vân tay (<code>fsync</code>, <code>nr_throttled</code> + điểm mù lấy mẫu, <code>readSyscalls</code> + <code>execsnoop</code> spawn, tái dùng TCP <code>0%</code> + Brotli q=11, <code>524</code> + zombie).</td></tr>
    <tr><td>2. Bậc thang Luật vàng cô lập <code>v0 &rarr; v5</code></td><td>2,5 điểm</td><td>Chạy <code>02</code> sửa từng tầng một, giải thích vì sao <code>p99</code> bị ghim cho tới <code>v5</code>, và đối chiếu biểu đồ log2 <code>v0</code> vs <code>v5</code>.</td></tr>
    <tr><td>3. Ghép kênh HTTP/2 &amp; tắt tử tế <code>SIGTERM</code></td><td>1,5 điểm</td><td>Chạy Chặng 1–2 của <code>03</code> chứng minh HTTP/2 thắng HTTP/1.1 (1 TCP vs 6 TCP) và <code>Exit 0</code> sạch vs quá hạn dừng <code>Exit 137</code>.</td></tr>
    <tr><td>4. Vượt 8 cổng SLO &amp; bộ test CI hạ tầng</td><td>2,0 điểm</td><td>Đạt <code>8/8 PASS</code> ở <code>03</code> (<code>m10-perf-report.json</code>), xanh <code>4/4</code> ở <code>04-infra-hygiene.test.mjs</code>, và chứng minh <code>BREAK_INFRA=1</code> bắt sống cả 4 lỗi thoái lui.</td></tr>
    <tr><td>5. Đầu ra Mốc dự án 10</td><td>2,0 điểm</td><td>Commit cấu hình Linux/Docker/nginx chuẩn + <code>docs/m10-infra-report.md</code> + cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-10</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Phần 1 — Bậc thang Luật vàng cô lập <code>v0 &rarr; v5</code> (<code>02-chapter10-golden-ladder-solution.mjs</code>)</h4>
<p>Ta chạy đúng cùng một bài tải mô hình đóng (<code>c=8</code>, <code>80</code> request mỗi phiên bản) qua sáu phiên bản, bật đúng một lớp sửa ở từng bước để mọi cải thiện đều có bằng chứng định lượng rõ ràng:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/02-chapter10-golden-ladder-solution.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy):</p>
<div class="out">=== LABFLOW v10.0 GOLDEN RULE LADDER (v0 -&gt; v5, ONE CHANGE AT A TIME) ===
Host: darwin arm64 | Node v26.8.1 | Closed-model (c=8, 80 reqs/step)

Ver | RPS    | p50(ms) | p95(ms) | p99(ms) | Throt | UpTCP | Spawns | PeakMB | 524 | Zombie | Change
----+--------+---------+---------+---------+-------+-------+--------+--------+-----+--------+----------------------------------------------------
v0  |     79 |    71.8 |   212.9 |   241.3 |    17 |    80 |     15 |     16 |   5 |      4 | Baseline (all 5 infra bottlenecks)
v1  |  111.1 |    22.5 |   210.5 |   217.2 |     7 |    80 |     15 |     16 |   5 |      4 | +Fix10.1 Batched audit log + remove noisy neighbor
v2  |  131.1 |    15.8 |   178.2 |   216.3 |     0 |    80 |     15 |    0.1 |   4 |      4 | +Fix10.2 Right-size 2.0 vCPU + stream 64KB export
v3  |  141.1 |      14 |   161.5 |   214.5 |     0 |    80 |      0 |    0.2 |   4 |      4 | +Fix10.3 64KB cached read + remove node -e "" spawn
v4  |  238.9 |    11.5 |    78.4 |   213.7 |     0 |     8 |      0 |    0.2 |   4 |      4 | +Fix10.4a Upstream keep-alive pool + pre-br q=4
v5  |  297.9 |     7.2 |    90.1 |   150.4 |     0 |     8 |      0 |    0.2 |   0 |      0 | +Fix10.4b Nested timeout chain (Edge&gt;Proxy&gt;App Abort)

[Before v0 -&gt; After v5 Delta Summary]
RPS: 79 -&gt; 297.9 (3.8x) | p50: 71.8ms -&gt; 7.2ms | p95: 212.9ms -&gt; 90.1ms
fsyncCalls: 52 -&gt; 0 | readSyscalls: 8055 -&gt; 1 | compWall: 1344.5ms -&gt; 0ms
UpstreamTCP: 80 -&gt; 8 | ExportPeakRAM: 16MB -&gt; 0.2MB | 524: 5 -&gt; 0 | Zombies: 4 -&gt; 0

[v5 App-Layer Zero-Code Latency Histogram (diagnostics_channel)]
  [  0,   1) ms |   67 | @@@@@@@@@@@@@@@@@@@@@@@@
  [  4,   8) ms |    1 | @
  [  8,  16) ms |    1 | @
  [ 16,  32) ms |    2 | @
  [ 32,  64) ms |    5 | @@
  [128, 256) ms |    4 | @</div>

<p>Hãy đọc câu chuyện sau từng nấc thang cô lập:</p>
<ul>
  <li><strong><code>v0 &rarr; v1</code> (10.1 Đĩa máy chủ + Hàng xóm ồn ào):</strong> Bỏ 52 cú <code>fsync</code> đồng bộ và tách công việc hàng xóm ồn ào khỏi máy chủ web cắt độ trễ trung vị <code>p50</code> tới <strong>3,2&times;</strong> (<code>71,8 &rarr; 22,5 ms</code>) và đẩy RPS tăng <code>+41%</code> (<code>79,0 &rarr; 111,1</code>), nhưng <code>p95</code> gần như đứng yên (<code>210,5 ms</code>) vì hạn mức CPU container, bão tiến trình con và nén động Brotli <code>q=11</code> vẫn giữ đuôi chậm.</li>
  <li><strong><code>v1 &rarr; v2</code> (10.2 Hạn mức container + Stream export):</strong> Nâng đúng hạn mức lên <code>2,0 vCPU</code> dẹp sạch bóp CPU CFS (<code>7 &rarr; 0</code>) và chuyển <code>/api/export/bundle</code> sang stream từng mẩu 64 KB kéo đỉnh RAM export sụp <strong>80&times;</strong> (<code>16,0 &rarr; 0,1–0,2 MB</code>), hạ <code>p95</code> từ <code>210,5 &rarr; 178,2 ms</code>.</li>
  <li><strong><code>v2 &rarr; v3</code> (10.3 Syscall nhân + Bão tiến trình con):</strong> Đổi đọc 64 byte sang đọc đệm 64 KB có cache kéo <code>readSyscalls</code> từ <code>8.055 &rarr; 1</code> và hạ lượt tạo tiến trình con từ <code>15 &rarr; 0</code>, kéo <code>p95</code> từ <code>178,2 &rarr; 161,5 ms</code> — nhưng <code>p95</code> chung vẫn cao vì nén động Brotli <code>q=11</code> (đốt <code>1.344,5 ms</code>!) đang là Nút thắt chủ trên <code>/api/catalog/manifest</code>.</li>
  <li><strong><code>v3 &rarr; v4</code> (10.4a Proxy Keep-Alive + Nén sẵn Brotli q=4):</strong> Bật pool keep-alive upstream giảm <strong>10&times;</strong> số cú bắt tay TCP mới (<code>80 &rarr; 8</code>) và dùng bản nén sẵn Brotli <code>q=4</code> xoá sổ <code>1.344,5 ms</code> thời gian nén, cắt đôi <code>p95</code> (<code>161,5 &rarr; 78,4 ms</code>) và đẩy RPS lên <code>238,9</code>. Tuy nhiên <code>p99</code> vẫn bị ghim chặt ở <code>213,7 ms</code> kèm <code>4</code> lỗi <code>HTTP 524</code> và <code>4</code> việc zombie!</li>
  <li><strong><code>v4 &rarr; v5</code> (10.4b Chuỗi timeout lồng nhau):</strong> Xếp lồng <code>Edge 500 ms &gt; Proxy 300 ms &gt; App AbortController 140 ms</code> giải phóng sạch bốn luồng bị kẹt bằng mã <code>504</code> rõ ràng, xoá sạch toàn bộ lỗi <code>524</code> (<code>5 &rarr; 0</code> so với <code>v0</code>) và việc zombie (<code>4 &rarr; 0</code>), kéo <code>p99</code> xuống <code>150,4 ms</code>, đưa tổng thông lượng đạt <strong><code>297,9 RPS</code> (nhanh gấp <code>3,8&times;</code> so với <code>v0</code>)</strong>. Trên biểu đồ log2 <code>diagnostics_channel</code>, <strong>67 trên 80</strong> request ở tầng app giờ xong gọn dưới <code>1 ms</code>!</li>
</ul>

<h4>Phần 2 — Ghép kênh HTTP/2, tắt tử tế <code>SIGTERM</code> &amp; kiểm 8 cổng SLO (<code>03-chapter10-slo-gate-solution.mjs</code>)</h4>
<p>Tiếp theo, script <code>03</code> kiểm chứng hai cơ chế quan trọng còn lại của Chương 10 — ghép kênh HTTP/1.1 vs HTTP/2 trên 18 tài nguyên song song và vòng đời dừng container <code>SIGTERM</code> quá hạn <code>Exit 137</code> vs tắt sạch <code>Exit 0</code> (Chặng 2 chạy trên macOS, Linux hoặc WSL2; Windows gốc sẽ in thông báo bỏ qua phần bắt tín hiệu POSIX) — rồi chạy bộ 8 cổng SLO chặt trên <code>v5</code>:</p>
<pre><code class="language-bash">node chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code></pre>

<div class="out">=== LABFLOW v10.0 PART 2 — HTTP/2, SHUTDOWN LIFECYCLE &amp; 8-GATE SLO VERIFICATION ===
Host: darwin arm64 | Node v26.8.1

[Stage 1 — 10.4 HTTP/1.1 (6 TCP) vs HTTP/2 Multiplexing (1 TCP) on 18 Assets x 18ms RTT]
HTTP/1.1: 74.4ms (6 TCP conns) | HTTP/2: 28.3ms (1 TCP conn) | Speedup=2.63x

[Stage 2 — 10.2 Container Stop Lifecycle (Grace Timeout 150ms -&gt; SIGKILL 137 vs Clean Exit 0)]
BEFORE (ignore-SIGTERM-grace-timeout): posixExit=137 | signal=SIGKILL | elapsed=153.3ms
AFTER  (graceful-SIGTERM): posixExit=0 | signal=none | elapsed=2.3ms

[Stage 3 — Final v5 8-Gate SLO Verification (127.0.0.1:19713-&gt;19714-&gt;19715)]
v5 Summary: RPS=269.6 | p50=11.3ms | p95=111.7ms | audit_p95=37.8ms | catalog_p95=45.3ms | reuse=90% | 504=4 | 524=0
  [PASS] overall_rps &gt;= 150                   actual=269.6
  [PASS] catalog_p95 &lt; 65ms                   actual=45.3
  [PASS] audit_p95 &lt; 50ms (no fsync/req)      actual=37.8
  [PASS] cfs_nr_throttled == 0                actual=0
  [PASS] export_peak_ram &lt; 2.0MB (streamed)   actual=0.19
  [PASS] execsnoop_spawns == 0                actual=0
  [PASS] upstream_tcp_reuse &gt;= 85%            actual=90
  [PASS] http_524 == 0 &amp;&amp; zombies == 0        actual=524=0,z=0

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 10 TAG
Saved report: chay/perf-10-5-lab/m10-perf-report.json</div>

<p>Hãy chú ý Chặng 1 và Chặng 2: HTTP/2 kéo trọn 18 tài nguyên trong <code>28,3 ms</code> chỉ trên <strong>1 kết nối TCP duy nhất</strong> (nhanh gấp <code>2,63&times;</code> so với <code>74,4 ms</code> qua 6 kết nối của HTTP/1.1 — ra Internet thật có bắt tay TLS thì lợi ích còn lớn hơn nữa), còn Chặng 2 chứng minh <code>Exit 137</code> <em>không phải lúc nào cũng là OOM</em>: phớt lờ <code>SIGTERM</code> quá hạn <code>stop_grace_period</code> cũng bị Docker bắn <code>SIGKILL (137)</code> làm đứt ngang request đang chạy, còn bắt <code>SIGTERM</code> tử tế sẽ thoát mã <code>0</code> trong <code>2,3 ms</code>.</p>

<h4>Phần 3 — Bộ test CI tự động chống thoái lui hạ tầng (<code>04-infra-hygiene.test.mjs</code>)</h4>
<p>Một bản tối ưu hạ tầng mà không có chốt chặn CI sẽ lặng lẽ hỏng lại chỉ sau ba PR. Script <code>04</code> khoá chặt bốn hợp đồng hạ tầng bằng trình chạy có sẵn <code>node:test</code>:</p>
<pre><code class="language-bash">node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code></pre>

<div class="out">✔ 1. Proxy keeps upstream TCP connections alive and App keepAliveTimeout &gt; Proxy idle (103.231917ms)
✔ 2. Catalog hot path has 0 child-process spawns and bounded read syscalls (17.277625ms)
✔ 3. Compression avoids dynamic Brotli q=11 CPU burn and emits Vary: Accept-Encoding (18.353584ms)
✔ 4. Nested timeout chain (Edge &gt; Proxy &gt; App AbortController) yields 504 with 0 HTTP 524 and 0 zombies (573.469458ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 818.6155</div>

<h4>Phần 4 — Mẫu cấu hình production Linux, Docker Compose &amp; nginx (minh hoạ — không chạy trên máy soạn macOS)</h4>
<p>Máy soạn chạy macOS không cài Docker daemon, nginx hay bộ công cụ Linux <code>sysstat</code>/<code>cgroupfs</code>; toàn bộ hành vi tương đương đã được đo thật ở Phần 1–3 phía trên. Hãy dùng bốn mẫu chuẩn dưới đây (kịch bản chụp Linux/cgroup 60 giây, <code>docker-compose.yml</code>, đoạn mã Node.js xử lý <code>SIGTERM</code> + keep-alive, và <code>nginx.conf</code>) khi áp Mốc dự án 10 lên VPS/staging Linux của bạn:</p>

<pre><code class="language-bash"># Kịch bản chụp máy chủ Linux &amp; cgroup v2 trong 60 giây (chạy trên VPS/staging Linux khi đang bắn tải)
# Kịch bản minh hoạ — cần Linux có sysstat/cgroupfs (không chạy trên máy soạn macOS)
set -euo pipefail
OUT_DIR="m10-capture-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT_DIR"

uptime                          &gt; "$OUT_DIR/01-uptime.txt"
vmstat 1 10                     &gt; "$OUT_DIR/02-vmstat.txt"  &amp;
iostat -xz 1 10                 &gt; "$OUT_DIR/03-iostat.txt"  &amp;
pidstat -u -w 1 10              &gt; "$OUT_DIR/04-pidstat.txt" &amp;
wait

# Chạy bên trong container cgroup v2 (hoặc đổi sang /sys/fs/cgroup/system.slice/docker-&lt;id&gt;.scope từ host)
cat /sys/fs/cgroup/cpu.stat     &gt; "$OUT_DIR/05-cgroup-cpu-stat.txt"
cat /sys/fs/cgroup/memory.peak  &gt; "$OUT_DIR/06-cgroup-memory-peak.txt"
echo "Saved 60-second host &amp; cgroup bundle to $OUT_DIR"</code></pre>

<pre><code class="language-yaml"># docker-compose.yml (giới hạn tài nguyên &amp; tắt tử tế cho VPS 6 GB giống cuongthai.com)
# Cấu hình minh hoạ — cần Docker Engine trên Linux; vòng đời tắt đã đo thật ở 03 Chặng 2 phía trên
services:
  api:
    image: registry.example.com/labflow-api:milestone-10
    deploy:                   # Chuẩn giới hạn Compose v2 (tương đương mem_limit / cpus cũ)
      resources:
        limits:
          cpus: "2.0"         # tránh đặt quá chặt 0.5 vCPU gây bóp CFS (nr_throttled)
          memory: 1536M       # chừa khoảng trống an toàn cho PostgreSQL, Redis, nginx và page cache
        reservations:
          memory: 512M
    stop_grace_period: 25s    # cho Express server.close() xả hết request đang bay (Exit 0)
    environment:
      NODE_OPTIONS: "--max-old-space-size=1024"</code></pre>

<pre><code class="language-javascript">// server-shutdown.mjs (Khớp keepAliveTimeout của Node.js với nginx + tắt tử tế SIGTERM -&gt; Exit 0)
// Đoạn mã minh hoạ cho production (không chạy thành daemon riêng trên máy soạn macOS; hành vi đã đo thật ở 03 Chặng 2 &amp; 04 Test 1)
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
});

// BẮT BUỘC lớn hơn keepalive_timeout (60s) của nginx upstream để dẹp lỗi 502 chập chờn
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

let shuttingDown = false;
function handleGracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('Received ' + signal + ', draining in-flight HTTP requests...');

  // Hẹn giờ thoát cưỡng bức nằm gọn dưới stop_grace_period (25s) của Docker
  const forceTimer = setTimeout(() =&gt; {
    console.error('Drain timed out after 20s, forcing exit');
    process.exit(1);
  }, 20_000);
  forceTimer.unref();

  server.close(() =&gt; {
    clearTimeout(forceTimer);
    console.log('HTTP server drained cleanly, exiting 0');
    process.exit(0);
  });
}

process.on('SIGTERM', () =&gt; handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () =&gt; handleGracefulShutdown('SIGINT'));
server.listen(4000, '127.0.0.1');</code></pre>

<pre><code class="language-text"># /etc/nginx/conf.d/labflow-v10.conf (upstream keep-alive + nén gzip chuẩn + chuỗi timeout lồng nhau)
# Cấu hình minh hoạ — cần nginx trên Linux; hành vi proxy tương đương đã đo thật ở 02 &amp; 04 phía trên
upstream labflow_api {
    server 127.0.0.1:4000;
    keepalive 32;                    # tái dùng kết nối TCP tới backend
    keepalive_timeout 60s;           # BẮT BUỘC nhỏ hơn appServer.keepAliveTimeout (65s) của Node
}

server {
    listen 443 ssl http2;            # HTTP/2 ở biên để trình duyệt ghép kênh
    gzip on;
    gzip_comp_level 5;               # tuyệt đối không nén động mức tối đa
    gzip_vary on;                    # gắn Vary: Accept-Encoding để CDN không phát nhầm bản nén
    gzip_min_length 1024;
    gzip_types application/json text/plain text/css application/javascript;
    # Chỉ thêm brotli_static on; khi nginx có cài mô-đun ngoài ngx_brotli

    location /api/ {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";   # BẮT BUỘC nếu không nginx quay về HTTP/1.0 close
        proxy_connect_timeout 5s;
        proxy_read_timeout 45s;           # lồng chặt dưới mốc 125s của Cloudflare (chặn 524)
    }

    location /api/ai/stream {
        proxy_pass http://labflow_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_buffering off;              # chảy từng mẩu SSE ngay về trình duyệt
        proxy_read_timeout 90s;
    }
}</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Xem bộ test CI bắt sống cả bốn lỗi thoái lui:</strong> Chạy <code>BREAK_INFRA=1 node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code>. Xác nhận cả 4 bài test lập tức báo đỏ kèm chẩn đoán chi tiết (<code>40</code> socket vs <code>&le; 4</code>, <code>12</code> spawn vs <code>0</code>, ~<code>590 ms</code> Brotli q=11 vs <code>&lt; 30 ms</code>, và <code>4</code> lỗi <code>524</code> vs <code>0</code>) — y hệt chốt chặn PR trên GitHub Actions.</li>
  <li><strong>Thử thách 2 — Tự tái hiện cuộc đua lỗi <code>502</code> giữa Node và nginx:</strong> Trong bản sao tạm của <code>labflow-v10-stack.mjs</code>, đổi <code>appServer.keepAliveTimeout = 20</code> (20 ms) trong khi giữ proxy agent <code>keepAlive: true</code> với thời gian rảnh <code>30_000 ms</code>, nghỉ 25 ms giữa hai request liên tiếp rồi quan sát lỗi <code>502 PROXY_BAD_GATEWAY</code> xuất hiện chập chờn — tái hiện đúng cái bẫy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>.</li>
  <li><strong>Thử thách 3 — Chụp gói 60 giây Linux thật trên VPS/VM cá nhân:</strong> Trên máy chủ Linux staging của riêng bạn, chụp đồng thời <code>uptime</code>, <code>vmstat 1 10</code>, <code>iostat -xz 1 10</code>, <code>pidstat -u -w 1 10</code>, <code>cat /sys/fs/cgroup/cpu.stat</code> và <code>cat /sys/fs/cgroup/memory.peak</code> trong lúc chạy một lượt k6 ngắn, rồi đính kèm vào <code>docs/m10-infra-report.md</code>.</li>
</ul>

<h3>🛠 Mốc dự án 10: Báo cáo hiệu năng máy chủ, container, mạng proxy &amp; Bộ test CI hạ tầng</h3>
<p>Giờ hãy áp trọn Chương 10 vào <strong>đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và nâng cấp qua các Mốc 6–9. Mốc dự án 10 gia cố vững chắc phần nền hạ tầng bên dưới mã nguồn, cơ sở dữ liệu và cache trước khi ta sang Hiệu năng Frontend (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chương 11</a>), Capacity Planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Chương 12</a>) và báo cáo tổng kết cuối khoá (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>).</p>

<h4>Mốc dự án 10 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã chọn</th><th>Đầu ra Chương 10 cho Mốc dự án 10</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Gom lô ghi log kiểm toán &amp; tách job nền · đặt <code>cpus</code>/<code>memory</code>/<code>stop_grace_period</code> + bắt <code>SIGTERM</code> · kiểm toán syscall/spawn ở tuyến xuất file &amp; danh mục · cấu hình nginx keep-alive upstream, nén <code>gzip</code> chuẩn mức 5 + <code>Vary</code> (chỉ bật thêm <code>brotli_static</code> khi có <code>ngx_brotli</code>), và chuỗi timeout lồng <code>Edge &gt; nginx &gt; Express AbortController</code> (kèm <code>proxy_buffering off</code> cho trợ lý AI SSE).</td></tr>
    <tr><td><strong>Thương mại điện tử Flash Sale mini</strong></td><td>Kiểm chứng 0 lượt bóp CPU CFS trong đợt chốt đơn · nén sẵn hoặc nén nhanh mức 4–5 cho danh sách sản phẩm · đặt timeout lồng ngắn cho cổng thanh toán để trả <code>504</code> nhanh thay vì dồn đơn zombie và lỗi Cloudflare <code>524</code>.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Tách việc tạo PDF vé/hoá đơn khỏi container web (tránh bão <code>execFile</code> Chromium/wkhtmltopdf và OOM <code>Exit 137</code>) · stream tệp xuất · chỉnh pool keep-alive nginx cho sóng mở bán.</td></tr>
    <tr><td><strong>Cổng thi trực tuyến</strong></td><td>Chụp bộ chỉ số máy chủ 60 giây lúc sinh viên nộp bài đồng loạt (soi <code>iowait</code> đĩa và <code>nr_throttled</code>) · kiểm chứng xả kết nối <code>SIGTERM</code> sạch để deploy không bao giờ làm rớt bài thi đang nộp.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>Giữ việc build ảnh Docker ở ngoài VPS 6 GB (tránh OOM <code>Exit 137</code> &amp; đầy đĩa) · xác nhận nginx upstream keep-alive + <code>keepAliveTimeout=65s</code> trên Express · đưa tính năng AI chạy lâu sang SSE (<code>proxy_buffering off</code>) hoặc việc nền để không bao giờ đụng trần 125 giây <code>524</code> của Cloudflare.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>Chạy bảng kiểm 60 giây máy chủ/cgroup dưới tải, gia cố giới hạn container + tắt <code>SIGTERM</code>, kiểm toán keep-alive, nén và chuỗi timeout của proxy, thêm bộ test CI hạ tầng rồi gắn thẻ <code>milestone-10</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần commit lên Git cho Mốc dự án 10</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m10-infra-report.md</code> — Báo cáo kiểm toán hạ tầng một trang &amp; bảng trước/sau</div><div class="lz-nsub">Gồm kết quả kiểm tra máy chủ 60 giây, bằng chứng cgroup <code>cpu.stat</code> / <code>memory.peak</code>, số đo tái dùng TCP &amp; nén, và bảng ngân sách timeout 4 tầng (<code>Edge &gt; Proxy &gt; App &gt; DB</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docker-compose.yml</code> + <code>nginx.conf</code> chuẩn hoá + bộ bắt <code>SIGTERM</code></div><div class="lz-nsub">Giới hạn CPU/RAM hợp lý, <code>stop_grace_period</code>, upstream <code>keepalive</code> + <code>keepAliveTimeout = 65_000</code>, mức nén an toàn + <code>Vary</code>, và tách riêng cấu hình timeout SSE với API thường.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bộ test CI tự động (mẫu <code>04-infra-hygiene.test.mjs</code>) + <code>m10-perf-report.json</code></div><div class="lz-nsub">Chạy trên mỗi PR để chặn thoái lui keep-alive, lỗi gọi tiến trình con trên tuyến nóng, nén động Brotli q=11 và chuỗi timeout đặt ngược.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-10</code></div><div class="lz-nsub">Ghi nối bảng bậc thang Luật vàng Chương 10 (kèm OS, phiên bản Node và mô hình tải), rồi gắn thẻ <code>milestone-10</code> sẵn sàng cho Chương 11 và Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 10:</strong> (1) <strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Trên một VPS 6 GB (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), việc build ảnh Docker trực tiếp trên VPS từng bị hệ điều hành giết vì hết RAM (<code>Exit 137</code>) và làm cache build phình tới <code>7,6 GB</code> trên đúng ổ đĩa chứa PostgreSQL; ngày <strong>06/07/2026</strong>, hai quy trình deploy đua nhau gây <code>Exited (137)</code> + container mồ côi; ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile (Alpine/musl với engine Prisma glibc) làm API trả <code>502</code> khoảng 7 phút và một lượt deploy khác chết vì <code>no space left on device</code> (còn <code>1,8 GB</code> trống); còn mốc <strong>Cloudflare cắt request quá ~100–125 giây (<code>524</code>)</strong> buộc tính năng AI chạy lâu phải đi đường stream hoặc chạy nền. Đưa bước build ảnh về máy nhà (12 nhân / 31 GB), gắn cron dọn đĩa hằng tuần và chốt một script deploy chạy tay đã giải quyết dứt điểm tranh chấp tầng máy chủ. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> gặp lỗi 5xx diện rộng khi đổi quyền ClickHouse làm tệp đặc trưng Bot Management phình gấp đôi vượt giới hạn cứng 200 đặc trưng trong proxy FL2 Rust (ban đầu tưởng bị DDoS); <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 (07/12/2021)</a> bị nghẽn thiết bị mạng nội bộ sau một thao tác tự tăng dung lượng kích hoạt hành vi bất thường của client; <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> cho thấy tải nhiễu và thiếu hàng rào vận hành dễ leo thang thành sự cố nghiêm trọng thế nào; còn <a href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">Meta/Facebook (04/10/2021)</a> ngừng khoảng 6 giờ khi lệnh đánh giá dung lượng mạng xương sống vô tình cắt kết nối và rút quảng bá BGP DNS. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu kẻ xấu gửi các request nhỏ giọt giữ chặt socket proxy (Slowloris / Slow Read), bắn liên tục vào tuyến nén động mức cao hoặc tuyến export gom nguyên khối trong RAM để kích hoạt OOM <code>Exit 137</code> / bóp CPU CFS, hay lạm dụng reset luồng HTTP/2 (Rapid Reset) ở biên thì sao? Cách phòng làm được ngay: giữ lớp proxy &amp; luật chặn HTTP/2 ở Cloudflare, siết <code>client_body_timeout</code>/<code>client_header_timeout</code>/<code>limit_conn</code>/<code>limit_req</code> trên nginx, tuyệt đối không nén động Brotli <code>q=11</code> hay export đệm cả khối RAM, xếp lồng timeout chặt kèm <code>AbortController</code>, và không bao giờ chạy container bằng <code>--privileged</code> hay mở hớ chỉ số máy chủ ra Internet. Bạn sẽ học kỹ hơn ở <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/incident-response">Ứng phó sự cố</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 10 — Đạt khi:</strong></p><ul><li>Cả bốn script trong <code>chay/perf-10-5-lab/</code> thoát với mã <code>0</code>: Khởi đầu <code>01</code> lộ đủ 5 dấu vân tay hạ tầng, Bậc thang <code>02</code> chứng minh rõ từng nấc <code>v0 &rarr; v5</code>, Phần 2 <code>03</code> in <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 10 TAG</code> và lưu <code>m10-perf-report.json</code>, còn <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> xanh <code>4/4</code> (và đỏ <code>4/4</code> khi chạy với <code>BREAK_INFRA=1</code>).</li><li>Repo dự án cuối khoá đã commit <code>docs/m10-infra-report.md</code>, <code>docker-compose.yml</code> / <code>nginx.conf</code> chuẩn hoá + bộ bắt <code>SIGTERM</code>, bộ test CI hạ tầng, tệp <code>perf-log.md</code> cập nhật và gắn thẻ Git <code>milestone-10</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội SRE và nền tảng chuyên nghiệp coi cấu hình máy chủ, container, nhân và proxy là mã nguồn có quản lý phiên bản và có kiểm thử tự động — không bao giờ chỉnh tay mù mờ trên VPS:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đặt biểu đồ tải k6 cạnh chỉ số máy chủ &amp; cgroup</div><div class="lz-nsub">Mọi lần chạy load test staging đều nằm trên cùng trục thời gian Grafana với <code>node_exporter</code> (CPU/iowait/retransmit) và cAdvisor (<code>container_cpu_cfs_throttled_periods_total</code>, <code>memory_working_set_bytes</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách công việc ồn ào khỏi máy chủ phục vụ người dùng</div><div class="lz-nsub">Build CI, sao lưu, nén video và xuất báo cáo nặng chạy trên worker hoặc nút riêng để không bao giờ giành CPU, đĩa IOPS hay RAM của API đang hứng khách.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn hoá chuỗi timeout &amp; xả kết nối trong mẫu hạ tầng</div><div class="lz-nsub">Mẫu Ingress/nginx và service dùng chung bảo đảm <code>Edge &gt; Proxy &gt; App &gt; DB</code>, khớp <code>keepAliveTimeout</code>, và có <code>preStop</code>/<code>SIGTERM</code> cho deploy không gián đoạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Leo thang từ bảng 60s &rarr; cgroup &rarr; eBPF khi thật sự cần</div><div class="lz-nsub">Kỹ sư trực sự cố soi bảng 60 giây và cgroup trước, rồi mới gắn công cụ CO-RE eBPF chỉ đọc (<code>execsnoop</code>, <code>biolatency</code>, <code>runqlat</code>) từ host — không cài trình biên dịch hay cấp <code>--privileged</code> cho pod ứng dụng.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Chẩn đoán tầng hạ tầng dưới tải là điểm phân biệt rất rõ kỹ sư chỉ biết đọc log ứng dụng với kỹ sư làm chủ được hệ thống production trên các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/docker">Docker</a>:</p>
<ol>
  <li><strong>Intern / Fresher — &ldquo;API trên staging chậm hẳn, nhưng truy vấn PostgreSQL chỉ mất 2 ms và CPU máy chủ mới 20%. Bạn kiểm tra gì tiếp theo?&rdquo;</strong><br><em>Trả lời mẫu:</em> Em chạy trình tự kiểm tra máy chủ và container 60 giây (bảng Brendan Gregg + USE): soi load average và <code>vmstat</code>/<code>iostat</code> xem có tắc <code>iowait</code>/<code>fsync</code> đĩa không (10.1), đọc <code>cpu.stat</code> của container xem có bị bóp CPU <code>nr_throttled</code> dù host đang rảnh không (10.2), kiểm tra bão syscall hay tiến trình con sống ngắn (10.3), và kiểm tra keep-alive, mức nén, timeout của nginx (10.4).<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao <code>p99</code> tăng vọt dù CPU máy chủ rảnh tới 80%? Vì hạn mức <code>cpu.max</code> quá chặt (vd <code>0,5 vCPU</code>) sẽ đóng băng mọi luồng trong container suốt phần còn lại của chu kỳ CFS 100 ms ngay khi đợt bùng phát đa luồng tiêu hết 50 ms CPU.<br><em>Lỗi trả lời hay gặp:</em> Đổ ngay cho Node.js/Java chậm hoặc đề xuất viết lại sang ngôn ngữ khác trước khi kiểm tra cgroup, đĩa và proxy.</li>
  <li><strong>Junior (1–2 năm) — &ldquo;Container cứ chết <code>Exit 137</code>, nhưng lúc nhìn <code>docker stats</code> ngay trước đó RAM chỉ thấy 40%. Sao lạ vậy?&rdquo;</strong><br><em>Trả lời mẫu:</em> Có hai lý do: thứ nhất, <code>docker stats</code> lấy mẫu thưa mỗi 1–2 giây nên rất dễ bỏ lọt đỉnh RAM chớp nhoáng (như đợt export không stream cấp phát <code>Buffer</code> native lớn — bài khởi đầu đo thấy <code>PollMax=0 MB</code> dù <code>TruePeak=16 MB</code>); phải kiểm tra <code>memory.peak</code>, <code>memory.events</code> (<code>oom_kill</code>) và <code>dmesg -T</code>. Thứ hai, <code>Exit 137</code> là <code>SIGKILL (128+9)</code> — Docker cũng bắn tín hiệu này khi container phớt lờ <code>SIGTERM</code> quá <code>stop_grace_period</code> (lúc đó <code>docker inspect</code> ghi <code>OOMKilled: false</code>).<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao đặt <code>--max-old-space-size</code> vẫn không chặn được OOM khi export tệp lớn trong Node.js? Vì <code>Buffer</code> nằm ở bộ nhớ native ngoài heap JavaScript của V8 (<code>external</code> / RSS).<br><em>Lỗi trả lời hay gặp:</em> Mặc định cứ thấy <code>Exit 137</code> là OOM mà không kiểm tra <code>docker inspect --format &#39;{{.State.OOMKilled}}&#39;</code>.</li>
  <li><strong>Mid-level (2–3 năm) — &ldquo;Sau khi đặt nginx trước API Node.js, CPU tăng, socket <code>TIME_WAIT</code> dày đặc và thỉnh thoảng nổ <code>502 Bad Gateway</code> dưới tải. Chuyện gì đang xảy ra?&rdquo;</strong><br><em>Trả lời mẫu:</em> Mặc định <code>proxy_pass</code> của nginx dùng HTTP/1.0 kèm <code>Connection: close</code> nên mỗi request đều mở một kết nối TCP upstream mới (tái dùng <code>0%</code> như ở Lab <code>v0</code>). Cần đủ cả ba chỉ thị: <code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code> và <code>proxy_set_header Connection &quot;&quot;;</code>. Sau đó, để diệt lỗi <code>502</code> chạy đua đóng kết nối, phải đặt <code>server.keepAliveTimeout</code> của Node lớn hơn <code>keepalive_timeout</code> của nginx (vd <code>65s</code> so với <code>60s</code>, kèm <code>headersTimeout = 66s</code>).<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao thường bật HTTP/2 ở biên (Cloudflare/nginx) nhưng chặng nội bộ nginx &harr; container vẫn ưu tiên HTTP/1.1 có pool? HTTP/2 giúp trình duyệt tiết kiệm nhiều vòng RTT qua Internet, còn ở mạng nội bộ một kết nối HTTP/2 dai dẳng dễ ghim dồn toàn bộ tải vào một container cũ khi tự mở rộng ngang.<br><em>Lỗi trả lời hay gặp:</em> Chỉ thêm <code>keepalive 32;</code> trong khối <code>upstream</code> mà quên mất <code>proxy_http_version 1.1;</code> và <code>proxy_set_header Connection &quot;&quot;;</code>.</li>
  <li><strong>Senior / SRE (3+ năm) — &ldquo;Người dùng báo lỗi Cloudflare <code>524</code> ở tuyến báo cáo AI, còn cơ sở dữ liệu vẫn bị đánh nặng sau khi khách đã tắt trang. Bạn xử lý chuỗi timeout và soi nút thắt tầng nhân an toàn thế nào?&rdquo;</strong><br><em>Trả lời mẫu:</em> Xếp lồng chặt chuỗi timeout: <code>Cloudflare (125s) &gt; nginx proxy_read_timeout (vd 45–60s) &gt; App AbortController (vd 25–30s) &gt; DB statement_timeout (10–15s)</code>, đồng thời truyền tín hiệu ngắt kết nối xuống để app huỷ việc ngay thay vì chạy việc zombie (<code>v5</code> kéo cả <code>524</code> lẫn zombie về <code>0</code>). Với tác vụ AI chạy lâu thật sự, chuyển sang SSE có <code>proxy_buffering off</code> hoặc hàng đợi việc nền. Nếu profiler tầng ứng dụng vẫn có điểm mù, chạy công cụ tầng nhân chi phí thấp từ host (<code>perf record -F 99</code> hoặc công cụ CO-RE eBPF chỉ đọc như <code>execsnoop</code>/<code>biolatency</code>) với ranh giới quyền chặt chẽ (không chạy pod <code>--privileged</code>, không gọi <code>printf()</code> trên móc nóng).<br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao <code>bpftrace hist()</code> (hoặc biểu đồ log2 trong RAM) nhẹ hơn <code>strace</code> hàng chục lần trên production? Vì cộng dồn ngay trong eBPF Map của nhân tránh phải đánh thức user-space và in chữ trên từng lời gọi hệ thống, giảm tối đa hiệu ứng người quan sát.<br><em>Lỗi trả lời hay gặp:</em> Tăng <code>proxy_read_timeout</code> lên 300 giây — dài hơn hạn 125 giây của Cloudflare nên chắc chắn vẫn nổ <code>524</code> và chồng chất việc zombie.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy trọn bốn script của Lab 10.5 trên máy bạn (Node 22+, không cần cài gói ngoài):</strong> Chạy lần lượt <code>node chay/perf-10-5-lab/01-chapter10-triage-starter.mjs</code>, <code>node chay/perf-10-5-lab/02-chapter10-golden-ladder-solution.mjs</code>, <code>node chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code>, và <code>node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code>. Xác nhận cả bốn lệnh thoát mã <code>0</code> và sinh ra tệp <code>chay/perf-10-5-lab/m10-perf-report.json</code>.</li>
    <li><strong>Kiểm chứng bộ test CI bắt sống lỗi thoái lui:</strong> Chạy <code>BREAK_INFRA=1 node --test chay/perf-10-5-lab/04-infra-hygiene.test.mjs</code> và xác nhận cả 4 bài test báo đỏ với chẩn đoán rõ ràng (40 socket upstream, 12 lượt spawn, thời gian nén Brotli q=11 cao và 4 lỗi HTTP 524). Chạy lại không có <code>BREAK_INFRA=1</code> để thấy <code>4/4 pass</code>.</li>
    <li><strong>Thử phá một cổng SLO có chủ đích:</strong> Đổi tạm <code>fixProxyKeepAliveAndComp: false</code> ở Chặng 3 trong <code>chay/perf-10-5-lab/03-chapter10-slo-gate-solution.mjs</code>, chạy lại script <code>03</code> để thấy <code>upstream_tcp_reuse &gt;= 85%</code> và <code>catalog_p95 &lt; 65ms</code> kéo <code>Final Verdict</code> sang <code>FAIL</code>. Khôi phục <code>true</code> và chạy lại xác nhận <code>8/8 PASS</code>.</li>
    <li><strong>Chốt Mốc dự án 10 &amp; học tiếp:</strong> Commit <code>docs/m10-infra-report.md</code>, <code>docker-compose.yml</code> và <code>nginx.conf</code> chuẩn hoá, bộ test CI hạ tầng và <code>perf-log.md</code>, gắn thẻ <code>milestone-10</code>, rồi làm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-6-quiz">Kiểm tra Chương 10 (10.6)</a> trước khi bước sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Chương 11 — Hiệu năng frontend nhập môn</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn lệnh trong <code>chay/perf-10-5-lab/</code> thoát mã <code>0</code>, tệp <code>m10-perf-report.json</code> ghi <code>&quot;verdict&quot;: &quot;PASS&quot;</code> trên đủ 8/8 cổng, bạn đã tự kiểm chứng cả cờ <code>BREAK_INFRA=1</code> lẫn đổi <code>fixProxyKeepAliveAndComp: false</code> đều báo <code>FAIL</code> rồi xanh lại khi khôi phục, và repo dự án cuối khoá đã gắn thẻ <code>milestone-10</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">60-Second Host Checklist (Bảng kiểm máy chủ 60 giây)</span><span class="v">Chuỗi lệnh nhanh của Brendan Gregg (<code>uptime</code>, <code>dmesg</code>, <code>vmstat</code>, <code>mpstat</code>, <code>pidstat</code>, <code>iostat</code>, <code>free</code>, <code>sar</code>, <code>top</code>) để khoanh vùng bão hoà CPU, đĩa, RAM hay mạng dưới tải.</span></div>
  <div class="kv"><span class="k">CFS Quota Throttling / <code>nr_throttled</code> (Bóp CPU theo hạn mức container)</span><span class="v">Cơ chế cgroup Linux đóng băng container suốt phần còn lại của chu kỳ 100 ms khi tiêu hết hạn mức CPU, làm <code>p99</code> nhảy vọt dù máy chủ còn lõi rảnh.</span></div>
  <div class="kv"><span class="k">Polling Blind Spot (Điểm mù lấy mẫu của <code>docker stats</code> / <code>ps</code>)</span><span class="v">Lấy mẫu định kỳ thưa 1–2 giây bỏ lọt đợt phình RAM ngắn và tiến trình sống vài mili-giây; cần đọc <code>memory.peak</code> và móc sự kiện.</span></div>
  <div class="kv"><span class="k"><code>Exit 137</code> (Mã thoát <code>SIGKILL</code>: OOM vs Quá hạn dừng)</span><span class="v">Mã POSIX <code>128 + 9</code>, xảy ra khi OOM killer chạm <code>memory.max</code> hoặc khi container phớt lờ <code>SIGTERM</code> vượt quá <code>stop_grace_period</code>.</span></div>
  <div class="kv"><span class="k">Kernel Syscall &amp; Subprocess Storm (Bão lời gọi nhân &amp; tiến trình con)</span><span class="v">Đọc tệp quá nhỏ nhiều lần (64 byte) hoặc gọi tiến trình ngoài liên tục làm tốn CPU nhân và lọt khỏi <code>ps</code>, cần soi bằng <code>perf</code> hoặc <code>execsnoop</code>/eBPF.</span></div>
  <div class="kv"><span class="k">Upstream Keep-Alive &amp; <code>502</code> Race (Tái dùng kết nối &amp; cuộc đua 502)</span><span class="v">Giữ kết nối TCP giữa nginx và app bằng HTTP/1.1 + <code>Connection: &quot;&quot;</code>, đồng thời đặt <code>keepAliveTimeout</code> của app cao hơn ngưỡng rảnh của nginx.</span></div>
  <div class="kv"><span class="k">Compression CPU Trade-off (Đánh đổi CPU khi nén)</span><span class="v">Nén động mức tối đa (Brotli <code>q=11</code>) đánh sập RPS chỉ để tiết kiệm vài trăm byte; ưu tiên nén động mức vừa (<code>q=4</code>/gzip 5) hoặc nén sẵn kèm <code>Vary: Accept-Encoding</code>.</span></div>
  <div class="kv"><span class="k">Nested Timeout Chain &amp; Zombie Work (Chuỗi timeout lồng nhau &amp; việc zombie)</span><span class="v">Đặt <code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code> để tác vụ chậm báo <code>504</code> nhanh và huỷ việc ngay thay vì nổ Cloudflare <code>524</code> và chạy tiếp vô ích.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Khi mã ứng dụng, SQL và cache đều đã gọn, nút thắt nằm ở bốn tầng bên dưới: đĩa/hàng xóm ồn ào trên máy chủ (10.1), giới hạn CPU/RAM của container (10.2), bão syscall/tiến trình sống ngắn ở nhân (10.3), và keep-alive/nén/chuỗi timeout của proxy (10.4).</li>
  <li>Trên LabFlow v10.0, sửa từng tầng hạ tầng cô lập theo Luật vàng (<code>v0 &rarr; v5</code>) tăng thông lượng <strong><code>3,8&times;</code></strong> (<code>79,0 &rarr; 297,9 RPS</code>), cắt <code>p50</code> tới <strong><code>10,0&times;</code></strong> (<code>71,8 &rarr; 7,2 ms</code>), hạ <code>p95</code> từ <code>212,9 &rarr; 90,1 ms</code>, dẹp sạch <code>fsync</code> (<code>52 &rarr; 0</code>), bóp CPU CFS (<code>17 &rarr; 0</code>), gọi tiến trình con (<code>15 &rarr; 0</code>), đỉnh RAM export (<code>16 &rarr; 0,2 MB</code>), bắt tay TCP upstream (<code>80 &rarr; 8</code>), lỗi <code>524</code> (<code>5 &rarr; 0</code>) và việc zombie (<code>4 &rarr; 0</code>).</li>
  <li>Không bao giờ tin riêng bộ lấy mẫu thưa (<code>docker stats</code>, <code>ps</code>) khi đo tải: luôn đối chiếu bằng bộ đếm tích luỹ cgroup (<code>cpu.stat</code>, <code>memory.peak</code>), biểu đồ log2 không sửa code (<code>diagnostics_channel</code> / <code>bpftrace hist()</code>) và dấu vết sự kiện (<code>execsnoop</code>).</li>
  <li>Bật HTTP/2 ở tầng biên (nhanh gấp <code>2,63&times;</code> trên 18 tài nguyên song song chỉ với 1 kết nối TCP) nhưng giữ HTTP/1.1 có pool ở chặng nội bộ, và bắt tín hiệu <code>SIGTERM</code> tử tế để deploy thoát mã <code>0</code> thay vì bị bắn <code>SIGKILL (137)</code>.</li>
  <li>Xếp lồng chặt chuỗi timeout (<code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code>) và đặt <code>keepAliveTimeout = 65_000</code> cao hơn mốc 60 giây của nginx để chặn đồng thời bão <code>524</code>/zombie lẫn lỗi <code>502</code> chập chờn.</li>
  <li>Khoá vĩnh viễn kỷ luật hạ tầng trong CI bằng bộ test <code>node:test</code> tự động (<code>04-infra-hygiene.test.mjs</code>), commit báo cáo và cấu hình Mốc dự án 10 rồi gắn thẻ <code>milestone-10</code>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE &amp; Hiệu năng Linux</span><span class="lc-sub">Tài liệu gốc về khung chẩn đoán USE (Mức dùng, Bão hoà, Lỗi) và bảng kiểm máy chủ 60 giây.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs (Toàn hệ thống &amp; Nhân Linux)</span><span class="lc-sub">Cách chụp gộp ngăn xếp tầng ứng dụng và tầng nhân bằng perf và eBPF khi profiler trong app bị mù.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare — Lỗi 524: A Timeout Occurred</span><span class="lc-sub">Tài liệu chính thức về mốc cắt chờ phản hồi 125 giây của Cloudflare và cách tránh dây chuyền lỗi 524.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP (Keep-Alive, Nén, HTTP/2)</span><span class="lc-sub">Tham chiếu chuẩn về kết nối keep-alive, Content-Encoding, header Vary và ghép kênh HTTP/2.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Báo cáo thật cho thấy giới hạn cứng trong proxy lõi có thể gây lỗi 5xx toàn cầu và ban đầu bị nghi nhầm là DDoS.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">AWS — Tổng kết sự cố US-EAST-1 ngày 07/12/2021</span><span class="lc-sub">Báo cáo chính thức về cách thao tác tự tăng dung lượng kích hoạt nghẽn thiết bị mạng nội bộ diện rộng.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10",
      slug: "perf-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 10: đọc danh sách 60 giây trên Linux (uptime R+D, dòng 1 vmstat/iostat, %iowait vs WAL fsync, hàng xóm ồn ào pidstat và %steal); bắt bẫy cgroups v2 (CPU quota 100 ms làm nr_throttled nhảy p99 dù host rảnh, phân biệt Exit 134 vs OOM 137 vs grace-timeout 137, điểm mù lấy mẫu docker stats so với memory.peak); vượt biên giới user/kernel bằng perf -F 99, eBPF histogram log2 không sửa code (tránh hiệu ứng quan sát kiểu strace/printf), execsnoop bắt bão tiến trình sống ngắn và ranh giới quyền root/CAP_BPF; cùng tối ưu đường mạng proxy (keep-alive HTTP/1.1 nginx->upstream và bẫy đua 502 Node 5s vs nginx 60s, nén động Brotli q=11 vs q=4/nén sẵn và bẫy nén ảnh, ghép kênh HTTP/2 biên vs nội bộ, và chuỗi timeout xếp lồng tránh 524 + việc zombie).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Chapter 10 Quiz</span>
<h2>Verify you can diagnose host, container, kernel, and proxy bottlenecks before Chapter 11</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every teaching lesson of Chapter 10 (and reinforced by Lab 10) — from applying Brendan Gregg's 60-second Linux checklist under load, decoding Linux load average (<code>R + D</code>), discarding line 1 of <code>vmstat</code>/<code>iostat</code>, diagnosing <code>%iowait</code> and PostgreSQL WAL <code>fsync</code> bottlenecks even at low MB/s, and catching co-located noisy neighbors (<code>pidstat</code>) plus shared-VPS <code>%steal</code>; exposing cgroups v2 100 ms CFS CPU throttling (<code>nr_throttled</code>) on a 95.5%-idle host, separating V8 <code>Exit 134</code> vs true OOM <code>Exit 137</code> vs slow-shutdown <code>Exit 137</code> vs clean <code>Exit 0</code>, and defeating <code>docker stats</code> 1.5s polling blind spots with cgroup <code>memory.peak</code>; crossing the user/kernel boundary with <code>perf record -F 99</code> and system-wide flame graphs, avoiding <code>strace</code>/hot-<code>printf()</code> observer effects with Verifier-checked eBPF log2 histograms, catching short-lived subprocess storms missed by <code>ps</code> using <code>execsnoop</code>, and enforcing host-only least-privilege <code>CAP_PERFMON</code>/<code>CAP_BPF</code> boundaries; to fixing nginx's default HTTP/1.0 upstream keep-alive trap and the Node <code>5s</code> vs nginx <code>60s</code> <code>502</code> race, picking dynamic <code>gzip 4–6</code> / <code>brotli q=4</code> vs pre-compressed <code>q=11</code> without compressing images or double-compressing, placing HTTP/2 (+ HTTP/3) at the edge while keeping internal HTTP/1.1 pools, and nesting <code>Cloudflare -&gt; nginx -&gt; App AbortController -&gt; DB</code> timeouts to eliminate <code>524</code>s and zombie work. Note: every measurement cited in the review map, traps, and questions comes verbatim from Lessons 10.1–10.4 (and Lab 10.5) running real Node.js <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, and ApacheBench <code>ab 2.3</code> on macOS arm64 (single local runs; Linux <code>sysstat</code>/<code>cgroupfs</code>/<code>perf</code>/<code>bcc</code>/<code>nginx</code> snippets were illustrative only) — use them to sharpen infrastructure-triage reflexes while remembering your real VPS/staging numbers will differ.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two infrastructure-under-load instincts separate senior backend/SRE engineers from teams that blindly refactor app code or upgrade VPS tiers: (1) <em>verify the host, cgroup, kernel, and proxy BEFORE rewriting business logic</em> — a <code>3.0x</code> <code>p95</code> jump can come from a <code>547.1%</code> noisy neighbor (with API CPU actually dropping!), an <code>80.0%</code> cgroup <code>nr_throttled</code> freeze on a <code>95.5%</code>-idle host, <code>492,240</code> tiny <code>read</code> syscalls invisible to V8 <code>--cpu-prof</code>, <code>3.80 ms</code> child processes invisible to <code>ps</code>, or nginx reopening <code>1,200</code> HTTP/1.0 upstream sockets; and (2) <em>respect hard platform ceilings and safety boundaries</em> — never disable <code>fsync=off</code>, never drop <code>memory.max</code> on a shared VPS, never add <code>privileged: true</code> to an app container for eBPF, never run dynamic <code>brotli q=11</code> (<code>1,116.5x</code> RPS collapse!), and never try to beat Cloudflare's <code>125 s</code> Error <code>524</code> by setting <code>proxy_read_timeout 300s</code>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can run Brendan Gregg's 60-second Linux checklist alongside a load test, discard line 1 of <code>vmstat</code>/<code>mpstat</code>/<code>iostat</code> (since-boot average), explain why Linux load average counts <code>R + D</code>, diagnose synchronous disk/WAL <code>fsync</code> bottlenecks even at <code>~0.58 MB/s</code> (<code>98.4%</code> time in <code>wal_sync</code> -&gt; batching <code>20 rows/tx</code> = <code>16.5x</code> with full ACID, NEVER <code>fsync=off</code>), catch a <code>547.1%</code> noisy neighbor starving API CPU (<code>74.1% -&gt; 61.8%</code> while <code>p95</code> triples <code>7 -&gt; 21 ms</code>), and interpret shared-VPS <code>%steal</code> plus NVMe <code>%util=100%</code> vs <code>await</code>/<code>aqu-sz</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a>).</li>
<li>I can explain why <code>--cpus="0.5"</code> enforces a <code>50 ms / 100 ms</code> cgroups v2 stop-and-go quota (<code>cpu.max = 50000 100000</code>) that drives <code>nr_throttled</code> to <code>80.0%</code> and <code>p99</code> to <code>201.3 ms</code> while <code>HostCPU%=4.5%</code> and 1s <code>docker stats</code> shows <code>38–47%</code>, avoid <code>cluster.fork()</code> using host <code>os.cpus().length</code>, distinguish <code>memory.high</code> (reclaim slowdown) vs <code>memory.max</code> (OOM kill), separate <code>Exit 134</code> (V8 heap) vs OOM <code>Exit 137</code> (native <code>Buffer</code> bypassing <code>--max-old-space-size</code>) vs slow-shutdown <code>Exit 137</code> (<code>OOMKilled=false</code>) vs clean <code>Exit 0</code>, and use <code>memory.peak</code> + streaming instead of trusting 1.5s <code>docker stats</code> (which missed <code>+265.3 MB</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>).</li>
<li>I know why V8 <code>--cpu-prof</code> misses <code>Kernel%=49.6%</code> inside <code>492,240</code> <code>64B</code> syscalls, how to capture whole-system flame graphs safely with <code>perf record -F 99 -a -g</code> + <code>--perf-basic-prof</code> / <code>-XX:+PreserveFramePointer</code> (never <code>-F 10000</code> on a tight VPS), why eBPF Verifier-checked in-kernel log2 histograms (<code>+0.04 ms</code>) crush <code>strace</code>/hot-<code>printf()</code> (<code>17.9–22.4x</code> inflation), how <code>execsnoop</code> catches <code>3.80 ms</code> subprocess storms missed by <code>ps</code> (<code>59.3x</code> <code>p95</code> / <code>13.8x</code> RPS fix), and why eBPF runs from the host with <code>root</code> or <code>CAP_PERFMON</code>/<code>CAP_BPF</code> (never <code>privileged: true</code> on app containers, preferring CO-RE <code>libbpf-tools</code>, auditing via <code>bpftool prog show</code>, and never putting secrets in <code>ARGV</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a>).</li>
<li>I can wire all three nginx upstream keep-alive directives (<code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Connection "";</code> — cutting TCP handshakes <code>109.1x</code>) and set Node <code>keepAliveTimeout = 65_000</code> + <code>headersTimeout = 66_000</code> above nginx's <code>60s</code> to prevent <code>502</code> races, avoid dynamic <code>brotli q=11</code> (<code>1,116.5x</code> RPS collapse!), double compression, compressing images (<code>100.07%</code> bigger), and missing <code>gzip_vary on</code>, choose HTTP/2 (+ HTTP/3/QUIC) at the edge (<code>3.03x</code> faster over 1 TCP conn) vs HTTP/1.1 pools internally, and nest <code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code> timeouts (plus <code>proxy_buffering off</code> for SSE) to achieve <code>0</code> <code>524</code>s and <code>0</code> zombie jobs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>).</li>
<li>I can apply the one-change-at-a-time golden ladder across all five infrastructure layers end-to-end and lock every fix with automated CI hygiene tests and 8-gate SLO verification (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Lesson 10.5 Lab 10</a>).</li>
</ul>

<h3>Signal, error code &amp; Chapter 10 diagnostic quick reference</h3>
<table>
<thead><tr><th>Signal / Code / Setting</th><th>Meaning &amp; trap to watch in Chapter 10</th></tr></thead>
<tbody>
<tr><td><code>uptime</code> (<code>R + D</code>) &amp; <code>vmstat</code>/<code>iostat</code> Line 1</td><td>On Linux, load average counts runnable (<code>R</code>) PLUS uninterruptible disk-I/O wait (<code>D</code>) — load <code>18.4</code> with <code>b=14</code> and <code>wa=82%</code> is disk wait, not CPU burn. Always ignore line 1 of <code>vmstat 1</code>/<code>mpstat 1</code>/<code>iostat -xz 1</code> (average since boot) and read lines 2+.</td></tr>
<tr><td><code>%iowait</code>, WAL <code>fsync</code> &amp; NVMe <code>%util</code></td><td><code>%iowait</code> is a subset of <code>%idle</code>. Low <code>~0.58 MB/s</code> can still saturate storage via synchronous <code>fsync</code> IOPS (<code>98.4%</code> time in <code>wal_sync</code> -&gt; batch <code>20 rows/tx</code> = <code>16.5x</code> with full ACID; NEVER <code>fsync=off</code>). On parallel NVMe, <code>%util=100%</code> without high <code>await</code>/<code>aqu-sz</code> is NOT saturation.</td></tr>
<tr><td>Noisy neighbor <code>pidstat</code> &amp; VPS <code>%steal</code></td><td>When a <code>547.1%</code> co-located batch steals CPU turns, the API's OWN CPU% <em>drops</em> (<code>74.1% -&gt; 61.8%</code>) and <code>p50</code> stays <code>6 ms</code> while <code>p95</code> triples (<code>7 -&gt; 21 ms</code>). High <code>%steal</code> on shared VPS means hypervisor contention outside app code.</td></tr>
<tr><td><code>cpu.max</code> (<code>nr_throttled</code>) vs <code>cpu.weight</code></td><td><code>--cpus="0.5"</code> sets <code>cpu.max = 50000 100000</code> (50 ms/100 ms period). 4 parallel threads burn 50 ms in <code>12.5 ms</code> and freeze <code>87.5 ms</code> (<code>80%</code> <code>nr_throttled</code>, <code>p99=201.3 ms</code>) while <code>HostCPU%=4.5%</code> and 1s polls hide it at <code>38–47%</code>. Never <code>cluster.fork()</code> by host <code>os.cpus().length</code>; <code>cpu.weight</code> only acts under contention.</td></tr>
<tr><td><code>Exit 134</code> vs <code>137</code> (OOM vs Grace) &amp; <code>memory.peak</code></td><td><code>Exit 134</code> = V8 <code>SIGABRT</code> (JS heap); <code>Exit 137</code> = <code>128+9 SIGKILL</code> from EITHER true OOM (<code>OOMKilled=true</code>, e.g. <code>122.2 MB</code> native <code>Buffer</code> bypassing <code>--max-old-space-size</code>) OR ignored <code>SIGTERM</code> past <code>stop_grace_period</code> (<code>OOMKilled=false</code>). Check <code>memory.high</code> vs <code>memory.max</code>, <code>memory.events</code>, <code>dmesg</code>, and <code>memory.peak</code> (1.5s <code>docker stats</code> missed <code>+265.3 MB</code>: <code>45.7</code> vs <code>311.0 MB</code>).</td></tr>
<tr><td><code>perf -F 99</code> &amp; Kernel <code>SysCPU%</code></td><td>V8 <code>--cpu-prof</code> is blind to <code>Kernel%=49.6%</code> inside <code>492,240</code> tiny <code>read</code> syscalls (batching <code>64 KB</code> cut <code>SysCPU</code> <code>4.2x</code> &amp; <code>p95</code> <code>4.1x</code>). Use odd <code>-F 99</code> (avoids 100 Hz lockstep &amp; <code>-F 10000</code> disk floods) + <code>--perf-basic-prof</code> / <code>-XX:+PreserveFramePointer</code> to avoid <code>[unknown]</code> frames.</td></tr>
<tr><td>eBPF Verifier, <code>hist()</code> vs <code>strace</code> &amp; <code>execsnoop</code></td><td>eBPF attaches without code edits, passes in-kernel Verifier, and aggregates in RAM Maps (<code>+0.04 ms</code>, catching <code>12 ms</code> bimodal tail) instead of <code>strace</code>/hot <code>printf()</code> (<code>17.9–22.4x</code> slowdown). <code>execsnoop</code> catches <code>3.80 ms</code> spawns missed by 100 ms <code>ps</code> (<code>0/4p</code> vs <code>600/600</code>; in-process fix = <code>59.3x</code> <code>p95</code>). Run from host with <code>CAP_PERFMON</code>/<code>CAP_BPF</code> (never <code>privileged: true</code>); prefer CO-RE <code>libbpf-tools</code>; never pass secrets in <code>ARGV</code>.</td></tr>
<tr><td>nginx Keep-Alive &amp; Node <code>502</code> Race</td><td><code>proxy_pass</code> defaults to HTTP/1.0 + <code>Connection: close</code>. Requires all 3 directives (<code>upstream keepalive</code>, <code>proxy_http_version 1.1</code>, <code>proxy_set_header Connection ""</code> -&gt; <code>109.1x</code> fewer TCP handshakes, <code>2.88x</code> faster <code>p95</code>). Set Node <code>keepAliveTimeout=65_000</code> &amp; <code>headersTimeout=66_000</code> (&gt; nginx <code>60s</code>) to prevent random <code>502</code>s.</td></tr>
<tr><td><code>gzip</code>/<code>brotli</code> CPU Trap &amp; <code>Vary</code></td><td>Dynamic <code>brotli q=11</code> collapses RPS <code>1,116.5x</code> (<code>7,269.3 -&gt; 6.5 req/s</code>, <code>142.82 ms</code> CPU/req) to save <code>131 B</code>! Use dynamic <code>gzip 4–6</code> or <code>brotli q=4</code> (<code>2.1 ms</code> est 4G vs <code>44.8 ms</code> raw) and pre-compressed <code>q=11</code> (<code>19,886.0 RPS</code>) for static files. Never compress JPEG/WebP (<code>100.07%</code> bigger), never double-compress, and always emit <code>Vary: Accept-Encoding</code>.</td></tr>
<tr><td>HTTP/2 Edge vs Internal &amp; Nested Timeouts</td><td>HTTP/2 loads 24 edge assets <code>3.03x</code> faster over 1 TCP conn (pair with HTTP/3/QUIC for lossy networks), while internal <code>nginx -&gt; container</code> keeps HTTP/1.1 pools to avoid pinning. Nest timeouts outer-to-inner (<code>Cloudflare 125s &gt; nginx 60s &gt; App 25–30s + AbortController &gt; DB 10–15s</code>) -&gt; <code>0</code> <code>524</code>s &amp; <code>0</code> zombies; long AI streams need SSE + <code>proxy_buffering off;</code> or async queues.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Our 4-vCPU Linux server shows load average 18, host CPU user% is barely 5%, and iostat only shows 0.6 MB/s written — yet API latency is terrible. What do you check first?"</em> — Never equate Linux load average with CPU burn: Linux counts <code>R + D</code> (uninterruptible I/O wait). Run Brendan Gregg's 60-second checklist (always skipping line 1 of <code>vmstat</code>/<code>iostat</code>/<code>mpstat</code>): check <code>vmstat 1</code> columns <code>b</code> and <code>wa</code> plus <code>iostat -xz 1</code> <code>w/s</code>, <code>w_await</code>, and <code>aqu-sz</code>. Tiny synchronous <code>fsync</code> writes (such as per-row WAL commits or sync audit logs) can consume <code>98.4%</code> of wall time at just <code>~0.58 MB/s</code>. Fix by batching writes per transaction (<code>16.5x</code> throughput while keeping full ACID <code>fsync=on</code>) and check <code>pidstat -u -w 1</code> / <code>mpstat</code> (<code>%steal</code>) for co-located noisy neighbors.</li>
<li><em>"Our Node.js container's p99 jumps to 200 ms during traffic bursts while host CPU is 95% idle and docker stats sits at 45% — and last week it restarted with Exit 137 even though heap was 5 MB. Explain both."</em> — First, <code>--cpus="0.5"</code> sets a <code>50 ms / 100 ms</code> CFS quota (<code>cpu.max = 50000 100000</code>): 4 parallel threads burn 50 ms in <code>12.5 ms</code> and freeze <code>87.5 ms</code> (<code>nr_throttled=80%</code>), which 1-second <code>docker stats</code> averages away to <code>45%</code> — check <code>/sys/fs/cgroup/cpu.stat</code> and right-size quota or trim bursts (never fork by host <code>os.cpus().length</code>). Second, <code>Exit 137</code> (<code>SIGKILL</code>) is NOT always V8 heap OOM: check <code>docker inspect State.OOMKilled</code>, <code>memory.events</code>, and <code>dmesg</code> — it could be off-heap native <code>Buffer</code>/subprocess RAM hitting <code>memory.max</code> (invisible to <code>--max-old-space-size</code> and missed by 1.5s <code>docker stats</code> polling vs <code>memory.peak</code>) OR ignoring <code>SIGTERM</code> past <code>stop_grace_period</code> (<code>OOMKilled=false</code>).</li>
<li><em>"V8 --cpu-prof looks clean and ps shows no extra processes, yet system CPU is 50% and p95 is 40 ms — how do you investigate safely in production?"</em> — Move below the user/kernel boundary from the Linux host (NEVER add <code>privileged: true</code> to an app container): take a short 15–30s <code>perf record -F 99 -a -g</code> (odd 99 Hz, never <code>-F 10000</code>) with <code>--perf-basic-prof</code> to inspect kernel frames in a system-wide flame graph, and use prebuilt CO-RE <code>libbpf-tools</code> / eBPF probes (<code>execsnoop</code> for short-lived <code>&lt;10 ms</code> subprocess storms missed by <code>ps</code>, <code>biolatency</code> / in-kernel <code>hist()</code> maps instead of <code>strace</code> or hot <code>printf()</code> which inflate latency <code>18–22x</code>). Restrict access via <code>CAP_PERFMON</code>/<code>CAP_BPF</code> + <code>unprivileged_bpf_disabled=1</code> and never put secrets in CLI <code>ARGV</code>.</li>
<li><em>"After putting nginx + Cloudflare in front of Express, users hit random 502s, CPU pegs at 100% on JSON routes, and long AI reports fail with Cloudflare 524 while DB queries keep running. How do you fix the proxy path?"</em> — Four clean fixes: (1) enable all three upstream keep-alive directives (<code>upstream keepalive</code>, <code>proxy_http_version 1.1</code>, <code>proxy_set_header Connection ""</code>) AND raise Node <code>keepAliveTimeout = 65_000</code> / <code>headersTimeout = 66_000</code> above nginx's <code>60s</code> to kill the <code>502</code> race; (2) switch dynamic JSON from <code>brotli q=11</code> (<code>1,116.5x</code> RPS collapse!) to <code>gzip 4–6</code> or <code>brotli q=4</code>, compress once at the edge/nginx, skip images, and emit <code>Vary: Accept-Encoding</code>; (3) keep HTTP/2 (+ HTTP/3) at the edge and HTTP/1.1 pools internally; and (4) nest timeouts outer-to-inner (<code>Cloudflare 125s &gt; nginx 60s &gt; App 25–30s + AbortController &gt; DB 10–15s</code>) and move long AI tasks to SSE (<code>proxy_buffering off;</code>) or async background jobs.</li>
</ul>
<p><strong>In real companies:</strong> Production SRE and platform teams bundle a 60-second host snapshot + cgroup v2 telemetry (<code>nr_throttled</code>, <code>throttled_usec</code>, <code>memory.peak</code>, <code>oom_kill</code>) right next to k6 latency panels in Grafana, offload CI/Docker builds and heavy batch jobs off serving VPS nodes, enforce explicit container <code>memory.max</code> + graceful <code>SIGTERM</code> handlers, standardize CO-RE eBPF profiling strictly from hardened host bastions (audited via <code>bpftool</code>), standardize nginx templates with HTTP/1.1 upstream keep-alive, sane dynamic compression + <code>Vary</code>, and strictly nested timeout budgets, and verify infrastructure hygiene in CI on every release.</p>
</div>

<h3>Chapter 10 arc at a glance</h3>
<p>Picture your serving stack as a bustling lunchtime pho restaurant inside a shared food court: first, before blaming the chef's recipe, you spend 60 seconds checking the building's vital signs — are orders piling up at the stove (<code>R</code>) or waiting on the slow broth-delivery van (<code>D</code> / <code>fsync</code>), and is the stall next door hogging all the power (<code>pidstat</code> noisy neighbor / <code>%steal</code>)? (<strong>10.1 Linux in 60 Seconds</strong>); next you inspect your own stall's utility meter — a <code>0.5 vCPU</code> gas timer (<code>cpu.max</code>) shuts off your stove for <code>87.5 ms</code> every time 4 cooks fire burners together even when the food court has plenty of gas, a <code>memory.max</code> breaker trips <code>Exit 137</code> (distinct from the manager pulling the plug after <code>stop_grace_period</code>!), and glancing at the meter every 1.5 seconds (<code>docker stats</code>) misses quick <code>311 MB</code> spikes (<strong>10.2 Container Limits &amp; OOM</strong>); when the kitchen camera (<code>--cpu-prof</code>) and periodic clipboard checks (<code>ps</code>) still miss hidden waste, you switch on the food court's ceiling camera (<code>perf -F 99</code>) and lightweight hallway counters (eBPF <code>hist()</code> / <code>execsnoop</code>) from the building office without slowing the cooks or handing them master keys (<strong>10.3 perf, eBPF &amp; bpftrace</strong>); finally you tune the delivery window out to the street — keeping dedicated couriers on standby (<code>nginx</code> HTTP/1.1 keep-alive + Node <code>65s</code> timeout), vacuum-packing broth quickly (<code>brotli q=4</code>) instead of hand-wrapping for ~143 ms (<code>q=11</code>), sending 24 side dishes on one wide tray at the street door (HTTP/2), and making sure the kitchen cancels a stuck order <em>before</em> the street dispatcher hangs up at 125 seconds (nested timeouts preventing <code>524</code> + zombies) (<strong>10.4 Network &amp; Proxy</strong>) before fixing all five bottlenecks one step at a time in <strong>10.5 Lab 10</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 10.1</span><span class="lz-t">Linux in 60 Seconds</span><span class="lz-d">10-command checklist, R+D load average, skip line 1, WAL fsync vs low MB/s (16.5x batch), noisy neighbor (3.0x p95 while API CPU drops), %steal &amp; NVMe %util.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 10.2</span><span class="lz-t">Container Limits &amp; OOM</span><span class="lz-d">cgroups v2 100ms CFS quota (80% nr_throttled on idle host), Exit 134 vs OOM 137 vs grace-timeout 137 vs 0, memory.high vs max, and docker stats vs memory.peak (+265.3 MB).</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 10.3</span><span class="lz-t">perf, eBPF &amp; bpftrace</span><span class="lz-d">perf -F 99 + symbols for SysCPU (4.2x), eBPF Verifier + in-kernel log2 hist() vs strace/printf (22.4x), execsnoop for 3.8ms spawns (59.3x), host CAP_PERFMON/CAP_BPF.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 10.4</span><span class="lz-t">Network &amp; Proxy</span><span class="lz-d">nginx 3-directive HTTP/1.1 keep-alive (109.1x) + Node 65s vs 502 race, brotli q=4 vs q=11 (1,116.5x collapse) + Vary, HTTP/2 edge (3.03x) vs internal, nested timeouts (0 524/zombies).</span></div>
<div class="lz-step"><span class="lz-k">5. Lesson 10.5</span><span class="lz-t">Lab 10 &amp; Milestone 10</span><span class="lz-d">Fix all 5 infra bottlenecks one change at a time (v0 -&gt; v5: 3.5x RPS, 0 throttle/524/zombies), pass 8/8 SLO gates, and lock in CI infra-hygiene tests.</span></div>
<div class="lz-step"><span class="lz-k">6. Next: Ch 11</span><span class="lz-t">Frontend Performance</span><span class="lz-d">Move from server/proxy latency up to the browser experience: Core Web Vitals (LCP, INP, CLS), RUM, bundle waterfalls, and Lighthouse CI in Chapter 11.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why Chapter 10 discipline matters:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Next.js, Express/TypeScript, PostgreSQL/Prisma, and Redis), almost every Chapter 10 lesson happened in real life: parallel Docker builds on the VPS were killed by OOM (<code>exit 137</code>) while build cache swelled to <code>7.6 GB</code> on the PostgreSQL disk (resolved by moving builds to a home 12-core / 31 GB machine); on <strong>06/07/2026</strong> a deploy race triggered <code>Exited (137)</code> plus orphan containers; on <strong>18/08/2026</strong> free VPS disk plunged to <code>1.8 GB</code> (<code>no space left on device</code>) and a wrong Alpine/musl Dockerfile caused <code>502</code> for ~7 minutes; an overlapping test run once triggered a false LLM stream error (classic noisy-neighbor measurement pollution); and Cloudflare's <code>~100–125 s</code> Error <code>524</code> limit forced long AI tasks onto streaming or background jobs. Publicly, <strong>GitLab.com (31/01/2017)</strong> started with spam load lagging a PostgreSQL replica before an operator deleted the primary data directory (~6 hours of data lost); <strong>Meta/Facebook (04/10/2021)</strong> lost backbone/BGP connectivity for ~6 hours during a capacity-audit maintenance command; <strong>AWS us-east-1 (07/12/2021)</strong> saw scaling trigger anomalous client network congestion; <strong>Discord (06/03/2023)</strong> cut p99 read/write latency to <code>15 ms</code>/<code>5 ms</code> with Rust data services and request coalescing; and <strong>Cloudflare (18/11/2025)</strong> suffered global <code>5xx</code> outages after a doubled Bot Management feature file breached FL2's 200-feature cap (initially mistaken for DDoS). <strong>Attacker/security traps:</strong> synchronous-log disk I/O amplification pushing latency past Cloudflare <code>524</code> at low CPU, OOM / CPU-quota amplification on unstreamed exports, leaking secrets in CLI <code>ARGV</code> captured by <code>execsnoop</code> or abusing root eBPF/<code>uprobe</code> as stealth rootkits, Slowloris / HTTP/2 Rapid Reset proxy exhaustion, and compression bombs / BREACH side-channels.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">60-second Linux checklist, R+D load average, line 1 trap, %iowait &amp; PostgreSQL WAL fsync</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a> (Demos 1–2: CPU <code>99.1%</code> vs Disk <code>fsync</code> <code>2.5%</code>/<code>VolCtx=1,456</code> -&gt; <code>26.9x</code> batch; PG WAL <code>98.4%</code> time in <code>430</code> syncs at <code>~0.58 MB/s</code> -&gt; <code>20 rows/tx</code> <code>16.5x</code> with full ACID, never <code>fsync=off</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Noisy neighbor (pidstat/ps), why API CPU drops under starvation, %steal &amp; NVMe %util</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a> (Demo 3 &amp; Sections 4–7: <code>547.1%</code> batch cuts API CPU <code>74.1% -&gt; 61.8%</code> while <code>p50</code> stays <code>6 ms</code> and <code>p95</code> triples <code>7 -&gt; 21 ms</code>; shared VPS <code>%steal=28%</code>; NVMe <code>%util=100%</code> vs <code>await</code>/<code>aqu-sz</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">cgroups v2 100 ms CFS quota, nr_throttled on idle host, cpu.max vs cpu.weight &amp; os.cpus()</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a> (Demo 1 &amp; Sections 2–3: <code>0.5 vCPU</code> 4-thread burst hits <code>80.0%</code> <code>nr_throttled</code>, <code>p99=201.3 ms</code> at <code>HostCPU%=4.5%</code> and 1s polls <code>[45%, 47%, 38%]</code>; <code>2.0 vCPU</code> <code>4.5x</code> / trim burst <code>12.4x</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">memory.high vs memory.max, Exit 134 vs OOM 137 vs grace-timeout 137 &amp; docker stats vs memory.peak</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a> (Demos 2–3 &amp; Sections 4–6: native <code>Buffer</code> <code>122.2 MB</code> OOM <code>137</code> vs slow-shutdown <code>137</code> <code>OOMKilled=false</code> vs clean <code>Exit 0</code>; 1.5s <code>docker stats</code> <code>45.7 MB</code> missing <code>+265.3 MB</code> vs <code>memory.peak=311.0 MB</code> -&gt; stream <code>2.6x</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">User vs kernel boundary, perf record -F 99 + symbols &amp; eBPF Verifier/hist() vs strace/printf</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a> (Demos 1–2: <code>492,240</code> <code>64B</code> reads = <code>49.6%</code> <code>SysCPU</code> hidden from V8 -&gt; <code>4.2x</code>/<code>4.1x</code> fix; per-event trace <code>17.9–22.4x</code> slowdown vs log2 <code>hist()</code> <code>+0.04 ms</code> catching <code>12 ms</code> tail).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">execsnoop short-lived subprocess storms, host-only CAP_PERFMON/CAP_BPF, CO-RE &amp; ARGV security</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a> (Demo 3 &amp; Sections 4–6: <code>3.80 ms</code> spawns missed by <code>ps</code> <code>0/4p</code> vs <code>execsnoop</code> <code>600/600</code> -&gt; <code>59.3x</code> <code>p95</code> / <code>13.8x</code> RPS; no <code>privileged: true</code> on app containers; CO-RE <code>libbpf-tools</code>; <code>bpftool</code> &amp; no secrets in <code>ARGV</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">nginx 3-directive HTTP/1.1 keep-alive, Node 65s 502 race, brotli q=11 trap, images &amp; Vary</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a> (Demos 1–2: keep-alive <code>109.1x</code> fewer TCP / <code>2.88x</code> <code>p95</code>; Node <code>65s</code> &gt; nginx <code>60s</code>; dynamic <code>brotli q=11</code> <code>1,116.5x</code> RPS collapse vs <code>q=4</code> <code>2.1 ms</code> 4G &amp; pre-compressed <code>19,886.0 RPS</code>; image <code>100.07%</code> trap &amp; <code>gzip_vary on</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">HTTP/2 edge vs internal hop, TCP HoL, nested timeout chains (524 vs 504/zombies) &amp; SSE buffering</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a> (Demos 3–4: HTTP/2 <code>3.03x</code> faster over 1 TCP conn at edge vs HTTP/1.1 internal pools; nested <code>Edge &gt; Proxy &gt; App Abort &gt; DB</code> turns <code>16</code> <code>524</code> + <code>16</code> zombies into <code>0</code> <code>524</code> / <code>0</code> zombies; <code>proxy_buffering off</code> for SSE) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Lab 10.5</a>.</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Misreading summary meters on Linux hosts and containers.</strong> Four classic optical illusions waste hours during infrastructure triage: (1) reading line 1 of <code>vmstat</code>/<code>iostat</code> (since-boot average), treating Linux load average <code>18.4</code> as pure CPU burn when <code>D</code>-state <code>fsync</code> wait dominates at <code>~0.58 MB/s</code>, or assuming a <em>drop</em> in <code>API_%CPU</code> (<code>74.1% -&gt; 61.8%</code>) with flat <code>p50=6 ms</code> rules out a <code>547.1%</code> noisy neighbor; (2) trusting 1-second <code>docker stats</code> polling (<code>[45%, 47%, 38%]</code> CPU and <code>45.7 MB</code> RAM) while cgroup <code>cpu.stat</code> hits <code>80.0%</code> <code>nr_throttled</code> and <code>memory.peak</code> spikes to <code>311.0 MB</code> (<code>+265.3 MB</code> missed!); (3) assuming every <code>Exit 137</code> is OOM without checking <code>OOMKilled</code>/<code>dmesg</code> (ignoring <code>SIGTERM</code> past <code>stop_grace_period</code> ALSO exits <code>137</code>!) or thinking <code>--max-old-space-size</code> caps native <code>Buffer</code>s; and (4) trusting 100 ms <code>ps</code> polling or V8 <code>--cpu-prof</code> alone when <code>3.80 ms</code> child spawns and <code>49.6%</code> kernel <code>SysCPU</code> are hiding below user-space.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — "Quick fixes" on kernel, container, or proxy knobs that break production worse.</strong> Five tempting shortcuts backfire hard under load: (1) setting PostgreSQL <code>fsync=off</code> or removing container <code>memory.max</code> (risking total DB corruption or host OOM killing PostgreSQL on a 6 GB VPS); (2) adding <code>privileged: true</code> to an Express container for eBPF, running <code>perf record -F 10000</code>, or attaching <code>strace -f</code> / hot <code>bpftrace printf()</code> under load (security compromise, disk flood, or <code>17.9–22.4x</code> observer-effect latency explosion); (3) adding only <code>upstream { keepalive 32; }</code> without HTTP/1.1 + empty <code>Connection</code> header, or leaving Node's <code>5s</code> <code>keepAliveTimeout</code> below nginx's <code>60s</code> (random <code>502</code>s); (4) turning on dynamic <code>brotli q=11</code> (<code>1,116.5x</code> RPS collapse!), compressing JPEG/PNG (<code>100.07%</code> bigger), double-compressing in Express + nginx, or dropping <code>Vary: Accept-Encoding</code>; and (5) cranking <code>proxy_read_timeout</code> to <code>300s</code> to "fix" Cloudflare <code>524</code> (impossible past Cloudflare's <code>125 s</code> ceiling — only creates <code>16/16</code> zombie jobs until you nest timeouts with <code>AbortController</code> and move long AI work to SSE with <code>proxy_buffering off</code> or async queues).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered diagnosing and fixing infrastructure bottlenecks from Linux <code>vmstat</code>/<code>iostat</code> and cgroups v2 down to <code>perf</code>/eBPF and the <code>Cloudflare -&gt; nginx -&gt; Node</code> proxy path — make sure you have also completed the hands-on golden ladder and CI guard in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">10.5 — Lab 10 &amp; Milestone 10</a>, then move straight up to the user's browser in Chapter 11: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">11.1 — Core Web Vitals in one lesson: LCP, INP, CLS</a>. Preparing for backend, DevOps, or Docker interviews? Pair this chapter with the <a href="/roadmap/backend">Backend Roadmap</a>, <a href="/roadmap/devops">DevOps Roadmap</a>, and <a href="/roadmap/docker">Docker Roadmap</a>. If you score below 6/8, read the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 10:</strong></p>
<ul>
<li><strong>Linux diagnostics, OS cgroups, OOM, perf &amp; eBPF:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Linux 0.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux 5.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Linux 12.3</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux 14.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-4-da-loi">OS 3.4</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">OS 8.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-2-strace-ltrace">OS 11.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">OS 12.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">OS 15.2</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS 15.5</a>.</li>
<li><strong>Docker limits &amp; VPS operations (Exit 137, OOM, swap, disk):</strong> <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>.</li>
<li><strong>Nginx proxy, HTTP/2, HTTP/3, compression &amp; gateway codes:</strong> <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">Nginx 9.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-3-http3">Networking 7.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-1-dung-lab">Networking 13.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">Networking 13.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-3-toi-uu">Networking 13.3</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> container orchestration &amp; pod CPU/RAM limits (<a href="/courses/kubernetes">/courses/kubernetes</a>), eBPF/container runtime security (<a href="/courses/cloud-container-security">/courses/cloud-container-security</a>), L4/L7 proxy flood defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), async background job pipelines (<a href="/courses/background-jobs">/courses/background-jobs</a>), and large-scale SRE incident operations (<a href="/courses/incident-response">/courses/incident-response</a>, <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method &amp; Linux Performance</span><span class="lc-sub">Authoritative checklist for Utilization, Saturation, and Errors across CPU, memory, disk, and network under load.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Official guide to generating and reading whole-system user + kernel flame graphs from Linux perf and eBPF profiles.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Foundational reference for the Four Golden Signals (Latency, Traffic, Errors, Saturation) used to pair host/container telemetry with load tests.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Official reference for HTTP/1.1 persistent connections, HTTP/2 multiplexing, Content-Encoding, Vary: Accept-Encoding, and 502/504 status codes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Troubleshooting Error 524</span><span class="lc-sub">Official documentation explaining Cloudflare's 125-second origin response timeout and why long tasks need streaming or asynchronous processing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Real production postmortem showing how a doubled Bot Management feature file breached hard proxy limits and triggered widespread 5xx errors.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Kiểm tra Chương 10</span>
<h2>Kiểm tra năng lực chẩn đoán máy chủ, container, nhân Linux và đường proxy trước khi sang Chương 11</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài dạy của Chương 10 (và nối liền với Lab 10) — từ áp dụng danh sách kiểm tra Linux 60 giây của Brendan Gregg ngay khi chạy tải, giải mã load average (tải trung bình) trên Linux (<code>R + D</code>), bỏ qua dòng 1 của <code>vmstat</code>/<code>iostat</code>, bắt nghẽn <code>%iowait</code> (tỉ lệ CPU rảnh đang chờ đĩa) và WAL <code>fsync</code> (ép xả nhật ký ghi xuống đĩa) của PostgreSQL dù băng thông MB/s thấp, cùng bắt "hàng xóm ồn ào" (noisy neighbor) bằng <code>pidstat</code> và <code>%steal</code> (phần CPU bị máy chủ vật lý lấy mất) trên VPS chia sẻ; lật mặt cơ chế bóp CPU (CPU throttling) theo chu kỳ 100 ms của cgroups v2 (nhóm điều khiển tài nguyên nhân Linux) làm <code>nr_throttled</code> (số chu kỳ bị đóng băng) đẩy <code>p99</code> nhảy vọt dù CPU host rảnh 95,5%, phân biệt <code>Exit 134</code> (tràn V8 heap) vs <code>Exit 137</code> do OOM (hết RAM bị nhân giết) vs <code>Exit 137</code> do tắt chậm quá <code>stop_grace_period</code> (thời gian ân hạn dừng) vs <code>Exit 0</code> sạch, và phá điểm mù lấy mẫu 1,5 giây của <code>docker stats</code> bằng <code>memory.peak</code> (đỉnh RAM thật); vượt biên giới user-space/kernel-space (không gian ứng dụng/nhân) với <code>perf record -F 99</code> và flame graph (biểu đồ ngọn lửa) toàn hệ thống, tránh hiệu ứng quan sát (observer effect) của <code>strace</code>/<code>printf()</code> nóng bằng eBPF (mã chèn an toàn vào nhân) đã qua Verifier (bộ kiểm duyệt nhân) gom histogram log2 trong RAM, bắt bão tiến trình con sống ngắn bị <code>ps</code> bỏ lọt bằng <code>execsnoop</code>, và giữ ranh giới quyền tối thiểu <code>CAP_PERFMON</code>/<code>CAP_BPF</code> chạy từ host; cho tới sửa bẫy mặc định HTTP/1.0 keep-alive (tái dùng kết nối) của nginx và lỗi đua <code>502</code> giữa Node <code>5s</code> với nginx <code>60s</code>, chọn nén động <code>gzip 4–6</code> / <code>brotli q=4</code> vs nén sẵn <code>q=11</code> mà không nén ảnh hay nén kép, đặt HTTP/2 (+ HTTP/3) ở biên còn nội bộ giữ pool HTTP/1.1, và xếp lồng timeout <code>Cloudflare -&gt; nginx -&gt; App AbortController -&gt; DB</code> để triệt sạch <code>524</code> cùng việc zombie (việc chạy cố sau khi khách đã bị cắt). Lưu ý: mọi số đo trích trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy nguyên văn từ Bài 10.1–10.4 (và Lab 10.5) chạy thật trên Node.js <code>v26.8.1</code>, PostgreSQL <code>14.19</code> và ApacheBench <code>ab 2.3</code> ở máy soạn macOS arm64 (một lần chạy cục bộ; các lệnh Linux <code>sysstat</code>/<code>cgroupfs</code>/<code>perf</code>/<code>bcc</code>/<code>nginx</code> chỉ là minh hoạ cú pháp) — hãy dùng để rèn phản xạ chẩn đoán hạ tầng, còn trên VPS/staging thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ hạ tầng dưới tải phân tách kỹ sư backend/SRE dày dạn với nhóm chỉ biết sửa bừa code app hay vội nâng gói VPS: (1) <em>soi máy chủ, cgroup, nhân Linux và proxy TRƯỚC khi viết lại logic nghiệp vụ</em> — một cú nhảy <code>p95</code> gấp <code>3,0×</code> có thể đến từ hàng xóm ồn ào <code>547,1%</code> (làm CPU của chính API tụt xuống!), một cú đóng băng cgroup <code>nr_throttled=80,0%</code> trên máy chủ rảnh <code>95,5%</code>, <code>492.240</code> syscall <code>read</code> bé xíu mà V8 <code>--cpu-prof</code> không thấy, tiến trình con sống <code>3,80 ms</code> lọt sạch khỏi <code>ps</code>, hay nginx mở lại <code>1.200</code> socket HTTP/1.0 tới upstream; và (2) <em>tôn trọng trần cứng hạ tầng và ranh giới an toàn</em> — cấm tắt <code>fsync=off</code>, cấm bỏ <code>memory.max</code> trên VPS dùng chung, cấm cấp <code>privileged: true</code> cho container app để chạy eBPF, cấm nén động <code>brotli q=11</code> (sập <code>1.116,5×</code> RPS!), và không bao giờ cố vượt trần <code>125 s</code> lỗi <code>524</code> của Cloudflare bằng cách vặn <code>proxy_read_timeout 300s</code>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi áp được danh sách kiểm tra Linux 60 giây của Brendan Gregg song song với bài load test, luôn bỏ qua dòng 1 của <code>vmstat</code>/<code>mpstat</code>/<code>iostat</code> (trung bình từ lúc boot), giải thích được vì sao load average Linux đếm cả <code>R + D</code>, bắt được nghẽn đĩa/WAL <code>fsync</code> dù chỉ ghi <code>~0,58 MB/s</code> (<code>98,4%</code> thời gian chờ <code>wal_sync</code> -&gt; gom lô <code>20 dòng/tx</code> tăng <code>16,5×</code> giữ trọn ACID, CẤM <code>fsync=off</code>), bắt được hàng xóm ồn ào <code>547,1%</code> làm CPU API tụt (<code>74,1% -&gt; 61,8%</code>) trong khi <code>p95</code> tăng 3× (<code>7 -&gt; 21 ms</code>), và đọc đúng <code>%steal</code> VPS chia sẻ cùng <code>%util=100%</code> của NVMe bên cạnh <code>await</code>/<code>aqu-sz</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a>).</li>
<li>Tôi giải thích được vì sao <code>--cpus="0.5"</code> áp hạn mức chạy–dừng <code>50 ms / 100 ms</code> của cgroups v2 (<code>cpu.max = 50000 100000</code>) đẩy <code>nr_throttled</code> lên <code>80,0%</code> và <code>p99</code> lên <code>201,3 ms</code> dù <code>HostCPU%=4,5%</code> và <code>docker stats</code> 1s chỉ báo <code>38–47%</code>, tránh gọi <code>cluster.fork()</code> theo <code>os.cpus().length</code> của host, phân biệt <code>memory.high</code> (ép thu hồi làm chậm) với <code>memory.max</code> (giết OOM), tách rõ <code>Exit 134</code> (V8 heap) vs OOM <code>Exit 137</code> (<code>Buffer</code> native vượt qua <code>--max-old-space-size</code>) vs tắt chậm <code>Exit 137</code> (<code>OOMKilled=false</code>) vs <code>Exit 0</code> sạch, và dùng <code>memory.peak</code> + stream thay vì tin <code>docker stats</code> 1,5s (bỏ lọt <code>+265,3 MB</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>).</li>
<li>Tôi hiểu vì sao V8 <code>--cpu-prof</code> mù trước <code>Kernel%=49,6%</code> trong <code>492.240</code> syscall <code>64B</code>, biết chạy flame graph toàn hệ thống an toàn bằng <code>perf record -F 99 -a -g</code> + <code>--perf-basic-prof</code> / <code>-XX:+PreserveFramePointer</code> (cấm <code>-F 10000</code> trên VPS chật đĩa), giải thích vì sao histogram log2 trong eBPF Map qua Verifier (<code>+0,04 ms</code>) vượt xa <code>strace</code>/<code>printf()</code> nóng (làm chậm <code>17,9–22,4×</code>), dùng <code>execsnoop</code> bắt bão tiến trình con <code>3,80 ms</code> lọt khỏi <code>ps</code> (sửa nội tiến trình kéo <code>p95</code> <code>59,3×</code> / RPS <code>13,8×</code>), và luôn chạy eBPF từ host bằng <code>root</code> hoặc <code>CAP_PERFMON</code>/<code>CAP_BPF</code> (cấm <code>privileged: true</code> trên container app, ưu tiên CO-RE <code>libbpf-tools</code>, rà bằng <code>bpftool prog show</code>, cấm truyền bí mật qua <code>ARGV</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>).</li>
<li>Tôi cấu hình đủ bộ ba keep-alive upstream trong nginx (<code>upstream { keepalive 32; }</code>, <code>proxy_http_version 1.1;</code>, <code>proxy_set_header Connection "";</code> — giảm <code>109,1×</code> bắt tay TCP) kèm đặt Node <code>keepAliveTimeout = 65_000</code> + <code>headersTimeout = 66_000</code> lớn hơn <code>60s</code> của nginx để dập lỗi đua <code>502</code>, tránh nén động <code>brotli q=11</code> (sập <code>1.116,5×</code> RPS!), tránh nén kép, tránh nén ảnh (phình <code>100,07%</code>) và luôn bật <code>gzip_vary on</code>, đặt HTTP/2 (+ HTTP/3/QUIC) ở biên (nhanh <code>3,03×</code> trên 1 TCP) còn nội bộ giữ pool HTTP/1.1, và xếp lồng timeout <code>Edge &gt; Proxy &gt; App AbortController &gt; DB</code> (kèm <code>proxy_buffering off</code> cho SSE) để đạt <code>0</code> lỗi <code>524</code> và <code>0</code> việc zombie (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>).</li>
<li>Tôi đi được trọn bậc thang luật vàng (một thay đổi — một phép đo) qua cả 5 tầng hạ tầng và khoá mọi bản sửa bằng chốt kiểm vệ sinh hạ tầng trong CI cùng 8 cổng SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Bài 10.5 Lab 10</a>).</li>
</ul>

<h3>Bảng tra cứu tín hiệu, mã lỗi &amp; dấu vân tay Chương 10</h3>
<table>
<thead><tr><th>Tín hiệu / Mã lỗi / Cấu hình</th><th>Ý nghĩa &amp; bẫy cần nhớ trong Chương 10</th></tr></thead>
<tbody>
<tr><td><code>uptime</code> (<code>R + D</code>) &amp; Dòng 1 <code>vmstat</code>/<code>iostat</code></td><td>Trên Linux, load average đếm cả luồng chạy/chờ CPU (<code>R</code>) LẪN luồng chờ I/O đĩa không ngắt được (<code>D</code>) — load <code>18,4</code> kèm <code>b=14</code> và <code>wa=82%</code> là nghẽn đĩa, không phải đốt CPU. Luôn bỏ dòng 1 của <code>vmstat 1</code>/<code>mpstat 1</code>/<code>iostat -xz 1</code> (trung bình từ lúc boot) và chỉ đọc từ dòng 2.</td></tr>
<tr><td><code>%iowait</code>, WAL <code>fsync</code> &amp; <code>%util</code> NVMe</td><td><code>%iowait</code> là tập con của <code>%idle</code>. Ghi thấp <code>~0,58 MB/s</code> vẫn làm bão hoà đĩa nếu dính IOPS <code>fsync</code> đồng bộ (<code>98,4%</code> thời gian chờ <code>wal_sync</code> -&gt; gom <code>20 dòng/tx</code> tăng <code>16,5×</code> giữ trọn ACID; CẤM <code>fsync=off</code>). Trên NVMe song song, <code>%util=100%</code> khi <code>await</code>/<code>aqu-sz</code> thấp CHƯA phải bão hoà.</td></tr>
<tr><td>Hàng xóm ồn ào <code>pidstat</code> &amp; <code>%steal</code> VPS</td><td>Khi batch chạy chung ăn <code>547,1%</code> CPU, chính CPU% của API lại <em>tụt</em> (<code>74,1% -&gt; 61,8%</code>) và <code>p50</code> giữ nguyên <code>6 ms</code> trong khi <code>p95</code> tăng <code>3,0×</code> (<code>7 -&gt; 21 ms</code>). <code>%steal</code> cao trên VPS chia sẻ là tranh chấp ở tầng hypervisor ngoài tầm code.</td></tr>
<tr><td><code>cpu.max</code> (<code>nr_throttled</code>) vs <code>cpu.weight</code></td><td><code>--cpus="0.5"</code> đặt <code>cpu.max = 50000 100000</code> (50 ms mỗi chu kỳ 100 ms). 4 luồng song song đốt sạch 50 ms trong <code>12,5 ms</code> rồi đóng băng <code>87,5 ms</code> (<code>80%</code> <code>nr_throttled</code>, <code>p99=201,3 ms</code>) dù <code>HostCPU%=4,5%</code> và poll 1s chỉ báo <code>38–47%</code>. Cấm <code>cluster.fork()</code> theo <code>os.cpus().length</code> của host; <code>cpu.weight</code> chỉ tác dụng khi tranh chấp.</td></tr>
<tr><td><code>Exit 134</code> vs <code>137</code> (OOM vs Grace) &amp; <code>memory.peak</code></td><td><code>Exit 134</code> = V8 <code>SIGABRT</code> (JS heap); <code>Exit 137</code> = <code>128+9 SIGKILL</code> do OOM thật (<code>OOMKilled=true</code>, vd <code>122,2 MB</code> <code>Buffer</code> native vượt <code>--max-old-space-size</code>) HOẶC phớt lờ <code>SIGTERM</code> quá <code>stop_grace_period</code> (<code>OOMKilled=false</code>). Soi <code>memory.high</code> vs <code>memory.max</code>, <code>memory.events</code>, <code>dmesg</code> và <code>memory.peak</code> (<code>docker stats</code> 1,5s bỏ lọt <code>+265,3 MB</code>: <code>45,7</code> vs <code>311,0 MB</code>).</td></tr>
<tr><td><code>perf -F 99</code> &amp; <code>SysCPU%</code> nhân Linux</td><td>V8 <code>--cpu-prof</code> mù trước <code>Kernel%=49,6%</code> trong <code>492.240</code> syscall <code>read</code> bé (gom <code>64 KB</code> hạ <code>SysCPU</code> <code>4,2×</code> &amp; <code>p95</code> <code>4,1×</code>). Dùng tần số lẻ <code>-F 99</code> (tránh đồng pha 100 Hz và đầy đĩa như <code>-F 10000</code>) + <code>--perf-basic-prof</code> / <code>-XX:+PreserveFramePointer</code> tránh khung <code>[unknown]</code>.</td></tr>
<tr><td>eBPF Verifier, <code>hist()</code> vs <code>strace</code> &amp; <code>execsnoop</code></td><td>eBPF gắn không cần sửa code, qua Verifier nhân và gom trong RAM Map (<code>+0,04 ms</code>, bắt cụm đuôi <code>12 ms</code>) thay vì <code>strace</code>/<code>printf()</code> nóng (chậm <code>17,9–22,4×</code>). <code>execsnoop</code> bắt tiến trình <code>3,80 ms</code> lọt khỏi <code>ps</code> 100 ms (<code>0/4p</code> vs <code>600/600</code>; sửa nội tiến trình nhanh <code>59,3×</code> <code>p95</code>). Chạy từ host với <code>CAP_PERFMON</code>/<code>CAP_BPF</code> (cấm <code>privileged: true</code>); ưu tiên CO-RE <code>libbpf-tools</code>; cấm truyền bí mật qua <code>ARGV</code>.</td></tr>
<tr><td>Keep-Alive nginx &amp; Lỗi đua <code>502</code> Node</td><td><code>proxy_pass</code> mặc định chạy HTTP/1.0 + <code>Connection: close</code>. Bắt buộc đủ bộ ba (<code>upstream keepalive</code>, <code>proxy_http_version 1.1</code>, <code>proxy_set_header Connection ""</code> -&gt; giảm <code>109,1×</code> TCP, <code>p95</code> nhanh <code>2,88×</code>). Đặt Node <code>keepAliveTimeout=65_000</code> &amp; <code>headersTimeout=66_000</code> (&gt; nginx <code>60s</code>) diệt lỗi đua <code>502</code>.</td></tr>
<tr><td>Bẫy CPU <code>gzip</code>/<code>brotli</code> &amp; <code>Vary</code></td><td>Nén động <code>brotli q=11</code> sập RPS <code>1.116,5×</code> (<code>7.269,3 -&gt; 6,5 req/s</code>, <code>142,82 ms</code> CPU/req) chỉ để tiết kiệm <code>131 B</code>! Dùng động <code>gzip 4–6</code> hoặc <code>brotli q=4</code> (<code>2,1 ms</code> 4G vs <code>44,8 ms</code> thô) và nén sẵn <code>q=11</code> (<code>19.886,0 RPS</code>) cho tệp tĩnh. Không nén JPEG/WebP (phình <code>100,07%</code>), không nén kép, luôn bật <code>Vary: Accept-Encoding</code>.</td></tr>
<tr><td>HTTP/2 Biên vs Nội bộ &amp; Timeout xếp lồng</td><td>HTTP/2 tải 24 tài nguyên biên nhanh <code>3,03×</code> trên 1 TCP (kèm HTTP/3/QUIC chống rớt gói), còn nội bộ <code>nginx -&gt; container</code> giữ pool HTTP/1.1 tránh ghim kết nối. Xếp lồng timeout ngoài-&gt;trong (<code>Cloudflare 125s &gt; nginx 60s &gt; App 25–30s + AbortController &gt; DB 10–15s</code>) -&gt; <code>0</code> <code>524</code> &amp; <code>0</code> zombie; luồng AI dài dùng SSE + <code>proxy_buffering off;</code> hoặc hàng đợi.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Máy chủ Linux 4 vCPU báo load average 18, CPU %usr chỉ 5%, iostat chỉ ghi 0,6 MB/s — nhưng API chậm rề. Bạn kiểm gì đầu tiên?"</em> — Không bao giờ đánh đồng load average Linux với đốt CPU: Linux đếm <code>R + D</code> (chờ I/O đĩa). Chạy bộ kiểm 60 giây của Brendan Gregg (luôn bỏ dòng 1 của <code>vmstat</code>/<code>iostat</code>/<code>mpstat</code>): soi cột <code>b</code> và <code>wa</code> trong <code>vmstat 1</code> cùng <code>w/s</code>, <code>w_await</code> và <code>aqu-sz</code> trong <code>iostat -xz 1</code>. Các cú <code>fsync</code> nhỏ đồng bộ (WAL từng dòng hoặc log audit) có thể nuốt <code>98,4%</code> thời gian dù chỉ ghi <code>~0,58 MB/s</code>. Sửa bằng gom lô theo giao dịch (<code>16,5×</code> thông lượng giữ đủ ACID <code>fsync=on</code>), đồng thời kiểm <code>pidstat -u -w 1</code> / <code>mpstat</code> (<code>%steal</code>) xem có hàng xóm ồn ào không.</li>
<li><em>"Container Node.js bị p99 vọt 200 ms lúc tải bùng trong khi CPU host rảnh 95% và docker stats chỉ 45% — tuần trước nó còn tự restart với Exit 137 dù heap chỉ 5 MB. Giải thích cả hai."</em> — Thứ nhất, <code>--cpus="0.5"</code> đặt hạn mức CFS <code>50 ms / 100 ms</code> (<code>cpu.max = 50000 100000</code>): 4 luồng chạy song song đốt hết 50 ms trong <code>12,5 ms</code> rồi đóng băng <code>87,5 ms</code> (<code>nr_throttled=80%</code>), điều mà lấy mẫu 1 giây của <code>docker stats</code> làm mờ thành <code>45%</code> — soi <code>/sys/fs/cgroup/cpu.stat</code> để nâng quota hoặc cắt burst (cấm fork theo <code>os.cpus().length</code> của host). Thứ hai, <code>Exit 137</code> (<code>SIGKILL</code>) KHÔNG chỉ là OOM V8 heap: soi <code>docker inspect State.OOMKilled</code>, <code>memory.events</code> và <code>dmesg</code> — có thể là <code>Buffer</code> native/tiến trình con ngoài heap đụng <code>memory.max</code> (vượt <code>--max-old-space-size</code> và lọt khỏi poll 1,5s <code>docker stats</code> so với <code>memory.peak</code>) HOẶC phớt lờ <code>SIGTERM</code> quá <code>stop_grace_period</code> (<code>OOMKilled=false</code>).</li>
<li><em>"V8 --cpu-prof trông sạch và ps không thấy tiến trình lạ, nhưng %sys CPU lên 50% và p95 tới 40 ms — bạn điều tra an toàn trên production thế nào?"</em> — Đi xuống dưới biên user/kernel từ chính máy chủ Linux (CẤM thêm <code>privileged: true</code> vào container app): chụp ngắn 15–30s bằng <code>perf record -F 99 -a -g</code> (tần số lẻ 99 Hz, cấm <code>-F 10000</code>) kèm <code>--perf-basic-prof</code> để đọc khung nhân trên flame graph toàn hệ thống, kết hợp công cụ CO-RE <code>libbpf-tools</code> / eBPF dựng sẵn (<code>execsnoop</code> bắt bão tiến trình sống <code>&lt;10 ms</code> bị <code>ps</code> bỏ lọt, <code>biolatency</code> / histogram log2 trong nhân thay vì <code>strace</code> hay <code>printf()</code> nóng làm chậm <code>18–22×</code>). Giới hạn quyền bằng <code>CAP_PERFMON</code>/<code>CAP_BPF</code> + <code>unprivileged_bpf_disabled=1</code> và không truyền bí mật qua CLI <code>ARGV</code>.</li>
<li><em>"Sau khi đặt nginx + Cloudflare trước Express, khách dính lỗi 502 ngẫu nhiên, CPU vọt 100% ở route JSON, còn báo cáo AI chạy lâu bị Cloudflare 524 trong khi DB vẫn chạy cố. Bạn sửa đường proxy ra sao?"</em> — Bốn bước gọn: (1) bật đủ bộ ba keep-alive upstream (<code>upstream keepalive</code>, <code>proxy_http_version 1.1</code>, <code>proxy_set_header Connection ""</code>) VÀ nâng Node <code>keepAliveTimeout = 65_000</code> / <code>headersTimeout = 66_000</code> cao hơn <code>60s</code> của nginx để dập lỗi đua <code>502</code>; (2) hạ JSON động từ <code>brotli q=11</code> (sập <code>1.116,5×</code> RPS!) xuống <code>gzip 4–6</code> hoặc <code>brotli q=4</code>, chỉ nén một nơi ở biên/nginx, bỏ qua ảnh và bật <code>Vary: Accept-Encoding</code>; (3) bật HTTP/2 (+ HTTP/3) ở biên và giữ pool HTTP/1.1 ở nội bộ; và (4) xếp lồng timeout ngoài-&gt;trong (<code>Cloudflare 125s &gt; nginx 60s &gt; App 25–30s + AbortController &gt; DB 10–15s</code>) cùng đưa việc AI chạy lâu sang SSE (<code>proxy_buffering off;</code>) hoặc hàng đợi nền.</li>
</ul>
<p><strong>Ở công ty thật:</strong> Đội SRE và hạ tầng luôn ghép gói chụp host 60 giây + chỉ số cgroup v2 (<code>nr_throttled</code>, <code>throttled_usec</code>, <code>memory.peak</code>, <code>oom_kill</code>) ngay cạnh biểu đồ k6 trên Grafana, tách build CI/Docker và tác vụ nặng khỏi máy chủ phục vụ API, bắt buộc đặt tường minh <code>memory.max</code> + xử lý <code>SIGTERM</code> sạch, chỉ chạy eBPF CO-RE từ máy chủ host có kiểm soát (rà bằng <code>bpftool</code>), chuẩn hoá mẫu nginx có keep-alive HTTP/1.1, mức nén hợp lý kèm <code>Vary</code> và chuỗi timeout xếp lồng, rồi khoá mọi vệ sinh hạ tầng đó bằng bài test CI ở mỗi bản phát hành.</p>
</div>

<h3>Mạch toàn Chương 10 trong một cái nhìn</h3>
<p>Hãy hình dung ngăn xếp máy chủ như một quán phở giờ trưa nằm trong khu ẩm thực dùng chung: trước hết, khoan vội đổi công thức nấu mà hãy dành 60 giây kiểm tra dấu hiệu sinh tồn cả toà nhà — đơn hàng đang ùn tại bếp (<code>R</code>) hay đứng chờ xe chở nước dùng giao chậm (<code>D</code> / <code>fsync</code>), và gian hàng bên cạnh có đang kéo hết điện máy phát không (hàng xóm ồn ào <code>pidstat</code> / <code>%steal</code>)? (<strong>10.1 Linux trong 60 giây</strong>); kế tiếp nhìn vào công-tơ riêng của gian bếp bạn — van gas <code>0,5 vCPU</code> (<code>cpu.max</code>) tự khoá bếp mất <code>87,5 ms</code> mỗi khi 4 phụ bếp cùng bật lửa dù cả khu vẫn dư gas, cầu dao <code>memory.max</code> ngắt <code>Exit 137</code> (khác hẳn quản lý rút phích vì quá <code>stop_grace_period</code>!), còn liếc đồng hồ mỗi 1,5 giây (<code>docker stats</code>) sẽ bỏ lọt cú nhảy <code>311 MB</code> (<strong>10.2 Giới hạn Container &amp; OOM</strong>); khi camera trong bếp (<code>--cpu-prof</code>) và bảng điểm danh định kỳ (<code>ps</code>) vẫn không thấy chỗ hao hụt, bạn bật camera trần toàn khu (<code>perf -F 99</code>) cùng bộ đếm hành lang siêu nhẹ (eBPF <code>hist()</code> / <code>execsnoop</code>) từ phòng quản lý toà nhà mà không làm vướng chân đầu bếp hay đưa chìa khoá vạn năng cho gian hàng (<strong>10.3 perf, eBPF &amp; bpftrace</strong>); cuối cùng bạn tối ưu quầy giao hàng ra phố — giữ sẵn đội shipper đứng chờ (keep-alive HTTP/1.1 nginx + Node <code>65s</code>), đóng gói nhanh (<code>brotli q=4</code>) thay vì bọc tay ~143 ms (<code>q=11</code>), bưng 24 món phụ trên một khay rộng ở cửa phố (HTTP/2), và đảm bảo bếp tự huỷ đơn kẹt <em>trước</em> khi tổng đài ngoài phố cúp máy ở giây 100 (timeout xếp lồng xoá <code>524</code> + việc zombie) (<strong>10.4 Mạng &amp; Proxy</strong>) rồi ghép sửa lần lượt cả 5 nút thắt ở <strong>10.5 Lab 10</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 10.1</span><span class="lz-t">Linux trong 60 giây</span><span class="lz-d">Bộ 10 lệnh, load R+D, bỏ dòng 1, WAL fsync ở MB/s thấp (gom lô 16,5×), hàng xóm ồn ào (p95 3,0× khi CPU API giảm), %steal &amp; %util NVMe.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 10.2</span><span class="lz-t">Container &amp; OOM</span><span class="lz-d">cgroups v2 CFS 100ms (80% nr_throttled trên host rảnh), Exit 134 vs OOM 137 vs grace 137 vs 0, memory.high vs max, docker stats vs memory.peak (+265,3 MB).</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 10.3</span><span class="lz-t">perf, eBPF &amp; bpftrace</span><span class="lz-d">perf -F 99 + symbol soi SysCPU (4,2×), eBPF Verifier + hist() log2 vs strace/printf (22,4×), execsnoop bắt spawn 3,8ms (59,3×), quyền host CAP_PERFMON/CAP_BPF.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 10.4</span><span class="lz-t">Mạng &amp; Proxy</span><span class="lz-d">Bộ ba keep-alive HTTP/1.1 nginx (109,1×) + Node 65s diệt 502, brotli q=4 vs q=11 (sập 1.116,5×) + Vary, HTTP/2 biên (3,03×) vs nội bộ, timeout xếp lồng (0 524/zombie).</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 10.5</span><span class="lz-t">Lab 10 &amp; Mốc dự án 10</span><span class="lz-d">Sửa trọn 5 nút thắt hạ tầng theo luật vàng (v0 -&gt; v5: 3,5× RPS, 0 throttle/524/zombie), đạt 8/8 cổng SLO và khoá chốt CI vệ sinh hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">6. Kế tiếp: Ch 11</span><span class="lz-t">Hiệu năng Frontend</span><span class="lz-d">Rời tầng máy chủ/proxy lên trải nghiệm trình duyệt: Core Web Vitals (LCP, INP, CLS), RUM, thác bundle và Lighthouse CI ở Chương 11.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao kỷ luật Chương 10 sống còn:</strong> Trên chính <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM chạy Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis), hầu hết bài học Chương 10 đều đã xảy ra thật: build Docker song song trên VPS từng bị OOM giết (<code>exit 137</code>) trong khi cache build phình tới <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL (đã chuyển build sang máy nhà 12 nhân / 31 GB); ngày <strong>06/07/2026</strong> đua deploy gây <code>Exited (137)</code> + container mồ côi; ngày <strong>18/08/2026</strong> đĩa VPS tụt còn <code>1,8 GB</code> (<code>no space left on device</code>) và nhầm Dockerfile Alpine/musl khiến API chết <code>502</code> ~7 phút; một lượt đo chạy chồng từng suýt bị ghi nhầm thành lỗi cổng LLM (ô nhiễm phép đo kiểu hàng xóm ồn ào); và trần <code>~100–125 giây</code> lỗi <code>524</code> của Cloudflare buộc các tác vụ AI chạy lâu phải đi đường stream hoặc chạy nền. Ngoài thực tế công khai, <strong>GitLab.com (31/01/2017)</strong> mở màn từ tải spam làm trễ bản sao PostgreSQL rồi xoá nhầm dữ liệu máy chính (mất ~6 giờ dữ liệu); <strong>Meta/Facebook (04/10/2021)</strong> đứt mạng xương sống và rút BGP suốt ~6 giờ sau lệnh kiểm dung lượng; <strong>AWS us-east-1 (07/12/2021)</strong> nghẽn thiết bị mạng khi tăng dung lượng kích hoạt hành vi bất thường của client; <strong>Discord (06/03/2023)</strong> hạ p99 đọc/ghi còn <code>15 ms</code>/<code>5 ms</code> nhờ dịch vụ dữ liệu Rust và gom request trùng; và <strong>Cloudflare (18/11/2025)</strong> gặp lỗi <code>5xx</code> diện rộng sau khi tệp đặc trưng Bot Management phình gấp đôi vượt giới hạn 200 đặc trưng trong proxy FL2 (ban đầu tưởng bị DDoS). <strong>Góc kẻ xấu &amp; bẫy bảo mật:</strong> khuếch đại ghi đĩa/log đồng bộ đẩy request vượt ngưỡng Cloudflare <code>524</code> dù CPU thấp, khuếch đại OOM / bóp CPU quota qua endpoint export không stream, lộ bí mật trong CLI <code>ARGV</code> bị <code>execsnoop</code> ghi lại hoặc kẻ xấu có root cài rootkit eBPF/<code>uprobe</code> nghe lén OpenSSL, tấn công Slowloris / HTTP/2 Rapid Reset cạn kiệt proxy, và bom nén (compression bomb) / kênh phụ BREACH.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Bộ kiểm 60 giây Linux, load R+D, bẫy dòng 1, %iowait &amp; WAL fsync PostgreSQL</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a> (Demo 1–2: CPU <code>99,1%</code> vs Disk <code>fsync</code> <code>2,5%</code>/<code>VolCtx=1.456</code> -&gt; gom lô <code>26,9×</code>; WAL PG tốn <code>98,4%</code> trong <code>430</code> cú sync dù chỉ <code>~0,58 MB/s</code> -&gt; <code>20 dòng/tx</code> tăng <code>16,5×</code> giữ ACID, cấm <code>fsync=off</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Hàng xóm ồn ào (pidstat/ps), vì sao CPU API tụt khi đói lượt, %steal &amp; %util NVMe</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a> (Demo 3 &amp; Mục 4–7: batch <code>547,1%</code> kéo CPU API tụt <code>74,1% -&gt; 61,8%</code> trong khi <code>p50</code> vẫn <code>6 ms</code> còn <code>p95</code> tăng 3× <code>7 -&gt; 21 ms</code>; VPS chia sẻ <code>%steal=28%</code>; NVMe <code>%util=100%</code> phải soi kèm <code>await</code>/<code>aqu-sz</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Hạn mức CFS 100 ms cgroups v2, nr_throttled trên host rảnh, cpu.max vs cpu.weight &amp; os.cpus()</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a> (Demo 1 &amp; Mục 2–3: <code>0,5 vCPU</code> bùng 4 luồng dính <code>80,0%</code> <code>nr_throttled</code>, <code>p99=201,3 ms</code> dù <code>HostCPU%=4,5%</code> và poll 1s <code>[45%, 47%, 38%]</code>; nâng <code>2,0 vCPU</code> <code>4,5×</code> / cắt burst <code>12,4×</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">memory.high vs memory.max, Exit 134 vs OOM 137 vs grace 137 &amp; docker stats vs memory.peak</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a> (Demo 2–3 &amp; Mục 4–6: OOM <code>137</code> do <code>Buffer</code> native <code>122,2 MB</code> vs tắt chậm <code>137</code> <code>OOMKilled=false</code> vs <code>Exit 0</code> sạch; <code>docker stats</code> 1,5s <code>45,7 MB</code> bỏ lọt <code>+265,3 MB</code> so với <code>memory.peak=311,0 MB</code> -&gt; stream giảm <code>2,6×</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Biên user/kernel, perf record -F 99 + symbol &amp; eBPF Verifier/hist() vs strace/printf</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a> (Demo 1–2: <code>492.240</code> cú đọc <code>64B</code> = <code>49,6%</code> <code>SysCPU</code> ẩn khỏi V8 -&gt; sửa giảm <code>4,2×</code>/<code>4,1×</code>; ghi từng sự kiện chậm <code>17,9–22,4×</code> vs <code>hist()</code> log2 <code>+0,04 ms</code> bắt đuôi <code>12 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Bão tiến trình sống ngắn execsnoop, quyền host CAP_PERFMON/CAP_BPF, CO-RE &amp; bảo mật ARGV</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a> (Demo 3 &amp; Mục 4–6: tiến trình <code>3,80 ms</code> lọt <code>ps</code> <code>0/4p</code> vs <code>execsnoop</code> bắt <code>600/600</code> -&gt; <code>59,3×</code> <code>p95</code> / <code>13,8×</code> RPS; cấm <code>privileged: true</code> trên container app; CO-RE <code>libbpf-tools</code>; <code>bpftool</code> &amp; cấm bí mật trong <code>ARGV</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Bộ ba keep-alive HTTP/1.1 nginx, lỗi đua 502 Node 65s, bẫy brotli q=11, nén ảnh &amp; Vary</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a> (Demo 1–2: keep-alive giảm <code>109,1×</code> TCP / <code>p95</code> nhanh <code>2,88×</code>; Node <code>65s</code> &gt; nginx <code>60s</code>; động <code>brotli q=11</code> sập <code>1.116,5×</code> vs <code>q=4</code> <code>2,1 ms</code> 4G &amp; nén sẵn <code>19.886,0 RPS</code>; ảnh phình <code>100,07%</code> &amp; <code>gzip_vary on</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">HTTP/2 biên vs nội bộ, TCP HoL, chuỗi timeout xếp lồng (524 vs 504/zombie) &amp; đệm SSE</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a> (Demo 3–4: HTTP/2 biên nhanh <code>3,03×</code> trên 1 TCP vs pool HTTP/1.1 nội bộ; xếp lồng <code>Edge &gt; Proxy &gt; App Abort &gt; DB</code> biến <code>16</code> lỗi <code>524</code> + <code>16</code> zombie thành <code>0</code> <code>524</code> / <code>0</code> zombie; <code>proxy_buffering off</code> cho SSE) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">Lab 10.5</a>.</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Đọc nhầm đồng hồ tổng hợp trên máy chủ Linux và container.</strong> Bốn ảo giác quen mặt khiến kỹ sư tốn hàng giờ đi sai hướng: (1) đọc nhầm dòng 1 của <code>vmstat</code>/<code>iostat</code> (trung bình từ lúc boot), tưởng load average <code>18,4</code> trên Linux là đốt CPU khi thực chất là chờ đĩa <code>D</code>/<code>fsync</code> ở <code>~0,58 MB/s</code>, hay thấy <code>API_%CPU</code> <em>tụt</em> (<code>74,1% -&gt; 61,8%</code>) cùng <code>p50=6 ms</code> liền loại trừ hàng xóm ồn ào <code>547,1%</code>; (2) tin vào lấy mẫu 1 giây của <code>docker stats</code> (CPU <code>[45%, 47%, 38%]</code> và RAM <code>45,7 MB</code>) trong khi <code>cpu.stat</code> bị bóp <code>80,0%</code> <code>nr_throttled</code> còn <code>memory.peak</code> vọt <code>311,0 MB</code> (bỏ lọt <code>+265,3 MB</code>!); (3) mặc định mọi <code>Exit 137</code> đều là OOM mà không kiểm <code>OOMKilled</code>/<code>dmesg</code> (phớt lờ <code>SIGTERM</code> quá <code>stop_grace_period</code> CŨNG ra <code>137</code>!) hoặc tưởng <code>--max-old-space-size</code> chặn được <code>Buffer</code> native; và (4) chỉ tin <code>ps</code> 100 ms hoặc V8 <code>--cpu-prof</code> khi tiến trình con <code>3,80 ms</code> và <code>49,6%</code> <code>SysCPU</code> nhân đang trốn dưới tầng kernel.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Những "mẹo sửa nhanh" ở nhân, container và proxy khiến production hỏng nặng hơn.</strong> Năm đường tắt hấp dẫn nhưng cực kỳ nguy hiểm dưới tải: (1) tắt PostgreSQL <code>fsync=off</code> hoặc bỏ hẳn <code>memory.max</code> của container (nguy cơ hỏng toàn bộ CSDL hoặc đẩy OOM host giết nhầm PostgreSQL trên VPS 6 GB); (2) cấp <code>privileged: true</code> cho container Express để chạy eBPF, chạy <code>perf record -F 10000</code>, hay gắn <code>strace -f</code> / <code>bpftrace printf()</code> nóng dưới tải (mở lỗ hổng chiếm quyền root host, xả đầy đĩa VPS, hoặc hiệu ứng quan sát làm chậm <code>17,9–22,4×</code>); (3) chỉ viết <code>upstream { keepalive 32; }</code> mà quên HTTP/1.1 + xoá header <code>Connection</code>, hoặc để mặc Node <code>keepAliveTimeout=5s</code> ngắn hơn <code>60s</code> của nginx (nổ <code>502</code> ngẫu nhiên); (4) bật nén động <code>brotli q=11</code> (sập <code>1.116,5×</code> RPS!), nén thêm ảnh JPEG/PNG (phình <code>100,07%</code>), nén kép cả Express lẫn nginx, hoặc quên <code>Vary: Accept-Encoding</code>; và (5) vặn <code>proxy_read_timeout</code> lên <code>300s</code> để "né" Cloudflare <code>524</code> (vô hiệu trước trần <code>125 s</code> của Cloudflare — chỉ sinh thêm <code>16/16</code> việc zombie cho tới khi xếp lồng timeout kèm <code>AbortController</code> và chuyển việc AI sang SSE <code>proxy_buffering off</code> hoặc hàng đợi nền).</p>
</div>

<h3>Học tiếp từ đây</h3>
<p>Đạt từ 7/8 trở lên là bạn đã làm chủ trọn mạch chẩn đoán và tối ưu hạ tầng từ <code>vmstat</code>/<code>iostat</code> Linux và cgroups v2 xuống tới <code>perf</code>/eBPF cùng đường proxy <code>Cloudflare -&gt; nginx -&gt; Node</code> — hãy đảm bảo bạn cũng đã tự tay chạy qua bậc thang luật vàng và chốt kiểm CI ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-5-lab">10.5 — Lab 10 &amp; Mốc dự án 10</a>, rồi bước thẳng lên trải nghiệm phía trình duyệt ở Chương 11: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">11.1 — Core Web Vitals trong một bài: LCP, INP, CLS</a>. Đang chuẩn bị phỏng vấn backend, DevOps hay Docker? Kết hợp chương này với <a href="/roadmap/backend">Lộ trình Backend</a>, <a href="/roadmap/devops">Lộ trình DevOps</a> và <a href="/roadmap/docker">Lộ trình Docker</a>. Nếu dưới 6/8, đọc kỹ giải thích từng câu sai, xem lại đúng bài trong bản đồ ôn phía trên rồi làm lại bài kiểm tra.</p>
<p><strong>Kiến thức nền các khoá khác nối với Chương 10:</strong></p>
<ul>
<li><strong>Chẩn đoán Linux, cgroups hệ điều hành, OOM, perf &amp; eBPF:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-0-2-kernel-shell-terminal">Linux 0.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Linux 5.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Linux 12.3</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux 14.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-4-da-loi">OS 3.4</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-3-oom">OS 8.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-2-strace-ltrace">OS 11.3</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">OS 12.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">OS 15.2</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-2-ebpf">OS 15.5</a>.</li>
<li><strong>Giới hạn Docker &amp; vận hành VPS (Exit 137, OOM, swap, đĩa):</strong> <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-3-swap">Deploy VPS 8.3</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>.</li>
<li><strong>Proxy nginx, HTTP/2, HTTP/3, nén &amp; mã lỗi gateway:</strong> <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-4-3-nen">Nginx 4.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-3-gia-cua-bat-tay">Nginx 6.3</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-6-4-http2">Nginx 6.4</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-4-tai-dung-ket-noi">Nginx 9.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-2-http2">Networking 7.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-7-3-http3">Networking 7.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-10-4-ma-loi-gateway">Networking 10.4</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-1-dung-lab">Networking 13.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-2-do-duong-di">Networking 13.2</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-3-toi-uu">Networking 13.3</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-3-nen-va-duong-truyen">Node.js 16.3</a>.</li>
<li><strong>Các hướng sẽ học kỹ ở khoá tiếp theo:</strong> điều phối container &amp; giới hạn CPU/RAM của pod (<a href="/courses/kubernetes">/courses/kubernetes</a>), bảo mật eBPF và runtime container (<a href="/courses/cloud-container-security">/courses/cloud-container-security</a>), phòng thủ bão kết nối L4/L7 ở proxy (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), hàng đợi việc chạy nền (<a href="/courses/background-jobs">/courses/background-jobs</a>), và ứng phó sự cố / vận hành hệ thống lớn (<a href="/courses/incident-response">/courses/incident-response</a>, <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method &amp; Linux Performance</span><span class="lc-sub">Tài liệu gốc về phương pháp USE (Utilization, Saturation, Errors) cho CPU, bộ nhớ, đĩa và mạng khi chạy tải trên Linux.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Hướng dẫn chính thức cách dựng và đọc biểu đồ ngọn lửa toàn hệ thống (user + kernel) từ Linux perf và eBPF.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu kinh điển về Bốn tín hiệu vàng (Độ trễ, Lưu lượng, Lỗi, Bão hoà) dùng để ghép chỉ số host/container cạnh kết quả load test.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Tài liệu chính thức về kết nối bền vững HTTP/1.1, ghép kênh HTTP/2, Content-Encoding, Vary: Accept-Encoding và mã lỗi 502/504.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Docs — Troubleshooting Error 524</span><span class="lc-sub">Tài liệu chính thức giải thích ngưỡng timeout 125 giây chờ origin của Cloudflare và cách chuyển tác vụ dài sang stream hoặc xử lý nền.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Báo cáo sự cố thực tế cho thấy tệp đặc trưng Bot Management phình gấp đôi vượt giới hạn cứng trong proxy đã gây lỗi 5xx diện rộng ra sao.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 10.1 Demos 1–2 on macOS arm64, Node v26.8.1, PostgreSQL 14.19 Homebrew, single run.)\nDuring a load test on LabFlow, you run the 60-second Linux triage mindset and compare two measurements:\n- Demo 1 (Open model 180 req/s x 2.0s = 360 reqs/phase):\n  1. CPU-bound (pbkdf2Sync): p50=109.9 ms, p95=770.1 ms, p99=1,106.5 ms, Proc%usr=99.1%, VolCtx=0, InvolCtx=1,522.\n  2. Disk I/O BEFORE (fsync/req): p50=4.8 ms, p95=10.8 ms, p99=23.4 ms, Proc%usr=2.5%, VolCtx=1,456, fsync=360.\n  3. Disk I/O AFTER (40 ms batch): p50=0.3 ms, p95=0.4 ms (26.9x faster), p99=1.0 ms, Proc%usr=1.5%, VolCtx=0, flush=49.\n- Demo 2 (PostgreSQL 14.19, fsync=on, track_wal_io_timing=on, pgbench -c 8 -j 2 -T 2):\n  1. BEFORE (1 row/tx, synchronous_commit=on): 855 rows/sec, Txn_lat=9.35 ms, WAL_syncs=430, WAL_sync_ms=1,968.5 ms / 2,000 ms (98.4%!), Avg_fsync=4.58 ms, WAL_KB=1,174 (~0.58 MB/s).\n  2. AFTER (20 rows/tx, synchronous_commit=on): 14,121 rows/sec (16.5x!), Txn_lat=11.33 ms, WAL_syncs=399, WAL_KB=18,536.\n  3. ALT (1 row/tx, synchronous_commit=off): 53,327 rows/sec, Txn_lat=0.15 ms, WAL_syncs=74.\nOn a 4-vCPU Linux VPS showing uptime load average 18.4, vmstat b=14 and wa=82%, a teammate reads line 1 of iostat -xz 1, sees only ~0.58 MB/s written, declares 'disk is fine and 18.4 means 18 processes are burning CPU', and proposes setting fsync=off on PostgreSQL to speed up bookings.\nWhich diagnosis and action are completely accurate?|||(Số đo từ Bài 10.1 Demo 1–2 trên macOS arm64, Node v26.8.1, PostgreSQL 14.19 Homebrew, một lần chạy.)\nTrong một lần load test trên LabFlow, bạn áp tư duy kiểm tra Linux 60 giây và đối chiếu hai phép đo:\n- Demo 1 (Mô hình Mở 180 req/s × 2,0s = 360 reqs/pha):\n  1. CPU-bound (pbkdf2Sync): p50=109,9 ms, p95=770,1 ms, p99=1.106,5 ms, Proc%usr=99,1%, VolCtx=0, InvolCtx=1.522.\n  2. Disk I/O BEFORE (fsync/req): p50=4,8 ms, p95=10,8 ms, p99=23,4 ms, Proc%usr=2,5%, VolCtx=1.456, fsync=360.\n  3. Disk I/O AFTER (gom lô 40 ms): p50=0,3 ms, p95=0,4 ms (nhanh 26,9×), p99=1,0 ms, Proc%usr=1,5%, VolCtx=0, flush=49.\n- Demo 2 (PostgreSQL 14.19, fsync=on, track_wal_io_timing=on, pgbench -c 8 -j 2 -T 2):\n  1. BEFORE (1 dòng/tx, synchronous_commit=on): 855 rows/sec, Txn_lat=9,35 ms, WAL_syncs=430, WAL_sync_ms=1.968,5 ms / 2.000 ms (98,4%!), Avg_fsync=4,58 ms, WAL_KB=1.174 (~0,58 MB/s).\n  2. AFTER (20 dòng/tx, synchronous_commit=on): 14.121 rows/sec (16,5×!), Txn_lat=11,33 ms, WAL_syncs=399, WAL_KB=18.536.\n  3. ALT (1 dòng/tx, synchronous_commit=off): 53.327 rows/sec, Txn_lat=0,15 ms, WAL_syncs=74.\nTrên một VPS Linux 4 vCPU hiện uptime load average 18,4, vmstat b=14 và wa=82%, đồng đội đọc dòng đầu tiên của iostat -xz 1, thấy đĩa chỉ ghi ~0,58 MB/s nên kết luận 'đĩa vẫn rảnh, load 18,4 là do 18 tiến trình đốt CPU', rồi đề xuất tắt fsync=off trong PostgreSQL cho đặt phòng nhanh hơn.\nChẩn đoán và hành động nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Linux load average only counts runnable CPU threads (R), so 18.4 on 4 vCPUs proves pure CPU saturation; line 1 of vmstat/iostat shows the freshest 1-second burst; and setting fsync=off safely lifts bookings to 53,327 rows/sec because WAL files already protect against power loss.|||Load average Linux chỉ đếm luồng cần CPU (R), nên 18,4 trên 4 vCPU chứng tỏ bão hoà CPU thuần; dòng 1 vmstat/iostat là ảnh chụp 1 giây mới nhất; và đặt fsync=off tăng đặt phòng lên 53.327 rows/sec an toàn vì tệp WAL vốn đã bảo vệ dữ liệu khi mất điện.",
              "Writing ~0.58 MB/s proves storage is idle because NVMe SSDs write hundreds of MB/s sequentially; reject 20 rows/tx batching since Txn_lat rose from 9.35 to 11.33 ms; and disable fsync=off on PostgreSQL while keeping synchronous_commit=on to remove WAL_syncs overhead cleanly.|||Ghi ~0,58 MB/s chứng tỏ đĩa rảnh vì SSD NVMe ghi tuần tự hàng trăm MB/s; bác việc gom 20 dòng/tx vì Txn_lat tăng từ 9,35 lên 11,33 ms; và tắt fsync=off trên PostgreSQL trong khi giữ synchronous_commit=on để xoá gọn chi phí WAL_syncs.",
              "Linux load average counts R + D (uninterruptible I/O wait), so 18.4 with b=14 and wa=82% signals disk/fsync saturation even at 0.58 MB/s (98.4% in wal_sync); skip line 1 of vmstat/iostat (since-boot avg); batch 20 rows/tx (16.5x, full ACID), use synchronous_commit=off only for telemetry, and NEVER set fsync=off.|||Load average Linux đếm cả R + D (chờ I/O đĩa), nên 18,4 kèm b=14 và wa=82% báo nghẽn đĩa/fsync dù chỉ 0,58 MB/s (98,4% chờ wal_sync); bỏ dòng 1 vmstat/iostat (TB từ lúc boot); gom 20 dòng/tx (16,5×, đủ ACID), chỉ dùng synchronous_commit=off cho telemetry và CẤM fsync=off.",
              "High %iowait means CPU cores are 100% busy running storage drivers rather than idle; low Proc%usr=2.5% in Demo 1 proves fsync/req is healthy enough without batching; and turn on synchronous_commit=off globally for payments and bookings so WAL_syncs drops from 430 to 74 with zero durability trade-off.|||%iowait cao nghĩa là nhân CPU bận 100% chạy driver đĩa chứ không rảnh; Proc%usr=2,5% thấp ở Demo 1 chứng tỏ fsync/req đủ nhanh không cần gom lô; và bật synchronous_commit=off toàn cục cho cả thanh toán lẫn đặt phòng để WAL_syncs giảm 430 -> 74 mà không đánh đổi độ bền."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 10.1 Demos 1–2, Sections 2–4): (1) Unlike BSD/macOS, Linux load average counts BOTH TASK_RUNNING (R) and TASK_UNINTERRUPTIBLE (D — typically blocked waiting on disk/NFS I/O), so load 18.4 on 4 vCPUs with vmstat b=14 and wa=82% is a textbook disk-I/O queue, NOT CPU burn (Demo 1 proved fsync/req had low Proc%usr=2.5% + high VolCtx=1,456 vs CPU-bound 99.1% + VolCtx=0); (2) Line 1 of vmstat 1, mpstat 1, and iostat -xz 1 is the cumulative average since boot — ALWAYS discard line 1 and read lines 2+; (3) Low throughput in MB/s (~0.58 MB/s, 1,174 KB in 2s) does NOT mean a healthy disk: synchronous per-row fsync forces 430 tiny flushes at Avg_fsync=4.58 ms, consuming 1,968.5 ms / 2,000 ms (98.4%!) of wall time and capping throughput at 855 rows/sec (matching Little's Law 8 / 0.00935 ~= 855); (4) Batching 20 rows/tx jumped throughput 16.5x to 14,121 rows/sec while preserving full ACID (fsync=on, synchronous_commit=on); synchronous_commit=off is ONLY for loss-tolerant telemetry/analytics (can lose the last few ms of commits on crash without corrupting the DB), whereas fsync=off risks total database corruption on power loss and is strictly forbidden in production. B is the most tempting trap: being fooled by low 0.58 MB/s sequential bandwidth and misreading the slight per-batch latency rise (9.35 -> 11.33 ms for 20 rows instead of 1) as a regression.|||C đúng (Bài 10.1 Demo 1–2, Mục 2–4): (1) Khác với BSD/macOS, load average trên Linux đếm CẢ TASK_RUNNING (R) lẫn TASK_UNINTERRUPTIBLE (D — thường là kẹt chờ I/O đĩa/NFS), nên load 18,4 trên máy 4 vCPU kèm vmstat b=14 và wa=82% là hàng đợi chờ đĩa kinh điển chứ KHÔNG phải bão hoà CPU (Demo 1 chứng minh fsync/req có Proc%usr thấp 2,5% + VolCtx=1.456 cao, trái ngược CPU-bound 99,1% + VolCtx=0); (2) Dòng 1 của vmstat 1, mpstat 1 và iostat -xz 1 là trung bình cộng dồn từ lúc máy khởi động — LUÔN bỏ dòng 1 và chỉ đọc từ dòng 2 trở đi; (3) Ghi ít MB/s (~0,58 MB/s, 1.174 KB trong 2 giây) KHÔNG có nghĩa đĩa đang rảnh: ép fsync từng dòng tạo 430 cú xả nhỏ với Avg_fsync=4,58 ms, nuốt trọn 1.968,5 ms / 2.000 ms (98,4%!) và chặn trần ở 855 rows/sec (khớp định luật Little 8 / 0,00935 ~= 855); (4) Gom lô 20 dòng/tx tăng tốc 16,5× lên 14.121 rows/sec mà vẫn giữ trọn ACID (fsync=on, synchronous_commit=on); synchronous_commit=off CHỈ dùng cho dữ liệu telemetry/log chịu mất vài ms cuối khi sập điện (nhưng DB không hỏng), còn fsync=off có nguy cơ hỏng toàn bộ CSDL khi mất điện nên CẤM tuyệt đối trên production. B là bẫy hấp dẫn nhất: bị con số băng thông thấp 0,58 MB/s đánh lừa và hiểu nhầm Txn_lat tăng nhẹ 9,35 -> 11,33 ms (nhưng cho 20 dòng thay vì 1 dòng) là chậm hơn."
          },
          {
            "question": "(Numbers from Lesson 10.1 Demo 3 on macOS arm64, 10 CPUs, ApacheBench ab 2.3 closed model -k -n 1200 -c 16, single run; cuongthai.com host facts.)\nYou benchmark GET /api/v1/rooms without changing a single line of API code across three phases:\n- Phase 1 (Clean host): RPS=2,778.3, p50=6 ms, p95=7 ms, p99=10 ms, API_%CPU=74.1%, Batch_%CPU=0.0%.\n- Phase 2 (BEFORE — co-located noisy batch PID=92575 running on the same host): RPS=1,964.3 (-29.3%), p50=6 ms, p95=21 ms (3.0x worse!), p99=27 ms (2.7x worse!), API_%CPU=61.8% (DROPPED!), Batch_%CPU=547.1%.\n- Phase 3 (AFTER — batch offloaded off the host): RPS=2,722.3, p50=5 ms, p95=8 ms, p99=11 ms, API_%CPU=63.7%, Batch_%CPU=0.0%.\nLater on a shared cloud VPS, mpstat -P ALL 1 shows %steal=28% during peak load, and iostat -xz 1 on an NVMe SSD shows %util=100% with await=0.4 ms and aqu-sz=2.1.\nA teammate concludes: 'In Phase 2, p50 stayed 6 ms and API_%CPU actually dropped from 74.1% to 61.8%, so the API is NOT CPU-starved — rewrite the /rooms handler; and on the VPS, ignore %steal while immediately replacing the NVMe drive because %util=100%.'\nWhich engineering judgment is completely accurate?|||(Số đo từ Bài 10.1 Demo 3 trên macOS arm64, 10 CPU, ApacheBench ab 2.3 mô hình đóng -k -n 1200 -c 16, một lần chạy; sự thật hạ tầng cuongthai.com.)\nBạn đo GET /api/v1/rooms mà KHÔNG sửa một dòng code API nào qua ba pha:\n- Pha 1 (Máy sạch): RPS=2.778,3, p50=6 ms, p95=7 ms, p99=10 ms, API_%CPU=74,1%, Batch_%CPU=0,0%.\n- Pha 2 (BEFORE — thêm PID batch hàng xóm ồn ào 92575 chạy chung máy): RPS=1.964,3 (-29,3%), p50=6 ms, p95=21 ms (xấu 3,0×!), p99=27 ms (xấu 2,7×!), API_%CPU=61,8% (GIẢM!), Batch_%CPU=547,1%.\n- Pha 3 (AFTER — tách batch khỏi máy): RPS=2.722,3, p50=5 ms, p95=8 ms, p99=11 ms, API_%CPU=63,7%, Batch_%CPU=0,0%.\nSau đó trên một VPS chia sẻ, mpstat -P ALL 1 báo %steal=28% lúc cao điểm, còn iostat -xz 1 trên ổ NVMe báo %util=100% nhưng await=0,4 ms và aqu-sz=2,1.\nĐồng đội kết luận: 'Ở Pha 2, p50 vẫn 6 ms và API_%CPU còn giảm từ 74,1% xuống 61,8%, nên API không hề thiếu CPU — hãy viết lại handler /rooms; còn trên VPS thì mặc kệ %steal nhưng thay ngay ổ NVMe vì %util=100%.'\nNhận định kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "API_%CPU dropped because the 547.1% batch starved it in the run queue while p50 hid the 3.0x p95 tail — offload noisy jobs first (like cuongthai.com moving Docker builds off its 6 GB VPS); VPS %steal=28% is hypervisor contention beyond app code; and NVMe %util=100% with await=0.4 ms is NOT saturation without high await/aqu-sz.|||API_%CPU giảm chính vì batch 547,1% cướp lượt CPU trong run queue còn p50 che đuôi p95 tăng 3,0× — phải tách việc ồn ào trước (như cuongthai.com dời build Docker khỏi VPS 6 GB); %steal=28% là hypervisor tranh CPU ngoài tầm code; và %util=100% trên NVMe với await=0,4 ms CHƯA phải bão hoà nếu await/aqu-sz còn thấp.",
              "Because API_%CPU fell from 74.1% to 61.8% while p50 stayed flat at 6 ms, Phase 2 rules out host CPU contention and proves a database lock inside /api/v1/rooms; %steal=28% indicates a Node.js memory leak inside your container; and %util=100% on an NVMe SSD always proves the drive has hit its physical IOPS ceiling.|||Vì API_%CPU tụt từ 74,1% xuống 61,8% còn p50 đứng yên ở 6 ms, Pha 2 loại trừ tranh chấp CPU máy chủ và chứng tỏ khoá CSDL trong /api/v1/rooms; %steal=28% báo hiệu tiến trình Node.js bị rò bộ nhớ; và %util=100% trên ổ SSD NVMe luôn chứng minh ổ đã chạm trần IOPS vật lý.",
              "Co-locate Docker builds, database backups, and the k6 load generator on the same VPS as the API to keep network RTT near zero; only run pidstat -u -w 1 once p50 latency doubles; and lower %steal=28% on a shared VPS by spawning more Node.js worker threads inside the same VM so your app wins more CPU slices.|||Chạy chung build Docker, sao lưu DB và máy phát tải k6 trên cùng VPS với API để giữ RTT mạng gần bằng 0; chỉ chạy pidstat -u -w 1 khi p50 tăng gấp đôi; và kéo %steal=28% trên VPS chia sẻ xuống bằng cách mở thêm worker thread Node.js trong chính VM đó để app giành thêm lát CPU.",
              "Phase 2's API_%CPU drop occurred because ab 2.3 is an open-model load tool that throttles its own arrival rate under contention; keep the batch job on the host and refactor /api/v1/rooms first; and on NVMe SSDs ignore await and aqu-sz completely because %util is the only valid disk saturation signal in the USE method.|||API_%CPU giảm ở Pha 2 vì ab 2.3 là công cụ mô hình mở tự giảm nhịp gửi khi gặp tranh chấp; giữ nguyên job batch trên host và refactor /api/v1/rooms trước; và trên ổ NVMe thì bỏ qua await lẫn aqu-sz vì %util là tín hiệu bão hoà đĩa duy nhất hợp lệ trong phương pháp USE."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 10.1 Demo 3, Sections 4–7): (1) A classic counter-intuitive signature of a noisy neighbor: when PID 92575 burned 547.1% CPU on the same machine, the API's OWN CPU% dropped (74.1% -> 61.8%) because the OS scheduler starved the API in the run queue (waiting for CPU turns -> p95 tripled 7 -> 21 ms, p99 jumped 10 -> 27 ms, RPS fell 29.3% while p50 stayed deceptively flat at 6 ms!). Offloading the batch restored p95=8 ms and 2,722.3 RPS without changing one line of API code — mirroring cuongthai.com moving Docker builds off its 6 GB VPS to a home 12-core/31 GB machine (and catching an overlapping test run that once looked like an LLM stream failure); (2) On shared VPS/VMs, %steal=28% in mpstat/top means your VM was ready to run CPU instructions but the cloud hypervisor gave the physical core to another tenant — adding threads in your app cannot fix %steal (migrate to dedicated vCPU / better host); (3) Modern NVMe SSDs handle deep parallel command queues, so %util=100% merely means at least one I/O was in flight continuously — with await=0.4 ms and aqu-sz=2.1, the drive is NOT saturated (watch await/r_await/w_await and aqu-sz rising sharply instead). B is the most tempting trap: misinterpreting a DROP in API_%CPU plus flat p50 as proof against CPU contention and treating NVMe %util=100% like an old single-spindle HDD.|||A đúng (Bài 10.1 Demo 3, Mục 4–7): (1) Dấu vân tay ngược trực giác kinh điển của 'hàng xóm ồn ào': khi PID 92575 đốt 547,1% CPU trên cùng máy, chính CPU% của API lại GIẢM (74,1% -> 61,8%) vì bộ lập lịch HĐH để API phải xếp hàng chờ lượt CPU (làm p95 tăng gấp 3 từ 7 -> 21 ms, p99 từ 10 -> 27 ms, RPS tụt 29,3% trong khi p50 giữ nguyên 6 ms rất dễ đánh lừa!). Tách batch ra là p95 lập tức hồi về 8 ms và 2.722,3 RPS mà không sửa dòng code API nào — giống hệt bài học thật của cuongthai.com khi dời build Docker khỏi VPS 6 GB về máy nhà 12 nhân/31 GB (và bắt lỗi phép đo chạy chồng tưởng nhầm là lỗi cổng LLM); (2) Trên VPS chia sẻ, %steal=28% trong mpstat/top nghĩa là VM của bạn sẵn sàng chạy nhưng hypervisor đem lõi vật lý cho khách hàng khác dùng — thêm luồng trong code không thể chữa %steal (phải đổi sang gói vCPU riêng / host khác); (3) Ổ NVMe hiện đại xử lý song song nhiều lệnh cùng lúc, nên %util=100% chỉ nói luôn có ít nhất 1 lệnh I/O đang bay — với await=0,4 ms và aqu-sz=2,1, ổ CHƯA hề bão hoà (phải nhìn await/r_await/w_await và aqu-sz tăng vọt mới là nghẽn đĩa). B là bẫy hấp dẫn nhất: thấy API_%CPU giảm kèm p50 đứng yên liền loại trừ tranh chấp CPU và đọc %util=100% của NVMe y như đĩa cơ quay cũ."
          },
          {
            "question": "(Numbers from Lesson 10.2 Demo 1 on macOS arm64, Node v26.8.1, 10 host CPUs, Open model 10 waves x 8 reqs / 300 ms = 80 reqs/phase, CFS period=100 ms, single run.)\nYou investigate a containerized API whose p99 spikes even though host CPU is 95.5% idle:\n- Phase 1 (BEFORE — 0.5 vCPU = 50 ms / 100 ms quota, 4-thread burst): HostCPU%=4.5%, AvgCPU(1c)=44.9%, 1s docker-stats polls=[45%, 47%, 38%], nr_throttled=20/25 (80.0%), throttled_time=5,437 ms, p50=107.8 ms, p99=201.3 ms.\n- Phase 2 (AFTER A — raise limit 0.5 -> 2.0 vCPU = 200 ms / 100 ms, zero code changes): HostCPU%=4.7%, AvgCPU(1c)=46.9%, 1s polls=[52%, 40%, 37%], nr_throttled=0/10 (0.0%), throttled_time=0 ms, p99=45.0 ms (4.5x faster!).\n- Phase 3 (AFTER B — keep 0.5 vCPU, trim CPU/burst work): HostCPU%=0.3%, AvgCPU(1c)=3.4%, nr_throttled=0/10, p99=16.2 ms (12.4x faster!).\nA teammate sees 1s docker stats at [45%, 47%, 38%] and HostCPU%=4.5%, claims '--cpus=0.5 simply clocks the CPU at half speed and we are not even at 50% yet, so throttling is impossible', and proposes calling cluster.fork() os.cpus().length times (10 workers) inside the 0.5-vCPU container.\nWhich analysis is completely accurate?|||(Số đo từ Bài 10.2 Demo 1 trên macOS arm64, Node v26.8.1, máy chủ 10 CPU, mô hình Mở 10 đợt × 8 reqs / 300 ms = 80 reqs/pha, chu kỳ CFS=100 ms, một lần chạy.)\nBạn điều tra một API chạy trong container bị nhảy p99 dù CPU máy chủ đang rảnh 95,5%:\n- Pha 1 (BEFORE — 0,5 vCPU = hạn mức 50 ms / 100 ms, bùng phát 4 luồng): HostCPU%=4,5%, AvgCPU(1c)=44,9%, docker stats poll 1s=[45%, 47%, 38%], nr_throttled=20/25 (80,0%), throttled_time=5.437 ms, p50=107,8 ms, p99=201,3 ms.\n- Pha 2 (AFTER A — nâng trần 0,5 -> 2,0 vCPU = 200 ms / 100 ms, không sửa code): HostCPU%=4,7%, AvgCPU(1c)=46,9%, poll 1s=[52%, 40%, 37%], nr_throttled=0/10 (0,0%), throttled_time=0 ms, p99=45,0 ms (nhanh 4,5×!).\n- Pha 3 (AFTER B — giữ 0,5 vCPU, cắt công việc CPU/burst): HostCPU%=0,3%, AvgCPU(1c)=3,4%, nr_throttled=0/10, p99=16,2 ms (nhanh 12,4×!).\nĐồng đội nhìn docker stats 1s ở mức [45%, 47%, 38%] và HostCPU%=4,5%, khẳng định '--cpus=0.5 chỉ hạ xung nhịp CPU còn một nửa và ta còn chưa chạm 50% nên không thể bị bóp', rồi định gọi cluster.fork() theo os.cpus().length (10 worker) trong container 0,5 vCPU đó.\nPhân tích nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "1-second docker stats staying at [45%, 47%, 38%] proves zero CFS throttling; --cpus=0.5 smoothly lowers CPU clock frequency without freezing threads; and calling cluster.fork() 10 times inside a 0.5-vCPU container spreads traffic bursts across cores so p99 falls well below 45.0 ms.|||docker stats 1 giây giữ mức [45%, 47%, 38%] chứng minh không hề bị bóp CFS; --cpus=0.5 hạ mượt xung nhịp CPU xuống một nửa mà không đóng băng luồng; và gọi cluster.fork() 10 lần trong container 0,5 vCPU sẽ dàn đều đợt tải qua các nhân để p99 giảm sâu dưới 45,0 ms.",
              "Raising the CPU cap from 0.5 to 2.0 vCPU cannot improve p99 when HostCPU% is only 4.5%; replace cpu.max with cpu.weight=1000 whenever you need a hard ceiling on an idle host; and inside Docker, os.cpus().length automatically reads the cgroup quota (0.5) so cluster.fork() never over-spawns workers.|||Nâng trần CPU từ 0,5 lên 2,0 vCPU không thể cải thiện p99 khi HostCPU% chỉ 4,5%; thay cpu.max bằng cpu.weight=1000 khi cần trần cứng trên máy rảnh; và trong Docker, os.cpus().length tự đọc hạn mức cgroup (0,5) nên cluster.fork() không bao giờ tạo thừa worker.",
              "Phase 2 proves buying more vCPU is the only way to eliminate container throttling because trimming burst CPU inside 0.5 vCPU cannot lower nr_throttled; monitor only AvgCPU(1c) in docker stats instead of /sys/fs/cgroup/cpu.stat; and lower --cpus to 0.25 with 10 workers to maximize container packing density.|||Pha 2 chứng minh chỉ có mua thêm vCPU mới xoá được bóp CPU vì cắt CPU burst trong 0,5 vCPU không giảm được nr_throttled; chỉ cần theo dõi AvgCPU(1c) trong docker stats thay vì đọc /sys/fs/cgroup/cpu.stat; và hạ --cpus xuống 0,25 kèm 10 worker để nhồi nhiều container nhất.",
              "--cpus=0.5 sets a hard 50 ms / 100 ms CFS quota (cpu.max = 50000 100000): 4 threads burn 50 ms in 12.5 ms then freeze 87.5 ms (80% nr_throttled, p99=201.3 ms) while HostCPU%=4.5% and 1s polls hide it at 38–47%; os.cpus().length reads host cores (10), so 10 workers worsen throttling — check cpu.stat, right-size quota (4.5x) or trim bursts (12.4x), and note cpu.weight only acts under contention.|||--cpus=0.5 đặt hạn mức CFS cứng 50 ms / 100 ms (cpu.max = 50000 100000): 4 luồng đốt 50 ms trong 12,5 ms rồi đóng băng 87,5 ms (80% nr_throttled, p99=201,3 ms) dù HostCPU%=4,5% và poll 1s che còn 38–47%; os.cpus().length đọc nhân host (10), nên fork 10 worker càng bóp nặng — soi cpu.stat, nâng quota (4,5×) hoặc cắt burst (12,4×), và nhớ cpu.weight chỉ tác dụng khi tranh chấp."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 10.2 Demo 1, Sections 2–3 & 6): (1) Docker's --cpus=0.5 does NOT lower CPU clock speed — Linux CFS Bandwidth Control enforces cpu.max = 50000 100000 (50 ms of total CPU time across ALL threads inside every 100 ms period). When 4 threads burst in parallel (e.g., Node.js V8 GC + libuv threads, or JVM threads), they burn 50 ms in just 12.5 ms of wall time and are frozen for the remaining 87.5 ms — driving nr_throttled to 20/25 (80.0%, throttled_time=5,437 ms) and p99 to 201.3 ms even when the 10-core host is 95.5% idle! (2) 1-second docker stats polling averages the busy 12.5 ms with the frozen 87.5 ms into a harmless-looking [45%, 47%, 38%] — ONLY /sys/fs/cgroup/cpu.stat (nr_throttled, throttled_usec) or cAdvisor container_cpu_cfs_throttled_periods_total exposes the truth; (3) os.cpus().length inside a Linux container reports the HOST CPU count (10), NOT the 0.5 vCPU cgroup cap — calling cluster.fork() 10 times multiplies parallel burst threads and burns the 50 ms quota in ~5 ms! (4) Right-sizing quota to 2.0 vCPU (Phase 2) cut p99 4.5x (45.0 ms) with zero code changes, trimming CPU/burst inside 0.5 vCPU (Phase 3) cut p99 12.4x (16.2 ms), and remember cpu.weight/--cpu-shares is a soft weight that ONLY kicks in during host contention, unlike cpu.max which throttles even on an idle host. B is the most tempting trap: mixing up cpu.max vs cpu.weight and falsely assuming os.cpus().length automatically obeys cgroup CPU limits.|||D đúng (Bài 10.2 Demo 1, Mục 2–3 & 6): (1) Cờ --cpus=0.5 của Docker KHÔNG hề hạ xung nhịp CPU — bộ điều khiển băng thông CFS của nhân Linux áp cpu.max = 50000 100000 (50 ms tổng thời gian CPU cho TẤT CẢ các luồng cộng lại trong mỗi chu kỳ 100 ms). Khi 4 luồng bùng phát song song (vd V8 GC + libuv của Node.js, hoặc các luồng JVM), chúng đốt sạch 50 ms chỉ sau 12,5 ms thực tế rồi bị đóng băng trọn 87,5 ms còn lại — đẩy nr_throttled lên 20/25 (80,0%, throttled_time=5.437 ms) và p99 vọt 201,3 ms ngay cả khi máy chủ 10 nhân rảnh 95,5%! (2) Lấy mẫu 1 giây của docker stats trung bình hoá 12,5 ms bận với 87,5 ms đóng băng thành dãy số trông vô hại [45%, 47%, 38%] — CHỈ đọc /sys/fs/cgroup/cpu.stat (nr_throttled, throttled_usec) hoặc chỉ số cAdvisor container_cpu_cfs_throttled_periods_total mới lật mặt được; (3) os.cpus().length trong container Linux trả về số nhân máy chủ (10), KHÔNG trả 0,5 vCPU — gọi cluster.fork() 10 lần sẽ càng đốt cạn hạn mức 50 ms trong ~5 ms! (4) Nâng quota lên 2,0 vCPU (Pha 2) hạ p99 4,5× (45,0 ms) không cần sửa code, cắt CPU/burst ngay trong 0,5 vCPU (Pha 3) hạ p99 12,4× (16,2 ms), và nhớ cpu.weight/--cpu-shares chỉ là trọng số mềm chia lượt khi tranh chấp chứ không đóng băng máy rảnh như cpu.max. B là bẫy hấp dẫn nhất: đảo ngược vai trò cpu.max với cpu.weight và tưởng nhầm os.cpus().length tự đọc hạn mức CPU của cgroup."
          },
          {
            "question": "(Numbers from Lesson 10.2 Demos 2–3 on macOS arm64, Node v26.8.1, single run; plus cuongthai.com Exit 137 incidents.)\nYou inspect four container-exit scenarios (Demo 2) and a memory-polling experiment (Demo 3):\n- Demo 2 (4 child-process lifecycles):\n  A. V8 JS heap hit (--max-old-space-size=64): Signal=SIGABRT, Exit=134, OOMKilled=false, LastRSS=131.8 MB, LastHeap=84.9 MB, LastExt=2.2 MB.\n  B. Native Buffer OOM (RSS >= 160 MB cap): Signal=SIGKILL, Exit=137, OOMKilled=true, LastRSS=163.2 MB, LastHeap=4.5 MB, LastExt=122.2 MB.\n  C. Slow shutdown > stop_grace_period: Signal=SIGKILL, Exit=137, OOMKilled=false, LastRSS=41.3 MB, LastHeap=4.8 MB.\n  D. AFTER fix (SIGTERM handler + server.close()): Signal=none, Exit=0, OOMKilled=false, LastRSS=41.7 MB.\n- Demo 3 (2 waves x 2 concurrent /export subprocesses allocating 96 MB each between 1.5s polls):\n  BEFORE (96 MB whole-buffer/sub): 1.5s docker stats polls=[41.6, 44.5, 45.7] MB (PollMax=45.7 MB) vs TruePeak(memory.peak)=311.0 MB (missed +265.3 MB!), p95=75.6 ms.\n  AFTER (64 KB streaming chunks): PollMax=45.6 MB vs TruePeak=117.9 MB (2.6x lower peak), p95=55.8 ms.\nA teammate claims: 'Exit 137 always means OOM, --max-old-space-size=64 prevents container OOM completely, docker stats staying at 45.7 MB proves /export cannot hit a 256 MB memory.max cap, and removing memory.max altogether is safer.'\nWhich diagnosis is completely accurate?|||(Số đo từ Bài 10.2 Demo 2–3 trên macOS arm64, Node v26.8.1, một lần chạy; cùng hai vụ Exit 137 thật của cuongthai.com.)\nBạn đối chiếu bốn vòng đời thoát container (Demo 2) và thí nghiệm lấy mẫu RAM (Demo 3):\n- Demo 2 (4 vòng đời tiến trình con):\n  A. Tràn V8 JS heap (--max-old-space-size=64): Signal=SIGABRT, Exit=134, OOMKilled=false, LastRSS=131,8 MB, LastHeap=84,9 MB, LastExt=2,2 MB.\n  B. OOM do Buffer native (RSS >= trần 160 MB): Signal=SIGKILL, Exit=137, OOMKilled=true, LastRSS=163,2 MB, LastHeap=4,5 MB, LastExt=122,2 MB.\n  C. Tắt chậm quá stop_grace_period: Signal=SIGKILL, Exit=137, OOMKilled=false, LastRSS=41,3 MB, LastHeap=4,8 MB.\n  D. AFTER sửa (bắt SIGTERM + server.close()): Signal=none, Exit=0, OOMKilled=false, LastRSS=41,7 MB.\n- Demo 3 (2 đợt × 2 tiến trình con /export cấp phát 96 MB mỗi cái giữa nhịp poll 1,5s):\n  BEFORE (đọc nguyên khối 96 MB/tiến trình con): poll 1,5s kiểu docker stats=[41,6, 44,5, 45,7] MB (PollMax=45,7 MB) vs TruePeak(memory.peak)=311,0 MB (bỏ lọt +265,3 MB!), p95=75,6 ms.\n  AFTER (stream từng mẩu 64 KB): PollMax=45,6 MB vs TruePeak=117,9 MB (đỉnh giảm 2,6×), p95=55,8 ms.\nĐồng đội khẳng định: 'Exit 137 lúc nào cũng là OOM, đặt --max-old-space-size=64 là chặn hẳn OOM container, docker stats đứng ở 45,7 MB chứng minh /export không thể đụng trần memory.max 256 MB, và bỏ luôn memory.max sẽ an toàn hơn.'\nChẩn đoán nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Exit 137 always guarantees OOMKilled=true while Scenario A (Exit 134) came from the Linux OOM killer; setting --max-old-space-size=64 caps JS heap, native Buffers, and child processes alike; and removing memory.max on a 6 GB VPS protects PostgreSQL by letting Linux share free RAM smoothly.|||Exit 137 luôn đảm bảo OOMKilled=true còn Kịch bản A (Exit 134) do OOM killer của Linux giết; đặt --max-old-space-size=64 chặn được cả JS heap, Buffer native lẫn tiến trình con; và bỏ memory.max trên VPS 6 GB giúp bảo vệ PostgreSQL nhờ để Linux chia sẻ RAM trống mượt hơn.",
              "Exit 137 (128+9 SIGKILL) occurs for BOTH true OOM (B: native Buffer 122.2 MB bypassing --max-old-space-size) AND ignored SIGTERM past grace period (C: OOMKilled=false) — verify via OOMKilled, memory.events, and dmesg; distinguish memory.high (reclaim) vs memory.max (kill); read memory.peak (+265.3 MB missed by 1.5s polls), stream exports (2.6x), and KEEP memory.max to protect PostgreSQL.|||Exit 137 (128+9 SIGKILL) xảy ra ở CẢ OOM thật (B: Buffer native 122,2 MB vượt --max-old-space-size) LẪN phớt lờ SIGTERM quá hạn dừng (C: OOMKilled=false) — kiểm qua OOMKilled, memory.events và dmesg; phân biệt memory.high (thu hồi làm chậm) vs memory.max (giết); đọc memory.peak (poll 1,5s bỏ lọt +265,3 MB), stream export (giảm 2,6×) và GIỮ memory.max bảo vệ PostgreSQL.",
              "Scenario C (Exit 137, OOMKilled=false) proves cgroup memory.high killed the container early before memory.max was hit; add 2 GB of disk swap instead of streaming /export so 311.0 MB bursts never impact p99; and trust 1.5s docker stats polling as long as you run docker stats --no-stream twice in a row.|||Kịch bản C (Exit 137, OOMKilled=false) chứng tỏ cgroup memory.high đã giết container sớm trước khi chạm memory.max; thêm 2 GB swap đĩa thay vì stream /export để đợt nhảy 311,0 MB không ảnh hưởng p99; và tin vào lấy mẫu 1,5s của docker stats miễn chạy docker stats --no-stream hai lần liên tiếp.",
              "Only Scenario B can occur in Node.js because V8 never terminates with Exit 134 under memory limits; docker stats PollMax=45.7 MB matches cgroup memory.peak on cgroups v2 once inactive file cache is subtracted; and catching SIGTERM cleanly turns Exit 137 into Exit 143 instead of Exit 0.|||Chỉ có Kịch bản B xảy ra trong Node.js vì V8 không bao giờ thoát bằng Exit 134 khi chạm giới hạn RAM; PollMax=45,7 MB của docker stats luôn khớp cgroup memory.peak trên cgroups v2 sau khi trừ bộ đệm tệp rảnh; và bắt SIGTERM sạch sẽ biến Exit 137 thành Exit 143 thay vì Exit 0."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 10.2 Demos 2–3, Sections 4–6): (1) Exit 137 simply means 128 + 9 (SIGKILL) — Scenario B (true OOM: OOMKilled=true, LastRSS=163.2 MB) and Scenario C (ignored SIGTERM past stop_grace_period: OOMKilled=false, LastRSS=41.3 MB) BOTH produce Exit 137! Only docker inspect State.OOMKilled, /sys/fs/cgroup/memory.events (oom_kill), and kernel dmesg tell them apart (matching cuongthai.com's two distinct Exit 137 stories: VPS build OOM vs 06/07/2026 deploy-race Exited 137); (2) --max-old-space-size=64 ONLY caps the V8 JS heap (triggering SIGABRT / Exit 134 in Scenario A), NOT off-heap native Buffers (122.2 MB in Scenario B while LastHeap was just 4.5 MB), sharp/C++ addons, or child processes; (3) On cgroups v2, memory.high triggers direct memory reclaim (throttling/slowing requests BEFORE dying), whereas memory.max triggers the OOM killer; (4) Demo 3 proved 1.5s docker stats polling reported [41.6, 44.5, 45.7] MB while actual cgroup-tree memory.peak hit 311.0 MB (missing +265.3 MB — enough to OOM a 256 MB cap 'out of nowhere'!) — streaming 64 KB chunks cut true peak 2.6x to 117.9 MB and p95 75.6 -> 55.8 ms; and (5) NEVER remove memory.max on a shared VPS (like cuongthai.com's 6 GB VPS): without a container cap, a leaky Node/build process pushes the HOST into OOM and risks letting the host OOM killer terminate PostgreSQL! Also adding large disk swap causes thrashing and Cloudflare 524 timeouts rather than fixing RAM bloat. C is the most tempting trap: confusing memory.high with an OOM kill and thinking disk swap avoids p99 latency spikes.|||B đúng (Bài 10.2 Demo 2–3, Mục 4–6): (1) Exit 137 đơn thuần là 128 + 9 (SIGKILL) — cả Kịch bản B (OOM thật: OOMKilled=true, LastRSS=163,2 MB) lẫn Kịch bản C (phớt lờ SIGTERM quá stop_grace_period: OOMKilled=false, LastRSS=41,3 MB) ĐỀU ra Exit 137! Chỉ docker inspect State.OOMKilled, /sys/fs/cgroup/memory.events (oom_kill) và dmesg nhân mới tách bạch được (khớp hai câu chuyện Exit 137 thật của cuongthai.com: OOM khi build trên VPS vs đua deploy 06/07/2026); (2) --max-old-space-size=64 CHỈ chặn JS heap của V8 (ra SIGABRT / Exit 134 ở Kịch bản A), KHÔNG chặn được Buffer native ngoài heap (122,2 MB ở Kịch bản B dù LastHeap chỉ 4,5 MB), thư viện C++/sharp hay tiến trình con; (3) Trên cgroups v2, memory.high ép thu hồi bộ nhớ trực tiếp (direct memory reclaim làm API chậm đi trước khi chết), còn memory.max mới kích hoạt OOM killer; (4) Demo 3 chứng minh lấy mẫu 1,5s kiểu docker stats chỉ thấy [41,6, 44,5, 45,7] MB trong khi đỉnh thật memory.peak vọt 311,0 MB (bỏ lọt +265,3 MB — đủ để container trần 256 MB chết OOM mà nhìn bảng không hiểu tại sao!) — đổi sang stream mẩu 64 KB hạ đỉnh thật 2,6× còn 117,9 MB và hạ p95 từ 75,6 -> 55,8 ms; và (5) CẤM bỏ memory.max trên VPS dùng chung (như VPS 6 GB của cuongthai.com): thiếu trần container, một tiến trình rò RAM sẽ đẩy cả máy chủ vào OOM và có nguy cơ khiến OOM killer giết nhầm PostgreSQL! Còn mở swap đĩa lớn chỉ dẫn tới thrashing chậm rề và lỗi Cloudflare 524. C là bẫy hấp dẫn nhất: nhầm memory.high là lệnh giết OOM và tưởng mở swap đĩa giúp tránh nhảy p99."
          },
          {
            "question": "(Numbers from Lesson 10.3 Demos 1–2 on macOS arm64, Node v26.8.1, single run; Linux perf/bpftrace flags per Lesson 10.3.)\nYou profile two endpoints under Open-model HTTP load:\n- Demo 1 (120 req/s x 2.0s = 240 reqs/phase on /api/logs/export):\n  BEFORE (64-byte fs.readSync/req): 2,051 syscalls/req (492,240 total), UserCPU=249.8 ms, SysCPU=245.5 ms (Kernel%=49.6%), p95=2.15 ms; V8 --cpu-prof only shows read=70.7%.\n  AFTER (64 KB read + 1s buffer): 10 syscalls total, UserCPU=93.5 ms, SysCPU=57.9 ms (4.2x lower!), p95=0.52 ms (4.1x faster!).\n- Demo 2 (200 req/s x 1.5s = 300 reqs/phase, handler code 100% UNCHANGED):\n  1. Baseline (no observer): p50=0.30 ms, p95=0.98 ms, p99=13.17 ms.\n  2. BEFORE (per-event sync trace, like strace / hot bpftrace printf): p50=5.46 ms (17.9x worse!), p95=21.90 ms (22.4x worse!), p99=25.93 ms.\n  3. AFTER (in-memory log2 histogram, like eBPF Map + hist()): p50=0.34 ms (+0.04 ms!), p95=1.09 ms, p99=13.34 ms — catching all 300 events including 12 bimodal tail requests in [8192, 16383] us.\nA teammate suggests: 'V8 --cpu-prof already shows everything inside the Linux kernel; if you do run perf on a production VPS, use perf record -F 10000 for maximum precision without any Node/JVM symbol flags; and attach strace -f or a bpftrace printf() on every syscall under peak load.'\nWhich engineering response is completely accurate?|||(Số đo từ Bài 10.3 Demo 1–2 trên macOS arm64, Node v26.8.1, một lần chạy; cờ perf/bpftrace Linux theo Bài 10.3.)\nBạn profile hai endpoint dưới tải HTTP mô hình Mở:\n- Demo 1 (120 req/s × 2,0s = 240 reqs/pha trên /api/logs/export):\n  BEFORE (fs.readSync từng mẩu 64 byte/req): 2.051 syscalls/req (tổng 492.240), UserCPU=249,8 ms, SysCPU=245,5 ms (Kernel%=49,6%), p95=2,15 ms; V8 --cpu-prof chỉ thấy read=70,7%.\n  AFTER (đọc 64 KB + bộ đệm 1s): tổng còn 10 syscalls, UserCPU=93,5 ms, SysCPU=57,9 ms (giảm 4,2×!), p95=0,52 ms (nhanh 4,1×!).\n- Demo 2 (200 req/s × 1,5s = 300 reqs/pha, mã handler GIỮ NGUYÊN 100%):\n  1. Baseline (không quan sát): p50=0,30 ms, p95=0,98 ms, p99=13,17 ms.\n  2. BEFORE (ghi đồng bộ từng sự kiện, kiểu strace / printf trên móc nóng bpftrace): p50=5,46 ms (chậm 17,9×!), p95=21,90 ms (chậm 22,4×!), p99=25,93 ms.\n  3. AFTER (histogram log2 trong RAM, kiểu eBPF Map + hist()): p50=0,34 ms (+0,04 ms!), p95=1,09 ms, p99=13,34 ms — bắt trọn 300 sự kiện gồm 12 request đuôi hai đỉnh ở [8192, 16383] us.\nĐồng đội đề xuất: 'V8 --cpu-prof đã thấy hết bên trong nhân Linux; nếu có chạy perf trên VPS production thì dùng perf record -F 10000 cho chính xác tối đa không cần cờ symbol Node/JVM; và gắn strace -f hoặc bpftrace printf() in từng syscall lúc cao điểm.'\nPhản hồi kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "V8 --cpu-prof stops at user-space and misses SysCPU=49.6%; on Linux run perf record -F 99 (odd frequency avoids 100 Hz lockstep and -F 10000 disk floods) with --perf-basic-prof / -XX:+PreserveFramePointer to avoid [unknown]; and use Verifier-checked eBPF Maps (hist()) instead of strace or hot printf() (17.9–22.4x inflation).|||V8 --cpu-prof dừng ở user-space nên mù trước SysCPU=49,6%; trên Linux chạy perf record -F 99 (tần số lẻ tránh đồng pha 100 Hz và đầy đĩa như -F 10000) kèm --perf-basic-prof / -XX:+PreserveFramePointer tránh [unknown]; và gom trong eBPF Map qua Verifier (hist()) thay vì strace hay printf() nóng (làm chậm 17,9–22,4×).",
              "Run perf record -F 10000 -a -g for 10 minutes on a 6 GB VPS so flamegraph.pl captures every syscall without sampling error; attach strace -f under peak load because ptrace overhead is negligible below 500 req/s; and omit --perf-basic-prof because Linux perf resolves V8 JIT symbols automatically from /proc.|||Chạy perf record -F 10000 -a -g suốt 10 phút trên VPS 6 GB để flamegraph.pl bắt trọn mọi syscall không sai số mẫu; gắn strace -f lúc cao điểm vì chi phí ptrace không đáng kể dưới 500 req/s; và bỏ qua --perf-basic-prof vì Linux perf tự đọc tên hàm JIT của V8 từ /proc.",
              "Demo 2's in-memory log2 histogram missed the 12 ms bimodal tail because log2 buckets average out outliers; eBPF probes skip kernel verification so they can run unbounded while loops for speed; and cutting 492,240 syscalls down to 10 lowers only UserCPU while leaving kernel SysCPU unchanged at 245.5 ms.|||Histogram log2 trong RAM ở Demo 2 đã bỏ sót cụm đuôi hai đỉnh 12 ms vì các thùng log2 lấy trung bình xoá ngoại lệ; chương trình eBPF bỏ qua bước kiểm duyệt nhân để chạy vòng lặp while vô hạn cho nhanh; và giảm 492.240 xuống 10 syscall chỉ hạ UserCPU còn SysCPU nhân giữ nguyên 245,5 ms.",
              "Always run perf record -F 100 (an exact round frequency) so samples align cleanly with 100 Hz OS timer ticks; replace V8 --cpu-prof with strace -f on every Node.js profiling session; and remember eBPF requires editing and recompiling your Express application code before attaching kernel tracepoints.|||Luôn dùng perf record -F 100 (tần số chẵn đẹp) để mẫu khớp gọn nhịp đồng hồ 100 Hz của HĐH; thay V8 --cpu-prof bằng strace -f cho mọi ca profile Node.js; và nhớ eBPF bắt buộc phải sửa và biên dịch lại mã ứng dụng Express trước khi gắn được tracepoint của nhân."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 10.3 Demos 1–2, Sections 1–3): (1) In-app profilers like V8 --cpu-prof stop at the user/kernel boundary (it only saw read=70.7% in Demo 1, completely blind to the 49.6% Kernel SysCPU inside 492,240 64-byte read syscalls; batching 64 KB + 1s buffer cut SysCPU 4.2x and p95 4.1x); (2) Whole-system Linux profiling uses perf record -F 99 -a -g (99 Hz is intentionally odd to avoid lockstep sampling with 100 Hz OS timers, and low enough to avoid filling a tight VPS disk like -F 10000 — recall cuongthai.com's 1.8 GB disk incident!), paired with --perf-basic-prof (Node.js) or -XX:+PreserveFramePointer (JVM) so flame graphs resolve real function names instead of [unknown] hex addresses; (3) eBPF lets you observe kernel/user hooks WITHOUT editing app code, safely checked by the in-kernel Verifier (rejecting infinite loops and invalid memory access) and compiled via JIT; and (4) Demo 2 proved why aggregating inside in-kernel eBPF Maps (bpftrace hist() / bcc biolatency) beats strace (ptrace stops every syscall twice) and hot bpftrace printf(): per-event sync tracing inflated p50 17.9x and p95 22.4x, whereas the in-memory log2 histogram kept p50 within +0.04 ms of baseline while clearly exposing the 12-request bimodal tail in [8192, 16383] us! D is the most tempting trap: picking -F 100 (triggering lockstep sampling with 100 Hz timers) and forgetting that eBPF attaches without modifying application code.|||A đúng (Bài 10.3 Demo 1–2, Mục 1–3): (1) Profiler trong ứng dụng như V8 --cpu-prof dừng ở biên user/kernel (Demo 1 chỉ thấy read=70,7%, hoàn toàn mù trước 49,6% SysCPU trong nhân của 492.240 lời gọi read 64 byte; gom đọc 64 KB + đệm 1s hạ SysCPU 4,2× và p95 4,1×); (2) Profile toàn hệ thống trên Linux dùng perf record -F 99 -a -g (chọn số lẻ 99 Hz để tránh đồng pha lấy mẫu với nhịp 100 Hz của HĐH và đủ nhẹ để không xả đầy đĩa VPS như -F 10000 — nhớ sự cố đĩa 1,8 GB của cuongthai.com!), kèm --perf-basic-prof (Node.js) hoặc -XX:+PreserveFramePointer (JVM) để flame graph hiện tên hàm thật thay vì địa chỉ hex [unknown]; (3) eBPF quan sát móc nhân/ứng dụng KHÔNG cần sửa code, được Verifier trong nhân duyệt an toàn (chặn vòng lặp vô hạn, đọc tràn bộ nhớ) rồi JIT biên dịch; và (4) Demo 2 chứng minh vì sao gom thống kê ngay trong eBPF Map (bpftrace hist() / bcc biolatency) vượt xa strace (ptrace chặn dừng mỗi syscall hai lần) và printf() trên móc nóng: ghi từng sự kiện đẩy p50 phình 17,9× và p95 phình 22,4×, trong khi histogram log2 trong RAM chỉ chênh +0,04 ms so với baseline mà vẫn bắt gọn cụm đuôi hai đỉnh 12 request ở [8192, 16383] us! D là bẫy hấp dẫn nhất: chọn -F 100 (dính đồng pha lấy mẫu với đồng hồ 100 Hz) và quên rằng eBPF không cần sửa mã nguồn ứng dụng."
          },
          {
            "question": "(Numbers from Lesson 10.3 Demo 3 on macOS arm64, Node v26.8.1, Closed model c=8, 600 reqs/phase, single run; Linux bcc/CO-RE and privilege rules per Lesson 10.3.)\nDuring load testing of /api/certificates/verify, 100 ms ps polling shows ZERO extra child processes, yet latency is terrible:\n- BEFORE (spawning /usr/bin/true per request, avg child lifetime=3.80 ms): p50=4.32 ms, p95=37.09 ms, p99=40.76 ms, RPS=1,248.8, ps_seen=0/4p, execsnoop_caught=600/600.\n- AFTER (in-process node:crypto): p50=0.40 ms, p95=0.63 ms (59.3x faster!), p99=2.84 ms, RPS=17,207.1 (13.8x higher!), execsnoop_caught=0.\nTo run bcc/bpftrace tools on a 6 GB RAM Docker VPS (like cuongthai.com), a teammate suggests: (1) adding privileged: true to the Express Docker container so the app can run bpftrace inside itself; (2) installing full LLVM-compiling bcc on the tight VPS rather than prebuilt CO-RE libbpf-tools; and (3) passing API tokens on the CLI of helper binaries because execsnoop only logs PIDs.\nWhich security and diagnostic guidance is completely accurate?|||(Số đo từ Bài 10.3 Demo 3 trên macOS arm64, Node v26.8.1, mô hình Đóng c=8, 600 reqs/pha, một lần chạy; luật bcc/CO-RE và quyền hạn Linux theo Bài 10.3.)\nKhi load test /api/certificates/verify, lệnh ps lấy mẫu mỗi 100 ms thấy KHÔNG CÓ tiến trình con nào, nhưng độ trễ rất tệ:\n- BEFORE (gọi tiến trình con /usr/bin/true mỗi request, tuổi thọ TB=3,80 ms): p50=4,32 ms, p95=37,09 ms, p99=40,76 ms, RPS=1.248,8, ps_seen=0/4p, execsnoop_caught=600/600.\n- AFTER (dùng node:crypto ngay trong tiến trình): p50=0,40 ms, p95=0,63 ms (nhanh 59,3×!), p99=2,84 ms, RPS=17.207,1 (tăng 13,8×!), execsnoop_caught=0.\nĐể chạy công cụ bcc/bpftrace trên VPS Docker 6 GB RAM (như cuongthai.com), đồng đội đề xuất: (1) thêm privileged: true cho container Express để app tự chạy bpftrace bên trong; (2) cài bộ bcc biên dịch LLVM đầy đủ lên VPS thay vì CO-RE libbpf-tools dựng sẵn; và (3) truyền API token qua tham số dòng lệnh cho binary phụ trợ vì execsnoop chỉ ghi PID.\nHướng dẫn chẩn đoán và an toàn nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Grant privileged: true to the Express container because host-level eBPF cannot inspect processes inside Docker namespaces; rely on 100 ms ps aux loops to catch 3.80 ms subprocesses; and pass API tokens in CLI ARGV because execsnoop only prints PIDs and PPIDs without command arguments.|||Cấp privileged: true cho container Express vì eBPF trên máy chủ Linux không soi được tiến trình trong namespace Docker; dùng vòng lặp ps aux 100 ms để bắt tiến trình con sống 3,80 ms; và truyền API token trong CLI ARGV vì execsnoop chỉ in PID/PPID chứ không in tham số dòng lệnh.",
              "Keep spawning short-lived CLI binaries per request because a 3.80 ms child lifetime is harmless under load; install full LLVM-compiling bcc on a 6 GB VPS because prebuilt CO-RE libbpf-tools consume more startup RAM; and set kernel.unprivileged_bpf_disabled=0 so non-root accounts can load eBPF probes freely.|||Cứ tiếp tục gọi binary CLI sống ngắn mỗi request vì tuổi thọ 3,80 ms là vô hại dưới tải; cài bcc biên dịch LLVM đầy đủ lên VPS 6 GB vì CO-RE libbpf-tools dựng sẵn tốn nhiều RAM hơn lúc khởi chạy; và đặt kernel.unprivileged_bpf_disabled=0 để tài khoản thường tự nạp eBPF thoải mái.",
              "100 ms ps misses 3.80 ms spawns (0/4p) while event-driven execsnoop catches 600/600 (in-process fix: 59.3x p95, 13.8x RPS); NEVER add privileged: true to app containers — containers share the host kernel, so run perf/eBPF from the host with root or CAP_PERFMON/CAP_BPF, prefer CO-RE libbpf-tools on a 6 GB VPS, audit with bpftool prog show + unprivileged_bpf_disabled=1, and never pass secrets in ARGV.|||ps 100 ms bỏ lọt tiến trình 3,80 ms (0/4p) còn execsnoop theo sự kiện bắt đủ 600/600 (sửa nội tiến trình: 59,3× p95, 13,8× RPS); CẤM cấp privileged: true cho container app — container dùng chung nhân host nên chạy từ host bằng root hoặc CAP_PERFMON/CAP_BPF, ưu tiên CO-RE libbpf-tools trên VPS 6 GB, rà bằng bpftool prog show + unprivileged_bpf_disabled=1, và cấm truyền bí mật trong ARGV.",
              "Run biolatency instead of execsnoop to trace short-lived execve process storms; launch bpftrace inside an unprivileged Docker container without any Linux capabilities on either macOS or Linux; and skip bpftool prog show audits because eBPF programs cannot be abused as stealth rootkits or OpenSSL uprobes.|||Dùng biolatency thay cho execsnoop để bắt bão tạo tiến trình execve sống ngắn; chạy bpftrace bên trong container Docker không đặc quyền mà chẳng cần capability Linux nào trên cả macOS lẫn Linux; và bỏ qua việc rà bpftool prog show vì eBPF không thể bị lợi dụng làm rootkit tàng hình hay uprobe OpenSSL."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 10.3 Demo 3, Sections 4–6): (1) Demo 3 proved why periodic polling (ps every 100 ms) misses short-lived process storms completely (avg_life=3.80 ms -> 0/4p seen), while event-driven execsnoop hooks execve in the kernel and catches 600/600 spawns — replacing subprocesses with in-process node:crypto improved p95 59.3x (37.09 -> 0.63 ms) and RPS 13.8x (1,248.8 -> 17,207.1 req/s); (2) Because Docker containers share the Linux host's single kernel, you NEVER give privileged: true to an app container just to debug it (that effectively grants host root if the app is compromised!) — run perf/eBPF from the host with root or least-privilege capabilities (CAP_PERFMON, CAP_BPF) on your own authorized machines only; (3) On a tight 6 GB RAM VPS like cuongthai.com, classic bcc compiles C via LLVM/Clang on startup (heavy RAM/disk footprint), whereas CO-RE libbpf-tools ship lightweight pre-compiled binaries; and (4) Security angles: execsnoop logs full ARGV (so passing passwords/tokens on the CLI leaks secrets to logs/operators), and attackers with root can abuse eBPF as stealth rootkits or attach uprobes to OpenSSL — keep kernel.unprivileged_bpf_disabled=1 and audit loaded probes with bpftool prog show. A is the most tempting trap: mistakenly thinking host eBPF cannot see inside containers and therefore adding privileged: true to an app container.|||C đúng (Bài 10.3 Demo 3, Mục 4–6): (1) Demo 3 chứng minh vì sao lấy mẫu định kỳ (ps mỗi 100 ms) bỏ lọt sạch bão tiến trình sống ngắn (tuổi thọ TB 3,80 ms -> 0/4p), trong khi execsnoop móc thẳng vào sự kiện execve trong nhân nên bắt đủ 600/600 — chuyển sang node:crypto trong tiến trình kéo p95 nhanh 59,3× (37,09 -> 0,63 ms) và RPS tăng 13,8× (1.248,8 -> 17.207,1 req/s); (2) Vì container Docker dùng chung duy nhất nhân Linux của máy chủ, CẤM cấp privileged: true cho container ứng dụng chỉ để debug (nếu app bị chiếm quyền, kẻ xấu chiếm luôn quyền root máy chủ!) — hãy chạy perf/eBPF từ host bằng root hoặc quyền tối thiểu (CAP_PERFMON, CAP_BPF) chỉ trên máy thuộc quyền bạn; (3) Trên VPS 6 GB chật như cuongthai.com, bcc cổ điển gọi LLVM/Clang biên dịch C lúc khởi chạy (tốn RAM/đĩa), nên ưu tiên CO-RE libbpf-tools đã biên dịch sẵn gọn nhẹ; và (4) Góc bảo mật: execsnoop ghi lại toàn bộ ARGV (truyền mật khẩu/token qua dòng lệnh sẽ làm lộ bí mật), đồng thời kẻ xấu có root có thể lợi dụng eBPF làm rootkit tàng hình hoặc gắn uprobe vào OpenSSL — hãy giữ kernel.unprivileged_bpf_disabled=1 và rà soát bằng bpftool prog show. A là bẫy hấp dẫn nhất: tưởng nhầm eBPF trên host không nhìn thấy tiến trình trong container nên vội cấp privileged: true cho container app."
          },
          {
            "question": "(Numbers from Lesson 10.4 Demos 1–2 on macOS arm64, Node v26.8.1, single run; nginx directives illustrative.)\nYou measure upstream keep-alive and response compression across nginx -> Express on LabFlow:\n- Demo 1 (Proxy -> Upstream, Closed c=16, 1,200 reqs/phase):\n  BEFORE (HTTP/1.0 / Connection: close): 1,200 upstream TCP handshakes, p95=7.86 ms, RPS=3,271.6, CPU=471.1 ms.\n  AFTER (HTTP/1.1 keepalive pool=32): 11 upstream TCP handshakes (109.1x fewer!), p95=2.73 ms (2.88x faster!), RPS=8,691.5 (2.66x!), CPU=176.2 ms (2.67x less!).\n- Demo 2 (57,487-byte LabFlow JSON catalog, Closed c=6, server CPU isolated, plus Est 4G at 10 Mbps = 1.25 MB/s):\n  1. None (raw JSON): 57,487 B, RPS=13,847.1, SrvCPU/req=0.07 ms, Est 4G=44.8 ms.\n  2. Dynamic gzip level 1: 2,181 B (3.8%), RPS=10,511.9, SrvCPU/req=0.12 ms, Est 4G=2.8 ms.\n  3. Dynamic brotli q=4: 861 B (1.5%), RPS=7,269.3, SrvCPU/req=0.16 ms, Est 4G=2.1 ms.\n  4. Dynamic brotli q=11 (TRAP): 730 B (1.3%), RPS=6.5 (1,116.5x COLLAPSE vs br q=4!), p95=1,580.99 ms, SrvCPU/req=142.82 ms.\n  5. Pre-compressed br q=11: 730 B (1.3%), RPS=19,886.0, SrvCPU/req=0.03 ms, Est 4G=1.1 ms.\n  Incompressible JPEG/WebP-like bytes + gzip 6: 57,487 B -> 57,525 B (100.07% = BIGGER + wasted CPU!).\nA teammate writes only 'upstream { keepalive 32; }' in nginx (forgetting proxy_http_version 1.1 and Connection \"\"), leaves Node.js keepAliveTimeout at its 5-second default while nginx keeps idle upstream sockets 60 seconds, turns on dynamic brotli q=11 in BOTH nginx AND Express compression() for all MIME types including JPEG/PNG, and omits gzip_vary on.\nWhich configuration review is completely accurate?|||(Số đo từ Bài 10.4 Demo 1–2 trên macOS arm64, Node v26.8.1, một lần chạy; chỉ thị nginx là minh hoạ.)\nBạn đo keep-alive tới upstream và nén phản hồi qua nginx -> Express trên LabFlow:\n- Demo 1 (Proxy -> Upstream, Đóng c=16, 1.200 reqs/pha):\n  BEFORE (HTTP/1.0 / Connection: close): 1.200 bắt tay TCP upstream, p95=7,86 ms, RPS=3.271,6, CPU=471,1 ms.\n  AFTER (HTTP/1.1 keepalive pool=32): 11 bắt tay TCP upstream (giảm 109,1×!), p95=2,73 ms (nhanh 2,88×!), RPS=8.691,5 (tăng 2,66×!), CPU=176,2 ms (giảm 2,67×!).\n- Demo 2 (JSON danh mục LabFlow 57.487 B, Đóng c=6, tách riêng CPU server, cộng ước lượng 4G 10 Mbps = 1,25 MB/s):\n  1. Không nén: 57.487 B, RPS=13.847,1, SrvCPU/req=0,07 ms, Ước lượng 4G=44,8 ms.\n  2. Nén động gzip mức 1: 2.181 B (3,8%), RPS=10.511,9, SrvCPU/req=0,12 ms, 4G=2,8 ms.\n  3. Nén động brotli q=4: 861 B (1,5%), RPS=7.269,3, SrvCPU/req=0,16 ms, 4G=2,1 ms.\n  4. Nén động brotli q=11 (BẪY): 730 B (1,3%), RPS=6,5 (SẬP 1.116,5× so với br q=4!), p95=1.580,99 ms, SrvCPU/req=142,82 ms.\n  5. Nén sẵn br q=11: 730 B (1,3%), RPS=19.886,0, SrvCPU/req=0,03 ms, 4G=1,1 ms.\n  Dữ liệu ảnh JPEG/WebP đã nén sẵn + gzip 6: 57.487 B -> 57.525 B (100,07% = TO HƠN + tốn CPU!).\nĐồng đội chỉ viết 'upstream { keepalive 32; }' trong nginx (quên proxy_http_version 1.1 và Connection \"\"), giữ Node.js keepAliveTimeout mặc định 5 giây trong khi nginx giữ socket upstream rảnh 60 giây, bật nén động brotli q=11 ở CẢ nginx LẪN Express compression() cho mọi MIME gồm cả JPEG/PNG, và bỏ qua gzip_vary on.\nĐánh giá cấu hình nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Writing 'upstream { keepalive 32; }' alone automatically upgrades nginx proxy_pass to HTTP/1.1; keeping Node.js keepAliveTimeout (5s) shorter than nginx's 60s timeout prevents stale sockets cleanly; and dynamic brotli q=11 is worth the 1,116.5x RPS collapse because it saves an extra 131 bytes on every JSON response.|||Chỉ viết 'upstream { keepalive 32; }' đã tự nâng nginx proxy_pass lên HTTP/1.1; giữ Node.js keepAliveTimeout (5s) ngắn hơn 60s của nginx giúp dọn socket rảnh sạch sẽ; và nén động brotli q=11 đáng đổi lấy cú sập 1.116,5× RPS vì tiết kiệm thêm được 131 byte cho mỗi gói JSON.",
              "Upstream keep-alive needs ALL 3 directives (upstream keepalive, proxy_http_version 1.1, Connection \"\") plus Node keepAliveTimeout=65s / headersTimeout=66s (> nginx 60s) to stop 502 races; compress ONCE at nginx using gzip 4–6 or brotli q=4 for dynamic JSON and pre-compressed q=11 only for static files, skip images (100.07% bigger), and emit Vary: Accept-Encoding.|||Keep-alive upstream bắt buộc đủ BỘ BA (upstream keepalive, proxy_http_version 1.1, Connection \"\") kèm Node keepAliveTimeout=65s / headersTimeout=66s (> nginx 60s) chặn lỗi đua 502; nén MỘT nơi ở nginx bằng gzip 4–6 hoặc brotli q=4 cho JSON động và chỉ nén sẵn q=11 cho tệp tĩnh, bỏ qua ảnh (phình 100,07%), và bật Vary: Accept-Encoding.",
              "Disable compression altogether because raw JSON reached 13,847.1 RPS on localhost versus 7,269.3 RPS for brotli q=4; compress JPEG/PNG assets with gzip level 6 so mobile users download fewer bytes; and omit Vary: Accept-Encoding so Cloudflare stores a single gzip copy for every client regardless of decompression support.|||Tắt hẳn nén vì JSON thô đạt 13.847,1 RPS trên localhost cao hơn 7.269,3 RPS của brotli q=4; nén thêm ảnh JPEG/PNG bằng gzip mức 6 để người dùng di động tải ít byte hơn; và bỏ Vary: Accept-Encoding để Cloudflare chỉ lưu một bản gzip dùng chung cho mọi client bất kể khả năng giải nén.",
              "Keep compression() in Express AND dynamic brotli q=11 in nginx so the second compression pass shrinks JSON payloads further; lower Node.js keepAliveTimeout to 1,000 ms to avoid TIME_WAIT ephemeral ports; and skip upstream keep-alive on local Docker bridge networks because local TCP handshakes consume zero CPU.|||Giữ cả compression() trong Express LẪN brotli q=11 động ở nginx để lượt nén thứ hai thu nhỏ JSON thêm nữa; hạ Node.js keepAliveTimeout xuống 1.000 ms để tránh cổng tạm TIME_WAIT; và bỏ keep-alive upstream trong mạng Docker nội bộ vì bắt tay TCP cục bộ không tốn CPU."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 10.4 Demos 1–2, Sections 2–3): (1) nginx proxy_pass defaults to HTTP/1.0 with Connection: close — writing 'upstream { keepalive 32; }' alone does NOTHING unless paired with proxy_http_version 1.1; and proxy_set_header Connection \"\"; (Demo 1 proved proper keep-alive cut TCP handshakes 109.1x [1,200 -> 11], cut p95 2.88x, boosted RPS 2.66x, and cut CPU 2.67x, preventing ephemeral port / TIME_WAIT exhaustion); (2) Classic 502 race trap: Node.js defaults to keepAliveTimeout=5s while nginx defaults to 60s, so Node closes an idle socket at the exact millisecond nginx reuses it -> random 502 Bad Gateway! Fix by setting server.keepAliveTimeout = 65_000 and server.headersTimeout = 66_000 (strictly > nginx's 60s); (3) Dynamic brotli q=11 collapsed RPS 1,116.5x (7,269.3 -> 6.5 req/s, 142.82 ms SrvCPU/req) just to save 131 bytes over brotli q=4 (861 vs 730 B)! Use gzip 4–6 or brotli q=4 for dynamic API responses, and reserve q=11 ONLY for build-time pre-compressed static assets (gzip_static / brotli_static: 19,886.0 RPS at 0.03 ms SrvCPU/req); (4) Never be fooled by localhost raw JSON RPS (13,847.1 vs 7,269.3) — over 4G 10 Mbps, raw 57.5 KB takes ~44.8 ms vs ~2.1 ms for brotli q=4; (5) Never double-compress in both Express and nginx, never compress already-compressed images/video (57,487 -> 57,525 B = 100.07% + wasted CPU), and ALWAYS emit gzip_vary on (Vary: Accept-Encoding) so proxies/CDNs do not serve compressed bytes to non-supporting clients. C is the most tempting trap: falling for the localhost raw-JSON illusion (13,847.1 > 7,269.3 RPS) while ignoring the 44.8 ms vs 2.1 ms real 4G transfer time.|||B đúng (Bài 10.4 Demo 1–2, Mục 2–3): (1) Chỉ thị proxy_pass của nginx mặc định chạy HTTP/1.0 kèm Connection: close — chỉ ghi 'upstream { keepalive 32; }' sẽ VÔ TÁC DỤNG nếu thiếu proxy_http_version 1.1; và proxy_set_header Connection \"\"; (Demo 1 chứng minh keep-alive chuẩn giảm 109,1× bắt tay TCP [1.200 -> 11], hạ p95 2,88×, tăng RPS 2,66×, giảm CPU 2,67× và tránh cạn cổng tạm TIME_WAIT); (2) Bẫy đua 502 kinh điển: Node.js mặc định keepAliveTimeout=5s còn nginx giữ 60s, nên Node tự đóng socket đúng khoảnh khắc nginx gửi tiếp request -> lỗi 502 ngẫu nhiên! Sửa bằng server.keepAliveTimeout = 65_000 và server.headersTimeout = 66_000 (lớn hơn hẳn mốc 60s của nginx); (3) Nén động brotli q=11 đánh sập RPS 1.116,5× (7.269,3 -> 6,5 req/s, tốn 142,82 ms SrvCPU/req) chỉ để tiết kiệm 131 byte so với brotli q=4 (861 vs 730 B)! Hãy dùng gzip 4–6 hoặc brotli q=4 cho JSON động, còn q=11 CHỈ dùng khi nén sẵn lúc build cho tệp tĩnh (gzip_static / brotli_static đạt 19.886,0 RPS, 0,03 ms SrvCPU/req); (4) Đừng mắc ảo giác localhost thấy JSON thô 13.847,1 > 7.269,3 RPS — trên mạng 4G 10 Mbps, 57,5 KB tốn ~44,8 ms trong khi brotli q=4 chỉ tốn ~2,1 ms; (5) Không nén kép ở cả Express lẫn nginx, không nén ảnh/video vốn đã nén (57.487 -> 57.525 B = 100,07% + phí CPU), và LUÔN bật gzip_vary on (Vary: Accept-Encoding) để CDN/proxy không trả nhầm bản nén cho client không giải nén được. C là bẫy hấp dẫn nhất: mắc ảo giác số RPS JSON thô trên localhost (13.847,1 > 7.269,3) mà quên thời gian truyền 4G thật (44,8 ms vs 2,1 ms)."
          },
          {
            "question": "(Numbers from Lesson 10.4 Demos 3–4 on macOS arm64, Node v26.8.1, single run; plus cuongthai.com Cloudflare ~100–125 s 524 rule.)\nYou test HTTP/2 multiplexing and a 3-hop timeout chain (Edge -> Proxy -> App) on LabFlow:\n- Demo 3 (1 dashboard page loading 24 parallel assets x 25 ms simulated RTT):\n  BEFORE (HTTP/1.1, cap=6 browser sockets): 6 TCP conns, Total Load=117.8 ms, ~4 waves.\n  AFTER (HTTP/2 multiplexed): 1 TCP conn, Total Load=38.9 ms (3.03x faster!), 1 wave.\n- Demo 4 (16 concurrent slow 650 ms requests; timeouts scaled ~250x down from prod):\n  BEFORE (Inverted: Edge 350 ms < Proxy 900 ms, no App AbortController): HTTP_524 x 16, ClientWait=362 ms, AppStarted=16, Cancelled=0, ZombieDone=16.\n  AFTER (Nested: Edge 600 ms > Proxy 450 ms > App 250 ms + AbortController): HTTP_504 x 16, ClientWait=259 ms, AppStarted=16, Cancelled=16, ZombieDone=0.\nOn cuongthai.com (Cloudflare -> nginx -> Express/PostgreSQL), a slow AI report endpoint keeps hitting Cloudflare Error 524 after ~100–125 seconds while PostgreSQL/Express still finish every cancelled report in the background. A teammate proposes: (1) raising nginx proxy_read_timeout to 300s to eliminate Cloudflare 524; (2) skipping AbortController/statement_timeout so reports finish; and (3) forcing HTTP/2 on the internal nginx -> backend container hop while leaving browsers on HTTP/1.1, and keeping default proxy_buffering on for SSE AI streams.\nWhich architecture decision is completely accurate?|||(Số đo từ Bài 10.4 Demo 3–4 trên macOS arm64, Node v26.8.1, một lần chạy; cùng quy tắc lỗi 524 ~100–125s của Cloudflare trên cuongthai.com.)\nBạn đo ghép kênh HTTP/2 và chuỗi timeout 3 chặng (Edge -> Proxy -> App) trên LabFlow:\n- Demo 3 (1 trang dashboard tải 24 tài nguyên song song × 25 ms RTT giả lập):\n  BEFORE (HTTP/1.1, trần 6 socket trình duyệt): 6 kết nối TCP, tổng thời gian=117,8 ms, ~4 đợt.\n  AFTER (ghép kênh HTTP/2): 1 kết nối TCP, tổng thời gian=38,9 ms (nhanh 3,03×!), 1 đợt.\n- Demo 4 (16 request chậm 650 ms đồng thời; timeout thu nhỏ ~250× từ production):\n  BEFORE (Đảo ngược: Edge 350 ms < Proxy 900 ms, App không AbortController): HTTP_524 × 16, ClientWait=362 ms, AppStarted=16, Cancelled=0, ZombieDone=16.\n  AFTER (Xếp lồng: Edge 600 ms > Proxy 450 ms > App 250 ms + AbortController): HTTP_504 × 16, ClientWait=259 ms, AppStarted=16, Cancelled=16, ZombieDone=0.\nTrên cuongthai.com (Cloudflare -> nginx -> Express/PostgreSQL), một endpoint báo cáo AI chậm liên tục dính Cloudflare Error 524 sau ~100–125 giây trong khi PostgreSQL/Express vẫn chạy cố cho xong từng báo cáo đã bị cắt ở hậu trường. Đồng đội đề xuất: (1) nâng nginx proxy_read_timeout lên 300s để hết 524; (2) bỏ qua AbortController/statement_timeout để báo cáo chạy tiếp; và (3) ép HTTP/2 ở chặng nội bộ nginx -> container backend trong khi để trình duyệt dùng HTTP/1.1, đồng thời giữ nguyên proxy_buffering on cho luồng SSE AI.\nQuyết định kiến trúc nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Raising nginx proxy_read_timeout to 300s overrides Cloudflare's 125s Error 524 limit cleanly; letting zombie jobs complete in the background helps subsequent user retries hit warm cache faster; and HTTP/2 eliminates TCP-layer packet-loss Head-of-Line blocking completely without needing HTTP/3 or QUIC.|||Nâng nginx proxy_read_timeout lên 300s sẽ vượt qua ngưỡng lỗi 524 125s của Cloudflare gọn gàng; để việc zombie chạy xong ở hậu trường giúp lượt thử lại sau trúng cache nhanh hơn; và HTTP/2 triệt tiêu hoàn toàn nghẽn đầu hàng tầng TCP khi rớt gói mà không cần HTTP/3 hay QUIC.",
              "Keep HTTP/1.1 at the browser edge while forcing HTTP/2 on the internal nginx -> backend hop so multiplexed traffic stays pinned to one container; leave proxy_buffering on for SSE AI routes so nginx batches chunks until the response finishes; and set proxy_read_timeout strictly higher than Edge timeout.|||Giữ HTTP/1.1 ở biên trình duyệt và ép HTTP/2 ở chặng nội bộ nginx -> backend để lưu lượng ghép kênh ghim vào một container; giữ proxy_buffering on cho luồng SSE AI để nginx gom hết các mẩu tới khi xong; và đặt proxy_read_timeout lớn hơn hẳn timeout của tầng Edge.",
              "Inverted timeouts (Edge 350 < Proxy 900) are safe because Cloudflare 524 automatically propagates an AbortSignal into Node.js and PostgreSQL to stop zombie work; remove statement_timeout so 3-minute AI reports finish synchronously over one HTTP request; and disable HTTP/2 at the edge to avoid extra waves.|||Timeout đảo ngược (Edge 350 < Proxy 900) là an toàn vì Cloudflare 524 tự truyền AbortSignal vào Node.js và PostgreSQL để dừng việc zombie; bỏ statement_timeout để báo cáo AI 3 phút chạy đồng bộ trong một HTTP request; và tắt HTTP/2 ở biên để tránh chia nhiều đợt tải.",
              "Nest timeouts outer-to-inner (Cloudflare 125s > nginx 60s > App 25–30s + AbortController > DB 10–15s) for clean 504s with 0 524s and 0 zombies; nginx 300s cannot beat Cloudflare's 125s 524 — move long AI work to SSE (proxy_buffering off) or async jobs; use HTTP/2 (+ HTTP/3) at the edge (3.03x) and HTTP/1.1 pools internally.|||Xếp lồng timeout ngoài->trong (Cloudflare 125s > nginx 60s > App 25–30s + AbortController > DB 10–15s) để trả 504 sạch với 0 lỗi 524 và 0 zombie; nginx 300s không vượt trần 524 125s — chuyển việc AI sang SSE (proxy_buffering off) hoặc job nền; dùng HTTP/2 (+ HTTP/3) ở biên (3,03×) và pool HTTP/1.1 nội bộ."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 10.4 Demos 3–4, Sections 4–6 & cuongthai.com facts): (1) Timeout chains MUST nest strictly outer-to-inner (Edge 125s > nginx proxy_read_timeout 60s > App budget 25–30s with AbortController > PostgreSQL statement_timeout 10–15s): Demo 4 proved inverted timeouts (Edge 350 < Proxy 900, no App cap) caused 16 Cloudflare-style 524s AND 16 zombie jobs finishing useless work in the background (which snowballs when angry users hit Refresh!), whereas proper nesting returned clean 504s in 259 ms with 0 HTTP 524 and 0 zombies; (2) Raising nginx proxy_read_timeout to 300s CANNOT override Cloudflare's 125 s origin timeout (Error 524) — as cuongthai.com learned in production, long AI/report tasks must either stream via SSE (requiring proxy_buffering off; in nginx so chunks flush immediately instead of buffering until timeout!) or run asynchronously via a background job + polling/WebSocket; (3) HTTP/2 shines at the public edge (Browser <-> Cloudflare/nginx): Demo 3 loaded 24 assets 3.03x faster (117.8 -> 38.9 ms) over 1 TCP connection instead of HTTP/1.1's 6-socket cap (~4 waves), saving TLS handshakes too — though a single TCP stream still suffers TCP-level Head-of-Line blocking on lossy mobile links (which HTTP/3 over QUIC solves); meanwhile, on the low-RTT internal nginx -> container hop, HTTP/1.1 keepalive pools are usually preferred over HTTP/2 to avoid L4 connection pinning across backend replicas. A is the most tempting trap: believing that raising nginx proxy_read_timeout to 300s overrides Cloudflare's 524 ceiling and that HTTP/2 eliminates TCP-layer Head-of-Line blocking.|||D đúng (Bài 10.4 Demo 3–4, Mục 4–6 & sự thật cuongthai.com): (1) Chuỗi timeout PHẢI xếp lồng nghiêm ngặt từ ngoài vào trong (Edge 125s > nginx proxy_read_timeout 60s > ngân sách App 25–30s kèm AbortController > PostgreSQL statement_timeout 10–15s): Demo 4 chứng minh đặt ngược (Edge 350 < Proxy 900, không chặn App) gây 16 lỗi 524 VÀ 16 việc zombie chạy cố ở hậu trường (càng tệ khi khách bấm F5 tạo bão thử lại!), trong khi xếp lồng đúng trả 504 sạch trong 259 ms với 0 lỗi 524 và 0 zombie; (2) Nâng nginx proxy_read_timeout lên 300s KHÔNG THỂ vượt trần chờ origin 125 giây của Cloudflare (lỗi 524) — đúng bài học thật trên cuongthai.com, việc AI/báo cáo chạy lâu phải đi đường stream SSE (bắt buộc proxy_buffering off; trong nginx để đẩy mẩu chữ ngay thay vì bị gom đệm tới lúc cắt!) hoặc chạy nền qua hàng đợi; (3) HTTP/2 toả sáng ở biên công cộng (Trình duyệt <-> Cloudflare/nginx): Demo 3 tải 24 tài nguyên nhanh 3,03× (117,8 -> 38,9 ms) chỉ bằng 1 kết nối TCP thay vì trần 6 socket (~4 đợt) của HTTP/1.1, tiết kiệm luôn bắt tay TLS — dù 1 kết nối TCP vẫn còn nghẽn đầu hàng tầng TCP khi mạng di động rớt gói (HTTP/3 trên QUIC mới giải quyết triệt để); còn ở chặng nội bộ nginx -> container có RTT cực thấp, thường giữ pool HTTP/1.1 keepalive để tránh ghim kết nối (connection pinning) lệch tải giữa các container. A là bẫy hấp dẫn nhất: tin rằng nâng nginx proxy_read_timeout lên 300s sẽ hết Cloudflare 524 và tưởng HTTP/2 xoá sạch nghẽn đầu hàng ở tầng TCP."
          }
        ]
      },
    },
  ],
};
