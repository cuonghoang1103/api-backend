/**
 * kafka — Chapter 9 — Operating Kafka in production / Chương 9 — Vận hành Kafka trên production
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Operating Kafka in production|||Chương 9 — Vận hành Kafka trên production",
  description: "Giám sát, bảo mật, mở rộng và sự cố.",
  lessons: [
    {
      title: "9.1 — Monitoring: consumer lag, throughput, under-replicated partitions|||9.1 — Giám sát: consumer lag, thông lượng, partition thiếu bản sao",
      slug: "kafka-9-1-giam-sat",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách giám sát cụm Apache Kafka trên production bằng Prometheus và Grafana: theo dõi consumer lag (offset lag, time lag, consumer kẹt), under-replicated/offline partitions, thông lượng và độ bão hoà broker, thiết kế cảnh báo không báo giả và cây chẩn đoán sự cố 5 phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Operating Kafka in production</span>
<h2>Monitoring Kafka in production: consumer lag, throughput, and under-replicated partitions</h2>
<p class="lead">A Kafka cluster rarely fails loudly on the first crack. Your API producers can keep returning HTTP <code>201 Created</code> while one consumer group silently stalls for two hours, a broker disk quietly creeps toward 95%, or a single sick broker drops out of the ISR so your entire cluster runs on a spare tire. This lesson shows you <strong>what to measure</strong> across all four layers of Apache Kafka 4.x (KRaft), how to wire <strong>Prometheus + Grafana</strong> cleanly, why naive static lag alerts fail (and how Cloudflare solved "healthy but stuck" consumers), and how to run three real Node.js simulations — including a live local Prometheus <code>/metrics</code> exporter — so you can read broker and consumer dashboards with confidence.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Crossing Boundaries: Proxy, Database, Queue, Worker</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 — Four Metric Types</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 — An Alert Is a Promise to Wake Someone Up</a>, and <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 — Monitoring: Dashboard and Eight Alerts</a>: you already know how correlation IDs cross process boundaries, the difference between counters/gauges/histograms, how to design actionable alerts, and how to build a core infrastructure dashboard. <strong>We will not repeat general observability fundamentals here</strong> — instead, this lesson focuses exclusively on Kafka-specific telemetry: consumer lag shapes and time lag, under-replicated and offline partitions, KRaft controller health, broker throughput and thread saturation, and Kafka Prometheus/Grafana alerts.</p></div>

<h3>1. Why monitoring Kafka is different — the 4-layer map and Prometheus + Grafana architecture</h3>
<p><strong>Everyday analogy:</strong> Operating a production Kafka cluster without monitoring is like driving a heavy freight truck down a dark highway with the fuel gauge, engine temperature needle, and rear-view mirrors taped over. The engine may already be overheating or a rear tire may have blown out, yet the cab feels smooth until the truck suddenly skids off the road.</p>

<p>When you monitor a synchronous REST API, you mostly watch <strong>RED metrics</strong> (Rate, Errors, Duration) at one place. Apache Kafka breaks that single request into <strong>three decoupled stages</strong> — Producers → Broker Cluster (KRaft) → Independent Consumer Groups — so problems hide between layers:</p>
<ul>
  <li><strong>Producer looks green while consumers are drowning:</strong> Express or Spring Boot writes <code>labflow.bookings.events</code> in 4 ms and returns <code>201 Created</code>, while <code>labflow-notify</code> has been stuck on a poison pill or slow SMTP server for 40 minutes.</li>
  <li><strong>Everything looks green while redundancy is gone:</strong> With <code>replication.factor=3</code> and <code>min.insync.replicas=2</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>), losing one broker causes zero producer or consumer errors — yet the cluster is now one disk failure away from rejecting every write!</li>
  <li><strong>Throughput looks stable while broker disks fill up:</strong> Retention policies (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) or an unexpected burst from a noisy topic can push broker disk usage to 100%, taking log directories offline abruptly.</li>
</ul>

<p>To avoid blind spots, production teams organize Kafka metrics into <strong>four distinct layers</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Consumers &amp; Producers</span><span class="lz-v">Consumer lag (offset lag, time lag, stalled offset progress), rebalance rate, commit latency; producer error rate, request latency, and <code>buffer-available-bytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Topics &amp; Throughput</span><span class="lz-v"><code>BytesInPerSec</code>, <code>BytesOutPerSec</code> (including follower fetches!), <code>MessagesInPerSec</code>, partition skew, and per-topic disk size.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Brokers &amp; KRaft Quorum</span><span class="lz-v"><code>UnderReplicatedPartitions</code>, <code>UnderMinIsrPartitionCount</code>, <code>OfflinePartitionsCount</code>, <code>ActiveControllerCount</code>, ISR shrink/expand rate, <code>RequestHandlerAvgIdlePercent</code>, and KRaft raft metrics.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Host OS, Disk &amp; JVM</span><span class="lz-v">Disk space (%) and I/O wait, Linux Page Cache hit ratio (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), network NIC saturation, CPU, file descriptors, and JVM GC pause time.</span></div>
</div>

<p><strong>How Prometheus + Grafana collect Kafka metrics:</strong> Kafka brokers are JVM processes that expose hundreds of internal metrics via <strong>JMX (Java Management Extensions)</strong> MBeans, not HTTP. Therefore, a standard production stack uses two complementary exporters alongside client-side metrics:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Expose</span><span class="lz-t">JMX + Lag Exporter + Clients</span><span class="lz-d">Each broker runs the Prometheus <strong>JMX Exporter</strong> Java agent (e.g. <code>:9404/metrics</code>); a <strong>Kafka Lag Exporter / kafka_exporter</strong> queries offsets &amp; group lag (<code>:9308/metrics</code>); Spring Boot Actuator / Node.js <code>prom-client</code> expose app-level metrics.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Scrape</span><span class="lz-t">Prometheus TSDB</span><span class="lz-d">Prometheus pulls (scrapes) every <code>/metrics</code> endpoint on a fixed interval (typically 15s) and stores numeric time series with controlled labels.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Evaluate</span><span class="lz-t">Alertmanager Rules</span><span class="lz-d">PromQL rules run every evaluation cycle; sustained breaches (<code>for: 5m</code>) route P0/P1 pages to PagerDuty/Slack with a direct runbook link.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Visualize</span><span class="lz-t">Grafana Dashboards</span><span class="lz-d">Engineers open one top-level cluster overview and drill down in three clicks (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Observability 10.3</a>) into a specific broker, topic, or consumer group.</span></div>
</div>

<p><em>Note on Kafka 4.x:</em> Modern Kafka (from 3.7+ and 4.x) also introduced client telemetry push (KIP-714) so brokers can collect client metrics centrally through a telemetry plugin, and removed ZooKeeper completely in 4.0 — so any old Grafana dashboard asking for <code>ZooKeeperDisconnectsPerSec</code> is obsolete and must be replaced with KRaft quorum metrics (<code>kafka.server:type=raft-metrics</code>).</p>

<h3>2. Consumer Lag: offset lag vs time lag, 4 graph shapes, and "healthy but stuck" consumers</h3>
<p><strong>Everyday analogy:</strong> Think of <strong>Consumer Lag</strong> as a <strong>stack of unprocessed lab booking forms sitting on a clerk's desk</strong>. Seeing 500 forms on the desk does not tell you whether there is an emergency! If the clerk processes 500 forms per minute, the stack clears in 60 seconds (fine). If the clerk processes 10 forms per minute, students wait 50 minutes (problem). And if the stack has sat at 500 forms without moving for 20 minutes, the clerk has fainted at the desk (critical incident!).</p>

<p>From <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>, for any single partition <code>p</code> owned by a consumer group:</p>
<ul>
  <li><strong>Offset Lag (Độ trễ theo số bản ghi):</strong> <code>lag(p) = log_end_offset(p) - committed_offset(p)</code>. (On transactional topics with <code>read_committed</code>, internal transaction control markers can make raw offset lag read <code>1</code> even when caught up — keep that nuance in mind when setting alert thresholds above zero.)</li>
  <li><strong>Time Lag (Độ trễ theo thời gian — giây):</strong> How many seconds behind real time the consumer is (either measured as <code>now - timestamp_of_oldest_unprocessed_record</code> or estimated as <code>offset_lag / consume_rate_per_sec</code>).</li>
</ul>

<p>Why does <strong>Time Lag</strong> beat raw Offset Lag? Compare two LabFlow topics at the exact same offset lag of <code>5,000</code> records:</p>
<ul>
  <li><code>labflow.iot.telemetry</code> runs at 1,000 records/sec → <code>lag = 5,000</code> equals <strong>5 seconds</strong> of backlog (normal micro-burst).</li>
  <li><code>labflow.bookings.late-fee</code> runs at 2 records/sec → <code>lag = 5,000</code> equals <strong>2,500 seconds (~41 minutes)</strong> of delay — students receive overdue-equipment penalty emails nearly an hour late!</li>
</ul>

<p><strong>Four Consumer Lag shapes on Grafana (diagnose in 30 seconds):</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sawtooth (small rise, drop to 0)</div><div class="lz-nsub"><strong>Healthy.</strong> Normal artifact of <code>auto.commit.interval.ms</code> (default 5,000 ms) or batch commits between poll cycles. Never alert on this.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Temporary Spike &amp; Recovery</div><div class="lz-nsub"><strong>Expected burst.</strong> Semester lab registration opens; <code>produce_rate</code> briefly exceeds <code>consume_rate</code>, then falls back and lag drains cleanly to 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Runaway Linear Climb (never drops)</div><div class="lz-nsub"><strong>Under-provisioned or slow dependency.</strong> Sustained <code>produce_rate &gt; consume_rate</code>, or downstream PostgreSQL/HTTP calls slowed down, or consumers died leaving too few instances. Check consumer scaling (&le; partition count) and downstream latency.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stalled / Zombie Consumer (<code>committed_offset</code> frozen)</div><div class="lz-nsub"><strong>Deadlock, infinite retry, or poison pill.</strong> The process is still alive and holding TCP connections, yet <code>increase(committed_offset[10m]) == 0</code> while <code>lag &gt; 0</code> — often on just ONE hot or poisoned partition while all other partitions stay at <code>lag = 0</code>!</div></div></div>
</div>

<p><strong>Real production incident — Cloudflare (24/01/2023):</strong> In their official engineering post <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare described running Kafka consumers on Kubernetes where traditional liveness probes only verified that the process was alive and still connected to the broker. When a consumer silently wedged internally (stopped processing and committing), Kubernetes kept marking the pod <strong>Healthy</strong> while lag climbed endlessly! Cloudflare fixed this by building health checks around <strong>offset/lag progression</strong> (checking whether committed offsets actually advance when lag exists) so Kubernetes automatically restarts genuinely stuck consumers. (Compare this with <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> on badly designed liveness probes!)</p>

<div class="note-ct"><strong>Real connection to cuongthai.com:</strong> CT Work (the project-management tool inside cuongthai.com) uses the exact same principle for AI agents working on tasks: an agent holds a time-limited <strong>lease</strong> and must send periodic heartbeats showing progress; a sweeper runs every 60 seconds and marks expired leases as <code>Blocked</code> and notifies the owner — never trusting "the process exists" alone.</div>

<p><strong>Run Simulation 1</strong> (pure Node.js, deterministic run verified on macOS arm64, Node v26.8.1) to compare three alert rules across two scenarios on <code>labflow.bookings.events</code> (4 partitions <code>P0..P3</code>): Scenario A (valid traffic burst that self-recovers) vs Scenario B (Zombie Consumer frozen on <code>P3</code> while <code>P0..P2</code> remain at <code>lag=0</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</span>
<span class="tok-comment">// Track committed offset progress per partition (Cloudflare 24/01/2023 stalled-offset logic)</span>
for (let p = 0; p &lt; partitions; p++) {
  if (lags[p] &gt; 0 &amp;&amp; committed[p] === prevCommitted[p]) {
    stalledTicks[p] += 1;
  } else {
    stalledTicks[p] = 0;
  }
  prevCommitted[p] = committed[p];
  if (stalledTicks[p] &gt;= STALL_TICKS) stalledParts.push(&#96;P&#36;{p}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings.events (4 partition P0..P3) | STATIC_LAG_THRESHOLD=120 | TIME_LAG_SLO=5s | STALL_TICKS=4

--- Kịch bản A (Đột biến tải hợp lệ -&gt; Hình đỉnh tạm rồi tự hồi phục, consumer khoẻ) ---
  Nhịp 01 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 04 | lag=[15,15,15,15] | sum= 60 | avg= 15 | max=P0: 15 (~0.8s) | cảnhBáo=KHÔNG
  Nhịp 06 | lag=[45,45,45,45] | sum=180 | avg= 45 | max=P0: 45 (~2.3s) | cảnhBáo=STATIC_SUM
  Nhịp 09 | lag=[21,21,21,21] | sum= 84 | avg= 21 | max=P0: 21 (~1.1s) | cảnhBáo=KHÔNG
  Nhịp 12 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 16 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Tổng kết: maxSumLag=180 | maxPartitionLag=45 | nhịpBáoStatic=2 | nhịpBáoTimeLag=0 | nhịpBáoStalled=0 | phátHiệnKẹtTạiNhịp=không

--- Kịch bản B (Hot/Zombie Consumer trên P3: P0..P2 lag=0, riêng P3 đóng băng committedOffset từ nhịp 5) ---
  Nhịp 01 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 04 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 06 | lag=[0,0,0,36] | sum= 36 | avg=  9 | max=P3: 36 (~1.8s) | cảnhBáo=KHÔNG
  Nhịp 08 | lag=[0,0,0,72] | sum= 72 | avg= 18 | max=P3: 72 (~3.6s) | cảnhBáo=STALLED(P3)
  Nhịp 09 | lag=[0,0,0,90] | sum= 90 | avg= 23 | max=P3: 90 (~4.5s) | cảnhBáo=STALLED(P3)
  Nhịp 10 | lag=[0,0,0,108] | sum=108 | avg= 27 | max=P3:108 (~5.4s) | cảnhBáo=TIME_LAG(5.4s&gt;5s) + STALLED(P3)
  Nhịp 11 | lag=[0,0,0,126] | sum=126 | avg= 32 | max=P3:126 (~6.3s) | cảnhBáo=STATIC_SUM + TIME_LAG(6.3s&gt;5s) + STALLED(P3)
  Nhịp 12 | lag=[0,0,0,144] | sum=144 | avg= 36 | max=P3:144 (~7.2s) | cảnhBáo=STATIC_SUM + TIME_LAG(7.2s&gt;5s) + STALLED(P3)
  -&gt; [AUTO-RESTART] Phát hiện P3 kẹt 8 nhịp liên tiếp (TCP vẫn mở, committedOffset đóng băng) -&gt; khởi động lại consumer P3!
  Nhịp 16 | lag=[0,0,0,76] | sum= 76 | avg= 19 | max=P3: 76 (~3.8s) | cảnhBáo=KHÔNG
  Tổng kết: maxSumLag=144 | maxPartitionLag=144 | nhịpBáoStatic=3 | nhịpBáoTimeLag=5 | nhịpBáoStalled=5 | phátHiệnKẹtTạiNhịp=8</div>

<p>Read those numbers side by side:</p>
<ul>
  <li>In <strong>Scenario A</strong> (healthy burst), every partition peaked at just <code>~2.3s</code> time lag and drained to <code>0</code> by tick 12 — yet the naive static rule <code>sum(lag) &gt; 120</code> paged on-call <strong>2 times</strong> (false positives!). Both <code>TIME_LAG</code> and <code>STALLED</code> stayed completely silent (<code>0</code> false alerts).</li>
  <li>In <strong>Scenario B</strong> (zombie consumer stuck on <code>P3</code>), the <strong>average lag</strong> at tick 8 was a harmless-looking <code>18</code> and <code>sum=72</code> was still far below <code>120</code> — yet <code>STALLED(P3)</code> caught the freeze at <strong>tick 8</strong> (3 ticks before the static rule!), and <code>TIME_LAG</code> fired at tick 10 (<code>5.4s &gt; 5s</code>). Once the stuck consumer was auto-restarted at tick 12, <code>P3</code> started draining back down cleanly.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — alerting only on <code>sum(lag)</code> or <code>avg(lag)</code> with a static threshold.</strong> Averaging across partitions hides a single hot or poisoned partition (3 partitions at <code>0</code> plus 1 dead partition at <code>10,000</code> looks like an average of <code>2,500</code>). Conversely, summing with a static threshold triggers alert fatigue during normal high-throughput bursts while missing low-volume critical topics completely. Always evaluate lag <strong>per partition (<code>max by (consumergroup, topic)</code>)</strong>, combine <strong>trend/time lag</strong> with a <strong>stalled-offset check</strong> (<code>lag &gt; 0</code> AND <code>increase(committed_offset[10m]) == 0</code>), and derive thresholds from your business SLO (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Observability 9.2</a>).</p></div>

<h3>3. Under-Replicated Partitions (URP), Offline Partitions, Throughput &amp; Broker Saturation</h3>
<p><strong>Everyday analogy:</strong> Imagine three branch offices (<code>B1, B2, B3</code>) maintaining identical copies of the operations ledger (<code>RF=3</code>). Normally all three keep pace (<code>URP = 0</code>). When <code>B3</code> suffers a full disk or saturated I/O and falls out of the ISR, <code>URP</code> flips from <code>0</code> to <code>&gt; 0</code>. You are now driving on a <strong>spare tire</strong>: because <code>min.insync.replicas=2</code>, traffic still flows with zero user-facing errors — <em>until</em> a second broker hiccups, at which point writes fail immediately!</p>

<p>Here are the essential broker &amp; cluster JMX metrics (verify exact MBean names for your minor release in the official Monitoring section at <code>kafka.apache.org/documentation/</code>):</p>

<table>
  <thead>
    <tr>
      <th>Metric (JMX MBean / Concept)</th>
      <th>Healthy Value</th>
      <th>What It Means When Bad</th>
      <th>Alert Severity</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>OfflinePartitionsCount</code><br>(<code>kafka.controller:type=KafkaController</code>)</td>
      <td><strong>0</strong></td>
      <td>Partitions have <strong>no active leader</strong> — reads and writes are completely dead for those partitions.</td>
      <td><strong>P0 (Page immediately)</strong></td>
    </tr>
    <tr>
      <td><code>UnderMinIsrPartitionCount</code><br>(<code>kafka.server:type=ReplicaManager</code>)</td>
      <td><strong>0</strong></td>
      <td><code>|ISR| &lt; min.insync.replicas</code> — producers with <code>acks=all</code> are actively rejected (<code>NOT_ENOUGH_REPLICAS</code>).</td>
      <td><strong>P0 (Page immediately)</strong></td>
    </tr>
    <tr>
      <td><code>ActiveControllerCount</code><br>(<code>kafka.controller:type=KafkaController</code>)</td>
      <td><strong>1</strong> across cluster</td>
      <td><code>0</code> means KRaft quorum lost leadership (no failovers possible); <code>&gt; 1</code> means split-brain anomaly.</td>
      <td><strong>P0 (Page immediately)</strong></td>
    </tr>
    <tr>
      <td><code>UnderReplicatedPartitions</code> (URP)<br>(<code>kafka.server:type=ReplicaManager</code>)</td>
      <td><strong>0</strong> (brief blip during rolling restart)</td>
      <td><code>|ISR| &lt; replication.factor</code> — broker down, disk full, slow I/O, GC pause, or network bottleneck.</td>
      <td><strong>P1 (Page if &gt; 5m)</strong></td>
    </tr>
    <tr>
      <td><code>IsrShrinksPerSec</code> / <code>IsrExpandsPerSec</code></td>
      <td><strong>0</strong> steady state</td>
      <td>Continuous flapping even if URP returns to 0 signals unstable network, overloaded disk, or long JVM GC pauses.</td>
      <td><strong>P2 (Warn / Investigate)</strong></td>
    </tr>
    <tr>
      <td><code>RequestHandlerAvgIdlePercent</code> &amp; <code>NetworkProcessorAvgIdlePercent</code></td>
      <td>High (e.g. <strong>&gt; 0.30</strong>)</td>
      <td>Approaching <code>0.0</code> means broker I/O handler or network threads are saturated → request queue times explode.</td>
      <td><strong>P1 (Warn &lt; 0.30, Crit &lt; 0.15)</strong></td>
    </tr>
    <tr>
      <td><code>BytesInPerSec</code> &amp; <code>BytesOutPerSec</code> &amp; <code>MessagesInPerSec</code></td>
      <td>Within NIC / disk budget</td>
      <td>Remember amplification: with <code>RF=3</code> and <code>G</code> consumer groups, <code>BytesOut ≈ (RF - 1 + G) × BytesIn</code>!</td>
      <td><strong>Capacity / Anomaly alert</strong></td>
    </tr>
    <tr>
      <td><code>TotalTimeMs</code> (p99: <code>Produce</code>, <code>FetchConsumer</code>, <code>FetchFollower</code>)</td>
      <td>Low &amp; stable (ms)</td>
      <td>Split into <code>RequestQueueTimeMs</code> + <code>LocalTimeMs</code> (disk) + <code>RemoteTimeMs</code> (ISR wait) + <code>ResponseQueue/SendTimeMs</code> to isolate the exact bottleneck.</td>
      <td><strong>P2 / SLO burn</strong></td>
    </tr>
    <tr>
      <td>Broker Disk Usage (%) &amp; <code>LogDirectoryOffline</code></td>
      <td><strong>&lt; 70%</strong>, Offline = <strong>0</strong></td>
      <td>At 100% disk, Kafka cannot append new segments → broker crashes or marks log dir offline → cascading URP.</td>
      <td><strong>P2 &ge; 70%, P1 &ge; 85%</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Why <code>BytesOutPerSec</code> surprises beginners (Bandwidth Amplification):</strong> Suppose your producers write <code>10 MB/s</code> into a topic with <code>RF=3</code> and 2 active consumer groups (<code>analytics</code> and <code>notify</code>). Every 10 MB written to the Leader must be fetched by <strong>2 Followers</strong> (<code>20 MB/s</code>) PLUS <strong>2 Consumer Groups</strong> (<code>20 MB/s</code>) = <strong><code>40 MB/s</code> outbound</strong> (4× inbound!). When a consumer group resets to offset 0 to rebuild a Read Model (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>), cold reads miss Linux Page Cache (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), spike disk reads, starve follower fetch threads, and trigger <code>URP &gt; 0</code> across the whole cluster!</p>

<p><strong>5-minute triage flow when <code>UnderReplicatedPartitions &gt; 0</code> pages you at 3 AM:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Minute 1</span><span class="lz-t">Check Blast Radius</span><span class="lz-d">Are <code>OfflinePartitionsCount</code> or <code>UnderMinIsrPartitionCount</code> &gt; 0? Is <code>ActiveControllerCount == 1</code>? Is a planned rolling upgrade running?</span></div>
  <div class="lz-step"><span class="lz-k">Minute 2</span><span class="lz-t">Isolate One vs All Brokers</span><span class="lz-d">If URP sits on partitions belonging to <strong>one broker</strong> (e.g. <code>B3</code>), the fault is local (dead process, full disk, bad NIC). If spread across <strong>all brokers</strong>, look for cluster-wide traffic spike, network partition, or KRaft controller overload.</span></div>
  <div class="lz-step"><span class="lz-k">Minute 3</span><span class="lz-t">Inspect Disk &amp; Thread Idle</span><span class="lz-d">Check disk usage (<code>df -h</code>), disk I/O wait, JVM GC logs, and <code>RequestHandlerAvgIdlePercent</code> / <code>NetworkProcessorAvgIdlePercent</code> on the lagging broker.</span></div>
  <div class="lz-step"><span class="lz-k">Minute 4–5</span><span class="lz-t">Stop the Bleeding</span><span class="lz-d">Clear disk pressure (lower retention temporarily on noisy non-critical topics or expand volume), throttle aggressive replay consumers, or restart a wedged broker cleanly while keeping <code>ISR &ge; min.insync.replicas</code>.</span></div>
</div>

<p><strong>Run Simulation 2</strong> (pure Node.js, deterministic run verified on macOS arm64, Node v26.8.1) to watch a 3-broker cluster (<code>RF=3, min.insync.replicas=2, acks=all</code>) move from healthy → spare-tire <code>URP=6</code> (zero write errors!) → cascading <code>UnderMinIsr=6</code> (120 writes rejected!) → full recovery, and observe the <code>BytesOut</code> amplification factor:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</span>
const inBytes = recordsPerPartition * RECORD_BYTES;
<span class="tok-comment">// BytesOut = remaining in-sync followers fetching + active consumer groups reading</span>
const followerReads = Math.max(0, part.isr.size - 1) * inBytes;
const consumerReads = consumerGroups * inBytes;
this.totals.bytesIn += inBytes;
this.totals.bytesOut += followerReads + consumerReads;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình cụm: 3 broker (B1,B2,B3) | 6 partition | RF=3 | min.insync.replicas=2 | acks=all | B3_DISK_PCT=92%

Pha 1 — Hoạt động bình thường (cả 3 broker khoẻ, 2 consumer group đọc)
  Chỉ số cụm : ActiveController=1 | URP=0/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.84 | maxDisk=51% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : KHÔNG (cụm khoẻ)

Pha 2 — B3 tắc đĩa &amp; I/O bão hoà -&gt; rớt khỏi ISR (chạy bằng lốp dự phòng)
  Chỉ số cụm : ActiveController=1 | URP=6/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.12 | maxDisk=92% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : P1:URP=6 | P1:HandlerIdleLow=0.12 | P1:DiskCritical=92%

Pha 3 — Sự cố chồng: B2 sập khi B3 chưa về ISR -&gt; chỉ còn 1 bản sao B1
  Chỉ số cụm : ActiveController=1 | URP=6/6 | UnderMinIsr=6/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.12 | maxDisk=92% | Ghi lô này: OK=0 | TừChối(NOT_ENOUGH_REPLICAS)=120
  Cảnh báo   : P0:UnderMinIsr=6 | P1:URP=6 | P1:HandlerIdleLow=0.12 | P1:DiskCritical=92%

Pha 4 — Sau khi dọn đĩa B3 &amp; khởi động lại B2 -&gt; ISR hồi phục đủ 3/3
  Chỉ số cụm : ActiveController=1 | URP=0/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.83 | maxDisk=52% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : KHÔNG (cụm khoẻ)

--- Tổng kết tích luỹ 4 pha ---
  Tổng bản ghi ghi thành công=360 | Bị từ chối=120 | BytesIn=360 KiB | BytesOut=1320 KiB (gồm Follower Fetch + Consumer)</div>

<p>Look closely at Phase 2 vs Phase 3: in Phase 2, your application logs show <strong>zero errors</strong> (<code>OK=120, TừChối=0</code>), yet <code>P1:URP=6</code>, <code>P1:HandlerIdleLow=0.12</code>, and <code>P1:DiskCritical=92%</code> already screamed for help! If the team ignores Phase 2 alerts because "users aren't complaining yet", the moment <code>B2</code> drops in Phase 3, <code>UnderMinIsr=6/6</code> explodes and <strong>100% of new writes fail</strong> (<code>OK=0, TừChối=120</code>). Also note the outbound amplification: <code>360 KiB</code> written produced <strong><code>1,320 KiB</code></strong> outbound across followers and 2 consumer groups (~3.67×).</p>

<h3>4. Hands-on Demo 3: Live Prometheus <code>/metrics</code> exporter + real scrape &amp; alert evaluation</h3>
<p>Since Prometheus and Grafana are not installed in this authoring sandbox, Demo 3 spins up a <strong>real local HTTP server</strong> using <code>node:http</code> on <code>127.0.0.1:20045</code> that serves genuine <strong>Prometheus Text Exposition Format</strong> (<code># HELP</code>, <code># TYPE</code>, <code>gauge</code>, <code>counter</code>), scrapes itself twice across a simulated 15-second window via <code>fetch()</code>, computes <code>rate()</code> and <code>delta()</code>, fires three matching alerts, and shuts down cleanly in <code>finally</code> (measured on macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</span>
const server = http.createServer((req, res) =&gt; {
  if (req.url === '/metrics' &amp;&amp; req.method === 'GET') {
    state.scrapeCount += 1;
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(renderPrometheusMetrics());
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Exporter mô phỏng lắng nghe tại http://127.0.0.1:20045/metrics (SIMULATE_URP=2)

--- Mẫu scrape #1 (HTTP 200, chuẩn Prometheus Text Exposition) ---
  # HELP kafka_controller_kafkacontroller_activecontrollercount Number of active KRaft controllers in cluster
  kafka_controller_kafkacontroller_activecontrollercount{cluster="labflow-prod"} 1
  # HELP kafka_server_replicamanager_underreplicatedpartitions Number of under-replicated partitions
  kafka_server_replicamanager_underreplicatedpartitions{broker="broker-1"} 0
  # HELP kafka_server_replicamanager_underminisrpartitioncount Number of partitions below min.insync.replicas
  kafka_server_replicamanager_underminisrpartitioncount{broker="broker-1"} 0
  # HELP kafka_controller_kafkacontroller_offlinepartitionscount Number of offline partitions without an active leader
  kafka_controller_kafkacontroller_offlinepartitionscount{cluster="labflow-prod"} 0
  # HELP kafka_server_kafkarequesthandlerpool_requesthandleravgidlepercent Average fraction of time request handler threads are idle
  kafka_server_kafkarequesthandlerpool_requesthandleravgidlepercent{broker="broker-1"} 0.84
  # HELP kafka_server_brokertopicmetrics_bytesin_total Total bytes received by broker
  kafka_server_brokertopicmetrics_bytesin_total{topic="labflow.bookings.events"} 1048576
  # HELP kafka_consumergroup_current_offset Current committed offset of a consumer group partition
  # HELP kafka_consumergroup_lag Current offset lag (LEO - committed_offset) per partition
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="0"} 520
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="0"} 0
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="1"} 505
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="1"} 5
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="2"} 410
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="2"} 120

--- Đánh giá luật cảnh báo giữa scrape #1 và scrape #2 (giả lập cửa sổ 15s) ---
  rate(bytesin_total[15s]) = 4369.1 B/s | URP=2 | RequestHandlerAvgIdle=0.24
  Partition P0: delta(committed_offset)=+40 | lag hiện tại=0
  Partition P1: delta(committed_offset)=+45 | lag hiện tại=0
  Partition P2: delta(committed_offset)=+0 | lag hiện tại=175
  Tổng cảnh báo kích hoạt: 3
    -&gt; FIRING KafkaUnderReplicatedPartitions (URP=2 &gt; 0)
    -&gt; FIRING KafkaBrokerHandlerSaturated (idle=0.24 &lt; 0.30)
    -&gt; FIRING KafkaConsumerStalled (group=labflow-notify, partition=P2, lag=175, deltaOffset=0)</div>

<p>Notice how Prometheus turns raw plain-text counters and gauges into actionable signals: <code>bytesin_total</code> is a monotonically increasing <strong>counter</strong> so we take its <code>rate()</code> (<code>4369.1 B/s</code>), while <code>URP</code>, <code>idle</code>, and <code>lag</code> are <strong>gauges</strong> — and comparing <code>delta(committed_offset) == 0</code> against <code>lag &gt; 0</code> pinpoints the exact stuck partition <code>P2</code> (<code>lag=175, deltaOffset=0</code>) even while <code>P0</code> and <code>P1</code> are healthy!</p>

<h3>5. Production configuration: Prometheus, PromQL alerts, Kafka 4.x CLI, and Spring/Node client metrics</h3>
<p><em>(The configurations, CLI commands, and client code below are not executed here — they require the local Kafka 4.4.0 Docker stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus Prometheus/Grafana on your own machine; the exact alert &amp; exposition mechanics were just executed in Demos 1–3 above.)</em></p>

<h4>5.1. Prometheus scrape config &amp; production alert rules (<code>prometheus.yml</code> + <code>kafka-alerts.yml</code>)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — scrape Kafka JMX Exporter, kafka_exporter, and app services</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/kafka-alerts.yml

scrape_configs:
  - job_name: 'kafka-brokers-jmx'
    static_configs:
      - targets: ['kafka-1:9404', 'kafka-2:9404', 'kafka-3:9404']

  - job_name: 'kafka-lag-exporter'
    static_configs:
      - targets: ['kafka-exporter:9308']

  - job_name: 'labflow-spring-consumer'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets: ['labflow-booking-service:8080']</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kafka-alerts.yml — core production alert rules (adjust metric prefix to match your exporter config)</span>
groups:
  - name: kafka-cluster-and-lag
    rules:
      - alert: KafkaOfflinePartitions
        expr: sum(kafka_controller_kafkacontroller_offlinepartitionscount) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Kafka has offline partitions (no leader)"
          runbook_url: "https://wiki.internal/runbooks/kafka-offline-partitions"

      - alert: KafkaUnderMinIsrPartitions
        expr: sum(kafka_server_replicamanager_underminisrpartitioncount) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Partitions below min.insync.replicas — acks=all writes failing"

      - alert: KafkaActiveControllerAnomaly
        expr: sum(kafka_controller_kafkacontroller_activecontrollercount) != 1
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "KRaft ActiveControllerCount is not equal to 1"

      - alert: KafkaUnderReplicatedPartitions
        expr: sum(kafka_server_replicamanager_underreplicatedpartitions) &gt; 0
        for: 5m
        labels: { severity: warning }
        annotations:
          summary: "Cluster running on reduced redundancy (URP &gt; 0 for 5m)"

      - alert: KafkaConsumerStalled
        expr: |
          kafka_consumergroup_lag &gt; 0
          and increase(kafka_consumergroup_current_offset[10m]) == 0
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Consumer group {{ &#36;labels.consumergroup }} stalled on {{ &#36;labels.topic }}[p{{ &#36;labels.partition }}]"

      - alert: KafkaConsumerLagGrowing
        expr: |
          max by (consumergroup, topic) (kafka_consumergroup_lag) &gt; 1000
          and deriv(max by (consumergroup, topic) (kafka_consumergroup_lag)[15m:1m]) &gt; 0
        for: 10m
        labels: { severity: warning }
        annotations:
          summary: "Consumer lag climbing continuously for 10m on {{ &#36;labels.consumergroup }}"</code></pre>

<h4>5.2. Emergency CLI checks when Grafana is down (Apache Kafka 4.x)</h4>
<p>Never rely solely on dashboards — during an outage, Prometheus itself might be unreachable. Memorize these three CLI commands against your broker (run them on your own machine's Kafka 4.4.0 stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Inspect consumer group offsets &amp; per-partition LAG</span>
<span class="tok-comment"># Columns printed: GROUP, TOPIC, PARTITION, CURRENT-OFFSET, LOG-END-OFFSET, LAG, CONSUMER-ID, HOST, CLIENT-ID</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --describe --group labflow-notify

<span class="tok-comment"># 2. List only partitions missing replicas (URP) or missing leaders (Offline)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server localhost:9092 --describe --unavailable-partitions

<span class="tok-comment"># 3. Inspect KRaft controller quorum status (replaces old ZooKeeper checks in Kafka 4.x)</span>
kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status</code></pre>
<p>When you run <code>kafka-consumer-groups.sh --describe</code> on your machine, watch two details carefully: (1) compare <code>CURRENT-OFFSET</code> against <code>LOG-END-OFFSET</code> for every single partition (not just the sum) to spot hot-partition lag immediately, and (2) check whether <code>CONSUMER-ID</code> is empty (<code>-</code>), which tells you no active consumer is currently assigned to that partition.</p>

<h4>5.3. Client-side telemetry: Spring Boot (Micrometer) &amp; Node.js (KafkaJS hooks)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot application.yml — automatically exports spring-kafka client metrics to /actuator/prometheus</span>
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  metrics:
    tags:
      application: labflow-booking-service
<span class="tok-comment"># Key client metrics exposed automatically via Micrometer KafkaClientMetrics:</span>
<span class="tok-comment">#   kafka_consumer_fetch_manager_records_lag_max</span>
<span class="tok-comment">#   kafka_consumer_coordinator_commit_latency_avg</span>
<span class="tok-comment">#   kafka_producer_record_error_rate / kafka_producer_buffer_available_bytes</span></code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — instrument processing duration, errors, and lifecycle events</span>
<span class="tok-comment">// Note: verify KafkaJS maintenance activity on GitHub/npm or consider @confluentinc/kafka-javascript for new projects</span>
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  rebalanceCounter.inc({ group: 'labflow-notify' });
  logger.info('consumer joined group', { memberId: payload.memberId, assignment: payload.memberAssignment });
});

consumer.on(consumer.events.CRASH, ({ payload }) =&gt; {
  consumerCrashCounter.inc({ group: 'labflow-notify', restart: String(payload.restart) });
  logger.error('consumer crashed', { err: payload.error.message });
});

await consumer.run({
  eachMessage: async ({ topic, partition, message }) =&gt; {
    const start = performance.now();
    try {
      await handleBookingEvent(message);
      msgProcessedCounter.inc({ topic, status: 'ok' }); <span class="tok-comment">// NEVER put bookingId or userId as a label!</span>
    } catch (err) {
      msgProcessedCounter.inc({ topic, status: 'error' });
      throw err;
    } finally {
      msgDurationHistogram.observe({ topic }, (performance.now() - start) / 1000);
    }
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — high-cardinality Prometheus labels and ignoring broker disk alerts.</strong> Two classic mistakes take down monitoring or the cluster itself: (1) adding dynamic IDs like <code>bookingId</code>, <code>studentId</code>, or <code>messageKey</code> as Prometheus labels explodes time-series count and crashes Prometheus with OOM (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>) — even <code>(topic, partition, group)</code> must be budgeted carefully when you have hundreds of topics; (2) forgetting OS disk alerts on Kafka brokers. On <strong>18/08/2026</strong>, <code>cuongthai.com</code> hit <code>no space left on device</code> when the VPS disk dropped to 1.8 GB during a build, prompting a weekly cleanup cron job. On a Kafka broker, a 100% full disk immediately takes log directories offline and cascades into <code>URP &gt; 0</code> and <code>OfflinePartitions &gt; 0</code> — always alert at 70% (warning) and 85% (critical).</p></div>

<h3>6. "What if…", real operational lessons, and the attacker's angle</h3>
<p><strong>What if… scenarios you will face in real work:</strong></p>
<ul>
  <li><strong>What if consumer lag grows even though CPU on the consumer pods is only 15%?</strong> Do not blindly add CPU! Low consumer CPU + rising lag almost always means the consumer is <strong>I/O-blocked</strong> waiting on PostgreSQL locks, slow external HTTP calls, or hitting <code>max.poll.interval.ms</code> and repeatedly rebalancing (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>). Check your consumer processing histogram (<code>p99</code>) and rebalance counter first.</li>
  <li><strong>What if you add 6 more consumer instances to a 4-partition topic because lag is climbing?</strong> Nothing improves — 2 extra instances sit completely idle because Kafka assigns each partition to at most 1 consumer per group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>). Speed up per-message processing (batching DB writes, fixing slow queries) or plan a controlled partition increase (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>).</li>
  <li><strong>What if latency spikes suddenly on Grafana at 02:00 AM?</strong> Remember a real lesson from <code>cuongthai.com</code>: an LLM gateway error (<code>Upstream stream ended without a terminal response event</code>) was almost blamed on a "broken model" until investigation revealed another load test running concurrently! On Kafka, before blaming a broker bug, always overlay scheduled cron jobs, compaction bursts, backup/ETL replays, and rolling deployments on the same Grafana timeline.</li>
</ul>

<p><strong>Real scale reference — Cloudflare (19/07/2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare noted running Kafka in production since 2014 across <strong>14 separate clusters and roughly 330 nodes</strong> spanning multiple data centers. At that scale, manual checks are impossible — uniform per-cluster dashboards, strict topic ownership, and automated consumer health checks (their 24/01/2023 post) are mandatory survival tools.</p>

<div class="callout danger"><p><strong>Attacker's angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Unauthenticated <code>/metrics</code> Exposure &amp; JMX Scrape DoS:</strong> A developer exposes JMX Exporter (<code>:9404</code>) or <code>kafka_exporter</code> (<code>:9308</code>) directly on a public VPS interface without firewall rules. An attacker scrapes <code>/metrics</code> to enumerate every internal topic name (e.g. <code>payments.payouts</code>, <code>fraud.alerts</code>), consumer group name, and exact business traffic rhythms — and can even flood <code>/metrics</code> with parallel HTTP requests to hammer JMX MBean collection inside the broker JVM! <strong>Defense:</strong> bind exporters strictly to internal network interfaces (<code>127.0.0.1</code> or private VPC/Docker network), block exporter ports at the firewall, and protect Kafka itself with TLS/SASL/ACLs (covered next in <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Lag &amp; Disk Exhaustion via Payload Flooding / Poison Pills:</strong> A compromised client or abusive API user floods an unthrottled endpoint that produces oversized or malformed events into Kafka. Oversized records accelerate broker disk exhaustion, while malformed poison pills stall consumers that lack a Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>), pushing lag sky-high. <strong>Defense:</strong> enforce client quotas and <code>max.message.bytes</code> on brokers, route unparseable payloads to a DLT with an alert on DLT write rate, and configure early alerts on <code>BytesInPerSec</code> anomalies, <code>DiskUsage &ge; 70%</code>, and <code>KafkaConsumerStalled</code>.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — relying on a naive "TCP connected = healthy" Kubernetes liveness probe for Kafka consumers.</strong> As Cloudflare documented on 24/01/2023, a consumer can lose its processing thread to a deadlock or infinite retry loop while keeping its Kafka TCP socket and HTTP <code>/healthz</code> endpoint returning <code>200 OK</code>. Worse, if you couple liveness directly to external broker reachability, a brief broker restart causes Kubernetes to restart all healthy consumers simultaneously — creating a massive rebalance storm (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>). Instead, monitor <strong>committed offset progression</strong> against lag and keep probes decoupled from transient broker blips.</p></div>

<h3>How real companies do this</h3>
<ul>
  <li><strong>Dashboards as Code (Grafana Provisioning / GitOps):</strong> Teams never click-edit production Kafka dashboards by hand without version control. JSON dashboards and Prometheus alert rules live in Git, reviewed in PRs, and deploy identically across staging and production.</li>
  <li><strong>Every Topic and Consumer Group Has an Owner Label:</strong> Alerts route by ownership metadata (e.g., <code>team=labflow-bookings</code> vs <code>team=platform-infra</code>). Broker alerts (<code>URP</code>, <code>OfflinePartitions</code>, disk) page the Platform/SRE team; consumer lag alerts page the product squad that owns that consumer group.</li>
  <li><strong>Page vs Ticket Discipline:</strong> Only user-impacting or imminent-outage conditions wake someone at night (<code>OfflinePartitions &gt; 0</code>, <code>UnderMinIsr &gt; 0</code>, <code>ActiveController != 1</code>, critical-group <code>Stalled</code> or SLO-breaching lag). Capacity trends (disk at 70%, gradual throughput growth) create daytime tickets.</li>
  <li><strong>Runbook URL Embedded in Every Alert:</strong> Every Alertmanager rule carries a <code>runbook_url</code> linking straight to the exact 5-minute diagnostic commands (<code>kafka-consumer-groups.sh</code>, <code>kafka-topics.sh --under-replicated-partitions</code>, rollback/scale steps) so even a junior on-call engineer knows step 1 immediately.</li>
  <li><strong>Separate Monitoring Network &amp; Cardinality Guardrails:</strong> Exporters stay strictly inside the private network; teams avoid per-key labels and tune JMX Exporter regex whitelists so only needed MBeans are scraped instead of dumping thousands of unused JVM metrics.</li>
  <li><strong>Incident Practice &amp; Next Steps:</strong> Full incident response workflows, postmortems, and on-call drills will be covered systematically in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, while rolling broker upgrades and partition reassignment come up in <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a> and classic outage drills in <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "What is Consumer Lag in Kafka, and if you see lag = 5,000, is the system definitely broken?"</strong>
    <br><em>Sample answer:</em> Consumer lag is <code>log_end_offset - committed_offset</code> per partition — the backlog of unread/uncommitted records. <code>lag = 5,000</code> alone does <strong>not</strong> prove an outage: on a 1,000 msg/s topic that is only 5 seconds of normal burst, whereas on a 2 msg/s topic it is over 40 minutes of delay. You must look at <strong>time lag</strong>, the <strong>trend</strong> (is it draining or climbing?), and whether <code>committed_offset</code> is advancing.
    <br><em>Follow-up "why":</em> "Why shouldn't we just alert on average lag across all partitions of a topic?" → Because 3 partitions at 0 and 1 stuck partition at 12,000 averages to 3,000 and hides the broken partition.
    <br><em>Common mistake:</em> Saying "lag must always be 0" or "lag is the latency of the Kafka broker."</li>
  <li><strong>[Junior] "<code>UnderReplicatedPartitions</code> just jumped from 0 to 12 on a 3-broker cluster (<code>RF=3, min.insync.replicas=2</code>). Are producers failing right now? What do you check first?"</strong>
    <br><em>Sample answer:</em> If only 1 broker dropped out of ISR, <code>|ISR| = 2 &ge; min.insync.replicas (2)</code>, so producers with <code>acks=all</code> are still succeeding — we are "running on a spare tire." I immediately check <code>OfflinePartitionsCount</code>, <code>UnderMinIsrPartitionCount</code>, and <code>ActiveControllerCount</code>, verify whether a planned rolling restart is underway, and inspect the affected broker's disk space, I/O wait, JVM GC, and <code>RequestHandlerAvgIdlePercent</code>.
    <br><em>Follow-up "why":</em> "What happens if a second broker crashes before the first one rejoins ISR?" → <code>|ISR|</code> drops to 1 &lt; 2, <code>UnderMinIsrPartitionCount</code> jumps &gt; 0, and <code>acks=all</code> writes immediately fail with <code>NOT_ENOUGH_REPLICAS</code>.
    <br><em>Common mistake:</em> Confusing <code>URP &gt; 0</code> with <code>OfflinePartitions &gt; 0</code>, or recommending lowering <code>min.insync.replicas</code> to 1 permanently to silence the alert.</li>
  <li><strong>[Mid-level, 1–2 years] "Your consumer group has rising lag, yet consumer pods show 15% CPU and 20% RAM, and Kubernetes says all pods are Healthy. How do you debug it?"</strong>
    <br><em>Sample answer:</em> First run <code>kafka-consumer-groups.sh --describe</code> (or check per-partition lag in Grafana) to see whether lag is across all partitions or isolated to one hot/poisoned partition, and check if <code>CURRENT-OFFSET</code> is moving at all. Low CPU + stuck offset points to a blocked I/O dependency (DB lock, external HTTP timeout), a poison pill retrying endlessly, or a rebalance storm caused by exceeding <code>max.poll.interval.ms</code>. As Cloudflare documented (2023), naive TCP/HTTP liveness misses stuck consumers; check consumer processing latency histograms, error/DLT rates, and rebalance metrics.
    <br><em>Follow-up "why":</em> "If adding more consumer pods doesn't reduce lag, why?" → Either consumer count already equals partition count (extra pods sit idle), or the bottleneck is the shared downstream DB rather than consumer CPU.
    <br><em>Common mistake:</em> Immediately scaling pods to 20 on a 6-partition topic without checking partition count or downstream latency.</li>
  <li><strong>[Senior, 3+ years] "Design the minimum viable Prometheus + Grafana monitoring and alerting strategy for a multi-team production Kafka 4.x cluster."</strong>
    <br><em>Sample answer:</em> Split into 4 layers: (1) Broker/KRaft P0 pages on <code>OfflinePartitions &gt; 0</code>, <code>UnderMinIsr &gt; 0</code>, <code>ActiveController != 1</code>, plus P1 on sustained <code>URP &gt; 0 (5m)</code>, <code>Disk &ge; 85%</code>, and <code>RequestHandlerAvgIdle &lt; 0.2</code>; (2) Throughput &amp; p99 request latency breakdown (<code>Queue/Local/Remote</code>) accounting for <code>(RF - 1 + G)</code> outbound amplification; (3) Per-partition consumer alerting combining <strong>time lag / growth trend</strong> and <strong>stalled offset</strong> (<code>lag &gt; 0 and increase(offset[10m]) == 0</code>), routed by team owner label; (4) Strict label cardinality caps, private-only exporter networking, and runbooks linked in every alert.
    <br><em>Follow-up "why":</em> "How do you prevent a new consumer group doing a full replay from offset 0 from hurting production producers?" → Monitor Page Cache miss / disk read IOPS and <code>FetchFollower</code> latency, apply Kafka client fetch quotas, and schedule heavy replays off-peak.
    <br><em>Common mistake:</em> Listing 50 random JMX metrics without distinguishing page-worthy symptoms from diagnostic graphs, or mentioning ZooKeeper metrics on Kafka 4.x.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tune lag alert sensitivity in Demo 1:</strong> Run <code>STATIC_LAG_THRESHOLD=50 STALL_TICKS=2 node chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</code>. Compare the output against the default run: observe how lowering <code>STALL_TICKS</code> detects the frozen <code>P3</code> earlier (tick 6 instead of tick 8), while lowering <code>STATIC_LAG_THRESHOLD</code> floods Scenario A and B with noisy static alerts (<code>nhịpBáoStatic</code> jumps to 10 in Scenario B!).</li>
  <li><strong>Prove the <code>min.insync.replicas=3</code> availability trap in Demo 2:</strong> Run <code>MIN_ISR=3 B3_DISK_PCT=92 node chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</code>. Verify that as soon as <code>B3</code> hits 92% disk in Phase 2, <code>UnderMinIsr</code> immediately jumps to <code>6/6</code> and <strong>120 writes fail in Phase 2 alone</strong> (240 total rejected instead of 120) — proving why <code>RF=3, min.insync.replicas=2</code> is the standard.</li>
  <li><strong>Test healthy vs degraded Prometheus scrape in Demo 3:</strong> Run <code>SIMULATE_URP=0 node chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</code>. Confirm that <code>KafkaUnderReplicatedPartitions</code> and <code>KafkaBrokerHandlerSaturated</code> clear, leaving <strong>only 1 firing alert</strong>: <code>KafkaConsumerStalled</code> on <code>P2</code> (proving broker health and consumer health are independent signals!).</li>
  <li><strong>Prep for Lab 9 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lesson 9.5</a>) — LabFlow Monitoring Spec:</strong> On paper or in a markdown note, list 6 metrics (2 broker/KRaft, 2 throughput/disk, 2 consumer lag) and 4 alert rules (2 P0 pages, 2 P1 warnings — each with metric, threshold/condition, <code>for</code> duration, owner team, and first CLI command to run) for your <strong>LabFlow</strong> system (<code>labflow.bookings.events</code> + <code>labflow.iot.telemetry</code>).</li>
</ol>
<p><strong>Done when:</strong> All three modified simulation commands run cleanly on your machine showing the exact counter shifts above (<code>phátHiệnKẹtTạiNhịp=6</code>, <code>Bị từ chối=240</code>, and <code>Tổng cảnh báo kích hoạt: 1</code>), and your LabFlow spec separates broker alerts from per-partition stalled-consumer alerts without using static <code>sum(lag)</code> alone.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer Lag (Offset vs Time Lag)</span><span class="v">The gap <code>LEO - committed_offset</code> per partition, and the estimated seconds behind real time needed to catch up.</span></div>
  <div class="kv"><span class="k">Stalled / Zombie Consumer</span><span class="v">A consumer whose process and TCP socket stay alive while <code>committed_offset</code> stops advancing even though <code>lag &gt; 0</code>.</span></div>
  <div class="kv"><span class="k">Under-Replicated Partitions (URP)</span><span class="v">Number of partitions where <code>|ISR| &lt; replication.factor</code> — the cluster is running with reduced redundancy.</span></div>
  <div class="kv"><span class="k">UnderMinIsrPartitionCount</span><span class="v">Number of partitions where <code>|ISR| &lt; min.insync.replicas</code> — producers using <code>acks=all</code> are actively rejected.</span></div>
  <div class="kv"><span class="k">OfflinePartitionsCount</span><span class="v">Number of partitions with zero active leaders — completely unavailable for reads and writes (always P0).</span></div>
  <div class="kv"><span class="k">ActiveControllerCount</span><span class="v">Number of active KRaft controllers in the cluster — must always equal exactly <code>1</code> across the cluster.</span></div>
  <div class="kv"><span class="k">RequestHandlerAvgIdlePercent</span><span class="v">Fraction of time broker I/O request-handling threads are idle (0.0 to 1.0); dropping below 0.30 signals broker saturation.</span></div>
  <div class="kv"><span class="k">JMX Exporter &amp; Lag Exporter</span><span class="v">Bridge agents translating Kafka broker JMX MBeans and consumer group offsets into HTTP <code>/metrics</code> for Prometheus.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Monitor Kafka across <strong>four layers</strong> (Host/Disk/JVM, Broker/KRaft, Topic/Throughput, Client/Consumer Lag) because producer success hides both consumer stalls and lost replica redundancy.</li>
  <li>Never rely on a static <code>sum(lag)</code> or <code>avg(lag)</code> alert — track <strong>per-partition max lag</strong>, <strong>time lag / growth trend</strong>, and <strong>stalled offset progression</strong> (<code>lag &gt; 0</code> while <code>committed_offset</code> stops moving, Cloudflare's 2023 lesson).</li>
  <li>Treat <code>OfflinePartitionsCount &gt; 0</code>, <code>UnderMinIsrPartitionCount &gt; 0</code>, and <code>ActiveControllerCount != 1</code> as immediate P0 pages; treat sustained <code>UnderReplicatedPartitions &gt; 0</code> and <code>Disk &ge; 85%</code> as urgent P1 warnings before a second failure causes an outage.</li>
  <li>Remember outbound bandwidth amplification (<code>BytesOut ≈ (RF - 1 + consumerGroups) × BytesIn</code>) and watch <code>RequestHandlerAvgIdlePercent</code> plus p99 latency breakdowns to locate bottlenecks quickly.</li>
  <li>Keep Prometheus exporter ports strictly on private networks, cap label cardinality (never put entity IDs in labels), and keep emergency Kafka 4.x CLI commands (<code>kafka-consumer-groups.sh</code>, <code>kafka-topics.sh</code>, <code>kafka-metadata-quorum.sh</code>) ready when Grafana is unreachable.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Monitoring &amp; JMX MBeans</span><span class="lc-sub">Full reference for broker, KRaft controller, producer, and consumer JMX metrics in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Intelligent, automatic restarts for unhealthy Kafka consumers</span><span class="lc-sub">Real production story of why naive liveness probes miss wedged consumers and how offset/lag checks fix it.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Lessons from operating 14 Kafka clusters (~330 nodes) in production since 2014.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference — Observability &amp; Micrometer</span><span class="lc-sub">Official guide to exporting Spring Kafka producer/consumer metrics and traces to Prometheus.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">How queue saturation, retries, and overload cascade across distributed services — and how monitoring catches them early.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Vận hành Kafka trên production</span>
<h2>Giám sát Kafka trên production: consumer lag, thông lượng và partition thiếu bản sao</h2>
<p class="lead">Một cụm Kafka rất ít khi sập ầm ĩ ngay ở vết nứt đầu tiên. API producer của bạn vẫn có thể trả HTTP <code>201 Created</code> đều đặn trong khi một consumer group đã kẹt cứng suốt hai tiếng, đĩa của một broker âm thầm bò lên 95%, hoặc một broker yếu vừa rớt khỏi ISR khiến cả cụm đang chạy bằng "lốp dự phòng". Bài này chỉ rõ <strong>cần đo những chỉ số nào</strong> ở cả 4 tầng của Apache Kafka 4.x (KRaft), cách nối <strong>Prometheus + Grafana</strong> cho chuẩn, vì sao cảnh báo lag tĩnh hay báo giả (và bài học thật của Cloudflare về consumer "kẹt mà vẫn khoẻ"), kèm 3 mô phỏng Node.js chạy thật — bao gồm một exporter phơi endpoint <code>/metrics</code> chuẩn Prometheus ngay trên máy bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Đi qua ranh giới: proxy, cơ sở dữ liệu, hàng đợi, worker</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 — Chỉ số là gì, và bốn loại của nó</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 — Một cảnh báo là lời hứa sẽ đánh thức ai đó</a> và <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 — Giám sát: bảng điều khiển và tám cảnh báo</a>: bạn đã biết cách mang mã tương quan đi qua các ranh giới tiến trình, phân biệt bốn loại chỉ số (counter/gauge/histogram/summary), nguyên tắc đặt cảnh báo không gây mệt mỏi và tư duy dựng bảng điều khiển hạ tầng. <strong>Bài này KHÔNG giảng lại nền tảng observability chung</strong> — mà đi thẳng vào phần đặc thù của Apache Kafka: hình dạng consumer lag và time lag, partition thiếu bản sao/offline, sức khoẻ KRaft controller, thông lượng &amp; độ bão hoà broker, cùng luật cảnh báo Prometheus/Grafana thực chiến.</p></div>

<h3>1. Vì sao giám sát Kafka khác hẳn REST API — bản đồ 4 tầng &amp; kiến trúc Prometheus + Grafana</h3>
<p><strong>Liên tưởng đời thường:</strong> Vận hành một cụm Kafka trên production mà không giám sát giống như lái chiếc xe tải chở hàng trăm tấn trên cao tốc ban đêm nhưng đồng hồ xăng, kim nhiệt độ máy và gương chiếu hậu đều bị dán kín. Động cơ đã quá nhiệt hoặc một bánh sau đã xì hơi, nhưng trong cabin vẫn êm ru cho tới đúng giây xe mất lái!</p>

<p>Khi giám sát một REST API đồng bộ, bạn chủ yếu nhìn bộ chỉ số <strong>RED</strong> (Rate — tốc độ, Errors — lỗi, Duration — độ trễ) ở một điểm. Apache Kafka tách đường đi đó thành <strong>ba mắt xích độc lập</strong> — Producer → Cụm Broker (KRaft) → Nhiều Consumer Group — nên sự cố rất hay trốn ở kẽ hở giữa các tầng:</p>
<ul>
  <li><strong>Producer xanh rì trong khi Consumer đang ngập cổ:</strong> Dịch vụ Express hoặc Spring Boot ghi <code>labflow.bookings.events</code> mất 4 ms rồi trả <code>201 Created</code> cho sinh viên, trong khi nhóm <code>labflow-notify</code> đã treo cứng 40 phút vì một bản ghi lỗi (poison pill) hoặc máy chủ email chậm.</li>
  <li><strong>Ứng dụng không thấy lỗi nào trong khi lớp dự phòng đã mất:</strong> Với <code>replication.factor=3</code> và <code>min.insync.replicas=2</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>), mất một broker KHÔNG làm producer hay consumer lỗi một dòng nào — nhưng cả cụm giờ chỉ cách thảm hoạ từ chối ghi đúng một sự cố đĩa nữa!</li>
  <li><strong>Thông lượng bình thường nhưng đĩa broker sắp chạm 100%:</strong> Cấu hình lưu giữ (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) hoặc một topic bất ngờ tăng tải có thể ăn hết đĩa broker, khiến thư mục log rơi sang trạng thái offline đột ngột.</li>
</ul>

<p>Để không bỏ sót điểm mù, đội ngũ vận hành chia chỉ số Kafka thành <strong>4 tầng rõ ràng</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Consumer &amp; Producer</span><span class="lz-v">Consumer lag (độ trễ tiêu thụ theo offset, theo thời gian, tiến triển offset), tần suất rebalance, độ trễ commit; tỉ lệ lỗi producer, độ trễ gửi và <code>buffer-available-bytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Topic &amp; Thông lượng</span><span class="lz-v"><code>BytesInPerSec</code> (byte ghi vào/giây), <code>BytesOutPerSec</code> (byte đọc ra/giây, gồm cả follower!), <code>MessagesInPerSec</code>, độ lệch partition nóng và dung lượng đĩa theo topic.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Broker &amp; KRaft Quorum</span><span class="lz-v"><code>UnderReplicatedPartitions</code> (partition thiếu bản sao), <code>UnderMinIsrPartitionCount</code>, <code>OfflinePartitionsCount</code>, <code>ActiveControllerCount</code>, tốc độ co/giãn ISR, <code>RequestHandlerAvgIdlePercent</code> và chỉ số KRaft raft.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Hệ điều hành, Đĩa &amp; JVM</span><span class="lz-v">Dung lượng đĩa (%) và độ chờ I/O, tỉ lệ trúng Linux Page Cache (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>), băng thông card mạng, CPU, giới hạn file descriptor và thời gian dừng JVM GC.</span></div>
</div>

<p><strong>Kiến trúc thu thập Prometheus + Grafana cho Kafka:</strong> Kafka broker chạy trên JVM nên mặc định nó phơi hàng trăm chỉ số nội bộ qua giao thức <strong>JMX (Java Management Extensions — giao diện quản trị chỉ số của JVM)</strong> chứ không có sẵn trang HTTP <code>/metrics</code>. Vì vậy trên thực tế ta ghép hai bộ chuyển đổi (exporter) cùng chỉ số phía ứng dụng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Phơi chỉ số</span><span class="lz-t">JMX + Lag Exporter + Client</span><span class="lz-d">Mỗi broker gắn <strong>JMX Exporter</strong> (Java agent, vd cổng <code>:9404/metrics</code>); một dịch vụ <strong>Kafka Lag Exporter / kafka_exporter</strong> định kỳ hỏi offset &amp; lag của mọi consumer group (<code>:9308/metrics</code>); ứng dụng Spring Boot Actuator / Node.js <code>prom-client</code> phơi chỉ số client.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Kéo mẫu</span><span class="lz-t">Prometheus TSDB</span><span class="lz-d">Prometheus định kỳ kéo (scrape) mọi địa chỉ <code>/metrics</code> mỗi 15 giây rồi lưu thành chuỗi thời gian kèm nhãn được kiểm soát chặt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Đánh giá</span><span class="lz-t">Alertmanager &amp; Luật PromQL</span><span class="lz-d">Bộ luật PromQL chạy liên tục; khi chỉ số vượt ngưỡng đủ lâu (<code>for: 5m</code>), Alertmanager bắn cảnh báo P0/P1 vào Slack/PagerDuty kèm đường dẫn runbook xử lý.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Quan sát</span><span class="lz-t">Bảng điều khiển Grafana</span><span class="lz-d">Kỹ sư mở bảng tổng quan cụm rồi đi sâu trong ba cú bấm (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Observability 10.3</a>) tới đúng broker, topic hay partition đang có vấn đề.</span></div>
</div>

<p><em>Lưu ý cho Kafka 4.x:</em> Từ Kafka 3.7+/4.x có thêm cơ chế đẩy chỉ số client về broker (KIP-714) qua plugin telemetry, và Kafka 4.0 đã bỏ hẳn ZooKeeper — nên mọi bảng Grafana cũ có biểu đồ <code>ZooKeeperDisconnectsPerSec</code> đều đã lỗi thời và cần thay bằng nhóm chỉ số KRaft quorum (<code>kafka.server:type=raft-metrics</code>).</p>

<h3>2. Consumer Lag: offset lag vs time lag, 4 hình dạng biểu đồ, và consumer "kẹt mà vẫn khoẻ"</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy coi <strong>Consumer lag (độ trễ tiêu thụ)</strong> là <strong>chồng hồ sơ đặt phòng chưa xử lý trên bàn nhân viên trực quầy</strong>. Nhìn thấy chồng 500 tờ trên bàn chưa đủ để kết luận là sự cố! Nếu nhân viên xử lý được 500 tờ/phút thì 60 giây nữa là hết sạch (bình thường). Nếu nhân viên chỉ xử lý được 10 tờ/phút thì sinh viên phải chờ 50 phút (quá chậm). Còn nếu chồng hồ sơ đứng im ở con số 500 suốt 20 phút không giảm tờ nào — nghĩa là nhân viên đã ngất ngay tại bàn (sự cố nghiêm trọng!).</p>

<p>Nhắc lại <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>, trên từng partition <code>p</code> của một consumer group ta phân biệt hai đại lượng:</p>
<ul>
  <li><strong>Offset Lag (độ trễ theo số bản ghi):</strong> <code>lag(p) = log_end_offset(p) - committed_offset(p)</code>. (Trên topic có transaction dùng <code>read_committed</code>, bản ghi đánh dấu điều khiển transaction đôi khi làm offset lag thô hiện <code>1</code> dù đã đọc hết tin thật — cần nhớ điểm này để không đặt cảnh báo <code>&gt; 0</code> máy móc.)</li>
  <li><strong>Time Lag (độ trễ theo thời gian — giây):</strong> Consumer đang đi sau thời gian thực bao nhiêu giây (đo bằng hiệu thời gian của bản ghi cũ nhất chưa đọc, hoặc ước lượng bằng <code>offset_lag / tốc_độ_đọc_mỗi_giây</code>).</li>
</ul>

<p>Vì sao <strong>Time Lag</strong> đáng tin hơn Offset Lag thuần? Hãy đặt hai topic của dự án <strong>LabFlow</strong> cạnh nhau ở cùng mức <code>lag = 5.000</code> bản ghi:</p>
<ul>
  <li>Topic cảm biến <code>labflow.iot.telemetry</code> chạy 1.000 bản ghi/giây → <code>lag = 5.000</code> chỉ là <strong>5 giây</strong> tồn đọng (hoàn toàn bình thường khi có đợt gửi dồn).</li>
  <li>Topic phí phạt <code>labflow.bookings.late-fee</code> chỉ chạy 2 bản ghi/giây → <code>lag = 5.000</code> tương đương <strong>2.500 giây (~41 phút)</strong> trễ — sinh viên nhận thông báo phạt trả thiết bị muộn trễ gần một tiếng!</li>
</ul>

<p><strong>4 hình dạng biểu đồ Consumer Lag trên Grafana (nhìn hình đoán bệnh trong 30 giây):</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hình răng cưa (tăng nhẹ rồi rơi về 0)</div><div class="lz-nsub"><strong>Khoẻ mạnh.</strong> Hiện tượng bình thường do nhịp <code>auto.commit.interval.ms</code> (mặc định 5.000 ms) hoặc commit theo lô giữa các vòng poll. Tuyệt đối không báo động hình này.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đỉnh tạm rồi tụt dốc về 0 (Spike &amp; Recovery)</div><div class="lz-nsub"><strong>Đợt tải đột biến hợp lệ.</strong> Giờ mở đăng ký phòng lab đầu học kỳ; tốc độ ghi tạm vượt tốc độ đọc rồi giảm xuống và consumer tự đuổi kịp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dốc đứng chạy thẳng lên trời (Runaway Climb)</div><div class="lz-nsub"><strong>Thiếu năng lực xử lý hoặc đích phía sau bị chậm.</strong> Tốc độ ghi vượt tốc độ đọc kéo dài, hoặc PostgreSQL/API đích bị chậm, hoặc vài pod consumer đã chết. Cần kiểm tra số consumer (&le; số partition) và độ trễ DB đích.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Consumer "xác sống" (<code>committed_offset</code> đóng băng)</div><div class="lz-nsub"><strong>Deadlock, vòng thử lại vô tận, hoặc poison pill.</strong> Tiến trình vẫn sống và giữ kết nối TCP, nhưng <code>increase(committed_offset[10m]) == 0</code> trong khi <code>lag &gt; 0</code> — rất hay chỉ xảy ra ở ĐÚNG MỘT partition nóng/lỗi trong khi các partition khác vẫn <code>lag = 0</code>!</div></div></div>
</div>

<p><strong>Sự cố thực tế có nguồn — Cloudflare (24/01/2023):</strong> Trong bài blog kỹ thuật chính thức <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare kể lại trải nghiệm chạy Kafka consumer trên Kubernetes: kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem tiến trình còn mở kết nối tới broker không. Khi một consumer bị kẹt nội bộ (ngừng xử lý và ngừng commit), Kubernetes vẫn báo pod <strong>"khoẻ mạnh"</strong> trong khi lag cứ phình ra mãi! Cloudflare khắc phục bằng cách kiểm tra sức khoẻ dựa trên <strong>tiến triển của committed offset / lag</strong> (offset đã commit có thật sự nhích lên khi còn lag không) để Kubernetes tự khởi động lại đúng consumer bị kẹt. (Đối chiếu thêm với <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> về bẫy liveness probe!)</p>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com:</strong> Công cụ quản lý dự án CT Work trong <code>cuongthai.com</code> áp dụng đúng tư duy này cho các agent AI nhận việc: mỗi agent nhận việc theo một <strong>lease</strong> (thuê việc có hạn) và phải gửi nhịp tim (heartbeat) chứng minh đang tiến triển; một bộ quét chạy mỗi 60 giây, thấy lease hết hạn là gắn cờ <code>Blocked</code> và báo người phụ trách — không bao giờ chỉ tin vào việc "tiến trình còn mở".</div>

<p><strong>Chạy thử Mô phỏng 1</strong> (thuần Node.js, chạy tất định — đo trên máy soạn macOS arm64, Node v26.8.1) để so sánh 3 bộ luật cảnh báo trên topic <code>labflow.bookings.events</code> (4 partition <code>P0..P3</code>) qua 2 kịch bản: Kịch bản A (đột biến hợp lệ tự hồi phục) vs Kịch bản B (consumer kẹt đóng băng <code>committedOffset</code> trên riêng <code>P3</code> trong khi <code>P0..P2</code> đều <code>lag=0</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</span>
<span class="tok-comment">// Theo dõi tiến triển committedOffset từng partition (tư duy kiểm offset Cloudflare 24/01/2023)</span>
for (let p = 0; p &lt; partitions; p++) {
  if (lags[p] &gt; 0 &amp;&amp; committed[p] === prevCommitted[p]) {
    stalledTicks[p] += 1;
  } else {
    stalledTicks[p] = 0;
  }
  prevCommitted[p] = committed[p];
  if (stalledTicks[p] &gt;= STALL_TICKS) stalledParts.push(&#96;P&#36;{p}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings.events (4 partition P0..P3) | STATIC_LAG_THRESHOLD=120 | TIME_LAG_SLO=5s | STALL_TICKS=4

--- Kịch bản A (Đột biến tải hợp lệ -&gt; Hình đỉnh tạm rồi tự hồi phục, consumer khoẻ) ---
  Nhịp 01 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 04 | lag=[15,15,15,15] | sum= 60 | avg= 15 | max=P0: 15 (~0.8s) | cảnhBáo=KHÔNG
  Nhịp 06 | lag=[45,45,45,45] | sum=180 | avg= 45 | max=P0: 45 (~2.3s) | cảnhBáo=STATIC_SUM
  Nhịp 09 | lag=[21,21,21,21] | sum= 84 | avg= 21 | max=P0: 21 (~1.1s) | cảnhBáo=KHÔNG
  Nhịp 12 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 16 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Tổng kết: maxSumLag=180 | maxPartitionLag=45 | nhịpBáoStatic=2 | nhịpBáoTimeLag=0 | nhịpBáoStalled=0 | phátHiệnKẹtTạiNhịp=không

--- Kịch bản B (Hot/Zombie Consumer trên P3: P0..P2 lag=0, riêng P3 đóng băng committedOffset từ nhịp 5) ---
  Nhịp 01 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 04 | lag=[0,0,0,0] | sum=  0 | avg=  0 | max=P0:  0 (~0s) | cảnhBáo=KHÔNG
  Nhịp 06 | lag=[0,0,0,36] | sum= 36 | avg=  9 | max=P3: 36 (~1.8s) | cảnhBáo=KHÔNG
  Nhịp 08 | lag=[0,0,0,72] | sum= 72 | avg= 18 | max=P3: 72 (~3.6s) | cảnhBáo=STALLED(P3)
  Nhịp 09 | lag=[0,0,0,90] | sum= 90 | avg= 23 | max=P3: 90 (~4.5s) | cảnhBáo=STALLED(P3)
  Nhịp 10 | lag=[0,0,0,108] | sum=108 | avg= 27 | max=P3:108 (~5.4s) | cảnhBáo=TIME_LAG(5.4s&gt;5s) + STALLED(P3)
  Nhịp 11 | lag=[0,0,0,126] | sum=126 | avg= 32 | max=P3:126 (~6.3s) | cảnhBáo=STATIC_SUM + TIME_LAG(6.3s&gt;5s) + STALLED(P3)
  Nhịp 12 | lag=[0,0,0,144] | sum=144 | avg= 36 | max=P3:144 (~7.2s) | cảnhBáo=STATIC_SUM + TIME_LAG(7.2s&gt;5s) + STALLED(P3)
  -&gt; [AUTO-RESTART] Phát hiện P3 kẹt 8 nhịp liên tiếp (TCP vẫn mở, committedOffset đóng băng) -&gt; khởi động lại consumer P3!
  Nhịp 16 | lag=[0,0,0,76] | sum= 76 | avg= 19 | max=P3: 76 (~3.8s) | cảnhBáo=KHÔNG
  Tổng kết: maxSumLag=144 | maxPartitionLag=144 | nhịpBáoStatic=3 | nhịpBáoTimeLag=5 | nhịpBáoStalled=5 | phátHiệnKẹtTạiNhịp=8</div>

<p>Đọc kỹ bảng số đếm vừa chạy ra:</p>
<ul>
  <li>Ở <strong>Kịch bản A</strong> (đợt tải đột biến bình thường), mỗi partition chỉ trễ tối đa <code>~2.3s</code> rồi tự rút sạch về <code>0</code> ở nhịp 12 — vậy mà luật tĩnh ngây thơ <code>sum(lag) &gt; 120</code> vẫn báo động giả <strong>2 lần</strong>! Trong khi đó cả <code>TIME_LAG</code> lẫn <code>STALLED</code> đều im lặng hoàn toàn (<code>0</code> lần báo giả).</li>
  <li>Ở <strong>Kịch bản B</strong> (consumer xác sống kẹt trên <code>P3</code>), tới nhịp 8 mức <strong>lag trung bình</strong> chỉ là <code>18</code> trông vô hại và <code>sum=72</code> còn cách ngưỡng tĩnh <code>120</code> rất xa — nhưng luật <code>STALLED(P3)</code> đã bắt trúng ngay tại <strong>nhịp 8</strong> (sớm hơn luật tĩnh 3 nhịp!), tiếp theo <code>TIME_LAG</code> nổ ở nhịp 10 (<code>5.4s &gt; 5s</code>). Sau khi tự khởi động lại consumer <code>P3</code> ở nhịp 12, lag lập tức bắt đầu rút xuống an toàn.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đặt cảnh báo theo <code>sum(lag)</code> hoặc <code>avg(lag)</code> với một con số tĩnh.</strong> Lấy trung bình trên mọi partition sẽ che giấu hoàn toàn một partition nóng hoặc bị kẹt poison pill (3 partition bằng <code>0</code> cộng 1 partition chết đứng ở <code>10.000</code> kéo trung bình xuống còn <code>2.500</code>). Ngược lại, lấy tổng với ngưỡng tĩnh lại làm nổ chuông báo giả mỗi khi có đợt tải hợp lệ trên topic lưu lượng cao mà bỏ sót topic ít tin. Luôn đo <strong>theo từng partition (<code>max by (consumergroup, topic)</code>)</strong>, kết hợp <strong>Time Lag / xu hướng tăng kéo dài</strong> với luật <strong>đóng băng offset</strong> (<code>lag &gt; 0</code> VÀ <code>increase(committed_offset[10m]) == 0</code>), và suy ra ngưỡng từ SLO nghiệp vụ (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Observability 9.2</a>).</p></div>

<h3>3. Partition thiếu bản sao (URP), Partition Offline, Thông lượng &amp; Độ bão hoà Broker</h3>
<p><strong>Liên tưởng đời thường:</strong> Tưởng tượng ba phòng làm việc (<code>B1, B2, B3</code>) cùng giữ ba bản chép y hệt của cuốn sổ giao ca (<code>RF=3</code>). Bình thường cả 3 phòng chép kịp từng dòng (<code>URP = 0</code>). Khi phòng <code>B3</code> đầy đĩa hoặc nghẽn I/O nên tụt khỏi ISR, chỉ số <code>URP</code> lập tức nhảy từ <code>0</code> lên <code>&gt; 0</code>. Lúc này cụm đang chạy bằng <strong>lốp dự phòng</strong>: nhờ <code>min.insync.replicas=2</code> nên người dùng vẫn không thấy lỗi nào — <em>nhưng</em> chỉ cần thêm một broker nữa trục trặc là toàn bộ lượt ghi bị từ chối ngay lập tức!</p>

<p>Dưới đây là bộ chỉ số sống còn ở tầng Broker &amp; Cụm KRaft (kiểm tên MBean chính xác cho bản nhỏ của bạn tại mục Monitoring ở <code>kafka.apache.org/documentation/</code>):</p>

<table>
  <thead>
    <tr>
      <th>Chỉ số (JMX MBean / Khái niệm)</th>
      <th>Giá trị khoẻ</th>
      <th>Ý nghĩa khi bất thường</th>
      <th>Mức cảnh báo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>OfflinePartitionsCount</code><br>(<code>kafka.controller:type=KafkaController</code>)</td>
      <td><strong>0</strong></td>
      <td>Partition <strong>không còn leader nào hoạt động</strong> — mất hoàn toàn khả năng đọc và ghi trên partition đó.</td>
      <td><strong>P0 (Đánh thức ngay)</strong></td>
    </tr>
    <tr>
      <td><code>UnderMinIsrPartitionCount</code><br>(<code>kafka.server:type=ReplicaManager</code>)</td>
      <td><strong>0</strong></td>
      <td><code>|ISR| &lt; min.insync.replicas</code> — producer dùng <code>acks=all</code> đang bị từ chối ghi (<code>NOT_ENOUGH_REPLICAS</code>).</td>
      <td><strong>P0 (Đánh thức ngay)</strong></td>
    </tr>
    <tr>
      <td><code>ActiveControllerCount</code><br>(<code>kafka.controller:type=KafkaController</code>)</td>
      <td><strong>Đúng 1</strong> toàn cụm</td>
      <td>Bằng <code>0</code> nghĩa là quorum KRaft mất lãnh đạo (không bầu leader mới được); <code>&gt; 1</code> là bất thường chia tách (split-brain).</td>
      <td><strong>P0 (Đánh thức ngay)</strong></td>
    </tr>
    <tr>
      <td><code>UnderReplicatedPartitions</code> (URP)<br>(<code>kafka.server:type=ReplicaManager</code>)</td>
      <td><strong>0</strong> (chỉ nhấp nháy ngắn khi rolling restart)</td>
      <td><code>|ISR| &lt; replication.factor</code> — một broker sập, đầy đĩa, nghẽn I/O, dừng GC lâu hoặc tắc mạng.</td>
      <td><strong>P1 (Báo nếu &gt; 5 phút)</strong></td>
    </tr>
    <tr>
      <td><code>IsrShrinksPerSec</code> / <code>IsrExpandsPerSec</code></td>
      <td><strong>0</strong> khi ổn định</td>
      <td>Co rồi giãn liên tục dù <code>URP</code> cuối cùng về 0 là dấu hiệu mạng chập chờn, đĩa quá tải hoặc JVM GC dừng dài.</td>
      <td><strong>P2 (Cảnh báo sớm)</strong></td>
    </tr>
    <tr>
      <td><code>RequestHandlerAvgIdlePercent</code> &amp; <code>NetworkProcessorAvgIdlePercent</code></td>
      <td>Cao (vd <strong>&gt; 0.30</strong>)</td>
      <td>Tụt sát <code>0.0</code> nghĩa là luồng xử lý I/O hoặc luồng mạng của broker đã bão hoà → hàng đợi yêu cầu phình to.</td>
      <td><strong>P1 (Cảnh báo &lt; 0.30, Nguy &lt; 0.15)</strong></td>
    </tr>
    <tr>
      <td><code>BytesInPerSec</code>, <code>BytesOutPerSec</code>, <code>MessagesInPerSec</code></td>
      <td>Trong ngưỡng NIC / đĩa</td>
      <td>Nhớ hệ số nhân lưu lượng ra: với <code>RF=3</code> và <code>G</code> consumer group, <code>BytesOut ≈ (RF - 1 + G) × BytesIn</code>!</td>
      <td><strong>Cảnh báo dung lượng / bất thường</strong></td>
    </tr>
    <tr>
      <td><code>TotalTimeMs</code> (p99 cho <code>Produce</code>, <code>FetchConsumer</code>, <code>FetchFollower</code>)</td>
      <td>Thấp &amp; ổn định (ms)</td>
      <td>Tách thành <code>RequestQueueTimeMs</code> + <code>LocalTimeMs</code> (đĩa) + <code>RemoteTimeMs</code> (chờ ISR) + <code>ResponseQueue/SendTimeMs</code> để chỉ mặt đúng cổ chai.</td>
      <td><strong>P2 / đốt ngân sách SLO</strong></td>
    </tr>
    <tr>
      <td>Dung lượng đĩa Broker (%) &amp; <code>LogDirectoryOffline</code></td>
      <td><strong>&lt; 70%</strong>, Offline = <strong>0</strong></td>
      <td>Chạm 100% đĩa, Kafka không ghi nối được segment → broker sập hoặc ngắt thư mục log → kéo theo URP dây chuyền.</td>
      <td><strong>P2 &ge; 70%, P1 &ge; 85%</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Vì sao <code>BytesOutPerSec</code> hay làm người mới bất ngờ (Khuếch đại băng thông ra):</strong> Giả sử producer ghi <code>10 MB/s</code> vào một topic có <code>RF=3</code> và 2 consumer group (<code>analytics</code> và <code>notify</code>). Mỗi 10 MB ghi vào Leader sẽ kéo theo <strong>2 Follower</strong> kéo về (<code>20 MB/s</code>) CỘNG <strong>2 Consumer Group</strong> đọc ra (<code>20 MB/s</code>) = <strong><code>40 MB/s</code> chiều ra</strong> (gấp 4 lần chiều vào!). Khi một consumer group đọc lại từ offset 0 để dựng lại Read Model (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>), dữ liệu cũ không còn trong Linux Page Cache (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>) nên phải đọc thẳng từ đĩa, gây bão hoà I/O, làm chậm luồng <code>FetchFollower</code> và kích nổ <code>URP &gt; 0</code> trên cả cụm!</p>

<p><strong>Cây chẩn đoán 5 phút khi báo động <code>UnderReplicatedPartitions &gt; 0</code> gọi bạn dậy lúc 3 giờ sáng:</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 1</span><span class="lz-t">Đo vùng ảnh hưởng</span><span class="lz-d">Xem ngay <code>OfflinePartitionsCount</code> và <code>UnderMinIsrPartitionCount</code> có &gt; 0 không? <code>ActiveControllerCount</code> có đúng bằng 1 không? Có ai đang nâng cấp cuốn chiếu theo lịch không?</span></div>
  <div class="lz-step"><span class="lz-k">Phút 2</span><span class="lz-t">Khoanh 1 broker hay cả cụm</span><span class="lz-d">Nếu URP chỉ rơi vào partition có bản sao trên <strong>một broker</strong> (vd <code>B3</code>), lỗi nằm cục bộ (chết tiến trình, đầy đĩa, hỏng card mạng). Nếu lan khắp <strong>mọi broker</strong>, nghi tăng tải đột biến, đứt mạng giữa các vùng, hoặc quá tải KRaft controller.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 3</span><span class="lz-t">Soi Đĩa &amp; Độ rảnh luồng</span><span class="lz-d">Kiểm tra dung lượng đĩa (<code>df -h</code>), disk I/O wait, log JVM GC và hai chỉ số <code>RequestHandlerAvgIdlePercent</code> / <code>NetworkProcessorAvgIdlePercent</code> trên broker bị tụt.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 4–5</span><span class="lz-t">Cầm máu trước, sửa sâu sau</span><span class="lz-d">Giải phóng đĩa (tạm giảm retention của topic log ít quan trọng hoặc gắn thêm dung lượng), hãm tốc consumer đang replay dữ liệu lạnh, hoặc khởi động lại broker kẹt một cách có kiểm soát trong khi giữ <code>ISR &ge; min.insync.replicas</code>.</span></div>
</div>

<p><strong>Chạy thử Mô phỏng 2</strong> (thuần Node.js, tất định — đo trên máy soạn macOS arm64, Node v26.8.1) để nhìn tận mắt cụm 3 broker (<code>RF=3, min.insync.replicas=2, acks=all</code>) đi qua 4 pha: khoẻ mạnh → chạy lốp dự phòng <code>URP=6</code> (0 lỗi ghi!) → sự cố chồng <code>UnderMinIsr=6</code> (từ chối sạch 120 bản ghi!) → hồi phục, kèm hệ số khuếch đại <code>BytesOut</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</span>
const inBytes = recordsPerPartition * RECORD_BYTES;
<span class="tok-comment">// BytesOut = lưu lượng follower còn lại trong ISR kéo về + số consumer group đọc ra</span>
const followerReads = Math.max(0, part.isr.size - 1) * inBytes;
const consumerReads = consumerGroups * inBytes;
this.totals.bytesIn += inBytes;
this.totals.bytesOut += followerReads + consumerReads;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình cụm: 3 broker (B1,B2,B3) | 6 partition | RF=3 | min.insync.replicas=2 | acks=all | B3_DISK_PCT=92%

Pha 1 — Hoạt động bình thường (cả 3 broker khoẻ, 2 consumer group đọc)
  Chỉ số cụm : ActiveController=1 | URP=0/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.84 | maxDisk=51% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : KHÔNG (cụm khoẻ)

Pha 2 — B3 tắc đĩa &amp; I/O bão hoà -&gt; rớt khỏi ISR (chạy bằng lốp dự phòng)
  Chỉ số cụm : ActiveController=1 | URP=6/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.12 | maxDisk=92% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : P1:URP=6 | P1:HandlerIdleLow=0.12 | P1:DiskCritical=92%

Pha 3 — Sự cố chồng: B2 sập khi B3 chưa về ISR -&gt; chỉ còn 1 bản sao B1
  Chỉ số cụm : ActiveController=1 | URP=6/6 | UnderMinIsr=6/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.12 | maxDisk=92% | Ghi lô này: OK=0 | TừChối(NOT_ENOUGH_REPLICAS)=120
  Cảnh báo   : P0:UnderMinIsr=6 | P1:URP=6 | P1:HandlerIdleLow=0.12 | P1:DiskCritical=92%

Pha 4 — Sau khi dọn đĩa B3 &amp; khởi động lại B2 -&gt; ISR hồi phục đủ 3/3
  Chỉ số cụm : ActiveController=1 | URP=0/6 | UnderMinIsr=0/6 | Offline=0/6
  Tài nguyên : minHandlerIdle=0.83 | maxDisk=52% | Ghi lô này: OK=120 | TừChối(NOT_ENOUGH_REPLICAS)=0
  Cảnh báo   : KHÔNG (cụm khoẻ)

--- Tổng kết tích luỹ 4 pha ---
  Tổng bản ghi ghi thành công=360 | Bị từ chối=120 | BytesIn=360 KiB | BytesOut=1320 KiB (gồm Follower Fetch + Consumer)</div>

<p>Hãy để ý sự tương phản giữa Pha 2 và Pha 3: ở Pha 2, log ứng dụng <strong>không có một dòng lỗi nào</strong> (<code>OK=120, TừChối=0</code>), nhưng bộ giám sát đã giương ba cờ đỏ <code>P1:URP=6</code>, <code>P1:HandlerIdleLow=0.12</code>, <code>P1:DiskCritical=92%</code>! Nếu cả đội phớt lờ cảnh báo Pha 2 vì "khách hàng chưa kêu", thì ngay khi <code>B2</code> gặp sự cố ở Pha 3, <code>UnderMinIsr=6/6</code> lập tức bùng nổ và <strong>100% lượt ghi mới bị từ chối</strong> (<code>OK=0, TừChối=120</code>). Đồng thời nhìn tổng lưu lượng: chỉ ghi vào <code>360 KiB</code> nhưng chiều ra lên tới <strong><code>1.320 KiB</code></strong> (~3,67 lần) do follower fetch cộng 2 consumer group!</p>

<h3>4. Demo 3 chạy thật: Dựng endpoint <code>/metrics</code> chuẩn Prometheus &amp; đánh giá luật cảnh báo</h3>
<p>Vì máy soạn không cài sẵn Prometheus và Grafana, Demo 3 tự bật một <strong>máy chủ HTTP cục bộ thật</strong> bằng <code>node:http</code> tại <code>127.0.0.1:20045</code> phơi đúng chuẩn <strong>Prometheus Text Exposition Format</strong> (<code># HELP</code>, <code># TYPE</code>, <code>gauge</code>, <code>counter</code>), tự dùng <code>fetch()</code> kéo 2 mẫu giả lập cách nhau 15 giây, tính <code>rate()</code> và <code>delta()</code>, kích hoạt đúng 3 cảnh báo rồi tự đóng sạch server trong <code>finally</code> (đo trên máy soạn macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</span>
const server = http.createServer((req, res) =&gt; {
  if (req.url === '/metrics' &amp;&amp; req.method === 'GET') {
    state.scrapeCount += 1;
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(renderPrometheusMetrics());
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Exporter mô phỏng lắng nghe tại http://127.0.0.1:20045/metrics (SIMULATE_URP=2)

--- Mẫu scrape #1 (HTTP 200, chuẩn Prometheus Text Exposition) ---
  # HELP kafka_controller_kafkacontroller_activecontrollercount Number of active KRaft controllers in cluster
  kafka_controller_kafkacontroller_activecontrollercount{cluster="labflow-prod"} 1
  # HELP kafka_server_replicamanager_underreplicatedpartitions Number of under-replicated partitions
  kafka_server_replicamanager_underreplicatedpartitions{broker="broker-1"} 0
  # HELP kafka_server_replicamanager_underminisrpartitioncount Number of partitions below min.insync.replicas
  kafka_server_replicamanager_underminisrpartitioncount{broker="broker-1"} 0
  # HELP kafka_controller_kafkacontroller_offlinepartitionscount Number of offline partitions without an active leader
  kafka_controller_kafkacontroller_offlinepartitionscount{cluster="labflow-prod"} 0
  # HELP kafka_server_kafkarequesthandlerpool_requesthandleravgidlepercent Average fraction of time request handler threads are idle
  kafka_server_kafkarequesthandlerpool_requesthandleravgidlepercent{broker="broker-1"} 0.84
  # HELP kafka_server_brokertopicmetrics_bytesin_total Total bytes received by broker
  kafka_server_brokertopicmetrics_bytesin_total{topic="labflow.bookings.events"} 1048576
  # HELP kafka_consumergroup_current_offset Current committed offset of a consumer group partition
  # HELP kafka_consumergroup_lag Current offset lag (LEO - committed_offset) per partition
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="0"} 520
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="0"} 0
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="1"} 505
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="1"} 5
  kafka_consumergroup_current_offset{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="2"} 410
  kafka_consumergroup_lag{consumergroup="labflow-notify",topic="labflow.bookings.events",partition="2"} 120

--- Đánh giá luật cảnh báo giữa scrape #1 và scrape #2 (giả lập cửa sổ 15s) ---
  rate(bytesin_total[15s]) = 4369.1 B/s | URP=2 | RequestHandlerAvgIdle=0.24
  Partition P0: delta(committed_offset)=+40 | lag hiện tại=0
  Partition P1: delta(committed_offset)=+45 | lag hiện tại=0
  Partition P2: delta(committed_offset)=+0 | lag hiện tại=175
  Tổng cảnh báo kích hoạt: 3
    -&gt; FIRING KafkaUnderReplicatedPartitions (URP=2 &gt; 0)
    -&gt; FIRING KafkaBrokerHandlerSaturated (idle=0.24 &lt; 0.30)
    -&gt; FIRING KafkaConsumerStalled (group=labflow-notify, partition=P2, lag=175, deltaOffset=0)</div>

<p>Nhìn cách Prometheus biến văn bản thuần thành tín hiệu trực ca: <code>bytesin_total</code> là <strong>counter</strong> (bộ đếm chỉ tăng) nên ta lấy <code>rate()</code> ra <code>4369.1 B/s</code>, còn <code>URP</code>, <code>idle</code> và <code>lag</code> là <strong>gauge</strong> (giá trị tức thời tăng/giảm được) — và phép so <code>delta(committed_offset) == 0</code> kết hợp <code>lag &gt; 0</code> chỉ đích danh đúng partition <code>P2</code> đang kẹt (<code>lag=175, deltaOffset=0</code>) ngay cả khi <code>P0</code> và <code>P1</code> vẫn chạy mượt!</p>

<h3>5. Cấu hình production thật: Prometheus, luật cảnh báo PromQL, CLI Kafka 4.x và mã client Spring/Node</h3>
<p><em>(Các tệp cấu hình, lệnh CLI và mã client dưới đây không chạy trong bài — cần cụm Docker Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng Prometheus/Grafana trên máy bạn; cơ chế kéo chỉ số và đánh giá cảnh báo tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<h4>5.1. Cấu hình scrape Prometheus &amp; bộ luật cảnh báo (<code>prometheus.yml</code> + <code>kafka-alerts.yml</code>)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — kéo chỉ số từ JMX Exporter của broker, kafka_exporter và ứng dụng</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/kafka-alerts.yml

scrape_configs:
  - job_name: 'kafka-brokers-jmx'
    static_configs:
      - targets: ['kafka-1:9404', 'kafka-2:9404', 'kafka-3:9404']

  - job_name: 'kafka-lag-exporter'
    static_configs:
      - targets: ['kafka-exporter:9308']

  - job_name: 'labflow-spring-consumer'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets: ['labflow-booking-service:8080']</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kafka-alerts.yml — bộ luật cảnh báo cốt lõi (chỉnh tiền tố tên chỉ số khớp tệp cấu hình exporter của bạn)</span>
groups:
  - name: kafka-cluster-and-lag
    rules:
      - alert: KafkaOfflinePartitions
        expr: sum(kafka_controller_kafkacontroller_offlinepartitionscount) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Kafka has offline partitions (no leader)"
          runbook_url: "https://wiki.internal/runbooks/kafka-offline-partitions"

      - alert: KafkaUnderMinIsrPartitions
        expr: sum(kafka_server_replicamanager_underminisrpartitioncount) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Partitions below min.insync.replicas — acks=all writes failing"

      - alert: KafkaActiveControllerAnomaly
        expr: sum(kafka_controller_kafkacontroller_activecontrollercount) != 1
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "KRaft ActiveControllerCount is not equal to 1"

      - alert: KafkaUnderReplicatedPartitions
        expr: sum(kafka_server_replicamanager_underreplicatedpartitions) &gt; 0
        for: 5m
        labels: { severity: warning }
        annotations:
          summary: "Cluster running on reduced redundancy (URP &gt; 0 for 5m)"

      - alert: KafkaConsumerStalled
        expr: |
          kafka_consumergroup_lag &gt; 0
          and increase(kafka_consumergroup_current_offset[10m]) == 0
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Consumer group {{ &#36;labels.consumergroup }} stalled on {{ &#36;labels.topic }}[p{{ &#36;labels.partition }}]"

      - alert: KafkaConsumerLagGrowing
        expr: |
          max by (consumergroup, topic) (kafka_consumergroup_lag) &gt; 1000
          and deriv(max by (consumergroup, topic) (kafka_consumergroup_lag)[15m:1m]) &gt; 0
        for: 10m
        labels: { severity: warning }
        annotations:
          summary: "Consumer lag climbing continuously for 10m on {{ &#36;labels.consumergroup }}"</code></pre>

<h4>5.2. Bộ 3 lệnh CLI cứu hộ khi Grafana sập (Apache Kafka 4.x)</h4>
<p>Đừng bao giờ phụ thuộc 100% vào Grafana — khi có sự cố, có thể chính Prometheus hoặc exporter cũng bị đơ. Hãy thuộc lòng 3 lệnh CLI kiểm tra trực tiếp broker (chạy trên cụm Kafka 4.4.0 ở máy bạn dựng từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Soi offset và LAG theo từng partition của một consumer group</span>
<span class="tok-comment"># Các cột in ra: GROUP, TOPIC, PARTITION, CURRENT-OFFSET, LOG-END-OFFSET, LAG, CONSUMER-ID, HOST, CLIENT-ID</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --describe --group labflow-notify

<span class="tok-comment"># 2. Lọc nhanh các partition đang thiếu bản sao (URP) hoặc mất leader (Offline)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server localhost:9092 --describe --unavailable-partitions

<span class="tok-comment"># 3. Kiểm tra sức khoẻ KRaft controller quorum (thay hoàn toàn lệnh ZooKeeper cũ ở Kafka 4.x)</span>
kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status</code></pre>
<p>Khi chạy <code>kafka-consumer-groups.sh --describe</code> trên máy bạn, luôn soi hai chi tiết: (1) so cột <code>CURRENT-OFFSET</code> với <code>LOG-END-OFFSET</code> ở <strong>từng partition riêng lẻ</strong> để phát hiện partition nóng/kẹt ngay, và (2) kiểm xem cột <code>CONSUMER-ID</code> có bị trống (<code>-</code>) hay không — trống nghĩa là không có consumer nào đang gánh partition đó.</p>

<h4>5.3. Chỉ số phía ứng dụng: Spring Boot (Micrometer) &amp; Node.js (KafkaJS)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot application.yml — tự động phơi chỉ số client spring-kafka ra /actuator/prometheus</span>
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  metrics:
    tags:
      application: labflow-booking-service
<span class="tok-comment"># Các chỉ số client quan trọng tự xuất qua Micrometer KafkaClientMetrics:</span>
<span class="tok-comment">#   kafka_consumer_fetch_manager_records_lag_max</span>
<span class="tok-comment">#   kafka_consumer_coordinator_commit_latency_avg</span>
<span class="tok-comment">#   kafka_producer_record_error_rate / kafka_producer_buffer_available_bytes</span></code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — đo thời gian xử lý, lỗi và sự kiện vòng đời consumer</span>
<span class="tok-comment">// Lưu ý: kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc @confluentinc/kafka-javascript cho dự án mới</span>
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  rebalanceCounter.inc({ group: 'labflow-notify' });
  logger.info('consumer joined group', { memberId: payload.memberId, assignment: payload.memberAssignment });
});

consumer.on(consumer.events.CRASH, ({ payload }) =&gt; {
  consumerCrashCounter.inc({ group: 'labflow-notify', restart: String(payload.restart) });
  logger.error('consumer crashed', { err: payload.error.message });
});

await consumer.run({
  eachMessage: async ({ topic, partition, message }) =&gt; {
    const start = performance.now();
    try {
      await handleBookingEvent(message);
      msgProcessedCounter.inc({ topic, status: 'ok' }); <span class="tok-comment">// TUYỆT ĐỐI không gắn bookingId hay userId làm nhãn!</span>
    } catch (err) {
      msgProcessedCounter.inc({ topic, status: 'error' });
      throw err;
    } finally {
      msgDurationHistogram.observe({ topic }, (performance.now() - start) / 1000);
    }
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn nhãn lực lượng cao (high-cardinality) vào Prometheus và bỏ quên cảnh báo đĩa broker.</strong> Hai lỗi kinh điển có thể đánh sập hệ thống giám sát hoặc chính cụm Kafka: (1) gắn các mã động như <code>bookingId</code>, <code>studentId</code>, hay <code>messageKey</code> làm nhãn Prometheus sẽ làm số chuỗi thời gian phình lên hàng triệu và đánh sập Prometheus vì hết RAM (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>) — ngay cả bộ nhãn <code>(topic, partition, group)</code> cũng phải tính ngân sách khi cụm có hàng trăm topic; (2) quên cảnh báo đĩa OS trên broker. Ngày <strong>18/08/2026</strong>, chính <code>cuongthai.com</code> từng gặp lỗi <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB trong lúc build, kéo theo phải thêm job cron dọn đĩa hằng tuần. Trên broker Kafka, đĩa đầy 100% lập tức làm thư mục log offline và bùng nổ <code>URP &gt; 0</code> rồi <code>OfflinePartitions &gt; 0</code> — luôn đặt cảnh báo đĩa ở 70% (nhắc trước) và 85% (khẩn cấp).</p></div>

<h3>6. "Nếu… thì sao", bài học thực chiến từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>
<p><strong>Các tình huống "Nếu… thì sao" hay gặp khi đi làm:</strong></p>
<ul>
  <li><strong>Nếu consumer lag tăng vọt nhưng CPU của các pod consumer chỉ mới 15% thì sao?</strong> Đừng vội tăng CPU! CPU thấp mà lag tăng gần như chắc chắn consumer đang bị <strong>chặn ở I/O</strong>: chờ khoá PostgreSQL, chờ API bên ngoài quá lâu, hoặc vượt <code>max.poll.interval.ms</code> nên rơi vào vòng rebalance liên tục (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>). Hãy soi biểu đồ phân vị <code>p99</code> thời gian xử lý mỗi bản ghi và bộ đếm rebalance trước.</li>
  <li><strong>Nếu thấy lag tăng nên bạn nhân thêm 6 pod consumer vào một topic chỉ có 4 partition thì sao?</strong> Không nhanh hơn một chút nào — 2 pod dư ra chỉ ngồi chơi vì mỗi partition giao cho tối đa 1 consumer trong cùng nhóm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>). Phải tối ưu tốc độ xử lý mỗi tin (gom lô ghi DB, sửa truy vấn chậm) hoặc lên kế hoạch tăng số partition có kiểm soát (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>).</li>
  <li><strong>Nếu 2 giờ sáng thấy độ trễ trên Grafana bất ngờ dựng đứng thì sao?</strong> Nhớ lại một bài học thật của <code>cuongthai.com</code>: lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho "model hỏng", hoá ra là do có một bài đo tải khác chạy chồng lên cùng lúc! Trên Kafka, trước khi đổ lỗi cho broker, luôn đặt lớp phủ (annotation) các job cron, đợt compaction, job ETL đọc lại từ offset 0 hoặc đợt deploy lên cùng trục thời gian Grafana.</li>
</ul>

<p><strong>Quy mô thực tế có nguồn — Cloudflare (19/07/2022):</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare chia sẻ họ vận hành Kafka trên production từ năm 2014 với <strong>14 cụm riêng và khoảng 330 node</strong> đặt tại nhiều trung tâm dữ liệu. Ở quy mô đó, không ai có thể ngồi gõ lệnh kiểm tay từng cụm — bảng giám sát chuẩn hoá, quy ước chủ sở hữu từng topic và cơ chế phát hiện consumer kẹt tự động (bài 24/01/2023) là điều kiện sống còn.</p>

<div class="callout danger"><p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Lộ cổng <code>/metrics</code> không xác thực &amp; DoS vào JMX:</strong> Một lập trình viên mở thẳng cổng JMX Exporter (<code>:9404</code>) hoặc <code>kafka_exporter</code> (<code>:9308</code>) ra IP công khai mà không chặn tường lửa. Kẻ xấu chỉ cần gọi <code>GET /metrics</code> là đọc trọn danh sách tên topic nội bộ (như <code>payments.payouts</code>, <code>fraud.alerts</code>), tên consumer group, nhịp tải kinh doanh theo giờ — thậm chí bắn hàng trăm request song song vào <code>/metrics</code> để ép JVM broker thu thập JMX liên tục gây quá tải! <strong>Cách phòng:</strong> chỉ lắng nghe exporter trên mạng nội bộ riêng (<code>127.0.0.1</code> hoặc mạng nội bộ VPC/Docker), chặn cổng exporter ở tường lửa, và bật mã hoá/xác thực/phân quyền TLS + SASL + ACL cho cụm Kafka (học ở bài kế tiếp <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Kịch bản giả định 2 — Làm cạn đĩa &amp; phình lag bằng bản ghi quá khổ / Poison Pill:</strong> Một client bị lộ khoá hoặc người dùng xấu bơm dồn dập bản ghi kích thước lớn hoặc dữ liệu cố tình sai định dạng qua API vào Kafka. Bản ghi lớn đẩy đĩa broker chạm ngưỡng đầy nhanh bất thường, còn poison pill làm consumer không có Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) kẹt retry vô tận khiến lag tăng vọt. <strong>Cách phòng:</strong> đặt hạn ngạch client (quota) và trần <code>max.message.bytes</code> trên broker, đẩy bản ghi không parse được sang DLT kèm cảnh báo tốc độ ghi vào DLT, đồng thời đặt cảnh báo sớm cho <code>BytesInPerSec</code> bất thường, <code>DiskUsage &ge; 70%</code> và <code>KafkaConsumerStalled</code>.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào liveness probe kiểu cũ ("còn kết nối TCP là còn khoẻ") cho Kafka consumer.</strong> Đúng như bài học ngày 24/01/2023 của Cloudflare, một consumer có thể treo chết luồng xử lý vì deadlock hoặc vòng thử lại vô tận trong khi socket TCP tới Kafka và route HTTP <code>/healthz</code> vẫn trả <code>200 OK</code>. Tệ hơn nữa, nếu bạn nối trực tiếp liveness probe với việc ping broker, chỉ cần một broker khởi động lại chớp nhoáng là Kubernetes sẽ giết và khởi động lại toàn bộ consumer khoẻ mạnh cùng lúc — tạo ra bão rebalance (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>). Hãy tách probe khỏi trục trặc chớp nhoáng của broker và giám sát bằng <strong>tiến triển committed offset</strong>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bảng điều khiển dưới dạng mã (Grafana Provisioning / GitOps):</strong> Không bao giờ bấm tay chỉnh bảng Grafana production mà không lưu bản sao. Tệp JSON dashboard và luật cảnh báo <code>kafka-alerts.yml</code> được quản lý trong Git, duyệt qua Pull Request, rồi triển khai đồng nhất từ staging lên production.</li>
  <li><strong>Mỗi Topic &amp; Consumer Group đều có nhãn chủ sở hữu (Owner):</strong> Alertmanager định tuyến theo nhãn sở hữu (vd <code>team=labflow-bookings</code> vs <code>team=platform-infra</code>). Lỗi hạ tầng broker (<code>URP</code>, <code>OfflinePartitions</code>, đầy đĩa) gọi đội Platform/SRE; lỗi consumer lag gọi đúng đội sản phẩm viết consumer đó.</li>
  <li><strong>Kỷ luật Page (đánh thức) vs Ticket (xử lý giờ hành chính):</strong> Chỉ những dấu hiệu đang ảnh hưởng người dùng hoặc sắp sập mới được đánh thức lúc nửa đêm (<code>OfflinePartitions &gt; 0</code>, <code>UnderMinIsr &gt; 0</code>, <code>ActiveController != 1</code>, consumer trọng yếu bị <code>Stalled</code> hoặc vi phạm SLO lag). Xu hướng dung lượng (đĩa 70%, tải tăng đều theo tuần) chỉ tạo ticket làm ban ngày.</li>
  <li><strong>Gắn sẵn đường dẫn Runbook trong mọi cảnh báo:</strong> Mỗi luật trong Alertmanager có sẵn <code>runbook_url</code> trỏ thẳng tới các lệnh kiểm tra 5 phút (<code>kafka-consumer-groups.sh</code>, <code>kafka-topics.sh --under-replicated-partitions</code>, bước cầm máu) để kể cả kỹ sư mới trực ca cũng biết bước 1 phải gõ gì.</li>
  <li><strong>Tách mạng giám sát &amp; kiểm soát lực lượng nhãn:</strong> Toàn bộ exporter nằm sau mạng nội bộ; nhóm vận hành dùng regex whitelist trong JMX Exporter để chỉ kéo đúng các MBean cần thiết thay vì đổ hàng nghìn chỉ số JVM thừa vào Prometheus.</li>
  <li><strong>Luyện tập trực ca &amp; bước tiếp theo:</strong> Quy trình ứng phó sự cố bài bản, viết postmortem và trực ca SRE sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>; cách thêm broker, chia lại partition và nâng cấp cuốn chiếu học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>, còn các kịch bản sự cố Kafka kinh điển sẽ mổ xẻ ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Consumer Lag trong Kafka là gì? Nếu thấy lag = 5.000 thì hệ thống có chắc chắn đang gặp sự cố không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Consumer lag là hiệu <code>log_end_offset - committed_offset</code> trên từng partition — số bản ghi đã có trong log nhưng consumer group chưa commit xong. Con số <code>5.000</code> đứng một mình <strong>chưa kết luận được</strong>: với topic 1.000 tin/giây thì đó chỉ là 5 giây tồn đọng bình thường, nhưng với topic 2 tin/giây thì đã trễ hơn 40 phút. Phải xem kèm <strong>Time Lag (giây)</strong>, <strong>xu hướng</strong> (đang rút xuống hay dốc lên) và <code>committed_offset</code> có đang nhích lên không.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không nên chỉ cảnh báo theo lag trung bình trên toàn bộ các partition của topic?" → Vì 3 partition bằng 0 và 1 partition kẹt ở 12.000 sẽ kéo trung bình xuống 3.000, che giấu đúng partition đang chết.
    <br><em>Lỗi trả lời hay gặp:</em> Khẳng định "lag phải luôn bằng 0" hoặc nhầm consumer lag với độ trễ mạng của broker.</li>
  <li><strong>[Junior] "Chỉ số <code>UnderReplicatedPartitions</code> vừa nhảy từ 0 lên 12 trên cụm 3 broker (<code>RF=3, min.insync.replicas=2</code>). Producer lúc này có đang lỗi không? Bạn kiểm tra gì đầu tiên?"</strong>
    <br><em>Câu trả lời mẫu:</em> Nếu mới mất 1 broker khỏi ISR thì <code>|ISR| = 2 &ge; min.insync.replicas (2)</code>, nên producer dùng <code>acks=all</code> vẫn ghi thành công — cụm đang chạy bằng "lốp dự phòng". Việc đầu tiên là soi <code>OfflinePartitionsCount</code>, <code>UnderMinIsrPartitionCount</code> và <code>ActiveControllerCount</code>, kiểm xem có đợt rolling restart theo lịch không, rồi kiểm tra đĩa, I/O wait, JVM GC và <code>RequestHandlerAvgIdlePercent</code> trên đúng broker đang bị rớt ISR.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu broker thứ 2 sập trước khi broker đầu quay lại ISR?" → <code>|ISR|</code> tụt xuống 1 &lt; 2, <code>UnderMinIsrPartitionCount &gt; 0</code> và mọi lượt ghi <code>acks=all</code> lập tức thất bại với lỗi <code>NOT_ENOUGH_REPLICAS</code>.
    <br><em>Lỗi trả lời hay gặp:</em> Nhầm <code>URP &gt; 0</code> với <code>OfflinePartitions &gt; 0</code>, hoặc đề xuất hạ <code>min.insync.replicas</code> xuống 1 vĩnh viễn cho hết cảnh báo.</li>
  <li><strong>[Mid-level, 1–2 năm] "Consumer lag tăng liên tục nhưng CPU pod consumer chỉ 15%, RAM 20%, Kubernetes báo toàn bộ pod Healthy. Bạn khoanh vùng thế nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Chạy ngay <code>kafka-consumer-groups.sh --describe</code> (hoặc xem Grafana theo từng partition) để phân biệt lag đều khắp topic hay kẹt đúng 1 partition nóng/lỗi, và xem <code>CURRENT-OFFSET</code> có nhúc nhích không. CPU thấp + offset đứng yên thường do chặn I/O (khoá PostgreSQL, API ngoài timeout), kẹt poison pill thử lại vô tận, hoặc bão rebalance vì xử lý quá <code>max.poll.interval.ms</code>. Như bài học Cloudflare (2023), liveness chỉ kiểm TCP/HTTP sẽ bỏ sót consumer kẹt; phải kiểm biểu đồ latency xử lý, tỉ lệ lỗi/DLT và tần suất rebalance.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu nhân thêm pod consumer mà lag vẫn không giảm thì vì sao?" → Hoặc số pod đã bằng số partition (pod thêm vào ngồi chơi), hoặc nút cổ chai nằm ở CSDL đích dùng chung chứ không phải CPU consumer.
    <br><em>Lỗi trả lời hay gặp:</em> Vội vàng scale lên 20 pod cho topic chỉ có 6 partition mà không kiểm số partition hay độ trễ DB.</li>
  <li><strong>[Senior, 3+ năm] "Hãy thiết kế bộ giám sát và cảnh báo Prometheus + Grafana tối thiểu đạt chuẩn production cho một cụm Kafka 4.x dùng chung cho nhiều đội."</strong>
    <br><em>Câu trả lời mẫu:</em> Chia 4 tầng rõ ràng: (1) Broker/KRaft báo P0 cho <code>OfflinePartitions &gt; 0</code>, <code>UnderMinIsr &gt; 0</code>, <code>ActiveController != 1</code>, và P1 cho <code>URP &gt; 0</code> kéo dài 5 phút, đĩa &ge; 85%, <code>RequestHandlerAvgIdle &lt; 0.2</code>; (2) Thông lượng &amp; tách p99 độ trễ (<code>Queue/Local/Remote</code>) có tính hệ số nhân chiều ra <code>(RF - 1 + G)</code>; (3) Cảnh báo lag theo từng partition kết hợp <strong>Time Lag / xu hướng tăng</strong> và <strong>đóng băng offset</strong> (<code>lag &gt; 0</code> và <code>increase(offset[10m]) == 0</code>), định tuyến theo nhãn chủ sở hữu; (4) Chặn nhãn cardinality cao, cô lập mạng exporter và đính kèm runbook trong từng cảnh báo.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao ngăn một consumer group mới đọc lại từ offset 0 làm ảnh hưởng tới producer production?" → Theo dõi tỉ lệ trượt Page Cache / IOPS đĩa và độ trễ <code>FetchFollower</code>, áp quota đọc (client fetch quota) cho consumer đó và chạy replay ngoài giờ cao điểm.
    <br><em>Lỗi trả lời hay gặp:</em> Liệt kê hàng chục chỉ số JMX rời rạc mà không tách rõ đâu là cảnh báo đánh thức, đâu là biểu đồ chẩn đoán, hoặc vẫn nhắc chỉ số ZooKeeper trên Kafka 4.x.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chỉnh độ nhạy cảnh báo lag ở Demo 1:</strong> Chạy <code>STATIC_LAG_THRESHOLD=50 STALL_TICKS=2 node chay/kafka-9-1-giam-sat/01-mo-phong-consumer-lag-va-canh-bao.mjs</code>. So sánh với lần chạy mặc định: quan sát việc hạ <code>STALL_TICKS</code> giúp phát hiện <code>P3</code> kẹt sớm hơn (tại nhịp 6 thay vì nhịp 8), trong khi hạ <code>STATIC_LAG_THRESHOLD</code> làm luật tĩnh báo giả dày đặc (<code>nhịpBáoStatic</code> ở Kịch bản B nhảy lên tới 10!).</li>
  <li><strong>Chứng minh bẫy <code>min.insync.replicas=3</code> ở Demo 2:</strong> Chạy <code>MIN_ISR=3 B3_DISK_PCT=92 node chay/kafka-9-1-giam-sat/02-mo-phong-urp-thong-luong-va-nghen-broker.mjs</code>. Kiểm tra xem ngay khi <code>B3</code> chạm 92% đĩa ở Pha 2, <code>UnderMinIsr</code> lập tức vọt lên <code>6/6</code> và <strong>120 bản ghi bị từ chối ngay từ Pha 2</strong> (tổng bị từ chối lên 240 thay vì 120) — thấy rõ vì sao chuẩn production là <code>RF=3, min.insync.replicas=2</code>.</li>
  <li><strong>Thử trạng thái broker khoẻ nhưng consumer vẫn kẹt ở Demo 3:</strong> Chạy <code>SIMULATE_URP=0 node chay/kafka-9-1-giam-sat/03-mo-phong-prometheus-metrics-endpoint.mjs</code>. Xác nhận hai cảnh báo tầng broker (<code>KafkaUnderReplicatedPartitions</code> và <code>KafkaBrokerHandlerSaturated</code>) biến mất, chỉ còn <strong>đúng 1 cảnh báo kích hoạt</strong> là <code>KafkaConsumerStalled</code> trên <code>P2</code> (chứng minh sức khoẻ broker và sức khoẻ consumer là hai tín hiệu độc lập!).</li>
  <li><strong>Chuẩn bị cho Lab Chương 9 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Bài 9.5</a>) — Bảng đặc tả giám sát cho LabFlow:</strong> Viết ra giấy hoặc tệp markdown danh sách 6 chỉ số (2 broker/KRaft, 2 thông lượng/đĩa, 2 consumer lag) và 4 luật cảnh báo (2 P0 đánh thức, 2 P1 cảnh báo — mỗi luật ghi rõ tên chỉ số, điều kiện/ngưỡng, thời gian giữ <code>for</code>, đội phụ trách và lệnh CLI chạy đầu tiên) cho hệ <strong>LabFlow</strong> (<code>labflow.bookings.events</code> + <code>labflow.iot.telemetry</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 lệnh chạy biến thể đều chạy xanh trên máy bạn ra đúng các mốc thay đổi nêu trên (<code>phátHiệnKẹtTạiNhịp=6</code>, <code>Bị từ chối=240</code> và <code>Tổng cảnh báo kích hoạt: 1</code>), và bảng đặc tả LabFlow tách rạch ròi cảnh báo broker với cảnh báo kẹt theo từng partition mà không dùng <code>sum(lag)</code> tĩnh đơn độc.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tiêu thụ — Offset vs Time Lag)</span><span class="v">Hiệu <code>LEO - committed_offset</code> trên từng partition, và thời gian (giây) ước lượng để consumer bắt kịp thời gian thực.</span></div>
  <div class="kv"><span class="k">Stalled / Zombie Consumer (Consumer kẹt "xác sống")</span><span class="v">Consumer vẫn giữ tiến trình và kết nối TCP nhưng <code>committed_offset</code> đứng yên hoàn toàn dù <code>lag &gt; 0</code>.</span></div>
  <div class="kv"><span class="k">Under-Replicated Partitions — URP (Partition thiếu bản sao đồng bộ)</span><span class="v">Số partition có <code>|ISR| &lt; replication.factor</code> — cụm đang mất lớp dự phòng ("chạy bằng lốp dự phòng").</span></div>
  <div class="kv"><span class="k">UnderMinIsrPartitionCount (Partition tụt dưới ngưỡng ISR tối thiểu)</span><span class="v">Số partition có <code>|ISR| &lt; min.insync.replicas</code> — producer dùng <code>acks=all</code> đang bị từ chối ghi ngay lập tức.</span></div>
  <div class="kv"><span class="k">OfflinePartitionsCount (Số partition mất leader hoàn toàn)</span><span class="v">Số partition không còn leader nào hoạt động — ngừng hẳn cả đọc lẫn ghi (luôn là cảnh báo P0).</span></div>
  <div class="kv"><span class="k">ActiveControllerCount (Số controller KRaft đang hoạt động)</span><span class="v">Số bộ điều phối hoạt động trên toàn cụm — luôn phải bằng đúng <code>1</code>.</span></div>
  <div class="kv"><span class="k">RequestHandlerAvgIdlePercent (Tỉ lệ rảnh luồng xử lý yêu cầu)</span><span class="v">Tỉ lệ thời gian rảnh (0.0 đến 1.0) của nhóm luồng xử lý I/O trên broker; tụt dưới 0.30 báo hiệu broker đang nghẽn.</span></div>
  <div class="kv"><span class="k">JMX Exporter &amp; Lag Exporter (Bộ xuất chỉ số sang Prometheus)</span><span class="v">Tác nhân chuyển đổi các MBean JMX của broker và offset của consumer group thành đường dẫn HTTP <code>/metrics</code> cho Prometheus kéo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giám sát Kafka phải phủ đủ <strong>4 tầng</strong> (Hệ điều hành/Đĩa/JVM, Broker/KRaft, Topic/Thông lượng, Client/Consumer Lag) vì producer ghi thành công có thể che giấu cả consumer kẹt lẫn tình trạng mất bản sao dự phòng.</li>
  <li>Không đặt cảnh báo bằng <code>sum(lag)</code> hay <code>avg(lag)</code> tĩnh — luôn theo dõi <strong>max theo từng partition</strong>, kết hợp <strong>Time Lag / xu hướng tăng kéo dài</strong> với kiểm tra <strong>tiến triển committed offset</strong> (bài học Cloudflare 24/01/2023).</li>
  <li>Coi <code>OfflinePartitionsCount &gt; 0</code>, <code>UnderMinIsrPartitionCount &gt; 0</code> và <code>ActiveControllerCount != 1</code> là cảnh báo P0 đánh thức ngay; coi <code>UnderReplicatedPartitions &gt; 0</code> kéo dài và đĩa &ge; 85% là cảnh báo P1 để xử lý trước khi mất thêm một broker nữa.</li>
  <li>Luôn tính đến hệ số khuếch đại băng thông ra (<code>BytesOut ≈ (RF - 1 + số consumer group) × BytesIn</code>) và theo dõi <code>RequestHandlerAvgIdlePercent</code> cùng phân rã độ trễ p99 để tìm đúng nút cổ chai.</li>
  <li>Giữ cổng exporter hoàn toàn trong mạng nội bộ, kiểm soát lực lượng nhãn Prometheus (không nhét mã đơn/mã người dùng vào nhãn), và nắm vững 3 lệnh CLI Kafka 4.x cứu hộ khi Grafana không truy cập được.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Mục Monitoring &amp; JMX MBeans</span><span class="lc-sub">Bảng tham chiếu đầy đủ các chỉ số JMX của broker, KRaft controller, producer và consumer trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (24/01/2023) — Tự khởi động lại thông minh cho Kafka consumer kẹt</span><span class="lc-sub">Câu chuyện production thật về lý do liveness probe kiểu cũ bỏ sót consumer kẹt và cách kiểm theo tiến triển offset/lag.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (19/07/2022) — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka</span><span class="lc-sub">Kinh nghiệm vận hành 14 cụm Kafka (~330 node) trên production từ năm 2014.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring for Apache Kafka — Observability &amp; Micrometer</span><span class="lc-sub">Hướng dẫn chính thức xuất chỉ số producer/consumer của Spring Kafka sang Prometheus.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý sập dây chuyền (Cascading Failures)</span><span class="lc-sub">Cách bão hoà hàng đợi, thử lại và quá tải lan truyền trong hệ phân tán — và vai trò của giám sát sớm.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Security: TLS, SASL and ACLs|||9.2 — Bảo mật: TLS, SASL và ACL",
      slug: "kafka-9-2-bao-mat",
      type: "LESSON",
      isFreePreview: true,
      description: "Bảo vệ cụm Apache Kafka 4.x (KRaft) theo đủ 3 trụ cột — mã hoá đường truyền TLS/mTLS, xác thực SASL (SCRAM-SHA-512, OAUTHBEARER, PLAIN, GSSAPI) và phân quyền ACL quyền tối thiểu bằng StandardAuthorizer — kèm 3 demo chạy thật trên Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Operating Kafka in production</span>
<h2>Securing Apache Kafka: TLS encryption, SASL authentication, and topic ACLs</h2>
<p class="lead">Out of the box, the local Kafka 4.4.0 Docker cluster you spun up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> has <strong>zero security</strong>: any program that can reach port <code>9092</code> can read every topic from offset 0, forge payment events, or delete critical topics — while every byte travels in plaintext across the wire. In production, Kafka carries personal data, orders, and financial events. This lesson shows you how to lock down Apache Kafka 4.x (KRaft) across all three pillars — <strong>TLS</strong> (encryption in transit and mTLS), <strong>SASL</strong> (authentication with <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, <code>PLAIN</code>, and <code>GSSAPI</code>), and <strong>ACLs</strong> (least-privilege authorization via <code>StandardAuthorizer</code>) — verified by three live Node.js demos including a real local TLS 1.3 / mTLS socket broker and real cryptographic SCRAM-SHA-512.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1 — What TLS Guarantees</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Networking 6.3 — Certificates, Trust Chains and CAs</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1 — Where AuthN Ends and AuthZ Begins</a>, and <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3 — ACL: Users, Command Categories and Key Patterns</a>: you already know how TLS handshakes and certificate chains work, why authentication ("who are you?") is distinct from authorization ("what may you do?"), and how Redis enforces per-user ACLs. <strong>We will not repeat general TLS or auth theory here</strong> — instead, this lesson focuses exclusively on Kafka 4.x security internals: listener security protocols, keystore vs truststore and zero-copy tradeoffs, mTLS vs SASL mechanisms in KRaft, <code>StandardAuthorizer</code> evaluation order (and why forgetting <code>GROUP</code> ACLs breaks consumers), and production Spring Boot / Node.js configs.</p></div>

<h3>1. Why Kafka's default setup is wide open — the 3-pillar security model and listener architecture</h3>
<p><strong>Everyday analogy:</strong> Think of a production Kafka cluster as a <strong>central records building</strong> storing every lab booking, equipment checkout, and penalty fee ledger. Running Kafka with default <code>PLAINTEXT</code> is like leaving the front door unlocked with transparent folders carried through a public hallway. To protect that building properly, you need <strong>three independent security layers</strong> working together:</p>
<ul>
  <li><strong>Encryption in transit — TLS (Transport Layer Security):</strong> Sealing every ledger packet inside an opaque armored envelope so nobody sniffing the network can read student emails or tamper with payloads in flight.</li>
  <li><strong>Authentication — SASL or mTLS:</strong> Checking an employee's official badge and credentials at the reception desk so every connection gets a verified identity (a Kafka <strong>Principal</strong> such as <code>User:labflow-booking-svc</code>) instead of <code>User:ANONYMOUS</code>.</li>
  <li><strong>Authorization — ACLs (Access Control Lists):</strong> Enforcing a room-by-room permission matrix so <code>labflow-booking-svc</code> can only <code>WRITE</code> to <code>labflow.bookings.events</code>, <code>labflow-notify-svc</code> can only <code>READ</code> it under group <code>labflow-notify</code>, and neither can touch <code>labflow.payments.events</code> or delete topics.</li>
</ul>

<p>Security support (SSL, SASL, and ACLs) first landed in <strong>Apache Kafka 0.9</strong>. A major architectural change arrived with <strong>Kafka 4.0+ (KRaft-only, no ZooKeeper)</strong>: ACL rules and dynamic SCRAM credentials are no longer stored in ZooKeeper — they live inside the KRaft cluster metadata log (<code>__cluster_metadata</code>) and are enforced by <code>org.apache.kafka.metadata.authorizer.StandardAuthorizer</code>.</p>

<p>Notice also that a Kafka cluster has <strong>three distinct network paths</strong>, not one: (1) <strong>Client &harr; Broker</strong>, (2) <strong>Broker &harr; Broker</strong> (follower replication configured via <code>security.inter.broker.protocol</code>), and (3) <strong>Broker/Controller &harr; KRaft Controller</strong> (<code>controller.listener.names</code>). Securing only the client port while leaving inter-broker replication in <code>PLAINTEXT</code> leaves an attacker inside the VPC able to sniff every single replicated message!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Network Isolation</span><span class="lz-v">Private VPC subnets, security groups, firewall rules. Kafka broker ports (<code>9092/9093/9094</code>) must NEVER face the public internet directly.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Encryption (TLS)</span><span class="lz-v">Encrypts bytes on the wire for Client &harr; Broker, Broker &harr; Broker, and Controller traffic. Prevents passive eavesdropping and active MITM tampering.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Authentication (SASL / mTLS)</span><span class="lz-v">Proves client identity via <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, <code>GSSAPI</code>, or client TLS certificates (mTLS), binding the socket to a Kafka <code>Principal</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Authorization (ACLs)</span><span class="lz-v"><code>StandardAuthorizer</code> checks every <code>Produce</code>, <code>Fetch</code>, <code>OffsetCommit</code>, and admin request against <code>Principal + Operation + Resource</code> rules (fail-closed).</span></div>
</div>

<p><strong>Four Kafka Listener Security Protocols</strong> (configured in <code>listener.security.protocol.map</code>):</p>
<table>
  <thead>
    <tr>
      <th>Protocol</th>
      <th>Encrypted (TLS)?</th>
      <th>Client Authenticated?</th>
      <th>Where to Use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>PLAINTEXT</code></td>
      <td>No</td>
      <td>No (<code>User:ANONYMOUS</code>)</td>
      <td>Local laptop Docker Compose only (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>). <strong>Never</strong> in production.</td>
    </tr>
    <tr>
      <td><code>SSL</code></td>
      <td><strong>Yes (TLS)</strong></td>
      <td>Optional — <strong>Yes</strong> if <code>ssl.client.auth=required</code> (<strong>mTLS</strong>); No if <code>none</code></td>
      <td>Production clusters using an internal PKI (cert-manager / Vault) for <strong>mTLS</strong>.</td>
    </tr>
    <tr>
      <td><code>SASL_PLAINTEXT</code></td>
      <td>No</td>
      <td>Yes (SASL)</td>
      <td><strong>Avoid in production</strong> — data is unencrypted and <code>SASL/PLAIN</code> leaks raw passwords on the wire!</td>
    </tr>
    <tr>
      <td><code>SASL_SSL</code></td>
      <td><strong>Yes (TLS)</strong></td>
      <td><strong>Yes (SASL)</strong></td>
      <td><strong>Most common production choice</strong> — combines TLS encryption with <code>SCRAM-SHA-512</code> or <code>OAUTHBEARER</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>How every Kafka request passes through the broker security pipeline:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · Listener</span><span class="lz-t">Port &amp; Protocol</span><span class="lz-d">Client connects to a named listener (e.g. <code>INTERNAL://:9093</code> mapped to <code>SASL_SSL</code>). Plain TCP traffic to a TLS port fails immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · TLS</span><span class="lz-t">Handshake &amp; Verify</span><span class="lz-d">Client verifies broker cert against its <code>truststore</code> + hostname (SAN). If mTLS is on, broker verifies client cert too.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · Identity</span><span class="lz-t">Principal Extraction</span><span class="lz-d">SASL handshake (e.g. <code>SCRAM-SHA-512</code>) or mTLS cert DN binds the connection to a principal like <code>User:labflow-booking-svc</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · ACL</span><span class="lz-t">StandardAuthorizer</span><span class="lz-d">Before reading/writing any topic or joining any group, broker checks: <code>super.users</code> &rarr; <code>DENY</code> &rarr; <code>ALLOW</code> &rarr; fail-closed default.</span></div>
</div>

<h3>2. Encryption in transit: TLS, mTLS, Keystore vs Truststore, and the Zero-Copy tradeoff</h3>
<p><strong>Everyday analogy:</strong> Imagine two documents you carry to an international border check:</p>
<ul>
  <li><strong>Keystore (Your Passport + Private Key):</strong> Proves <em>who YOU are</em>. A Kafka broker always needs a keystore (its server certificate + private key) so clients can verify they are talking to the real broker. A client only needs a keystore when using <strong>mTLS</strong> (<code>ssl.client.auth=required</code>).</li>
  <li><strong>Truststore (List of Trusted Embassies / CA Certificates):</strong> Proves <em>who YOU trust</em>. Every client puts the company's internal Root/Intermediate CA certificate in its truststore to validate the broker's certificate. The broker puts the client-signing CA in its truststore when validating mTLS clients.</li>
</ul>

<p><em>Format note (Java vs Node.js):</em> Historically Kafka required Java-specific <code>JKS</code> or <code>PKCS12</code> files built with <code>keytool</code>. Modern Kafka (including 4.x) natively supports standard <strong>PEM</strong> files (<code>ssl.keystore.type=PEM</code>, <code>ssl.truststore.type=PEM</code>) as well as <code>PKCS12</code> — which aligns directly with Node.js (<code>node:tls</code> / KafkaJS) and Kubernetes cert-manager! If you ever hit broken certificate chains with missing intermediate CAs, review <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">Nginx 6.1 — Certificate Chains</a>.</p>

<p><strong>One-way TLS vs Mutual TLS (mTLS):</strong></p>
<ul>
  <li><strong>One-way TLS (<code>ssl.client.auth=none</code>):</strong> Client checks the broker's certificate; broker does <em>not</em> ask for a client certificate. Traffic is encrypted, but without SASL the broker sees every client as <code>User:ANONYMOUS</code> — so ACLs cannot tell services apart!</li>
  <li><strong>Mutual TLS — mTLS (<code>ssl.client.auth=required</code>):</strong> Both sides present certificates signed by the trusted CA. The broker extracts the client's Distinguished Name (for example <code>CN=labflow-booking-service</code>) as its Kafka Principal (often mapped cleanly via <code>ssl.principal.mapping.rules</code>). You will go even deeper into internal CAs and mTLS in <a href="/courses/network-security">Network Security &amp; Zero Trust</a> and <a href="/courses/applied-cryptography">Applied Cryptography</a>.</li>
</ul>

<p><strong>Kafka-specific performance tradeoff — TLS disables OS Zero-Copy (<code>sendfile()</code>):</strong> Remember <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>? On plaintext sockets, Kafka streams segment bytes directly from the Linux Page Cache to the NIC via <code>sendfile()</code> without copying data into JVM heap. When you turn on TLS, the broker <strong>must</strong> read bytes into user-space memory to encrypt them before writing to the socket — bypassing zero-copy! On modern CPUs with AES-NI hardware acceleration and TLS 1.3, the overhead is very manageable for most workloads, <strong>but</strong> broker CPU usage increases noticeably at high throughput. Always benchmark TLS load and watch <code>NetworkProcessorAvgIdlePercent</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) before cutting over a saturated cluster.</p>

<p><strong>Run Demo 1 (real local TCP + TLS 1.3 / mTLS sockets on <code>127.0.0.1</code>):</strong> The script generates an ephemeral LabFlow CA, broker certificate (with SAN <code>DNS:localhost,IP:127.0.0.1</code>), legitimate client certificate (<code>CN=labflow-booking-service</code>), and a rogue untrusted-CA certificate inside <code>tmp/</code>, tests five real scenarios on ports <code>20046</code> (<code>PLAINTEXT</code>) and <code>20047</code> (<code>SSL</code>/mTLS), then cleans up all temporary files in <code>finally</code> (measured on macOS arm64, Node v26.8.1 — requires <code>openssl</code> in PATH):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</span>
<span class="tok-comment">// Real node:tls server mimicking Kafka ssl.client.auth=required (mTLS) vs none</span>
const tlsServer = tls.createServer({
  key: brokerKey,
  cert: brokerCert,
  ca: [ca],
  requestCert: REQUIRE_CLIENT_CERT,
  rejectUnauthorized: REQUIRE_CLIENT_CERT,
  minVersion: 'TLSv1.2',
}, (socket) =&gt; {
  const peer = socket.getPeerCertificate();
  const principal = peer &amp;&amp; peer.subject &amp;&amp; peer.subject.CN
    ? &#96;User:CN=&#36;{peer.subject.CN}&#96;
    : 'User:ANONYMOUS';
  socket.once('data', (buf) =&gt; {
    socket.end(&#96;ACK_TLS principal=&#36;{principal} bytes=&#36;{Buffer.byteLength(buf.toString('utf8').trim())}&#96;);
  });
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình broker mô phỏng: listener PLAINTEXT=127.0.0.1:20046 | listener SSL=127.0.0.1:20047 | ssl.client.auth=required (mTLS)

--- Kịch bản 1: Gửi sự kiện qua listener PLAINTEXT (cổng không mã hoá) ---
  Gói tin bắt được trên dây mạng: {"topic":"labflow.payments.events","key":"stu-2026-089","payload":{"studentEmail":"an.nguyen@fpt.edu.vn","lateFeeVnd":150000}}
  Phản hồi broker               : ACK_PLAINTEXT principal=User:ANONYMOUS bytes=126
  =&gt; RỦI RO: Kẻ nghe lén thấy trọn studentEmail &amp; lateFeeVnd; broker nhận dạng User:ANONYMOUS!

--- Kịch bản 2: Kết nối TLS với chứng chỉ client hợp lệ (CN=labflow-booking-service) ---
  Kết quả: THÀNH CÔNG | Giao thức=TLSv1.3 | Cipher=TLS_AES_256_GCM_SHA384
  Phản hồi broker: ACK_TLS principal=User:CN=labflow-booking-service bytes=126
--- Kịch bản 3: Client tin CA của broker nhưng KHÔNG trình chứng chỉ client ---
  Kết quả: BỊ BROKER TỪ CHỐI (mTLS hoạt động) | Mã lỗi=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED
--- Kịch bản 4: Kẻ tấn công tự ký chứng chỉ giả CN=labflow-booking-service bằng CA lạ ---
  Kết quả: BỊ BROKER TỪ CHỐI (CA lạ không nằm trong truststore) | Lý do phía broker=ECONNRESET
--- Kịch bản 5: Kiểm tra Hostname Verification (client gọi nhầm tên miền giả broker.evil.local) ---
  Kết quả: BỊ CLIENT TỪ CHỐI (chặn giả mạo tên miền / MITM) | Mã lỗi=ERR_TLS_CERT_ALTNAME_INVALID

--- Tổng kết listener TLS (ssl.client.auth=required) ---
  Kết nối TLS chấp nhận=1 | Broker từ chối=2 | Client từ chối (sai hostname)=1</div>

<p>Read every single scenario in that real TLS 1.3 handshake output:</p>
<ul>
  <li><strong>Scenario 1 (<code>PLAINTEXT</code>):</strong> The full JSON payload containing <code>studentEmail</code> and <code>lateFeeVnd</code> travels completely readable, and the broker has no idea who sent it (<code>User:ANONYMOUS</code>).</li>
  <li><strong>Scenario 2 (Valid mTLS):</strong> Negotiated <code>TLSv1.3</code> with <code>TLS_AES_256_GCM_SHA384</code> and extracted the verified identity <code>User:CN=labflow-booking-service</code>.</li>
  <li><strong>Scenarios 3 &amp; 4 (No cert / Rogue CA):</strong> Both rejected right at the TLS handshake before a single Kafka byte was processed — even though the attacker copied the exact same <code>CN=labflow-booking-service</code>, their certificate was not signed by the CA in the broker's truststore!</li>
  <li><strong>Scenario 5 (Hostname Verification):</strong> Even with valid CA-signed certificates, when the client connects to an unexpected hostname <code>broker.evil.local</code> not listed in the broker cert's Subject Alternative Name (SAN), the client rejects the connection with <code>ERR_TLS_CERT_ALTNAME_INVALID</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — silencing TLS errors by setting <code>ssl.endpoint.identification.algorithm=</code> (empty) or <code>rejectUnauthorized: false</code>.</strong> Many StackOverflow snippets tell developers to fix a hostname mismatch by disabling hostname verification. Doing so lets any attacker holding <em>any</em> valid certificate from the same CA impersonate your Kafka broker in a Man-in-the-Middle attack! Always keep hostname verification enabled (<code>https</code> is the default in modern Kafka clients) and fix the actual SAN entries on your broker certificate instead. Likewise, never let TLS certificates expire silently — automate renewal (as in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>) and alert in Prometheus when expiry is under 30 days.</p></div>

<h3>3. Authentication with SASL: PLAIN, SCRAM-SHA-512, OAUTHBEARER, and Kerberos</h3>
<p><strong>Everyday analogy:</strong> Managing hundreds of client TLS certificates for mTLS across microservices, CI jobs, and short-lived developer tools can feel like printing and revoking physical embossed passports for every temporary intern. <strong>SASL (Simple Authentication and Security Layer)</strong> is a pluggable login slot built into Kafka: you still use <strong>TLS</strong> to encrypt the tunnel (<code>SASL_SSL</code>), and inside that encrypted tunnel the client authenticates with a username/password challenge or a short-lived OAuth token.</p>

<table>
  <thead>
    <tr>
      <th>SASL Mechanism</th>
      <th>How It Works</th>
      <th>Pros</th>
      <th>Cons / Watch-Outs</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>PLAIN</code></td>
      <td>Sends <code>username + password</code> in one cleartext SASL frame.</td>
      <td>Simplest setup; standard for Managed Kafka API keys (e.g. Confluent Cloud) over TLS.</td>
      <td><strong>Catastrophic without TLS</strong> (<code>SASL_PLAINTEXT</code> leaks raw passwords). Static config in self-managed Kafka requires restart unless backed by custom callback.</td>
    </tr>
    <tr>
      <td><code>SCRAM-SHA-256</code> / <code>SCRAM-SHA-512</code></td>
      <td>Salted Challenge-Response (PBKDF2 + HMAC). Password <strong>never</strong> crosses the wire; mutual auth verifies broker too.</td>
      <td><strong>Best default for self-managed Kafka 4.x.</strong> Credentials stored dynamically in KRaft metadata — add/rotate users via <code>kafka-configs.sh</code> with <strong>zero broker restart</strong>!</td>
      <td>Still requires <code>SASL_SSL</code> to encrypt payload data; high PBKDF2 iteration counts cost CPU during massive connection storms.</td>
    </tr>
    <tr>
      <td><code>OAUTHBEARER</code> (OIDC / JWT)</td>
      <td>Client fetches a short-lived signed JWT from an Identity Provider (Keycloak, Okta, Entra ID) or AWS IAM (MSK).</td>
      <td><strong>Enterprise gold standard:</strong> centralized identity, automatic short-lived token expiry (revoking an account at the IdP bites once its current token expires; set <code>connections.max.reauth.ms</code> so open connections must log in again), no long-lived passwords in secrets.</td>
      <td>Adds dependency on an external IdP/JWKS endpoint (plan caching and fallback carefully).</td>
    </tr>
    <tr>
      <td><code>GSSAPI</code> (Kerberos)</td>
      <td>Ticket-based authentication via a central Kerberos KDC and keytab files.</td>
      <td>Battle-tested in legacy banking, telecom, and Hadoop environments that already run Active Directory / Kerberos.</td>
      <td>Complex setup (keytabs, clock skew, <code>krb5.conf</code>); rarely chosen for greenfield cloud-native startups.</td>
    </tr>
  </tbody>
</table>

<p><strong>Run Demo 2 (real cryptographic <code>SCRAM-SHA-512</code> using <code>node:crypto</code>):</strong> This pure Node.js simulation contrasts the dangerous <code>SASL_PLAINTEXT</code> + <code>PLAIN</code> frame against real <code>SCRAM-SHA-512</code> (PBKDF2-HMAC-SHA512 + salted <code>storedKey</code>/<code>serverKey</code> + <code>timingSafeEqual</code>), proves that a sniffed <code>clientProof</code> fails a replay attack on a fresh nonce, and rotates a user's password dynamically without restarting the broker (measured on macOS arm64, Node v26.8.1 — one run):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</span>
<span class="tok-comment">// Broker verifies clientProof using ONLY storedKey (never stores raw password)</span>
function verifyScramOnBroker(record, authMessage, clientProof) {
  const clientSignature = hmacSha512(record.storedKey, authMessage);
  const recoveredClientKey = xorBuffers(clientProof, clientSignature);
  const recoveredStoredKey = sha512(recoveredClientKey);
  const valid = recoveredStoredKey.length === record.storedKey.length
    &amp;&amp; crypto.timingSafeEqual(recoveredStoredKey, record.storedKey);
  if (!valid) return { ok: false, serverSignature: null };
  return { ok: true, serverSignature: hmacSha512(record.serverKey, authMessage) };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình SASL: cơ chế=SCRAM-SHA-512 | iterations=4096 | lưu động trong __cluster_metadata (KRaft)

--- 1. Đối chiếu nguy hiểm: SASL_PLAINTEXT + cơ chế PLAIN ---
  Khung SASL gửi thẳng trên dây (không TLS): "&#92;u0000labflow-booking-svc&#92;u0000Sup3rS3cretBooking!"
  =&gt; LỘ NGUYÊN MẬT KHẨU THÔ! Luật bắt buộc: PLAIN chỉ được đi cùng SASL_SSL.

--- 2. Broker lưu bản ghi SCRAM trong __cluster_metadata (không có mật khẩu thô) ---
  user=labflow-booking-svc | salt=a1b2c3d4e5f60708 | iterations=4096 | storedKey=6fdd24d74061fdf0a2b54abf...

--- 3. Chuỗi kịch bản xác thực SCRAM-SHA-512 ---
  [A] Đúng mật khẩu     : ok=true | principal=User:labflow-booking-svc | mutualAuth=true | proof=b569c617301a3e9e5398c75b... | passwordTrênDây=false (1.37 ms)
  [B] Sai mật khẩu      : ok=false | lỗi=SASL_AUTHENTICATION_FAILED
  [C] Phát lại proof cũ : ok=false | lỗi=REPLAY_PROOF_INVALID_FOR_NEW_NONCE
  [D] Sau xoay vòng động (không restart broker):
      - Mật khẩu cũ     : ok=false | lỗi=SASL_AUTHENTICATION_FAILED
      - Mật khẩu mới    : ok=true | principal=User:labflow-booking-svc | mutualAuth=true

--- Tổng kết xác thực SCRAM-SHA-512 ---
  Thành công=2 | Bị chặn=3 (trong đó chặn phát lại Replay=1)</div>

<p>Notice three huge security wins in that run: (1) even if someone dumps KRaft metadata, they see <code>salt + storedKey</code>, never the raw password; (2) replaying the stolen proof from Session <code>[A]</code> in Session <code>[C]</code> fails immediately because every handshake generates a fresh nonce; and (3) rotating credentials in <code>[D]</code> blocks the old password for every new login with zero broker downtime (connections that are already open stay logged in until they reconnect or <code>connections.max.reauth.ms</code> expires, so after a leak also force clients to reconnect). Still, remember: <strong>SCRAM only protects the login handshake — you MUST still wrap it inside TLS (<code>SASL_SSL</code>) so the actual Kafka messages are encrypted!</strong></p>

<h3>4. Authorization with Kafka ACLs: <code>StandardAuthorizer</code>, resource types, and the <code>GROUP</code> gotcha</h3>
<p><strong>Everyday analogy:</strong> Authentication proved you work at LabFlow — you got past the front lobby. Authorization (ACLs) decides which filing cabinets you hold keys to. An intern working on IoT room sensors should NEVER be able to open the payment penalty cabinet or shred the booking ledger!</p>

<p>In Apache Kafka 4.x (KRaft), authorization is handled by <code>authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer</code>. Every Kafka ACL rule is a 5-tuple:</p>
<p><code>Principal P</code> is <strong><code>ALLOW</code></strong> or <strong><code>DENY</code></strong> to perform <code>Operation O</code> on <code>Resource (Type, Name, PatternType: LITERAL | PREFIXED)</code> from <code>Host H</code>.</p>

<p><strong>Key Resource Types and Operations every backend developer must know:</strong></p>
<table>
  <thead>
    <tr>
      <th>Resource Type</th>
      <th>Common Operations</th>
      <th>When Your App Needs It</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TOPIC</code></td>
      <td><code>WRITE</code>, <code>READ</code>, <code>DESCRIBE</code>, <code>CREATE</code>, <code>DELETE</code>, <code>ALTER_CONFIGS</code></td>
      <td>Producers need <code>WRITE</code> (which implies <code>DESCRIBE</code>); consumers need <code>READ</code>. Only platform/CI admins should hold <code>CREATE</code>/<code>DELETE</code>.</td>
    </tr>
    <tr>
      <td><code>GROUP</code></td>
      <td><code>READ</code>, <code>DESCRIBE</code>, <code>DELETE</code></td>
      <td><strong>Mandatory for every consumer!</strong> Without <code>READ</code> on the consumer group name (e.g. <code>labflow-notify</code>), the consumer fails with <code>GROUP_AUTHORIZATION_FAILED</code> even if it has <code>READ</code> on the topic!</td>
    </tr>
    <tr>
      <td><code>TRANSACTIONAL_ID</code></td>
      <td><code>WRITE</code>, <code>DESCRIBE</code></td>
      <td>Required for transactional producers using <code>transactional.id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>).</td>
    </tr>
    <tr>
      <td><code>CLUSTER</code></td>
      <td><code>CLUSTER_ACTION</code>, <code>CREATE</code>, <code>ALTER</code>, <code>DESCRIBE</code></td>
      <td>Inter-broker replication (<code>CLUSTER_ACTION</code>) and cluster-wide topic creation/admin operations.</td>
    </tr>
  </tbody>
</table>

<p><strong>Exact <code>StandardAuthorizer</code> evaluation order (memorize this for both production and interviews!):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check <code>super.users</code></div><div class="lz-nsub">If the principal is listed in <code>super.users</code> (e.g. <code>User:kafka-broker</code>), <strong>ALLOW immediately</strong> — bypasses all ACLs (even <code>DENY</code>). Keep this list tiny!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Any matching <code>DENY</code> ACL?</div><div class="lz-nsub">If <em>any</em> rule matching principal/host/operation/resource (<code>LITERAL</code> or <code>PREFIXED</code>) has permission <code>DENY</code> &rarr; <strong>DENY immediately</strong>. <code>DENY</code> ALWAYS beats <code>ALLOW</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Any matching <code>ALLOW</code> ACL?</div><div class="lz-nsub">If no <code>DENY</code> matched and at least one <code>ALLOW</code> rule matches &rarr; <strong>ALLOW</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fallback: <code>allow.everyone.if.no.acl.found</code></div><div class="lz-nsub">If <strong>zero</strong> ACLs exist on that resource at all, Kafka checks <code>allow.everyone.if.no.acl.found</code>. Default is <code>false</code> (<strong>fail-closed — mandatory in production!</strong>). Setting it to <code>true</code> leaves every newly created topic wide open to every authenticated user!</div></div></div>
</div>

<p><strong>Run Demo 3 (Kafka 4.x <code>StandardAuthorizer</code> simulator on LabFlow topics):</strong> Run the default hardened configuration (<code>allow.everyone.if.no.acl.found=false</code>, per-service least-privilege ACLs, plus explicit <code>DENY</code> rule <code>D1</code> blocking <code>labflow-dev-test</code> from <code>labflow.payments.events</code> despite its broad <code>PREFIXED</code> allow <code>A5</code> on <code>labflow.</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</span>
<span class="tok-comment">// 1. super.users -&gt; 2. DENY beats ALLOW -&gt; 3. ALLOW -&gt; 4. resourceHasAnyAcl &amp; allow.everyone.if.no.acl.found</span>
const denyRule = matched.find((a) =&gt; a.permission === 'DENY');
if (denyRule) return { allowed: false, reason: &#96;DENY_MATCH(&#36;{denyRule.id})&#96; };

const allowRule = matched.find((a) =&gt; a.permission === 'ALLOW');
if (allowRule) return { allowed: true, reason: &#96;ALLOW_MATCH(&#36;{allowRule.id})&#96; };

const resourceHasAnyAcl = this.acls.some((acl) =&gt; this.matchesResource(acl, resourceType, resourceName));
if (!resourceHasAnyAcl &amp;&amp; this.allowEveryoneIfNoAclFound) {
  return { allowed: true, reason: 'FALLBACK_ALLOW_EVERYONE_NO_ACL_ON_RESOURCE' };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình StandardAuthorizer (KRaft): allow.everyone.if.no.acl.found=false | cấp quyền GROUP cho notify=true

  [ALLOW] 1. booking-svc ghi labflow.bookings.events                           | lýDo=ALLOW_MATCH(A1)
  [DENY ] 2. booking-svc đọc lén labflow.payments.events                       | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED
  [DENY ] 3. booking-svc đòi XOÁ topic labflow.bookings.events                 | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED
  [ALLOW] 4. notify-svc đọc topic labflow.bookings.events                      | lýDo=ALLOW_MATCH(A2)
  [ALLOW] 5. notify-svc tham gia GROUP labflow-notify                          | lýDo=ALLOW_MATCH(A4)
  [ALLOW] 6. notify-svc đẩy bản ghi hỏng sang labflow.bookings.dlt             | lýDo=ALLOW_MATCH(A3)
  [ALLOW] 7. dev-test đọc labflow.iot.telemetry (khớp PREFIXED labflow.)       | lýDo=ALLOW_MATCH(A5)
  [DENY ] 8. dev-test đọc labflow.payments.events (DENY D1 đè ALLOW A5)        | lýDo=DENY_MATCH(D1)
  [DENY ] 9. iot-rogue-svc ghi topic mới billing.invoices (chưa có ACL nào)    | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED

--- Tổng kết kiểm toán ACL ---
  Tổng yêu cầu=9 | ALLOW=5 | DENY=4 | Lọt quyền trái phép=0 | Tác vụ hợp lệ bị lỗi=0</div>

<p>Look at Request #8 and Request #9: even though <code>labflow-dev-test</code> holds a <code>PREFIXED</code> allow rule <code>A5</code> on <code>labflow.</code> (letting it read <code>labflow.iot.telemetry</code> in #7), explicit <code>DENY</code> rule <code>D1</code> overrides <code>A5</code> and blocks it from reading <code>labflow.payments.events</code> in #8. And because <code>allow.everyone.if.no.acl.found=false</code>, when <code>iot-rogue-svc</code> tries to write to a brand-new topic <code>billing.invoices</code> that nobody has attached an ACL to yet (#9), Kafka blocks it cleanly (<code>Lọt quyền trái phép=0</code>). In the Practice section below, you will flip <code>ALLOW_IF_NO_ACL=true</code> and <code>GRANT_NOTIFY_GROUP=false</code> to watch both failure modes live!</p>

<h3>5. Production configuration: Kafka 4.x KRaft broker, CLI, Spring Boot, and Node.js (KafkaJS)</h3>
<p><em>(The broker config, CLI commands, and Spring Boot / KafkaJS client code below are not executed here — they require a local Apache Kafka 4.4.0 cluster from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> with TLS certificates on your own machine; the exact TLS/mTLS, SCRAM-SHA-512, and StandardAuthorizer mechanics ran live in Demos 1–3 above.)</em></p>

<h4>5.1. Kafka 4.x KRaft broker configuration (<code>server.properties</code> excerpt — <code>SASL_SSL</code> + <code>StandardAuthorizer</code>)</h4>
<pre><code class="language-properties"><span class="tok-comment"># Listeners: SASL_SSL for clients &amp; inter-broker, SSL (mTLS) for KRaft controller quorum</span>
listeners=INTERNAL://0.0.0.0:9093,CONTROLLER://0.0.0.0:9094
advertised.listeners=INTERNAL://kafka-1.internal:9093
listener.security.protocol.map=INTERNAL:SASL_SSL,CONTROLLER:SSL
inter.broker.listener.name=INTERNAL
controller.listener.names=CONTROLLER

<span class="tok-comment"># TLS (PEM format supported natively in Kafka 4.x; or use PKCS12)</span>
ssl.keystore.type=PEM
ssl.keystore.location=/etc/kafka/certs/broker.keystore.pem
ssl.truststore.type=PEM
ssl.truststore.location=/etc/kafka/certs/ca.crt
ssl.enabled.protocols=TLSv1.3,TLSv1.2
ssl.endpoint.identification.algorithm=https

<span class="tok-comment"># Require mTLS on CONTROLLER listener and map node cert CN=kafka-broker -&gt; User:kafka-broker (matches super.users)</span>
listener.name.controller.ssl.client.auth=required
ssl.principal.mapping.rules=RULE:^CN=([^,]+).*$/$1/,DEFAULT

<span class="tok-comment"># SASL/SCRAM-SHA-512 + broker JAAS credentials for inter-broker auth on INTERNAL</span>
sasl.enabled.mechanisms=SCRAM-SHA-512
sasl.mechanism.inter.broker.protocol=SCRAM-SHA-512
listener.name.internal.scram-sha-512.sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule required username="kafka-broker" password="REDACTED_FROM_VAULT";

<span class="tok-comment"># KRaft Authorization (StandardAuthorizer replaces legacy ZooKeeper AclAuthorizer)</span>
authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer
super.users=User:kafka-broker;User:kafka-admin
allow.everyone.if.no.acl.found=false
auto.create.topics.enable=false</code></pre>
<p><strong>Two critical KRaft + <code>StandardAuthorizer</code> details in the config above:</strong> (1) Because <code>INTERNAL</code> uses <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code> for inter-broker replication, each broker needs <code>listener.name.internal.scram-sha-512.sasl.jaas.config</code> with <code>ScramLoginModule</code> to authenticate itself as <code>kafka-broker</code>. (2) Because <code>CONTROLLER</code> uses <code>SSL</code> while <code>allow.everyone.if.no.acl.found=false</code> is active, you <strong>must</strong> set <code>listener.name.controller.ssl.client.auth=required</code>; otherwise controller quorum and broker-to-controller connections authenticate as <code>User:ANONYMOUS</code> (not in <code>super.users</code>) and get blocked by <code>StandardAuthorizer</code>! Each node's keystore certificate should carry <code>CN=kafka-broker</code> so <code>ssl.principal.mapping.rules</code> maps it cleanly to <code>User:kafka-broker</code> matching <code>super.users</code> (or alternatively list the full certificate DN in <code>super.users</code>).</p>

<h4>5.2. Creating SCRAM-SHA-512 users dynamically &amp; granting least-privilege ACLs (Kafka 4.x CLI)</h4>
<p><strong>Solving the Kafka 4.x KRaft chicken-and-egg bootstrap problem:</strong> With ZooKeeper removed in Kafka 4.x, you cannot run <code>kafka-configs.sh --bootstrap-server ...</code> over <code>SASL_SSL</code> until the initial <code>kafka-broker</code> and <code>kafka-admin</code> SCRAM accounts already exist in the KRaft metadata log. Before starting the cluster for the first time, seed those bootstrap credentials during storage formatting with <code>kafka-storage.sh format --add-scram</code> (alternatively, expose a temporary or dedicated mTLS admin listener whose certificate principal is in <code>super.users</code> so you can authenticate over mTLS first and then run <code>kafka-configs.sh</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Bootstrap initial KRaft SCRAM users when formatting storage (solves the chicken-and-egg problem before first boot)</span>
kafka-storage.sh format -t &lt;CLUSTER_ID&gt; -c /etc/kafka/server.properties &#92;
  --add-scram 'SCRAM-SHA-512=[name=kafka-broker,password=REDACTED_FROM_VAULT]' &#92;
  --add-scram 'SCRAM-SHA-512=[name=kafka-admin,password=REDACTED_FROM_VAULT]'

<span class="tok-comment"># 1. After the cluster is up, create application SCRAM-SHA-512 credentials dynamically (no broker restart!)</span>
kafka-configs.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --alter --add-config 'SCRAM-SHA-512=[iterations=4096,password=REDACTED_FROM_VAULT]' &#92;
  --entity-type users --entity-name labflow-booking-svc

kafka-configs.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --alter --add-config 'SCRAM-SHA-512=[iterations=4096,password=REDACTED_FROM_VAULT]' &#92;
  --entity-type users --entity-name labflow-notify-svc

<span class="tok-comment"># 2. Grant producer ACL: labflow-booking-svc can only WRITE topics prefixed with labflow.bookings.</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-booking-svc &#92;
  --operation Write --topic labflow.bookings. --resource-pattern-type prefixed

<span class="tok-comment"># 3. Grant consumer ACL: MUST grant BOTH --topic READ AND --group READ!</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-notify-svc &#92;
  --operation Read --topic labflow.bookings.events --group labflow-notify

<span class="tok-comment"># 4. Allow notify-svc to publish poison pills to its DLT only</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-notify-svc &#92;
  --operation Write --topic labflow.bookings.dlt

<span class="tok-comment"># 5. Audit all ACLs on a sensitive topic</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --list --topic labflow.payments.events</code></pre>
<p>When you run <code>kafka-acls.sh --list</code> on your own machine, Kafka prints each matching resource (<code>ResourcePattern(resourceType=TOPIC, name=..., patternType=LITERAL|PREFIXED)</code>) followed by every <code>(principal=..., host=..., operation=..., permissionType=ALLOW|DENY)</code> entry so you can audit permissions line by line.</p>

<h4>5.3. Client configuration: Spring Boot (YAML) &amp; Node.js (KafkaJS)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot application.yml — SASL_SSL + SCRAM-SHA-512 (secrets from env vars, NEVER hardcoded!)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1.internal:9093,kafka-2.internal:9093
    security:
      protocol: SASL_SSL
    ssl:
      trust-store-type: PEM
      trust-store-location: file:/etc/certs/labflow-ca.crt
    properties:
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.scram.ScramLoginModule required
        username="&#36;{KAFKA_USERNAME}"
        password="&#36;{KAFKA_PASSWORD}";
      ssl.endpoint.identification.algorithm: https</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — SASL_SSL + SCRAM-SHA-512 with strict CA verification</span>
<span class="tok-comment">// Note: check KafkaJS maintenance activity on GitHub/npm or evaluate @confluentinc/kafka-javascript for new apps</span>
import fs from 'node:fs';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-svc',
  brokers: ['kafka-1.internal:9093', 'kafka-2.internal:9093'],
  ssl: {
    rejectUnauthorized: true, <span class="tok-comment">// NEVER set false in production!</span>
    ca: [fs.readFileSync('/etc/certs/labflow-ca.crt', 'utf8')],
    <span class="tok-comment">// For mTLS (SSL without SASL), also pass key &amp; cert here:</span>
    <span class="tok-comment">// key: fs.readFileSync('/etc/certs/notify-svc.key', 'utf8'),</span>
    <span class="tok-comment">// cert: fs.readFileSync('/etc/certs/notify-svc.crt', 'utf8'),</span>
  },
  sasl: {
    mechanism: 'scram-sha-512',
    username: process.env.KAFKA_USERNAME!,
    password: process.env.KAFKA_PASSWORD!,
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — sharing one "god account" across all microservices, and forgetting the <code>GROUP</code> ACL for consumers.</strong> Two classic mistakes happen on almost every team's first secured Kafka rollout: (1) creating a single user <code>User:backend-app</code> with <code>--operation All --topic '*'</code> (or putting app accounts in <code>super.users</code>) so they "don't have to manage ACLs" — which turns any compromised low-risk service into a full-cluster breach and ruins audit trails; (2) granting a consumer <code>READ</code> on <code>labflow.bookings.events</code> while forgetting <code>READ</code> on consumer group <code>labflow-notify</code>, causing endless <code>GROUP_AUTHORIZATION_FAILED</code> crashes at startup. Always issue <strong>one principal per microservice</strong> and grant both <code>--topic</code> and <code>--group</code> together.</p></div>

<h3>6. "What if…", real incident lessons (<code>cuongthai.com</code> &amp; Cloudflare), and the attacker's perspective</h3>
<p><strong>Real-world "What if…" scenarios you will face on the job:</strong></p>
<ul>
  <li><strong>What if you enable <code>StandardAuthorizer</code> with <code>allow.everyone.if.no.acl.found=true</code> "temporarily during migration"?</strong> Every existing topic that has no ACL yet — and every brand-new topic created next week (like <code>billing.invoices</code> in Demo 3) — remains wide open to every authenticated service! Use a staging rehearsal to collect every service's required ACLs first, or switch to <code>false</code> on a strict deadline with audit logs enabled.</li>
  <li><strong>What if a broker or client TLS certificate expires at 2 AM on Sunday?</strong> New client connections AND inter-broker follower fetches fail with <code>SSLHandshakeException</code>; <code>UnderReplicatedPartitions</code> spikes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) and producers stall. Always automate cert rotation and alert when remaining validity drops below 30 days.</li>
  <li><strong>What if a developer runs local tests with production Kafka credentials?</strong> Remember the real <strong>10/10/2026</strong> incident on <code>cuongthai.com</code>: running dev/test locally with production Cloudflare R2 credentials polluted the production bucket with 98 junk files and triggered real automated report emails to fake addresses. On Kafka, running a local test consumer with production credentials is even worse: it can <strong>steal messages from the production consumer group</strong> (causing real users to miss notifications!), commit bogus offsets, or inject test events into production billing topics. Defense: strictly separate Dev/Staging/Prod clusters, enforce VPC firewalls so developer laptops cannot route to prod brokers, and never issue shared credentials across environments.</li>
  <li><strong>Scale perspective (Cloudflare, 19/07/2022):</strong> In their official post <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare noted running <strong>14 separate Kafka clusters (~330 nodes)</strong> rather than dumping every workload into one giant unisolated cluster. Separating sensitive domains (like payments vs analytics) at the cluster level adds a hard blast-radius boundary on top of ACLs.</li>
</ul>

<div class="callout danger"><p><strong>Attacker's perspective (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Exposed <code>PLAINTEXT :9092</code> port or lateral movement inside a shared VPC:</strong> An engineer leaves port <code>9092</code> open without TLS/SASL on a staging-turned-production broker, or an attacker gains code execution inside a low-privilege frontend/analytics container in the same subnet. With a single CLI command (<code>--from-beginning</code>), the attacker lists all topics, dumps 7 days of historical customer PII from <code>labflow.payments.events</code>, and produces forged <code>PaymentConfirmed</code> records that trick downstream fulfillment services into shipping orders for free! <strong>Defense:</strong> ban <code>PLAINTEXT</code> outside localhost, lock broker ports to private subnets/security groups, enforce <code>SASL_SSL</code> (or mTLS) + <code>StandardAuthorizer</code> with <code>allow.everyone.if.no.acl.found=false</code>, and set <code>auto.create.topics.enable=false</code>.</li>
  <li><strong>Hypothetical Scenario 2 — Over-permissive wildcard ACL (<code>--topic '*'</code>) + credential sniffing on <code>SASL_PLAINTEXT</code>:</strong> A team turns on <code>SASL_PLAINTEXT</code> with <code>PLAIN</code> thinking "at least we have passwords", or gives an IoT ingestion service <code>ALLOW ALL</code> on <code>*</code>. An attacker sniffing internal traffic captures the raw <code>PLAIN</code> frame (just like Demo 2 Section 1), or compromises the IoT service and pivots to delete critical topics or read payroll/payment streams. <strong>Defense:</strong> never use <code>SASL_PLAINTEXT</code> in production (always <code>SASL_SSL</code>), prefer <code>SCRAM-SHA-512</code> or <code>OAUTHBEARER</code>, enforce least-privilege per-service ACLs with explicit <code>DENY</code> guardrails on sensitive topics, and monitor <code>AUTHORIZATION_FAILED</code> spikes in logs.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming TLS encrypts Kafka data on disk ("encryption in transit" &ne; "encryption at rest").</strong> TLS only encrypts bytes while they travel over TCP sockets. Once a Kafka broker receives a record, it writes the raw payload into plaintext <code>.log</code> segment files on disk (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>)! Anyone who steals a broker disk snapshot or gets root access on the host can read every stored event. For compliance or sensitive PII/financial data, layer <strong>encryption at rest</strong> (OS volume encryption like LUKS or cloud EBS/KMS encryption) AND, for ultra-sensitive fields (like national IDs or tokens), <strong>application-level field encryption</strong> before producing to Kafka.</p></div>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>ACLs and topics as code (GitOps — Terraform / Strimzi / Confluent CLI):</strong> Engineers never run manual <code>kafka-acls.sh</code> commands against production brokers. Instead, every microservice declares its produced and consumed topics in a Git repository; Pull Requests require approval from the topic owner and security team, and CI applies the exact ACL diff automatically.</li>
  <li><strong>One Principal per Service + Zero Shared Secrets:</strong> Every microservice has its own identity (<code>User:labflow-booking-svc</code>, <code>User:labflow-notify-svc</code>) stored in a secret manager (Vault, AWS Secrets Manager, Kubernetes External Secrets) — never committed to Git or shared in chat.</li>
  <li><strong>Prefer OAUTHBEARER / IAM or Automated mTLS at Scale:</strong> Small-to-medium self-managed clusters commonly start with <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code>; larger enterprises move to <code>OAUTHBEARER</code> (OIDC / AWS MSK IAM, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>) or cert-manager-automated mTLS so there are no static passwords to rotate.</li>
  <li><strong>Audit Logging &amp; Break-Glass <code>super.users</code>:</strong> Companies ship Kafka's <code>kafka-authorizer.log</code> (especially every <code>DENY</code> / <code>AUTHORIZATION_FAILED</code> event) to centralized log platforms (<a href="/courses/log-tu-a-den-z">Logs A–Z</a>, and SIEM alerting covered in depth in <a href="/courses/blue-team-siem">Blue Team: SIEM</a>). Only the broker inter-broker account and tightly audited break-glass admin roles sit in <code>super.users</code>.</li>
  <li><strong>Zero-Downtime Security Migration:</strong> When migrating an existing plaintext cluster to <code>SASL_SSL</code>, teams add a second encrypted listener first, migrate clients service-by-service, switch <code>inter.broker.listener.name</code> via a rolling upgrade (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>), and only then shut down the old <code>PLAINTEXT</code> listener.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "If we enable TLS on Kafka, do we still need SASL and ACLs?"</strong>
    <br><em>Model answer:</em> Yes, unless you specifically use mTLS for authentication — and even then you still need ACLs! One-way TLS only encrypts the network traffic and proves the <em>broker's</em> identity; it does not prove which client connected (everyone is <code>User:ANONYMOUS</code>). You need <strong>SASL</strong> (or <strong>mTLS</strong>) to authenticate the client into a Principal, and <strong>ACLs</strong> to restrict which topics and consumer groups that Principal can read or write.
    <br><em>Follow-up "why":</em> "Why is <code>SASL_PLAINTEXT</code> with <code>PLAIN</code> considered dangerous even inside a company network?" &rarr; Because <code>PLAIN</code> sends raw usernames and passwords unencrypted over the wire, and every business message is readable by any compromised host or packet sniffer on the subnet.
    <br><em>Common mistake:</em> Thinking "TLS = complete security" or confusing TLS (encryption in transit) with disk encryption at rest.</li>
  <li><strong>[Junior] "You granted <code>User:labflow-notify-svc</code> <code>ALLOW READ</code> on topic <code>labflow.bookings.events</code>, yet the consumer crashes at startup with an authorization error. Why?"</strong>
    <br><em>Model answer:</em> Almost certainly missing the <strong><code>GROUP</code> ACL</strong>! A Kafka consumer must join a consumer group and commit offsets, so it needs <code>ALLOW READ</code> on <strong>both</strong> the <code>TOPIC</code> (<code>labflow.bookings.events</code>) <strong>and</strong> the <code>GROUP</code> (<code>labflow-notify</code>). If it also writes poison pills to a Dead-Letter Topic, it needs <code>ALLOW WRITE</code> on that DLT too.
    <br><em>Follow-up "why":</em> "Why does Kafka separate <code>TOPIC</code> and <code>GROUP</code> permissions?" &rarr; So one team's consumer cannot accidentally or maliciously join another team's consumer group ID and hijack its committed offsets!
    <br><em>Common mistake:</em> Panicking and granting <code>--operation All --topic '*' --group '*'</code> instead of adding the single missing <code>--group</code> ACL.</li>
  <li><strong>[Mid-level, 1–2 years] "Compare <code>SCRAM-SHA-512</code>, <code>mTLS</code>, and <code>OAUTHBEARER</code> for Kafka 4.x authentication — and explain what happens to Kafka broker performance when you turn on TLS."</strong>
    <br><em>Model answer:</em> <code>SCRAM-SHA-512</code> (over <code>SASL_SSL</code>) uses salted PBKDF2 challenge-response so passwords never travel on the wire and credentials rotate dynamically in KRaft metadata without broker restarts — ideal for self-managed clusters. <code>mTLS</code> authenticates via client certificates (strong cryptographic identity, zero passwords, but requires automated PKI/cert rotation). <code>OAUTHBEARER</code> integrates with centralized IdPs (OIDC/IAM) with short-lived tokens — best for large multi-team enterprises. On performance: enabling TLS bypasses Linux zero-copy (<code>sendfile()</code>) because the broker must encrypt bytes in user space, increasing broker CPU utilization (monitor <code>NetworkProcessorAvgIdlePercent</code> and size CPU accordingly).
    <br><em>Follow-up "why":</em> "Why does <code>SCRAM-SHA-512</code> still require <code>SASL_SSL</code>?" &rarr; Because SCRAM only protects the authentication handshake; without TLS, every Kafka record payload is still sent in plaintext!
    <br><em>Common mistake:</em> Saying SCRAM encrypts message payloads, or forgetting the zero-copy <code>sendfile()</code> tradeoff.</li>
  <li><strong>[Senior, 3+ years] "How does Kafka 4.x <code>StandardAuthorizer</code> resolve conflicting ACLs, and how would you migrate a live production cluster from <code>PLAINTEXT</code> to <code>SASL_SSL</code> + ACLs with zero downtime?"</strong>
    <br><em>Model answer:</em> <code>StandardAuthorizer</code> evaluates in strict order: (1) <code>super.users</code> always allowed; (2) any matching <code>DENY</code> beats any <code>ALLOW</code> (across both <code>LITERAL</code> and <code>PREFIXED</code> patterns); (3) any matching <code>ALLOW</code> permits; (4) if no ACL exists on the resource, falls back to <code>allow.everyone.if.no.acl.found</code> (must be <code>false</code> in prod). For zero-downtime migration: add a new <code>SASL_SSL</code> listener alongside <code>PLAINTEXT</code> via rolling broker upgrades, provision per-service SCRAM/OAuth credentials and least-privilege ACLs via GitOps while auditing denials, migrate producers/consumers onto the <code>SASL_SSL</code> port service-by-service, switch <code>inter.broker.listener.name</code> to <code>SASL_SSL</code> in a two-step rolling restart, verify zero traffic on <code>9092</code>, and finally remove <code>PLAINTEXT</code> and lock <code>allow.everyone.if.no.acl.found=false</code>.
    <br><em>Follow-up "why":</em> "What if a topic has an <code>ALLOW</code> for Service A, no rule for Service B, and <code>allow.everyone.if.no.acl.found=true</code>?" &rarr; Service B is <strong>DENIED</strong>, because the resource already has at least one ACL attached — <code>allow.everyone.if.no.acl.found=true</code> only opens resources that have <em>zero</em> ACLs at all (such as newly created topics).
    <br><em>Common mistake:</em> Switching listeners in one shot (causing immediate cluster outage) or misstating how <code>allow.everyone.if.no.acl.found</code> behaves on resources that already have an ACL.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Compare mTLS vs one-way TLS in Demo 1:</strong> Run <code>REQUIRE_CLIENT_CERT=false node chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</code>. Observe that Scenarios 2, 3, and 4 are ALL accepted (<code>Kết nối TLS chấp nhận=3</code>) and EVERY connection gets <code>principal=User:ANONYMOUS</code> — proving that one-way TLS encrypts the pipe but provides zero client identity without mTLS or SASL.</li>
  <li><strong>Measure PBKDF2 CPU cost in Demo 2:</strong> Run <code>SCRAM_ITERATIONS=16384 node chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</code> and compare the handshake time in <code>[A]</code> against the default <code>4096</code> iterations (on the authoring machine it rose from <code>1.37 ms</code> to <code>4.60 ms</code>). Think about what happens if 500 microservices reconnect simultaneously after a network blip!</li>
  <li><strong>Reproduce BOTH classic ACL bugs in Demo 3:</strong>
    <ul>
      <li>First run <code>ALLOW_IF_NO_ACL=true node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code> — verify Request #9 (<code>iot-rogue-svc</code> writing to brand-new topic <code>billing.invoices</code>) slips through (<code>Lọt quyền trái phép=1</code>).</li>
      <li>Next run <code>GRANT_NOTIFY_GROUP=false node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code> — verify Request #4 (topic <code>READ</code>) passes while Request #5 fails with <code>GROUP_AUTHORIZATION_FAILED</code> (<code>Tác vụ hợp lệ bị lỗi=1</code>).</li>
    </ul>
  </li>
  <li><strong>Prepare for Chapter 9 Lab (<a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lesson 9.5</a>) — LabFlow Least-Privilege ACL Matrix:</strong> Design a table on paper or markdown listing 4 principals (<code>labflow-booking-svc</code>, <code>labflow-notify-svc</code>, <code>labflow-iot-svc</code>, <code>labflow-billing-svc</code>) and the exact minimal <code>TOPIC</code> + <code>GROUP</code> ACLs (plus 1 explicit <code>DENY</code> guardrail) for <code>labflow.bookings.events</code>, <code>labflow.bookings.dlt</code>, <code>labflow.iot.telemetry</code>, and <code>labflow.payments.events</code>.</li>
</ol>
<p><strong>Done when:</strong> All three command variants produce the exact expected shifts (<code>Kết nối TLS chấp nhận=3</code>, higher PBKDF2 latency in Demo 2, <code>Lọt quyền trái phép=1</code> and <code>GROUP_AUTHORIZATION_FAILED</code> in Demo 3), and your LabFlow ACL matrix has zero wildcard <code>*</code> grants and includes both <code>TOPIC</code> and <code>GROUP</code> entries for every consumer.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TLS / mTLS</span><span class="v">Transport Layer Security encrypts traffic in transit; Mutual TLS (<code>ssl.client.auth=required</code>) also authenticates the client via its certificate.</span></div>
  <div class="kv"><span class="k">Keystore vs Truststore</span><span class="v">Keystore holds your own certificate + private key (proving your identity); Truststore holds trusted CA certificates (verifying the peer).</span></div>
  <div class="kv"><span class="k">SASL (Simple Authentication and Security Layer)</span><span class="v">Pluggable authentication framework supporting <code>PLAIN</code>, <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, and <code>GSSAPI</code> (always pair with TLS as <code>SASL_SSL</code>).</span></div>
  <div class="kv"><span class="k">SCRAM-SHA-512</span><span class="v">Salted Challenge-Response auth (PBKDF2 + HMAC) where passwords never cross the wire and users rotate dynamically in KRaft metadata.</span></div>
  <div class="kv"><span class="k">Kafka Principal</span><span class="v">Authenticated identity bound to a connection (e.g. <code>User:labflow-booking-svc</code> or <code>User:CN=labflow-booking-service</code>) used by ACL evaluation.</span></div>
  <div class="kv"><span class="k">StandardAuthorizer (Kafka 4.x KRaft)</span><span class="v">KRaft-native ACL authorizer storing rules in <code>__cluster_metadata</code> and evaluating <code>super.users</code> &rarr; <code>DENY</code> &rarr; <code>ALLOW</code> &rarr; default.</span></div>
  <div class="kv"><span class="k">LITERAL vs PREFIXED ACL</span><span class="v"><code>LITERAL</code> matches one exact resource name (e.g. <code>labflow.bookings.events</code>); <code>PREFIXED</code> matches every resource starting with a prefix (e.g. <code>labflow.bookings.</code>).</span></div>
  <div class="kv"><span class="k"><code>allow.everyone.if.no.acl.found</code></span><span class="v">Fallback setting when a resource has zero ACLs — MUST be <code>false</code> (fail-closed) in production so new topics are never left wide open.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Default Kafka (<code>PLAINTEXT</code>) has zero encryption, zero authentication, and zero authorization — production clusters must secure <strong>all three paths</strong> (Client &harr; Broker, Broker &harr; Broker, and KRaft Controller) behind private networks.</li>
  <li>Use <strong>TLS</strong> to encrypt traffic in transit (and remember TLS bypasses OS zero-copy <code>sendfile()</code>, so size broker CPU and keep hostname verification enabled); pair it with either <strong>mTLS</strong> or <strong>SASL</strong> (<code>SASL_SSL</code>).</li>
  <li>For self-managed Kafka 4.x, <strong><code>SASL_SSL</code> + <code>SCRAM-SHA-512</code></strong> gives dynamic zero-restart user rotation without sending raw passwords; at enterprise scale, prefer <strong><code>OAUTHBEARER</code></strong> (OIDC/IAM) or automated mTLS; never use <code>SASL_PLAINTEXT</code> in production.</li>
  <li>In Kafka 4.x KRaft, <code>StandardAuthorizer</code> enforces <strong><code>super.users</code> &rarr; <code>DENY</code> beats <code>ALLOW</code> &rarr; <code>ALLOW</code> &rarr; fail-closed</strong> (<code>allow.everyone.if.no.acl.found=false</code>).</li>
  <li>Issue <strong>one principal per microservice</strong>, never forget to grant consumers <code>READ</code> on <strong>both</strong> the <code>TOPIC</code> and the <code>GROUP</code>, and separate Dev/Staging/Prod clusters completely so test runs cannot touch production topics.</li>
  <li>TLS only protects data <em>in transit</em> — combine it with disk encryption at rest (LUKS/KMS) and application-level field encryption for sensitive PII or financial payloads.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Apache Kafka Documentation — Security (TLS, SASL, ACLs)</span><span class="lc-sub">Full reference for listener protocols, PEM/PKCS12 keystores, SCRAM-SHA-512, OAUTHBEARER, and KRaft StandardAuthorizer.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Apache Kafka Security Guides</span><span class="lc-sub">Practical guides on mTLS, SASL/SCRAM, RBAC/ACLs, and zero-downtime security migrations.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference — SSL &amp; SASL Configuration</span><span class="lc-sub">Official Spring Boot YAML properties for SASL_SSL, PEM/PKCS12 truststores, and JAAS login modules.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation — SSL &amp; SASL Setup</span><span class="lc-sub">Node.js configuration for TLS verification, mTLS certificates, SCRAM-SHA-512, and OAUTHBEARER.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API — <code>node:tls</code> and <code>node:crypto</code></span><span class="lc-sub">Reference for the real TLS 1.3 sockets, PBKDF2, HMAC, and <code>timingSafeEqual</code> used in Demos 1 &amp; 2.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Vận hành Kafka trên production</span>
<h2>Bảo mật Apache Kafka: mã hoá TLS, xác thực SASL và phân quyền ACL theo topic</h2>
<p class="lead">Cụm Docker Kafka 4.4.0 bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> mặc định <strong>không có bất kỳ lớp bảo mật nào</strong>: hễ chương trình nào chạm được vào cổng <code>9092</code> là đọc sạch mọi topic từ offset 0, giả mạo sự kiện thanh toán hoặc xoá luôn topic quan trọng — trong khi mọi byte dữ liệu bay trần không mã hoá trên mạng. Trên production, Kafka chở dữ liệu cá nhân (PII), đơn hàng và tiền phạt. Bài này giúp bạn khoá chặt Apache Kafka 4.x (KRaft) theo đủ 3 trụ cột — <strong>TLS</strong> (mã hoá đường truyền và mTLS), <strong>SASL</strong> (xác thực với <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, <code>PLAIN</code>, <code>GSSAPI</code>) và <strong>ACL</strong> (phân quyền tối thiểu bằng <code>StandardAuthorizer</code>) — kèm 3 demo Node.js chạy thật, trong đó có socket TLS 1.3 / mTLS thật và thuật toán mật mã SCRAM-SHA-512 thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1 — TLS bảo đảm điều gì</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Networking 6.3 — Chứng chỉ, chuỗi tin cậy và CA</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1 — Chỗ xác thực dừng lại và phân quyền bắt đầu</a> và <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3 — ACL: người dùng, nhóm lệnh và mẫu khoá</a>: bạn đã nắm bắt tay TLS/chuỗi chứng chỉ CA, phân biệt rạch ròi xác thực (authentication — "bạn là ai?") với phân quyền (authorization — "bạn được làm gì?"), và tư duy ACL trên Redis. <strong>Bài này KHÔNG giảng lại lý thuyết TLS/auth chung</strong> — thay vào đó đi sâu hoàn toàn vào phần đặc thù của Kafka 4.x: giao thức listener, keystore vs truststore và cái giá bỏ qua zero-copy, so sánh mTLS với các cơ chế SASL trong KRaft, thứ tự xét luật của <code>StandardAuthorizer</code> (cùng lỗi quên quyền <code>GROUP</code> kinh điển), và cấu hình production cho Spring Boot / Node.js.</p></div>

<h3>1. Vì sao Kafka mặc định "mở toang cửa" — mô hình bảo mật 3 trụ cột và kiến trúc Listener</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung cụm Kafka production như <strong>toà nhà lưu trữ sổ cái trung tâm</strong> của cả công ty, nơi cất mọi cuốn sổ đặt phòng lab, mượn thiết bị và thu phí phạt. Chạy Kafka mặc định (<code>PLAINTEXT</code>) giống như mở toang cửa chính và cầm tập sổ trong suốt đi ngang hành lang công cộng. Để bảo vệ toà nhà đó, bạn cần đủ <strong>3 chốt chặn độc lập</strong>:</p>
<ul>
  <li><strong>Mã hoá đường truyền — TLS (Transport Layer Security — Bảo mật tầng vận chuyển):</strong> Bọc mọi bản ghi vào phong bì kín có khoá mật mã để kẻ nghe lén trên đường mạng không đọc trộm email sinh viên hay sửa đổi dữ liệu đang bay.</li>
  <li><strong>Xác thực — SASL hoặc mTLS (Authentication — Kiểm tra danh tính):</strong> Soi thẻ nhân viên và mật khẩu/chứng chỉ tại quầy lễ tân để mỗi kết nối mang một danh tính xác thực (gọi là <strong>Principal</strong> — danh tính chủ thể, ví dụ <code>User:labflow-booking-svc</code>) thay vì <code>User:ANONYMOUS</code> (người lạ vô danh).</li>
  <li><strong>Phân quyền — ACL (Access Control List — Danh sách kiểm soát truy cập):</strong> Quy định rõ từng phòng sổ: <code>labflow-booking-svc</code> chỉ được <code>WRITE</code> vào <code>labflow.bookings.events</code>, <code>labflow-notify-svc</code> chỉ được <code>READ</code> nó bằng nhóm <code>labflow-notify</code>, và cả hai tuyệt đối không được chạm vào <code>labflow.payments.events</code> hay xoá topic.</li>
</ul>

<p>Các tính năng bảo mật (SSL, SASL, ACL) được đưa vào từ <strong>Apache Kafka 0.9</strong>. Một thay đổi kiến trúc rất quan trọng ở <strong>Kafka 4.0+ (chỉ còn KRaft, bỏ hẳn ZooKeeper)</strong>: luật ACL và thông tin xác thực SCRAM không còn nằm trong ZooKeeper nữa mà được lưu trực tiếp trong nhật ký metadata của cụm KRaft (<code>__cluster_metadata</code>) và xét quyền qua lớp <code>org.apache.kafka.metadata.authorizer.StandardAuthorizer</code>.</p>

<p>Cũng cần nhớ cụm Kafka có tới <strong>3 đường mạng</strong> phải bảo vệ chứ không chỉ một: (1) <strong>Client &harr; Broker</strong>, (2) <strong>Broker &harr; Broker</strong> (luồng nhân bản giữa leader và follower, cấu hình qua <code>security.inter.broker.protocol</code>), và (3) <strong>Broker/Controller &harr; KRaft Controller</strong> (<code>controller.listener.names</code>). Nếu bạn chỉ bật TLS cho cổng client mà để luồng nhân bản giữa các broker chạy <code>PLAINTEXT</code>, kẻ xấu đứng trong cùng mạng nội bộ vẫn nghe lén được toàn bộ dữ liệu đang sao chép!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cô lập mạng</span><span class="lz-v">Mạng con riêng (private VPC), tường lửa, Security Group. Cổng Kafka (<code>9092/9093/9094</code>) TUYỆT ĐỐI không mở thẳng ra internet công cộng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mã hoá (TLS)</span><span class="lz-v">Mã hoá mọi byte bay trên dây cho Client &harr; Broker, Broker &harr; Broker và Controller. Chặn nghe lén thụ động và sửa gói tin giữa đường (MITM).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Xác thực (SASL / mTLS)</span><span class="lz-v">Chứng minh danh tính client bằng <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, <code>GSSAPI</code> hoặc chứng chỉ client (mTLS), gắn socket với một <code>Principal</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Phân quyền (ACL)</span><span class="lz-v"><code>StandardAuthorizer</code> kiểm từng yêu cầu <code>Produce</code>, <code>Fetch</code>, <code>OffsetCommit</code>, quản trị theo luật <code>Principal + Hành động + Tài nguyên</code> (mặc định chặn).</span></div>
</div>

<p><strong>Bốn giao thức bảo mật Listener trong Kafka</strong> (cấu hình tại <code>listener.security.protocol.map</code>):</p>
<table>
  <thead>
    <tr>
      <th>Giao thức</th>
      <th>Có mã hoá TLS?</th>
      <th>Có xác thực Client?</th>
      <th>Dùng ở đâu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>PLAINTEXT</code></td>
      <td>Không</td>
      <td>Không (<code>User:ANONYMOUS</code>)</td>
      <td>Chỉ dùng ở Docker Compose máy cá nhân (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>). <strong>Cấm</strong> trên production.</td>
    </tr>
    <tr>
      <td><code>SSL</code></td>
      <td><strong>Có (TLS)</strong></td>
      <td>Tuỳ chọn — <strong>Có</strong> nếu <code>ssl.client.auth=required</code> (<strong>mTLS</strong>); Không nếu <code>none</code></td>
      <td>Cụm production có hạ tầng CA nội bộ (cert-manager / Vault) dùng <strong>mTLS</strong>.</td>
    </tr>
    <tr>
      <td><code>SASL_PLAINTEXT</code></td>
      <td>Không</td>
      <td>Có (SASL)</td>
      <td><strong>Tránh trên production</strong> — dữ liệu không mã hoá và <code>SASL/PLAIN</code> làm lộ nguyên mật khẩu thô trên dây!</td>
    </tr>
    <tr>
      <td><code>SASL_SSL</code></td>
      <td><strong>Có (TLS)</strong></td>
      <td><strong>Có (SASL)</strong></td>
      <td><strong>Lựa chọn production phổ biến nhất</strong> — kết hợp mã hoá TLS với <code>SCRAM-SHA-512</code> hoặc <code>OAUTHBEARER</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Đường đi qua 4 chốt bảo mật bên trong broker Kafka 4.x cho mỗi yêu cầu:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1 · Listener</span><span class="lz-t">Cổng &amp; Giao thức</span><span class="lz-d">Client nối vào một listener định danh (vd <code>INTERNAL://:9093</code> gắn <code>SASL_SSL</code>). Kết nối trần không TLS vào cổng này bị cắt ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2 · TLS</span><span class="lz-t">Bắt tay &amp; Kiểm CA</span><span class="lz-d">Client kiểm chứng chỉ broker bằng <code>truststore</code> + tên miền (SAN). Nếu bật mTLS, broker cũng kiểm chứng chỉ client.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3 · Danh tính</span><span class="lz-t">Rút ra Principal</span><span class="lz-d">Bắt tay SASL (vd <code>SCRAM-SHA-512</code>) hoặc tên CN trong chứng chỉ mTLS gắn kết nối vào danh tính như <code>User:labflow-booking-svc</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4 · ACL</span><span class="lz-t">StandardAuthorizer</span><span class="lz-d">Trước khi đọc/ghi topic hay vào group, broker xét: <code>super.users</code> &rarr; <code>DENY</code> &rarr; <code>ALLOW</code> &rarr; mặc định chặn.</span></div>
</div>

<h3>2. Mã hoá đường truyền: TLS, mTLS, Keystore vs Truststore và cái giá Zero-Copy</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy phân biệt hai loại giấy tờ bạn mang theo khi xuất nhập cảnh:</p>
<ul>
  <li><strong>Keystore (Hộ chiếu + Khoá bí mật của CHÍNH BẠN):</strong> Dùng để chứng minh <em>"tôi là ai"</em>. Broker Kafka luôn phải có keystore (chứng chỉ server + khoá riêng) để client kiểm chứng mình đang nối đúng broker thật. Client chỉ cần keystore khi cụm bật <strong>mTLS</strong> (<code>ssl.client.auth=required</code>).</li>
  <li><strong>Truststore (Danh sách các Đại sứ quán / CA mà BẠN TIN CẬY):</strong> Dùng để kiểm chứng <em>đầu bên kia có thật không</em>. Mọi client đều nạp chứng chỉ CA gốc/trung gian của công ty vào truststore để xác minh broker. Broker nạp CA ký chứng chỉ client vào truststore khi xác minh mTLS.</li>
</ul>

<p><em>Ghi chú định dạng tệp (Java vs Node.js):</em> Trước đây Kafka đòi tệp <code>JKS</code> hoặc <code>PKCS12</code> tạo bằng <code>keytool</code> của Java. Kafka hiện đại (gồm 4.x) đã hỗ trợ thẳng tệp <strong>PEM</strong> chuẩn (<code>ssl.keystore.type=PEM</code>, <code>ssl.truststore.type=PEM</code>) bên cạnh <code>PKCS12</code> — dùng chung mượt mà giữa Kafka broker, Node.js (<code>node:tls</code> / KafkaJS) và cert-manager trên Kubernetes! Nếu bạn từng gặp lỗi đứt chuỗi chứng chỉ do thiếu CA trung gian, ôn lại nhanh ở <a href="/courses/nginx/learn?lessonSlug=nginx-6-1-chuoi-chung-chi">Nginx 6.1 — Chuỗi chứng chỉ</a>.</p>

<p><strong>TLS 1 chiều vs TLS 2 chiều (mTLS — Mutual TLS):</strong></p>
<ul>
  <li><strong>TLS 1 chiều (<code>ssl.client.auth=none</code>):</strong> Client kiểm chứng chỉ broker; broker <em>không</em> đòi chứng chỉ client. Đường truyền đã mã hoá, nhưng nếu không bật thêm SASL thì broker coi mọi client là <code>User:ANONYMOUS</code> — không thể viết ACL phân biệt dịch vụ này với dịch vụ khác!</li>
  <li><strong>TLS 2 chiều — mTLS (<code>ssl.client.auth=required</code>):</strong> Cả hai phía đều phải trình chứng chỉ do CA tin cậy ký. Broker trích xuất tên chủ thể (ví dụ <code>CN=labflow-booking-service</code>) làm Kafka Principal (thường rút gọn sạch sẽ qua <code>ssl.principal.mapping.rules</code>). Cách tự vận hành CA riêng và mTLS chuyên sâu sẽ học kỹ ở <a href="/courses/network-security">Network Security &amp; Zero Trust</a> và <a href="/courses/applied-cryptography">Applied Cryptography</a>.</li>
</ul>

<p><strong>Đánh đổi hiệu năng đặc thù của Kafka — bật TLS làm mất Zero-Copy (<code>sendfile()</code>):</strong> Còn nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a> không? Trên kết nối trần, Kafka đẩy dữ liệu segment thẳng từ Linux Page Cache ra card mạng nhờ <code>sendfile()</code> mà không phải chép vào bộ nhớ JVM. Khi bạn bật TLS, broker <strong>bắt buộc</strong> phải đọc dữ liệu vào không gian người dùng (user space) để mã hoá trước khi đẩy ra socket — nên đường tắt zero-copy bị bỏ qua! Trên CPU đời mới có tập lệnh phần cứng AES-NI và TLS 1.3, mức tăng CPU chấp nhận được với đa số hệ thống, <strong>nhưng</strong> ở lưu lượng lớn CPU broker sẽ tăng rõ rệt. Hãy luôn đo tải thử với TLS và theo dõi <code>NetworkProcessorAvgIdlePercent</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) trước khi chuyển một cụm đang sát trần tải.</p>

<p><strong>Chạy thử Demo 1 (socket TCP và TLS 1.3 / mTLS thật trên <code>127.0.0.1</code>):</strong> Chương trình tự sinh tạm bằng <code>openssl</code> một CA nội bộ của LabFlow, chứng chỉ broker (có SAN <code>DNS:localhost,IP:127.0.0.1</code>), chứng chỉ client hợp lệ (<code>CN=labflow-booking-service</code>) và chứng chỉ giả mạo ký bởi CA lạ trong <code>tmp/</code>, chạy 5 kịch bản thật trên cổng <code>20046</code> (<code>PLAINTEXT</code>) và <code>20047</code> (<code>SSL</code>/mTLS) rồi tự xoá sạch chứng chỉ tạm trong <code>finally</code> (đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn cần có lệnh <code>openssl</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</span>
<span class="tok-comment">// Server node:tls thật mô phỏng ssl.client.auth=required (mTLS) vs none</span>
const tlsServer = tls.createServer({
  key: brokerKey,
  cert: brokerCert,
  ca: [ca],
  requestCert: REQUIRE_CLIENT_CERT,
  rejectUnauthorized: REQUIRE_CLIENT_CERT,
  minVersion: 'TLSv1.2',
}, (socket) =&gt; {
  const peer = socket.getPeerCertificate();
  const principal = peer &amp;&amp; peer.subject &amp;&amp; peer.subject.CN
    ? &#96;User:CN=&#36;{peer.subject.CN}&#96;
    : 'User:ANONYMOUS';
  socket.once('data', (buf) =&gt; {
    socket.end(&#96;ACK_TLS principal=&#36;{principal} bytes=&#36;{Buffer.byteLength(buf.toString('utf8').trim())}&#96;);
  });
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình broker mô phỏng: listener PLAINTEXT=127.0.0.1:20046 | listener SSL=127.0.0.1:20047 | ssl.client.auth=required (mTLS)

--- Kịch bản 1: Gửi sự kiện qua listener PLAINTEXT (cổng không mã hoá) ---
  Gói tin bắt được trên dây mạng: {"topic":"labflow.payments.events","key":"stu-2026-089","payload":{"studentEmail":"an.nguyen@fpt.edu.vn","lateFeeVnd":150000}}
  Phản hồi broker               : ACK_PLAINTEXT principal=User:ANONYMOUS bytes=126
  =&gt; RỦI RO: Kẻ nghe lén thấy trọn studentEmail &amp; lateFeeVnd; broker nhận dạng User:ANONYMOUS!

--- Kịch bản 2: Kết nối TLS với chứng chỉ client hợp lệ (CN=labflow-booking-service) ---
  Kết quả: THÀNH CÔNG | Giao thức=TLSv1.3 | Cipher=TLS_AES_256_GCM_SHA384
  Phản hồi broker: ACK_TLS principal=User:CN=labflow-booking-service bytes=126
--- Kịch bản 3: Client tin CA của broker nhưng KHÔNG trình chứng chỉ client ---
  Kết quả: BỊ BROKER TỪ CHỐI (mTLS hoạt động) | Mã lỗi=ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED
--- Kịch bản 4: Kẻ tấn công tự ký chứng chỉ giả CN=labflow-booking-service bằng CA lạ ---
  Kết quả: BỊ BROKER TỪ CHỐI (CA lạ không nằm trong truststore) | Lý do phía broker=ECONNRESET
--- Kịch bản 5: Kiểm tra Hostname Verification (client gọi nhầm tên miền giả broker.evil.local) ---
  Kết quả: BỊ CLIENT TỪ CHỐI (chặn giả mạo tên miền / MITM) | Mã lỗi=ERR_TLS_CERT_ALTNAME_INVALID

--- Tổng kết listener TLS (ssl.client.auth=required) ---
  Kết nối TLS chấp nhận=1 | Broker từ chối=2 | Client từ chối (sai hostname)=1</div>

<p>Đọc kỹ 5 kết quả từ lần bắt tay TLS 1.3 thật đó:</p>
<ul>
  <li><strong>Kịch bản 1 (<code>PLAINTEXT</code>):</strong> Toàn bộ JSON chứa <code>studentEmail</code> và <code>lateFeeVnd</code> hiện nguyên văn trên dây mạng, và broker chẳng biết ai gửi (<code>User:ANONYMOUS</code>).</li>
  <li><strong>Kịch bản 2 (mTLS hợp lệ):</strong> Đàm phán thành công <code>TLSv1.3</code> (<code>TLS_AES_256_GCM_SHA384</code>) và rút ra đúng danh tính <code>User:CN=labflow-booking-service</code>.</li>
  <li><strong>Kịch bản 3 &amp; 4 (Thiếu chứng chỉ / CA lạ):</strong> Bị broker đá văng ngay ở pha bắt tay TLS trước khi gửi được một byte Kafka nào — kể cả khi kẻ tấn công cố tình điền giống hệt <code>CN=labflow-booking-service</code> nhưng tự ký bằng CA lạ không nằm trong truststore của broker!</li>
  <li><strong>Kịch bản 5 (Kiểm tên máy chủ — Hostname Verification):</strong> Dù chứng chỉ hợp lệ, khi client gọi nhầm tên miền <code>broker.evil.local</code> không nằm trong mục SAN của chứng chỉ broker, chính client lập tức từ chối với lỗi <code>ERR_TLS_CERT_ALTNAME_INVALID</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chữa cháy" lỗi TLS bằng cách đặt <code>ssl.endpoint.identification.algorithm=</code> (rỗng) hoặc <code>rejectUnauthorized: false</code>.</strong> Rất nhiều bài trả lời trên mạng xúi lập trình viên tắt kiểm tra tên máy chủ để hết lỗi nhanh. Làm vậy đồng nghĩa bất kỳ kẻ xấu nào cầm <em>bất kỳ</em> chứng chỉ hợp lệ nào từ cùng CA đều có thể đứng giữa giả làm broker Kafka (tấn công MITM)! Luôn giữ bật kiểm tên máy chủ (<code>https</code> là mặc định ở client Kafka mới) và sửa đúng trường SAN trong chứng chỉ broker. Đồng thời đừng bao giờ để chứng chỉ hết hạn trong im lặng — hãy tự động gia hạn (như cách làm ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>) và đặt cảnh báo Prometheus khi chứng chỉ còn dưới 30 ngày.</p></div>

<h3>3. Xác thực bằng SASL: PLAIN, SCRAM-SHA-512, OAUTHBEARER và Kerberos</h3>
<p><strong>Liên tưởng đời thường:</strong> Tự cấp, gia hạn và thu hồi hàng trăm chứng chỉ client mTLS cho từng microservice, job CI và công cụ kiểm thử giống như phải in rồi thu hồi hộ chiếu dập nổi cho từng thực tập sinh ngắn hạn. <strong>SASL (Simple Authentication and Security Layer — Tầng xác thực cắm-và-chạy)</strong> giải bài toán này gọn hơn: bạn vẫn dùng <strong>TLS</strong> để bọc kín đường ống (<code>SASL_SSL</code>), còn bên trong đường ống đó client đăng nhập bằng cơ chế thử thách mật khẩu (challenge-response) hoặc token OAuth ngắn hạn.</p>

<table>
  <thead>
    <tr>
      <th>Cơ chế SASL</th>
      <th>Cách hoạt động</th>
      <th>Ưu điểm</th>
      <th>Nhược điểm / Lưu ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>PLAIN</code></td>
      <td>Gửi <code>username + password</code> dạng trần trong một khung SASL.</td>
      <td>Cấu hình đơn giản nhất; phổ biến cho API Key của Kafka dịch vụ (như Confluent Cloud) bên trong TLS.</td>
      <td><strong>Thảm hoạ nếu thiếu TLS</strong> (<code>SASL_PLAINTEXT</code> lộ nguyên mật khẩu thô). Tự vận hành Kafka phải khởi động lại broker khi sửa mật khẩu tĩnh (trừ khi viết callback riêng).</td>
    </tr>
    <tr>
      <td><code>SCRAM-SHA-256</code> / <code>SCRAM-SHA-512</code></td>
      <td>Thử thách có muối (Salted Challenge-Response: PBKDF2 + HMAC). Mật khẩu <strong>không bao giờ</strong> bay trên dây; xác thực 2 chiều cả broker.</td>
      <td><strong>Mặc định tốt nhất cho Kafka 4.x tự vận hành.</strong> Lưu động trong metadata KRaft — thêm/xoay vòng mật khẩu bằng <code>kafka-configs.sh</code> <strong>không cần khởi động lại broker</strong>!</td>
      <td>Vẫn bắt buộc đi kèm <code>SASL_SSL</code> để mã hoá dữ liệu; đặt số vòng lặp PBKDF2 quá lớn sẽ tốn CPU khi hàng trăm client nối lại cùng lúc.</td>
    </tr>
    <tr>
      <td><code>OAUTHBEARER</code> (OIDC / JWT)</td>
      <td>Client xin JWT ngắn hạn từ nhà cung cấp danh tính (Keycloak, Okta, Entra ID) hoặc AWS IAM (trên MSK).</td>
      <td><strong>Chuẩn vàng doanh nghiệp lớn:</strong> quản lý danh tính tập trung, token tự hết hạn sau vài phút (khoá tài khoản ở IdP có tác dụng khi token đang dùng hết hạn; đặt <code>connections.max.reauth.ms</code> để kết nối đang mở phải đăng nhập lại), không giữ mật khẩu dài hạn.</td>
      <td>Phụ thuộc dịch vụ IdP/JWKS bên ngoài (cần thiết kế cache khoá công khai và dự phòng kỹ).</td>
    </tr>
    <tr>
      <td><code>GSSAPI</code> (Kerberos)</td>
      <td>Xác thực bằng vé (ticket) từ máy chủ Kerberos KDC và tệp keytab.</td>
      <td>Đã chứng minh lâu năm ở ngân hàng, viễn thông, hệ Hadoop có sẵn Active Directory / Kerberos.</td>
      <td>Vận hành phức tạp (keytab, lệch đồng hồ, <code>krb5.conf</code>); ít chọn cho dự án cloud-native làm mới.</td>
    </tr>
  </tbody>
</table>

<p><strong>Chạy thử Demo 2 (mật mã <code>SCRAM-SHA-512</code> thật bằng <code>node:crypto</code>):</strong> Bản mô phỏng thuần Node.js này đặt cạnh nhau khung <code>SASL_PLAINTEXT</code> + <code>PLAIN</code> (lộ nguyên mật khẩu) với giao thức <code>SCRAM-SHA-512</code> thật (PBKDF2-HMAC-SHA512 + lưu <code>storedKey</code>/<code>serverKey</code> + so sánh chống kênh thời gian <code>timingSafeEqual</code>), chứng minh kẻ xấu bắt được <code>clientProof</code> mang đi phát lại (Replay Attack) vẫn bị chặn vì nonce mới, và xoay vòng mật khẩu động không cần khởi động lại broker (đo một lần chạy trên máy soạn macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</span>
<span class="tok-comment">// Broker xác minh ClientProof chỉ bằng storedKey (không bao giờ lưu mật khẩu thô)</span>
function verifyScramOnBroker(record, authMessage, clientProof) {
  const clientSignature = hmacSha512(record.storedKey, authMessage);
  const recoveredClientKey = xorBuffers(clientProof, clientSignature);
  const recoveredStoredKey = sha512(recoveredClientKey);
  const valid = recoveredStoredKey.length === record.storedKey.length
    &amp;&amp; crypto.timingSafeEqual(recoveredStoredKey, record.storedKey);
  if (!valid) return { ok: false, serverSignature: null };
  return { ok: true, serverSignature: hmacSha512(record.serverKey, authMessage) };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình SASL: cơ chế=SCRAM-SHA-512 | iterations=4096 | lưu động trong __cluster_metadata (KRaft)

--- 1. Đối chiếu nguy hiểm: SASL_PLAINTEXT + cơ chế PLAIN ---
  Khung SASL gửi thẳng trên dây (không TLS): "&#92;u0000labflow-booking-svc&#92;u0000Sup3rS3cretBooking!"
  =&gt; LỘ NGUYÊN MẬT KHẨU THÔ! Luật bắt buộc: PLAIN chỉ được đi cùng SASL_SSL.

--- 2. Broker lưu bản ghi SCRAM trong __cluster_metadata (không có mật khẩu thô) ---
  user=labflow-booking-svc | salt=a1b2c3d4e5f60708 | iterations=4096 | storedKey=6fdd24d74061fdf0a2b54abf...

--- 3. Chuỗi kịch bản xác thực SCRAM-SHA-512 ---
  [A] Đúng mật khẩu     : ok=true | principal=User:labflow-booking-svc | mutualAuth=true | proof=b569c617301a3e9e5398c75b... | passwordTrênDây=false (1.37 ms)
  [B] Sai mật khẩu      : ok=false | lỗi=SASL_AUTHENTICATION_FAILED
  [C] Phát lại proof cũ : ok=false | lỗi=REPLAY_PROOF_INVALID_FOR_NEW_NONCE
  [D] Sau xoay vòng động (không restart broker):
      - Mật khẩu cũ     : ok=false | lỗi=SASL_AUTHENTICATION_FAILED
      - Mật khẩu mới    : ok=true | principal=User:labflow-booking-svc | mutualAuth=true

--- Tổng kết xác thực SCRAM-SHA-512 ---
  Thành công=2 | Bị chặn=3 (trong đó chặn phát lại Replay=1)</div>

<p>Nhìn 3 điểm ăn tiền trong lần chạy đó: (1) kể cả khi ai đó đọc trộm metadata KRaft thì họ cũng chỉ thấy <code>salt + storedKey</code>, tuyệt đối không thấy mật khẩu gốc; (2) kẻ xấu chộp được <code>proof</code> của phiên <code>[A]</code> mang đi phát lại ở phiên <code>[C]</code> lập tức thất bại vì mỗi phiên có nonce mới; và (3) bước <code>[D]</code> xoay mật khẩu mới chặn mật khẩu cũ ở mọi lần đăng nhập mới mà không cần khởi động lại broker (kết nối đang mở vẫn giữ phiên cho tới khi nối lại hoặc hết <code>connections.max.reauth.ms</code>, nên khi lộ mật khẩu phải buộc client nối lại). Tuy nhiên luôn nhớ: <strong>SCRAM chỉ bảo vệ bước đăng nhập — bạn VẪN phải bọc nó trong TLS (<code>SASL_SSL</code>) để toàn bộ dữ liệu bản ghi Kafka được mã hoá!</strong></p>

<h3>4. Phân quyền bằng Kafka ACL: <code>StandardAuthorizer</code>, các loại tài nguyên và bẫy quên <code>GROUP</code></h3>
<p><strong>Liên tưởng đời thường:</strong> Xác thực chỉ chứng minh bạn là nhân viên LabFlow — bạn mới qua được quầy lễ tân. Phân quyền (ACL) mới quyết định bạn được mở tủ hồ sơ nào. Dịch vụ thu thập nhiệt độ cảm biến IoT tuyệt đối không bao giờ được mở tủ hồ sơ thu tiền phạt hay tự ý xé sổ đặt phòng!</p>

<p>Trên Apache Kafka 4.x (KRaft), phân quyền do lớp <code>authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer</code> đảm nhiệm. Mỗi luật ACL trong Kafka là một bộ 5 thành phần:</p>
<p><code>Principal P</code> được <strong><code>ALLOW</code></strong> (cho phép) hoặc <strong><code>DENY</code></strong> (cấm) thực hiện <code>Operation O</code> (hành động) trên <code>Resource (Loại tài nguyên, Tên, Kiểu khớp: LITERAL | PREFIXED)</code> từ địa chỉ <code>Host H</code>.</p>

<p><strong>Các loại tài nguyên và hành động mọi lập trình viên backend cần thuộc:</strong></p>
<table>
  <thead>
    <tr>
      <th>Loại tài nguyên</th>
      <th>Hành động hay dùng</th>
      <th>Khi nào ứng dụng của bạn cần</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TOPIC</code></td>
      <td><code>WRITE</code>, <code>READ</code>, <code>DESCRIBE</code>, <code>CREATE</code>, <code>DELETE</code>, <code>ALTER_CONFIGS</code></td>
      <td>Producer cần <code>WRITE</code> (đã hàm ý <code>DESCRIBE</code>); consumer cần <code>READ</code>. Chỉ tài khoản quản trị/CI mới được giữ <code>CREATE</code>/<code>DELETE</code>.</td>
    </tr>
    <tr>
      <td><code>GROUP</code></td>
      <td><code>READ</code>, <code>DESCRIBE</code>, <code>DELETE</code></td>
      <td><strong>Bắt buộc cho mọi consumer!</strong> Thiếu quyền <code>READ</code> trên tên consumer group (vd <code>labflow-notify</code>), consumer sẽ văng lỗi <code>GROUP_AUTHORIZATION_FAILED</code> dù đã có quyền <code>READ</code> trên topic!</td>
    </tr>
    <tr>
      <td><code>TRANSACTIONAL_ID</code></td>
      <td><code>WRITE</code>, <code>DESCRIBE</code></td>
      <td>Cần cho producer dùng giao dịch có <code>transactional.id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>).</td>
    </tr>
    <tr>
      <td><code>CLUSTER</code></td>
      <td><code>CLUSTER_ACTION</code>, <code>CREATE</code>, <code>ALTER</code>, <code>DESCRIBE</code></td>
      <td>Nhân bản nội bộ giữa các broker (<code>CLUSTER_ACTION</code>) và thao tác tạo topic/quản trị cấp cụm.</td>
    </tr>
  </tbody>
</table>

<p><strong>Thứ tự xét quyền chính xác của <code>StandardAuthorizer</code> (nhớ kỹ cho cả đi làm lẫn phỏng vấn!):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>super.users</code> trước</div><div class="lz-nsub">Nếu danh tính nằm trong <code>super.users</code> (vd <code>User:kafka-broker</code>) &rarr; <strong>ALLOW ngay lập tức</strong>, bỏ qua mọi luật ACL (kể cả <code>DENY</code>). Danh sách này phải cực kỳ ít!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có luật <code>DENY</code> nào khớp không?</div><div class="lz-nsub">Nếu <em>bất kỳ</em> luật khớp nào (dù <code>LITERAL</code> hay <code>PREFIXED</code>) mang quyền <code>DENY</code> &rarr; <strong>DENY ngay lập tức</strong>. Luật <code>DENY</code> LUÔN THẮNG luật <code>ALLOW</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có luật <code>ALLOW</code> nào khớp không?</div><div class="lz-nsub">Nếu không có <code>DENY</code> và có ít nhất một luật <code>ALLOW</code> khớp &rarr; <strong>ALLOW</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rơi về mặc định: <code>allow.everyone.if.no.acl.found</code></div><div class="lz-nsub">Nếu tài nguyên đó <strong>chưa có bất kỳ luật ACL nào</strong> gắn lên nó, Kafka mới xét <code>allow.everyone.if.no.acl.found</code>. Mặc định là <code>false</code> (<strong>chặn khi không có luật — bắt buộc trên production!</strong>). Để <code>true</code> sẽ khiến mọi topic mới tạo ra mở toang cho toàn bộ người dùng đã đăng nhập!</div></div></div>
</div>

<p><strong>Chạy thử Demo 3 (mô phỏng <code>StandardAuthorizer</code> của Kafka 4.x trên hệ LabFlow):</strong> Chạy cấu hình siết chặt mặc định (<code>allow.everyone.if.no.acl.found=false</code>, quyền tối thiểu từng dịch vụ, kèm rào chắn <code>DENY D1</code> cấm <code>labflow-dev-test</code> đụng vào <code>labflow.payments.events</code> dù nó có luật <code>ALLOW PREFIXED A5</code> trên tiền tố <code>labflow.</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</span>
<span class="tok-comment">// 1. super.users -&gt; 2. DENY thắng ALLOW -&gt; 3. ALLOW -&gt; 4. resourceHasAnyAcl &amp; allow.everyone.if.no.acl.found</span>
const denyRule = matched.find((a) =&gt; a.permission === 'DENY');
if (denyRule) return { allowed: false, reason: &#96;DENY_MATCH(&#36;{denyRule.id})&#96; };

const allowRule = matched.find((a) =&gt; a.permission === 'ALLOW');
if (allowRule) return { allowed: true, reason: &#96;ALLOW_MATCH(&#36;{allowRule.id})&#96; };

const resourceHasAnyAcl = this.acls.some((acl) =&gt; this.matchesResource(acl, resourceType, resourceName));
if (!resourceHasAnyAcl &amp;&amp; this.allowEveryoneIfNoAclFound) {
  return { allowed: true, reason: 'FALLBACK_ALLOW_EVERYONE_NO_ACL_ON_RESOURCE' };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình StandardAuthorizer (KRaft): allow.everyone.if.no.acl.found=false | cấp quyền GROUP cho notify=true

  [ALLOW] 1. booking-svc ghi labflow.bookings.events                           | lýDo=ALLOW_MATCH(A1)
  [DENY ] 2. booking-svc đọc lén labflow.payments.events                       | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED
  [DENY ] 3. booking-svc đòi XOÁ topic labflow.bookings.events                 | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED
  [ALLOW] 4. notify-svc đọc topic labflow.bookings.events                      | lýDo=ALLOW_MATCH(A2)
  [ALLOW] 5. notify-svc tham gia GROUP labflow-notify                          | lýDo=ALLOW_MATCH(A4)
  [ALLOW] 6. notify-svc đẩy bản ghi hỏng sang labflow.bookings.dlt             | lýDo=ALLOW_MATCH(A3)
  [ALLOW] 7. dev-test đọc labflow.iot.telemetry (khớp PREFIXED labflow.)       | lýDo=ALLOW_MATCH(A5)
  [DENY ] 8. dev-test đọc labflow.payments.events (DENY D1 đè ALLOW A5)        | lýDo=DENY_MATCH(D1)
  [DENY ] 9. iot-rogue-svc ghi topic mới billing.invoices (chưa có ACL nào)    | lýDo=TOPIC_OR_CLUSTER_AUTHORIZATION_FAILED

--- Tổng kết kiểm toán ACL ---
  Tổng yêu cầu=9 | ALLOW=5 | DENY=4 | Lọt quyền trái phép=0 | Tác vụ hợp lệ bị lỗi=0</div>

<p>Soi kỹ yêu cầu #8 và #9: dù <code>labflow-dev-test</code> có luật <code>PREFIXED</code> <code>A5</code> cho đọc mọi topic bắt đầu bằng <code>labflow.</code> (nên đọc được <code>labflow.iot.telemetry</code> ở #7), luật <code>DENY D1</code> vẫn đè lên <code>A5</code> và chặn đứng truy cập vào <code>labflow.payments.events</code> ở #8. Và nhờ <code>allow.everyone.if.no.acl.found=false</code>, khi <code>iot-rogue-svc</code> đòi ghi vào topic mới tinh <code>billing.invoices</code> chưa gắn ACL (#9), Kafka lập tức từ chối (<code>Lọt quyền trái phép=0</code>). Ở mục Thực hành phía dưới, bạn sẽ tự bật <code>ALLOW_IF_NO_ACL=true</code> và <code>GRANT_NOTIFY_GROUP=false</code> để tận mắt thấy cả hai lỗi kinh điển!</p>

<h3>5. Cấu hình production thật: Broker Kafka 4.x (KRaft), lệnh CLI, Spring Boot và Node.js (KafkaJS)</h3>
<p><em>(Các tệp cấu hình broker, lệnh CLI và mã client Spring Boot / KafkaJS dưới đây không chạy trong bài — cần cụm Apache Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> kèm chứng chỉ TLS trên máy bạn; cơ chế TLS/mTLS, SCRAM-SHA-512 và StandardAuthorizer tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<h4>5.1. Cấu hình Broker Kafka 4.x KRaft — <code>server.properties</code> (trích đoạn): <code>SASL_SSL</code> + <code>StandardAuthorizer</code></h4>
<pre><code class="language-properties"><span class="tok-comment"># Listener: SASL_SSL cho client &amp; nhân bản broker, SSL (mTLS) cho nhóm controller KRaft</span>
listeners=INTERNAL://0.0.0.0:9093,CONTROLLER://0.0.0.0:9094
advertised.listeners=INTERNAL://kafka-1.internal:9093
listener.security.protocol.map=INTERNAL:SASL_SSL,CONTROLLER:SSL
inter.broker.listener.name=INTERNAL
controller.listener.names=CONTROLLER

<span class="tok-comment"># TLS (Kafka 4.x hỗ trợ thẳng định dạng PEM; hoặc dùng PKCS12)</span>
ssl.keystore.type=PEM
ssl.keystore.location=/etc/kafka/certs/broker.keystore.pem
ssl.truststore.type=PEM
ssl.truststore.location=/etc/kafka/certs/ca.crt
ssl.enabled.protocols=TLSv1.3,TLSv1.2
ssl.endpoint.identification.algorithm=https

<span class="tok-comment"># Bắt buộc mTLS trên cổng CONTROLLER và ánh xạ CN=kafka-broker trong chứng chỉ node -&gt; User:kafka-broker (khớp super.users)</span>
listener.name.controller.ssl.client.auth=required
ssl.principal.mapping.rules=RULE:^CN=([^,]+).*$/$1/,DEFAULT

<span class="tok-comment"># Xác thực SASL/SCRAM-SHA-512 + cấu hình JAAS để broker tự xác thực nội bộ trên INTERNAL</span>
sasl.enabled.mechanisms=SCRAM-SHA-512
sasl.mechanism.inter.broker.protocol=SCRAM-SHA-512
listener.name.internal.scram-sha-512.sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule required username="kafka-broker" password="REDACTED_FROM_VAULT";

<span class="tok-comment"># Phân quyền KRaft (StandardAuthorizer thay cho AclAuthorizer của ZooKeeper cũ)</span>
authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer
super.users=User:kafka-broker;User:kafka-admin
allow.everyone.if.no.acl.found=false
auto.create.topics.enable=false</code></pre>
<p><strong>Hai điểm bắt buộc khi ghép KRaft với <code>StandardAuthorizer</code> trong cấu hình trên:</strong> (1) Vì <code>INTERNAL</code> dùng <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code> cho nhân bản giữa các broker, mỗi broker cần <code>listener.name.internal.scram-sha-512.sasl.jaas.config</code> với <code>ScramLoginModule</code> để tự đăng nhập bằng danh tính <code>kafka-broker</code>. (2) Vì <code>CONTROLLER</code> chạy <code>SSL</code> trong khi <code>allow.everyone.if.no.acl.found=false</code> đang bật, bạn <strong>bắt buộc</strong> đặt <code>listener.name.controller.ssl.client.auth=required</code>; nếu bỏ qua, kết nối giữa controller và broker sẽ mang danh tính <code>User:ANONYMOUS</code> (không nằm trong <code>super.users</code>) và bị <code>StandardAuthorizer</code> chặn đứng! Chứng chỉ keystore của các node cần mang <code>CN=kafka-broker</code> để <code>ssl.principal.mapping.rules</code> ánh xạ gọn thành <code>User:kafka-broker</code> khớp <code>super.users</code> (hoặc khai báo nguyên văn chuỗi DN của chứng chỉ vào <code>super.users</code>).</p>

<h4>5.2. Tạo tài khoản SCRAM-SHA-512 động &amp; cấp ACL quyền tối thiểu (CLI Kafka 4.x)</h4>
<p><strong>Giải bài toán gà-và-trứng khi khởi tạo Kafka 4.x KRaft:</strong> Vì Kafka 4.x không còn ZooKeeper để ghi trực tiếp cấu hình user từ ngoài, bạn chưa thể chạy <code>kafka-configs.sh --bootstrap-server ...</code> qua cổng <code>SASL_SSL</code> nếu cặp tài khoản khởi đầu <code>kafka-broker</code> và <code>kafka-admin</code> chưa tồn tại trong log metadata KRaft. Trước khi khởi động cụm lần đầu, hãy nạp sẵn hai tài khoản SCRAM này ngay bước format ổ lưu trữ bằng <code>kafka-storage.sh format --add-scram</code> (hoặc cách khác: mở một listener admin mTLS tạm có chứng chỉ khớp <code>super.users</code> để đăng nhập tạo user SCRAM rồi mới đóng lại):</p>
<pre><code class="language-bash"><span class="tok-comment"># 0. Nạp cặp tài khoản SCRAM khởi tạo ngay lúc format storage KRaft (giải bài toán gà-và-trứng trước lần bật đầu)</span>
kafka-storage.sh format -t &lt;CLUSTER_ID&gt; -c /etc/kafka/server.properties &#92;
  --add-scram 'SCRAM-SHA-512=[name=kafka-broker,password=REDACTED_FROM_VAULT]' &#92;
  --add-scram 'SCRAM-SHA-512=[name=kafka-admin,password=REDACTED_FROM_VAULT]'

<span class="tok-comment"># 1. Sau khi cụm đã chạy, tạo tài khoản SCRAM-SHA-512 cho từng dịch vụ động trong KRaft (không phải khởi động lại broker!)</span>
kafka-configs.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --alter --add-config 'SCRAM-SHA-512=[iterations=4096,password=REDACTED_FROM_VAULT]' &#92;
  --entity-type users --entity-name labflow-booking-svc

kafka-configs.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --alter --add-config 'SCRAM-SHA-512=[iterations=4096,password=REDACTED_FROM_VAULT]' &#92;
  --entity-type users --entity-name labflow-notify-svc

<span class="tok-comment"># 2. Cấp quyền Producer: labflow-booking-svc chỉ được WRITE các topic tiền tố labflow.bookings.</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-booking-svc &#92;
  --operation Write --topic labflow.bookings. --resource-pattern-type prefixed

<span class="tok-comment"># 3. Cấp quyền Consumer: BẮT BUỘC cấp cả --topic READ LẪN --group READ!</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-notify-svc &#92;
  --operation Read --topic labflow.bookings.events --group labflow-notify

<span class="tok-comment"># 4. Cho phép notify-svc đẩy bản ghi lỗi (poison pill) vào đúng DLT của mình</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --add --allow-principal User:labflow-notify-svc &#92;
  --operation Write --topic labflow.bookings.dlt

<span class="tok-comment"># 5. Kiểm toán danh sách ACL đang gắn lên topic nhạy cảm</span>
kafka-acls.sh --bootstrap-server kafka-1.internal:9093 &#92;
  --command-config /etc/kafka/admin-client.properties &#92;
  --list --topic labflow.payments.events</code></pre>
<p>Khi chạy <code>kafka-acls.sh --list</code> trên máy bạn, Kafka in ra từng tài nguyên khớp (<code>ResourcePattern(resourceType=TOPIC, name=..., patternType=LITERAL|PREFIXED)</code>) kèm danh sách chi tiết <code>(principal=..., host=..., operation=..., permissionType=ALLOW|DENY)</code> để bạn kiểm toán quyền từng dòng.</p>

<h4>5.3. Cấu hình phía ứng dụng: Spring Boot (YAML) &amp; Node.js (KafkaJS)</h4>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot application.yml — SASL_SSL + SCRAM-SHA-512 (đọc mật khẩu từ biến môi trường, KHÔNG viết cứng!)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1.internal:9093,kafka-2.internal:9093
    security:
      protocol: SASL_SSL
    ssl:
      trust-store-type: PEM
      trust-store-location: file:/etc/certs/labflow-ca.crt
    properties:
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.scram.ScramLoginModule required
        username="&#36;{KAFKA_USERNAME}"
        password="&#36;{KAFKA_PASSWORD}";
      ssl.endpoint.identification.algorithm: https</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — SASL_SSL + SCRAM-SHA-512 có xác minh CA nghiêm ngặt</span>
<span class="tok-comment">// Lưu ý: kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc @confluentinc/kafka-javascript cho dự án mới</span>
import fs from 'node:fs';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-svc',
  brokers: ['kafka-1.internal:9093', 'kafka-2.internal:9093'],
  ssl: {
    rejectUnauthorized: true, <span class="tok-comment">// TUYỆT ĐỐI không đặt false trên production!</span>
    ca: [fs.readFileSync('/etc/certs/labflow-ca.crt', 'utf8')],
    <span class="tok-comment">// Nếu dùng mTLS (SSL không SASL), truyền thêm key &amp; cert tại đây:</span>
    <span class="tok-comment">// key: fs.readFileSync('/etc/certs/notify-svc.key', 'utf8'),</span>
    <span class="tok-comment">// cert: fs.readFileSync('/etc/certs/notify-svc.crt', 'utf8'),</span>
  },
  sasl: {
    mechanism: 'scram-sha-512',
    username: process.env.KAFKA_USERNAME!,
    password: process.env.KAFKA_PASSWORD!,
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng chung một "tài khoản toàn quyền" cho mọi microservice, và quên cấp ACL <code>GROUP</code> cho consumer.</strong> Hai lỗi xảy ra ở hầu như mọi đội lần đầu bật bảo mật Kafka: (1) tạo đúng một tài khoản <code>User:backend-app</code> với <code>--operation All --topic '*'</code> (hoặc nhét tài khoản ứng dụng vào <code>super.users</code>) cho "đỡ phải quản lý ACL" — khiến chỉ cần một dịch vụ nhỏ bị chiếm là lộ sạch cả cụm và mất luôn nhật ký kiểm toán; (2) cấp cho consumer quyền <code>READ</code> trên <code>labflow.bookings.events</code> mà quên cấp quyền <code>READ</code> trên consumer group <code>labflow-notify</code>, làm ứng dụng văng <code>GROUP_AUTHORIZATION_FAILED</code> ngay lúc khởi động. Luôn cấp <strong>mỗi microservice một Principal riêng</strong> và cấp cả cặp <code>--topic</code> lẫn <code>--group</code>.</p></div>

<h3>6. "Nếu… thì sao", bài học thực tế từ <code>cuongthai.com</code> &amp; Cloudflare, và góc kẻ xấu</h3>
<p><strong>Các tình huống "Nếu… thì sao" hay gặp khi đi làm:</strong></p>
<ul>
  <li><strong>Nếu bật <code>StandardAuthorizer</code> nhưng tạm để <code>allow.everyone.if.no.acl.found=true</code> "trong lúc chuyển đổi dần" thì sao?</strong> Mọi topic cũ chưa gắn ACL — và mọi topic mới tạo tuần sau (như <code>billing.invoices</code> ở Demo 3) — đều mở toang cho tất cả tài khoản đã đăng nhập! Hãy chạy thử ở staging để gom đủ danh sách ACL trước, hoặc đặt hạn chót cứng chuyển sang <code>false</code> kèm log kiểm toán.</li>
  <li><strong>Nếu chứng chỉ TLS của broker hoặc client hết hạn lúc 2 giờ sáng Chủ nhật thì sao?</strong> Mọi kết nối mới LẪN luồng nhân bản giữa các broker đều sập với <code>SSLHandshakeException</code>; chỉ số <code>UnderReplicatedPartitions</code> dựng đứng (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) và producer ngừng ghi. Bắt buộc tự động hoá xoay chứng chỉ và cảnh báo trước hạn ít nhất 30 ngày.</li>
  <li><strong>Nếu lập trình viên chạy test ở máy cá nhân mà lỡ trỏ nhầm vào tài khoản Kafka production thì sao?</strong> Nhớ lại sự cố thật ngày <strong>10/10/2026</strong> của chính <code>cuongthai.com</code>: chạy dev/test trên máy cá nhân với khoá Cloudflare R2 production đã làm rác test nằm thẳng trên bucket production (phải dọn tay 98 tệp) và gửi email báo cáo thật ra hàng loạt địa chỉ giả. Trên Kafka, hậu quả còn nguy hiểm hơn: consumer chạy trên laptop có thể <strong>giật mất tin nhắn của consumer group production</strong> (làm người dùng thật mất thông báo!), commit offset sai lệch hoặc bơm sự kiện giả vào topic thanh toán. Cách phòng: tách riêng hoàn toàn cụm Dev/Staging/Prod, chặn tường lửa không cho máy dev nối vào cụm prod, và không bao giờ dùng chung mật khẩu giữa các môi trường.</li>
  <li><strong>Góc nhìn quy mô thật (Cloudflare, 19/07/2022):</strong> Trong bài blog kỹ thuật chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare cho biết họ vận hành <strong>14 cụm Kafka riêng biệt (~330 node)</strong> thay vì nhét mọi hệ thống vào chung một cụm lớn. Việc tách riêng cụm theo vùng dữ liệu nhạy cảm (ví dụ cụm thanh toán tách khỏi cụm log phân tích) tạo thêm rào chắn vật lý bên trên ACL.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Mở cổng <code>PLAINTEXT :9092</code> hoặc di chuyển ngang (lateral movement) trong mạng VPC dùng chung:</strong> Một kỹ sư quên tắt cổng <code>9092</code> trần, hoặc kẻ tấn công chiếm được một container web/phân tích ít quan trọng nằm cùng mạng con. Chỉ bằng một lệnh CLI (<code>--from-beginning</code>), kẻ xấu liệt kê toàn bộ topic, hút sạch 7 ngày dữ liệu cá nhân trong <code>labflow.payments.events</code>, thậm chí tự bơm sự kiện giả <code>PaymentConfirmed</code> để lừa dịch vụ giao hàng xuất đơn miễn phí! <strong>Cách phòng:</strong> cấm <code>PLAINTEXT</code> ngoài máy cá nhân, khoá cổng broker trong mạng con riêng/tường lửa, bắt buộc <code>SASL_SSL</code> (hoặc mTLS) + <code>StandardAuthorizer</code> với <code>allow.everyone.if.no.acl.found=false</code>, và đặt <code>auto.create.topics.enable=false</code>.</li>
  <li><strong>Kịch bản giả định 2 — ACL rộng bằng dấu sao (<code>--topic '*'</code>) + nghe lén mật khẩu trên <code>SASL_PLAINTEXT</code>:</strong> Một nhóm bật <code>SASL_PLAINTEXT</code> cùng cơ chế <code>PLAIN</code> vì nghĩ "có mật khẩu là an toàn rồi", hoặc lười nên cấp cho dịch vụ IoT quyền <code>ALLOW ALL</code> trên <code>*</code>. Kẻ xấu nghe lén mạng nội bộ chộp ngay khung <code>PLAIN</code> chứa mật khẩu gốc (đúng như Demo 2 Mục 1), hoặc chiếm dịch vụ IoT rồi nhảy sang đọc topic thanh toán hay xoá sạch topic quan trọng. <strong>Cách phòng:</strong> tuyệt đối không dùng <code>SASL_PLAINTEXT</code> trên production (luôn dùng <code>SASL_SSL</code>), ưu tiên <code>SCRAM-SHA-512</code> hoặc <code>OAUTHBEARER</code>, siết ACL theo quyền tối thiểu kèm rào <code>DENY</code> cứng cho topic nhạy cảm, và giám sát đột biến lỗi <code>AUTHORIZATION_FAILED</code> trong log.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm tưởng bật TLS là dữ liệu trên đĩa Kafka cũng đã được mã hoá ("mã hoá đường truyền" &ne; "mã hoá khi lưu trữ").</strong> TLS chỉ bảo vệ các gói tin lúc đang bay qua socket TCP. Ngay khi broker nhận được bản ghi, nó vẫn ghi nội dung thô vào các tệp segment <code>.log</code> trên ổ đĩa (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>)! Ai lấy được bản chụp ổ đĩa (disk snapshot) hoặc quyền root trên máy broker vẫn đọc được toàn bộ sự kiện. Với dữ liệu cá nhân (PII) hay thanh toán cần tuân thủ bảo mật, phải chồng thêm <strong>mã hoá khi lưu trữ (encryption at rest)</strong> ở tầng ổ đĩa (LUKS, EBS/KMS trên cloud) VÀ, với các trường tối mật (như số căn cước, token), <strong>mã hoá ngay từ tầng ứng dụng</strong> trước khi gửi vào Kafka.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quản lý ACL và Topic bằng mã (GitOps — Terraform / Strimzi / Confluent CLI):</strong> Không ai đăng nhập lên broker production gõ tay <code>kafka-acls.sh</code>. Mỗi microservice khai báo rõ topic mình ghi và topic/group mình đọc trong kho Git; Pull Request cần chủ sở hữu topic và đội bảo mật duyệt, rồi CI tự động đối chiếu và áp dụng ACL.</li>
  <li><strong>Mỗi dịch vụ một danh tính + Cấm chia sẻ mật khẩu qua chat:</strong> Mỗi microservice giữ một tài khoản riêng (<code>User:labflow-booking-svc</code>, <code>User:labflow-notify-svc</code>) cấp từ kho bí mật (Vault, AWS Secrets Manager, Kubernetes External Secrets) — không bao giờ commit vào Git hay dán trong nhóm chat.</li>
  <li><strong>Ưu tiên OAUTHBEARER / IAM hoặc mTLS tự động khi lên quy mô lớn:</strong> Cụm tự vận hành quy mô vừa hay bắt đầu bằng <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code>; các tập đoàn lớn chuyển dần sang <code>OAUTHBEARER</code> (OIDC / AWS MSK IAM, xem <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>) hoặc mTLS xoay chứng chỉ tự động bằng cert-manager để xoá sổ mật khẩu tĩnh.</li>
  <li><strong>Bật nhật ký kiểm toán (Audit Log) &amp; Khoá chặt <code>super.users</code>:</strong> Đẩy tệp <code>kafka-authorizer.log</code> (đặc biệt mọi sự kiện <code>DENY</code> / <code>AUTHORIZATION_FAILED</code>) về hệ thống log tập trung (<a href="/courses/log-tu-a-den-z">Log từ A đến Z</a>, và phát hiện xâm nhập SIEM sẽ học kỹ ở <a href="/courses/blue-team-siem">Blue Team: SIEM</a>). Chỉ tài khoản nhân bản broker và tài khoản cứu hộ khẩn cấp (break-glass) mới được đặt trong <code>super.users</code>.</li>
  <li><strong>Chuyển đổi bảo mật không đứt dịch vụ (Zero-Downtime Migration):</strong> Khi nâng cấp một cụm đang chạy <code>PLAINTEXT</code> lên <code>SASL_SSL</code>, đội vận hành mở thêm một listener mã hoá song song trước, chuyển từng microservice sang cổng mới, đổi <code>inter.broker.listener.name</code> bằng nâng cấp cuốn chiếu (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>), kiểm tra lưu lượng cổng cũ về 0 rồi mới tắt hẳn <code>PLAINTEXT</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Nếu đã bật TLS cho cụm Kafka rồi thì còn cần SASL và ACL không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Vẫn cần (trừ khi bạn dùng mTLS để thay SASL cho bước xác thực — và kể cả khi dùng mTLS vẫn bắt buộc cần ACL!). TLS 1 chiều chỉ mã hoá đường truyền và chứng minh <em>broker</em> là thật; nó không hề biết client là ai (ai kết nối vào cũng là <code>User:ANONYMOUS</code>). Bạn cần <strong>SASL</strong> (hoặc <strong>mTLS</strong>) để xác thực client thành một Principal, và cần <strong>ACL</strong> để giới hạn Principal đó chỉ được đọc/ghi đúng topic và consumer group của mình (tương tự tách biệt xác thực vs phân quyền ở <a href="/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen">API Design 6.2</a>).
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>SASL_PLAINTEXT</code> đi cùng cơ chế <code>PLAIN</code> vẫn nguy hiểm ngay cả trong mạng công ty?" &rarr; Vì <code>PLAIN</code> gửi thẳng tên đăng nhập và mật khẩu không mã hoá trên dây mạng, và toàn bộ dữ liệu nghiệp vụ đều đọc trộm được nếu một máy trong mạng nội bộ bị chiếm.
    <br><em>Lỗi trả lời hay gặp:</em> Nghĩ rằng "bật TLS là đủ bảo mật toàn diện" hoặc nhầm TLS (mã hoá đường truyền) với mã hoá ổ đĩa (at rest).</li>
  <li><strong>[Junior] "Bạn đã cấp <code>ALLOW READ</code> cho <code>User:labflow-notify-svc</code> trên topic <code>labflow.bookings.events</code>, nhưng consumer khởi động vẫn báo lỗi không đủ quyền. Nguyên nhân là gì?"</strong>
    <br><em>Câu trả lời mẫu:</em> Gần như chắc chắn là <strong>thiếu ACL cho <code>GROUP</code></strong>! Một Kafka consumer muốn tham gia consumer group và commit offset thì bắt buộc phải có <code>ALLOW READ</code> trên <strong>cả hai</strong> tài nguyên: <code>TOPIC</code> (<code>labflow.bookings.events</code>) <strong>và</strong> <code>GROUP</code> (<code>labflow-notify</code>). Nếu consumer còn đẩy tin lỗi vào Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>), nó cần thêm <code>ALLOW WRITE</code> trên topic DLT đó.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Kafka phải tách riêng quyền <code>TOPIC</code> và quyền <code>GROUP</code>?" &rarr; Để ngăn dịch vụ của đội này vô tình hoặc cố tình tham gia nhầm vào consumer group của đội khác rồi cướp tin nhắn và làm hỏng committed offset của họ!
    <br><em>Lỗi trả lời hay gặp:</em> Hoảng lên cấp luôn <code>--operation All --topic '*' --group '*'</code> thay vì thêm đúng một dòng ACL <code>--group</code> còn thiếu.</li>
  <li><strong>[Mid-level, 1–2 năm] "So sánh <code>SCRAM-SHA-512</code>, <code>mTLS</code> và <code>OAUTHBEARER</code> cho xác thực Kafka 4.x — và giải thích bật TLS ảnh hưởng thế nào tới hiệu năng broker?"</strong>
    <br><em>Câu trả lời mẫu:</em> <code>SCRAM-SHA-512</code> (trong <code>SASL_SSL</code>) dùng challenge-response PBKDF2 + HMAC nên mật khẩu không bay trên dây và xoay vòng động trong KRaft không cần restart broker — hợp nhất cho cụm tự vận hành. <code>mTLS</code> xác thực bằng chứng chỉ client (mạnh, không mật khẩu, nhưng đòi hỏi tự động hoá PKI/xoay chứng chỉ). <code>OAUTHBEARER</code> nối với IdP tập trung (OIDC/IAM) dùng token ngắn hạn — chuẩn doanh nghiệp lớn. Về hiệu năng: bật TLS buộc broker phải chép byte vào user space để mã hoá nên <strong>bỏ qua cơ chế zero-copy (<code>sendfile()</code>)</strong>, làm CPU broker tăng lên — cần đo tải và theo dõi <code>NetworkProcessorAvgIdlePercent</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao dùng <code>SCRAM-SHA-512</code> rồi vẫn phải bọc trong <code>SASL_SSL</code>?" &rarr; Vì SCRAM chỉ bảo vệ pha bắt tay đăng nhập; không có TLS thì mọi bản ghi Kafka sau đó vẫn chạy trần không mã hoá!
    <br><em>Lỗi trả lời hay gặp:</em> Nói nhầm SCRAM mã hoá luôn nội dung tin nhắn, hoặc quên mất cái giá bỏ qua <code>sendfile()</code>.</li>
  <li><strong>[Senior, 3+ năm] "<code>StandardAuthorizer</code> của Kafka 4.x phân xử luật ACL xung đột theo thứ tự nào, và bạn chuyển đổi một cụm đang chạy <code>PLAINTEXT</code> sang <code>SASL_SSL</code> + ACL mà không đứt dịch vụ (zero-downtime) ra sao?"</strong>
    <br><em>Câu trả lời mẫu:</em> <code>StandardAuthorizer</code> xét đúng 4 bước: (1) <code>super.users</code> luôn qua; (2) bất kỳ luật <code>DENY</code> nào khớp đều thắng <code>ALLOW</code> (cả <code>LITERAL</code> lẫn <code>PREFIXED</code>); (3) có luật <code>ALLOW</code> khớp thì cho qua; (4) nếu tài nguyên chưa có bất kỳ ACL nào thì rơi về <code>allow.everyone.if.no.acl.found</code> (production bắt buộc <code>false</code>). Để chuyển đổi zero-downtime: mở song song listener <code>SASL_SSL</code> bằng nâng cấp cuốn chiếu, tạo sẵn tài khoản SCRAM/OAuth và ACL quyền tối thiểu qua GitOps, chuyển từng client sang cổng <code>SASL_SSL</code>, đổi <code>inter.broker.listener.name</code> qua hai vòng rolling restart, xác nhận lưu lượng cổng <code>9092</code> bằng 0 rồi mới gỡ <code>PLAINTEXT</code> và chốt <code>allow.everyone.if.no.acl.found=false</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu một topic đã có luật <code>ALLOW</code> cho Dịch vụ A, không có luật cho Dịch vụ B, và cụm đang bật <code>allow.everyone.if.no.acl.found=true</code> thì Dịch vụ B có vào được không?" &rarr; <strong>Bị TỪ CHỐI</strong>, vì tài nguyên đó đã có ít nhất một ACL gắn lên nó; cờ <code>allow.everyone.if.no.acl.found=true</code> chỉ mở toang cho những tài nguyên <em>chưa có bất kỳ ACL nào</em> (như topic mới tạo).
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất tắt <code>PLAINTEXT</code> bật <code>SASL_SSL</code> một phát ăn ngay (làm sập sạch client đang chạy) hoặc hiểu nhầm phạm vi của <code>allow.everyone.if.no.acl.found</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>So sánh mTLS với TLS 1 chiều ở Demo 1:</strong> Chạy <code>REQUIRE_CLIENT_CERT=false node chay/kafka-9-2-bao-mat/01-mo-phong-tls-va-mtls-kafka.mjs</code>. Quan sát cả Kịch bản 2, 3 và 4 đều được chấp nhận (<code>Kết nối TLS chấp nhận=3</code>) và MỌI kết nối đều bị gắn <code>principal=User:ANONYMOUS</code> — thấy tận mắt TLS 1 chiều chỉ mã hoá ống dẫn, không hề xác thực được client nếu thiếu mTLS hoặc SASL.</li>
  <li><strong>Đo chi phí CPU của số vòng lặp PBKDF2 ở Demo 2:</strong> Chạy <code>SCRAM_ITERATIONS=16384 node chay/kafka-9-2-bao-mat/02-mo-phong-sasl-scram-va-xac-thuc.mjs</code> và so thời gian bắt tay ở bước <code>[A]</code> với bản mặc định <code>4096</code> vòng (trên máy soạn tăng từ <code>1.37 ms</code> lên <code>4.60 ms</code>). Nghĩ xem điều gì xảy ra nếu 500 microservice nối lại đồng loạt sau khi mạng chớp tắt!</li>
  <li><strong>Tái hiện CẢ HAI lỗi ACL kinh điển ở Demo 3:</strong>
    <ul>
      <li>Chạy trước <code>ALLOW_IF_NO_ACL=true node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code> — kiểm tra yêu cầu #9 (<code>iot-rogue-svc</code> ghi vào topic mới <code>billing.invoices</code>) lập tức lọt qua (<code>Lọt quyền trái phép=1</code>).</li>
      <li>Chạy tiếp <code>GRANT_NOTIFY_GROUP=false node chay/kafka-9-2-bao-mat/03-mo-phong-acl-standard-authorizer.mjs</code> — xác nhận yêu cầu #4 (<code>READ</code> topic) vẫn qua nhưng yêu cầu #5 văng lỗi <code>GROUP_AUTHORIZATION_FAILED</code> (<code>Tác vụ hợp lệ bị lỗi=1</code>).</li>
    </ul>
  </li>
  <li><strong>Chuẩn bị cho Lab Chương 9 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Bài 9.5</a>) — Ma trận ACL quyền tối thiểu cho LabFlow:</strong> Kẻ ra giấy hoặc tệp markdown bảng phân quyền gồm 4 danh tính (<code>labflow-booking-svc</code>, <code>labflow-notify-svc</code>, <code>labflow-iot-svc</code>, <code>labflow-billing-svc</code>) với đúng quyền tối thiểu trên <code>TOPIC</code> + <code>GROUP</code> (kèm 1 rào <code>DENY</code> cứng) cho <code>labflow.bookings.events</code>, <code>labflow.bookings.dlt</code>, <code>labflow.iot.telemetry</code> và <code>labflow.payments.events</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 lệnh chạy biến thể đều ra đúng các mốc thay đổi trên máy bạn (<code>Kết nối TLS chấp nhận=3</code>, thời gian PBKDF2 tăng rõ ở Demo 2, <code>Lọt quyền trái phép=1</code> và <code>GROUP_AUTHORIZATION_FAILED</code> ở Demo 3), và ma trận ACL LabFlow không dùng dấu sao <code>*</code> bừa bãi, có đủ cặp <code>TOPIC</code> + <code>GROUP</code> cho mọi consumer.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TLS / mTLS (Mã hoá đường truyền / Xác thực chứng chỉ 2 chiều)</span><span class="v">TLS mã hoá dữ liệu đang bay; mTLS (<code>ssl.client.auth=required</code>) bắt cả client trình chứng chỉ để xác thực danh tính.</span></div>
  <div class="kv"><span class="k">Keystore vs Truststore (Kho khoá riêng vs Kho CA tin cậy)</span><span class="v">Keystore chứa chứng chỉ + khoá bí mật của chính mình; Truststore chứa chứng chỉ CA dùng để kiểm chứng đầu bên kia.</span></div>
  <div class="kv"><span class="k">SASL (Tầng xác thực cắm-và-chạy)</span><span class="v">Khung xác thực hỗ trợ <code>PLAIN</code>, <code>SCRAM-SHA-512</code>, <code>OAUTHBEARER</code>, <code>GSSAPI</code> (luôn đi cùng TLS qua giao thức <code>SASL_SSL</code>).</span></div>
  <div class="kv"><span class="k">SCRAM-SHA-512 (Thử thách mật khẩu có muối)</span><span class="v">Cơ chế PBKDF2 + HMAC giúp mật khẩu không bao giờ đi qua dây mạng và xoay vòng động trong KRaft không cần restart broker.</span></div>
  <div class="kv"><span class="k">Kafka Principal (Danh tính chủ thể)</span><span class="v">Danh tính sau xác thực gắn với kết nối (vd <code>User:labflow-booking-svc</code> hay <code>User:CN=labflow-booking-service</code>) để ACL xét quyền.</span></div>
  <div class="kv"><span class="k">StandardAuthorizer (Bộ phân quyền KRaft của Kafka 4.x)</span><span class="v">Bộ xét ACL lưu trong <code>__cluster_metadata</code> theo thứ tự: <code>super.users</code> &rarr; <code>DENY</code> &rarr; <code>ALLOW</code> &rarr; mặc định chặn.</span></div>
  <div class="kv"><span class="k">LITERAL vs PREFIXED ACL (Khớp chính xác vs Khớp tiền tố)</span><span class="v"><code>LITERAL</code> khớp đúng một tên tài nguyên (vd <code>labflow.bookings.events</code>); <code>PREFIXED</code> khớp mọi tài nguyên chung đầu tên (vd <code>labflow.bookings.</code>).</span></div>
  <div class="kv"><span class="k"><code>allow.everyone.if.no.acl.found</code> (Cờ mặc định khi chưa có ACL)</span><span class="v">Quyết định cho hay chặn khi tài nguyên chưa có ACL nào — trên production BẮT BUỘC đặt <code>false</code> (fail-closed).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka mặc định (<code>PLAINTEXT</code>) không mã hoá, không xác thực, không phân quyền — trên production phải bảo vệ đủ <strong>cả 3 đường mạng</strong> (Client &harr; Broker, Broker &harr; Broker và KRaft Controller) trong mạng nội bộ riêng.</li>
  <li>Dùng <strong>TLS</strong> để mã hoá đường truyền (nhớ rằng bật TLS làm mất đường tắt zero-copy <code>sendfile()</code> nên cần tính CPU broker và luôn bật kiểm tên máy chủ); kết hợp thêm <strong>mTLS</strong> hoặc <strong>SASL</strong> (<code>SASL_SSL</code>) để xác thực client.</li>
  <li>Với cụm Kafka 4.x tự vận hành, <strong><code>SASL_SSL</code> + <code>SCRAM-SHA-512</code></strong> là mặc định hợp lý nhờ xoay vòng mật khẩu động không cần restart; ở doanh nghiệp lớn ưu tiên <strong><code>OAUTHBEARER</code></strong> (OIDC/IAM) hoặc mTLS tự động; cấm dùng <code>SASL_PLAINTEXT</code> trên production.</li>
  <li>Trong Kafka 4.x (KRaft), <code>StandardAuthorizer</code> xét quyền theo thứ tự nghiêm ngặt: <strong><code>super.users</code> &rarr; <code>DENY</code> thắng <code>ALLOW</code> &rarr; <code>ALLOW</code> &rarr; mặc định chặn</strong> (<code>allow.everyone.if.no.acl.found=false</code>).</li>
  <li>Cấp <strong>mỗi microservice một Principal riêng</strong>, không bao giờ quên cấp cả quyền <code>READ</code> trên <code>TOPIC</code> lẫn <code>GROUP</code> cho consumer, và tách biệt hoàn toàn cụm Dev/Staging/Prod để tránh sự cố test chạm nhầm production.</li>
  <li>TLS chỉ bảo vệ dữ liệu <em>đang bay trên mạng</em> — với dữ liệu cá nhân/thanh toán nhạy cảm cần chồng thêm mã hoá ổ đĩa (at rest — LUKS/KMS) và mã hoá cấp trường từ phía ứng dụng.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Mục Security (TLS, SASL, ACL)</span><span class="lc-sub">Tham chiếu đầy đủ giao thức listener, PEM/PKCS12 keystore, SCRAM-SHA-512, OAUTHBEARER và KRaft StandardAuthorizer.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Bảo mật Apache Kafka</span><span class="lc-sub">Tài liệu thực chiến về mTLS, SASL/SCRAM, phân quyền ACL và chuyển đổi bảo mật không đứt dịch vụ.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring for Apache Kafka — Cấu hình SSL &amp; SASL</span><span class="lc-sub">Hướng dẫn cấu hình YAML Spring Boot cho SASL_SSL, truststore PEM/PKCS12 và module đăng nhập JAAS.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS — Cấu hình SSL &amp; SASL trên Node.js</span><span class="lc-sub">Cách bật xác minh TLS nghiêm ngặt, chứng chỉ mTLS, SCRAM-SHA-512 và OAUTHBEARER cho client Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — <code>node:tls</code> và <code>node:crypto</code></span><span class="lc-sub">Tham chiếu các API socket TLS 1.3, PBKDF2, HMAC và <code>timingSafeEqual</code> chạy thật trong Demo 1 &amp; 2.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Scaling, rebalancing partitions and upgrades|||9.3 — Mở rộng, chia lại partition và nâng cấp",
      slug: "kafka-9-3-mo-rong",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở rộng cụm Apache Kafka 4.x (KRaft) không ngắt dịch vụ: thêm broker và chia lại partition có bóp băng thông (throttle) kèm rack awareness, tháo broker an toàn (decommissioning), và nâng cấp cuốn chiếu từng nút với chốt metadata.version — kiểm chứng bằng 3 mô phỏng Node.js chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Operating Kafka in production</span>
<h2>Scaling, rebalancing partitions, and rolling upgrades without downtime</h2>
<p class="lead">Your LabFlow Kafka cluster has been running smoothly on 3 brokers, monitored (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) and locked down with TLS/SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>). Then exam week hits: disk usage on all 3 brokers crosses 80%, network headroom is almost gone, and security asks you to upgrade the cluster from Kafka 4.1 to 4.4.0 without dropping a single event. Unlike stateless web servers, adding new Kafka brokers does <strong>not</strong> automatically move existing data onto them, and restarting two brokers too fast blocks <code>acks=all</code> writes across the cluster. This lesson gives you the full operational playbook — adding brokers, throttled rack-aware partition reassignment, safe decommissioning, and zero-downtime KRaft rolling upgrades — verified by three runnable Node.js simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 — Two Servers Behind a Load Balancer</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-7-4-sharding">MongoDB 7.4 — Sharding, Chunks and the Balancer</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-10-6-nang-cap-atlas">MongoDB 10.6 — Upgrades and Feature Compatibility Version (FCV)</a>, and <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 — Cluster: 16,384 Slots and Their Cost</a>: you already know how rolling deploys work on stateless app servers, how stateful clusters migrate data chunks/slots across nodes, and why databases gate incompatible format upgrades behind a compatibility version switch. <strong>We will not repeat general load-balancer or database sharding theory here</strong> — instead, this lesson focuses exclusively on Apache Kafka 4.x (KRaft) operations: why adding brokers leaves old partitions untouched, how <code>kafka-reassign-partitions.sh</code> copies gigabytes safely with replication throttling, how <code>broker.rack</code> survives whole-AZ outages, how to drain a broker before decommissioning it, and the two-phase KRaft rolling upgrade with <code>metadata.version</code>.</p></div>

<h3>1. The three scaling axes in Kafka — and why adding new brokers changes nothing at first</h3>
<p><strong>Everyday analogy:</strong> Imagine running a warehouse network with 3 packed warehouses (Brokers <code>B1, B2, B3</code>) holding 36 heavy crates of logbooks (12 partitions &times; replication factor 3). You rent 3 brand-new warehouses next door (<code>B4, B5, B6</code>) and hook them up to the company network. If nobody sends a moving crew to haul existing crates from the old buildings into the new ones, <code>B1, B2, B3</code> remain 100% packed while <code>B4, B5, B6</code> sit completely empty! Only <em>newly created</em> topics will place partitions on <code>B4..B6</code>. Existing topics stay pinned to the old brokers until you run a <strong>Partition Reassignment</strong>.</p>

<p>Before touching a production cluster, separate three concepts that candidates constantly confuse in interviews:</p>
<ul>
  <li><strong>Consumer Group Rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>)</strong> vs <strong>Partition Reassignment (this lesson):</strong> A consumer rebalance only reassigns <em>which consumer instance reads which partition</em> — zero bytes move between broker disks. A partition reassignment physically copies entire log segments across the network from old broker disks to new broker disks.</li>
  <li><strong>Increasing partition count (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>)</strong> vs <strong>Reassigning partitions across brokers (this lesson):</strong> Increasing a topic from 6 to 12 partitions changes <code>hash(key) % N</code> and breaks per-key ordering for existing keys. Reassigning existing partitions from 3 brokers to 6 brokers keeps <code>N</code> <em>unchanged</em> — <strong>zero keys change partition and per-key ordering stays 100% intact</strong>!</li>
  <li><strong>Scale Up (bigger disk/CPU/NIC per broker)</strong> vs <strong>Scale Out (more brokers):</strong> Scaling up is fast when you just need more disk space on cloud volumes, but it hits hardware ceilings and increases the blast radius of a single broker failure. Scaling out spreads leader traffic, disk I/O, and network bandwidth across more machines.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Axis 1 · Consumer Layer</span><span class="lz-v">Symptom: consumer lag grows while broker CPU/disk are idle. Fix: add consumer instances up to the topic's partition count (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 2 · Partition Layer</span><span class="lz-v">Symptom: consumers equal partitions, yet lag keeps growing and brokers still have headroom. Fix: increase partition count (or migrate to a <code>.v2</code> topic if strict key ordering matters — <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 3 · Broker Layer</span><span class="lz-v">Symptom: broker disk &gt; 75–80%, NIC near saturation, or <code>RequestHandlerAvgIdlePercent</code> / <code>NetworkProcessorAvgIdlePercent</code> dropping low (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>). Fix: add brokers + run throttled Partition Reassignment.</span></div>
  <div class="lz-layer"><span class="lz-k">Axis 4 · KRaft Metadata Layer</span><span class="lz-v">Keep 3 or 5 dedicated KRaft controllers (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>). Never scale controller voters linearly with broker count — larger Raft quorums slow metadata commits.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Observed symptom (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>)</th>
      <th>Correct scaling action</th>
      <th>Changes <code>hash(key) % N</code>?</th>
      <th>Main operational risk</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Lag climbs; consumers &lt; partitions; brokers healthy</td>
      <td>Add consumer instances to the group</td>
      <td>No</td>
      <td>Brief cooperative rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>)</td>
    </tr>
    <tr>
      <td>Lag climbs; consumers == partitions; brokers healthy</td>
      <td>Add partitions (or create <code>.v2</code> topic)</td>
      <td><strong>Yes</strong> (breaks key affinity for keyed topics)</td>
      <td>Cannot shrink later; breaks compaction/ordering (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>)</td>
    </tr>
    <tr>
      <td>Broker disk/NIC saturated; URP spikes under peak load</td>
      <td>Add brokers (in multiples of AZ count) + Reassign</td>
      <td><strong>No</strong> (partition count unchanged)</td>
      <td>Unthrottled copy saturates NIC and hurts production latency</td>
    </tr>
    <tr>
      <td>Only 1 broker hot while others are idle</td>
      <td>Check Leader Skew &rarr; Preferred Leader Election (or fix hot key)</td>
      <td>No</td>
      <td>If caused by a hot key (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), moving the partition only moves the hotspot</td>
    </tr>
  </tbody>
</table>

<p><strong>Important 3-AZ sizing rule:</strong> In cloud production across 3 Availability Zones (<code>az-a, az-b, az-c</code>) with <code>replication.factor=3</code> and rack awareness enabled, always scale brokers in <strong>multiples of 3</strong> (<code>3 &rarr; 6 &rarr; 9</code>). If you only add 2 brokers (<code>3 &rarr; 5</code>), two AZs get 2 brokers each while the third AZ still has only 1 broker — to satisfy rack diversity (1 replica per AZ), that lone broker must hold 1 replica of 100% of the partitions (e.g., all 12 replicas in that AZ out of 36 total — double the load of brokers in the other two AZs, with zero relief from its pre-scaling load) and becomes a permanent bottleneck!</p>

<h3>2. Adding brokers &amp; Partition Reassignment: replica copy, throttling, and Preferred Leader</h3>
<p>What actually happens inside Apache Kafka 4.x when you move partitions from <code>B1..B3</code> onto a newly expanded 6-broker cluster <code>B1..B6</code>? The controller never deletes an old replica before the new replica has completely caught up — otherwise you would temporarily lose durability.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Join</span><span class="lz-t">Start new brokers</span><span class="lz-d">Bring up <code>B4, B5, B6</code> with unique <code>node.id</code>, matching <code>cluster.id</code>, identical TLS/SASL/ACL configs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and accurate <code>broker.rack</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Plan</span><span class="lz-t">Generate &amp; audit JSON</span><span class="lz-d">Run <code>kafka-reassign-partitions.sh --generate</code> (or Cruise Control), inspect the JSON plan, and verify every partition spans 3 distinct racks with balanced preferred leaders.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Expand</span><span class="lz-t">Copy with throttle</span><span class="lz-d">Execute with <code>--throttle</code> below network headroom. Temporarily, replica list expands (e.g. <code>[B1,B2,B3]</code> &rarr; <code>[B1,B2,B3,B4,B5]</code>) while new followers fetch full logs from leaders.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Shrink</span><span class="lz-t">Join ISR &amp; drop old</span><span class="lz-d">Once each new replica catches up and enters ISR, the controller removes dropped brokers from the assignment and old segments are deleted from their disks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Finish</span><span class="lz-t">Verify, elect, unthrottle</span><span class="lz-d">Run <code>--verify</code> until complete (which removes throttle), double-check throttles are cleared, then run Preferred Leader Election so leaders spread evenly across <code>B1..B6</code>.</span></div>
</div>

<p><strong>Why throttling is mandatory:</strong> Replication traffic shares the <em>same</em> broker NIC and disk I/O as live producer and consumer traffic. If a broker has a 100 MB/s usable link and live production already consumes 65 MB/s, you only have <strong>35 MB/s of headroom</strong>. Launching an unthrottled reassignment tries to pull gigabytes at maximum speed — blowing past 100 MB/s, starving production requests, spiking tail latency, and potentially kicking healthy followers out of ISR!</p>

<p><strong>Run Demo 1 (measured on macOS arm64, Node v26.8.1 — your machine may differ slightly in timing, while counts are deterministic):</strong> This simulation models our LabFlow cluster expanding from 3 brokers (<code>B1..B3</code>, 12 partitions, <code>RF=3</code>, 600 MB per replica) to 6 rack-aware brokers (<code>B1..B6</code>). It compares four cases: adding brokers without reassigning, unthrottled reassignment, throttled reassignment (<code>30 MB/s</code> &lt; 35 MB/s headroom) + Preferred Leader Election, and the hidden time-bomb of forgetting to remove a tight throttle afterward.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</span>
<span class="tok-comment">// Compare unthrottled copy vs throttled copy against broker link ceiling</span>
for (const [, list] of byDest) {
  const sharePerMove = maxCopyPerBroker / list.length;
  for (const m of list) {
    const sendMb = Math.min(m.remainingMb, sharePerMove * TICK_SEC);
    m.remainingMb = Math.max(0, m.remainingMb - sendMb);
    srcLoad[m.source] = (srcLoad[m.source] ?? 0) + sendMb / TICK_SEC;
  }
}
const totalBw = PROD_TRAFFIC_MB_S + maxSrcCopy;
if (totalBw &gt; BROKER_LINK_MB_S) congestedTicks++;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình cụm: băng thông/broker=100 MB/s | tải production=65 MB/s | headroom=35 MB/s | replica=600 MB

--- Kịch bản A: Thêm B4, B5, B6 vào cụm nhưng KHÔNG reassign ---
  Phân bố replica : {"B1":12,"B2":12,"B3":12,"B4":0,"B5":0,"B6":0}
  Phân bố leader  : {"B1":4,"B2":4,"B3":4,"B4":0,"B5":0,"B6":0}
  =&gt; KẾT LUẬN: B4, B5, B6 giữ 0 replica, 0 leader — cụm cũ vẫn gánh 100% tải cũ!

--- Kịch bản B: Reassign KHÔNG đặt throttle (unthrottled) ---
  Số replica phải chép sang B4..B6 : 18 (10800 MB tổng)
  Ngưỡng throttle cấu hình         : KHÔNG ĐẶT (tối đa đường truyền)
  Thời gian hoàn tất               : 4 nhịp (40 giây)
  Băng thông đỉnh trên broker cũ   : 181.7 MB/s / trần 100 MB/s
  Số nhịp nghẽn traffic production : 4/4

--- Kịch bản C: Reassign CÓ throttle (30 MB/s) + Rack Awareness ---
  Số replica phải chép sang B4..B6 : 18 (10800 MB tổng)
  Ngưỡng throttle cấu hình         : 30 MB/s
  Thời gian hoàn tất               : 12 nhịp (120 giây)
  Băng thông đỉnh trên broker cũ   : 100.0 MB/s / trần 100 MB/s
  Số nhịp nghẽn traffic production : 0/12

--- Cân bằng Preferred Leader sau Kịch bản C ---
  Replica trên 6 broker (rack-aware) : {"B1":6,"B2":6,"B3":6,"B4":6,"B5":6,"B6":6} | vi phạm cùng rack=0
  Leader TRƯỚC Preferred Election    : {"B1":3,"B2":2,"B3":3,"B4":1,"B5":1,"B6":2}
  Leader SAU Preferred Election      : {"B1":2,"B2":2,"B3":2,"B4":2,"B5":2,"B6":2}

--- Hậu quả nếu QUÊN GỠ THROTTLE sau reassignment (1 broker mất kết nối cần đuổi kịp 2400 MB) ---
  Đã gỡ throttle (dùng hết 35 MB/s headroom) : hồi phục URP trong 69 giây
  Quên gỡ throttle (30 MB/s)               : hồi phục URP trong 80 giây
  Quên gỡ throttle chặt ban đêm (5 MB/s)    : hồi phục URP trong 480 giây (chậm gấp 7.0x!)</div>

<p>Read every block of that output carefully:</p>
<ol>
  <li><strong>Scenario A:</strong> Adding 3 brand-new servers left <code>B4, B5, B6</code> at <strong>0 replicas and 0 leaders</strong>.</li>
  <li><strong>Scenario B:</strong> Unthrottled reassignment finished quickly (40 s) — but slammed the old brokers at <strong>181.7 MB/s against a 100 MB/s ceiling</strong>, congesting live production traffic on <strong>4 out of 4 ticks</strong>!</li>
  <li><strong>Scenario C:</strong> Throttling at <code>30 MB/s</code> took 3&times; longer (120 s) — and suffered <strong>0 congested ticks</strong> while cutting disk load per old broker in half (<code>12 &rarr; 6</code> replicas each) with <strong>0 rack violations</strong>. Notice also that right after reassignment finished, leaders were still skewed toward old brokers (<code>B1:3, B3:3</code> vs <code>B4:1, B5:1</code>) until Preferred Leader Election balanced them to <code>2/2/2/2/2/2</code>.</li>
  <li><strong>Forgetting to clear throttle:</strong> Leaving a tight overnight throttle (<code>5 MB/s</code>) behind turned a future 69-second URP recovery into a <strong>480-second (7.0&times; slower)</strong> exposure window where losing one more broker would halt writes!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to remove replication throttles after a reassignment completes.</strong> In Kafka, broker-level throttles (<code>leader.replication.throttled.rate</code> and <code>follower.replication.throttled.rate</code>) and topic-level replica throttles stay active until you clear them (either by running <code>kafka-reassign-partitions.sh --verify</code> after completion or explicitly deleting the dynamic config with <code>kafka-configs.sh</code>). If an engineer closes the terminal as soon as the copy finishes without running <code>--verify</code>, everything looks calm — until three weeks later a broker restarts, tries to catch up at 5 MB/s, stays under-replicated for hours, and turns a routine hiccup into an outage. Always check dynamic broker/topic configs at the end of every reassignment runbook.</p></div>

<h3>3. Decommissioning brokers safely, Rack Awareness, and scaling KRaft Controllers</h3>
<p>Scaling is not only about growing. You will regularly need to <strong>decommission (remove) a broker</strong> — because an instance type is being retired, a disk is failing, or you are shrinking the cluster after a big sales event.</p>

<p><strong>Never simply power off a broker you plan to remove!</strong> Even with <code>RF=3</code> and <code>min.insync.replicas=2</code>, turning off broker <code>B4</code> while it is still assigned to partitions immediately pushes every partition on <code>B4</code> down to 2 replicas (<code>URP &gt; 0</code>) and removes your safety margin. If any other broker fails before you fix the assignment, those partitions fall below <code>min.insync.replicas</code> and reject all <code>acks=all</code> writes! Worse: if any topic had <code>RF=1</code> or if <code>__consumer_offsets</code> lost its remaining replicas, data or consumer offsets go offline.</p>

<p><strong>The 4-step safe Decommissioning procedure:</strong></p>
<ol>
  <li><strong>Reassign every partition off the outgoing broker:</strong> Include both application topics <em>and</em> internal topics (<code>__consumer_offsets</code>, <code>__transaction_state</code>). Use throttling and preserve rack awareness.</li>
  <li><strong>Verify 0 replicas remain:</strong> Run <code>--verify</code> and inspect <code>kafka-topics.sh --describe</code> to confirm the broker ID no longer appears in <em>any</em> partition's <code>Replicas</code> list.</li>
  <li><strong>Stop the broker cleanly:</strong> Send <code>SIGTERM</code> (never <code>kill -9</code>) so Controlled Shutdown finishes cleanly, then remove the host/container and deregister it from monitoring and <code>bootstrap.servers</code> lists.</li>
  <li><strong>Scale KRaft Controllers separately (Kafka 4.x):</strong> Remember from <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a> that production KRaft clusters isolate <strong>3 or 5 dedicated controllers</strong> (<code>process.roles=controller</code>) from brokers (<code>process.roles=broker</code>). You can scale brokers from 3 to 30 without adding controllers. If a controller machine dies and must be replaced on Kafka 4.x using <strong>Dynamic Quorum (KIP-853)</strong>, you use <code>kafka-metadata-quorum.sh add-controller</code> and <code>remove-controller</code> rather than editing static voter lists and restarting every node — <em>note that Dynamic Quorum requires a cluster initialized in dynamic mode and configured with <code>controller.quorum.bootstrap.servers</code></em>; on a <strong>static quorum</strong> configured with <code>controller.quorum.voters</code>, <code>add-controller</code> / <code>remove-controller</code> are not supported.</li>
</ol>

<p><strong>Run Demo 2 (Rack Awareness vs AZ outage, and raw kill vs proper Decommissioning):</strong> Part 1 simulates a full power loss of <code>az-a</code> on a 6-broker cluster (12 partitions, <code>RF=3, min.insync.replicas=2</code>) with and without <code>broker.rack</code>. Part 2 simulates removing <code>B4</code> from a 4-broker cluster when <code>B2</code> suffers an unexpected disk failure right afterward.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</span>
<span class="tok-comment">// Proper decommission: reassign every replica off B4 onto remaining brokers before shutdown</span>
const drained = initial.map((p) =&gt; {
  if (!p.replicas.includes('B4')) return p;
  const missing = ['B1', 'B2', 'B3'].find((b) =&gt; !p.replicas.includes(b));
  return { id: p.id, replicas: p.replicas.map((b) =&gt; (b === 'B4' ? missing : b)) };
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: RF=3 | min.insync.replicas=2 | Vùng (AZ) mất điện=az-a

--- Phần 1: Mất điện toàn bộ 1 Availability Zone (6 broker trên 3 AZ, 12 partition) ---
  [KHÔNG cấu hình broker.rack]
    URP (&gt;0 bản sao mất)            : 8/12 partition
    UnderMinIsr (&lt; 2, TẮC GHI)     : 4/12 partition
    Offline (0 bản sao sống)        : 0/12 partition
  [CÓ cấu hình broker.rack (mỗi bản sao 1 AZ)]
    URP (&gt;0 bản sao mất)            : 12/12 partition
    UnderMinIsr (&lt; 2, TẮC GHI)     : 0/12 partition
    Offline (0 bản sao sống)        : 0/12 partition

--- Phần 2: Decommission broker B4 (sau đó B2 bất ngờ sập đột ngột) ---
  Cách SAI (tắt sống B4 chưa drain):
    Partition vẫn còn dính B4 : 5/6
    Khi B2 sập thêm           : UnderMinIsr=4/6 | Ghi OK=20 | Ghi BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS)=40
  Cách ĐÚNG (drain B4 -&gt; 0 replica -&gt; tắt B4):
    Partition còn dính B4     : 0/6
    Khi B2 sập thêm           : UnderMinIsr=0/6 | Ghi OK=60 | Ghi BỊ TỪ CHỐI=0</div>

<p>Look at Part 1 — it surprises almost every newcomer! With <code>broker.rack</code> configured, losing <code>az-a</code> causes <em>more</em> partitions to report <code>URP</code> (12/12 instead of 8/12) — <strong>and that is exactly what you want!</strong> Because every partition placed exactly 1 replica in <code>az-a</code> and 2 replicas in <code>az-b</code> + <code>az-c</code>, <strong>0 out of 12 partitions hit <code>UnderMinIsr</code></strong>, so production writes never stopped! Without <code>broker.rack</code>, 4/12 partitions accidentally put 2 replicas inside <code>az-a</code> and immediately failed writes. And in Part 2, draining <code>B4</code> to 0 replicas first meant the surprise crash of <code>B2</code> rejected <strong>0 writes</strong> instead of <strong>40/60 writes</strong>.</p>

<h3>4. Rolling Upgrades on Apache Kafka 4.x (KRaft): zero downtime and the rollback gate</h3>
<p><strong>Everyday analogy:</strong> Upgrading a production Kafka cluster is like <strong>servicing one train car at a time while keeping the express train running</strong>. Because every critical topic has 3 replicas (<code>RF=3</code>) and requires 2 in-sync replicas to accept writes (<code>min.insync.replicas=2</code>), you can safely take <strong>exactly one broker</strong> offline at a time. The remaining two brokers keep accepting <code>acks=all</code> writes without interruption — as long as you never touch the next broker until the upgraded one has fully caught up and rejoined ISR (<code>URP == 0</code>).</p>

<p><strong>Prerequisite check — the durability math that decides whether zero-downtime upgrade is even possible:</strong></p>
<table>
  <thead>
    <tr>
      <th>Topic configuration</th>
      <th>Replicas alive when 1 broker restarts</th>
      <th><code>acks=all</code> writes during rolling upgrade?</th>
      <th>Verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RF=3</code>, <code>min.insync.replicas=2</code></td>
      <td>2 (&ge; 2)</td>
      <td><strong>Continue uninterrupted</strong> (0 write errors)</td>
      <td><strong>Production standard</strong> — supports zero-downtime rolling upgrades</td>
    </tr>
    <tr>
      <td><code>RF=3</code>, <code>min.insync.replicas=3</code></td>
      <td>2 (&lt; 3)</td>
      <td><strong>BLOCKED</strong> (<code>NOT_ENOUGH_REPLICAS</code>) on every restart!</td>
      <td>Breaks rolling upgrades — never set <code>min.insync.replicas == RF</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>)</td>
    </tr>
    <tr>
      <td><code>RF=2</code>, <code>min.insync.replicas=2</code></td>
      <td>1 (&lt; 2)</td>
      <td><strong>BLOCKED</strong> on every restart!</td>
      <td>Cannot tolerate even 1 planned restart</td>
    </tr>
    <tr>
      <td><code>RF=1</code>, <code>min.insync.replicas=1</code></td>
      <td>0</td>
      <td><strong>OFFLINE</strong> while broker restarts</td>
      <td>Dev/laptop only</td>
    </tr>
  </tbody>
</table>

<p><strong>The 6-phase KRaft Rolling Upgrade workflow (for example Kafka 4.1 &rarr; 4.4.0):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Pre-flight checks &amp; Staging rehearsal</div><div class="lz-nsub">Read official release notes for deprecated configs, verify JVM/client compatibility, back up configs, and confirm <code>URP == 0</code>, <code>OfflinePartitions == 0</code>, <code>controlled.shutdown.enable=true</code>, and <code>min.insync.replicas &lt; RF</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Upgrade KRaft Controllers one by one</div><div class="lz-nsub">Upgrade standby (follower) controllers first, then the Active Controller last. After each restart, verify quorum health via <code>kafka-metadata-quorum.sh describe --status</code> before moving to the next controller.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Upgrade Brokers one by one (strict URP == 0 gate)</div><div class="lz-nsub">Stop 1 broker cleanly (<code>SIGTERM</code> &rarr; Controlled Shutdown hands off leaders first), swap binary/image to <code>apache/kafka:4.4.0</code>, start it, and <strong>WAIT until <code>URP == 0</code></strong> plus clean logs/metrics before touching the next broker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soak period — rollback window is still OPEN</div><div class="lz-nsub">All nodes now run binary 4.4.0, while <code>metadata.version</code> remains at <code>4.1</code>. Observe latency, CPU, GC, consumer lag, and error logs for hours or days. If a severe bug appears, you can still rolling-downgrade back to 4.1!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rebalance Preferred Leaders</div><div class="lz-nsub">Restarting brokers shifted leadership away from restarted nodes. Run <code>kafka-leader-election.sh --election-type PREFERRED</code> (or let auto leader rebalance settle) so CPU/network load is balanced again.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Finalize metadata.version (Point of No Return)</div><div class="lz-nsub">Only after the soak period is completely green, run <code>kafka-features.sh upgrade --release-version 4.4</code> to unlock new metadata/protocol features. From this moment on, rolling back to 4.1 is blocked because older brokers cannot read the new metadata format.</div></div></div>
</div>

<p><em>Note on ZooKeeper &rarr; KRaft migration:</em> Because Apache Kafka 4.0 (released March 18, 2025) removed ZooKeeper completely, you cannot jump straight from a ZooKeeper cluster to Kafka 4.x. Legacy ZooKeeper clusters must first migrate to KRaft on a supported 3.x bridge release before upgrading to 4.x.</p>

<p><strong>Run Demo 3 (Rolling Upgrade simulation — rushed vs disciplined + <code>metadata.version</code> rollback check):</strong> We simulate upgrading a 3-broker LabFlow cluster (<code>RF=3, min.insync.replicas=2, acks=all</code>) from <code>4.1</code> to <code>4.4.0</code> while producers continuously send 12 events per tick, and each restarted broker needs 3 ticks to catch up to ISR.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</span>
<span class="tok-comment">// Disciplined loop: NEVER stop the next broker until URP drops back to 0</span>
for (const bid of order) {
  if (waitForUrpZero) {
    while (demURP(cum) &gt; 0) {
      tick++;
      const r = chayMotNhip(cum, minIsr);
      totalOk += r.ok; totalRejected += r.rejected;
    }
  }
  pauseErrors += tatBroker(cum, bid, controlledShutdown);
  // ... restart on 4.4.0 and catch up ...
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: RF=3 | min.insync.replicas=2 | acks=all | Tải=12 sự kiện/nhịp | Thời gian bắt kịp ISR=3 nhịp

--- Kịch bản A: Nâng cấp VỘI (không chờ URP=0, tắt đột ngột kiểu kill -9) ---
  Tổng nhịp chạy                    : 8 | Phiên bản cuối=4.4.0,4.4.0,4.4.0
  Sự kiện ghi acks=all THÀNH CÔNG   : 72
  Sự kiện BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS): 24 (nhịp gián đoạn ghi=2)
  Lỗi tạm khựng do tắt đột ngột     : 22

--- Kịch bản B: Nâng cấp KỶ LUẬT (Controlled Shutdown + chờ URP=0 trước mỗi broker) ---
  Tổng nhịp chạy                    : 12 | Phiên bản cuối=4.4.0,4.4.0,4.4.0
  Sự kiện ghi acks=all THÀNH CÔNG   : 144
  Sự kiện BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS): 0 (nhịp gián đoạn ghi=0)
  Lỗi tạm khựng do tắt đột ngột     : 0

--- Kiểm tra cửa quay lui (Rollback) với metadata.version (KRaft 4.x) ---
  1) Trước khi chốt metadata.version (đang ở 4.1) : THÀNH CÔNG: metadata.version vẫn là 4.1, có thể hạ từng broker về 4.1
  2) Sau khi chốt metadata.version (đã lên 4.4)   : TỪ CHỐI: metadata.version đã chốt ở 4.4 &gt; bản cũ 4.1 (không tương thích ngược!)</div>

<p>Compare Scenario A vs Scenario B: trying to "save 4 ticks" by restarting <code>B2</code> while <code>B1</code> was still catching up pushed ISR down to <code>1/3 &lt; 2</code>, causing <strong>24 rejected events (<code>NOT_ENOUGH_REPLICAS</code>)</strong> plus <strong>22 leader-election hiccups</strong> from abrupt kills. Waiting for <code>URP == 0</code> and using Controlled Shutdown took 12 ticks and achieved <strong>144/144 writes succeeded, 0 rejected, 0 hiccups</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>kafka-features.sh upgrade</code> immediately after restarting the last broker.</strong> Many engineers put the metadata upgrade command at the bottom of their Ansible/shell upgrade script so everything finishes in one run. The moment <code>metadata.version</code> advances to the new release, older broker binaries can no longer read the new metadata log records. If a subtle memory leak or client bug surfaces four hours later during peak traffic, your clean rolling rollback is gone! Always separate binary rollout from <code>metadata.version</code> finalization by a real soak period.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>kill -9</code> (or a too-short container <code>stop_grace_period</code>) during rolling restarts.</strong> With <code>controlled.shutdown.enable=true</code>, a broker receiving <code>SIGTERM</code> asks the controller to gracefully migrate all of its partition leaders to in-sync followers <em>before</em> closing sockets — keeping client disruption near zero. If Docker/Kubernetes sends <code>SIGKILL</code> after 10 seconds while a busy broker needs 45 seconds to drain leadership and flush segments, every partition led by that broker experiences an abrupt timeout-based failover and slow recovery on restart. Set generous graceful shutdown timeouts in Docker Compose / Kubernetes (<code>terminationGracePeriodSeconds</code>) — you will configure Pod Disruption Budgets and graceful termination in detail in <a href="/courses/kubernetes">Kubernetes</a>.</p></div>

<h3>5. Real Apache Kafka 4.x CLI commands and resilient client configs (Node.js &amp; Spring Boot)</h3>
<p><em>(The commands and configs below are not executed inside this lesson — they require a multi-broker Kafka 4.x KRaft cluster on your machine, extending <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>; the exact scaling, throttling, rack-awareness, and rolling-upgrade behaviors were verified live in Demos 1–3 above.)</em></p>

<p><strong>1) Broker configuration for a newly added rack-aware KRaft broker (<code>server.properties</code>):</strong></p>
<pre><code class="language-text"><span class="tok-comment"># New Broker 4 joining an existing Kafka 4.4.0 KRaft cluster (AZ: az-a)</span>
process.roles=broker
node.id=4
broker.rack=az-a
<span class="tok-comment"># Dynamic Quorum (KIP-853, cluster initialized in dynamic mode — required for add-controller/remove-controller):</span>
controller.quorum.bootstrap.servers=ctrl-1:9094,ctrl-2:9094,ctrl-3:9094
<span class="tok-comment"># Static quorum alternative (add-controller/remove-controller do NOT work on static quorum):</span>
<span class="tok-comment"># controller.quorum.voters=101@ctrl-1:9094,102@ctrl-2:9094,103@ctrl-3:9094</span>
controlled.shutdown.enable=true
<span class="tok-comment"># Plus identical TLS/SASL/ACL listener settings as brokers 1..3 (Lesson 9.2)</span></code></pre>

<p><strong>2) Full Partition Reassignment workflow with throttle (<code>kafka-reassign-partitions.sh</code>) and Preferred Leader Election:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Step A: Declare topics to move in topics-to-move.json</span>
cat &lt;&lt;'EOF' &gt; topics-to-move.json
{"topics": [{"topic": "labflow.bookings.events"}, {"topic": "labflow.iot.telemetry"}], "version": 1}
EOF

<span class="tok-comment"># Step B: Generate proposed reassignment plan across brokers 1..6</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --topics-to-move-json-file topics-to-move.json --broker-list "1,2,3,4,5,6" --generate

<span class="tok-comment"># Save the "Proposed partition reassignment configuration" output to reassignment.json and review rack diversity!</span>

<span class="tok-comment"># Step C: Execute with a 30 MB/s (30000000 bytes/s) replication throttle</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --reassignment-json-file reassignment.json --throttle 30000000 --execute

<span class="tok-comment"># Step D: Poll --verify until every partition reports "completed successfully" (also clears throttles)</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --reassignment-json-file reassignment.json --verify

<span class="tok-comment"># Step E: Double-check no residual throttles remain on ANY broker ID or topic</span>
<span class="tok-comment"># (--throttle sets per-broker and per-topic dynamic configs, NOT --entity-default!)</span>
kafka-configs.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --entity-type brokers
kafka-configs.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --entity-type topics
kafka-leader-election.sh --bootstrap-server broker-1:9093 --command-config admin.properties --election-type PREFERRED --all-topic-partitions</code></pre>

<p><em>What to look for when running these on your own cluster:</em> <code>--verify</code> prints one status line per partition (<code>is still in progress</code> vs <code>is complete</code>) and prints a confirmation line when broker/topic throttles are removed; the two <code>kafka-configs.sh --describe</code> commands confirm no <code>leader/follower.replication.throttled.rate</code> remains on any broker ID and no <code>leader/follower.replication.throttled.replicas</code> remains on any topic (on large clusters, filter with <code>--entity-name &lt;id/topic&gt;</code>); <code>kafka-topics.sh --describe</code> shows updated <code>Leader</code>, <code>Replicas</code>, and <code>Isr</code> columns.</p>

<p><strong>3) Pre-flight health checks and two-phase KRaft metadata finalization (Kafka 4.x):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Before stopping EACH broker, confirm 0 under-replicated partitions and healthy KRaft quorum</span>
kafka-topics.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server broker-1:9093 --command-config admin.properties describe --status

<span class="tok-comment"># Inspect current metadata.version (still 4.1 during soak period)</span>
kafka-features.sh --bootstrap-server broker-1:9093 --command-config admin.properties describe

<span class="tok-comment"># ONLY after soak period is 100% green: finalize metadata.version to 4.4 (point of no return)</span>
kafka-features.sh --bootstrap-server broker-1:9093 --command-config admin.properties upgrade --release-version 4.4</code></pre>

<p><strong>4) Client configurations that survive rolling upgrades cleanly (Spring Boot &amp; Node.js):</strong> Even a perfect rolling upgrade triggers brief leader handoffs. Clients must list <strong>multiple seed brokers</strong> (never a single hardcoded broker!) and enable retries with sane timeouts so a 1-second leader transition is completely invisible to users:</p>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — resilient across rolling broker restarts</span>
spring:
  kafka:
    bootstrap-servers: broker-1:9093,broker-2:9093,broker-3:9093
    producer:
      acks: all
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
        request.timeout.ms: 30000
        metadata.max.age.ms: 300000
    consumer:
      group-id: labflow-notify-cg
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor</code></pre>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — multiple seed brokers + retry window covering leader handoff</span>
<span class="tok-comment">// (Check KafkaJS maintenance activity on GitHub/npm or consider @confluentinc/kafka-javascript for new Node.js projects)</span>
import { Kafka, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-svc',
  brokers: ['broker-1:9093', 'broker-2:9093', 'broker-3:9093'],
  retry: {
    initialRetryTime: 300,
    retries: 10,
  },
});

const producer = kafka.producer({
  allowAutoTopicCreation: false,
  idempotent: true,
  maxInFlightRequests: 1,
});
await producer.connect();
await producer.send({
  topic: 'labflow.bookings.events',
  acks: -1, // acks=all (required by KafkaJS idempotent producer)
  compression: CompressionTypes.GZIP,
  messages: [{ key: 'room-A201', value: JSON.stringify({ bookingId: 'BK-901' }) }],
});</code></pre>

<p><strong>Important Spring Boot vs. KafkaJS idempotence difference:</strong> In Spring Kafka (Java client), <code>enable.idempotence: true</code> prevents duplicate records when a producer retries across a rolling-upgrade leader handoff (while allowing up to 5 in-flight requests per connection). By contrast, <strong>KafkaJS defaults to <code>idempotent: false</code></strong>: enabling <code>retries: 10</code> without <code>idempotent: true</code> and <code>maxInFlightRequests: 1</code> (paired with <code>acks: -1</code>) can emit duplicate messages if a broker commits a batch and restarts before returning the ACK. Because <code>maxInFlightRequests: 1</code> lowers KafkaJS throughput (and producer idempotence cannot deduplicate retries after an app crash), always pair it with an <strong>idempotent consumer</strong> (deduplicating by event/business ID) for critical workflows.</p>

<h3>6. "What if…", real-world lessons from Cloudflare &amp; cuongthai.com, and the attacker's view</h3>
<p><strong>Four sharp "What if…" operational scenarios:</strong></p>
<ul>
  <li><strong>What if production latency spikes halfway through a reassignment?</strong> You do <em>not</em> have to wait it out or panic. Re-run <code>kafka-reassign-partitions.sh --additional --execute</code> with the same JSON file and a lower <code>--throttle</code> value (it updates the active limit right away; without <code>--additional</code> the tool refuses because a reassignment is already running), or run <code>--cancel</code> to abort remaining moves cleanly.</li>
  <li><strong>What if a broker disk hits 95% right now during peak traffic — should you reassign or reduce retention first?</strong> Reassignment takes time and adds read I/O on the already-stressed broker (plus temporary storage expansion on destination brokers). In an emergency disk crisis, lowering <code>retention.ms</code> or <code>retention.bytes</code> temporarily on large non-critical topics (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) reclaims disk space in minutes — then you add brokers and reassign calmly afterward!</li>
  <li><strong>What if a newly added broker sits in a cluster where clients still hardcode only <code>broker-1:9093</code> in <code>bootstrap.servers</code>?</strong> While <code>broker-1</code> is up, clients still discover <code>B4..B6</code> via metadata refresh. The moment you restart <code>broker-1</code> during a rolling upgrade, any <em>newly starting</em> app pod fails to bootstrap! Always list at least 3 brokers (or a multi-A-record internal DNS name) in <code>bootstrap.servers</code>.</li>
  <li><strong>What if your company operates 100+ brokers — does anyone edit reassignment JSON by hand?</strong> Never. Large teams automate continuous partition balancing, self-healing when a broker dies, and disk/CPU/network goal optimization using tools like <strong>Cruise Control</strong> (originally open-sourced by LinkedIn) or Kubernetes Operators like Strimzi.</li>
</ul>

<p><strong>Real-world scale lesson — Cloudflare (official engineering blog, July 19, 2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare Blog</a>), Cloudflare reported running Kafka in production since 2014 across <strong>14 separate Kafka clusters (~330 nodes across multiple data centers)</strong> rather than one giant 330-node monolith. That illustrates an important scaling ceiling: beyond scaling <em>inside</em> a cluster (3 &rarr; 6 &rarr; 12 brokers), large organizations also scale <em>by splitting clusters</em> by domain or criticality so a rolling upgrade or reassignment storm on one cluster can never take down unrelated workloads.</p>

<div class="note-ct"><strong>Real incidents from cuongthai.com and how they translate directly to Kafka upgrades:</strong>
<ul>
  <li><strong>July 3 &amp; July 6, 2026 (concurrent deploys racing each other) and August 19–20, 2026 (overlapping desktop releases):</strong> Two automatic push-to-<code>main</code> deploy workflows raced on cuongthai.com, causing 500 errors and <code>Exited (137)</code> + orphan containers; later, overlapping release sessions caused 11 version bumps in 4.5 hours. <em>Kafka translation:</em> <strong>Never allow two engineers or two pipelines to run rolling restarts or reassignments concurrently</strong> — if Pipeline A restarts <code>B1</code> while Pipeline B restarts <code>B2</code>, ISR collapses below <code>min.insync.replicas</code> and writes halt immediately! Enforce a single serialized lock/script for cluster operations.</li>
  <li><strong>August 18, 2026 (wrong Alpine/musl Dockerfile):</strong> The backend image built green, pushed green, and swapped green — then entered an infinite crash loop and caused ~7 minutes of 502 API downtime. <em>Kafka translation:</em> "Container started" does not mean "upgrade is healthy". Always rehearse Kafka upgrades on Staging first, upgrade <strong>one canary broker</strong>, and verify real metrics (<code>URP == 0</code>, latency, consumer lag, JVM GC) before continuing the rollout.</li>
</ul>
</div>

<p><strong>The attacker's view (2 hypothetical scenarios — illustrative, not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Reassignment Storm (Internal DoS via over-privileged <code>CLUSTER:ALTER</code>):</strong> An attacker who compromises a CI/CD runner or a developer workstation holding broad Kafka admin credentials repeatedly submits unthrottled partition reassignments shifting terabytes back and forth across all brokers. Every broker's NIC and disk hit 100%, starving real checkout and payment traffic (internal denial of service). <em>Defense:</em> Restrict <code>CLUSTER:ALTER</code> ACLs strictly to a dedicated platform automation principal (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), require peer-reviewed change requests for reassignment plans, and alert on sudden <code>BytesOutPerSec</code> + <code>URP</code> spikes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Misconfigured New Broker ("Backdoor Broker" during urgent scaling):</strong> Under pressure during a flash sale, an engineer manually provisions <code>B4</code> from an outdated template that leaves a <code>PLAINTEXT</code> listener open or sets <code>allow.everyone.if.no.acl.found=true</code>. Once <code>B4</code> joins the cluster and receives reassigned replicas, an intruder inside the VPC reads sensitive topics straight off <code>B4</code> bypassing authentication! <em>Defense:</em> Provision every broker exclusively through Infrastructure as Code templates (you will study this in <a href="/courses/infrastructure-as-code">Infrastructure as Code: Terraform &amp; Ansible</a>) and run an automated security smoke-test against every new broker before assigning it a single partition.</li>
</ul>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>Automated rebalancing (Cruise Control / Strimzi):</strong> Instead of hand-editing JSON reassignment files, platform teams let Cruise Control monitor broker CPU, disk, and network utilization and propose throttled, rack-aware rebalance plans automatically (often requiring human approval for execution on critical clusters).</li>
  <li><strong>Strict Rolling Upgrade runbooks with Abort Criteria:</strong> Every upgrade goes through Dev &rarr; Staging &rarr; Production canary broker &rarr; remaining brokers. The runbook defines explicit abort triggers: if <code>URP</code> stalls, producer p99 latency exceeds SLO, or the canary broker logs unexpected errors, stop immediately and roll back while <code>metadata.version</code> is still on the old release.</li>
  <li><strong>Client version audit before upgrading brokers:</strong> Platform teams inspect broker client-version metrics before a major Kafka upgrade to ensure no legacy microservice is using an unsupported protocol version.</li>
  <li><strong>Dedicated volumes &amp; AZ symmetry:</strong> Brokers run on dedicated data disks (never sharing disk with OS logs or other databases) and scale in multiples of the AZ count (3, 6, 9…) with <code>broker.rack</code> mapped automatically to cloud Availability Zone metadata.</li>
  <li><strong>Post-maintenance hygiene alerts:</strong> Monitoring automatically alerts if any broker or topic still has a replication throttle configured after a maintenance window closes, or if Leader Skew exceeds threshold.</li>
  <li><strong>Managed Kafka alternative:</strong> If your team is small and cannot afford to run throttled reassignments, disk expansions, and KRaft rolling upgrades at 2 AM, you may prefer Managed Kafka (Amazon MSK, Confluent Cloud, Redpanda Cloud) — which we compare honestly in the very next lesson (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>) and deeper in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "We added 3 new brokers to our Kafka cluster, but the old 3 brokers are still at 85% disk usage. Why? And how is Partition Reassignment different from Consumer Rebalance?"</strong><br>
  <em>Short model answer:</em> Kafka does not automatically move existing topic partitions onto newly added brokers; new brokers only receive partitions of newly created topics unless you run Partition Reassignment (<code>kafka-reassign-partitions.sh</code> or Cruise Control). Consumer Rebalance only reassigns which consumer reads which partition (no broker disk copy), whereas Partition Reassignment copies actual log segments across brokers over the network.<br>
  <em>Follow-up "why?" question:</em> "Does reassigning partitions to new brokers break per-key ordering for existing keys?" &rarr; No, because the total number of partitions <code>N</code> does not change, so <code>murmur2(key) % N</code> maps every key to the exact same partition.<br>
  <em>Common mistake:</em> Saying "Kafka automatically rebalances partitions when you add a broker" (confusing Kafka with a stateless load balancer or MongoDB's automatic balancer).</li>

  <li><strong>[Junior] "What precautions must you take when running Partition Reassignment on a busy production cluster?"</strong><br>
  <em>Short model answer:</em> First, calculate remaining network/disk headroom and set a replication throttle (<code>--throttle</code>) strictly below headroom so copying gigabytes does not starve live traffic. Second, preserve rack awareness (<code>broker.rack</code>) so no partition places two replicas in the same AZ. Third, run <code>--verify</code> and confirm throttles are completely removed afterward, then run Preferred Leader Election to eliminate Leader Skew.<br>
  <em>Follow-up "why?" question:</em> "What breaks if you forget to remove the throttle after reassignment?" &rarr; Normal replication and broker crash recovery stay artificially capped at the low throttle rate, so a later broker failure leaves URP stuck for hours.<br>
  <em>Common mistake:</em> Running <code>--execute</code> without <code>--throttle</code>, or forgetting Preferred Leader Election so newly added brokers hold replicas but serve almost no leaders.</li>

  <li><strong>[Mid-level, 1–2 years] "Walk me through a zero-downtime Rolling Upgrade of a 3-broker Kafka 4.x cluster (<code>RF=3, min.insync.replicas=2</code>). What happens if a topic has <code>min.insync.replicas=3</code>?"</strong><br>
  <em>Short model answer:</em> First verify <code>URP == 0</code>, <code>controlled.shutdown.enable=true</code>, and healthy KRaft quorum. Upgrade KRaft controllers one by one (standbys first, Active Controller last), then upgrade brokers strictly one at a time: clean <code>SIGTERM</code> shutdown &rarr; update binary &rarr; start &rarr; wait until <code>URP == 0</code> before touching the next broker. Run Preferred Leader Election afterward, soak on the old <code>metadata.version</code>, and finalize with <code>kafka-features.sh upgrade</code> only when stable. If a topic has <code>min.insync.replicas=3</code> with <code>RF=3</code>, stopping even 1 broker drops ISR to 2 &lt; 3 and blocks all <code>acks=all</code> writes with <code>NOT_ENOUGH_REPLICAS</code>!<br>
  <em>Follow-up "why?" question:</em> "Why wait for <code>URP == 0</code> instead of just waiting for the restarted broker's TCP port 9093 to open?" &rarr; Opening the port only means the JVM started; the broker may still be catching up gigabytes of missed log. Stopping broker 2 before broker 1 rejoins ISR drops ISR to 1 &lt; 2 and halts writes.<br>
  <em>Common mistake:</em> Skipping the <code>URP == 0</code> gate or restarting all brokers in parallel via a careless Docker/Kubernetes rollout.</li>

  <li><strong>[Senior, 3+ years] "Why does Kafka 4.x KRaft separate rolling out new broker binaries from running <code>kafka-features.sh upgrade</code>? And how would you handle a production broker whose disk just hit 95% during peak hours?"</strong><br>
  <em>Short model answer:</em> Separating binary rollout from <code>metadata.version</code> keeps the rollback door open during the soak period: while <code>metadata.version</code> stays on the old version, every node speaks the older metadata format, so you can safely downgrade broker by broker if a regression appears. Once <code>kafka-features.sh upgrade</code> runs, new metadata records cannot be parsed by older binaries (one-way gate). For a broker at 95% disk during peak traffic: do <em>not</em> start an unthrottled reassignment immediately (it adds read I/O and takes time). First relieve acute disk pressure by temporarily shortening <code>retention.ms</code>/<code>retention.bytes</code> on large lower-priority topics (or deleting stale unused topics) to reclaim space quickly; once safe, scale out in AZ multiples and run throttled reassignment (or let Cruise Control rebalance).<br>
  <em>Follow-up "why?" question:</em> "What if the 95% disk spike is caused by a single hot partition from a skewed key?" &rarr; Reassigning that partition to another broker only moves the problem; you must also fix the partition key design or split/migrate the topic (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>).<br>
  <em>Common mistake:</em> Automating <code>kafka-features.sh upgrade</code> inside the same immediate script as the binary restart, or trying to reassign terabytes off a 95%-full broker at peak traffic without relieving disk pressure first.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Break the throttle headroom in Demo 1:</strong> Run <code>THROTTLE_MB_S=60 node chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code> (setting throttle <code>60 MB/s</code> above the <code>35 MB/s</code> headroom). Verify that Scenario C drops from <code>12</code> ticks to <code>6</code> ticks, but peak bandwidth surges to <code>135.0 MB/s / 100 MB/s</code> with <code>6/6</code> congested production ticks — proving why throttle must stay below headroom!</li>
  <li><strong>Test the <code>min.insync.replicas == RF</code> trap in Demo 2 &amp; Demo 3:</strong> Run <code>MIN_ISR=3 node chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</code> and <code>MIN_ISR=3 node chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</code>. Observe that in Demo 2 even rack-aware partitions suffer <code>12/12</code> write outages on a single AZ loss, and in Demo 3 even the disciplined rolling upgrade suffers <code>108</code> rejected writes across <code>9</code> downtime ticks!</li>
  <li><strong>Verify the 3-AZ symmetry rule:</strong> Open <code>chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code> and reason out (or test on a copy) what happens if you only add <code>B4</code> (<code>az-a</code>) and <code>B5</code> (<code>az-b</code>) without <code>B6</code> (<code>az-c</code>) while enforcing 0 rack violations: confirm why <code>B3</code> remains stuck with all <code>12</code> replicas in <code>az-c</code> (1 replica of every partition — double the 6 replicas on each of <code>B1, B4, B2, B5</code>).</li>
  <li><strong>Draft the LabFlow Scaling &amp; Upgrade Runbook (prepares for <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9.5</a>):</strong> Write a short 1-page Markdown runbook for LabFlow's production cluster (<code>labflow.bookings.events</code>, <code>labflow.iot.telemetry</code>, <code>labflow.payments.events</code>) listing: (a) how many brokers to add across 3 AZs, (b) your calculated <code>--throttle</code> value given 100 MB/s links and 65 MB/s peak traffic, (c) the exact <code>URP == 0</code> gate command before each broker restart, and (d) your soak-period duration and abort criteria before running <code>kafka-features.sh upgrade</code>.</li>
</ol>
<p><strong>Done when:</strong> You have reproduced all three environment-variable experiments with exact numbers matching above (<code>6/6</code> congested ticks at <code>THROTTLE_MB_S=60</code>; <code>108</code> rejected writes at <code>MIN_ISR=3</code> in Demo 3), and your LabFlow runbook includes throttle calculation, throttle cleanup verification, Preferred Leader Election, and a two-phase <code>metadata.version</code> gate.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partition Reassignment</span><span class="v">Moving partition replicas from old brokers to new brokers by copying log segments over the network without changing partition count or key ordering.</span></div>
  <div class="kv"><span class="k">Replication Throttling</span><span class="v">Capping inter-broker copy speed (<code>leader/follower.replication.throttled.rate</code>) during reassignment so background copies do not saturate live traffic.</span></div>
  <div class="kv"><span class="k">Rack Awareness (<code>broker.rack</code>)</span><span class="v">Tagging each broker with its physical rack or cloud Availability Zone so Kafka spreads replicas of every partition across separate failure domains.</span></div>
  <div class="kv"><span class="k">Preferred Leader Election</span><span class="v">Restoring leadership of each partition to the first broker in its replica list (<code>kafka-leader-election.sh</code>) to eliminate Leader Skew after scaling or restarts.</span></div>
  <div class="kv"><span class="k">Broker Decommissioning</span><span class="v">Draining 100% of replicas (including internal topics) off an outgoing broker and verifying 0 replicas remain before shutting it down permanently.</span></div>
  <div class="kv"><span class="k">Controlled Shutdown</span><span class="v">Graceful broker stop (<code>controlled.shutdown.enable=true</code>) that hands off partition leadership to in-sync followers before closing connections.</span></div>
  <div class="kv"><span class="k">Rolling Upgrade</span><span class="v">Upgrading controllers and brokers strictly one node at a time, waiting for <code>URP == 0</code> between every restart so <code>acks=all</code> writes never stop.</span></div>
  <div class="kv"><span class="k"><code>metadata.version</code> (KRaft)</span><span class="v">Cluster-wide metadata protocol version finalized via <code>kafka-features.sh upgrade</code> after a soak period — advancing it is a one-way gate that closes rollback.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Adding new brokers to Kafka does <strong>not</strong> automatically migrate existing topic partitions; you must run <strong>Partition Reassignment</strong> (which keeps partition count and per-key ordering intact, unlike adding partitions).</li>
  <li>Always scale brokers in <strong>multiples of your Availability Zone count</strong> (e.g., <code>3 &rarr; 6 &rarr; 9</code>) with <code>broker.rack</code> enabled so a full AZ outage causes 0 <code>UnderMinIsr</code> partitions.</li>
  <li>Always cap reassignment bandwidth with <strong><code>--throttle</code> below network headroom</strong>, verify completion and <strong>clear throttles afterward</strong>, and run <strong>Preferred Leader Election</strong> to remove Leader Skew.</li>
  <li>Never power off a broker you plan to retire without first <strong>decommissioning (draining) all replicas</strong> — including <code>__consumer_offsets</code> — down to 0.</li>
  <li>Zero-downtime <strong>Rolling Upgrades</strong> require <code>min.insync.replicas &lt; replication.factor</code> (standard: <code>RF=3, min.isr=2</code>), <code>controlled.shutdown.enable=true</code>, stopping strictly 1 node at a time, and waiting for <strong><code>URP == 0</code></strong> before touching the next broker.</li>
  <li>In Kafka 4.x KRaft, always separate rolling out new broker binaries from running <code>kafka-features.sh upgrade</code> by a real soak period so you keep a clean rollback window. Next up: <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4 — Managed Kafka (Confluent Cloud, MSK, Redpanda)</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Operations &amp; Upgrading</span><span class="lc-sub">Authoritative reference for expanding clusters, kafka-reassign-partitions.sh, throttling, KRaft rolling upgrades, and kafka-features.sh.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Architecture &amp; Operations Guide</span><span class="lc-sub">Practical guides on cluster scaling, rack awareness, self-balancing / Cruise Control concepts, and rolling maintenance.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real production architecture operating 14 Kafka clusters (~330 nodes) across multiple data centers since 2014.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official guide for configuring resilient Spring Boot producers/consumers across broker restarts and leader handoffs.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Client retry, multi-broker bootstrap, and producer/consumer settings for surviving rolling broker maintenance.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Vận hành Kafka trên production</span>
<h2>Mở rộng cụm, chia lại partition và nâng cấp cuốn chiếu không ngắt dịch vụ</h2>
<p class="lead">Cụm Kafka của dự án LabFlow đang chạy êm trên 3 broker, đã có giám sát (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) và khoá chặt bằng TLS/SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>). Tới tuần thi cuối kỳ ở trường, dung lượng đĩa cả 3 broker vượt 80%, băng thông mạng sát trần, và đội bảo mật yêu cầu nâng cấp cụm từ Kafka 4.1 lên 4.4.0 mà không được mất hay từ chối bất kỳ sự kiện đặt phòng nào. Khác với web server không trạng thái (stateless), việc thêm broker Kafka mới <strong>không tự động chuyển dữ liệu cũ sang máy mới</strong>, còn khởi động lại hai broker quá sát nhau sẽ làm tắc toàn bộ lượt ghi <code>acks=all</code>. Bài này trang bị trọn bộ cẩm nang vận hành: thêm broker, chia lại partition (Partition Reassignment) có bóp băng thông (throttle) và phân bổ theo rack, tháo broker an toàn (decommissioning), và nâng cấp cuốn chiếu (Rolling Upgrade) trên Kafka 4.x KRaft — kiểm chứng bằng 3 mô phỏng Node.js chạy thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 — Hai máy sau bộ cân bằng tải</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-7-4-sharding">MongoDB 7.4 — Sharding, chunk và balancer</a>, <a href="/courses/mongodb/learn?lessonSlug=mgo-10-6-nang-cap-atlas">MongoDB 10.6 — Nâng cấp và Feature Compatibility Version (FCV)</a> và <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 — Cluster: 16.384 ô và cái giá của chúng</a>: bạn đã nắm nguyên lý deploy lần lượt trên server ứng dụng không trạng thái, khái niệm di chuyển mảnh dữ liệu/slot trong cụm có trạng thái, và cách CSDL tách bước nâng mã chạy khỏi chốt phiên bản tương thích. <strong>Bài này không giảng lại kiến thức cân bằng tải hay sharding chung đó</strong> — toàn bộ thời lượng tập trung sâu vào vận hành Apache Kafka 4.x (KRaft): vì sao thêm broker xong cụm cũ vẫn gánh 100% tải, cơ chế chép bản sao và bóp băng thông (throttle) của <code>kafka-reassign-partitions.sh</code>, cách <code>broker.rack</code> sống sót khi mất điện cả một Availability Zone, quy trình rút sạch replica trước khi tháo broker, và nâng cấp cuốn chiếu 2 pha với <code>metadata.version</code>.</p></div>

<h3>1. Ba trục mở rộng trong Kafka — và vì sao thêm broker mới xong cụm vẫn… đứng im</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn đang quản lý 3 nhà kho chứa sổ giao ca đã chất đầy 85% (Broker <code>B1, B2, B3</code>, giữ 36 thùng sổ = 12 partition &times; hệ số nhân bản 3). Bạn thuê thêm 3 nhà kho mới tinh ngay cạnh (<code>B4, B5, B6</code>) và nối đường điện, mạng đầy đủ. Nếu bạn không điều xe tải tới <strong>bốc bớt thùng sổ cũ sang 3 kho mới</strong>, thì <code>B1, B2, B3</code> vẫn chật cứng 100% tải cũ còn <code>B4, B5, B6</code> trống trơn! Các broker mới chỉ tự động nhận partition của những topic <em>tạo mới sau đó</em>. Muốn giảm tải cho topic đang chạy, bạn bắt buộc phải chạy <strong>Partition Reassignment (chia lại vị trí bản sao partition giữa các broker)</strong>.</p>

<p>Trước khi gõ bất kỳ lệnh nào trên production, hãy tách bạch rạch ròi 3 khái niệm mà sinh viên và fresher cực kỳ hay nhầm lẫn khi đi phỏng vấn:</p>
<ul>
  <li><strong>Consumer Group Rebalance (tổ đọc chia lại việc — <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>)</strong> so với <strong>Partition Reassignment (di chuyển bản sao partition giữa các broker — bài này):</strong> Rebalance của consumer group chỉ đổi <em>ai đọc quyển sổ nào</em> — không có byte dữ liệu nào bị chép trên đĩa broker. Còn Partition Reassignment là sao chép thật hàng chục tới hàng trăm GB tệp segment log qua mạng từ đĩa broker cũ sang đĩa broker mới.</li>
  <li><strong>Tăng số partition (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>)</strong> so với <strong>Chuyển partition sang broker khác (bài này):</strong> Tăng topic từ 6 lên 12 partition làm đổi phép chia <code>hash(key) % N</code> và phá thứ tự theo key của các key cũ. Còn chuyển 12 partition hiện có từ 3 broker sang 6 broker giữ nguyên con số <code>N</code> — <strong>không một key nào bị đổi partition và thứ tự theo key được bảo toàn 100%</strong>!</li>
  <li><strong>Mở rộng dọc (Scale Up — tăng CPU/RAM/đĩa cho từng broker)</strong> so với <strong>Mở rộng ngang (Scale Out — thêm broker mới):</strong> Scale up làm nhanh khi đĩa sắp đầy trên cloud volume, nhưng chạm trần phần cứng và tăng bán kính ảnh hưởng khi 1 máy chết. Scale out dàn trải lưu lượng leader, băng thông mạng và đĩa trên nhiều máy hơn.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trục 1 · Tầng Consumer</span><span class="lz-v">Triệu chứng: consumer lag tăng vọt trong khi CPU/đĩa broker vẫn rảnh. Cách xử lý: tăng số instance consumer tối đa bằng số partition (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 2 · Tầng Partition</span><span class="lz-v">Triệu chứng: số consumer đã bằng số partition mà lag vẫn phình, broker vẫn dư tài nguyên. Cách xử lý: tăng số partition (hoặc di trú sang topic <code>.v2</code> nếu cần giữ chặt thứ tự theo key — <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 3 · Tầng Broker</span><span class="lz-v">Triệu chứng: đĩa broker &gt; 75–80%, mạng sát trần, hoặc <code>RequestHandlerAvgIdlePercent</code> / <code>NetworkProcessorAvgIdlePercent</code> tụt sâu (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>). Cách xử lý: thêm broker mới + chạy Partition Reassignment có throttle.</span></div>
  <div class="lz-layer"><span class="lz-k">Trục 4 · Tầng KRaft Controller</span><span class="lz-v">Giữ cố định 3 hoặc 5 nút KRaft controller chuyên biệt (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>). Không tăng số controller theo số broker vì nhóm đồng thuận Raft càng đông thì ghi metadata càng chậm.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Triệu chứng quan sát (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>)</th>
      <th>Hành động mở rộng đúng</th>
      <th>Có đổi <code>hash(key) % N</code>?</th>
      <th>Rủi ro vận hành chính</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Lag tăng; số consumer &lt; số partition; broker rảnh</td>
      <td>Thêm instance consumer vào consumer group</td>
      <td>Không</td>
      <td>Gây 1 nhịp cooperative rebalance ngắn (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>)</td>
    </tr>
    <tr>
      <td>Lag tăng; số consumer == số partition; broker rảnh</td>
      <td>Tăng số partition (hoặc tạo topic <code>.v2</code>)</td>
      <td><strong>Có</strong> (phá ánh xạ key cũ)</td>
      <td>Không giảm lại được; hỏng compaction/thứ tự (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>)</td>
    </tr>
    <tr>
      <td>Đĩa/mạng broker bão hoà; URP nhảy khi cao điểm</td>
      <td>Thêm broker (theo bội số AZ) + Reassign</td>
      <td><strong>Không</strong> (giữ nguyên số partition)</td>
      <td>Sao chép không đặt throttle làm nghẽn mạng production</td>
    </tr>
    <tr>
      <td>Chỉ 1 broker nóng rực, các broker khác nhàn</td>
      <td>Kiểm Leader Skew &rarr; Preferred Leader Election (hoặc kiểm key lệch)</td>
      <td>Không</td>
      <td>Nếu do hot key (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), chuyển partition chỉ dời điểm nóng sang máy khác</td>
    </tr>
  </tbody>
</table>

<p><strong>Quy tắc vàng khi mở rộng cụm 3 Availability Zone (3 AZ):</strong> Trên môi trường production có 3 vùng độc lập (<code>az-a, az-b, az-c</code>) với <code>replication.factor=3</code> và bật <em>rack awareness</em> (nhận biết vị trí tủ máy/vùng), hãy luôn thêm broker theo <strong>bội số của 3</strong> (<code>3 &rarr; 6 &rarr; 9</code>). Nếu bạn chỉ thêm lẻ 2 broker (<code>3 &rarr; 5</code>), hai vùng có 2 máy còn vùng thứ ba chỉ còn 1 máy duy nhất — để giữ đúng mỗi vùng 1 bản sao, máy lẻ đó vẫn phải gánh 1 bản sao của 100% số partition (giữ nguyên toàn bộ 12 bản sao ở AZ đó trên tổng 36 bản sao, gấp đôi các máy ở hai AZ kia) rồi trở thành nút cổ chai đĩa cố hữu!</p>

<h3>2. Thêm broker &amp; Partition Reassignment: cơ chế chép bản sao, bóp băng thông (Throttle) và Preferred Leader</h3>
<p>Bên trong Apache Kafka 4.x thật sự diễn ra chuyện gì khi bạn dời partition từ <code>B1..B3</code> sang cụm 6 broker <code>B1..B6</code>? Controller không bao giờ xoá bản sao cũ trước khi bản sao mới chép xong và bắt kịp — nếu làm vậy bạn sẽ mất tạm thời độ bền dữ liệu.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Gia nhập</span><span class="lz-t">Khởi động broker mới</span><span class="lz-d">Bật <code>B4, B5, B6</code> với <code>node.id</code> duy nhất, cùng <code>cluster.id</code>, đồng bộ cấu hình TLS/SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>) và khai báo đúng <code>broker.rack</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Lập kế hoạch</span><span class="lz-t">Sinh &amp; duyệt file JSON</span><span class="lz-d">Chạy <code>kafka-reassign-partitions.sh --generate</code> (hoặc dùng Cruise Control), soi kỹ file JSON để chắc chắn mỗi partition trải đủ 3 rack và preferred leader chia đều.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Mở rộng</span><span class="lz-t">Chép log kèm throttle</span><span class="lz-d">Chạy <code>--execute</code> kèm <code>--throttle</code> thấp hơn băng thông dư. Tạm thời tập bản sao phình ra (vd <code>[B1,B2,B3]</code> &rarr; <code>[B1,B2,B3,B4,B5]</code>) trong lúc broker mới kéo toàn bộ log từ leader.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Thu gọn</span><span class="lz-t">Vào ISR &amp; xoá bản cũ</span><span class="lz-d">Ngay khi bản sao mới đuổi kịp và gia nhập tập ISR, controller loại broker cũ khỏi danh sách bản sao, rồi broker cũ tự xoá các segment không còn giữ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Khoá sổ</span><span class="lz-t">Kiểm, bầu leader, gỡ throttle</span><span class="lz-d">Chạy <code>--verify</code> cho tới khi báo xong (đồng thời gỡ throttle), kiểm lại lần nữa chắc chắn không còn throttle sót, rồi chạy Preferred Leader Election để dàn đều leader qua <code>B1..B6</code>.</span></div>
</div>

<p><strong>Vì sao bắt buộc phải đặt Throttle (bóp băng thông sao chép):</strong> Lưu lượng sao chép bản sao chạy trên <em>chính card mạng và ổ đĩa</em> đang phục vụ producer/consumer của người dùng thật. Nếu mỗi broker có đường truyền khả dụng 100 MB/s và traffic production đang dùng 65 MB/s, bạn chỉ còn đúng <strong>35 MB/s khoảng trống dư (headroom)</strong>. Nếu chạy reassign mà không đặt throttle, broker mới sẽ kéo hàng chục GB ở tốc độ tối đa — đẩy tổng băng thông vượt 100 MB/s, bóp nghẹt request production, làm độ trễ vọt cao và có thể đá cả follower khoẻ mạnh văng khỏi ISR!</p>

<p><strong>Chạy thử Demo 1 (đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn có thể khác đôi chút về thời gian chạy, còn các số đếm là tất định):</strong> Mô phỏng cụm LabFlow mở rộng từ 3 broker (<code>B1..B3</code>, 12 partition, <code>RF=3</code>, 600 MB/replica) lên 6 broker cân xứng 3 AZ (<code>B1..B6</code>). Chương trình so sánh 4 kịch bản: thêm máy mà không reassign, reassign không throttle, reassign có throttle (<code>30 MB/s</code> &lt; 35 MB/s headroom) + Preferred Leader Election, và hậu quả chí mạng khi quên gỡ throttle sau đó.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</span>
<span class="tok-comment">// Đối chiếu tổng băng thông sao chép + production với trần đường truyền broker</span>
for (const [, list] of byDest) {
  const sharePerMove = maxCopyPerBroker / list.length;
  for (const m of list) {
    const sendMb = Math.min(m.remainingMb, sharePerMove * TICK_SEC);
    m.remainingMb = Math.max(0, m.remainingMb - sendMb);
    srcLoad[m.source] = (srcLoad[m.source] ?? 0) + sendMb / TICK_SEC;
  }
}
const totalBw = PROD_TRAFFIC_MB_S + maxSrcCopy;
if (totalBw &gt; BROKER_LINK_MB_S) congestedTicks++;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình cụm: băng thông/broker=100 MB/s | tải production=65 MB/s | headroom=35 MB/s | replica=600 MB

--- Kịch bản A: Thêm B4, B5, B6 vào cụm nhưng KHÔNG reassign ---
  Phân bố replica : {"B1":12,"B2":12,"B3":12,"B4":0,"B5":0,"B6":0}
  Phân bố leader  : {"B1":4,"B2":4,"B3":4,"B4":0,"B5":0,"B6":0}
  =&gt; KẾT LUẬN: B4, B5, B6 giữ 0 replica, 0 leader — cụm cũ vẫn gánh 100% tải cũ!

--- Kịch bản B: Reassign KHÔNG đặt throttle (unthrottled) ---
  Số replica phải chép sang B4..B6 : 18 (10800 MB tổng)
  Ngưỡng throttle cấu hình         : KHÔNG ĐẶT (tối đa đường truyền)
  Thời gian hoàn tất               : 4 nhịp (40 giây)
  Băng thông đỉnh trên broker cũ   : 181.7 MB/s / trần 100 MB/s
  Số nhịp nghẽn traffic production : 4/4

--- Kịch bản C: Reassign CÓ throttle (30 MB/s) + Rack Awareness ---
  Số replica phải chép sang B4..B6 : 18 (10800 MB tổng)
  Ngưỡng throttle cấu hình         : 30 MB/s
  Thời gian hoàn tất               : 12 nhịp (120 giây)
  Băng thông đỉnh trên broker cũ   : 100.0 MB/s / trần 100 MB/s
  Số nhịp nghẽn traffic production : 0/12

--- Cân bằng Preferred Leader sau Kịch bản C ---
  Replica trên 6 broker (rack-aware) : {"B1":6,"B2":6,"B3":6,"B4":6,"B5":6,"B6":6} | vi phạm cùng rack=0
  Leader TRƯỚC Preferred Election    : {"B1":3,"B2":2,"B3":3,"B4":1,"B5":1,"B6":2}
  Leader SAU Preferred Election      : {"B1":2,"B2":2,"B3":2,"B4":2,"B5":2,"B6":2}

--- Hậu quả nếu QUÊN GỠ THROTTLE sau reassignment (1 broker mất kết nối cần đuổi kịp 2400 MB) ---
  Đã gỡ throttle (dùng hết 35 MB/s headroom) : hồi phục URP trong 69 giây
  Quên gỡ throttle (30 MB/s)               : hồi phục URP trong 80 giây
  Quên gỡ throttle chặt ban đêm (5 MB/s)    : hồi phục URP trong 480 giây (chậm gấp 7.0x!)</div>

<p>Đọc kỹ 4 con số biết nói trong output trên:</p>
<ol>
  <li><strong>Kịch bản A:</strong> Thêm 3 máy mới toanh mà không reassign thì <code>B4, B5, B6</code> vẫn nhận đúng <strong>0 replica và 0 leader</strong>.</li>
  <li><strong>Kịch bản B:</strong> Reassign không đặt throttle chạy xong nhanh (40 giây) — nhưng đẩy băng thông broker cũ vọt lên <strong>181,7 MB/s trên trần 100 MB/s</strong>, làm nghẽn lưu lượng production trong <strong>4/4 nhịp</strong>!</li>
  <li><strong>Kịch bản C:</strong> Đặt throttle <code>30 MB/s</code> mất 120 giây (chậm hơn 3 lần) — đổi lại có <strong>0/12 nhịp nghẽn traffic production</strong>, giảm đúng một nửa dung lượng đĩa trên mỗi broker cũ (<code>12 &rarr; 6</code> replica) và <strong>0 vi phạm cùng rack</strong>. Đặc biệt chú ý: vừa reassign xong, leader vẫn lệch về broker cũ (<code>B1:3, B3:3</code> so với <code>B4:1, B5:1</code>), phải chạy thêm Preferred Leader Election mới chia đều tăm tắp <code>2/2/2/2/2/2</code>.</li>
  <li><strong>Hậu quả quên gỡ throttle:</strong> Để sót mức throttle chặt ban đêm (<code>5 MB/s</code>) biến một ca hồi phục URP bình thường mất 69 giây thành <strong>480 giây (chậm gấp 7,0 lần)</strong> — kéo dài cửa sổ rủi ro mất thêm 1 broker là tắc ghi toàn cụm!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên gỡ bỏ replication throttle sau khi chia lại partition xong.</strong> Trong Kafka, cấu hình động giới hạn băng thông ở cấp broker (<code>leader.replication.throttled.rate</code>, <code>follower.replication.throttled.rate</code>) và cấp topic sẽ <em>tồn tại mãi mãi</em> cho tới khi bạn gỡ nó (bằng cách chạy <code>kafka-reassign-partitions.sh --verify</code> sau khi hoàn tất hoặc xoá tường minh bằng <code>kafka-configs.sh</code>). Nếu kỹ sư thấy đồ thị chép đã xong liền tắt terminal mà quên chạy <code>--verify</code>, cụm vẫn chạy yên bình — cho tới ba tuần sau có một broker khởi động lại, phải đuổi kịp dữ liệu ở tốc độ bò rùa 5 MB/s, giữ trạng thái thiếu bản sao suốt hàng giờ và biến một trục trặc nhỏ thành sự cố diện rộng. Luôn kiểm tra sạch cấu hình throttle ở bước cuối mọi runbook reassign.</p></div>

<h3>3. Tháo broker an toàn (Decommissioning), Rack Awareness và mở rộng KRaft Controller</h3>
<p>Mở rộng không chỉ có chiều tăng. Ngoài thực tế bạn sẽ thường xuyên cần <strong>loại bỏ một broker (Decommissioning)</strong> — để thay máy chủ phần cứng lỗi, nâng đời dòng máy cloud, hoặc thu gọn cụm sau đợt flash sale lớn.</p>

<p><strong>Tuyệt đối không tắt nguồn thẳng một broker sắp tháo!</strong> Kể cả khi topic có <code>RF=3</code> và <code>min.insync.replicas=2</code>, việc tắt sống <code>B4</code> khi nó vẫn đang nằm trong danh sách bản sao của các partition sẽ lập tức đẩy toàn bộ partition đó xuống 2 bản sao (<code>URP &gt; 0</code>), mất sạch lớp đệm dự phòng. Nếu bất kỳ broker nào khác sập thêm trước khi bạn kịp sửa, cụm sẽ tụt dưới <code>min.insync.replicas</code> và từ chối mọi lượt ghi <code>acks=all</code>! Tệ hơn nữa: nếu có topic nào để <code>RF=1</code> hoặc <code>__consumer_offsets</code> mất bản sao cuối, dữ liệu hay mốc offset sẽ ngừng hoạt động ngay.</p>

<p><strong>Quy trình 4 bước tháo broker (Decommission) đúng chuẩn:</strong></p>
<ol>
  <li><strong>Chuyển sạch mọi partition rời khỏi broker sắp tháo:</strong> Nhớ bao gồm cả topic ứng dụng <em>lẫn</em> topic nội bộ của Kafka (<code>__consumer_offsets</code>, <code>__transaction_state</code>). Luôn đặt throttle và giữ rack awareness.</li>
  <li><strong>Xác nhận còn đúng 0 bản sao:</strong> Chạy <code>--verify</code> và đối chiếu <code>kafka-topics.sh --describe</code> để chắc chắn mã broker sắp tháo không còn xuất hiện ở cột <code>Replicas</code> của bất kỳ partition nào.</li>
  <li><strong>Tắt êm rồi mới dọn hạ tầng:</strong> Gửi tín hiệu <code>SIGTERM</code> (không bao giờ dùng <code>kill -9</code>) để Controlled Shutdown hoàn tất, sau đó mới tắt máy/container và xoá địa chỉ máy đó khỏi giám sát và danh sách <code>bootstrap.servers</code>.</li>
  <li><strong>Tách riêng mở rộng KRaft Controller (Kafka 4.x):</strong> Nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>: cụm KRaft production tách riêng <strong>3 hoặc 5 nút controller chuyên trách</strong> (<code>process.roles=controller</code>) khỏi các broker dữ liệu (<code>process.roles=broker</code>). Bạn mở rộng broker từ 3 lên 30 máy mà không cần thêm controller. Khi một máy controller hỏng cần thay thế trên Kafka 4.x theo chế độ <strong>Dynamic Quorum (KIP-853)</strong>, bạn dùng lệnh <code>kafka-metadata-quorum.sh add-controller</code> và <code>remove-controller</code> thay vì sửa cấu hình tĩnh rồi phải khởi động lại cả cụm — <em>lưu ý Dynamic Quorum yêu cầu cụm được khởi tạo ở chế độ dynamic và cấu hình qua <code>controller.quorum.bootstrap.servers</code></em>; còn trên <strong>static quorum</strong> cấu hình bằng <code>controller.quorum.voters</code>, các lệnh <code>add-controller</code> / <code>remove-controller</code> không chạy được.</li>
</ol>

<p><strong>Chạy thử Demo 2 (Rack Awareness khi sập cả 1 AZ, và tắt sống so với Decommission chuẩn):</strong> Phần 1 mô phỏng mất điện toàn bộ vùng <code>az-a</code> trên cụm 6 broker (12 partition, <code>RF=3, min.insync.replicas=2</code>) khi không có và khi có <code>broker.rack</code>. Phần 2 mô phỏng tháo <code>B4</code> khỏi cụm 4 broker, rồi đúng lúc đó <code>B2</code> gặp sự cố đĩa bất ngờ.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</span>
<span class="tok-comment">// Decommission đúng chuẩn: rút sạch mọi bản sao khỏi B4 sang broker còn lại trước khi tắt</span>
const drained = initial.map((p) =&gt; {
  if (!p.replicas.includes('B4')) return p;
  const missing = ['B1', 'B2', 'B3'].find((b) =&gt; !p.replicas.includes(b));
  return { id: p.id, replicas: p.replicas.map((b) =&gt; (b === 'B4' ? missing : b)) };
});</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: RF=3 | min.insync.replicas=2 | Vùng (AZ) mất điện=az-a

--- Phần 1: Mất điện toàn bộ 1 Availability Zone (6 broker trên 3 AZ, 12 partition) ---
  [KHÔNG cấu hình broker.rack]
    URP (&gt;0 bản sao mất)            : 8/12 partition
    UnderMinIsr (&lt; 2, TẮC GHI)     : 4/12 partition
    Offline (0 bản sao sống)        : 0/12 partition
  [CÓ cấu hình broker.rack (mỗi bản sao 1 AZ)]
    URP (&gt;0 bản sao mất)            : 12/12 partition
    UnderMinIsr (&lt; 2, TẮC GHI)     : 0/12 partition
    Offline (0 bản sao sống)        : 0/12 partition

--- Phần 2: Decommission broker B4 (sau đó B2 bất ngờ sập đột ngột) ---
  Cách SAI (tắt sống B4 chưa drain):
    Partition vẫn còn dính B4 : 5/6
    Khi B2 sập thêm           : UnderMinIsr=4/6 | Ghi OK=20 | Ghi BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS)=40
  Cách ĐÚNG (drain B4 -&gt; 0 replica -&gt; tắt B4):
    Partition còn dính B4     : 0/6
    Khi B2 sập thêm           : UnderMinIsr=0/6 | Ghi OK=60 | Ghi BỊ TỪ CHỐI=0</div>

<p>Nhìn Phần 1 — kết quả này làm gần như mọi người mới học bất ngờ! Khi bật <code>broker.rack</code>, mất điện <code>az-a</code> làm số partition báo <code>URP</code> <em>nhiều hơn</em> (12/12 thay vì 8/12) — <strong>nhưng đó lại chính xác là điều tốt!</strong> Vì mỗi partition đặt đúng 1 bản sao ở <code>az-a</code> và 2 bản sao ở <code>az-b</code> + <code>az-c</code>, nên <strong>0/12 partition bị rơi vào <code>UnderMinIsr</code></strong> và hệ thống vẫn nhận ghi bình thường! Ngược lại, không đặt <code>broker.rack</code> khiến 4/12 partition vô tình nhét 2 bản sao cùng vào <code>az-a</code> và lập tức tắc ghi. Còn ở Phần 2, rút sạch <code>B4</code> về 0 bản sao trước khi tắt giúp cụm chịu được cú sập bất ngờ của <code>B2</code> với <strong>0 lượt ghi bị từ chối</strong> thay vì rớt tới <strong>40/60 lượt ghi</strong>.</p>

<h3>4. Nâng cấp cuốn chiếu (Rolling Upgrade) trên Kafka 4.x KRaft: không ngắt dịch vụ và cánh cửa quay lui</h3>
<p><strong>Liên tưởng đời thường:</strong> Nâng cấp cụm Kafka production giống như <strong>bảo dưỡng lần lượt từng toa tàu trong lúc đoàn tàu tốc hành vẫn chạy</strong>. Vì mọi topic quan trọng đều có 3 bản sao (<code>RF=3</code>) và chỉ cần 2 bản sao đồng bộ để nhận ghi (<code>min.insync.replicas=2</code>), bạn có thể tắt đúng <strong>một broker tại một thời điểm</strong>. Hai broker còn lại vẫn nhận ghi <code>acks=all</code> liên tục — miễn là bạn không bao giờ động tới broker tiếp theo trước khi broker vừa nâng đã bắt kịp và quay lại ISR (<code>URP == 0</code>).</p>

<p><strong>Kiểm tra toán học điều kiện tiên quyết — cấu hình quyết định bạn có nâng cấp không downtime được hay không:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cấu hình topic</th>
      <th>Số bản sao còn sống khi tắt 1 broker</th>
      <th>Lượt ghi <code>acks=all</code> lúc nâng cấp cuốn chiếu</th>
      <th>Kết luận</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RF=3</code>, <code>min.insync.replicas=2</code></td>
      <td>2 (&ge; 2)</td>
      <td><strong>Chạy thông suốt</strong> (0 lỗi ghi)</td>
      <td><strong>Chuẩn production</strong> — hỗ trợ nâng cấp cuốn chiếu không downtime</td>
    </tr>
    <tr>
      <td><code>RF=3</code>, <code>min.insync.replicas=3</code></td>
      <td>2 (&lt; 3)</td>
      <td><strong>TẮC GHI</strong> (<code>NOT_ENOUGH_REPLICAS</code>) ở mọi lần restart!</td>
      <td>Phá hỏng rolling upgrade — không bao giờ đặt <code>min.insync.replicas == RF</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>)</td>
    </tr>
    <tr>
      <td><code>RF=2</code>, <code>min.insync.replicas=2</code></td>
      <td>1 (&lt; 2)</td>
      <td><strong>TẮC GHI</strong> ở mọi lần restart!</td>
      <td>Không chịu nổi dù chỉ 1 lần bảo trì có kế hoạch</td>
    </tr>
    <tr>
      <td><code>RF=1</code>, <code>min.insync.replicas=1</code></td>
      <td>0</td>
      <td><strong>OFFLINE</strong> trong suốt thời gian restart</td>
      <td>Chỉ dùng trên máy cá nhân học/dev</td>
    </tr>
  </tbody>
</table>

<p><strong>Quy trình 6 pha nâng cấp cuốn chiếu Kafka 4.x KRaft (ví dụ từ 4.1 lên 4.4.0):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra tiền điều kiện &amp; diễn tập trên Staging</div><div class="lz-nsub">Đọc kỹ release notes tìm cấu hình bị loại bỏ, kiểm tương thích JDK/client, sao lưu cấu hình, và xác nhận <code>URP == 0</code>, <code>OfflinePartitions == 0</code>, <code>controlled.shutdown.enable=true</code> cùng <code>min.insync.replicas &lt; RF</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nâng cấp từng KRaft Controller</div><div class="lz-nsub">Nâng các controller dự phòng (follower) trước, rồi mới nâng Active Controller sau cùng. Sau mỗi nút, kiểm sức khoẻ quorum bằng <code>kafka-metadata-quorum.sh describe --status</code> trước khi đi tiếp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nâng cấp từng Broker (chốt chặn cứng URP == 0)</div><div class="lz-nsub">Tắt êm đúng 1 broker (<code>SIGTERM</code> &rarr; Controlled Shutdown chuyển leader sang follower trước khi dừng), thay binary/ảnh Docker sang <code>apache/kafka:4.4.0</code>, khởi động lại, và <strong>CHỜ cho tới khi <code>URP == 0</code></strong> cộng log/metric sạch rồi mới sang broker kế tiếp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn theo dõi (Soak Period) — cửa quay lui vẫn MỞ</div><div class="lz-nsub">Toàn bộ cụm đã chạy mã 4.4.0 nhưng <code>metadata.version</code> vẫn giữ ở <code>4.1</code>. Theo dõi độ trễ, CPU, GC, consumer lag và log lỗi vài giờ tới vài ngày. Nếu phát hiện lỗi nặng, bạn vẫn quay lui cuốn chiếu về 4.1 được!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cân bằng lại Preferred Leader</div><div class="lz-nsub">Sau chuỗi restart, leader thường dồn lệch sang các broker khởi động sau cùng. Chạy <code>kafka-leader-election.sh --election-type PREFERRED</code> (hoặc đợi cơ chế tự cân bằng) để tải CPU/mạng đều trở lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chốt metadata.version (Điểm một chiều — Point of No Return)</div><div class="lz-nsub">Chỉ khi giai đoạn soak hoàn toàn xanh sạch, chạy <code>kafka-features.sh upgrade --release-version 4.4</code> để mở khoá định dạng/tính năng metadata mới. Từ giây phút này, không thể hạ cấp cuốn chiếu về 4.1 vì broker cũ không đọc được định dạng metadata mới.</div></div></div>
</div>

<p><em>Lưu ý về cụm cũ chạy ZooKeeper:</em> Vì Apache Kafka 4.0 (phát hành 18/03/2025) đã bỏ hẳn ZooKeeper, bạn không thể nâng nhảy cóc từ cụm dùng ZooKeeper lên thẳng Kafka 4.x. Các cụm cũ phải di trú sang KRaft ở một bản cầu nối 3.x được hỗ trợ trước rồi mới nâng tiếp lên 4.x.</p>

<p><strong>Chạy thử Demo 3 (Mô phỏng nâng cấp cuốn chiếu — làm vội so với làm kỷ luật + kiểm cửa quay lui <code>metadata.version</code>):</strong> Chương trình mô phỏng nâng cấp cụm LabFlow 3 broker (<code>RF=3, min.insync.replicas=2, acks=all</code>) từ <code>4.1</code> lên <code>4.4.0</code> trong lúc producer ghi liên tục 12 sự kiện/nhịp, mỗi broker sau khi khởi động lại cần 3 nhịp để bắt kịp ISR.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</span>
<span class="tok-comment">// Vòng lặp kỷ luật: TUYỆT ĐỐI không tắt broker tiếp theo khi URP vẫn &gt; 0</span>
for (const bid of order) {
  if (waitForUrpZero) {
    while (demURP(cum) &gt; 0) {
      tick++;
      const r = chayMotNhip(cum, minIsr);
      totalOk += r.ok; totalRejected += r.rejected;
    }
  }
  pauseErrors += tatBroker(cum, bid, controlledShutdown);
  // ... khởi động lại bản 4.4.0 và chờ bắt kịp ...
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: RF=3 | min.insync.replicas=2 | acks=all | Tải=12 sự kiện/nhịp | Thời gian bắt kịp ISR=3 nhịp

--- Kịch bản A: Nâng cấp VỘI (không chờ URP=0, tắt đột ngột kiểu kill -9) ---
  Tổng nhịp chạy                    : 8 | Phiên bản cuối=4.4.0,4.4.0,4.4.0
  Sự kiện ghi acks=all THÀNH CÔNG   : 72
  Sự kiện BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS): 24 (nhịp gián đoạn ghi=2)
  Lỗi tạm khựng do tắt đột ngột     : 22

--- Kịch bản B: Nâng cấp KỶ LUẬT (Controlled Shutdown + chờ URP=0 trước mỗi broker) ---
  Tổng nhịp chạy                    : 12 | Phiên bản cuối=4.4.0,4.4.0,4.4.0
  Sự kiện ghi acks=all THÀNH CÔNG   : 144
  Sự kiện BỊ TỪ CHỐI (NOT_ENOUGH_REPLICAS): 0 (nhịp gián đoạn ghi=0)
  Lỗi tạm khựng do tắt đột ngột     : 0

--- Kiểm tra cửa quay lui (Rollback) với metadata.version (KRaft 4.x) ---
  1) Trước khi chốt metadata.version (đang ở 4.1) : THÀNH CÔNG: metadata.version vẫn là 4.1, có thể hạ từng broker về 4.1
  2) Sau khi chốt metadata.version (đã lên 4.4)   : TỪ CHỐI: metadata.version đã chốt ở 4.4 &gt; bản cũ 4.1 (không tương thích ngược!)</div>

<p>So sánh Kịch bản A với Kịch bản B: cố "tiết kiệm 4 nhịp" bằng cách tắt luôn <code>B2</code> trong lúc <code>B1</code> chưa kịp quay lại ISR khiến ISR tụt xuống <code>1/3 &lt; 2</code>, làm <strong>24 sự kiện bị từ chối (<code>NOT_ENOUGH_REPLICAS</code>)</strong> cộng thêm <strong>22 lượt tạm khựng bầu leader</strong> do tắt thô bạo. Chờ <code>URP == 0</code> và tắt êm Controlled Shutdown mất 12 nhịp nhưng đạt trọn vẹn <strong>144/144 lượt ghi thành công, 0 bị từ chối, 0 khựng</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>kafka-features.sh upgrade</code> ngay sau khi vừa khởi động lại broker cuối cùng.</strong> Rất nhiều kỹ sư nhét luôn lệnh nâng cấp metadata vào cuối script Ansible/shell để "xong gọn một lèo". Ngay khoảnh khắc <code>metadata.version</code> nhảy lên bản mới, các binary Kafka cũ không thể đọc được các bản ghi metadata mới nữa. Nếu 4 tiếng sau vào giờ cao điểm mới lộ ra lỗi rò rỉ bộ nhớ hoặc lỗi tương thích client, cánh cửa hạ cấp cuốn chiếu đã bị bạn tự tay khoá chặt! Luôn tách bước nâng binary và bước chốt <code>metadata.version</code> bằng một giai đoạn theo dõi ổn định thật sự.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>kill -9</code> (hoặc đặt thời gian chờ tắt container quá ngắn) khi nâng cấp cuốn chiếu.</strong> Với <code>controlled.shutdown.enable=true</code>, khi broker nhận <code>SIGTERM</code> nó sẽ chủ động báo controller chuyển toàn bộ leader partition sang các follower đang đồng bộ <em>trước khi</em> đóng kết nối — giúp client hầu như không cảm thấy gián đoạn. Nếu Docker/Kubernetes nóng vội bắn <code>SIGKILL</code> sau 10 giây trong khi broker bận cần 45 giây để bàn giao leader và đẩy segment xuống đĩa, mọi partition do máy đó dẫn đầu sẽ bị failover đột ngột theo timeout và khởi động lại rất lâu. Hãy cấu hình thời gian tắt êm đủ rộng trong Docker Compose / Kubernetes (<code>terminationGracePeriodSeconds</code>) — bạn sẽ học kỹ Pod Disruption Budget và graceful shutdown ở khoá <a href="/courses/kubernetes">Kubernetes</a>.</p></div>

<h3>5. Lệnh CLI Kafka 4.x thật và cấu hình client bền vững (Node.js &amp; Spring Boot)</h3>
<p><em>(Các lệnh và cấu hình dưới đây không chạy trong bài — cần cụm Kafka 4.x KRaft nhiều broker ở máy bạn, mở rộng từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>; hành vi mở rộng, throttle, rack awareness và nâng cấp cuốn chiếu tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<p><strong>1) Cấu hình broker mới gia nhập cụm KRaft 4.4.0 có gắn rack (<code>server.properties</code>):</strong></p>
<pre><code class="language-text"><span class="tok-comment"># Broker 4 mới gia nhập cụm Kafka 4.4.0 KRaft hiện có (vùng az-a)</span>
process.roles=broker
node.id=4
broker.rack=az-a
<span class="tok-comment"># Dynamic Quorum (KIP-853, cụm khởi tạo chế độ dynamic — bắt buộc nếu dùng add-controller/remove-controller):</span>
controller.quorum.bootstrap.servers=ctrl-1:9094,ctrl-2:9094,ctrl-3:9094
<span class="tok-comment"># Nếu dùng static quorum (KHÔNG chạy được lệnh add-controller/remove-controller):</span>
<span class="tok-comment"># controller.quorum.voters=101@ctrl-1:9094,102@ctrl-2:9094,103@ctrl-3:9094</span>
controlled.shutdown.enable=true
<span class="tok-comment"># Kèm cấu hình listener TLS/SASL/ACL giống hệt các broker 1..3 (Bài 9.2)</span></code></pre>

<p><strong>2) Chuỗi lệnh Partition Reassignment có throttle (<code>kafka-reassign-partitions.sh</code>) và cân bằng Preferred Leader:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Bước A: Khai báo các topic cần dời trong topics-to-move.json</span>
cat &lt;&lt;'EOF' &gt; topics-to-move.json
{"topics": [{"topic": "labflow.bookings.events"}, {"topic": "labflow.iot.telemetry"}], "version": 1}
EOF

<span class="tok-comment"># Bước B: Sinh kế hoạch phân bổ đề xuất trên 6 broker 1..6</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --topics-to-move-json-file topics-to-move.json --broker-list "1,2,3,4,5,6" --generate

<span class="tok-comment"># Lưu phần "Proposed partition reassignment configuration" ra reassignment.json rồi soi kỹ rack!</span>

<span class="tok-comment"># Bước C: Thực thi kèm giới hạn băng thông 30 MB/s (30000000 bytes/s)</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --reassignment-json-file reassignment.json --throttle 30000000 --execute

<span class="tok-comment"># Bước D: Kiểm tra tiến độ bằng --verify tới khi mọi partition hoàn tất (lệnh này đồng thời gỡ throttle)</span>
kafka-reassign-partitions.sh --bootstrap-server broker-1:9093 --command-config admin.properties --reassignment-json-file reassignment.json --verify

<span class="tok-comment"># Bước E: Kiểm lại chắc chắn không còn throttle sót trên BẤT KỲ broker ID hay topic nào</span>
<span class="tok-comment"># (--throttle gắn cấu hình động lên từng broker và từng topic, KHÔNG gắn vào --entity-default!)</span>
kafka-configs.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --entity-type brokers
kafka-configs.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --entity-type topics
kafka-leader-election.sh --bootstrap-server broker-1:9093 --command-config admin.properties --election-type PREFERRED --all-topic-partitions</code></pre>

<p><em>Quan sát khi tự chạy trên máy bạn:</em> <code>--verify</code> in trạng thái từng partition (đang chạy hay đã hoàn tất) kèm dòng xác nhận gỡ throttle khi toàn bộ hoàn thành; hai lệnh <code>kafka-configs.sh --describe</code> xác nhận không còn sót <code>leader/follower.replication.throttled.rate</code> trên bất kỳ broker ID nào và không còn <code>leader/follower.replication.throttled.replicas</code> trên bất kỳ topic nào (ở cụm lớn có thể thu hẹp bằng <code>--entity-name &lt;id/topic&gt;</code>); <code>kafka-topics.sh --describe</code> hiển thị các cột <code>Leader</code>, <code>Replicas</code> và <code>Isr</code> đã cập nhật sang danh sách broker mới.</p>

<p><strong>3) Chốt kiểm tra trước mỗi lần restart broker và chốt <code>metadata.version</code> 2 pha trên Kafka 4.x:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Trước khi tắt MỖI broker, xác nhận 0 partition thiếu bản sao và KRaft quorum khoẻ</span>
kafka-topics.sh --bootstrap-server broker-1:9093 --command-config admin.properties --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server broker-1:9093 --command-config admin.properties describe --status

<span class="tok-comment"># Xem metadata.version hiện tại (vẫn giữ ở 4.1 trong thời gian soak)</span>
kafka-features.sh --bootstrap-server broker-1:9093 --command-config admin.properties describe

<span class="tok-comment"># CHỈ chạy sau giai đoạn soak 100% ổn định: chốt metadata.version lên 4.4 (điểm một chiều)</span>
kafka-features.sh --bootstrap-server broker-1:9093 --command-config admin.properties upgrade --release-version 4.4</code></pre>

<p><strong>4) Cấu hình phía ứng dụng chịu được Rolling Upgrade êm ru (Spring Boot &amp; Node.js):</strong> Dù nâng cấp cuốn chiếu chuẩn tới đâu vẫn có khoảnh khắc bàn giao leader ngắn ngủi. Ứng dụng bắt buộc phải khai báo <strong>nhiều địa chỉ broker mồi (<code>bootstrap.servers</code>)</strong> (không bao giờ chỉ điền 1 máy!) và bật thử lại kèm timeout hợp lý để 1 giây đổi leader hoàn toàn vô hình với người dùng:</p>
<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — bền vững qua các nhịp restart broker</span>
spring:
  kafka:
    bootstrap-servers: broker-1:9093,broker-2:9093,broker-3:9093
    producer:
      acks: all
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
        request.timeout.ms: 30000
        metadata.max.age.ms: 300000
    consumer:
      group-id: labflow-notify-cg
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor</code></pre>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — nhiều broker mồi + cửa sổ retry vượt qua lúc chuyển leader</span>
<span class="tok-comment">// (Nhớ kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc @confluentinc/kafka-javascript cho dự án mới)</span>
import { Kafka, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-svc',
  brokers: ['broker-1:9093', 'broker-2:9093', 'broker-3:9093'],
  retry: {
    initialRetryTime: 300,
    retries: 10,
  },
});

const producer = kafka.producer({
  allowAutoTopicCreation: false,
  idempotent: true,
  maxInFlightRequests: 1,
});
await producer.connect();
await producer.send({
  topic: 'labflow.bookings.events',
  acks: -1, // acks=all (bắt buộc khi bật producer idempotent của KafkaJS)
  compression: CompressionTypes.GZIP,
  messages: [{ key: 'room-A201', value: JSON.stringify({ bookingId: 'BK-901' }) }],
});</code></pre>

<p><strong>Khác biệt quan trọng về idempotence giữa Spring Boot và KafkaJS:</strong> Ở Spring Kafka (Java client), <code>enable.idempotence: true</code> ngăn sinh bản ghi trùng khi producer retry qua khoảnh khắc bàn giao leader lúc nâng cấp cuốn chiếu (vẫn cho phép tới 5 request đang bay trên mỗi kết nối). Trái lại, <strong>KafkaJS mặc định đặt <code>idempotent: false</code></strong>: nếu chỉ bật <code>retries: 10</code> mà không thêm <code>idempotent: true</code> và <code>maxInFlightRequests: 1</code> (đi kèm <code>acks: -1</code>), producer có thể ghi trùng bản ghi khi broker kịp lưu batch nhưng tắt trước lúc trả ACK. Vì <code>maxInFlightRequests: 1</code> làm giảm thông lượng trên KafkaJS (và idempotence ở producer không lọc được lượt gửi lại sau khi tiến trình app crash), với luồng nghiệp vụ quan trọng hãy luôn kết hợp thêm <strong>consumer idempotent</strong> (khử trùng theo mã sự kiện/giao dịch).</p>

<h3>6. "Nếu… thì sao", bài học thực tế từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>
<p><strong>Bốn tình huống "Nếu… thì sao" hay gặp khi trực ca:</strong></p>
<ul>
  <li><strong>Nếu đang chạy reassignment giữa chừng mà thấy độ trễ production tăng vọt?</strong> Bạn không cần ngồi chịu trận. Chạy lại ngay <code>kafka-reassign-partitions.sh --additional --execute</code> với đúng tệp JSON cũ và mức <code>--throttle</code> thấp hơn (giới hạn mới có hiệu lực ngay; thiếu <code>--additional</code> thì công cụ từ chối vì đang có một đợt reassign chạy dở), hoặc chạy <code>--cancel</code> để huỷ gọn các đợt di chuyển còn lại.</li>
  <li><strong>Nếu đĩa trên 1 broker đã chạm 95% ngay giữa giờ cao điểm — nên reassign đi hay giảm retention trước?</strong> Reassignment mất nhiều thời gian và còn tăng thêm lượt đọc đĩa trên đúng broker đang nghẽn (cộng thêm phình dung lượng tạm ở máy đích). Trong tình huống khẩn cấp sắp đầy đĩa, giảm tạm <code>retention.ms</code> hoặc <code>retention.bytes</code> trên các topic ít quan trọng (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) giải phóng đĩa chỉ trong vài phút — sau khi qua cơn nguy hiểm mới bình tĩnh thêm broker và reassign!</li>
  <li><strong>Nếu đã thêm broker mới nhưng ứng dụng cũ vẫn chỉ ghi cứng 1 địa chỉ <code>broker-1:9093</code> trong <code>bootstrap.servers</code>?</strong> Lúc <code>broker-1</code> còn sống thì app vẫn tự phát hiện ra <code>B4..B6</code> qua metadata. Nhưng đúng khoảnh khắc bạn tắt <code>broker-1</code> để nâng cấp cuốn chiếu, mọi instance ứng dụng vừa khởi động mới sẽ chết kết nối ngay! Luôn điền ít nhất 3 broker (hoặc tên miền DNS nội bộ trỏ nhiều bản ghi A) vào <code>bootstrap.servers</code>.</li>
  <li><strong>Nếu công ty vận hành hơn 100 broker thì ai ngồi sửa tay file JSON reassignment?</strong> Không ai làm tay cả. Ở quy mô lớn, đội hạ tầng dùng công cụ tự động cân bằng như <strong>Cruise Control</strong> (do LinkedIn mở mã nguồn) hoặc các Operator trên Kubernetes như Strimzi để tự tính toán kế hoạch di chuyển theo CPU, đĩa và mạng.</li>
</ul>

<p><strong>Bài học quy mô thật từ Cloudflare (blog kỹ thuật chính thức, 19/07/2022):</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare Blog</a>), Cloudflare chia sẻ họ vận hành Kafka production từ năm 2014 trên <strong>14 cụm Kafka riêng biệt (~330 node trải nhiều trung tâm dữ liệu)</strong> thay vì dồn hết vào một cụm khổng lồ 330 node. Điều này minh hoạ một nguyên lý mở rộng quan trọng: ngoài mở rộng <em>bên trong cụm</em> (3 &rarr; 6 &rarr; 12 broker), các tổ chức lớn còn mở rộng bằng cách <strong>tách cụm theo miền nghiệp vụ</strong> để một đợt nâng cấp hoặc reassignment trên cụm này không bao giờ đe doạ dịch vụ khác.</p>

<div class="note-ct"><strong>Sự cố thật trên cuongthai.com và bài học soi chiếu thẳng sang vận hành Kafka:</strong>
<ul>
  <li><strong>03/07/2026 &amp; 06/07/2026 (hai quy trình deploy đua nhau) và 19–20/08/2026 (nhiều phiên phát hành app desktop chồng nhau):</strong> Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau gây lỗi 500 và container <code>Exited (137)</code> kèm container mồ côi; sau đó nhiều phiên phát hành chạy chồng gây 11 lần tăng phiên bản trong 4,5 giờ. <em>Áp sang Kafka:</em> <strong>Tuyệt đối không cho phép hai người hay hai pipeline chạy nâng cấp hoặc reassign chồng lên nhau</strong> — nếu luồng A tắt <code>B1</code> trong lúc luồng B tắt <code>B2</code>, ISR lập tức tụt dưới <code>min.insync.replicas</code> và cụm tắc ghi ngay! Mọi thao tác cụm phải đi qua một khoá/script tuần tự duy nhất.</li>
  <li><strong>18/08/2026 (dựng ảnh backend nhầm Dockerfile nền Alpine/musl):</strong> Ảnh dựng xanh, đẩy xanh, tráo xanh nhưng chạy thật thì khởi động lại vô tận làm API chết 502 khoảng bảy phút. <em>Áp sang Kafka:</em> "Container đã lên" chưa có nghĩa là "bản nâng cấp chạy ngon". Luôn diễn tập nâng cấp Kafka ở Staging trước, nâng <strong>1 broker thăm dò (canary)</strong> và soi chỉ số thật (<code>URP == 0</code>, độ trễ, lag, JVM GC) trước khi tiếp tục các broker còn lại.</li>
</ul>
</div>

<p><strong>Góc kẻ xấu (2 kịch bản giả định — minh hoạ rủi ro vận hành, không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Bão Reassignment (DoS nội bộ qua quyền <code>CLUSTER:ALTER</code> bị lộ):</strong> Kẻ tấn công chiếm được một máy chạy CI/CD hoặc máy dev có quyền quản trị cụm, rồi liên tục đẩy lệnh reassign không đặt throttle chuyển đi chuyển lại hàng TB dữ liệu giữa các broker. Card mạng và ổ đĩa cả cụm chạm trần 100%, bóp chết lưu lượng thanh toán và đặt hàng thật (tấn công từ chối dịch vụ từ bên trong). <em>Cách phòng:</em> Giới hạn chặt ACL <code>CLUSTER:ALTER</code> chỉ cho tài khoản tự động hoá vận hành chuyên biệt (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), yêu cầu duyệt chéo (peer review) kế hoạch reassign, và đặt cảnh báo đột biến <code>BytesOutPerSec</code> + <code>URP</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Kịch bản giả định 2 — "Broker cửa hậu" cấu hình lỗi khi mở rộng gấp:</strong> Giữa cơn bão tải flash sale, kỹ sư dựng tay <code>B4</code> từ một file mẫu cũ quên bật listener <code>SASL_SSL</code> hoặc để <code>allow.everyone.if.no.acl.found=true</code>. Ngay khi <code>B4</code> gia nhập cụm và nhận bản sao partition nhạy cảm, kẻ đột nhập trong VPC kết nối thẳng vào <code>B4</code> đọc trộm dữ liệu mà qua mặt hoàn toàn hàng rào bảo mật! <em>Cách phòng:</em> Mọi broker chỉ được dựng bằng Hạ tầng bằng mã — Infrastructure as Code (sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code: Terraform &amp; Ansible</a>) và phải vượt qua bài kiểm tra bảo mật tự động trước khi được gán bất kỳ partition nào.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tự động cân bằng bằng Cruise Control hoặc Strimzi Operator:</strong> Thay vì sửa tay file JSON reassignment trên cụm hàng chục máy, đội nền tảng để Cruise Control tự đo CPU, đĩa, mạng từng broker và đề xuất kế hoạch cân bằng có throttle, tuân thủ rack awareness (thường có bước kỹ sư bấm duyệt trước khi thực thi trên cụm trọng yếu).</li>
  <li><strong>Runbook nâng cấp cuốn chiếu có tiêu chí dừng khẩn cấp (Abort Criteria):</strong> Mọi đợt nâng cấp đi đúng chuỗi Dev &rarr; Staging &rarr; 1 broker canary trên Production &rarr; các broker còn lại. Runbook ghi rõ ngưỡng dừng: nếu <code>URP</code> không giảm, p99 độ trễ producer vượt SLO hoặc broker canary báo lỗi lạ, dừng ngay và quay lui khi <code>metadata.version</code> vẫn còn ở bản cũ.</li>
  <li><strong>Kiểm kê phiên bản client trước khi nâng broker:</strong> Đội vận hành rà chỉ số phiên bản client đang kết nối để chắc chắn không còn microservice cũ kỹ nào dùng giao thức sắp bị Kafka mới bỏ hỗ trợ.</li>
  <li><strong>Ổ đĩa dữ liệu riêng và đối xứng theo AZ:</strong> Broker luôn gắn đĩa riêng cho thư mục log Kafka (không đặt chung ổ chứa log hệ điều hành hay CSDL khác) và mở rộng theo bội số AZ (3, 6, 9…) với <code>broker.rack</code> tự động gắn theo metadata vùng cloud.</li>
  <li><strong>Cảnh báo vệ sinh sau bảo trì:</strong> Hệ thống giám sát tự động cảnh báo nếu sau cửa sổ bảo trì vẫn còn sót cấu hình replication throttle trên broker/topic hoặc tỉ lệ Leader Skew vượt ngưỡng.</li>
  <li><strong>Phương án Kafka dịch vụ (Managed Kafka):</strong> Với đội kỹ sư nhỏ không đủ người trực đêm xử lý reassignment có throttle, mở rộng đĩa hay nâng cấp cuốn chiếu KRaft, nhiều công ty chọn thuê Managed Kafka (Amazon MSK, Confluent Cloud, Redpanda Cloud) — ta sẽ so sánh sòng phẳng chi phí và đánh đổi ở ngay <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a> và đi sâu bài bản hơn ở khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Team vừa thêm 3 broker mới vào cụm Kafka nhưng 3 broker cũ vẫn đầy 85% đĩa. Vì sao? Và Partition Reassignment khác gì Consumer Rebalance?"</strong><br>
  <em>Trả lời mẫu ngắn:</em> Kafka không tự động dời partition của các topic cũ sang broker mới; broker mới chỉ tự nhận partition của topic tạo sau đó trừ khi ta chạy Partition Reassignment (<code>kafka-reassign-partitions.sh</code> hoặc Cruise Control). Consumer Rebalance chỉ chia lại quyền đọc giữa các consumer trong nhóm (không chép dữ liệu trên đĩa broker), còn Partition Reassignment sao chép thật các tệp segment log qua mạng giữa đĩa các broker.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Chuyển partition sang broker mới có làm vỡ thứ tự theo key của các sự kiện cũ không?" &rarr; Không, vì tổng số partition <code>N</code> không đổi nên công thức <code>murmur2(key) % N</code> vẫn đưa mọi key vào đúng partition cũ.<br>
  <em>Lỗi hay gặp:</em> Trả lời "thêm broker thì Kafka tự chia lại dữ liệu cho đều" (nhầm Kafka với load balancer không trạng thái hoặc balancer tự động của MongoDB).</li>

  <li><strong>[Junior] "Khi chạy Partition Reassignment trên cụm production đang có tải, cần cẩn thận những gì? Quên gỡ throttle sau khi xong thì sao?"</strong><br>
  <em>Trả lời mẫu ngắn:</em> Thứ nhất, tính phần băng thông dư (headroom) và đặt <code>--throttle</code> thấp hơn mức dư đó để việc chép log không bóp nghẹt traffic production. Thứ hai, giữ đúng <code>broker.rack</code> để không partition nào có 2 bản sao nằm cùng 1 AZ. Thứ ba, chạy <code>--verify</code> và xác nhận throttle đã gỡ sạch sau khi xong, rồi chạy Preferred Leader Election để xử lý Leader Skew.<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Quên gỡ throttle sẽ gây hậu quả gì vài tuần sau?" &rarr; Khi một broker thật sự gặp sự cố và khởi động lại, tốc độ đuổi kịp ISR của nó bị kìm chặt ở mức throttle cũ, khiến cụm mắc kẹt ở trạng thái <code>URP &gt; 0</code> suốt hàng giờ.<br>
  <em>Lỗi hay gặp:</em> Chạy <code>--execute</code> quên đặt <code>--throttle</code>, hoặc reassign xong mà quên Preferred Leader Election làm các broker mới giữ replica nhưng gần như không gánh leader nào.</li>

  <li><strong>[Mid-level, 1–2 năm] "Trình bày quy trình nâng cấp cuốn chiếu (Rolling Upgrade) cụm Kafka 4.x 3 broker (<code>RF=3, min.insync.replicas=2</code>) không downtime. Chuyện gì xảy ra nếu topic để <code>min.insync.replicas=3</code>?"</strong><br>
  <em>Trả lời mẫu ngắn:</em> Kiểm tra tiền điều kiện: <code>URP == 0</code>, <code>controlled.shutdown.enable=true</code>, KRaft quorum khoẻ. Nâng từng KRaft controller (dự phòng trước, Active Controller sau cùng), rồi nâng từng broker một: tắt êm <code>SIGTERM</code> &rarr; đổi binary &rarr; khởi động &rarr; chờ bắt buộc <code>URP == 0</code> mới sang broker kế tiếp. Xong thì bầu lại Preferred Leader, theo dõi ổn định (soak) trên <code>metadata.version</code> cũ rồi mới chốt bằng <code>kafka-features.sh upgrade</code>. Nếu topic đặt <code>min.insync.replicas=3</code> với <code>RF=3</code>, chỉ cần tắt 1 broker là ISR tụt xuống 2 &lt; 3, toàn bộ lượt ghi <code>acks=all</code> sẽ bị từ chối với lỗi <code>NOT_ENOUGH_REPLICAS</code>!<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Tại sao thấy cổng 9093 của broker 1 vừa mở lại chưa được tắt ngay broker 2?" &rarr; Cổng mở mới chỉ chứng tỏ tiến trình đã lên, còn broker có thể đang phải chép hàng GB dữ liệu bị trễ để vào lại ISR. Tắt broker 2 lúc đó làm ISR tụt xuống 1 &lt; 2 và tắc ghi ngay.<br>
  <em>Lỗi hay gặp:</em> Bỏ qua chốt chờ <code>URP == 0</code> hoặc để công cụ triển khai restart song song nhiều broker cùng lúc.</li>

  <li><strong>[Senior, 3+ năm] "Vì sao Kafka 4.x KRaft tách bước nâng binary broker khỏi bước chạy <code>kafka-features.sh upgrade</code>? Và nếu đĩa 1 broker vừa chạm 95% ngay giờ cao điểm thì xử lý ra sao?"</strong><br>
  <em>Trả lời mẫu ngắn:</em> Tách hai bước giữ cánh cửa quay lui (rollback) mở trong giai đoạn soak: khi <code>metadata.version</code> vẫn ở bản cũ, mọi nút vẫn dùng định dạng metadata cũ nên nếu lộ lỗi có thể hạ cấp cuốn chiếu từng broker về bản cũ an toàn. Một khi chạy <code>kafka-features.sh upgrade</code>, bản ghi metadata mới khiến broker cũ không đọc được (điểm một chiều). Khi 1 broker chạm 95% đĩa giữa giờ cao điểm: tuyệt đối không tung lệnh reassign không throttle ngay (vừa tăng I/O đọc đĩa đang nghẽn, vừa lâu). Trước mắt hạ áp khẩn bằng cách rút ngắn tạm <code>retention.ms</code>/<code>retention.bytes</code> trên các topic phụ dung lượng lớn (hoặc xoá topic rác hết dùng) để giải phóng đĩa trong vài phút; khi cụm đã an toàn mới thêm broker theo bội số AZ và chạy reassign có throttle (hoặc để Cruise Control cân bằng).<br>
  <em>Câu hỏi đào sâu "vì sao?":</em> "Nếu nguyên nhân đầy 95% đĩa lại là do đúng 1 partition phình to bất thường vì hot key thì sao?" &rarr; Dời partition đó sang máy khác chỉ chuyển điểm nóng sang nơi mới; phải xử lý tận gốc thiết kế key hoặc tách/di trú topic (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>).<br>
  <em>Lỗi hay gặp:</em> Gộp luôn <code>kafka-features.sh upgrade</code> chạy tự động ngay sau lệnh restart broker cuối, hoặc cố reassign hàng TB trên ổ đĩa 95% lúc cao điểm mà không xả áp retention trước.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Phá vỡ ngưỡng headroom ở Demo 1:</strong> Chạy lệnh <code>THROTTLE_MB_S=60 node chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code> (đặt throttle <code>60 MB/s</code> lớn hơn khoảng trống <code>35 MB/s</code>). Kiểm chứng rằng Kịch bản C rút từ <code>12</code> nhịp xuống <code>6</code> nhịp nhưng băng thông đỉnh vọt lên <code>135.0 MB/s / 100 MB/s</code> với <code>6/6</code> nhịp nghẽn traffic production — chứng minh vì sao throttle bắt buộc phải nhỏ hơn headroom!</li>
  <li><strong>Tái hiện bẫy <code>min.insync.replicas == RF</code> ở Demo 2 &amp; Demo 3:</strong> Chạy <code>MIN_ISR=3 node chay/kafka-9-3-mo-rong/02-mo-phong-decommission-va-rack-aware.mjs</code> và <code>MIN_ISR=3 node chay/kafka-9-3-mo-rong/03-mo-phong-nang-cap-cuon-chieu.mjs</code>. Quan sát ở Demo 2 ngay cả khi đã bật <code>broker.rack</code> thì mất 1 AZ vẫn tắc ghi <code>12/12</code> partition, còn ở Demo 3 ngay cả nâng cấp kỷ luật cũng bị từ chối tới <code>108</code> sự kiện trên <code>9</code> nhịp gián đoạn!</li>
  <li><strong>Kiểm chứng quy tắc đối xứng 3 AZ:</strong> Mở tệp <code>chay/kafka-9-3-mo-rong/01-mo-phong-them-broker-va-reassign.mjs</code> và tự phân tích (hoặc thử trên bản sao) chuyện gì xảy ra nếu bạn chỉ thêm 2 broker <code>B4</code> (<code>az-a</code>) và <code>B5</code> (<code>az-b</code>) mà thiếu <code>B6</code> (<code>az-c</code>) trong khi vẫn bắt buộc 0 vi phạm cùng rack: chứng minh vì sao <code>B3</code> vẫn bị mắc kẹt với toàn bộ <code>12</code> bản sao ở <code>az-c</code> (1 bản sao của mọi partition, gấp đôi 6 bản sao trên mỗi máy <code>B1, B4, B2, B5</code>).</li>
  <li><strong>Viết Runbook Mở rộng &amp; Nâng cấp cho LabFlow (chuẩn bị trực tiếp cho <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9.5</a>):</strong> Soạn một bản runbook ngắn 1 trang Markdown cho cụm LabFlow (<code>labflow.bookings.events</code>, <code>labflow.iot.telemetry</code>, <code>labflow.payments.events</code>) nêu rõ: (a) số broker cần thêm trên 3 AZ, (b) mức <code>--throttle</code> tính ra cho đường truyền 100 MB/s và tải đỉnh 65 MB/s, (c) lệnh kiểm chốt <code>URP == 0</code> trước mỗi lần tắt broker, và (d) thời gian soak + tiêu chí dừng khẩn cấp trước khi chạy <code>kafka-features.sh upgrade</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự chạy lại đủ 3 biến thể biến môi trường và khớp chính xác các con số (<code>6/6</code> nhịp nghẽn ở <code>THROTTLE_MB_S=60</code>; <code>108</code> sự kiện bị từ chối ở <code>MIN_ISR=3</code> trong Demo 3), và bản runbook LabFlow có đủ phần tính throttle, xác minh gỡ throttle, bầu Preferred Leader và chốt 2 pha <code>metadata.version</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partition Reassignment (Chia lại vị trí partition)</span><span class="v">Dời bản sao partition từ broker cũ sang broker mới bằng cách chép tệp log qua mạng, không làm đổi số partition hay thứ tự theo key.</span></div>
  <div class="kv"><span class="k">Replication Throttling (Bóp băng thông sao chép)</span><span class="v">Giới hạn tốc độ sao chép giữa các broker (<code>leader/follower.replication.throttled.rate</code>) khi reassign để không bóp nghẹt traffic production.</span></div>
  <div class="kv"><span class="k">Rack Awareness (Nhận biết tủ máy/vùng — <code>broker.rack</code>)</span><span class="v">Gắn nhãn vùng/AZ cho từng broker để Kafka luôn đặt các bản sao của cùng một partition sang các vùng độc lập nhau.</span></div>
  <div class="kv"><span class="k">Preferred Leader Election (Bầu lại leader ưu tiên)</span><span class="v">Trả quyền leader của mỗi partition về broker đứng đầu danh sách bản sao (<code>kafka-leader-election.sh</code>) để xoá tình trạng lệch leader sau mở rộng/restart.</span></div>
  <div class="kv"><span class="k">Broker Decommissioning (Tháo gỡ broker)</span><span class="v">Rút sạch 100% bản sao (gồm cả topic nội bộ) rời khỏi broker sắp bỏ và xác nhận còn 0 bản sao trước khi tắt máy vĩnh viễn.</span></div>
  <div class="kv"><span class="k">Controlled Shutdown (Tắt broker êm)</span><span class="v">Cơ chế dừng có kiểm soát (<code>controlled.shutdown.enable=true</code>) bàn giao quyền leader sang follower đồng bộ trước khi broker đóng kết nối.</span></div>
  <div class="kv"><span class="k">Rolling Upgrade (Nâng cấp cuốn chiếu)</span><span class="v">Nâng cấp controller rồi từng broker một, chờ bắt buộc <code>URP == 0</code> giữa mỗi lần restart để lượt ghi <code>acks=all</code> không bị gián đoạn.</span></div>
  <div class="kv"><span class="k"><code>metadata.version</code> (Phiên bản metadata KRaft)</span><span class="v">Chốt phiên bản giao thức metadata toàn cụm qua <code>kafka-features.sh upgrade</code> sau giai đoạn soak — nâng bước này là một chiều, khoá cửa quay lui.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thêm broker mới vào Kafka <strong>không tự động chuyển partition cũ sang máy mới</strong>; bạn phải chạy <strong>Partition Reassignment</strong> (giữ nguyên số partition nên không phá thứ tự theo key, khác hẳn việc tăng số partition).</li>
  <li>Luôn mở rộng broker theo <strong>bội số số vùng AZ</strong> (ví dụ <code>3 &rarr; 6 &rarr; 9</code>) kèm <code>broker.rack</code> để mất điện cả 1 AZ vẫn có 0 partition bị <code>UnderMinIsr</code>.</li>
  <li>Khi reassign luôn đặt <strong><code>--throttle</code> nhỏ hơn khoảng trống băng thông dư</strong>, nhớ chạy <code>--verify</code> và <strong>kiểm gỡ sạch throttle sau khi xong</strong>, rồi chạy <strong>Preferred Leader Election</strong> để cân bằng lại leader.</li>
  <li>Không bao giờ tắt sống broker sắp loại bỏ mà chưa <strong>decommission (rút sạch bản sao)</strong> — kể cả <code>__consumer_offsets</code> — về đúng 0.</li>
  <li><strong>Nâng cấp cuốn chiếu (Rolling Upgrade)</strong> không downtime đòi hỏi <code>min.insync.replicas &lt; replication.factor</code> (chuẩn: <code>RF=3, min.isr=2</code>), <code>controlled.shutdown.enable=true</code>, chỉ tắt đúng 1 máy mỗi lần và chờ <strong><code>URP == 0</code></strong> trước khi sang máy kế tiếp.</li>
  <li>Trên Kafka 4.x KRaft, luôn tách bước nâng binary broker khỏi bước chốt <code>kafka-features.sh upgrade</code> bằng một giai đoạn theo dõi (soak) để giữ an toàn cửa quay lui. Bài tiếp theo: <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4 — Kafka dịch vụ: Confluent Cloud, MSK, Redpanda</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Vận hành &amp; Nâng cấp</span><span class="lc-sub">Tài liệu gốc về mở rộng cụm, kafka-reassign-partitions.sh, throttle, nâng cấp cuốn chiếu KRaft và kafka-features.sh.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn kiến trúc &amp; vận hành Kafka (Confluent)</span><span class="lc-sub">Tài liệu thực hành về mở rộng cụm, rack awareness, tự cân bằng kiểu Cruise Control và bảo trì cuốn chiếu.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Kinh nghiệm thực tế vận hành 14 cụm Kafka riêng (~330 node) trên nhiều trung tâm dữ liệu từ năm 2014.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn cấu hình producer/consumer Spring Boot bền vững khi broker khởi động lại và bàn giao leader.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS (Node.js)</span><span class="lc-sub">Cấu hình retry, nhiều broker mồi và producer/consumer chịu được đợt bảo trì cuốn chiếu của cụm.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Managed Kafka: Confluent Cloud, MSK, Redpanda|||9.4 — Kafka dịch vụ: Confluent Cloud, MSK, Redpanda",
      slug: "kafka-9-4-managed",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt lên bàn cân tự vận hành Kafka với Confluent Cloud, Amazon MSK và Redpanda (gồm BYOC), giải phẫu TCO và chi phí Cross-AZ/NAT/Tiered Storage, và cách nối Spring Boot/Node.js tránh vendor lock-in qua 3 mô phỏng Node.js chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Operating Kafka in production</span>
<h2>Managed Kafka: Confluent Cloud, Amazon MSK, Redpanda — build vs buy and the real bill</h2>
<p class="lead">Across Lessons <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3</a>, you saw what self-managing an Apache Kafka 4.x (KRaft) cluster really demands: watching <code>UnderReplicatedPartitions</code> at 3 AM, rotating TLS certificates before they expire, keeping disks below 80%, running throttled partition reassignments, and disciplining rolling upgrades across 3 Availability Zones. Every backend team eventually hits the same fork in the road: <strong>keep self-hosting Kafka or rent a Managed Kafka service?</strong> This lesson gives you a clear decision framework comparing Self-managed Kafka, <strong>Confluent Cloud</strong>, <strong>Amazon MSK</strong>, and <strong>Redpanda</strong>, dissects the four hidden items that blow up cloud bills (Cross-AZ transfer, NAT/Internet egress, hot SSD storage, and engineering hours), and shows how to connect Node.js and Spring Boot without trapping your company in vendor lock-in — backed by three runnable Node.js simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2 — Cloud vs the VPS You Run</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud AWS 0.3 — Global Infrastructure: Regions and Availability Zones</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 — NAT Gateway and VPC Endpoints</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1 — RDS for PostgreSQL</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">Cloud AWS 6.2 — Backups, Multi-AZ and Read Replicas</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform Basics on AWS</a>: you already know why teams rent managed databases instead of patching Linux boxes, how AWS Availability Zones and VPC networking work, why NAT Gateways bill per GB, and how Terraform declares cloud resources. <strong>We will not repeat general cloud or RDS theory here</strong> — instead, this lesson focuses exclusively on Kafka's unique managed tradeoffs: the Kafka Shared Responsibility boundary, architectural differences across Confluent Cloud, Amazon MSK, and Redpanda (including BYOC), why Kafka's <code>RF=3</code> replication multiplies Cross-AZ network bills, how Follower Fetching (KIP-392) and Tiered Storage slash costs, and how to migrate clusters without losing events.</p></div>

<h3>1. Self-managed vs Managed Kafka — who actually carries the pager?</h3>
<p><strong>Everyday analogy:</strong> Think of running a delivery fleet for an e-commerce warehouse. <strong>Self-managed Kafka</strong> is buying your own trucks: you pay the base purchase price, change the oil, replace blown tires at 2 AM, renew insurance, and hire mechanics. <strong>Managed Kafka</strong> is contracting a professional logistics carrier: they own the trucks, swap broken engines automatically, and keep the fleet upgraded — <em>but you are still responsible for packing boxes properly, writing accurate delivery addresses, and unloading on time</em>.</p>

<p>That distinction is the <strong>Shared Responsibility Model (Mô hình trách nhiệm chung)</strong> for Kafka. Renting Confluent Cloud, Amazon MSK, or Redpanda Cloud removes broker infrastructure toil, yet it will <strong>never</strong> fix a hot partition key (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), a stalled consumer stuck in a blocking call (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), a missing dead-letter topic for poison pills (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>), or a breaking schema change (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · App &amp; Data Design</span><span class="lz-v"><strong>Always YOU (both Self-managed &amp; Managed):</strong> event contracts, partition keys, <code>acks=all</code>, idempotent consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), retry/DLQ topics, and consumer lag monitoring.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Governance &amp; Access</span><span class="lz-v"><strong>Shared (YOU declare via IaC, provider enforces):</strong> topic naming, partition counts, <code>retention.ms</code>, Schema Registry compatibility rules, and least-privilege ACLs / IAM policies (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Kafka Cluster Ops</span><span class="lz-v"><strong>Provider on Managed (YOU on Self-managed):</strong> KRaft controller quorum, broker replacement, OS/JVM/Kafka patching, TLS cert rotation, disk scaling, and rolling upgrades (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Physical &amp; Cloud Infra</span><span class="lz-v"><strong>Cloud provider:</strong> data centers, Availability Zones, virtualization, physical disks, and underlying network fabric.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Deployment model</th>
      <th>Who handles broker upgrades &amp; failed nodes?</th>
      <th>Initial setup speed</th>
      <th>Operational burden</th>
      <th>Typical sweet spot</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Self-managed on VMs / EC2</strong> (or local Docker for dev)</td>
      <td>Your team (manual scripts or Ansible)</td>
      <td>Slow for prod-grade 3-AZ; minutes for local Docker (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>)</td>
      <td>High — full on-call responsibility</td>
      <td>Learning/student labs, strict on-premise data centers, or very large scale with a dedicated platform team</td>
    </tr>
    <tr>
      <td><strong>Self-managed on Kubernetes</strong> (e.g., Operator pattern)</td>
      <td>Operator automates much of it; your team still owns Kubernetes + storage + on-call</td>
      <td>Medium (requires mature Kubernetes expertise)</td>
      <td>Medium-High (you will study Kubernetes operators in depth in <a href="/courses/kubernetes">/courses/kubernetes</a>)</td>
      <td>Companies already running stateful workloads on Kubernetes across clouds or on-prem</td>
    </tr>
    <tr>
      <td><strong>Managed Provisioned / BYOC</strong> (MSK Provisioned, Confluent Dedicated, Redpanda Dedicated/BYOC)</td>
      <td>Provider control plane (auto-replaces failed brokers, managed rolling upgrades)</td>
      <td>Fast (minutes via Terraform)</td>
      <td>Low — focus on capacity sizing &amp; app health</td>
      <td>Growing SaaS and mid-to-large production backends with steady traffic and predictable latency SLAs</td>
    </tr>
    <tr>
      <td><strong>Managed Serverless / Elastic</strong> (Confluent Basic/Standard, MSK Serverless, Redpanda Serverless)</td>
      <td>Fully handled by provider; broker count is hidden from you</td>
      <td>Fastest (seconds to minutes)</td>
      <td>Lowest — pay per usage &amp; partition-hour</td>
      <td>Startups, low-to-medium or bursty workloads, new product experiments without a DevOps team</td>
    </tr>
  </tbody>
</table>

<h3>2. Comparing the big three: Confluent Cloud, Amazon MSK, and Redpanda</h3>
<p>When a job description or architecture review mentions "Managed Kafka", nine times out of ten it means one of three platforms. All three speak the <strong>Apache Kafka wire protocol</strong> — meaning your Java <code>kafka-clients</code>, Spring Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>), and Node.js clients (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) can talk to all of them — yet their internals, ecosystems, and network footprints differ sharply.</p>

<ul>
  <li><strong>Confluent Cloud:</strong> Built by Confluent (founded in 2014 by Kafka's original creators Jay Kreps, Neha Narkhede, and Jun Rao). It runs as a cloud-native, fully managed streaming service across AWS, Google Cloud, and Azure. Its superpower is the <strong>complete managed ecosystem</strong> out of the box: built-in Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), dozens of fully managed Kafka Connect source/sink connectors (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>), Flink/stream processing, tiered storage (infinite-style retention backed by object storage), and multi-region Cluster Linking. The tradeoff: pricing can climb steeply at high sustained throughput or cross-cloud egress, and leaning heavily on Confluent-only features increases migration friction later.</li>
  <li><strong>Amazon MSK (Managed Streaming for Apache Kafka):</strong> AWS's native managed Apache Kafka service that deploys directly inside your <strong>AWS VPC</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">Cloud AWS 3.1</a>). It offers two primary modes: <strong>MSK Provisioned</strong> (you pick broker instance sizes, broker count across 2–3 AZs, storage, and optional tiered storage) and <strong>MSK Serverless</strong> (hides broker sizing and scales capacity automatically, billed by cluster-hours, partition-hours, and data in/out/storage). Its biggest advantage for AWS-first teams is <strong>native integration</strong>: traffic stays inside your private VPC (zero public Internet egress to your EC2/ECS/Lambda apps in the same region), authentication integrates directly with <strong>AWS IAM roles</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5</a> — no static SCRAM passwords to rotate!), and encryption/metrics wire cleanly into KMS and CloudWatch. The tradeoff: AWS-only; MSK Provisioned still asks you to size brokers and plan partition limits; and Schema Registry or Debezium Connect require wiring separate services (such as AWS Glue Schema Registry or MSK Connect).</li>
  <li><strong>Redpanda:</strong> A Kafka-API-compatible streaming engine rewritten from scratch in <strong>C++</strong> — <strong>no JVM</strong> (eliminating Java garbage-collection pauses) and <strong>no ZooKeeper</strong> (built on Raft from day one), designed with a thread-per-core architecture for low tail latency and smaller hardware footprint. You can run Redpanda self-hosted (single binary/container), on Redpanda Cloud Serverless/Dedicated, or in <strong>BYOC (Bring Your Own Cloud)</strong> mode: the data plane runs inside <em>your</em> AWS/GCP/Azure account (so sensitive customer records never leave your VPC and you pay your own cloud compute/discounts directly) while Redpanda's remote control plane automates upgrades and monitoring. The tradeoff: it is a separate engine (not upstream Apache Kafka source code), has a smaller community ecosystem than Apache Kafka, and if you self-host you must check its license terms carefully (some enterprise capabilities use a source-available license rather than Apache 2.0).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Self-managed Apache Kafka 4.x (KRaft)</th>
      <th>Confluent Cloud</th>
      <th>Amazon MSK (Provisioned / Serverless)</th>
      <th>Redpanda (Cloud / BYOC / Self-hosted)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Core engine</strong></td>
      <td>Upstream Apache Kafka (JVM + KRaft)</td>
      <td>Cloud-native Kafka-compatible engine (Kora)</td>
      <td>Upstream Apache Kafka (JVM + KRaft)</td>
      <td>C++ engine, Kafka wire-compatible, no JVM</td>
    </tr>
    <tr>
      <td><strong>Cloud footprint</strong></td>
      <td>Any cloud, VPS, or on-premise</td>
      <td>Multi-cloud (AWS, GCP, Azure)</td>
      <td>AWS only (inside your VPC)</td>
      <td>Multi-cloud (SaaS, BYOC in your VPC, or self-hosted)</td>
    </tr>
    <tr>
      <td><strong>Ecosystem built-in</strong></td>
      <td>Assemble yourself (Schema Registry, Debezium, Prometheus)</td>
      <td>Richest: Schema Registry, managed Connect, Flink, Governance</td>
      <td>AWS-native: IAM, KMS, CloudWatch, MSK Connect, Glue Registry</td>
      <td>Built-in Schema Registry &amp; HTTP proxy, Redpanda Connect</td>
    </tr>
    <tr>
      <td><strong>Auth &amp; private network</strong></td>
      <td>You configure TLS/mTLS, SCRAM, ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>)</td>
      <td>API Keys (SASL_SSL), OAuth, AWS PrivateLink / VPC Peering</td>
      <td>Native AWS IAM Auth, mTLS, SCRAM; native VPC subnets</td>
      <td>SASL_SSL (SCRAM/OAuth), mTLS, PrivateLink / BYOC VPC</td>
    </tr>
    <tr>
      <td><strong>Main billing drivers</strong></td>
      <td>VM/EC2 + EBS + Cross-AZ + <strong>Engineer on-call hours</strong></td>
      <td>CKU (dedicated) or data/partition usage + egress + Connect</td>
      <td>Broker-hours + EBS + Cross-AZ (Prov) or cluster/partition/GB (Serverless)</td>
      <td>Cluster tier or BYOC control-plane fee + your own cloud compute</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Labs, on-prem, or huge scale with a dedicated platform team</td>
      <td>Teams wanting minimal ops and turnkey Schema Registry + Connect</td>
      <td>AWS-centric companies wanting native VPC + IAM security</td>
      <td>Latency-sensitive workloads or strict data-residency BYOC teams</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Student project, local dev, or single-VPS side project (like cuongthai.com)?</div><div class="lz-nsub">Start with Docker Compose KRaft (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) — or verify first if you even need Kafka instead of PostgreSQL/Redis/SQS (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Small-to-mid team (&lt; 10–30 backend devs), bursty or moderate traffic, no Kafka SRE?</div><div class="lz-nsub">Choose <strong>Managed Serverless</strong> (Confluent Cloud Standard / MSK Serverless / Redpanda Serverless) to ship features fast without 3 AM broker pages.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">All backend services already run inside AWS VPC with steady 24/7 traffic?</div><div class="lz-nsub"><strong>Amazon MSK Provisioned</strong> (with IAM Auth + Private VPC) or <strong>Confluent/Redpanda via PrivateLink / BYOC</strong> avoids Internet egress and beats Serverless on steady throughput.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Strict data residency (banking/fintech/healthcare) + want low tail latency without full self-ops?</div><div class="lz-nsub">Evaluate <strong>BYOC (Bring Your Own Cloud)</strong> (Redpanda BYOC) or <strong>Amazon MSK</strong> inside locked-down private subnets.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Massive sustained traffic (hundreds of MB/s, tens/hundreds of brokers) + dedicated Platform/SRE team?</div><div class="lz-nsub"><strong>Self-managed Apache Kafka 4.x (or Redpanda)</strong> on VMs/Kubernetes wins on unit cost because fixed team cost amortizes across many brokers.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "Serverless Managed Kafka" means "$0 when idle" and "zero lock-in".</strong> Unlike AWS Lambda where zero requests literally cost zero dollars, managed serverless Kafka services still keep cluster metadata, network endpoints, and partition state alive 24/7 — so <strong>cluster-hour</strong> and <strong>partition-hour</strong> charges keep ticking even if you send zero events all weekend! Even worse, if you create 200 topics &times; 12 partitions for dev experiments and forget them, those 2,400 idle partitions silently rack up a bill. Always set hard budget alarms (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">Cloud AWS 0.1</a>) and clean up unused dev partitions.</p></div>

<h3>3. Dissecting the real bill (TCO): four hidden costs that shock teams</h3>
<p><strong>Everyday analogy:</strong> Renting an apartment with a "cheap" base rent looks great on paper — until the first month's bill adds parking fees, building management charges, and three-tier electricity rates that double the total. Kafka cloud bills work the exact same way. Compute (broker hours) is often the <em>smallest</em> surprise; the real shock comes from four hidden multipliers:</p>

<ol>
  <li><strong>Cross-AZ Data Transfer &amp; Internet/NAT Egress:</strong> With <code>replication.factor=3</code> across 3 Availability Zones (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>), every 1 GB written to a partition leader is immediately copied to 2 followers in <em>other</em> AZs (<strong>2&times; Cross-AZ transfer</strong>). On top of that, if 3 consumer groups read from the leader across 3 AZs, roughly two-thirds of every read crosses AZ boundaries too! If your app also routes through a <strong>NAT Gateway</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4</a>) to reach a public managed Kafka endpoint, you pay NAT per-GB processing <em>plus</em> Internet egress on top.</li>
  <li><strong>Hot SSD Storage &times; RF &times; Retention:</strong> Keeping 30 days of uncompressed events on fast NVMe/EBS volumes with <code>RF=3</code> plus 40% disk headroom multiplies raw data volume by <code>3 &times; 1.4 = 4.2&times;</code>. Enabling <strong>Tiered Storage</strong> (keeping only the last 1–2 days on hot broker SSD and offloading older segments to cheap object storage like S3) collapses storage cost dramatically without giving up replayability (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>).</li>
  <li><strong>Idle over-provisioning vs Serverless unit-rate crossover:</strong> A provisioned cluster must be sized for <em>peak</em> traffic (say a 10&times; flash-sale spike) and runs 24/7, wasting money when traffic is small and bursty. Conversely, Serverless charges a higher per-GB rate — cheap at 0.5 MB/s, but 2&times;–3&times; <em>more expensive</em> than Provisioned once traffic hits a steady 15–20 MB/s!</li>
  <li><strong>Engineering &amp; On-Call Toil (the invisible line item on Self-managed):</strong> A self-hosted 3-broker EC2 cluster might look cheaper on the AWS bill than MSK or Confluent. Add 30–50 hours/month of senior engineer time for patching, cert rotation, disk alerts, reassignment, and incident recovery — and the "cheap" self-managed cluster often costs <em>more</em> in real Total Cost of Ownership (TCO) until you reach large scale.</li>
</ol>

<p><strong>Run Demo 1 — TCO Crossover Model (measured on macOS arm64, Node v26.8.1 — deterministic calculation; unit rates are clearly marked illustrative assumptions, always plug live provider prices when budgeting for real):</strong> Watch how the TCO winner shifts cleanly across three company stages — Startup/LabFlow &rarr; Growing SaaS &rarr; High-Scale Platform:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</span>
<span class="tok-comment">// Model monthly TCO = Infra (brokers + disk*RF + Cross-AZ) + Engineering Ops Hours</span>
const crossAzGb = ingressGb * (RF - 1) + egressGb * (2 / 3);
const selfInfra = brokers * RATE.vmBrokerMonth + diskTotalGb * RATE.ebsGbMonth + crossAzGb * RATE.crossAzGb;
const selfOps = SELF_OPS_HOURS * p.selfOpsFactor * ENG_HOURLY_USD;
const provInfra = brokers * RATE.managedBrokerMonth + diskTotalGb * RATE.ebsGbMonth + crossAzGb * RATE.crossAzGb;
const provOps = MANAGED_PROV_OPS_HOURS * p.selfOpsFactor * ENG_HOURLY_USD;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Giả định nhân công: $35/giờ | Self-managed=40h/tháng | Managed Prov=8h | Serverless=3h
Lưu ý: Đơn giá USD chỉ là GIẢ ĐỊNH MINH HOẠ để thấy cấu trúc TCO, không phải báo giá thật.

=== 1. Startup / LabFlow giai đoạn đầu (tải nhỏ, giật cục) ===
  Tải TB=0.5 MB/s (đỉnh 5 MB/s) | Nhập=1266 GB/tháng | Số broker 3-AZ=3 | Đĩa dự phòng=1240 GB
  - Self-managed (EC2/VM) : Hạ tầng=$   748 | Công kỹ sư=$ 1120 | TỔNG=$  1868/tháng
  - Managed Provisioned   : Hạ tầng=$  1168 | Công kỹ sư=$  224 | TỔNG=$  1392/tháng
  - Managed Serverless    : Hạ tầng=$   561 | Công kỹ sư=$  105 | TỔNG=$   666/tháng
  =&gt; Rẻ nhất về TCO: Managed Serverless ($666/tháng)

=== 2. SaaS tăng trưởng (tải vừa, ổn định 24/7) ===
  Tải TB=15 MB/s (đỉnh 35 MB/s) | Nhập=37969 GB/tháng | Số broker 3-AZ=3 | Đĩa dự phòng=37209 GB
  - Self-managed (EC2/VM) : Hạ tầng=$  7298 | Công kỹ sư=$ 1400 | TỔNG=$  8698/tháng
  - Managed Provisioned   : Hạ tầng=$  7718 | Công kỹ sư=$  280 | TỔNG=$  7998/tháng
  - Managed Serverless    : Hạ tầng=$ 16541 | Công kỹ sư=$  105 | TỔNG=$ 16646/tháng
  =&gt; Rẻ nhất về TCO: Managed Provisioned ($7998/tháng)

=== 3. Hệ thống quy mô lớn (lưu lượng rất cao, nhiều cụm / đội Platform riêng) ===
  Tải TB=260 MB/s (đỉnh 540 MB/s) | Nhập=658125 GB/tháng | Số broker 3-AZ=24 | Đĩa dự phòng=644963 GB
  - Self-managed (EC2/VM) : Hạ tầng=$130241 | Công kỹ sư=$ 2100 | TỔNG=$132341/tháng
  - Managed Provisioned   : Hạ tầng=$133601 | Công kỹ sư=$  420 | TỔNG=$134021/tháng
  - Managed Serverless    : Hạ tầng=$349400 | Công kỹ sư=$  105 | TỔNG=$349505/tháng
  =&gt; Rẻ nhất về TCO: Self-managed (EC2/VM) ($132341/tháng)</div>

<p>Read those three crossover points carefully — they explain almost every real-world Kafka architecture decision you will see in your career:</p>
<ul>
  <li><strong>Stage 1 (0.5 MB/s average, 5 MB/s peak):</strong> Self-managed looks cheap on raw VMs (<code>$748</code>), yet adding engineering hours pushes total cost to <code>$1,868</code>. <strong>Managed Serverless (<code>$666</code>) wins cleanly</strong> because you don't pay for idle 3-broker capacity or on-call toil.</li>
  <li><strong>Stage 2 (15 MB/s steady 24/7):</strong> Managed Serverless explodes to <code>$16,646</code> (more than double!) because per-GB usage rates compound on continuous traffic. <strong>Managed Provisioned (<code>$7,998</code>) takes the lead</strong> over Self-managed (<code>$8,698</code>).</li>
  <li><strong>Stage 3 (260 MB/s, 24 brokers):</strong> Once your fleet spans dozens of brokers, the managed markup per broker outweighs the fixed cost of a dedicated platform engineering team — <strong>Self-managed (<code>$132,341</code>) overtakes Managed Provisioned (<code>$134,021</code>)</strong> and leaves Serverless (<code>$349,505</code>) far behind.</li>
</ul>

<p><strong>Run Demo 2 — Slashing Network &amp; Storage Bills by Architectural Tuning (measured on macOS arm64, Node v26.8.1 — illustrative unit assumptions):</strong> Now zoom in on <em>just</em> the network and storage portion of a 10 MB/s, 3-consumer-group, 30-day-retention workload. Watch what happens when you fix four configuration mistakes one by one: removing NAT/Internet egress, turning on batch compression (<code>zstd</code>/<code>lz4</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>), enabling <strong>Follower Fetching (KIP-392, available since Kafka 2.4)</strong> — pairing broker-side <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> (with <code>broker.rack</code> matching each broker's AZ ID) and consumer-side <code>client.rack</code> so consumers read from a follower in the <em>same</em> AZ — and enabling <strong>Tiered Storage</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</span>
<span class="tok-comment">// KIP-392 Follower Fetching (broker: RackAwareReplicaSelector + broker.rack; consumer: client.rack) removes cross-AZ read traffic; Tiered Storage moves cold days off 3x SSD</span>
const replCrossAzGb = wireIngressGb * (RF - 1);
const readCrossAzGb = followerFetch ? 0 : wireEgressGb * (2 / 3);
const hotSsdGb = retainedGb * (hotDays / RETENTION_DAYS) * RF;
const coldObjGb = retainedGb * (coldDays / RETENTION_DAYS);</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: ghi=10 MB/s | nhóm đọc=3 | lưu=30 ngày (nóng 2 ngày) | RF=3 | tỉ lệ nén=2.5x
Lưu ý: Đơn giá USD chỉ là GIẢ ĐỊNH MINH HOẠ để so sánh hiệu quả tối ưu kiến trúc.

A. Bẫy phổ biến (qua NAT/Internet + không nén + SSD 30 ngày)
  Mạng   : Cross-AZ=101250 GB | NAT=101250 GB | Chi phí mạng=$13416
  Lưu trữ: SSD nóng(x3)=75938 GB | Object=0 GB | Chi phí đĩa=$7594
  =&gt; TỔNG mạng + lưu trữ = $21009/tháng (giảm 0.0% so với A)

B. Chuyển sang PrivateLink/VPC nội bộ (bỏ NAT &amp; Internet)
  Mạng   : Cross-AZ=101250 GB | NAT=0 GB | Chi phí mạng=$2025
  Lưu trữ: SSD nóng(x3)=75938 GB | Object=0 GB | Chi phí đĩa=$7594
  =&gt; TỔNG mạng + lưu trữ = $9619/tháng (giảm 54.2% so với A)

C. Thêm nén zstd/lz4 + Follower Fetching (KIP-392: RackAwareReplicaSelector + client.rack)
  Mạng   : Cross-AZ=20250 GB | NAT=0 GB | Chi phí mạng=$405
  Lưu trữ: SSD nóng(x3)=30375 GB | Object=0 GB | Chi phí đĩa=$3038
  =&gt; TỔNG mạng + lưu trữ = $3443/tháng (giảm 83.6% so với A)

D. Kết hợp Tiered Storage (2 ngày SSD nóng + 28 ngày Object Storage)
  Mạng   : Cross-AZ=20250 GB | NAT=0 GB | Chi phí mạng=$405
  Lưu trữ: SSD nóng(x3)=2025 GB | Object=9450 GB | Chi phí đĩa=$420
  =&gt; TỔNG mạng + lưu trữ = $825/tháng (giảm 96.1% so với A)</div>

<p>Look at that drop: <strong>$21,009 &rarr; $825/month (-96.1%)</strong> on the <em>exact same application traffic</em> without dropping a single event or shrinking 30-day retention! Moving off NAT/Internet immediately cuts more than half the bill (-54.2%), adding compression + KIP-392 Follower Fetching cuts Cross-AZ volume 5&times; (<code>101,250 GB &rarr; 20,250 GB</code>), and Tiered Storage trims hot 3&times; SSD down from <code>30,375 GB</code> to <code>2,025 GB</code>.</p>

<p><strong>Crucial KIP-392 prerequisite (two-sided configuration):</strong> Setting <code>client.rack</code> on your consumer alone will <em>not</em> reduce Cross-AZ read charges! By default, Apache Kafka brokers use <code>LeaderSelector</code>, which ignores <code>client.rack</code> and continues serving every fetch from the partition leader. To actually activate Follower Fetching, the <strong>broker/cluster side</strong> must also configure <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> along with each broker's <code>broker.rack</code> set to its physical cloud AZ ID (for example <code>use1-az1</code> on AWS — not the logical name <code>us-east-1a</code>, which can map to different physical AZs across accounts). On self-managed Kafka and Amazon MSK Provisioned, you set this explicitly in broker properties / <code>aws_msk_configuration</code> (see Section 5 below); on Confluent Cloud or Redpanda Cloud, verify that rack-aware follower fetching is enabled on your cluster tier before counting on the savings.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — routing Kafka traffic from a private AWS subnet to a public Managed Kafka endpoint through a NAT Gateway.</strong> Because Kafka moves gigabytes continuously (producers pushing batches + multiple consumer groups polling), every byte crossing a NAT Gateway triggers per-GB NAT processing charges <em>plus</em> Internet egress fees. In Demo 2 above, that single networking mistake added over $11,000/month in pure avoidable tax! Always connect production clusters via <strong>native VPC subnets (MSK)</strong>, <strong>AWS PrivateLink</strong>, or <strong>VPC Peering</strong> — never over public Internet through NAT.</p></div>

<h3>4. Safe connectivity, avoiding Vendor Lock-in, and zero-downtime cluster migration</h3>
<p>One legitimate fear engineers have about Managed Kafka is <strong>Vendor Lock-in (Khoá chặt nhà cung cấp)</strong>: what if prices rise 40% next year, or compliance requires moving from Confluent Cloud to Amazon MSK (or from Self-managed to Redpanda BYOC)? The good news: because all major providers implement the standard Apache Kafka protocol, lock-in is mostly <em>self-inflicted</em> — it only traps you if you hardcode provider-specific SDKs in business code and skip migration hygiene.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Private Net</span><span class="lz-t">PrivateLink / VPC</span><span class="lz-d">Keep brokers off the public Internet. Place MSK inside private subnets or bridge Confluent/Redpanda via AWS PrivateLink so traffic stays on the cloud backbone.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Env Config</span><span class="lz-t">Isolate auth config</span><span class="lz-d">Keep <code>bootstrap.servers</code>, <code>SASL</code>/<code>IAM</code> credentials, and <code>client.rack</code> strictly in environment variables / YAML — zero vendor code in business logic.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Mirror</span><span class="lz-t">Sync via MirrorMaker 2</span><span class="lz-d">When moving Cluster A &rarr; Cluster B, replicate topics and consumer group offset checkpoints continuously using MirrorMaker 2 (or provider Cluster Linking).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Drain &amp; Cut</span><span class="lz-t">Drain A to lag=0</span><span class="lz-d">Switch producers to B, let consumers finish draining A to <code>lag=0</code>, then switch consumers to B at the translated offset (protected by idempotent consumers — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</span></div>
</div>

<p><strong>Run Demo 3 — Zero-Downtime Migration from Self-Managed (Cluster A) to Managed Kafka (Cluster B) (measured on macOS arm64, Node v26.8.1 — deterministic counts):</strong> Watch why a sloppy "just swap the bootstrap URL" cutover drops live events, whereas a disciplined MirrorMaker 2 + drain-to-zero + idempotent consumer migration delivers <code>30/30</code> events with zero loss and zero broken state:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</span>
<span class="tok-comment">// Phase 2: stop writing to A, drain consumers on A to lag=0, then resume on B at translated offset</span>
while (consumerOffsetA &lt; clusterA.length) {
  delivered.push(clusterA[consumerOffsetA++]);
}
const translatedOffsetOnB = Math.max(0, CUTOVER_AT - 2); <span class="tok-comment">// slight overlap avoids any gap</span>
for (let idx = translatedOffsetOnB; idx &lt; clusterB.length; idx++) {
  delivered.push(clusterB[idx]);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Di chuyển cụm A -&gt; Cụm B: tổng=30 sự kiện | thời điểm cắt=18 | consumer idempotent=true

--- Kịch bản 1: Cắt nóng bất cẩn (chuyển thẳng sang B khi A chưa xả sạch) ---
  Bỏ sót chưa đọc trên A : 6
  Kết quả: Đã xử lý=24/30 | MẤT=6 | Trùng thô=0 | Trùng ghi sai=0 | Sai thứ tự=0

--- Kịch bản 2: Di chuyển có kỷ luật (MirrorMaker 2 + xả sạch A lag=0 + dịch offset) ---
  Bỏ sót chưa đọc trên A : 0 | Offset tiếp nhận trên B : 16
  Kết quả: Đã xử lý=30/30 | MẤT=0 | Trùng thô=2 | Trùng ghi sai=0 | Sai thứ tự=0</div>

<p>Notice the subtle detail in Scenario 2: translating offsets across two independent clusters cannot guarantee exact bit-for-bit alignment down to a single offset without a brief overlap (here, <code>Trùng thô=2</code> — 2 events replayed across the boundary). Because our consumer is idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), <code>Trùng ghi sai=0</code> and <code>MẤT=0</code>. If you skip idempotency (which you will verify in the Practice section by setting <code>IDEMPOTENT_CONSUMER=false</code>), those 2 boundary events immediately corrupt state!</p>

<h3>5. Real production configs: Terraform (AWS MSK), Spring Boot, and Node.js</h3>
<p><em>(The three blocks below are not executed inside this lesson — they require a live AWS/Confluent/Redpanda account and client packages; the cost structure, Cross-AZ savings, and zero-downtime migration behavior were executed live in Demos 1–3 above.)</em></p>

<p><strong>1) Declaring an Amazon MSK Provisioned cluster with Terraform</strong> (building on <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform Basics</a>): notice private subnets across 3 AZs, TLS-only encryption in transit, native IAM authentication (no static passwords), and an attached <code>aws_msk_configuration</code> enabling <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> on the cluster (MSK automatically populates each broker's <code>broker.rack</code> from its physical AZ ID, completing the server-side half of KIP-392 Follower Fetching):</p>
<pre><code class="language-text"># main.tf — Amazon MSK Provisioned (3 AZ private subnets, KIP-392 Follower Fetching, TLS + IAM Auth)
resource "aws_msk_configuration" "labflow_cfg" {
  name              = "labflow-prod-cfg"
  kafka_versions    = ["3.7.x.kraft"] # check AWS MSK supported 4.x/KRaft versions before apply
  server_properties = "replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector"
}

resource "aws_msk_cluster" "labflow" {
  cluster_name           = "labflow-prod-msk"
  kafka_version          = "3.7.x.kraft"
  number_of_broker_nodes = 3

  configuration_info {
    arn      = aws_msk_configuration.labflow_cfg.arn
    revision = aws_msk_configuration.labflow_cfg.latest_revision
  }

  broker_node_group_info {
    instance_type   = "kafka.m7g.large"
    client_subnets  = var.private_subnet_ids # 3 subnets in 3 distinct AZs (MSK sets broker.rack to each AZ ID)
    security_groups = [aws_security_group.msk_brokers.id]
    storage_info {
      ebs_storage_info {
        volume_size = 200
      }
    }
  }

  encryption_info {
    encryption_in_transit {
      client_broker = "TLS"
      in_cluster    = true
    }
  }

  client_authentication {
    sasl {
      iam = true
    }
  }
}</code></pre>

<p><strong>2) Spring Boot (<code>application.yml</code>) — switching between Confluent Cloud (<code>PLAIN</code>), Redpanda / MSK SCRAM (<code>SCRAM-SHA-512</code>), and Amazon MSK IAM without touching Java code:</strong> Only the active Spring profile changes; your <code>KafkaTemplate</code> and <code>@KafkaListener</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>) stay 100% vendor-agnostic. Notice two strict <code>kafka-clients</code> rules here: (a) <strong>match the JAAS login module to the SASL mechanism</strong> — <code>PLAIN</code> requires <code>PlainLoginModule</code> while <code>SCRAM-SHA-512</code> requires <code>ScramLoginModule</code> (mixing them causes an authentication failure at startup); and (b) place <code>client.rack</code> under <code>spring.kafka.consumer.properties.client.rack</code> because it is a <em>consumer-only</em> setting, and ensure the cluster side has <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> (plus matching <code>broker.rack</code>) enabled as shown in Terraform above (or confirmed enabled on your Confluent Cloud / Redpanda cluster tier):</p>
<pre><code class="language-yaml"><span class="tok-comment"># application-confluent.yml (Confluent Cloud: SASL_SSL + PLAIN -&gt; PlainLoginModule)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: PLAIN
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.plain.PlainLoginModule required
        username="&#36;{KAFKA_API_KEY}"
        password="&#36;{KAFKA_API_SECRET}";
    consumer:
      properties:
        client.rack: &#36;{CLOUD_AZ_ID:use1-az1}    <span class="tok-comment"># KIP-392 consumer-only; requires cluster RackAwareReplicaSelector + broker.rack</span>
    producer:
      acks: all
      compression-type: zstd

---
<span class="tok-comment"># application-redpanda-or-msk-scram.yml (Redpanda / MSK SCRAM: SCRAM-SHA-512 -&gt; ScramLoginModule)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.scram.ScramLoginModule required
        username="&#36;{KAFKA_USERNAME}"
        password="&#36;{KAFKA_PASSWORD}";
    consumer:
      properties:
        client.rack: &#36;{CLOUD_AZ_ID:use1-az1}    <span class="tok-comment"># KIP-392 consumer-only; requires cluster RackAwareReplicaSelector + broker.rack</span>
    producer:
      acks: all
      compression-type: zstd

---
<span class="tok-comment"># application-aws-msk-iam.yml (add aws-msk-iam-auth dependency on classpath)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{MSK_BOOTSTRAP_SERVERS_IAM}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: AWS_MSK_IAM
      sasl.jaas.config: software.amazon.msk.auth.iam.IAMLoginModule required;
      sasl.client.callback.handler.class: software.amazon.msk.auth.iam.IAMClientCallbackHandler
    consumer:
      properties:
        client.rack: &#36;{AWS_AZ_ID:use1-az1}      <span class="tok-comment"># matches MSK broker.rack + aws_msk_configuration RackAwareReplicaSelector</span>
    producer:
      acks: all
      compression-type: zstd</code></pre>

<p><strong>3) Node.js / TypeScript portable client factory (KafkaJS):</strong> One 20-line factory works identically against local Docker KRaft (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), Confluent Cloud, Redpanda Cloud, and Amazon MSK SCRAM — just swap environment variables. <em>(Maintenance note: check the GitHub/npm maintenance activity of <code>kafkajs</code> before adopting it on a new production service; for heavy workloads or official Confluent support, also evaluate <code>@confluentinc/kafka-javascript</code>, which wraps <code>librdkafka</code> and exposes a KafkaJS-compatible API.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// src/kafka/createKafkaClient.ts — zero vendor lock-in across local, Confluent, Redpanda, MSK</span>
import { Kafka, logLevel, type SASLOptions } from 'kafkajs';

export function createKafkaClient() {
  const brokers = (process.env.KAFKA_BROKERS ?? '127.0.0.1:9092').split(',');
  const useTls = process.env.KAFKA_TLS === 'true';

  let sasl: SASLOptions | undefined;
  if (process.env.KAFKA_SASL_MECHANISM === 'plain') {
    sasl = {
      mechanism: 'plain',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    };
  } else if (process.env.KAFKA_SASL_MECHANISM === 'scram-sha-512') {
    sasl = {
      mechanism: 'scram-sha-512',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    };
  }

  return new Kafka({
    clientId: process.env.SERVICE_NAME ?? 'labflow-booking-service',
    brokers,
    ssl: useTls,
    sasl,
    logLevel: logLevel.WARN,
  });
}</code></pre>

<h3>6. "What if…", real lessons from Cloudflare &amp; cuongthai.com, and the attacker's angle</h3>
<p>Ask four sharp "What if?" questions before signing any managed-service contract:</p>
<ul>
  <li><strong>What if a single Availability Zone goes dark on Managed Kafka?</strong> Managed does <em>not</em> automatically mean Multi-AZ! Cheaper entry tiers (such as single-AZ Basic clusters) will go completely offline during an AZ outage. For production data, you must explicitly provision a <strong>Multi-AZ (3-AZ)</strong> cluster with <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and producer <code>acks=all</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>).</li>
  <li><strong>What if we run a Managed Serverless cluster on a steady 100 MB/s workload?</strong> As Demo 1 proved, Serverless unit pricing quickly crosses above Provisioned clusters once traffic is high and continuous. Review billing monthly and graduate to Provisioned or BYOC as soon as steady throughput crosses your break-even point.</li>
  <li><strong>What if a student team (SWP391 LabFlow) or solo developer puts their project on Managed Kafka?</strong> Unless you stay strictly inside a free trial with hard spending caps, a 3-broker MSK Provisioned cluster costs hundreds of dollars per month even at zero traffic. For student projects and solo apps, run Docker Compose KRaft locally (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) — or ask whether PostgreSQL, Redis, or Amazon SQS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1</a>) solves the problem for pennies.</li>
  <li><strong>What if we want to leave a managed vendor next year?</strong> Keep topic/ACL definitions in Terraform, avoid proprietary client APIs in business code, keep consumers idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), and rehearse the MirrorMaker 2 cutover flow from Demo 3 on staging.</li>
</ul>

<div class="note-ct"><strong>Real lessons from <code>cuongthai.com</code> and Cloudflare:</strong>
<ul>
  <li><strong>Cloudflare (official engineering blog, July 19, 2022):</strong> Operating 14 separate Kafka clusters (~330 nodes) across multiple data centers handling over 1 trillion inter-service messages over eight years, Cloudflare self-hosts Kafka with a dedicated infrastructure team — a textbook real-world example of Stage 3 in Demo 1, where huge sustained scale makes self-management cheaper and gives full hardware/network control.</li>
  <li><strong><code>cuongthai.com</code> egress &amp; cost guardrails:</strong> <code>cuongthai.com</code> runs on a single 6 GB VPS and stores images/videos on <strong>Cloudflare R2 specifically to avoid egress bandwidth fees</strong> — the exact same financial principle behind keeping Kafka off public Internet/NAT and enabling Tiered Storage in Demo 2! Likewise, <code>cuongthai.com</code> protects its AI spending with two-tier daily budget caps (soft cap cuts background jobs, hard cap stops all calls), defaults background AI jobs to <strong>OFF</strong> after a forgotten environment variable once auto-generated morning posts and silently ran up charges, and keeps a multi-provider fallback chain to avoid single-vendor lock-in. Finally, the <strong>10/10/2026 incident</strong> (running local dev tests with live production R2 credentials dumped 98 junk files into the production bucket) is a direct warning for Managed Kafka: <strong>never share production API keys or IAM roles with developer laptops</strong>.</li>
</ul></div>

<p><strong>The attacker's angle (two hypothetical scenarios — clearly labeled as scenarios, not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Leaked Public-Endpoint API Key ("Denial of Wallet" + Data Theft):</strong> Unlike a self-hosted cluster hidden inside a private LAN, many entry-level Managed Kafka clusters expose a public Internet endpoint for convenience. If a developer accidentally commits an admin API Key into Git history (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), an attacker can both exfiltrate sensitive events (customer PII, payment logs) <em>and</em> script hundreds of high-partition topics pumping garbage bytes nonstop — triggering a massive Serverless/egress bill ("Denial of Wallet") within hours. <em>Defense:</em> disable public endpoints in production (use PrivateLink/VPC), issue scoped per-service API keys with minimal ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), rotate immediately on leak, and set cloud budget alerts (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">Cloud AWS 0.1</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Over-permissive MSK Security Group &amp; Wildcard IAM Policy:</strong> A team deploys Amazon MSK inside a VPC, opens broker ports to the entire VPC CIDR (<code>10.0.0.0/16</code>), and attaches <code>kafka-cluster:*</code> on <code>Resource: "*"</code> to a shared ECS task role. If a minor public-facing microservice suffers an RCE/SSRF vulnerability, the attacker pivots straight into MSK and reads every payment and user-audit topic in the company. <em>Defense:</em> restrict MSK Security Groups to exact application Security Group IDs and scope every IAM policy to explicit topic/group ARNs.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to destroy a Proof-of-Concept (PoC) Managed Kafka cluster after Friday's demo.</strong> On your laptop, closing Docker Compose stops the container and costs $0. On AWS MSK Provisioned or Confluent Dedicated, a 3-broker cluster keeps billing every single hour 24/7 even with zero messages — and EBS volumes + PrivateLink endpoints keep billing too. Always provision PoC clusters with Terraform (<a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>) so one <code>terraform destroy</code> cleans up every single billable resource cleanly.</p></div>

<h3>How companies actually do this</h3>
<ul>
  <li><strong>Infrastructure as Code (IaC) for everything:</strong> Teams never click through the Confluent Cloud or AWS Console to create production clusters, topics, or ACLs. Clusters, topics, schemas, and service accounts are managed via Terraform providers (<code>aws_msk_cluster</code>, <code>confluent_kafka_topic</code>, <code>redpanda_topic</code>) reviewed in Git pull requests (you will explore full IaC patterns in <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>).</li>
  <li><strong>FinOps tagging &amp; cost guardrails:</strong> Every cluster and topic carries an owner tag (team/service) so billing is visible per team, paired with automated daily cost-anomaly alerts (you will study FinOps deeply in <a href="/courses/cloud-architecture">/courses/cloud-architecture</a> and <a href="/courses/cloud-aws">/courses/cloud-aws</a>).</li>
  <li><strong>Environment separation:</strong> Developers run single-node KRaft Docker locally (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>); staging uses a small Serverless/shared cluster with short retention; production uses Multi-AZ PrivateLink/VPC with strict IAM/ACLs, compression (<code>zstd</code>/<code>lz4</code>), KIP-392 follower fetching (<code>RackAwareReplicaSelector</code> + consumer <code>client.rack</code>), and Tiered Storage.</li>
  <li><strong>Rehearsed Exit Plan &amp; right tool choice:</strong> Platform architects avoid locking business code into vendor-specific extensions unless justified, and continuously evaluate whether a workload truly needs Kafka or fits simpler managed queues like Amazon SQS (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a> and <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "If we use Managed Kafka like Confluent Cloud or Amazon MSK, do we still need to worry about partitions, consumer lag, and idempotency?"</strong><br>
  <em>Sample answer:</em> Yes. Managed Kafka takes over broker operations (patching, disk replacement, KRaft upgrades, TLS certs), but under the Shared Responsibility Model our application team still owns event design, partition keys, consumer lag alerts, DLQs, and idempotent consumers.<br>
  <em>Follow-up "why":</em> "Give one real problem that happens even on the most expensive Managed Kafka tier." (Hot partition from a bad key, or a stalled consumer that stops committing offsets while staying connected.)<br>
  <em>Common mistake:</em> Claiming "Managed Kafka handles scaling and retries automatically so our app code doesn't need DLQ or idempotency."</li>

  <li><strong>[Junior / 1 year] "When would you pick Amazon MSK vs Confluent Cloud vs Redpanda?"</strong><br>
  <em>Sample answer:</em> Pick <strong>Amazon MSK</strong> if the company is all-in on AWS and wants private VPC networking + native IAM Auth without managing static passwords. Pick <strong>Confluent Cloud</strong> if the team wants multi-cloud support and a turnkey managed ecosystem (Schema Registry, Connect, Flink) with minimal ops. Pick <strong>Redpanda</strong> (especially BYOC) if tail latency, C++/no-JVM efficiency, or strict data-residency inside your own cloud account is a top priority.<br>
  <em>Follow-up "why":</em> "Why doesn't a 5-person startup just self-host 3 Kafka brokers on EC2 to save money?" (Because engineering &amp; on-call hours quickly outweigh the broker price difference — plus one bad outage costs far more than the managed fee.)<br>
  <em>Common mistake:</em> Comparing only raw broker hourly prices while ignoring Cross-AZ transfer, Schema Registry/Connect effort, and engineer hours.</li>

  <li><strong>[Mid / 1–2 years] "Our Managed Kafka cloud bill tripled in two months even though broker CPU is below 30%. Where do you look first?"</strong><br>
  <em>Sample answer:</em> Check four places in order: (1) <strong>Network path</strong> — is traffic crossing a NAT Gateway or public Internet instead of PrivateLink/VPC? (2) <strong>Cross-AZ reads</strong> — enable producer compression (<code>zstd</code>/<code>lz4</code>) and KIP-392 Follower Fetching (cluster <code>replica.selector.class=RackAwareReplicaSelector</code> + <code>broker.rack</code> paired with consumer <code>client.rack</code>); (3) <strong>Hot storage &times; RF</strong> — shorten hot SSD retention and enable Tiered Storage; (4) <strong>Idle Serverless partitions</strong> or steady high traffic that crossed above Provisioned pricing.<br>
  <em>Follow-up "why":</em> "Why does Kafka generate so much Cross-AZ traffic compared to a single-node Redis cache?" (Because <code>RF=3</code> replicates every write to 2 other AZs, and multiple consumer groups reading from the leader cross AZs again unless follower fetching is enabled.)<br>
  <em>Common mistake:</em> Immediately downsizing broker CPU/RAM without inspecting data-transfer and storage line items on the bill.</li>

  <li><strong>[Senior / 3+ years] "How would you migrate a live production Kafka cluster from Self-managed EC2 to Amazon MSK (or between two managed providers) with zero data loss and minimal downtime?"</strong><br>
  <em>Sample answer:</em> Keep client code portable via env-driven config, deploy the target cluster with matching topics/ACLs via Terraform, start continuous replication with MirrorMaker 2 (or Cluster Linking) including consumer offset translation, verify consumer idempotency (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), execute a controlled cutover (freeze/switch producers to B, drain consumers on A to <code>lag=0</code>, move consumers to B at translated offsets), validate end-to-end metrics, and keep A warm briefly before decommissioning.<br>
  <em>Follow-up "why":</em> "Why do consumers still need to be idempotent during an offset-translated migration?" (Because offset translation across independent clusters is approximate/conservative, intentionally replaying a few boundary events rather than risking a gap.)<br>
  <em>Common mistake:</em> Proposing "dual-write directly from the app to both Cluster A and Cluster B" without addressing partial-write failures and ordering divergence.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test TCO sensitivity to engineering cost (Demo 1):</strong> Run <code>ENGINEER_HOURLY_USD=10 SELF_OPS_HOURS=15 node chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</code>. Compare the winner of Profile 2 (<code>SaaS tăng trưởng</code>) against the default run (<code>$35/giờ, 40h</code>) and explain why the crossover shifted.</li>
  <li><strong>Scale up the Cross-AZ &amp; Tiered Storage simulation (Demo 2):</strong> Run <code>INGRESS_MB_S=25 COMPRESSION_RATIO=3 node chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</code>. Record the monthly cost of Scenario A vs Scenario D and note the total percentage saved.</li>
  <li><strong>Break migration safety on purpose (Demo 3):</strong> Run <code>IDEMPOTENT_CONSUMER=false node chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</code>. Observe what changes in Scenario 2 (<code>Trùng ghi sai</code>) and explain why idempotency (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) is mandatory for zero-downtime migration.</li>
  <li><strong>LabFlow Architecture &amp; Cost Decision Memo (prepares for <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9.5</a>):</strong> Write a short half-page memo deciding the Kafka hosting model for <strong>LabFlow</strong> at two stages: (a) FPTU capstone SWP391 demo (5 students, 0 budget) and (b) university-wide rollout across 5 campuses on AWS (3-AZ, 200 rooms, IoT sensors + notifications). Specify: hosting choice, auth method, network path, 2 cost guardrails, and exit plan.</li>
</ol>
<p><strong>Done when:</strong> In Step 1, Profile 2 flips to <code>Self-managed (EC2/VM) ($7448/tháng)</code>; in Step 2, Scenario D drops from <code>$52523/tháng</code> to <code>$1718/tháng</code> (<code>giảm 96.7%</code>); in Step 3, Scenario 2 reports <code>Trùng thô=2 | Trùng ghi sai=2</code>; and you have your two-stage LabFlow decision memo ready for Lab 9.5.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Kafka</span><span class="v">A cloud service where the provider operates Kafka brokers, storage, patches, and upgrades while you focus on topics, apps, and consumers.</span></div>
  <div class="kv"><span class="k">Shared Responsibility Model</span><span class="v">The operational split defining what the cloud provider manages (brokers, hardware) vs what your team still owns (keys, lag, ACLs, schemas).</span></div>
  <div class="kv"><span class="k">BYOC (Bring Your Own Cloud)</span><span class="v">A hybrid managed model where Kafka brokers and data run inside your own cloud VPC while the vendor's control plane manages operations remotely.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">True monthly cost combining compute, storage, network transfer, and engineering/on-call labor — not just broker list prices.</span></div>
  <div class="kv"><span class="k">Cross-AZ Data Transfer</span><span class="v">Cloud network fees charged when replication (<code>RF=3</code>) or consumer reads cross Availability Zone boundaries.</span></div>
  <div class="kv"><span class="k">Follower Fetching (KIP-392)</span><span class="v">Kafka feature letting consumers read from a synchronized follower broker in the same AZ — requires both cluster-side <code>replica.selector.class=RackAwareReplicaSelector</code> (with <code>broker.rack</code>) and consumer-side <code>client.rack</code>.</span></div>
  <div class="kv"><span class="k">Tiered Storage</span><span class="v">Offloading older Kafka log segments from expensive local SSDs to cheap object storage (like S3) while keeping them readable by consumers.</span></div>
  <div class="kv"><span class="k">AWS PrivateLink</span><span class="v">Private network connectivity linking your VPC directly to a managed service without traversing the public Internet or a NAT Gateway.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Managed Kafka removes broker ops toil (patching, KRaft upgrades, disk failures, TLS rotation), but under the Shared Responsibility Model <strong>you still own topic design, partition keys, consumer lag, DLQs, schemas, and ACLs</strong>.</li>
  <li><strong>Confluent Cloud</strong> leads in multi-cloud turnkey ecosystem (Schema Registry, Connect, Flink); <strong>Amazon MSK</strong> fits AWS-native VPC + IAM Auth teams; <strong>Redpanda</strong> offers a C++ no-JVM Kafka-compatible engine with low tail latency and strong BYOC data residency.</li>
  <li>TCO depends on traffic shape and team size: <strong>Serverless</strong> wins for small/bursty workloads, <strong>Provisioned/BYOC</strong> wins for steady mid-scale workloads, and <strong>Self-managed</strong> only wins once huge scale amortizes a dedicated platform team.</li>
  <li>The biggest silent bill killers are <strong>NAT/Internet egress</strong>, <strong>Cross-AZ transfer</strong>, and <strong>long hot-SSD retention &times; RF=3</strong> — fix them with PrivateLink/VPC, <code>zstd</code>/<code>lz4</code> compression, KIP-392 Follower Fetching (<code>RackAwareReplicaSelector</code> + consumer <code>client.rack</code>), and Tiered Storage.</li>
  <li>Avoid vendor lock-in by keeping client code purely standard Kafka API driven by environment variables, managing topics/ACLs via Terraform, and keeping consumers idempotent for safe MirrorMaker 2 cluster migrations.</li>
  <li>Never expose production Managed Kafka endpoints publicly or share production API keys with dev machines — pair least-privilege IAM/ACLs with hard cloud budget alerts.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon MSK Developer Guide — What is Amazon MSK?</span><span class="lc-sub">Official AWS documentation comparing MSK Provisioned vs MSK Serverless, VPC networking, IAM Auth, and tiered storage.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌩️</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Kafka &amp; Cloud Ecosystem</span><span class="lc-sub">Official guide to Kafka concepts, Schema Registry, managed connectors, security, and cloud architecture patterns.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🐼</span>
  <span class="lc-body"><span class="lc-title">Redpanda Official Documentation</span><span class="lc-sub">Architecture of the C++ Kafka-compatible engine, BYOC deployment model, and tiered storage guide.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Reference for MirrorMaker 2, follower fetching (client.rack), tiered storage, and KRaft production operations.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Real-world case study of operating 14 self-managed Kafka clusters (~330 nodes) at massive scale since 2014.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Vận hành Kafka trên production</span>
<h2>Kafka dịch vụ (Managed Kafka): Confluent Cloud, Amazon MSK, Redpanda — tự nuôi hay thuê và hoá đơn thật</h2>
<p class="lead">Qua các bài <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3</a>, bạn đã thấy tự vận hành một cụm Apache Kafka 4.x (KRaft) vất vả thế nào: canh <code>UnderReplicatedPartitions</code> lúc 3 giờ sáng, xoay chứng chỉ TLS trước ngày hết hạn, giữ ổ đĩa dưới 80%, bóp băng thông khi reassign partition, và nâng cấp cuốn chiếu từng nút qua 3 Availability Zone. Đội backend nào rồi cũng đứng trước ngã ba: <strong>tự vận hành (Self-managed) hay thuê Kafka dịch vụ (Managed Kafka)?</strong> Bài này giúp bạn đặt lên bàn cân Tự vận hành, <strong>Confluent Cloud</strong>, <strong>Amazon MSK</strong> và <strong>Redpanda</strong>; bóc tách bốn khoản tiền ngầm dễ làm nổ hoá đơn cloud (băng thông Cross-AZ, NAT/Internet egress, ổ SSD nóng và công kỹ sư); và cách viết mã Node.js / Spring Boot không bị khoá chặt nhà cung cấp — kiểm chứng bằng ba mô phỏng Node.js chạy thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2 — Cloud so với VPS bạn đang chạy</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-3-ha-tang-toan-cau">Cloud AWS 0.3 — Hạ tầng toàn cầu: region, Availability Zone</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 — NAT gateway và VPC endpoint</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1 — RDS cho PostgreSQL</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">Cloud AWS 6.2 — Sao lưu, Multi-AZ và bản đọc</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a>: bạn đã nắm vì sao doanh nghiệp thuê CSDL dịch vụ thay vì tự vá máy chủ Linux, cách AWS chia Region/AZ và mạng VPC, vì sao NAT Gateway tính tiền theo từng GB, và cách khai báo hạ tầng bằng Terraform. <strong>Bài này không giảng lại nền tảng cloud hay RDS chung</strong> — mà đi thẳng vào phần đặc thù của Kafka: ranh giới trách nhiệm chung cho Kafka, khác biệt kiến trúc giữa Confluent Cloud, Amazon MSK và Redpanda (gồm cả mô hình BYOC), vì sao <code>RF=3</code> làm phình hoá đơn Cross-AZ, cách Follower Fetching (KIP-392) cùng Tiered Storage cắt mạnh chi phí, và quy trình chuyển cụm không mất sự kiện.</p></div>

<h3>1. Tự vận hành (Self-managed) vs Thuê dịch vụ (Managed) — ai thật sự phải trực lúc 3 giờ sáng?</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn điều hành đội xe tải giao hàng cho một kho thương mại điện tử. <strong>Tự vận hành Kafka (Self-managed)</strong> giống như tự mua dàn xe tải: bạn tự trả tiền mua xe, tự bảo dưỡng định kỳ, 2 giờ sáng nổ lốp thì tự gọi cứu hộ, tự đăng kiểm và nuôi thợ sửa xe. <strong>Thuê Kafka dịch vụ (Managed Kafka)</strong> giống như thuê hãng vận tải trọn gói: họ lo xe, bảo dưỡng, đổi xe mới ngay nếu hỏng giữa đường — <em>nhưng chính bạn vẫn phải đóng gói hàng đúng quy cách, ghi đúng địa chỉ giao, và có người bốc dỡ kịp giờ</em>.</p>

<p>Ranh giới đó gọi là <strong>Shared Responsibility Model (Mô hình trách nhiệm chung)</strong>. Thuê Confluent Cloud, Amazon MSK hay Redpanda Cloud giúp bạn thoát khỏi gánh nặng bảo trì broker, nhưng <strong>không bao giờ</strong> tự sửa hộ bạn một khoá partition bị lệch (hot partition — <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), một consumer kẹt vì xử lý quá chậm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), thiếu khay thư chết DLQ cho bản ghi độc (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>), hay sửa schema làm vỡ ứng dụng đội khác (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Ứng dụng &amp; Dữ liệu</span><span class="lz-v"><strong>Luôn là BẠN (dù tự nuôi hay thuê):</strong> thiết kế sự kiện, chọn partition key, cấu hình <code>acks=all</code>, consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>), retry/DLQ và giám sát consumer lag.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Quản trị &amp; Phân quyền</span><span class="lz-v"><strong>Chia sẻ (BẠN khai báo bằng mã IaC, nhà cung cấp thực thi):</strong> tên topic, số partition, <code>retention.ms</code>, luật tương thích Schema Registry và ACL / IAM quyền tối thiểu (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Vận hành cụm Kafka</span><span class="lz-v"><strong>Nhà cung cấp lo ở Managed (BẠN lo ở Self-managed):</strong> cụm KRaft controller, thay broker chết, vá hệ điều hành/JVM/Kafka, xoay chứng chỉ TLS, mở rộng đĩa và nâng cấp cuốn chiếu (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Hạ tầng vật lý &amp; Cloud</span><span class="lz-v"><strong>Nhà cung cấp cloud lo:</strong> trung tâm dữ liệu, Availability Zone, máy ảo, ổ đĩa vật lý và hạ tầng mạng lõi.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Mô hình triển khai</th>
      <th>Ai lo nâng cấp broker &amp; thay máy hỏng?</th>
      <th>Tốc độ dựng ban đầu</th>
      <th>Gánh nặng vận hành</th>
      <th>Phù hợp nhất khi nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tự vận hành trên VM / EC2</strong> (hoặc Docker cục bộ cho dev)</td>
      <td>Đội bạn tự làm (script hoặc Ansible)</td>
      <td>Chậm nếu làm chuẩn 3-AZ; vài phút với Docker học tập (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>)</td>
      <td>Cao — trực ca toàn bộ tầng broker</td>
      <td>Học tập/đồ án, phòng máy riêng on-premise, hoặc quy mô rất lớn có đội Platform riêng</td>
    </tr>
    <tr>
      <td><strong>Tự vận hành trên Kubernetes</strong> (dùng Operator như Strimzi)</td>
      <td>Operator tự động phần lớn; đội bạn vẫn gánh Kubernetes + lưu trữ + trực ca</td>
      <td>Trung bình (đòi hỏi vững Kubernetes)</td>
      <td>Trung bình-Cao (sẽ học kỹ ở <a href="/courses/kubernetes">/courses/kubernetes</a>)</td>
      <td>Công ty đã vận hành thành thạo hệ thống stateful trên Kubernetes đa cloud / on-prem</td>
    </tr>
    <tr>
      <td><strong>Managed Provisioned / BYOC</strong> (MSK Provisioned, Confluent Dedicated, Redpanda Dedicated/BYOC)</td>
      <td>Tầng điều khiển của hãng (tự thay broker hỏng, nâng cấp cuốn chiếu quản trị sẵn)</td>
      <td>Nhanh (vài phút qua Terraform)</td>
      <td>Thấp — chỉ tập trung định cỡ và theo dõi ứng dụng</td>
      <td>SaaS đang tăng trưởng và hệ production vừa–lớn, tải ổn định và cần SLA độ trễ rõ ràng</td>
    </tr>
    <tr>
      <td><strong>Managed Serverless / Co giãn</strong> (Confluent Basic/Standard, MSK Serverless, Redpanda Serverless)</td>
      <td>Hãng lo trọn gói; ẩn hẳn khái niệm số lượng broker</td>
      <td>Nhanh nhất (vài giây tới vài phút)</td>
      <td>Thấp nhất — trả theo lượng dùng &amp; partition-giờ</td>
      <td>Startup, tải nhỏ/giật cục, sản phẩm mới thử nghiệm chưa có kỹ sư DevOps chuyên trách</td>
    </tr>
  </tbody>
</table>

<h3>2. So sánh ba đại diện lớn: Confluent Cloud, Amazon MSK và Redpanda</h3>
<p>Khi đi phỏng vấn hay họp thiết kế hệ thống và nghe nhắc "Managed Kafka", gần như luôn xoay quanh ba cái tên dưới đây. Điểm chung lớn nhất là cả ba đều hỗ trợ <strong>giao thức dây (wire protocol) của Apache Kafka</strong> — tức là thư viện Java <code>kafka-clients</code>, Spring Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>) và client Node.js (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) đều kết nối được — nhưng lõi bên trong, hệ sinh thái và mô hình mạng lại khác nhau rất rõ.</p>

<ul>
  <li><strong>Confluent Cloud:</strong> Do chính Confluent vận hành (thành lập năm 2014 bởi ba tác giả Kafka là Jay Kreps, Neha Narkhede và Jun Rao). Đây là dịch vụ streaming thuần cloud chạy trên cả AWS, Google Cloud và Azure. Điểm mạnh vượt trội là <strong>hệ sinh thái trọn gói bật là dùng</strong>: có sẵn Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), hàng chục connector Kafka Connect quản trị sẵn (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>), xử lý luồng với Flink, lưu trữ phân tầng (Tiered Storage) và Cluster Linking đồng bộ đa vùng. Đánh đổi: chi phí tăng nhanh khi lưu lượng cao liên tục hoặc phát sinh băng thông liên cloud; nếu dùng sâu tính năng riêng của Confluent thì sau này rời đi sẽ tốn công hơn.</li>
  <li><strong>Amazon MSK (Managed Streaming for Apache Kafka):</strong> Dịch vụ Apache Kafka chính chủ của AWS, triển khai trực tiếp bên trong <strong>VPC AWS</strong> của bạn (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-1-vpc-subnet">Cloud AWS 3.1</a>). Có hai chế độ chính: <strong>MSK Provisioned</strong> (bạn chọn dòng máy broker, số lượng broker trên 2–3 AZ, dung lượng đĩa EBS và tùy chọn Tiered Storage) và <strong>MSK Serverless</strong> (ẩn kích cỡ broker, tự co giãn theo tải, tính tiền theo giờ cụm, giờ partition và dung lượng ghi/đọc/lưu). Ưu thế số 1 cho đội chạy trên AWS là <strong>tích hợp gốc</strong>: dữ liệu đi hoàn toàn trong VPC riêng (không tốn phí ra Internet tới ứng dụng EC2/ECS/Lambda cùng region), xác thực thẳng bằng <strong>AWS IAM Role</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5</a> — không phải xoay mật khẩu SCRAM tĩnh!), và gắn mượt với KMS, CloudWatch. Đánh đổi: chỉ có trên AWS; với MSK Provisioned bạn vẫn phải tự tính kích cỡ cụm và giới hạn partition; còn Schema Registry hay Debezium phải ghép thêm AWS Glue Schema Registry hoặc MSK Connect.</li>
  <li><strong>Redpanda:</strong> Nền tảng streaming tương thích API Kafka được viết lại từ đầu bằng <strong>C++</strong> — <strong>không cần JVM</strong> (loại bỏ những đợt khựng do thu gom rác GC của Java) và <strong>không cần ZooKeeper</strong> (dùng Raft gốc từ đầu), thiết kế kiến trúc mỗi luồng bám một nhân CPU để giữ độ trễ đuôi (tail latency) thấp và nhẹ phần cứng hơn. Redpanda cho bạn ba lựa chọn: tự chạy (một tệp nhị phân/container gọn), Redpanda Cloud Serverless/Dedicated, và mô hình <strong>BYOC (Bring Your Own Cloud — mang cloud của bạn tới)</strong>: tầng dữ liệu (data plane) nằm ngay trong tài khoản AWS/GCP/Azure của công ty bạn (dữ liệu nhạy cảm không rời khỏi VPC và bạn dùng chính chiết khấu hạ tầng cloud của mình), còn tầng điều khiển (control plane) của Redpanda lo nâng cấp và giám sát từ xa. Đánh đổi: đây là động cơ riêng (không phải mã nguồn Apache Kafka gốc), cộng đồng bên thứ ba nhỏ hơn Apache Kafka, và nếu tự cài đặt bạn cần đọc kỹ điều khoản giấy phép (một số tính năng doanh nghiệp dùng giấy phép hạn chế nguồn chứ không thuần Apache 2.0).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Apache Kafka 4.x tự vận hành (KRaft)</th>
      <th>Confluent Cloud</th>
      <th>Amazon MSK (Provisioned / Serverless)</th>
      <th>Redpanda (Cloud / BYOC / Tự cài)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Động cơ lõi</strong></td>
      <td>Apache Kafka gốc (JVM + KRaft)</td>
      <td>Động cơ tương thích Kafka thuần cloud (Kora)</td>
      <td>Apache Kafka gốc (JVM + KRaft)</td>
      <td>Động cơ C++ tương thích giao thức Kafka, không JVM</td>
    </tr>
    <tr>
      <td><strong>Nơi chạy</strong></td>
      <td>Mọi cloud, VPS hoặc máy chủ nội bộ</td>
      <td>Đa cloud (AWS, GCP, Azure)</td>
      <td>Chỉ AWS (nằm ngay trong VPC của bạn)</td>
      <td>Đa cloud (SaaS, BYOC trong VPC của bạn, hoặc tự cài)</td>
    </tr>
    <tr>
      <td><strong>Hệ sinh thái đi kèm</strong></td>
      <td>Tự ghép (Schema Registry, Debezium, Prometheus)</td>
      <td>Đầy đủ nhất: Schema Registry, Connect quản trị sẵn, Flink</td>
      <td>Thuần AWS: IAM, KMS, CloudWatch, MSK Connect, Glue Registry</td>
      <td>Tích hợp sẵn Schema Registry, HTTP proxy, Redpanda Connect</td>
    </tr>
    <tr>
      <td><strong>Xác thực &amp; Mạng riêng</strong></td>
      <td>Tự cấu hình TLS/mTLS, SCRAM, ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>)</td>
      <td>API Key (SASL_SSL), OAuth, AWS PrivateLink / VPC Peering</td>
      <td>AWS IAM Auth gốc, mTLS, SCRAM; chạy thẳng trong private subnet</td>
      <td>SASL_SSL (SCRAM/OAuth), mTLS, PrivateLink / BYOC VPC</td>
    </tr>
    <tr>
      <td><strong>Khoản tính tiền chính</strong></td>
      <td>VM/EC2 + đĩa EBS + Cross-AZ + <strong>Công kỹ sư trực ca</strong></td>
      <td>CKU (dedicated) hoặc lưu lượng/partition + egress + Connect</td>
      <td>Giờ broker + EBS + Cross-AZ (Prov) hoặc cụm/partition/GB (Serverless)</td>
      <td>Gói cụm hoặc phí control plane BYOC + tiền máy chủ cloud của bạn</td>
    </tr>
    <tr>
      <td><strong>Hợp nhất với ai</strong></td>
      <td>Lab học tập, on-prem, hoặc quy mô cực lớn có đội Platform</td>
      <td>Đội muốn ít vận hành nhất và cần sẵn Schema Registry + Connect</td>
      <td>Công ty chạy thuần AWS, ưu tiên mạng VPC riêng và IAM</td>
      <td>Hệ thống nhạy độ trễ đuôi hoặc cần giữ dữ liệu nội bộ kiểu BYOC</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đồ án sinh viên, máy dev cá nhân hay web chạy một VPS (như cuongthai.com)?</div><div class="lz-nsub">Dùng Docker Compose KRaft (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) — hoặc kiểm tra trước xem có thật sự cần Kafka không hay PostgreSQL/Redis/SQS đã đủ (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đội nhỏ–vừa (&lt; 10–30 dev backend), tải nhẹ hoặc giật cục, chưa có SRE chuyên Kafka?</div><div class="lz-nsub">Chọn <strong>Managed Serverless</strong> (Confluent Cloud Standard / MSK Serverless / Redpanda Serverless) để ra tính năng nhanh mà không mất ngủ vì trực broker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Toàn bộ backend đã nằm trong VPC AWS với lưu lượng ổn định 24/7?</div><div class="lz-nsub"><strong>Amazon MSK Provisioned</strong> (IAM Auth + mạng private) hoặc <strong>Confluent/Redpanda qua PrivateLink / BYOC</strong> tránh phí Internet egress và rẻ hơn Serverless khi tải đều.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Yêu cầu chặt về cư trú dữ liệu (ngân hàng/fintech/y tế) + cần độ trễ thấp mà ngại tự trực?</div><div class="lz-nsub">Cân nhắc <strong>BYOC (Bring Your Own Cloud)</strong> (Redpanda BYOC) hoặc <strong>Amazon MSK</strong> nằm kín trong private subnet khoá chặt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lưu lượng cực lớn (hàng trăm MB/s, hàng chục/trăm broker) + có đội Platform/SRE riêng?</div><div class="lz-nsub"><strong>Tự vận hành Apache Kafka 4.x (hoặc Redpanda)</strong> trên VM/Kubernetes thắng về chi phí đơn vị vì chi phí nhân sự cố định được chia đều cho rất nhiều broker.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "Managed Kafka Serverless" nghĩa là "không chạy thì 0 đồng" và không lo hoá đơn.</strong> Khác với AWS Lambda không có request thì không tốn tiền, Kafka Serverless vẫn phải nuôi metadata cụm, điểm cuối mạng và trạng thái từng partition 24/7 — nên phí <strong>giờ cụm (cluster-hour)</strong> và phí <strong>giờ partition (partition-hour)</strong> vẫn chạy đều kể cả cuối tuần không có bản ghi nào! Nếu bạn tạo thử 200 topic &times; 12 partition rồi quên xoá, 2.400 partition nhàn rỗi đó vẫn âm thầm nhảy tiền. Luôn bật cảnh báo ngân sách cứng (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">Cloud AWS 0.1</a>) và dọn sạch partition thử nghiệm.</p></div>

<h3>3. Giải phẫu hoá đơn thật (TCO): bốn khoản tiền ngầm khiến nhiều đội "ngã ngửa"</h3>
<p><strong>Liên tưởng đời thường:</strong> Thuê một căn hộ thấy giá phòng rất rẻ, nhưng cuối tháng mở hoá đơn ra thấy tiền gửi xe, phí dịch vụ và điện nước bậc thang cộng lại gấp đôi tiền phòng. Hoá đơn Kafka trên cloud y hệt như vậy. Tiền thuê máy chủ broker thường <em>không</em> phải cú sốc lớn nhất — bốn hệ số nhân ngầm dưới đây mới là thứ đốt tiền:</p>

<ol>
  <li><strong>Băng thông liên vùng (Cross-AZ Data Transfer) &amp; phí ra Internet/NAT:</strong> Với <code>replication.factor=3</code> trải 3 Availability Zone (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>), cứ 1 GB producer ghi vào leader là lập tức nhân bản sang 2 follower ở <em>hai AZ khác</em> (<strong>tốn 2&times; băng thông Cross-AZ</strong>). Chưa hết: nếu 3 consumer group cùng đọc từ leader, khoảng 2/3 lượt đọc lại băng qua AZ khác một lần nữa! Nếu ứng dụng lại đi vòng qua <strong>NAT Gateway</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4</a>) để gọi endpoint công khai của Managed Kafka, bạn gánh thêm phí xử lý NAT <em>cộng</em> phí băng thông ra Internet cho từng GB.</li>
  <li><strong>Ổ đĩa SSD nóng &times; RF &times; Thời gian lưu (Retention):</strong> Giữ 30 ngày sự kiện không nén trên ổ đĩa SSD/EBS nhanh với <code>RF=3</code> kèm 40% khoảng trống an toàn sẽ nhân dung lượng dữ liệu gốc lên <code>3 &times; 1,4 = 4,2 lần</code>. Bật <strong>Tiered Storage (Lưu trữ phân tầng)</strong> — chỉ giữ 1–2 ngày mới nhất trên SSD nóng của broker, còn các segment cũ đẩy sang kho đối tượng giá rẻ (như S3) — giúp chi phí đĩa rơi mạnh mà vẫn đọc lại lịch sử bình thường (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>).</li>
  <li><strong>Dư phòng đỉnh tải vs điểm giao cắt đơn giá Serverless:</strong> Cụm Provisioned phải mua đủ lớn cho <em>đỉnh tải</em> (ví dụ flash sale cao gấp 10 lần giờ thường) và trả tiền 24/7, rất lãng phí khi tải nhỏ và giật cục. Ngược lại, Serverless tính đơn giá theo GB cao hơn — cực rẻ lúc 0,5 MB/s, nhưng lại đắt gấp 2–3 lần Provisioned khi tải đi vào ổn định 15–20 MB/s!</li>
  <li><strong>Công kỹ sư &amp; trực ca (khoản chi ẩn của tự vận hành):</strong> Nhìn hoá đơn AWS thấy 3 máy EC2 rẻ hơn thuê MSK hay Confluent. Nhưng cộng thêm 30–50 giờ/tháng của kỹ sư backend/SRE để vá lỗi, xoay chứng chỉ, canh đĩa, reassign partition và xử lý sự cố — tổng chi phí sở hữu (<strong>TCO — Total Cost of Ownership</strong>) của tự vận hành thường lại <em>đắt hơn</em> ở quy mô nhỏ và vừa.</li>
</ol>

<p><strong>Chạy thử Demo 1 — Mô hình điểm giao cắt TCO (đo trên máy soạn macOS arm64, Node v26.8.1 — phép tính tất định; đơn giá USD là giả định minh hoạ để thấy cấu trúc chi phí, khi lập dự toán thật luôn thay bằng bảng giá chính thức của hãng):</strong> Xem đội nào thắng TCO qua ba giai đoạn — Startup/LabFlow &rarr; SaaS tăng trưởng &rarr; Nền tảng quy mô lớn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</span>
<span class="tok-comment">// Ước lượng TCO tháng = Hạ tầng (broker + đĩa*RF + Cross-AZ) + Công kỹ sư vận hành</span>
const crossAzGb = ingressGb * (RF - 1) + egressGb * (2 / 3);
const selfInfra = brokers * RATE.vmBrokerMonth + diskTotalGb * RATE.ebsGbMonth + crossAzGb * RATE.crossAzGb;
const selfOps = SELF_OPS_HOURS * p.selfOpsFactor * ENG_HOURLY_USD;
const provInfra = brokers * RATE.managedBrokerMonth + diskTotalGb * RATE.ebsGbMonth + crossAzGb * RATE.crossAzGb;
const provOps = MANAGED_PROV_OPS_HOURS * p.selfOpsFactor * ENG_HOURLY_USD;</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Giả định nhân công: $35/giờ | Self-managed=40h/tháng | Managed Prov=8h | Serverless=3h
Lưu ý: Đơn giá USD chỉ là GIẢ ĐỊNH MINH HOẠ để thấy cấu trúc TCO, không phải báo giá thật.

=== 1. Startup / LabFlow giai đoạn đầu (tải nhỏ, giật cục) ===
  Tải TB=0.5 MB/s (đỉnh 5 MB/s) | Nhập=1266 GB/tháng | Số broker 3-AZ=3 | Đĩa dự phòng=1240 GB
  - Self-managed (EC2/VM) : Hạ tầng=$   748 | Công kỹ sư=$ 1120 | TỔNG=$  1868/tháng
  - Managed Provisioned   : Hạ tầng=$  1168 | Công kỹ sư=$  224 | TỔNG=$  1392/tháng
  - Managed Serverless    : Hạ tầng=$   561 | Công kỹ sư=$  105 | TỔNG=$   666/tháng
  =&gt; Rẻ nhất về TCO: Managed Serverless ($666/tháng)

=== 2. SaaS tăng trưởng (tải vừa, ổn định 24/7) ===
  Tải TB=15 MB/s (đỉnh 35 MB/s) | Nhập=37969 GB/tháng | Số broker 3-AZ=3 | Đĩa dự phòng=37209 GB
  - Self-managed (EC2/VM) : Hạ tầng=$  7298 | Công kỹ sư=$ 1400 | TỔNG=$  8698/tháng
  - Managed Provisioned   : Hạ tầng=$  7718 | Công kỹ sư=$  280 | TỔNG=$  7998/tháng
  - Managed Serverless    : Hạ tầng=$ 16541 | Công kỹ sư=$  105 | TỔNG=$ 16646/tháng
  =&gt; Rẻ nhất về TCO: Managed Provisioned ($7998/tháng)

=== 3. Hệ thống quy mô lớn (lưu lượng rất cao, nhiều cụm / đội Platform riêng) ===
  Tải TB=260 MB/s (đỉnh 540 MB/s) | Nhập=658125 GB/tháng | Số broker 3-AZ=24 | Đĩa dự phòng=644963 GB
  - Self-managed (EC2/VM) : Hạ tầng=$130241 | Công kỹ sư=$ 2100 | TỔNG=$132341/tháng
  - Managed Provisioned   : Hạ tầng=$133601 | Công kỹ sư=$  420 | TỔNG=$134021/tháng
  - Managed Serverless    : Hạ tầng=$349400 | Công kỹ sư=$  105 | TỔNG=$349505/tháng
  =&gt; Rẻ nhất về TCO: Self-managed (EC2/VM) ($132341/tháng)</div>

<p>Đọc kỹ ba điểm giao cắt đó — chúng giải thích gần như mọi quyết định kiến trúc Kafka ngoài đời thật:</p>
<ul>
  <li><strong>Giai đoạn 1 (0,5 MB/s trung bình, đỉnh 5 MB/s):</strong> Tự vận hành nhìn tiền VM rất rẻ (<code>$748</code>), nhưng cộng công kỹ sư lại vọt lên <code>$1.868</code>. <strong>Managed Serverless (<code>$666</code>) thắng gọn</strong> vì không phải trả tiền nuôi 3 broker nhàn rỗi lẫn công trực ca.</li>
  <li><strong>Giai đoạn 2 (15 MB/s ổn định 24/7):</strong> Managed Serverless vọt lên <code>$16.646</code> (đắt hơn gấp đôi!) vì đơn giá theo GB nhân liên tục suốt tháng. Lúc này <strong>Managed Provisioned (<code>$7.998</code>) dẫn đầu</strong>, vượt cả Tự vận hành (<code>$8.698</code>).</li>
  <li><strong>Giai đoạn 3 (260 MB/s, 24 broker):</strong> Khi hệ thống có hàng chục broker, phần chênh lệch dịch vụ nhân với 24 máy vượt qua chi phí cố định của đội kỹ sư Platform — <strong>Tự vận hành (<code>$132.341</code>) vượt lên rẻ nhất</strong>, bỏ xa Managed Provisioned (<code>$134.021</code>) và Serverless (<code>$349.505</code>).</li>
</ul>

<p><strong>Chạy thử Demo 2 — Cắt mạnh hoá đơn mạng và đĩa bằng tối ưu kiến trúc (đo trên máy soạn macOS arm64, Node v26.8.1 — đơn giá giả định minh hoạ):</strong> Giờ phóng to riêng phần mạng và lưu trữ cho tải 10 MB/s, 3 nhóm consumer, giữ 30 ngày. Nhìn chuyện gì xảy ra khi ta sửa từng lỗi kiến trúc: bỏ NAT/Internet egress, bật nén lô (<code>zstd</code>/<code>lz4</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>), bật <strong>Follower Fetching (KIP-392, có từ Kafka 2.4)</strong> — kết hợp phía broker cấu hình <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> (cùng <code>broker.rack</code> khớp AZ ID) với phía consumer đặt <code>client.rack</code> để đọc từ follower nằm <em>cùng AZ</em> — và bật <strong>Tiered Storage</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</span>
<span class="tok-comment">// KIP-392 Follower Fetching (broker: RackAwareReplicaSelector + broker.rack; consumer: client.rack) triệt tiêu đọc khác AZ; Tiered Storage đẩy ngày cũ ra khỏi SSD x3</span>
const replCrossAzGb = wireIngressGb * (RF - 1);
const readCrossAzGb = followerFetch ? 0 : wireEgressGb * (2 / 3);
const hotSsdGb = retainedGb * (hotDays / RETENTION_DAYS) * RF;
const coldObjGb = retainedGb * (coldDays / RETENTION_DAYS);</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: ghi=10 MB/s | nhóm đọc=3 | lưu=30 ngày (nóng 2 ngày) | RF=3 | tỉ lệ nén=2.5x
Lưu ý: Đơn giá USD chỉ là GIẢ ĐỊNH MINH HOẠ để so sánh hiệu quả tối ưu kiến trúc.

A. Bẫy phổ biến (qua NAT/Internet + không nén + SSD 30 ngày)
  Mạng   : Cross-AZ=101250 GB | NAT=101250 GB | Chi phí mạng=$13416
  Lưu trữ: SSD nóng(x3)=75938 GB | Object=0 GB | Chi phí đĩa=$7594
  =&gt; TỔNG mạng + lưu trữ = $21009/tháng (giảm 0.0% so với A)

B. Chuyển sang PrivateLink/VPC nội bộ (bỏ NAT &amp; Internet)
  Mạng   : Cross-AZ=101250 GB | NAT=0 GB | Chi phí mạng=$2025
  Lưu trữ: SSD nóng(x3)=75938 GB | Object=0 GB | Chi phí đĩa=$7594
  =&gt; TỔNG mạng + lưu trữ = $9619/tháng (giảm 54.2% so với A)

C. Thêm nén zstd/lz4 + Follower Fetching (KIP-392: RackAwareReplicaSelector + client.rack)
  Mạng   : Cross-AZ=20250 GB | NAT=0 GB | Chi phí mạng=$405
  Lưu trữ: SSD nóng(x3)=30375 GB | Object=0 GB | Chi phí đĩa=$3038
  =&gt; TỔNG mạng + lưu trữ = $3443/tháng (giảm 83.6% so với A)

D. Kết hợp Tiered Storage (2 ngày SSD nóng + 28 ngày Object Storage)
  Mạng   : Cross-AZ=20250 GB | NAT=0 GB | Chi phí mạng=$405
  Lưu trữ: SSD nóng(x3)=2025 GB | Object=9450 GB | Chi phí đĩa=$420
  =&gt; TỔNG mạng + lưu trữ = $825/tháng (giảm 96.1% so với A)</div>

<p>Nhìn mức giảm đó: <strong>$21.009 &rarr; $825/tháng (giảm 96,1%)</strong> trên <em>cùng một lưu lượng ứng dụng</em>, không rơi một sự kiện nào và vẫn giữ đủ 30 ngày lịch sử! Bỏ đường vòng NAT/Internet lập tức cắt hơn một nửa hoá đơn (-54,2%), thêm nén + Follower Fetching KIP-392 kéo lượng Cross-AZ giảm 5 lần (<code>101.250 GB &rarr; 20.250 GB</code>), còn Tiered Storage đưa dung lượng SSD nóng 3&times; từ <code>30.375 GB</code> xuống chỉ còn <code>2.025 GB</code>.</p>

<p><strong>Điều kiện bắt buộc phía cụm cho KIP-392 (phải bật đủ hai phía):</strong> Chỉ đặt <code>client.rack</code> ở consumer là <em>không đủ</em> để giảm phí Cross-AZ! Mặc định Apache Kafka dùng <code>LeaderSelector</code>, nên broker sẽ bỏ qua <code>client.rack</code> và vẫn trả dữ liệu từ partition leader. Muốn Follower Fetching thật sự hoạt động, <strong>phía cụm/broker</strong> bắt buộc phải cấu hình <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> kèm <code>broker.rack</code> khớp mã AZ ID vật lý (ví dụ <code>use1-az1</code> trên AWS — không dùng tên logic như <code>us-east-1a</code> vì tên logic có thể ánh xạ sang AZ vật lý khác nhau giữa các tài khoản AWS). Với Kafka tự vận hành và Amazon MSK Provisioned, bạn cần bật tham số này trong cấu hình broker / <code>aws_msk_configuration</code> (xem Mục 5 bên dưới); còn với Confluent Cloud hay Redpanda Cloud, hãy kiểm tra chắc chắn gói cụm đang dùng đã bật sẵn tính năng follower fetching theo rack trước khi kỳ vọng cắt giảm hoá đơn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cho ứng dụng trong private subnet AWS nối ra Managed Kafka công khai đi vòng qua NAT Gateway.</strong> Vì Kafka bơm hàng chục tới hàng trăm nghìn GB liên tục (producer đẩy lô + nhiều nhóm consumer đọc liên miên), mỗi GB đi qua NAT Gateway đều bị thu phí xử lý NAT <em>cộng</em> phí egress Internet. Ở Demo 2 trên, riêng một lỗi nối mạng đó đã ngốn hơn $11.000/tháng tiền "thuế vô ích"! Trên production, luôn kết nối qua <strong>subnet riêng cùng VPC (MSK)</strong>, <strong>AWS PrivateLink</strong> hoặc <strong>VPC Peering</strong> — tuyệt đối không đi qua NAT ra Internet.</p></div>

<h3>4. Kết nối an toàn, tránh khoá chặt nhà cung cấp (Vendor Lock-in) và chuyển cụm không gián đoạn</h3>
<p>Nỗi lo lớn nhất khi thuê dịch vụ là <strong>Vendor Lock-in (Khoá chặt nhà cung cấp)</strong>: nếu năm sau hãng tăng giá 40%, hoặc quy định pháp lý yêu cầu chuyển từ Confluent Cloud sang Amazon MSK (hay từ Tự vận hành sang Redpanda BYOC) thì sao? Tin vui là mọi hãng lớn đều dùng chung giao thức Kafka chuẩn; lock-in đa phần là do đội ngũ <em>tự trói mình</em> bằng cách nhúng SDK độc quyền vào code nghiệp vụ và bỏ qua kỷ luật chuyển cụm.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Mạng riêng</span><span class="lz-t">PrivateLink / VPC</span><span class="lz-d">Không phơi broker ra Internet công khai. Đặt MSK trong private subnet hoặc nối Confluent/Redpanda qua AWS PrivateLink để dữ liệu chạy trên mạng lõi nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Biến môi trường</span><span class="lz-t">Tách lớp cấu hình</span><span class="lz-d">Đưa <code>bootstrap.servers</code>, thông tin <code>SASL</code>/<code>IAM</code> và <code>client.rack</code> vào biến môi trường / YAML — mã nghiệp vụ chỉ dùng API Kafka chuẩn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Nhân bản cụm</span><span class="lz-t">MirrorMaker 2</span><span class="lz-d">Khi chuyển từ Cụm A sang Cụm B, dùng MirrorMaker 2 (hoặc Cluster Linking) sao chép liên tục topic kèm điểm mốc dịch offset (checkpoint) của consumer group.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Xả sạch &amp; cắt</span><span class="lz-t">Xả A về lag=0</span><span class="lz-d">Đổi producer sang B, để consumer đọc xả sạch A về <code>lag=0</code>, rồi mới chuyển consumer sang B tại offset đã dịch (có consumer idempotent bảo vệ — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</span></div>
</div>

<p><strong>Chạy thử Demo 3 — Chuyển cụm LabFlow không gián đoạn từ Tự vận hành (Cụm A) sang Managed Kafka (Cụm B) (đo trên máy soạn macOS arm64, Node v26.8.1 — số đếm tất định):</strong> Quan sát vì sao "đổi vội chuỗi kết nối" làm mất trắng dữ liệu đang nằm trong hàng đợi, còn quy trình MirrorMaker 2 + xả sạch về <code>lag=0</code> + consumer idempotent giao trọn vẹn <code>30/30</code> sự kiện:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</span>
<span class="tok-comment">// Pha 2: dừng ghi mới vào A, xả sạch consumer trên A tới lag=0, rồi đọc tiếp trên B tại offset đã dịch</span>
while (consumerOffsetA &lt; clusterA.length) {
  delivered.push(clusterA[consumerOffsetA++]);
}
const translatedOffsetOnB = Math.max(0, CUTOVER_AT - 2); <span class="tok-comment">// lùi nhẹ điểm mốc để tránh hụt sự kiện</span>
for (let idx = translatedOffsetOnB; idx &lt; clusterB.length; idx++) {
  delivered.push(clusterB[idx]);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Di chuyển cụm A -&gt; Cụm B: tổng=30 sự kiện | thời điểm cắt=18 | consumer idempotent=true

--- Kịch bản 1: Cắt nóng bất cẩn (chuyển thẳng sang B khi A chưa xả sạch) ---
  Bỏ sót chưa đọc trên A : 6
  Kết quả: Đã xử lý=24/30 | MẤT=6 | Trùng thô=0 | Trùng ghi sai=0 | Sai thứ tự=0

--- Kịch bản 2: Di chuyển có kỷ luật (MirrorMaker 2 + xả sạch A lag=0 + dịch offset) ---
  Bỏ sót chưa đọc trên A : 0 | Offset tiếp nhận trên B : 16
  Kết quả: Đã xử lý=30/30 | MẤT=0 | Trùng thô=2 | Trùng ghi sai=0 | Sai thứ tự=0</div>

<p>Để ý chi tiết đắt giá ở Kịch bản 2: khi dịch offset giữa hai cụm độc lập, điểm mốc thường lùi nhẹ vài bản ghi để thà đọc lại chứ không bao giờ bỏ sót (ở đây <code>Trùng thô=2</code>). Nhờ consumer có cơ chế idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>), số bản ghi ghi sai <code>Trùng ghi sai=0</code> và <code>MẤT=0</code>. Nếu bạn bỏ quên idempotency (bạn sẽ tự kiểm ở mục Thực hành với <code>IDEMPOTENT_CONSUMER=false</code>), 2 sự kiện vùng giao thoa đó sẽ lập tức ghi trùng vào cơ sở dữ liệu!</p>

<h3>5. Cấu hình production thật: Terraform (AWS MSK), Spring Boot và Node.js</h3>
<p><em>(Ba đoạn cấu hình/mã dưới đây không chạy trong bài — cần tài khoản AWS/Confluent/Redpanda thật và thư viện client; hành vi mô hình TCO, tối ưu Cross-AZ/Tiered Storage và chuyển cụm không gián đoạn đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<p><strong>1) Khai báo cụm Amazon MSK Provisioned bằng Terraform</strong> (nối tiếp <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a>): chú ý đặt broker trong 3 private subnet thuộc 3 AZ, ép mã hoá TLS trên đường truyền, bật xác thực bằng AWS IAM (không cần lưu mật khẩu tĩnh), và gắn kèm <code>aws_msk_configuration</code> bật <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> phía cụm (MSK tự gán <code>broker.rack</code> cho từng broker theo mã AZ ID vật lý, hoàn tất vế phía server của KIP-392 Follower Fetching):</p>
<pre><code class="language-text"># main.tf — Amazon MSK Provisioned (3 private subnet trên 3 AZ, KIP-392 Follower Fetching, TLS + IAM Auth)
resource "aws_msk_configuration" "labflow_cfg" {
  name              = "labflow-prod-cfg"
  kafka_versions    = ["3.7.x.kraft"] # kiểm tra bản Kafka 4.x/KRaft mới nhất MSK hỗ trợ trước khi apply
  server_properties = "replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector"
}

resource "aws_msk_cluster" "labflow" {
  cluster_name           = "labflow-prod-msk"
  kafka_version          = "3.7.x.kraft"
  number_of_broker_nodes = 3

  configuration_info {
    arn      = aws_msk_configuration.labflow_cfg.arn
    revision = aws_msk_configuration.labflow_cfg.latest_revision
  }

  broker_node_group_info {
    instance_type   = "kafka.m7g.large"
    client_subnets  = var.private_subnet_ids # 3 subnet thuộc 3 AZ khác nhau (MSK tự gán broker.rack theo AZ ID)
    security_groups = [aws_security_group.msk_brokers.id]
    storage_info {
      ebs_storage_info {
        volume_size = 200
      }
    }
  }

  encryption_info {
    encryption_in_transit {
      client_broker = "TLS"
      in_cluster    = true
    }
  }

  client_authentication {
    sasl {
      iam = true
    }
  }
}</code></pre>

<p><strong>2) Spring Boot (<code>application.yml</code>) — chuyển đổi giữa Confluent Cloud (<code>PLAIN</code>), Redpanda / MSK SCRAM (<code>SCRAM-SHA-512</code>) và Amazon MSK IAM mà không sửa một dòng Java:</strong> Chỉ thay hồ sơ cấu hình (profile); toàn bộ <code>KafkaTemplate</code> và <code>@KafkaListener</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>) hoàn toàn độc lập với nhà cung cấp. Lưu ý hai nguyên tắc bắt buộc của <code>kafka-clients</code>: (a) <strong>khớp đúng JAAS LoginModule với cơ chế SASL</strong> — <code>PLAIN</code> dùng <code>PlainLoginModule</code> còn <code>SCRAM-SHA-512</code> bắt buộc dùng <code>ScramLoginModule</code> (ghép sai sẽ lỗi xác thực ngay khi khởi động); và (b) đặt <code>client.rack</code> dưới <code>spring.kafka.consumer.properties.client.rack</code> vì đây là cấu hình <em>chỉ dành cho consumer</em>, đồng thời đảm bảo phía cụm đã bật <code>replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector</code> (kèm <code>broker.rack</code> khớp AZ ID) như cấu hình Terraform phía trên (hoặc xác nhận đã bật sẵn trên gói cụm Confluent Cloud / Redpanda của bạn):</p>
<pre><code class="language-yaml"><span class="tok-comment"># application-confluent.yml (Confluent Cloud: SASL_SSL + PLAIN -&gt; PlainLoginModule)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: PLAIN
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.plain.PlainLoginModule required
        username="&#36;{KAFKA_API_KEY}"
        password="&#36;{KAFKA_API_SECRET}";
    consumer:
      properties:
        client.rack: &#36;{CLOUD_AZ_ID:use1-az1}    <span class="tok-comment"># KIP-392 chỉ cho consumer; cần cụm bật RackAwareReplicaSelector + broker.rack</span>
    producer:
      acks: all
      compression-type: zstd

---
<span class="tok-comment"># application-redpanda-or-msk-scram.yml (Redpanda / MSK SCRAM: SCRAM-SHA-512 -&gt; ScramLoginModule)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: &gt;
        org.apache.kafka.common.security.scram.ScramLoginModule required
        username="&#36;{KAFKA_USERNAME}"
        password="&#36;{KAFKA_PASSWORD}";
    consumer:
      properties:
        client.rack: &#36;{CLOUD_AZ_ID:use1-az1}    <span class="tok-comment"># KIP-392 chỉ cho consumer; cần cụm bật RackAwareReplicaSelector + broker.rack</span>
    producer:
      acks: all
      compression-type: zstd

---
<span class="tok-comment"># application-aws-msk-iam.yml (thêm thư viện aws-msk-iam-auth vào classpath)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{MSK_BOOTSTRAP_SERVERS_IAM}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: AWS_MSK_IAM
      sasl.jaas.config: software.amazon.msk.auth.iam.IAMLoginModule required;
      sasl.client.callback.handler.class: software.amazon.msk.auth.iam.IAMClientCallbackHandler
    consumer:
      properties:
        client.rack: &#36;{AWS_AZ_ID:use1-az1}      <span class="tok-comment"># khớp broker.rack của MSK + RackAwareReplicaSelector trong aws_msk_configuration</span>
    producer:
      acks: all
      compression-type: zstd</code></pre>

<p><strong>3) Hàm tạo client Node.js / TypeScript di động (KafkaJS):</strong> Cùng một hàm 20 dòng chạy được với Docker KRaft cục bộ (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), Confluent Cloud, Redpanda Cloud và Amazon MSK SCRAM — chỉ đổi biến môi trường. <em>(Lưu ý bảo trì: kiểm hoạt động gần đây của dự án <code>kafkajs</code> trên GitHub/npm trước khi chọn cho dự án mới; với tải lớn hoặc cần hỗ trợ chính thức từ Confluent, cân nhắc <code>@confluentinc/kafka-javascript</code> bọc <code>librdkafka</code> với API tương thích KafkaJS.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// src/kafka/createKafkaClient.ts — dùng chung cho local, Confluent, Redpanda, MSK không khoá hãng</span>
import { Kafka, logLevel, type SASLOptions } from 'kafkajs';

export function createKafkaClient() {
  const brokers = (process.env.KAFKA_BROKERS ?? '127.0.0.1:9092').split(',');
  const useTls = process.env.KAFKA_TLS === 'true';

  let sasl: SASLOptions | undefined;
  if (process.env.KAFKA_SASL_MECHANISM === 'plain') {
    sasl = {
      mechanism: 'plain',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    };
  } else if (process.env.KAFKA_SASL_MECHANISM === 'scram-sha-512') {
    sasl = {
      mechanism: 'scram-sha-512',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    };
  }

  return new Kafka({
    clientId: process.env.SERVICE_NAME ?? 'labflow-booking-service',
    brokers,
    ssl: useTls,
    sasl,
    logLevel: logLevel.WARN,
  });
}</code></pre>

<h3>6. "Nếu… thì sao", bài học thực tế từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>
<p>Bốn câu hỏi "Nếu… thì sao" cần kiểm kỹ trước khi chốt mua bất kỳ gói Managed Kafka nào:</p>
<ul>
  <li><strong>Nếu một Availability Zone bị sập khi đang dùng Managed Kafka thì sao?</strong> Managed <em>không</em> tự động đồng nghĩa với Multi-AZ! Các gói giá rẻ nhập môn (như cụm Basic 1-AZ) vẫn chết hẳn khi AZ đó mất điện. Với dữ liệu production, bạn phải chọn rõ gói <strong>Multi-AZ (3-AZ)</strong> kết hợp <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và producer <code>acks=all</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>).</li>
  <li><strong>Nếu dùng gói Managed Serverless cho tải ổn định 100 MB/s suốt tháng thì sao?</strong> Như Demo 1 đã chứng minh, đơn giá theo GB của Serverless sẽ đắt gấp nhiều lần gói Provisioned khi lưu lượng đều và lớn. Cần rà hoá đơn hằng tháng để chuyển sang Provisioned hoặc BYOC ngay khi vượt điểm giao cắt.</li>
  <li><strong>Nếu đồ án sinh viên (SWP391 LabFlow) hay dự án cá nhân đặt lên Managed Kafka thì sao?</strong> Nếu không nằm trong gói dùng thử miễn phí có trần cứng, một cụm MSK Provisioned 3 broker vẫn tốn hàng trăm USD/tháng kể cả khi chẳng có ai vào. Với đồ án và dự án nhỏ, hãy chạy Docker Compose KRaft ở máy nhà (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) — hoặc kiểm lại xem PostgreSQL, Redis hay Amazon SQS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1</a>) đã giải gọn bài toán chưa.</li>
  <li><strong>Nếu năm sau muốn đổi nhà cung cấp Managed Kafka thì sao?</strong> Khai báo topic/ACL bằng Terraform, tránh gọi API độc quyền trong logic nghiệp vụ, giữ consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) và diễn tập quy trình MirrorMaker 2 như Demo 3 trên môi trường staging.</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code> và Cloudflare:</strong>
<ul>
  <li><strong>Cloudflare (blog kỹ thuật chính thức, 19/07/2022):</strong> Vận hành 14 cụm Kafka riêng (~330 node) trải nhiều trung tâm dữ liệu với hơn 1 nghìn tỉ tin nhắn trong 8 năm, Cloudflare chọn tự vận hành Kafka bằng đội hạ tầng chuyên trách — ví dụ sống động cho Giai đoạn 3 ở Demo 1, khi quy mô khổng lồ giúp tự vận hành tối ưu cả phần cứng, mạng riêng lẫn chi phí.</li>
  <li><strong>Chốt chi phí và tránh egress của <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> chạy trên một VPS 6 GB RAM và đẩy toàn bộ ảnh/video lên <strong>Cloudflare R2 vì không tính phí băng thông chiều ra (egress)</strong> — cùng một tư duy tài chính với việc giữ Kafka trong mạng nội bộ không qua NAT và bật Tiered Storage ở Demo 2! Tương tự, <code>cuongthai.com</code> bảo vệ chi phí AI bằng trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), mặc định <strong>TẮT</strong> việc chạy nền sau lần một biến môi trường bị quên khiến hệ thống tự sinh bài mỗi sáng và tự tính tiền, đồng thời thiết kế chuỗi dự phòng nhiều cổng để không bị trói vào một nhà cung cấp. Và sự cố ngày <strong>10/10/2026</strong> (chạy test cục bộ bằng khoá R2 production làm rác 98 tệp lọt lên bucket production) nhắc thẳng bài học cho Managed Kafka: <strong>tuyệt đối tách riêng API Key / IAM Role giữa dev và production</strong>.</li>
</ul></div>

<p><strong>Góc kẻ xấu (hai kịch bản giả định — ghi rõ là kịch bản minh hoạ, không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Lộ API Key trên endpoint công khai ("Đào hoá đơn" Denial of Wallet &amp; đánh cắp dữ liệu):</strong> Khác với cụm tự cài giấu kín trong mạng LAN, nhiều gói Managed Kafka Serverless/Basic mở sẵn cổng công khai trên Internet cho dễ thử nghiệm. Nếu lập trình viên lỡ đẩy API Key có quyền quản trị lên lịch sử Git (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), kẻ xấu vừa đọc trộm được dữ liệu nhạy cảm (thông tin cá nhân, log giao dịch) vừa có thể viết script tạo hàng trăm topic nhiều partition và bơm rác liên tục làm nổ hoá đơn Serverless/egress trong vài giờ. <em>Cách phòng:</em> tắt endpoint công khai trên production (dùng PrivateLink/VPC), cấp API Key riêng theo từng dịch vụ với ACL tối thiểu (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), xoay khoá ngay khi nghi lộ và bật cảnh báo ngân sách (<a href="/courses/cloud-aws/learn?lessonSlug=aws-0-1-tai-khoan">Cloud AWS 0.1</a>).</li>
  <li><strong>Kịch bản giả định 2 — Mở rộng Security Group &amp; chính sách IAM ký tự đại diện trên Amazon MSK:</strong> Một đội dựng MSK trong VPC nhưng mở cổng broker cho cả dải CIDR của VPC (<code>10.0.0.0/16</code>) và gắn quyền <code>kafka-cluster:*</code> trên <code>Resource: "*"</code> cho role dùng chung của ECS. Khi một dịch vụ web nhỏ bị khai thác lỗ hổng RCE/SSRF, kẻ tấn công leo thẳng sang cụm MSK đọc sạch các topic thanh toán và kiểm toán người dùng. <em>Cách phòng:</em> khoá Security Group MSK chỉ nhận đúng Security Group ID của từng dịch vụ nguồn và giới hạn policy IAM tới từng ARN topic/group cụ thể.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm xong bản thử nghiệm (PoC) trên Managed Kafka rồi quên tắt trước cuối tuần.</strong> Ở máy cá nhân, tắt Docker Compose là hết tốn tài nguyên. Trên Amazon MSK Provisioned hay Confluent Dedicated, một cụm 3 broker vẫn tính tiền từng giờ 24/7 kể cả khi không có một bản ghi nào — cộng thêm tiền đĩa EBS và điểm cuối PrivateLink. Luôn dựng cụm thử nghiệm bằng Terraform (<a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>) để kết thúc buổi thử chỉ cần đúng một lệnh <code>terraform destroy</code> dọn sạch không sót thứ gì.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Hạ tầng bằng mã (IaC) cho mọi thứ:</strong> Không ai bấm tay trên giao diện web Confluent hay AWS Console để tạo cụm, topic hay ACL production. Cụm, topic, schema và tài khoản dịch vụ đều khai báo trong Terraform (<code>aws_msk_cluster</code>, <code>confluent_kafka_topic</code>, <code>redpanda_topic</code>) và phải qua duyệt PR (sẽ học kỹ hơn ở <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>).</li>
  <li><strong>Gắn nhãn chi phí (FinOps) &amp; cảnh báo bất thường:</strong> Mỗi cụm và topic đều có chủ sở hữu (đội/dịch vụ) để minh bạch chi phí, đi kèm cảnh báo tăng vọt hoá đơn hằng ngày song song với cảnh báo lag/URP kỹ thuật (sẽ học kỹ ở <a href="/courses/cloud-architecture">/courses/cloud-architecture</a> và đọc thêm ở <a href="/courses/cloud-aws">/courses/cloud-aws</a>).</li>
  <li><strong>Tách cứng môi trường:</strong> Dev chạy Docker KRaft một nút ở máy (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>); staging dùng cụm nhỏ/Serverless giữ dữ liệu ngắn ngày có trần cứng; production chạy Multi-AZ qua PrivateLink/VPC, bật mặc định nén <code>zstd</code>/<code>lz4</code>, Follower Fetching KIP-392 (<code>RackAwareReplicaSelector</code> + <code>client.rack</code> ở consumer) và Tiered Storage.</li>
  <li><strong>Luôn có đường rút (Exit Plan) &amp; chọn đúng công cụ:</strong> Kiến trúc sư nền tảng hạn chế để mã nghiệp vụ phụ thuộc tính năng độc quyền của hãng, đồng thời rà định kỳ xem bài toán có thật sự cần Kafka hay dùng hàng đợi nhẹ như Amazon SQS là đủ (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a> và sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đã thuê Managed Kafka như Confluent Cloud hay Amazon MSK rồi thì đội backend có cần lo partition, consumer lag và idempotency nữa không?"</strong><br>
  <em>Trả lời mẫu:</em> Vẫn phải lo. Managed Kafka gánh phần vận hành cụm broker (vá lỗi, thay máy hỏng, nâng cấp KRaft, chứng chỉ TLS), nhưng theo Mô hình trách nhiệm chung (Shared Responsibility Model), đội ứng dụng vẫn chịu trách nhiệm thiết kế sự kiện, chọn partition key, giám sát consumer lag, dựng DLQ và viết consumer idempotent.<br>
  <em>Câu đào sâu "vì sao":</em> "Hãy nêu một lỗi vẫn làm sập nghiệp vụ ngay cả khi thuê gói Managed Kafka đắt nhất." (Chọn key lệch gây hot partition, hoặc consumer treo không commit offset dù kết nối TCP vẫn sống.)<br>
  <em>Lỗi hay gặp:</em> Trả lời "thuê dịch vụ rồi thì hãng tự scale và tự chống trùng, code app không cần DLQ hay idempotency".</li>

  <li><strong>[Junior / 1 năm] "Khi nào chọn Amazon MSK, khi nào chọn Confluent Cloud, khi nào chọn Redpanda?"</strong><br>
  <em>Trả lời mẫu:</em> Chọn <strong>Amazon MSK</strong> khi toàn bộ hệ thống chạy trên AWS, muốn lưu lượng ở kín trong VPC và xác thực thẳng bằng AWS IAM không quản lý mật khẩu tĩnh. Chọn <strong>Confluent Cloud</strong> khi muốn đa cloud và cần trọn bộ hệ sinh thái (Schema Registry, Connect quản trị sẵn, Flink) để đi nhanh nhất. Chọn <strong>Redpanda</strong> (đặc biệt gói BYOC) khi ưu tiên độ trễ đuôi thấp nhờ động cơ C++ không JVM và muốn dữ liệu ở trọn trong tài khoản cloud riêng.<br>
  <em>Câu đào sâu "vì sao":</em> "Sao một startup 5 người không tự cài 3 broker Kafka lên EC2 cho rẻ?" (Vì công kỹ sư cài đặt, nâng cấp và trực ca 3 giờ sáng cộng vào TCO thường đắt hơn tiền thuê dịch vụ — chưa kể một sự cố mất dữ liệu tốn kém hơn rất nhiều.)<br>
  <em>Lỗi hay gặp:</em> Chỉ so tiền giờ thuê máy ảo mà quên cộng phí Cross-AZ, công dựng Schema Registry/Connect và công kỹ sư vận hành.</li>

  <li><strong>[Mid / 1–2 năm] "Hoá đơn Managed Kafka tăng gấp ba trong hai tháng dù CPU broker dưới 30%. Bạn kiểm tra những gì trước tiên?"</strong><br>
  <em>Trả lời mẫu:</em> Kiểm theo 4 bước: (1) <strong>Đường mạng</strong> — ứng dụng có đang đi vòng qua NAT Gateway hay Internet thay vì PrivateLink/VPC không? (2) <strong>Băng thông Cross-AZ</strong> — đã bật nén producer (<code>zstd</code>/<code>lz4</code>) và Follower Fetching KIP-392 (<code>replica.selector.class=RackAwareReplicaSelector</code> + <code>broker.rack</code> phía cụm kết hợp <code>client.rack</code> ở consumer) chưa? (3) <strong>Lưu trữ nóng &times; RF</strong> — có đang giữ dữ liệu 30–90 ngày toàn bộ trên SSD nóng thay vì bật Tiered Storage không? (4) <strong>Partition nhàn rỗi hoặc vượt ngưỡng Serverless</strong> — tải đều lớn đã vượt điểm rẻ hơn của gói Provisioned chưa?<br>
  <em>Câu đào sâu "vì sao":</em> "Vì sao Kafka hay tốn phí Cross-AZ nhiều hơn hẳn một máy Redis cache đơn?" (Vì <code>RF=3</code> nhân bản mỗi lượt ghi sang 2 AZ khác, và nhiều consumer group đọc từ leader tiếp tục băng qua AZ nếu không bật follower fetching.)<br>
  <em>Lỗi hay gặp:</em> Đòi hạ cấu hình CPU/RAM broker ngay mà không mở chi tiết dòng Data Transfer và Storage trên hoá đơn.</li>

  <li><strong>[Senior / 3+ năm] "Bạn lên kế hoạch chuyển cụm Kafka production từ EC2 tự vận hành sang Amazon MSK (hoặc đổi giữa hai hãng Managed) sao cho không mất dữ liệu và ít gián đoạn nhất?"</strong><br>
  <em>Trả lời mẫu:</em> Tách cấu hình kết nối ra biến môi trường để mã client di động, dựng cụm đích B với đúng topic/ACL bằng Terraform, bật đồng bộ liên tục bằng MirrorMaker 2 (hoặc Cluster Linking) kèm dịch offset consumer group, đảm bảo toàn bộ consumer đều idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>), rồi cắt chuyển có kỷ luật (chuyển producer sang B, chờ consumer xả sạch A tới <code>lag=0</code>, chuyển consumer sang B tại offset đã dịch), theo dõi chỉ số ổn định rồi mới tắt A.<br>
  <em>Câu đào sâu "vì sao":</em> "Vì sao vẫn bắt buộc cần consumer idempotent dù đã có MirrorMaker 2 dịch offset?" (Vì ánh xạ offset giữa hai cụm độc lập chỉ mang tính xấp xỉ bảo thủ, cố tình lùi nhẹ vài bản ghi để không mất dữ liệu nên sẽ phát sinh vài bản ghi trùng ở ranh giới.)<br>
  <em>Lỗi hay gặp:</em> Đề xuất "cho app tự ghi song song vào cả cụm A và cụm B cùng lúc" mà không giải quyết tình trạng ghi thành công bên A nhưng lỗi bên B làm lệch thứ tự và sai dữ liệu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm độ nhạy TCO theo giá công kỹ sư (Demo 1):</strong> Chạy <code>ENGINEER_HOURLY_USD=10 SELF_OPS_HOURS=15 node chay/kafka-9-4-managed/01-mo-phong-tco-tu-van-hanh-vs-managed.mjs</code>. So sánh phương án rẻ nhất của hồ sơ 2 (<code>SaaS tăng trưởng</code>) với lần chạy mặc định (<code>$35/giờ, 40h</code>) và giải thích vì sao điểm giao cắt đổi chiều.</li>
  <li><strong>Tăng tải bài toán Cross-AZ &amp; Tiered Storage (Demo 2):</strong> Chạy <code>INGRESS_MB_S=25 COMPRESSION_RATIO=3 node chay/kafka-9-4-managed/02-mo-phong-bang-thong-cross-az-va-tiered-storage.mjs</code>. Ghi lại tổng chi phí tháng của kịch bản A và kịch bản D cùng tỉ lệ phần trăm tiết kiệm được.</li>
  <li><strong>Cố tình làm hỏng an toàn chuyển cụm (Demo 3):</strong> Chạy <code>IDEMPOTENT_CONSUMER=false node chay/kafka-9-4-managed/03-mo-phong-chuyen-doi-cum-khong-gian-doan.mjs</code>. Quan sát con số nào thay đổi ở Kịch bản 2 (<code>Trùng ghi sai</code>) và giải thích vì sao consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) là điều kiện bắt buộc khi chuyển nhà cung cấp.</li>
  <li><strong>Bản ghi nhớ chọn hạ tầng &amp; chi phí cho LabFlow (chuẩn bị cho <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9.5</a>):</strong> Viết nửa trang đề xuất triển khai Kafka cho <strong>LabFlow</strong> ở 2 giai đoạn: (a) đồ án SWP391 tại FPTU (5 sinh viên, ngân sách 0 đồng) và (b) triển khai production trên AWS cho 5 cơ sở (3-AZ, 200 phòng lab, cảm biến IoT + gửi thông báo). Nêu rõ: chọn tự vận hành hay hãng nào, cơ chế xác thực, đường mạng, 2 chốt chặn chi phí và kế hoạch rút lui (exit plan).</li>
</ol>
<p><strong>Đạt khi:</strong> Ở bước 1, hồ sơ 2 đảo sang <code>Self-managed (EC2/VM) ($7448/tháng)</code>; ở bước 2, kịch bản D giảm từ <code>$52523/tháng</code> xuống <code>$1718/tháng</code> (<code>giảm 96.7%</code>); ở bước 3, Kịch bản 2 in <code>Trùng thô=2 | Trùng ghi sai=2</code>; và bạn có bản đề xuất 2 giai đoạn cho LabFlow sẵn sàng mang sang Lab 9.5.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Managed Kafka (Kafka dịch vụ)</span><span class="v">Dịch vụ cloud do nhà cung cấp vận hành broker, lưu trữ, bản vá và nâng cấp giúp bạn tập trung vào topic và ứng dụng.</span></div>
  <div class="kv"><span class="k">Shared Responsibility Model (Mô hình trách nhiệm chung)</span><span class="v">Phân định rõ việc hãng lo (broker, phần cứng) và việc đội bạn vẫn phải gánh (key, consumer lag, ACL, schema).</span></div>
  <div class="kv"><span class="k">BYOC — Bring Your Own Cloud (Mang cloud của bạn tới)</span><span class="v">Mô hình lai nơi broker và dữ liệu chạy ngay trong tài khoản cloud của bạn còn tầng điều khiển của hãng quản trị từ xa.</span></div>
  <div class="kv"><span class="k">TCO — Total Cost of Ownership (Tổng chi phí sở hữu)</span><span class="v">Chi phí thật gồm máy chủ, ổ đĩa, băng thông mạng và công kỹ sư trực ca — không chỉ nhìn giá thuê máy bề nổi.</span></div>
  <div class="kv"><span class="k">Cross-AZ Data Transfer (Truyền dữ liệu liên vùng)</span><span class="v">Phí mạng cloud phát sinh khi nhân bản (<code>RF=3</code>) hoặc consumer đọc dữ liệu băng qua ranh giới giữa các Availability Zone.</span></div>
  <div class="kv"><span class="k">Follower Fetching — KIP-392 (Đọc từ bản sao cùng vùng)</span><span class="v">Tính năng cho phép consumer đọc từ follower đồng bộ cùng AZ — cần bật đủ hai phía: <code>replica.selector.class=RackAwareReplicaSelector</code> (kèm <code>broker.rack</code>) phía cụm và <code>client.rack</code> phía consumer.</span></div>
  <div class="kv"><span class="k">Tiered Storage (Lưu trữ phân tầng)</span><span class="v">Đẩy các segment log cũ từ ổ SSD nóng đắt tiền sang kho đối tượng giá rẻ (như S3) mà consumer vẫn đọc lại bình thường.</span></div>
  <div class="kv"><span class="k">AWS PrivateLink (Kết nối mạng riêng AWS)</span><span class="v">Đường nối mạng nội bộ nối thẳng VPC của bạn tới dịch vụ quản trị mà không đi qua Internet công khai hay NAT Gateway.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Managed Kafka gỡ gánh nặng trực broker (vá lỗi, nâng cấp KRaft, thay máy hỏng, xoay TLS), nhưng theo Mô hình trách nhiệm chung <strong>đội bạn vẫn chịu trách nhiệm thiết kế topic, chọn key, giám sát lag, DLQ, schema và ACL</strong>.</li>
  <li><strong>Confluent Cloud</strong> mạnh nhất về hệ sinh thái đa cloud trọn gói (Schema Registry, Connect, Flink); <strong>Amazon MSK</strong> ăn khớp tự nhiên với AWS VPC + IAM Auth; <strong>Redpanda</strong> nổi bật với lõi C++ không JVM, độ trễ đuôi thấp và mô hình BYOC giữ dữ liệu nội bộ.</li>
  <li>TCO xoay theo hình dạng tải và quy mô đội: <strong>Serverless</strong> thắng ở tải nhỏ/giật cục, <strong>Provisioned/BYOC</strong> thắng ở tải đều mức vừa, còn <strong>Tự vận hành</strong> chỉ thắng khi quy mô rất lớn đủ chia đều chi phí đội Platform.</li>
  <li>Những khoản đốt tiền ngầm lớn nhất là <strong>NAT/Internet egress</strong>, <strong>Cross-AZ transfer</strong> và <strong>lưu lâu trên SSD nóng &times; RF=3</strong> — khắc phục bằng PrivateLink/VPC, nén <code>zstd</code>/<code>lz4</code>, Follower Fetching KIP-392 (<code>RackAwareReplicaSelector</code> + <code>client.rack</code> ở consumer) và Tiered Storage.</li>
  <li>Tránh Vendor Lock-in bằng cách chỉ dùng API Kafka chuẩn cấu hình qua biến môi trường, quản trị topic/ACL bằng Terraform và giữ consumer idempotent để chuyển cụm an toàn qua MirrorMaker 2.</li>
  <li>Không phơi cụm Managed Kafka production ra Internet hay dùng chung API Key production trên máy dev — luôn đi kèm ACL/IAM quyền tối thiểu và cảnh báo ngân sách cứng.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon MSK Developer Guide — What is Amazon MSK?</span><span class="lc-sub">Tài liệu chính thức AWS về MSK Provisioned vs MSK Serverless, mạng VPC, xác thực IAM và Tiered Storage.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌩️</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Kafka &amp; Cloud Ecosystem</span><span class="lc-sub">Tài liệu chính thức về kiến trúc Kafka, Schema Registry, Connect quản trị sẵn và bảo mật trên cloud.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🐼</span>
  <span class="lc-body"><span class="lc-title">Redpanda Official Documentation</span><span class="lc-sub">Tài liệu chính thức về kiến trúc C++ tương thích Kafka, mô hình BYOC và lưu trữ phân tầng của Redpanda.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Tài liệu gốc về MirrorMaker 2, follower fetching (client.rack), Tiered Storage và vận hành KRaft.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Bài viết kỹ thuật thật của Cloudflare về việc tự vận hành 14 cụm Kafka (~330 node) từ năm 2014 ở quy mô nghìn tỉ tin nhắn.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: Production Ops, Security, Scaling & Managed Kafka (Milestone 9)|||9.5 — 🧪 Lab 9: Giám sát, Bảo mật, Mở rộng & Managed Kafka (Mốc 9)",
      slug: "kafka-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 9 (Giám sát Time Lag/Stalled Consumer/URP, Bảo mật TLS/mTLS + SCRAM-SHA-512 + ACL fail-closed, Mở rộng/Reassign có Throttle/Rolling Upgrade KRaft và Managed Kafka/TCO/MirrorMaker 2) kèm Mốc dự án 9 chạy thật HTTP /metrics, TLS 1.3 mTLS và SCRAM-SHA-512.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Lab 9 + Project Milestone 9</span>
<h2>Hardening, monitoring, scaling, and migrating a production Kafka cluster from broken staging to launch readiness</h2>
<p class="lead">Across Lessons 9.1 to 9.4 you mastered the four operational pillars of Apache Kafka 4.x in production: Prometheus/Grafana observability (consumer time lag, stalled partitions, URP), defense-in-depth security (TLS/mTLS, SASL SCRAM-SHA-512, fail-closed ACLs), safe cluster growth and zero-downtime KRaft rolling upgrades, and Managed Kafka economics with zero-loss cluster migration. In this lab you take ownership of Production Readiness ticket <strong>LF-901</strong> for <strong>LabFlow</strong>: repair four broken operational stations to raise the automated suite from <code>0/4 &rarr; 4/4 PASS</code>, then ship <strong>Project Milestone 9</strong> verified against a real HTTP Prometheus <code>/metrics</code> server, a real TLS 1.3 mTLS socket, and real <code>node:crypto</code> SCRAM-SHA-512 cryptography.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Crossing process boundaries)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (An alert is a promise to wake someone)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 (Monitoring dashboard &amp; alerts)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1 (What TLS guarantees)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1 (AuthN vs AuthZ)</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3 (ACLs)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 (Rolling deploys behind a load balancer)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2 (Cloud vs VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 (NAT Gateway vs VPC Endpoint)</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 (Terraform basics)</a>: general observability principles, TLS handshakes, AuthN/AuthZ fundamentals, stateless rolling deploys, and cloud networking. This lab does <strong>not</strong> repeat those foundations — it focuses strictly on Kafka-specific production monitoring, security, scaling, upgrades, and managed economics.</p></div>
<p>This lab synthesizes all four lessons of Chapter 9: <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1 (Monitoring: consumer lag, throughput &amp; URP)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2 (Security: TLS, SASL &amp; ACLs)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3 (Scaling, rebalancing partitions &amp; upgrades)</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">9.4 (Managed Kafka: Confluent Cloud, MSK &amp; Redpanda)</a>.</p>

<h3>1. Incident Context &amp; Real-World Brief (Ticket LF-901)</h3>
<p>Think of launching a Kafka cluster into production like opening a major highway bridge for rush hour: designing the bridge structure (Chapters 1–8) is only half the job — before letting traffic cross, you need speed cameras and structural sensors (monitoring), toll gates with verified passes (security), a lane-expansion and repaving schedule that never closes all lanes at once (scaling &amp; rolling upgrades), and a realistic budget comparing owning a maintenance fleet versus leasing highway operations (Managed Kafka &amp; TCO).</p>

<p>Right before FPTU course-registration week, the SRE team ran a pre-launch Production Readiness Review on <strong>LabFlow</strong> (building directly on your <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Milestone 8</a> stream processing &amp; CQRS pipeline) and blocked the release under Ticket <strong>LF-901</strong> because all four operational stations failed simultaneously:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 (9.1)</span>
    <span class="lz-t">Monitoring, Lag &amp; URP Blind Spots</span>
    <span class="lz-d">Alerts fire only on static <code>sum(lag) &gt; 120</code> (causing 2 false alarms during healthy bursts while missing stalled partition <code>P3</code> whose offset freezes); Kubernetes liveness only pings the broker (zombie consumers never restart); Prometheus attaches <code>studentId</code> as a metric label (exploding 50,000 time series); <code>RF=3</code> with <code>min.insync.replicas=3</code> rejects 120 writes the moment one broker restarts; URP &gt; 0 has no alert; and disk alerts wait until 98%.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 (9.2)</span>
    <span class="lz-t">TLS, SASL &amp; Fail-Open ACL Holes</span>
    <span class="lz-d">Client listeners run <code>SASL_PLAINTEXT</code> with <code>PLAIN</code> (credentials and student data cross the wire unencrypted); hostname verification is disabled (<code>ssl.endpoint.identification.algorithm=""</code>, opening MITM); dev and prod share one admin user; <code>allow.everyone.if.no.acl.found=true</code> leaves new topic <code>billing.invoices</code> wide open alongside wildcard <code>TOPIC:*</code>; <code>notify-service</code> lacks <code>READ</code> on its <code>GROUP</code> resource; <code>auto.create.topics.enable=true</code> allows typo topics; and ACL audit logging is off.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 (9.3)</span>
    <span class="lz-t">Idle Brokers, Unthrottled Reassign &amp; Risky Upgrade</span>
    <span class="lz-d">Adding brokers <code>B4..B6</code> without running <code>kafka-reassign-partitions.sh</code> leaves 3 new brokers idle; running reassignment without a <code>30 MB/s</code> throttle saturates the <code>100 MB/s</code> production link (and forgetting to remove the throttle after verification traps follower recovery at <code>480s</code>); missing <code>broker.rack</code> causes 4 <code>UnderMinIsr</code> partitions if one AZ drops; decommissioning skips draining internal topics; and upgrading 2 brokers at once without waiting for <code>URP == 0</code>, without controlled shutdown, and upgrading <code>metadata.version</code> immediately drops 24 writes and locks out rollback.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 (9.4)</span>
    <span class="lz-t">Runaway Managed Bill &amp; Hot Cutover Loss</span>
    <span class="lz-d">Running a steady <code>15 MB/s</code> workload on Serverless costs far more than Managed Provisioned; routing traffic through a NAT Gateway without compression, without KIP-392 Follower Fetching (<code>client.rack</code>), and keeping 30 days on hot SSD inflates the illustrative monthly bill to <code>$27,084</code>; cutting over from self-managed to Managed without MirrorMaker 2 and without draining source <code>lag == 0</code> drops 6 events; disabling consumer idempotency causes 2 duplicate writes; and zero budget guardrails leave PoC clusters billing unchecked.</span>
  </div>
</div>

<p><strong>Your numbered requirements for Ticket LF-901:</strong></p>
<ol>
  <li><strong>Fix Station 1 (<code>buildMonitoringConfig</code>):</strong> switch to <code>time_lag_and_stall</code> alerting with <code>timeLagSloSec</code> in <code>1..6</code> and <code>stallTicksThreshold</code> in <code>2..4</code>; change liveness checks to <code>offset_progress</code>; remove the high-cardinality <code>studentId</code> label; lower <code>minInsyncReplicas</code> to <code>2</code> under <code>RF=3</code>; enable <code>URP &gt; 0</code> alerting; and lower the disk alert threshold to <code>&lt;= 85%</code>.</li>
  <li><strong>Fix Station 2 (<code>buildSecurityConfig</code>):</strong> enforce <code>SASL_SSL</code> with <code>SCRAM-SHA-512</code> (or <code>OAUTHBEARER</code>) and <code>sslEndpointIdentification='https'</code>; eliminate shared admin credentials; set <code>allowEveryoneIfNoAclFound=false</code> (fail-closed) and remove wildcard <code>TOPIC:*</code> ACLs; grant <code>READ</code> on the <code>GROUP</code> resource for <code>notify-service</code>; disable <code>auto.create.topics.enable</code>; and enable ACL audit logs.</li>
  <li><strong>Fix Station 3 (<code>buildScalingUpgradeConfig</code>):</strong> execute partition reassignment after adding brokers with a safe throttle (<code>1..35 MB/s</code>, leaving headroom above the <code>65 MB/s</code> production traffic on a <code>100 MB/s</code> link), remove the throttle after <code>--verify</code>, run Preferred Leader Election, enable 3-AZ <code>broker.rack</code> placement, drain before decommissioning, restart strictly <code>1</code> broker at a time while waiting for <code>URP == 0</code> with <code>controlled.shutdown.enable=true</code>, and enforce a soak period before finalizing <code>metadata.version</code>.</li>
  <li><strong>Fix Station 4 (<code>buildManagedMigrationConfig</code>):</strong> select <code>managed_provisioned</code> for the steady <code>15 MB/s</code> small-team profile; route over <code>private_link_vpc</code> with <code>zstd</code> (or <code>lz4</code>) compression, KIP-392 <code>client.rack</code>, and Tiered Storage; migrate via MirrorMaker 2 while draining source <code>lag == 0</code> before cutover with an idempotent consumer; and enforce budget guardrails.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run starter suite (0/4 FAIL)</div><div class="lz-nsub">Run <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> to observe every baseline failure counter across Stations 1–4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Repair all 4 TODO config builders</div><div class="lz-nsub">Modify only the four <code>TODO</code> functions without touching the grading harness until all four lines print <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Verify Milestone 9 on real HTTP + mTLS + SCRAM</div><div class="lz-nsub">Run <code>03-moc-9-van-hanh-that.ts</code> in <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes against real loopback sockets and <code>node:crypto</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ship Milestone 9 ops bundle &amp; tag</div><div class="lz-nsub">Commit your Prometheus alert rules, ACL matrix, scaling/upgrade runbook, Managed/TCO proposal, and proof logs under tag <code>milestone-9</code>.</div></div></div>
</div>

<h3>2. Starter Code — Run Immediately to See All 4 Checks FAIL</h3>
<p>The starter file <code>chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> runs on pure Node.js 22+ with zero external dependencies. It simulates all four Chapter 9 operational planes with concrete failure counters so you can see immediately how each misconfiguration breaks production:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs (4 TODO functions to fix)</span>
<span class="tok-comment">// Pure Node.js simulation — run directly: node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</span>
function buildMonitoringConfig() {
  return {
    alertMode: 'static_sum_only',
    timeLagSloSec: 0,
    stallTicksThreshold: 0,
    livenessMode: 'broker_ping',
    includeHighCardinalityLabel: true,
    replicationFactor: 3,
    minInsyncReplicas: 3,
    alertOnUrpGtZero: false,
    diskAlertThresholdPct: 98,
  };
}

function buildSecurityConfig() {
  return {
    clientListenerProtocol: 'SASL_PLAINTEXT',
    saslMechanism: 'PLAIN',
    sslEndpointIdentification: '',
    sharedAdminCredential: true,
    allowEveryoneIfNoAclFound: true,
    wildcardTopicAcl: true,
    grantNotifyGroupAcl: false,
    autoCreateTopicsEnable: true,
    enableAclAuditLog: false,
  };
}

function buildScalingUpgradeConfig() {
  return {
    runReassignmentAfterAddBrokers: false,
    throttleMbPerSec: 0,
    removeThrottleAfterVerify: false,
    runPreferredLeaderElection: false,
    rackAwareEnabled: false,
    drainBeforeDecommission: false,
    maxSimultaneousBrokerRestarts: 2,
    waitForZeroUrpBeforeNextBroker: false,
    controlledShutdownEnable: false,
    soakBeforeMetadataUpgrade: false,
  };
}

function buildManagedMigrationConfig() {
  return {
    deploymentModelFor15MbStable: 'serverless',
    networkPath: 'nat_gateway',
    compressionType: 'none',
    clientRackEnabled: false,
    tieredStorageEnabled: false,
    useMirrorMaker2: false,
    drainSourceLagBeforeCutover: false,
    idempotentConsumerEnabled: false,
    enforceBudgetGuardrails: false,
  };
}</code></pre>

<p>Real run output of <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v26.8.1</code> — deterministic simulation, your counts will match identically):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 9 (MÃ KHỞI ĐẦU — Ticket LF-901: Giám sát + Bảo mật + Mở rộng/Upgrade + Managed/TCO) ===
[FAIL] 1. Giám sát: Time Lag, Consumer kẹt, Cardinality &amp; URP (9.1) -&gt; báoGiảStatic=2 | bỏSótKẹt=1 | zombieKhôngRestart=1 | seriesNổ=50000 | từChốiKhiBảoTrì=120 | mùURP=1 | báoĐĩaTrễ=1
[FAIL] 2. Bảo mật: SASL_SSL, SCRAM-SHA-512, Hostname &amp; ACL (9.2) -&gt; lộTrênDây=1 | xácThựcYếu=1 | hởMITM=1 | chungAdmin=1 | lọtQuyền=2 | lỗiGroupAcl=1 | đẻTopicRác=1 | mùAudit=1
[FAIL] 3. Mở rộng, Reassign có Throttle, Rack &amp; Rolling Upgrade (9.3) -&gt; brokerMớiNgồiChơi=3 | nghẽnProd=0 | sótThrottle=0 | lệchLeader=1 | rớtAzMấtGhi=4 | tháoThô=1 | mấtGhiUpgrade=24 | khựngClient=18 | khoáRollbackSớm=1
[FAIL] 4. Managed Kafka, Tối ưu TCO &amp; Chuyển cụm không gián đoạn (9.4) -&gt; saiMôHình=1 | chiPhíGiảĐịnhUsd=27084 | vượtNgânSách=1 | mấtTinCutover=6 | trùngGhiCutover=2 | thiếuChốtChiPhí=1
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 9 = 10.0)</div>

<p>Notice the classic <strong>onion-peeling trap</strong> inside Station 3! In the initial run, <code>nghẽnProd=0</code> and <code>sótThrottle=0</code> look clean only because <code>runReassignmentAfterAddBrokers</code> is <code>false</code> (nothing is moving at all, so 3 new brokers sit idle!). The moment you turn reassignment on without setting a throttle in <code>1..35 MB/s</code>, <code>nghẽnProd</code> jumps to <code>1</code>; and once you set <code>throttleMbPerSec=30</code> without also setting <code>removeThrottleAfterVerify=true</code>, <code>sótThrottle</code> immediately flips to <code>1</code>. Real production ops behave the exact same way: fixing one layer uncovers the next invariant.</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Attempt all four <code>TODO</code> blocks yourself first. Read Tier 1 only if you get stuck, then Tier 2, then Tier 3.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 — Direction of thought (which lesson &amp; mechanism owns each failure)</strong></p>
  <ul>
    <li><strong>Station 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>):</strong> Healthy traffic bursts raise <code>sum(lag)</code> temporarily without breaching latency, whereas a single stalled partition hides below a static sum threshold. Alert on Time Lag SLO + zero offset delta, base Kubernetes liveness on offset progress, never put unbounded user IDs in Prometheus labels, keep <code>min.insync.replicas &lt; replication.factor</code> so planned maintenance does not halt writes, alert on <code>URP &gt; 0</code>, and catch disk pressure well before 90%.</li>
    <li><strong>Station 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>):</strong> Never send SASL credentials without TLS; prefer challenge-response authentication (<code>SCRAM-SHA-512</code>) or short-lived tokens (<code>OAUTHBEARER</code>) over <code>PLAIN</code>; keep TLS hostname verification active (<code>https</code>); isolate per-service principals; lock down <code>StandardAuthorizer</code> fail-closed (<code>allow.everyone.if.no.acl.found=false</code>) with explicit <code>TOPIC</code> and <code>GROUP</code> ACLs; disable <code>auto.create.topics.enable</code>; and audit every authorization denial.</li>
    <li><strong>Station 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>):</strong> New brokers stay empty until you run a throttled partition reassignment that respects available NIC headroom (<code>100 - 65 = 35 MB/s</code>), verify completion, strip the throttle so future recovery is not choked, and run Preferred Leader Election. Spread replicas across AZs via <code>broker.rack</code>, drain internal topics before decommissioning, and during KRaft rolling upgrades restart strictly one broker at a time with controlled shutdown, waiting for <code>URP == 0</code> and soaking before upgrading <code>metadata.version</code>.</li>
    <li><strong>Station 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>):</strong> Match deployment model to traffic shape and team size (steady <code>15 MB/s</code> with a small backend team fits Managed Provisioned better than Serverless or 24/7 self-ops). Eliminate NAT Gateway hops via PrivateLink/VPC, compress batches (<code>zstd</code>/<code>lz4</code>), read from local-AZ followers (<code>client.rack</code>, KIP-392), offload cold days to Tiered Storage, migrate via MirrorMaker 2 after draining source <code>lag == 0</code> with idempotent consumers, and put hard budget alerts on every environment.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 — Exact parameter targets per station</strong></p>
  <ul>
    <li><strong>Station 1:</strong> Set <code>alertMode='time_lag_and_stall'</code>, <code>timeLagSloSec=5</code>, <code>stallTicksThreshold=3</code>, <code>livenessMode='offset_progress'</code>, <code>includeHighCardinalityLabel=false</code>, <code>minInsyncReplicas=2</code> (keeping <code>replicationFactor=3</code>), <code>alertOnUrpGtZero=true</code>, and <code>diskAlertThresholdPct=80</code>.</li>
    <li><strong>Station 2:</strong> Set <code>clientListenerProtocol='SASL_SSL'</code>, <code>saslMechanism='SCRAM-SHA-512'</code>, <code>sslEndpointIdentification='https'</code>, <code>sharedAdminCredential=false</code>, <code>allowEveryoneIfNoAclFound=false</code>, <code>wildcardTopicAcl=false</code>, <code>grantNotifyGroupAcl=true</code>, <code>autoCreateTopicsEnable=false</code>, and <code>enableAclAuditLog=true</code>.</li>
    <li><strong>Station 3:</strong> Set <code>runReassignmentAfterAddBrokers=true</code>, <code>throttleMbPerSec=30</code>, <code>removeThrottleAfterVerify=true</code>, <code>runPreferredLeaderElection=true</code>, <code>rackAwareEnabled=true</code>, <code>drainBeforeDecommission=true</code>, <code>maxSimultaneousBrokerRestarts=1</code>, <code>waitForZeroUrpBeforeNextBroker=true</code>, <code>controlledShutdownEnable=true</code>, and <code>soakBeforeMetadataUpgrade=true</code>.</li>
    <li><strong>Station 4:</strong> Set <code>deploymentModelFor15MbStable='managed_provisioned'</code>, <code>networkPath='private_link_vpc'</code>, <code>compressionType='zstd'</code>, <code>clientRackEnabled=true</code>, <code>tieredStorageEnabled=true</code>, <code>useMirrorMaker2=true</code>, <code>drainSourceLagBeforeCutover=true</code>, <code>idempotentConsumerEnabled=true</code>, and <code>enforceBudgetGuardrails=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 3 — Final counter checklist before peeking at the reference solution</strong></p>
  <p>Re-run <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> after each edit and verify every counter hits zero: Station 1 has <code>0</code> false static alarms, <code>0</code> missed stalls, <code>0</code> zombie restart misses, <code>0</code> series explosions, <code>0</code> rejected writes during maintenance, <code>0</code> URP blind spots, and <code>0</code> late disk alerts; Station 2 has <code>0</code> wire leaks, <code>0</code> weak auth, <code>0</code> MITM gaps, <code>0</code> shared admin creds, <code>0</code> unauthorized leaks, <code>0</code> GROUP ACL errors, <code>0</code> junk topics, and <code>0</code> audit blind spots; Station 3 has <code>0</code> idle brokers, <code>0</code> prod congestion, <code>0</code> leftover throttles, <code>0</code> leader skew, <code>0</code> AZ-drop write failures, <code>0</code> unsafe decommissions, <code>0</code> upgrade write drops, <code>0</code> client stutters, and <code>0</code> premature rollback locks; Station 4 drops the illustrative monthly network/storage cost from <code>$27,084</code> to <code>$950</code> with <code>0</code> lost events and <code>0</code> duplicate writes on cutover.</p>
</div>

<h3>4. Lab 9 Grading Rubric (10.0 Points Total)</h3>
<p>Grade your work objectively (or pair-review a teammate's PR) against this 10-point rubric covering all four Lab 9 stations (8.0 points) plus Project Milestone 9 (2.0 points):</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Points</th>
      <th>Full-score verification criteria</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Station 1 — Monitoring, Lag &amp; URP (9.1)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 1: Time Lag + stalled-offset alerts, offset-progress liveness, zero high-cardinality labels, <code>RF=3 / min.insync=2</code>, URP &gt; 0 alert, and disk alert &lt;= 85%.</td>
    </tr>
    <tr>
      <td><strong>Station 2 — TLS, SASL &amp; Fail-Closed ACLs (9.2)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 2: <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code> + <code>https</code> hostname check, per-service credentials, <code>allow.everyone.if.no.acl.found=false</code>, explicit <code>TOPIC</code> &amp; <code>GROUP</code> ACLs, <code>auto.create.topics.enable=false</code>, audit logs on.</td>
    </tr>
    <tr>
      <td><strong>Station 3 — Scaling, Reassign &amp; Rolling Upgrade (9.3)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 3: Throttled reassignment (<code>&lt;= 35 MB/s</code>), throttle removed after verify, Preferred Leader Election, 3-AZ <code>broker.rack</code>, safe drain before decommission, 1-by-1 rolling upgrade waiting for <code>URP == 0</code>, controlled shutdown, and soak before <code>metadata.version</code>.</td>
    </tr>
    <tr>
      <td><strong>Station 4 — Managed Kafka, TCO &amp; Migration (9.4)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 4: Managed Provisioned for steady <code>15 MB/s</code>, PrivateLink + compression + KIP-392 + Tiered Storage cutting illustrative cost to <code>&lt;= $2,500/mo</code>, MirrorMaker 2 + drain <code>lag == 0</code> + idempotent consumer (0 lost, 0 duplicate), budget guardrails on.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 9 — Real HTTP/mTLS/SCRAM Suite &amp; Repo Tag</strong></td>
      <td>2.0</td>
      <td><code>03-moc-9-van-hanh-that.ts</code> passes <code>6/6 PASS</code> in <code>safe</code> mode, fails <code>0/6</code> in <code>unsafe</code> mode, catches <code>MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE</code> (<code>4/6</code>), plus dashboard/alert YAML, ACL matrix, runbook, TCO note, and proof logs tagged <code>milestone-9</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 9 — Monitoring Dashboard, Security Matrix, Ops Runbook &amp; Managed Proposal</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we defined <strong>Project Milestone 9</strong> right here: <em>monitoring dashboard + operations runbook</em> — wrapping your course project (now complete through <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Milestone 8</a>) in a full production-readiness package covering alerts, least-privilege security, scaling/upgrade playbooks, and a two-stage infrastructure decision.</p>

<p><strong>What Milestone 9 means for each suggested course project topic (registered in Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course project topic (Lesson 0.8)</th>
      <th>Monitoring Alerts &amp; Security Matrix (9.1–9.2)</th>
      <th>Scaling/Upgrade Runbook &amp; Managed Proposal (9.3–9.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-driven LabFlow (default)</strong></td>
      <td>Time-lag SLO 5s for <code>notify-service</code>, stall alert on <code>labflow.bookings</code>, <code>URP &gt; 0</code>; separate SCRAM users for <code>booking-svc</code>, <code>notify-svc</code>, <code>iot-ingestor</code> with explicit <code>GROUP</code> ACLs</td>
      <td>3-AZ rack-aware <code>RF=3 / min.insync=2</code> runbook for exam-week broker expansion (<code>30 MB/s</code> throttle); Stage 1 single-VPS/Serverless PoC &rarr; Stage 2 Managed Provisioned + PrivateLink</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td>Sub-2s Time-lag SLO on <code>orders.created</code> &amp; <code>payments.settled</code>, disk &lt;= 75% ahead of flash sales; strict ACL isolating <code>payment-svc</code> from <code>analytics-svc</code></td>
      <td>Pre-flash-sale throttled reassignment playbook + zero-downtime KRaft upgrade checklist; TCO comparison showing Serverless burst vs Managed Provisioned + Tiered Storage for 90-day order audit</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td>Strict stall detection on <code>driver.gps</code> &amp; <code>trip.matching</code> (liveness checks offset progress); mTLS/SCRAM separating dispatch from billing topics</td>
      <td>Low-latency KIP-392 Follower Fetching (<code>client.rack</code>) + <code>zstd</code> cutting Cross-AZ GPS egress; MirrorMaker 2 multi-region cutover runbook with zero dropped trip events</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; reconciliation)</strong></td>
      <td>Zero-tolerance <code>UnderMinIsrPartitions &gt; 0</code> &amp; <code>AUTHORIZATION_FAILED</code> P1 alerts; fail-closed <code>StandardAuthorizer</code> + mandatory <code>TRANSACTIONAL_ID</code> ACLs</td>
      <td>Strict 1-broker-at-a-time KRaft upgrade with 48-hour soak before <code>metadata.version</code>; BYOC Managed (Redpanda/Confluent BYOC) or AWS MSK inside private VPC subnets for data residency</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (<code>cuongthai.com</code> extension)</strong></td>
      <td>Alert on stalled moderation/notification workers &amp; VPS/broker disk &lt;= 80% (preventing a repeat of the 18/08/2026 disk-full outage); separate dev/prod credentials (preventing 10/10/2026 leaks)</td>
      <td>Documented single-script upgrade procedure (no racing pipelines like 03/07/2026); honest decision memo keeping Redis/BullMQ on 1 VPS today and defining the exact throughput trigger to adopt Managed Kafka</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>At least 4 PromQL alert rules (Time Lag, Stalled Consumer, URP, Disk) + per-service ACL table covering both <code>TOPIC</code> and <code>GROUP</code> resources</td>
      <td>Step-by-step Reassign + Rolling Upgrade runbook (with abort criteria) + 2-stage TCO &amp; MirrorMaker 2 exit plan</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Observability &amp; Alerting Rules</span><span class="lz-v"><code>ops/prometheus-kafka-alerts.yml</code>: PromQL rules for <code>UnderReplicatedPartitions &gt; 0</code>, <code>UnderMinIsrPartitions &gt; 0</code>, <code>KafkaConsumerStalled</code> (<code>delta == 0</code> while <code>lag &gt; 0</code>), Time Lag SLO, and broker disk &gt;= 80%, every rule carrying a <code>runbook_url</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Security &amp; ACL Matrix</span><span class="lz-v"><code>ops/kafka-acl-matrix.sh</code>: <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code> user creation, <code>allow.everyone.if.no.acl.found=false</code>, explicit least-privilege <code>TOPIC</code> + <code>GROUP</code> ACLs per microservice, and zero shared dev/prod credentials.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real Loopback Verification Suite</span><span class="lz-v"><code>chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> runs a real HTTP Prometheus <code>/metrics</code> server (port <code>20048</code>), a real TLS 1.3 mTLS server (port <code>20049</code>), and real <code>node:crypto</code> SCRAM-SHA-512 across <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Runbook, TCO Memo &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-9-ops-runbook.md</code> (5-minute URP/lag triage tree, throttled Reassign + cleanup commands, KRaft rolling upgrade checklist, 2-stage Managed vs Self-managed memo) + <code>docs/milestone-9-proof.txt</code>, tagged <code>milestone-9</code>.</span></div>
</div>

<p><strong>Real End-to-End Verification Script — <code>chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code></strong> (runs directly as TypeScript on Node 22+ with built-in <code>node:http</code>, <code>node:tls</code>, <code>node:crypto</code>, and OpenSSL; automatically deletes temporary certificates in <code>tmp/kafka-9-5-lab/</code> and closes both sockets in <code>finally</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt of chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</span>
<span class="tok-comment">// Runs REAL HTTP /metrics (127.0.0.1:20048), REAL TLS 1.3 mTLS (127.0.0.1:20049), and REAL</span>
<span class="tok-comment">// SCRAM-SHA-512 (node:crypto PBKDF2-HMAC-SHA512 + timingSafeEqual), plus ACL/Reassign/Upgrade/TCO checks.</span>
<span class="tok-comment">// Modes: MODE=safe|unsafe and MUTATION=none|M1_STATIC_LAG_ONLY|M2_FORGET_GROUP_ACL_AND_THROTTLE|M3_NO_SOAK_AND_HOT_CUTOVER</span>
const cfg = {
  detectStalledAndUrp: SAFE &amp;&amp; MUTATION !== 'M1_STATIC_LAG_ONLY',
  requireMtlsAndScram: SAFE,
  failClosedAclAndGroup: SAFE &amp;&amp; MUTATION !== 'M2_FORGET_GROUP_ACL_AND_THROTTLE',
  safeReassignAndCleanup: SAFE &amp;&amp; MUTATION !== 'M2_FORGET_GROUP_ACL_AND_THROTTLE',
  disciplinedRollingUpgrade: SAFE &amp;&amp; MUTATION !== 'M3_NO_SOAK_AND_HOT_CUTOVER',
  optimizedManagedCutover: SAFE &amp;&amp; MUTATION !== 'M3_NO_SOAK_AND_HOT_CUTOVER',
};
<span class="tok-comment">// 1) Real HTTP /metrics scrape x2 -&gt; rate(bytesin_total[15s]) = 4369 B/s, URP = 1, P3 deltaOffset = 0</span>
<span class="tok-comment">// 2) Real TLS 1.3 mTLS handshake -&gt; accepts User:CN=labflow-booking-service, blocks anonymous client, blocks SCRAM replay</span>
<span class="tok-comment">// 3-6) Verifies fail-closed ACL + GROUP permission, throttled reassign + cleanup + 3-AZ rack,</span>
<span class="tok-comment">//      KRaft rolling upgrade (URP == 0 + soak), and PrivateLink/zstd/KIP-392/Tiered + MirrorMaker 2 cutover.</span></code></pre>

<p>Real run output of <code>node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, measured on the authoring machine: <code>macOS arm64, Node v26.8.1</code> — loopback sockets run locally on your machine):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=safe | MUTATION=none | HTTP=20048 | TLS=20049) ===
[PASS] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=2(KafkaUnderReplicatedPartitions,KafkaConsumerStalled(P3))
[PASS] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:CN=labflow-booking-service | anonBlocked=true | scramValid=true | scramReplayBlocked=true
[PASS] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=0 | notifyGroupAcl=ALLOW | denyWinsAllow=true
[PASS] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=95MB/s | throttleCleaned=true | recoverySec=69s | azFailUnderMinIsr=0
[PASS] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=0 | waitUrpZero=true | rollbackOpenDuringSoak=true
[PASS] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=1160 | mấtSựKiệnCutover=0 | trùngGhiCutover=0
KẾT QUẢ MỐC 9: 6/6 ĐẠT</div>

<p>Now run the exact same script with <code>MODE=unsafe</code> to see all six production checks collapse (<code>0/6</code>):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=unsafe | MUTATION=none | HTTP=20048 | TLS=20049) ===
[FAIL] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=0(none)
[FAIL] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:ANONYMOUS | anonBlocked=false | scramValid=true | scramReplayBlocked=false
[FAIL] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=1 | notifyGroupAcl=GROUP_AUTHORIZATION_FAILED | denyWinsAllow=true
[FAIL] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=181MB/s | throttleCleaned=false | recoverySec=480s | azFailUnderMinIsr=4
[FAIL] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=24 | waitUrpZero=false | rollbackOpenDuringSoak=false
[FAIL] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=21009 | mấtSựKiệnCutover=6 | trùngGhiCutover=2
KẾT QUẢ MỐC 9: 0/6 ĐẠT</div>

<p>Finally, run a <strong>mutation test</strong> (<code>MODE=safe MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE</code>) simulating a teammate opening a PR that forgets the <code>GROUP</code> ACL for <code>notify-service</code> and omits removing the reassignment throttle — your suite must catch both regressions immediately (<code>4/6</code>):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=safe | MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE | HTTP=20048 | TLS=20049) ===
[PASS] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=2(KafkaUnderReplicatedPartitions,KafkaConsumerStalled(P3))
[PASS] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:CN=labflow-booking-service | anonBlocked=true | scramValid=true | scramReplayBlocked=true
[FAIL] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=0 | notifyGroupAcl=GROUP_AUTHORIZATION_FAILED | denyWinsAllow=true
[FAIL] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=95MB/s | throttleCleaned=false | recoverySec=480s | azFailUnderMinIsr=0
[PASS] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=0 | waitUrpZero=true | rollbackOpenDuringSoak=true
[PASS] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=1160 | mấtSựKiệnCutover=0 | trùngGhiCutover=0
KẾT QUẢ MỐC 9: 4/6 ĐẠT</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Project Milestone 9)</strong></p>
  <ul>
    <li>Your edited <code>01-khoi-dau-lab-9.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code> (all error counters at zero).</li>
    <li><code>03-moc-9-van-hanh-that.ts</code> passes <code>6/6 ĐẠT</code> in <code>safe</code> mode, fails <code>0/6</code> in <code>unsafe</code> mode, and catches at least one <code>MUTATION</code> regression.</li>
    <li>Your project repository contains <code>ops/prometheus-kafka-alerts.yml</code>, <code>ops/kafka-acl-matrix.sh</code>, <code>docs/milestone-9-ops-runbook.md</code>, and <code>docs/milestone-9-proof.txt</code>, tagged <code>milestone-9</code>.</li>
  </ul>
</div>

<h3>6. Production Traps, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Treating "green pods" or "broker ping OK" as proof that Kafka consumers are healthy.</strong> A consumer can keep an open TCP socket to the broker and respond <code>200 OK</code> on <code>/healthz</code> while deadlocked on a downstream HTTP call or stuck retrying one poison record. Cloudflare's engineering blog (24/01/2023) documented this exact failure on Kubernetes: connection-based liveness probes reported stuck Kafka consumers as healthy until they switched to measuring whether committed offsets were actually advancing against lag.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Leaving replication throttles active or forgetting <code>GROUP</code> ACLs after hardening.</strong> Two silent time-bombs regularly hit teams right after "successful" maintenance: (1) adding <code>TOPIC</code> ACLs without granting <code>READ</code> on the consumer's <code>GROUP</code> resource makes <code>notify-service</code> crash with <code>GROUP_AUTHORIZATION_FAILED</code>, and (2) running <code>kafka-reassign-partitions.sh --throttle</code> and forgetting the final <code>--verify</code> cleanup leaves <code>leader/follower.replication.throttled.rate</code> pinned forever — months later when a broker dies, recovery crawls and holds <code>URP &gt; 0</code> for hours.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Assuming Managed Serverless is always cheaper and handles everything for you.</strong> Managed services patch brokers and automate disk replacement, but they do <strong>not</strong> fix bad partition keys, NAT Gateway egress loops, forgotten PoC clusters, or hot-cutover data loss. Under steady throughput (such as <code>15 MB/s</code>), per-GB Serverless pricing plus idle partition-hours frequently costs more than a right-sized Managed Provisioned cluster behind PrivateLink with <code>zstd</code> compression and KIP-392 Follower Fetching.</p>
</div>

<p><strong>Four "What if…" operational reflexes to drill before your first on-call shift:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">What if #1</span>
    <span class="lz-t">URP jumps &gt; 0 at 2 AM?</span>
    <span class="lz-d">Do NOT restart random brokers! Check <code>UnderMinIsrPartitions</code> and <code>OfflinePartitionsCount</code> first, inspect which broker lost network/disk or hit <code>RequestHandlerAvgIdlePercent &lt; 0.3</code>, and verify whether a leftover replication throttle is starving recovery.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #2</span>
    <span class="lz-t">A TLS certificate expires on Broker 2?</span>
    <span class="lz-d">Inter-broker replication stops on Broker 2, causing <code>URP &gt; 0</code> while clients fail handshakes. Rotate certificates automatically weeks ahead of expiry (just like ACME automation in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>) and alert 30 days before expiration.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #3</span>
    <span class="lz-t">A bug appears 2 hours after KRaft rolling upgrade?</span>
    <span class="lz-d">If you respected the soak period and did NOT run <code>kafka-features.sh upgrade</code> yet, you can roll brokers back to the previous binary one by one. If you jumped straight to upgrading <code>metadata.version</code>, rollback is effectively closed.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #4</span>
    <span class="lz-t">The cloud bill triples after migrating to Managed?</span>
    <span class="lz-d">Inspect network egress and storage first: check whether clients are crossing a NAT Gateway, whether <code>compression.type=none</code> is multiplying bytes by 2–3&times;, whether <code>client.rack</code> (KIP-392) is missing on consumers, and whether 30-day retention sits on hot SSD instead of Tiered Storage.</span>
  </div>
</div>

<p><strong>Real-world production evidence:</strong> Cloudflare published two official engineering posts detailing real Kafka operations at scale: (1) on <strong>19/07/2022</strong> (<em>Using Apache Kafka to process 1 trillion inter-service messages</em>), Cloudflare shared running 14 separate Kafka clusters (~330 nodes across multiple data centers since 2014) to isolate blast radius and enforce one Protobuf message type per topic on its Messagebus cluster; and (2) on <strong>24/01/2023</strong> (<em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>), Cloudflare explained replacing naive broker-connectivity liveness probes with offset/lag progress checks so Kubernetes automatically restarts stalled consumers.</p>

<div class="note-ct">
  <p><strong>Real incidents from <code>cuongthai.com</code> that mirror Chapter 9 directly:</strong></p>
  <ul>
    <li><strong>Concurrent deploys racing (03/07/2026 &amp; 06/07/2026) &amp; broken image (18/08/2026):</strong> two overlapping push-triggered deploys raced into <code>500</code> errors and <code>Exited (137)</code> orphan containers, and an Alpine/musl Dockerfile mismatch passed build/push only to cause 7 minutes of <code>502</code> outage. Lesson for Kafka rolling upgrades: never allow parallel cluster mutations; run one serialized script/runbook and verify real health (<code>URP == 0</code>, smoke tests) before touching the next broker.</li>
    <li><strong>Disk exhaustion (18/08/2026):</strong> VPS disk dropped to 1.8 GB free (<code>no space left on device</code>), prompting weekly cleanup cron protection — directly echoing why Kafka broker disk must alert at <code>&lt;= 80%</code> before segments fill the volume.</li>
    <li><strong>Cross-environment credential leak (10/10/2026):</strong> running local dev/test against production Cloudflare R2 credentials dumped 98 test files into the production bucket and sent real emails to fake addresses — the exact reason Station 2 forbids sharing Kafka credentials between dev and prod.</li>
    <li><strong>Cost guardrails &amp; egress awareness:</strong> <code>cuongthai.com</code> stores media on Cloudflare R2 to avoid egress charges, keeps background AI jobs off by default after a forgotten flag ran nightly, and enforces two-tier daily spend caps — identical in spirit to Station 4's PrivateLink, Tiered Storage, and PoC budget guardrails.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>🕵️ Attacker Angle (2 Hypothetical Scenarios — how weak ops chain together)</strong></p>
  <ul>
    <li><strong>Hypothetical Scenario A — Chaining exposed <code>/metrics</code> + internal <code>PLAINTEXT</code> + <code>CLUSTER:ALTER</code> into a Reassignment DoS:</strong> An attacker compromises a peripheral container inside a shared VPC, scrapes an unauthenticated Prometheus exporter to enumerate every sensitive topic (<code>billing.invoices</code>, <code>student.pii</code>), connects to an internal <code>PLAINTEXT :9092</code> listener without ACLs, steals payloads, and abuses an over-privileged <code>CLUSTER:ALTER</code> credential to launch unthrottled partition reassignments across all brokers, saturating network links and halting production writes. <strong>Defense:</strong> bind JMX/metrics to internal private interfaces with auth, enforce <code>SASL_SSL</code> on every listener, lock down <code>StandardAuthorizer</code> fail-closed, and restrict <code>CLUSTER:ALTER</code> strictly to break-glass SRE automation.</li>
    <li><strong>Hypothetical Scenario B — Leaked Managed API key "Denial of Wallet" &amp; silent data exfiltration:</strong> A developer commits a Managed Kafka API key with wildcard <code>TOPIC:*</code> permissions to a public repo (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>). A bot harvests the key within minutes, floods huge uncompressed messages to a publicly reachable endpoint to run up ingress/egress/storage charges ("Denial of Wallet"), and creates a rogue consumer group reading customer events from offset 0. <strong>Defense:</strong> use PrivateLink/VPC peering instead of public endpoints, scope keys to exact topics/groups with short-lived OAuth/IAM roles, enable secret scanning in CI, configure hard billing alerts, and forward <code>kafka-authorizer.log</code> to centralized logging (<a href="/courses/log-tu-a-den-z">Logs A–Z</a>).</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Observability as code with linked runbooks:</strong> Teams version Grafana dashboards and Prometheus alert rules in Git; every P1/P2 alert (<code>UnderMinIsrPartitions &gt; 0</code>, <code>KafkaConsumerStalled</code>, broker disk &gt;= 80%) embeds a direct link to a 5-minute triage runbook (full on-call incident workflows will be covered in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>GitOps for topics, ACLs, and credentials:</strong> Nobody runs ad-hoc <code>kafka-acls.sh</code> or <code>kafka-topics.sh</code> by hand on production. Topics, retention, and least-privilege ACLs are declared in Terraform or Strimzi CRDs, reviewed via PR, and audited continuously (IaC &amp; Kubernetes operators will be covered in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> and <a href="/courses/kubernetes">Kubernetes</a>).</li>
  <li><strong>Automated partition balancing &amp; disciplined upgrades:</strong> Large self-managed clusters use tools such as Cruise Control (or Managed auto-balancers) to keep broker disk and leader counts balanced with strict throttles; KRaft upgrades always roll controllers first, then brokers one by one with <code>URP == 0</code> gates and a 24–72 hour soak window before <code>kafka-features.sh upgrade</code>.</li>
  <li><strong>FinOps &amp; Exit Plans:</strong> Platform teams tag clusters by team/environment, enforce auto-teardown on dev/PoC clusters, keep client code portable via environment-driven auth factories, and maintain a documented MirrorMaker 2 migration path so no single cloud vendor holds leverage over renewals (million-user scale practices will be covered in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>).</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>Intern / Fresher — "How do you know if a Kafka consumer is falling behind, and why is checking only <code>sum(lag)</code> dangerous?"</strong><br>
    <em>Model answer:</em> Check per-partition lag (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), convert it to Time Lag against business SLO, and verify that <code>CURRENT-OFFSET</code> is advancing. Relying only on <code>sum(lag)</code> causes false alarms during healthy bursts across all partitions while hiding a single stalled partition whose individual lag is below the total threshold.<br>
    <em>Follow-up "why":</em> "What if the consumer pod's HTTP <code>/healthz</code> still returns 200?" &rarr; Cite Cloudflare's 2023 pattern: switch liveness checks to verify committed-offset progress.<br>
    <em>Common mistake:</em> Answering "just increase the alert threshold to 10,000" instead of measuring time lag and stall duration.</li>
  <li><strong>Junior — "We enabled Kafka ACLs and locked down <code>allow.everyone.if.no.acl.found=false</code>, granted <code>READ</code> on topic <code>labflow.bookings</code>, yet our consumer crashes on startup. Why?"</strong><br>
    <em>Model answer:</em> A consumer group needs <code>READ</code> on <strong>both</strong> the <code>TOPIC</code> resource and the <code>GROUP</code> resource (so it can join the group and commit offsets to <code>__consumer_offsets</code>). Missing the <code>GROUP</code> ACL throws <code>GROUP_AUTHORIZATION_FAILED</code>.<br>
    <em>Follow-up "why":</em> "What if one rule says <code>ALLOW</code> and another says <code>DENY</code> on the same topic?" &rarr; In <code>StandardAuthorizer</code>, explicit <code>DENY</code> always overrides <code>ALLOW</code> (except for <code>super.users</code>).<br>
    <em>Common mistake:</em> Suggesting setting <code>allow.everyone.if.no.acl.found=true</code> or granting wildcard <code>GROUP:*</code> to "fix it quickly".</li>
  <li><strong>Mid (1–2 years) — "Walk me through adding 3 brokers to a live 3-broker Kafka 4.x cluster and then performing a zero-downtime rolling upgrade."</strong><br>
    <em>Model answer:</em> First ensure <code>RF=3</code> and <code>min.insync.replicas=2</code> (never 3). Join the 3 new brokers with proper <code>broker.rack</code> across 3 AZs, generate and execute a <code>kafka-reassign-partitions.sh</code> plan with a <code>--throttle</code> below free NIC headroom, wait for <code>--verify</code> to finish (which clears the throttle), and run Preferred Leader Election. For rolling upgrade, upgrade KRaft controllers first, then upgrade brokers strictly one at a time with <code>controlled.shutdown.enable=true</code>, waiting for <code>URP == 0</code> after each restart, and observe a soak window before running <code>kafka-features.sh upgrade</code>.<br>
    <em>Follow-up "why":</em> "Why not upgrade <code>metadata.version</code> immediately after the last broker restarts?" &rarr; Because upgrading <code>metadata.version</code> writes new metadata records that older binaries cannot read, closing the rollback door.<br>
    <em>Common mistake:</em> Assuming adding new brokers automatically moves existing partitions onto them, or forgetting to clear replication throttles.</li>
  <li><strong>Senior (3+ years) — "Our Managed Kafka bill jumped 3&times; in two months even though message volume grew only 30%. How do you audit the bill and plan a zero-loss migration if we need to switch providers?"</strong><br>
    <em>Model answer:</em> Audit the four hidden cost drivers: (1) NAT Gateway/public internet egress instead of PrivateLink/VPC peering, (2) Cross-AZ traffic amplified by <code>RF=3</code> and multiple consumer groups without <code>client.rack</code> (KIP-392 Follower Fetching), (3) uncompressed payloads (<code>compression.type=none</code> instead of <code>zstd</code>/<code>lz4</code>), and (4) long retention on hot SSD instead of Tiered Storage (plus Serverless vs Provisioned crossover). To migrate with zero data loss, replicate topics and consumer offsets via MirrorMaker 2, stop producers on Cluster A, drain Cluster A consumers until <code>lag == 0</code>, switch producers and idempotent consumers to Cluster B at the translated offsets.<br>
    <em>Follow-up "why":</em> "Why must consumers still be idempotent if we drained Cluster A to <code>lag == 0</code>?" &rarr; Because MirrorMaker 2 offset checkpoints are asynchronous, so translated offsets on Cluster B may sit slightly behind the very last processed records, causing a tiny replay window.<br>
    <em>Common mistake:</em> Focusing only on broker instance hourly price while ignoring Cross-AZ/NAT egress and hot-cutover message loss.</li>
</ol>

<h3>✅ Reference Solution (Read Only After Completing Your Attempt)</h3>
<p>Complete your own edits in <code>01-khoi-dau-lab-9.mjs</code> first! Below is the reference configuration in <code>chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs</code> followed by its real execution output and three production-ready configuration blueprints for your Milestone 9 repository:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs (4 fixed TODO builders)</span>
function buildMonitoringConfig() {
  return {
    alertMode: 'time_lag_and_stall', timeLagSloSec: 5, stallTicksThreshold: 3,
    livenessMode: 'offset_progress', includeHighCardinalityLabel: false,
    replicationFactor: 3, minInsyncReplicas: 2,
    alertOnUrpGtZero: true, diskAlertThresholdPct: 80,
  };
}

function buildSecurityConfig() {
  return {
    clientListenerProtocol: 'SASL_SSL', saslMechanism: 'SCRAM-SHA-512',
    sslEndpointIdentification: 'https', sharedAdminCredential: false,
    allowEveryoneIfNoAclFound: false, wildcardTopicAcl: false,
    grantNotifyGroupAcl: true, autoCreateTopicsEnable: false, enableAclAuditLog: true,
  };
}

function buildScalingUpgradeConfig() {
  return {
    runReassignmentAfterAddBrokers: true, throttleMbPerSec: 30,
    removeThrottleAfterVerify: true, runPreferredLeaderElection: true,
    rackAwareEnabled: true, drainBeforeDecommission: true,
    maxSimultaneousBrokerRestarts: 1, waitForZeroUrpBeforeNextBroker: true,
    controlledShutdownEnable: true, soakBeforeMetadataUpgrade: true,
  };
}

function buildManagedMigrationConfig() {
  return {
    deploymentModelFor15MbStable: 'managed_provisioned', networkPath: 'private_link_vpc',
    compressionType: 'zstd', clientRackEnabled: true, tieredStorageEnabled: true,
    useMirrorMaker2: true, drainSourceLagBeforeCutover: true,
    idempotentConsumerEnabled: true, enforceBudgetGuardrails: true,
  };
}</code></pre>

<p>Real run output of <code>node chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v26.8.1</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 9 (LỜI GIẢI THAM KHẢO — Ticket LF-901) ===
[PASS] 1. Giám sát: Time Lag, Consumer kẹt, Cardinality &amp; URP (9.1) -&gt; báoGiảStatic=0 | bỏSótKẹt=0 | zombieKhôngRestart=0 | seriesNổ=0 | từChốiKhiBảoTrì=0 | mùURP=0 | báoĐĩaTrễ=0
[PASS] 2. Bảo mật: SASL_SSL, SCRAM-SHA-512, Hostname &amp; ACL (9.2) -&gt; lộTrênDây=0 | xácThựcYếu=0 | hởMITM=0 | chungAdmin=0 | lọtQuyền=0 | lỗiGroupAcl=0 | đẻTopicRác=0 | mùAudit=0
[PASS] 3. Mở rộng, Reassign có Throttle, Rack &amp; Rolling Upgrade (9.3) -&gt; brokerMớiNgồiChơi=0 | nghẽnProd=0 | sótThrottle=0 | lệchLeader=0 | rớtAzMấtGhi=0 | tháoThô=0 | mấtGhiUpgrade=0 | khựngClient=0 | khoáRollbackSớm=0
[PASS] 4. Managed Kafka, Tối ưu TCO &amp; Chuyển cụm không gián đoạn (9.4) -&gt; saiMôHình=0 | chiPhíGiảĐịnhUsd=950 | vượtNgânSách=0 | mấtTinCutover=0 | trùngGhiCutover=0 | thiếuChốtChiPhí=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 9 = 10.0)</div>

<p><strong>Production Blueprint 1 — Prometheus Alert Rules (<code>ops/prometheus-kafka-alerts.yml</code>)</strong> <em>(not executed in this lesson — requires a real Prometheus + Kafka Exporter / JMX Exporter stack; equivalent scrape &amp; alert evaluation already ran in <code>03-moc-9-van-hanh-that.ts</code> above; verify exact metric prefixes against your exporter configuration)</em>:</p>
<pre><code class="language-yaml">groups:
  - name: labflow-kafka-production
    rules:
      - alert: KafkaUnderReplicatedPartitions
        expr: sum(kafka_server_replicamanager_underreplicatedpartitions) &gt; 0
        for: 2m
        labels: { severity: warning }
        annotations:
          summary: "Kafka URP &gt; 0 — replica falling behind"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-urp"

      - alert: KafkaUnderMinIsrPartitions
        expr: sum(kafka_cluster_partition_underminisr) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Kafka UnderMinIsr &gt; 0 — acks=all writes are being rejected"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-urp"

      - alert: KafkaConsumerStalled
        expr: kafka_consumergroup_lag &gt; 0 and changes(kafka_consumergroup_current_offset[5m]) == 0
        for: 3m
        labels: { severity: critical }
        annotations:
          summary: "Consumer partition stalled (offset frozen while lag &gt; 0)"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-stalled-consumer"

      - alert: KafkaBrokerDiskHigh
        expr: (1 - (node_filesystem_avail_bytes{mountpoint="/var/lib/kafka"} / node_filesystem_size_bytes{mountpoint="/var/lib/kafka"})) &gt; 0.80
        for: 5m
        labels: { severity: warning }
        annotations:
          summary: "Kafka broker disk usage exceeded 80%"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-disk"</code></pre>

<p><strong>Production Blueprint 2 — Kafka 4.x KRaft ACL, Throttled Reassignment &amp; Upgrade Playbook (<code>ops/kafka-9-5-ops-playbook.sh</code>)</strong> <em>(not executed in this lesson — requires a real Apache Kafka 4.4.0 KRaft cluster built in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; equivalent ACL, throttle cleanup, and rolling upgrade invariants already ran in <code>02-loi-giai-lab-9.mjs</code> and <code>03-moc-9-van-hanh-that.ts</code> above)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Least-privilege ACLs for notify-service (BOTH TOPIC and GROUP!)</span>
kafka-acls.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --add --allow-principal User:notify-service --operation Read --topic labflow.bookings
kafka-acls.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --add --allow-principal User:notify-service --operation Read --group notify-service

<span class="tok-comment"># 2) Safe throttled reassignment (30 MB/s = 31457280 B/s) + mandatory verify to clear throttle</span>
kafka-reassign-partitions.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --reassignment-json-file plan.json --execute --throttle 31457280
kafka-reassign-partitions.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --reassignment-json-file plan.json --verify
kafka-leader-election.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --election-type PREFERRED --all-topic-partitions

<span class="tok-comment"># 3) KRaft rolling upgrade gate: check URP == 0 before next broker, soak before metadata.version</span>
kafka-topics.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server kafka-1:9093 --command-config admin.properties describe --status
<span class="tok-comment"># Run ONLY after 24-72h clean soak (one-way gate for rollback):</span>
kafka-features.sh --bootstrap-server kafka-1:9093 --command-config admin.properties upgrade --release-version 4.4</code></pre>

<p><strong>Production Blueprint 3 — Portable Node.js + Spring Boot Client Config (TLS/SASL + <code>zstd</code> + KIP-392 <code>client.rack</code>)</strong> <em>(not executed in this lesson — requires a real Kafka broker and client packages; check maintenance status of <code>kafkajs</code> on GitHub/npm or consider <code>@confluentinc/kafka-javascript</code> for new Node.js production services)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS / portable factory — zero vendor lock-in)</span>
import { Kafka, CompressionTypes } from 'kafkajs';
import fs from 'node:fs';

export function createProductionKafka() {
  return new Kafka({
    clientId: process.env.SERVICE_NAME ?? 'labflow-booking-service',
    brokers: (process.env.KAFKA_BROKERS ?? '').split(',').filter(Boolean),
    ssl: {
      rejectUnauthorized: true,
      ca: process.env.KAFKA_CA_PATH ? [fs.readFileSync(process.env.KAFKA_CA_PATH, 'utf8')] : undefined,
    },
    sasl: {
      mechanism: 'scram-sha-512',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    },
  });
}
export const PROD_COMPRESSION = CompressionTypes.GZIP; <span class="tok-comment">// or zstd/lz4 via codec or @confluentinc/kafka-javascript</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application-prod.yml — portable across Self-managed, Confluent Cloud, MSK, Redpanda)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BROKERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: org.apache.kafka.common.security.scram.ScramLoginModule required username="&#36;{KAFKA_USER}" password="&#36;{KAFKA_PASS}";
      ssl.endpoint.identification.algorithm: https
    producer:
      acks: all
      compression-type: zstd
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
    consumer:
      group-id: notify-service
      enable-auto-commit: false
      properties:
        client.rack: &#36;{CLOUD_AZ} <span class="tok-comment"># KIP-392 Follower Fetching to cut Cross-AZ egress</span></code></pre>

<h3>🚀 Stretch Challenges</h3>
<ul>
  <li><strong>Challenge 1 (Break-and-Verify all 3 Mutations):</strong> Run <code>03-moc-9-van-hanh-that.ts</code> with <code>MUTATION=M1_STATIC_LAG_ONLY</code> and <code>MUTATION=M3_NO_SOAK_AND_HOT_CUTOVER</code>, record which exact checks fail in each run, and add a fourth mutation <code>M4_WEAK_MIN_ISR_3</code> that sets <code>min.insync.replicas=3</code> under <code>RF=3</code>.</li>
  <li><strong>Challenge 2 (Real OpenSSL Cert Expiry Gate):</strong> Extend <code>runCheck2MtlsAndScram()</code> in <code>03-moc-9-van-hanh-that.ts</code> to inspect <code>sock.getPeerCertificate().valid_to</code> and fire a warning whenever a broker or client certificate has fewer than 30 days left before expiry.</li>
  <li><strong>Challenge 3 (Local 3-Broker KRaft Drill):</strong> On your own machine with Docker Compose (extending <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), spin up a 3-broker KRaft cluster with <code>apache/kafka:4.4.0</code>, create a topic with <code>replication-factor=3</code> and <code>min.insync.replicas=2</code>, stop one container, confirm writes continue while <code>--under-replicated-partitions</code> reports the affected partitions, then bring it back and watch URP return to 0.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Repair Ticket LF-901:</strong> Run <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> to observe <code>0/4</code>, then fix all four <code>TODO</code> builders one station at a time until every station reports <code>[PASS]</code> (<code>4/4</code>) without reading <code>02-loi-giai-lab-9.mjs</code> first.</li>
    <li><strong>Run the Milestone 9 live loopback suite in 3 modes:</strong> Execute <code>node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>6/6 ĐẠT</code>), then <code>MODE=unsafe node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>0/6 ĐẠT</code>), and <code>MODE=safe MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>4/6 ĐẠT</code>), saving all three outputs into <code>docs/milestone-9-proof.txt</code>.</li>
    <li><strong>Author your project's Milestone 9 ops bundle:</strong> Create <code>ops/prometheus-kafka-alerts.yml</code>, <code>ops/kafka-acl-matrix.sh</code>, and <code>docs/milestone-9-ops-runbook.md</code> tailored to your registered course project topic (LabFlow or your chosen variant), including your 2-stage Managed vs Self-managed recommendation.</li>
    <li><strong>Commit, tag, and prepare for Quiz 9.6:</strong> Commit the bundle and proof logs to Git with tag <code>milestone-9</code>, then proceed to <a href="/courses/kafka/learn?lessonSlug=kafka-9-6-quiz">Quiz 9.6</a> before entering Chapter 10 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>).</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-9.mjs</code> outputs <code>4/4 kiểm tra ĐẠT</code> with all error counters at <code>0</code>, <code>03-moc-9-van-hanh-that.ts</code> proves <code>6/6</code> (safe) / <code>0/6</code> (unsafe) / <code>4/6</code> (mutation), and tag <code>milestone-9</code> is pushed to your local repo.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stalled Consumer</span><span class="v">A consumer that stays connected to the broker yet stops advancing its committed offset while lag continues to grow.</span></div>
  <div class="kv"><span class="k">URP (Under-Replicated Partitions)</span><span class="v">Partitions whose ISR count has dropped below their configured replication factor; must be 0 before touching the next broker in a rolling upgrade.</span></div>
  <div class="kv"><span class="k">Fail-Closed ACL (StandardAuthorizer)</span><span class="v">Setting <code>allow.everyone.if.no.acl.found=false</code> so every new topic or consumer group is denied by default until explicitly permitted.</span></div>
  <div class="kv"><span class="k">Replication Throttle</span><span class="v">Bandwidth ceiling applied during partition reassignment so background copying does not starve production traffic — and must be cleared upon verification.</span></div>
  <div class="kv"><span class="k">Preferred Leader Election</span><span class="v">Re-electing the first broker in each partition's replica list as leader to restore even CPU and network balance after scaling or restarts.</span></div>
  <div class="kv"><span class="k">Soak Period &amp; metadata.version</span><span class="v">Observing an upgraded KRaft cluster for 24–72 hours before running <code>kafka-features.sh upgrade</code> so rollback remains possible if a bug surfaces.</span></div>
  <div class="kv"><span class="k">KIP-392 Follower Fetching</span><span class="v">Configuring <code>client.rack</code> so consumers read from a replica in the same Availability Zone, sharply cutting Cross-AZ network egress bills.</span></div>
  <div class="kv"><span class="k">Tiered Storage</span><span class="v">Offloading older Kafka log segments from expensive hot broker SSDs to object storage while keeping recent days hot for fast tail reads.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Healthy Kafka observability alerts on <strong>Time Lag SLO</strong>, <strong>zero offset progress</strong> (catching stalled consumers like Cloudflare 2023), <strong>URP &gt; 0</strong>, and <strong>broker disk &lt;= 80%</strong> — never on static <code>sum(lag)</code> alone or high-cardinality user labels.</li>
  <li>Production Kafka security stacks <strong><code>SASL_SSL</code></strong> with <strong><code>SCRAM-SHA-512</code>/<code>OAUTHBEARER</code></strong>, active <code>https</code> hostname checks, isolated per-service credentials, and fail-closed <code>StandardAuthorizer</code> ACLs covering <strong>both</strong> <code>TOPIC</code> and <code>GROUP</code> resources.</li>
  <li>Adding brokers never balances old data automatically: run <code>kafka-reassign-partitions.sh</code> with a safe <code>--throttle</code>, run <code>--verify</code> to remove the throttle, and finish with Preferred Leader Election across 3-AZ <code>broker.rack</code> placement.</li>
  <li>Zero-downtime KRaft rolling upgrades require <code>min.insync.replicas &lt; RF</code>, <code>controlled.shutdown.enable=true</code>, restarting strictly one broker at a time after <code>URP == 0</code>, and soaking before finalizing <code>metadata.version</code>.</li>
  <li>Controlling Managed Kafka TCO comes from eliminating NAT Gateway hops (PrivateLink), compressing with <code>zstd</code>/<code>lz4</code>, enabling KIP-392 <code>client.rack</code>, and using Tiered Storage — while zero-loss cluster migrations combine MirrorMaker 2, draining source <code>lag == 0</code>, and idempotent consumers.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation (Monitoring, Security, Operations &amp; KRaft)</span><span class="lc-sub">Authoritative reference for Kafka 4.x JMX metrics, SASL/TLS/ACL parameters, reassignment CLI, and KRaft rolling upgrades.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real-world engineering post showing why broker-ping liveness fails and how offset/lag progress checks heal stalled consumers.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Production lessons from 8 years operating 14 isolated Kafka clusters (~330 nodes) across multiple data centers.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon MSK Developer Guide</span><span class="lc-sub">Official guide to AWS Managed Streaming for Apache Kafka, VPC private networking, IAM authentication, and tiered storage.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Documentation</span><span class="lc-sub">Production guidance on Managed Kafka architecture, security hardening, monitoring, and multi-cluster replication.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redpanda Documentation</span><span class="lc-sub">Reference for the C++ Kafka-API-compatible streaming platform, BYOC deployment model, and tiered storage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Lab 9 + Mốc dự án 9</span>
<h2>Gia cố bảo mật, giám sát, mở rộng và chuyển cụm Kafka production từ bản staging hỏng tới sẵn sàng mở cổng</h2>
<p class="lead">Qua các bài 9.1 đến 9.4, bạn đã nắm trọn bốn trụ cột vận hành Apache Kafka 4.x trên production: giám sát bằng Prometheus/Grafana (time lag, partition bị kẹt, URP), bảo mật nhiều lớp (TLS/mTLS, SASL SCRAM-SHA-512, ACL đóng mặc định), mở rộng cụm kèm nâng cấp cuốn chiếu KRaft không gián đoạn, và bài toán kinh tế Managed Kafka cùng chuyển cụm không mất sự kiện. Trong bài lab này, bạn nhận phiếu kiểm duyệt vận hành (Production Readiness Review) <strong>LF-901</strong> của dự án <strong>LabFlow</strong>: sửa trọn bốn trạm vận hành đang lỗi để đưa bộ kiểm tự động từ <code>0/4 &rarr; 4/4 ĐẠT</code>, rồi hoàn tất <strong>Mốc dự án 9</strong> kiểm chứng thật trên máy chủ HTTP Prometheus <code>/metrics</code>, socket TLS 1.3 mTLS thật và mật mã <code>SCRAM-SHA-512</code> thật bằng <code>node:crypto</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Đi qua ranh giới)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (Cảnh báo là lời hứa đánh thức ai đó)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 (Giám sát bảng điều khiển &amp; cảnh báo)</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1 (TLS bảo đảm điều gì)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1 (Xác thực vs phân quyền)</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3 (ACL)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2 (Deploy lần lượt sau bộ cân bằng tải)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2 (Cloud so với VPS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 (NAT Gateway và VPC Endpoint)</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 (Terraform cơ bản)</a>: tư duy giám sát chung, bắt tay TLS, nền tảng AuthN/AuthZ, rolling deploy ứng dụng không trạng thái và mạng cloud. Bài lab này <strong>không</strong> giảng lại các nền tảng đó — mà tập trung trực tiếp vào phần giám sát, bảo mật, mở rộng, nâng cấp và bài toán chi phí đặc thù của Kafka.</p></div>
<p>Bài lab này tổng hợp trọn vẹn bốn bài dạy của Chương 9: <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1 (Giám sát: consumer lag, thông lượng, URP)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2 (Bảo mật: TLS, SASL và ACL)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3 (Mở rộng, chia lại partition và nâng cấp)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">9.4 (Kafka dịch vụ: Confluent Cloud, MSK, Redpanda)</a>.</p>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-901)</h3>
<p>Hãy hình dung việc đưa một cụm Kafka lên production giống như lễ thông xe một cây cầu vượt huyết mạch trước giờ cao điểm: xây xong kết cấu cầu (Chương 1–8) mới là một nửa chặng đường — trước khi cho xe qua, bạn bắt buộc phải gắn camera tốc độ và cảm biến nứt dầm (giám sát), dựng trạm soát vé có thẻ định danh từng làn (bảo mật), có phương án mở thêm làn và trải lại mặt đường mà không chặn toàn bộ cầu cùng lúc (mở rộng &amp; nâng cấp cuốn chiếu), đồng thời tính rõ sổ chi phí giữa việc tự nuôi đội duy tu cầu đường hay thuê đơn vị quản lý trọn gói (Managed Kafka &amp; TCO).</p>

<p>Ngay trước tuần đăng ký tín chỉ ở FPTU, đội SRE chạy vòng kiểm duyệt vận hành production cho hệ thống <strong>LabFlow</strong> (nối thẳng từ dây chuyền xử lý luồng &amp; CQRS ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Mốc dự án 8</a>) và lập tức chặn không cho mở cổng qua phiếu <strong>LF-901</strong> vì cả bốn trạm vận hành đều nổ lỗi đồng loạt:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 (9.1)</span>
    <span class="lz-t">Điểm mù Giám sát, Lag &amp; URP</span>
    <span class="lz-d">Cảnh báo chỉ nhìn tổng <code>sum(lag) &gt; 120</code> tĩnh (gây 2 lần báo giả lúc tải tăng đều nhưng bỏ lọt phân vùng <code>P3</code> bị kẹt đứng offset); đầu dò sống (liveness probe) trên Kubernetes chỉ ping tới broker (consumer "xác sống" không bao giờ được khởi động lại); Prometheus gắn nhãn <code>studentId</code> có số giá trị vô hạn (high cardinality — làm nổ 50.000 chuỗi thời gian); đặt <code>RF=3</code> với <code>min.insync.replicas=3</code> khiến vừa bảo trì 1 broker đã từ chối 120 lượt ghi; không cảnh báo <code>URP &gt; 0</code>; và chờ đĩa đầy tới 98% mới kêu.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 (9.2)</span>
    <span class="lz-t">Lỗ hổng TLS, SASL &amp; ACL mở mặc định</span>
    <span class="lz-d">Cổng nghe client chạy <code>SASL_PLAINTEXT</code> với cơ chế <code>PLAIN</code> (mật khẩu và dữ liệu sinh viên chạy trần trên dây); tắt kiểm tra tên máy chủ (<code>ssl.endpoint.identification.algorithm=""</code>, hở tấn công nghe lén trung gian MITM); dev và prod dùng chung một tài khoản quản trị; <code>allow.everyone.if.no.acl.found=true</code> để hở toang topic mới <code>billing.invoices</code> cùng ACL ký tự đại diện <code>TOPIC:*</code>; <code>notify-service</code> bị quên quyền <code>READ</code> trên tài nguyên <code>GROUP</code>; bật <code>auto.create.topics.enable=true</code>; và tắt nhật ký kiểm toán (audit log) ACL.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 (9.3)</span>
    <span class="lz-t">Broker mới ngồi chơi, Reassign không bóp &amp; Nâng cấp vội</span>
    <span class="lz-d">Thêm 3 broker <code>B4..B6</code> xong nhưng không chạy <code>kafka-reassign-partitions.sh</code> (3 máy mới trống trơn); nếu chạy chia lại mà không đặt ngưỡng bóp băng thông (throttle) <code>30 MB/s</code> sẽ làm nghẽn đường truyền production <code>100 MB/s</code> (còn chạy xong quên gỡ throttle thì lúc khôi phục sự cố bị kẹt kéo dài tới <code>480 giây</code>); thiếu <code>broker.rack</code> khiến rớt 1 vùng sẵn sàng (AZ) làm 4 partition rơi vào <code>UnderMinIsr</code>; tháo broker bỏ qua bước xả topic nội bộ; và nâng cấp 2 broker cùng lúc không chờ <code>URP == 0</code>, tắt <code>controlled.shutdown.enable</code>, lại bấm nâng <code>metadata.version</code> ngay làm rơi 24 lượt ghi và khoá luôn cửa quay lui (rollback).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 (9.4)</span>
    <span class="lz-t">Hoá đơn Managed phình to &amp; Cắt nóng mất tin</span>
    <span class="lz-d">Chạy tải đều <code>15 MB/s</code> trên mô hình Serverless tốn kém hơn nhiều so với Managed Provisioned; cho client đi vòng qua NAT Gateway, không nén lô, không bật đọc từ bản sao cùng vùng KIP-392 (<code>client.rack</code>), lại lưu trọn 30 ngày trên SSD nóng làm hoá đơn giả định vọt lên <code>$27.084/tháng</code>; chuyển cụm bằng cách cắt nóng không dùng MirrorMaker 2 và không xả sạch <code>lag == 0</code> làm mất 6 sự kiện; tắt consumer chống trùng (idempotent) gây 2 bản ghi trùng; và không có chốt ngân sách nên cụm thử nghiệm (PoC) chạy quên không tắt.</span>
  </div>
</div>

<p><strong>Yêu cầu đánh số cho Ticket LF-901:</strong></p>
<ol>
  <li><strong>Sửa Trạm 1 (<code>buildMonitoringConfig</code>):</strong> chuyển sang chế độ cảnh báo <code>time_lag_and_stall</code> với <code>timeLagSloSec</code> trong khoảng <code>1..6</code> và <code>stallTicksThreshold</code> trong <code>2..4</code>; đổi đầu dò sống sang <code>offset_progress</code>; gỡ nhãn high-cardinality <code>studentId</code>; hạ <code>minInsyncReplicas</code> xuống <code>2</code> với <code>RF=3</code>; bật cảnh báo <code>URP &gt; 0</code>; và hạ ngưỡng báo đầy đĩa xuống <code>&lt;= 85%</code>.</li>
  <li><strong>Sửa Trạm 2 (<code>buildSecurityConfig</code>):</strong> ép dùng <code>SASL_SSL</code> cùng <code>SCRAM-SHA-512</code> (hoặc <code>OAUTHBEARER</code>) và <code>sslEndpointIdentification='https'</code>; bỏ tài khoản quản trị dùng chung; bật chế độ đóng mặc định <code>allowEveryoneIfNoAclFound=false</code> (fail-closed) và xoá ACL <code>TOPIC:*</code>; cấp đủ quyền <code>READ</code> trên tài nguyên <code>GROUP</code> cho <code>notify-service</code>; tắt <code>auto.create.topics.enable</code>; và bật nhật ký kiểm toán ACL.</li>
  <li><strong>Sửa Trạm 3 (<code>buildScalingUpgradeConfig</code>):</strong> chạy chia lại partition (reassignment) sau khi thêm broker với ngưỡng throttle an toàn (<code>1..35 MB/s</code>, chừa chỗ cho tải production <code>65 MB/s</code> trên đường truyền <code>100 MB/s</code>), gỡ throttle sau bước <code>--verify</code>, chạy bầu Leader ưu tiên (Preferred Leader Election), bật <code>broker.rack</code> 3 AZ, xả sạch (drain) trước khi tháo broker, nâng cấp đúng <code>1</code> broker mỗi lượt và chờ <code>URP == 0</code> kèm <code>controlled.shutdown.enable=true</code>, và giữ thời gian ngâm theo dõi (soak period) trước khi chốt <code>metadata.version</code>.</li>
  <li><strong>Sửa Trạm 4 (<code>buildManagedMigrationConfig</code>):</strong> chọn <code>managed_provisioned</code> cho hồ sơ tải đều <code>15 MB/s</code> ở đội backend nhỏ; đi đường mạng riêng <code>private_link_vpc</code> kết hợp nén <code>zstd</code> (hoặc <code>lz4</code>), bật <code>client.rack</code> (KIP-392) và lưu trữ phân tầng (Tiered Storage); chuyển cụm bằng MirrorMaker 2 kèm xả sạch <code>lag == 0</code> ở cụm nguồn và consumer idempotent; và bật chốt kiểm soát ngân sách.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ khởi đầu (0/4 FAIL)</div><div class="lz-nsub">Chạy <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> để nhìn rõ từng bộ đếm lỗi ở Trạm 1–4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sửa đủ 4 hàm cấu hình TODO</div><div class="lz-nsub">Chỉ sửa 4 hàm <code>TODO</code> mà không động vào khung chấm điểm; chạy lại tới khi cả 4 dòng in <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm định Mốc 9 chạy thật HTTP + mTLS + SCRAM</div><div class="lz-nsub">Chạy <code>03-moc-9-van-hanh-that.ts</code> ở 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code> trên socket cục bộ và <code>node:crypto</code> thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nộp gói vận hành Mốc 9 &amp; gắn tag</div><div class="lz-nsub">Commit luật cảnh báo Prometheus, ma trận ACL, runbook mở rộng/nâng cấp, đề xuất TCO và log chứng minh kèm tag <code>milestone-9</code>.</div></div></div>
</div>

<h3>2. Mã khởi đầu — Chạy ngay để thấy cả 4 kiểm tra FAIL</h3>
<p>Tệp khởi đầu <code>chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> chạy thuần Node.js 22+, không cần cài bất kỳ thư viện ngoài nào. Nó mô phỏng trọn vẹn 4 mặt phẳng vận hành của Chương 9 và in ra số đếm lỗi cụ thể để bạn thấy ngay mỗi cấu hình sai phá hỏng hệ thống ra sao:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs (4 hàm TODO bạn cần sửa)</span>
<span class="tok-comment">// Mô phỏng thuần Node.js — chạy ngay: node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</span>
function buildMonitoringConfig() {
  return {
    alertMode: 'static_sum_only',
    timeLagSloSec: 0,
    stallTicksThreshold: 0,
    livenessMode: 'broker_ping',
    includeHighCardinalityLabel: true,
    replicationFactor: 3,
    minInsyncReplicas: 3,
    alertOnUrpGtZero: false,
    diskAlertThresholdPct: 98,
  };
}

function buildSecurityConfig() {
  return {
    clientListenerProtocol: 'SASL_PLAINTEXT',
    saslMechanism: 'PLAIN',
    sslEndpointIdentification: '',
    sharedAdminCredential: true,
    allowEveryoneIfNoAclFound: true,
    wildcardTopicAcl: true,
    grantNotifyGroupAcl: false,
    autoCreateTopicsEnable: true,
    enableAclAuditLog: false,
  };
}

function buildScalingUpgradeConfig() {
  return {
    runReassignmentAfterAddBrokers: false,
    throttleMbPerSec: 0,
    removeThrottleAfterVerify: false,
    runPreferredLeaderElection: false,
    rackAwareEnabled: false,
    drainBeforeDecommission: false,
    maxSimultaneousBrokerRestarts: 2,
    waitForZeroUrpBeforeNextBroker: false,
    controlledShutdownEnable: false,
    soakBeforeMetadataUpgrade: false,
  };
}

function buildManagedMigrationConfig() {
  return {
    deploymentModelFor15MbStable: 'serverless',
    networkPath: 'nat_gateway',
    compressionType: 'none',
    clientRackEnabled: false,
    tieredStorageEnabled: false,
    useMirrorMaker2: false,
    drainSourceLagBeforeCutover: false,
    idempotentConsumerEnabled: false,
    enforceBudgetGuardrails: false,
  };
}</code></pre>

<p>Output chạy thật của <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> (đo trên máy soạn: <code>macOS arm64, Node v26.8.1</code> — mô phỏng tất định nên số đếm trên máy bạn sẽ khớp y hệt):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 9 (MÃ KHỞI ĐẦU — Ticket LF-901: Giám sát + Bảo mật + Mở rộng/Upgrade + Managed/TCO) ===
[FAIL] 1. Giám sát: Time Lag, Consumer kẹt, Cardinality &amp; URP (9.1) -&gt; báoGiảStatic=2 | bỏSótKẹt=1 | zombieKhôngRestart=1 | seriesNổ=50000 | từChốiKhiBảoTrì=120 | mùURP=1 | báoĐĩaTrễ=1
[FAIL] 2. Bảo mật: SASL_SSL, SCRAM-SHA-512, Hostname &amp; ACL (9.2) -&gt; lộTrênDây=1 | xácThựcYếu=1 | hởMITM=1 | chungAdmin=1 | lọtQuyền=2 | lỗiGroupAcl=1 | đẻTopicRác=1 | mùAudit=1
[FAIL] 3. Mở rộng, Reassign có Throttle, Rack &amp; Rolling Upgrade (9.3) -&gt; brokerMớiNgồiChơi=3 | nghẽnProd=0 | sótThrottle=0 | lệchLeader=1 | rớtAzMấtGhi=4 | tháoThô=1 | mấtGhiUpgrade=24 | khựngClient=18 | khoáRollbackSớm=1
[FAIL] 4. Managed Kafka, Tối ưu TCO &amp; Chuyển cụm không gián đoạn (9.4) -&gt; saiMôHình=1 | chiPhíGiảĐịnhUsd=27084 | vượtNgânSách=1 | mấtTinCutover=6 | trùngGhiCutover=2 | thiếuChốtChiPhí=1
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 9 = 10.0)</div>

<p>Hãy để ý cái bẫy <strong>"bóc vỏ hành"</strong> rất thật ở Trạm 3! Lúc mới chạy, <code>nghẽnProd=0</code> và <code>sótThrottle=0</code> nhìn tưởng như sạch lỗi — nhưng thực ra là vì <code>runReassignmentAfterAddBrokers</code> đang bằng <code>false</code> (chưa di chuyển bất kỳ phân vùng nào nên 3 broker mới ngồi chơi!). Ngay khi bạn bật chia lại partition mà quên đặt throttle trong <code>1..35 MB/s</code>, <code>nghẽnProd</code> lập tức nhảy lên <code>1</code>; và vừa đặt <code>throttleMbPerSec=30</code> mà quên <code>removeThrottleAfterVerify=true</code>, bộ đếm <code>sótThrottle</code> lại bật thành <code>1</code>. Vận hành ngoài đời cũng hệt như vậy: vá xong một lỗ hổng thì ràng buộc tiếp theo mới lộ mặt.</p>

<h3>3. Gợi ý theo 3 bậc (Tự làm trước, kẹt mới mở từng bậc)</h3>
<p>Hãy tự sửa cả 4 hàm <code>TODO</code> trước. Kẹt ở đâu mới đọc Bậc 1, rồi Bậc 2, cuối cùng mới xem Bậc 3.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 — Hướng nghĩ (lỗi nào thuộc cơ chế của bài nào)</strong></p>
  <ul>
    <li><strong>Trạm 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>):</strong> Đợt tăng tải lành mạnh làm <code>sum(lag)</code> nhích lên ngắn hạn nhưng độ trễ vẫn đạt chuẩn, còn 1 phân vùng bị kẹt lại lẩn dưới ngưỡng tổng tĩnh. Hãy báo động theo Time Lag SLO + offset không nhích, chuyển đầu dò sống Kubernetes sang tiến triển offset, tuyệt đối không gắn ID người dùng vào nhãn Prometheus, giữ <code>min.insync.replicas &lt; replication.factor</code> để bảo trì vẫn ghi được, bật báo <code>URP &gt; 0</code> và báo đĩa sớm trước 90%.</li>
    <li><strong>Trạm 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>):</strong> Không bao giờ chạy SASL không có TLS; ưu tiên xác thực thử thách-đáp trả (<code>SCRAM-SHA-512</code>) hoặc token ngắn hạn (<code>OAUTHBEARER</code>) thay cho <code>PLAIN</code>; giữ kiểm tra tên máy chủ TLS (<code>https</code>); tách tài khoản riêng cho từng dịch vụ/môi trường; khoá <code>StandardAuthorizer</code> theo chế độ đóng mặc định (<code>allow.everyone.if.no.acl.found=false</code>) và cấp tường minh cả <code>TOPIC</code> lẫn <code>GROUP</code>; tắt <code>auto.create.topics.enable</code>; bật nhật ký kiểm toán quyền.</li>
    <li><strong>Trạm 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>):</strong> Broker mới hoàn toàn trống cho tới khi bạn chạy reassignment có bóp băng thông dưới phần dư card mạng (<code>100 - 65 = 35 MB/s</code>), kiểm <code>--verify</code> để gỡ throttle xong mới bầu Preferred Leader. Gắn <code>broker.rack</code> rải 3 AZ, xả sạch topic nội bộ trước khi tháo máy, và khi nâng cấp cuốn chiếu KRaft chỉ tắt từng broker một có <code>controlled.shutdown.enable=true</code>, chờ <code>URP == 0</code> rồi mới làm máy kế, và ngâm theo dõi trước khi nâng <code>metadata.version</code>.</li>
    <li><strong>Trạm 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>):</strong> Chọn mô hình theo dáng tải và quân số đội (tải ổn định <code>15 MB/s</code> + đội backend nhỏ hợp Managed Provisioned hơn Serverless hay tự trực 24/7). Bỏ NAT Gateway bằng PrivateLink/VPC, nén lô (<code>zstd</code>/<code>lz4</code>), đọc follower cùng AZ (<code>client.rack</code>, KIP-392), đẩy ngày cũ sang Tiered Storage, chuyển cụm bằng MirrorMaker 2 kèm xả sạch <code>lag == 0</code> + consumer idempotent, và gắn chốt ngân sách cho mọi môi trường.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 — Giá trị tham số mục tiêu của từng trạm</strong></p>
  <ul>
    <li><strong>Trạm 1:</strong> Đặt <code>alertMode='time_lag_and_stall'</code>, <code>timeLagSloSec=5</code>, <code>stallTicksThreshold=3</code>, <code>livenessMode='offset_progress'</code>, <code>includeHighCardinalityLabel=false</code>, <code>minInsyncReplicas=2</code> (giữ <code>replicationFactor=3</code>), <code>alertOnUrpGtZero=true</code> và <code>diskAlertThresholdPct=80</code>.</li>
    <li><strong>Trạm 2:</strong> Đặt <code>clientListenerProtocol='SASL_SSL'</code>, <code>saslMechanism='SCRAM-SHA-512'</code>, <code>sslEndpointIdentification='https'</code>, <code>sharedAdminCredential=false</code>, <code>allowEveryoneIfNoAclFound=false</code>, <code>wildcardTopicAcl=false</code>, <code>grantNotifyGroupAcl=true</code>, <code>autoCreateTopicsEnable=false</code> và <code>enableAclAuditLog=true</code>.</li>
    <li><strong>Trạm 3:</strong> Đặt <code>runReassignmentAfterAddBrokers=true</code>, <code>throttleMbPerSec=30</code>, <code>removeThrottleAfterVerify=true</code>, <code>runPreferredLeaderElection=true</code>, <code>rackAwareEnabled=true</code>, <code>drainBeforeDecommission=true</code>, <code>maxSimultaneousBrokerRestarts=1</code>, <code>waitForZeroUrpBeforeNextBroker=true</code>, <code>controlledShutdownEnable=true</code> và <code>soakBeforeMetadataUpgrade=true</code>.</li>
    <li><strong>Trạm 4:</strong> Đặt <code>deploymentModelFor15MbStable='managed_provisioned'</code>, <code>networkPath='private_link_vpc'</code>, <code>compressionType='zstd'</code>, <code>clientRackEnabled=true</code>, <code>tieredStorageEnabled=true</code>, <code>useMirrorMaker2=true</code>, <code>drainSourceLagBeforeCutover=true</code>, <code>idempotentConsumerEnabled=true</code> và <code>enforceBudgetGuardrails=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 3 — Bảng đối chiếu bộ đếm về 0 trước khi mở lời giải</strong></p>
  <p>Sau mỗi lần sửa, chạy lại <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> và kiểm mọi bộ đếm về đúng 0: Trạm 1 có <code>0</code> báo giả tĩnh, <code>0</code> bỏ sót kẹt, <code>0</code> zombie không restart, <code>0</code> nổ chuỗi thời gian, <code>0</code> từ chối ghi lúc bảo trì, <code>0</code> mù URP và <code>0</code> báo đĩa trễ; Trạm 2 có <code>0</code> lộ trên dây, <code>0</code> xác thực yếu, <code>0</code> hở MITM, <code>0</code> chung admin, <code>0</code> lọt quyền, <code>0</code> lỗi ACL GROUP, <code>0</code> đẻ topic rác và <code>0</code> mù audit; Trạm 3 có <code>0</code> broker ngồi chơi, <code>0</code> nghẽn prod, <code>0</code> sót throttle, <code>0</code> lệch leader, <code>0</code> rớt AZ mất ghi, <code>0</code> tháo thô, <code>0</code> mất ghi nâng cấp, <code>0</code> khựng client và <code>0</code> khoá rollback sớm; Trạm 4 kéo chi phí mạng/đĩa giả định từ <code>$27.084</code> xuống <code>$950</code> với <code>0</code> mất tin và <code>0</code> trùng ghi khi chuyển cụm.</p>
</div>

<h3>4. Rubric chấm điểm Lab 9 (Tổng 10,0 điểm)</h3>
<p>Tự chấm bài của bạn một cách khách quan (hoặc review chéo PR với bạn cùng nhóm) theo thang 10 điểm gồm 4 trạm Lab 9 (8,0 điểm) và Mốc dự án 9 (2,0 điểm):</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Điểm</th>
      <th>Điều kiện đạt trọn điểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trạm 1 — Giám sát, Lag &amp; URP (9.1)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 1: cảnh báo Time Lag + kẹt offset, liveness theo tiến triển offset, không gắn nhãn high-cardinality, <code>RF=3 / min.insync=2</code>, báo <code>URP &gt; 0</code> và báo đĩa &lt;= 85%.</td>
    </tr>
    <tr>
      <td><strong>Trạm 2 — TLS, SASL &amp; ACL đóng mặc định (9.2)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 2: <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code> + kiểm hostname <code>https</code>, tách tài khoản riêng từng dịch vụ, <code>allow.everyone.if.no.acl.found=false</code>, cấp tường minh cả <code>TOPIC</code> &amp; <code>GROUP</code>, tắt <code>auto.create.topics.enable</code>, bật audit log.</td>
    </tr>
    <tr>
      <td><strong>Trạm 3 — Mở rộng, Reassign &amp; Rolling Upgrade (9.3)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 3: Reassign có throttle (<code>&lt;= 35 MB/s</code>), gỡ throttle sau verify, bầu Preferred Leader, gắn <code>broker.rack</code> 3 AZ, xả sạch trước khi tháo máy, nâng cấp từng broker một chờ <code>URP == 0</code>, bật controlled shutdown và soak trước <code>metadata.version</code>.</td>
    </tr>
    <tr>
      <td><strong>Trạm 4 — Managed Kafka, TCO &amp; Chuyển cụm (9.4)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 4: chọn Managed Provisioned cho tải đều <code>15 MB/s</code>, tối ưu PrivateLink + nén + KIP-392 + Tiered Storage đưa chi phí giả định về <code>&lt;= $2.500/tháng</code>, chuyển cụm bằng MirrorMaker 2 + xả <code>lag == 0</code> + consumer idempotent (0 mất, 0 trùng), bật chốt ngân sách.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 9 — Bộ kiểm thật HTTP/mTLS/SCRAM &amp; Tag repo</strong></td>
      <td>2,0</td>
      <td><code>03-moc-9-van-hanh-that.ts</code> đạt <code>6/6 ĐẠT</code> ở <code>safe</code>, rớt <code>0/6</code> ở <code>unsafe</code>, bắt sống <code>MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE</code> (<code>4/6</code>), kèm YAML cảnh báo, ma trận ACL, runbook, ghi chú TCO và log chứng minh gắn tag <code>milestone-9</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 9 — Bảng giám sát, Ma trận bảo mật, Runbook vận hành &amp; Đề xuất Managed Kafka</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn <strong>Mốc dự án 9</strong> ngay tại đây: <em>bảng giám sát + runbook vận hành</em> — bọc toàn bộ dự án xuyên suốt của bạn (vừa hoàn tất <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Mốc dự án 8</a>) bằng bộ hồ sơ sẵn sàng chạy production gồm luật cảnh báo, ma trận phân quyền tối thiểu, sổ tay mở rộng/nâng cấp và đề xuất hạ tầng hai giai đoạn.</p>

<p><strong>Mốc dự án 9 nghĩa là gì với từng đề tài gợi ý bạn đã đăng ký ở Bài 0.8:</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án cuối khoá (Bài 0.8)</th>
      <th>Cảnh báo giám sát &amp; Ma trận bảo mật (9.1–9.2)</th>
      <th>Runbook mở rộng/nâng cấp &amp; Đề xuất Managed (9.3–9.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td>SLO Time Lag 5 giây cho <code>notify-service</code>, cảnh báo kẹt trên <code>labflow.bookings</code>, báo <code>URP &gt; 0</code>; tách user SCRAM riêng cho <code>booking-svc</code>, <code>notify-svc</code>, <code>iot-ingestor</code> kèm đủ ACL <code>GROUP</code></td>
      <td>Runbook mở rộng 3 AZ có <code>broker.rack</code> (<code>RF=3 / min.insync=2</code>, throttle <code>30 MB/s</code>) trước tuần thi; Giai đoạn 1 VPS/Serverless PoC &rarr; Giai đoạn 2 Managed Provisioned + PrivateLink</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td>SLO Time Lag &lt; 2 giây cho <code>orders.created</code> &amp; <code>payments.settled</code>, báo đĩa &lt;= 75% trước giờ flash sale; ACL cô lập chặt <code>payment-svc</code> khỏi <code>analytics-svc</code></td>
      <td>Sổ tay reassign có throttle chuẩn bị trước đợt sale + checklist nâng cấp KRaft không downtime; bảng TCO so sánh Serverless cho tải giật cục vs Managed Provisioned + Tiered Storage lưu kiểm toán 90 ngày</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td>Phát hiện kẹt tức thời trên <code>driver.gps</code> &amp; <code>trip.matching</code> (liveness đo tiến triển offset); mTLS/SCRAM tách hẳn luồng điều phối với luồng cước phí</td>
      <td>Bật KIP-392 Follower Fetching (<code>client.rack</code>) + <code>zstd</code> giảm mạnh cước Cross-AZ của tín hiệu GPS; runbook chuyển cụm MirrorMaker 2 không làm rơi cuốc xe đang chạy</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; đối soát)</strong></td>
      <td>Cảnh báo P1 ngay lập tức khi <code>UnderMinIsrPartitions &gt; 0</code> hoặc có <code>AUTHORIZATION_FAILED</code>; <code>StandardAuthorizer</code> fail-closed + cấp tường minh ACL cho <code>TRANSACTIONAL_ID</code></td>
      <td>Nâng cấp cuốn chiếu 1 broker/lần giữ thời gian ngâm 48 giờ trước khi chốt <code>metadata.version</code>; đề xuất BYOC Managed (Redpanda/Confluent BYOC) hoặc AWS MSK trong private subnet đáp ứng lưu trữ dữ liệu nội bộ</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (mở rộng <code>cuongthai.com</code>)</strong></td>
      <td>Cảnh báo worker kiểm duyệt/thông báo kẹt &amp; đĩa VPS/broker &lt;= 80% (chặn lặp lại sự cố đầy đĩa 18/08/2026); tách hẳn khoá dev/prod (chặn lặp lại sự cố 10/10/2026)</td>
      <td>Quy trình nâng cấp một script tuần tự duy nhất (không hai quy trình đua nhau như 03/07/2026); bản đề xuất trung thực giữ Redis/BullMQ trên 1 VPS lúc hiện tại và ghi rõ ngưỡng lưu lượng khi nào mới chuyển sang Managed Kafka</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Tối thiểu 4 luật PromQL (Time Lag, Consumer kẹt, URP, Đĩa) + bảng ACL theo dịch vụ đủ cả tài nguyên <code>TOPIC</code> và <code>GROUP</code></td>
      <td>Runbook Reassign + Rolling Upgrade từng bước (có điều kiện huỷ/dừng) + bảng TCO 2 giai đoạn và kế hoạch thoát vendor bằng MirrorMaker 2</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Luật giám sát &amp; Cảnh báo</span><span class="lz-v"><code>ops/prometheus-kafka-alerts.yml</code>: luật PromQL cho <code>UnderReplicatedPartitions &gt; 0</code>, <code>UnderMinIsrPartitions &gt; 0</code>, <code>KafkaConsumerStalled</code> (<code>delta == 0</code> khi <code>lag &gt; 0</code>), Time Lag SLO và đĩa broker &gt;= 80%, mọi luật đều gắn <code>runbook_url</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Ma trận Bảo mật &amp; ACL</span><span class="lz-v"><code>ops/kafka-acl-matrix.sh</code>: tạo user <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code>, đặt <code>allow.everyone.if.no.acl.found=false</code>, cấp quyền tối thiểu tường minh cho cả <code>TOPIC</code> và <code>GROUP</code> theo từng microservice, tuyệt đối không dùng chung khoá dev/prod.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bộ kiểm định Loopback chạy thật</span><span class="lz-v"><code>chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> chạy máy chủ HTTP Prometheus <code>/metrics</code> thật (cổng <code>20048</code>), máy chủ TLS 1.3 mTLS thật (cổng <code>20049</code>) và thuật toán <code>SCRAM-SHA-512</code> thật qua <code>node:crypto</code> ở 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Runbook, Ghi chú TCO &amp; Tag Git</span><span class="lz-v"><code>docs/milestone-9-ops-runbook.md</code> (cây chẩn đoán 5 phút URP/lag, lệnh Reassign có throttle + gỡ throttle, checklist Rolling Upgrade KRaft, bản đề xuất Managed vs Tự vận hành 2 giai đoạn) + <code>docs/milestone-9-proof.txt</code>, gắn tag <code>milestone-9</code>.</span></div>
</div>

<p><strong>Chương trình kiểm định chạy thật đầu–cuối — <code>chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code></strong> (chạy thẳng TypeScript trên Node 22+ chỉ dùng thư viện có sẵn <code>node:http</code>, <code>node:tls</code>, <code>node:crypto</code> và OpenSSL; tự động xoá chứng chỉ tạm trong <code>tmp/kafka-9-5-lab/</code> và đóng cả hai socket trong <code>finally</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</span>
<span class="tok-comment">// CHẠY THẬT HTTP /metrics (127.0.0.1:20048), TLS 1.3 mTLS (127.0.0.1:20049) và SCRAM-SHA-512</span>
<span class="tok-comment">// (node:crypto PBKDF2-HMAC-SHA512 + timingSafeEqual), kèm kiểm định ACL/Reassign/Upgrade/TCO.</span>
<span class="tok-comment">// Chế độ: MODE=safe|unsafe và MUTATION=none|M1_STATIC_LAG_ONLY|M2_FORGET_GROUP_ACL_AND_THROTTLE|M3_NO_SOAK_AND_HOT_CUTOVER</span>
const cfg = {
  detectStalledAndUrp: SAFE &amp;&amp; MUTATION !== 'M1_STATIC_LAG_ONLY',
  requireMtlsAndScram: SAFE,
  failClosedAclAndGroup: SAFE &amp;&amp; MUTATION !== 'M2_FORGET_GROUP_ACL_AND_THROTTLE',
  safeReassignAndCleanup: SAFE &amp;&amp; MUTATION !== 'M2_FORGET_GROUP_ACL_AND_THROTTLE',
  disciplinedRollingUpgrade: SAFE &amp;&amp; MUTATION !== 'M3_NO_SOAK_AND_HOT_CUTOVER',
  optimizedManagedCutover: SAFE &amp;&amp; MUTATION !== 'M3_NO_SOAK_AND_HOT_CUTOVER',
};
<span class="tok-comment">// 1) HTTP /metrics thật cào 2 nhịp -&gt; rate(bytesin_total[15s]) = 4369 B/s, URP = 1, P3 deltaOffset = 0</span>
<span class="tok-comment">// 2) Bắt tay TLS 1.3 mTLS thật -&gt; nhận User:CN=labflow-booking-service, chặn client ẩn danh, chặn phát lại SCRAM</span>
<span class="tok-comment">// 3-6) Kiểm ACL fail-closed + quyền GROUP, Reassign có throttle + gỡ throttle + 3-AZ rack,</span>
<span class="tok-comment">//      Rolling Upgrade KRaft (URP == 0 + soak) và PrivateLink/zstd/KIP-392/Tiered + Cutover MirrorMaker 2.</span></code></pre>

<p>Output chạy thật của <code>node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, đo trên máy soạn: <code>macOS arm64, Node v26.8.1</code> — chạy socket cục bộ ngay trên máy bạn):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=safe | MUTATION=none | HTTP=20048 | TLS=20049) ===
[PASS] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=2(KafkaUnderReplicatedPartitions,KafkaConsumerStalled(P3))
[PASS] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:CN=labflow-booking-service | anonBlocked=true | scramValid=true | scramReplayBlocked=true
[PASS] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=0 | notifyGroupAcl=ALLOW | denyWinsAllow=true
[PASS] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=95MB/s | throttleCleaned=true | recoverySec=69s | azFailUnderMinIsr=0
[PASS] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=0 | waitUrpZero=true | rollbackOpenDuringSoak=true
[PASS] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=1160 | mấtSựKiệnCutover=0 | trùngGhiCutover=0
KẾT QUẢ MỐC 9: 6/6 ĐẠT</div>

<p>Bây giờ chạy đúng chương trình đó với <code>MODE=unsafe</code> để nhìn cả sáu rào chắn production cùng sập (<code>0/6</code>):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=unsafe | MUTATION=none | HTTP=20048 | TLS=20049) ===
[FAIL] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=0(none)
[FAIL] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:ANONYMOUS | anonBlocked=false | scramValid=true | scramReplayBlocked=false
[FAIL] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=1 | notifyGroupAcl=GROUP_AUTHORIZATION_FAILED | denyWinsAllow=true
[FAIL] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=181MB/s | throttleCleaned=false | recoverySec=480s | azFailUnderMinIsr=4
[FAIL] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=24 | waitUrpZero=false | rollbackOpenDuringSoak=false
[FAIL] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=21009 | mấtSựKiệnCutover=6 | trùngGhiCutover=2
KẾT QUẢ MỐC 9: 0/6 ĐẠT</div>

<p>Cuối cùng, chạy <strong>kiểm thử đột biến (mutation test)</strong> <code>MODE=safe MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE</code> giả lập đồng đội mở PR nhưng quên cấp ACL <code>GROUP</code> cho <code>notify-service</code> và quên gỡ throttle sau reassign — bộ kiểm phải bắt sống cả hai lỗi hồi quy ngay lập tức (<code>4/6</code>):</p>
<div class="out">[CHẠY THẬT HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 (node:crypto) | MÔ PHỎNG ACL/Reassign/Upgrade/TCO]
=== Mốc dự án 9 (MODE=safe | MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE | HTTP=20048 | TLS=20049) ===
[PASS] 1. HTTP /metrics thật — Prometheus scrape, rate() &amp; cảnh báo URP/Stalled -&gt; scrapes=2 | rateBytesIn=4369B/s | URP=1 | deltaOffsetP3=0 | lagP3=165 | alertsFired=2(KafkaUnderReplicatedPartitions,KafkaConsumerStalled(P3))
[PASS] 2. TLS 1.3 mTLS thật + SCRAM-SHA-512 thật — chặn ẩn danh &amp; chống Replay -&gt; validClient=TLSv1.3|User:CN=labflow-booking-service | anonBlocked=true | scramValid=true | scramReplayBlocked=true
[FAIL] 3. StandardAuthorizer ACL — fail-closed topic mới &amp; quyền GROUP đầy đủ -&gt; billingLeak=0 | notifyGroupAcl=GROUP_AUTHORIZATION_FAILED | denyWinsAllow=true
[FAIL] 4. Reassign có Throttle 30 MB/s, gỡ Throttle &amp; Rack Awareness 3 AZ -&gt; prodPeak=95MB/s | throttleCleaned=false | recoverySec=480s | azFailUnderMinIsr=0
[PASS] 5. Rolling Upgrade Kafka 4.x KRaft — chờ URP=0 &amp; Soak giữ cửa Rollback -&gt; writeDropped=0 | waitUrpZero=true | rollbackOpenDuringSoak=true
[PASS] 6. Tối ưu chi phí PrivateLink/zstd/KIP-392/Tiered &amp; Cutover MirrorMaker 2 -&gt; chiPhíGiảĐịnhUsd=1160 | mấtSựKiệnCutover=0 | trùngGhiCutover=0
KẾT QUẢ MỐC 9: 4/6 ĐẠT</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 9)</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-9.mjs</code> sau khi bạn sửa in ra <code>4/4 kiểm tra ĐẠT</code> (mọi bộ đếm lỗi bằng 0).</li>
    <li><code>03-moc-9-van-hanh-that.ts</code> đạt <code>6/6 ĐẠT</code> ở <code>safe</code>, rớt <code>0/6</code> ở <code>unsafe</code>, và bắt được ít nhất 1 biến thể <code>MUTATION</code>.</li>
    <li>Kho mã dự án của bạn có đủ <code>ops/prometheus-kafka-alerts.yml</code>, <code>ops/kafka-acl-matrix.sh</code>, <code>docs/milestone-9-ops-runbook.md</code> và <code>docs/milestone-9-proof.txt</code>, đã gắn tag <code>milestone-9</code>.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, bằng chứng thực tế và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Coi "pod xanh" hay "ping tới broker còn sống" là bằng chứng consumer Kafka đang khoẻ.</strong> Một consumer hoàn toàn có thể vẫn giữ kết nối TCP tới broker và trả <code>200 OK</code> trên <code>/healthz</code> trong khi luồng xử lý bên trong đã treo cứng vào một lời gọi HTTP bên ngoài hoặc mắc kẹt ở một bản ghi độc (poison pill). Blog kỹ thuật Cloudflare ngày 24/01/2023 ghi nhận đúng sự cố thật này trên Kubernetes: đầu dò sống (liveness probe) kiểu cũ chỉ kiểm kết nối nên consumer bị kẹt vẫn báo "khoẻ", cho tới khi họ chuyển sang kiểm xem committed offset có thật sự tiến lên so với lag hay không.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Quên gỡ bóp băng thông (throttle) sau reassign hoặc quên cấp ACL cho <code>GROUP</code> khi siết bảo mật.</strong> Hai "quả bom hẹn giờ" này rất hay nổ ngay sau một đợt bảo trì tưởng như suôn sẻ: (1) cấp quyền <code>TOPIC</code> mà quên cấp <code>READ</code> trên tài nguyên <code>GROUP</code> làm <code>notify-service</code> văng ngay lỗi <code>GROUP_AUTHORIZATION_FAILED</code> lúc khởi động; (2) chạy <code>kafka-reassign-partitions.sh --throttle</code> rồi quên bước <code>--verify</code> cuối cùng để gỡ <code>leader/follower.replication.throttled.rate</code> — vài tháng sau khi 1 broker hỏng thật, tốc độ chép bù bị bóp nghẹt khiến <code>URP &gt; 0</code> kéo dài hàng giờ.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Nghĩ rằng Managed Serverless lúc nào cũng rẻ hơn và lo hộ hết mọi thứ.</strong> Dịch vụ Managed giúp bạn vá lỗi broker và thay đĩa hỏng, nhưng họ <strong>không</strong> sửa hộ key chia partition bị lệch, đường mạng đi vòng qua NAT Gateway, cụm PoC quên tắt hay cú cắt nóng làm mất dữ liệu. Ở lưu lượng đều (như <code>15 MB/s</code>), giá theo GB cộng phí partition-hour của Serverless thường đắt hơn hẳn cụm Managed Provisioned đi qua PrivateLink kết hợp nén <code>zstd</code> và KIP-392 Follower Fetching.</p>
</div>

<p><strong>Bốn phản xạ "Nếu… thì sao" bạn cần tập dượt trước ca trực đầu tiên:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Nếu… #1</span>
    <span class="lz-t">2 giờ sáng thấy URP nhảy &gt; 0?</span>
    <span class="lz-d">TUYỆT ĐỐI không khởi động lại broker bừa bãi! Kiểm <code>UnderMinIsrPartitions</code> và <code>OfflinePartitionsCount</code> trước, soi xem broker nào rớt mạng/đầy đĩa hay tụt <code>RequestHandlerAvgIdlePercent &lt; 0.3</code>, và kiểm ngay xem có còn sót throttle từ đợt reassign cũ làm nghẹt chép bù không.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #2</span>
    <span class="lz-t">Chứng chỉ TLS trên Broker 2 hết hạn?</span>
    <span class="lz-d">Nhân bản giữa các broker (inter-broker replication) qua Broker 2 dừng ngay, đẩy <code>URP &gt; 0</code> đồng thời client lỗi bắt tay TLS. Hãy tự động hoá xoay chứng chỉ trước hạn nhiều tuần (tương tự tự động gia hạn ACME ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls">Deploy VPS 12.2</a>) và đặt cảnh báo trước 30 ngày.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #3</span>
    <span class="lz-t">Phát hiện lỗi lạ 2 giờ sau khi nâng cấp cuốn chiếu KRaft?</span>
    <span class="lz-d">Nếu bạn giữ kỷ luật ngâm theo dõi (soak period) và CHƯA bấm <code>kafka-features.sh upgrade</code>, bạn vẫn lùi từng broker về bản chạy cũ được. Nếu vội nâng <code>metadata.version</code> ngay sau khi khởi động lại broker cuối, cánh cửa quay lui coi như đã đóng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #4</span>
    <span class="lz-t">Hoá đơn cloud tăng gấp ba sau khi sang Managed?</span>
    <span class="lz-d">Mổ xẻ băng thông mạng và lưu trữ đầu tiên: kiểm xem client có đi vòng qua NAT Gateway không, <code>compression.type=none</code> có đang nhân dung lượng gấp 2–3 lần không, consumer đã đặt <code>client.rack</code> (KIP-392) chưa, và dữ liệu lưu 30 ngày đang nằm trên SSD nóng hay đã chuyển sang Tiered Storage.</span>
  </div>
</div>

<p><strong>Bằng chứng vận hành thật ở quy mô lớn:</strong> Cloudflare đã công bố hai bài viết kỹ thuật chính thức về việc vận hành Kafka: (1) ngày <strong>19/07/2022</strong> (<em>Using Apache Kafka to process 1 trillion inter-service messages</em>), họ cho biết vận hành Kafka trên production từ 2014 với 14 cụm Kafka tách biệt (~330 node trải nhiều trung tâm dữ liệu) để khoanh vùng ảnh hưởng và quy định mỗi topic trên cụm Messagebus chỉ chứa một kiểu thông điệp Protobuf; (2) ngày <strong>24/01/2023</strong> (<em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>), họ chia sẻ cách bỏ kiểm tra sống kiểu ping broker để chuyển sang theo dõi tiến triển offset/lag giúp Kubernetes tự khởi động lại consumer bị kẹt.</p>

<div class="note-ct">
  <p><strong>Sự cố thật của chính <code>cuongthai.com</code> soi chiếu trực tiếp vào Chương 9:</strong></p>
  <ul>
    <li><strong>Hai quy trình deploy đua nhau (03/07/2026 &amp; 06/07/2026) &amp; dựng nhầm ảnh (18/08/2026):</strong> hai luồng tự chạy khi push lên <code>main</code> đua nhau gây lỗi 500 và container chết <code>Exited (137)</code> + container mồ côi; và lần nhầm Dockerfile nền Alpine/musl khiến build xanh, đẩy xanh nhưng chạy thật API chết 502 khoảng 7 phút. Bài học cho nâng cấp cuốn chiếu Kafka: cấm tuyệt đối chạy song song hai thao tác đổi cụm, chuẩn hoá một script tuần tự duy nhất và luôn kiểm sức khoẻ thật (<code>URP == 0</code>, smoke-test) trước khi chạm máy kế tiếp.</li>
    <li><strong>Đầy đĩa VPS (18/08/2026):</strong> đĩa trống tụt còn 1,8 GB báo <code>no space left on device</code>, buộc phải bổ sung cron dọn đĩa hằng tuần — giải thích vì sao broker Kafka phải báo động đĩa từ mức <code>&lt;= 80%</code> trước khi segment lấp kín phân vùng lưu trữ.</li>
    <li><strong>Lộ rác test sang production (10/10/2026):</strong> chạy test/dev bằng khoá Cloudflare R2 thật đẩy 98 tệp rác vào bucket production và gửi email báo cáo thật tới địa chỉ giả — đúng lý do Trạm 2 cấm tiệt dùng chung tài khoản Kafka giữa dev và production.</li>
    <li><strong>Chốt chi phí &amp; băng thông chiều ra:</strong> <code>cuongthai.com</code> chọn Cloudflare R2 cho ảnh/video để không mất phí egress, để việc AI chạy nền mặc định TẮT (sau khi một biến quên đặt làm sáng nào cũng tự chạy tính tiền) và đặt trần tiền theo ngày hai mức — cùng tư duy với PrivateLink, Tiered Storage và chốt ngân sách cụm PoC ở Trạm 4.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>🕵️ Góc nhìn kẻ xấu (2 kịch bản giả định — khi các lỗi vận hành xâu chuỗi thành thảm hoạ)</strong></p>
  <ul>
    <li><strong>Kịch bản giả định A — Xâu chuỗi hở <code>/metrics</code> + cổng <code>PLAINTEXT</code> nội bộ + quyền <code>CLUSTER:ALTER</code> thành bão Reassignment DoS:</strong> Kẻ tấn công chiếm được một container phụ nằm cùng VPC, cào cổng Prometheus <code>/metrics</code> không xác thực để đọc hết danh sách topic nhạy cảm (<code>billing.invoices</code>, <code>student.pii</code>), nối thẳng vào cổng <code>PLAINTEXT :9092</code> nội bộ chưa khoá ACL để hút dữ liệu, rồi lợi dụng tài khoản dư quyền <code>CLUSTER:ALTER</code> bắn lệnh chia lại toàn bộ partition không bóp băng thông làm nghẹt đường mạng cụm, khiến dịch vụ thật tê liệt. <strong>Cách phòng:</strong> đóng cổng JMX/metrics chỉ nghe mạng quản trị có xác thực, ép <code>SASL_SSL</code> trên mọi listener, đặt <code>StandardAuthorizer</code> fail-closed và khoá quyền <code>CLUSTER:ALTER</code> riêng cho công cụ SRE tự động.</li>
    <li><strong>Kịch bản giả định B — Lộ khoá API Managed Kafka gây "Đốt ví" (Denial of Wallet) &amp; hút trộm dữ liệu:</strong> Một lập trình viên lỡ commit khoá API Managed Kafka mang quyền <code>TOPIC:*</code> lên kho mã công khai (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>). Bot quét kho mã lấy được khoá chỉ sau vài phút, bơm liên tục bản ghi rác không nén qua endpoint công khai để thổi phồng cước ingress/egress/lưu trữ ("Denial of Wallet"), đồng thời mở consumer group lạ đọc dữ liệu khách hàng từ offset 0. <strong>Cách phòng:</strong> dùng PrivateLink/VPC peering thay vì mở endpoint công khai, khoá phạm vi từng khoá theo đúng topic/group bằng OAuth/IAM ngắn hạn, bật quét bí mật (secret scanning) trong CI, đặt trần cảnh báo ngân sách cứng và đẩy <code>kafka-authorizer.log</code> về hệ thống log tập trung (<a href="/courses/log-tu-a-den-z">Đọc &amp; làm chủ Log A–Z</a>).</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Giám sát bằng mã (Observability as Code) gắn sẵn runbook:</strong> Các đội lưu bảng Grafana và tệp luật cảnh báo Prometheus trong Git; mỗi cảnh báo P1/P2 (<code>UnderMinIsrPartitions &gt; 0</code>, <code>KafkaConsumerStalled</code>, đĩa broker &gt;= 80%) đều đính kèm đường dẫn tới runbook xử lý 5 phút (quy trình trực sự cố và postmortem bài bản bạn sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>GitOps cho topic, ACL và thông tin đăng nhập:</strong> Không ai gõ tay <code>kafka-acls.sh</code> hay <code>kafka-topics.sh</code> trực tiếp trên production. Topic, thời gian lưu và ACL quyền tối thiểu được khai báo trong Terraform hoặc Strimzi CRD, phải qua review PR và kiểm toán định kỳ (bạn sẽ học kỹ hơn ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> và <a href="/courses/kubernetes">Kubernetes</a>).</li>
  <li><strong>Cân bằng partition tự động &amp; nâng cấp có kỷ luật:</strong> Cụm tự quản lớn dùng công cụ như Cruise Control (hoặc bộ tự cân bằng của dịch vụ Managed) để giữ đều đĩa và số leader có gắn throttle chặt; khi nâng cấp KRaft luôn nâng controller trước, rồi nâng từng broker một qua cổng kiểm <code>URP == 0</code> và giữ thời gian ngâm 24–72 giờ trước khi chạy <code>kafka-features.sh upgrade</code>.</li>
  <li><strong>Quản trị chi phí (FinOps) &amp; Kế hoạch rút lui (Exit Plan):</strong> Đội hạ tầng gắn thẻ (tag) cụm theo từng đội/môi trường, tự động tắt cụm dev/PoC cuối ngày, viết factory client di động qua biến môi trường và luôn giữ sẵn kịch bản di chuyển bằng MirrorMaker 2 để không bị nhà cung cấp cloud nào ép giá (vận hành quy mô triệu người dùng bạn sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Làm sao biết consumer Kafka đang bị trễ, và vì sao chỉ đặt cảnh báo theo tổng <code>sum(lag)</code> lại nguy hiểm?"</strong><br>
    <em>Câu trả lời mẫu:</em> Phải đo lag theo từng partition (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), quy đổi sang độ trễ thời gian (Time Lag) đối chiếu với SLO nghiệp vụ, và kiểm xem <code>CURRENT-OFFSET</code> có đang tăng không. Chỉ nhìn <code>sum(lag)</code> vừa gây báo giả lúc tải tăng đều trên nhiều partition, vừa bỏ lọt một partition duy nhất bị kẹt khi lag riêng của nó nhỏ hơn ngưỡng tổng.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu pod consumer vẫn trả 200 OK trên <code>/healthz</code> thì sao?" &rarr; Dẫn bài học Cloudflare 2023: đổi đầu dò sống (liveness) sang kiểm tiến triển committed offset so với lag.<br>
    <em>Lỗi hay gặp:</em> Trả lời "chỉ cần tăng ngưỡng cảnh báo lên 10.000 cho đỡ ồn" thay vì đo Time Lag và phát hiện kẹt offset.</li>
  <li><strong>Junior — "Chúng tôi vừa bật ACL đóng mặc định <code>allow.everyone.if.no.acl.found=false</code> và cấp quyền <code>READ</code> trên topic <code>labflow.bookings</code>, nhưng consumer khởi động lên vẫn báo lỗi từ chối. Vì sao?"</strong><br>
    <em>Câu trả lời mẫu:</em> Một consumer group cần quyền <code>READ</code> trên <strong>cả hai</strong> loại tài nguyên: <code>TOPIC</code> và <code>GROUP</code> (để tham gia nhóm và commit offset vào <code>__consumer_offsets</code>). Thiếu ACL trên <code>GROUP</code> sẽ văng lỗi <code>GROUP_AUTHORIZATION_FAILED</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu cùng một topic có cả luật <code>ALLOW</code> lẫn luật <code>DENY</code> thì ai thắng?" &rarr; Trong <code>StandardAuthorizer</code>, luật <code>DENY</code> tường minh luôn đè <code>ALLOW</code> (trừ danh sách <code>super.users</code>).<br>
    <em>Lỗi hay gặp:</em> Đề xuất bật lại <code>allow.everyone.if.no.acl.found=true</code> hoặc cấp bừa <code>GROUP:*</code> cho chạy tạm.</li>
  <li><strong>Mid (1–2 năm) — "Hãy mô tả từng bước thêm 3 broker mới vào cụm Kafka 4.x đang chạy 3 broker, sau đó thực hiện nâng cấp cuốn chiếu không gián đoạn."</strong><br>
    <em>Câu trả lời mẫu:</em> Trước hết kiểm chắc <code>RF=3</code> và <code>min.insync.replicas=2</code> (không đặt 3). Đưa 3 broker mới vào cụm có gắn <code>broker.rack</code> rải đều 3 AZ, chạy <code>kafka-reassign-partitions.sh</code> kèm <code>--throttle</code> thấp hơn băng thông dư của card mạng, chạy <code>--verify</code> cho tới khi xong (tự gỡ throttle), rồi chạy Preferred Leader Election. Khi nâng cấp cuốn chiếu KRaft, nâng controller trước, rồi nâng lần lượt từng broker một có <code>controlled.shutdown.enable=true</code>, chỉ sang máy tiếp khi <code>URP == 0</code>, và ngâm theo dõi trước khi chạy <code>kafka-features.sh upgrade</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không nâng <code>metadata.version</code> ngay sau khi broker cuối khởi động xong?" &rarr; Vì nâng <code>metadata.version</code> ghi định dạng metadata mới mà bản chạy cũ không đọc được, đóng cửa quay lui nếu phát sinh lỗi.<br>
    <em>Lỗi hay gặp:</em> Tưởng thêm broker mới vào là Kafka tự chia tải cũ sang, hoặc quên bước gỡ replication throttle.</li>
  <li><strong>Senior (3+ năm) — "Hoá đơn Managed Kafka của công ty tăng gấp 3 lần trong 2 tháng dù lượng sự kiện chỉ tăng 30%. Bạn kiểm toán hoá đơn thế nào và lập phương án chuyển nhà cung cấp không mất dữ liệu ra sao?"</strong><br>
    <em>Câu trả lời mẫu:</em> Soi 4 nguồn tiền ngầm: (1) lưu lượng đi vòng qua NAT Gateway/internet thay vì PrivateLink/VPC peering, (2) băng thông Cross-AZ bị khuếch đại bởi <code>RF=3</code> và nhiều consumer group nhưng thiếu <code>client.rack</code> (KIP-392 Follower Fetching), (3) gửi payload trần <code>compression.type=none</code> thay vì <code>zstd</code>/<code>lz4</code>, và (4) giữ dữ liệu dài ngày trên SSD nóng thay vì Tiered Storage (kèm điểm giao cắt Serverless vs Provisioned). Để chuyển cụm không mất tin: dùng MirrorMaker 2 đồng bộ dữ liệu và dịch offset, dừng producer ở cụm A, xả consumer cụm A về đúng <code>lag == 0</code>, rồi chuyển producer cùng consumer idempotent sang cụm B.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Đã xả cụm A về <code>lag == 0</code> rồi thì vì sao consumer vẫn phải idempotent?" &rarr; Vì checkpoint dịch offset của MirrorMaker 2 chạy bất đồng bộ nên offset tương ứng ở cụm B có thể lùi lại vài bản ghi so với thời điểm tắt cụm A, gây phát lại ngắn hạn.<br>
    <em>Lỗi hay gặp:</em> Chỉ nhìn giá thuê máy chủ theo giờ mà bỏ sót cước mạng Cross-AZ/NAT và rủi ro mất tin khi cắt nóng.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy tự sửa và chạy <code>01-khoi-dau-lab-9.mjs</code> trước khi xem! Dưới đây là cấu hình chuẩn trong <code>chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs</code>, output chạy thật của nó và ba bản mẫu cấu hình production sẵn sàng đưa vào kho mã Mốc dự án 9 của bạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs (4 hàm TODO đã sửa chuẩn)</span>
function buildMonitoringConfig() {
  return {
    alertMode: 'time_lag_and_stall', timeLagSloSec: 5, stallTicksThreshold: 3,
    livenessMode: 'offset_progress', includeHighCardinalityLabel: false,
    replicationFactor: 3, minInsyncReplicas: 2,
    alertOnUrpGtZero: true, diskAlertThresholdPct: 80,
  };
}

function buildSecurityConfig() {
  return {
    clientListenerProtocol: 'SASL_SSL', saslMechanism: 'SCRAM-SHA-512',
    sslEndpointIdentification: 'https', sharedAdminCredential: false,
    allowEveryoneIfNoAclFound: false, wildcardTopicAcl: false,
    grantNotifyGroupAcl: true, autoCreateTopicsEnable: false, enableAclAuditLog: true,
  };
}

function buildScalingUpgradeConfig() {
  return {
    runReassignmentAfterAddBrokers: true, throttleMbPerSec: 30,
    removeThrottleAfterVerify: true, runPreferredLeaderElection: true,
    rackAwareEnabled: true, drainBeforeDecommission: true,
    maxSimultaneousBrokerRestarts: 1, waitForZeroUrpBeforeNextBroker: true,
    controlledShutdownEnable: true, soakBeforeMetadataUpgrade: true,
  };
}

function buildManagedMigrationConfig() {
  return {
    deploymentModelFor15MbStable: 'managed_provisioned', networkPath: 'private_link_vpc',
    compressionType: 'zstd', clientRackEnabled: true, tieredStorageEnabled: true,
    useMirrorMaker2: true, drainSourceLagBeforeCutover: true,
    idempotentConsumerEnabled: true, enforceBudgetGuardrails: true,
  };
}</code></pre>

<p>Output chạy thật của <code>node chay/kafka-9-5-lab/02-loi-giai-lab-9.mjs</code> (đo trên máy soạn: <code>macOS arm64, Node v26.8.1</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 9 (LỜI GIẢI THAM KHẢO — Ticket LF-901) ===
[PASS] 1. Giám sát: Time Lag, Consumer kẹt, Cardinality &amp; URP (9.1) -&gt; báoGiảStatic=0 | bỏSótKẹt=0 | zombieKhôngRestart=0 | seriesNổ=0 | từChốiKhiBảoTrì=0 | mùURP=0 | báoĐĩaTrễ=0
[PASS] 2. Bảo mật: SASL_SSL, SCRAM-SHA-512, Hostname &amp; ACL (9.2) -&gt; lộTrênDây=0 | xácThựcYếu=0 | hởMITM=0 | chungAdmin=0 | lọtQuyền=0 | lỗiGroupAcl=0 | đẻTopicRác=0 | mùAudit=0
[PASS] 3. Mở rộng, Reassign có Throttle, Rack &amp; Rolling Upgrade (9.3) -&gt; brokerMớiNgồiChơi=0 | nghẽnProd=0 | sótThrottle=0 | lệchLeader=0 | rớtAzMấtGhi=0 | tháoThô=0 | mấtGhiUpgrade=0 | khựngClient=0 | khoáRollbackSớm=0
[PASS] 4. Managed Kafka, Tối ưu TCO &amp; Chuyển cụm không gián đoạn (9.4) -&gt; saiMôHình=0 | chiPhíGiảĐịnhUsd=950 | vượtNgânSách=0 | mấtTinCutover=0 | trùngGhiCutover=0 | thiếuChốtChiPhí=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 9 = 10.0)</div>

<p><strong>Bản mẫu Production 1 — Luật cảnh báo Prometheus (<code>ops/prometheus-kafka-alerts.yml</code>)</strong> <em>(đoạn này không chạy trong bài — cần Prometheus + Kafka Exporter / JMX Exporter thật; hành vi cào <code>/metrics</code> và kích hoạt cảnh báo tương đương đã chạy thật ở <code>03-moc-9-van-hanh-that.ts</code> phía trên; cần đối chiếu tiền tố tên chỉ số cho khớp bản exporter đội bạn dùng)</em>:</p>
<pre><code class="language-yaml">groups:
  - name: labflow-kafka-production
    rules:
      - alert: KafkaUnderReplicatedPartitions
        expr: sum(kafka_server_replicamanager_underreplicatedpartitions) &gt; 0
        for: 2m
        labels: { severity: warning }
        annotations:
          summary: "Kafka URP &gt; 0 — bản sao đang tụt lại"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-urp"

      - alert: KafkaUnderMinIsrPartitions
        expr: sum(kafka_cluster_partition_underminisr) &gt; 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Kafka UnderMinIsr &gt; 0 — yêu cầu ghi acks=all đang bị từ chối"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-urp"

      - alert: KafkaConsumerStalled
        expr: kafka_consumergroup_lag &gt; 0 and changes(kafka_consumergroup_current_offset[5m]) == 0
        for: 3m
        labels: { severity: critical }
        annotations:
          summary: "Phân vùng consumer bị kẹt (offset đứng yên trong khi lag &gt; 0)"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-stalled-consumer"

      - alert: KafkaBrokerDiskHigh
        expr: (1 - (node_filesystem_avail_bytes{mountpoint="/var/lib/kafka"} / node_filesystem_size_bytes{mountpoint="/var/lib/kafka"})) &gt; 0.80
        for: 5m
        labels: { severity: warning }
        annotations:
          summary: "Đĩa broker Kafka đã vượt ngưỡng 80%"
          runbook_url: "https://internal.labflow.local/runbooks/kafka-disk"</code></pre>

<p><strong>Bản mẫu Production 2 — Chuỗi lệnh CLI Kafka 4.x KRaft cho ACL, Reassign có Throttle &amp; Nâng cấp cuốn chiếu (<code>ops/kafka-9-5-ops-playbook.sh</code>)</strong> <em>(đoạn này không chạy trong bài — cần cụm Apache Kafka 4.4.0 KRaft ở máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi ACL, gỡ throttle và nâng cấp tương đương đã chạy ở <code>02-loi-giai-lab-9.mjs</code> và <code>03-moc-9-van-hanh-that.ts</code> phía trên)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Cấp ACL quyền tối thiểu cho notify-service (ĐỦ CẢ TOPIC VÀ GROUP!)</span>
kafka-acls.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --add --allow-principal User:notify-service --operation Read --topic labflow.bookings
kafka-acls.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --add --allow-principal User:notify-service --operation Read --group notify-service

<span class="tok-comment"># 2) Chia lại partition có bóp băng thông (30 MB/s = 31457280 B/s) + bắt buộc --verify để gỡ throttle</span>
kafka-reassign-partitions.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --reassignment-json-file plan.json --execute --throttle 31457280
kafka-reassign-partitions.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --reassignment-json-file plan.json --verify
kafka-leader-election.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --election-type PREFERRED --all-topic-partitions

<span class="tok-comment"># 3) Cổng kiểm nâng cấp cuốn chiếu KRaft: chờ URP == 0 trước broker kế, ngâm theo dõi trước metadata.version</span>
kafka-topics.sh --bootstrap-server kafka-1:9093 --command-config admin.properties --describe --under-replicated-partitions
kafka-metadata-quorum.sh --bootstrap-server kafka-1:9093 --command-config admin.properties describe --status
<span class="tok-comment"># CHỈ chạy sau 24-72 giờ ngâm sạch lỗi (chốt một chiều đóng cửa quay lui):</span>
kafka-features.sh --bootstrap-server kafka-1:9093 --command-config admin.properties upgrade --release-version 4.4</code></pre>

<p><strong>Bản mẫu Production 3 — Cấu hình client di động Node.js + Spring Boot (TLS/SASL + <code>zstd</code> + KIP-392 <code>client.rack</code>)</strong> <em>(đoạn này không chạy trong bài — cần broker Kafka và thư viện client thật; hãy kiểm tra tình trạng bảo trì của <code>kafkajs</code> trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> cho dịch vụ Node.js production mới)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS / factory di động — tránh khoá chặt nhà cung cấp)</span>
import { Kafka, CompressionTypes } from 'kafkajs';
import fs from 'node:fs';

export function createProductionKafka() {
  return new Kafka({
    clientId: process.env.SERVICE_NAME ?? 'labflow-booking-service',
    brokers: (process.env.KAFKA_BROKERS ?? '').split(',').filter(Boolean),
    ssl: {
      rejectUnauthorized: true,
      ca: process.env.KAFKA_CA_PATH ? [fs.readFileSync(process.env.KAFKA_CA_PATH, 'utf8')] : undefined,
    },
    sasl: {
      mechanism: 'scram-sha-512',
      username: process.env.KAFKA_USERNAME ?? '',
      password: process.env.KAFKA_PASSWORD ?? '',
    },
  });
}
export const PROD_COMPRESSION = CompressionTypes.GZIP; <span class="tok-comment">// hoặc zstd/lz4 qua codec hay @confluentinc/kafka-javascript</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application-prod.yml — chạy được trên Tự quản, Confluent Cloud, MSK, Redpanda)</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BROKERS}
    properties:
      security.protocol: SASL_SSL
      sasl.mechanism: SCRAM-SHA-512
      sasl.jaas.config: org.apache.kafka.common.security.scram.ScramLoginModule required username="&#36;{KAFKA_USER}" password="&#36;{KAFKA_PASS}";
      ssl.endpoint.identification.algorithm: https
    producer:
      acks: all
      compression-type: zstd
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
    consumer:
      group-id: notify-service
      enable-auto-commit: false
      properties:
        client.rack: &#36;{CLOUD_AZ} <span class="tok-comment"># KIP-392 Follower Fetching giảm cước mạng Cross-AZ</span></code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 (Phá và bắt trọn cả 3 biến thể Mutation):</strong> Chạy <code>03-moc-9-van-hanh-that.ts</code> với <code>MUTATION=M1_STATIC_LAG_ONLY</code> và <code>MUTATION=M3_NO_SOAK_AND_HOT_CUTOVER</code>, ghi lại đúng kiểm tra nào rớt ở từng lần chạy, rồi tự viết thêm biến thể thứ tư <code>M4_WEAK_MIN_ISR_3</code> đặt <code>min.insync.replicas=3</code> trên cụm <code>RF=3</code>.</li>
  <li><strong>Thử thách 2 (Cổng cảnh báo hạn chứng chỉ OpenSSL thật):</strong> Mở rộng hàm <code>runCheck2MtlsAndScram()</code> trong <code>03-moc-9-van-hanh-that.ts</code> để đọc <code>sock.getPeerCertificate().valid_to</code> và phát cảnh báo sớm khi chứng chỉ broker hoặc client còn dưới 30 ngày là hết hạn.</li>
  <li><strong>Thử thách 3 (Diễn tập cụm KRaft 3 broker trên máy cá nhân):</strong> Từ tệp Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, dựng cụm 3 broker <code>apache/kafka:4.4.0</code> trên máy bạn, tạo topic với <code>replication-factor=3</code> và <code>min.insync.replicas=2</code>, tắt thử 1 container để thấy producer vẫn ghi bình thường trong khi <code>--under-replicated-partitions</code> báo các phân vùng thiếu bản sao, rồi bật lại container xem URP tụt về 0.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Giải cứu Ticket LF-901:</strong> Chạy <code>node chay/kafka-9-5-lab/01-khoi-dau-lab-9.mjs</code> để thấy <code>0/4</code>, sau đó tự sửa từng trạm trong 4 hàm <code>TODO</code> tới khi cả 4 dòng in <code>[PASS]</code> (<code>4/4</code>) mà chưa mở <code>02-loi-giai-lab-9.mjs</code>.</li>
    <li><strong>Chạy bộ kiểm định Mốc 9 thực chiến ở cả 3 chế độ:</strong> Chạy <code>node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>6/6 ĐẠT</code>), rồi <code>MODE=unsafe node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>0/6 ĐẠT</code>) và <code>MODE=safe MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE node chay/kafka-9-5-lab/03-moc-9-van-hanh-that.ts</code> (<code>4/6 ĐẠT</code>), lưu trọn 3 lần chạy vào <code>docs/milestone-9-proof.txt</code>.</li>
    <li><strong>Hoàn thiện gói vận hành Mốc dự án 9 cho đề tài của bạn:</strong> Tạo đủ <code>ops/prometheus-kafka-alerts.yml</code>, <code>ops/kafka-acl-matrix.sh</code> và <code>docs/milestone-9-ops-runbook.md</code> khớp đúng đề tài dự án bạn đăng ký (LabFlow hoặc biến thể tự chọn), kèm bản đề xuất 2 giai đoạn Managed vs Tự vận hành.</li>
    <li><strong>Commit, gắn tag và sẵn sàng làm Quiz 9.6:</strong> Commit gói vận hành + log chứng minh vào Git kèm tag <code>milestone-9</code>, sau đó làm <a href="/courses/kafka/learn?lessonSlug=kafka-9-6-quiz">Kiểm tra Chương 9 (Bài 9.6)</a> trước khi bước sang Chương 10 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-9.mjs</code> in <code>4/4 kiểm tra ĐẠT</code> với mọi bộ đếm lỗi bằng <code>0</code>, <code>03-moc-9-van-hanh-that.ts</code> chứng minh đủ <code>6/6</code> (safe) / <code>0/6</code> (unsafe) / <code>4/6</code> (mutation), và repo dự án của bạn đã có tag <code>milestone-9</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stalled Consumer (Consumer bị kẹt)</span><span class="v">Consumer vẫn còn kết nối TCP tới broker nhưng ngừng tăng committed offset trong khi lag tiếp tục phình lên.</span></div>
  <div class="kv"><span class="k">URP — Under-Replicated Partitions (Partition thiếu bản sao)</span><span class="v">Số partition có tập ISR nhỏ hơn hệ số nhân bản (RF); bắt buộc phải về 0 trước khi khởi động lại broker kế tiếp khi nâng cấp.</span></div>
  <div class="kv"><span class="k">Fail-Closed ACL (Phân quyền đóng mặc định)</span><span class="v">Đặt <code>allow.everyone.if.no.acl.found=false</code> trên <code>StandardAuthorizer</code> để mọi topic/group mới đều bị chặn cho tới khi được cấp quyền tường minh.</span></div>
  <div class="kv"><span class="k">Replication Throttle (Bóp băng thông sao chép)</span><span class="v">Trần băng thông đặt trong lúc reassign để chép nền không làm nghẹt lưu lượng production — và bắt buộc gỡ sạch sau khi xác nhận xong.</span></div>
  <div class="kv"><span class="k">Preferred Leader Election (Bầu Leader ưu tiên)</span><span class="v">Đưa broker đứng đầu danh sách bản sao của mỗi partition trở lại làm leader để cân đều CPU và mạng sau khi mở rộng hoặc khởi động lại.</span></div>
  <div class="kv"><span class="k">Soak Period &amp; metadata.version (Thời gian ngâm &amp; phiên bản siêu dữ liệu)</span><span class="v">Giữ cụm KRaft mới nâng cấp chạy thử 24–72 giờ trước khi bấm <code>kafka-features.sh upgrade</code> để còn đường quay lui nếu gặp lỗi.</span></div>
  <div class="kv"><span class="k">KIP-392 Follower Fetching (Đọc từ bản sao cùng vùng)</span><span class="v">Đặt <code>client.rack</code> để consumer đọc từ bản sao nằm chung Availability Zone, giảm mạnh cước mạng Cross-AZ.</span></div>
  <div class="kv"><span class="k">Tiered Storage (Lưu trữ phân tầng)</span><span class="v">Đẩy các segment log cũ từ SSD đắt đỏ của broker sang kho lưu trữ đối tượng (Object Storage) trong khi vẫn giữ vài ngày gần nhất trên SSD nóng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giám sát Kafka production chuẩn phải cảnh báo theo <strong>Time Lag SLO</strong>, <strong>tiến triển offset bằng 0</strong> (bắt consumer kẹt kiểu Cloudflare 2023), <strong>URP &gt; 0</strong> và <strong>đĩa broker &lt;= 80%</strong> — không bao giờ dựa vào <code>sum(lag)</code> tĩnh hay gắn nhãn high-cardinality.</li>
  <li>Bảo mật Kafka phải chồng đủ lớp: <strong><code>SASL_SSL</code></strong> cùng <strong><code>SCRAM-SHA-512</code>/<code>OAUTHBEARER</code></strong>, giữ kiểm hostname <code>https</code>, tách tài khoản theo dịch vụ/môi trường, và đặt <code>StandardAuthorizer</code> đóng mặc định kèm ACL đủ cả <code>TOPIC</code> lẫn <code>GROUP</code>.</li>
  <li>Thêm broker mới không tự di chuyển dữ liệu cũ: phải chạy <code>kafka-reassign-partitions.sh</code> có <code>--throttle</code> vừa phần dư card mạng, chạy <code>--verify</code> để gỡ throttle, rồi bầu Preferred Leader trên cụm gắn <code>broker.rack</code> rải 3 AZ.</li>
  <li>Nâng cấp cuốn chiếu KRaft không gián đoạn đòi hỏi <code>min.insync.replicas &lt; RF</code>, <code>controlled.shutdown.enable=true</code>, chỉ nâng đúng 1 broker mỗi lượt sau khi <code>URP == 0</code>, và ngâm theo dõi trước khi chốt <code>metadata.version</code>.</li>
  <li>Kiểm soát hoá đơn Managed Kafka nằm ở việc bỏ NAT Gateway (PrivateLink), bật nén <code>zstd</code>/<code>lz4</code>, bật KIP-392 <code>client.rack</code> và Tiered Storage — còn chuyển cụm không mất tin đòi hỏi MirrorMaker 2, xả nguồn về <code>lag == 0</code> và consumer idempotent.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka (Giám sát, Bảo mật, Vận hành &amp; KRaft)</span><span class="lc-sub">Nguồn tra cứu chính thống các chỉ số JMX Kafka 4.x, tham số TLS/SASL/ACL, lệnh reassign và nâng cấp cuốn chiếu KRaft.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Bài viết thực chiến giải thích vì sao liveness kiểu ping broker thất bại và cách dùng tiến triển offset/lag để tự cứu consumer.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn với Apache Kafka (2022)</span><span class="lc-sub">Kinh nghiệm 8 năm vận hành 14 cụm Kafka tách biệt (~330 node) trên nhiều trung tâm dữ liệu để cô lập rủi ro.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Amazon MSK</span><span class="lc-sub">Hướng dẫn chi tiết về dịch vụ Managed Kafka trên AWS, mạng riêng VPC, xác thực IAM và Tiered Storage.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent Kafka</span><span class="lc-sub">Hướng dẫn thực chiến kiến trúc Managed Kafka, siết bảo mật, giám sát và nhân bản đa cụm.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Redpanda</span><span class="lc-sub">Tham khảo nền tảng tương thích API Kafka viết bằng C++, mô hình triển khai BYOC và lưu trữ phân tầng.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "kafka-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 9 về vận hành Apache Kafka 4.x trên production: giám sát consumer lag (Offset vs Time Lag, bẫy consumer kẹt kiểu Cloudflare 2023, URP/Offline, RequestHandlerAvgIdlePercent, băng thông BytesOut và KRaft raft-metrics), bảo mật (TLS 1.3/mTLS, Keystore vs Truststore, zero-copy, SASL SCRAM-SHA-512/OAUTHBEARER và ACL StandardAuthorizer fail-closed + quyền GROUP), mở rộng và nâng cấp (thêm broker, Partition Reassignment có throttle + gỡ throttle, Preferred Leader Election, broker.rack 3 AZ, decommissioning, nâng cấp cuốn chiếu KRaft và chốt một chiều metadata.version), Managed Kafka (Confluent Cloud, Amazon MSK, Redpanda, TCO/NAT/Cross-AZ/KIP-392/Tiered Storage, Shared Responsibility), chuyển cụm MirrorMaker 2 không mất tin và kiểm định Mốc dự án 9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Quiz</span>
<h2>Check whether production Kafka monitoring, security, scaling, upgrades, and managed cloud operations truly clicked</h2>
<p class="lead">Eight real-world production-triage, security-audit, capacity-scaling, and cloud-architecture scenarios following the exact order of Chapter 9 (Lessons 9.1 through 9.5). Answer from memory in 12 minutes without opening your notes &mdash; every missed question pinpoints an operational habit on monitoring, TLS/SASL/ACL hardening, KRaft rolling upgrades, TCO control, or MirrorMaker 2 cutovers to tighten before comparing brokers and drilling interviews in Chapter 10.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> Two Chapter 9 reflexes separate calm production operations from 3 a.m. outages: (1) <em>measure and defend the real failure modes, not vanity proxies</em> &mdash; alerting on per-partition Time Lag + stalled committed offsets (Cloudflare 2023) and <code>URP &gt; 0</code> instead of raw <code>sum(lag)</code>, enforcing <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code>/<code>OAUTHBEARER</code> + fail-closed <code>StandardAuthorizer</code> (granting both <code>TOPIC</code> and <code>GROUP</code> ACLs while keeping <code>ssl.endpoint.identification.algorithm=https</code>); and (2) <em>respect Kafka's stateful physics and real cloud economics</em> &mdash; running throttled Partition Reassignment (and removing the throttle after <code>--verify</code>!), spreading replicas with <code>broker.rack</code> across 3 AZs, rolling-upgrading one broker at a time while waiting for <code>URP == 0</code> before advancing the one-way <code>metadata.version</code> gate, and cutting cloud bills with PrivateLink + compression + KIP-392 Follower Fetching + Tiered Storage rather than letting NAT Gateway and Cross-AZ transfers burn the budget.</p>
</div>

<div class="callout ok">
  <p>↪ Built on foundations from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">12.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">3.4</a> &amp; <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">11.2</a>. This quiz tests only the Kafka 4.x production-operations layer; full on-call incident processes, Kubernetes operators, and Infrastructure as Code will be covered in depth in <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/kubernetes">Kubernetes</a>, and <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can monitor consumer lag, URP, broker saturation, and KRaft health without false alarms or blind spots (9.1):</strong> choosing per-partition Time Lag SLO + stalled-consumer detection (<code>lag &gt; 0</code> with <code>delta(committed_offset) == 0</code>) over static <code>sum(lag)</code>; wiring Kubernetes liveness/self-healing to committed-offset progress instead of bare broker TCP sockets (Cloudflare 24/01/2023); keeping Prometheus labels low-cardinality (never <code>studentId</code>); keeping <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + <code>unclean.leader.election.enable=false</code>; sizing outbound NICs for <code>BytesOut &approx; (RF - 1 + G) &times; BytesIn</code>; alerting on broker disk at 80&ndash;85% (lesson from <code>cuongthai.com</code>'s 18/08/2026 disk incident); and monitoring KRaft <code>raft-metrics</code> instead of removed ZooKeeper metrics.</li>
  <li><strong>I can lock down Kafka 4.x with TLS 1.3/mTLS, SASL, and fail-closed <code>StandardAuthorizer</code> ACLs (9.2):</strong> eliminating <code>PLAINTEXT</code> and <code>SASL_PLAINTEXT</code>; separating <code>Keystore</code> (own identity/private key) from <code>Truststore</code> (trusted CAs); keeping <code>ssl.endpoint.identification.algorithm=https</code> against MITM and <code>ssl.client.auth=required</code> for strict mTLS; understanding why TLS adds modest CPU cost by bypassing kernel zero-copy <code>sendfile()</code>; picking <code>SCRAM-SHA-512</code> (challenge-response anti-replay + dynamic rotation) or <code>OAUTHBEARER</code> over static <code>PLAIN</code>; separating dev/prod credentials (<code>cuongthai.com</code> 10/10/2026 lesson); configuring <code>allow.everyone.if.no.acl.found=false</code> + <code>auto.create.topics.enable=false</code>; knowing <code>DENY</code> always overrides <code>ALLOW</code>; and granting consumers <code>READ</code> on BOTH <code>TOPIC</code> and <code>GROUP</code>.</li>
  <li><strong>I can scale brokers, reassign partitions with throttling, and rebalance leaders safely (9.3):</strong> remembering that adding new brokers (<code>B4..B6</code>) moves <strong>0</strong> existing partitions until you run <code>kafka-reassign-partitions.sh</code>; setting <code>--throttle</code> inside available NIC headroom so replication does not starve production traffic; ALWAYS running <code>--verify</code> to clear <code>leader/follower.replication.throttled.rate</code> afterward so future URP catch-up is not crippled; running Preferred Leader Election (<code>kafka-leader-election.sh --election-type PREFERRED</code>) to eliminate leader skew; and never expanding partition count merely to rebalance broker disk because changing partition count remaps key hashes and breaks key ordering.</li>
  <li><strong>I can configure 3-AZ Rack Awareness, decommission brokers cleanly, and run zero-downtime KRaft Rolling Upgrades (9.3):</strong> setting <code>broker.rack</code> per AZ so losing one AZ leaves <code>0</code> partitions <code>UnderMinIsr</code>; draining ALL replicas (including <code>__consumer_offsets</code> and <code>__transaction_state</code>) before retiring a broker; rolling-upgrading KRaft controllers first and then one broker at a time using graceful shutdown (<code>controlled.shutdown.enable=true</code>, never <code>kill -9</code>), strictly waiting for <code>URP == 0</code> between nodes (with <code>min.insync.replicas &lt; RF</code>); and keeping a soak period before executing <code>kafka-features.sh upgrade</code> because bumping <code>metadata.version</code> closes the clean rollback path.</li>
  <li><strong>I can choose between Self-managed and Managed Kafka (Confluent Cloud, AWS MSK, Redpanda) and control real TCO (9.4):</strong> mapping workload shape (bursty small dev/MVP &rarr; Serverless; steady medium load with small ops team &rarr; Managed Provisioned/BYOC; massive multi-cluster scale with dedicated platform engineers like Cloudflare's 14 clusters / ~330 nodes &rarr; Self-managed); eliminating NAT Gateway and public egress via PrivateLink/VPC Peering; cutting Cross-AZ transfer with producer compression (<code>zstd</code>/<code>lz4</code>) + KIP-392 Follower Fetching (<code>client.rack</code>); offloading long retention with Tiered Storage; and respecting the Shared Responsibility Model (your team still owns keys, schemas, ACLs, consumer lag, and PoC budget guardrails).</li>
  <li><strong>I can execute zero-downtime MirrorMaker 2 migrations and prove production readiness via Milestone 9 mutation checks (9.4&ndash;9.5):</strong> avoiding simultaneous hot cutovers that drop unread backlog; replicating A &rarr; B with MirrorMaker 2, switching producers to B, draining A to <code>lag == 0</code>, and moving idempotent consumers to translated offsets on B (0 lost events, 0 duplicate DB writes); isolating broker/auth settings behind an environment-driven client factory to prevent vendor lock-in; and running Milestone 9's live loopback HTTP <code>/metrics</code> + TLS 1.3 mTLS + SCRAM-SHA-512 suite with failure mutations like <code>M2_FORGET_GROUP_ACL_AND_THROTTLE</code> in CI.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap &mdash; The three Chapter 9 operational shortcuts that look harmless during setup and bite hard in production.</strong> First, teams treat Kafka like a stateless web tier: they alert only on aggregate <code>sum(lag)</code> (missing a single wedged partition), restart two brokers at once during maintenance (breaching <code>min.insync.replicas=2</code> and rejecting writes), or bump <code>metadata.version</code> five minutes after an upgrade (locking out rollback right before a latent bug surfaces). Second, teams forget the "second half" of two Kafka commands: granting <code>TOPIC:READ</code> without <code>GROUP:READ</code> (breaking consumers with <code>GROUP_AUTHORIZATION_FAILED</code>) and running <code>kafka-reassign-partitions.sh --execute --throttle</code> without clearing the throttle via <code>--verify</code> (crippling future broker recovery by 7x). Third, teams assume "Managed Kafka means zero operational responsibility" &mdash; then get hit with massive NAT Gateway / Cross-AZ bills or leave an idle PoC cluster running all month.</p>
</div>

<h3>Chapter 9 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 9.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Monitoring: Lag, Throughput &amp; URP</a></span>
    <span class="lz-d">4-layer Prometheus + Grafana stack, Offset vs Time Lag SLO, stalled-consumer detection &amp; liveness (Cloudflare 2023), low-cardinality labels, <code>URP</code> / <code>UnderMinIsr</code> / <code>RequestHandlerAvgIdlePercent</code>, <code>BytesOut</code> amplification, and KRaft <code>raft-metrics</code> (Q1&ndash;Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 9.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Security: TLS, SASL &amp; ACLs</a></span>
    <span class="lz-d"><code>SASL_SSL</code> vs <code>PLAINTEXT</code>, Keystore vs Truststore, <code>ssl.endpoint.identification.algorithm=https</code>, mTLS <code>required</code>, zero-copy tradeoff, <code>SCRAM-SHA-512</code> anti-replay &amp; <code>OAUTHBEARER</code>, and fail-closed <code>StandardAuthorizer</code> (<code>DENY</code> &gt; <code>ALLOW</code>, <code>TOPIC</code> + <code>GROUP</code>) (Q3&ndash;Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 9.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Scaling, Reassignment &amp; Upgrades</a></span>
    <span class="lz-d">New brokers start at 0 replicas, throttled <code>kafka-reassign-partitions.sh</code> + clearing throttle on <code>--verify</code>, Preferred Leader Election, 3-AZ <code>broker.rack</code>, full drain before decommission, one-by-one KRaft Rolling Upgrade waiting for <code>URP == 0</code>, and soak period before <code>metadata.version</code> (Q5&ndash;Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 9.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Managed Kafka: Confluent, MSK &amp; Redpanda</a></span>
    <span class="lz-d">Shared Responsibility Model, Self-managed vs Provisioned/BYOC vs Serverless TCO, eliminating NAT &amp; Cross-AZ with PrivateLink + compression + KIP-392 <code>client.rack</code> + Tiered Storage, portable client factory, and MirrorMaker 2 cutover (Q7&ndash;Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 9.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9 &amp; Milestone 9</a></span>
    <span class="lz-d">Four-station production-ops audit (Ticket LF-901) + live loopback HTTP <code>/metrics</code>, TLS 1.3 mTLS &amp; SCRAM-SHA-512 Milestone 9 verification with <code>M2_FORGET_GROUP_ACL_AND_THROTTLE</code> mutation checks before comparing brokers in <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a> (Q8).</span>
  </div>
</div>

<h3>What to do with your score</h3>
<table>
  <thead>
    <tr>
      <th>Score</th>
      <th>What it means</th>
      <th>Next step</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>7&ndash;8 / 8</strong></td>
      <td>You can operate Apache Kafka 4.x in production with confidence: build noise-free Prometheus/Grafana alerts, lock down TLS/SASL/ACLs without breaking consumers, scale and upgrade KRaft clusters with zero downtime, and evaluate Managed Kafka costs and migrations rigorously.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1 &mdash; Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Your core operations mental model is strong, but one or two sharp production traps (stalled consumer detection, <code>min.insync.replicas == RF</code>, <code>GROUP</code> ACLs, stale reassignment throttles, early <code>metadata.version</code> upgrades, or NAT/Cross-AZ TCO) need reinforcing.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 9 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Core production-operations reflexes have not settled yet &mdash; Chapter 10 (classic production incidents and interview drills) and Chapter 11 (running and breaking the multi-service capstone) rely directly on them.</td>
      <td>Re-run the 4-station starter and live Milestone 9 suite in <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9</a> and review Lessons 9.1&ndash;9.4 before starting Chapter 10.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation &mdash; Operations, Security &amp; Monitoring</span><span class="lc-sub">Authoritative reference for JMX/KRaft metrics, TLS/SASL/StandardAuthorizer ACLs, partition reassignment throttling, rolling upgrades, and metadata.version in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Real production story explaining why TCP-only liveness probes miss wedged Kafka consumers and how committed-offset progress monitoring fixes them.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) &mdash; Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">How Cloudflare operates 14 separate Kafka clusters (~330 nodes) across data centers since 2014 &mdash; illustrating cluster isolation and self-managed scale economics.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation &mdash; Apache Kafka &amp; Managed Cloud</span><span class="lc-sub">Reference for Confluent Cloud cluster tiers, Schema Registry, Tiered Storage, PrivateLink connectivity, and MirrorMaker / Cluster Linking migration patterns.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Amazon MSK Developer Guide</span><span class="lc-sub">Official guide to MSK Provisioned vs Serverless, IAM authentication, VPC/PrivateLink networking, Tiered Storage, and Cross-AZ cost optimization on AWS.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🐼</span>
  <span class="lc-body"><span class="lc-title">Redpanda Official Documentation</span><span class="lc-sub">Architecture reference for the C++ Kafka-API-compatible streaming platform without JVM/ZooKeeper, including BYOC deployments and Tiered Storage.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Kiểm tra</span>
<h2>Kiểm tra xem giám sát, bảo mật, mở rộng, nâng cấp và Kafka dịch vụ trên production đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống xử lý sự cố production (môi trường thật), kiểm toán bảo mật, mở rộng cụm và tính toán hạ tầng đám mây bám sát đúng thứ tự các bài Chương 9 (Bài 9.1 đến Bài 9.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú &mdash; mỗi câu làm sai sẽ chỉ đúng một phản xạ vận hành về giám sát, TLS/SASL/ACL, nâng cấp cuốn chiếu KRaft, kiểm soát chi phí TCO hay chuyển cụm MirrorMaker 2 cần gia cố trước khi sang Chương 10 so sánh các broker và luyện phỏng vấn.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ Chương 9 phân biệt vận hành production êm ả với những đêm trực 3 giờ sáng: (1) <em>đo và phòng thủ đúng điểm gãy thật, không nhìn chỉ số làm đẹp</em> &mdash; cảnh báo theo Time Lag từng partition + phát hiện consumer kẹt không tiến committed offset (Cloudflare 2023) và <code>URP &gt; 0</code> thay cho <code>sum(lag)</code> thô, siết <code>SASL_SSL</code> + <code>SCRAM-SHA-512</code>/<code>OAUTHBEARER</code> + <code>StandardAuthorizer</code> mặc định từ chối (cấp đủ cả ACL <code>TOPIC</code> lẫn <code>GROUP</code>, giữ <code>ssl.endpoint.identification.algorithm=https</code>); và (2) <em>tôn trọng vật lý có trạng thái của Kafka cùng hoá đơn cloud thật</em> &mdash; chạy Partition Reassignment có bóp băng thông (và nhớ gỡ throttle sau <code>--verify</code>!), rải bản sao bằng <code>broker.rack</code> qua 3 AZ, nâng cấp cuốn chiếu từng broker chờ <code>URP == 0</code> trước khi bấm chốt một chiều <code>metadata.version</code>, và cắt hoá đơn cloud bằng PrivateLink + nén + KIP-392 Follower Fetching + Tiered Storage thay vì để NAT Gateway và băng thông Cross-AZ đốt tiền.</p>
</div>

<div class="callout ok">
  <p>↪ Dựa trên nền tảng đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-1-tls-la-gi">Networking 6.1</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Redis 10.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">12.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>, và <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-2-cloud-vs-vps">Cloud AWS 0.2</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">3.4</a> &amp; <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">11.2</a>. Bài kiểm tra này chỉ xoáy vào phần vận hành riêng của Apache Kafka 4.x; quy trình trực ca sự cố bài bản, Kubernetes Operator và Hạ tầng dạng mã sẽ học kỹ ở <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/kubernetes">Kubernetes</a> và <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi giám sát được consumer lag, URP, độ bão hoà broker và sức khoẻ KRaft mà không báo giả hay mù điểm chết (9.1):</strong> ưu tiên Time Lag từng partition theo SLO + phát hiện consumer kẹt (<code>lag &gt; 0</code> nhưng <code>delta(committed_offset) == 0</code>) thay cho <code>sum(lag)</code> tĩnh; gắn kiểm tra sống (liveness probe) Kubernetes vào tiến triển committed offset thay vì chỉ kiểm kết nối TCP tới broker (Cloudflare 24/01/2023); giữ nhãn Prometheus ít biến thể (tuyệt đối không gắn <code>studentId</code>); giữ <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + <code>unclean.leader.election.enable=false</code>; tính băng thông chiều ra theo <code>BytesOut &approx; (RF - 1 + G) &times; BytesIn</code>; đặt cảnh báo đĩa broker ở 80&ndash;85% (bài học hết đĩa 18/08/2026 của <code>cuongthai.com</code>); và theo dõi KRaft <code>raft-metrics</code> thay cho bộ chỉ số ZooKeeper đã bị bỏ.</li>
  <li><strong>Tôi khoá chặt Kafka 4.x bằng TLS 1.3/mTLS, SASL và ACL <code>StandardAuthorizer</code> mặc định từ chối (9.2):</strong> loại bỏ <code>PLAINTEXT</code> và <code>SASL_PLAINTEXT</code>; phân biệt rạch ròi <code>Keystore</code> (danh tính/khoá riêng của mình) với <code>Truststore</code> (CA mà mình tin cậy); luôn giữ <code>ssl.endpoint.identification.algorithm=https</code> chống MITM và <code>ssl.client.auth=required</code> khi ép mTLS; hiểu vì sao bật TLS tăng nhẹ CPU do mất đường tắt zero-copy <code>sendfile()</code> của nhân hệ điều hành; chọn <code>SCRAM-SHA-512</code> (hỏi&ndash;đáp chống Replay Attack + xoay mật khẩu động không restart) hoặc <code>OAUTHBEARER</code> thay cho <code>PLAIN</code> tĩnh; tách riêng tài khoản dev/prod (bài học 10/10/2026 của <code>cuongthai.com</code>); đặt <code>allow.everyone.if.no.acl.found=false</code> + <code>auto.create.topics.enable=false</code>; nhớ <code>DENY</code> luôn đè <code>ALLOW</code>; và cấp đủ quyền <code>READ</code> trên CẢ <code>TOPIC</code> lẫn <code>GROUP</code> cho consumer.</li>
  <li><strong>Tôi mở rộng broker, chia lại partition có bóp băng thông và cân bằng leader an toàn (9.3):</strong> nhớ thêm broker mới (<code>B4..B6</code>) tự nó chuyển <strong>0</strong> partition cũ cho tới khi chạy <code>kafka-reassign-partitions.sh</code>; đặt <code>--throttle</code> nằm gọn trong phần dư card mạng để luồng sao chép không đè chết tải production; LUÔN chạy <code>--verify</code> sau khi xong để gỡ sạch <code>leader/follower.replication.throttled.rate</code> tránh làm tê liệt tốc độ đuổi kịp URP về sau; chạy bầu Preferred Leader (<code>kafka-leader-election.sh --election-type PREFERRED</code>) để hết lệch leader; và không bao giờ tăng số partition chỉ để chia bớt đĩa giữa các broker vì đổi số partition làm đổi hàm băm khoá và phá thứ tự theo key.</li>
  <li><strong>Tôi cấu hình được Rack Awareness 3 AZ, tháo broker sạch và nâng cấp cuốn chiếu KRaft không gián đoạn (9.3):</strong> gắn <code>broker.rack</code> theo từng vùng khả dụng (AZ) để rớt 1 AZ vẫn còn <code>0</code> partition bị <code>UnderMinIsr</code>; rút cạn TOÀN BỘ bản sao (kể cả <code>__consumer_offsets</code> và <code>__transaction_state</code>) trước khi tắt máy tháo broker; nâng cấp cuốn chiếu KRaft theo thứ tự controller trước rồi tới từng broker một với tắt êm (<code>controlled.shutdown.enable=true</code>, tuyệt đối không <code>kill -9</code>), bắt buộc chờ <code>URP == 0</code> giữa mỗi máy (cùng điều kiện <code>min.insync.replicas &lt; RF</code>); và giữ một khoảng thời gian ngâm (soak period) trước khi chạy <code>kafka-features.sh upgrade</code> vì nâng <code>metadata.version</code> sẽ đóng cửa quay lui sạch.</li>
  <li><strong>Tôi chọn tỉnh táo giữa Tự vận hành và Kafka dịch vụ (Confluent Cloud, AWS MSK, Redpanda) và kiểm soát hoá đơn TCO thật (9.4):</strong> khớp đúng dáng tải (tải nhỏ/nhấp nhô/MVP &rarr; Serverless; tải đều tầm trung với đội backend nhỏ &rarr; Managed Provisioned/BYOC; quy mô cực lớn nhiều cụm có đội nền tảng riêng như 14 cụm / ~330 node của Cloudflare &rarr; Tự vận hành); triệt tiêu NAT Gateway và băng thông Internet bằng PrivateLink/VPC Peering; giảm mạnh Cross-AZ nhờ nén phía producer (<code>zstd</code>/<code>lz4</code>) + KIP-392 Follower Fetching (<code>client.rack</code>); đẩy dữ liệu lưu dài ngày xuống Tiered Storage; và nắm vững Mô hình Trách nhiệm Chung (đội bạn vẫn tự lo thiết kế key, schema, ACL, consumer lag và chốt ngân sách tắt cụm PoC).</li>
  <li><strong>Tôi chuyển cụm không gián đoạn bằng MirrorMaker 2 và kiểm chứng năng lực production qua đột biến Mốc dự án 9 (9.4&ndash;9.5):</strong> tránh cắt nóng đồng thời làm mất tin tồn đọng; sao chép A &rarr; B kèm dịch offset bằng MirrorMaker 2, chuyển producer sang B, xả sạch consumer trên A tới <code>lag == 0</code> rồi mới chuyển consumer idempotent sang B (mất 0 sự kiện, ghi trùng sai 0 lần); cô lập URL broker và cấu hình xác thực sau một factory đọc biến môi trường để tránh khoá chặt nhà cung cấp; và giữ bộ kiểm định Mốc 9 chạy thật HTTP <code>/metrics</code> + TLS 1.3 mTLS + SCRAM-SHA-512 kèm kiểm thử đột biến <code>M2_FORGET_GROUP_ACL_AND_THROTTLE</code> trong CI.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy &mdash; Ba lối tắt vận hành Chương 9 nhìn vô hại lúc dựng nhưng đánh gục hệ thống trên production.</strong> Thứ nhất, nhiều đội đối xử với Kafka như cụm web không trạng thái: chỉ đặt cảnh báo theo tổng <code>sum(lag)</code> (bỏ lọt một partition kẹt chết), khởi động lại hai broker cùng lúc khi bảo trì (vi phạm <code>min.insync.replicas=2</code> khiến mọi lệnh ghi bị từ chối), hoặc bấm nâng <code>metadata.version</code> ngay sau 5 phút nâng cấp (tự khoá cửa quay lui ngay trước khi lỗi ẩn lộ ra). Thứ hai, nhiều người quên mất "nửa sau" của hai lệnh Kafka kinh điển: cấp <code>TOPIC:READ</code> mà quên <code>GROUP:READ</code> (khiến consumer gãy ngay bằng <code>GROUP_AUTHORIZATION_FAILED</code>) và chạy <code>kafka-reassign-partitions.sh --execute --throttle</code> mà quên chạy <code>--verify</code> gỡ giới hạn (khiến lần hồi phục URP sau này chậm gấp 7 lần). Thứ ba, nhiều đội tưởng "thuê Managed Kafka là xong hết việc vận hành" &mdash; rồi ngã ngửa trước hoá đơn NAT Gateway / Cross-AZ hoặc quên tắt cụm PoC chạy không tải cả tháng.</p>
</div>

<h3>Ôn nhanh mạch Chương 9</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 9.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Giám sát: Lag, Thông lượng &amp; URP</a></span>
    <span class="lz-d">Chồng 4 tầng Prometheus + Grafana, Time Lag SLO vs Offset Lag, phát hiện consumer kẹt &amp; liveness (Cloudflare 2023), nhãn ít biến thể, <code>URP</code> / <code>UnderMinIsr</code> / <code>RequestHandlerAvgIdlePercent</code>, khuếch đại <code>BytesOut</code> và KRaft <code>raft-metrics</code> (Câu 1&ndash;2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 9.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bảo mật: TLS, SASL và ACL</a></span>
    <span class="lz-d"><code>SASL_SSL</code> vs <code>PLAINTEXT</code>, Keystore vs Truststore, <code>ssl.endpoint.identification.algorithm=https</code>, mTLS <code>required</code>, cái giá zero-copy, <code>SCRAM-SHA-512</code> chống replay &amp; <code>OAUTHBEARER</code>, và <code>StandardAuthorizer</code> mặc định từ chối (<code>DENY</code> &gt; <code>ALLOW</code>, <code>TOPIC</code> + <code>GROUP</code>) (Câu 3&ndash;4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 9.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Mở rộng, Chia lại Partition &amp; Nâng cấp</a></span>
    <span class="lz-d">Broker mới khởi đầu 0 bản sao, <code>kafka-reassign-partitions.sh</code> có throttle + gỡ throttle ở <code>--verify</code>, Preferred Leader Election, <code>broker.rack</code> 3 AZ, drain sạch trước khi tháo, nâng cấp cuốn chiếu KRaft chờ <code>URP == 0</code> từng máy và ngâm trước <code>metadata.version</code> (Câu 5&ndash;6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 9.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Kafka dịch vụ: Confluent, MSK &amp; Redpanda</a></span>
    <span class="lz-d">Mô hình Trách nhiệm Chung, TCO Tự vận hành vs Provisioned/BYOC vs Serverless, cắt NAT &amp; Cross-AZ bằng PrivateLink + nén + KIP-392 <code>client.rack</code> + Tiered Storage, client factory di động và chuyển cụm MirrorMaker 2 (Câu 7&ndash;8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 9.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9 &amp; Mốc dự án 9</a></span>
    <span class="lz-d">Kiểm toán vận hành production 4 trạm (Ticket LF-901) + bộ kiểm định Mốc 9 chạy thật HTTP <code>/metrics</code>, TLS 1.3 mTLS &amp; SCRAM-SHA-512 kèm đột biến <code>M2_FORGET_GROUP_ACL_AND_THROTTLE</code> trước khi so sánh broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a> (Câu 8).</span>
  </div>
</div>

<h3>Đọc điểm xong làm gì tiếp</h3>
<table>
  <thead>
    <tr>
      <th>Điểm số</th>
      <th>Ý nghĩa</th>
      <th>Bước tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>7&ndash;8 / 8</strong></td>
      <td>Bạn đã đủ vững để vận hành Apache Kafka 4.x trên production: dựng cảnh báo Prometheus/Grafana ít nhiễu, khoá chặt TLS/SASL/ACL mà không làm gãy consumer, mở rộng và nâng cấp cuốn chiếu KRaft không gián đoạn, cùng đánh giá chi phí Managed Kafka và chuyển cụm có cơ sở.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1 &mdash; Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Tư duy vận hành cốt lõi đã chắc, nhưng còn một hai bẫy sắc trên production (phát hiện consumer kẹt, <code>min.insync.replicas == RF</code>, quyền <code>GROUP</code> ACL, quên gỡ throttle, bấm <code>metadata.version</code> quá sớm hay hoá đơn NAT/Cross-AZ) cần chốt chặt lại.</td>
      <td>Đọc kỹ phần giải thích của từng câu làm sai, mở lại đúng bài Chương 9 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Các phản xạ vận hành production cốt lõi chưa liền mạch &mdash; Chương 10 (sự cố production kinh điển &amp; phỏng vấn) và Chương 11 (chạy, giám sát và cố tình làm hỏng dự án cuối khoá) dựa trực tiếp vào chúng.</td>
      <td>Chạy lại mã khởi đầu 4 trạm và bộ kiểm định Mốc 9 chạy thật ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Lab 9</a>, ôn kỹ Bài 9.1&ndash;9.4 trước khi sang Chương 10.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka &mdash; Vận hành, Bảo mật &amp; Giám sát</span><span class="lc-sub">Nguồn chuẩn về chỉ số JMX/KRaft, TLS/SASL/StandardAuthorizer ACL, bóp băng thông chia lại partition, nâng cấp cuốn chiếu và metadata.version ở Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Tự động khởi động lại thông minh cho Kafka consumer kẹt</span><span class="lc-sub">Câu chuyện production thật giải thích vì sao liveness probe chỉ kiểm TCP bỏ sót consumer kẹt và cách giám sát tiến triển committed offset xử lý dứt điểm.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) &mdash; Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn</span><span class="lc-sub">Cách Cloudflare tự vận hành 14 cụm Kafka riêng (~330 node) qua nhiều trung tâm dữ liệu từ 2014 &mdash; minh hoạ tách cụm và kinh tế quy mô tự vận hành.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Confluent &mdash; Apache Kafka &amp; Managed Cloud</span><span class="lc-sub">Tham khảo các gói Confluent Cloud, Schema Registry, Tiered Storage, kết nối PrivateLink và mô hình chuyển cụm bằng MirrorMaker / Cluster Linking.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Amazon MSK Developer Guide</span><span class="lc-sub">Hướng dẫn về MSK Provisioned vs Serverless, xác thực IAM, mạng VPC/PrivateLink, Tiered Storage và tối ưu chi phí Cross-AZ trên AWS.</span></span>
</a>
<a class="link-card" href="https://docs.redpanda.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🐼</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redpanda</span><span class="lc-sub">Tài liệu kiến trúc nền tảng streaming C++ tương thích API Kafka không cần JVM/ZooKeeper, bao gồm triển khai BYOC và Tiered Storage.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow monitors notify-group on labflow.bookings.events (4 partitions, 5-second Time Lag SLO) with Prometheus and Grafana. Four operational problems appear in staging: (1) a static sum(lag) > 120 alert pages on-call twice during a harmless traffic burst (45 msgs/partition, ~2.3s Time Lag), yet misses partition P3 getting completely stuck for 4 ticks (delta committedOffset = 0) while total sum(lag) is only 72; (2) the Kubernetes liveness probe only checks whether the consumer holds an open TCP connection to the broker, so the wedged P3 pod stays 'Healthy' indefinitely; (3) a developer adds studentId as a Prometheus metric label on lag, blowing up to 50,000+ time series; (4) the broker disk alert fires only at 98% usage. Which monitoring fix solves ALL four problems?|||LabFlow giám sát nhóm notify-group đọc labflow.bookings.events (4 partition, SLO Time Lag 5 giây) bằng Prometheus và Grafana. Bốn sự cố lộ ra trên staging: (1) luật tĩnh sum(lag) > 120 đánh thức trực ca 2 lần trong đợt tải tăng vô hại (45 tin/partition, Time Lag ~2,3 giây), nhưng lại bỏ sót partition P3 kẹt cứng suốt 4 nhịp (delta committedOffset = 0) khi tổng sum(lag) mới là 72; (2) liveness probe Kubernetes chỉ kiểm xem consumer còn giữ kết nối TCP tới broker hay không nên pod kẹt P3 vẫn báo 'Khoẻ' mãi; (3) một lập trình viên gắn thêm nhãn studentId vào chỉ số lag của Prometheus làm bùng nổ trên 50.000 chuỗi thời gian; (4) cảnh báo đĩa broker đặt tận ngưỡng 98%. Cách sửa giám sát nào giải quyết ĐỦ cả bốn vấn đề?",
            "options": [
              "(1) Replace sum(lag) with avg(lag) > 50 across all 4 partitions to cut noise; (2) keep the TCP liveness probe and lower session.timeout.ms to 5s; (3) swap studentId for bookingId on Prometheus labels; (4) lower the broker disk alert to 95%|||(1) Thay sum(lag) bằng avg(lag) > 50 trên cả 4 partition để bớt nhiễu; (2) giữ liveness probe TCP và giảm session.timeout.ms xuống 5 giây; (3) đổi nhãn studentId sang bookingId trong Prometheus; (4) hạ ngưỡng cảnh báo đĩa broker xuống 95%",
              "(1) Lower the static sum(lag) threshold from 120 to 40 so stuck P3 triggers immediately; (2) keep the TCP liveness probe and increase auto.commit.interval.ms to 30s; (3) keep studentId in Prometheus but raise scrape_interval to 5 minutes; (4) rely on Kafka log.retention.hours=168 instead of a disk-usage alert|||(1) Hạ ngưỡng tĩnh sum(lag) từ 120 xuống 40 để bắt P3 kẹt sớm hơn; (2) giữ liveness probe TCP và tăng auto.commit.interval.ms lên 30 giây; (3) giữ nhãn studentId trong Prometheus nhưng giãn scrape_interval lên 5 phút; (4) dựa vào log.retention.hours=168 của Kafka thay vì cảnh báo dung lượng đĩa",
              "(1) Alert on per-partition Time Lag vs SLO AND stalled-partition detection (lag > 0 with delta(committed_offset) == 0 over N ticks); (2) base Kubernetes liveness/auto-restart on committed-offset progress (Cloudflare 2023 pattern); (3) cap Prometheus labels to low-cardinality (cluster, topic, partition, group); (4) alert on broker disk at 80-85%|||(1) Cảnh báo theo Time Lag từng partition đối chiếu SLO VÀ phát hiện kẹt (lag > 0 cùng delta(committed_offset) == 0 qua N nhịp); (2) gắn liveness/tự khởi động lại Kubernetes theo tiến triển committed offset (bài học Cloudflare 2023); (3) giữ nhãn Prometheus ít biến thể (cluster, topic, partition, group); (4) cảnh báo đĩa broker ở mức 80-85%",
              "(1) Alert on per-partition Offset Lag > 120 without tracking committed-offset deltas; (2) check only broker network connectivity in liveness because deadlocked consumers drop TCP automatically; (3) drop the partition label and keep studentId for easier debugging; (4) set broker disk alert at 98% since Kafka auto-deletes active segments immediately|||(1) Cảnh báo theo Offset Lag từng partition > 120 mà không cần theo dõi biến thiên committed offset; (2) chỉ cần kiểm kết nối mạng tới broker trong liveness vì consumer treo tự ngắt TCP; (3) bỏ nhãn partition và giữ studentId để dễ gỡ lỗi; (4) giữ ngưỡng đĩa broker 98% vì Kafka tự xoá ngay segment đang ghi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Aggregate sum(lag) or avg(lag) hides a single stalled partition behind 3 healthy ones (sum=72, avg=18 looks calm while P3 is dead — so A is wrong), while lowering a static offset threshold to 40 turns every harmless burst into false pages (so B is wrong). Alerting on per-partition Time Lag against your SLO PLUS stalled-partition detection (lag > 0 AND delta(committed_offset) == 0 for N ticks) catches P3 immediately with zero false burst alarms. (2) As Cloudflare documented on 24/01/2023, a consumer can be deadlocked in business logic while its background heartbeat/TCP socket still looks healthy to Kafka and Kubernetes (so D is wrong); wire liveness/auto-restart to verify committed-offset progress when lag > 0. (3) Prometheus time-series cardinality multiplies every label value — unbounded IDs like studentId or bookingId blow up Prometheus RAM regardless of scrape_interval (so A, B, and D are wrong); keep labels strictly bounded to (cluster, topic, partition, group). (4) Alerting at 95-98% leaves no runway before 'no space left on device' crashes the broker (just like cuongthai.com's 18/08/2026 VPS disk incident, and Kafka never deletes the active open segment); alert at 80-85% so on-call has time to react.|||C đúng: (1) Tổng sum(lag) hay trung bình avg(lag) giấu nhẹm một partition kẹt chết sau lưng 3 partition khoẻ (sum=72, avg=18 trông rất êm trong khi P3 đã chết cứng — nên A sai), còn hạ ngưỡng tĩnh xuống 40 sẽ biến mọi đợt tải nhấp nhô vô hại thành bão báo giả (nên B sai). Cảnh báo theo Time Lag từng partition đối chiếu SLO KÈM phát hiện partition kẹt (lag > 0 VÀ delta(committed_offset) == 0 qua N nhịp) bắt sống P3 ngay mà không báo giả khi tải tăng. (2) Đúng như bài học Cloudflare công bố ngày 24/01/2023, một consumer có thể kẹt cứng trong logic xử lý trong khi kết nối TCP/heartbeat vẫn báo khoẻ với broker và Kubernetes (nên D sai); phải gắn cơ chế liveness/tự khởi động lại theo tiến triển committed offset khi đang có lag. (3) Số chuỗi thời gian của Prometheus nhân theo tổ hợp giá trị nhãn — gắn ID vô hạn như studentId hay bookingId làm tràn RAM Prometheus bất kể giãn scrape_interval (nên A, B, D đều sai); chỉ giữ nhãn hữu hạn (cluster, topic, partition, group). (4) Đợi đĩa broker tới 95-98% mới báo thì không còn đường lui trước lỗi 'no space left on device' (giống sự cố đầy đĩa 18/08/2026 của cuongthai.com, và Kafka không bao giờ tự xoá segment đang mở ghi); cần cảnh báo từ ngưỡng 80-85%."
          },
          {
            "question": "LabFlow runs a 3-broker Apache Kafka 4.x KRaft cluster (RF=3, acks=all) serving 3 independent consumer groups (G=3). During a disk-saturation incident on broker B3 (disk=92%, RequestHandlerAvgIdlePercent=0.12): (1) UnderReplicatedPartitions jumps to 6/6, while a topic with min.insync.replicas=2 still accepts all 120 writes (UnderMinIsr=0/6) whereas a topic with min.insync.replicas=3 immediately rejects all 120 writes; (2) when a second broker later drops while B3 is still catching up, UnderMinIsr hits 6/6 and a teammate suggests enabling unclean.leader.election.enable=true to keep writes succeeding; (3) network engineers are surprised that total broker BytesOut is ~5x BytesIn; (4) the old Grafana dashboard still queries ZooKeeper JMX metrics and shows 'No Data'. Which operational diagnosis and fix is completely accurate?|||LabFlow chạy cụm Apache Kafka 4.x KRaft 3 broker (RF=3, acks=all) phục vụ 3 consumer group độc lập (G=3). Trong một sự cố bão hoà đĩa trên broker B3 (đĩa=92%, RequestHandlerAvgIdlePercent=0.12): (1) UnderReplicatedPartitions nhảy lên 6/6, topic đặt min.insync.replicas=2 vẫn ghi thành công đủ 120 lượt (UnderMinIsr=0/6) trong khi topic đặt min.insync.replicas=3 lập tức từ chối sạch 120 lượt; (2) khi một broker thứ hai rớt tiếp lúc B3 chưa đuổi kịp ISR, UnderMinIsr lên 6/6 và một đồng đội đề xuất bật unclean.leader.election.enable=true để ghi tiếp không lỗi; (3) đội mạng bất ngờ khi tổng BytesOut của cụm lớn gấp ~5 lần BytesIn; (4) bảng Grafana cũ vẫn hỏi chỉ số JMX của ZooKeeper và báo 'No Data'. Chẩn đoán và cách xử lý nào chính xác hoàn toàn?",
            "options": [
              "(1) Keep RF=3 + min.insync.replicas=2 + acks=all + unclean.leader.election.enable=false (tolerate 1 broker down without silent data loss); (2) triage URP>0 by inspecting B3 disk/RequestHandlerAvgIdlePercent; (3) plan outbound NIC capacity for BytesOut ~= (RF - 1 + G) x BytesIn (here 5x); (4) replace legacy ZooKeeper panels with KRaft raft-metrics and kafka-metadata-quorum.sh|||(1) Giữ RF=3 + min.insync.replicas=2 + acks=all + unclean.leader.election.enable=false (chịu rớt 1 broker mà không mất dữ liệu âm thầm); (2) chẩn đoán URP>0 qua đĩa và RequestHandlerAvgIdlePercent của B3; (3) tính card mạng chiều ra theo BytesOut ~= (RF - 1 + G) x BytesIn (ở đây gấp 5x); (4) thay bảng ZooKeeper cũ bằng KRaft raft-metrics và kafka-metadata-quorum.sh",
              "(1) Raise min.insync.replicas=3 on every topic for maximum durability; (2) turn on unclean.leader.election.enable=true so writes stay available when 2 brokers fail; (3) investigate a network loop because BytesOut should always equal BytesIn; (4) install a standalone ZooKeeper sidecar on Kafka 4.x to restore the old Grafana dashboard|||(1) Nâng min.insync.replicas=3 trên mọi topic để đạt độ bền tối đa; (2) bật unclean.leader.election.enable=true để vẫn ghi được khi rớt 2 broker; (3) kiểm tra vòng lặp mạng vì BytesOut phải luôn bằng BytesIn; (4) cài thêm ZooKeeper độc lập cho Kafka 4.x để khôi phục bảng Grafana cũ",
              "(1) Keep RF=3 + min.insync.replicas=2, but flip unclean.leader.election.enable=true temporarily whenever UnderMinIsr > 0 so producers never see NotEnoughReplicasException; (2) ignore URP=6/6 because all 120 writes still succeeded; (3) calculate BytesOut ~= G x BytesIn (ignoring follower replication traffic); (4) switch to kafka.server:type=raft-metrics|||(1) Giữ RF=3 + min.insync.replicas=2 nhưng tạm bật unclean.leader.election.enable=true mỗi khi UnderMinIsr > 0 để producer không gặp NotEnoughReplicasException; (2) bỏ qua URP=6/6 vì cả 120 lượt ghi vẫn thành công; (3) tính BytesOut ~= G x BytesIn (bỏ qua lưu lượng chép follower); (4) đổi sang kafka.server:type=raft-metrics",
              "(1) Drop producer acks=all to acks=0 so writes never block when UnderMinIsr=6/6; (2) leave RequestHandlerAvgIdlePercent=0.12 untouched since anything above 0.05 is healthy; (3) remember BytesOut is driven only by RF - 1 follower fetches; (4) disable JMX Exporter because KRaft brokers expose Prometheus /metrics natively without exporters|||(1) Hạ producer acks=all xuống acks=0 để không bao giờ bị chặn ghi khi UnderMinIsr=6/6; (2) kệ RequestHandlerAvgIdlePercent=0.12 vì trên 0.05 là bình thường; (3) nhớ BytesOut chỉ gồm RF - 1 lượt follower chép; (4) tắt JMX Exporter vì broker KRaft mặc định tự mở cổng Prometheus /metrics không cần exporter"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) With RF=3, setting min.insync.replicas=3 leaves ZERO fault tolerance — losing even 1 broker (or doing a rolling restart) immediately rejects all acks=all writes (so B is wrong). Keeping RF=3 + min.insync.replicas=2 + acks=all survives 1 broker outage cleanly while protecting durability; and keeping unclean.leader.election.enable=false (Kafka's default) prevents electing an out-of-sync follower as leader, which would silently drop committed records (flipping it to true or downgrading to acks=0 trades data integrity for green charts — so B, C, and D are wrong!). (2) URP > 0 is an urgent warning even when writes still pass (you have lost your redundancy margin!): inspecting B3's disk (92%) and RequestHandlerAvgIdlePercent (0.12 — severely saturated) points straight to the root cause. (3) Outbound broker traffic serves BOTH (RF - 1) followers copying data AND G independent consumer groups reading it, giving BytesOut ~= (RF - 1 + G) x BytesIn = (3 - 1 + 3) x BytesIn = 5x BytesIn (not 1x and not just G or RF - 1). (4) Apache Kafka 4.0+ completely removed ZooKeeper — KRaft clusters expose quorum health via kafka.server:type=raft-metrics and kafka-metadata-quorum.sh (still exported to Prometheus via JMX Exporter or an equivalent exporter).|||A đúng: (1) Với RF=3, đặt min.insync.replicas=3 làm mất SẠCH khả năng chịu lỗi — chỉ cần rớt 1 broker (hoặc nâng cấp cuốn chiếu) là mọi lệnh ghi acks=all bị từ chối ngay (nên B sai). Giữ RF=3 + min.insync.replicas=2 + acks=all vừa chịu được 1 broker sập vừa bảo toàn dữ liệu; và giữ mặc định unclean.leader.election.enable=false ngăn bầu một follower lạc hậu lên làm leader làm mất âm thầm các bản ghi đã commit (tạm bật true hay hạ xuống acks=0 đều đánh đổi mất dữ liệu lấy biểu đồ xanh — nên B, C, D sai!). (2) URP > 0 là cảnh báo khẩn ngay cả khi ghi vẫn thông (vì cụm đã hết lớp đệm dự phòng!): soi đĩa B3 (92%) và RequestHandlerAvgIdlePercent (0.12 — đã bão hoà nặng) sẽ ra ngay gốc rễ. (3) Băng thông chiều ra của cụm phải phục vụ CẢ (RF - 1) bản sao follower chép dữ liệu LẪN G consumer group độc lập đọc ra, nên BytesOut ~= (RF - 1 + G) x BytesIn = (3 - 1 + 3) x BytesIn = 5x BytesIn (không phải 1x hay chỉ tính một vế). (4) Từ Apache Kafka 4.0 trở đi đã bỏ hoàn toàn ZooKeeper — cụm KRaft giám sát quorum qua kafka.server:type=raft-metrics và lệnh kafka-metadata-quorum.sh (vẫn cần JMX Exporter hoặc exporter tương đương để Prometheus cào)."
          },
          {
            "question": "During LabFlow's security audit on Kafka 4.x transport encryption, four issues surface: (1) an internal listener still runs PLAINTEXT on port 9092, leaking studentEmail and lateFeeVnd in cleartext and mapping clients to User:ANONYMOUS; (2) a developer puts the broker's private key into the client's Truststore and sets ssl.endpoint.identification.algorithm=\"\" to bypass ERR_TLS_CERT_ALTNAME_INVALID when connecting to broker.evil.local; (3) for an mTLS-only listener, someone sets ssl.client.auth=requested instead of required, allowing clients without valid certificates to fall back to User:ANONYMOUS; (4) after turning on TLS, broker CPU ticks up slightly and a teammate warns that TLS broke Kafka's storage engine. Which analysis and fix is completely right?|||Trong đợt kiểm toán bảo mật mã hoá đường truyền trên Kafka 4.x của LabFlow, bốn vấn đề xuất hiện: (1) một listener nội bộ vẫn mở PLAINTEXT ở cổng 9092 làm lộ trần studentEmail, lateFeeVnd và gắn danh tính User:ANONYMOUS; (2) một lập trình viên nhét khoá riêng của broker vào Truststore của client và đặt ssl.endpoint.identification.algorithm=\"\" để bỏ qua lỗi ERR_TLS_CERT_ALTNAME_INVALID khi nối tới broker.evil.local; (3) trên listener dự kiến ép mTLS, có người đặt ssl.client.auth=requested thay vì required, khiến client không có chứng chỉ hợp lệ vẫn lọt vào với User:ANONYMOUS; (4) sau khi bật TLS, CPU broker nhích nhẹ và một đồng đội lo TLS làm hỏng cơ chế lưu trữ của Kafka. Phân tích và cách sửa nào hoàn toàn đúng?",
            "options": [
              "(1) Keep PLAINTEXT on 9092 inside the VPC because private subnets cannot be sniffed; (2) put the client private key in Truststore and CA certs in Keystore; (3) keep ssl.endpoint.identification.algorithm=\"\" so certificate SANs never block deploys; (4) keep ssl.client.auth=requested to enforce mTLS without breaking old clients|||(1) Giữ PLAINTEXT cổng 9092 trong VPC vì mạng nội bộ không bị nghe lén; (2) đặt khoá riêng của client vào Truststore và chứng chỉ CA vào Keystore; (3) giữ ssl.endpoint.identification.algorithm=\"\" để SAN chứng chỉ không bao giờ chặn deploy; (4) giữ ssl.client.auth=requested để ép mTLS mà không làm gãy client cũ",
              "(1) Switch client listeners to SSL/SASL_SSL while keeping inter-broker and KRaft controller listeners on PLAINTEXT; (2) place CA certs in Truststore and the client's own cert+private key in Keystore; (3) disable hostname verification inside private VPCs; (4) enable sendfile() over TLS in broker config so kernel zero-copy still works unchanged|||(1) Chuyển listener client sang SSL/SASL_SSL còn giữ inter-broker và KRaft controller ở PLAINTEXT; (2) đặt chứng chỉ CA vào Truststore và cert+khoá riêng của client vào Keystore; (3) tắt kiểm tên máy chủ trong VPC riêng; (4) bật lại sendfile() qua TLS trong cấu hình broker để zero-copy của nhân vẫn chạy nguyên vẹn",
              "(1) Switch all listeners to SSL/SASL_SSL; (2) never share the broker's private key with clients — load trusted CAs in Truststore and each service's own cert+key in its Keystore; (3) set ssl.client.auth=requested because Kafka drops unauthenticated connections automatically; (4) disable TLS on hot topics because TLS rewrites on-disk segment files into encrypted blocks|||(1) Chuyển mọi listener sang SSL/SASL_SSL; (2) không bao giờ đưa khoá riêng broker cho client — nạp CA tin cậy vào Truststore và cert+key riêng của từng dịch vụ vào Keystore của nó; (3) đặt ssl.client.auth=requested vì Kafka tự ngắt kết nối chưa xác thực; (4) tắt TLS ở topic nóng vì TLS viết lại tệp segment trên đĩa thành khối mã hoá",
              "(1) Replace PLAINTEXT with SSL/SASL_SSL across client, inter-broker, and controller listeners; (2) keep broker keys on brokers, load trusted CAs in Truststore and client cert+key in Keystore, and keep ssl.endpoint.identification.algorithm=https; (3) set ssl.client.auth=required for mTLS; (4) note the slight CPU rise comes from bypassing kernel zero-copy sendfile()|||(1) Thay PLAINTEXT bằng SSL/SASL_SSL trên cả listener client, inter-broker và controller; (2) giữ khoá riêng trên broker, nạp CA tin cậy vào Truststore và cert+key riêng vào Keystore, giữ ssl.endpoint.identification.algorithm=https; (3) đặt ssl.client.auth=required cho mTLS; (4) hiểu CPU tăng nhẹ là do mất đường tắt zero-copy sendfile()"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Leaving PLAINTEXT open on client, inter-broker, or controller listeners exposes payloads and invites lateral movement inside a shared VPC (so A and B are wrong). (2) Keystore holds YOUR OWN certificate + private key (NEVER distribute a broker's private key to clients!), while Truststore holds the CA certificates you trust to verify the peer. Clearing ssl.endpoint.identification.algorithm=\"\" disables hostname/SAN verification and leaves clients wide open to Man-in-the-Middle attacks from broker.evil.local — ALWAYS keep it set to https (so A and B are wrong). (3) On a broker listener, ssl.client.auth=requested asks for a client cert but STILL accepts connections without one as User:ANONYMOUS (as proven in Lesson 9.2 Demo 1 — so A and C are wrong); strict mTLS requires ssl.client.auth=required. (4) TLS encrypts data in transit (it does NOT change Kafka's on-disk segment format — at-rest encryption is a separate disk/volume layer, so C is wrong); because the JVM must copy bytes into user space to encrypt TLS frames, it cannot use Linux kernel zero-copy sendfile(), explaining the modest CPU increase (well mitigated by modern TLS 1.3 and AES-NI).|||D đúng: (1) Mở PLAINTEXT ở listener client, inter-broker hay controller đều làm lộ dữ liệu trần và mở cửa di chuyển ngang (lateral movement) trong VPC dùng chung (nên A và B sai). (2) Keystore chứa chứng chỉ + khoá riêng CỦA CHÍNH BẠN (TUYỆT ĐỐI không phát khoá riêng của broker cho client!), còn Truststore chứa chứng chỉ CA mà bạn tin cậy để xác minh đầu kia. Đặt rỗng ssl.endpoint.identification.algorithm=\"\" tắt kiểm tra tên máy chủ/SAN, mở toang cửa cho tấn công nghe lén giả mạo MITM từ broker.evil.local — LUÔN giữ giá trị https (nên A và B sai). (3) Trên listener broker, ssl.client.auth=requested chỉ hỏi chứng chỉ nhưng VẪN cho kết nối không có chứng chỉ lọt vào với User:ANONYMOUS (đã chứng minh ở Demo 1 Bài 9.2 — nên A và C sai); muốn ép mTLS thật bắt buộc đặt ssl.client.auth=required. (4) TLS chỉ mã hoá trên đường truyền (không đổi định dạng tệp segment trên đĩa — mã hoá lưu trữ at-rest là tầng ổ đĩa riêng, nên C sai); do JVM phải đưa byte lên không gian người dùng để mã hoá khung TLS nên mất đường tắt zero-copy sendfile() của nhân Linux, giải thích mức tăng CPU nhẹ (và được phần cứng AES-NI / TLS 1.3 gánh rất tốt)."
          },
          {
            "question": "LabFlow configures SASL authentication and Kafka 4.x KRaft ACLs (org.apache.kafka.metadata.authorizer.StandardAuthorizer) for booking-service and notify-service. Four flaws show up in staging: (1) services connect over SASL_PLAINTEXT with static JAAS PLAIN passwords shared between dev and prod; (2) allow.everyone.if.no.acl.found is left true, letting any authenticated service read a brand-new topic billing.invoices; (3) notify-service has ALLOW READ on TOPIC:labflow.bookings.events, yet crashes immediately with GROUP_AUTHORIZATION_FAILED; (4) a user has both an ALLOW rule and a DENY rule on TOPIC:labflow.payments.events, and auto.create.topics.enable is still true. Which security posture fixes ALL four flaws?|||LabFlow cấu hình xác thực SASL và phân quyền ACL trên Kafka 4.x KRaft (org.apache.kafka.metadata.authorizer.StandardAuthorizer) cho booking-service và notify-service. Bốn lỗ hổng xuất hiện trên staging: (1) các dịch vụ nối qua SASL_PLAINTEXT bằng mật khẩu PLAIN tĩnh trong tệp JAAS dùng chung giữa dev và prod; (2) allow.everyone.if.no.acl.found đang để true khiến mọi dịch vụ đã đăng nhập đều đọc lọt topic mới billing.invoices; (3) notify-service đã có ALLOW READ trên TOPIC:labflow.bookings.events nhưng chạy lên vẫn gãy ngay bằng GROUP_AUTHORIZATION_FAILED; (4) một tài khoản có đồng thời luật ALLOW và DENY trên TOPIC:labflow.payments.events, còn auto.create.topics.enable vẫn đang để true. Cấu hình bảo mật nào xử lý ĐỦ cả bốn vấn đề?",
            "options": [
              "(1) Switch to SASL_PLAINTEXT + SCRAM-SHA-512 so passwords stay safe even without TLS; (2) keep allow.everyone.if.no.acl.found=true so newly created topics never break deployments; (3) grant TOPIC:ALL to notify-service to resolve GROUP_AUTHORIZATION_FAILED; (4) note that ALLOW overrides DENY in StandardAuthorizer when added later|||(1) Đổi sang SASL_PLAINTEXT + SCRAM-SHA-512 để mật khẩu an toàn ngay cả khi không bật TLS; (2) giữ allow.everyone.if.no.acl.found=true để topic mới tạo không làm gãy deploy; (3) cấp TOPIC:ALL cho notify-service để hết lỗi GROUP_AUTHORIZATION_FAILED; (4) lưu ý trong StandardAuthorizer thì luật ALLOW thêm sau sẽ đè lên DENY",
              "(1) Use SASL_SSL with SCRAM-SHA-512 (anti-replay + dynamic rotation via kafka-configs.sh) or OAUTHBEARER, with separate per-service/per-env principals; (2) set allow.everyone.if.no.acl.found=false (fail-closed) and auto.create.topics.enable=false; (3) grant notify-service READ on BOTH TOPIC:labflow.bookings.events AND its GROUP resource; (4) remember DENY always overrides ALLOW|||(1) Dùng SASL_SSL kèm SCRAM-SHA-512 (chống replay + xoay mật khẩu động qua kafka-configs.sh) hoặc OAUTHBEARER, tách riêng principal theo dịch vụ/môi trường; (2) đặt allow.everyone.if.no.acl.found=false (mặc định từ chối) và auto.create.topics.enable=false; (3) cấp cho notify-service quyền READ trên CẢ TOPIC:labflow.bookings.events LẪN tài nguyên GROUP của nó; (4) nhớ DENY luôn đè lên ALLOW",
              "(1) Keep SASL_SSL + PLAIN with a single shared super.user across dev and prod so ACL mistakes cannot block releases; (2) set allow.everyone.if.no.acl.found=false; (3) grant notify-service CLUSTER:ALL instead of a specific GROUP ACL; (4) keep auto.create.topics.enable=true so typoed topic names fail gracefully|||(1) Dùng SASL_SSL + PLAIN với một super.user dùng chung cho dev và prod để lỗi ACL không bao giờ chặn release; (2) đặt allow.everyone.if.no.acl.found=false; (3) cấp CLUSTER:ALL cho notify-service thay vì cấp ACL GROUP cụ thể; (4) giữ auto.create.topics.enable=true để tên topic gõ nhầm không báo lỗi",
              "(1) Use SASL_SSL with SCRAM-SHA-512 and separate per-service credentials; (2) set allow.everyone.if.no.acl.found=false and auto.create.topics.enable=false; (3) grant notify-service WRITE (not READ) on its GROUP resource while keeping TOPIC:READ; (4) remember StandardAuthorizer checks ALLOW before DENY so the payment topic remains readable|||(1) Dùng SASL_SSL kèm SCRAM-SHA-512 và tách tài khoản từng dịch vụ; (2) đặt allow.everyone.if.no.acl.found=false và auto.create.topics.enable=false; (3) cấp cho notify-service quyền WRITE (không phải READ) trên tài nguyên GROUP song song với TOPIC:READ; (4) nhớ StandardAuthorizer xét ALLOW trước DENY nên topic thanh toán vẫn đọc được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) SASL_PLAINTEXT leaves every Kafka payload unencrypted on the wire even with SCRAM (so A is wrong); always pair SASL with TLS (SASL_SSL), prefer SCRAM-SHA-512 (salted challenge-response blocking Replay Attacks and rotatable dynamically via kafka-configs.sh without restarting brokers) or OAUTHBEARER (short-lived tokens/IAM), and isolate credentials per service and per environment (avoiding shared prod keys like cuongthai.com's 10/10/2026 R2/email incident — so C is wrong). (2) Setting allow.everyone.if.no.acl.found=false enforces fail-closed security so new topics like billing.invoices are protected by default, and auto.create.topics.enable=false prevents typoed clients from spawning junk topics. (3) In Kafka ACLs, a consumer MUST hold READ permission on BOTH the TOPIC resource AND its consumer GROUP resource (granting TOPIC:ALL still throws GROUP_AUTHORIZATION_FAILED, granting CLUSTER:ALL violates least privilege, and GROUP requires READ — so A, C, and D are wrong). (4) StandardAuthorizer evaluates in strict order: super.users -> explicit DENY -> explicit ALLOW -> allow.everyone.if.no.acl.found; therefore an explicit DENY ALWAYS beats an ALLOW regardless of creation order (so A and D are wrong).|||B đúng: (1) SASL_PLAINTEXT vẫn để trần toàn bộ payload Kafka trên đường dây ngay cả khi dùng SCRAM (nên A sai); luôn ghép SASL với TLS (SASL_SSL), ưu tiên SCRAM-SHA-512 (hỏi-đáp có muối chặn Replay Attack và xoay mật khẩu động qua kafka-configs.sh không cần khởi động lại broker) hoặc OAUTHBEARER (token ngắn hạn/IAM), và tách riêng tài khoản theo từng dịch vụ lẫn từng môi trường (tránh dùng chung khoá production như bài học R2/email 10/10/2026 của cuongthai.com — nên C sai). (2) Đặt allow.everyone.if.no.acl.found=false ép cơ chế mặc định từ chối để topic mới như billing.invoices luôn được khoá chặt, còn tắt auto.create.topics.enable=false chặn client gõ sai tên tự đẻ topic rác. (3) Trong Kafka ACL, một consumer BẮT BUỘC có quyền READ trên CẢ tài nguyên TOPIC LẪN tài nguyên GROUP của nó (cấp TOPIC:ALL vẫn chết bằng GROUP_AUTHORIZATION_FAILED, cấp CLUSTER:ALL vi phạm quyền tối thiểu, còn trên GROUP quyền đúng là READ — nên A, C, D đều sai). (4) StandardAuthorizer xét theo thứ tự cứng: super.users -> DENY tường minh -> ALLOW tường minh -> allow.everyone.if.no.acl.found; do đó DENY tường minh LUÔN đè lên ALLOW bất kể tạo trước hay sau (nên A và D sai)."
          },
          {
            "question": "LabFlow's 3-broker Kafka 4.x cluster (B1..B3, 100 MB/s NIC per broker carrying 65 MB/s production traffic) runs low on disk/NIC headroom, so the team adds 3 new brokers (B4..B6). Four surprises happen: (1) after B4..B6 join the cluster, B1..B3 still hold 12 replicas / 4 leaders each while B4..B6 sit at 0 replicas / 0 leaders; (2) running kafka-reassign-partitions.sh --execute without --throttle spikes broker NIC load to 181.7 MB/s (congesting production on 4/4 ticks); (3) re-running with --throttle 30000000 (30 MB/s) balances replicas evenly (6/broker, 0 congested ticks), BUT leaders remain skewed (B1:3, B3:3, B4:1, B5:1) AND nobody clears the throttle afterward, slowing a later 2,400 MB URP recovery from 69s to 480s (7x slower under a stale 5 MB/s throttle); (4) someone suggests doubling labflow.bookings.events from 6 to 12 partitions just to offload disk to B4..B6. What is the right operational procedure?|||Cụm Kafka 4.x 3 broker của LabFlow (B1..B3, mỗi máy có card mạng 100 MB/s đang gánh 65 MB/s tải production) gần cạn đĩa và băng thông, nên đội thêm 3 broker mới (B4..B6). Bốn bất ngờ xảy ra: (1) sau khi B4..B6 gia nhập cụm, B1..B3 vẫn giữ mỗi máy 12 bản sao / 4 leader còn B4..B6 ngồi im với 0 bản sao / 0 leader; (2) chạy kafka-reassign-partitions.sh --execute không có --throttle đẩy băng thông đỉnh lên 181,7 MB/s (nghẽn production cả 4/4 nhịp); (3) chạy lại kèm --throttle 30000000 (30 MB/s) chia đều 6 bản sao/broker với 0 nhịp nghẽn, NHƯNG leader vẫn lệch (B1:3, B3:3, B4:1, B5:1) VÀ không ai gỡ throttle sau khi xong khiến đợt hồi phục URP 2.400 MB về sau bị kéo từ 69 giây lên 480 giây (chậm gấp 7 lần khi sót throttle 5 MB/s); (4) có người đề xuất tăng đôi số partition của labflow.bookings.events từ 6 lên 12 chỉ để chuyển bớt đĩa sang B4..B6. Quy trình vận hành nào là đúng?",
            "options": [
              "(1) Adding brokers never moves existing replicas — run kafka-reassign-partitions.sh (--generate -> --execute) with --throttle sized to NIC headroom (30 MB/s); (2) ALWAYS run --verify afterward to clear throttled.rate configs; (3) run kafka-leader-election.sh --election-type PREFERRED to balance leaders (2/broker); (4) do NOT expand partition count just to rebalance disk because it remaps key hashes and breaks key ordering|||(1) Thêm broker không tự dời bản sao cũ — phải chạy kafka-reassign-partitions.sh (--generate -> --execute) kèm --throttle vừa phần dư card mạng (30 MB/s); (2) LUÔN chạy --verify sau đó để gỡ sạch cấu hình throttled.rate; (3) chạy kafka-leader-election.sh --election-type PREFERRED để cân đều leader (2/broker); (4) KHÔNG tăng số partition chỉ để chia đĩa vì sẽ đổi hàm băm khoá và phá thứ tự theo key",
              "(1) Wait 10 minutes after B4..B6 join because Kafka's controller automatically migrates existing partitions to new brokers like a consumer group rebalance; (2) keep --throttle permanently configured at 30 MB/s on all brokers as a permanent safety rail; (3) skip Preferred Leader Election because leaders move instantly when follower copy finishes; (4) expand partition count from 6 to 12 to offload old segments onto B4..B6|||(1) Chờ 10 phút sau khi B4..B6 vào cụm vì controller Kafka tự động di chuyển các partition cũ sang broker mới giống consumer group rebalance; (2) giữ vĩnh viễn --throttle ở 30 MB/s trên mọi broker làm rào chắn an toàn lâu dài; (3) bỏ qua Preferred Leader Election vì leader tự chuyển ngay khi follower chép xong; (4) tăng số partition từ 6 lên 12 để đẩy segment cũ sang B4..B6",
              "(1) Double labflow.bookings.events from 6 to 12 partitions first so new partitions land on B4..B6 and automatically pull old data across without needing kafka-reassign-partitions.sh; (2) run reassignment at 60 MB/s throttle (65 + 60 = 125 MB/s > 100 MB/s) so migration finishes faster; (3) clear throttle only before major upgrades; (4) restart B1..B3 to force leaders onto B4..B6|||(1) Tăng đôi labflow.bookings.events từ 6 lên 12 partition trước để partition mới rơi sang B4..B6 và tự kéo dữ liệu cũ theo mà khỏi cần kafka-reassign-partitions.sh; (2) chạy reassign với throttle 60 MB/s (65 + 60 = 125 MB/s > 100 MB/s) cho nhanh xong; (3) chỉ gỡ throttle trước các đợt nâng cấp lớn; (4) khởi động lại B1..B3 để ép leader chạy sang B4..B6",
              "(1) Run kafka-reassign-partitions.sh without --throttle during peak hours because Kafka automatically yields replication bandwidth to producer writes; (2) keep leader.replication.throttled.rate enabled after --verify so future follower catch-up stays gentle; (3) run Preferred Leader Election BEFORE reassignment finishes; (4) expand partitions freely since murmur2(key) % P keeps existing keys on the same partition|||(1) Chạy kafka-reassign-partitions.sh không cần --throttle ngay giờ cao điểm vì Kafka tự nhường băng thông sao chép cho lệnh ghi producer; (2) giữ nguyên leader.replication.throttled.rate sau --verify để lần follower đuổi kịp sau này êm hơn; (3) chạy Preferred Leader Election TRƯỚC khi reassign xong; (4) tăng partition thoải mái vì murmur2(key) % P giữ khoá cũ ở nguyên partition cũ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Unlike a stateless web pool or a consumer group rebalance, adding new brokers to Kafka moves ZERO existing partitions (only newly created topics/partitions use them — so B is wrong). You must explicitly move existing replicas via kafka-reassign-partitions.sh (or an automation tool like Cruise Control) with --throttle sized below available NIC headroom (100 - 65 = 35 MB/s -> 30 MB/s gives 0 congested ticks, whereas unthrottled 181.7 MB/s or 60 MB/s throttle saturates the 100 MB/s link — so C and D are wrong). (2) --verify does NOT just check completion; running --verify clears leader.replication.throttled.rate and follower.replication.throttled.rate. Leaving stale throttles behind silently cripples normal follower catch-up during future outages (7x slower in Lesson 9.3 Demo 1 — so B and D are wrong). (3) After replicas finish moving, leaders often remain skewed on old brokers; running kafka-leader-election.sh --election-type PREFERRED restores balanced leadership (2 per broker). (4) Expanding partition count from 6 to 12 neither moves existing disk data off B1..B3 nor preserves murmur2(key) % P routing — existing keys hash to different partitions, breaking per-key ordering (so B, C, and D are wrong).|||A đúng: (1) Khác với cụm web không trạng thái hay consumer group rebalance, thêm broker mới vào Kafka chuyển đúng 0 partition cũ (chỉ topic/partition tạo mới sau đó mới dùng tới chúng — nên B sai). Bạn phải chủ động dời bản sao cũ bằng kafka-reassign-partitions.sh (hoặc công cụ tự động như Cruise Control) kèm --throttle nhỏ hơn phần dư card mạng (100 - 65 = 35 MB/s -> đặt 30 MB/s cho 0 nhịp nghẽn, còn thả trôi 181,7 MB/s hay đặt 60 MB/s đều vượt trần 100 MB/s làm nghẽn production — nên C và D sai). (2) Bước --verify không chỉ kiểm tra xong việc mà còn GỠ SẠCH leader.replication.throttled.rate và follower.replication.throttled.rate. Để sót throttle sẽ bóp nghẹt tốc độ follower đuổi kịp URP trong sự cố về sau (chậm gấp 7 lần ở Demo 1 Bài 9.3 — nên B và D sai). (3) Sau khi dời xong bản sao, leader thường vẫn lệch về các broker cũ; chạy kafka-leader-election.sh --election-type PREFERRED đưa leader về cân đều (2/broker). (4) Tăng số partition từ 6 lên 12 vừa không dời dữ liệu cũ khỏi B1..B3, vừa làm đổi kết quả băm murmur2(key) % P khiến khoá cũ nhảy sang partition khác và phá vỡ thứ tự theo key (nên B, C, D đều sai)."
          },
          {
            "question": "LabFlow operates a 6-broker Kafka 4.x KRaft cluster across 3 Availability Zones (RF=3, min.insync.replicas=2) and needs to retire broker B4 and upgrade the cluster from 4.1 to 4.4 with zero downtime. Four incidents appear in a rehearsal: (1) without broker.rack set, losing az-a causes 4/12 partitions to hit UnderMinIsr because 2 replicas landed in the same AZ; (2) powering off B4 before draining its 5 replicas leads to 40 rejected writes when B2 later hiccups; (3) restarting 2 brokers in parallel with kill -9 (ignoring URP == 0) drops 24 writes and causes 22 client hiccups; (4) running kafka-features.sh upgrade --release-version 4.4 five minutes after the last broker restarts blocks a clean rollback to 4.1 when a regression appears two hours later. Which rehearsal runbook eliminates ALL four incidents?|||LabFlow vận hành cụm Kafka 4.x KRaft 6 broker trải trên 3 Availability Zone (RF=3, min.insync.replicas=2) và cần tháo bỏ broker B4 đồng thời nâng cấp cụm từ bản 4.1 lên 4.4 không gián đoạn. Bốn sự cố lộ ra trong buổi diễn tập: (1) quên đặt broker.rack nên khi rớt az-a có tới 4/12 partition dính UnderMinIsr vì 2 bản sao rơi chung một AZ; (2) tắt máy B4 trước khi rút cạn 5 bản sao trên nó làm bị từ chối 40 lượt ghi khi B2 trục trặc ngay sau đó; (3) khởi động lại song song 2 broker bằng kill -9 (không chờ URP == 0) làm rơi 24 lượt ghi và 22 lần client khựng; (4) bấm chạy kafka-features.sh upgrade --release-version 4.4 ngay sau 5 phút nâng cấp xong khiến 2 giờ sau gặp lỗi hồi quy không thể quay lui sạch về 4.1. Quy trình diễn tập nào triệt tiêu ĐỦ cả bốn sự cố?",
            "options": [
              "(1) Skip broker.rack and set min.insync.replicas=3 during maintenance so no data is ever lost; (2) power off B4 directly because Kafka automatically recreates its 5 replicas on surviving brokers; (3) upgrade 2 brokers in parallel using kill -9 to shrink the maintenance window; (4) run kafka-features.sh upgrade FIRST before upgrading broker binaries|||(1) Bỏ qua broker.rack và nâng min.insync.replicas=3 trong lúc bảo trì để tuyệt đối không mất dữ liệu; (2) tắt sống B4 luôn vì Kafka tự tạo lại 5 bản sao của nó trên các broker còn lại; (3) nâng cấp song song 2 broker bằng kill -9 để rút ngắn cửa sổ bảo trì; (4) chạy kafka-features.sh upgrade TRƯỚC khi nâng tệp chạy broker",
              "(1) Set broker.rack per AZ; (2) drain only business topics off B4 (leaving __consumer_offsets behind since Kafka rebuilds them); (3) restart brokers one by one as soon as the previous broker's TCP port 9092 responds (without waiting for URP == 0); (4) run kafka-features.sh upgrade immediately after the last broker starts so all features activate right away|||(1) Đặt broker.rack theo từng AZ; (2) chỉ cần rút cạn các topic nghiệp vụ khỏi B4 (bỏ lại __consumer_offsets vì Kafka tự dựng lại); (3) nâng cấp từng broker ngay khi cổng TCP 9092 của máy trước mở lại (không cần chờ URP == 0); (4) chạy kafka-features.sh upgrade ngay sau khi broker cuối khởi động xong để kích hoạt hết tính năng mới",
              "(1) Set broker.rack per AZ (0 UnderMinIsr on single-AZ loss); (2) drain ALL replicas off B4 (including __consumer_offsets & __transaction_state) before retiring it; (3) upgrade KRaft controllers first then ONE broker at a time (controlled.shutdown.enable=true, wait for URP == 0); (4) keep a soak period before kafka-features.sh upgrade so 4.1 rollback stays open|||(1) Đặt broker.rack theo từng AZ (0 UnderMinIsr khi rớt 1 AZ); (2) rút cạn TOÀN BỘ bản sao khỏi B4 (kể cả __consumer_offsets & __transaction_state) trước khi tháo; (3) nâng KRaft controller trước rồi TỪNG broker một (controlled.shutdown.enable=true, chờ URP == 0); (4) giữ thời gian ngâm trước kafka-features.sh upgrade để giữ cửa quay lui về 4.1",
              "(1) Put all 3 replicas of every partition in the same AZ for lowest replication latency; (2) drain B4 completely before decommissioning; (3) rolling-upgrade brokers first and KRaft controllers last, waiting for URP == 0; (4) run kafka-features.sh upgrade after 5 minutes because metadata.version can always be downgraded instantaneously to any older minor release|||(1) Đặt cả 3 bản sao của mỗi partition trong cùng 1 AZ để độ trễ sao chép thấp nhất; (2) rút cạn B4 trước khi tháo; (3) nâng cấp cuốn chiếu broker trước và KRaft controller cuối cùng, có chờ URP == 0; (4) chạy kafka-features.sh upgrade sau 5 phút vì metadata.version luôn hạ ngược tức thì về mọi bản cũ hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Setting broker.rack to each broker's AZ guarantees Kafka spreads every RF=3 partition across 3 distinct AZs, so losing an entire AZ drops at most 1 replica per partition (leaving 2 in-sync >= min.insync.replicas=2 -> 0 UnderMinIsr; putting all replicas in 1 AZ causes total outage on AZ failure, and raising min.insync.replicas=3 breaks availability during any single-broker restart — so A and D are wrong). (2) Before decommissioning B4, you MUST reassign EVERY replica off it — including internal topics __consumer_offsets and __transaction_state — because Kafka never auto-evacuates a stopped broker and leaving internal topics behind shrinks their fault tolerance (so A and B are wrong). (3) In a Kafka 4.x KRaft Rolling Upgrade, upgrade KRaft controllers one by one first, then ONE broker at a time using graceful shutdown (controlled.shutdown.enable=true moves leadership cleanly before stopping, avoiding kill -9 hiccups), and strictly wait for URP == 0 (NEVER just TCP port open, because a restarted broker still takes time to catch up ISR! — so B is wrong). (4) Advancing metadata.version via kafka-features.sh upgrade is treated as a one-way operational gate after binaries are upgraded (never run it first, and never rush it after 5 minutes — so A, B, and D are wrong): keep a soak period (hours/days) on the old metadata.version so you can still roll back cleanly if a latent bug emerges.|||C đúng: (1) Đặt broker.rack đúng theo từng AZ bảo đảm Kafka rải 3 bản sao của mỗi partition RF=3 ra 3 AZ khác nhau, nên rớt trọn 1 AZ chỉ mất tối đa 1 bản sao mỗi partition (còn 2 bản trong ISR >= min.insync.replicas=2 -> 0 UnderMinIsr; dồn cả 3 bản vào 1 AZ sẽ sập sạch khi mất AZ, còn nâng min.insync.replicas=3 làm cụm từ chối ghi ngay khi khởi động lại 1 broker — nên A và D sai). (2) Trước khi tháo B4, BẮT BUỘC dời SẠCH mọi bản sao khỏi nó — bao gồm cả topic nội bộ __consumer_offsets và __transaction_state — vì Kafka không tự tạo bản sao thay cho broker tắt và bỏ sót topic nội bộ sẽ làm tụt độ chịu lỗi (nên A và B sai). (3) Khi nâng cấp cuốn chiếu trên Kafka 4.x KRaft, nâng từng KRaft controller trước rồi mới tới TỪNG broker một bằng tắt êm (controlled.shutdown.enable=true bàn giao leader sạch trước khi tắt, tránh khựng như kill -9), và bắt buộc chờ URP == 0 (KHÔNG chỉ thấy cổng TCP 9092 mở lại là làm tiếp vì broker mới bật vẫn cần thời gian đuổi kịp ISR! — nên B sai). (4) Bấm nâng metadata.version qua kafka-features.sh upgrade được xem là chốt một chiều sau khi nâng tệp chạy (không bấm trước, cũng không vội bấm sau 5 phút — nên A, B, D sai): hãy giữ một khoảng thời gian ngâm (soak period vài giờ/vài ngày) trên metadata.version cũ để cửa quay lui luôn mở nếu lỗi ẩn xuất hiện."
          },
          {
            "question": "A 4-person backend team runs LabFlow's steady 15 MB/s (peak 35 MB/s, 3 consumer groups, 30-day retention) Kafka workload on AWS and evaluates Self-managed vs Managed Kafka (Confluent Cloud, Amazon MSK, Redpanda). Their initial illustrative cloud estimate hits $21,009/month because apps reach a public Managed Kafka endpoint through NAT Gateway + Internet Egress, producers send uncompressed JSON, consumers fetch across AZs from remote leaders, and all 30 days x RF=3 sit on hot EBS SSDs. Meanwhile, a teammate claims 'once we buy Managed Kafka, the vendor owns ACLs, consumer lag, partition keys, and shutting down idle PoC clusters'. Which cost-optimization and Shared Responsibility plan is right?|||Một đội backend 4 người chạy tải Kafka đều 15 MB/s (đỉnh 35 MB/s, 3 consumer group, lưu 30 ngày) của LabFlow trên AWS và cân nhắc giữa Tự vận hành vs Managed Kafka (Confluent Cloud, Amazon MSK, Redpanda). Dự toán minh hoạ ban đầu vọt lên $21.009/tháng vì ứng dụng đi vòng qua NAT Gateway + Internet Egress ra endpoint công khai, producer gửi JSON không nén, consumer đọc xuyên AZ từ leader ở AZ khác, và cả 30 ngày x RF=3 nằm trên SSD EBS nóng. Trong lúc đó, một đồng đội cho rằng 'thuê Managed Kafka rồi thì nhà cung cấp lo luôn ACL, consumer lag, chọn key partition và tự tắt cụm PoC nhàn rỗi'. Phương án tối ưu chi phí và Mô hình Trách nhiệm Chung nào đúng?",
            "options": [
              "Pick Managed Serverless because Serverless is always cheapest at steady 15-260 MB/s loads; keep traffic routed through NAT Gateway + public endpoints for isolation; leave producer compression off to save CPU; and let the managed vendor own ACLs, schemas, consumer lag, and idle PoC shutdowns|||Chọn Managed Serverless vì luôn rẻ nhất ở tải đều 15-260 MB/s; giữ lưu lượng đi qua NAT Gateway + endpoint công khai để cách ly; tắt nén producer để tiết kiệm CPU; và để nhà cung cấp quản lý luôn ACL, schema, consumer lag cùng việc tắt cụm PoC nhàn rỗi",
              "Self-manage 3 brokers on raw VMs even with a 4-person team because managed Kafka services do not support PrivateLink or Tiered Storage; disable KIP-392 Follower Fetching so consumers never read stale data; keep all 30 days x RF=3 on local hot SSDs; and handle 24/7 broker patching in-house|||Tự vận hành 3 broker trên máy ảo dù đội chỉ có 4 người vì các dịch vụ Managed Kafka không hỗ trợ PrivateLink hay Tiered Storage; tắt KIP-392 Follower Fetching để consumer không đọc dữ liệu cũ; giữ cả 30 ngày x RF=3 trên SSD nóng; và tự trực ca vá lỗi broker 24/7",
              "Pick Managed Provisioned/BYOC and switch to PrivateLink to remove NAT fees, but keep all 30 days on hot EBS SSDs (since Tiered Storage breaks consumer offsets), accept full Cross-AZ transfer (since consumers only read leaders), and leave ACLs and lag monitoring to the cloud provider|||Chọn Managed Provisioned/BYOC và chuyển sang PrivateLink để bỏ phí NAT, nhưng giữ cả 30 ngày trên SSD EBS nóng (vì Tiered Storage làm gãy offset), chấp nhận toàn bộ phí Cross-AZ (vì consumer chỉ đọc từ leader), và giao ACL cùng giám sát lag cho nhà cung cấp cloud",
              "Pick Managed Provisioned/BYOC for steady 15 MB/s with a small team; cut the illustrative bill (~96%, $21,009 -> $825/mo) via PrivateLink/VPC Peering + zstd/lz4 compression + KIP-392 Follower Fetching (client.rack) + Tiered Storage; and still own keys, schemas, ACLs, lag, and PoC budget alerts|||Chọn Managed Provisioned/BYOC cho tải đều 15 MB/s với đội nhỏ; cắt hoá đơn minh hoạ (~96%, $21.009 -> $825/tháng) nhờ PrivateLink/VPC Peering + nén zstd/lz4 + KIP-392 Follower Fetching (client.rack) + Tiered Storage; và vẫn tự chịu trách nhiệm key, schema, ACL, lag và chốt ngân sách PoC"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) At steady 15 MB/s with a small 4-person backend team, Managed Provisioned / BYOC (MSK Provisioned, Confluent Dedicated, Redpanda BYOC) hits the sweet spot: Serverless's per-GB/partition-hour pricing gets expensive under steady medium/high throughput (so A is wrong; Serverless shines for bursty/small MVP workloads, while Self-managed wins at massive scale with dedicated platform engineers like Cloudflare's 14 clusters / ~330 nodes). (2) In Lesson 9.4 Demo 2's illustrative TCO model, stacking four engineering levers cuts the monthly bill from $21,009 to $825 (-96.1%): PrivateLink/VPC Peering removes NAT Gateway and public egress; producer compression (zstd/lz4) shrinks network and disk bytes; KIP-392 Follower Fetching (available since Kafka 2.4 via client.rack — still reading safely up to the High Watermark, so B and C are wrong!) lets consumers read local-AZ followers instead of paying Cross-AZ fees; and Tiered Storage transparently moves older segments (e.g., 28 of 30 days) onto cheap object storage without breaking consumer offsets (so C is wrong). (3) Under the Shared Responsibility Model, a managed vendor handles OS/broker patching, disk replacement, and cluster uptime — YOUR team still owns partition/key design, schemas, ACL least-privilege, consumer lag, and budget alerts (remembering cuongthai.com's daily cost caps and turning off idle PoC clusters!).|||D đúng: (1) Ở tải đều 15 MB/s với đội backend nhỏ 4 người, Managed Provisioned / BYOC (MSK Provisioned, Confluent Dedicated, Redpanda BYOC) là điểm tối ưu: gói Serverless tính theo GB/partition-giờ sẽ rất đắt khi tải đều tầm trung/lớn (nên A sai; Serverless hợp MVP/tải nhấp nhô, còn Tự vận hành thắng ở quy mô rất lớn có đội nền tảng riêng như 14 cụm / ~330 node của Cloudflare). (2) Trong mô hình TCO minh hoạ ở Demo 2 Bài 9.4, ghép bốn đòn bẩy hạ hoá đơn từ $21.009 xuống $825/tháng (-96,1%): PrivateLink/VPC Peering xoá sạch phí NAT Gateway và băng thông Internet; nén phía producer (zstd/lz4) thu nhỏ cả mạng lẫn đĩa; KIP-392 Follower Fetching (có từ Kafka 2.4 qua client.rack — vẫn đọc an toàn tối đa tới High Watermark, nên B và C sai!) giúp consumer đọc bản sao cùng AZ thay vì trả phí Cross-AZ; và Tiered Storage đẩy trong suốt các segment cũ (ví dụ 28/30 ngày) xuống kho đối tượng giá rẻ mà không làm gãy offset consumer (nên C sai). (3) Theo Mô hình Trách nhiệm Chung, nhà cung cấp lo bản vá OS/broker, thay đĩa và uptime cụm — ĐỘI BẠN vẫn tự chịu trách nhiệm về thiết kế key/partition, schema, ACL tối thiểu, consumer lag và chốt ngân sách (nhớ bài học trần chi phí của cuongthai.com và tắt cụm PoC nhàn rỗi!)."
          },
          {
            "question": "In LabFlow's Milestone 9 audit (Ticket LF-901) and cluster-exit rehearsal (migrating 30 events from Cluster A to Cluster B with cutover at event 18), three findings emerge: (1) a naive simultaneous hot cutover loses 6 unread events still sitting in Cluster A's backlog; (2) a disciplined MirrorMaker 2 cutover loses 0 events, yet produces 2 raw duplicate deliveries around the cutover boundary that corrupt DB state whenever IDEMPOTENT_CONSUMER=false; (3) running Milestone 9's real loopback HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512 suite with MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE drops the score from 6/6 PASS to 4/6 PASS (catching notifyGroupAcl=GROUP_AUTHORIZATION_FAILED and throttleCleaned=false / recoverySec=480s). Meanwhile, leadership asks how to avoid vendor lock-in between Confluent Cloud, AWS MSK, and Redpanda. Which strategy is completely sound?|||Trong đợt kiểm toán Mốc dự án 9 của LabFlow (Ticket LF-901) và diễn tập chuyển cụm (di chuyển 30 sự kiện từ Cụm A sang Cụm B, cắt ở sự kiện 18), ba phát hiện lộ ra: (1) cắt nóng đồng thời cả producer lẫn consumer làm mất 6 sự kiện chưa kịp đọc trên Cụm A; (2) di chuyển kỷ luật bằng MirrorMaker 2 mất 0 sự kiện nhưng sinh ra 2 bản ghi trùng thô ở biên chuyển đổi, làm ghi sai CSDL ngay khi IDEMPOTENT_CONSUMER=false; (3) chạy bộ kiểm định Mốc 9 thật (HTTP /metrics + TLS 1.3 mTLS + SCRAM-SHA-512) với đột biến MUTATION=M2_FORGET_GROUP_ACL_AND_THROTTLE làm kết quả rớt từ 6/6 ĐẠT xuống 4/6 ĐẠT (bắt sống notifyGroupAcl=GROUP_AUTHORIZATION_FAILED và throttleCleaned=false / recoverySec=480s). Song song đó, quản lý hỏi làm sao tránh bị khoá chặt (Vendor Lock-in) giữa Confluent Cloud, AWS MSK và Redpanda. Chiến lược nào hoàn toàn vững chắc?",
            "options": [
              "Use a simultaneous hot cutover from A to B because Kafka offsets match 1-to-1 across two independent clusters; disable idempotent consumers since MirrorMaker 2 guarantees exactly-zero boundary duplicates; embed proprietary vendor SDKs directly in Express/Spring controllers; and run only MODE=safe in CI without mutation tests|||Dùng cắt nóng đồng thời từ A sang B vì offset Kafka luôn khớp 1-1 giữa hai cụm độc lập; tắt consumer idempotent vì MirrorMaker 2 bảo đảm tuyệt đối 0 trùng lặp ở biên; nhúng thẳng SDK độc quyền của từng hãng vào controller Express/Spring; và chỉ chạy MODE=safe trong CI không cần kiểm thử đột biến",
              "Migrate via MirrorMaker 2 (replicate A -> B + offset translation, switch producers to B, drain A to lag == 0, then move IDEMPOTENT consumers to B -> 0 lost, 0 corrupt); keep business code on standard Kafka APIs behind an env-driven client factory; and run live HTTP/mTLS/SCRAM checks + M2_FORGET_GROUP_ACL_AND_THROTTLE in CI|||Di chuyển bằng MirrorMaker 2 (nhân bản A -> B + dịch offset, chuyển producer sang B, xả sạch A tới lag == 0 rồi chuyển consumer IDEMPOTENT sang B -> 0 mất, 0 ghi sai); giữ nghiệp vụ trên API Kafka chuẩn sau client factory đọc biến môi trường; và chạy kiểm định thật HTTP/mTLS/SCRAM + M2_FORGET_GROUP_ACL_AND_THROTTLE trong CI",
              "Stop all producers for 6 hours while manually copying raw segment files from Cluster A to Cluster B so offsets never diverge; keep IDEMPOTENT_CONSUMER=false because draining A to lag == 0 eliminates all duplicates; hardcode MSK IAM libraries inside business domain services; and verify TLS/SCRAM only with mocked JavaScript booleans in CI|||Dừng toàn bộ producer suốt 6 giờ để chép tay tệp segment từ Cụm A sang Cụm B cho khỏi lệch offset; để IDEMPOTENT_CONSUMER=false vì xả A tới lag == 0 đã hết sạch trùng lặp; gắn cứng thư viện MSK IAM vào trong dịch vụ nghiệp vụ; và chỉ kiểm TLS/SCRAM bằng biến boolean giả lập trong CI",
              "Switch consumers to Cluster B first while producers keep writing to Cluster A so B warms up; skip MirrorMaker 2 offset translation and start consumers on B with auto.offset.reset=latest; adopt each vendor's proprietary extensions to maximize features; and ignore M2_FORGET_GROUP_ACL_AND_THROTTLE because a forgotten throttle never affects production outages|||Chuyển consumer sang Cụm B trước trong khi producer vẫn ghi vào Cụm A để làm ấm B; bỏ qua dịch offset của MirrorMaker 2 và cho consumer trên B khởi chạy bằng auto.offset.reset=latest; tận dụng mọi phần mở rộng độc quyền của từng hãng; và bỏ qua M2_FORGET_GROUP_ACL_AND_THROTTLE vì quên gỡ throttle không ảnh hưởng sự cố production"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Two separate Kafka clusters never share identical 1-to-1 offsets, and a simultaneous hot cutover abandons unread backlog on Cluster A (6 lost events in Lesson 9.4 Demo 3 — so A is wrong), while moving consumers to B with auto.offset.reset=latest before draining A loses everything in flight (so D is wrong). Disciplined MirrorMaker 2 migration replicates A -> B with offset translation, cuts producers to B, drains consumers on A completely to lag == 0, and moves consumers to B — AND because offset translation checkpoints are periodic, ~2 boundary duplicates are normal, making IDEMPOTENT consumers mandatory so raw duplicates cause 0 corrupt DB writes (so A and C are wrong!). (2) To avoid Vendor Lock-in across Confluent Cloud, AWS MSK, and Redpanda (all speaking standard Kafka protocol), isolate bootstrap URLs and auth mechanisms (SASL_SSL/SCRAM vs MSK IAM) inside one thin environment-driven client factory and keep business logic on standard Kafka APIs (never hardcoding proprietary extensions into domain code — so A, C, and D are wrong). (3) Keeping Milestone 9's real loopback HTTP /metrics, TLS 1.3 mTLS, and node:crypto SCRAM-SHA-512 checks PLUS failure mutations like M2_FORGET_GROUP_ACL_AND_THROTTLE in CI proves your automation actually catches real production regressions (missing GROUP ACLs and forgotten throttles causing 480s recovery).|||B đúng: (1) Hai cụm Kafka độc lập không bao giờ có offset khớp 1-1, và cắt nóng đồng thời sẽ bỏ rơi toàn bộ tin tồn đọng trên Cụm A (mất 6 sự kiện ở Demo 3 Bài 9.4 — nên A sai), còn chuyển consumer sang B trước với auto.offset.reset=latest sẽ vứt sạch dữ liệu đang chảy (nên D sai). Di chuyển kỷ luật bằng MirrorMaker 2 nhân bản A -> B kèm dịch offset, chuyển producer sang B, xả sạch consumer trên A tới lag == 0 rồi mới chuyển consumer sang B — VÀ vì điểm dịch offset đồng bộ theo chu kỳ nên có ~2 bản ghi trùng thô ở biên là bình thường, bắt buộc consumer phải IDEMPOTENT để sinh đúng 0 lượt ghi trùng sai vào CSDL (nên A và C sai!). (2) Để tránh khoá chặt nhà cung cấp giữa Confluent Cloud, AWS MSK và Redpanda (đều nói chung giao thức Kafka chuẩn), hãy cô lập URL broker và cơ chế xác thực (SASL_SSL/SCRAM vs MSK IAM) vào một client factory mỏng đọc biến môi trường và giữ logic nghiệp vụ trên API Kafka chuẩn (không gắn cứng phần mở rộng độc quyền vào mã nghiệp vụ — nên A, C, D sai). (3) Duy trì bộ kiểm định Mốc 9 chạy thật HTTP /metrics, TLS 1.3 mTLS, SCRAM-SHA-512 bằng node:crypto KÈM kiểm thử đột biến M2_FORGET_GROUP_ACL_AND_THROTTLE trong CI chứng minh bộ kiểm bắt sống được lỗi thật (quên ACL GROUP và sót throttle làm hồi phục kéo dài 480 giây)."
          }
        ]
      },
    },
  ],
};
